/* وِرد — الثيمات
   عشرين ثيم بيغيّروا ألوان التطبيق كله (المصحف والسبحة والمواقيت)،
   كلهم من زرار واحد في الشريط العلوي، والاختيار محفوظ على الجهاز. */
(function () {
  "use strict";

  var KEY = "wird.theme.v1";

  /* bg / surface / ink / accent / gold — والباقي بيتحسب منهم */
  var THEMES = [
    { id: "wird",    name: "وِرد",        bg: "#f7f3ea", surface: "#fffdf7", ink: "#152620", accent: "#0e6a5b", gold: "#b0852f" },
    { id: "hibr",    name: "حبر",         bg: "#f3f6fb", surface: "#ffffff", ink: "#101c33", accent: "#1d3a6e", gold: "#a97c2f" },
    { id: "zaytun",  name: "زيتون",       bg: "#f4f4e8", surface: "#fffff8", ink: "#232a15", accent: "#5c6b2f", gold: "#9a7a2e" },
    { id: "raml",    name: "رمل",         bg: "#f8f1e4", surface: "#fffaf0", ink: "#2a2016", accent: "#a9713b", gold: "#8d5a24" },
    { id: "sama",    name: "سما",         bg: "#eef6fb", surface: "#ffffff", ink: "#122231", accent: "#1c6f9c", gold: "#a9803a" },
    { id: "ward",    name: "ورد",         bg: "#fdf1f3", surface: "#fffafb", ink: "#33161d", accent: "#b23a5b", gold: "#b07a3a" },
    { id: "banafsig",name: "بنفسج",       bg: "#f5f0fb", surface: "#fdfaff", ink: "#241534", accent: "#6b3fa0", gold: "#a8792f" },
    { id: "nahas",   name: "نحاس",        bg: "#f7efe6", surface: "#fffaf3", ink: "#2b1d12", accent: "#8a4b22", gold: "#a87433" },
    { id: "na3na3",  name: "نعناع",       bg: "#eefaf3", surface: "#ffffff", ink: "#0f2418", accent: "#12855f", gold: "#a5862f" },
    { id: "turkuz",  name: "تركواز",      bg: "#eafaf9", surface: "#fafffe", ink: "#0d2624", accent: "#0f7f86", gold: "#a8823a" },
    { id: "3asal",   name: "عسل",         bg: "#fdf6e3", surface: "#fffcf2", ink: "#2c2413", accent: "#b07d1a", gold: "#96641a" },
    { id: "ahwa",    name: "قهوة",        bg: "#f3ece5", surface: "#fdf9f5", ink: "#2a1f16", accent: "#5a3d2b", gold: "#a3762f" },
    { id: "ramadi",  name: "رمادي دافئ",  bg: "#f2f1ee", surface: "#fdfcfa", ink: "#1e2220", accent: "#4a5750", gold: "#8f7a45" },
    { id: "khareef", name: "خريف",        bg: "#fdf0e3", surface: "#fff9f2", ink: "#2e1c0e", accent: "#c05a1e", gold: "#a06018" },
    { id: "abyad",   name: "أبيض",        bg: "#ffffff", surface: "#ffffff", ink: "#141414", accent: "#2b2b2b", gold: "#8a8a8a" },
    { id: "layl",    name: "ليل",         dark: true, bg: "#0a1512", surface: "#11201b", ink: "#e9f2ee", accent: "#45c3a2", gold: "#d7ad60" },
    { id: "zomorod", name: "زمرد",        dark: true, bg: "#06140f", surface: "#0b1d16", ink: "#e4f7ee", accent: "#2fd39a", gold: "#cfae63" },
    { id: "lailazraq", name: "ليل أزرق",  dark: true, bg: "#0b1220", surface: "#121b2d", ink: "#e6eefb", accent: "#6fb3ff", gold: "#c9a463" },
    { id: "lailbanaf", name: "ليل بنفسجي",dark: true, bg: "#120e1c", surface: "#1a1428", ink: "#efe9fb", accent: "#b79cff", gold: "#cdaa66" },
    { id: "fahm",    name: "فحم",         dark: true, bg: "#171a1b", surface: "#1f2324", ink: "#eef2f1", accent: "#9fd3c7", gold: "#c9a35f" }
  ];

  /* ---------- أدوات ألوان ---------- */
  function hex(c) {
    c = c.replace("#", "");
    if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
    return [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)];
  }
  function toHex(a) {
    return "#" + a.map(function (v) {
      var s = Math.max(0, Math.min(255, Math.round(v))).toString(16);
      return s.length === 1 ? "0" + s : s;
    }).join("");
  }
  function mix(a, b, t) {
    var A = hex(a), B = hex(b);
    return toHex([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]);
  }
  function shade(a, t) { return t < 0 ? mix(a, "#000000", -t) : mix(a, "#ffffff", t); }

  function vars(t) {
    var dark = !!t.dark;
    var bg2 = dark ? shade(t.bg, 0.06) : shade(t.bg, -0.045);
    var surface2 = dark ? shade(t.surface, 0.07) : shade(t.surface, -0.03);
    var muted = mix(t.ink, t.bg, 0.45);
    var line = mix(t.ink, t.bg, dark ? 0.82 : 0.88);
    var soft = mix(t.accent, t.surface, dark ? 0.80 : 0.86);
    var accent2 = dark ? shade(t.accent, 0.18) : shade(t.accent, 0.14);
    var onAccent = "#ffffff";
    if (!dark) {
      var A = hex(t.accent);
      var lum = (0.299 * A[0] + 0.587 * A[1] + 0.114 * A[2]) / 255;
      if (lum > 0.66) onAccent = "#0b1a16";
    } else {
      var B = hex(t.accent);
      var lum2 = (0.299 * B[0] + 0.587 * B[1] + 0.114 * B[2]) / 255;
      if (lum2 > 0.62) onAccent = "#06211a";
    }
    var shadow = dark ? "0 14px 34px rgba(0,0,0,.55)" : "0 12px 34px rgba(20,45,35,.10)";
    return [
      "--bg:" + t.bg, "--bg2:" + bg2, "--surface:" + t.surface, "--surface2:" + surface2,
      "--ink:" + t.ink, "--muted:" + muted, "--line:" + line,
      "--accent:" + t.accent, "--accent2:" + accent2, "--on-accent:" + onAccent,
      "--soft:" + soft, "--gold:" + t.gold, "--shadow:" + shadow
    ].join(";");
  }

  function byId(id) {
    for (var i = 0; i < THEMES.length; i++) if (THEMES[i].id === id) return THEMES[i];
    return null;
  }
  function current() {
    var id = null;
    try { id = localStorage.getItem(KEY); } catch (e) {}
    return byId(id) || THEMES[0];
  }
  function setCurrent(id) { try { localStorage.setItem(KEY, id); } catch (e) {} }

  function apply(t) {
    var css = ".wird-app,.wird-app[data-theme=\"dark\"],.wird-app[data-theme=\"light\"]{" + vars(t) + "}";
    var st = document.getElementById("wird-theme-css");
    if (!st) {
      st = document.createElement("style");
      st.id = "wird-theme-css";
      document.head.appendChild(st);
    }
    st.textContent = css;
    document.documentElement.setAttribute("data-wird-theme", t.id);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", t.bg);
  }

  /* ---------- الشيت ---------- */
  var sheet = null;
  function close() { if (sheet) { sheet.remove(); sheet = null; } }

  function open() {
    if (sheet) { close(); return; }
    sheet = document.createElement("div");
    sheet.id = "wt-sheet";
    sheet.style.cssText = "position:fixed;inset:0;z-index:9998;background:rgba(6,20,16,.55);" +
      "display:flex;align-items:flex-end;justify-content:center;direction:rtl;font:15px system-ui";
    sheet.addEventListener("click", function (e) { if (e.target === sheet) close(); });

    var box = document.createElement("div");
    box.style.cssText = "width:100%;max-width:520px;max-height:82vh;overflow:auto;background:var(--surface,#fff);" +
      "color:var(--ink,#152620);border-radius:22px 22px 0 0;padding:16px 16px calc(env(safe-area-inset-bottom,0px) + 16px)";
    var head = document.createElement("div");
    head.style.cssText = "display:flex;align-items:center;gap:10px;margin-bottom:12px";
    var h = document.createElement("div");
    h.style.cssText = "flex:1;font-weight:700;font-size:16px";
    h.textContent = "الثيمات";
    var x = document.createElement("button");
    x.type = "button";
    x.textContent = "✕";
    x.setAttribute("aria-label", "إغلاق");
    x.style.cssText = "border:0;background:var(--soft,#dcebe5);color:inherit;width:34px;height:34px;" +
      "border-radius:50%;font-size:15px;cursor:pointer";
    x.addEventListener("click", close);
    head.appendChild(h); head.appendChild(x);
    box.appendChild(head);

    var grid = document.createElement("div");
    grid.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:10px";
    var cur = current();
    THEMES.forEach(function (t) {
      var card = document.createElement("button");
      card.type = "button";
      card.setAttribute("data-theme-id", t.id);
      var on = t.id === cur.id;
      card.style.cssText = "display:flex;flex-direction:column;gap:8px;padding:10px;border-radius:16px;" +
        "cursor:pointer;text-align:right;background:" + t.bg + ";color:" + t.ink + ";" +
        "border:2px solid " + (on ? t.accent : "rgba(0,0,0,.08)");
      var dots = document.createElement("div");
      dots.style.cssText = "display:flex;gap:5px";
      [t.accent, t.gold, t.surface, t.ink].forEach(function (c) {
        var d = document.createElement("i");
        d.style.cssText = "width:16px;height:16px;border-radius:50%;display:block;background:" + c +
          ";box-shadow:inset 0 0 0 1px rgba(0,0,0,.12)";
        dots.appendChild(d);
      });
      var nm = document.createElement("div");
      nm.style.cssText = "font-size:13px;font-weight:700";
      nm.textContent = t.name + (on ? " ✓" : "");
      card.appendChild(dots); card.appendChild(nm);
      card.addEventListener("click", function () {
        apply(t);
        setCurrent(t.id);
        close();
        if (typeof toast === "function") { try { toast("الثيم: " + t.name); } catch (e) {} }
      });
      grid.appendChild(card);
    });
    box.appendChild(grid);
    sheet.appendChild(box);
    document.body.appendChild(sheet);
  }

  /* ---------- الزرار ---------- */
  function mountButton() {
    var actions = document.querySelector(".wird-top-actions");
    if (!actions || document.getElementById("wt-btn")) return;
    var b = document.createElement("button");
    b.id = "wt-btn";
    b.type = "button";
    b.className = "wird-icon";
    b.setAttribute("aria-label", "الثيمات");
    b.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" ' +
      'stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
      '<circle cx="12" cy="12" r="9"/><circle cx="8.5" cy="9.5" r="1.1" fill="currentColor"/>' +
      '<circle cx="12" cy="7.8" r="1.1" fill="currentColor"/><circle cx="15.5" cy="9.5" r="1.1" fill="currentColor"/>' +
      '<circle cx="9.2" cy="14" r="1.1" fill="currentColor"/><circle cx="14.6" cy="14" r="1.1" fill="currentColor"/></svg>';
    b.addEventListener("click", open);
    actions.insertBefore(b, actions.firstChild);
  }

  function boot() {
    apply(current());
    mountButton();
    setInterval(mountButton, 1500);
  }

  window.WirdThemes = { open: open, apply: apply, list: THEMES, current: current, set: function (id) { var t = byId(id); if (t) { apply(t); setCurrent(id); } } };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
