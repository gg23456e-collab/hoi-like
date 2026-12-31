# 0.78.27 測試(node vm,不用安裝套件,看不出版面)

    SAVE=<衣索比亞 1936/3/5> node tests/vm7827/eth.js                        # 月報、入口和路線一致、只剩一個、全斷暫停一次、打通再斷
    [APP=<舊版 app>] [SAVE=…] node tests/vm7827/long.js CHI 101 1942          # 全部交給電腦,列出每月最重要的事、國內來信(約 20 分鐘,放背景跑)
    node tests/vm7827/price.js                                                # 兩封物價信的條件、吃米和吃麵包、不擠掉別的信
    NODE_PATH=<jsdom> SAVES=/tmp node tests/jsdom7827/a.js                    # 外交頁的運送清單

純電腦對照用 tests/vm7825/hash.js(new 365、play 40),和 0.78.26 雜湊相同。
