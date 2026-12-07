# hoi-like

1936–1945 大戰略遊戲(瀏覽器版)。

- `app/`:遊戲本體(`index.html` + `js/` + `data/`)。本機測試:在 `app/` 執行 `python3 -m http.server 8765`。
- `build/`:地圖產生程式(`node build2.mjs` 產生 `app/data/map.json`、`topo.json`)。
- `tests/`:Playwright 無頭模擬腳本(AI 對 AI 的歷史走向測試)。
- `docs/`:設計文件。`實驗版設計紀錄.md` 記錄未採用的實驗機制。

## 分支

- `main`:目前的開發版。從線上版(基準線)開始,逐項修 bug、逐項加入機制。
- `experimental-snapshot`:實驗版快照(戰鬥模型、支援率、堆疊懲罰等),不再更動,供日後移植參考。

## 線上版本

- **主要版本**:GitHub Pages(https://gg23456e-collab.github.io/hoi-like/),推送到 `main` 後自動更新。
- **Claude 網頁版(artifact)**:停在舊版 `1796613160-5ab6`(基準線),不再更新,作為備份。

## 版號

- 版號與更新內容只寫在 `app/js/version.js`(遊戲右上角版號按鈕可查看)。
- 每次推送改動都要更新版號,然後執行 `node tools/changelog.js` 重新產生 `CHANGELOG.md`。
- 格式 大.中.小:中 = 新功能或規則改變;小 = 修正 bug、調整數值。
