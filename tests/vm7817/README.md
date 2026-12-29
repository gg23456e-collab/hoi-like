# 0.78.17 冒煙測試(node vm,不用安裝任何套件)

SAVES = 放捷克局三份存檔的資料夾:a.json(1941/7/31 投降前一天)、b.json(1941/8/1 時間卡住)、c.json(1944/1/1)。

    SAVES=<資料夾> node tests/vm7817/r17.js     # 履行承諾、包圍警告、集結的門檻
    SAVES=<資料夾> node tests/vm7817/flip.js    # 大事記合併反覆易手
    FIN=<芬蘭 1939/12/31 存檔> SAVES=<資料夾> node tests/vm7817/mail.js   # 國內來信的郵戳
    SAVE=<存檔> node tests/vm7817/hash.js new 250 | save 60 | play 60   # 電腦行為對照(new 的 SAVE 寫 -)

結局畫面和亡國後的按鈕在 tests/jsdom7817(要 jsdom)。`APP=<別版的 app>` 可以對照。
