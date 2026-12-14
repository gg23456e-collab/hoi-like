import json,collections,sys
for s in (1,2,3):
  o=json.load(open(f'r_{s}.out'))
  print(f'===== seed {s}  war:',o['war'])
  RT=collections.defaultdict(lambda:collections.Counter());BE=collections.defaultdict(collections.Counter)
  RTy=collections.defaultdict(lambda:collections.Counter())
  for m in o['mon']:
    y=m['d'].split('/')[0]
    for k,v in (m.get('rt') or {}).items():
      RT[k].update(v)
      if not k.startswith('by:'):RTy[(y,k)].update(v)
    for k,v in (m.get('be') or {}).items():BE[k].update(v)
  for k in sorted(RT):
    if k.startswith('by:'):continue
    v=RT[k];print(' RT',k,dict(v))
  print(' RT by attacker:',{k[3:]:(v['ret'],v['dead']) for k,v in RT.items() if k.startswith('by:') and v['ret']+v['dead']>50})
  for k in sorted(BE):print(' BE',k,dict(BE[k]))
  print(' RT per year (ret/dead/esc):')
  for (y,k),v in sorted(RTy.items()):
    if k in('AL>AX','AX>AL','AX>OT','OT>AX'):print('   ',y,k,v['ret'],v['dead'],v['esc'],'dNoSup',v['dNoSup'],'dAgain',v['dAgain'])
  print(' events:')
  for e in o['ev']:print('   ',e[:110])
