/* وِرد — مشغّل السور وبحث القرآن ووضع الحفظ
   بيقرا نص القرآن من داخل التطبيق نفسه (WIRD_QURAN في index.html)، فبيشتغل أوفلاين
   زي باقي التطبيق. الصوت من everyayah (ملف لكل آية).
   نقاط الدخول: WirdQuran.openPlayer(surah, ayah) / WirdQuran.openSearch() / WirdQuran.openMemorize(surah, ayah) */
(function () {
  "use strict";

  var RECITERS = [
    ["Alafasy_128kbps", "مشاري العفاسي"],
    ["Husary_128kbps", "محمود خليل الحصري"],
    ["Minshawy_Murattal_128kbps", "محمد صديق المنشاوي"],
    ["Abdul_Basit_Murattal_192kbps", "عبد الباسط عبد الصمد"]
  ];
  var STORE_KEY = "wird.quran.reciter";
  var DATA = null;
  var loading = null;

  /* ---------- قراءة نص القرآن من التطبيق ---------- */
  function parseQuran(src) {
    var key = "const WIRD_QURAN = ";
    var i = src.indexOf(key);
    if (i < 0) throw new Error("quran data not found");
    var s = src.slice(i + key.length);
    var depth = 0, end = -1, inStr = false, esc = false;
    for (var k = 0; k < s.length; k++) {
      var c = s.charAt(k);
      if (inStr) {
        if (esc) { esc = false; }
        else if (c === "\\") { esc = true; }
        else if (c === '"') { inStr = false; }
        continue;
      }
      if (c === '"') { inStr = true; continue; }
      if (c === "{") { depth++; }
      else if (c === "}") { depth--; if (depth === 0) { end = k + 1; break; } }
    }
    if (end < 0) throw new Error("quran data truncated");
    return JSON.parse(s.slice(0, end));
  }

  function loadQuran() {
    if (DATA) return Promise.resolve(DATA);
    if (loading) return loading;
    loading = fetch("index.html", { cache: "force-cache" })
      .then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.text(); })
      .then(function (t) { DATA = parseQuran(t); return DATA; })
      .catch(function () {
        loading = null;
        return fetch("https://cdn.jsdelivr.net/gh/a05629094-cloud/wird@main/index.html")
          .then(function (r) { return r.text(); })
          .then(function (t) { DATA = parseQuran(t); return DATA; });
      });
    return loading;
  }

  function bare(s) {
    return String(s)
      .replace(/[\u064B-\u0652\u0670\u0653-\u0655\u06D6-\u06ED\u0640]/g, "")
      .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي");
  }

  function reciter() {
    var r = null;
    try { r = localStorage.getItem(STORE_KEY); } catch (e) {}
    for (var i = 0; i < RECITERS.length; i++) if (RECITERS[i][0] === r) return r;
    return RECITERS[0][0];
  }
  function setReciter(id) { try { localStorage.setItem(STORE_KEY, id); } catch (e) {} }

  function pad3(n) { return ("00" + n).slice(-3); }
  function audioUrl(s, a) { return "https://everyayah.com/data/" + reciter() + "/" + pad3(s) + pad3(a) + ".mp3"; }

  function surahName(s) {
    var m = DATA && DATA.meta && DATA.meta[String(s)];
    return m ? m.name : String(s);
  }
  function verses(s) {
    var v = DATA && DATA.verses && DATA.verses[String(s)];
    return v || [];
  }

  /* ---------- ستايل ---------- */
  var CSS_ID = "wird-quran-css";
  var CSS = "" +
    ".wq-launch{display:flex;gap:8px;margin:10px 2px 2px}" +
    ".wq-launch button{flex:1;border:1px solid var(--line,#e4ddcd);background:var(--surface,#fffdf7);" +
      "color:var(--accent,#0e6a5b);border-radius:14px;padding:12px 8px;font:inherit;font-size:13px;font-weight:700;cursor:pointer}" +
    ".wq{position:fixed;inset:0;z-index:9998;background:#07100d;color:#f4efe2;display:flex;flex-direction:column;" +
      "padding:calc(env(safe-area-inset-top,0px) + 8px) 12px calc(env(safe-area-inset-bottom,0px) + 10px)}" +
    ".wq-top{display:flex;align-items:center;gap:10px;padding:2px 0 10px}" +
    ".wq-top .wq-t{flex:1;font-size:15px;font-weight:700}" +
    ".wq-x{width:36px;height:36px;border-radius:50%;border:0;background:rgba(255,255,255,.12);color:#f4efe2;font-size:17px;cursor:pointer}" +
    ".wq-bar{display:flex;gap:8px;align-items:center;padding:0 0 10px}" +
    ".wq-bar select{flex:1;background:rgba(255,255,255,.10);color:#f4efe2;border:0;border-radius:12px;padding:10px;font:inherit;font-size:13px}" +
    ".wq-list{flex:1;min-height:0;overflow:auto;-webkit-overflow-scrolling:touch;padding:4px 2px 12px}" +
    ".wq-ay{padding:12px 12px;border-radius:14px;margin-bottom:8px;background:rgba(255,255,255,.045);" +
      "font-family:'Noto Naskh Arabic',serif;font-size:20px;line-height:1.9;color:#e9e2d2;cursor:pointer}" +
    ".wq-ay.on{background:rgba(14,106,91,.55);box-shadow:inset 0 0 0 1px rgba(215,173,96,.5)}" +
    ".wq-ay .n{display:block;font-family:'Noto Sans Arabic',sans-serif;font-size:11px;color:rgba(244,239,226,.5);margin-top:6px}" +
    ".wq-ctrls{display:flex;gap:8px;padding:10px 2px 0}" +
    ".wq-ctrls button{flex:1;border:0;border-radius:14px;padding:13px 8px;font:inherit;font-size:13px;font-weight:700;cursor:pointer;" +
      "background:rgba(255,255,255,.12);color:#f4efe2}" +
    ".wq-ctrls button.main{background:#0e6a5b;color:#fff}" +
    ".wq-search{display:flex;gap:8px;padding:0 0 10px}" +
    ".wq-search input{flex:1;background:rgba(255,255,255,.10);color:#f4efe2;border:0;border-radius:12px;padding:12px;font:inherit;font-size:14px}" +
    ".wq-res{flex:1;min-height:0;overflow:auto}" +
    ".wq-hit{padding:11px 12px;border-radius:14px;background:rgba(255,255,255,.05);margin-bottom:8px;cursor:pointer}" +
    ".wq-hit b{display:block;font-size:11.5px;color:#d7ad60;font-weight:600;margin-bottom:4px}" +
    ".wq-hit span{font-family:'Noto Naskh Arabic',serif;font-size:18px;line-height:1.8;color:#e9e2d2}" +
    ".wq-empty{padding:24px 10px;text-align:center;color:rgba(244,239,226,.6);font-size:13px}" +
    ".wq-hidden{color:transparent !important;background:rgba(215,173,96,.18) !important;border-radius:6px}";

  function injectCss() {
    if (document.getElementById(CSS_ID)) return;
    var st = document.createElement("style");
    st.id = CSS_ID;
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }

  function toastMsg(m) {
    if (typeof toast === "function") { toast(m); return; }
    var t = el("div", "", m);
    t.style.cssText = "position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:10000;" +
      "background:#0a1512;color:#f4efe2;padding:10px 16px;border-radius:999px;font:13px system-ui";
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 2400);
  }

  /* ---------- المشغّل ---------- */
  var open = null;

  function closeAll() {
    if (open) { open.remove(); open = null; }
    if (cur) { try { cur.pause(); } catch (e) {} cur = null; }
    document.body.style.overflow = "";
  }
  var cur = null;

  function openPlayer(surah, ayah) {
    injectCss();
    loadQuran().then(function () {
      closeAll();
      var s = surah || 1;
      var a = ayah || 1;
      var wrap = el("div", "wq");
      var top = el("div", "wq-top");
      var t = el("div", "wq-t", "سورة " + surahName(s));
      var x = el("button", "wq-x", "✕");
      x.type = "button"; x.setAttribute("aria-label", "إغلاق");
      x.addEventListener("click", closeAll);
      top.appendChild(t); top.appendChild(x);
      wrap.appendChild(top);

      var bar = el("div", "wq-bar");
      var sel = document.createElement("select");
      sel.setAttribute("aria-label", "القارئ");
      RECITERS.forEach(function (r) {
        var o = document.createElement("option");
        o.value = r[0]; o.textContent = r[1];
        if (r[0] === reciter()) o.selected = true;
        sel.appendChild(o);
      });
      sel.addEventListener("change", function () { setReciter(sel.value); playCurrent(); });
      bar.appendChild(sel);
      wrap.appendChild(bar);

      var list = el("div", "wq-list");
      wrap.appendChild(list);

      var ctrls = el("div", "wq-ctrls");
      var prev = el("button", "", "‹ السابقة");
      var main = el("button", "main", "شغّل");
      var next = el("button", "", "التالية ›");
      prev.type = main.type = next.type = "button";
      ctrls.appendChild(prev); ctrls.appendChild(main); ctrls.appendChild(next);
      wrap.appendChild(ctrls);

      document.body.appendChild(wrap);
      document.body.style.overflow = "hidden";
      open = wrap;

      var vs = verses(s);
      var idx = Math.max(0, Math.min(vs.length - 1, a - 1));
      var rows = [];

      function render() {
        list.innerHTML = "";
        rows = [];
        vs.forEach(function (v, i) {
          var row = el("div", "wq-ay", v[1] + '<span class="n">' + (i + 1) + "</span>");
          row.addEventListener("click", function () { idx = i; mark(); playCurrent(); });
          list.appendChild(row);
          rows.push(row);
        });
        mark();
      }

      function mark() {
        rows.forEach(function (r, i) { r.classList.toggle("on", i === idx); });
        var r = rows[idx];
        if (r && r.scrollIntoView) r.scrollIntoView({ block: "center", behavior: "smooth" });
      }

      function playCurrent() {
        stop();
        var v = vs[idx];
        if (!v) return;
        cur = new Audio(audioUrl(s, idx + 1));
        cur.preload = "auto";
        main.textContent = "إيقاف";
        cur.addEventListener("ended", function () { nextAyah(true); });
        cur.play().catch(function () { main.textContent = "شغّل"; toastMsg("مش قادر أشغّل التلاوة"); });
      }

      function stop() {
        if (cur) { try { cur.pause(); } catch (e) {} cur = null; }
        main.textContent = "شغّل";
      }

      function nextAyah(auto) {
        if (idx + 1 < vs.length) { idx++; mark(); playCurrent(); return; }
        if (auto) {
          var ns = s + 1;
          if (ns > 114) { stop(); toastMsg("تمت قراءة المصحف كله"); return; }
          openPlayer(ns, 1);
          setTimeout(function () { var b = document.querySelector(".wq-ctrls .main"); if (b) b.click(); }, 700);
        }
      }

      main.addEventListener("click", function () {
        if (cur && !cur.paused) { stop(); } else { playCurrent(); }
      });
      prev.addEventListener("click", function () { if (idx > 0) { idx--; mark(); playCurrent(); } });
      next.addEventListener("click", function () { nextAyah(false); });

      render();
      playCurrent();
    }).catch(function () { toastMsg("مش قادر أفتح المصحف دلوقتي"); });
  }

  /* ---------- البحث ---------- */
  function openSearch() {
    injectCss();
    loadQuran().then(function () {
      closeAll();
      var wrap = el("div", "wq");
      var top = el("div", "wq-top");
      top.appendChild(el("div", "wq-t", "ابحث في القرآن"));
      var x = el("button", "wq-x", "✕");
      x.type = "button"; x.addEventListener("click", closeAll);
      top.appendChild(x);
      wrap.appendChild(top);

      var bar = el("div", "wq-search");
      var inp = document.createElement("input");
      inp.type = "search";
      inp.placeholder = "اكتب كلمة…";
      inp.setAttribute("aria-label", "بحث في القرآن");
      bar.appendChild(inp);
      wrap.appendChild(bar);

      var res = el("div", "wq-res");
      wrap.appendChild(res);
      document.body.appendChild(wrap);
      document.body.style.overflow = "hidden";
      open = wrap;
      setTimeout(function () { inp.focus(); }, 60);

      function run() {
        var q = bare(inp.value.trim());
        res.innerHTML = "";
        if (q.length < 2) { res.appendChild(el("div", "wq-empty", "اكتب حرفين على الأقل")); return; }
        var out = [];
        for (var s = 1; s <= 114 && out.length < 80; s++) {
          var vs = verses(s);
          for (var i = 0; i < vs.length && out.length < 80; i++) {
            if (bare(vs[i][1]).indexOf(q) >= 0) out.push([s, i + 1, vs[i][1]]);
          }
        }
        if (!out.length) { res.appendChild(el("div", "wq-empty", "مفيش نتايج للكلمة دي")); return; }
        out.forEach(function (h) {
          var row = el("div", "wq-hit", "<b>سورة " + surahName(h[0]) + " · الآية " + h[1] + "</b><span>" + h[2] + "</span>");
          row.addEventListener("click", function () {
            closeAll();
            if (window.WIRD_OPEN_AYAH) { window.WIRD_OPEN_AYAH(h[0], h[1]); return; }
            openPlayer(h[0], h[1]);
          });
          res.appendChild(row);
        });
      }
      var timer = null;
      inp.addEventListener("input", function () {
        clearTimeout(timer);
        timer = setTimeout(run, 220);
      });
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { clearTimeout(timer); run(); } });
      run();
    }).catch(function () { toastMsg("مش قادر أفتح المصحف دلوقتي"); });
  }

  /* ---------- زرين في تاب المصحف ---------- */
  function mountLaunchers() {
    var host = document.getElementById("view-quran");
    if (!host || host.querySelector(".wq-launch")) return;
    var row = el("div", "wq-launch");
    var b1 = el("button", "", "شغّل سورة");
    var b2 = el("button", "", "ابحث في القرآن");
    b1.type = b2.type = "button";
    b1.addEventListener("click", function () { openPlayer(1, 1); });
    b2.addEventListener("click", openSearch);
    row.appendChild(b1); row.appendChild(b2);
    host.insertBefore(row, host.firstChild);
  }

  window.WirdQuran = { openPlayer: openPlayer, openSearch: openSearch, load: loadQuran };
  injectCss();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountLaunchers);
  else mountLaunchers();
  setInterval(mountLaunchers, 1500);
})();
