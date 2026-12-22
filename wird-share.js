/* وِرد — «انشر تقدمي» (صورة ستوري جاهزة) + ملخص الأسبوع اللي فات.
   الصورة بتتعمل على الجهاز (canvas) وبعدها تنزّل أو تتبعت على واتساب/ستوري.
   الملخص بيظهر أول ما التطبيق يفتح، مرة واحدة كل أسبوع. */
(function () {
  "use strict";

  var KEY = "wird.share.v1";
  function st() { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { return {}; } }
  function setSt(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function appState() { try { return JSON.parse(localStorage.getItem("wird.state.v1") || "{}"); } catch (e) { return {}; } }
  function pad2(n) { return ("0" + n).slice(-2); }
  function dkey(d) { d = d || new Date(); return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()); }
  function dayBack(n) { return dkey(new Date(Date.now() - n * 86400000)); }

  /* ---------- أرقام الأسبوع ---------- */
  function weekStats(days) {
    var s = appState();
    var stats = s.stats || {}, prayers = s.prayers || {}, streak = s.streak || {};
    var tasbih = 0, pages = 0, salah = 0, active = 0;
    for (var i = 0; i < days; i++) {
      var k = dayBack(i);
      var row = stats[k] || {};
      var d = parseInt(row.dhikr, 10) || 0;
      var p = row.pages ? Object.keys(row.pages).length : 0;
      tasbih += d;
      pages += p;
      var pr = prayers[k] || {};
      var n = ["fajr", "dhuhr", "asr", "maghrib", "isha"].filter(function (x) { return pr[x]; }).length;
      salah += n;
      if (d || p || n || streak[k]) active++;
    }
    var run = 0;
    for (var j = 0; j < 400; j++) {
      var kk = dayBack(j);
      if (streak[kk]) run++;
      else if (j > 0) break;
    }
    return { tasbih: tasbih, pages: pages, salah: salah, active: active, run: run, days: days };
  }

  /* ---------- صورة الستوري ---------- */
  function loadIcon() {
    return new Promise(function (res) {
      var im = new Image();
      im.crossOrigin = "anonymous";
      im.onload = function () { res(im); };
      im.onerror = function () { res(null); };
      im.src = "icon-192.png?v=15";
    });
  }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  function draw(data) {
    var W = 1080, H = 1920;
    var cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    var c = cv.getContext("2d");
    c.direction = "rtl";
    c.textAlign = "center";

    var g = c.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#0e6a5b");
    g.addColorStop(0.55, "#0a5a4d");
    g.addColorStop(1, "#073b34");
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);

    // زخرفة خفيفة
    c.globalAlpha = 0.07;
    c.strokeStyle = "#ffffff";
    for (var i = 0; i < 5; i++) {
      c.lineWidth = 2;
      c.beginPath();
      c.arc(W / 2, H * 0.42, 250 + i * 90, 0, Math.PI * 2);
      c.stroke();
    }
    c.globalAlpha = 1;

    return loadIcon().then(function (icon) {
      if (icon) {
        c.save();
        roundRect(c, W / 2 - 76, 150, 152, 152, 34);
        c.clip();
        c.drawImage(icon, W / 2 - 76, 150, 152, 152);
        c.restore();
      }
      c.fillStyle = "#f7f3ea";
      c.font = "700 76px 'Noto Sans Arabic', system-ui, sans-serif";
      c.fillText("وِرد", W / 2, 400);

      c.globalAlpha = 0.75;
      c.font = "400 32px 'Noto Sans Arabic', system-ui, sans-serif";
      c.fillText(data.kicker || "تقدمي في وِرد", W / 2, 456);
      c.globalAlpha = 1;

      // البطاقة
      c.save();
      c.shadowColor = "rgba(0,0,0,.28)";
      c.shadowBlur = 50;
      c.shadowOffsetY = 18;
      c.fillStyle = "#fffdf7";
      roundRect(c, 90, 540, W - 180, 760, 56);
      c.fill();
      c.restore();

      c.fillStyle = "#0e6a5b";
      c.font = "700 210px 'Noto Sans Arabic', system-ui, sans-serif";
      c.fillText(String(data.big), W / 2, 900);
      c.fillStyle = "#61756b";
      c.font = "600 46px 'Noto Sans Arabic', system-ui, sans-serif";
      c.fillText(data.bigLabel || "يوم متصل", W / 2, 970);

      c.strokeStyle = "#e4ddcd";
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(180, 1030);
      c.lineTo(W - 180, 1030);
      c.stroke();

      var cols = data.cols || [];
      var cw = (W - 360) / Math.max(1, cols.length);
      cols.forEach(function (col, idx) {
        var cx = 180 + cw * idx + cw / 2;
        c.fillStyle = "#b0852f";
        c.font = "700 62px 'Noto Sans Arabic', system-ui, sans-serif";
        c.fillText(String(col.v), cx, 1130);
        c.fillStyle = "#61756b";
        c.font = "400 30px 'Noto Sans Arabic', system-ui, sans-serif";
        c.fillText(col.k, cx, 1180);
      });

      if (data.note) {
        c.fillStyle = "#152620";
        c.font = "400 34px 'Noto Naskh Arabic', serif";
        c.fillText(data.note, W / 2, 1250);
      }

      c.fillStyle = "#f7f3ea";
      c.globalAlpha = 0.9;
      c.font = "600 38px 'Noto Sans Arabic', system-ui, sans-serif";
      c.fillText(data.byline || "إعداد: علي أحمد", W / 2, 1430);
      c.globalAlpha = 0.55;
      c.font = "400 30px 'Noto Sans Arabic', system-ui, sans-serif";
      c.fillText("wird-islam.pages.dev", W / 2, 1490);

      c.globalAlpha = 0.35;
      c.font = "400 26px 'Noto Sans Arabic', system-ui, sans-serif";
      c.fillText(data.date || dkey(), W / 2, 1800);
      c.globalAlpha = 1;
      return cv;
    });
  }

  function toBlob(cv) {
    return new Promise(function (res) { cv.toBlob(function (b) { res(b); }, "image/png"); });
  }

  function deliver(blob, name) {
    var file = null;
    try { file = new File([blob], name, { type: "image/png" }); } catch (e) {}
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
      navigator.share({ files: [file], title: "تقدمي في وِرد", text: "تقدمي في وِرد قرآن" })
        .catch(function () { download(blob, name); });
      return;
    }
    download(blob, name);
  }
  function download(blob, name) {
    var u = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = u;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
  }

  function buildData() {
    var s = appState();
    var w = weekStats(7);
    var run = w.run || 0;
    var tot = s.totals || {};
    var allT = 0;
    Object.keys(tot).forEach(function (k) { allT += parseInt(tot[k], 10) || 0; });
    return {
      kicker: "الأسبوع اللي فات",
      big: run || w.active,
      bigLabel: run ? "يوم متصل" : "يوم فيهم ورد",
      cols: [
        { v: w.tasbih, k: "تسبيحة" },
        { v: w.pages, k: "صفحة قرآن" },
        { v: w.salah, k: "صلاة" }
      ],
      note: w.active ? "كمّلت " + w.active + " يوم من ٧" : "",
      byline: (s.userName ? "إعداد: " + s.userName : "إعداد: علي أحمد"),
      date: dkey()
    };
  }

  function publish() {
    var btn = document.getElementById("ws-open");
    if (btn) { btn.disabled = true; btn.textContent = "بنجهّز الصورة…"; }
    return draw(buildData()).then(toBlob).then(function (blob) {
      if (!blob) throw new Error("no blob");
      deliver(blob, "wird-progress-" + dkey() + ".png");
      if (btn) { btn.disabled = false; btn.textContent = "📤 انشر تقدمي"; }
      return true;
    }).catch(function () {
      if (btn) { btn.disabled = false; btn.textContent = "📤 انشر تقدمي"; }
      return false;
    });
  }

  /* ---------- الواجهة ---------- */
  var CSS = ".ws-week{margin:10px 0 4px;background:var(--surface);border:1px solid var(--line);" +
    "border-radius:var(--r-sm);padding:14px;position:relative}" +
    ".ws-week h3{margin:0 0 4px;font-size:14px;color:var(--ink);font-weight:700}" +
    ".ws-week p{margin:0 0 10px;font-size:11.5px;color:var(--muted);line-height:1.85}" +
    ".ws-grid{display:flex;gap:8px;margin-bottom:12px}" +
    ".ws-cell{flex:1;background:var(--soft);border-radius:12px;padding:9px 4px;text-align:center}" +
    ".ws-cell b{display:block;font-size:17px;color:var(--accent);font-weight:700}" +
    ".ws-cell span{font-size:10.5px;color:var(--muted)}" +
    ".ws-btns{display:flex;gap:8px}" +
    ".ws-btns button{flex:1;border:0;border-radius:12px;padding:11px 8px;font:inherit;font-size:12.5px;" +
    "font-weight:700;cursor:pointer;background:var(--accent);color:var(--on-accent)}" +
    ".ws-btns button.ghost{background:var(--soft);color:var(--ink);border:1px solid var(--line)}" +
    ".ws-x{position:absolute;inset-inline-start:10px;top:8px;border:0;background:transparent;" +
    "color:var(--muted);font-size:16px;cursor:pointer;padding:4px 8px}" +
    ".ws-mini{display:inline-flex;align-items:center;gap:5px;margin:8px 0 0;border:1px solid var(--line);" +
    "background:var(--surface);color:var(--accent);border-radius:999px;padding:7px 14px;font:inherit;" +
    "font-size:12px;font-weight:700;cursor:pointer}";

  function mount() {
    var view = document.getElementById("view-sabha");
    if (!view || document.getElementById("ws-week")) return;
    if (!document.getElementById("ws-css")) {
      var s = document.createElement("style");
      s.id = "ws-css";
      s.textContent = CSS;
      document.head.appendChild(s);
    }
    var w = weekStats(7);
    var card = document.createElement("div");
    card.className = "ws-week";
    card.id = "ws-week";
    card.innerHTML = '<button type="button" class="ws-x" data-ws="close" aria-label="إغلاق">✕</button>' +
      "<h3>الأسبوع اللي فات</h3>" +
      "<p>ده اللي عملته في آخر ٧ أيام.</p>" +
      '<div class="ws-grid">' +
        '<div class="ws-cell"><b>' + w.active + "</b><span>يوم نشاط</span></div>" +
        '<div class="ws-cell"><b>' + w.tasbih + "</b><span>تسبيحة</span></div>" +
        '<div class="ws-cell"><b>' + w.pages + "</b><span>صفحة</span></div>" +
        '<div class="ws-cell"><b>' + w.salah + "</b><span>صلاة</span></div>" +
      "</div>" +
      '<div class="ws-btns">' +
        '<button type="button" id="ws-open" data-ws="publish">📤 انشر تقدمي</button>' +
        '<button type="button" class="ghost" data-ws="close">تمام</button>' +
      "</div>";
    var anchor = view.querySelector("#streak") || view.firstChild;
    view.insertBefore(card, anchor);

    if (document.getElementById("ws-mini")) document.getElementById("ws-mini").style.display = "none";
  }

  /* زرار «انشر تقدمي» دايم موجود تحت السلسلة */
  function mountMini() {
    var view = document.getElementById("view-sabha");
    if (!view || document.getElementById("ws-mini")) return;
    if (!document.getElementById("ws-css")) {
      var st = document.createElement("style");
      st.id = "ws-css";
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    var mini = document.createElement("button");
    mini.type = "button";
    mini.className = "ws-mini";
    mini.setAttribute("data-ws", "publish");
    mini.id = "ws-mini";
    mini.textContent = "📤 انشر تقدمي";
    var streak = view.querySelector("#streak");
    if (streak && streak.parentNode) streak.parentNode.insertBefore(mini, streak.nextSibling);
    else view.insertBefore(mini, view.firstChild);
  }

  function shouldShow() {
    var s = st();
    var now = new Date();
    var wk = now.getFullYear() + "-W" + Math.floor((now - new Date(now.getFullYear(), 0, 1)) / 604800000);
    return s.week !== wk && weekStats(7).active > 0;
  }
  function markWeek() {
    var s = st();
    var now = new Date();
    s.week = now.getFullYear() + "-W" + Math.floor((now - new Date(now.getFullYear(), 0, 1)) / 604800000);
    setSt(s);
  }

  document.addEventListener("click", function (ev) {
    var t = ev.target.closest ? ev.target.closest("[data-ws]") : null;
    if (!t) return;
    var act = t.getAttribute("data-ws");
    if (act === "publish") { ev.preventDefault(); publish(); return; }
    if (act === "close") {
      ev.preventDefault();
      var card = document.getElementById("ws-week");
      if (card) card.remove();
      markWeek();
    }
  }, true);

  function boot() {
    mountMini();
    if (!shouldShow()) return;
    setTimeout(function () {
      mount();
      markWeek();
    }, 1500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else setTimeout(boot, 400);
  window.addEventListener("load", function () { setTimeout(boot, 1200); });

  window.WirdShare = {
    publish: publish,
    preview: function () {
      return draw(buildData()).then(function (cv) {
        cv.style.cssText = "width:100%;height:auto;border-radius:14px;margin:10px 0";
        cv.id = "ws-preview";
        var old = document.getElementById("ws-preview");
        if (old) old.remove();
        var host = document.getElementById("view-sabha");
        if (host) host.insertBefore(cv, host.firstChild);
        return true;
      });
    },
    week: function () { return weekStats(7); }
  };
})();
