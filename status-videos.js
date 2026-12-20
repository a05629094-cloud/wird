/* وِرد — فيديوهات الحالة
   مكتبة فيديوهات قصيرة (٩:١٦) جاهزة للنشر كحالة واتساب.
   فيديو النهارده بيتغيّر بالتاريخ، وكل فيديو معاه زر تنزيل وزر مشاركة.
   البيانات كلها في status/status-videos.json، والفيديوهات نفسها في status/. */
(function () {
  "use strict";

  var BASE = "status/";
  var ROOT_ID = "status-body";
  var CSS_ID = "wird-status-css";
  var data = null;
  var loading = false;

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
    ".ws-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-top:6px}" +
    ".ws-card{position:relative;border-radius:16px;overflow:hidden;background:var(--surface,#fffdf7);" +
      "border:1px solid var(--line,#e4ddcd);text-decoration:none;display:block}" +
    ".ws-card img{display:block;width:100%;aspect-ratio:9/16;object-fit:cover;background:#0a1512}" +
    ".ws-card b{position:absolute;top:6px;inset-inline-start:6px;font-size:10.5px;font-weight:600;" +
      "background:rgba(10,21,18,.7);color:#f4efe2;padding:3px 8px;border-radius:999px}" +
    ".ws-card span{display:block;padding:8px 9px 9px;font-size:12px;color:var(--ink,#152620);line-height:1.5}" +
    ".ws-card i{display:block;font-style:normal;font-size:10.5px;color:var(--muted,#61756b);margin-top:2px}" +
    ".ws-note{margin:14px 2px 0;font-size:11.5px;color:var(--muted,#61756b);line-height:1.9}" +
    ".ws-load{padding:26px 10px;text-align:center;color:var(--muted,#61756b);font-size:13px}";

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
  function todayVideo(list) {
    var t = isoToday();
    for (var i = 0; i < list.length; i++) { if (list[i].date === t) return list[i]; }
    return list[dayIndex(list.length)];
  }
  function dayIndex(n) {
    var d = new Date();
    var start = new Date(d.getFullYear(), 0, 0);
    var day = Math.floor((d - start) / 86400000);
    return ((day % n) + n) % n;
  }

  function typeLabel(t) {
    if (t === "ayah") return "آية";
    if (t === "dhikr") return "ذكر";
    if (t === "salawat") return "صلاة على النبي";
    if (t === "dua") return "دعاء";
    return "وِرد";
  }

  function downloadName(v) {
    return "wird-status-" + v.id + ".mp4";
  }

  function canShareFiles() {
    try { return !!(navigator.canShare && navigator.share); } catch (e) { return false; }
  }

  function shareVideo(v) {
    var url = BASE + v.file;
    fetch(url).then(function (r) { return r.blob(); }).then(function (b) {
      var f = new File([b], downloadName(v), { type: "video/mp4" });
      if (navigator.canShare && navigator.canShare({ files: [f] })) {
        return navigator.share({ files: [f], title: v.title || "وِرد" });
      }
      throw new Error("no-share");
    }).catch(function () {
      if (typeof toast === "function") toast("المشاركة مش متاحة هنا، استخدم «نزّل»");
    });
  }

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
    var dl = document.createElement("a");
    dl.className = "ws-btn ws-btn-main";
    dl.href = BASE + v.file;
    dl.setAttribute("download", downloadName(v));
    dl.textContent = "نزّل فيديو النهارده";
    acts.appendChild(dl);

    if (canShareFiles()) {
      var sh = document.createElement("button");
      sh.type = "button";
      sh.className = "ws-btn ws-btn-alt";
      sh.textContent = "شارك";
      sh.addEventListener("click", function () { shareVideo(v); });
      acts.appendChild(sh);
    }
    info.appendChild(acts);
    wrap.appendChild(info);
    return wrap;
  }

  function card(v) {
    var a = el("a", "ws-card");
    a.href = BASE + v.file;
    a.setAttribute("download", downloadName(v));
    var img = document.createElement("img");
    img.src = BASE + v.poster;
    img.alt = v.title || "";
    img.loading = "lazy";
    a.appendChild(img);
    a.appendChild(el("b", "", typeLabel(v.type)));
    a.appendChild(el("span", "", (v.title || "") + "<i>" + (v.meta || "") + "</i>"));
    return a;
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

    wrap.appendChild(el("div", "ws-head", '<div class="ws-title" style="font-size:16px">كل الفيديوهات</div>' +
      '<div class="ws-sub">دوس على أي فيديو ينزّل</div>'));
    var grid = el("div", "ws-grid");
    list.forEach(function (v) { grid.appendChild(card(v)); });
    wrap.appendChild(grid);
    wrap.appendChild(el("div", "ws-note",
      "الفيديوهات بمقاس الحالة ٩:١٦ وجاهزة للنشر. نزّل الفيديو من هنا وارفعه حالة من واتساب."));

    root.innerHTML = "";
    root.appendChild(wrap);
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

  window.WirdStatusVideos = { load: load, render: render };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", load);
  } else {
    load();
  }
})();
