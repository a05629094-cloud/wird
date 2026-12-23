/* وِرد — شاشة الحساب (الأباجورة)
   صفحة واحدة: شد حبل الأباجورة (سحب مطاطي في أي اتجاه، وأول ما تسيبه
   الأباجورة تنوّر وتظهر صفحة الحساب جنبها). الحساب على مشروع Supabase
   بتاع دراستي، والبيانات بتتخزن في بيانات المستخدم نفسه (من غير SQL). */
(function () {
  "use strict";

  var SB_URL = "https://hhlcomqjantwreqlepwc.supabase.co";
  var SB_KEY = "sb_publishable_tB4L62FX3e7oUx8qqzzHZA_CWLG8sTv";
  var SKEY = "wird.auth.v1";
  var STATE_KEY = "wird.state.v1";
  var SYNC_KEYS = ["userName", "cityId", "cityPicked", "geoCity", "method", "asr", "bookmark",
    "quranBookmark", "quranPage", "quranSize", "khatma", "khatmaHistory", "streak", "streakBest",
    "counts", "totals", "rounds", "myDuas", "theme"];

  /* علامة جوجل الرسمية (٤ ألوان) جوّه زرار «تسجيل بجوجل» */
  var GOOGLE_G = '<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true" focusable="false" ' +
    'style="flex:0 0 auto;display:block">' +
    '<path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>' +
    '<path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>' +
    '<path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.28-3.14.76-4.59l-7.97-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>' +
    '<path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>' +
    '</svg>';

  var root = null, panel = null, cord = null, glow = null, lit = false, busy = false, drag = null;

  function session() {
    try { return JSON.parse(localStorage.getItem(SKEY) || "null"); } catch (e) { return null; }
  }
  function saveSession(s) {
    try { if (s) localStorage.setItem(SKEY, JSON.stringify(s)); else localStorage.removeItem(SKEY); } catch (e) {}
  }
  function token() { var s = session(); return s && s.access_token ? s.access_token : null; }
  function userEmail() { var s = session(); return s && s.email ? s.email : ""; }

  /* --- الجلسة تفضل شغالة: تجديد التوكن قبل ما يخلص --- */
  function jwtExp(t) {
    try {
      var p = String(t || "").split(".")[1];
      if (!p) return 0;
      p = p.replace(/-/g, "+").replace(/_/g, "/");
      var o = JSON.parse(atob(p + "===".slice((p.length + 3) % 4)));
      return (o && o.exp) ? o.exp * 1000 : 0;
    } catch (e) { return 0; }
  }
  var refreshing = null;
  function refresh(force) {
    var s = session();
    if (!s || !s.refresh_token) return Promise.resolve(false);
    var exp = jwtExp(s.access_token);
    if (!force && exp && exp - Date.now() > 300000) return Promise.resolve(true);
    if (refreshing) return refreshing;
    refreshing = fetch(SB_URL + "/auth/v1/token?grant_type=refresh_token", {
      method: "POST",
      headers: { apikey: SB_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: s.refresh_token })
    }).then(function (r) {
      return r.text().then(function (t) {
        var d = null;
        try { d = t ? JSON.parse(t) : null; } catch (e) {}
        if (!r.ok || !d || !d.access_token) return false;
        var cur = session() || s;
        saveSession({
          access_token: d.access_token,
          refresh_token: d.refresh_token || s.refresh_token,
          email: (d.user && d.user.email) || cur.email || "",
          id: (d.user && d.user.id) || cur.id || ""
        });
        try { paintUserState(); } catch (e) {}
        return true;
      });
    }).catch(function () { return false; }).then(function (ok) { refreshing = null; return ok; });
    return refreshing;
  }

  function sb(path, opts) {
    opts = opts || {};
    var h = { apikey: SB_KEY, "Content-Type": "application/json" };
    h.Authorization = "Bearer " + (token() || SB_KEY);
    var o = { method: opts.method || "GET", headers: h };
    if (opts.body) o.body = JSON.stringify(opts.body);
    return fetch(SB_URL + path, o).then(function (r) {
      if (r.status === 401 && !opts.__retried && session() && session().refresh_token) {
        return refresh(true).then(function (ok) {
          if (!ok) return r;
          var h2 = { apikey: SB_KEY, "Content-Type": "application/json", Authorization: "Bearer " + token() };
          var o2 = { method: o.method, headers: h2 };
          if (o.body) o2.body = o.body;
          return fetch(SB_URL + path, o2);
        });
      }
      return r;
    }).then(function (r) {
      return r.text().then(function (t) {
        var d = null;
        try { d = t ? JSON.parse(t) : null; } catch (e) {}
        if (!r.ok) {
          var msg = (d && (d.msg || d.message || d.error_description || d.error)) || ("خطأ " + r.status);
          throw new Error(msg);
        }
        return d;
      });
    });
  }

  function signUp(email, pass) {
    return sb("/auth/v1/signup", { method: "POST", body: { email: email, password: pass } })
      .then(function (d) {
        if (d && d.access_token) {
          saveSession({ access_token: d.access_token, refresh_token: d.refresh_token, email: email, id: d.user && d.user.id });
          return pull();
        }
        return { message: "تم إنشاء الحساب. سجّل الدخول." };
      });
  }
  function signIn(email, pass) {
    return sb("/auth/v1/token?grant_type=password", { method: "POST", body: { email: email, password: pass } })
      .then(function (d) {
        saveSession({ access_token: d.access_token, refresh_token: d.refresh_token,
          email: (d.user && d.user.email) || email, id: d.user && d.user.id });
        return pull();
      });
  }
  function signOut() { saveSession(null); paintUserState(); status("خروج تمام."); }

  function googleSignIn() {
    var back = location.origin + location.pathname;
    location.href = SB_URL + "/auth/v1/authorize?provider=google&redirect_to=" + encodeURIComponent(back);
  }

  function takeHashSession() {
    var h = location.hash || "";
    if (h.indexOf("access_token=") < 0) return false;
    var q = {};
    h.replace(/^#/, "").split("&").forEach(function (kv) {
      var i = kv.indexOf("=");
      if (i > 0) q[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1));
    });
    if (!q.access_token) return false;
    var prev = session() || {};
    saveSession({ access_token: q.access_token, refresh_token: q.refresh_token || prev.refresh_token || "",
      email: prev.email || "", id: prev.id || "" });
    try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
    return true;
  }

  function localState() {
    try { return JSON.parse(localStorage.getItem(STATE_KEY) || "{}"); } catch (e) { return {}; }
  }
  function pick(st) {
    var o = {};
    SYNC_KEYS.forEach(function (k) { if (st[k] !== undefined) o[k] = st[k]; });
    return o;
  }
  function pull() {
    return sb("/auth/v1/user").then(function (u) {
      var s0 = session();
      if (s0 && u && u.email && !s0.email) {
        s0.email = u.email;
        saveSession(s0);
        paintUserState();
      }
      var md = (u && u.user_metadata) || {};
      var remote = md.wird || null;
      if (!remote) return push();
      var local = localState();
      if ((remote.__at || 0) > (local.wirdAt || 0)) {
        Object.keys(remote).forEach(function (k) { if (k !== "__at") local[k] = remote[k]; });
        local.wirdAt = remote.__at;
        try { localStorage.setItem(STATE_KEY, JSON.stringify(local)); } catch (e) {}
        status("تم جلب بياناتك — بنعيد تحميل التطبيق.");
        setTimeout(function () { location.reload(); }, 900);
        return true;
      }
      return push();
    });
  }
  function push() {
    var local = localState();
    local.wirdAt = Date.now();
    try { localStorage.setItem(STATE_KEY, JSON.stringify(local)); } catch (e) {}
    return sb("/auth/v1/user", { method: "PUT", body: { data: { wird: pick(local) } } }).then(function () { return true; });
  }
  function autoPush() {
    if (!token()) return;
    refresh().catch(function () {});
    var body = JSON.stringify(pick(localState()));
    if (body === autoPush.last) return;
    autoPush.last = body;
    push().catch(function () {});
  }

  function el(tag, css, txt) {
    var e = document.createElement(tag);
    if (css) e.style.cssText = css;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function status(t) { var s = panel && panel.querySelector("#wa-status"); if (s) s.textContent = t || ""; }
  function paintUser() {
    var u = panel && panel.querySelector("#wa-user");
    if (!u) return;
    var e = userEmail();
    if (e) u.textContent = "مسجّل: " + e;
    else if (token()) u.textContent = "مسجّل بحساب جوجل — بياناتك بتتزامن.";
    else u.textContent = "مش مسجّل — التطبيق شغال عادي من غير حساب.";
  }
  function paintUserState() {
    var out = panel && panel.querySelector("#wa-out");
    if (out) out.style.display = token() ? "block" : "none";
    paintUser();
  }

  function inputCss() {
    return "width:100%;padding:13px 14px;border-radius:14px;border:1px solid var(--line,#e4ddcd);" +
      "background:var(--surface2,#f4eee1);color:inherit;font:inherit;font-size:14px;outline:none";
  }
  function primaryCss() {
    return "flex:1.3;padding:13px 10px;border:0;border-radius:14px;background:var(--accent,#0e6a5b);" +
      "color:var(--on-accent,#fff);font:inherit;font-weight:800;font-size:14px;cursor:pointer";
  }
  function secondCss() {
    return "flex:1;padding:13px 10px;border:1px solid var(--line,#e4ddcd);border-radius:14px;" +
      "background:transparent;color:inherit;font:inherit;font-weight:700;font-size:13.5px;cursor:pointer";
  }

  function build() {
    root = el("div", "position:fixed;inset:0;z-index:9999;background:var(--bg,#f7f3ea);color:var(--ink,#152620);" +
      "direction:rtl;font:15px system-ui;overflow:hidden;transition:background .6s");
    root.id = "wa-root";

    var veil = el("div", "position:absolute;inset:0;background:rgba(8,20,16,.55);opacity:1;transition:background .7s,opacity .7s;pointer-events:none");
    veil.id = "wa-veil";
    root.appendChild(veil);

    var close = el("button", "position:absolute;top:calc(env(safe-area-inset-top,0px) + 14px);left:14px;z-index:5;" +
      "width:38px;height:38px;border-radius:50%;border:0;background:var(--soft,#dcebe5);color:inherit;font-size:16px;cursor:pointer", "✕");
    close.setAttribute("aria-label", "إغلاق");
    close.addEventListener("click", hide);
    root.appendChild(close);

    var stage = el("div", "position:absolute;inset:0;display:flex;align-items:center;justify-content:center;" +
      "gap:10px;padding:16px 10px;box-sizing:border-box;direction:ltr");
    stage.id = "wa-stage";

    var lamp = el("div", "position:relative;width:104px;height:196px;flex:0 0 auto");
    lamp.id = "wa-lamp";
    lamp.appendChild(el("div", "position:absolute;bottom:0;left:3px;width:80px;height:14px;border-radius:9px;" +
      "background:linear-gradient(180deg,#c9a35f,#6d5220);box-shadow:0 8px 18px rgba(0,0,0,.28)"));
    lamp.appendChild(el("div", "position:absolute;bottom:12px;left:41px;width:7px;height:92px;border-radius:4px;" +
      "background:linear-gradient(180deg,#d7b271,#8a6a2f);transform-origin:bottom center;transform:rotate(-6deg)"));
    lamp.appendChild(el("div", "position:absolute;top:88px;left:36px;width:17px;height:17px;border-radius:50%;" +
      "background:radial-gradient(circle at 35% 35%,#e6c98a,#8a6a2f)"));
    lamp.appendChild(el("div", "position:absolute;top:28px;left:16px;width:74px;height:46px;" +
      "background:linear-gradient(180deg,#e6c98a,#a8802f);clip-path:polygon(22% 0,78% 0,100% 100%,0 100%)"));
    lamp.appendChild(el("div", "position:absolute;top:70px;left:16px;width:74px;height:7px;border-radius:4px;" +
      "background:#f7e3b0;opacity:.6"));
    glow = el("div", "position:absolute;top:74px;left:4px;width:100px;height:120px;opacity:0;transition:opacity .6s;" +
      "background:linear-gradient(180deg,rgba(255,232,170,.9),rgba(255,232,170,0));" +
      "clip-path:polygon(38% 0,62% 0,100% 100%,0 100%);filter:blur(1px);pointer-events:none");
    lamp.appendChild(glow);

    var cordWrap = el("div", "position:absolute;top:72px;left:0;width:104px;height:120px;pointer-events:none");
    var cordAnchor = el("div", "position:absolute;top:0;left:50%;width:46px;height:50px;margin-left:-23px;" +
      "pointer-events:auto;cursor:grab;touch-action:none");
    cord = el("div", "position:absolute;top:0;left:50%;width:4px;height:74px;margin-left:-2px;border-radius:2px;" +
      "background:linear-gradient(180deg,#b98f45,#6f5320);transform-origin:50% 0;pointer-events:none;" +
      "transition:transform .5s cubic-bezier(.2,1.7,.45,1)");
    cord.id = "wa-cord";
    cord.appendChild(el("div", "position:absolute;bottom:-9px;left:50%;transform:translateX(-50%);width:13px;height:13px;" +
      "border-radius:50%;background:#e0bd77;box-shadow:0 2px 6px rgba(0,0,0,.35)"));
    cordAnchor.appendChild(cord);
    cordWrap.appendChild(cordAnchor);
    lamp.appendChild(cordWrap);
    stage.appendChild(lamp);

    var hint = el("div", "position:absolute;left:6px;bottom:calc(env(safe-area-inset-bottom,0px) + 26px);width:120px;" +
      "text-align:center;font-size:12.5px;color:#efe6d2;line-height:1.8;transition:opacity .5s", "اشد الحبل");
    hint.id = "wa-hint";
    root.appendChild(hint);

    panel = el("div", "box-sizing:border-box;position:relative;width:min(62%,252px);background:var(--surface,#fffdf7);" +
      "color:var(--ink,#152620);direction:rtl;text-align:right;border:1px solid var(--line,#e4ddcd);border-radius:20px;" +
      "box-shadow:var(--shadow,0 12px 34px rgba(20,45,35,.10));padding:16px 14px;display:flex;flex-direction:column;gap:9px;" +
      "max-height:86vh;overflow:auto;opacity:0;transform:translateY(16px) scale(.96);" +
      "transition:opacity .5s ease,transform .5s cubic-bezier(.2,.9,.25,1)");
    panel.id = "wa-panel";

    panel.appendChild(el("div", "font-size:19px;font-weight:800;margin-bottom:2px", "حسابك في وِرد"));
    panel.appendChild(el("div", "font-size:12.5px;color:var(--muted,#61756b);line-height:1.9;margin-bottom:8px",
      "سجّل دخولك عشان حفظك ومفضّلاتك تفضل معاك على أي جهاز."));

    var email = el("input", inputCss(), "");
    email.type = "email"; email.placeholder = "الإيميل"; email.id = "wa-email";
    email.setAttribute("autocomplete", "email");
    var pass = el("input", inputCss(), "");
    pass.type = "password"; pass.placeholder = "كلمة السر"; pass.id = "wa-pass";
    pass.setAttribute("autocomplete", "current-password");
    panel.appendChild(email); panel.appendChild(pass);

    var row = el("div", "display:flex;gap:8px;margin-top:4px");
    var bIn = el("button", primaryCss(), "تسجيل الدخول");
    bIn.type = "button"; bIn.id = "wa-in";
    var bUp = el("button", secondCss(), "إنشاء حساب");
    bUp.type = "button"; bUp.id = "wa-up";
    row.appendChild(bIn); row.appendChild(bUp);
    panel.appendChild(row);

    var st = el("div", "font-size:12.5px;color:var(--muted,#61756b);min-height:20px;line-height:1.7;text-align:center");
    st.id = "wa-status";
    panel.appendChild(st);

    var divi = el("div", "display:flex;align-items:center;gap:8px;color:var(--muted,#61756b);font-size:11.5px;margin:6px 0");
    divi.appendChild(el("i", "flex:1;height:1px;background:var(--line,#e4ddcd)"));
    divi.appendChild(el("span", "", "أو"));
    divi.appendChild(el("i", "flex:1;height:1px;background:var(--line,#e4ddcd)"));
    panel.appendChild(divi);

    var g = el("button", "display:flex;align-items:center;justify-content:center;gap:8px;padding:13px;border-radius:14px;" +
      "border:1px solid var(--line,#e4ddcd);background:var(--surface2,#f4eee1);color:inherit;font:inherit;" +
      "font-weight:700;font-size:14px;cursor:pointer", "تسجيل بجوجل");
    g.type = "button"; g.id = "wa-google";
    g.insertAdjacentHTML("beforeend", GOOGLE_G);
    g.addEventListener("click", googleSignIn);
    panel.appendChild(g);

    var priv = el("a", "display:block;text-align:center;font-size:11.5px;color:var(--muted,#61756b);" +
      "text-decoration:none;margin-top:2px", "سياسة الخصوصية");
    priv.href = "privacy.html"; priv.target = "_blank"; priv.rel = "noopener";
    panel.appendChild(priv);

    panel.appendChild(el("div", "flex:1"));
    var who = el("div", "font-size:12px;color:var(--muted,#61756b);text-align:center;line-height:1.8");
    who.id = "wa-user";
    panel.appendChild(who);
    var out = el("button", secondCss(), "تسجيل الخروج");
    out.type = "button"; out.id = "wa-out";
    out.style.display = "none";
    out.addEventListener("click", signOut);
    panel.appendChild(out);

    stage.appendChild(panel);
    root.appendChild(stage);
    var host = document.querySelector(".wird-app") || document.body;
    host.appendChild(root);

    bIn.addEventListener("click", function () { submit("in"); });
    bUp.addEventListener("click", function () { submit("up"); });
    pass.addEventListener("keydown", function (e) { if (e.key === "Enter") submit("in"); });
    cordAnchor.addEventListener("pointerdown", startDrag);
    cordAnchor.addEventListener("pointermove", moveDrag);
    cordAnchor.addEventListener("pointerup", endDrag);
    cordAnchor.addEventListener("pointercancel", endDrag);

    paintUserState();
  }

  function submit(kind) {
    if (busy) return;
    var email = (panel.querySelector("#wa-email").value || "").trim();
    var pass = panel.querySelector("#wa-pass").value || "";
    if (!email || pass.length < 6) { status("اكتب إيميل وكلمة سر (٦ حروف على الأقل)."); return; }
    busy = true;
    status(kind === "up" ? "بنعمل الحساب…" : "بندخّل…");
    (kind === "up" ? signUp : signIn)(email, pass).then(function (r) {
      busy = false;
      paintUserState();
      if (r && r.message) { status(r.message); return; }
      status("تمام، حسابك متزامن.");
    }).catch(function (e) {
      busy = false;
      var m = String(e.message || e);
      if (/already registered|already exists/i.test(m)) m = "الإيميل ده معمول بيه حساب — جرّب تسجيل الدخول.";
      else if (/Invalid login/i.test(m)) m = "الإيميل أو كلمة السر غلط.";
      else if (/Password/i.test(m)) m = "كلمة السر ضعيفة — ٦ حروف على الأقل.";
      status(m);
    });
  }

  function startDrag(e) {
    if (lit) return;
    drag = { x: e.clientX, y: e.clientY };
    cord.style.transition = "none";
    try { cord.setPointerCapture(e.pointerId); } catch (err) {}
    e.preventDefault();
  }
  function moveDrag(e) {
    if (!drag) return;
    var mx = (e.clientX - drag.x) * 0.55, my = (e.clientY - drag.y) * 0.55;
    var len = Math.sqrt(mx * mx + my * my);
    if (len > 96) { mx = mx * 96 / len; my = my * 96 / len; }
    cord.style.transform = "translate(" + mx + "px," + my + "px) rotate(" + (mx * 0.25) + "deg)";
  }
  function endDrag() {
    if (!drag) return;
    drag = null;
    cord.style.transition = "transform .5s cubic-bezier(.2,1.7,.45,1)";
    cord.style.transform = "translate(0,0) rotate(0deg)";
    setTimeout(light, 220);
  }

  function light() {
    if (lit) return;
    lit = true;
    if (glow) glow.style.opacity = "1";
    var lamp = document.getElementById("wa-lamp");
    if (lamp) lamp.style.filter = "drop-shadow(0 0 34px rgba(243,182,74,.55))";
    var hint = document.getElementById("wa-hint");
    if (hint) hint.textContent = "";
    if (root) root.style.background = "var(--bg,#f7f3ea)";
    var veil = document.getElementById("wa-veil");
    if (veil) {
      veil.style.background = "radial-gradient(120% 85% at 12% 50%, rgba(255,226,150,.55) 0%, rgba(255,226,150,0) 62%)";
      veil.style.opacity = "1";
    }
    if (panel) { panel.style.opacity = "1"; panel.style.transform = "translateY(0) scale(1)"; }
  }

  function open() {
    if (root) return;
    build();
    if (root) {
      root.style.transform = "translateX(-100%)";
      root.style.transition = "transform .45s cubic-bezier(.2,.9,.25,1), background .6s";
      requestAnimationFrame(function () { if (root) root.style.transform = "translateX(0)"; });
    }
  }
  function hide() {
    if (root) { root.remove(); root = null; panel = null; cord = null; glow = null; lit = false; }
  }

  window.WirdAuth = { open: open, close: hide, light: light, signOut: signOut,
    signedIn: function () { return !!token(); }, email: userEmail,
    refresh: refresh, session: session, exp: function () { return jwtExp(token()); },
    status: status };

  function mountButton() {
    var actions = document.querySelector(".wird-top-actions");
    if (!actions || document.getElementById("wa-btn")) return;
    var b = document.createElement("button");
    b.id = "wa-btn";
    b.type = "button";
    b.className = "wird-icon";
    b.setAttribute("aria-label", "تسجيل الدخول");
    b.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" ' +
      'stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8.5" r="3.6"/>' +
      '<path d="M4.6 20c.6-3.6 3.7-5.6 7.4-5.6s6.8 2 7.4 5.6"/></svg>';
    if (token()) {
      b.setAttribute("aria-label", "حسابك");
      b.style.cssText = "display:flex;align-items:center;gap:6px;width:auto;min-width:38px;height:38px;max-width:46vw;border-radius:999px;padding:0 10px 0 4px;border:1px solid var(--line,#e4ddcd);background:var(--surface,#fffdf7);color:inherit;cursor:pointer;overflow:hidden;box-sizing:border-box";
      b.innerHTML = '<span id="wa-me-av" style="flex:0 0 auto;display:inline-flex;width:24px;height:24px;border-radius:50%;overflow:hidden"></span>' +
        '<span id="wa-me-nm" style="font-size:11.5px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:19vw">حسابك</span>';
      b.addEventListener("click", function () {
        try { if (window.WirdAccount && window.WirdAccount.open) { window.WirdAccount.open(); return; } } catch (e) {}
        open();
      });
      [300, 900, 1800, 3500].forEach(function (d) {
        setTimeout(function () { try { if (window.WirdAccount && window.WirdAccount.paintButton) window.WirdAccount.paintButton(b); } catch (e) {} }, d);
      });
      setInterval(function () { try { if (window.WirdAccount && window.WirdAccount.paintButton) window.WirdAccount.paintButton(b); } catch (e) {} }, 8000);
    } else {
      b.addEventListener("click", open);
    }
    actions.insertBefore(b, actions.firstChild);
  }
  function bootSync() {
    return refresh().then(function () {
      if (!token()) return null;
      return pull();
    }).then(function () { try { paintUserState(); } catch (e) {} }).catch(function () {});
  }
  if (takeHashSession()) {
    setTimeout(bootSync, 300);
  } else if (token()) {
    setTimeout(bootSync, 600);
  }
  /* رجوع التطبيق من الخلفية أو رجوع النت: نجدّد ونزامن من غير ما نطلّعه بره */
  document.addEventListener("visibilitychange", function () { if (!document.hidden) bootSync(); });
  window.addEventListener("online", bootSync);
  window.addEventListener("pageshow", function (e) { if (e && e.persisted) bootSync(); });
  /* لينك سياسة الخصوصية جوّه شاشة «حول التطبيق» */
  function patchInfoSheet() {
    var body = document.getElementById("sheet-body");
    if (!body) return false;
    var apply = function () {
      if (!body.textContent || body.textContent.indexOf("حول التطبيق") < 0) return;
      if (body.querySelector("#wa-priv-row")) return;
      var row = el("p", "margin:16px 0 2px;font-size:13px;color:var(--muted,#61756b)", "");
      row.id = "wa-priv-row";
      var a = el("a", "color:var(--accent,#0e6a5b);font-weight:700;text-decoration:none", "سياسة الخصوصية");
      a.href = "privacy.html"; a.target = "_blank"; a.rel = "noopener";
      row.appendChild(a);
      body.appendChild(row);
    };
    if (!body.__waWatched) {
      body.__waWatched = true;
      new MutationObserver(apply).observe(body, { childList: true });
    }
    apply();
    return true;
  }
  if (!patchInfoSheet()) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", patchInfoSheet);
    else setTimeout(patchInfoSheet, 300);
  }

  setInterval(mountButton, 1500);
  setInterval(autoPush, 25000);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountButton);
  else mountButton();
})();
