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
    ".wsf-rail{position:absolute;right:14px;bottom:calc(env(safe-area-inset-bottom,0px) + 146px);z-index:3;",
    "  display:flex;flex-direction:column;align-items:center;gap:14px;}",
    ".wsf-act{width:46px;height:46px;border-radius:50%;border:1px solid rgba(244,239,226,.28);background:rgba(7,16,13,.62);",
    "  color:#f4efe2;font-size:19px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center;}",
    ".wsf-act.on{background:var(--accent,#0e6a5b);border-color:var(--accent,#0e6a5b);color:#fff;}",
    ".wsf-cnt{font-size:11px;opacity:.85;direction:ltr;margin-top:-6px;min-height:12px;}",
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
    var rail = document.createElement("div");
    rail.className = "wsf-rail";
    rail.innerHTML = '<button type="button" class="wsf-act" id="wsf-like" aria-label="إعجاب">♡</button>' +
      '<span class="wsf-cnt" id="wsf-like-n"></span>' +
      '<button type="button" class="wsf-act" id="wsf-share" aria-label="مشاركة">↗</button>';
    root.appendChild(rail);
    rail.querySelector("#wsf-like").addEventListener("click", toggleLike);
    rail.querySelector("#wsf-share").addEventListener("click", shareClip);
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

  var LIKE_KEY = "wird.likes.v1";
  function likes() {
    try { return JSON.parse(localStorage.getItem(LIKE_KEY) || "{}"); } catch (e) { return {}; }
  }
  function likeKey(v) { return v ? (v.date || "") + "|" + (v.file || "") : ""; }
  function isLiked(v) { return !!likes()[likeKey(v)]; }
  function toggleLike() {
    var v = list && list[idx];
    if (!v) return;
    var all = likes(), k = likeKey(v);
    if (all[k]) delete all[k]; else all[k] = Date.now();
    try { localStorage.setItem(LIKE_KEY, JSON.stringify(all)); } catch (e) {}
    paintLike();
  }
  function paintLike() {
    var v = list && list[idx];
    var b = root.querySelector("#wsf-like"), n = root.querySelector("#wsf-like-n");
    if (!b) return;
    var on = isLiked(v);
    b.classList.toggle("on", on);
    b.textContent = on ? "♥" : "♡";
    if (n) n.textContent = on ? "1" : "";
  }
  function shareClip() {
    var v = list && list[idx];
    if (!v) return;
    var url = location.origin + "/status/" + v.file;
    var txt = (v.title ? v.title + "\n" : "") + (v.text ? v.text + "\n" : "") + (v.meta ? "(" + v.meta + ")\n" : "") + url;
    if (navigator.share) {
      navigator.share({ title: v.title || "حالة وِرد", text: txt, url: url }).catch(function () {});
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () { flash("اتنسخ — الصقه في واتساب"); })
        .catch(function () { flash("مش قادر أشارك"); });
    } else flash("مش قادر أشارك");
  }
  function flash(msg) {
    var t = document.getElementById("wsf-flash");
    if (!t) {
      t = document.createElement("div");
      t.id = "wsf-flash";
      t.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 26px);" +
        "background:#12241d;color:#fff;border-radius:12px;padding:9px 14px;font-size:12.5px;z-index:10001;opacity:0;transition:opacity .2s";
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.style.opacity = "1";
    clearTimeout(t._h);
    t._h = setTimeout(function () { t.style.opacity = "0"; }, 1600);
  }

  function paint(i) {
    idx = Math.max(0, Math.min(slides.length - 1, i));
    var n = root.querySelector("#wsf-n");
    if (n) n.textContent = slides.length ? (idx + 1) + " / " + slides.length : "";
    paintLike();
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

  /* الدخول: زرار واضح في أول صفحة «وِرد الحالة»، والصفحة نفسها تفضل زي ما هي */
  function addEntry() {
    var host = document.getElementById("view-status");
    if (!host || document.getElementById("wsf-entry")) return;
    var btn = document.createElement("button");
    btn.id = "wsf-entry";
    btn.type = "button";
    btn.innerHTML = '<span style="display:flex;align-items:center;gap:12px;width:100%">' +
      '<span style="flex:0 0 auto;width:44px;height:44px;border-radius:14px;background:rgba(255,255,255,.16);' +
      'display:flex;align-items:center;justify-content:center;font-size:20px">▶</span>' +
      '<span style="flex:1;text-align:start;line-height:1.5">' +
      '<b style="display:block;font-size:15px">قلّب الحالات فيديو</b>' +
      '<span style="display:block;font-size:12px;opacity:.85;margin-top:2px">اسحب لفوق — فيديو ورا فيديو زي التيك توك</span>' +
      '</span><span style="flex:0 0 auto;font-size:18px;opacity:.8">‹</span></span>';
    btn.style.cssText = "width:100%;margin:0 0 14px;padding:14px 16px;border:0;border-radius:20px;cursor:pointer;" +
      "background:var(--accent,#0e6a5b);color:var(--on-accent,#fff);font:inherit;font-weight:700;" +
      "box-shadow:0 8px 22px rgba(14,106,91,.28);text-align:start";
    btn.addEventListener("click", function () { open(); });
    host.insertBefore(btn, host.firstChild);
  }

  if (window.MutationObserver) {
    new MutationObserver(function () { try { addEntry(); } catch (e) {} })
      .observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", addEntry);
  else addEntry();

  window.WirdStatusFeed = { open: open, close: close, count: function () { return list ? list.length : 0; } };
})();
