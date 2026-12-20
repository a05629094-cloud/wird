#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
وِرد — status video generator.

Renders a 1080x1920 (24fps, H.264 + AAC) status video for one entry of
content.json.  Ayah entries carry the sheikh's recitation (Alafasy per-ayah
files); dhikr / salawat / dua entries are silent.

Usage:
    python3 gen.py --id 2026-12-21 [--out out/] [--dry]

Reads / writes content.json next to this file.
"""

import argparse
import json
import os
import subprocess
import sys
import tempfile

from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
CONTENT = os.path.join(HERE, "content.json")

W, H = 1080, 1920
FPS = 24

F_NASKH = "/usr/share/fonts/truetype/noto/NotoNaskhArabic-Regular.ttf"
F_NASKH_SB = "/usr/share/fonts/truetype/noto/NotoNaskhArabic-SemiBold.ttf"
F_KUFI = "/usr/share/fonts/truetype/noto/NotoKufiArabic-Regular.ttf"
F_KUFI_B = "/usr/share/fonts/truetype/noto/NotoKufiArabic-Bold.ttf"

STYLES = {
    "cream": {"top": (0xF7, 0xF1, 0xE3), "bot": (0xE6, 0xD7, 0xB8),
              "ink": (0x1C, 0x2A, 0x3A), "accent": (0xA8, 0x82, 0x3C),
              "muted": (0x6B, 0x5C, 0x3E), "arch": False},
    "green": {"top": (0x0B, 0x24, 0x1D), "bot": (0x15, 0x4A, 0x3B),
              "ink": (0xF5, 0xF0, 0xE3), "accent": (0xD2, 0xB0, 0x66),
              "muted": (0xB9, 0xC6, 0xB4), "arch": False},
    "navy": {"top": (0x0E, 0x1A, 0x30), "bot": (0x1E, 0x33, 0x59),
             "ink": (0xF4, 0xEE, 0xDD), "accent": (0xC9, 0xA7, 0x5C),
             "muted": (0xA9, 0xB4, 0xC6), "arch": False},
    "arch": {"top": (0xF8, 0xF2, 0xE5), "bot": (0xEE, 0xE1, 0xC6),
             "ink": (0x1B, 0x28, 0x37), "accent": (0xB0, 0x8D, 0x3F),
             "muted": (0x6B, 0x5C, 0x3E), "arch": True},
}

SAFE_L, SAFE_R = 96, W - 96
TEXT_MAX_W = 820
TEXT_TOP, TEXT_BOT = 430, 1400


def font(path, size):
    return ImageFont.truetype(path, size)


def gradient(style):
    top, bot = style["top"], style["bot"]
    img = Image.new("RGB", (W, H))
    d = ImageDraw.Draw(img)
    for y in range(H):
        t = y / (H - 1)
        d.line([(0, y), (W, y)],
               fill=tuple(int(top[i] + (bot[i] - top[i]) * t) for i in range(3)))
    return img


def pattern(style):
    """Faint geometric star grid."""
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    accent = style["accent"]
    alpha = 16 if style["arch"] or style["top"][0] > 200 else 26
    col = accent + (alpha,)
    step = 180
    r = 58
    for gy in range(-1, H // step + 2):
        for gx in range(-1, W // step + 2):
            cx = gx * step + (step // 2 if gy % 2 else 0)
            cy = gy * step
            d.polygon([(cx, cy - r), (cx + r, cy), (cx, cy + r), (cx - r, cy)], outline=col)
            d.polygon([(cx, cy - r // 2), (cx + r // 2, cy), (cx, cy + r // 2), (cx - r // 2, cy)],
                      outline=col)
    return layer


def glow(style, bbox):
    """Soft halo behind the text block."""
    x0, y0, x1, y1 = bbox
    pad = 120
    box = (max(0, x0 - pad), max(0, y0 - pad), min(W, x1 + pad), min(H, y1 + pad))
    lay = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(lay)
    d.rounded_rectangle(box, radius=140, fill=110)
    lay = lay.filter(ImageFilter.GaussianBlur(90))
    col = (255, 255, 255) if style["top"][0] < 120 else (255, 255, 255)
    a = 26 if style["top"][0] < 120 else 70
    lay = lay.point(lambda v: int(v * a / 110))
    tint = Image.new("RGBA", (W, H), col + (255,))
    tint.putalpha(lay)
    return tint


def wrap(draw, text, fnt, max_w):
    words = text.split()
    lines, cur = [], ""
    for wd in words:
        trial = (cur + " " + wd).strip()
        if draw.textlength(trial, font=fnt, direction="rtl", language="ar") <= max_w or not cur:
            cur = trial
        else:
            lines.append(cur)
            cur = wd
    if cur:
        lines.append(cur)
    return lines


def fit(draw, text, path, max_w, max_h, start=74, low=38, lh=1.72):
    """Largest size whose wrapped block fits max_w x max_h."""
    size = start
    while size >= low:
        fnt = font(path, size)
        lines = wrap(draw, text, fnt, max_w)
        line_h = size * lh
        h = line_h * len(lines)
        widest = max(draw.textlength(l, font=fnt, direction="rtl", language="ar") for l in lines)
        if h <= max_h and widest <= max_w:
            return fnt, lines, size, line_h
        size -= 2
    fnt = font(path, low)
    lines = wrap(draw, text, fnt, max_w)
    return fnt, lines, low, low * lh


def text_layer(item, style):
    """RGBA layer holding the verse/dhikr plus its source lines."""
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    ink = style["ink"]
    accent = style["accent"]

    body = item["text"].strip()
    # keep waqf marks glued to the word before them so no line starts with one
    for mark in "\u06d6\u06d7\u06d8\u06d9\u06da\u06db\u06dc\u06dd":
        body = body.replace(" " + mark, mark)
    is_ayah = item.get("kind") == "ayah"
    fpath = F_NASKH if is_ayah else F_NASKH_SB
    max_h = 780 if not item.get("source2") else 700
    max_w = 770 if style["arch"] else TEXT_MAX_W
    fnt, lines, size, line_h = fit(d, body, fpath, max_w, max_h,
                                  start=72 if is_ayah else 68,
                                  lh=1.78 if is_ayah else 1.62)

    block_h = line_h * len(lines)
    # centre the block in the text zone
    y = TEXT_TOP + (TEXT_BOT - TEXT_TOP - block_h) / 2
    widths = [d.textlength(l, font=fnt, direction="rtl", language="ar") for l in lines]
    for line, lw in zip(lines, widths):
        d.text((W / 2, y + line_h / 2), line, font=fnt, fill=ink,
               anchor="mm", direction="rtl", language="ar")
        y += line_h

    block_top = TEXT_TOP + (TEXT_BOT - TEXT_TOP - block_h) / 2
    block_bot = block_top + block_h
    block_left = W / 2 - max(widths) / 2
    block_right = W / 2 + max(widths) / 2

    # ornament divider
    oy = block_bot + 54
    d.line([(W / 2 - 92, oy), (W / 2 - 22, oy)], fill=accent, width=3)
    d.line([(W / 2 + 22, oy), (W / 2 + 92, oy)], fill=accent, width=3)
    d.polygon([(W / 2, oy - 11), (W / 2 + 11, oy), (W / 2, oy + 11), (W / 2 - 11, oy)],
              outline=accent, width=3)

    # source line(s)
    fs = font(F_NASKH_SB, 42)
    src = item.get("source") or ""
    sy = oy + 62
    d.text((W / 2, sy), src, font=fs, fill=accent, anchor="mm",
           direction="rtl", language="ar")
    src_bot = sy + 26
    if item.get("source2"):
        f2 = font(F_NASKH, 36)
        sy2 = sy + 58
        d.text((W / 2, sy2), item["source2"], font=f2, fill=style["muted"], anchor="mm",
               direction="rtl", language="ar")
        src_bot = sy2 + 22

    meta = dict(size=size, lines=len(lines), block=(block_left, block_top, block_right, block_bot),
                src_bot=src_bot, line_h=line_h)
    return lay, meta


def background(style, meta):
    img = gradient(style)
    img = Image.alpha_composite(img.convert("RGBA"), pattern(style))

    # halo behind the text
    img = Image.alpha_composite(img, glow(style, meta["block"]))

    d = ImageDraw.Draw(img)
    accent = style["accent"]
    muted = style["muted"]

    # thin double frame, very quiet, ties the series together
    if not style["arch"]:
        fa = 58 if style["top"][0] < 120 else 34
        d.rectangle([34, 34, W - 34, H - 34], outline=accent + (fa,), width=2)
        d.rectangle([50, 50, W - 50, H - 50], outline=accent + (fa // 2,), width=1)

    if style["arch"]:
        x0, y0, x1, y1 = meta["block"]
        half = min(max((x1 - x0) / 2, 300) + 112, W / 2 - 68)
        ax0, ax1 = W / 2 - half, W / 2 + half
        ay0 = max(268, y0 - 130)
        ay1 = min(1660, meta["src_bot"] + 110)
        r = (ax1 - ax0) / 2
        d.arc([ax0, ay0, ax1, ay0 + (ax1 - ax0)], 180, 360, fill=accent, width=5)
        d.line([(ax0, ay0 + r), (ax0, ay1)], fill=accent, width=5)
        d.line([(ax1, ay0 + r), (ax1, ay1)], fill=accent, width=5)
        d.line([(ax0, ay1), (ax1, ay1)], fill=accent, width=5)
        inner = 26
        d.arc([ax0 + inner, ay0 + inner, ax1 - inner, ay0 + (ax1 - ax0) - inner], 180, 360,
              fill=accent, width=2)
        d.line([(ax0 + inner, ay0 + r), (ax0 + inner, ay1 - inner)], fill=accent, width=2)
        d.line([(ax1 - inner, ay0 + r), (ax1 - inner, ay1 - inner)], fill=accent, width=2)
        d.line([(ax0 + inner, ay1 - inner), (ax1 - inner, ay1 - inner)], fill=accent, width=2)

    # top wordmark
    d.text((W / 2, 176), "وِرد", font=font(F_KUFI_B, 62), fill=style["ink"], anchor="mm",
           direction="rtl", language="ar")
    d.line([(W / 2 - 70, 232), (W / 2 - 12, 232)], fill=accent, width=2)
    d.line([(W / 2 + 12, 232), (W / 2 + 70, 232)], fill=accent, width=2)
    d.polygon([(W / 2, 226), (W / 2 + 7, 232), (W / 2, 238), (W / 2 - 7, 232)], outline=accent)

    # bottom line
    d.text((W / 2, 1762), "أذكار وأدعية وقُرآن", font=font(F_NASKH, 36), fill=muted,
           anchor="mm", direction="rtl", language="ar")
    for sx in (-1, 1):
        cx = W / 2 + sx * 150
        d.polygon([(cx, 1756), (cx + 6, 1762), (cx, 1768), (cx - 6, 1762)], outline=accent)
        d.line([(cx + sx * 14, 1762), (cx + sx * 46, 1762)], fill=accent, width=2)
    return img.convert("RGB")


def audio_for(item, workdir):
    if item.get("kind") != "ayah":
        return None
    path = os.path.join(workdir, "voice.mp3")
    urls = item.get("audio_urls") or ([item["audio_url"]] if item.get("audio_url") else [])
    if not urls:
        raise SystemExit("ayah item %s has no audio_url" % item.get("id"))
    parts = []
    for i, u in enumerate(urls):
        p = os.path.join(workdir, "a%d.mp3" % i)
        subprocess.run(["curl", "-sSfL", "-o", p, u], check=True)
        parts.append(p)
    if len(parts) == 1:
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", parts[0], "-c", "copy", path], check=True)
    else:
        lst = os.path.join(workdir, "list.txt")
        with open(lst, "w") as fh:
            for p in parts:
                fh.write("file '%s'\n" % p)
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0",
                        "-i", lst, "-c", "copy", path], check=True)
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                "-of", "csv=p=0", path], capture_output=True, text=True,
                               check=True).stdout.strip())
    return path, dur


def render(item, outdir, dry=False):
    style = STYLES[item.get("style") or "cream"]
    with tempfile.TemporaryDirectory() as wd:
        lay, meta = text_layer(item, style)
        bg = background(style, meta)

        voice = audio_for(item, wd)
        if voice:
            apath, adur = voice
            dur = round(adur + 1.6, 2)
        else:
            apath, dur = None, float(item.get("duration") or 12.0)

        lay.save(os.path.join(wd, "text.png"))
        bg.save(os.path.join(wd, "bg.png"))

        name = item.get("file") or ("status/wird-status-%s.mp4" % item["id"])
        out = os.path.join(outdir, os.path.basename(name))
        if dry:
            print(json.dumps(dict(item=item["id"], size=meta["size"], lines=meta["lines"],
                                  block=[round(v) for v in meta["block"]],
                                  src_bot=round(meta["src_bot"]), dur=dur), ensure_ascii=False))
            return None

        fade_st = 0.35
        fade_d = 0.9
        fc = (
            "[0:v]format=rgba[bg];"
            "[1:v]format=rgba,fade=t=in:st=%.2f:d=%.2f:alpha=1[txt];"
            "[bg][txt]overlay=x=0:y='if(lt(t,%.2f),30*(1-t/%.2f),0)':format=auto,"
            "format=yuv420p[v]" % (fade_st, fade_d, fade_st + fade_d, fade_st + fade_d)
        )
        cmd = ["ffmpeg", "-y", "-v", "error", "-loop", "1", "-framerate", str(FPS),
               "-i", os.path.join(wd, "bg.png"),
               "-loop", "1", "-framerate", str(FPS), "-i", os.path.join(wd, "text.png")]
        if apath:
            cmd += ["-i", apath, "-filter_complex", fc,
                    "-af", "adelay=600|600,afade=t=out:st=%.2f:d=0.6,apad" % max(0.1, dur - 0.9)]
        else:
            cmd += ["-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo", "-filter_complex", fc]
        cmd += ["-map", "0:v:0" if False else "[v]", "-map", "2:a:0", "-t", "%.2f" % dur,
                "-r", str(FPS), "-c:v", "libx264", "-profile:v", "high", "-level", "4.1",
                "-pix_fmt", "yuv420p", "-crf", "20", "-preset", "medium",
                "-c:a", "aac", "-b:a", "128k", "-ar", "44100", "-movflags", "+faststart", out]
        subprocess.run(cmd, check=True)
        size = os.path.getsize(out)
        print(json.dumps(dict(item=item["id"], file=name, dur=dur, bytes=size,
                              text_size=meta["size"], lines=meta["lines"],
                              src_bot=round(meta["src_bot"])), ensure_ascii=False))
        return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--id", required=True)
    ap.add_argument("--out", default=os.path.join(HERE, "out"))
    ap.add_argument("--dry", action="store_true")
    ap.add_argument("--frames", default="", help="seconds to also dump as PNG, e.g. 1,4")
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    data = json.load(open(CONTENT, encoding="utf-8"))
    item = next((i for i in data["items"] if i["id"] == a.id), None)
    if not item:
        raise SystemExit("no item with id %s" % a.id)
    out = render(item, a.out, dry=a.dry)
    if out and a.frames:
        for t in a.frames.split(","):
            png = os.path.join(a.out, "%s@%ss.png" % (a.id, t))
            subprocess.run(["ffmpeg", "-y", "-v", "error", "-ss", t, "-i", out,
                            "-frames:v", "1", png], check=True)
            print("frame", png)


if __name__ == "__main__":
    main()
