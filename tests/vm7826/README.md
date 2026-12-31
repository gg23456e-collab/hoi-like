# 0.78.26 測試(node vm,不用安裝套件,看不出版面)

    SAVE=<中華民國 1939/12/31> node tests/vm7826/four.js          # 四件事:五個地方軍接受和婉拒、通道暫停(含舊存檔)、溫州補給、破交的辦法
    SAVE=<任何存檔> node tests/vm7826/sea.js                      # 印出每個敵國省份的「敵方補給」寫什麼
    [APP=<舊版 app>] SAVE=… node tests/vm7826/pause.js 240        # 往後跑,數通道警告暫停幾次、寫幾次
    NODE_PATH=<jsdom> SAVES=<放 chi.json 的資料夾> node tests/jsdom7826/a.js   # 真的按按鈕

純電腦對照用 tests/vm7825/hash.js(new 365、play 30),和 0.78.25 雜湊相同。
