# 0.78.23 但澤事件的測試

    node tests/vm7823/gen.js 7      # 電腦操控但澤到 1939/2/7 和德波開戰日,存成 /tmp/dan_7_a.json、/tmp/dan_7_w.json(約 6 分鐘)
    SAVE=/tmp/dan_7_a.json node tests/vm7823/dz.js yes|no|nowar|gone|pup|other|reload 7 420
    SAVE=<芬蘭 1939/11> node tests/vm7823/dz.js late 7 50
    HOLD=1 SAVE=/tmp/dan_7_w.json node tests/vm7823/dz.js no 7 330    # 10 個師全部留在但澤
    JD=<裝了 jsdom 的 open.js> SAVE=<芬蘭 1939/11> node tests/vm7823/win.js    # 真的按按鈕,16 項

2026-12-30 結果:種子 7、21 的德國都在 1939/8/25 打波蘭。10 師、三級要塞、1 架戰鬥機,拒絕後:全部留在城裡 10/20、10/12 失守;讓自動防禦調兵(8 師被派去海爾半島)10/13 失守。波蘭先不在、沒有盟友時約 18 天。
比對:tests/vm7821/hash.js save,1939/2/7 走 205 天(跨過德波開戰)、芬蘭 1939/11 走 25 天,和 1a08f67 雜湊相同。
