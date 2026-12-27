# Level -616 盲區

直接開啟根目錄的 [index.html](index.html)。分享分檔版時需一起提供 css/ 和 js/，保持相對位置。網站沒有後端或安裝步驟。Google Fonts 無法連線時會使用本機備用字型。

共同開發前請閱讀 [AGENTS.md](AGENTS.md) 和 [版本紀錄](CHANGELOG.md)。未自動讀取規範的 AI 可在任務開頭加上「先讀取根目錄 AGENTS.md，依其中分工、驗收及版本紀錄流程完成任務」。

## 檔案分工

| 位置 | 用途 |
| --- | --- |
| index.html | 文件骨架、字型、樣式及腳本順序 |
| css/ | 基礎、文件、互動、分區、響應式、特效，依入口順序疊加 |
| js/boot.js、state.js、shell.js、main.js | 啟動診斷、偏好與進度、開場和主題、最後渲染 |
| js/content/ | 一般、研究、機密、探索、頁面註冊、終端、錄音、收藏資料 |
| js/navigation.js、links.js、navigation-tools.js、history.js、reading.js | 權限顯示、導覽、交叉索引、目錄、返回與閱讀進度 |
| js/search.js、auth.js、talk.js | 本機搜尋、終端驗證、角色回覆 |
| js/audio/ | synthesis.js 合成聲音，player.js 控制播放、逐字稿及時間點 |
| js/progress.js、collection.js | 已讀事件、隱藏對話、收藏翻頁與解鎖 |
| js/interactions.js、annotations.js、profile.js、notebook.js、anomalies.js | 彩蛋、旁註、人事卡、筆記本及異常效果 |
| tools/、tests/ | 單檔打包及瀏覽器回歸 |

入口採用依序執行的傳統 defer 腳本。先載入資料再建立索引，所有頁面鉤子註冊完成後才呼叫 go。錄音結束由 rec:ended 通知進度模組。更換瀏覽器、網站來源或本機檔案路徑可能使用不同存檔。

## 單檔輸出與驗證

Python 3.10 以上。只打包時使用標準函式庫，直接執行第一行即可。成品在 dist/index.html，僅供分享，請勿直接編輯或提交。其餘指令使用 Playwright 與本機 Chrome。

```powershell
python tools/bundle.py
python -m pip install -r tests/requirements.txt
python tests/browser.py
$env:ENTRY = "dist/index.html"
python tests/browser.py
Remove-Item Env:ENTRY
python tests/compare.py 0d3d66d
```

沒有 Chrome 時，執行 `python -m playwright install chromium` 並設定 `$env:BROWSER_CHANNEL = "chromium"`。測試使用隔離瀏覽器並封鎖外部字型。compare.py 專供本次拆分對帳，須有原始單檔提交的 Git 歷史，只使用可信任的本機基準。日後若有核准的內容變更，需另行核對預期差異。

PR 會檢查程式異動是否附版本紀錄，並跑兩種輸出模式。合併限制取決於儲存庫設定。
