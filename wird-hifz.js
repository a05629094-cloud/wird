/* وِرد — وضع الحفظ
   اختار السورة والآية وعدد التكرار، يسمعها بالقاري اللي مختاره، وبعدها
   الكلمات تختفي واحدة واحدة، وزرار «اكشف» يوريهالك. */
(function () {
  "use strict";

  var RECITERS = [
    ["Alafasy_128kbps", "مشاري العفاسي"],
    ["Husary_128kbps", "محمود خليل الحصري"],
    ["Minshawy_Murattal_128kbps", "محمد صديق المنشاوي"],
    ["Abdul_Basit_Murattal_192kbps", "عبد الباسط عبد الصمد"]
  ];
  var RKEY = "wird.quran.reciter";
  var REPEATS = [1, 3, 5, 7, 10];
  var Q = null;
  var sheet = null;
  var audio = null;
  var state = { s: 1, a: 1, rec: null, rep: 3, plays: 0, phase: "idle", hideTimer: null };

  function pad3(n) { return ("00" + n).slice(-3); }
  function reciter() {
    var r = null;
    try { r = localStorage.getItem(RKEY); } catch (e) {}
    for (var i = 0; i < RECITERS.length; i++) if (RECITERS[i][0] === r) return r;
    return RECITERS[0][0];
  }
  function setReciter(v) { try { localStorage.setItem(RKEY, v); } catch (e) {} }
  function audioUrl(s, a, rec) { return "https://everyayah.com/data/" + rec + "/" + pad3(s) + pad3(a) + ".mp3"; }

  function load() {
    if (Q) return Promise.resolve(Q);
    if (!window.WirdQuran || !window.WirdQuran.load) return Promise.reject(new Error("quran module missing"));
    return window.WirdQuran.load().then(function (d) { Q = d; return d; });
  }

  function surahs() {
    var out = [];
    if (!Q || !Q.verses) return out;
    for (var k in Q.verses) if (Q.verses[k] && Q.verses[k].length) out.push(+k);
    out.sort(function (a, b) { return a - b; });
    return out;
  }
  function ayahCount(s) { return (Q && Q.verses && Q.verses[s]) ? Q.verses[s].length : 0; }
  function surahName(s) {
    var m = Q && Q.meta && Q.meta[String(s)];
    return m && m.name ? m.name : "سورة " + s;
  }
  function ayahText(s, a) {
    var v = (Q && Q.verses && Q.verses[s]) || [];
    for (var i = 0; i < v.length; i++) {
      var k = String(v[i][0]).split(":");
      if (+k[0] === +s && +k[1] === +a) return v[i][1];
    }
    var fallback = v[+a - 1];
    return fallback ? fallback[1] : "";
  }

  function el(tag, css, txt) {
    var e = document.createElement(tag);
    if (css) e.style.cssText = css;
    if (txt != null) e.textContent = txt;
    return e;
  }

  function open(s, a) {
    if (sheet) { sheet.remove(); sheet = null; }
    load().then(function () {
      if (s) state.s = +s;
      if (a) state.a = +a;
      if (!ayahCount(state.s)) state.s = 1;
      if (state.a > ayahCount(state.s)) state.a = 1;
      state.rec = state.rec || reciter();
      build();
    }).catch(function () {});
  }

  function close() {
    stopAll(true);
    if (sheet) { sheet.remove(); sheet = null; }
    state.phase = "idle";
  }

  function stopAll(quiet) {
    if (audio) { try { audio.pause(); } catch (e) {} audio = null; }
    clearTimer();
    state.phase = "idle";
    if (!quiet) {
      setMain("ابدأ الحفظ");
      setHint("وقفنا. دوس «ابدأ» لو عايز تكمل.");
    }
  }
  function clearTimer() { if (state.hideTimer) { clearInterval(state.hideTimer); state.hideTimer = null; } }

  function selCss() {
    return "flex:1 1 44%;min-width:120px;background:#10231f;color:#f7f3ea;border:1px solid rgba(215,173,96,.35);" +
      "border-radius:12px;padding:10px;font:inherit;font-size:13.5px";
  }
  function btnCss(primary) {
    return "flex:" + (primary ? "1.4" : "1") + ";border:0;border-radius:14px;padding:13px 10px;font:inherit;" +
      "font-weight:700;font-size:14px;cursor:pointer;background:" + (primary ? "#0e6a5b" : "rgba(255,255,255,.12)") +
      ";color:#fff";
  }
  function setMain(t) { var b = sheet && sheet.querySelector("#wh-main"); if (b) b.textContent = t; }
  function setHint(t) { var b = sheet && sheet.querySelector("#wh-hint"); if (b) b.textContent = t; }
  function setLabel(t) { var b = sheet && sheet.querySelector("#wh-label"); if (b) b.textContent = t; }

  function build() {
    sheet = el("div", "position:fixed;inset:0;z-index:9999;background:#0a1512;color:#f7f3ea;" +
      "display:flex;flex-direction:column;font:15px system-ui;direction:rtl;overflow:auto;" +
      "padding:calc(env(safe-area-inset-top,0px) + 14px) 14px calc(env(safe-area-inset-bottom,0px) + 14px)");
    sheet.id = "wh-sheet";

    var head = el("div", "display:flex;align-items:center;gap:10px;margin-bottom:10px");
    var ttl = el("div", "flex:1;font-weight:700;font-size:17px", "وضع الحفظ");
    var x = el("button", "border:0;background:rgba(255,255,255,.12);color:#fff;width:36px;height:36px;" +
      "border-radius:50%;font-size:16px;cursor:pointer", "✕");
    x.setAttribute("aria-label", "إغلاق");
    x.addEventListener("click", close);
    head.appendChild(ttl); head.appendChild(x);
    sheet.appendChild(head);

    var pick = el("div", "display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px");
    var selS = el("select", selCss()), selA = el("select", selCss());
    var selR = el("select", selCss()), selN = el("select", selCss());
    selS.id = "wh-s"; selA.id = "wh-a"; selR.id = "wh-r"; selN.id = "wh-n";
    surahs().forEach(function (s) {
      var o = el("option", "", surahName(s)); o.value = s;
      if (s === state.s) o.selected = true;
      selS.appendChild(o);
    });
    function fillAyahs() {
      selA.innerHTML = "";
      var n = ayahCount(state.s);
      for (var i = 1; i <= n; i++) {
        var o = el("option", "", "آية " + i); o.value = i;
        if (i === state.a) o.selected = true;
        selA.appendChild(o);
      }
      if (state.a > n) { state.a = 1; selA.value = 1; }
    }
    fillAyahs();
    RECITERS.forEach(function (r) {
      var o = el("option", "", r[1]); o.value = r[0];
      if (r[0] === state.rec) o.selected = true;
      selR.appendChild(o);
    });
    REPEATS.forEach(function (n) {
      var o = el("option", "", "تكرار " + n + " مرات"); o.value = n;
      if (n === state.rep) o.selected = true;
      selN.appendChild(o);
    });
    selS.addEventListener("change", function () { state.s = +selS.value; state.a = 1; fillAyahs(); paintText(); });
    selA.addEventListener("change", function () { state.a = +selA.value; paintText(); });
    selR.addEventListener("change", function () { state.rec = selR.value; setReciter(state.rec); });
    selN.addEventListener("change", function () { state.rep = +selN.value; });
    pick.appendChild(selS); pick.appendChild(selA); pick.appendChild(selR); pick.appendChild(selN);
    sheet.appendChild(pick);

    var card = el("div", "background:#10231f;border:1px solid rgba(215,173,96,.35);border-radius:18px;padding:16px;margin-bottom:12px");
    var label = el("div", "font-size:12px;color:#d7ad60;margin-bottom:10px");
    label.id = "wh-label";
    var txt = el("div", "font-family:'Noto Naskh Arabic',serif;font-size:22px;line-height:2.1;text-align:center");
    txt.id = "wh-text";
    card.appendChild(label); card.appendChild(txt);
    sheet.appendChild(card);

    var bar = el("div", "display:flex;gap:8px;margin-bottom:10px");
    var main = el("button", btnCss(true), "ابدأ الحفظ");
    main.id = "wh-main";
    var reveal = el("button", btnCss(false), "اكشف");
    reveal.id = "wh-reveal";
    bar.appendChild(main); bar.appendChild(reveal);
    sheet.appendChild(bar);

    var hint = el("div", "font-size:12.5px;color:rgba(247,243,234,.6);line-height:1.9;text-align:center");
    hint.id = "wh-hint";
    hint.textContent = "هنشغّل الآية بالقاري اللي اخترته، وبعدها الكلمات تختفي واحدة واحدة.";
    sheet.appendChild(hint);

    document.body.appendChild(sheet);
    paintText();

    main.addEventListener("click", function () {
      if (state.phase === "playing" || state.phase === "hiding") { stopAll(); return; }
      start();
    });
    reveal.addEventListener("click", function () {
      showAll();
      if (state.phase === "hiding") { clearTimer(); state.phase = "idle"; setMain("ابدأ من جديد"); }
      setHint("دي الآية كاملة. دوس «ابدأ» لو عايز تعيد.");
    });
  }

  function words() {
    var box = sheet && sheet.querySelector("#wh-text");
    return box ? box.querySelectorAll("span.wh-w") : [];
  }
  function paintText() {
    var box = sheet && sheet.querySelector("#wh-text");
    if (!box) return;
    var t = ayahText(state.s, state.a) || "";
    box.innerHTML = "";
    var parts = t.split(/\s+/);
    for (var i = 0; i < parts.length; i++) {
      if (!parts[i]) continue;
      var sp = el("span", "display:inline-block;transition:opacity .35s;margin:0 2px", parts[i]);
      sp.className = "wh-w";
      box.appendChild(sp);
    }
    setLabel(surahName(state.s) + " · آية " + state.a);
  }
  function showAll() {
    var ws = words();
    for (var i = 0; i < ws.length; i++) ws[i].style.opacity = "1";
  }

  function start() {
    showAll();
    state.plays = 0;
    state.phase = "playing";
    setMain("وقف");
    playOnce();
  }

  function playOnce() {
    if (!sheet) return;
    audio = new Audio(audioUrl(state.s, state.a, state.rec));
    audio.preload = "auto";
    setLabel(surahName(state.s) + " · آية " + state.a + " · تكرار " + (state.plays + 1) + " من " + state.rep);
    setHint("بيتقرا… اسمع كويس.");
    audio.addEventListener("ended", function () {
      state.plays++;
      if (state.plays < state.rep) { playOnce(); return; }
      beginHide();
    });
    audio.addEventListener("error", function () {
      setHint("الصوت مش راضي يشتغل. جرّب قاري تاني أو اتأكد من النت.");
      state.phase = "idle";
      setMain("ابدأ الحفظ");
    });
    var p = audio.play();
    if (p && p.catch) p.catch(function () {
      setHint("المتصفح منع التشغيل التلقائي — دوس «ابدأ» تاني.");
      state.phase = "idle";
      setMain("ابدأ الحفظ");
    });
  }

  function beginHide() {
    state.phase = "hiding";
    setMain("وقف");
    var ws = words();
    var i = ws.length - 1;
    setHint("الكلمات بتختفي… حاول تفتكر اللي بعدها.");
    state.hideTimer = setInterval(function () {
      if (!sheet || state.phase !== "hiding") { clearTimer(); return; }
      if (i < 0) {
        clearTimer();
        setHint("خلصت الآية. دوس «اكشف» تشوفها، أو «ابدأ» تعيد من الأول.");
        setMain("أعد من الأول");
        state.phase = "idle";
        return;
      }
      ws[i].style.opacity = "0.06";
      i--;
    }, 1100);
  }

  function mountLaunchers() {
    /* نسخة واحدة بس من زرار «وضع الحفظ»: الزرار اللي في صف أدوات الصفحة.
       أي زرار زيادة قديم بيتشال عشان مايفضلش عايم فوق الصفحة. */
    var host = document.getElementById("view-quran");
    if (!host) return;
    var strays = host.querySelectorAll("#wh-launch");
    for (var i = 0; i < strays.length; i++) strays[i].remove();
  }

  function injectCss() {
    if (document.getElementById("wh-css")) return;
    var st = document.createElement("style");
    st.id = "wh-css";
    st.textContent = ".wird-qtools .wird-hifzbtn{padding:9px 6px;border:0;border-radius:12px;" +
      "background:var(--surface2);font-size:12.5px;font-weight:600;color:var(--muted);" +
      "white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:1 1 calc(33.3% - 6px);min-width:0;}" +
      ".wird-qtools .wird-hifzbtn.is-on{background:var(--soft);color:var(--accent);}";
    document.head.appendChild(st);
  }

  window.WirdHifz = { open: open, close: close };
  injectCss();
  setInterval(mountLaunchers, 1500);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountLaunchers);
  else mountLaunchers();
})();
