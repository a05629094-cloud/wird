/* وِرد — مشغّل السور، وضع الحفظ بالتكرار، ومشاركة صفحة المصحف كصورة.
   بيقرا نص القرآن من داخل التطبيق نفسه (WIRD_QURAN في index.html)، فبيشتغل أوفلاين
   زي باقي التطبيق. الصوت من everyayah (ملف لكل آية) للمشغّل، وصوت الجهاز للحفظ.
   نقاط الدخول: WirdQuran.openPlayer(surah, ayah) / WirdQuran.focusSearch() /
   WirdQuran.openMemorize(surah, ayah) / WirdQuran.sharePage(page) */
(function () {
  "use strict";

  var RECITERS = [
    ["Alafasy_128kbps", "مشاري العفاسي"],
    ["Husary_128kbps", "محمود خليل الحصري"],
    ["Minshawy_Murattal_128kbps", "محمد صديق المنشاوي"],
    ["Abdul_Basit_Murattal_192kbps", "عبد الباسط عبد الصمد"]
  ];
  var STORE_KEY = "wird.quran.reciter";
  var REPS_KEY = "wird.mem.reps";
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

  function fromPage() {
    try {
      if (typeof WIRD_QURAN !== "undefined" && WIRD_QURAN && WIRD_QURAN.verses &&
          Object.keys(WIRD_QURAN.verses).length) return WIRD_QURAN;
    } catch (e) {}
    return null;
  }

  function loadQuran() {
    if (DATA) return Promise.resolve(DATA);
    if (loading) return loading;
    var local = fromPage();
    if (local) { DATA = local; return Promise.resolve(DATA); }
    /* نص المصحف بقى ملف لوحده — بنجيبه من هنا لو التطبيق لسه ماحمّلهوش */
    loading = fetch("wird-quran-verses.json?v=45", { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.json(); })
      .then(function (v) {
        var meta = {};
        try { meta = (typeof WIRD_QURAN !== "undefined" && WIRD_QURAN && WIRD_QURAN.meta) || {}; } catch (e) {}
        DATA = { meta: meta, verses: v };
        return DATA;
      })
      .catch(function () { return loadFromPage(); });
    return loading;
  }

  function loadFromPage() {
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

  function reciter() {
    var r = null;
    try { r = localStorage.getItem(STORE_KEY); } catch (e) {}
    for (var i = 0; i < RECITERS.length; i++) if (RECITERS[i][0] === r) return r;
    return RECITERS[0][0];
  }
  function setReciter(id) { try { localStorage.setItem(STORE_KEY, id); } catch (e) {} }

  function pad3(n) { return ("00" + n).slice(-3); }
  function audioUrl(s, a) { return "https://everyayah.com/data/" + reciter() + "/" + pad3(s) + pad3(a) + ".mp3"; }
  function arNum(n) { return String(n).replace(/[0-9]/g, function (d) { return "\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669"[+d]; }); }

  function surahName(s) {
    var m = DATA && DATA.meta && DATA.meta[String(s)];
    return m ? m.name : String(s);
  }
  function verses(s) {
    var v = DATA && DATA.verses && DATA.verses[String(s)];
    return v || [];
  }
  function ayahText(s, a) {
    var v = verses(s)[a - 1];
    return v ? v[1] : "";
  }
  function pageSegs(p) { return (DATA && DATA.pages && DATA.pages[String(p)]) || []; }
  function juzOfPage(p) {
    var arr = (DATA && DATA.juz) || [];
    var n = 1;
    for (var i = 0; i < arr.length; i++) if (arr[i] <= p) n = i + 1;
    return n;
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
    ".wq-hidden{color:transparent !important;background:rgba(215,173,96,.18) !important;border-radius:6px}" +
    /* وضع الحفظ */
    ".wm-body{flex:1;min-height:0;overflow:auto;-webkit-overflow-scrolling:touch;padding:4px 2px 10px}" +
    ".wm-ay{font-family:'Noto Naskh Arabic',serif;font-size:22px;line-height:2;color:#f1ead9;" +
      "background:rgba(255,255,255,.05);border:1px solid rgba(215,173,96,.28);border-radius:16px;padding:16px 14px;text-align:center}" +
    ".wm-ay .wm-mark{background:rgba(215,173,96,.32);border-radius:5px}" +
    ".wm-ay.is-blind{filter:blur(7px);cursor:pointer}" +
    ".wm-ay.is-blind.is-shown{filter:none}" +
    ".wm-hint{font-size:12px;color:rgba(244,239,226,.55);line-height:1.8;margin:8px 2px 0}" +
    ".wm-lab{font-size:12px;font-weight:700;color:rgba(244,239,226,.7);margin:14px 2px 8px}" +
    ".wm-chips{display:flex;gap:8px}" +
    ".wm-chips button{flex:1;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.07);color:#f4efe2;" +
      "border-radius:12px;padding:11px 4px;font:inherit;font-size:14px;font-weight:700;cursor:pointer}" +
    ".wm-chips button.on{background:#0e6a5b;border-color:#0e6a5b;color:#fff}" +
    ".wm-prog{margin:16px 2px 0;height:6px;border-radius:99px;background:rgba(255,255,255,.12);overflow:hidden}" +
    ".wm-prog i{display:block;height:100%;width:0;background:#d7ad60;border-radius:99px;transition:width .3s}" +
    ".wm-count{text-align:center;font-size:13px;color:rgba(244,239,226,.75);margin-top:8px;min-height:18px}" +
    ".wm-done{text-align:center;font-size:13px;color:#d7ad60;margin-top:10px;min-height:18px}" +
    /* صورة الصفحة */
    ".wq-img{flex:1;min-height:0;overflow:auto;display:flex;align-items:flex-start;justify-content:center;padding:2px}" +
    ".wq-img img{width:100%;max-width:520px;border-radius:10px;background:#fffdf7;display:block}" +
    ".wq-note{font-size:12px;color:rgba(244,239,226,.55);text-align:center;padding:8px 4px 0}" +
    ".wird-hit mark,.wird-item-text mark,.hit-text mark{background:rgba(215,173,96,.38);color:inherit;border-radius:4px;padding:0 1px}";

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
    if (typeof toast === "function") { try { toast(m); return; } catch (e) {} }
    var t = el("div", "", m);
    t.style.cssText = "position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:10000;" +
      "background:#0a1512;color:#f4efe2;padding:10px 16px;border-radius:999px;font:13px system-ui";
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 2400);
  }

  /* ---------- المشغّل ---------- */
  var open = null;
  var cur = null;

  function closeAll() {
    if (open) { open.remove(); open = null; }
    if (cur) { try { cur.pause(); } catch (e) {} cur = null; }
    if (window.speechSynthesis) { try { window.speechSynthesis.cancel(); } catch (e) {} }
    document.body.style.overflow = "";
  }

  function openPlayer(surah, ayah) {
    injectCss();
    loadQuran().then(function () {
      closeAll();
      var s = surah || 1;
      var a = ayah || 1;
      var wrap = el("div", "wq");
      var top = el("div", "wq-top");
      var t = el("div", "wq-t", "سورة " + surahName(s));
      var x = el("button", "wq-x", "\u2715");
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
      var prev = el("button", "", "\u2039 السابقة");
      var main = el("button", "main", "شغّل");
      var next = el("button", "", "التالية \u203A");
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

  /* ---------- البحث: بيحوّل لخانة البحث في تاب المصحف ---------- */
  function focusSearch() {
    var go = function () {
      var nav = document.querySelector('[data-tab="quran"]');
      if (nav && nav.getAttribute("aria-selected") !== "true") nav.click();
      var back = document.querySelector('[data-act="quran-back"]');
      if (back) back.click();
      setTimeout(function () {
        var inp = document.querySelector("#quran-q");
        if (!inp) return;
        try { inp.scrollIntoView({ block: "center", behavior: "smooth" }); } catch (e) {}
        setTimeout(function () { try { inp.focus(); } catch (e) {} }, 220);
      }, 120);
    };
    injectCss();
    loadQuran().then(go).catch(go);
  }

  /* ---------- وضع الحفظ بالتكرار ---------- */
  function arVoice() {
    if (!window.speechSynthesis) return null;
    var vs = [];
    try { vs = window.speechSynthesis.getVoices() || []; } catch (e) {}
    var ar = null;
    for (var i = 0; i < vs.length; i++) {
      var lang = String(vs[i].lang || "");
      if (/^ar/i.test(lang)) { if (/^ar[-_]?(EG|SA)/i.test(lang)) return vs[i]; if (!ar) ar = vs[i]; }
    }
    return ar;
  }

  function savedReps() {
    var v = 5;
    try { v = parseInt(localStorage.getItem(REPS_KEY), 10) || 5; } catch (e) {}
    return v;
  }

  function openMemorize(s, a) {
    injectCss();
    loadQuran().then(function () {
      closeAll();
      var text = ayahText(s, a);
      if (!text) { toastMsg("مش لاقي الآية"); return; }
      var reps = savedReps();
      var st = { playing: false, done: 0, blind: false, voice: true, timer: null };

      var wrap = el("div", "wq");
      var top = el("div", "wq-top");
      top.appendChild(el("div", "wq-t", "حفظ · " + surahName(s) + " · آية " + arNum(a)));
      var x = el("button", "wq-x", "\u2715");
      x.type = "button"; x.setAttribute("aria-label", "إغلاق");
      x.addEventListener("click", function () { stopAll(); closeAll(); });
      top.appendChild(x);
      wrap.appendChild(top);

      var body = el("div", "wm-body");
      var ay = el("div", "wm-ay");
      ay.textContent = text;
      ay.addEventListener("click", function () { if (st.blind) ay.classList.toggle("is-shown"); });
      body.appendChild(ay);

      var hint = el("div", "wm-hint", "اختار عدد التكرارات، وبعدين «ابدأ». لو دوست على الآية وهي مغطّية هتظهر.");
      body.appendChild(hint);

      body.appendChild(el("div", "wm-lab", "عدد التكرارات"));
      var chips = el("div", "wm-chips");
      var repsList = [3, 5, 7, 10];
      var chipBtns = [];
      repsList.forEach(function (n) {
        var b = el("button", "", arNum(n));
        b.type = "button";
        if (n === reps) b.classList.add("on");
        b.addEventListener("click", function () {
          if (st.playing) return;
          reps = n;
          try { localStorage.setItem(REPS_KEY, String(n)); } catch (e) {}
          chipBtns.forEach(function (c) { c.classList.toggle("on", c === b); });
        });
        chipBtns.push(b);
        chips.appendChild(b);
      });
      body.appendChild(chips);

      body.appendChild(el("div", "wm-lab", "طريقة التكرار"));
      var modes = el("div", "wm-chips");
      var mVoice = el("button", "on", "صوت الجهاز");
      var mEye = el("button", "", "بالنظر");
      mVoice.type = mEye.type = "button";
      function paintModes() {
        mVoice.classList.toggle("on", st.voice);
        mEye.classList.toggle("on", !st.voice);
      }
      mVoice.addEventListener("click", function () { if (st.playing) return; st.voice = true; paintModes(); });
      mEye.addEventListener("click", function () { if (st.playing) return; st.voice = false; paintModes(); });
      modes.appendChild(mVoice); modes.appendChild(mEye);
      body.appendChild(modes);

      var hideBtn = el("button", "wq-x", "");
      var hideWrap = el("div", "wm-chips");
      hideWrap.style.marginTop = "10px";
      var bBlind = el("button", "", "غطّي النص");
      bBlind.type = "button";
      bBlind.style.flex = "1";
      bBlind.addEventListener("click", function () {
        st.blind = !st.blind;
        ay.classList.toggle("is-blind", st.blind);
        ay.classList.remove("is-shown");
        bBlind.classList.toggle("on", st.blind);
        bBlind.textContent = st.blind ? "النص مغطّي" : "غطّي النص";
      });
      hideWrap.appendChild(bBlind);
      body.appendChild(hideWrap);

      var prog = el("div", "wm-prog");
      var bar = el("i");
      prog.appendChild(bar);
      body.appendChild(prog);
      var countEl = el("div", "wm-count", "لسه ما بدأتش");
      var doneEl = el("div", "wm-done", "");
      body.appendChild(countEl);
      body.appendChild(doneEl);

      wrap.appendChild(body);

      var ctrls = el("div", "wq-ctrls");
      var main = el("button", "main", "ابدأ");
      var again = el("button", "", "من الأول");
      again.type = "button";
      main.type = "button";
      ctrls.appendChild(main); ctrls.appendChild(again);
      wrap.appendChild(ctrls);

      document.body.appendChild(wrap);
      document.body.style.overflow = "hidden";
      open = wrap;

      if (window.WIRD_IS_HIFZ && window.WIRD_IS_HIFZ(s, a)) {
        doneEl.textContent = "الآية دي متسجلة في المحفوظ";
      }
      var hasVoice = !!arVoice();
      if (!hasVoice && window.speechSynthesis && !window.speechSynthesis.getVoices().length) {
        window.speechSynthesis.addEventListener("voiceschanged", function () { hasVoice = !!arVoice(); }, { once: true });
      }

      function paint() {
        countEl.textContent = st.done ? (arNum(st.done) + " / " + arNum(reps)) : "لسه ما بدأتش";
        bar.style.width = Math.min(100, (st.done / reps) * 100) + "%";
      }
      paint();

      function stopAll() {
        st.playing = false;
        clearTimeout(st.timer);
        if (window.speechSynthesis) { try { window.speechSynthesis.cancel(); } catch (e) {} }
        main.textContent = "ابدأ";
      }

      function dwell() {
        var words = String(text).split(/\s+/).length;
        return Math.max(3200, Math.min(14000, words * 380));
      }

      function say(onEnd) {
        if (!st.voice || !window.speechSynthesis) { st.timer = setTimeout(onEnd, dwell()); return; }
        var u = new SpeechSynthesisUtterance(text);
        var v = arVoice();
        if (v) u.voice = v;
        u.lang = (v && v.lang) || "ar-EG";
        u.rate = 0.82;
        u.pitch = 1;
        var fired = false, started = false;
        var guard = null;
        var fire = function () {
          if (fired) return;
          fired = true;
          clearTimeout(guard);
          clearTimeout(st.timer);
          onEnd();
        };
        u.onstart = function () { started = true; };
        u.onend = fire;
        u.onerror = fire;
        try { window.speechSynthesis.speak(u); } catch (e) { fire(); return; }
        /* جهاز مافيهوش صوت عربي: بنمشي بالوقت بدل ما نستنى للأبد */
        guard = setTimeout(function () {
          if (started) return;
          try { window.speechSynthesis.cancel(); } catch (e) {}
          fire();
        }, 1800);
        st.timer = setTimeout(fire, 20000);
      }

      function round() {
        if (!st.playing) return;
        say(function () {
          if (!st.playing) return;
          st.done++;
          paint();
          if (st.done >= reps) {
            st.playing = false;
            main.textContent = "ابدأ تاني";
            doneEl.textContent = "خلصت " + arNum(reps) + " تكرار — حفظتها؟";
            var ok = el("button", "main", "\u2713 حفظتها");
            ok.type = "button";
            ok.style.cssText = "margin:10px auto 0;display:block;padding:12px 22px;border:0;border-radius:14px;background:#0e6a5b;color:#fff;font:inherit;font-weight:700";
            ok.addEventListener("click", function () {
              if (window.WIRD_MARK_HIFZ) { window.WIRD_MARK_HIFZ(s, a); }
              ok.textContent = "\u2713 متسجلة في المحفوظ";
              ok.disabled = true;
              doneEl.textContent = "ربنا يوفقك";
            });
            doneEl.appendChild(document.createElement("br"));
            doneEl.appendChild(ok);
            return;
          }
          st.timer = setTimeout(round, 900);
        });
      }

      main.addEventListener("click", function () {
        if (st.playing) { stopAll(); countEl.textContent = "وقفت عند " + arNum(st.done); return; }
        if (st.done >= reps) { st.done = 0; doneEl.textContent = ""; }
        st.playing = true;
        main.textContent = "إيقاف";
        if (!st.voice) countEl.textContent = "وضع النظر — اقرأها بنفسك";
        round();
      });

      again.addEventListener("click", function () {
        stopAll();
        st.done = 0;
        doneEl.textContent = "";
        paint();
      });
    }).catch(function () { toastMsg("مش قادر أفتح وضع الحفظ"); });
  }

  /* ---------- صفحة المصحف كصورة ---------- */
  function cssFont() {
    var dua = "Noto Naskh Arabic";
    try {
      var v = getComputedStyle(document.documentElement).getPropertyValue("--font-dua");
      if (v) dua = v.split(",")[0].replace(/["']/g, "").trim() || dua;
    } catch (e) {}
    return dua;
  }

  function pageCanvas(p) {
    var W = 1080, PAD = 60, INNER = W - PAD * 2;
    var fontDua = '"' + cssFont() + '","Traditional Arabic",serif';
    var fontUi = '"Cairo",system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif';
    var size = 34, lineH = Math.round(size * 1.95);
    var segs = pageSegs(p);
    var tokens = [];
    segs.forEach(function (seg) {
      var s = seg[0], a1 = seg[1], a2 = seg[2];
      if (a1 === 1) {
        tokens.push({ k: "surah", name: surahName(s) });
        if (s !== 1 && s !== 9) tokens.push({ k: "bism" });
      }
      var vs = verses(s);
      for (var a = a1; a <= a2; a++) {
        var t = (vs[a - 1] || [])[1] || "";
        var ws = t.split(/\s+/);
        for (var i = 0; i < ws.length; i++) if (ws[i]) tokens.push({ k: "w", t: ws[i] });
        tokens.push({ k: "num", n: a });
      }
    });

    var c = document.createElement("canvas");
    var x = c.getContext("2d");
    x.direction = "rtl";
    x.textAlign = "right";
    x.textBaseline = "middle";
    x.font = size + "px " + fontDua;

    var lines = [], curLine = "";
    function flush() { if (curLine) { lines.push({ k: "t", t: curLine }); curLine = ""; } }
    tokens.forEach(function (tk) {
      if (tk.k === "surah") { flush(); lines.push({ k: "surah", name: tk.name }); return; }
      if (tk.k === "bism") { flush(); lines.push({ k: "bism" }); return; }
      var word = tk.k === "w" ? tk.t : "\uFD3F" + arNum(tk.n) + "\uFD3E";
      var test = curLine ? curLine + " " + word : word;
      if (x.measureText(test).width > INNER && curLine) { flush(); curLine = word; }
      else curLine = test;
    });
    flush();

    var H_SU = 74, H_BI = 52;
    var bodyH = 0;
    lines.forEach(function (l) { bodyH += l.k === "surah" ? H_SU : l.k === "bism" ? H_BI : lineH; });
    var headH = 132, footH = 150;
    var H = Math.round(headH + bodyH + footH + 24);
    c.width = W; c.height = H;

    var surface = "#fffdf7", line = "#e6e0d2", ink = "#14231f", muted = "#6b7a74", accent = "#0e6a5b";
    try {
      var cs = getComputedStyle(document.documentElement);
      surface = cs.getPropertyValue("--surface").trim() || surface;
      line = cs.getPropertyValue("--line").trim() || line;
      ink = cs.getPropertyValue("--ink").trim() || ink;
      muted = cs.getPropertyValue("--muted").trim() || muted;
      accent = cs.getPropertyValue("--accent").trim() || accent;
    } catch (e) {}

    x.direction = "rtl"; x.textAlign = "right"; x.textBaseline = "middle";
    x.fillStyle = surface; x.fillRect(0, 0, W, H);

    /* إطار الصفحة */
    x.strokeStyle = line; x.lineWidth = 4;
    var r = 40;
    x.beginPath();
    x.moveTo(8 + r, 8);
    x.lineTo(W - 8 - r, 8); x.quadraticCurveTo(W - 8, 8, W - 8, 8 + r);
    x.lineTo(W - 8, H - 8 - r); x.quadraticCurveTo(W - 8, H - 8, W - 8 - r, H - 8);
    x.lineTo(8 + r, H - 8); x.quadraticCurveTo(8, H - 8, 8, H - 8 - r);
    x.lineTo(8, 8 + r); x.quadraticCurveTo(8, 8, 8 + r, 8);
    x.closePath(); x.stroke();

    /* ترويسة */
    var ornY = PAD + 16;
    x.strokeStyle = line; x.lineWidth = 2;
    x.beginPath(); x.moveTo(W / 2 - 190, ornY); x.lineTo(W / 2 - 44, ornY); x.stroke();
    x.beginPath(); x.moveTo(W / 2 + 44, ornY); x.lineTo(W / 2 + 190, ornY); x.stroke();
    x.save();
    x.translate(W / 2, ornY); x.rotate(Math.PI / 4);
    x.fillStyle = accent; x.globalAlpha = 0.6; x.fillRect(-8, -8, 16, 16);
    x.restore();
    x.globalAlpha = 1;

    x.fillStyle = muted; x.font = "28px " + fontUi; x.textAlign = "center";
    x.fillText("صفحة " + arNum(p) + " من ٦٠٤ — الجزء " + arNum(juzOfPage(p)), W / 2, ornY + 46);

    /* النص */
    var y = headH;
    x.textAlign = "right";
    lines.forEach(function (l) {
      if (l.k === "surah") {
        x.strokeStyle = line; x.lineWidth = 2;
        x.beginPath(); x.moveTo(PAD, y + H_SU / 2 - 6); x.lineTo(W - PAD, y + H_SU / 2 - 6); x.stroke();
        x.fillStyle = accent;
        x.font = "700 30px " + fontUi;
        x.textAlign = "center";
        x.fillText("سورة " + l.name, W / 2, y + H_SU / 2 + 20);
        x.textAlign = "right";
        y += H_SU;
        return;
      }
      if (l.k === "bism") {
        x.fillStyle = muted;
        x.font = "30px " + fontDua;
        x.textAlign = "center";
        x.fillText("بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ", W / 2, y + H_BI / 2);
        x.textAlign = "right";
        y += H_BI;
        return;
      }
      x.fillStyle = ink;
      x.font = size + "px " + fontDua;
      x.fillText(l.t, W - PAD, y + lineH / 2);
      y += lineH;
    });

    /* التذييل */
    var footLineY = H - footH + 34;
    x.strokeStyle = line; x.lineWidth = 2;
    x.beginPath(); x.moveTo(PAD + 120, footLineY); x.lineTo(W - PAD - 120, footLineY); x.stroke();
    x.fillStyle = muted; x.font = "700 28px " + fontUi; x.textAlign = "center";
    x.fillText("وِرد", W / 2, footLineY + 44);
    x.font = "22px " + fontUi;
    x.fillText("مصحف المدينة — النص العثماني", W / 2, footLineY + 82);
    x.fillStyle = surface;
    return c;
  }

  function pagePng(p) {
    return new Promise(function (resolve, reject) {
      var fontsReady = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
      Promise.resolve(fontsReady).then(function () {
        try {
          var c = pageCanvas(p);
          if (c.toBlob) c.toBlob(function (b) { b ? resolve(b) : reject(new Error("toBlob")); }, "image/png");
          else {
            var d = c.toDataURL("image/png");
            var bin = atob(d.split(",")[1]);
            var buf = new Uint8Array(bin.length);
            for (var i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
            resolve(new Blob([buf], { type: "image/png" }));
          }
        } catch (e) { reject(e); }
      });
    });
  }

  function sharePage(p) {
    injectCss();
    loadQuran().then(function () {
      p = Math.max(1, Math.min(604, parseInt(p, 10) || 1));
      closeAll();
      var wrap = el("div", "wq");
      var top = el("div", "wq-top");
      top.appendChild(el("div", "wq-t", "صفحة " + arNum(p) + " كصورة"));
      var x = el("button", "wq-x", "\u2715");
      x.type = "button"; x.setAttribute("aria-label", "إغلاق");
      x.addEventListener("click", closeAll);
      top.appendChild(x);
      wrap.appendChild(top);

      var box = el("div", "wq-img");
      var img = document.createElement("img");
      img.alt = "صفحة " + p + " من المصحف";
      box.appendChild(img);
      wrap.appendChild(box);
      wrap.appendChild(el("div", "wq-note", "الصورة بتتعمل على جهازك — من غير إنترنت."));

      var ctrls = el("div", "wq-ctrls");
      var shareBtn = el("button", "main", "مشاركة");
      var saveBtn = el("button", "", "حفظ الصورة");
      shareBtn.type = saveBtn.type = "button";
      ctrls.appendChild(shareBtn); ctrls.appendChild(saveBtn);
      wrap.appendChild(ctrls);

      document.body.appendChild(wrap);
      document.body.style.overflow = "hidden";
      open = wrap;

      var blob = null, url = null;
      var name = "wird-page-" + p + ".png";

      pagePng(p).then(function (b) {
        blob = b;
        url = URL.createObjectURL(b);
        img.src = url;
      }).catch(function () {
        toastMsg("تعذّر إنشاء صورة الصفحة");
      });

      shareBtn.addEventListener("click", function () {
        if (!blob) { toastMsg("الصورة لسه بتتجهّز"); return; }
        var file = new File([blob], name, { type: "image/png" });
        var canFiles = navigator.canShare && navigator.canShare({ files: [file] });
        if (navigator.share && canFiles) {
          navigator.share({ files: [file], title: "صفحة " + p + " من المصحف" }).catch(function () {});
          return;
        }
        download();
      });
      saveBtn.addEventListener("click", download);

      function download() {
        if (!blob) { toastMsg("الصورة لسه بتتجهّز"); return; }
        var u = URL.createObjectURL(blob);
        var a = document.createElement("a");
        a.href = u; a.download = name; a.rel = "noopener";
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(u); }, 6000);
        toastMsg("حُفظت صورة الصفحة");
      }
    }).catch(function () { toastMsg("مش قادر أعمل صورة الصفحة"); });
  }

  /* ---------- أزرار في تاب المصحف ---------- */
  function mountLaunchers() {
    var host = document.getElementById("view-quran");
    if (!host || host.querySelector(".wq-launch")) return;
    var row = el("div", "wq-launch");
    var b1 = el("button", "", "شغّل سورة");
    var b2 = el("button", "", "ابحث في المصحف");
    b1.type = b2.type = "button";
    b1.addEventListener("click", function () { openPlayer(1, 1); });
    b2.addEventListener("click", focusSearch);
    row.appendChild(b1); row.appendChild(b2);
    host.insertBefore(row, host.firstChild);
  }

  window.WirdQuran = {
    openPlayer: openPlayer,
    openSearch: focusSearch,
    focusSearch: focusSearch,
    openMemorize: openMemorize,
    sharePage: sharePage,
    load: loadQuran
  };
  injectCss();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountLaunchers);
  else mountLaunchers();
  setInterval(mountLaunchers, 1500);
})();
