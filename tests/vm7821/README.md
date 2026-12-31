# 0.78.21 測試(node vm,不用安裝套件)

    SAVE=<存檔> T=GER M=SOV GOV=0 BY='布拉格|漢堡' node tests/vm7821/conf.js   # 強迫投降,看和會戰報;參數見檔頭
    SAVE=<芬蘭 1945-06-22> node tests/vm7821/aid.js    # 援助那句、最後一封電報
    SAVE=<芬蘭 1939/11> node tests/vm7821/mp.js        # 人力說明
    SAVE=<芬蘭 1945-06-22> node tests/vm7821/door.js   # 門框的第二封信
    SAVE=<存檔> node tests/vm7821/hash.js new 250 | save 60 | play 60

`APP=<舊版的 app>` 可以對照:雜湊要相同,只有文字不同。談判視窗的按鈕用 tests/vm7819/win.js(jsdom)。
