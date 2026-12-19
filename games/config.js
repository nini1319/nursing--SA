// 雙和護理部教學遊戲館：Firebase 設定（沿用 ND_SN_LEARNING 的 shh-nd 專案）
// 這組設定是公開的網頁識別碼，不是密碼；資料安全由 Firebase 規則把關。
window.SHH_GAMES_CONFIG = {
  firebase: {
    apiKey: "AIzaSyCxEbK2qt0hxFNi9kKPdl97rtf1zqcY_IM",
    authDomain: "shh-nd.firebaseapp.com",
    databaseURL: "https://shh-nd-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "shh-nd",
    storageBucket: "shh-nd.firebasestorage.app",
    messagingSenderId: "869083162702",
    appId: "1:869083162702:web:4486284f34dcf8f313fb1f"
  },
  // 可以看管理後台的 Google 帳號（要和 Firebase 規則裡的一致）
  admins: ["icu001319@gmail.com"],
  // 資料存放位置
  root: "gameLogs",
  games: [
    { id: "city",           title: "值班之城：開放世界護理模擬",       cat: "臨床模擬遊戲", desc: "3D 開放世界醫院，接交班、執行醫囑、處理突發事件。" },
    { id: "or-star",        title: "OR 新星：手術室護理師養成記",       cat: "臨床模擬遊戲", desc: "5 關從接刀到腦部手術，練刷手與流動護理師角色。" },
    { id: "ward7",          title: "七樓病房情境覺察",                 cat: "臨床模擬遊戲", desc: "走進病房辨識病況惡化，選擇評估與初步處置。" },
    { id: "ward7-3",        title: "七樓病房情境覺察 三關版",           cat: "臨床模擬遊戲", desc: "同一款遊戲精簡為三關的版本。" },
    { id: "grandma",        title: "搶在出事前！第 1 關：週末回阿嬤家", cat: "臨床模擬遊戲", desc: "從日常生活情境練習察覺異常。" },
    { id: "pineapple",      title: "上班不怕吃鳳梨",                   cat: "臨床模擬遊戲", desc: "急救覺察力：辨識病人惡化徵兆。" },
    { id: "fall",           title: "無聲的墜落",                       cat: "臨床模擬遊戲", desc: "跌倒風險偵探解謎，對齊院內跌倒預防 SOP。" },
    { id: "blood",          title: "血跡之前",                         cat: "臨床模擬遊戲", desc: "視覺小說：三班護理師接住譫妄訊號。" },
    { id: "critical-shift", title: "關鍵值班：互動影片原型",           cat: "臨床模擬遊戲", desc: "ICU 夜班分支劇情，關鍵時刻由你選擇。" },
    { id: "codeblue",       title: "Code Blue 訓練室",                 cat: "急救遊戲室",   desc: "ACLS、急救藥物、氧療插管、呼吸器與重症照護。" },
    { id: "baby",           title: "寶貝守護遊戲室",                   cat: "急救遊戲室",   desc: "嬰幼兒 CPR／AED、哈姆立克、熱痙攣、腸病毒。" }
  ]
};
