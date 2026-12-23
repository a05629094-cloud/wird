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

/* طبقة الصقل — بتتحمّل لوحدها بعد التطبيق، ولو الملف مش موجود التطبيق بيفضل زي ما هو. */
(function () {
  try {
    if (document.getElementById("wird-polish-loader")) return;
    var s = document.createElement("script");
    s.id = "wird-polish-loader";
    s.src = "wird-polish.js?v=2";
    s.async = true;
    document.head.appendChild(s);
  } catch (e) {}
})();
