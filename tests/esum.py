import json,sys,glob
# 用法: python3 esum.py ed/b ed/f
def load(d):
  return {int(f.split('/s')[-1][:-5]):json.load(open(f)) for f in sorted(glob.glob(d+'/s*.json'))}
V={d:load(d) for d in sys.argv[1:]}
MS=['1941/05','1941/07','1941/09','1941/11','1942/01','1942/03','1942/05','1942/07','1942/09','1942/11']
def g(s,mo):
  for x in s['snaps']:
    if x['d']==mo:return x
print('== 蘇聯/德方在東線(每局: 現版本 || 要塞)')
for mo in MS:
  for seed in sorted(next(iter(V.values())).keys()):
    row=[]
    for d,R in V.items():
      if seed not in R:row.append('-');continue
      x=g(R[seed],mo)
      if not x or not x.get('sovAlive'):row.append('dead');continue
      s,a,l=x['sov'],x['ax'],x['line']
      row.append(f"SOV n{s['n']} fr{s['fr']} rear{s['rear']} far{s['far']} str{s['frStr']} org{s['frOrg']} armFr{s['armFr']}/{s['arm']} oos{s['oos']} lost{s['lost']} mp{s['mp']} inf{s['inf']} trq{s['trq']} sur{s['sur']} pg{int(s['purge'])} | AX{a['n']} G{a['ger']} gfr{a['gerFr']} str{a['str']} org{a['org']} oos{a['oos']} | line{l['cp']} emp{l['emp']} w{l['wMed']} | "+' '.join(f"{k[:2]}:{v[0][:1]}{v[1]}/{v[3]}" for k,v in x['city'].items()))
    print(mo,seed);[print('   ',r) for r in row]
print('\n== 每月新開的仗 / 打下省份 / 新師 / 突出部撤退 (東線)')
for d,R in V.items():
  print(d)
  for seed,r in R.items():
    out=[]
    for mo in sorted(r['M']):
      if mo<'1941/05' or mo>'1942/12':continue
      m=r['M'][mo];nb=m['newB'];cp=m['cap'];b=m.get('born',{});sl=m.get('sal',{})
      out.append(f"{mo[2:]} B{nb.get('east|GER',0)}+{nb.get('east|AXo',0)}/{nb.get('east|SOV',0)} C{cp.get('east|GER',0)+cp.get('east|AXo',0)}/{cp.get('east|SOV',0)} n{b.get('GER',0)}/{b.get('SOV',0)} s{sl.get('SOV',0)}")
    print(' ',seed,' | '.join(out))
print('\n== 進攻門檻(每次判斷平均目標數): ok=過, 88=門檻1.1會過, 80=門檻1.0會過')
for d,R in V.items():
  for th in ('east','west'):
    for sd in ('GER','SOV','AXo','ALo'):
      for per in (('1940/05','1941/05'),('1941/06','1941/12'),('1942/01','1942/12')):
        if th=='east' and per[0]=='1940/05':continue
        tot={};tk=0
        for seed,r in R.items():
          for mo,m in r['M'].items():
            if not(per[0]<=mo<=per[1]):continue
            x=m['A'].get(th+'|'+sd)
            tk+=m['ticks'].get(sd if sd in('GER','SOV') else 'GER',0)
            if x:
              for k,v in x.items():
                if k=='fort':tot['fort']=[a+b for a,b in zip(tot.get('fort',[0,0,0,0]),v)]
                else:tot[k]=tot.get(k,0)+v
        if not tot or not tk:continue
        f=lambda k:round(tot.get(k,0)/tk,2)
        print(f"{d} {th} {sd} {per[0]}-{per[1]} ticks{tk}: ok{f('ok')} 88:{f('p88')} 80:{f('p80')} 60:{f('p60')} 40:{f('p40')} lt40:{f('lt40')} stall{f('stall')} | +1.1={round(tot.get('p88',0)/max(1,tot.get('ok',0)),2)}x +1.0={round((tot.get('p88',0)+tot.get('p80',0))/max(1,tot.get('ok',0)),2)}x fortOfNear{tot.get('fort')}")
