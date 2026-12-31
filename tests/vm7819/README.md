# 0.78.19 蘇芬談判的測試

SAVE = 芬蘭 1939/11 的存檔(專案資料夾 芬蘭局/6.json)。

- `flow.js`:談、簽、拖、拒、讀檔、反悔的流程和各種組合的分數
- `sov.js`:玩家當蘇聯
- `long.js sign|stall|no 種子 1940年9月1日`:三種選擇往後跑(芬蘭交給電腦打),寫到 /tmp/run_*.txt
- `hash.js 天數 種子`:全電腦,和上一版(APP=舊版/app)對照雜湊,應該相同
- `win.js`:jsdom 真的按按鈕(NODE_PATH 要有 jsdom,JD=tests/jsdom7817/open.js);看不出版面
