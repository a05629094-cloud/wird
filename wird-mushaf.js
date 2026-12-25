/* وِرد — «المصحف كامل» بصوت الشيخ محمود علي البنا.
   تلاوة مرتّلة برواية حفص عن عاصم، ١٢٨ kbps، من mp3quran.net (سيرفر الشيخ الرسمي).
   بيشغّل السور الـ١١٤ بالترتيب من غير توقف (لما سورة تخلص يبدأ اللي بعدها)،
   بيكمّل من آخر موضع وقف عنده، وفيه «نزّل الكل» بيخزّن السور على الجهاز للسمع أوفلاين.
   نقطة الدخول: WirdMushafFull.open() — والزرار بيتحط في تاب المصحف لوحده. */
(function () {
  "use strict";

  var BASE = "https://cdn.mp3quran.net/audio/mahmoud-banna/r1/";
  var CACHE_NAME = "wird-mushaf-audio-v1";
  var POS_KEY = "wird.mushaf.pos";
  var CSS_ID = "wird-mushaf-css";
  var RECITER_LABEL = "الشيخ محمود علي البنا";
  /* مدة كل سورة بالدقايق (مقاسة من الملفات نفسها) */
  var MINUTES = [0.7,134.4,74.3,78.6,58.2,62.8,68.5,24.7,52.0,34.1,36.2,34.6,17.6,17.1,12.7,36.7,33.8,34.4,21.6,28.9,25.7,28.7,23.9,28.5,17.2,24.8,24.3,26.9,18.6,15.9,10.2,7.3,26.1,17.2,14.9,14.3,18.8,15.9,24.5,23.5,17.0,17.7,17.0,7.7,9.9,12.8,11.9,12.2,7.4,7.5,7.6,6.5,6.7,7.2,8.6,8.6,11.6,10.2,9.7,7.8,4.7,3.4,4.0,5.2,6.0,5.5,6.7,6.4,6.1,4.9,5.2,6.2,4.9,6.1,3.4,6.2,4.9,4.4,4.7,3.8,2.7,2.0,4.3,2.6,2.6,1.6,1.8,2.3,3.4,2.0,1.6,2.0,1.1,0.7,0.8,1.8,0.6,2.1,1.0,1.0,1.0,0.8,0.4,0.9,0.6,0.5,0.7,0.3,0.6,0.5,0.5,0.3,0.4,0.6];

  function pad3(n) { return ("000" + n).slice(-3); }
  function url(s) { return BASE + pad3(s) + ".mp3"; }
  function meta(s) {
    try {
      var m = WIRD_QURAN.meta[String(s)];
      if (m && m.name) return { name: m.name, count: m.count || 0 };
    } catch (e) {}
    return { name: "سورة " + s, count: 0 };
  }
  function arNum(n) {
    return String(n).replace(/[0-9]/g, function (d) { return "\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669"[+d]; });
  }
  function clock(sec) {
    if (!isFinite(sec) || sec < 0) sec = 0;
    var m = Math.floor(sec / 60), s = Math.floor(sec % 60);
    return arNum(m) + ":" + (s < 10 ? "\u0660" : "") + arNum(s);
  }
  function mins(m) {
    if (!m) return "";
    if (m < 60) return arNum(Math.round(m)) + " د";
    var h = Math.floor(m / 60), r = Math.round(m % 60);
    return arNum(h) + " س" + (r ? " " + arNum(r) + " د" : "");
  }
  function totalLabel() {
    var t = 0;
    for (var i = 0; i < MINUTES.length; i++) t += MINUTES[i];
    return mins(t);
  }

  /* ---------- ستايل ---------- */
  var CSS = "" +
    ".wmf-launch{margin:8px 2px 2px}" +
    ".wmf-launch button{width:100%;display:flex;align-items:center;justify-content:center;gap:7px;" +
      "border:1px solid var(--line,#e4ddcd);background:var(--surface,#fffdf7);color:var(--accent,#0e6a5b);" +
      "border-radius:14px;padding:12px 8px;font:inherit;font-size:13px;font-weight:700;cursor:pointer}" +
    ".wmf-launch .ic{font-size:14px;opacity:.85}" +
    ".wmf{position:fixed;inset:0;z-index:9999;background:#07100d;color:#f4efe2;display:flex;flex-direction:column;" +
      "padding:calc(env(safe-area-inset-top,0px) + 8px) 12px calc(env(safe-area-inset-bottom,0px) + 10px)}" +
    ".wmf-top{display:flex;align-items:flex-start;gap:10px;padding:2px 0 8px}" +
    ".wmf-top .t{flex:1;font-size:15px;font-weight:700;line-height:1.6}" +
    ".wmf-top .s{font-size:11.5px;color:rgba(244,239,226,.6);margin-top:3px;font-weight:400;line-height:1.7}" +
    ".wmf-x{width:36px;height:36px;border-radius:50%;border:0;background:rgba(255,255,255,.12);color:#f4efe2;" +
      "font-size:17px;cursor:pointer;flex:0 0 auto}" +
    ".wmf-now{background:rgba(255,255,255,.06);border:1px solid rgba(215,173,96,.22);border-radius:16px;padding:12px}" +
    ".wmf-now .n{display:flex;align-items:baseline;gap:8px;font-size:14px;font-weight:700}" +
    ".wmf-now .n .st{flex:1}" +
    ".wmf-now .n .tm{font-size:11.5px;color:rgba(244,239,226,.6);font-weight:400;font-variant-numeric:tabular-nums}" +
    ".wmf-seek{width:100%;margin:10px 0 2px;accent-color:#d7ad60;direction:ltr}" +
    ".wmf-ctrls{display:flex;gap:8px;margin-top:8px}" +
    ".wmf-ctrls button{flex:1;border:0;border-radius:13px;padding:11px 6px;font:inherit;font-size:13px;" +
      "font-weight:700;cursor:pointer;background:rgba(255,255,255,.12);color:#f4efe2}" +
    ".wmf-ctrls button.main{background:#0e6a5b;color:#fff;flex:1.4}" +
    ".wmf-resume{display:flex;align-items:center;gap:8px;margin-top:10px;background:rgba(215,173,96,.12);" +
      "border:1px solid rgba(215,173,96,.3);border-radius:14px;padding:10px 12px;font-size:12.5px;line-height:1.7}" +
    ".wmf-resume button{margin-inline-start:auto;border:0;border-radius:11px;background:#d7ad60;color:#1a1207;" +
      "font:inherit;font-size:12.5px;font-weight:700;padding:8px 14px;cursor:pointer;flex:0 0 auto}" +
    ".wmf-dl{display:flex;align-items:center;gap:10px;margin-top:10px;font-size:11.5px;color:rgba(244,239,226,.65)}" +
    ".wmf-dl button{border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.07);color:#f4efe2;" +
      "border-radius:12px;padding:9px 13px;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer;flex:0 0 auto}" +
    ".wmf-dl .bar{flex:1;height:5px;border-radius:99px;background:rgba(255,255,255,.12);overflow:hidden;min-width:40px}" +
    ".wmf-dl .bar i{display:block;height:100%;width:0;background:#d7ad60;transition:width .3s}" +
    ".wmf-list{flex:1;min-height:0;overflow:auto;-webkit-overflow-scrolling:touch;margin-top:10px;padding:2px 2px 12px}" +
    ".wmf-row{display:flex;align-items:center;gap:10px;padding:11px 12px;border-radius:13px;" +
      "background:rgba(255,255,255,.045);margin-bottom:7px;cursor:pointer}" +
    ".wmf-row.on{background:rgba(14,106,91,.55);box-shadow:inset 0 0 0 1px rgba(215,173,96,.5)}" +
    ".wmf-row .i{width:26px;flex:0 0 26px;text-align:center;font-size:11.5px;color:rgba(244,239,226,.5);" +
      "font-variant-numeric:tabular-nums}" +
    ".wmf-row .nm{flex:1;font-size:13.5px;font-weight:700;line-height:1.6}" +
    ".wmf-row .ex{font-size:11px;color:rgba(244,239,226,.5);font-weight:400;margin-top:2px}" +
    ".wmf-row .ok{font-size:12px;color:#7fd3bf;flex:0 0 auto}";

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
    t.style.cssText = "position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:10001;" +
      "background:#0a1512;color:#f4efe2;padding:10px 16px;border-radius:999px;font:13px system-ui;max-width:86%;text-align:center";
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 2600);
  }

  /* ---------- آخر موضع ---------- */
  function getPos() {
    try {
      var raw = localStorage.getItem(POS_KEY);
      if (!raw) return null;
      var p = JSON.parse(raw);
      if (!p || !p.s || p.s < 1 || p.s > 114) return null;
      return { s: p.s, t: Math.max(0, Number(p.t) || 0) };
    } catch (e) { return null; }
  }
  function setPos(s, t) {
    try { localStorage.setItem(POS_KEY, JSON.stringify({ s: s, t: Math.round(t || 0), at: Date.now() })); } catch (e) {}
  }

  /* ---------- الكاش (السمع أوفلاين) ---------- */
  function hasCache() { return typeof caches !== "undefined"; }

  function cachedUrl(s) {
    if (!hasCache()) return Promise.resolve(null);
    return caches.open(CACHE_NAME).then(function (c) { return c.match(url(s)); })
      .then(function (hit) { return hit ? hit.blob() : null; })
      .then(function (b) { return b ? URL.createObjectURL(b) : null; })
      .catch(function () { return null; });
  }

  function countCached() {
    if (!hasCache()) return Promise.resolve(0);
    return caches.open(CACHE_NAME).then(function (c) {
      var jobs = [];
      for (var s = 1; s <= 114; s++) jobs.push(c.match(url(s)).then(function (r) { return r ? 1 : 0; }).catch(function () { return 0; }));
      return Promise.all(jobs).then(function (arr) {
        var n = 0;
        for (var i = 0; i < arr.length; i++) n += arr[i];
        return n;
      });
    }).catch(function () { return 0; });
  }

  /* ---------- الصوت ---------- */
  var audio = null, curS = 1, objUrl = null, saveAt = 0, playing = false, pendingSeek = 0;

  function ensureAudio() {
    if (audio) return audio;
    audio = new Audio();
    audio.preload = "metadata";
    audio.setAttribute("playsinline", "");
    audio.addEventListener("timeupdate", function () {
      if (playing && audio.currentTime - saveAt > 4) { saveAt = audio.currentTime; setPos(curS, audio.currentTime); }
      paintTime();
    });
    audio.addEventListener("pause", function () { playing = false; setPos(curS, audio.currentTime); paintNow(); });
    audio.addEventListener("play", function () { playing = true; paintNow(); });
    audio.addEventListener("ended", function () {
      if (curS < 114) { playSurah(curS + 1, 0); }
      else { setPos(1, 0); paintNow(); toastMsg("خلصت المصحف كامل — تقبّل الله"); }
    });
    audio.addEventListener("loadedmetadata", function () {
      if (pendingSeek > 0 && pendingSeek < (audio.duration || 0) - 2) { try { audio.currentTime = pendingSeek; } catch (e) {} }
      pendingSeek = 0;
      paintNow();
    });
    audio.addEventListener("error", onAudioError);
    return audio;
  }

  var triedCache = false;

  function playSurah(s, startAt) {
    s = Math.max(1, Math.min(114, s | 0 || 1));
    var a = ensureAudio();
    curS = s;
    pendingSeek = startAt > 1 ? startAt : 0;
    triedCache = false;
    saveAt = 0;
    if (objUrl) { try { URL.revokeObjectURL(objUrl); } catch (e) {} objUrl = null; }
    paintNow();
    markRows();
    var pick = (navigator.onLine === false) ? cachedUrl(s) : Promise.resolve(null);
    pick.then(function (blobUrl) {
      objUrl = blobUrl;
      a.src = blobUrl || url(s);
      return a.play();
    }).then(function () {
      mediaSession();
    }).catch(function () {
      paintNow();
      toastMsg("مش قادر أشغّل التلاوة — جرّب تاني");
    });
  }

  /* لو الشبكة قطعت والسورة متخزنة، نشغّلها من الكاش */
  function onAudioError() {
    var a = ensureAudio();
    if (triedCache) { paintNow(); toastMsg("مش قادر أجيب السورة — اتأكد من الإنترنت"); return; }
    triedCache = true;
    var at = a.currentTime || pendingSeek || 0;
    cachedUrl(curS).then(function (blobUrl) {
      if (!blobUrl) { paintNow(); toastMsg("مش قادر أجيب السورة — اتأكد من الإنترنت أو نزّلها الأول"); return; }
      if (objUrl) { try { URL.revokeObjectURL(objUrl); } catch (e) {} }
      objUrl = blobUrl;
      a.src = blobUrl;
      if (at > 1) { try { a.currentTime = at; } catch (e) {} }
      a.play().catch(function () {});
    });
  }

  function toggle() {
    var a = ensureAudio();
    if (!a.src) { playSurah(curS, 0); return; }
    if (a.paused) a.play().catch(function () { toastMsg("مش قادر أشغّل التلاوة"); });
    else a.pause();
  }

  function mediaSession() {
    if (!("mediaSession" in navigator)) return;
    try {
      var m = meta(curS);
      navigator.mediaSession.metadata = new window.MediaMetadata({
        title: "سورة " + m.name,
        artist: RECITER_LABEL,
        album: "المصحف كامل — وِرد"
      });
      navigator.mediaSession.setActionHandler("play", function () { toggle(); });
      navigator.mediaSession.setActionHandler("pause", function () { toggle(); });
      navigator.mediaSession.setActionHandler("nexttrack", function () { if (curS < 114) playSurah(curS + 1, 0); });
      navigator.mediaSession.setActionHandler("previoustrack", function () { if (curS > 1) playSurah(curS - 1, 0); });
    } catch (e) {}
  }

  /* ---------- الواجهة ---------- */
  var open = null, refs = null;

  function close() {
    if (open) { open.remove(); open = null; }
    refs = null;
    document.body.style.overflow = "";
  }

  function paintTime() {
    if (!refs || !audio) return;
    var d = audio.duration || 0;
    refs.time.textContent = clock(audio.currentTime) + " / " + clock(d);
    if (refs.seeking) return;
    refs.seek.value = d ? String(Math.round((audio.currentTime / d) * 1000)) : "0";
  }

  function paintNow() {
    if (!refs) return;
    var m = meta(curS);
    refs.title.textContent = "سورة " + m.name;
    refs.main.textContent = (audio && !audio.paused) ? "إيقاف" : "شغّل";
    paintTime();
    markRows();
  }

  function markRows() {
    if (!refs || !refs.rows) return;
    for (var i = 0; i < refs.rows.length; i++) {
      refs.rows[i].classList.toggle("on", (i + 1) === curS);
    }
  }

  function openPanel() {
    injectCss();
    if (open) return;
    var pos = getPos();
    curS = pos ? pos.s : 1;

    var wrap = el("div", "wmf");
    var top = el("div", "wmf-top");
    var tbox = el("div", "t");
    tbox.appendChild(document.createTextNode("المصحف كامل"));
    var sub = el("div", "s", RECITER_LABEL + " · مرتّل حفص عن عاصم · " + arNum(114) + " سورة · حوالي " + totalLabel());
    tbox.appendChild(sub);
    var x = el("button", "wmf-x", "\u2715");
    x.type = "button";
    x.setAttribute("aria-label", "إغلاق");
    x.addEventListener("click", close);
    top.appendChild(tbox);
    top.appendChild(x);
    wrap.appendChild(top);

    /* المشغّل */
    var now = el("div", "wmf-now");
    var line = el("div", "n");
    var st = el("div", "st", "سورة " + meta(curS).name);
    var tm = el("div", "tm", "\u0660:\u0660\u0660 / \u0660:\u0660\u0660");
    line.appendChild(st);
    line.appendChild(tm);
    now.appendChild(line);
    var seek = document.createElement("input");
    seek.type = "range";
    seek.className = "wmf-seek";
    seek.min = "0"; seek.max = "1000"; seek.value = "0";
    seek.setAttribute("aria-label", "موضع التلاوة");
    now.appendChild(seek);
    var ctrls = el("div", "wmf-ctrls");
    var prev = el("button", "", "\u2039 السابقة");
    var main = el("button", "main", "شغّل");
    var next = el("button", "", "التالية \u203A");
    prev.type = main.type = next.type = "button";
    ctrls.appendChild(prev); ctrls.appendChild(main); ctrls.appendChild(next);
    now.appendChild(ctrls);
    wrap.appendChild(now);

    /* كمّل من آخر موضع */
    var resume = null;
    if (pos && (pos.s > 1 || pos.t > 20)) {
      resume = el("div", "wmf-resume");
      var rt = el("div", "", "آخر موضع: سورة " + meta(pos.s).name + " — " + clock(pos.t));
      var rb = el("button", "", "كمّل");
      rb.type = "button";
      rb.addEventListener("click", function () {
        playSurah(pos.s, pos.t);
        if (resume) { resume.remove(); resume = null; }
      });
      resume.appendChild(rt);
      resume.appendChild(rb);
      wrap.appendChild(resume);
    }

    /* نزّل الكل */
    var dlRow = el("div", "wmf-dl");
    var dlBtn = el("button", "", "نزّل الكل");
    dlBtn.type = "button";
    var bar = el("div", "bar");
    var fill = el("i", "");
    bar.appendChild(fill);
    var dtx = el("div", "", "");
    dlRow.appendChild(dlBtn);
    dlRow.appendChild(bar);
    dlRow.appendChild(dtx);
    wrap.appendChild(dlRow);

    /* قائمة السور */
    var list = el("div", "wmf-list");
    var rows = [];
    for (var s = 1; s <= 114; s++) {
      var m = meta(s);
      var row = el("div", "wmf-row");
      row.appendChild(el("div", "i", arNum(s)));
      var nmBox = el("div", "nm", m.name);
      var ex = el("div", "ex", (m.count ? arNum(m.count) + " آية" : "") + (MINUTES[s - 1] ? " · " + mins(MINUTES[s - 1]) : ""));
      nmBox.appendChild(ex);
      row.appendChild(nmBox);
      row.appendChild(el("div", "ok", ""));
      (function (idx) {
        row.addEventListener("click", function () { playSurah(idx, 0); });
      })(s);
      list.appendChild(row);
      rows.push(row);
    }
    wrap.appendChild(list);

    document.body.appendChild(wrap);
    document.body.style.overflow = "hidden";
    open = wrap;
    refs = { title: st, time: tm, seek: seek, main: main, rows: rows, seeking: false, okCells: null };

    /* حالة «متاح أوفلاين» */
    var okCells = [];
    for (var i = 0; i < rows.length; i++) okCells.push(rows[i].querySelector(".ok"));
    refs.okCells = okCells;
    countCached().then(function (n) {
      dtx.textContent = n ? arNum(n) + " / " + arNum(114) + " متاح أوفلاين" : "";
      if (n) {
        caches.open(CACHE_NAME).then(function (c) {
          for (var k = 1; k <= 114; k++) {
            (function (idx) {
              c.match(url(idx)).then(function (hit) { if (hit && okCells[idx - 1]) okCells[idx - 1].textContent = "\u2713"; }).catch(function () {});
            })(k);
          }
        });
      }
    });

    /* أحداث */
    main.addEventListener("click", toggle);
    prev.addEventListener("click", function () { playSurah(Math.max(1, curS - 1), 0); });
    next.addEventListener("click", function () { playSurah(Math.min(114, curS + 1), 0); });
    seek.addEventListener("input", function () {
      refs.seeking = true;
      if (!audio || !audio.duration) return;
      tm.textContent = clock((Number(seek.value) / 1000) * audio.duration) + " / " + clock(audio.duration);
    });
    seek.addEventListener("change", function () {
      if (audio && audio.duration) {
        try { audio.currentTime = (Number(seek.value) / 1000) * audio.duration; } catch (e) {}
      }
      refs.seeking = false;
    });
    dl.btn = dlBtn; dl.dtx = dtx; dl.bar = bar; dl.fill = fill;
    bar.style.display = dl.done ? "" : "none";
    dlBtn.addEventListener("click", dlClick);
    if (dl.running) { dlBtn.textContent = "إيقاف التنزيل"; bar.style.display = ""; }
    else if (dl.done) dlPaint((dl.done / 114) * 100, arNum(dl.done) + " من " + arNum(114) + " متاح أوفلاين");

    paintNow();
    if (audio && !audio.paused) paintNow();
  }

  /* ---------- تنزيل الكل ---------- */
  var dl = { running: false, stop: false, btn: null, dtx: null, bar: null, fill: null, done: 0 };

  function dlPaint(pct, text) {
    if (dl.fill) dl.fill.style.width = Math.max(0, Math.min(100, pct)) + "%";
    if (dl.dtx) dl.dtx.textContent = text || "";
  }

  function dlIdle() {
    dl.running = false;
    if (dl.btn) dl.btn.textContent = "نزّل الكل";
    if (dl.bar) dl.bar.style.display = dl.done ? "" : "none";
  }

  async function startDownload() {
    if (!hasCache()) { toastMsg("المتصفح دا مش بيدعم التنزيل أوفلاين"); return; }
    try { if (navigator.storage && navigator.storage.persist) await navigator.storage.persist(); } catch (e) {}
    dl.running = true; dl.stop = false; dl.done = 0;
    if (dl.btn) dl.btn.textContent = "إيقاف التنزيل";
    if (dl.bar) dl.bar.style.display = "";
    var cache;
    try { cache = await caches.open(CACHE_NAME); }
    catch (e) { dlIdle(); toastMsg("مش قادر أفتح مساحة تنزيل على الجهاز"); return; }
    for (var s = 1; s <= 114; s++) {
      if (dl.stop) {
        dlIdle();
        dlPaint((dl.done / 114) * 100, "وقفت عند " + arNum(dl.done) + " من " + arNum(114));
        return;
      }
      try {
        var hit = await cache.match(url(s));
        if (!hit) {
          var r = await fetch(url(s));
          if (!r || !r.ok) throw new Error("http");
          await cache.put(url(s), r.clone());
        }
      } catch (e) {}
      dl.done = s;
      dlPaint((s / 114) * 100, "بيتنزّل: " + arNum(s) + " من " + arNum(114) + " — " + arNum(Math.round((s / 114) * 100)) + "٪");
    }
    dlIdle();
    dlPaint(100, "خلاص — المصحف كله على الجهاز");
    toastMsg("تم تنزيل المصحف كامل — يشتغل من غير إنترنت");
  }

  function dlClick() {
    if (dl.running) { dl.stop = true; if (dl.btn) dl.btn.textContent = "بيوقف…"; return; }
    startDownload();
  }

  /* ---------- الزرار في تاب المصحف ---------- */
  function mountLauncher() {
    var host = document.getElementById("view-quran");
    if (!host || host.querySelector(".wmf-launch")) return;
    var row = el("div", "wmf-launch");
    var b = el("button", "", '<span class="ic">\u266B</span> المصحف كامل بصوت الشيخ البنا');
    b.type = "button";
    b.addEventListener("click", openPanel);
    row.appendChild(b);
    var anchor = host.querySelector(".wq-launch");
    if (anchor && anchor.nextSibling) host.insertBefore(row, anchor.nextSibling);
    else if (anchor) host.appendChild(row);
    else host.insertBefore(row, host.firstChild);
  }

  window.WirdMushafFull = { open: openPanel, close: close, play: playSurah, total: totalLabel };
  injectCss();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountLauncher);
  else mountLauncher();
  setInterval(mountLauncher, 1500);
})();
