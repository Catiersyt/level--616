# Level -616 盲區

用 Chrome 或 Safari 開啟根目錄的 [index.html](index.html) 遊玩。用文字編輯器打開同一份檔案，按 Ctrl+F 搜尋「文本區：正式資料」或直接搜尋原句，改字後以 UTF-8 儲存並重新整理。錄音請搜尋「文本區：錄音逐字稿」，保留行首角色代碼、時間、編號與反引號。變更含音效觸發詞的句子時，請在同一檔案搜尋 js/audio/player.js 核對觸發條件。

網站只需一份 index.html。下載後可直接開啟或分享。

共同開發前請閱讀 [AGENTS.md](AGENTS.md) 和 [版本紀錄](CHANGELOG.md)。未自動讀取規範的 AI 可在任務開頭加上「先讀取根目錄 AGENTS.md，依其中分工、驗收及版本紀錄流程完成任務」。

## 編輯位置

在 index.html 搜尋「文本區：」可找到 10 個區域。正式資料包含樓層概述、房間規則和基地。錄音逐字稿與私人收藏各自有標記。樣式和程式以原始路徑註解分段，例如搜尋 js/main.js 可找到最後啟動的位置。請保留各段順序。

錄音結束由 rec:ended 通知進度模組。更換瀏覽器、網站來源或本機檔案路徑可能使用不同存檔。

## 單檔輸出與驗證

Python 3.10 以上。只複製分享版時使用標準函式庫，直接執行第一行即可。成品在 dist/index.html，僅供分享，請勿直接編輯或提交。其餘指令使用 Playwright 與本機 Chrome。

```powershell
python tools/bundle.py
python -m pip install -r tests/requirements.txt
python tests/browser.py
$env:ENTRY = "dist/index.html"
python tests/browser.py
Remove-Item Env:ENTRY
python tests/compare.py 297943b
```

沒有 Chrome 時，執行 `python -m playwright install chromium` 並設定 `$env:BROWSER_CHANNEL = "chromium"`。測試使用隔離瀏覽器並封鎖外部字型。compare.py 專供本次拆分對帳，須有原始單檔提交的 Git 歷史，只使用可信任的本機基準。日後若有核准的內容變更，需另行核對預期差異。

PR 會檢查程式異動是否附版本紀錄，並跑兩種輸出模式。合併限制取決於儲存庫設定。
