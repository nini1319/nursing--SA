/* 在 GitHub Pages 上執行原本為 Claude 頁面寫的工具：提供「下載檔案」功能，其他 Claude 專屬功能回傳 null，讓頁面自動改用單機模式。 */
(function(){
  if (window.claude && window.claude.use) return;
  var downloads = {
    save: function (o) {
      return new Promise(function (ok) {
        var blob = o.data instanceof Blob ? o.data : new Blob([o.data == null ? "" : o.data]);
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob); a.download = o.filename || "download";
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); ok(true);
      });
    }
  };
  window.claude = { use: function (name) { return Promise.resolve(name === "downloads" ? downloads : null); } };
})();
