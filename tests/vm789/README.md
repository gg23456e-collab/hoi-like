# 0.78.9 冒煙測試(node vm,不用安裝任何套件)

用 node 內建的 vm 載入整個遊戲,畫面是空殼(看不出版面)。存檔是測試員英國第二次 1944/1/1 的匯出檔。

    SAVE=<存檔.json> node tests/vm789/v9.js        # 九項修正
    SAVE=<存檔.json> node tests/vm789/v9b.js       # 真的按「宣戰」
    [APP=<別版的 app>] SAVE=<存檔.json> node tests/vm789/hash.js new 365   # 純電腦一年
    [APP=<別版的 app>] SAVE=<存檔.json> node tests/vm789/hash.js save 100  # 存檔往後純電腦 100 天

`hash.js` 印出部隊、省份、艦隊、各國狀態的雜湊;0.78.8 和 0.78.9 相同(new 365:-1999052321,save 100:194557540)。
