/* وِرد — تنبيهات حقيقية لأذكار الصباح والمساء وللورد اليومي.
   الإشعارات بتطلع من الـ Service Worker (مش من الصفحة)، فبتفضل شغالة
   والتطبيق في الخلفية أو مقفول. الجدول بيتحفظ في الكاش، والـ SW بيقراه
   في وقته. لو المتصفح بيدعم Periodic Background Sync بنسجّله كمان، فالتنبيه
   بيوصل والتطبيق مقفول.
   بيتحكم في: window.WirdNotify (open/refresh/test) */
(function () {
  "use strict";

  var KEY = "wird.notify.v1";
  var CACHE = "wird-sched";
  var ENTRY = "/__wird/schedule.json";
  var DEF = { on: false, m: "06:00", e: "18:00", w: "21:00", mOn: true, eOn: true, wOn: true };

  function cfg() {
    var o = null;
    try { o = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {}
    var c = Object.assign({}, DEF, o || {});
    if (!/^\d{1,2}:\d{2}$/.test(c.m)) c.m = DEF.m;
    if (!/^\d{1,2}:\d{2}$/.test(c.e)) c.e = DEF.e;
    if (!/^\d{1,2}:\d{2}$/.test(c.w)) c.w = DEF.w;
    return c;
  }
  function saveCfg(c) {
    try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {}
  }
  function has() { return typeof Notification !== "undefined" && "serviceWorker" in navigator; }
  function perm() { return has() ? Notification.permission : "denied"; }
  function pad2(n) { return ("0" + n).slice(-2); }
  function todayKey(d) { d = d || new Date(); return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()); }

  /* ---------- الجدول ---------- */
  function items() {
    var c = cfg();
    var out = [];
    if (c.mOn) out.push({
      id: "m", time: c.m, title: "أذكار الصباح",
      body: "وقت أذكار الصباح — افتح وِرد واقراها في دقيقتين.",
      url: "./?wird=adhkar&ch=morning"
    });
    if (c.eOn) out.push({
      id: "e", time: c.e, title: "أذكار المساء",
      body: "وقت أذكار المساء — خد دقيقتين قبل ما اليوم يخلص.",
      url: "./?wird=adhkar&ch=evening"
    });
    if (c.wOn) out.push({
      id: "w", time: c.w, title: "وردك اليومي",
      body: "لسه مخلصتش ورد النهاردة — افتح وِرد وكمّل.",
      url: "./?wird=daily"
    });
    return out;
  }

  function withCache(fn) {
    if (!("caches" in window)) return Promise.resolve(null);
    return caches.open(CACHE).then(function (c) { return fn(c); }).catch(function () { return null; });
  }
  function writeSchedule() {
    var c = cfg();
    var payload = { on: c.on && perm() === "granted", items: items(), at: Date.now() };
    return withCache(function (cache) {
      return cache.put(ENTRY, new Response(JSON.stringify(payload), {
        headers: { "Content-Type": "application/json" }
      }));
    });
  }

  function reg() {
    if (!has()) return Promise.reject(new Error("nosupport"));
    return navigator.serviceWorker.ready;
  }
  function ping() {
    return reg().then(function (r) {
      if (r && r.active) r.active.postMessage({ type: "wird-check" });
    }).catch(function () {});
  }

  function ask() {
    if (!has()) return Promise.resolve("denied");
    if (Notification.permission === "granted") return Promise.resolve("granted");
    if (Notification.permission === "denied") return Promise.resolve("denied");
    return Notification.requestPermission().catch(function () { return "denied"; });
  }

  function enable() {
    return ask().then(function (p) {
      var c = cfg();
      c.on = p === "granted";
      saveCfg(c);
      if (p !== "granted") { paint(); return p; }
      return writeSchedule().then(function () {
        return reg().then(function (r) {
          if (r && "periodicSync" in r) {
            return r.periodicSync.register("wird-daily", { minInterval: 6 * 3600 * 1000 })
              .catch(function () {});
          }
        });
      }).then(function () {
        // مانعش التطبيق يبعت نفس التنبيه تاني من المسار القديم
        muteLegacy();
        return ping();
      }).then(function () { paint(); return p; });
    });
  }
  function disable() {
    var c = cfg();
    c.on = false;
    saveCfg(c);
    writeSchedule();
    return reg().then(function (r) {
      if (r && "periodicSync" in r && r.periodicSync.unregister) {
        return r.periodicSync.unregister("wird-daily").catch(function () {});
      }
    }).catch(function () {}).then(function () { paint(); });
  }

  /* المسار القديم (index.html) بيبعت إشعار تاني لو state.rem.on مفتوح.
     بنقفله لما نظامنا يشتغل، عشان مفيش تنبيه مكرر. */
  function muteLegacy() {
    try {
      var raw = localStorage.getItem("wird.state.v1");
      if (!raw) return;
      var st = JSON.parse(raw);
      if (st && st.rem && st.rem.on) {
        st.rem.on = false;
        localStorage.setItem("wird.state.v1", JSON.stringify(st));
      }
    } catch (e) {}
  }

  /* ---------- تجربة ---------- */
  function test() {
    return enable().then(function (p) {
      if (p !== "granted") return p;
      return reg().then(function (r) {
        return r.showNotification("وِرد — تجربة", {
          body: "كده التنبيهات شغالة. هتوصلك أذكار الصباح والمساء ووردك اليومي.",
          icon: "icon-192.png",
          badge: "favicon-192.png",
          tag: "wird-test",
          dir: "rtl",
          lang: "ar",
          data: { url: "./" }
        });
      }).then(function () { return "ok"; });
    }).catch(function () { return "fail"; });
  }

  /* ---------- الواجهة ---------- */
  var CSS = ".wn-card{margin:12px 0 4px;background:var(--surface);border:1px solid var(--line);border-radius:var(--r-sm);padding:14px}" +
    ".wn-head{display:flex;align-items:center;gap:8px;margin-bottom:6px}" +
    ".wn-head b{font-size:14px;color:var(--ink);flex:1}" +
    ".wn-sub{font-size:11.5px;color:var(--muted);line-height:1.85;margin:0 0 10px}" +
    ".wn-rows{display:flex;flex-direction:column;gap:8px}" +
    ".wn-row{display:flex;align-items:center;gap:8px;background:var(--soft);border-radius:12px;padding:8px 10px}" +
    ".wn-row span{flex:1;font-size:13px;color:var(--ink);font-weight:600}" +
    ".wn-row input[type=time]{border:1px solid var(--line);background:var(--surface);color:var(--ink);" +
    "border-radius:9px;padding:6px 8px;font:inherit;font-size:12.5px}" +
    ".wn-row .wn-x{border:0;background:transparent;color:var(--muted);font-size:15px;cursor:pointer;padding:2px 4px}" +
    ".wn-row.is-off{opacity:.45}" +
    ".wn-main{width:100%;margin-top:10px;border:0;border-radius:12px;padding:12px;font:inherit;font-weight:700;" +
    "font-size:13.5px;background:var(--accent);color:var(--on-accent);cursor:pointer}" +
    ".wn-main.is-off{background:var(--soft);color:var(--ink);border:1px solid var(--line)}" +
    ".wn-mini{border:0;background:transparent;color:var(--accent);font:inherit;font-size:12px;" +
    "font-weight:700;text-decoration:underline;cursor:pointer;padding:8px 0 0}" +
    ".wn-state{font-size:11px;color:var(--gold);margin-top:8px;line-height:1.8}";

  var mounted = false;
  function mount() {
    if (mounted) return;
    var view = document.getElementById("view-adhkar");
    if (!view) return;
    mounted = true;
    var s = document.createElement("style");
    s.textContent = CSS;
    document.head.appendChild(s);
    var card = document.createElement("div");
    card.className = "wn-card";
    card.id = "wn-card";
    var anchor = view.querySelector("#daily-body") || view.firstChild;
    view.insertBefore(card, anchor);
    paint();
  }

  function paint() {
    var card = document.getElementById("wn-card");
    if (!card) return;
    var c = cfg(), p = perm();
    var on = c.on && p === "granted";
    var rows = [
      { k: "mOn", t: "m", label: "أذكار الصباح" },
      { k: "eOn", t: "e", label: "أذكار المساء" },
      { k: "wOn", t: "w", label: "الورد اليومي" }
    ];
    var html = '<div class="wn-head"><b>التنبيهات</b></div>' +
      '<p class="wn-sub">إشعارات نظام بتوصلك من غير ما التطبيق يكون مفتوح: ' +
      'أذكار الصباح والمساء ووردك اليومي.</p><div class="wn-rows">';
    rows.forEach(function (r) {
      var isOn = on && c[r.k];
      html += '<div class="wn-row' + (isOn ? "" : " is-off") + '">' +
        '<span>' + r.label + '</span>' +
        '<input type="time" data-wn-t="' + r.t + '" value="' + c[r.t] + '" aria-label="وقت ' + r.label + '" />' +
        '<button type="button" class="wn-x" data-wn-toggle="' + r.k + '" aria-label="تشغيل/إيقاف">' +
        (isOn ? "✓" : "○") + "</button></div>";
    });
    html += "</div>" +
      '<button type="button" class="wn-main' + (on ? "" : " is-off") + '" data-wn-main="1">' +
      (on ? "التنبيهات شغالة — إيقاف" : "شغّل التنبيهات") + "</button>" +
      '<button type="button" class="wn-mini" data-wn-test="1">جرّب إشعار دلوقتي</button>';
    if (p === "denied") {
      html += '<div class="wn-state">الإشعارات مقفولة من إعدادات المتصفح. افتح إعدادات الموقع في كروم ← الإشعارات ← سماح.</div>';
    } else if (on) {
      html += '<div class="wn-state">بيوصل والتطبيق مقفول على أندرويد لما كروم يسمح بالتشغيل في الخلفية؛ الوقت بالظبط بيشتغل والتطبيق مفتوح أو في الخلفية.</div>';
    }
    card.innerHTML = html;
  }

  document.addEventListener("click", function (ev) {
    var t = ev.target.closest ? ev.target.closest("[data-wn-main],[data-wn-toggle],[data-wn-test]") : null;
    if (!t) return;
    ev.preventDefault();
    if (t.hasAttribute("data-wn-main")) {
      var c = cfg();
      if (c.on && perm() === "granted") disable();
      else enable();
      return;
    }
    if (t.hasAttribute("data-wn-test")) {
      test().then(function (p) {
        if (p === "ok" || p === "granted") return;
        paint();
        var card = document.getElementById("wn-card");
        if (!card || card.querySelector(".wn-state")) return;
        var msg = document.createElement("div");
        msg.className = "wn-state";
        msg.textContent = p === "denied"
          ? "الإشعارات مقفولة من إعدادات المتصفح. افتح إعدادات الموقع في كروم ← الإشعارات ← سماح."
          : "المتصفح مش سامح بالإشعارات دلوقتي. جرّب تسمح بيها من إعدادات الموقع وجرّب تاني.";
        card.appendChild(msg);
      });
      return;
    }
    var k = t.getAttribute("data-wn-toggle");
    var cc = cfg();
    cc[k] = !cc[k];
    saveCfg(cc);
    if (cc.on && perm() === "granted") { writeSchedule(); ping(); }
    paint();
  }, true);

  document.addEventListener("change", function (ev) {
    var t = ev.target;
    if (!t || !t.getAttribute || !t.getAttribute("data-wn-t")) return;
    var v = String(t.value || "");
    if (!/^\d{1,2}:\d{2}$/.test(v)) return;
    var c = cfg();
    c[t.getAttribute("data-wn-t")] = v;
    saveCfg(c);
    writeSchedule();
    ping();
  }, true);

  /* ---------- التشغيل ---------- */
  function boot() {
    mount();
    if (cfg().on && perm() === "granted") {
      writeSchedule();
      ping();
      setInterval(ping, 60000);
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else setTimeout(boot, 300);
  window.addEventListener("load", function () { setTimeout(boot, 600); });

  window.WirdNotify = {
    open: function () { mount(); var v = document.getElementById("view-adhkar"); if (v) { try { document.querySelector('[data-tab="adhkar"]').click(); } catch (e) {} } },
    refresh: function () { writeSchedule(); return ping(); },
    test: test,
    state: function () { return { cfg: cfg(), perm: perm() }; }
  };
})();
