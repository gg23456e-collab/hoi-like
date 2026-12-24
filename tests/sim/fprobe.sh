#!/bin/bash
# 追蹤法國與中國上空的戰鬥機與援助:SEEDS="…" CAPT=開關 bash tests/sim/fprobe.sh <輸出資料夾> [同時幾局=4]
D=$(cd "$(dirname "$0")" && pwd); OUT=$1; J=${2:-4}; mkdir -p "$OUT"
for s in $SEEDS; do
  if [ -s "$OUT/r_$s.out" ] && tail -1 "$OUT/r_$s.out" | grep -q '^{'; then continue; fi
  while [ "$(jobs -r | wc -l)" -ge "$J" ]; do sleep 5; done
  timeout 2400 node "$D/fprobe.js" "$s" > "$OUT/r_$s.out" 2>&1 &
done; wait; echo done
