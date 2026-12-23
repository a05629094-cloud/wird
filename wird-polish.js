/* وِرد — طبقة الصقل البصري.
   ملف مستقل بيضيف لمسات الشكل فوق ستايل التطبيق الأصلي:
   إيقاع المسافات، تايبوغرافيا النص العثماني، توحيد الكروت والأزرار،
   انتقالات ناعمة بين الشاشات، حالات فاضية دافئة، ولمسات صغيرة على السبحة والمصحف.
   كل القيم بتستخدم متغيرات الثيم (--accent, --surface, --soft, --line, --ink, --muted)
   فبتشتغل مع كل الثيمات العشرين والفايت/الدارك من غير ما تلمس نظام الثيمات. */
(function () {
  "use strict";
  if (window.__wirdPolish) return;
  window.__wirdPolish = true;

  var CSS = [
    /* ---------- إيقاع عام ---------- */
    ":root{--wp-r:18px;--wp-r-sm:14px;--wp-gap:14px;",
    "  --wp-shadow:0 6px 22px rgba(14,42,34,.07),0 1px 2px rgba(14,42,34,.05);",
    "  --wp-shadow-lg:0 14px 40px rgba(14,42,34,.12);}",

    /* الشاشة الرئيسية: مساحة تنفس وسكرول أريح */
    ".wird-main{padding:10px 16px calc(22px + env(safe-area-inset-bottom));scroll-behavior:smooth;}",
    ".wird-view{animation:wp-in .34s cubic-bezier(.22,.9,.3,1) both;}",
    "@keyframes wp-in{from{opacity:0;transform:translateY(10px) scale(.995)}to{opacity:1;transform:none}}",

    /* ---------- المصحف: النص العثماني ---------- */
    ".wird-page{padding:20px 17px 15px;border-radius:var(--wp-r);box-shadow:var(--wp-shadow);}",
    ".wird-verses{line-height:2.42;letter-spacing:.1px;word-spacing:.6px;}",
    ".wird-ayah{transition:background .18s ease,box-shadow .18s ease;padding:1px 2px;border-radius:8px;}",
    ".wird-ayah:active{background:var(--soft);}",
    ".wird-surahhead{margin:2px 0 16px;padding:10px 0;border:0;position:relative;}",
    ".wird-surahhead:before,.wird-surahhead:after{content:'';position:absolute;left:0;right:0;height:1px;",
    "  background:linear-gradient(90deg,transparent,var(--line) 18%,var(--line) 82%,transparent);}",
    ".wird-surahhead:before{top:0}.wird-surahhead:after{bottom:0}",
    ".sh-name{font-size:1em;letter-spacing:.6px;display:inline-block;padding:0 12px;}",
    ".wird-ayah-num{font-size:.58em;padding:0 5px;opacity:.85;}",
    ".wird-qnav button{flex:1;padding:12px 10px;border-radius:var(--wp-r-sm);font-weight:700;",
    "  transition:transform .14s ease,background .18s ease;}",
    ".wird-qnav button:active{transform:scale(.975);}",
    ".wird-qnav{margin:18px 0 4px;gap:10px;}",

    /* ---------- شريط أدوات المصحف: صف واحد مرتب ---------- */
    ".wird-qtools{gap:7px;margin:6px 0 12px;justify-content:space-between;}",
    ".wird-qtools>button{flex:1 1 0;min-width:0;text-align:center;padding:9px 6px;border-radius:12px;",
    "  font-size:11.5px;font-weight:700;background:var(--surface2);border:1px solid var(--line);",
    "  color:var(--ink);transition:transform .14s ease,background .18s ease;}",
    ".wird-qtools>button:active{transform:scale(.96);background:var(--soft);}",
    ".wird-qtools>.wird-bmbtn{color:var(--accent);}",
    ".wird-qbar{gap:10px;margin-bottom:12px;}",
    ".wird-qbar .wird-qname{font-size:14px;letter-spacing:.2px;}",

    /* الشريط العلوي (تشغيل سورة / بحث / وضع الحفظ) */
    ".wq-launch{gap:8px;margin-bottom:12px;}",
    ".wq-launch>button{flex:1 1 0;padding:11px 4px;border-radius:var(--wp-r-sm);font-size:11.5px;",
    "  font-weight:700;white-space:nowrap;letter-spacing:-.1px;",
    "  transition:transform .14s ease,background .18s ease,box-shadow .18s ease;}",
    ".wq-launch>button:active{transform:scale(.97);}",
    ".wq-launch>button:first-child{background:var(--accent);color:var(--on-accent);border-color:transparent;",
    "  box-shadow:0 4px 14px rgba(14,106,91,.22);}",

    /* ---------- توحيد الكروت ---------- */
    ".wird-khatma,.wg-card,.wird-card{border-radius:var(--wp-r);}",
    ".wg-card{box-shadow:var(--wp-shadow);}",

    /* ---------- حالات فاضية دافئة ---------- */
    ".wird-note{background:var(--soft);border:1px solid var(--line);border-radius:var(--wp-r-sm);",
    "  padding:12px 14px;margin:10px 0 0;text-align:center;line-height:1.95;font-size:12.5px;}",
    ".wird-note:before{content:'◆';display:block;font-size:9px;color:var(--accent);opacity:.55;margin-bottom:4px;}",

    /* ---------- لمسات ---------- */
    ".wird-counter:active{transform:scale(.972);}",
    ".wird-nav-btn{transition:transform .16s cubic-bezier(.3,1.5,.5,1),background .2s ease,color .2s ease;}",
    ".wird-nav-btn:active{transform:scale(.93);}",
    ".wird-nav-btn.is-on{background:var(--soft);}",
    ".wird-sheet{border-radius:26px 26px 0 0;box-shadow:0 -16px 44px rgba(6,26,20,.24);}",
    ".wird-sheet-wrap{animation:wp-fade .2s ease both;}",
    "@keyframes wp-fade{from{opacity:0}to{opacity:1}}",
    "button{-webkit-tap-highlight-color:transparent;}",
    "button:focus-visible{outline:2px solid var(--accent);outline-offset:2px;}",

    /* ---------- شاشة عريضة ---------- */
    "@media (min-width:760px){",
    "  .wird-main{max-width:820px;margin-inline:auto;padding:16px 24px 28px;}",
    "  .wird-nav{max-width:820px;margin-inline:auto;}",
    "  .wird-page{padding:28px 30px 22px;}",
    "  .wird-verses{line-height:2.55;}",
    "  .wird-qtools>button,.wq-launch>button{font-size:13px;padding:12px 10px;}",
    "}",


    /* ---------- شعار علي + سطر الصانع ---------- */
    ".wp-emblem{width:58px;height:58px;border-radius:50%;display:block;margin:2px auto 10px;",
    "  object-fit:cover;box-shadow:0 4px 14px rgba(14,42,34,.18);}",
    ".wp-emblem-mini{width:20px;height:20px;border-radius:50%;display:inline-block;",
    "  vertical-align:-4px;margin-inline-end:6px;object-fit:cover;opacity:.95;}",
    /* ---------- شاشات ضيقة ---------- */
    "@media (max-width:360px){",
    "  .wird-qtools>button{font-size:10.5px;padding:9px 3px;letter-spacing:-.2px;}",
    "  .wq-launch>button{font-size:10.5px;padding:10px 3px;letter-spacing:-.2px;}",
    "  .wird-qbar .wird-qname{font-size:13px;}",
    "  .wird-main{padding:10px 12px calc(20px + env(safe-area-inset-bottom));}",
    "  .wird-nav-btn{font-size:9px;letter-spacing:-.3px;padding:7px 1px;gap:2px;white-space:normal;line-height:1.2;text-align:center;}",
    "  .wird-brand{font-size:15px;letter-spacing:0;}",
    "}",
    /* ---------- احترام تقليل الحركة ---------- */
    "@media (prefers-reduced-motion:reduce){",
    "  .wird-view,.wird-sheet,.wird-sheet-wrap{animation:none!important;}",
    "  .wird-main{scroll-behavior:auto;}",
    "  .wird-counter,.wird-nav-btn,.wird-ayah,.wird-qnav button,.wird-qtools>button{transition:none!important;}",
    "}"
  ].join("\n");

  function inject() {
    if (document.getElementById("wird-polish-css")) return;
    var st = document.createElement("style");
    st.id = "wird-polish-css";
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  /* دمج شرايط المصحف: الأوامر العامة فوق (سورة / بحث / حفظ) وأدوات الصفحة تحت
     (علامة / انتقال / صورة) — كل أمر في مكان واحد بس. */
  function mergeStrips() {
    var view = document.getElementById("view-quran");
    if (!view) return;
    var tools = view.querySelector(".wird-qtools");
    if (tools) {
      tools.querySelectorAll('[data-act="qsearch"],[data-act="hifz-toggle"]').forEach(function (b) { b.remove(); });
    }
    var launch = view.querySelector(".wq-launch");
    if (!launch) return;
    var loose = null;
    for (var i = 0; i < view.children.length; i++) {
      var el = view.children[i];
      if (el.tagName === "BUTTON" && el.getAttribute("data-act") === "hifz-toggle") { loose = el; break; }
    }
    if (loose && loose.parentNode === view) launch.appendChild(loose);
  }

  function watch() {
    var view = document.getElementById("view-quran");
    if (!view || !window.MutationObserver) return;
    var busy = false;
    var ob = new MutationObserver(function () {
      if (busy) return;
      busy = true;
      try { mergeStrips(); } finally { setTimeout(function () { busy = false; }, 0); }
    });
    ob.observe(view, { childList: true, subtree: true });
    mergeStrips();
  }


  /* زرار الرجوع في أندرويد: يقفل اللي مفتوح بدل ما يقفل التطبيق.
     بنعمل مدخل تاريخ واحد لكل طبقة مفتوحة، ولما التطبيق يقفلها بنفسه بنشيله. */
  var histOn = false;

  function overlayKind() {
    var w = document.getElementById("sheet-wrap");
    if (w && !w.hidden) return "sheet";
    if (document.getElementById("wt-sheet")) return "themes";
    if (document.querySelector(".wsp")) return "player";
    if (document.querySelector('[data-act="asma"]') && document.getElementById("sheet-wrap") && !document.getElementById("sheet-wrap").hidden) return "sheet";
    return "";
  }

  function closeOverlay(kind) {
    try {
      if (kind === "sheet") {
        var b = document.querySelector('#sheet-body [data-act="close-sheet"]') ||
                document.querySelector('[data-act="close-sheet"]');
        if (b) { b.click(); return true; }
        var root = document.getElementById("root");
        if (root) root.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        return false;
      }
      if (kind === "themes") {
        var t = document.querySelector('#wt-sheet button[aria-label="إغلاق"]');
        if (t) { t.click(); return true; }
        return false;
      }
      if (kind === "player") {
        var p = [].slice.call(document.querySelectorAll(".wsp button")).filter(function (x) {
          return x.getAttribute("aria-label") === "إغلاق" || (x.textContent || "").trim() === "✕";
        })[0];
        if (p) { p.click(); return true; }
      }
    } catch (e) {}
    return false;
  }

  function syncHistory() {
    var kind = overlayKind();
    if (kind && !histOn) {
      histOn = true;
      try { history.pushState({ wirdOverlay: kind }, ""); } catch (e) { histOn = false; }
    } else if (!kind && histOn) {
      histOn = false;
      try {
        if (history.state && history.state.wirdOverlay) history.back();
      } catch (e) {}
    }
  }

  function watchHistory() {
    if (!window.history || !window.MutationObserver) return;
    window.addEventListener("popstate", function () {
      var kind = overlayKind();
      if (!kind) { histOn = false; return; }
      histOn = false;
      closeOverlay(kind);
    });
    var ob = new MutationObserver(function () { syncHistory(); });
    ob.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
  }


  /* شعار وش علي + سطر «صانع التطبيق» — الشعار في شاشة «حول التطبيق» وفي سطر الترحيب. */
  var EMBLEM = "ali-emblem.png?v=1";
  function addEmblems() {
    try {
      var about = document.querySelector(".wird-about");
      if (about && about.parentNode && !about.parentNode.querySelector(".wp-emblem")) {
        var big = document.createElement("img");
        big.className = "wp-emblem";
        big.src = EMBLEM;
        big.alt = "شعار علي أحمد";
        big.decoding = "async";
        about.parentNode.insertBefore(big, about);
      }
      var greet = document.getElementById("greet");
      if (greet && !greet.hidden && !greet.querySelector(".wp-emblem-mini")) {
        var mini = document.createElement("img");
        mini.className = "wp-emblem-mini";
        mini.src = EMBLEM;
        mini.alt = "";
        mini.decoding = "async";
        greet.insertBefore(mini, greet.firstChild);
      }
    } catch (e) {}
  }

  function boot() {
    inject();
    mergeStrips();
    watch();
    watchHistory();
    addEmblems();
    if (window.MutationObserver) {
      new MutationObserver(function () { addEmblems(); })
        .observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
