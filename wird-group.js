/* وِرد — ختمة جماعية.
   بتعمل ختمة بين أصحابك: كل واحد بياخد أجزاء، وكل واحد بيشوف مين خلّص إيه
   وفاضل كام. المزامنة عبر ntfy.sh (خدمة مجانية من غير حساب ومن غير سيرفر)،
   وكل جهاز بيحتفظ بنسخة عنده فبتفضل تشتغل أوفلاين.
   الرابط: wird-islam.pages.dev/?g=<معرّف الختمة> */
(function () {
  "use strict";

  var KEY = "wird.group.v1";
  var HOST = "https://ntfy.envs.net/";
  var JUZ = 30;
  var POLL_MS = 25000;

  function pad2(n) { return ("0" + n).slice(-2); }
  function dkey(d) { d = d || new Date(); return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()); }
  function rid(n) {
    var s = "abcdefghijkmnpqrstuvwxyz23456789", o = "";
    for (var i = 0; i < (n || 12); i++) o += s[Math.floor(Math.random() * s.length)];
    return o;
  }
  function get() {
    var o = null;
    try { o = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {}
    if (!o || typeof o !== "object") o = {};
    if (!o.me) { o.me = rid(10); set(o); }
    return o;
  }
  function set(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) {
    return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
  }); }

  /* ---------- المزامنة ---------- */
  function publish() {
    var g = get().group;
    if (!g) return Promise.resolve(false);
    var body = JSON.stringify({ v: 1, g: g, at: Date.now() });
    return fetch(HOST + topicOf(g.id), {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: body
    }).then(function (r) { return r.ok; }).catch(function () { return false; });
  }
  function topicOf(id) { return "wird-kh-" + id; }

  function pull() {
    var o = get();
    var g = o.group;
    if (!g) return Promise.resolve(false);
    return fetch(HOST + topicOf(g.id) + "/json?poll=1&since=all&poll=1", { cache: "no-store" })
      .then(function (r) { return r.text(); })
      .then(function (txt) {
        var best = null;
        String(txt || "").split("\n").forEach(function (line) {
          line = line.trim();
          if (!line) return;
          var m = null;
          try { m = JSON.parse(line); } catch (e) { return; }
          if (!m || m.event !== "message" || !m.message) return;
          var p = null;
          try { p = JSON.parse(m.message); } catch (e) { return; }
          if (!p || !p.g || p.g.id !== g.id) return;
          if (!best || (p.at || 0) > (best.at || 0)) best = p;
        });
        if (!best) return false;
        var merged = merge(g, best.g);
        o.group = merged;
        o.lastSync = Date.now();
        set(o);
        paint();
        return true;
      }).catch(function () { return false; });
  }

  function merge(local, remote) {
    if (!local || !remote) return local || remote;
    var out = {
      id: remote.id, name: remote.name || local.name, owner: remote.owner || local.owner,
      created: Math.min(local.created || Date.now(), remote.created || Date.now()),
      members: []
    };
    var byId = {};
    (local.members || []).forEach(function (m) { byId[m.i] = m; });
    (remote.members || []).forEach(function (m) {
      var cur = byId[m.i];
      if (!cur || (m.t || 0) >= (cur.t || 0)) byId[m.i] = m;
    });
    out.members = Object.keys(byId).map(function (k) { return byId[k]; });
    return out;
  }

  function touch(member) {
    member.t = Date.now();
    return member;
  }
  function me() {
    var o = get();
    if (!o.group) return null;
    for (var i = 0; i < o.group.members.length; i++) if (o.group.members[i].i === o.me) return o.group.members[i];
    return null;
  }
  function doneCount(g) {
    var n = 0;
    (g.members || []).forEach(function (m) { n += (m.d || []).length; });
    return n;
  }

  /* ---------- الواجهة ---------- */
  var CSS = ".wg-card{margin:10px 0 4px;background:var(--surface);border:1px solid var(--line);" +
    "border-radius:var(--r-sm);padding:14px}" +
    ".wg-top{display:flex;align-items:baseline;gap:8px;margin-bottom:6px}" +
    ".wg-top b{flex:1;font-size:14px;color:var(--ink);font-weight:700}" +
    ".wg-pct{font-size:12px;font-weight:700;color:var(--accent);background:var(--soft);border-radius:999px;padding:4px 10px}" +
    ".wg-sub{font-size:11.5px;color:var(--muted);line-height:1.85;margin:0 0 10px}" +
    ".wg-bar{height:8px;border-radius:999px;background:var(--soft);overflow:hidden;margin-bottom:10px}" +
    ".wg-bar i{display:block;height:100%;background:var(--accent);border-radius:999px}" +
    ".wg-mem{display:flex;align-items:center;gap:8px;padding:7px 0;border-top:1px solid var(--line);font-size:12.5px}" +
    ".wg-mem:first-of-type{border-top:0}" +
    ".wg-mem .nm{flex:1;color:var(--ink);font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
    ".wg-mem .pt{font-size:11px;color:var(--muted);max-width:52%;text-align:left}" +
    ".wg-mem .ok{color:var(--accent);font-size:14px}" +
    ".wg-acts{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap}" +
    ".wg-acts button{flex:1 1 45%;border:1px solid var(--line);background:var(--surface);color:var(--ink);" +
    "border-radius:12px;padding:10px 8px;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer}" +
    ".wg-acts button.go{background:var(--accent);color:var(--on-accent);border-color:var(--accent)}" +
    ".wg-sheet{position:fixed;inset:0;z-index:9998;background:rgba(8,20,17,.72);display:flex;" +
    "align-items:flex-end;justify-content:center;padding:0}" +
    ".wg-panel{width:100%;max-width:520px;background:var(--surface);color:var(--ink);border-radius:22px 22px 0 0;" +
    "padding:18px 16px calc(env(safe-area-inset-bottom,0px) + 18px);direction:rtl;max-height:88vh;overflow:auto;" +
    "font-family:var(--font-ui);box-shadow:0 -12px 40px rgba(0,0,0,.35)}" +
    ".wg-panel h2{margin:0 0 4px;font-size:16px;font-weight:700}" +
    ".wg-panel p{margin:0 0 12px;font-size:12px;color:var(--muted);line-height:1.9}" +
    ".wg-f{margin-bottom:10px}" +
    ".wg-f label{display:block;font-size:11.5px;color:var(--muted);margin-bottom:4px}" +
    ".wg-f input,.wg-f select{width:100%;box-sizing:border-box;border:1px solid var(--line);border-radius:12px;" +
    "padding:11px 12px;font:inherit;font-size:13.5px;background:var(--bg);color:var(--ink)}" +
    ".wg-go{width:100%;border:0;border-radius:14px;padding:14px;font:inherit;font-weight:700;font-size:14px;" +
    "background:var(--accent);color:var(--on-accent);cursor:pointer;margin-top:4px}" +
    ".wg-x{width:100%;border:0;background:transparent;color:var(--muted);font:inherit;font-size:12.5px;" +
    "padding:12px;cursor:pointer}" +
    ".wg-link{display:flex;gap:8px;margin:10px 0}" +
    ".wg-link input{flex:1;min-width:0;border:1px solid var(--line);border-radius:10px;padding:9px;font:inherit;" +
    "font-size:11.5px;background:var(--bg);color:var(--ink);direction:ltr}" +
    ".wg-link button{border:0;border-radius:10px;padding:9px 12px;background:var(--accent);" +
    "color:var(--on-accent);font:inherit;font-size:12px;font-weight:700;cursor:pointer}";


  /* ألوان التطبيق نفسه (نهاري/ليلي) عشان الشيت يطلع بنفس الستايل */
  function themeVars(el) {
    var app = document.querySelector(".wird-app");
    if (!app || !window.getComputedStyle) return;
    var cs = getComputedStyle(app);
    ["--surface", "--surface2", "--ink", "--muted", "--line", "--accent", "--on-accent",
      "--soft", "--gold", "--bg", "--bg2", "--r-sm", "--font-ui", "--font-dua"].forEach(function (k) {
      var v = cs.getPropertyValue(k).trim();
      if (v) el.style.setProperty(k, v);
    });
  }

  function css() {
    if (document.getElementById("wg-css")) return;
    var s = document.createElement("style");
    s.id = "wg-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function inviteLink(id) {
    return location.origin + location.pathname + "?g=" + id;
  }

  function mount() {
    var view = document.getElementById("view-quran");
    if (!view) return;
    css();
    var card = document.getElementById("wg-card");
    if (!card) {
      card = document.createElement("div");
      card.className = "wg-card";
      card.id = "wg-card";
      var after = view.querySelector("#khatma-body");
      if (after && after.parentNode) after.parentNode.insertBefore(card, after.nextSibling);
      else view.insertBefore(card, view.firstChild);
    }
    paint();
  }

  function paint() {
    var card = document.getElementById("wg-card");
    if (!card) return;
    var o = get(), g = o.group;
    if (!g) {
      card.innerHTML = '<div class="wg-top"><b>ختمة جماعية</b></div>' +
        '<p class="wg-sub">اعزم أصحابك على ختمة، كل واحد ياخد أجزاء، وكل واحد يشوف مين خلّص إيه وفاضل كام.</p>' +
        '<div class="wg-acts"><button type="button" class="go" data-wg="new">اعمل ختمة جماعية</button>' +
        '<button type="button" data-wg="join">عندي رابط ختمة</button></div>';
      return;
    }
    var done = doneCount(g), pct = Math.round((done / JUZ) * 100);
    var mine = me();
    var html = '<div class="wg-top"><b>' + esc(g.name) + '</b><span class="wg-pct">' + done + " من " + JUZ + "</span></div>" +
      '<div class="wg-bar"><i style="width:' + pct + '%"></i></div>' +
      '<p class="wg-sub">خلصتوا ' + done + " جزء من " + JUZ + " — فاضل " + (JUZ - done) + " جزء.</p>";
    (g.members || []).forEach(function (m) {
      var parts = (m.p || []).slice().sort(function (a, b) { return a - b; });
      var d = (m.d || []).length;
      var isMe = mine && m.i === mine.i;
      html += '<div class="wg-mem"><span class="nm">' + esc(m.n) + (isMe ? " (إنت)" : "") + "</span>" +
        '<span class="pt">' + (parts.length ? "جزء " + parts.join(", ") : "مفيش أجزاء") + "</span>" +
        '<span class="ok">' + d + " من " + parts.length + "</span></div>";
    });
    html += '<div class="wg-acts">' +
      (mine ? '<button type="button" class="go" data-wg="mine">علّم جزئي اللي خلّصته</button>' : "") +
      '<button type="button" data-wg="invite">لينك الدعوة</button>' +
      '<button type="button" data-wg="sync">تحديث</button>' +
      '<button type="button" data-wg="leave">خروج من الختمة</button>' +
      "</div>";
    if (o.lastSync) html += '<p class="wg-sub" style="margin-top:8px">آخر تحديث: ' + new Date(o.lastSync).toLocaleTimeString("ar-EG") + "</p>";
    card.innerHTML = html;
  }

  /* ---------- شيتات ---------- */
  function closeSheet() {
    var s = document.getElementById("wg-sheet");
    if (s) s.remove();
  }
  function openSheet(html) {
    closeSheet();
    css();
    var w = document.createElement("div");
    w.className = "wg-sheet";
    w.id = "wg-sheet";
    w.innerHTML = '<div class="wg-panel">' + html + "</div>";
    themeVars(w);
    w.addEventListener("click", function (e) { if (e.target === w) closeSheet(); });
    document.body.appendChild(w);
    return w;
  }

  function sheetNew() {
    openSheet("<h2>ختمة جماعية جديدة</h2>" +
      "<p>اختار اسم للختمة وعدد الأجزاء اللي كل واحد ياخدها. بعدها هتلاقي لينك تبعته لأصحابك على واتساب.</p>" +
      '<div class="wg-f"><label>اسم الختمة</label><input id="wg-n" placeholder="ختمة صحابي" maxlength="40" /></div>' +
      '<div class="wg-f"><label>اسمك</label><input id="wg-me" placeholder="اسمك" maxlength="24" /></div>' +
      '<div class="wg-f"><label>عدد الأجزاء لكل واحد</label><select id="wg-p">' +
      [1, 2, 3, 5].map(function (n) { return '<option value="' + n + '">' + n + (n === 1 ? " جزء" : " أجزاء") + "</option>"; }).join("") +
      "</select></div>" +
      '<button type="button" class="wg-go" id="wg-create">اعمل الختمة</button>' +
      '<button type="button" class="wg-x" data-wg="close">إلغاء</button>');
    var nm = document.getElementById("wg-me");
    var o = get();
    if (nm && o.myName) nm.value = o.myName;
    document.getElementById("wg-create").addEventListener("click", function () {
      var name = (document.getElementById("wg-n").value || "").trim() || "ختمة جماعية";
      var myName = (document.getElementById("wg-me").value || "").trim();
      var per = parseInt(document.getElementById("wg-p").value, 10) || 1;
      if (!myName) { document.getElementById("wg-me").focus(); return; }
      var o2 = get();
      o2.myName = myName;
      var id = rid(12);
      var mineParts = [];
      for (var i = 1; i <= per && i <= JUZ; i++) mineParts.push(i);
      o2.group = {
        id: id, name: name, owner: o2.me, created: Date.now(),
        members: [touch({ i: o2.me, n: myName, p: mineParts, d: [] })]
      };
      set(o2);
      closeSheet();
      paint();
      publish().then(function () { showInvite(); });
    });
  }

  function sheetJoin(preId) {
    openSheet("<h2>انضم لختمة</h2>" +
      "<p>اكتب اسمك وهتاخد أول أجزاء فاضية في الختمة.</p>" +
      '<div class="wg-f"><label>اسمك</label><input id="wg-me2" placeholder="اسمك" maxlength="24" /></div>' +
      '<button type="button" class="wg-go" id="wg-join">انضم</button>' +
      '<button type="button" class="wg-x" data-wg="close">إلغاء</button>');
    var inp = document.getElementById("wg-me2");
    var o = get();
    if (o.myName) inp.value = o.myName;
    document.getElementById("wg-join").addEventListener("click", function () {
      var nm = (inp.value || "").trim();
      if (!nm) { inp.focus(); return; }
      var id = preId || promptId();
      if (!id) return;
      joinGroup(id, nm);
    });
  }
  function promptId() {
    var v = window.prompt("حط لينك الختمة أو كودها");
    if (!v) return null;
    var m = String(v).match(/[?&]g=([a-z0-9]{6,20})/i);
    if (m) return m[1];
    v = String(v).trim();
    return /^[a-z0-9]{6,20}$/i.test(v) ? v : null;
  }

  function joinGroup(id, name) {
    var o = get();
    o.myName = name;
    // بنقرا الختمة من ntfy الأول عشان نعرف الأجزاء الماخوذة
    fetch(HOST + topicOf(id) + "/json?poll=1&since=all", { cache: "no-store" })
      .then(function (r) { return r.text(); })
      .then(function (txt) {
        var best = null;
        String(txt || "").split("\n").forEach(function (line) {
          if (!line.trim()) return;
          var m = null;
          try { m = JSON.parse(line); } catch (e) { return; }
          if (!m || m.event !== "message" || !m.message) return;
          var p = null;
          try { p = JSON.parse(m.message); } catch (e) { return; }
          if (!p || !p.g || p.g.id !== id) return;
          if (!best || (p.at || 0) > (best.at || 0)) best = p;
        });
        var g = best ? best.g : { id: id, name: "ختمة جماعية", members: [] };
        var taken = [];
        (g.members || []).forEach(function (m) { taken = taken.concat(m.p || []); });
        var free = [];
        for (var i = 1; i <= JUZ && free.length < 2; i++) if (taken.indexOf(i) < 0) free.push(i);
        var exists = (g.members || []).filter(function (m) { return m.i === o.me; })[0];
        if (!exists) g.members.push(touch({ i: o.me, n: name, p: free, d: [] }));
        g.members = (g.members || []).map(function (m) { return m.i === o.me ? touch(m) : m; });
        o.group = g;
        set(o);
        closeSheet();
        paint();
        publish();
      })
      .catch(function () {
        var o2 = get();
        o2.group = { id: id, name: "ختمة جماعية", members: [touch({ i: o2.me, n: name, p: [1, 2], d: [] })] };
        set(o2);
        closeSheet();
        paint();
        publish();
      });
  }

  function showInvite() {
    var o = get(), g = o.group;
    if (!g) return;
    var link = inviteLink(g.id);
    openSheet("<h2>ابعت اللينك لأصحابك</h2>" +
      "<p>أي حد يفتح اللينك ويكتب اسمه هينضم للختمة وياخد أجزاء فاضية، وتقدّم الكل هيبان عند الكل.</p>" +
      '<div class="wg-link"><input id="wg-l" readonly value="' + esc(link) + '" /><button type="button" id="wg-cp">نسخ</button></div>' +
      '<button type="button" class="wg-go" id="wg-wa">ابعتها على واتساب</button>' +
      '<button type="button" class="wg-x" data-wg="close">تمام</button>');
    var copy = document.getElementById("wg-cp");
    copy.addEventListener("click", function () {
      var inp = document.getElementById("wg-l");
      inp.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) {}
      if (!ok && navigator.clipboard) navigator.clipboard.writeText(link).catch(function () {});
      copy.textContent = "اتنسخ ✓";
    });
    document.getElementById("wg-wa").addEventListener("click", function () {
      var txt = "تعالى نعمل ختمة قرآن مع بعض في تطبيق وِرد: " + link;
      location.href = "https://wa.me/?text=" + encodeURIComponent(txt);
    });
  }

  function sheetMine() {
    var o = get(), m = me();
    if (!m) return;
    var html = "<h2>أجزاءك</h2><p>علّم الأجزاء اللي خلّصتها.</p>";
    (m.p || []).slice().sort(function (a, b) { return a - b; }).forEach(function (j) {
      var on = (m.d || []).indexOf(j) >= 0;
      html += '<div class="wg-mem"><span class="nm">الجزء ' + j + "</span>" +
        '<button type="button" class="wg-go" style="width:auto;padding:8px 14px;margin:0" data-wg-j="' + j + '">' +
        (on ? "خلّصته ✓" : "علّمه خلص") + "</button></div>";
    });
    html += '<button type="button" class="wg-x" data-wg="close">تمام</button>';
    openSheet(html);
  }

  document.addEventListener("click", function (ev) {
    var t = ev.target.closest ? ev.target.closest("[data-wg],[data-wg-j]") : null;
    if (!t) return;
    if (t.hasAttribute("data-wg-j")) {
      ev.preventDefault();
      var j = parseInt(t.getAttribute("data-wg-j"), 10);
      var o = get(), m = me();
      if (!m) return;
      m.d = m.d || [];
      var idx = m.d.indexOf(j);
      if (idx >= 0) m.d.splice(idx, 1); else m.d.push(j);
      touch(m);
      set(o);
      paint();
      sheetMine();
      publish();
      return;
    }
    var act = t.getAttribute("data-wg");
    ev.preventDefault();
    if (act === "new") sheetNew();
    else if (act === "join") sheetJoin();
    else if (act === "invite") showInvite();
    else if (act === "mine") sheetMine();
    else if (act === "sync") { t.textContent = "…"; pull().then(function () { paint(); }); }
    else if (act === "close") closeSheet();
    else if (act === "leave") {
      if (!window.confirm("هتخرج من الختمة الجماعية على الجهاز ده؟")) return;
      var o = get();
      if (o.group && o.me) o.group.members = (o.group.members || []).filter(function (m) { return m.i !== o.me; });
      set(o);
      publish().then(function () { paint(); });
    }
  }, true);

  /* ---------- تشغيل ---------- */
  function fromUrl() {
    var m = location.search.match(/[?&]g=([a-z0-9]{6,20})/i);
    return m ? m[1] : null;
  }

  function boot() {
    mount();
    var id = fromUrl();
    var o = get();
    if (id && (!o.group || o.group.id !== id)) {
      setTimeout(function () { sheetJoin(id); }, 900);
    } else if (o.group) {
      pull();
      setInterval(function () {
        if (document.visibilityState === "visible" && !document.getElementById("view-quran").hidden) pull();
      }, POLL_MS);
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else setTimeout(boot, 500);
  window.addEventListener("load", function () { setTimeout(boot, 1400); });

  window.WirdGroup = {
    current: function () { return get().group || null; },
    sync: pull
  };
})();
