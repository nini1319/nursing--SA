/* 雙和護理部教學遊戲館：Google 登入閘門＋使用紀錄
   用法：在遊戲頁 </body> 前加
   <script src="../config.js"></script>
   <script src="../gate.js" data-game="遊戲代碼"></script>
   遊戲可呼叫 window.shhGate.result({score:..., grade:...}) 把成績寫進這次紀錄。 */
(function () {
  var me = document.currentScript;
  var CFG = window.SHH_GAMES_CONFIG;
  var GAME = (me && me.dataset.game) || "unknown";
  var info = (CFG.games || []).filter(function (g) { return g.id === GAME; })[0] || { title: document.title };
  var FB = "https://www.gstatic.com/firebasejs/10.12.2/";
  var HEARTBEAT = 20000;

  /* ---------- 介面 ---------- */
  var css = document.createElement("style");
  css.textContent =
    "#shh-gate{position:fixed;inset:0;z-index:2147483000;background:#fff6ee;display:flex;align-items:center;justify-content:center;padding:20px;font:16px/1.6 'Noto Sans TC','Microsoft JhengHei','PingFang TC',sans-serif;color:#3a1d12}" +
    "#shh-gate .box{width:min(440px,100%);background:#fff;border-radius:22px;padding:28px 24px;box-shadow:0 18px 50px #c4462a26;text-align:center}" +
    "#shh-gate h1{font-size:22px;margin:0 0 6px;font-weight:900;line-height:1.3}" +
    "#shh-gate p{margin:6px 0 0;color:#7a4630;font-size:15px}" +
    "#shh-gate .tag{display:inline-block;background:#ffdcbf;color:#9c3f2b;font-weight:700;font-size:13px;border-radius:999px;padding:3px 12px;margin-bottom:12px}" +
    "#shh-gate button{margin-top:20px;width:100%;min-height:50px;border:0;border-radius:14px;background:#d9622b;color:#fff;font:inherit;font-weight:700;font-size:17px;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:10px}" +
    "#shh-gate button:focus-visible{outline:3px solid #f2b134;outline-offset:2px}" +
    "#shh-gate button svg{width:22px;height:22px;background:#fff;border-radius:50%;padding:3px}" +
    "#shh-gate .msg{min-height:1.4em;margin-top:12px;font-size:14px;color:#c4462a;font-weight:700}" +
    "#shh-gate .note{margin-top:16px;font-size:12.5px;color:#9a7465;line-height:1.5}" +
    "#shh-gate a{color:#c4462a;font-weight:700}" +
    "#shh-badge{position:fixed;left:50%;transform:translateX(-50%);bottom:max(8px,env(safe-area-inset-bottom));z-index:2147482999;font:700 12.5px/1 'Noto Sans TC','Microsoft JhengHei',sans-serif;background:#fff6eee6;color:#7a4630;border:1px solid #f0c9a8;border-radius:999px;padding:6px 10px;display:flex;gap:8px;align-items:center;box-shadow:0 4px 14px #0000001a;cursor:pointer;max-width:90vw}" +
    "#shh-badge b{color:#3a1d12;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:40vw}" +
    "#shh-badge.min span,#shh-badge.min b{display:none}" +
    "#shh-badge i{width:8px;height:8px;border-radius:50%;background:#2f9e5a;flex:none}" +
    "#shh-badge button{font:inherit;border:0;background:#ffdcbf;color:#9c3f2b;border-radius:999px;padding:4px 8px;cursor:pointer}" +
    "#shh-badge.min button{display:none}";
  document.head.appendChild(css);

  var gate = document.createElement("div");
  gate.id = "shh-gate";
  gate.innerHTML =
    '<div class="box" role="dialog" aria-modal="true" aria-labelledby="shh-t">' +
    '<span class="tag">雙和護理部 教學遊戲館</span>' +
    '<h1 id="shh-t"></h1>' +
    "<p>請先用 Google 帳號登入再開始。</p>" +
    '<button type="button" id="shh-login" disabled><svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.6 5.4 2.6 13.2l7.8 6.1C12.3 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z"/><path fill="#FBBC05" d="M10.4 28.7c-.5-1.4-.7-2.9-.7-4.7s.3-3.3.7-4.7l-7.8-6.1C1 16.5 0 20.1 0 24s1 7.5 2.6 10.8l7.8-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.8-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.4 2.3-6.3 0-11.7-4.1-13.6-9.8l-7.8 6.1C6.6 42.6 14.6 48 24 48z"/></svg><span>載入中…</span></button>' +
    '<div class="msg" id="shh-msg" aria-live="polite"></div>' +
    '<div class="note">登入後會記錄您的姓名、Email、遊玩時間與使用時長，僅供雙和醫院護理部教學評估使用。</div>' +
    "</div>";
  function mountGate() { if (!gate.isConnected) document.body.appendChild(gate); gate.querySelector("#shh-t").textContent = info.title; }
  if (document.body) mountGate(); else document.addEventListener("DOMContentLoaded", mountGate);

  function msg(t) { var m = gate.querySelector("#shh-msg"); if (m) m.textContent = t; }

  /* LINE、Facebook 等 App 內建瀏覽器不能用 Google 登入 */
  var ua = navigator.userAgent || "";
  var inApp = /Line\/|FBAN|FBAV|Instagram|MicroMessenger|; wv\)/i.test(ua);
  if (inApp) {
    var open = location.href + (location.search ? "&" : "?") + "openExternalBrowser=1";
    gate.querySelector(".note").insertAdjacentHTML("beforebegin",
      '<p style="margin-top:14px;color:#c4462a;font-weight:700">Google 不允許在 LINE 等 App 裡登入。請點右上角「⋯」選「用瀏覽器開啟」，或<a href="' + open.replace(/"/g, "&quot;") + '">按這裡改用瀏覽器開啟</a>。</p>');
  }

  /* ---------- 載入 Firebase ---------- */
  function load(src) {
    return new Promise(function (ok, bad) {
      var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = function () { bad(new Error(src)); };
      document.head.appendChild(s);
    });
  }
  var ready = window.firebase && firebase.auth ? Promise.resolve()
    : load(FB + "firebase-app-compat.js").then(function () { return Promise.all([load(FB + "firebase-auth-compat.js"), load(FB + "firebase-database-compat.js")]); });

  ready.then(init).catch(function () { msg("登入元件載入失敗，請確認網路後重新整理頁面。"); });

  var app, auth, db, sess = null, activeMs = 0, visibleSince = null, timer = null;

  function init() {
    app = firebase.apps.filter(function (a) { return a.name === "shhgate"; })[0] || firebase.initializeApp(CFG.firebase, "shhgate");
    auth = app.auth(); db = app.database();
    auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(function () {});
    auth.getRedirectResult().catch(function (e) { var c = (e && e.code) || ""; if (c === "auth/unauthorized-domain" || c === "auth/operation-not-allowed") msg(errText(e)); });
    var btn = gate.querySelector("#shh-login");
    btn.disabled = false; btn.querySelector("span").textContent = "使用 Google 帳號登入";
    btn.onclick = login;
    auth.onAuthStateChanged(function (u) { if (u) start(u); else showGate(); });
  }

  function errText(e) {
    var c = (e && e.code) || "";
    if (c === "auth/popup-closed-by-user" || c === "auth/cancelled-popup-request") return "登入視窗被關閉了，請再按一次。";
    if (c === "auth/unauthorized-domain") return "這個網址尚未在 Firebase 授權，請聯絡管理員。";
    if (c === "auth/network-request-failed") return "網路不穩，請稍後再試。";
    if (c === "auth/operation-not-allowed") return "Google 登入尚未開啟，請聯絡管理員。";
    return "登入沒有成功，請再試一次。";
  }

  function login() {
    msg("");
    var p = new firebase.auth.GoogleAuthProvider();
    p.setCustomParameters({ prompt: "select_account" });
    auth.signInWithPopup(p).catch(function (e) {
      var c = (e && e.code) || "";
      if (c === "auth/popup-blocked" || c === "auth/operation-not-supported-in-this-environment") {
        auth.signInWithRedirect(p).catch(function (e2) { msg(errText(e2)); });
      } else msg(errText(e));
    });
  }

  function showGate() { stop(); mountGate(); gate.style.display = "flex"; var b = document.getElementById("shh-badge"); if (b) b.remove(); }

  /* ---------- 使用紀錄 ---------- */
  var R = CFG.root || "gameLogs";
  function now() { return firebase.database.ServerValue.TIMESTAMP; }
  function device() { return /Mobi|Android|iPhone|iPad/i.test(ua) ? "手機／平板" : "電腦"; }

  function start(u) {
    gate.style.display = "none";
    badge(u);
    if (sess) return;
    var name = u.displayName || (u.email || "").split("@")[0] || "未具名";
    db.ref(R + "/users/" + u.uid).update({ name: name, email: u.email || "", lastLogin: now(), lastGame: GAME });
    var ref = db.ref(R + "/sessions").push();
    sess = { ref: ref };
    activeMs = 0; visibleSince = document.visibilityState === "visible" ? Date.now() : null;
    ref.set({ uid: u.uid, name: name, email: u.email || "", game: GAME, title: info.title, start: now(), last: now(), activeSec: 0, device: device() })
      .catch(function () { sess = null; });
    timer = setInterval(flush, HEARTBEAT);
  }

  function tally() {
    if (visibleSince) { activeMs += Date.now() - visibleSince; visibleSince = document.visibilityState === "visible" ? Date.now() : null; }
    return Math.round(activeMs / 1000);
  }
  function flush(end) {
    if (!sess) return;
    var upd = { last: now(), activeSec: tally() };
    if (end) upd.end = now();
    sess.ref.update(upd).catch(function () {});
  }
  function stop() { if (timer) clearInterval(timer); timer = null; if (sess) flush(true); sess = null; }

  document.addEventListener("visibilitychange", function () {
    if (!sess) return;
    if (document.visibilityState === "visible") { visibleSince = Date.now(); }
    else { flush(); }
  });
  window.addEventListener("pagehide", function () { if (sess) flush(true); });

  function badge(u) {
    var b = document.getElementById("shh-badge");
    if (!b) { b = document.createElement("div"); b.id = "shh-badge"; document.body.appendChild(b); }
    b.innerHTML = '<i aria-hidden="true"></i><b></b><span>已登入</span><button type="button">登出</button>';
    b.querySelector("b").textContent = u.displayName || u.email || "";
    b.className = "";
    b.querySelector("button").onclick = function (e) { e.stopPropagation(); stop(); auth.signOut(); };
    b.onclick = function () { b.classList.toggle("min"); };
    setTimeout(function () { b.classList.add("min"); }, 5000);
  }

  window.shhGate = {
    result: function (data) {
      if (!sess || !data || typeof data !== "object") return;
      var clean = {};
      Object.keys(data).slice(0, 12).forEach(function (k) {
        var v = data[k]; if (typeof v === "number" || typeof v === "boolean") clean[k] = v; else if (v != null) clean[k] = String(v).slice(0, 80);
      });
      sess.ref.child("result").set(clean).catch(function () {});
    }
  };
})();
