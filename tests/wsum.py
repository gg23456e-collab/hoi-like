import json,sys,statistics as st,glob,collections
D=sys.argv[1] if len(sys.argv)>1 else 'wd3'
def med(x):return round(st.median(x),2) if x else '-'
for f in sorted(glob.glob(D+'/w_*.json')):
  r=json.load(open(f));B=r['B'];print('=====',f,'sec',r['sec'],'end',r['end']);print(' wars',r['wars'])
  main=[b for b in B if b['m']>='1940/05']
  for lab,S in [('phoney<1940/05',[b for b in B if b['m']<'1940/05']),('main>=1940/05',main)]:
    if not S:continue
    print(' ',lab,'battles',len(S),'won',sum(b['why']=='won' for b in S),collections.Counter(b['why'] for b in S))
    for lo,hi in [(0,1),(1,1.25),(1.25,2),(2,99)]:
      T=[b for b in S if lo<=b['r0']<hi]
      if not T:continue
      W=[b for b in T if b['why']=='won'];L=[b for b in T if b['why']!='won']
      print(f"   r0 {lo}-{hi}: n{len(T)} won{len(W)} | depth0 w {med([b['w0'] for b in T])} n0 {med([b['n0'] for b in T])} arrivals {med([b['arr'] for b in T])} uniqDef {med([b['uniq'] for b in T])} days {med([b['d'] for b in T])} rMed {med([b['rMed'] for b in T])} | lost: wLeft {med([b['wLeft'] for b in L])} aOrg {med([b['aOrg'] for b in L])} why {dict(collections.Counter(b['why'] for b in L))} | won days {med([b['d'] for b in W])} aOrgEnd {med([b['aOrg'] for b in W])}")
  c=[x for x in r['caps'] if x['m']>='1940/05']
  print('  captures',len(c),'nextFrom',med([x['nextFrom'] for x in c if x['nextFrom'] is not None]),'none',sum(x['nextFrom'] is None for x in c),'nextAdj',med([x['nextAny'] for x in c if x['nextAny'] is not None]),'nbExposed',med([x['nb'] for x in c]))
  un=[v for x in c for v in x['uN'].values()];nA=sum(len(x['A']) for x in c)
  print('  capturing units back in battle: n',len(un),'of',nA,'median days',med(un))
  W={x['E']:x for x in r['watch']}
  st0=[v for x in c for v in x['st0']];print('  exposed stack (widths) at capture',med(st0),end=' ')
  for t in ['4','8','16','30']:
    v=[y for x in c for y in (W.get(x['E'],{}).get('s',{}).get(t) or []) if y!='x'];print(f' +{t}d {med(v)}',end='')
  print()
  M=r['M'];print('  month starts/alliedBat/gerDefDiv/gerTick:',' '.join(f"{k[2:]}:{v['starts']}/{v['alliedBat']}/{v['gerDefDiv']}/{v['gerTick']}" for k,v in sorted(M.items()) if k>='1939/09'))
  for s in r['snaps']:
    if s['d'][5:] in('01','04','07','10') or True:
      pass
  for s in r['snaps'][::2]:print('  ',s['d'],{k:s.get(k) for k in ['aF','gF','stackMed','stackMax','atCap','gerFrontDiv','alDiv','fraSur','fraMp','fraInf','fraStr','fraOrg','gerDiv','gerMp']})
