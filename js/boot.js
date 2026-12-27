(function () {
  var errBox = document.getElementById('bootErr'),
    skip = document.getElementById('introSkip');
  window.__lv616Err = '';
  window.addEventListener('error', function (e) {
    if (window.__lv616Ready) return;
    var msg =
      (e && e.message ? e.message : '腳本載入異常') + (e && e.lineno ? ' (L' + e.lineno + ')' : '');
    window.__lv616Err = msg;
    if (errBox) {
      errBox.style.display = 'block';
      errBox.textContent = '載入異常：' + msg + '（請回報此訊息或改用標準瀏覽器開啟）';
    }
  });
  if (skip) {
    skip.addEventListener('click', function () {
      if (window.__lv616Ready) return;
      if (errBox) {
        errBox.style.display = 'block';
        errBox.textContent = window.__lv616Err
          ? '載入異常：' + window.__lv616Err
          : '主程式未啟動：目前預覽器可能封鎖本機腳本或檔案下載不完整，請改用 Chrome / Safari / Edge 開啟。';
      }
    });
  }
})();
