/* وِرد — تنبيه قبل الأذان بعشر دقايق
   بيقرا مواقيت اليوم من نفس القائمة اللي التطبيق بيرسمها (#ptimes)،
   فبيتبع المدينة وطريقة الحساب اللي هو مختارها. تنبيه جوّه التطبيق،
   ومعاه إشعار نظام لو المستخدم سمح بيه. */
(function () {
  "use strict";
  var KEY = "wird.presoon.on";
  var firedKey = "";
  var banner = null;
  var times = [];
  var lastBuild = 0;

  function on() {
    var v = null;
    try { v = localStorage.getItem(KEY); } catch (e) {}
    return v === null ? true : v === "1";
  }
  function setOn(v) { try { localStorage.setItem(KEY, v ? "1" : "0"); } catch (e) {} }

  function parseClock(t) {
    var m = /(\d{1,2})\s*[:.]\s*(\d{2})/.exec(t || "");
    if (!m) return null;
    var h = +m[1], mi = +m[2];
    // Arabic markers «ص/م» carry no ASCII word boundary, so look only at what follows the clock
    var tail = t.slice(t.search(/\d{1,2}\s*[:.]\s*\d{2}/)).replace(/^\d{1,2}\s*[:.]\s*\d{2}/, "");
    var isPm = /pm|مساء|م/.test(tail) || /\bpm\b/i.test(t);
    var isAm = /am|ص/.test(tail) || /\bam\b/i.test(t);
    if (isPm && h < 12) h += 12;
    if (isAm && h === 12) h = 0;
    return { h: h, m: mi };
  }

  function readTimes() {
    var list = document.getElementById("ptimes");
    if (!list) return [];
    var out = [];
    var rows = list.querySelectorAll("li");
    for (var i = 0; i < rows.length; i++) {
      var li = rows[i];
      if (li.className && li.className.indexOf("is-sun") >= 0) continue;
      var n = li.querySelector(".pt-name");
      var t = li.querySelector(".pt-time");
      if (!n || !t) continue;
      var name = (n.textContent || "").trim();
      if (/شروق/.test(name)) continue;
      var c = parseClock(t.textContent || "");
      if (!c) continue;
      out.push({ name: name, h: c.h, m: c.m });
    }
    return out;
  }

  function todayAt(h, m) {
    var d = new Date();
    d.setHours(h, m, 0, 0);
    return d;
  }

  function arNum(n) {
    return String(n).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[+d]; });
  }

  function toastMsg(msg) {
    if (typeof toast === "function") { try { toast(msg); return; } catch (e) {} }
  }

  function showBanner(name, mins) {
    if (banner) banner.remove();
    var b = document.createElement("div");
    b.id = "wird-presoon";
    b.style.cssText = "position:fixed;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 84px);" +
      "z-index:9997;background:#0e6a5b;color:#fff;border-radius:18px;padding:14px 16px;display:flex;" +
      "align-items:center;gap:12px;box-shadow:0 14px 40px rgba(6,30,26,.35);font:14px system-ui";
    var txt = document.createElement("div");
    txt.style.cssText = "flex:1;line-height:1.7";
    txt.innerHTML = "<b>باقي " + arNum(mins) + " دقايق على " + name + "</b><br>" +
      '<span style="opacity:.85;font-size:12.5px">جهّز نفسك للصلاة</span>';
    var x = document.createElement("button");
    x.textContent = "✕";
    x.setAttribute("aria-label", "إغلاق");
    x.style.cssText = "border:0;background:rgba(255,255,255,.18);color:#fff;width:34px;height:34px;" +
      "border-radius:50%;font-size:15px;cursor:pointer";
    x.addEventListener("click", function () { b.remove(); banner = null; });
    b.appendChild(txt); b.appendChild(x);
    document.body.appendChild(b);
    banner = b;
    setTimeout(function () { if (banner === b) { b.remove(); banner = null; } }, 90000);
    if ("Notification" in window && Notification.permission === "granted") {
      try { new Notification("وِرد", { body: "باقي " + arNum(mins) + " دقايق على " + name, tag: "wird-presoon" }); } catch (e) {}
    }
    try { if (navigator.vibrate) navigator.vibrate([120, 60, 120]); } catch (e) {}
  }

  function check() {
    if (!on()) return;
    var now = new Date();
    if (now - lastBuild > 60000 || !times.length) {
      times = readTimes();
      lastBuild = now.getTime();
    }
    if (!times.length) return;
    for (var i = 0; i < times.length; i++) {
      var at = todayAt(times[i].h, times[i].m);
      var diff = at - now;
      if (diff <= 0) continue;
      if (diff <= 10 * 60000) {
        var key = now.toDateString() + ":" + times[i].name;
        if (firedKey === key) return;
        firedKey = key;
        var mins = Math.max(1, Math.round(diff / 60000));
        showBanner(times[i].name, mins);
        return;
      }
      return; // first upcoming prayer is further than 10 minutes
    }
  }

  function buildSwitch() {
    var host = document.getElementById("view-prayer");
    if (!host || host.querySelector("#wird-presoon-sw")) return;
    var box = document.createElement("div");
    box.id = "wird-presoon-sw";
    box.style.cssText = "display:flex;align-items:center;gap:10px;margin:10px 2px 2px;padding:12px 14px;" +
      "border:1px solid var(--line);border-radius:14px;background:var(--surface);font-size:13px;color:var(--ink)";
    var label = document.createElement("div");
    label.style.cssText = "flex:1";
    label.textContent = "تنبيه قبل الأذان بـ١٠ دقايق";
    var btn = document.createElement("button");
    btn.type = "button";
    function paint() {
      btn.textContent = on() ? "شغال" : "مقفول";
      btn.style.cssText = "border:0;border-radius:999px;padding:8px 16px;font:inherit;font-size:12.5px;font-weight:700;" +
        "cursor:pointer;background:" + (on() ? "var(--accent,#0e6a5b)" : "var(--soft,#dcebe5)") + ";" +
        "color:" + (on() ? "#fff" : "var(--accent,#0e6a5b)");
    }
    btn.addEventListener("click", function () {
      setOn(!on());
      paint();
      if (on()) {
        toastMsg("هنبهك قبل كل صلاة بعشر دقايق");
        if ("Notification" in window && Notification.permission === "default") {
          try { Notification.requestPermission(); } catch (e) {}
        }
      } else {
        toastMsg("التنبيه اتقفل");
        if (banner) { banner.remove(); banner = null; }
      }
    });
    paint();
    box.appendChild(label); box.appendChild(btn);
    var foot = host.querySelector(".wird-pfoot");
    if (foot && foot.parentNode) foot.parentNode.insertBefore(box, foot.nextSibling);
    else host.insertBefore(box, host.firstChild);
  }

  /* موديولات الميزات اللي بتتحمّل لوحدها — عشان index.html ما يتلمسش تاني */
  var MODV = "52";
  ["wird-hifz.js", "wird-themes.js", "wird-auth.js"].forEach(function (src) {
    if (document.querySelector('script[src^="' + src + '"]')) return;
    var sc = document.createElement("script");
    sc.src = src + "?v=" + MODV;
    document.head.appendChild(sc);
  });

  window.WirdPreSoon = { on: on, setOn: setOn, check: check };
  setInterval(buildSwitch, 1500);
  setInterval(check, 20000);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", buildSwitch);
  else buildSwitch();
})();
