# 0.78.15 冒煙測試(node vm,不用安裝任何套件)

    node tests/vm7815/r15.js     # 研究完成的自動暫停、元旦戰報的天數(捷克新開局,約 45 秒)
    node tests/vm7815/m15.js     # 和平來信 18 句
    SAVE=<英國 1943/12 的匯出檔> node tests/vm7815/hash.js new 250 | save 60 | play 60   # 電腦行為對照

`APP=<別版的 app>` 可以對照。和 0.78.14 雜湊相同:new 250 = 2038127171,save 60 = -1284155233,play 60 = -1096713240。
