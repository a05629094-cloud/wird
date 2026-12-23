/* وِرد — فيد الحالات: صفحة كاملة لكل دعاء، تقليب زي الشورتس.
   ملف مستقل: مابيغيّرش أي شاشة قديمة، بيفتح طبقة فوق التطبيق ويقفلها.
   الدخول من «المزيد» → «تصفّح الحالات فيد»، أو window.WirdFeed.open(). */
(function () {
  "use strict";
  var OPEN = false, el = null, scroller = null, slides = [], idx = 0, pushed = false, data = null;

  var CSS = [
    "#wf-root{position:fixed;inset:0;z-index:9997;background:var(--bg,#faf7f0);color:var(--text,#1d2a24);",
    "  display:flex;flex-direction:column;overscroll-behavior:contain;}",
    "#wf-root[hidden]{display:none!important;}",
    "#wf-top{display:flex;align-items:center;gap:10px;padding:calc(env(safe-area-inset-top,0px) + 8px) 14px 6px;}",
    "#wf-close{flex:0 0 auto;width:38px;height:38px;border-radius:50%;border:1px solid var(--line,#e4ddcd);",
    "  background:var(--surface,#fffdf7);color:var(--text,#1d2a24);font-size:17px;line-height:1;cursor:pointer;}",
    "#wf-count{flex:1;text-align:center;font-size:12.5px;font-weight:700;color:var(--muted,#6b7a72);direction:ltr;",
    "  font-variant-numeric:tabular-nums;}",
    "#wf-bar{flex:0 0 auto;width:64px;height:4px;border-radius:99px;background:var(--line,#e4ddcd);overflow:hidden;}",
    "#wf-bar i{display:block;height:100%;width:0;background:var(--accent,#0e6a5b);border-radius:99px;transition:width .18s linear;}",
    "#wf-scroll{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;",
    "  scroll-snap-type:y mandatory;scroll-behavior:auto;overscroll-behavior-y:contain;outline:none;}",
    "#wf-scroll:focus{outline:none;}",
    ".wf-slide{min-height:100%;scroll-snap-align:start;scroll-snap-stop:always;display:flex;flex-direction:column;",
    "  justify-content:center;padding:14px 18px calc(env(safe-area-inset-bottom,0px) + 18px);box-sizing:border-box;}",
    ".wf-oc{font-size:12.5px;font-weight:700;color:var(--accent,#0e6a5b);letter-spacing:.2px;margin-bottom:10px;",
    "  display:inline-block;background:var(--soft,#eef4f1);border-radius:999px;padding:5px 12px;align-self:flex-start;}",
    ".wf-tx{font-family:'Noto Naskh Arabic',serif;font-size:clamp(21px,6.2vw,30px);line-height:2.05;",
    "  white-space:pre-wrap;word-break:break-word;max-height:56vh;overflow:hidden;transition:max-height .25s ease;}",
    ".wf-tx.open{max-height:none;overflow:visible;}",
    ".wf-src{font-size:12.5px;color:var(--muted,#6b7a72);margin-top:12px;}",
    ".wf-acts{display:flex;gap:8px;margin-top:16px;flex-wrap:wrap;}",
    ".wf-btn{flex:1 1 0;min-width:92px;border:1px solid var(--line,#e4ddcd);background:var(--surface,#fffdf7);",
    "  color:var(--accent,#0e6a5b);border-radius:13px;padding:11px 8px;font:inherit;font-size:13px;font-weight:700;cursor:pointer;}",
    ".wf-btn:active{transform:scale(.97);}",
    ".wf-btn.wf-on{background:var(--accent,#0e6a5b);color:var(--on-accent,#fff);border-color:transparent;}",
    ".wf-hint{font-size:11.5px;color:var(--muted,#6b7a72);text-align:center;padding:6px 0 0;opacity:.8;}",
    ".wf-toast{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 22px);transform:translateX(-50%);",
    "  background:#12241d;color:#fff;border-radius:12px;padding:9px 14px;font-size:12.5px;z-index:10000;opacity:0;",
    "  transition:opacity .2s ease;pointer-events:none;}",
    ".wf-toast.show{opacity:1;}",
    "@media (prefers-reduced-motion:reduce){#wf-scroll{scroll-behavior:auto;}}"
  ].join("\n");

  function injectCss() {
    if (document.getElementById("wf-css")) return;
    var st = document.createElement("style");
    st.id = "wf-css";
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  function items() {
    var out = [];
    try {
      if (typeof WIRD_HISN === "undefined" || !WIRD_HISN.chapters) return out;
      WIRD_HISN.chapters.forEach(function (ch) {
        (ch.items || []).forEach(function (it) {
          if (it && it.text) out.push({ oc: ch.name, tx: it.text, src: it.src || "" });
        });
      });
    } catch (e) {}
    return out;
  }

  function toast(msg) {
    var t = document.querySelector(".wf-toast");
    if (!t) {
      t = document.createElement("div");
      t.className = "wf-toast";
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._h);
    t._h = setTimeout(function () { t.classList.remove("show"); }, 1500);
  }

  function build() {
    if (el) return;
    el = document.createElement("div");
    el.id = "wf-root";
    el.hidden = true;
    el.innerHTML =
      '<div id="wf-top">' +
        '<button id="wf-close" type="button" aria-label="إغلاق">✕</button>' +
        '<span id="wf-count"></span>' +
        '<span id="wf-bar"><i></i></span>' +
      '</div>' +
      '<div id="wf-scroll" tabindex="0" aria-label="فيد الحالات"></div>';
    document.body.appendChild(el);
    scroller = el.querySelector("#wf-scroll");
    el.querySelector("#wf-close").addEventListener("click", close);
    scroller.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("keydown", onKey);
  }

  function render() {
    var list = items();
    data = list;
    scroller.innerHTML = "";
    var frag = document.createDocumentFragment();
    list.forEach(function (it, i) {
      var s = document.createElement("section");
      s.className = "wf-slide";
      s.dataset.i = i;
      var oc = document.createElement("span");
      oc.className = "wf-oc";
      oc.textContent = it.oc;
      var tx = document.createElement("div");
      tx.className = "wf-tx";
      tx.textContent = it.tx;
      tx.addEventListener("click", function () { tx.classList.toggle("open"); });
      var src = document.createElement("div");
      src.className = "wf-src";
      src.textContent = it.src;
      var acts = document.createElement("div");
      acts.className = "wf-acts";
      var bCopy = document.createElement("button");
      bCopy.type = "button"; bCopy.className = "wf-btn"; bCopy.textContent = "نسخ";
      bCopy.addEventListener("click", function () {
        var txt = it.tx + "\n" + (it.src ? "(" + it.src + ")" : "");
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(function () { toast("اتنسخ"); }).catch(function () { toast("مش قادر أنسخ"); });
        } else { toast("مش قادر أنسخ"); }
      });
      var bShare = document.createElement("button");
      bShare.type = "button"; bShare.className = "wf-btn"; bShare.textContent = "مشاركة";
      bShare.addEventListener("click", function () {
        var txt = it.tx + "\n" + (it.src ? "(" + it.src + ")" : "");
        if (navigator.share) navigator.share({ text: txt }).catch(function () {});
        else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { toast("اتنسخ للمشاركة"); }).catch(function () {});
      });
      var bSub = document.createElement("button");
      bSub.type = "button"; bSub.className = "wf-btn"; bSub.textContent = "سبّح ٠";
      var n = 0;
      bSub.addEventListener("click", function () {
        n++;
        bSub.textContent = "سبّح " + n;
        bSub.classList.add("wf-on");
        if (navigator.vibrate) { try { navigator.vibrate(8); } catch (e) {} }
      });
      acts.appendChild(bCopy); acts.appendChild(bShare); acts.appendChild(bSub);
      s.appendChild(oc); s.appendChild(tx); s.appendChild(src); s.appendChild(acts);
      frag.appendChild(s);
    });
    scroller.appendChild(frag);
    slides = [].slice.call(scroller.children);
    paint(0);
  }

  function paint(i) {
    idx = Math.max(0, Math.min(slides.length - 1, i));
    var c = el.querySelector("#wf-count");
    if (c) c.textContent = (idx + 1) + " / " + slides.length;
    var bar = el.querySelector("#wf-bar i");
    if (bar) bar.style.width = (slides.length ? ((idx + 1) / slides.length) * 100 : 0) + "%";
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      if (!scroller || !slides.length) return;
      var h = scroller.clientHeight || 1;
      var i = Math.round(scroller.scrollTop / h);
      if (i !== idx) paint(i);
    });
  }

  function go(delta) {
    var target = Math.max(0, Math.min(slides.length - 1, idx + delta));
    scroller.scrollTo({ top: target * scroller.clientHeight, behavior: "smooth" });
    paint(target);
  }

  function onKey(e) {
    var k = e.key;
    if (k === "Escape") { e.preventDefault(); close(); return; }
    if (k === "ArrowDown" || k === "PageDown" || k === " ") { e.preventDefault(); go(1); }
    else if (k === "ArrowUp" || k === "PageUp") { e.preventDefault(); go(-1); }
    else if (k === "Home") { e.preventDefault(); go(-9999); }
    else if (k === "End") { e.preventDefault(); go(9999); }
  }

  function open(start) {
    injectCss();
    build();
    if (!slides.length) render();
    el.hidden = false;
    OPEN = true;
    document.documentElement.style.overflow = "hidden";
    try {
      history.pushState({ wirdFeed: 1 }, "");
      pushed = true;
    } catch (e) {}
    scroller.scrollTop = (start || 0) * (scroller.clientHeight || 1);
    paint(start || 0);
    scroller.focus({ preventScroll: true });
  }

  function close() {
    if (!el) return;
    el.hidden = true;
    OPEN = false;
    document.documentElement.style.overflow = "";
    if (pushed) {
      pushed = false;
      try { history.back(); } catch (e) {}
    }
  }

  window.addEventListener("popstate", function () {
    if (OPEN) {
      OPEN = false;
      if (el) el.hidden = true;
      document.documentElement.style.overflow = "";
      pushed = false;
    }
  });

  /* باب الدخول: قسم في شيت «المزيد» */
  function addEntry() {
    var all = [].slice.call(document.querySelectorAll(".wird-sheet"));
    var inner = all.filter(function (x) { return (x.textContent || "").indexOf("المزيد") >= 0; })
      .filter(function (x) { return !all.some(function (y) { return y !== x && x.contains(y); }); });
    var entries = document.querySelectorAll("#wf-entry");
    if (entries.length > 1) {
      for (var d = 1; d < entries.length; d++) {
        var sec = entries[d].closest(".wird-more-sec");
        if (sec) sec.remove();
      }
    }
    if (!inner.length || document.getElementById("wf-entry")) return;
    var sh = inner[0];
    var sec = document.createElement("div");
    sec.className = "wird-more-sec";
    sec.innerHTML = '<div class="wird-more-h">فيد الحالات</div>' +
      '<button id="wf-entry" type="button" style="width:100%;margin-top:6px;padding:12px;border-radius:14px;' +
      'border:1px solid var(--line,#e4ddcd);background:var(--soft,#eef4f1);color:var(--accent,#0e6a5b);' +
      'font:inherit;font-size:13.5px;font-weight:700;cursor:pointer">تصفّح الحالات فيد — دعاء واحد في الشاشة</button>';
    sec.querySelector("#wf-entry").addEventListener("click", function () { open(0); });
    sh.insertBefore(sec, sh.firstChild);
  }

  if (window.MutationObserver) {
    new MutationObserver(function () { try { addEntry(); } catch (e) {} })
      .observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", addEntry);
  else addEntry();

  window.WirdFeed = { open: open, close: close, count: function () { return items().length; } };
})();
