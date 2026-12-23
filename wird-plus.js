/* وِرد — التفسير الكامل لكل آية + عدّاد قضاء الصلوات.
   ١) التفسير: بيحمّل tafsir-full.js (التفسير الميسر لكل ٦٢٣٦ آية) مرة واحدة،
      وبيكتبه في نفس مكان التطبيق اللي بيقرا منه (wird.tf.<سورة>)، فبيشتغل
      أوفلاين وبنفس شكل الشاشة.
   ٢) القضاء: عدّاد للصلوات الفايتة جنب مواقيت الصلاة. */
(function () {
  "use strict";

  /* ===================== ١) التفسير الكامل ===================== */
  var TF_URL = "tafsir-full.js";
  var tfLoading = null;
  var tfQuotaFull = false;

  function tfData() { return window.WIRD_TAFSIR_FULL || null; }

  function tfLoad() {
    if (tfData()) return Promise.resolve(tfData());
    if (tfLoading) return tfLoading;
    tfLoading = new Promise(function (res, rej) {
      var s = document.createElement("script");
      s.src = TF_URL + "?v=1";
      s.async = true;
      s.onload = function () { res(tfData()); };
      s.onerror = function () { rej(new Error("tafsir load failed")); };
      document.head.appendChild(s);
    });
    return tfLoading;
  }

  function tfStore(s) {
    var D = tfData();
    if (!D || !D[s] || tfQuotaFull) return false;
    var map = {};
    D[s].forEach(function (t, i) { map[i + 1] = t; });
    try {
      localStorage.setItem("wird.tf." + s, JSON.stringify(map));
      return true;
    } catch (e) { tfQuotaFull = true; return false; }
  }

  var tfQueue = [];
  function tfFillAll() {
    var D = tfData();
    if (!D) return;
    tfQueue = Object.keys(D);
    var run = function () {
      if (tfQuotaFull || !tfQueue.length) return;
      var t0 = Date.now();
      while (tfQueue.length && Date.now() - t0 < 14) {
        var s = tfQueue.shift();
        if (!localStorage.getItem("wird.tf." + s)) tfStore(s);
      }
      if (tfQueue.length) setTimeout(run, 40);
    };
    setTimeout(run, 800);
  }

  /* لو آية معينة لسه مش مخزّنة (أول دقيقة أو الكوتا امتلأت)، بنحط التفسير
     بنفسنا في الشاشة المفتوحة بدل ما نسيب المستخدم يستنى النت. */
  function tfFixOpenSheet() {
    var box = document.querySelector("#sh-tafsir");
    if (!box) return;
    var src = box.querySelector("i");
    var head = box.querySelector("b");
    if (head && src && /التفسير الميسر/.test(src.textContent || "")) head.textContent = "تفسير الآية";
    if (!box.querySelector(".tf-get")) return;
    var D = tfData();
    if (!D) return;
    var mem = document.querySelector('.dc-body [data-act="memorize"]');
    if (!mem) return;
    var s = mem.getAttribute("data-s"), a = mem.getAttribute("data-a");
    var txt = (D[s] || [])[(+a || 1) - 1];
    if (!txt) return;
    box.innerHTML = "";
    var b = document.createElement("b");
    b.textContent = "تفسير الآية";
    var p = document.createElement("span");
    p.textContent = txt;
    var i = document.createElement("i");
    i.textContent = "التفسير الميسر — مجمع الملك فهد";
    box.appendChild(b); box.appendChild(p); box.appendChild(i);
    tfStore(s);
  }

  function tfWatch() {
    if (!window.MutationObserver) return;
    var ob = new MutationObserver(function () { tfFixOpenSheet(); });
    ob.observe(document.body, { childList: true, subtree: true });
  }

  function tfBoot() {
    var go = function () {
      tfLoad().then(function () { tfFillAll(); tfFixOpenSheet(); }).catch(function () {});
    };
    // نبدأ التحميل بعد ما التطبيق يفتح ويستقر
    setTimeout(go, 2500);
    // وأول ما يفتح تبويب المصحف
    document.addEventListener("click", function (ev) {
      var t = ev.target.closest ? ev.target.closest('[data-tab="quran"]') : null;
      if (t) go();
    }, true);
  }

  /* ===================== ٢) عدّاد قضاء الصلوات ===================== */
  var QKEY = "wird.qada.v1";
  var NAMES = [["fajr", "الفجر"], ["dhuhr", "الظهر"], ["asr", "العصر"], ["maghrib", "المغرب"], ["isha", "العشاء"]];

  function qGet() {
    var o = null;
    try { o = JSON.parse(localStorage.getItem(QKEY) || "null"); } catch (e) {}
    var q = { fajr: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0, since: "" };
    if (o && typeof o === "object") NAMES.forEach(function (n) { q[n[0]] = Math.max(0, parseInt(o[n[0]], 10) || 0); if (o.since) q.since = o.since; });
    return q;
  }
  function qSet(q) { try { localStorage.setItem(QKEY, JSON.stringify(q)); } catch (e) {} paintQada(); }
  function qTotal(q) { q = q || qGet(); return NAMES.reduce(function (a, n) { return a + (q[n[0]] || 0); }, 0); }

  function qAppState() {
    try { return JSON.parse(localStorage.getItem("wird.state.v1") || "{}"); } catch (e) { return {}; }
  }
  function pad2(n) { return ("0" + n).slice(-2); }
  function dkey(d) { d = d || new Date(); return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()); }

  /* الفايت من تتبع الصلوات: أي يوم فيه صلاة متعلمة، والباقي منه يعتبر فايت. */
  function qSuggest() {
    var st = qAppState();
    var pr = st.prayers || {};
    var add = { fajr: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 };
    var days = 0;
    for (var i = 1; i <= 30; i++) {
      var d = new Date(Date.now() - i * 86400000);
      var k = dkey(d);
      var row = pr[k];
      if (!row) continue;
      var marked = NAMES.filter(function (n) { return row[n[0]]; }).length;
      if (!marked) continue;
      days++;
      NAMES.forEach(function (n) { if (!row[n[0]]) add[n[0]]++; });
    }
    return { add: add, days: days, total: NAMES.reduce(function (a, n) { return a + add[n[0]]; }, 0) };
  }

  var CSS = ".wq-card{margin:14px 0 4px;background:var(--surface);border:1px solid var(--line);border-radius:var(--r-sm);padding:14px}" +
    ".wq-head{display:flex;align-items:baseline;gap:8px;margin-bottom:4px}" +
    ".wq-head b{font-size:14px;color:var(--ink);flex:1}" +
    ".wq-total{font-size:12px;font-weight:700;color:var(--accent);background:var(--soft);border-radius:999px;padding:4px 10px}" +
    ".wq-sub{font-size:11.5px;color:var(--muted);line-height:1.85;margin:0 0 10px}" +
    ".wq-row{display:flex;align-items:center;gap:8px;padding:7px 0;border-top:1px solid var(--line)}" +
    ".wq-row:first-of-type{border-top:0}" +
    ".wq-name{flex:1;font-size:13px;color:var(--ink);font-weight:600}" +
    ".wq-n{min-width:34px;text-align:center;font-size:14px;font-weight:700;color:var(--gold)}" +
    ".wq-n.is-zero{color:var(--muted);font-weight:400}" +
    ".wq-b{width:32px;height:32px;border-radius:50%;border:1px solid var(--line);background:var(--soft);" +
    "color:var(--ink);font:inherit;font-size:16px;font-weight:700;cursor:pointer;line-height:1}" +
    ".wq-b.plus{background:var(--accent);color:var(--on-accent);border-color:var(--accent)}" +
    ".wq-foot{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap}" +
    ".wq-foot button{flex:1 1 46%;border:1px solid var(--line);background:var(--surface);color:var(--ink);" +
    "border-radius:12px;padding:10px 8px;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer}" +
    ".wq-foot button.go{background:var(--accent);color:var(--on-accent);border-color:var(--accent)}" +
    ".wq-note{font-size:11px;color:var(--muted);margin-top:9px;line-height:1.8}";

  var qMounted = false;
  function mountQada() {
    if (qMounted) return;
    var view = document.getElementById("view-prayer");
    if (!view) return;
    qMounted = true;
    var s = document.createElement("style");
    s.textContent = CSS;
    document.head.appendChild(s);
    var card = document.createElement("div");
    card.className = "wq-card";
    card.id = "wq-card";
    var after = view.querySelector("#ptrack");
    if (after && after.parentNode) after.parentNode.insertBefore(card, after.nextSibling);
    else view.appendChild(card);
    paintQada();
  }

  function paintQada() {
    var card = document.getElementById("wq-card");
    if (!card) return;
    var q = qGet(), total = qTotal(q);
    var html = '<div class="wq-head"><b>الصلاة الفايتة (قضاء)</b>' +
      '<span class="wq-total">' + (total ? "باقي " + total : "مفيش فوايت") + "</span></div>" +
      '<p class="wq-sub">عدّ اللي فاتك، وكل ما تقضي واحدة قلّل العدد. محفوظ على جهازك.</p>';
    NAMES.forEach(function (n) {
      var v = q[n[0]] || 0;
      html += '<div class="wq-row"><span class="wq-name">' + n[1] + "</span>" +
        '<button type="button" class="wq-b" data-wq="-" data-p="' + n[0] + '" aria-label="ناقص">−</button>' +
        '<span class="wq-n' + (v ? "" : " is-zero") + '">' + v + "</span>" +
        '<button type="button" class="wq-b plus" data-wq="+" data-p="' + n[0] + '" aria-label="زائد">+</button></div>';
    });
    html += '<div class="wq-foot">' +
      '<button type="button" class="go" data-wq="pay">قضيت واحدة ✓</button>' +
      '<button type="button" data-wq="suggest">ضيف الفايت من تتبعك</button>' +
      "</div>";
    if (total) html += '<div class="wq-note">«قضيت واحدة» بتنقّص من أول صلاة فيها عدد.</div>';
    card.innerHTML = html;
  }

  document.addEventListener("click", function (ev) {
    var t = ev.target.closest ? ev.target.closest("[data-wq]") : null;
    if (!t) return;
    ev.preventDefault();
    var act = t.getAttribute("data-wq");
    var q = qGet();
    if (act === "+" || act === "-") {
      var p = t.getAttribute("data-p");
      q[p] = Math.max(0, (q[p] || 0) + (act === "+" ? 1 : -1));
      qSet(q);
      return;
    }
    if (act === "pay") {
      for (var i = 0; i < NAMES.length; i++) {
        var k = NAMES[i][0];
        if (q[k] > 0) { q[k]--; break; }
      }
      qSet(q);
      return;
    }
    if (act === "suggest") {
      var sg = qSuggest();
      if (!sg.total) {
        t.textContent = "مفيش فوايت باينة في تتبعك";
        setTimeout(paintQada, 1800);
        return;
      }
      NAMES.forEach(function (n) { q[n[0]] = (q[n[0]] || 0) + sg.add[n[0]]; });
      if (!q.since) q.since = dkey();
      qSet(q);
      return;
    }
  }, true);

  /* ===================== التشغيل ===================== */
  function boot() {
    mountQada();
    tfWatch();
    tfBoot();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else setTimeout(boot, 300);
  window.addEventListener("load", function () { setTimeout(boot, 800); });

  window.WirdPlus = {
    qada: function () { return qGet(); },
    total: function () { return qTotal(); },
    tafsirReady: function () { return !!tfData(); }
  };
})();

/* ---------- حالات ومواقف: ٣٠ دعاء جديد بنفس مكتبة الأذكار ---------- */
(function () {
  try {
    if (typeof WIRD_HISN === "undefined" || !WIRD_HISN || !WIRD_HISN.chapters) return;
    var has = false;
    for (var i = 0; i < WIRD_HISN.chapters.length; i++) if (WIRD_HISN.chapters[i].n >= 200) has = true;
    if (has) return;
    var EXTRA = [
      {"n":201,"name":"دعاء الاستخارة","items":[{"id":"hx1","ch":201,"text":"اللَّهُمَّ إِنِّي أَسْتَخِيرُكَ بِعِلْمِكَ، وَأَسْتَقْدِرُكَ بِقُدْرَتِكَ، وَأَسْأَلُكَ مِنْ فَضْلِكَ الْعَظِيمِ، فَإِنَّكَ تَقْدِرُ وَلَا أَقْدِرُ، وَتَعْلَمُ وَلَا أَعْلَمُ، وَأَنْتَ عَلَّامُ الْغُيُوبِ، اللَّهُمَّ إِنْ كُنْتَ تَعْلَمُ أَنَّ هَذَا الْأَمْرَ خَيْرٌ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي فَاقْدُرْهُ لِي وَيَسِّرْهُ لِي ثُمَّ بَارِكْ لِي فِيهِ، وَإِنْ كُنْتَ تَعْلَمُ أَنَّهُ شَرٌّ لِي فَاصْرِفْهُ عَنِّي وَاقْدُرْ لِي الْخَيْرَ حَيْثُ كَانَ ثُمَّ أَرْضِنِي بِهِ","repeat":1,"src":"البخاري 1166"}]},
      {"n":202,"name":"دعاء ليلة القدر","items":[{"id":"hx2","ch":202,"text":"اللَّهُمَّ إِنَّكَ عَفُوٌّ كَرِيمٌ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي","repeat":1,"src":"الترمذي 3513"}]},
      {"n":203,"name":"دعاء الثبات على الدين","items":[{"id":"hx3","ch":203,"text":"يَا مُقَلِّبَ الْقُلُوبِ ثَبِّتْ قَلْبِي عَلَى دِينِكَ","repeat":1,"src":"الترمذي 3522"}]},
      {"n":204,"name":"دعاء العون على الذكر والشكر","items":[{"id":"hx4","ch":204,"text":"اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ","repeat":1,"src":"أبو داود 1522"}]},
      {"n":205,"name":"دعاء الاستغفار بالاسم الأعظم","items":[{"id":"hx5","ch":205,"text":"أَسْتَغْفِرُ اللَّهَ الَّذِي لَا إِلَهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ وَأَتُوبُ إِلَيْهِ","repeat":1,"src":"أبو داود 1517"}]},
      {"n":206,"name":"دعاء طلب العلم النافع","items":[{"id":"hx6","ch":206,"text":"اللَّهُمَّ انْفَعْنِي بِمَا عَلَّمْتَنِي، وَعَلِّمْنِي مَا يَنْفَعُنِي، وَزِدْنِي عِلْمًا","repeat":1,"src":"الترمذي 3599"}]},
      {"n":207,"name":"دعاء الوالدين","items":[{"id":"hx7","ch":207,"text":"رَبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا","repeat":1,"src":"الإسراء 24"}]},
      {"n":208,"name":"دعاء الذرية الصالحة","items":[{"id":"hx8","ch":208,"text":"رَبِّ هَبْ لِي مِنَ الصَّالِحِينَ","repeat":1,"src":"الصافات 100"}]},
      {"n":209,"name":"دعاء الاستغفار للوالدين والمؤمنين","items":[{"id":"hx9","ch":209,"text":"رَبَّنَا اغْفِرْ لِي وَلِوَالِدَيَّ وَلِلْمُؤْمِنِينَ يَوْمَ يَقُومُ الْحِسَابُ","repeat":1,"src":"إبراهيم 41"}]},
      {"n":210,"name":"دعاء عند المصيبة","items":[{"id":"hx10","ch":210,"text":"إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ، اللَّهُمَّ أْجُرْنِي فِي مُصِيبَتِي وَأَخْلِفْ لِي خَيْرًا مِنْهَا","repeat":1,"src":"مسلم 918"}]},
      {"n":211,"name":"دعاء الشكر على النعمة","items":[{"id":"hx11","ch":211,"text":"رَبِّ أَوْزِعْنِي أَنْ أَشْكُرَ نِعْمَتَكَ الَّتِي أَنْعَمْتَ عَلَيَّ وَعَلَى وَالِدَيَّ وَأَنْ أَعْمَلَ صَالِحًا تَرْضَاهُ وَأَدْخِلْنِي بِرَحْمَتِكَ فِي عِبَادِكَ الصَّالِحِينَ","repeat":1,"src":"النمل 19"}]},
      {"n":212,"name":"دعاء طلب النور يوم القيامة","items":[{"id":"hx12","ch":212,"text":"رَبَّنَا أَتْمِمْ لَنَا نُورَنَا وَاغْفِرْ لَنَا إِنَّكَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ","repeat":1,"src":"التحريم 8"}]},
      {"n":213,"name":"دعاء الرحمة والرشد","items":[{"id":"hx13","ch":213,"text":"رَبَّنَا آتِنَا مِنْ لَدُنْكَ رَحْمَةً وَهَيِّئْ لَنَا مِنْ أَمْرِنَا رَشَدًا","repeat":1,"src":"الكهف 10"}]},
      {"n":214,"name":"دعاء الفقر والحاجة","items":[{"id":"hx14","ch":214,"text":"رَبِّ إِنِّي لِمَا أَنْزَلْتَ إِلَيَّ مِنْ خَيْرٍ فَقِيرٌ","repeat":1,"src":"القصص 24"}]},
      {"n":215,"name":"دعاء النجاة من الظلم","items":[{"id":"hx15","ch":215,"text":"رَبَّنَا لَا تَجْعَلْنَا فِتْنَةً لِلْقَوْمِ الظَّالِمِينَ، وَنَجِّنَا بِرَحْمَتِكَ مِنَ الْقَوْمِ الْكَافِرِينَ","repeat":1,"src":"يونس 85-86"}]},
      {"n":216,"name":"دعاء الاستغفار لنفسك وأهلك","items":[{"id":"hx16","ch":216,"text":"رَبِّ اغْفِرْ لِي وَلِوَالِدَيَّ وَلِمَنْ دَخَلَ بَيْتِيَ مُؤْمِنًا وَلِلْمُؤْمِنِينَ وَالْمُؤْمِنَاتِ","repeat":1,"src":"نوح 28"}]},
      {"n":217,"name":"دعاء العفو والرحمة","items":[{"id":"hx17","ch":217,"text":"رَبِّ اغْفِرْ وَارْحَمْ وَأَنْتَ خَيْرُ الرَّاحِمِينَ","repeat":1,"src":"المؤمنون 118"}]},
      {"n":218,"name":"دعاء شفاء المريض","items":[{"id":"hx18","ch":218,"text":"أَسْأَلُ اللَّهَ الْعَظِيمَ رَبَّ الْعَرْشِ الْعَظِيمِ أَنْ يَشْفِيَكَ","repeat":1,"src":"أبو داود 3106"}]},
      {"n":219,"name":"دعاء الحفظ من العين","items":[{"id":"hx19","ch":219,"text":"أُعِيذُكُمَا بِكَلِمَاتِ اللَّهِ التَّامَّةِ مِنْ كُلِّ شَيْطَانٍ وَهَامَّةٍ وَمِنْ كُلِّ عَيْنٍ لَامَّةٍ","repeat":1,"src":"البخاري 3371"}]},
      {"n":220,"name":"دعاء شرح الصدر وتيسير الأمر","items":[{"id":"hx20","ch":220,"text":"رَبِّ اشْرَحْ لِي صَدْرِي، وَيَسِّرْ لِي أَمْرِي","repeat":1,"src":"طه 25-26"}]},
      {"n":221,"name":"دعاء قبول العمل","items":[{"id":"hx21","ch":221,"text":"رَبَّنَا تَقَبَّلْ مِنَّا إِنَّكَ أَنْتَ السَّمِيعُ الْعَلِيمُ","repeat":1,"src":"البقرة 127"}]},
      {"n":222,"name":"دعاء إقامة الصلاة","items":[{"id":"hx22","ch":222,"text":"رَبِّ اجْعَلْنِي مُقِيمَ الصَّلَاةِ وَمِنْ ذُرِّيَّتِي رَبَّنَا وَتَقَبَّلْ دُعَاءِ","repeat":1,"src":"إبراهيم 40"}]},
      {"n":223,"name":"دعاء الوقاية من عذاب جهنم","items":[{"id":"hx23","ch":223,"text":"رَبَّنَا اصْرِفْ عَنَّا عَذَابَ جَهَنَّمَ إِنَّ عَذَابَهَا كَانَ غَرَامًا","repeat":1,"src":"الفرقان 65"}]},
      {"n":224,"name":"دعاء الإيمان والمغفرة","items":[{"id":"hx24","ch":224,"text":"رَبَّنَا آمَنَّا فَاغْفِرْ لَنَا وَارْحَمْنَا وَأَنْتَ خَيْرُ الرَّاحِمِينَ","repeat":1,"src":"المؤمنون 109"}]},
      {"n":225,"name":"دعاء الاستغفار لمن تاب","items":[{"id":"hx25","ch":225,"text":"رَبَّنَا وَسِعْتَ كُلَّ شَيْءٍ رَحْمَةً وَعِلْمًا فَاغْفِرْ لِلَّذِينَ تَابُوا وَاتَّبَعُوا سَبِيلَكَ","repeat":1,"src":"غافر 7"}]},
      {"n":226,"name":"دعاء رفع البلاء","items":[{"id":"hx26","ch":226,"text":"رَبَّنَا اكْشِفْ عَنَّا الْعَذَابَ إِنَّا مُؤْمِنُونَ","repeat":1,"src":"الدخان 12"}]},
      {"n":227,"name":"دعاء النجاة من القوم الظالمين","items":[{"id":"hx27","ch":227,"text":"رَبِّ نَجِّنِي مِنَ الْقَوْمِ الظَّالِمِينَ","repeat":1,"src":"القصص 21"}]},
      {"n":228,"name":"دعاء الذرية الطيبة","items":[{"id":"hx28","ch":228,"text":"رَبَّنَا هَبْ لَنَا مِنْ لَدُنْكَ ذُرِّيَّةً طَيِّبَةً إِنَّكَ سَمِيعُ الدُّعَاءِ","repeat":1,"src":"آل عمران 38"}]},
      {"n":229,"name":"دعاء الثبات مع المؤمنين","items":[{"id":"hx29","ch":229,"text":"رَبَّنَا آمَنَّا بِمَا أَنْزَلْتَ وَاتَّبَعْنَا الرَّسُولَ فَاكْتُبْنَا مَعَ الشَّاهِدِينَ","repeat":1,"src":"آل عمران 53"}]},
      {"n":230,"name":"دعاء الصبر عند الشدة","items":[{"id":"hx30","ch":230,"text":"رَبَّنَا أَفْرِغْ عَلَيْنَا صَبْرًا وَتَوَفَّنَا مُسْلِمِينَ","repeat":1,"src":"الأعراف 126"}]}
    ];
    for (var k = 0; k < EXTRA.length; k++) WIRD_HISN.chapters.push(EXTRA[k]);
  } catch (e) {}
})();

/* ---------- حالات ومواقف: الدفعة التانية (٣٠) ---------- */
(function () {
  try {
    if (typeof WIRD_HISN === "undefined" || !WIRD_HISN || !WIRD_HISN.chapters) return;
    var has = false;
    for (var i = 0; i < WIRD_HISN.chapters.length; i++) if (WIRD_HISN.chapters[i].n >= 300) has = true;
    if (has) return;
    var EXTRA2 = [
      {"n":231,"name":"دعاء عند المرض","items":[{"id":"hy1","ch":231,"text":"رَبِّ إِنِّي مَسَّنِيَ الضُّرُّ وَأَنْتَ أَرْحَمُ الرَّاحِمِينَ","repeat":1,"src":"الأنبياء 83"}]},
      {"n":232,"name":"دعاء الشفاء","items":[{"id":"hy2","ch":232,"text":"وَإِذَا مَرِضْتُ فَهُوَ يَشْفِينِ","repeat":1,"src":"الشعراء 80"}]},
      {"n":233,"name":"دعاء عند الحزن","items":[{"id":"hy3","ch":233,"text":"إِنَّمَا أَشْكُو بَثِّي وَحُزْنِي إِلَى اللَّهِ","repeat":1,"src":"يوسف 86"}]},
      {"n":234,"name":"دعاء عند الوحدة","items":[{"id":"hy4","ch":234,"text":"رَبِّ لَا تَذَرْنِي فَرْدًا وَأَنْتَ خَيْرُ الْوَارِثِينَ","repeat":1,"src":"الأنبياء 89"}]},
      {"n":235,"name":"دعاء عند الكِبَر","items":[{"id":"hy5","ch":235,"text":"رَبِّ إِنِّي وَهَنَ الْعَظْمُ مِنِّي وَاشْتَعَلَ الرَّأْسُ شَيْبًا وَلَمْ أَكُنْ بِدُعَائِكَ رَبِّ شَقِيًّا","repeat":1,"src":"مريم 4"}]},
      {"n":236,"name":"دعاء دفع الوسواس","items":[{"id":"hy6","ch":236,"text":"رَبِّ أَعُوذُ بِكَ مِنْ هَمَزَاتِ الشَّيَاطِينِ وَأَعُوذُ بِكَ رَبِّ أَنْ يَحْضُرُونِ","repeat":1,"src":"المؤمنون 97-98"}]},
      {"n":237,"name":"دعاء الاعتراف بالذنب","items":[{"id":"hy7","ch":237,"text":"رَبِّ إِنِّي ظَلَمْتُ نَفْسِي فَاغْفِرْ لِي","repeat":1,"src":"القصص 16"}]},
      {"n":238,"name":"دعاء التوبة","items":[{"id":"hy8","ch":238,"text":"رَبَّنَا تُبْ عَلَيْنَا إِنَّكَ أَنْتَ التَّوَّابُ الرَّحِيمُ","repeat":1,"src":"البقرة 128"}]},
      {"n":239,"name":"دعاء طلب الهداية","items":[{"id":"hy9","ch":239,"text":"اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ","repeat":1,"src":"الفاتحة 6"}]},
      {"n":240,"name":"دعاء طلب الحكمة","items":[{"id":"hy10","ch":240,"text":"رَبِّ هَبْ لِي حُكْمًا وَأَلْحِقْنِي بِالصَّالِحِينَ","repeat":1,"src":"الشعراء 83"}]},
      {"n":241,"name":"دعاء الأمن في البلد","items":[{"id":"hy11","ch":241,"text":"رَبِّ اجْعَلْ هَذَا الْبَلَدَ آمِنًا وَارْزُقْ أَهْلَهُ مِنَ الثَّمَرَاتِ","repeat":1,"src":"إبراهيم 35"}]},
      {"n":242,"name":"دعاء الثبات عند الفتنة","items":[{"id":"hy12","ch":242,"text":"رَبَّنَا لَا تَجْعَلْنَا فِتْنَةً لِلَّذِينَ كَفَرُوا وَاغْفِرْ لَنَا رَبَّنَا إِنَّكَ أَنْتَ الْعَزِيزُ الْحَكِيمُ","repeat":1,"src":"الممتحنة 5"}]},
      {"n":243,"name":"دعاء عند الحمى","items":[{"id":"hy13","ch":243,"text":"بِسْمِ اللَّهِ الْكَبِيرِ، أَعُوذُ بِاللَّهِ الْعَظِيمِ مِنْ شَرِّ كُلِّ عِرْقٍ نَعَّارٍ وَمِنْ شَرِّ حَرِّ النَّارِ","repeat":1,"src":"الترمذي 2075"}]},
      {"n":244,"name":"دعاء طلب الولد","items":[{"id":"hy14","ch":244,"text":"رَبِّ هَبْ لِي مِنْ لَدُنْكَ ذُرِّيَّةً طَيِّبَةً إِنَّكَ سَمِيعُ الدُّعَاءِ","repeat":1,"src":"آل عمران 38"}]},
      {"n":245,"name":"دعاء الاستعانة على الطاعة","items":[{"id":"hy15","ch":245,"text":"رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي","repeat":1,"src":"طه 25-26"}]},
      {"n":246,"name":"دعاء عند ظلم الناس","items":[{"id":"hy16","ch":246,"text":"رَبَّنَا لَا تَجْعَلْنَا فِتْنَةً لِلْقَوْمِ الظَّالِمِينَ وَنَجِّنَا بِرَحْمَتِكَ مِنَ الْقَوْمِ الْكَافِرِينَ","repeat":1,"src":"يونس 85-86"}]},
      {"n":247,"name":"دعاء طلب العافية","items":[{"id":"hy17","ch":247,"text":"اللَّهُمَّ عَافِنِي فِي بَدَنِي اللَّهُمَّ عَافِنِي فِي سَمْعِي اللَّهُمَّ عَافِنِي فِي بَصَرِي لَا إِلَهَ إِلَّا أَنْتَ","repeat":1,"src":"أبو داود 5090"}]},
      {"n":248,"name":"دعاء طلب العلم","items":[{"id":"hy18","ch":248,"text":"رَبِّ زِدْنِي عِلْمًا","repeat":1,"src":"طه 114"}]},
      {"n":249,"name":"دعاء حسن الخلق","items":[{"id":"hy19","ch":249,"text":"اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ مُنْكَرَاتِ الْأَخْلَاقِ وَالْأَعْمَالِ وَالْأَهْوَاءِ وَالْأَدْوَاءِ","repeat":1,"src":"الترمذي 3591"}]},
      {"n":250,"name":"دعاء عند البلاء والشقاء","items":[{"id":"hy20","ch":250,"text":"اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ جَهْدِ الْبَلَاءِ وَدَرَكِ الشَّقَاءِ وَسُوءِ الْقَضَاءِ وَشَمَاتَةِ الْأَعْدَاءِ","repeat":1,"src":"البخاري 6347"}]},
      {"n":251,"name":"دعاء طلب العون على النفس","items":[{"id":"hy21","ch":251,"text":"اللَّهُمَّ أَعِنِّي وَلَا تُعِنْ عَلَيَّ، وَانْصُرْنِي وَلَا تَنْصُرْ عَلَيَّ، وَامْكُرْ لِي وَلَا تَمْكُرْ عَلَيَّ، وَاهْدِنِي وَيَسِّرِ الْهُدَى لِي","repeat":1,"src":"الترمذي 3551"}]},
      {"n":252,"name":"دعاء طلب السداد","items":[{"id":"hy22","ch":252,"text":"اللَّهُمَّ اهْدِنِي وَسَدِّدْنِي","repeat":1,"src":"مسلم 2725"}]},
      {"n":253,"name":"دعاء الاستغفار الشامل","items":[{"id":"hy23","ch":253,"text":"اللَّهُمَّ اغْفِرْ لِي ذَنْبِي كُلَّهُ، دِقَّهُ وَجِلَّهُ، وَأَوَّلَهُ وَآخِرَهُ، وَعَلَانِيَتَهُ وَسِرَّهُ","repeat":1,"src":"مسلم 483"}]},
      {"n":254,"name":"دعاء الثبات والعزيمة","items":[{"id":"hy24","ch":254,"text":"اللَّهُمَّ إِنِّي أَسْأَلُكَ الثَّبَاتَ فِي الْأَمْرِ وَالْعَزِيمَةَ عَلَى الرُّشْدِ","repeat":1,"src":"الترمذي 3407"}]},
      {"n":255,"name":"دعاء الألفة بين القلوب","items":[{"id":"hy25","ch":255,"text":"اللَّهُمَّ أَلِّفْ بَيْنَ قُلُوبِنَا وَأَصْلِحْ ذَاتَ بَيْنِنَا وَاهْدِنَا سُبُلَ السَّلَامِ","repeat":1,"src":"أبو داود 969"}]},
      {"n":256,"name":"دعاء حسن الذكر بعد الموت","items":[{"id":"hy26","ch":256,"text":"وَاجْعَلْ لِي لِسَانَ صِدْقٍ فِي الْآخِرِينَ","repeat":1,"src":"الشعراء 84"}]},
      {"n":257,"name":"دعاء النجاة من أهل السوء","items":[{"id":"hy27","ch":257,"text":"رَبِّ نَجِّنِي وَأَهْلِي مِمَّا يَعْمَلُونَ","repeat":1,"src":"الشعراء 169"}]},
      {"n":258,"name":"دعاء ألا تكون مع الظالمين","items":[{"id":"hy28","ch":258,"text":"رَبَّنَا لَا تَجْعَلْنَا مَعَ الْقَوْمِ الظَّالِمِينَ","repeat":1,"src":"الأعراف 47"}]},
      {"n":259,"name":"دعاء الإيمان والمغفرة والوقاية","items":[{"id":"hy29","ch":259,"text":"رَبَّنَا إِنَّنَا آمَنَّا فَاغْفِرْ لَنَا ذُنُوبَنَا وَقِنَا عَذَابَ النَّارِ","repeat":1,"src":"آل عمران 16"}]},
      {"n":260,"name":"دعاء طلب الموعود","items":[{"id":"hy30","ch":260,"text":"رَبَّنَا وَآتِنَا مَا وَعَدْتَنَا عَلَى رُسُلِكَ وَلَا تُخْزِنَا يَوْمَ الْقِيَامَةِ","repeat":1,"src":"آل عمران 194"}]}
    ];
    for (var k = 0; k < EXTRA2.length; k++) WIRD_HISN.chapters.push(EXTRA2[k]);
  } catch (e) {}
})();

/* ---------- فيد الحالات: ملف مستقل ---------- */
(function () {
  try {
    if (document.getElementById("wird-statusfeed-loader")) return;
    var s = document.createElement("script");
    s.id = "wird-statusfeed-loader";
    s.src = "wird-statusfeed.js?v=34";
    s.defer = true;
    document.head.appendChild(s);
  } catch (e) {}
})();
