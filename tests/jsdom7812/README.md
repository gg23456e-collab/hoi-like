# 0.78.12 冒煙測試(jsdom,真的按按鈕;看不出版面)

    npm i jsdom        # 裝在 repo 外面,再用 NODE_PATH 指過去
    NODE_PATH=... SAVE=<英國 1943/12 存檔.json> node tests/jsdom7812/a.js   # 戰報表格、撤退按鈕、郵戳
    NODE_PATH=... node tests/jsdom7812/b.js                                # 多餘的參戰詢問、退信

`APP=<別版的 app>` 可以對照:0.78.10 在「義大利同一天向法國、英國宣戰」會多問一次。
