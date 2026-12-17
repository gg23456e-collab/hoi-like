#!/bin/bash
# 跑一批種子:bash tests/sim/run.sh <輸出資料夾> <起始種子> <結束種子> [同時幾局=4]
#   或指定種子清單:SEEDS="17 4031 8822 ..." bash tests/sim/run.sh <輸出資料夾> - - [同時幾局=4]
#   分散抽樣:SEEDS=rand24 會從 25~10000 隨機抽 24 個不重複的種子(清單寫進 <輸出資料夾>/seeds.txt,方便日後重現)
# 每局結果寫成 <輸出資料夾>/r_<種子>.out;已有完整結果的種子會跳過。
# 環境變數 APP、CAPT、ALTF 會傳給 rec.js(見 rec.js 開頭)。
D=$(cd "$(dirname "$0")" && pwd); OUT=$1; A=$2; B=$3; J=${4:-4}
mkdir -p "$OUT"
if [ "$SEEDS" = "rand24" ]; then
  if [ -s "$OUT/seeds.txt" ]; then SEEDS=$(cat "$OUT/seeds.txt"); else SEEDS=$(shuf -i 25-10000 -n 24 | tr '\n' ' '); echo "$SEEDS" > "$OUT/seeds.txt"; fi
fi
if [ -n "$SEEDS" ]; then LIST=$SEEDS; else LIST=$(seq "$A" "$B"); fi
for s in $LIST; do
  if [ -s "$OUT/r_$s.out" ] && tail -1 "$OUT/r_$s.out" | grep -q '^{'; then continue; fi
  while [ "$(jobs -r | wc -l)" -ge "$J" ]; do sleep 5; done
  timeout 4000 node "$D/rec.js" "$s" > "$OUT/r_$s.out" 2>&1 &
done; wait; echo done
