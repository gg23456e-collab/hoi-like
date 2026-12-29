# 0.78.16 測試(和會近海、恢復政體、停戰後 180 天)
- `SAVE=存檔.json node v10.js`:三條規則冒煙測試,開關 CAPT=oldsea1 / oldreg / oldexit4(可用逗號一起關)
- `SAVE=… node force.js ITA SOV 60`:指定國家當天投降,往後走 60 天
- `node force2.js`:新局,日本 1938/1 向中國投降,走到 1939/1
- `SAVE=… node survey.js`:哪些沒有艦隊的國家多接得到哪些地
- `SAVE=… node agg.js`:誰算先動手的一方
