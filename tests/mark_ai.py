#!/usr/bin/env python3
# 測試用:複製一份 app 後,在 ai.js 的 aiArmy 各段落註解前插入 window.__ST='段落名',
# 讓 hist.js 的 DIAG 檢測能分辨每次移動命令來自 aiArmy 的哪一段(只改複製品,不改遊戲本體)
# 用法: python3 tests/mark_ai.py <複製出來的 app 資料夾>
import sys
p=sys.argv[1].rstrip('/')+'/js/ai.js';L=open(p).read().split('\n')
marks={'// 瓶頸與口袋':'pocket','// 遠方戰場':'remote','// 後方閒置部隊上前線':'rearToFront','// 島國本土增援':'island','// 前線過剩調整':'shift','// 後方被突破:就近調兵':'retake','// 突圍(測試版)':'breakout','// 進攻':'attack'}
a=next(i for i,l in enumerate(L) if l.startswith('function aiArmy('))
for pre,lab in marks.items():
    i=next(i for i in range(a,len(L)) if L[i].lstrip().startswith(pre))
    L[i]=L[i].replace('//',"window.__ST='%s';//"%lab,1)
open(p,'w').write('\n'.join(L))
