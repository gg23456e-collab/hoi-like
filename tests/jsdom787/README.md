# 0.78.7 冒煙測試(jsdom,不開瀏覽器)

這個環境不能開 Playwright 的瀏覽器,改用 jsdom 載入整個遊戲並真的按按鈕(畫布是空殼,看不出版面)。

    npm i jsdom        # 裝在 repo 外面,再用 NODE_PATH 指過去
    NODE_PATH=<放 node_modules 的地方> node tests/jsdom787/report.js <1943/12 義大利存檔.json>   # 戰報國名、回憶錄封底存檔
    NODE_PATH=... node tests/jsdom787/conf.js <存檔.json>    # 和會後面幾輪拍品的私下談
    NODE_PATH=... node tests/jsdom787/aid.js <存檔.json>     # 求援開頭那句一局一次

`APP=<app 資料夾>` 可以指到別的版本對照。
