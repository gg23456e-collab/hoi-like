# hoi-like

1936–1945 大戰略遊戲(瀏覽器版)。

- `app/`:遊戲本體(`index.html` + `js/` + `data/`)。本機測試:在 `app/` 執行 `python3 -m http.server 8765`。
- `build/`:地圖產生程式(`node build2.mjs` 產生 `app/data/map.json`、`topo.json`)。
- `tests/`:Playwright 無頭模擬腳本(AI 對 AI 的歷史走向測試)。
