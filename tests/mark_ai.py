#!/usr/bin/env python3
# 測試用:複製一份 app 後,在 ai.js 的 aiArmy 各段落前插入 window.__ST='段落名',
# 讓 hist.js 的 DIAG 檢測能分辨每次移動命令來自 aiArmy 的哪一段(只改複製品,不改遊戲本體)
# 用法: python3 tests/mark_ai.py <複製出來的 app 資料夾>
# 行號對應 takeover-1217 的 ai.js;ai.js 改過時要重新對行號(每行開頭須是 // 註解)
import sys
p=sys.argv[1].rstrip('/')+'/js/ai.js';L=open(p).read().split('\n')
marks={283:'pocket',298:'remote',303:'rearToFront',320:'island',328:'shift',334:'retake',337:'breakout',344:'attack'}
for ln,lab in marks.items():
    i=ln-1;assert L[i].lstrip().startswith('//'),(ln,L[i][:40]);L[i]=L[i].replace('//',"window.__ST='%s';//"%lab,1)
open(p,'w').write('\n'.join(L))
