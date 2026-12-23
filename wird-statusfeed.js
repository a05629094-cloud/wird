/* وِرد — حالات فيديو: صفحة الحالات بقت فيد رأسي.
   فيديو واحد في الشاشة، تقليب باللمس أو الكيبورد، الصوت مقفول لحد ما تدوس.
   بيقرا نفس مكتبة status/status-videos.json اللي «وِرد الحالة» بيستخدمها. */
(function () {
  "use strict";
  var FEED_URL = "status/status-videos.json";
  var root = null, scroller = null, slides = [], vids = [], idx = 0, opened = false, pushed = false, muted = true, list = null;

  var CSS = [
    "#wsf{position:fixed;inset:0;z-index:9996;background:#07100d;color:#f4efe2;display:flex;flex-direction:column;}",
    "#wsf[hidden]{display:none!important;}",
    "#wsf-top{display:flex;align-items:center;gap:10px;padding:calc(env(safe-area-inset-top,0px) + 8px) 14px 4px;",
    "  background:linear-gradient(180deg,rgba(7,16,13,.92),rgba(7,16,13,0));position:relative;z-index:2;}",
    "#wsf-close{flex:0 0 auto;width:38px;height:38px;border-radius:50%;border:1px solid rgba(244,239,226,.25);",
    "  background:rgba(7,16,13,.55);color:#f4efe2;font-size:17px;cursor:pointer;}",
    "#wsf-t{flex:1;font-size:13px;font-weight:700;opacity:.9;}",
    "#wsf-n{font-size:12px;opacity:.7;font-variant-numeric:tabular-nums;direction:ltr;}",
    "#wsf-scroll{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;",
    "  scroll-snap-type:y mandatory;overscroll-behavior-y:contain;outline:none;}",
    ".wsf-slide{position:relative;min-height:100%;scroll-snap-align:start;scroll-snap-stop:always;",
    "  display:flex;align-items:center;justify-content:center;background:#07100d;}",
    ".wsf-slide video{width:100%;height:100%;max-height:100%;object-fit:contain;background:#07100d;}",
    ".wsf-cap{position:absolute;inset-inline:0;bottom:0;padding:14px 16px calc(env(safe-area-inset-bottom,0px) + 18px);",
    "  background:linear-gradient(0deg,rgba(7,16,13,.88),rgba(7,16,13,0));pointer-events:none;}",
    ".wsf-cap b{display:block;font-family:'Noto Naskh Arabic',serif;font-size:19px;line-height:1.7;font-weight:600;}",
    ".wsf-cap span{display:block;font-size:12px;opacity:.72;margin-top:4px;}",
    ".wsf-mute{position:absolute;inset-inline-end:14px;bottom:calc(env(safe-area-inset-bottom,0px) + 90px);width:42px;height:42px;",
    "  border-radius:50%;border:1px solid rgba(244,239,226,.28);background:rgba(7,16,13,.6);color:#f4efe2;font-size:16px;cursor:pointer;}",
    ".wsf-dl{position:absolute;inset-inline-start:14px;bottom:calc(env(safe-area-inset-bottom,0px) + 90px);",
    "  border-radius:999px;border:1px solid rgba(244,239,226,.28);background:rgba(7,16,13,.6);color:#f4efe2;",
    "  font:inherit;font-size:12.5px;font-weight:700;padding:9px 14px;cursor:pointer;}",
    ".wsf-msg{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;",
    "  font-size:13px;opacity:.75;padding:24px;text-align:center;}",
    "@media (prefers-reduced-motion:reduce){#wsf-scroll{scroll-behavior:auto;}}"
  ].join("\n");

  function injectCss() {
    if (document.getElementById("wsf-css")) return;
    var st = document.createElement("style");
    st.id = "wsf-css";
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  function build() {
    if (root) return;
    root = document.createElement("div");
    root.id = "wsf";
    root.hidden = true;
    root.innerHTML =
      '<div id="wsf-top">' +
        '<button id="wsf-close" type="button" aria-label="إغلاق">✕</button>' +
        '<span id="wsf-t">حالات وِرد</span>' +
        '<span id="wsf-n"></span>' +
      '</div>' +
      '<div id="wsf-scroll" tabindex="0"></div>';
    document.body.appendChild(root);
    scroller = root.querySelector("#wsf-scroll");
    root.querySelector("#wsf-close").addEventListener("click", close);
    scroller.addEventListener("scroll", onScroll, { passive: true });
    root.addEventListener("keydown", onKey);
  }

  function loadList() {
    if (list) return Promise.resolve(list);
    return fetch(FEED_URL, { cache: "no-cache" })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        list = (d && d.videos ? d.videos : []).slice().sort(function (a, b) {
          return String(b.date).localeCompare(String(a.date));
        });
        return list;
      })
      .catch(function () { list = []; return list; });
  }

  function render() {
    scroller.innerHTML = "";
    vids = [];
    slides = [];
    if (!list || !list.length) {
      var m = document.createElement("div");
      m.className = "wsf-msg";
      m.textContent = "لسه مفيش حالات فيديو هنا.";
      scroller.appendChild(m);
      return;
    }
    var frag = document.createDocumentFragment();
    list.forEach(function (v, i) {
      var s = document.createElement("section");
      s.className = "wsf-slide";
      s.dataset.i = i;
      var vid = document.createElement("video");
      vid.playsInline = true;
      vid.setAttribute("playsinline", "");
      vid.setAttribute("webkit-playsinline", "");
      vid.loop = true;
      vid.muted = true;
      vid.preload = "none";
      if (v.poster) vid.poster = "status/" + v.poster;
      vid.dataset.src = "status/" + v.file;
      var dl = document.createElement("button");
      dl.type = "button"; dl.className = "wsf-dl"; dl.textContent = "تنزيل";
      dl.addEventListener("click", function () {
        var a = document.createElement("a");
        a.href = "status/" + v.file;
        a.download = v.file;
        a.rel = "noopener";
        document.body.appendChild(a); a.click(); a.remove();
      });
      s.appendChild(vid); s.appendChild(dl);
      frag.appendChild(s);
      slides.push(s); vids.push(vid);
    });
    scroller.appendChild(frag);
    var mute = document.createElement("button");
    mute.type = "button"; mute.className = "wsf-mute"; mute.id = "wsf-mute"; mute.textContent = "🔇";
    mute.addEventListener("click", toggleMute);
    root.appendChild(mute);
    paint(0);
  }

  function paint(i) {
    idx = Math.max(0, Math.min(slides.length - 1, i));
    var n = root.querySelector("#wsf-n");
    if (n) n.textContent = slides.length ? (idx + 1) + " / " + slides.length : "";
  }

  function load(i) {
    var vid = vids[i];
    if (!vid) return;
    if (!vid.getAttribute("src") && vid.dataset.src) vid.setAttribute("src", vid.dataset.src);
  }

  function release(i) {
    var vid = vids[i];
    if (!vid) return;
    if (i === idx) return;
    if (Math.abs(i - idx) > 1) {
      try { vid.pause(); } catch (e) {}
      vid.removeAttribute("src");
      try { vid.load(); } catch (e) {}
    }
  }

  function play(i) {
    for (var k = 0; k < vids.length; k++) {
      if (k !== i) { try { vids[k].pause(); } catch (e) {} }
    }
    load(i - 1); load(i); load(i + 1);
    var vid = vids[i];
    if (!vid) return;
    vid.muted = muted;
    var p = vid.play();
    if (p && p.catch) p.catch(function () {});
    for (var j = 0; j < vids.length; j++) release(j);
  }

  function toggleMute() {
    muted = !muted;
    var btn = root.querySelector("#wsf-mute");
    if (btn) btn.textContent = muted ? "🔇" : "🔊";
    for (var i = 0; i < vids.length; i++) vids[i].muted = muted;
    if (vids[idx]) { var p = vids[idx].play(); if (p && p.catch) p.catch(function () {}); }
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
      if (i !== idx) { paint(i); play(i); }
    });
  }

  function go(d) {
    var t = Math.max(0, Math.min(slides.length - 1, idx + d));
    scroller.scrollTo({ top: t * scroller.clientHeight, behavior: "smooth" });
    paint(t); play(t);
  }

  function onKey(e) {
    var k = e.key;
    if (k === "Escape") { e.preventDefault(); close(); }
    else if (k === "ArrowDown" || k === "PageDown" || k === " ") { e.preventDefault(); go(1); }
    else if (k === "ArrowUp" || k === "PageUp") { e.preventDefault(); go(-1); }
    else if (k === "m" || k === "M") { e.preventDefault(); toggleMute(); }
  }

  function open() {
    if (opened) return;
    injectCss();
    build();
    root.hidden = false;
    opened = true;
    document.documentElement.style.overflow = "hidden";
    try { history.pushState({ wirdStatus: 1 }, ""); pushed = true; } catch (e) {}
    loadList().then(function () {
      if (!slides.length) render();
      play(idx);
      scroller.focus({ preventScroll: true });
    });
  }

  function close() {
    if (!root) return;
    for (var i = 0; i < vids.length; i++) { try { vids[i].pause(); } catch (e) {} }
    root.hidden = true;
    opened = false;
    document.documentElement.style.overflow = "";
    if (pushed) { pushed = false; try { history.back(); } catch (e) {} }
  }

  window.addEventListener("popstate", function () {
    if (opened) { opened = false; if (root) root.hidden = true; document.documentElement.style.overflow = ""; pushed = false; }
  });

  document.addEventListener("visibilitychange", function () {
    if (!opened || !vids.length) return;
    if (document.hidden) { try { vids[idx].pause(); } catch (e) {} }
    else { var p = vids[idx].play(); if (p && p.catch) p.catch(function () {}); }
  });

  /* الدخول: أي دوسة على تاب «وِرد الحالة» */
  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-tab="status"]') : null;
    if (b) { setTimeout(open, 60); }
  }, true);

  window.WirdStatusFeed = { open: open, close: close, count: function () { return list ? list.length : 0; } };
})();
