import json,collections,sys,re
D=sys.argv[1];seeds=[int(x) for x in sys.argv[2:]]
FN=lambda k:re.sub(r'<aiTick.*','',k)
for s in seeds:
  r=json.load(open(f'{D}/s{s}.json'));print('=== seed',s,r.get('error'))
  ev=collections.Counter()
  for x in r['snaps']:
    for k,v in x['ev'].items():ev[FN(k)]+=v
  for k,v in ev.most_common(20):print('   ',v,k)
  for x in r['snaps']:
    if x['d'] in ('1941/03','1941/09','1942/03','1942/09','1943/01'):
      c=collections.Counter()
      for k,v in x['loc'].items():
        p=k.split('|');c[p[0]+'|'+FN(p[1])+'|'+(p[2] if len(p)>2 else '')]+=v
      tot=collections.Counter()
      for k,v in c.items():tot[k.split('|')[0]]+=v
      print(' ',x['d'],'in ally territory:',dict(tot),'of',{k:x['tot'].get(k) for k in tot})
      for k,v in c.most_common(10):print('     ',v,k)
