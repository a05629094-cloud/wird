/* وِرد — وضع الحفظ بالصوت.
   بتسجّل نفسك وأنت بتراجع الآية، وتسمعها جنب تلاوة الشيخ، والتطبيق بيقارن
   الإيقاع والطول بين الاتنين ويقولك نسبة التقارب وفين الاتنين مختلفين.
   كل ده على الجهاز: التسجيل مش بيطلع لأي مكان، والمقارنة بتشتغل أوفلاين
   بعد ما تسمع الآية مرة (الصوت بيتخزن في الكاش). */
(function () {
  "use strict";

  var RECITERS = [
    ["Alafasy_128kbps", "مشاري العفاسي"],
    ["Husary_128kbps", "محمود خليل الحصري"],
    ["Minshawy_Murattal_128kbps", "محمد صديق المنشاوي"],
    ["Abdul_Basit_Murattal_192kbps", "عبد الباسط عبد الصمد"]
  ];
  function pad3(n) { return ("000" + n).slice(-3); }
  function audioUrl(s, a, rec) { return "https://everyayah.com/data/" + rec + "/" + pad3(s) + pad3(a) + ".mp3"; }
  function reciter() {
    var r = null;
    try { r = localStorage.getItem("wird.quran.reciter"); } catch (e) {}
    for (var i = 0; i < RECITERS.length; i++) if (RECITERS[i][0] === r) return r;
    return RECITERS[0][0];
  }
  function reciterName(r) {
    for (var i = 0; i < RECITERS.length; i++) if (RECITERS[i][0] === r) return RECITERS[i][1];
    return "الشيخ";
  }
  function surahName(s) {
    try {
      if (window.WirdQuran && window.WirdQuran.meta) {
        var m = window.WirdQuran.meta(s);
        if (m && m.name) return m.name;
      }
    } catch (e) {}
    return "سورة " + s;
  }

  /* ---------- معالجة الصوت ---------- */
  var AC = null;
  function ac() {
    if (!AC) {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      AC = new C();
    }
    return AC;
  }

  /* غلاف الطاقة: كل ٤٠ مللي ثانية نقطة، متطبيع من ٠ لـ ١ */
  function envelope(buf, points) {
    var data = buf.getChannelData(0);
    var rate = buf.sampleRate;
    var win = Math.max(1, Math.floor(rate * 0.04));
    var out = [];
    for (var i = 0; i + win < data.length; i += win) {
      var sum = 0;
      for (var j = 0; j < win; j++) { var v = data[i + j]; sum += v * v; }
      out.push(Math.sqrt(sum / win));
    }
    // تنعيم
    var sm = [];
    for (var k = 0; k < out.length; k++) {
      var a = out[k - 1] == null ? out[k] : out[k - 1];
      var b = out[k + 1] == null ? out[k] : out[k + 1];
      sm.push((a + out[k] * 2 + b) / 4);
    }
    var max = 0;
    for (var q = 0; q < sm.length; q++) if (sm[q] > max) max = sm[q];
    if (max > 0) for (var w = 0; w < sm.length; w++) sm[w] = sm[w] / max;
    return { env: resample(sm, points || 120), dur: buf.duration };
  }
  function resample(arr, n) {
    if (!arr.length) return new Array(n).fill(0);
    var out = new Array(n);
    for (var i = 0; i < n; i++) {
      var p = (i / (n - 1)) * (arr.length - 1);
      var lo = Math.floor(p), hi = Math.min(arr.length - 1, lo + 1);
      var f = p - lo;
      out[i] = arr[lo] * (1 - f) + arr[hi] * f;
    }
    return out;
  }

  /* DTW بسيط بين غلافين */
  function dtw(a, b) {
    var n = a.length, m = b.length;
    var INF = 1e9;
    var prev = new Array(m + 1).fill(INF);
    var cur = new Array(m + 1).fill(INF);
    prev[0] = 0;
    for (var i = 1; i <= n; i++) {
      cur[0] = INF;
      for (var j = 1; j <= m; j++) {
        var cost = Math.abs(a[i - 1] - b[j - 1]);
        cur[j] = cost + Math.min(prev[j], cur[j - 1], prev[j - 1]);
      }
      var t = prev; prev = cur; cur = t;
    }
    return prev[m] / (n + m);
  }

  function compare(bufMine, bufSheikh) {
    var A = envelope(bufMine, 140);
    var B = envelope(bufSheikh, 140);
    var d = dtw(A.env, B.env);
    var ratio = A.dur / Math.max(0.001, B.dur);
    var score = Math.round(Math.max(0, Math.min(1, 1 - d * 2.2)) * 100);
    if (ratio < 0.55 || ratio > 1.85) score = Math.round(score * 0.75);
    return { score: score, mine: A, sheikh: B, ratio: ratio, dist: d };
  }

  function verdict(r) {
    if (r.score >= 85) return "قريب جدًا من تلاوة الشيخ — تمام كده.";
    if (r.score >= 70) return "قريب، فيه اختلاف بسيط في الإيقاع أو الطول.";
    if (r.score >= 50) return "فيه اختلاف واضح — اسمع الشيخ تاني وجرّب تتابعه.";
    return "القراءة مختلفة كتير في الإيقاع — راجع الآية واسمعها قبل ما تعيد.";
  }
  function durNote(r) {
    if (r.ratio < 0.75) return "تسجيلك أقصر من الشيخ (" + Math.round(r.ratio * 100) + "% من طوله).";
    if (r.ratio > 1.35) return "تسجيلك أطول من الشيخ (" + Math.round(r.ratio * 100) + "% من طوله).";
    return "الطول قريب من تلاوة الشيخ.";
  }

  /* ---------- الواجهة ---------- */
  /* ألوان التطبيق نفسه (نهاري/ليلي) عشان الشيت يطلع بنفس الستايل */
  function themeVars(el) {
    var app = document.querySelector(".wird-app");
    if (!app || !window.getComputedStyle) return;
    var cs = getComputedStyle(app);
    ["--surface", "--surface2", "--ink", "--muted", "--line", "--accent", "--on-accent",
      "--soft", "--gold", "--bg", "--bg2", "--r-sm", "--font-ui", "--font-dua"].forEach(function (k) {
      var v = cs.getPropertyValue(k).trim();
      if (v) el.style.setProperty(k, v);
    });
  }

  var CSS = ".wr-sheet{position:fixed;inset:0;z-index:10001;background:rgba(8,20,17,.78);display:flex;" +
    "align-items:flex-end;justify-content:center}" +
    ".wr-panel{width:100%;max-width:520px;background:var(--surface);color:var(--ink);border-radius:22px 22px 0 0;" +
    "padding:18px 16px calc(env(safe-area-inset-bottom,0px) + 18px);direction:rtl;max-height:90vh;overflow:auto;" +
    "font-family:var(--font-ui);box-shadow:0 -12px 40px rgba(0,0,0,.4)}" +
    ".wr-panel h2{margin:0 0 2px;font-size:16px;font-weight:700}" +
    ".wr-ref{font-size:12px;color:var(--muted);margin:0 0 12px}" +
    ".wr-rec{width:100%;border:0;border-radius:16px;padding:18px;font:inherit;font-weight:700;font-size:15px;" +
    "background:var(--accent);color:var(--on-accent);cursor:pointer}" +
    ".wr-rec.on{background:#b23a3a}" +
    ".wr-timer{text-align:center;font-size:13px;color:var(--muted);margin-top:8px;font-variant-numeric:tabular-nums}" +
    ".wr-row{display:flex;gap:8px;margin-top:10px}" +
    ".wr-row button{flex:1;border:1px solid var(--line);background:var(--surface);color:var(--ink);" +
    "border-radius:12px;padding:11px 8px;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer}" +
    ".wr-row button.go{background:var(--accent);color:var(--on-accent);border-color:var(--accent)}" +
    ".wr-row button:disabled{opacity:.45}" +
    ".wr-canvas{width:100%;height:96px;display:block;margin-top:12px;border-radius:12px;background:var(--soft)}" +
    ".wr-res{margin-top:12px;border:1px solid var(--line);border-radius:14px;padding:12px;background:var(--bg)}" +
    ".wr-score{font-size:30px;font-weight:700;color:var(--accent);text-align:center;line-height:1.2}" +
    ".wr-score small{font-size:12px;color:var(--muted);font-weight:400;display:block;margin-top:2px}" +
    ".wr-verdict{font-size:12.5px;line-height:1.9;color:var(--ink);margin:8px 0 0;text-align:center}" +
    ".wr-note{font-size:11px;color:var(--muted);line-height:1.85;margin-top:8px;text-align:center}" +
    ".wr-x{width:100%;border:0;background:transparent;color:var(--muted);font:inherit;font-size:12.5px;" +
    "padding:12px;cursor:pointer}" +
    ".wr-open{margin:12px 0 4px!important;width:100%!important;box-sizing:border-box!important;" +
    "border:1px dashed rgba(215,173,96,.55)!important;background:rgba(255,255,255,.07)!important;" +
    "color:#f3d9a4!important;border-radius:12px!important;padding:13px!important;font:inherit!important;" +
    "font-size:13px!important;font-weight:700!important;cursor:pointer!important;display:block!important}" +
    ".wr-inline{border:0;background:var(--soft);color:var(--ink);border-radius:12px;padding:10px 12px;" +
    "font:inherit;font-size:12.5px;font-weight:700;cursor:pointer;flex:1 1 100%;margin-top:2px}";

  function css() {
    if (document.getElementById("wr-css")) return;
    var s = document.createElement("style");
    s.id = "wr-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  var media = null, chunks = [], blob = null, stream = null, timer = null, t0 = 0;
  var ctx = { s: 1, a: 1 };
  var sheetBuf = null, sheetKey = "";

  function stopStream() {
    if (stream) { stream.getTracks().forEach(function (t) { try { t.stop(); } catch (e) {} }); stream = null; }
  }
  function close() {
    stopStream();
    if (timer) { clearInterval(timer); timer = null; }
    var s = document.getElementById("wr-sheet");
    if (s) s.remove();
  }

  function open(s, a) {
    css();
    ctx = { s: +s || 1, a: +a || 1 };
    blob = null;
    var html = '<div class="wr-panel">' +
      "<h2>سجّل وقارن</h2>" +
      '<p class="wr-ref">' + surahName(ctx.s) + " · الآية " + ctx.a + " · " + reciterName(reciter()) + "</p>" +
      '<button type="button" class="wr-rec" id="wr-rec">🎙 ابدأ التسجيل</button>' +
      '<div class="wr-timer" id="wr-timer">الميكروفون مش هيبدأ غير لما تدوس</div>' +
      '<div class="wr-row"><button type="button" id="wr-play" disabled>▶ اسمع تسجيلي</button>' +
      '<button type="button" id="wr-sheikh">🔊 اسمع الشيخ</button></div>' +
      '<div class="wr-row"><button type="button" class="go" id="wr-cmp" disabled>قارن بتلاوة الشيخ</button></div>' +
      '<canvas class="wr-canvas" id="wr-canvas" width="640" height="192"></canvas>' +
      '<div id="wr-res"></div>' +
      '<p class="wr-note">التسجيل على جهازك بس ومش بيتبعت لأي مكان. المقارنة على الإيقاع والطول، ' +
      "مش على التجويد أو مخارج الحروف.</p>" +
      '<button type="button" class="wr-x" id="wr-close">إغلاق</button></div>';
    var w = document.createElement("div");
    w.className = "wr-sheet";
    w.id = "wr-sheet";
    w.innerHTML = html;
    themeVars(w);
    document.body.appendChild(w);
    w.addEventListener("click", function (e) { if (e.target === w) close(); });
    document.getElementById("wr-close").addEventListener("click", close);
    document.getElementById("wr-rec").addEventListener("click", toggleRec);
    document.getElementById("wr-play").addEventListener("click", playMine);
    document.getElementById("wr-sheikh").addEventListener("click", playSheikh);
    document.getElementById("wr-cmp").addEventListener("click", runCompare);
    drawEmpty();
  }

  function drawEmpty() {
    var cv = document.getElementById("wr-canvas");
    if (!cv) return;
    var c = cv.getContext("2d");
    c.clearRect(0, 0, cv.width, cv.height);
    c.strokeStyle = "rgba(14,106,91,.28)";
    c.lineWidth = 2;
    c.beginPath();
    for (var x = 0; x < cv.width; x += 4) {
      var y = cv.height / 2 + Math.sin(x / 18) * 10 * (0.4 + 0.6 * Math.random());
      if (x === 0) c.moveTo(x, y); else c.lineTo(x, y);
    }
    c.stroke();
  }

  function toggleRec() {
    var btn = document.getElementById("wr-rec");
    if (media && media.state === "recording") {
      media.stop();
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) {
      document.getElementById("wr-timer").textContent = "المتصفح ده مش بيسجّل صوت.";
      return;
    }
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } })
      .then(function (st) {
        stream = st;
        chunks = [];
        var opts = {};
        try {
          if (MediaRecorder.isTypeSupported("audio/webm;codecs=opus")) opts.mimeType = "audio/webm;codecs=opus";
          else if (MediaRecorder.isTypeSupported("audio/webm")) opts.mimeType = "audio/webm";
        } catch (e) {}
        media = new MediaRecorder(st, opts);
        media.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
        media.onstop = function () {
          blob = new Blob(chunks, { type: media.mimeType || "audio/webm" });
          stopStream();
          if (timer) { clearInterval(timer); timer = null; }
          btn.textContent = "🎙 سجّل تاني";
          btn.classList.remove("on");
          document.getElementById("wr-play").disabled = false;
          document.getElementById("wr-cmp").disabled = false;
          document.getElementById("wr-timer").textContent = "تم التسجيل (" + secs() + ") — اسمعه أو قارن.";
        };
        media.start();
        t0 = Date.now();
        btn.textContent = "⏹ وقف التسجيل";
        btn.classList.add("on");
        if (timer) clearInterval(timer);
        timer = setInterval(function () {
          var el = document.getElementById("wr-timer");
          if (el) el.textContent = "بنسجّل… " + secs();
        }, 250);
      })
      .catch(function () {
        document.getElementById("wr-timer").textContent = "مش قادرين نوصل للميكروفون. اسمح للمتصفح بالمايك وجرّب تاني.";
      });
  }
  function secs() {
    var t = Math.round((Date.now() - t0) / 1000);
    return Math.floor(t / 60) + ":" + ("0" + (t % 60)).slice(-2);
  }

  var mineEl = null;
  function playMine() {
    if (!blob) return;
    if (mineEl) { try { mineEl.pause(); } catch (e) {} }
    mineEl = new Audio(URL.createObjectURL(blob));
    mineEl.play().catch(function () {});
  }
  var sheikhEl = null;
  function playSheikh() {
    if (sheikhEl) { try { sheikhEl.pause(); } catch (e) {} }
    sheikhEl = new Audio(audioUrl(ctx.s, ctx.a, reciter()));
    sheikhEl.play().catch(function () {});
  }

  function getSheikhBuf() {
    var key = ctx.s + ":" + ctx.a + ":" + reciter();
    if (sheetBuf && sheetKey === key) return Promise.resolve(sheetBuf);
    return fetch(audioUrl(ctx.s, ctx.a, reciter()), { mode: "cors" })
      .then(function (r) {
        if (!r.ok) throw new Error("http " + r.status);
        return r.arrayBuffer();
      })
      .then(function (ab) {
        return new Promise(function (res, rej) {
          var c = ac();
          if (!c) return rej(new Error("no audio"));
          var done = false;
          var p = c.decodeAudioData(ab, function (b) { done = true; res(b); }, function () { if (!done) rej(new Error("decode")); });
          if (p && p.then) p.then(function (b) { if (!done) { done = true; res(b); } }).catch(function () { if (!done) rej(new Error("decode")); });
        });
      })
      .then(function (buf) { sheetBuf = buf; sheetKey = key; return buf; });
  }

  function runCompare() {
    if (!blob) return;
    var res = document.getElementById("wr-res");
    res.innerHTML = '<p class="wr-note">بنقارن…</p>';
    var mineP = blob.arrayBuffer().then(function (ab) {
      return new Promise(function (r, j) {
        var c = ac();
        c.decodeAudioData(ab, r, function () { j(new Error("decode")); });
      });
    });
    Promise.all([mineP, getSheikhBuf()]).then(function (bufs) {
      var r = compare(bufs[0], bufs[1]);
      draw(r);
      res.innerHTML = '<div class="wr-res"><div class="wr-score">' + r.score + '%' +
        "<small>تقارب الإيقاع</small></div>" +
        '<p class="wr-verdict">' + verdict(r) + "</p>" +
        '<p class="wr-note">' + durNote(r) + " · طول تسجيلك " + r.mine.dur.toFixed(1) +
        " ثانية، والشيخ " + r.sheikh.dur.toFixed(1) + " ثانية.</p></div>";
    }).catch(function () {
      res.innerHTML = '<p class="wr-note">مش قادرين نحمّل تلاوة الشيخ دلوقتي (محتاجة نت أول مرة). ' +
        "اسمع الآية مرة من المصحف وبعدها المقارنة بتشتغل أوفلاين.</p>";
    });
  }

  function draw(r) {
    var cv = document.getElementById("wr-canvas");
    if (!cv) return;
    var c = cv.getContext("2d");
    var W = cv.width, H = cv.height;
    c.clearRect(0, 0, W, H);
    var rows = [
      { env: r.mine.env, color: "#0e6a5b", top: 8, h: 78 },
      { env: r.sheikh.env, color: "#b0852f", top: 104, h: 78 }
    ];
    rows.forEach(function (row) {
      c.fillStyle = row.color;
      var n = row.env.length;
      var bw = W / n;
      for (var i = 0; i < n; i++) {
        var h = Math.max(1.5, row.env[i] * row.h);
        c.fillRect(i * bw, row.top + (row.h - h) / 2, Math.max(1, bw - 1), h);
      }
    });
    c.fillStyle = "#61756b";
    c.font = "600 20px system-ui";
    c.textAlign = "right";
    c.direction = "rtl";
    c.fillText("تسجيلي", W - 6, 100);
    c.fillText("الشيخ", W - 6, 196);
  }

  /* ---------- الأزرار جوه شاشات التطبيق ---------- */
  var lastMem = { s: 1, a: 1 };

  function darkBtn(txt) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "wr-open";
    b.textContent = txt;
    return b;
  }

  /* شاشة الحفظ اللي جوه wird-quran.js (.wq) */
  function addToMemorize() {
    css();
    var w = document.querySelector(".wq");
    if (!w || w.querySelector("#wr-open")) return;
    var body = w.querySelector(".wm-body");
    if (!body) return;
    var b = darkBtn("🎙 سجّل صوتك وقارن بتلاوة الشيخ");
    b.id = "wr-open";
    b.addEventListener("click", function () { open(lastMem.s, lastMem.a); });
    var prog = body.querySelector(".wm-prog");
    if (prog) body.insertBefore(b, prog);
    else body.appendChild(b);
  }

  function hookMemorize() {
    if (!window.WirdQuran || !window.WirdQuran.openMemorize || window.WirdQuran.__wrHooked) return;
    var orig = window.WirdQuran.openMemorize;
    window.WirdQuran.__wrHooked = true;
    window.WirdQuran.openMemorize = function (s, a) {
      lastMem = { s: +s || 1, a: +a || 1 };
      var r = orig.apply(this, arguments);
      setTimeout(addToMemorize, 60);
      setTimeout(addToMemorize, 300);
      return r;
    };
  }

  /* شيت الآية في المصحف */
  function addToAyahSheet() {
    css();
    var mem = document.querySelector('.dc-body [data-act="memorize"]');
    if (!mem || document.querySelector("#wr-inline")) return;
    var b = document.createElement("button");
    b.type = "button";
    b.className = "wr-inline";
    b.id = "wr-inline";
    b.textContent = "🎙 سجّل وقارن";
    b.addEventListener("click", function () {
      open(mem.getAttribute("data-s"), mem.getAttribute("data-a"));
    });
    mem.parentNode.appendChild(b);
  }

  function watch() {
    if (!window.MutationObserver) return;
    hookMemorize();
    var ob = new MutationObserver(function () {
      hookMemorize();
      addToMemorize();
      addToAyahSheet();
    });
    ob.observe(document.body, { childList: true, subtree: true });
    addToMemorize();
    addToAyahSheet();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watch);
  else setTimeout(watch, 400);

  window.WirdRecite = { open: open };
})();
