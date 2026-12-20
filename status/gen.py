#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Render Wird daily status videos (1080x1920, 9:16) from HTML templates."""
import argparse, json, os, subprocess, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
BUILD = os.path.join(ROOT, "build")
os.makedirs(BUILD, exist_ok=True)

BADGE = os.path.join(ROOT, "assets", "badge.png")
if not os.path.exists(BADGE):
    BADGE = os.path.join(ROOT, "badge0.png")

COMMON_HEAD = """<!doctype html>
<html lang="ar" dir="rtl" data-layer="all">
<head>
<meta charset="utf-8">
<style>
  html{--paint:__PAINT__;}
  html[data-layer="t1"],html[data-layer="t2"],html[data-layer="t3"],html[data-layer="t4"]{--paint:transparent;}
  html[data-layer="t1"],html[data-layer="t2"],html[data-layer="t3"],html[data-layer="t4"]{background:transparent}
  html,body{margin:0;padding:0;width:1080px;height:1920px;overflow:hidden;background:__BODYBG__}
  html[data-layer="t1"] body,html[data-layer="t2"] body,html[data-layer="t3"] body,html[data-layer="t4"] body{background:transparent}
  body{font-family:"Noto Sans Arabic","Segoe UI",sans-serif;-webkit-font-smoothing:antialiased}
  .stage{position:relative;width:1080px;height:1920px;background:var(--paint);}
  .brand{display:flex;align-items:center;justify-content:center;gap:16px}
  .badge{width:66px;height:66px;border-radius:50%;background:url(__BADGE__) center/100% 100% no-repeat}
  .name{font-size:41px;font-weight:700;letter-spacing:.5px}
  .text{margin:0;font-family:"Noto Naskh Arabic",serif;font-size:__SIZE__px;line-height:__LH__;
    text-align:center;text-wrap:balance;max-width:__MAXW__px}
  html[data-layer="bg"] .t1,html[data-layer="bg"] .t2,html[data-layer="bg"] .t3,html[data-layer="bg"] .t4{visibility:hidden}
  html[data-layer="t1"] .bgonly,html[data-layer="t1"] .t2,html[data-layer="t1"] .t3,html[data-layer="t1"] .t4{visibility:hidden}
  html[data-layer="t2"] .bgonly,html[data-layer="t2"] .t1,html[data-layer="t2"] .t3,html[data-layer="t2"] .t4{visibility:hidden}
  html[data-layer="t3"] .bgonly,html[data-layer="t3"] .t1,html[data-layer="t3"] .t2,html[data-layer="t3"] .t4{visibility:hidden}
  html[data-layer="t4"] .bgonly,html[data-layer="t4"] .t1,html[data-layer="t4"] .t2,html[data-layer="t4"] .t3{visibility:hidden}
  __EXTRA__
</style>
</head>
<body>
<div class="stage">
__BODY__
</div>
<script>
  var p = new URLSearchParams(location.search);
  document.documentElement.setAttribute('data-layer', p.get('layer') || 'all');
</script>
__SCRIPT__
</body>
</html>
"""

CSS_A = """
  .grain{position:absolute;inset:0;opacity:.5;background-image:radial-gradient(rgba(21,38,32,.05) 1px, transparent 1px);background-size:4px 4px}
  .frame{position:absolute;inset:62px;border:2px solid #e4ddcd;border-radius:46px}
  .frame2{position:absolute;inset:86px;border:1px solid rgba(176,133,47,.20);border-radius:32px}
  .content{position:absolute;inset:0;padding:352px 130px 268px;display:flex;flex-direction:column;box-sizing:border-box}
  .top{text-align:center}
  .orn{display:flex;align-items:center;justify-content:center;gap:16px;height:14px}
  .orn i{display:block;height:1px;width:96px}
  .orn i:first-child{background:linear-gradient(90deg,rgba(228,221,205,0),#d8cdb4)}
  .orn i:last-child{background:linear-gradient(90deg,#d8cdb4,rgba(228,221,205,0))}
  .orn b{display:block;width:13px;height:13px;background:#0e6a5b;opacity:.55;transform:rotate(45deg)}
  .label{margin-top:26px;font-size:33px;letter-spacing:7px;color:#61756b}
  .mid{flex:1;display:flex;align-items:center;justify-content:center}
  .text{color:#152620}
  .bottom{text-align:center}
  .meta{display:flex;align-items:center;justify-content:center;gap:16px;font-size:30px;color:#61756b}
  .dia{display:block;width:11px;height:11px;background:#b0852f;opacity:.8;transform:rotate(45deg)}
  .credit{margin-top:16px;font-size:24px;color:#8a9a92;letter-spacing:1px}
  .rule{width:58%;height:1px;margin:32px auto 30px;background:linear-gradient(90deg,rgba(228,221,205,0),#ddd2b9,rgba(228,221,205,0))}
  .name{color:#152620}
"""

BODY_A = """
  <div class="bgonly grain"></div>
  <div class="bgonly frame"></div>
  <div class="bgonly frame2"></div>
  <div class="content">
    <div class="top t1">
      <div class="orn"><i></i><b></b><i></i></div>
      <div class="label">__LABEL__</div>
    </div>
    <div class="mid t2"><p class="text">__TEXT__</p></div>
    <div class="bottom t3">
      <div class="meta"><span class="dia"></span><span>__META__</span></div>
      __CREDIT__
      <div class="rule"></div>
      <div class="brand"><span class="badge"></span><span class="name">وِرد</span></div>
    </div>
  </div>
"""

CSS_B = """
  .glow{position:absolute;left:50%;top:900px;width:1500px;height:1500px;margin-left:-750px;margin-top:-750px;background:radial-gradient(circle, rgba(215,173,96,.10) 0%, rgba(215,173,96,.04) 42%, rgba(0,0,0,0) 68%)}
  .frame{position:absolute;inset:62px;border:2px solid rgba(215,173,96,.50);border-radius:46px}
  .frame2{position:absolute;inset:88px;border:1px solid rgba(215,173,96,.20);border-radius:32px}
  .corner{position:absolute;width:15px;height:15px;background:#d7ad60;transform:rotate(45deg);opacity:.85}
  .c1{top:55px;right:55px} .c2{top:55px;left:55px} .c3{bottom:55px;right:55px} .c4{bottom:55px;left:55px}
  .content{position:absolute;inset:0;padding:352px 130px 268px;display:flex;flex-direction:column;box-sizing:border-box}
  .top{text-align:center}
  .orn{display:flex;align-items:center;justify-content:center;gap:16px;height:14px}
  .orn i{display:block;height:1px;width:96px}
  .orn i:first-child{background:linear-gradient(90deg,rgba(215,173,96,0),rgba(215,173,96,.75))}
  .orn i:last-child{background:linear-gradient(90deg,rgba(215,173,96,.75),rgba(215,173,96,0))}
  .orn b{display:block;width:13px;height:13px;background:#d7ad60;transform:rotate(45deg)}
  .label{margin-top:26px;font-size:33px;letter-spacing:7px;color:#d7ad60;opacity:.92}
  .mid{flex:1;display:flex;align-items:center;justify-content:center}
  .text{color:#efe8da;text-shadow:0 0 46px rgba(215,173,96,.28), 0 0 12px rgba(215,173,96,.14)}
  .bottom{text-align:center}
  .meta{display:flex;align-items:center;justify-content:center;gap:16px;font-size:30px;color:rgba(215,173,96,.82)}
  .dia{display:block;width:11px;height:11px;background:#d7ad60;transform:rotate(45deg);opacity:.9}
  .credit{margin-top:16px;font-size:24px;color:rgba(239,232,218,.42);letter-spacing:1px}
  .sall{font-family:"Noto Naskh Arabic",serif;font-size:62px;color:rgba(215,173,96,.9);margin:0;line-height:1}
  .rule{width:58%;height:1px;margin:30px auto 30px;background:linear-gradient(90deg,rgba(215,173,96,0),rgba(215,173,96,.55),rgba(215,173,96,0))}
  .badge{box-shadow:0 0 0 1px rgba(215,173,96,.35), 0 6px 22px rgba(0,0,0,.45)}
  .name{color:#efe8da}
"""

BODY_B = """
  <div class="bgonly glow"></div>
  <div class="bgonly frame"></div>
  <div class="bgonly frame2"></div>
  <div class="bgonly corner c1"></div><div class="bgonly corner c2"></div>
  <div class="bgonly corner c3"></div><div class="bgonly corner c4"></div>
  <div class="content">
    <div class="top t1">
      <div class="orn"><i></i><b></b><i></i></div>
      <div class="label">__LABEL__</div>
    </div>
    <div class="mid t2"><p class="text">__TEXT__</p></div>
    <div class="bottom t3">
      __METAHTML__
      __CREDIT__
      <div class="rule"></div>
      <div class="brand"><span class="badge"></span><span class="name">وِرد</span></div>
    </div>
  </div>
"""

CSS_C = """
  .veil{position:absolute;inset:0;background:radial-gradient(120% 70% at 50% 108%, rgba(5,26,23,.55) 0%, rgba(5,26,23,0) 58%)}
  .content{position:absolute;inset:0;padding:300px 110px 250px;display:flex;flex-direction:column;align-items:center;box-sizing:border-box}
  .label{font-size:33px;letter-spacing:8px;color:rgba(244,239,226,.86)}
  .sub{margin-top:16px;width:150px;height:1px;background:linear-gradient(90deg,rgba(215,173,96,0),rgba(215,173,96,.85),rgba(215,173,96,0))}
  .medallion{position:relative;width:600px;height:600px;margin:46px auto 0}
  .bead{position:absolute;width:17px;height:17px;border-radius:50%;background:rgba(244,239,226,.34);box-shadow:0 0 0 1px rgba(244,239,226,.10)}
  .bead.on{background:#e8c07a;box-shadow:0 0 16px rgba(232,192,122,.55), 0 0 0 1px rgba(232,192,122,.4)}
  .ringline{position:absolute;left:50%;top:50%;width:486px;height:486px;margin:-243px 0 0 -243px;border-radius:50%;border:1px solid rgba(244,239,226,.13)}
  .count{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center}
  .num{font-family:"Noto Naskh Arabic",serif;font-size:150px;line-height:1;color:#f4efe2;text-shadow:0 0 44px rgba(232,192,122,.28)}
  .numcap{margin-top:16px;font-size:28px;letter-spacing:5px;color:rgba(232,192,122,.92)}
  .dhikr{flex:1;display:flex;align-items:center;justify-content:center;text-align:center;width:100%}
  .text{color:#f7f2e6;text-shadow:0 2px 30px rgba(4,30,26,.35)}
  .source{margin-top:24px;font-size:27px;letter-spacing:3px;color:rgba(244,239,226,.55)}
  .credit{margin-top:10px;font-size:22px;letter-spacing:1px;color:rgba(244,239,226,.45)}
  .foot{width:100%;text-align:center}
  .rule{width:46%;height:1px;margin:0 auto 28px;background:linear-gradient(90deg,rgba(244,239,226,0),rgba(244,239,226,.5),rgba(244,239,226,0))}
  .badge{box-shadow:0 0 0 1px rgba(244,239,226,.28), 0 8px 24px rgba(0,0,0,.28)}
  .name{color:#f7f2e6}
"""

BODY_C = """
  <div class="bgonly veil"></div>
  <div class="content">
    <div class="t1">
      <div class="label">__LABEL__</div>
      <div class="sub"></div>
    </div>
    __MEDALLION__
    <div class="dhikr t3">
      <div><p class="text">__TEXT__</p><div class="source">__META__</div>__CREDIT__</div>
    </div>
    <div class="foot t4">
      <div class="rule"></div>
      <div class="brand"><span class="badge"></span><span class="name">وِرد</span></div>
    </div>
  </div>
"""

BEADS_JS = """
<script>
(function () {
  var box = document.querySelector('.medallion');
  if (!box) return;
  var R = 291, N = 33, filled = 9;
  for (var i = 0; i < N; i++) {
    var a = (-90 + i * (360 / N)) * Math.PI / 180;
    var b = document.createElement('div');
    b.className = 'bead' + (i < filled ? ' on' : '');
    b.style.left = (300 + R * Math.cos(a) - 8.5) + 'px';
    b.style.top = (300 + R * Math.sin(a) - 8.5) + 'px';
    box.appendChild(b);
  }
})();
</script>
"""

CSS_D = """
  .arch{position:absolute;left:50%;top:300px;width:840px;height:1270px;margin-left:-420px;
    border:2px solid rgba(176,133,47,.55);border-radius:420px 420px 28px 28px}
  .arch2{position:absolute;left:50%;top:322px;width:796px;height:1226px;margin-left:-398px;
    border:1px solid rgba(176,133,47,.22);border-radius:398px 398px 22px 22px}
  .label{position:absolute;top:430px;left:0;right:0;text-align:center;font-size:33px;letter-spacing:8px;color:#0e6a5b;opacity:.85}
  .body{position:absolute;top:520px;left:150px;right:150px;height:900px;display:flex;align-items:center;justify-content:center}
  .text{color:#152620}
  .meta{position:absolute;top:1606px;left:0;right:0;text-align:center;font-size:30px;color:#61756b}
  .credit{position:absolute;top:1652px;left:0;right:0;text-align:center;font-size:24px;color:#8a9a92;letter-spacing:1px}
  .brand{position:absolute;top:1748px;left:0;right:0}
  .name{color:#152620}
"""

BODY_D = """
  <div class="bgonly grain"></div>
  <div class="bgonly arch"></div>
  <div class="bgonly arch2"></div>
  <div class="label t1">__LABEL__</div>
  <div class="body t2"><p class="text">__TEXT__</p></div>
  <div class="meta t3">__META__</div>
  __CREDIT__
  <div class="brand t3"><span class="badge"></span><span class="name">وِرد</span></div>
"""

PAINTS = {
    "A": "radial-gradient(115% 75% at 50% 26%, #fffdf7 0%, #f9f5ec 46%, #f2ebdb 78%, #ece3d0 100%)",
    "B": "radial-gradient(90% 62% at 50% 38%, #16342b 0%, #0e2019 42%, #08110d 74%, #050c09 100%)",
    "C": "radial-gradient(85% 55% at 50% 22%, #1a9c84 0%, #128b76 32%, #0e6a5b 62%, #0a4f45 88%, #083f37 100%)",
    "D": "radial-gradient(120% 80% at 50% 20%, #fffdf7 0%, #f8f4ea 50%, #f1e9d8 100%)",
}
BODYBG = {"A": "#f7f3ea", "B": "#0a1512", "C": "#0e6a5b", "D": "#f7f3ea"}
CSS = {"A": CSS_A, "B": CSS_B, "C": CSS_C, "D": CSS_D}
BODY = {"A": BODY_A, "B": BODY_B, "C": BODY_C, "D": BODY_D}


def size_for(text, style):
    n = len(text)
    if style == "D":
        base = [(60, 100), (110, 92), (170, 82), (230, 72)]
    else:
        base = [(60, 104), (110, 96), (170, 86), (230, 76)]
    for lim, s in base:
        if n <= lim:
            return s
    return 66


def html_for(it):
    st = it["style"]
    size = it.get("size") or size_for(it["text"], st)
    credit = ""
    if it.get("credit"):
        credit = '<div class="credit t3">' + it["credit"] + "</div>"
    metahtml = ""
    if st == "B":
        if it.get("sall"):
            metahtml = '<p class="sall">\ufdfa</p>'
        else:
            metahtml = '<div class="meta"><span class="dia"></span><span>' + it.get("meta", "") + "</span></div>"
    body = BODY[st]
    body = (body.replace("__LABEL__", it["label"])
                .replace("__TEXT__", it["text"])
                .replace("__META__", it.get("meta", ""))
                .replace("__METAHTML__", metahtml)
                .replace("__CREDIT__", credit)
                .replace("__MEDALLION__", "" if it.get("nomeda") else
                    '<div class="medallion t2"><div class="ringline"></div><div class="count">' +
                    '<div class="num">' + it.get("num", "٣٣") + '</div>' +
                    '<div class="numcap">' + it.get("numcap", "سُبْحَة") + '</div></div></div>')
                .replace("__NUM__", it.get("num", "٣٣"))
                .replace("__NUMCAP__", it.get("numcap", "سُبْحَة")))
    extra = CSS[st]
    script = BEADS_JS if st == "C" else ""
    h = (COMMON_HEAD
         .replace("__PAINT__", PAINTS[st])
         .replace("__BODYBG__", BODYBG[st])
         .replace("__BADGE__", BADGE)
         .replace("__SIZE__", str(size))
         .replace("__LH__", "1.78" if st != "C" else "1.74")
         .replace("__MAXW__", "820" if st != "D" else "720")
         .replace("__EXTRA__", extra)
         .replace("__BODY__", body)
         .replace("__SCRIPT__", script))
    return h


def shot(html, layer, out, scale, transparent):
    cmd = ["google-chrome", "--headless=new", "--no-sandbox", "--disable-gpu",
           "--hide-scrollbars", "--force-device-scale-factor=" + str(scale),
           "--window-size=1080,1920", "--virtual-time-budget=2500",
           "--screenshot=" + out]
    if transparent:
        cmd.append("--default-background-color=00000000")
    cmd.append("file://" + html + "?layer=" + layer)
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def run(cmd):
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)


def build(it):
    vid = it["id"]
    html = os.path.join(BUILD, vid + ".html")
    open(html, "w", encoding="utf-8").write(html_for(it))
    layers = ["t1", "t2", "t3", "t4"] if it["style"] == "C" else ["t1", "t2", "t3"]
    bg = os.path.join(BUILD, vid + "-bg.png")
    shot(html, "bg", bg, 2, False)
    for L in layers:
        shot(html, L, os.path.join(BUILD, vid + "-" + L + ".png"), 1, True)

    # audio
    dur = None
    aargs = []
    if it.get("audio_url"):
        wav = os.path.join(BUILD, vid + ".wav")
        subprocess.run(["ffmpeg", "-y", "-i", it["audio_url"], "-ar", "44100", "-ac", "2", wav],
                       check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
        d = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                            "-of", "csv=p=0", wav], capture_output=True, text=True).stdout.strip()
        dur = 1.0 + float(d) + 1.35
        aargs = ["-i", wav]
    elif it.get("audio"):
        mp3s = []
        for code in it["audio"]:
            p = os.path.join(ROOT, "mp3", code + ".mp3")
            if not os.path.exists(p):
                os.makedirs(os.path.join(ROOT, "mp3"), exist_ok=True)
                subprocess.run(["curl", "-sSfL", "-o", p,
                                "https://everyayah.com/data/Alafasy_128kbps/" + code + ".mp3"], check=True)
            mp3s.append(p)
        wav = os.path.join(BUILD, vid + ".wav")
        if len(mp3s) == 1:
            run(["ffmpeg", "-y", "-i", mp3s[0], "-ar", "44100", "-ac", "2", wav])
        else:
            lst = os.path.join(BUILD, vid + "-list.txt")
            with open(lst, "w") as f:
                for p in mp3s:
                    f.write("file '" + p + "'\n")
            run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", lst,
                 "-ar", "44100", "-ac", "2", wav])
        d = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                            "-of", "csv=p=0", wav], capture_output=True, text=True).stdout.strip()
        dur = 1.0 + float(d) + 1.35
        aargs = ["-i", wav]
    elif it.get("voice"):
        wav = os.path.join(BUILD, vid + ".wav")
        subprocess.run(["ffmpeg", "-y", "-i", os.path.join(ROOT, it["voice"]),
                        "-ar", "44100", "-ac", "2", wav], check=True,
                       stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
        d = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                            "-of", "csv=p=0", wav], capture_output=True, text=True).stdout.strip()
        dur = 1.0 + float(d) + 1.35
        aargs = ["-i", wav]
    else:
        dur = it.get("dur", 10.5)

    from PIL import Image
    im = Image.open(bg)
    im.resize((1440, 2560), Image.LANCZOS).save(bg)
    frames = int(round(dur * 24))
    mp4 = it.get("out") or os.path.join(BUILD, vid + ".mp4")
    fc = ("[0:v]zoompan=z='1+0.00026*on':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=%d:s=1080x1920:fps=24[bg];"
          % frames)
    # fade schedule
    sched = [("t1", 0.30, 0.45), ("t2", 0.80, 0.60), ("t3", 1.55, 0.55), ("t4", 2.20, 0.55)]
    if it["style"] == "C":
        sched = [("t1", 0.30, 0.45), ("t2", 0.75, 0.65), ("t3", 1.50, 0.65), ("t4", 2.20, 0.55)]
    ins = []
    for i, L in enumerate(layers):
        st, d_ = sched[i][1], sched[i][2]
        fc += "[%d:v]format=rgba,fade=t=in:st=%.2f:d=%.2f:alpha=1[%s];" % (i + 1, st, d_, L)
        ins.append("[%s]" % L)
    prev = "[bg]"
    for i, L in enumerate(layers):
        st = sched[i][1]
        y = "0"
        if L == "t2":
            y = "'16-16*min(1,max(0,(t-%.2f)/%.2f))'" % (st, sched[i][2])
        out = "[o%d]" % (i + 1) if i < len(layers) - 1 else "[ov]"
        fc += "%s%s overlay=0:%s%s;" % (prev, ins[i], y, out)
        prev = out
    fc += "[ov]fade=t=in:st=0:d=0.35,format=yuv420p[v]"
    if aargs:
        fc += ";[%d:a]adelay=1000|1000,afade=t=in:st=1.0:d=0.10,afade=t=out:st=%.2f:d=0.45,apad[a]" % (len(layers) + 1, dur - 0.55)

    cmd = ["ffmpeg", "-y", "-i", bg]
    for L in layers:
        cmd += ["-loop", "1", "-t", "%.2f" % dur, "-i", os.path.join(BUILD, vid + "-" + L + ".png")]
    cmd += aargs
    cmd += ["-filter_complex", fc, "-map", "[v]"]
    if aargs:
        cmd += ["-map", "[a]", "-c:a", "aac", "-b:a", "128k"]
    cmd += ["-t", "%.2f" % dur, "-c:v", "libx264", "-preset", "veryfast", "-crf", "21",
            "-pix_fmt", "yuv420p", "-r", "24", "-movflags", "+faststart", mp4]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    # poster
    subprocess.run(["ffmpeg", "-y", "-ss", "4", "-i", mp4, "-frames:v", "1",
                    "-vf", "scale=540:960", os.path.splitext(mp4)[0] + ".jpg"],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    print("done", vid, round(dur, 2), os.path.getsize(mp4))


STYLE = {"cream": "A", "navy": "B", "green": "C", "arch": "D"}
LABEL = {"ayah": "آيــة اليــوم", "dhikr": "ذِكــر اليــوم",
         "salawat": "الصلاة على النبي", "dua": "دعــاء اليــوم"}


def spec_from(entry, outdir):
    kind = entry.get("kind", "dhikr")
    st = STYLE.get(entry.get("style", "cream"), "A")
    name = "wird-status-" + entry["id"] + ".mp4"
    spec = {
        "id": entry["id"], "style": st, "label": LABEL.get(kind, "وِرد"),
        "text": entry.get("text", ""), "meta": entry.get("source", ""),
        "credit": entry.get("source2", "") if kind == "ayah" else "",
        "out": os.path.join(outdir, name),
    }
    if kind == "ayah":
        surah, ayah = entry.get("surah"), entry.get("ayah")
        if surah and ayah:
            spec["audio"] = ["%03d%03d" % (int(surah), int(ayah))]
        elif entry.get("audio_url"):
            spec["audio_url"] = entry["audio_url"]
        else:
            spec["dur"] = 10.5
    else:
        spec["dur"] = 10.5
    if st == "B" and kind == "salawat":
        spec["sall"] = True
    if st == "C":
        if kind == "dhikr":
            spec["num"] = "٣٣"
            spec["numcap"] = "سُبْحَة"
        else:
            spec["nomeda"] = True
    return spec


def main():
    ap = argparse.ArgumentParser(description="render one Wird status video")
    ap.add_argument("--id", required=True, help="content.json entry id (a date, e.g. 2026-12-31)")
    ap.add_argument("--content", default=os.path.join(ROOT, "content.json"))
    ap.add_argument("--out", default=ROOT, help="output directory (default: next to gen.py)")
    ap.add_argument("--dry", action="store_true")
    a = ap.parse_args()

    doc = json.load(open(a.content, encoding="utf-8"))
    entries = doc.get("items", doc if isinstance(doc, list) else [])
    entry = None
    for e in entries:
        if e.get("id") == a.id:
            entry = e
            break
    if entry is None:
        raise SystemExit("no entry with id %r in %s" % (a.id, a.content))

    os.makedirs(a.out, exist_ok=True)
    spec = spec_from(entry, a.out)
    if a.dry:
        print(json.dumps({"id": spec["id"], "style": spec["style"], "out": spec["out"],
                          "audio": spec.get("audio") or spec.get("audio_url") or None},
                         ensure_ascii=False))
        return
    build(spec)


if __name__ == "__main__":
    main()
