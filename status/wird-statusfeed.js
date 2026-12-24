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
    "#wsf-tabs{display:flex;gap:14px;flex:1;justify-content:center;}",
    ".wsf-tab{background:transparent;border:0;color:#f4efe2;font:inherit;font-size:14px;font-weight:700;opacity:.55;cursor:pointer;padding:4px 2px;border-bottom:2px solid transparent;}",
    ".wsf-tab.on{opacity:1;border-bottom-color:#f4efe2;}",
    "#wsf-chips{flex:1 0 100%;display:flex;gap:6px;overflow-x:auto;padding:4px 0 2px;scrollbar-width:none;}",
    "#wsf-chips::-webkit-scrollbar{display:none;}",
    ".wsf-chip{flex:0 0 auto;border:1px solid rgba(244,239,226,.3);background:rgba(7,16,13,.45);color:#f4efe2;border-radius:999px;padding:5px 12px;font:inherit;font-size:12px;white-space:nowrap;cursor:pointer;}",
    ".wsf-chip.on{background:#f4efe2;color:#0b1a15;border-color:#f4efe2;font-weight:700;}",
    "#wsf-top{display:flex;align-items:center;gap:10px;padding:calc(env(safe-area-inset-top,0px) + 10px) 14px 6px;",
    "  background:transparent;border:0;position:relative;z-index:2;}",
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
    ".wsf-cap .wsf-tag{display:inline-block;pointer-events:auto;color:#8ee0c8;font-weight:700;margin-inline-end:6px;cursor:pointer;}",
    ".wsf-cap .wsf-meta{display:flex;align-items:center;gap:10px;margin-top:6px;pointer-events:auto;}",
    "#wsf-explore{background:transparent;border:0;color:#f4efe2;opacity:.8;cursor:pointer;padding:4px;display:flex;align-items:center;justify-content:center;flex:0 0 auto;}",
    ".wsf-rail{position:absolute;right:8px;bottom:calc(env(safe-area-inset-bottom,0px) + 74px);z-index:3;",
    "  display:flex;flex-direction:column;align-items:center;gap:18px;pointer-events:none;}",
    ".wsf-act{pointer-events:auto;width:46px;height:46px;border:0;background:transparent;padding:0;margin:0;",
    "  color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;",
    "  filter:drop-shadow(0 2px 5px rgba(0,0,0,.55));-webkit-tap-highlight-color:transparent;}",
    ".wsf-act svg{width:27px;height:27px;display:block;}",
    ".wsf-act.on{color:#ff4d6d;}",
    ".wsf-act.fav.on{color:#e8c46a;}",
    ".wsf-avb{pointer-events:auto;width:40px;height:40px;border-radius:50%;border:2px solid #fff;overflow:hidden;padding:0;margin:0;background:#0e6a5b;color:#fff;font:700 15px system-ui;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.5);}",
    ".wsf-avb img{width:100%;height:100%;object-fit:cover;display:block;}",
    "#wsf-avwrap{position:relative;display:flex;align-items:center;justify-content:center;}",
    ".wsf-folb{pointer-events:auto;position:absolute;bottom:-6px;left:50%;transform:translateX(-50%);width:21px;height:21px;border-radius:50%;border:2px solid #fff;background:#ff2d55;color:#fff;font:700 13px/1 system-ui;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,.45);}",
    ".wsf-un{pointer-events:none;font-size:11px;font-weight:700;color:#fff;max-width:78px;text-align:center;text-shadow:0 1px 3px rgba(0,0,0,.7);margin-top:-10px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}",
    ".wsf-cnt{pointer-events:none;font-size:11px;font-weight:700;color:#fff;opacity:.95;margin-top:-14px;",
    "  text-shadow:0 1px 3px rgba(0,0,0,.6);direction:ltr;min-height:12px;}",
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

  var ICON = {
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7-4.6-7-9.5A3.9 3.9 0 0 1 12 7a3.9 3.9 0 0 1 7 3.5C19 15.4 12 20 12 20z"/></svg>',
    heartOn: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5"><path d="M12 20s-7-4.6-7-9.5A3.9 3.9 0 0 1 12 7a3.9 3.9 0 0 1 7 3.5C19 15.4 12 20 12 20z"/></svg>',
    comment: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M21 11.5A7.5 7.5 0 0 1 13.5 19H8l-4 3v-5.2A7.5 7.5 0 0 1 11 5h2.5A7.5 7.5 0 0 1 21 11.5z"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v11"/><path d="M8 7l4-4 4 4"/><path d="M5 13v6h14v-6"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 3h12v18l-6-4.2L6 21z"/></svg>',
    bookOn: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5"><path d="M6 3h12v18l-6-4.2L6 21z"/></svg>',
    down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11"/><path d="M8 11l4 4 4-4"/><path d="M5 20h14"/></svg>',
    mute: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h3l4-4v14l-4-4H4z"/><path d="M16 9l5 6M21 9l-5 6"/></svg>',
    sound: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h3l4-4v14l-4-4H4z"/><path d="M15 8.5a4.5 4.5 0 0 1 0 7"/></svg>'
  };

  function build() {
    if (root) return;
    root = document.createElement("div");
    root.id = "wsf";
    root.hidden = true;
    root.innerHTML =
      '<div id="wsf-top">' +
        '<button id="wsf-close" type="button" aria-label="إغلاق">✕</button>' +
        '<div id="wsf-tabs">' +
          '<button type="button" class="wsf-tab on" id="wsf-tab-you">لك</button>' +
          '<button type="button" class="wsf-tab" id="wsf-tab-fol">متابَعين</button>' +
        '</div>' +
        '<button type="button" id="wsf-explore" aria-label="استكشف"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg></button>' +


      '</div>' +
      '<div id="wsf-scroll" tabindex="0"></div>';
    document.body.appendChild(root);
    scroller = root.querySelector("#wsf-scroll");
    var rail = document.createElement("div");
    rail.className = "wsf-rail";
    rail.innerHTML =
      '<button type="button" class="wsf-act" id="wsf-like" aria-label="إعجاب">' + ICON.heart + '</button>' +
      '<span class="wsf-cnt" id="wsf-like-n"></span>' +
      '<div id="wsf-avwrap"><button type="button" class="wsf-avb" id="wsf-av" aria-label="صاحب الحالة"></button>' +
      '<button type="button" class="wsf-folb" id="wsf-fol" aria-label="متابعة">＋</button></div>' +
      '<span class="wsf-un" id="wsf-un"></span>' +
      '<button type="button" class="wsf-act" id="wsf-cmt" aria-label="تعليقات">' + ICON.comment + '</button>' +
      '<span class="wsf-cnt" id="wsf-cmt-n"></span>' +
      '<button type="button" class="wsf-act" id="wsf-share" aria-label="مشاركة">' + ICON.share + '</button>' +
      '<button type="button" class="wsf-act fav" id="wsf-fav" aria-label="المفضلة">' + ICON.book + '</button>' +
      '<button type="button" class="wsf-act" id="wsf-dl" aria-label="تنزيل">' + ICON.down + '</button>' +
      '<button type="button" class="wsf-act" id="wsf-mute" aria-label="الصوت">' + ICON.mute + '</button>';
    root.appendChild(rail);
    rail.querySelector("#wsf-like").addEventListener("click", toggleLike);
    rail.querySelector("#wsf-av").addEventListener("click", function () {
      var v = list && list[idx];
      if (!v) return;
      if (v.user_id && v.user_id === myId()) { if (window.WirdAccount) window.WirdAccount.open(); return; }
      openAccount(v);
    });
    rail.querySelector("#wsf-fol").addEventListener("click", function () { var v = list && list[idx]; if (v) toggleFollow(v); });
    rail.querySelector("#wsf-cmt").addEventListener("click", openComments);
    rail.querySelector("#wsf-share").addEventListener("click", shareClip);
    rail.querySelector("#wsf-fav").addEventListener("click", toggleFav);

    rail.querySelector("#wsf-dl").addEventListener("click", downloadClip);
    rail.querySelector("#wsf-mute").addEventListener("click", toggleMute);
    root.querySelector("#wsf-close").addEventListener("click", close);
    root.querySelector("#wsf-explore").addEventListener("click", openExplore);
    root.querySelector("#wsf-tab-you").addEventListener("click", function () { setTab("you"); });
    root.querySelector("#wsf-tab-fol").addEventListener("click", function () {
      if (!authToken()) { if (!gate("سجّل دخولك الأول عشان تعمل كده")) { afterSignIn(function () { setTab("fol"); }); return; } }
      setTab("fol");
    });
    scroller.addEventListener("scroll", onScroll, { passive: true });
    root.addEventListener("keydown", onKey);
  }

  function loadCommunity() {
    return sbFetch("/rest/v1/" + CLIP_TABLE + "?select=id,file,poster,title,meta,created_at,user_id,wird_profiles(username,avatar_url)&order=created_at.desc&limit=200")
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (rows) {
        return (rows || []).map(function (c) {
          return {
            id: c.id, file: c.file, url: pubUrl(c.file),
            poster: c.poster, posterUrl: c.poster ? pubUrl(c.poster) : "",
            title: c.title || "حالة من المجتمع", meta: c.meta || "",
            date: c.created_at, community: true,
            user: (c.wird_profiles && c.wird_profiles.username) || "",
            user_id: c.user_id || null,
            avatar: (c.wird_profiles && c.wird_profiles.avatar_url) || null
          };
        });
      })
      .catch(function () { return []; });
  }

  function loadList() {
    if (list) return Promise.resolve(list);
    return Promise.all([
      fetch(FEED_URL, { cache: "no-cache" }).then(function (r) { return r.json(); }).catch(function () { return {}; }),
      loadCommunity()
    ])
      .then(function (res) {
        var d = res[0], community = res[1] || [];
        var now = new Date();
        var todayIso = now.getFullYear() + "-" + ("0" + (now.getMonth() + 1)).slice(-2) + "-" + ("0" + now.getDate()).slice(-2);
        var dated = (d && d.videos ? d.videos : []).filter(function (v) {
          return !v.date || String(v.date).slice(0, 10) <= todayIso;
        });
        list = dated.slice().sort(function (a, b) {
          var oa = (typeof a.order === "number" ? a.order : 0);
          var ob = (typeof b.order === "number" ? b.order : 0);
          if (ob !== oa) return ob - oa;
          return String(b.date).localeCompare(String(a.date));
        });
        list = community.concat(list);
        allList = list;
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
      if (posterOf(v)) vid.dataset.poster = posterOf(v);
      vid.dataset.src = srcOf(v);
      vid.addEventListener("ended", function () {
        if (i < list.length - 1) {
          var nx = i + 1;
          paint(nx);
          scroller.scrollTo({ top: scroller.clientHeight * nx, behavior: "smooth" });
        }
      });
      if (dataSaver()) { vid.preload = "none"; vid.dataset.saver = "1"; }
      s.appendChild(vid);
      var cap = document.createElement("div");
      cap.className = "wsf-cap";
      cap.innerHTML = '<b></b><span></span>';
      s.appendChild(cap);
      frag.appendChild(s);
      slides.push(s); vids.push(vid);
    });
    scroller.appendChild(frag);
    paint(0);
  }

  var LIKE_KEY = "wird.likes.v1";
  function likes() {
    try { return JSON.parse(localStorage.getItem(LIKE_KEY) || "{}"); } catch (e) { return {}; }
  }
  function likeKey(v) { return v ? (v.date || "") + "|" + (v.file || "") : ""; }
  function isLiked(v) { return !!likes()[likeKey(v)]; }
  function toggleLike() {
    if (!gate("سجّل دخولك الأول عشان تعمل كده")) { afterSignIn(toggleLike); return; }
    var v = list && list[idx];
    if (!v) return;
    var all = likes(), k = likeKey(v);
    var wasOn = !!all[k];
    if (wasOn) delete all[k]; else all[k] = Date.now();
    try { localStorage.setItem(LIKE_KEY, JSON.stringify(all)); } catch (e) {}
    (function () {
      var me = myId();
      if (!me || !v.file) return;
      var base = "/rest/v1/wird_likes";
      var req = wasOn
        ? sbFetch(base + "?clip=eq." + encodeURIComponent(v.file) + "&user_id=eq." + me, { method: "DELETE" })
        : sbFetch(base, { method: "POST", body: JSON.stringify({ clip: v.file, user_id: me }) });
      req.catch(function () {});
    })();
    paintLike();
    paintFav();
  }
  /* عدد التعليقات: مرة واحدة لكل فيديو، ومحفوظ في الذاكرة — مش طلب مع كل سحبة */
  var cmCount = {}, cmReq = {}, cmTimer = null;
  function paintCmtCount() {
    var v = list && list[idx];
    var n = root.querySelector("#wsf-cmt-n");
    if (!n || !v) return;
    var key = v.file;
    if (cmCount[key] !== undefined) { n.textContent = cmCount[key] ? String(cmCount[key]) : ""; return; }
    n.textContent = "";
    if (cmTimer) clearTimeout(cmTimer);
    cmTimer = setTimeout(function () { fetchCmtCount(key); }, 350);
  }
  function fetchCmtCount(key) {
    if (cmReq[key]) return;
    cmReq[key] = true;
    sbFetch("/rest/v1/" + CM_TABLE + "?clip=eq." + encodeURIComponent(key) + "&select=id", { method: "HEAD", headers: { Prefer: "count=exact" } })
      .then(function (r) {
        var cr = r.headers.get("content-range") || "";
        var total = parseInt(cr.split("/")[1], 10);
        cmCount[key] = isNaN(total) ? 0 : total;
        if (list && list[idx] && list[idx].file === key) paintCmtCount();
      }).catch(function () { cmCount[key] = 0; });
  }

  function paintLike() {
    var v = list && list[idx];
    var b = root.querySelector("#wsf-like"), n = root.querySelector("#wsf-like-n");
    if (!b) return;
    var on = isLiked(v);
    b.classList.toggle("on", on);
    b.innerHTML = on ? ICON.heartOn : ICON.heart;
    if (n) n.textContent = on ? "1" : "";
  }
  function shareClip() {
    var v = list && list[idx];
    if (!v) return;
    var url = v.url ? v.url : (location.origin + "/status/" + v.file);
    var txt = (v.title ? v.title + "\n" : "") + (v.meta ? "(" + v.meta + ")\n" : "") + url;
    function linkShare() {
      if (navigator.share) { navigator.share({ title: v.title || "حالة وِرد", text: txt, url: url }).catch(function () {}); return; }
      var wa = "https://wa.me/?text=" + encodeURIComponent(txt);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(function () { flash("اتنسخ — الصقه في واتساب"); }).catch(function () { window.open(wa, "_blank"); });
      } else window.open(wa, "_blank");
    }
    fetch(url).then(function (r) {
      if (!r.ok) throw new Error("x");
      return r.blob();
    }).then(function (b) {
      var f = new File([b], (v.file || "wird.mp4"), { type: b.type || "video/mp4" });
      if (navigator.canShare && navigator.canShare({ files: [f] })) {
        navigator.share({ files: [f], text: txt }).catch(function () { linkShare(); });
      } else linkShare();
    }).catch(function () { linkShare(); });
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


  /* ---------- تنزيل: الملف الأصلي زي ما هو، من غير أي طبقة ---------- */
  function downloadClip() {
    var v = list && list[idx];
    if (!v) return;
    var a = document.createElement("a");
    a.href = srcOf(v);
    a.download = v.file;
    a.rel = "noopener";
    document.body.appendChild(a); a.click(); a.remove();
    flash("بننزّل الفيديو الأصلي");
  }

  /* ---------- المفضلة: نفس مفضلة التطبيق ---------- */
  function favId(v) { return "clip:" + (v.file || ""); }
  function ensureInAll(v) {
    try {
      if (typeof ALL === "undefined" || !ALL) return;
      var id = favId(v);
      if (!ALL[id]) ALL[id] = { title: v.title || "حالة وِرد", text: v.text || "", chapter: v.meta || "", repeat: 1, src: v.meta || "" };
    } catch (e) {}
  }
  function favObj(v) {
    return { t: "dua", id: favId(v), meta: { title: v.title || "حالة وِرد", text: v.text || "", chapter: v.meta || "", source: v.meta || "", repeat: 1, src: v.meta || "" } };
  }
  function isFav(v) {
    try {
      if (window.WIRD_FAV && window.WIRD_FAV.has) return !!window.WIRD_FAV.has(favObj(v));
      if (typeof state === "undefined" || !state || !state.favs) return false;
      var id = favId(v);
      return state.favs.some(function (f) { return f && f.id === id; });
    } catch (e) { return false; }
  }
  function toggleFav() {
    if (!gate("سجّل دخولك الأول عشان تعمل كده")) { afterSignIn(toggleFav); return; }
    var v = list && list[idx];
    if (!v) return;
    try {
      if (window.WIRD_FAV && window.WIRD_FAV.toggle) {
        var on = !!window.WIRD_FAV.toggle(favObj(v));
        flash(on ? "اتحفظ في المفضلة" : "اتشال من المفضلة");
        paintFav();
        return;
      }
      flash("المفضلة مش متاحة دلوقتي");
    } catch (e) { flash("مش قادر أحفظ"); }
  }
  function paintFav() {
    var v = list && list[idx];
    var b = root.querySelector("#wsf-fav");
    if (!b) return;
    var on = isFav(v);
    b.classList.toggle("on", on);
    b.innerHTML = on ? ICON.bookOn : ICON.book;
  }

  /* ---------- التعليقات ---------- */
  var SB = "https://hhlcomqjantwreqlepwc.supabase.co";
  var SBK = "sb_publishable_tB4L62FX3e7oUx8qqzzHZA_CWLG8sTv";
  var CM_TABLE = "wird_comments";
  var CLIP_TABLE = "wird_clips";
  var BUCKET = "wird-clips";
  var ADMIN_EMAIL = "aslamahmedgamal123@gmail.com";
  var MAX_BYTES = 40 * 1024 * 1024;
  var MAX_SECS = 60;
  function pubUrl(p) { return SB + "/storage/v1/object/public/" + BUCKET + "/" + p; }
  var avatarStamp = 0;
  function avatarUrl(p) {
    if (!p || !p.avatar_url) return "";
    var u = p.avatar_url.indexOf("http") === 0 ? p.avatar_url : pubUrl(p.avatar_url);
    return avatarStamp ? u + (u.indexOf("?") >= 0 ? "&" : "?") + "v=" + avatarStamp : u;
  }
  function avatarEl(p, size) {
    var sz = size || 28;
    var box = document.createElement("span");
    box.style.cssText = "flex:0 0 auto;width:" + sz + "px;height:" + sz + "px;border-radius:50%;overflow:hidden;" +
      "display:inline-flex;align-items:center;justify-content:center;background:#0e6a5b;color:#fff;" +
      "font-size:" + Math.round(sz * 0.44) + "px;font-weight:700;line-height:1;user-select:none";
    var name = (p && p.username) || "?";
    function letter() { box.textContent = String(name).charAt(0).toUpperCase() || "?"; }
    var u = avatarUrl(p);
    if (u) {
      var img = document.createElement("img");
      img.src = u; img.alt = "";
      img.style.cssText = "width:100%;height:100%;object-fit:cover;display:block";
      img.addEventListener("error", function () { box.innerHTML = ""; letter(); });
      box.appendChild(img);
    } else letter();
    return box;
  }
  function srcOf(v) { return (v && v.url) ? v.url : ("status/" + (v ? v.file : "")); }
  function posterOf(v) { if (!v) return ""; return v.posterUrl || (v.poster ? ("status/" + v.poster) : ""); }
  function isAdmin() { var s = authToken(); return !!(s && s.email && s.email.toLowerCase() === ADMIN_EMAIL); }

  function authToken() {
    try {
      var raw = localStorage.getItem("wird.auth.v1");
      if (!raw) return null;
      var s = JSON.parse(raw);
      return s && s.access_token ? s : null;
    } catch (e) { return null; }
  }
  function askSignIn() {
    try { if (window.WirdAuth && window.WirdAuth.open) window.WirdAuth.open(); } catch (e) {}
  }
  /* الضيف يتفرج بس — أي تفاعل يفتح الدخول وبعد الدخول نكمّل نفس الحركة */
  var pendingAfter = null, pendingTimer = null;
  function afterSignIn(fn) {
    pendingAfter = fn;
    if (pendingTimer) clearInterval(pendingTimer);
    var started = Date.now();
    pendingTimer = setInterval(function () {
      if (authToken()) {
        clearInterval(pendingTimer); pendingTimer = null;
        var f = pendingAfter; pendingAfter = null;
        if (f) setTimeout(f, 400);
      } else if (Date.now() - started > 300000) {
        clearInterval(pendingTimer); pendingTimer = null; pendingAfter = null;
      }
    }, 800);
  }
  function gate(msg) {
    if (authToken()) return true;
    var line = msg || "سجّل دخولك الأول عشان تعمل كده";
    flash(line);
    askSignIn();
    setTimeout(function () { try { if (window.WirdAuth && window.WirdAuth.status) window.WirdAuth.status(line); } catch (e) {} }, 150);
    return false;
  }
  /* توكن سوبابيز بيعيش ساعة، والتطبيق مش بيجدده — فبنقرا صلاحيته من الـ JWT نفسه */
  function jwtExp(t) {
    try {
      var p = String(t).split(".")[1];
      if (!p) return 0;
      p = p.replace(/-/g, "+").replace(/_/g, "/");
      while (p.length % 4) p += "=";
      var j = JSON.parse(atob(p));
      return (j && j.exp) ? j.exp : 0;
    } catch (e) { return 0; }
  }
  function tokenFresh() {
    var s = authToken();
    if (!s || !s.access_token) return false;
    var exp = s.expires_at || jwtExp(s.access_token);
    if (!exp) return true;
    return (exp * 1000) > (Date.now() + 60000);
  }
  var refreshing = null;
  function refreshSession() {
    var s = authToken();
    if (!s || !s.refresh_token) return Promise.resolve(false);
    if (refreshing) return refreshing;
    refreshing = fetch(SB + "/auth/v1/token?grant_type=refresh_token", {
      method: "POST",
      headers: { apikey: SBK, "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: s.refresh_token })
    })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) {
        if (!d || !d.access_token) return false;
        var next = {
          access_token: d.access_token,
          refresh_token: d.refresh_token || s.refresh_token,
          email: (d.user && d.user.email) || s.email || "",
          id: (d.user && d.user.id) || s.id || ""
        };
        try { localStorage.setItem("wird.auth.v1", JSON.stringify(next)); } catch (e) {}
        try { if (window.WirdAuth && window.WirdAuth.light) window.WirdAuth.light(); } catch (e) {}
        return true;
      })
      .catch(function () { return false; })
      .then(function (ok) { refreshing = null; return ok; });
    return refreshing;
  }
  function ensureSession() {
    if (!authToken()) return Promise.resolve(false);
    if (tokenFresh()) return Promise.resolve(true);
    return refreshSession().then(function (ok) { return ok || tokenFresh(); });
  }
  function sbFetch(path, opts) {
    var sess = authToken();
    var tok = (sess && sess.access_token) ? sess.access_token : SBK;
    function build(t) {
      var h = { apikey: SBK, "Content-Type": "application/json", Authorization: "Bearer " + t };
      var o = opts ? Object.assign({}, opts) : {};
      if (o.headers) Object.assign(h, o.headers);
      o.headers = h;
      return o;
    }
    var m = String((opts && opts.method) || "GET").toUpperCase();
    return fetch(SB + path, build(tok)).then(function (r) {
      /* القرايات بس هي اللي بترجع للمفتاح العام لو الجلسة قديمة — الكتابة لأ */
      if (r.status === 401 && tok !== SBK && (m === "GET" || m === "HEAD")) return fetch(SB + path, build(SBK));
      return r;
    });
  }

  function openComments() {
    if (!gate("سجّل دخولك الأول عشان تعمل كده")) { afterSignIn(openComments); return; }
    var v = list && list[idx];
    if (!v) return;
    var old = document.getElementById("wsf-cm");
    if (old) old.remove();
    var sess = authToken();
    var sheet = document.createElement("div");
    sheet.id = "wsf-cm";
    sheet.style.cssText = "position:fixed;inset:0;z-index:10002;background:rgba(4,10,8,.55);display:flex;align-items:flex-end";
    sheet.innerHTML =
      '<div style="width:100%;max-height:74vh;background:var(--surface,#fffdf7);color:var(--text,#1d2a24);' +
      'border-radius:22px 22px 0 0;display:flex;flex-direction:column;padding:14px 14px calc(env(safe-area-inset-bottom,0px) + 12px)">' +
      '<div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">' +
      '<b style="flex:1;font-size:15px">التعليقات</b>' +
      '<button id="wsf-cm-x" type="button" style="width:34px;height:34px;border-radius:50%;border:1px solid var(--line,#e4ddcd);background:transparent;font-size:15px;cursor:pointer">✕</button></div>' +
      '<div id="wsf-cm-list" style="flex:1;min-height:80px;overflow:auto;font-size:13.5px;line-height:1.8"></div>' +
      '<div style="display:flex;gap:8px;margin-top:10px">' +
      '<input id="wsf-cm-in" type="text" placeholder="اكتب تعليقك…" style="flex:1;border:1px solid var(--line,#e4ddcd);' +
      'border-radius:12px;padding:11px 12px;font:inherit;font-size:13.5px;background:var(--bg,#faf7f0);color:inherit">' +
      '<button id="wsf-cm-send" type="button" style="border:0;border-radius:12px;padding:11px 16px;background:var(--accent,#0e6a5b);' +
      'color:#fff;font:inherit;font-size:13.5px;font-weight:700;cursor:pointer">إرسال</button></div>' +
      '</div>';
    document.body.appendChild(sheet);
    sheet.addEventListener("click", function (e) { if (e.target === sheet) sheet.remove(); });
    sheet.querySelector("#wsf-cm-x").addEventListener("click", function () { sheet.remove(); });
    var box = sheet.querySelector("#wsf-cm-list");
    var inp = sheet.querySelector("#wsf-cm-in");
    var sendBtn = sheet.querySelector("#wsf-cm-send");
    if (!authToken()) {
      /* مفيش جلسة خالص — ساعتها بس بنعرض الدخول بدل الإرسال */
      inp.disabled = true;
      inp.placeholder = "سجّل دخولك الأول عشان تكتب تعليق";
      sendBtn.textContent = "دخول";
      sendBtn.addEventListener("click", askSignIn);
    } else {
      /* فيه جلسة: لو التوكن قديم بنجدده في الخلفية قبل ما يكتب */
      try { ensureSession(); } catch (e) {}
      sendBtn.addEventListener("click", function () {
        var txt = (inp.value || "").trim();
        if (!txt) return;
        sendComment(v, txt, box, sheet);
      });
    }
    loadComments(v, box);
  }

  var pinCache = {};
  function loadComments(v, box) {
    box.textContent = "بنجيب التعليقات…";
    sbFetch("/rest/v1/wird_pins?clip=eq." + encodeURIComponent(v.file) + "&select=comment_id")
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (rows) { pinCache[v.file] = (rows && rows[0] && rows[0].comment_id) || null; })
      .catch(function () { pinCache[v.file] = null; });
    sbFetch("/rest/v1/" + CM_TABLE + "?clip=eq." + encodeURIComponent(v.file) + "&select=id,body,user_id,created_at,wird_profiles(username,avatar_url)&order=created_at.asc")
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (rows) {
        if (!rows.length) { box.innerHTML = '<p style="opacity:.7">مفيش تعليقات لسه. كن أول واحد.</p>'; return; }
        box.innerHTML = "";
        var pin = pinCache[v.file];
        var pinned = rows.filter(function (c) { return pin && String(c.id) === String(pin); })[0];
        if (pinned) box.appendChild(commentRow(pinned, box, v, true));
        rows.forEach(function (c) {
          if (badComment(c.body)) return;
          if (pinned && String(c.id) === String(pinned.id)) return;
          box.appendChild(commentRow(c, box, v));
        });
        box.scrollTop = box.scrollHeight;
      })
      .catch(function () { box.innerHTML = '<p style="opacity:.75">التعليقات مش متاحة دلوقتي.</p>'; });
  }

  function commentRow(c, box, v, isPinned) {
    var row = document.createElement("div");
    row.style.cssText = "display:flex;gap:8px;align-items:flex-start;padding:7px 0;border-bottom:1px solid var(--line,#eee)";
    row.appendChild(avatarEl(c.wird_profiles, 26));
    var who = document.createElement("b");
    who.style.cssText = "flex:0 0 auto;font-size:12.5px;color:var(--accent,#0e6a5b)";
    who.textContent = ((c.wird_profiles && c.wird_profiles.username) || c.author || "مستخدم") + ":";
    var body = document.createElement("span");
    body.style.flex = "1";
    body.textContent = c.body;
    row.appendChild(who); row.appendChild(body);
    var sess = authToken();
    var owner = !!(sess && v && v.user_id && sess.id === v.user_id);
    if (sess && (owner || isAdmin())) {
      var pinBtn = document.createElement("button");
      pinBtn.type = "button";
      pinBtn.textContent = isPinned ? "إلغاء التثبيت" : "تثبيت";
      pinBtn.style.cssText = "flex:0 0 auto;border:0;background:transparent;color:var(--accent,#0e6a5b);font-size:11.5px;cursor:pointer;opacity:.85";
      pinBtn.addEventListener("click", function () {
        if (isPinned) {
          sbFetch("/rest/v1/wird_pins?clip=eq." + encodeURIComponent(v.file), { method: "DELETE" })
            .then(function () { flash("اتشال التثبيت"); loadComments(v, box); });
        } else {
          sbFetch("/rest/v1/wird_pins", { method: "POST", headers: { Prefer: "resolution=merge-duplicates" }, body: JSON.stringify({ clip: v.file, comment_id: c.id, by_user: sess.id }) })
            .then(function (r) { flash(r.ok ? "اتثبّت" : "مش قادر أثبّته"); loadComments(v, box); });
        }
      });
      row.appendChild(pinBtn);
    }
    if (sess && ((sess.id && c.user_id === sess.id) || isAdmin())) {
      var del = document.createElement("button");
      del.type = "button"; del.textContent = "حذف";
      del.style.cssText = "flex:0 0 auto;border:0;background:transparent;color:#b33;font-size:12px;cursor:pointer";
      del.addEventListener("click", function () {
        sbFetch("/rest/v1/" + CM_TABLE + "?id=eq." + encodeURIComponent(c.id), { method: "DELETE" })
          .then(function (r) { if (r.ok) row.remove(); });
      });
      row.appendChild(del);
    }
    return row;
  }

  function sendComment(v, txt, box, sheet) {
    if (!authToken()) { askSignIn(); return; }
    /* الاسم بيتكتب من الجلسة على السيرفر — مش من المتصفح */
    var payload = { clip: v.file, body: txt };
    ensureSession()
      .then(function () {
        return sbFetch("/rest/v1/" + CM_TABLE, { method: "POST", headers: { Prefer: "return=representation" },
          body: JSON.stringify(payload) });
      })
      .then(function (r) {
        if (!r.ok) throw new Error(String(r.status));
        return r.json();
      })
      .then(function () {
        sheet.querySelector("#wsf-cm-in").value = "";
        delete cmCount[v.file];
        loadComments(v, box);
        paintCmtCount();
      })
      .catch(function (e) {
        /* فشل الإرسال مش معناه إنه مش داخل — بنقول الغلط الحقيقي بدل صفحة الدخول */
        var code = String((e && e.message) || "").replace("http ", "");
        flash("مش قادر أضيف التعليق — جرّب تاني");
        var note = document.getElementById("wsf-cm-err");
        if (!note) {
          note = document.createElement("div");
          note.id = "wsf-cm-err";
          note.style.cssText = "font-size:11.5px;color:#b3261e;padding:6px 2px 0";
          box.parentNode.appendChild(note);
        }
        note.textContent = "فشل الإرسال" + (code && code !== "undefined" ? " (" + code + ")" : "");
      });
  }

  /* ---------- صاحب الحالة: صورة + متابعة + اسم ---------- */
  var APP_NAME = "وِرد";
  function esc(t) {
    return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }
  function authorOf(v) {
    if (!v) return { id: null, name: APP_NAME, avatar: null };
    return { id: v.user_id || null, name: v.user || APP_NAME, avatar: v.avatar || null };
  }
  function myId() { var s = authToken(); return s && s.id ? s.id : null; }
  var myFollows = null, folLoading = null;
  function loadFollows() {
    var me = myId();
    if (!me) return Promise.resolve({});
    if (myFollows) return Promise.resolve(myFollows);
    if (folLoading) return folLoading;
    folLoading = sbFetch("/rest/v1/wird_follows?follower_id=eq." + me + "&select=followee_id")
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (rows) {
        var m = {};
        (rows || []).forEach(function (x) { m[x.followee_id] = 1; });
        myFollows = m; folLoading = null; return m;
      }).catch(function () { folLoading = null; return myFollows || {}; });
    return folLoading;
  }
  function following(uid) { return !!(uid && myFollows && myFollows[uid]); }
  function paintAuthor() {
    var v = list && list[idx];
    var a = authorOf(v);
    var av = root.querySelector("#wsf-av"), fb = root.querySelector("#wsf-fol"), un = root.querySelector("#wsf-un");
    if (!av || !fb || !un) return;
    av.innerHTML = a.avatar ? '<img src="' + pubUrl(a.avatar) + '" alt="">' : esc((a.name || "و").slice(0, 1));
    un.textContent = a.name;
    var me = myId();
    if (!a.id || a.id === me) { fb.style.display = "none"; return; }
    fb.style.display = "flex";
    loadFollows().then(function () {
      if (!list || !list[idx] || authorOf(list[idx]).id !== a.id) return;
      var on = following(a.id);
      fb.style.display = on ? "none" : "flex";
      fb.textContent = "＋";
    });
  }
  function toggleFollow(v, done) {
    if (!gate("سجّل دخولك الأول عشان تعمل كده")) { afterSignIn(function () { toggleFollow(v, done); }); return; }
    var a = authorOf(v), me = myId();
    if (!a.id || !me || a.id === me) return;
    loadFollows().then(function () {
      var on = following(a.id);
      var url = "/rest/v1/wird_follows" + (on ? "?follower_id=eq." + me + "&followee_id=eq." + a.id : "");
      var opts = on ? { method: "DELETE" } : { method: "POST", body: JSON.stringify({ follower_id: me, followee_id: a.id }) };
      sbFetch(url, opts).then(function (r) {
        if (!r.ok && r.status !== 409) { flash("مش قادر أعمل كده — جرّب تاني"); return; }
        myFollows = myFollows || {};
        if (on) delete myFollows[a.id]; else myFollows[a.id] = 1;
        flash(on ? "اتشالت المتابعة" : "بقيت متابع " + a.name);
        paintAuthor();
        if (done) done();
      }).catch(function () { flash("مش قادر أعمل كده — جرّب تاني"); });
    });
  }
  function openAccount(v) {
    var a = authorOf(v);
    var old = document.getElementById("wsf-acc");
    if (old) old.remove();
    var page = document.createElement("div");
    page.id = "wsf-acc";
    page.style.cssText = "position:fixed;inset:0;z-index:10004;background:var(--bg,#faf7f0);color:var(--text,#1d2a24);display:flex;flex-direction:column;overflow:auto;direction:rtl";
    page.innerHTML =
      '<div style="display:flex;align-items:center;padding:12px 14px 4px">' +
        '<button id="wsf-acc-x" type="button" aria-label="إغلاق" style="border:0;background:transparent;font-size:20px;cursor:pointer;color:inherit;padding:6px">✕</button>' +
        '<b style="flex:1;text-align:center;font-size:15px;margin-inline-end:32px">حساب</b></div>' +
      '<div style="display:flex;flex-direction:column;align-items:center;padding:6px 16px 16px">' +
        '<div id="wsf-acc-av" style="width:86px;height:86px;border-radius:50%;overflow:hidden;background:#0e6a5b;color:#fff;display:flex;align-items:center;justify-content:center;font:700 30px system-ui"></div>' +
        '<b style="font-size:17px;margin-top:10px">' + esc(a.name) + '</b>' +
        '<span id="wsf-acc-f" style="font-size:12.5px;opacity:.7;margin-top:4px">…</span>' +
        '<button id="wsf-acc-fol" type="button" style="margin-top:12px;border:0;border-radius:12px;padding:10px 28px;background:var(--accent,#0e6a5b);color:#fff;font:inherit;font-weight:700;cursor:pointer;display:none">متابعة</button>' +
      '</div>' +
      '<div id="wsf-acc-grid" style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:0 4px 40px"></div>';
    document.body.appendChild(page);
    page.querySelector("#wsf-acc-x").addEventListener("click", function () { page.remove(); });
    var avBox = page.querySelector("#wsf-acc-av");
    avBox.innerHTML = a.avatar ? '<img src="' + pubUrl(a.avatar) + '" alt="" style="width:100%;height:100%;object-fit:cover">' : esc((a.name || "و").slice(0, 1));
    var fEl = page.querySelector("#wsf-acc-f"), folBtn = page.querySelector("#wsf-acc-fol");
    function paintFolBtn() {
      var me = myId();
      if (!a.id || a.id === me) { folBtn.style.display = "none"; return; }
      folBtn.style.display = "block";
      var on = following(a.id);
      folBtn.textContent = on ? "متابَع ✓" : "متابعة";
      folBtn.style.background = on ? "transparent" : "var(--accent,#0e6a5b)";
      folBtn.style.color = on ? "inherit" : "#fff";
      folBtn.style.border = on ? "1px solid var(--line,#e4ddcd)" : "0";
    }
    folBtn.addEventListener("click", function () {
      toggleFollow(v, function () { paintFolBtn(); loadCount(); });
    });
    function loadCount() {
      if (!a.id) { fEl.textContent = ""; return; }
      sbFetch("/rest/v1/wird_follows?followee_id=eq." + a.id + "&select=follower_id", { method: "HEAD", headers: { Prefer: "count=exact" } })
        .then(function (r) {
          var cr = r.headers.get("content-range") || "";
          var n = parseInt(cr.split("/")[1], 10);
          fEl.textContent = isNaN(n) ? "" : (n === 1 ? "متابع واحد" : n + " متابع");
        }).catch(function () { fEl.textContent = ""; });
    }
    loadCount();
    loadFollows().then(paintFolBtn);
    var grid = page.querySelector("#wsf-acc-grid");
    var items = (list || []).filter(function (x) {
      return a.id ? x.user_id === a.id : !x.user_id;
    });
    if (!items.length) {
      var e = document.createElement("div");
      e.style.cssText = "grid-column:1/-1;text-align:center;opacity:.6;font-size:13px;padding:26px 0";
      e.textContent = "مفيش حالات هنا لسه.";
      grid.appendChild(e);
    }
    items.slice(0, 60).forEach(function (x) {
      var b = document.createElement("button");
      b.type = "button";
      b.style.cssText = "position:relative;aspect-ratio:9/16;border:0;padding:0;border-radius:8px;overflow:hidden;background:#0b1a15;cursor:pointer";
      var po = posterOf(x);
      b.innerHTML = po ? '<img src="' + po + '" alt="" style="width:100%;height:100%;object-fit:cover" loading="lazy">'
        : '<span style="color:#f4efe2;font-size:22px">▶</span>';
      b.addEventListener("click", function () {
        page.remove();
        var i = list.indexOf(x);
        if (i >= 0) { paint(i); scroller.scrollTo({ top: scroller.clientHeight * i, behavior: "auto" }); }
      });
      grid.appendChild(b);
    });
  }

  var BAD_WORDS = ["كس", "شرموط", "عاهر", "خول", "متناك", "عرص", "قذر", "حيوان", "غبي", "حقير", "يلعن", "لعنة", "خرا", "زبالة", "سافل", "كلب", "حقيرة", "تافه"];
  function badComment(t) {
    var x = String(t || "").toLowerCase();
    for (var i = 0; i < BAD_WORDS.length; i++) { if (x.indexOf(BAD_WORDS[i]) >= 0) return true; }
    return false;
  }
  var SEEN_CLIPS = "wird.seenclips.v1";
  function seenMap() { try { return JSON.parse(localStorage.getItem(SEEN_CLIPS) || "{}"); } catch (e) { return {}; } }
  function markSeen(file) {
    if (!file) return;
    var m = seenMap();
    if (m[file]) return;
    m[file] = Date.now();
    try { localStorage.setItem(SEEN_CLIPS, JSON.stringify(m)); } catch (e) {}
  }
  function dataSaver() { try { return localStorage.getItem("wird.saver.v1") === "1"; } catch (e) { return false; } }
  function setSaver(on) { try { localStorage.setItem("wird.saver.v1", on ? "1" : "0"); } catch (e) {} }

  function openClipMenu(v) {
    var old = document.getElementById("wsf-cmenu");
    if (old) old.remove();
    var a = authorOf(v);
    var sheet = document.createElement("div");
    sheet.id = "wsf-cmenu";
    sheet.style.cssText = "position:fixed;inset:0;z-index:10006;background:rgba(4,10,8,.5);display:flex;align-items:flex-end";
    sheet.innerHTML = '<div style="width:100%;background:var(--surface,#fffdf7);color:var(--text,#1d2a24);border-radius:20px 20px 0 0;padding:14px 14px calc(env(safe-area-inset-bottom,0px) + 16px);direction:rtl">' +
      '<button type="button" id="wsf-cm-rep" style="width:100%;text-align:start;border:0;background:transparent;color:inherit;font:inherit;font-size:14px;padding:14px 6px;cursor:pointer">إبلاغ عن الحالة</button>' +
      (a.id && a.id !== myId() ? '<button type="button" id="wsf-cm-blk" style="width:100%;text-align:start;border:0;background:transparent;color:#b3261e;font:inherit;font-size:14px;padding:14px 6px;cursor:pointer">حظر ' + esc(a.name) + '</button>' : '') +
      '<button type="button" id="wsf-cm-saver" style="width:100%;text-align:start;border:0;background:transparent;color:inherit;font:inherit;font-size:14px;padding:14px 6px;cursor:pointer">' + (dataSaver() ? "الجودة: توفير البيانات ✓" : "الجودة: عالية — دوس لتوفير البيانات") + '</button>' +
      '<button type="button" id="wsf-cm-cancel" style="width:100%;text-align:center;border:0;background:transparent;color:inherit;opacity:.65;font:inherit;font-size:13.5px;padding:14px 6px;cursor:pointer">إلغاء</button></div>';
    document.body.appendChild(sheet);
    sheet.addEventListener("click", function (e) { if (e.target === sheet) sheet.remove(); });
    sheet.querySelector("#wsf-cm-cancel").addEventListener("click", function () { sheet.remove(); });
    sheet.querySelector("#wsf-cm-saver").addEventListener("click", function () {
      setSaver(!dataSaver());
      flash(dataSaver() ? "توفير البيانات شغال" : "الجودة العالية شغالة");
      sheet.remove();
      list = null;
      loadList().then(function () { render(); paint(0); });
    });
    sheet.querySelector("#wsf-cm-rep").addEventListener("click", function () {
      if (!gate("سجّل دخولك الأول عشان تعمل كده")) { sheet.remove(); afterSignIn(function () { openClipMenu(v); }); return; }
      var s2 = authToken();
      sbFetch("/rest/v1/wird_reports", { method: "POST", body: JSON.stringify({ clip: v.file, reporter: s2.id, reason: "بلاغ من التطبيق" }) })
        .then(function (r) { flash(r.ok ? "وصلنا البلاغ — شكرًا" : "مش قادر أبعت البلاغ"); }).catch(function () { flash("مش قادر أبعت البلاغ"); });
      sheet.remove();
    });
    var blk = sheet.querySelector("#wsf-cm-blk");
    if (blk) blk.addEventListener("click", function () {
      var s2 = authToken();
      if (!s2 || !s2.id) { sheet.remove(); askSignIn(); return; }
      sbFetch("/rest/v1/wird_blocks", { method: "POST", body: JSON.stringify({ blocker: s2.id, blocked: a.id }) })
        .then(function (r) {
          flash(r.ok || r.status === 409 ? "اتحظر — مش هيظهر لك تاني" : "مش قادر أحظره");
          blockedSet[a.id] = 1;
          if (allList) { list = allList.filter(function (x) { return !blockedSet[x.user_id]; }); render(); paint(0); }
        }).catch(function () { flash("مش قادر أحظره"); });
      sheet.remove();
    });
  }
  var blockedSet = {};
  function loadBlocks() {
    var me = myId();
    if (!me) return Promise.resolve();
    return sbFetch("/rest/v1/wird_blocks?blocker=eq." + me + "&select=blocked")
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (rows) { (rows || []).forEach(function (x) { blockedSet[x.blocked] = 1; }); })
      .catch(function () {});
  }

  var SEEN_KEY = "wird.notif.seen.v1";
  function checkNotifs() {
    var me = myId();
    if (!me) return;
    var seen = "";
    try { seen = localStorage.getItem(SEEN_KEY) || ""; } catch (e) {}
    var since = seen || new Date(Date.now() - 30 * 864e5).toISOString();
    var files = (list || []).filter(function (x) { return x.user_id === me; }).map(function (x) { return x.file; });
    var jobs = [ headCount("/rest/v1/wird_follows?followee_id=eq." + me + "&created_at=gt." + encodeURIComponent(since) + "&select=follower_id") ];
    if (files.length) {
      var q = files.map(function (f) { return encodeURIComponent(f); }).join(",");
      jobs.push(headCount("/rest/v1/wird_likes?clip=in.(" + q + ")&created_at=gt." + encodeURIComponent(since) + "&select=clip"));
      jobs.push(headCount("/rest/v1/wird_comments?clip=in.(" + q + ")&created_at=gt." + encodeURIComponent(since) + "&select=id"));
    } else { jobs.push(Promise.resolve(0)); jobs.push(Promise.resolve(0)); }
    Promise.all(jobs).then(function (n) {
      var total = (n[0] || 0) + (n[1] || 0) + (n[2] || 0);
      try { localStorage.setItem(SEEN_KEY, new Date().toISOString()); } catch (e) {}
      if (total > 0) {
        flash("عندك " + total + " تفاعل جديد");
        var btn = document.getElementById("wa-btn");
        if (btn && !btn.querySelector("#wa-dot")) {
          var d = document.createElement("span");
          d.id = "wa-dot";
          d.textContent = total > 9 ? "9+" : String(total);
          d.style.cssText = "position:absolute;top:-4px;inset-inline-end:-4px;min-width:16px;height:16px;border-radius:999px;background:#ff2d55;color:#fff;font-size:10px;font-weight:700;display:flex;align-items:center;justify-content:center;padding:0 4px";
          btn.style.position = "relative";
          btn.appendChild(d);
        }
      }
    }).catch(function () {});
  }

  var DDB = "wird-drafts", DSTORE = "drafts";
  function dOpen() {
    return new Promise(function (res, rej) {
      var r = indexedDB.open(DDB, 1);
      r.onupgradeneeded = function () { try { r.result.createObjectStore(DSTORE); } catch (e) {} };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
  }
  function draftSave(blob, name) {
    return dOpen().then(function (db) {
      return new Promise(function (res) {
        var tx = db.transaction(DSTORE, "readwrite");
        tx.objectStore(DSTORE).put({ blob: blob, name: name, at: Date.now() }, "current");
        tx.oncomplete = function () { res(true); };
        tx.onerror = function () { res(false); };
      });
    }).catch(function () { return false; });
  }
  function draftGet() {
    return dOpen().then(function (db) {
      return new Promise(function (res) {
        var tx = db.transaction(DSTORE, "readonly");
        var q = tx.objectStore(DSTORE).get("current");
        q.onsuccess = function () { res(q.result || null); };
        q.onerror = function () { res(null); };
      });
    }).catch(function () { return null; });
  }
  function draftClear() {
    return dOpen().then(function (db) {
      return new Promise(function (res) { var tx = db.transaction(DSTORE, "readwrite"); tx.objectStore(DSTORE).delete("current"); tx.oncomplete = function () { res(true); }; tx.onerror = function () { res(false); }; });
    }).catch(function () { return false; });
  }
  function showDraftRow() {
    draftGet().then(function (d) {
      if (!d || !d.blob) return;
      if (document.getElementById("wsf-draft")) return;
      var box = document.createElement("div");
      box.id = "wsf-draft";
      box.style.cssText = "position:absolute;inset-inline:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 92px);z-index:5;display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;background:rgba(7,16,13,.82);color:#f4efe2;font-size:12.5px;direction:rtl";
      box.innerHTML = '<span style="flex:1">عندك مسودة رفع محفوظة</span>';
      var go = document.createElement("button");
      go.type = "button"; go.textContent = "كمّل";
      go.style.cssText = "border:0;border-radius:10px;padding:7px 14px;background:#0e6a5b;color:#fff;font:inherit;font-weight:700;cursor:pointer";
      go.addEventListener("click", function () {
        var f = new File([d.blob], d.name || "draft.mp4", { type: d.blob.type || "video/mp4" });
        box.remove();
        flash("بنرفع المسودة…");
        uploadVideo(f, 0).then(function () { draftClear(); });
      });
      var del = document.createElement("button");
      del.type = "button"; del.textContent = "امسح";
      del.style.cssText = "border:0;background:transparent;color:#f4efe2;opacity:.7;font:inherit;font-size:12px;cursor:pointer";
      del.addEventListener("click", function () { draftClear(); box.remove(); });
      box.appendChild(go); box.appendChild(del);
      root.appendChild(box);
    });
  }

  var FIRST_KEY = "wird.firstrun.v1";
  function maybeFirstRun() {
    try { if (localStorage.getItem(FIRST_KEY)) return; } catch (e) { return; }
    if (document.getElementById("wsf-first")) return;
    var p = document.createElement("div");
    p.id = "wsf-first";
    p.style.cssText = "position:fixed;inset:0;z-index:10008;background:var(--bg,#faf7f0);color:var(--text,#1d2a24);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:26px;direction:rtl;text-align:center;overflow:auto";
    var steps = [
      ["١", "اتفرج على الحالات", "اسحب لفوق للفيديو اللي بعده، ودوس على القلب لو عجبك."],
      ["٢", "احفظ اللي يعجبك", "المفضلة والتعليقات محفوظة مع حسابك على أي جهاز."],
      ["٣", "ارفع حالتك", "صوّر فيديو من التطبيق أو اختار من المعرض، وإحنا بنحط شعار وِرد عليه."]
    ];
    p.innerHTML = '<div style="font-size:22px;font-weight:800;margin-bottom:18px">أهلاً في تيك وِرد</div>' +
      steps.map(function (x) {
        return '<div style="display:flex;gap:12px;align-items:flex-start;max-width:340px;margin-bottom:16px;text-align:start">' +
          '<span style="flex:0 0 auto;width:26px;height:26px;border-radius:50%;background:#0e6a5b;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px">' + x[0] + '</span>' +
          '<div><b style="display:block;font-size:14px">' + x[1] + '</b><span style="font-size:12.5px;opacity:.72;line-height:1.8">' + x[2] + '</span></div></div>';
      }).join('') +
      '<button id="wsf-first-ok" type="button" style="margin-top:10px;border:0;border-radius:14px;padding:13px 40px;background:#0e6a5b;color:#fff;font:inherit;font-weight:800;font-size:15px;cursor:pointer">يلا بينا</button>';
    document.body.appendChild(p);
    p.querySelector("#wsf-first-ok").addEventListener("click", function () {
      try { localStorage.setItem(FIRST_KEY, "1"); } catch (e) {}
      p.remove();
    });
  }

  function openExplore() {
    var old = document.getElementById("wsf-exp");
    if (old) old.remove();
    var page = document.createElement("div");
    page.id = "wsf-exp";
    page.style.cssText = "position:fixed;inset:0;z-index:10004;background:var(--bg,#faf7f0);color:var(--text,#1d2a24);display:flex;flex-direction:column;overflow:auto;direction:rtl";
    page.innerHTML =
      '<div style="display:flex;align-items:center;padding:12px 14px 2px">' +
        '<button id="wsf-exp-x" type="button" aria-label="إغلاق" style="border:0;background:transparent;font-size:20px;cursor:pointer;color:inherit;padding:6px">✕</button>' +
        '<b style="flex:1;text-align:center;font-size:15px;margin-inline-end:32px">استكشف</b></div>' +
      '<div style="text-align:center;font-size:12.5px;opacity:.65;padding:0 16px 12px">الأكتر تفاعل في آخر أسبوع</div>' +
      '<div id="wsf-exp-grid" style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:0 4px 40px"></div>';
    document.body.appendChild(page);
    page.querySelector("#wsf-exp-x").addEventListener("click", function () { page.remove(); });
    var grid = page.querySelector("#wsf-exp-grid");
    var since = new Date(Date.now() - 7 * 864e5).toISOString();
    Promise.all([
      sbFetch("/rest/v1/wird_views?created_at=gte." + since + "&select=clip&limit=2000").then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; }),
      sbFetch("/rest/v1/wird_likes?created_at=gte." + since + "&select=clip&limit=2000").then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; })
    ]).then(function (res) {
      var sc = {};
      (res[0] || []).forEach(function (x) { sc[x.clip] = (sc[x.clip] || 0) + 1; });
      (res[1] || []).forEach(function (x) { sc[x.clip] = (sc[x.clip] || 0) + 3; });
      var ranked = (list || []).slice().sort(function (a, b) { return (sc[b.file] || 0) - (sc[a.file] || 0); }).slice(0, 12);
      grid.innerHTML = "";
      ranked.forEach(function (x) {
        var b = document.createElement("button");
        b.type = "button";
        b.style.cssText = "position:relative;aspect-ratio:9/16;border:0;padding:0;border-radius:8px;overflow:hidden;background:#0b1a15;cursor:pointer";
        var po = posterOf(x);
        b.innerHTML = (po ? '<img src="' + po + '" alt="" style="width:100%;height:100%;object-fit:cover" loading="lazy">' : '<span style="color:#f4efe2;font-size:22px">▶</span>') +
          '<span style="position:absolute;bottom:4px;inset-inline-start:6px;color:#fff;font-size:11px;font-weight:700;text-shadow:0 1px 3px #000">' + (sc[x.file] || 0) + '</span>';
        b.addEventListener("click", function () {
          page.remove();
          var i = list.indexOf(x);
          if (i >= 0) { paint(i); scroller.scrollTo({ top: scroller.clientHeight * i, behavior: "auto" }); }
        });
        grid.appendChild(b);
      });
    });
  }

  var tagFilter = "";
  var VIEW_KEY = "wird.viewer.v1";
  function viewerId() {
    try {
      var v = localStorage.getItem(VIEW_KEY);
      if (!v) { v = "v" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); localStorage.setItem(VIEW_KEY, v); }
      return v;
    } catch (e) { return "v0"; }
  }
  var vCount = {}, vSeen = {};
  function paintCaption() {
    var v = list && list[idx];
    if (!v) return;
    var s = slides[idx];
    if (!s) return;
    var cap = s.querySelector(".wsf-cap");
    if (!cap) return;
    var b = cap.querySelector("b"), sp = cap.querySelector("span");
    var title = v.title || "";
    if (b) b.textContent = title;
    if (!sp) return;
    sp.innerHTML = "";
    var tags = (title + " " + (v.meta || "")).match(/#[\u0600-\u06FF\w_]+/g) || [];
    var seen = {};
    tags.forEach(function (t) {
      if (seen[t]) return;
      seen[t] = 1;
      var a = document.createElement("a");
      a.className = "wsf-tag";
      a.textContent = t;
      a.addEventListener("click", function (e) { e.stopPropagation(); setTag(t); });
      sp.appendChild(a);
    });
    var also = document.getElementById("wsf-also");
    if (also) also.remove();
    if (list && list.length > 6) {
      var strip = document.createElement("div");
      strip.id = "wsf-also";
      strip.style.cssText = "position:absolute;inset-inline-start:0;inset-inline-end:66px;bottom:calc(env(safe-area-inset-bottom,0px) + 176px);z-index:4;display:flex;align-items:center;gap:6px;padding:0 12px;direction:rtl;pointer-events:auto;overflow:hidden";
      var lbl = document.createElement("span");
      lbl.textContent = "شافوا كمان";
      lbl.style.cssText = "flex:0 0 auto;color:#f4efe2;font-size:11px;opacity:.75;text-shadow:0 1px 3px #000";
      strip.appendChild(lbl);
      var others = list.filter(function (x, i) { return i !== idx && posterOf(x); }).slice(0, 4);
      others.forEach(function (x) {
        var b = document.createElement("button");
        b.type = "button";
        b.style.cssText = "flex:0 0 auto;width:38px;height:56px;border:1px solid rgba(244,239,226,.35);border-radius:6px;overflow:hidden;padding:0;background:#0b1a15;cursor:pointer";
        b.innerHTML = '<img src="' + posterOf(x) + '" alt="" style="width:100%;height:100%;object-fit:cover" loading="lazy">';
        b.addEventListener("click", function (e) {
          e.stopPropagation();
          var i2 = list.indexOf(x);
          if (i2 >= 0) { paint(i2); scroller.scrollTo({ top: scroller.clientHeight * i2, behavior: "smooth" }); }
        });
        strip.appendChild(b);
      });
      if (root) root.appendChild(strip);
    }
    var n = vCount[v.file];
    var mt = document.createElement("span");
    mt.className = "wsf-meta";
    mt.style.cssText = "font-size:11.5px;opacity:.7";
    mt.textContent = n === undefined ? "" : (n === 1 ? "مشاهدة واحدة" : n + " مشاهدة");
    sp.appendChild(mt);
    var dots = document.createElement("button");
    dots.type = "button";
    dots.textContent = "\u22ef";
    dots.setAttribute("aria-label", "خيارات");
    dots.style.cssText = "pointer-events:auto;border:0;background:transparent;color:#f4efe2;font-size:18px;line-height:1;opacity:.8;cursor:pointer;padding:0 4px";
    dots.addEventListener("click", function (e) { e.stopPropagation(); openClipMenu(v); });
    sp.appendChild(dots);
    if (n === undefined) fetchViews(v.file);
    recordView(v);
  }
  function fetchViews(file) {
    if (vCount[file] !== undefined) return;
    sbFetch("/rest/v1/wird_views?clip=eq." + encodeURIComponent(file) + "&select=viewer", { method: "HEAD", headers: { Prefer: "count=exact" } })
      .then(function (r) {
        var cr = r.headers.get("content-range") || "";
        var n = parseInt(cr.split("/")[1], 10);
        vCount[file] = isNaN(n) ? 0 : n;
        if (list && list[idx] && list[idx].file === file) paintCaption();
      }).catch(function () { vCount[file] = 0; });
  }
  var viewTimer = null;
  function recordView(v) {
    if (!v || !v.file || vSeen[v.file]) return;
    if (viewTimer) clearTimeout(viewTimer);
    viewTimer = setTimeout(function () {
      if (!list || !list[idx] || list[idx].file !== v.file) return;
      vSeen[v.file] = 1;
      markSeen(v.file);
      try { localStorage.setItem("wird.feed.pos.v1", v.file); } catch (e) {}
      sbFetch("/rest/v1/wird_views", { method: "POST", body: JSON.stringify({ clip: v.file, viewer: viewerId() }) })
        .then(function (r) {
          if (r.ok || r.status === 409) { if (vCount[v.file] !== undefined) vCount[v.file]++; paintCaption(); }
        }).catch(function () {});
    }, 900);
  }
  function setTag(t) {
    tagFilter = tagFilter === t ? "" : t;
    applyFilter();
    if (tagFilter) flash("بنعرض " + tagFilter);
  }

  var tab = "you", chip = "", allList = null;
  var CHIPS = [{ k: "", t: "الكل" }, { k: "dua", t: "أدعية" }, { k: "ayah", t: "آيات" }, { k: "dhikr", t: "أذكار" }, { k: "salawat", t: "صلوات" }];
  function buildChips() {
    var box = root.querySelector("#wsf-chips");
    if (!box || box.__done) return;
    box.__done = true;
    CHIPS.forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "wsf-chip" + (c.k === chip ? " on" : "");
      b.textContent = c.t;
      b.dataset.k = c.k;
      b.addEventListener("click", function () {
        chip = c.k;
        box.querySelectorAll(".wsf-chip").forEach(function (x) { x.classList.toggle("on", x.dataset.k === chip); });
        applyFilter();
      });
      box.appendChild(b);
    });
  }
  function setTab(t) {
    tab = t;
    var y = root.querySelector("#wsf-tab-you"), f = root.querySelector("#wsf-tab-fol");
    if (y) y.classList.toggle("on", t === "you");
    if (f) f.classList.toggle("on", t === "fol");
    loadFollows().then(applyFilter);
  }
  function applyFilter() {
    if (!allList) return;
    var out = allList.filter(function (x) {
      if (tab === "fol" && !(x.user_id && following(x.user_id))) return false;
      if (chip && x.type !== chip) return false;
      if (tagFilter) {
        var hay = (x.title || "") + " " + (x.meta || "");
        if (hay.indexOf(tagFilter) < 0) return false;
      }
      return true;
    });
    if (tab === "you" && !tagFilter && !chip && out.length > 1) {
      var sm = seenMap();
      out = out.slice().sort(function (a, b) {
        var sa = sm[a.file] ? 1 : 0, sb = sm[b.file] ? 1 : 0;
        return sa - sb;
      });
    }
    list = out;
    render();
    if (!out.length) {
      var m = document.createElement("div");
      m.className = "wsf-msg";
      m.textContent = tab === "fol" ? "لسه مش متابع حد عنده حالات. تابع من زر ＋ جانب أي حالة." : "مفيش حالات في الموضوع ده.";
      scroller.appendChild(m);
    }
  }

  function paint(i) {
    idx = Math.max(0, Math.min(slides.length - 1, i));
    paintLike();
    paintFav();
    paintCmtCount();
    paintAuthor();
    paintCaption();
    if (!paint.__boot) {
      paint.__boot = 1;
      loadBlocks(); checkNotifs(); showDraftRow();
      try { localStorage.setItem("wird.feed.pos.v1", (list && list[idx] && list[idx].file) || ""); } catch (e) {}
    }
  }

  function load(i) {
    var vid = vids[i];
    if (!vid) return;
    if (!vid.poster && vid.dataset.poster) vid.poster = vid.dataset.poster.indexOf("http") === 0 ? vid.dataset.poster : ("status/" + vid.dataset.poster);
    if (!vid.getAttribute("src") && vid.dataset.src) vid.setAttribute("src", vid.dataset.src);
  }

  function release(i) {
    var vid = vids[i];
    if (!vid) return;
    if (i === idx) return;
    if (Math.abs(i - idx) > 1) {
      try { vid.pause(); } catch (e) {}
      vid.removeAttribute("src");
      vid.removeAttribute("poster");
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
    if (btn) btn.innerHTML = muted ? ICON.mute : ICON.sound;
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
    try { root._oldTitle = document.title; document.title = "تيك وِرد — وِرد"; } catch (e) {}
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
    try { if (root._oldTitle) document.title = root._oldTitle; } catch (e) {}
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
    return; /* البانر اتشال — الفيد بقى له زر في الشريط السفلي */
    var host = document.getElementById("view-status");
    if (!host || document.getElementById("wsf-entry")) return;
    var btn = document.createElement("button");
    btn.id = "wsf-entry";
    btn.type = "button";
    btn.innerHTML = '<span style="display:flex;align-items:center;gap:12px;width:100%">' +
      '<span style="flex:0 0 auto;width:44px;height:44px;border-radius:14px;background:rgba(255,255,255,.16);' +
      'display:flex;align-items:center;justify-content:center;font-size:20px">▶</span>' +
      '<span style="flex:1;text-align:start;line-height:1.5">' +
      '<b style="display:block;font-size:15px">تيك وِرد</b>' +
      '<span style="display:block;font-size:12px;opacity:.85;margin-top:2px">قلّب الحالات فيديو — اسحب لفوق</span>' +
      '</span><span style="flex:0 0 auto;font-size:18px;opacity:.8">‹</span></span>';
    btn.style.cssText = "width:100%;margin:0 0 14px;padding:14px 16px;border:0;border-radius:20px;cursor:pointer;" +
      "background:var(--accent,#0e6a5b);color:var(--on-accent,#fff);font:inherit;font-weight:700;" +
      "box-shadow:0 8px 22px rgba(14,106,91,.28);text-align:start";
    btn.addEventListener("click", function () { open(); });
    host.insertBefore(btn, host.firstChild);
  }

  var moTimer = null;
  if (window.MutationObserver) {
    new MutationObserver(function () {
      if (moTimer) return;
      moTimer = setTimeout(function () { moTimer = null; try { addEntry(); } catch (e) {} try { addMoreLinks(); } catch (e) {} }, 250);
    }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", addEntry);
  else addEntry();
  /* شاشة التجهيز: تظهر بعد الدخول بس، ولو مفيش اسم حقيقي */
  var setupChecked = false;
  function maybeSetup() {
    if (setupChecked || !authToken() || document.getElementById("wsf-setup")) return;
    var sess = authToken();
    if (!sess || !sess.id) return;
    sbFetch("/rest/v1/wird_profiles?id=eq." + sess.id + "&select=username,avatar_url")
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (rows) {
        if (!rows) return;
        var p = rows[0] || null;
        myProfile = p;
        if (isAutoName(p)) askUsername();
        else setupChecked = true;
        try { addMoreLinks(); } catch (e) {}
      }).catch(function () {});
  }
  setTimeout(maybeSetup, 1200);
  setInterval(maybeSetup, 5000);


  /* ---------- اسم المستخدم ---------- */
  var myProfile = null;
  function loadProfile() {
    var sess = authToken();
    if (!sess || !sess.id) return Promise.resolve(null);
    if (myProfile) return Promise.resolve(myProfile);
    return sbFetch("/rest/v1/wird_profiles?id=eq." + sess.id + "&select=username")
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (rows) { myProfile = (rows && rows[0]) ? rows[0] : null; return myProfile; })
      .catch(function () { return null; });
  }
  function isAutoName(p) { return !p || !p.username || /^wird_[0-9a-f]{8}$/i.test(p.username); }
  function cleanName(v) { return String(v || "").replace(/\s+/g, " ").trim(); }
  function nameOk(n) { return !!n && n.length >= 1 && n.length <= 30; }
  function askUsername() {
    if (document.getElementById("wsf-setup")) return;
    var editing = !!(myProfile && myProfile.username && !isAutoName(myProfile));
    var page = document.createElement("div");
    page.id = "wsf-setup";
    page.style.cssText = "position:fixed;inset:0;z-index:10005;background:var(--bg,#faf7f0);color:var(--text,#1d2a24);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:28px 22px;box-sizing:border-box;overflow:auto;direction:rtl;text-align:center";
    page.innerHTML =
      (editing ? '<button id="wsf-set-x" type="button" aria-label="إغلاق" style="position:absolute;top:16px;left:16px;border:0;background:transparent;color:inherit;font-size:22px;cursor:pointer;opacity:.55">\u2715</button>' : '') +
      '<div id="wsf-set-av" style="cursor:pointer;margin-bottom:14px"></div>' +
      '<b style="font-size:21px;margin-bottom:8px">' + (editing ? "اسمك وصورتك" : "أهلاً بيك في وِرد") + '</b>' +
      '<p style="margin:0 0 18px;font-size:13px;opacity:.72;line-height:1.9;max-width:330px">' +
        (editing ? "ده اللي بيظهر على تعليقاتك وحالاتك." : "اسمك وصورتك هما اللي هيظهروا على تعليقاتك وحالاتك — تقدر تغيّرهم في أي وقت.") + '</p>' +
      '<input id="wsf-set-in" type="text" maxlength="30" placeholder="اكتب اسمك" dir="auto" style="width:100%;max-width:340px;box-sizing:border-box;border:1px solid var(--line,#e4ddcd);border-radius:14px;padding:13px 14px;font:inherit;font-size:15px;background:var(--surface,#fffdf7);color:inherit;text-align:center">' +
      '<div id="wsf-set-err" style="font-size:12px;color:#b3261e;padding:8px 2px 0;min-height:16px"></div>' +
      '<button id="wsf-set-save" type="button" style="width:100%;max-width:340px;margin-top:8px;border:0;border-radius:14px;padding:14px;background:var(--accent,#0e6a5b);color:#fff;font:inherit;font-weight:800;font-size:15px;cursor:pointer">' + (editing ? "حفظ" : "يلا بينا") + '</button>' +
      (editing ? '<button id="wsf-set-later" type="button" style="margin-top:12px;border:0;background:transparent;color:inherit;opacity:.6;font:inherit;font-size:13px;cursor:pointer">إلغاء</button>' : '');
    document.body.appendChild(page);
    var inp = page.querySelector("#wsf-set-in");
    var err = page.querySelector("#wsf-set-err");
    function paintAv() {
      var box = page.querySelector("#wsf-set-av");
      if (!box) return;
      box.innerHTML = "";
      var av = avatarEl(myProfile || { username: cleanName(inp.value) || "?" }, 104);
      av.style.border = "2px solid var(--line,#e4ddcd)";
      box.appendChild(av);
      var hint = document.createElement("div");
      hint.style.cssText = "font-size:11.5px;opacity:.6;margin-top:6px";
      hint.textContent = "دوس على الصورة تغيّرها (اختياري)";
      box.appendChild(hint);
    }
    paintAv();
    page.querySelector("#wsf-set-av").addEventListener("click", pickAvatar);
    var repaint = setInterval(function () { if (!document.getElementById("wsf-setup")) { clearInterval(repaint); return; } paintAv(); }, 900);
    if (myProfile && myProfile.username && !isAutoName(myProfile)) inp.value = myProfile.username;
    setTimeout(function () { try { inp.focus(); } catch (e) {} }, 120);
    if (editing) {
      var x = page.querySelector("#wsf-set-x"), later = page.querySelector("#wsf-set-later");
      function closeIt() { clearInterval(repaint); page.remove(); }
      if (x) x.addEventListener("click", closeIt);
      if (later) later.addEventListener("click", closeIt);
    }
    page.querySelector("#wsf-set-save").addEventListener("click", function () {
      var name = cleanName(inp.value);
      if (!nameOk(name)) { err.textContent = name ? "الاسم طويل أوي — ٣٠ حرف كفاية" : "اكتب اسمك الأول"; return; }
      err.textContent = "";
      var sess = authToken();
      if (!sess || !sess.id) { err.textContent = "سجّل دخولك الأول"; return; }
      var btn = page.querySelector("#wsf-set-save");
      btn.disabled = true; btn.style.opacity = ".7";
      sbFetch("/rest/v1/wird_profiles?id=eq." + sess.id, {
        method: "PATCH", headers: { Prefer: "return=representation" },
        body: JSON.stringify({ username: name })
      }).then(function (r) {
        if (r.status === 409) { err.textContent = "الاسم ده مستخدم، جرّب غيره"; btn.disabled = false; btn.style.opacity = "1"; return; }
        if (!r.ok) { err.textContent = "مش قادر أحفظ الاسم — جرّب تاني"; btn.disabled = false; btn.style.opacity = "1"; return; }
        myProfile = { username: name, avatar_url: (myProfile && myProfile.avatar_url) || null };
        setupChecked = true;
        clearInterval(repaint);
        page.remove();
        flash("اسمك بقى " + name);
        try { addMoreLinks(); } catch (e) {}
      }).catch(function () { err.textContent = "مش قادر أحفظ الاسم — جرّب تاني"; btn.disabled = false; btn.style.opacity = "1"; });
    });
  }

  /* ---------- الصورة الشخصية ---------- */
  function pickAvatar() {
    if (!authToken()) { askSignIn(); return; }
    var inp = document.createElement("input");
    inp.type = "file";
    inp.accept = "image/*";
    inp.style.cssText = "position:fixed;left:-9999px;top:0";
    document.body.appendChild(inp);
    inp.addEventListener("change", function () {
      var f = inp.files && inp.files[0];
      inp.remove();
      if (f) compressAvatar(f);
    });
    inp.click();
  }
  function compressAvatar(file) {
    var img = new Image();
    var u = URL.createObjectURL(file);
    img.onload = function () {
      var side = 256;
      var cv = document.createElement("canvas");
      cv.width = side; cv.height = side;
      var g = cv.getContext("2d");
      var m = Math.min(img.width, img.height) || side;
      g.drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, side, side);
      URL.revokeObjectURL(u);
      cv.toBlob(function (b) { if (b) uploadAvatar(b); }, "image/jpeg", 0.82);
    };
    img.onerror = function () { URL.revokeObjectURL(u); flash("مش قادر أقرا الصورة دي"); };
    img.src = u;
  }
  function uploadAvatar(blob) {
    var sess = authToken();
    if (!sess || !sess.id) { askSignIn(); return; }
    var prevPath = (myProfile && myProfile.avatar_url) || "";
    var path = "avatars/" + sess.id + "-" + Date.now() + ".jpg";
    flash("بنرفع الصورة…");
    ensureSession().then(function () {
      var tok = (authToken() || {}).access_token || SBK;
      return fetch(SB + "/storage/v1/object/" + BUCKET + "/" + path, {
        method: "POST",
        headers: { apikey: SBK, Authorization: "Bearer " + tok, "Content-Type": "image/jpeg" },
        body: blob
      });
    }).then(function (r) {
      if (!r.ok) throw new Error(String(r.status));
      return sbFetch("/rest/v1/wird_profiles?id=eq." + sess.id, {
        method: "PATCH", headers: { Prefer: "return=representation" },
        body: JSON.stringify({ avatar_url: path })
      });
    }).then(function (r) {
      if (!r.ok) throw new Error(String(r.status));
      avatarStamp = Date.now();
      myProfile = Object.assign({}, myProfile || {}, { avatar_url: path });
      /* نشيل الصورة القديمة لو مسموح — لو مش مسموح مفيش مشكلة */
      if (prevPath && prevPath.indexOf("avatars/") === 0 && prevPath !== path) {
        try {
          var t2 = (authToken() || {}).access_token || SBK;
          fetch(SB + "/storage/v1/object/" + BUCKET + "/" + prevPath, { method: "DELETE", headers: { apikey: SBK, Authorization: "Bearer " + t2 } }).catch(function () {});
        } catch (e) {}
      }
      flash("اتغيّرت صورتك");
      var box = document.getElementById("wsf-un-av");
      if (box) { box.innerHTML = ""; var av = avatarEl(myProfile, 84); av.style.border = "2px solid var(--line,#e4ddcd)"; box.appendChild(av); var h = document.createElement("div"); h.style.cssText = "font-size:11px;opacity:.7;align-self:center;margin-inline-start:8px"; h.textContent = "دوس الصورة تغيّرها"; box.appendChild(h); }
    }).catch(function () { flash("رفع الصورة فشل — جرّب تاني"); });
  }

  /* ---------- رفع حالة ---------- */
  function pickVideo(mode) {
    if (!authToken()) { askSignIn(); return; }
    var inp = document.createElement("input");
    inp.type = "file";
    inp.accept = "video/*";
    if (mode === "camera") inp.setAttribute("capture", "environment");
    inp.style.cssText = "position:fixed;left:-9999px;top:0";
    document.body.appendChild(inp);
    inp.addEventListener("change", function () {
      var f = inp.files && inp.files[0];
      inp.remove();
      if (f) checkVideo(f);
    });
    inp.click();
  }
  function checkVideo(file) {
    if (!/^video\//.test(file.type || "")) { flash("الملف لازم يكون فيديو"); return; }
    if (file.size > MAX_BYTES) { flash("الفيديو أكبر من ٤٠ ميجا — قلّله الأول"); return; }
    var probe = document.createElement("video");
    probe.preload = "metadata";
    var u = URL.createObjectURL(file);
    probe.src = u;
    probe.addEventListener("loadedmetadata", function () {
      var d = probe.duration || 0, w = probe.videoWidth || 0, h = probe.videoHeight || 0;
      URL.revokeObjectURL(u);
      if (d > MAX_SECS + 0.5) { flash("الفيديو أطول من دقيقة — قصّه الأول"); return; }
      if (w && h) {
        var r = w / h;
        if (r < 0.5 || r > 0.65) { flash("لازم يكون طولي ٩:١٦ زي حالات وِرد"); return; }
      }
      trimSheet(file, d);
    });
    probe.addEventListener("error", function () { URL.revokeObjectURL(u); flash("مش قادر أقرا الفيديو ده"); });
  }
  function trimSheet(file, dur) {
    var old = document.getElementById("wsf-trim");
    if (old) old.remove();
    var sh = document.createElement("div");
    sh.id = "wsf-trim";
    sh.style.cssText = "position:fixed;inset:0;z-index:10007;background:rgba(4,10,8,.6);display:flex;align-items:flex-end";
    var max = Math.max(1, Math.round(dur * 10) / 10);
    sh.innerHTML = '<div style="width:100%;background:var(--surface,#fffdf7);color:var(--text,#1d2a24);border-radius:20px 20px 0 0;padding:16px 16px calc(env(safe-area-inset-bottom,0px) + 16px);direction:rtl">' +
      '<b style="display:block;font-size:15px;margin-bottom:10px">قصّ الفيديو قبل الرفع</b>' +
      '<div style="font-size:12.5px;opacity:.7;margin-bottom:6px">من <span id="wsf-tr-s">0.0</span> ثانية إلى <span id="wsf-tr-e">' + max + '</span> ثانية</div>' +
      '<input id="wsf-tr-a" type="range" min="0" max="' + max + '" step="0.1" value="0" style="width:100%">' +
      '<input id="wsf-tr-b" type="range" min="0" max="' + max + '" step="0.1" value="' + max + '" style="width:100%">' +
      '<div style="display:flex;gap:8px;margin-top:12px">' +
        '<button id="wsf-tr-go" type="button" style="flex:1;border:0;border-radius:12px;padding:13px;background:#0e6a5b;color:#fff;font:inherit;font-weight:800;cursor:pointer">ارفع</button>' +
        '<button id="wsf-tr-x" type="button" style="flex:0 0 auto;border:1px solid var(--line,#e4ddcd);border-radius:12px;padding:13px 18px;background:transparent;color:inherit;font:inherit;cursor:pointer">إلغاء</button>' +
      '</div></div>';
    document.body.appendChild(sh);
    var a = sh.querySelector("#wsf-tr-a"), b = sh.querySelector("#wsf-tr-b");
    function sync() {
      var av = parseFloat(a.value), bv = parseFloat(b.value);
      if (bv - av < 1) { if (document.activeElement === a) a.value = String(Math.max(0, bv - 1)); else b.value = String(Math.min(max, av + 1)); }
      sh.querySelector("#wsf-tr-s").textContent = parseFloat(a.value).toFixed(1);
      sh.querySelector("#wsf-tr-e").textContent = parseFloat(b.value).toFixed(1);
    }
    a.addEventListener("input", sync); b.addEventListener("input", sync);
    sh.querySelector("#wsf-tr-x").addEventListener("click", function () { sh.remove(); });
    sh.querySelector("#wsf-tr-go").addEventListener("click", function () {
      var st = parseFloat(a.value), en = parseFloat(b.value);
      sh.remove();
      flash("بنحط شعار وِرد على الفيديو…");
      stampClip(file, st, en).then(function (out) { uploadVideo(out, Math.round((en - st) * 10) / 10); });
    });
  }

  /* ختم «وِرد» + الشعار على الفيديو قبل الرفع */
  function logoDataUrl() {
    try {
      var b = document.querySelector(".wird-badge");
      if (!b) return "";
      var bg = getComputedStyle(b).backgroundImage || "";
      var m = bg.match(/url\(["']?(data:[^"')]+)["']?\)/);
      return m ? m[1] : "";
    } catch (e) { return ""; }
  }
  function pickMime() {
    var list = ["video/mp4;codecs=avc1.42E01E", "video/mp4", "video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"];
    for (var i = 0; i < list.length; i++) {
      try { if (window.MediaRecorder && MediaRecorder.isTypeSupported(list[i])) return list[i]; } catch (e) {}
    }
    return "";
  }
  function drawMark(g, w, h, logo) {
    var pad = Math.round(w * 0.05);
    var size = Math.round(Math.min(w, h) * 0.1);
    var txt = "وِرد";
    g.save();
    g.font = "700 " + Math.round(size * 0.72) + "px 'Noto Naskh Arabic', system-ui, sans-serif";
    var tw = 0;
    try { tw = g.measureText(txt).width; } catch (e) { tw = size; }
    var gap = Math.round(size * 0.3);
    var total = size + gap + tw;
    var x0 = w - pad - total;
    var y0 = h - pad - size;
    g.globalAlpha = 0.78;
    if (logo && logo.complete && logo.naturalWidth) {
      try { g.drawImage(logo, x0, y0, size, size); } catch (e) {}
    }
    g.globalAlpha = 0.72;
    g.fillStyle = "#ffffff";
    g.textAlign = "left";
    g.textBaseline = "middle";
    g.shadowColor = "rgba(0,0,0,.45)";
    g.shadowBlur = Math.round(size * 0.12);
    g.fillText(txt, x0 + size + gap, y0 + size / 2);
    g.restore();
  }
  function stampClip(file, startAt, endAt) {
    return new Promise(function (resolve) {
      var mime = pickMime();
      if (!mime || !window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) { resolve(file); return; }
      var v = document.createElement("video");
      v.muted = true; v.playsInline = true; v.setAttribute("playsinline", "");
      var u = URL.createObjectURL(file);
      v.src = u;
      var done = false;
      function finish(out) { if (done) return; done = true; try { URL.revokeObjectURL(u); } catch (e) {} resolve(out); }
      v.addEventListener("error", function () { finish(file); });
      v.addEventListener("loadedmetadata", function () {
        var w = v.videoWidth || 720, h = v.videoHeight || 1280;
        var k = Math.min(1, 720 / Math.max(w, h));
        var cw = Math.round(w * k / 2) * 2, ch = Math.round(h * k / 2) * 2;
        var cv = document.createElement("canvas");
        cv.width = cw; cv.height = ch;
        var g = cv.getContext("2d");
        var logo = new Image();
        var ld = logoDataUrl();
        if (ld) logo.src = ld;
        var stream = cv.captureStream(30);
        try {
          if (v.captureStream) {
            var vs = v.captureStream();
            var at = vs.getAudioTracks && vs.getAudioTracks();
            if (at && at.length) stream.addTrack(at[0]);
          }
        } catch (e) {}
        var rec;
        try { rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 2500000 }); }
        catch (e) { finish(file); return; }
        var chunks = [];
        rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
        rec.onstop = function () {
          var type = rec.mimeType || mime;
          var ext = type.indexOf("mp4") >= 0 ? "mp4" : "webm";
          if (!chunks.length) { finish(file); return; }
          finish(new File([new Blob(chunks, { type: type })], "stamped." + ext, { type: type }));
        };
        v.addEventListener("ended", function () { setTimeout(function () { try { rec.stop(); } catch (e) {} }, 250); });
        try { if (startAt && startAt > 0) v.currentTime = startAt; } catch (e) {}
        v.play().then(function () {
          try { rec.start(200); } catch (e) { finish(file); return; }
          (function loop() {
            if (done) return;
            if (endAt && v.currentTime >= endAt) { setTimeout(function () { try { rec.stop(); } catch (e) {} }, 150); return; }
            if (v.ended) { setTimeout(function () { try { rec.stop(); } catch (e) {} }, 250); return; }
            try { g.drawImage(v, 0, 0, cw, ch); } catch (e) {}
            drawMark(g, cw, ch, logo);
            requestAnimationFrame(loop);
          })();
        }).catch(function () { finish(file); });
      });
    });
  }

  function uploadVideo(file, dur) {
    var sess = authToken();
    if (!sess) { askSignIn(); return; }
    var ext = (String(file.name).match(/\.(\w+)$/) || [null, "mp4"])[1].toLowerCase();
    var name = "u" + Date.now() + "_" + Math.random().toString(36).slice(2, 7) + "." + ext;
    flash("بنرفع الفيديو…");
    ensureSession().then(function () {
      var tok = (authToken() || {}).access_token || SBK;
      return fetch(SB + "/storage/v1/object/" + BUCKET + "/" + name, {
        method: "POST",
        headers: { apikey: SBK, Authorization: "Bearer " + tok, "Content-Type": file.type || "video/mp4", "x-upsert": "false" },
        body: file
      });
    }).then(function (r) {
      if (!r.ok) throw new Error(String(r.status));
      return sbFetch("/rest/v1/" + CLIP_TABLE, {
        method: "POST", headers: { Prefer: "return=representation" },
        body: JSON.stringify({ file: name, title: "", meta: "", duration: dur, bytes: file.size })
      });
    }).then(function (r) {
      if (!r.ok) throw new Error(String(r.status));
      list = null;
      return loadList().then(function () { render(); flash("اترفع — بقى أول الفيد"); });
      return true;
    }).catch(function (e) {
      var code = String((e && e.message) || "");
      flash(code === "401" || code === "403" ? "لازم تسجّل دخول الأول" : "الرفع فشل — اتسيف مسودة");
      draftSave(file, file.name).then(function () { showDraftRow(); });
      return false;
    });
  }

  /* ---------- قايمة الحالات المرفوعة (له هو بس) ---------- */
  function openModeration() {
    if (!isAdmin()) return;
    sbFetch("/rest/v1/" + CLIP_TABLE + "?select=id,file,title,created_at,bytes,wird_profiles(username)&order=created_at.desc&limit=200")
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (rows) {
        var sheet = document.createElement("div");
        sheet.id = "wsf-mod";
        sheet.style.cssText = "position:fixed;inset:0;z-index:10004;background:rgba(4,10,8,.55);display:flex;align-items:flex-end";
        var body = (rows || []).map(function (c, i) {
          var who = (c.wird_profiles && c.wird_profiles.username) || "مستخدم";
          var when = String(c.created_at || "").replace("T", " ").slice(0, 16);
          return '<div class="wsf-mod-row" data-i="' + i + '" style="display:flex;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line,#eee)">' +
            '<video src="' + pubUrl(c.file) + '#t=0.3" muted playsinline preload="metadata" style="width:54px;height:96px;object-fit:cover;border-radius:8px;background:#07100d"></video>' +
            '<div style="flex:1;min-width:0"><b style="display:block;font-size:13px">' + who + '</b>' +
            '<span style="display:block;font-size:11.5px;opacity:.7">' + when + ' · ' + Math.round((c.bytes || 0) / 1024) + ' KB</span></div>' +
            '<button type="button" class="wsf-mod-del" data-id="' + c.id + '" data-file="' + c.file + '" style="border:0;background:transparent;color:#b3261e;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer;padding:8px">حذف</button>' +
            '</div>';
        }).join("");
        sheet.innerHTML =
          '<div style="width:100%;max-height:80vh;background:var(--surface,#fffdf7);color:var(--text,#1d2a24);border-radius:22px 22px 0 0;display:flex;flex-direction:column;padding:14px 14px calc(env(safe-area-inset-bottom,0px) + 12px)">' +
          '<div style="display:flex;align-items:center;gap:10px;margin-bottom:8px"><b style="flex:1;font-size:15px">الحالات المرفوعة (' + (rows || []).length + ')</b>' +
          '<button id="wsf-mod-x" type="button" style="width:34px;height:34px;border-radius:50%;border:1px solid var(--line,#e4ddcd);background:transparent;font-size:15px;cursor:pointer">✕</button></div>' +
          '<div id="wsf-mod-list" style="flex:1;min-height:80px;overflow:auto;font-size:13px">' + (body || '<p style="opacity:.7">مفيش حالات مرفوعة لسه.</p>') + '</div></div>';
        document.body.appendChild(sheet);
        sheet.addEventListener("click", function (e) { if (e.target === sheet) sheet.remove(); });
        sheet.querySelector("#wsf-mod-x").addEventListener("click", function () { sheet.remove(); });
        Array.prototype.forEach.call(sheet.querySelectorAll(".wsf-mod-del"), function (b) {
          b.addEventListener("click", function () {
            var id = b.getAttribute("data-id"), f = b.getAttribute("data-file");
            b.disabled = true;
            b.textContent = "بنمسح…";
            deleteClip(id, f, b);
          });
        });
      });
  }
  function deleteClip(id, file, btn) {
    var sess = authToken();
    ensureSession().then(function () {
      var tok = (authToken() || {}).access_token || SBK;
      return fetch(SB + "/storage/v1/object/" + BUCKET + "/" + file, { method: "DELETE", headers: { apikey: SBK, Authorization: "Bearer " + tok } });
    }).then(function () {
      return sbFetch("/rest/v1/" + CLIP_TABLE + "?id=eq." + encodeURIComponent(id), { method: "DELETE" });
    }).then(function (r) {
      if (!r.ok) throw new Error(String(r.status));
      var row = btn.closest(".wsf-mod-row");
      if (row) row.remove();
      list = null;
      flash("اتمسح من الفيد ومن التخزين");
      if (opened) { loadList().then(function () { render(); }); }
    }).catch(function () { btn.disabled = false; btn.textContent = "حذف"; flash("المسح فشل — جرّب تاني"); });
  }
  /* ---------- مصحف الختمة ---------- */
  function khatmaPlan() {
    var st = null;
    try { st = JSON.parse(localStorage.getItem("wird.state.v1") || "null"); } catch (e) { return null; }
    var k = st && st.khatma;
    if (!k || !k.start) return null;
    var cur = (st.bookmark && st.bookmark.p) || st.quranPage || k.start;
    var total = Math.max(1, 604 - k.start + 1);
    var read = Math.max(0, Math.min(total, cur - k.start + 1));
    return { read: read, total: total, frac: read / total };
  }
  function mountMushaf() {
    if (document.getElementById("wird-mushaf")) return;
    var host = document.getElementById("khatma-body");
    if (!host) return;
    var box = document.createElement("div");
    box.id = "wird-mushaf";
    box.style.cssText = "margin:8px 2px 10px;user-select:none;padding:12px 12px 10px;border:1px solid var(--line,#e6ded0);border-radius:16px;background:var(--surface,#fff);box-shadow:var(--shadow,0 8px 20px rgba(0,0,0,.06))";
    box.innerHTML =
      '<svg viewBox="0 0 240 140" width="100%" height="130" aria-hidden="true" style="display:block;overflow:visible">' +
        '<defs><clipPath id="wird-mushaf-clip"><path d="M126 34c22-9 52-9 72 0v72c-20-9-50-9-72 0z"/></clipPath></defs>' +
        '<g id="wird-mushaf-open" style="transition:opacity .45s ease">' +
          '<path d="M114 34c-22-9-52-9-72 0v72c20-9 50-9 72 0z" fill="var(--surface2,#f6f1e7)" stroke="var(--gold,#c9a227)" stroke-width="1.6"/>' +
          '<path d="M126 34c22-9 52-9 72 0v72c-20-9-50-9-72 0z" fill="var(--surface2,#f6f1e7)" stroke="var(--gold,#c9a227)" stroke-width="1.6"/>' +
          '<g clip-path="url(#wird-mushaf-clip)"><rect id="wird-mushaf-read" x="126" y="106" width="72" height="0" fill="var(--gold,#c9a227)" opacity=".26" style="transition:height .5s ease,y .5s ease"/></g>' +
          '<path d="M120 30v80" stroke="var(--gold,#c9a227)" stroke-width="2" opacity=".45"/>' +
          '<g stroke="currentColor" opacity=".2" stroke-width="1.6" stroke-linecap="round">' +
            '<path d="M54 48h46M54 58h50M54 68h44M54 78h48M54 88h38"/>' +
            '<path d="M140 48h46M140 58h50M140 68h44M140 78h48M140 88h38"/>' +
          '</g>' +
        '</g>' +
        '<g id="wird-mushaf-closed" style="opacity:0;transition:opacity .45s ease">' +
          '<rect x="78" y="38" width="84" height="64" rx="5" fill="var(--surface2,#f6f1e7)" stroke="var(--gold,#c9a227)" stroke-width="1.8"/>' +
          '<rect x="86" y="40" width="68" height="60" rx="4" fill="none" stroke="var(--gold,#c9a227)" stroke-width="1" opacity=".55"/>' +
          '<path d="M120 38v20l-6-5-6 5V38" fill="var(--gold,#c9a227)" opacity=".85"/>' +
        '</g>' +
      '</svg>' +
      '<div style="display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-top:8px">' +
        '<span id="wird-mushaf-num" style="font-size:15px;font-weight:800"></span>' +
        '<span id="wird-mushaf-txt" style="font-size:11.5px;opacity:.7"></span>' +
      '</div>' +
      '<div style="height:5px;border-radius:99px;background:var(--line,#e6ded0);overflow:hidden;margin-top:7px">' +
        '<i id="wird-mushaf-bar" style="display:block;height:100%;width:0;border-radius:99px;background:var(--gold,#c9a227);transition:width .5s ease"></i>' +
      '</div>';
    host.insertBefore(box, host.firstChild);
    function paint() {
      var q = khatmaPlan();
      var open = box.querySelector("#wird-mushaf-open");
      var closed = box.querySelector("#wird-mushaf-closed");
      var readEl = box.querySelector("#wird-mushaf-read");
      var bar = box.querySelector("#wird-mushaf-bar");
      var num = box.querySelector("#wird-mushaf-num");
      var txt = box.querySelector("#wird-mushaf-txt");
      if (!q) { box.style.display = "none"; return; }
      box.style.display = "block";
      var f = Math.max(0, Math.min(1, q.frac));
      if (readEl) {
        var h = f * 72;
        readEl.setAttribute("height", h.toFixed(1));
        readEl.setAttribute("y", (106 - h).toFixed(1));
      }
      var done = f >= 0.999;
      if (open) open.style.opacity = done ? "0" : "1";
      if (closed) closed.style.opacity = done ? "1" : "0";
      if (bar) bar.style.width = Math.round(f * 100) + "%";
      if (num) num.textContent = done ? "\u062e\u062a\u0645\u062a \u0627\u0644\u0645\u0635\u062d\u0641" : (q.read + " / " + q.total);
      if (txt) txt.textContent = done ? "\u0627\u0644\u0644\u0647\u0645 \u062a\u0642\u0628\u0644" : "\u0635\u0641\u062d\u0629 \u0645\u0646 \u0627\u0644\u062e\u062a\u0645\u0629";
    }
    paint();
    setInterval(paint, 3000);
    window.addEventListener("storage", paint);
  }
  /* ---------- قوس السماء ومواقيت الصلاة ---------- */
  function prayerTimes() {
    var host = document.getElementById("view-prayer");
    if (!host) return null;
    var names = ["\u0627\u0644\u0641\u062c\u0631", "\u0627\u0644\u0634\u0631\u0648\u0642", "\u0627\u0644\u0638\u0647\u0631", "\u0627\u0644\u0639\u0635\u0631", "\u0627\u0644\u0645\u063a\u0631\u0628", "\u0627\u0644\u0639\u0634\u0627\u0621"];
    function toH24(str) {
      var m = String(str || "").match(/([0-2]?\d):([0-5]\d)\s*([\u0635\u0645])?/);
      if (!m) return null;
      var h = parseInt(m[1], 10), mi = parseInt(m[2], 10);
      var pm = m[3] === "\u0645";
      if (pm && h < 12) h += 12;
      if (!pm && h === 12) h = 0;
      return { h: h, m: mi };
    }
    var out = [];
    var rows = host.querySelectorAll(".wird-ptimes li");
    for (var i = 0; i < rows.length; i++) {
      var nm = rows[i].querySelector(".pt-name");
      var tm = rows[i].querySelector(".pt-time");
      var label = nm ? String(nm.textContent || "").trim() : "";
      var idx = names.indexOf(label);
      if (idx < 0) continue;
      var v = toH24(tm ? tm.textContent : "");
      if (!v) continue;
      out.push({ name: names[idx], h: v.h, m: v.m });
    }
    if (out.length >= 5) return out;
    /* لو الجدول اتغير: الاسم في سطر والوقت في اللي بعده */
    var lines = String(host.innerText || "").split("\n").map(function (x) { return x.trim(); }).filter(Boolean);
    out = [];
    for (var j = 0; j < lines.length; j++) {
      var w = names.indexOf(lines[j]);
      if (w < 0) continue;
      for (var k = j + 1; k < lines.length && k <= j + 3; k++) {
        var v2 = toH24(lines[k]);
        if (v2) { out.push({ name: names[w], h: v2.h, m: v2.m }); break; }
      }
    }
    return out.length >= 5 ? out : null;
  }
  function mountSky() {
    if (document.getElementById("wird-sky")) return;
    var host = document.getElementById("view-prayer");
    if (!host) return;
    var box = document.createElement("div");
    box.id = "wird-sky";
    box.style.cssText = "margin:4px 2px 10px;user-select:none";
    box.innerHTML =
      '<svg viewBox="0 0 320 96" width="100%" height="86" aria-hidden="true" style="display:block;overflow:visible">' +
        '<path id="wird-sky-arc" d="M12 84a148 74 0 0 1 296 0" fill="none" stroke="currentColor" stroke-width="1.6" opacity=".28" stroke-dasharray="3 4"/>' +
        '<g id="wird-sky-dots"></g>' +
        '<g id="wird-sky-orb" style="transition:transform .6s ease"><circle r="8" fill="currentColor" opacity=".9"/></g>' +
      '</svg>' +
      '<div id="wird-sky-txt" style="font-size:11.5px;opacity:.7;text-align:center"></div>';
    host.insertBefore(box, host.firstChild);
    function paint() {
      var ts = prayerTimes();
      var dots = box.querySelector("#wird-sky-dots");
      var orb = box.querySelector("#wird-sky-orb");
      var txt = box.querySelector("#wird-sky-txt");
      if (!ts) { box.style.display = "none"; return; }
      box.style.display = "block";
      var cx = 160, cy = 84, rx = 148, ry = 74;
      function pos(frac) {
        var a = Math.PI * (1 - Math.max(0, Math.min(1, frac)));
        return { x: cx + rx * Math.cos(a), y: cy - ry * Math.sin(a) };
      }
      if (dots && !dots.__built) {
        dots.__built = true;
        dots.innerHTML = "";
        ts.forEach(function (t, i) {
          var f = ts.length > 1 ? i / (ts.length - 1) : 0.5;
          var p2 = pos(f);
          var c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
          c.setAttribute("cx", p2.x.toFixed(1));
          c.setAttribute("cy", p2.y.toFixed(1));
          c.setAttribute("r", "3");
          c.setAttribute("fill", "currentColor");
          c.setAttribute("opacity", "0.55");
          c.setAttribute("id", "wird-sky-dot-" + i);
          dots.appendChild(c);
        });
      }
      var now = window.__wirdSkyNow ? new Date(window.__wirdSkyNow) : new Date();
      var mins = now.getHours() * 60 + now.getMinutes();
      function toMin(t) { return t.h * 60 + t.m; }
      var fajr = toMin(ts[0]), isha = toMin(ts[ts.length - 1]);
      var night = mins < fajr || mins > isha;
      var frac;
      if (!night) frac = (mins - fajr) / Math.max(1, isha - fajr);
      else {
        var span = (1440 - isha) + fajr;
        var passed = mins > isha ? mins - isha : (1440 - isha) + mins;
        frac = passed / Math.max(1, span);
      }
      var p3 = pos(frac);
      if (orb) orb.setAttribute("transform", "translate(" + p3.x.toFixed(1) + "," + p3.y.toFixed(1) + ")");
      var cur = -1;
      for (var i = 0; i < ts.length; i++) { if (mins >= toMin(ts[i])) cur = i; }
      if (dots) {
        for (var j = 0; j < ts.length; j++) {
          var d = dots.querySelector("#wird-sky-dot-" + j);
          if (d) d.setAttribute("opacity", j === cur ? "1" : "0.45");
        }
      }
      if (txt) {
        var next = cur + 1 < ts.length ? ts[cur + 1] : ts[0];
        var nm = String(next.h).padStart(2, "0") + ":" + String(next.m).padStart(2, "0");
        txt.textContent = (night ? "الليل — القمر" : "النهار — الشمس") + " · الجاي " + next.name + " " + nm;
      }
    }
    paint();
    setInterval(paint, 60000);
  }

  setInterval(function () { mountMushaf(); mountSky(); }, 2000);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { mountMushaf(); mountSky(); });
  else { mountMushaf(); mountSky(); }

  /* إصلاح الوضع الليلي: فيه قاعدة لاحقة بتحط ألوان النهار على [data-theme="dark"] كمان */
  (function darkFix() {
    if (document.getElementById("wird-darkfix")) return;
    var st = document.createElement("style");
    st.id = "wird-darkfix";
    st.textContent = '.wird-app[data-theme="dark"]{--bg:#0a1512;--bg2:#0e1d18;--surface:#11201b;--surface2:#16281f;' +
      '--ink:#e9f2ee;--muted:#94aa9f;--line:#22362d;--accent:#45c3a2;--accent2:#5fd6b4;--on-accent:#05201a;' +
      '--soft:#17342b;--gold:#d7ad60;--shadow:0 14px 34px rgba(0,0,0,.5);}';
    document.head.appendChild(st);
  })();
  setInterval(function () {
    var st = document.getElementById("wird-darkfix");
    if (st && st.parentNode !== document.head) document.head.appendChild(st);
    else if (!st) { try { document.head.appendChild(document.createElement("style")); } catch (e) {} }
  }, 4000);

  /* ---------- فانوس الورد اليومي ---------- */
  function lanternPlan() {
    var st = null;
    try { st = JSON.parse(localStorage.getItem("wird.state.v1") || "null"); } catch (e) { st = null; }
    var today = new Date().toISOString().slice(0, 10);
    var done = 0;
    try { done = (st && st.stats && st.stats[today] && st.stats[today].dhikr) || 0; } catch (e) { done = 0; }
    var ch = (st && st.adhkarCh) || 1;
    var total = 0;
    /* الورد اليومي = أذكار الصباح والمساء (الفصل ٢٧)، ولو مش موجود نرجع للفصل اللي هو فيه */
    try {
      if (window.WIRD_CHAPTER_TOTAL) {
        total = window.WIRD_CHAPTER_TOTAL(27) || 0;
        if (!total) total = window.WIRD_CHAPTER_TOTAL(ch) || 0;
      }
    } catch (e) { total = 0; }
    if (!total) total = 100;
    return { done: Math.min(done, total), total: total, raw: done };
  }
  function mountLantern() {
    if (document.getElementById("wird-lantern")) return;
    var host = document.getElementById("view-status");
    if (!host) return;
    var box = document.createElement("div");
    box.id = "wird-lantern";
    box.setAttribute("role", "button");
    box.setAttribute("tabindex", "0");
    box.style.cssText = "display:flex;align-items:center;gap:16px;margin:8px 2px 14px;padding:14px 16px;border-radius:20px;background:var(--surface,#fffdf7);border:1px solid var(--line,#e4ddcd);cursor:pointer;user-select:none;box-shadow:var(--shadow,0 10px 24px rgba(15,45,35,.08))";
    box.innerHTML =
      '<svg viewBox="0 0 96 140" width="104" height="150" aria-hidden="true" style="flex:0 0 auto;display:block;overflow:visible">' +
        '<defs>' +
          '<radialGradient id="wlGlow" cx="50%" cy="52%" r="50%">' +
            '<stop offset="0%" stop-color="#ffd98a" stop-opacity=".95"/>' +
            '<stop offset="55%" stop-color="#f3a63c" stop-opacity=".5"/>' +
            '<stop offset="100%" stop-color="#f3a63c" stop-opacity="0"/>' +
          '</radialGradient>' +
          '<linearGradient id="wlGlass" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#ffe0a3"/><stop offset="100%" stop-color="#f09a2e"/>' +
          '</linearGradient>' +
        '</defs>' +
        '<circle id="wl-halo" cx="48" cy="74" r="46" fill="url(#wlGlow)" style="opacity:0;transition:opacity .6s ease"/>' +
        '<path d="M48 6c-9 0-15 7-15 15h6c0-5 4-9 9-9s9 4 9 9h6c0-8-6-15-15-15z" fill="none" stroke="currentColor" stroke-width="2.4" opacity=".8"/>' +
        '<path d="M30 21h36l-4 9H34z" fill="currentColor" opacity=".85"/>' +
        '<path d="M26 30h44l-3 6H29z" fill="currentColor" opacity=".65"/>' +
        '<path d="M22 36h52l7 62H15z" fill="currentColor" opacity=".12" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>' +
        '<path id="wl-glass" d="M28 44h40l5 46H23z" fill="url(#wlGlass)" style="opacity:0;transition:opacity .6s ease"/>' +
        '<path d="M38 44v46M58 44v46" stroke="currentColor" stroke-width="1.6" opacity=".45"/>' +
        '<path d="M48 36v56" stroke="currentColor" stroke-width="1.2" opacity=".25"/>' +
        '<path id="wl-flame" d="M48 62c5.4 7 8.2 12 8.2 16.6 0 5.2-3.7 9.4-8.2 9.4s-8.2-4.2-8.2-9.4c0-4.6 2.8-9.6 8.2-16.6z" fill="#ffcf6b" style="opacity:0;transform-origin:48px 80px;transition:opacity .6s ease,transform .6s ease"/>' +
        '<path d="M15 98h66l4 12H11z" fill="currentColor" opacity=".75"/>' +
        '<path d="M24 110h48l3 8H21z" fill="currentColor" opacity=".5"/>' +
      '</svg>' +
      '<div style="min-width:0;flex:1">' +
        '<b style="display:block;font-size:14px;font-weight:800">فانوس الورد</b>' +
        '<div style="display:flex;align-items:baseline;gap:6px;margin-top:6px">' +
          '<span id="wl-num" style="font-size:30px;font-weight:800;line-height:1">0</span>' +
          '<span id="wl-tot" style="font-size:14px;opacity:.6">/ 0</span>' +
        '</div>' +
        '<div id="wl-sub" style="font-size:12.5px;opacity:.7;margin-top:6px;line-height:1.7"></div>' +
        '<div style="height:6px;border-radius:99px;background:var(--soft,#eee7d6);margin-top:10px;overflow:hidden">' +
          '<i id="wl-bar" style="display:block;height:100%;width:0;border-radius:99px;background:linear-gradient(90deg,#f0a63c,#ffd98a);transition:width .5s ease"></i>' +
        '</div>' +
      '</div>';
    host.insertBefore(box, host.firstChild);
    function paint() {
      var p = lanternPlan();
      var frac = p.total ? Math.min(1, p.done / p.total) : 0;
      var full = frac >= 0.999;
      var glass = box.querySelector("#wl-glass");
      var flame = box.querySelector("#wl-flame");
      var halo = box.querySelector("#wl-halo");
      var num = box.querySelector("#wl-num");
      var tot = box.querySelector("#wl-tot");
      var sub = box.querySelector("#wl-sub");
      var bar = box.querySelector("#wl-bar");
      if (glass) glass.style.opacity = String(0.06 + frac * 0.94);
      if (flame) {
        flame.style.opacity = frac > 0 ? String(0.3 + frac * 0.7) : "0";
        flame.style.transform = full ? "scale(1.12)" : "scale(" + (0.7 + frac * 0.3).toFixed(2) + ")";
      }
      if (halo) halo.style.opacity = String(frac * 0.9);
      if (num) num.textContent = String(p.done);
      if (tot) tot.textContent = "/ " + p.total;
      if (bar) bar.style.width = Math.round(frac * 100) + "%";
      if (sub) {
        if (!p.raw) sub.textContent = "لسه مفيش ورد النهارده — الفانوس مطفي";
        else if (full) sub.textContent = "ورد النهارده كامل — الفانوس نوّر";
        else sub.textContent = "فاضل " + (p.total - p.done) + " ذكر";
      }
      box.dataset.frac = String(frac);
    }
    paint();
    box.addEventListener("click", function () {
      var p = lanternPlan();
      flash(!p.raw ? "لسه مفيش ورد النهارده" : (p.done >= p.total ? "ورد النهارده كامل" : "خلصت " + p.done + " من " + p.total));
    });
    setInterval(paint, 3000);
    window.addEventListener("storage", paint);
  }

  setInterval(mountLantern, 2000);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountLantern);
  else mountLantern();

  /* زر الرفع في نص الشريط السفلي */
  function ensureFab() {
    var nav = document.querySelector(".wird-nav");
    if (!nav || nav.querySelector("#wsf-fab")) return;
    var b = document.createElement("button");
    b.id = "wsf-fab";
    b.type = "button";
    b.setAttribute("aria-label", "ارفع حالة");
    b.textContent = "＋";
    nav.appendChild(b);
    b.addEventListener("click", function (e) {
      e.preventDefault();
      if (!gate("سجّل دخولك الأول عشان تعمل كده")) { afterSignIn(startUpload); return; }
      startUpload();
    });
  }
  function startUpload() {
    try { if (window.WirdStatusFeed && window.WirdStatusFeed.open) window.WirdStatusFeed.open(); } catch (e) {}
    setTimeout(function () {
      if (document.getElementById("wsf-upsrc")) return;
      var sh = document.createElement("div");
      sh.id = "wsf-upsrc";
      sh.style.cssText = "position:fixed;inset:0;z-index:10007;background:rgba(4,10,8,.5);display:flex;align-items:flex-end";
      sh.innerHTML = '<div style="width:100%;background:var(--surface,#fffdf7);color:var(--text,#1d2a24);border-radius:20px 20px 0 0;padding:14px 14px calc(env(safe-area-inset-bottom,0px) + 16px);direction:rtl">' +
        '<button type="button" id="wsf-up-cam" style="width:100%;text-align:start;border:0;background:transparent;color:inherit;font:inherit;font-size:14px;padding:14px 6px;cursor:pointer">صوّر فيديو دلوقتي</button>' +
        '<button type="button" id="wsf-up-gal" style="width:100%;text-align:start;border:0;background:transparent;color:inherit;font:inherit;font-size:14px;padding:14px 6px;cursor:pointer">اختار من المعرض</button>' +
        '<button type="button" id="wsf-up-x" style="width:100%;text-align:center;border:0;background:transparent;color:inherit;opacity:.65;font:inherit;font-size:13.5px;padding:14px 6px;cursor:pointer">إلغاء</button></div>';
      document.body.appendChild(sh);
      sh.addEventListener("click", function (e) { if (e.target === sh) sh.remove(); });
      sh.querySelector("#wsf-up-x").addEventListener("click", function () { sh.remove(); });
      sh.querySelector("#wsf-up-cam").addEventListener("click", function () { sh.remove(); pickVideo("camera"); });
      sh.querySelector("#wsf-up-gal").addEventListener("click", function () { sh.remove(); pickVideo(); });
    }, 400);
  }
  setInterval(ensureFab, 1500);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ensureFab);
  else ensureFab();

  (function navCss() {
    if (document.getElementById("wsf-navcss")) return;
    var st = document.createElement("style");
    st.id = "wsf-navcss";
    st.textContent =
      "@media (max-width:400px){.wird-nav .wird-nav-btn span{display:none}" +
      ".wird-nav .wird-nav-btn.is-on span{display:block;font-size:10px;line-height:1.15;max-width:100%;overflow:hidden;text-overflow:ellipsis}" +
      ".wird-nav .wird-nav-btn{padding:9px 2px}.wird-nav .wird-nav-btn svg{width:21px;height:21px}" +
      "#wsf-fab{position:absolute;top:-26px;left:50%;transform:translateX(-50%);width:54px;height:54px;border-radius:50%;" +
      "border:4px solid var(--bg,#faf7f0);background:var(--accent,#0e6a5b);color:#fff;font:400 26px/1 system-ui;display:flex;" +
      "align-items:center;justify-content:center;cursor:pointer;box-shadow:0 8px 20px rgba(15,45,35,.3);z-index:6;padding:0}" +
      "#wsf-fab:active{transform:translateX(-50%) scale(.94)}" +
      "#wa-me-nm{max-width:52px !important;font-size:11px !important}" +
      ".wird-brand{white-space:nowrap}}";
    document.head.appendChild(st);
  })();

  function addMoreLinks() {
    var favs = document.getElementById("m-favs");
    if (!favs) return;
    if (authToken() && !document.getElementById("wsf-me-row")) {
      var row = document.createElement("div");
      row.id = "wsf-me-row";
      row.style.cssText = "display:flex;align-items:center;gap:10px;padding:10px 12px;margin:0 0 10px;border:1px solid var(--line,#e4ddcd);border-radius:14px;cursor:pointer;background:var(--surface2,#f4eee1)";
      row.innerHTML = '<div id="wsf-me-av" style="width:42px;height:42px;border-radius:50%;overflow:hidden;flex:0 0 auto;background:#0e6a5b;color:#fff;display:flex;align-items:center;justify-content:center;font:700 16px system-ui"></div>' +
        '<div style="flex:1;min-width:0"><b id="wsf-me-name" style="display:block;font-size:14px">اسمك وصورتك</b>' +
        '<span style="font-size:11.5px;opacity:.65">دوس تغيّر الاسم أو الصورة</span></div>' +
        '<span style="opacity:.45">›</span>';
      var host0 = favs.parentNode && favs.parentNode.parentNode ? favs.parentNode.parentNode : favs.parentNode;
      if (host0) host0.insertBefore(row, host0.firstChild);
      row.addEventListener("click", function () { askUsername(); });
      (function paintMe() {
        var box = row.querySelector("#wsf-me-av"), nm = row.querySelector("#wsf-me-name");
        if (!box || !nm) return;
        var p = myProfile || {};
        box.innerHTML = p.avatar_url ? '<img src="' + pubUrl(p.avatar_url) + '" alt="" style="width:100%;height:100%;object-fit:cover">' : esc(String(p.username || "و").slice(0, 1));
        nm.textContent = p.username && !isAutoName(p) ? p.username : "اسمك وصورتك";
      })();
    }
    if (authToken() && !document.getElementById("wsf-me-link")) {
      var sec0 = document.createElement("div");
      sec0.className = "wird-more-sec";
      sec0.id = "wsf-me-link";
      sec0.innerHTML = '<div class="wird-more-h">حسابك</div>' +
        '<div class="wird-chips"><button type="button" id="wsf-me-open">اسمك وصورتك</button></div>';
      var p0 = favs.parentNode;
      if (p0 && p0.parentNode) p0.parentNode.insertBefore(sec0, p0);
      var b0 = sec0.querySelector("#wsf-me-open");
      if (b0) b0.addEventListener("click", function () { askUsername(); });
    }
    if (!isAdmin()) return;
    if (document.getElementById("wsf-mod-link")) return;
    var sec = document.createElement("div");
    sec.className = "wird-more-sec";
    sec.id = "wsf-mod-link";
    sec.innerHTML = '<div class="wird-more-h">حالات المجتمع</div>' +
      '<div class="wird-chips"><button type="button" id="wsf-mod-open">الحالات المرفوعة</button></div>';
    var parent = favs.parentNode;
    if (parent && parent.parentNode) parent.parentNode.insertBefore(sec, parent);
    var b = sec.querySelector("#wsf-mod-open");
    if (b) b.addEventListener("click", openModeration);
  }

  function headCount(path) {
    return sbFetch(path, { method: "HEAD", headers: { Prefer: "count=exact" } })
      .then(function (r) {
        var cr = r.headers.get("content-range") || "";
        var n = parseInt(cr.split("/")[1], 10);
        return isNaN(n) ? 0 : n;
      }).catch(function () { return 0; });
  }
  function openMine() {
    var s = authToken();
    if (!s || !s.id) { askSignIn(); return; }
    loadProfile().then(function (p) {
      if (!p || isAutoName(p)) { askUsername(); return; }
      var me = s.id;
      var old = document.getElementById("wsf-acc");
      if (old) old.remove();
      var page = document.createElement("div");
      page.id = "wsf-acc";
      page.style.cssText = "position:fixed;inset:0;z-index:10004;background:var(--bg,#faf7f0);color:var(--text,#1d2a24);display:flex;flex-direction:column;overflow:auto;direction:rtl";
      page.innerHTML =
        '<div style="display:flex;align-items:center;padding:12px 14px 4px">' +
          '<button id="wsf-acc-x" type="button" aria-label="إغلاق" style="border:0;background:transparent;font-size:20px;cursor:pointer;color:inherit;padding:6px">✕</button>' +
          '<b style="flex:1;text-align:center;font-size:15px;margin-inline-end:32px">حسابي</b></div>' +
        '<div style="display:flex;flex-direction:column;align-items:center;padding:4px 16px 10px">' +
          '<div id="wsf-me-avatar" style="width:86px;height:86px;border-radius:50%;overflow:hidden;background:#0e6a5b;color:#fff;display:flex;align-items:center;justify-content:center;font:700 30px system-ui"></div>' +
          '<b style="font-size:17px;margin-top:10px">' + esc(p.username) + '</b>' +
          '<button id="wsf-me-edit" type="button" style="margin-top:8px;border:1px solid var(--line,#e4ddcd);background:transparent;color:inherit;border-radius:999px;padding:6px 16px;font:inherit;font-size:12px;cursor:pointer">تعديل الاسم والصورة</button>' +
        '</div>' +
        '<div id="wsf-me-counts" style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;padding:6px 14px 14px;text-align:center">' +
          ['حالات|0', 'إعجابات|0', 'متابعون|0', 'متابَعون|0'].map(function (x, i) {
            var parts = x.split("|");
            return '<div><b data-k="' + i + '" style="display:block;font-size:16px">0</b><span style="font-size:11.5px;opacity:.65">' + parts[0] + '</span></div>';
          }).join('') +
        '</div>' +
        '<div id="wsf-me-grid" style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:0 4px 40px"></div>';
      document.body.appendChild(page);
      page.querySelector("#wsf-acc-x").addEventListener("click", function () { page.remove(); });
      page.querySelector("#wsf-me-edit").addEventListener("click", function () { page.remove(); askUsername(); });
      var avBox = page.querySelector("#wsf-me-avatar");
      avBox.innerHTML = "";
      avBox.appendChild(avatarEl(p, 86));
      var cnt = page.querySelectorAll("#wsf-me-counts b");
      var grid = page.querySelector("#wsf-me-grid");
      var mine = (list || []).filter(function (x) { return x.user_id === me; });
      var emptyBox = null;
      if (!mine.length) {
        emptyBox = document.createElement("div");
        emptyBox.style.cssText = "grid-column:1/-1;text-align:center;padding:26px 10px";
        emptyBox.innerHTML = '<div style="font-size:14px;opacity:.75;margin-bottom:12px">لسه مرفعتش حالات. ارفع أول واحدة تظهر هنا وفي الفيد.</div>';
        var up = document.createElement("button");
        up.type = "button";
        up.textContent = "ارفع حالة";
        up.style.cssText = "border:0;border-radius:12px;padding:11px 26px;background:var(--accent,#0e6a5b);color:#fff;font:inherit;font-weight:700;cursor:pointer";
        up.addEventListener("click", function () { page.remove(); pickVideo(); });
        emptyBox.appendChild(up);
        grid.appendChild(emptyBox);
      } else {
        mine.forEach(function (x) {
          var b = document.createElement("button");
          b.type = "button";
          b.style.cssText = "position:relative;aspect-ratio:9/16;border:0;padding:0;border-radius:8px;overflow:hidden;background:#0b1a15;cursor:pointer";
          var po = posterOf(x);
          b.innerHTML = po ? '<img src="' + po + '" alt="" style="width:100%;height:100%;object-fit:cover" loading="lazy">' : '<span style="color:#f4efe2;font-size:22px">▶</span>';
          b.addEventListener("click", function () {
            page.remove();
            var i = list.indexOf(x);
            if (i >= 0) { paint(i); scroller.scrollTo({ top: scroller.clientHeight * i, behavior: "auto" }); }
          });
          grid.appendChild(b);
        });
      }
      var stats = document.createElement("div");
      stats.id = "wsf-me-stats";
      stats.style.cssText = "padding:0 14px 14px;font-size:12.5px;opacity:.85;text-align:center";
      stats.textContent = "";
      page.insertBefore(stats, grid);
      if (mine.length) {
        var filesQ = mine.map(function (x) { return encodeURIComponent(x.file); }).join(",");
        Promise.all([
          headCount("/rest/v1/wird_views?clip=in.(" + filesQ + ")&select=clip"),
          sbFetch("/rest/v1/wird_views?clip=in.(" + filesQ + ")&select=clip,viewer&limit=5000").then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; })
        ]).then(function (res) {
          var total = res[0] || 0;
          var rows = res[1] || [];
          var per = {}, uniq = {};
          rows.forEach(function (x) { per[x.clip] = (per[x.clip] || 0) + 1; uniq[x.viewer] = 1; });
          var best = "", bestN = 0;
          Object.keys(per).forEach(function (k) { if (per[k] > bestN) { bestN = per[k]; best = k; } });
          var bestT = mine.filter(function (x) { return x.file === best; })[0];
          stats.innerHTML = '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:6px">' +
            '<div><b style="display:block;font-size:15px">' + total + '</b><span style="font-size:11px;opacity:.65">مشاهدة</span></div>' +
            '<div><b style="display:block;font-size:15px">' + Object.keys(uniq).length + '</b><span style="font-size:11px;opacity:.65">مشاهد</span></div>' +
            '<div><b style="display:block;font-size:15px">' + bestN + '</b><span style="font-size:11px;opacity:.65">أقوى حالة</span></div></div>' +
            (bestT ? '<div style="opacity:.65;font-size:11.5px">أقوى حالة: ' + esc((bestT.title || "حالة").slice(0, 40)) + '</div>' : '');
        }).catch(function () {});
      }
      /* الأعداد من الجداول نفسها */
      Promise.all([
        headCount("/rest/v1/wird_clips?user_id=eq." + me + "&select=id"),
        headCount("/rest/v1/wird_follows?followee_id=eq." + me + "&select=follower_id"),
        headCount("/rest/v1/wird_follows?follower_id=eq." + me + "&select=followee_id")
      ]).then(function (n) {
        cnt[0].textContent = n[0];
        cnt[2].textContent = n[1];
        cnt[3].textContent = n[2];
        if (!mine.length) { cnt[1].textContent = "0"; return; }
        var files = mine.map(function (x) { return x.file; }).filter(Boolean);
        if (!files.length) { cnt[1].textContent = "0"; return; }
        var q = files.map(function (f) { return encodeURIComponent(f); }).join(",");
        headCount("/rest/v1/wird_likes?clip=in.(" + q + ")&select=clip").then(function (lk) { cnt[1].textContent = lk; });
      });
    });
  }
  window.WirdAccount = {
    open: function () {
      var s = authToken();
      if (!s || !s.id) { askSignIn(); return; }
      openMine();
    },
    paintButton: function (btn) {
      var s = authToken();
      if (!btn || !s || !s.id) return;
      loadProfile().then(function (p) {
        var nm = btn.querySelector("#wa-me-nm"), av = btn.querySelector("#wa-me-av");
        if (nm) nm.textContent = (p && p.username && !isAutoName(p)) ? p.username : "حسابك";
        if (av) {
          av.innerHTML = "";
          var a = avatarEl(p || { username: "و" }, 24);
          av.appendChild(a);
        }
      });
    }
  };
  window.WirdSetup = { open: askUsername };
  /* لو زر الحساب في الهيدر اترسم قبل ما الموديول يتحمّل، نلوّنه دلوقتي */
  try {
    var hb0 = document.getElementById("wa-btn");
    if (hb0 && hb0.querySelector("#wa-me-nm")) window.WirdAccount.paintButton(hb0);
  } catch (e) {}

  window.WirdStatusFeed = { open: open, close: close, count: function () { return list ? list.length : 0; } };
})();
