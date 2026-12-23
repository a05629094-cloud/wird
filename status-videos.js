/* وِرد — فيديوهات الحالة
   مكتبة فيديوهات قصيرة (٩:١٦) جاهزة للنشر كحالة واتساب.
   فيديو النهارده بيتغيّر بالتاريخ. الضغط على أي فيديو بيفتحه للمشاهدة،
   والتنزيل والمشاركة جوه شاشة المشاهدة نفسها. */
(function () {
  "use strict";

  var BASE = "status/";
  var ROOT_ID = "status-body";
  var CSS_ID = "wird-status-css";
  var data = null;
  var loading = false;
  var player = null;

  var CSS = "" +
    ".ws-wrap{padding:2px 0 18px}" +
    ".ws-head{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin:6px 2px 12px}" +
    ".ws-title{font-size:20px;font-weight:700;color:var(--ink,#152620)}" +
    ".ws-sub{font-size:12.5px;color:var(--muted,#61756b)}" +
    ".ws-hero{position:relative;border-radius:22px;overflow:hidden;background:#0a1512;" +
      "box-shadow:0 10px 30px rgba(10,21,18,.18);margin-bottom:14px}" +
    ".ws-hero video{display:block;width:100%;aspect-ratio:9/16;max-height:58vh;object-fit:contain;background:#0a1512}" +
    ".ws-hero-badge{position:absolute;top:10px;inset-inline-start:10px;z-index:2;background:rgba(10,21,18,.72);" +
      "color:#f4efe2;font-size:11.5px;padding:5px 10px;border-radius:999px;backdrop-filter:blur(6px)}" +
    ".ws-hero-info{padding:12px 14px 14px;background:var(--surface,#fffdf7);border-top:1px solid var(--line,#e4ddcd)}" +
    ".ws-hero-t{font-family:'Noto Naskh Arabic',serif;font-size:19px;color:var(--ink,#152620);margin:0 0 4px;line-height:1.6}" +
    ".ws-hero-m{font-size:12px;color:var(--muted,#61756b)}" +
    ".ws-acts{display:flex;gap:8px;margin-top:12px}" +
    ".ws-btn{flex:1;display:flex;align-items:center;justify-content:center;gap:7px;border:0;border-radius:14px;" +
      "padding:13px 10px;font:inherit;font-size:14px;font-weight:700;text-decoration:none;cursor:pointer}" +
    ".ws-btn-main{background:var(--accent,#0e6a5b);color:#fff}" +
    ".ws-btn-alt{background:var(--soft,#dcebe5);color:var(--accent,#0e6a5b)}" +
    ".wsv-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:10px;width:100%}" +
    ".wsv-grid[hidden]{display:none!important}" +
    ".wsv-all{display:flex;align-items:center;gap:12px;width:100%;margin:6px 0 2px;padding:14px 16px;border:0;border-radius:18px;background:var(--accent,#0e6a5b);color:var(--on-accent,#fff);font:inherit;font-weight:700;text-align:start;cursor:pointer;box-shadow:0 8px 22px rgba(14,106,91,.24)}" +
    ".wsv-all-t{display:block;font-size:15px}" +
    ".wsv-all-n{display:block;font-size:11.5px;opacity:.85;margin-top:2px;font-weight:400}" +
    ".wsv-all-i{margin-inline-start:auto;font-size:18px;opacity:.85;transition:transform .2s}" +
    ".wsv-all.is-open .wsv-all-i{transform:rotate(-90deg)}" +
    ".wsv-card{position:relative;border-radius:16px;overflow:hidden;background:var(--surface,#fffdf7);" +
      "border:1px solid var(--line,#e4ddcd);display:block;text-align:start;padding:0;font:inherit;cursor:pointer;width:100%}" +
    ".wsv-card:active{transform:scale(.985)}" +
    ".wsv-card img{display:block;width:100%;aspect-ratio:9/16;object-fit:cover;background:#0a1512}" +
    ".wsv-card b{position:absolute;top:6px;inset-inline-start:6px;font-size:10.5px;font-weight:600;" +
      "background:rgba(10,21,18,.7);color:#f4efe2;padding:3px 8px;border-radius:999px}" +
    ".wsv-play{position:absolute;inset-inline-end:6px;top:6px;width:30px;height:30px;border-radius:50%;" +
      "background:rgba(10,21,18,.72);display:flex;align-items:center;justify-content:center;color:#f4efe2}" +
    ".wsv-play svg{width:15px;height:15px}" +
    ".wsv-card span{display:block;padding:8px 9px 9px;font-size:12px;color:var(--ink,#152620);line-height:1.5}" +
    ".wsv-card i{display:block;font-style:normal;font-size:10.5px;color:var(--muted,#61756b);margin-top:2px}" +
    ".ws-note{margin:14px 2px 0;font-size:11.5px;color:var(--muted,#61756b);line-height:1.9}" +
    ".ws-load{padding:26px 10px;text-align:center;color:var(--muted,#61756b);font-size:13px}" +
    /* player */
    ".wsp{position:fixed;inset:0;z-index:9999;background:#07100d;display:flex;flex-direction:column;" +
      "padding:calc(env(safe-area-inset-top,0px) + 10px) 12px calc(env(safe-area-inset-bottom,0px) + 12px)}" +
    ".wsp-top{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:4px 2px 10px}" +
    ".wsp-t{color:#f4efe2;font-size:14px;font-weight:700}" +
    ".wsp-x{width:38px;height:38px;border-radius:50%;border:0;background:rgba(255,255,255,.12);color:#f4efe2;" +
      "font-size:18px;line-height:1;display:flex;align-items:center;justify-content:center;cursor:pointer}" +
    ".wsp-stage{flex:1;min-height:0;display:flex;align-items:center;justify-content:center}" +
    ".wsp video{width:100%;max-height:100%;aspect-ratio:9/16;object-fit:contain;background:#000;border-radius:16px}" +
    ".wsp-info{padding:12px 2px 0;text-align:center}" +
    ".wsp-text{font-family:'Noto Naskh Arabic',serif;color:#f4efe2;font-size:17px;margin:0 0 4px;line-height:1.6}" +
    ".wsp-meta{color:rgba(244,239,226,.62);font-size:12px}" +
    ".wsp-acts{display:flex;gap:8px;padding:12px 2px 0}" +
    ".wsp-acts .ws-btn-main{background:#0e6a5b}" +
    ".wsp-acts .ws-btn-alt{background:rgba(255,255,255,.12);color:#f4efe2}";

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

  function isoToday() {
    var d = new Date();
    var m = ("0" + (d.getMonth() + 1)).slice(-2);
    var day = ("0" + d.getDate()).slice(-2);
    return d.getFullYear() + "-" + m + "-" + day;
  }
  function dayIndex(n) {
    var d = new Date();
    var start = new Date(d.getFullYear(), 0, 0);
    var day = Math.floor((d - start) / 86400000);
    return ((day % n) + n) % n;
  }
  function todayVideo(list) {
    var t = isoToday();
    for (var i = 0; i < list.length; i++) { if (list[i].date === t) return list[i]; }
    return list[dayIndex(list.length)];
  }

  function typeLabel(t) {
    if (t === "ayah") return "آية";
    if (t === "dhikr") return "ذكر";
    if (t === "salawat") return "صلاة على النبي";
    if (t === "dua") return "دعاء";
    return "وِرد";
  }
  function vid(v) {
    return v.id || v.date || String(v.file || "").replace(/^.*wird-status-/, "").replace(/\.mp4$/, "");
  }
  function fileName(v) { return "wird-status-" + vid(v) + ".mp4"; }

  function canShareFiles() {
    try { return !!(navigator.canShare && navigator.share); } catch (e) { return false; }
  }

  function shareVideo(v) {
    var url = BASE + v.file;
    fetch(url).then(function (r) { return r.blob(); }).then(function (b) {
      var f = new File([b], fileName(v), { type: "video/mp4" });
      if (navigator.canShare && navigator.canShare({ files: [f] })) {
        return navigator.share({ files: [f], title: v.title || "وِرد" });
      }
      throw new Error("no-share");
    }).catch(function () {
      if (typeof toast === "function") toast("المشاركة مش متاحة هنا، استخدم «نزّل»");
    });
  }

  function downloadLink(v, cls, label) {
    var a = document.createElement("a");
    a.className = "ws-btn " + cls;
    a.href = BASE + v.file;
    a.setAttribute("download", fileName(v));
    a.textContent = label;
    return a;
  }

  /* ---------- شاشة المشاهدة ---------- */
  function closePlayer() {
    if (!player) return;
    var v = player.querySelector("video");
    if (v) { try { v.pause(); v.removeAttribute("src"); v.load(); } catch (e) {} }
    player.remove();
    player = null;
    document.body.style.overflow = "";
    if (history.state && history.state.wirdStatus) {
      try { history.back(); } catch (e) {}
    }
  }

  function openPlayer(v) {
    injectCss();
    if (player) closePlayer();
    var wrap = el("div", "wsp");
    var top = el("div", "wsp-top");
    top.appendChild(el("div", "wsp-t", "وِرد الحالة"));
    var x = el("button", "wsp-x", "✕");
    x.type = "button";
    x.setAttribute("aria-label", "إغلاق");
    x.addEventListener("click", closePlayer);
    top.appendChild(x);
    wrap.appendChild(top);

    var stage = el("div", "wsp-stage");
    var vid = document.createElement("video");
    vid.src = BASE + v.file;
    vid.poster = BASE + v.poster;
    vid.controls = true;
    vid.playsInline = true;
    vid.setAttribute("playsinline", "");
    vid.setAttribute("webkit-playsinline", "");
    vid.autoplay = true;
    vid.preload = "auto";
    stage.appendChild(vid);
    wrap.appendChild(stage);

    var info = el("div", "wsp-info");
    info.appendChild(el("p", "wsp-text", v.title || ""));
    info.appendChild(el("div", "wsp-meta", (v.meta || "") + (v.audio ? " · بصوت" : " · بدون صوت")));
    wrap.appendChild(info);

    var acts = el("div", "wsp-acts");
    acts.appendChild(downloadLink(v, "ws-btn-main", "نزّل الفيديو"));
    if (canShareFiles()) {
      var sh = el("button", "ws-btn ws-btn-alt", "شارك");
      sh.type = "button";
      sh.addEventListener("click", function () { shareVideo(v); });
      acts.appendChild(sh);
    }
    wrap.appendChild(acts);

    document.body.appendChild(wrap);
    document.body.style.overflow = "hidden";
    player = wrap;
    try { vid.play().catch(function () {}); } catch (e) {}
    try { history.pushState({ wirdStatus: 1 }, ""); } catch (e) {}
  }

  window.addEventListener("popstate", function () {
    if (player) {
      var v = player.querySelector("video");
      if (v) { try { v.pause(); } catch (e) {} }
      player.remove();
      player = null;
      document.body.style.overflow = "";
    }
  });

  /* ---------- الواجهة ---------- */
  function heroCard(v) {
    var wrap = el("div", "ws-hero");
    wrap.appendChild(el("div", "ws-hero-badge", "فيديو النهارده"));
    var vid = document.createElement("video");
    vid.src = BASE + v.file;
    vid.poster = BASE + v.poster;
    vid.controls = true;
    vid.playsInline = true;
    vid.setAttribute("playsinline", "");
    vid.preload = "metadata";
    vid.setAttribute("aria-label", v.title || "فيديو وِرد");
    wrap.appendChild(vid);

    var info = el("div", "ws-hero-info");
    info.appendChild(el("p", "ws-hero-t", v.title || ""));
    info.appendChild(el("div", "ws-hero-m", (v.meta || "") + (v.audio ? " · بصوت" : " · بدون صوت")));

    var acts = el("div", "ws-acts");
    var open = el("button", "ws-btn ws-btn-main", "شوف الفيديو");
    open.type = "button";
    open.addEventListener("click", function () { openPlayer(v); });
    acts.appendChild(open);
    if (canShareFiles()) {
      var sh = el("button", "ws-btn ws-btn-alt", "شارك");
      sh.type = "button";
      sh.addEventListener("click", function () { shareVideo(v); });
      acts.appendChild(sh);
    }
    info.appendChild(acts);
    wrap.appendChild(info);
    return wrap;
  }

  var PLAY_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>';

  function card(v) {
    var b = el("button", "wsv-card");
    b.type = "button";
    b.setAttribute("aria-label", "شوف " + (v.title || "الفيديو"));
    var img = document.createElement("img");
    img.src = BASE + v.poster;
    img.alt = "";
    img.loading = "lazy";
    b.appendChild(img);
    b.appendChild(el("b", "", typeLabel(v.type)));
    b.appendChild(el("span", "wsv-play", PLAY_ICON));
    b.appendChild(el("span", "", (v.title || "") + "<i>" + (v.meta || "") + "</i>"));
    b.addEventListener("click", function () { openPlayer(v); });
    return b;
  }

  function render(list) {
    var root = document.getElementById(ROOT_ID);
    if (!root) return;
    injectCss();
    var wrap = el("div", "ws-wrap");
    var head = el("div", "ws-head");
    head.appendChild(el("div", "ws-title", "وِرد الحالة"));
    head.appendChild(el("div", "ws-sub", list.length + " فيديو · واحد جديد كل يوم"));
    wrap.appendChild(head);
    wrap.appendChild(heroCard(todayVideo(list)));

    /* كل الفيديوهات ورا زرار واحد، والشبكة عمودين مهما كان العدد */
    var all = el("button", "wsv-all");
    all.type = "button";
    all.setAttribute("aria-expanded", "false");
    all.innerHTML = '<span class="wsv-all-t">كل الفيديوهات</span>' +
      '<span class="wsv-all-n">' + list.length + ' فيديو · دوس تشوفهم كلهم</span>' +
      '<span class="wsv-all-i" aria-hidden="true">‹</span>';
    var grid = el("div", "wsv-grid");
    grid.hidden = true;
    list.forEach(function (v) { grid.appendChild(card(v)); });
    all.addEventListener("click", function () {
      var opening = grid.hidden;
      grid.hidden = !opening;
      all.setAttribute("aria-expanded", opening ? "true" : "false");
      all.classList.toggle("is-open", opening);
      all.querySelector(".wsv-all-t").textContent = opening ? "اقفل الفيديوهات" : "كل الفيديوهات";
      all.querySelector(".wsv-all-n").textContent = opening
        ? (list.length + " فيديو — دوس على أي واحد تشوفه")
        : (list.length + " فيديو · دوس تشوفهم كلهم");
      if (opening) { try { grid.scrollIntoView({ block: "start", behavior: "smooth" }); } catch (e) {} }
    });
    wrap.appendChild(all);
    wrap.appendChild(grid);
    wrap.appendChild(el("div", "ws-note",
      "الفيديوهات بمقاس الحالة ٩:١٦. شوف الفيديو الأول، وبعدين نزّله من شاشة المشاهدة وارفعه حالة من واتساب."));

    root.innerHTML = "";
    root.appendChild(wrap);

    // deep link: #v03 opens that video (used for testing)
    var m = /^#v(\d{2})$/.exec(location.hash || "");
    if (m) {
      for (var i = 0; i < list.length; i++) {
        var id = vid(list[i]);
        if (id === "v" + m[1] || id === m[1] || id.slice(-2) === m[1]) { openPlayer(list[i]); break; }
      }
    }
  }

  function load() {
    var root = document.getElementById(ROOT_ID);
    if (!root || loading || data) return;
    loading = true;
    root.innerHTML = '<div class="ws-load">بنجهّز فيديوهات النهارده…</div>';
    fetch(BASE + "status-videos.json", { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.json(); })
      .then(function (j) {
        data = (j && j.videos) ? j.videos : [];
        if (!data.length) throw new Error("empty");
        render(data);
      })
      .catch(function () {
        loading = false;
        root.innerHTML = '<div class="ws-load">مش قادرين نجيب الفيديوهات دلوقتي. جرّب تفتح التطبيق والشبكة شغالة مرة واحدة.</div>';
      });
  }

  window.WirdStatusVideos = { load: load, render: render, open: openPlayer };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", load);
  } else {
    load();
  }
})();
