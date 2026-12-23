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

    /* ---------- تابلت وشاشة عريضة ---------- */
    "@media (min-width:768px){",
    "  .wird-app{align-items:stretch;}",
    "  .wird-top{padding:calc(14px + env(safe-area-inset-top)) 26px 6px;}",
    "  .wird-main{width:100%;max-width:1120px;margin-inline:auto;padding:16px 26px 24px;}",
    "  .wird-nav{width:100%;max-width:none;margin:0;border-radius:0;border-inline:0;border-bottom:0;",
    "    padding:9px 26px calc(9px + env(safe-area-inset-bottom));justify-content:center;gap:10px;",
    "    box-shadow:0 -10px 26px rgba(15,45,35,.07);}",
    "  .wird-nav{justify-content:center!important;}",
    "  .wird-nav-btn{flex:0 0 auto!important;min-width:132px;flex-direction:row;gap:9px;font-size:13px;",
    "    padding:10px 18px;border-radius:13px;}",
    "  .wird-nav-btn svg{width:19px;height:19px;}",
    /* المصحف: عرض قراءة مريح في وسط الشاشة */
    "  .wird-page,.wird-qbar,.wird-qtools,.wird-qnav,.wq-launch,.wird-khatma,.wg-card{max-width:760px;margin-inline:auto;}",
    "  .wird-page{max-width:740px;}",
    "  .wird-verses{line-height:2.5;}",
    /* الأذكار: فهرس الأبواب في عمودين */
    "  #adhkar-body:has(> .wird-section){display:grid;grid-template-columns:1fr 1fr;gap:10px 12px;align-items:start;}",
    "  #adhkar-body:has(> .wird-section) > .wird-cat-sub{grid-column:1/-1;}",
    "  #view-adhkar > .wn-card{max-width:760px;margin-inline:auto;}",
    /* الرئيسية والصلاة: عمودين متوازنين */
    "  #view-sabha{display:grid!important;grid-template-columns:1fr 1fr;gap:14px 26px;align-items:start;}",
    "  #view-sabha > .wird-greet{grid-column:1/-1;}",
    "  #view-sabha > .wird-rem,#view-sabha > .wird-hijri,#view-sabha > .wird-streak,",
    "  #view-sabha > .ws-mini,#view-sabha > .wird-aotd{grid-column:1;}",
    "  #view-sabha > .wird-dhikr,#view-sabha > .wird-ring-wrap,#view-sabha > .wird-resetrow,",
    "  #view-sabha > .wird-targets,#view-sabha > .wird-styles,#view-sabha > .wird-stats{grid-column:2;}",
    "  #view-prayer{max-width:900px;margin-inline:auto;}",
    "  .wird-ring-wrap{margin-inline:auto;}",
    /* وِرد الحالة: شبكة */
    "  #status-body{max-width:none;}",
    "  #status-body .ws-grid,#status-body .ws-list{display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;}",
    /* الشيت */
    "  .wird-sheet{max-width:640px;margin-inline:auto;border-radius:24px 24px 0 0;}",
    "}",
    "@media (min-width:1024px){",
    "  .wird-main{max-width:1180px;padding:20px 34px 28px;}",
    "  .wird-top{padding-inline:34px;}",
    "  .wird-nav{padding-inline:34px;}",
    "  #status-body .ws-grid,#status-body .ws-list{grid-template-columns:repeat(4,1fr);}",
    "}",
    /* ---------- تلفزيون وشاشات كبيرة ---------- */
    "@media (min-width:1400px){",
    "  .wird-app{zoom:1.25;height:calc(100dvh / 1.25);}",
    "  .wird-main{max-width:1180px;padding:3vh 3vw 3vh;}",
    "  .wird-top{padding:2.2vh 3vw 1vh;}",
    "  .wird-nav{padding:1.4vh 3vw calc(1.4vh + env(safe-area-inset-bottom));gap:16px;}",
    "  .wird-nav-btn{min-width:170px;font-size:14px;padding:12px 22px;}",
    "  .wird-page{max-width:880px;}",
    "  .wird-verses{line-height:2.6;}",
    "  #view-sabha,#view-prayer{column-gap:4vw;}",
    "}",
    "@media (min-width:2200px){",
    "  .wird-app{zoom:1.7;height:calc(100dvh / 1.7);}",
    "  .wird-main{max-width:1400px;}",
    "  .wird-page{max-width:1000px;}",
    "  .wird-nav-btn{min-width:210px;font-size:15px;}",
    "}",
    "@media (min-width:3200px){",
    "  .wird-app{zoom:2.3;height:calc(100dvh / 2.3);}",
    "  .wird-main{max-width:1500px;}",
    "}",
    /* تركيز واضح للريموت والكيبورد */
    ":focus{outline:none;}",
    "button:focus-visible,a:focus-visible,input:focus-visible,textarea:focus-visible,[tabindex]:focus-visible{",
    "  outline:3px solid var(--accent)!important;outline-offset:3px!important;border-radius:10px;}",
    ".wird-section:focus-visible,.wird-nav-btn:focus-visible,.wird-surah:focus-visible{",
    "  box-shadow:0 0 0 4px rgba(14,106,91,.22)!important;}",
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


  /* تنقّل بالريموت/الكيبورد: الأسهم تنقل التركيز بين العناصر وبتلفّه، وEnter بيفتح. */
  function focusables() {
    var view = document.querySelector(".wird-view:not([hidden])");
    var scope = view || document.querySelector(".wird-main") || document.body;
    var nav = document.querySelector(".wird-nav");
    var list = [].slice.call(scope.querySelectorAll('button,a[href],input,textarea,select,[tabindex]:not([tabindex="-1"])'));
    if (nav) list = list.concat([].slice.call(nav.querySelectorAll("button")));
    return list.filter(function (el) {
      if (el.disabled) return false;
      var r = el.getBoundingClientRect();
      if (r.width < 4 || r.height < 4) return false;
      var st = getComputedStyle(el);
      return st.visibility !== "hidden" && st.display !== "none" && Number(st.opacity) > 0.15;
    });
  }

  function moveFocus(dir) {
    var list = focusables();
    if (!list.length) return;
    var i = list.indexOf(document.activeElement);
    var next;
    if (i < 0) next = list[0];
    else next = list[(i + dir + list.length) % list.length];
    try {
      next.focus({ preventScroll: true });
      next.scrollIntoView({ block: "center", inline: "nearest", behavior: "smooth" });
    } catch (e) {
      try { next.focus(); } catch (e2) {}
    }
  }

  function keyboardNav() {
    document.addEventListener("keydown", function (ev) {
      if (ev.defaultPrevented || ev.altKey || ev.ctrlKey || ev.metaKey) return;
      var t = ev.target;
      var typing = t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);
      var k = ev.key;
      /* جوه خانة كتابة: يمين وشمال للكتابة، وفوق وتحت للخروج منها */
      if (typing) {
        if (k === "ArrowDown") { ev.preventDefault(); moveFocus(1); }
        else if (k === "ArrowUp") { ev.preventDefault(); moveFocus(-1); }
        return;
      }
      if (k === "ArrowDown" || k === "ArrowRight") { ev.preventDefault(); moveFocus(1); }
      else if (k === "ArrowUp" || k === "ArrowLeft") { ev.preventDefault(); moveFocus(-1); }
      else if (k === "PageDown" || k === "PageUp" || k === "Home" || k === "End") {
        var main = document.querySelector(".wird-main");
        if (!main) return;
        ev.preventDefault();
        var d = main.clientHeight * 0.85;
        if (k === "PageDown") main.scrollBy({ top: d, behavior: "smooth" });
        else if (k === "PageUp") main.scrollBy({ top: -d, behavior: "smooth" });
        else if (k === "Home") main.scrollTo({ top: 0, behavior: "smooth" });
        else main.scrollTo({ top: main.scrollHeight, behavior: "smooth" });
      }
    }, true);
  }

  function boot() {
    inject();
    mergeStrips();
    watch();
    watchHistory();
    addEmblems();
    keyboardNav();
    if (window.MutationObserver) {
      new MutationObserver(function () { addEmblems(); })
        .observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
