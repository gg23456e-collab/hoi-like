# 改前/改後 24 局比較:中國結局 + 其他國家(投降、停戰/和談、城市陷落)
import json,os,re,sys,collections,statistics
def load(d):
  R={}
  for f in os.listdir(d):
    m=re.match(r'r_(\d+)\.out$',f)
    if m:
      try:R[int(m.group(1))]=json.load(open(os.path.join(d,f)))
      except Exception:pass
  return R
B=load(sys.argv[1]);F=load(sys.argv[2]);S=sorted(set(B)&set(F))
def mo(d):y,m=d.split('/')[:2];return int(y)*12+int(m)-1
def fm(v):return '-' if v is None else f'{v//12}/{v%12+1}'
def china(o):
  for e in o.get('ev') or []:
    if '中國接受了日本的和談' in e:return '接受和談'
  c=o.get('cend')
  if c:return {'cap':'投降','peace':'和談'}.get(c['why'],c['why'])
  return '打到結束'
print('局數',len(S))
for nm,R in (('改前',B),('改後',F)):print(nm,'中國',dict(collections.Counter(china(R[s]) for s in S)))
# 投降(cap)
def capstat(R):
  c=collections.defaultdict(list)
  for s in S:
    for t,d in (R[s].get('cap') or {}).items():c[t].append(mo(d))
  return c
cb,cf=capstat(B),capstat(F)
print('\n投降 國家: 改前 次數 中位時間 | 改後 次數 中位時間')
for t in sorted(set(cb)|set(cf),key=lambda t:-(len(cb.get(t,[]))+len(cf.get(t,[])))):
  a,b=cb.get(t,[]),cf.get(t,[])
  print(f'{t}: {len(a)} {fm(int(statistics.median(a))) if a else "-"} | {len(b)} {fm(int(statistics.median(b))) if b else "-"}')
# 城市
def city(R):
  c=collections.defaultdict(list)
  for s in S:
    for n,v in (R[s].get('city') or {}).items():
      if v:c[n].append(mo(v.split(':')[0]))
  return c
ca,cf2=city(B),city(F)
print('\n城市陷落: 改前 次數 中位 | 改後 次數 中位')
for n in sorted(set(ca)|set(cf2)):
  a,b=ca.get(n,[]),cf2.get(n,[])
  print(f'{n}: {len(a)} {fm(int(statistics.median(a))) if a else "-"} | {len(b)} {fm(int(statistics.median(b))) if b else "-"}')
# 停戰/和談事件(不含中國)
def peace(R):
  c=collections.Counter()
  for s in S:
    for e in R[s].get('ev') or []:
      if re.search(r'和談|和約|停戰|退出戰爭',e) and '中國接受' not in e and '拒絕' not in e:
        k=re.sub(r'^\S+ ','',e)[:24];c[k]+=1
  return c
pb,pf=peace(B),peace(F)
print('\n和談/停戰紀錄(前 24 字): 改前 | 改後')
for k in sorted(set(pb)|set(pf),key=lambda k:-(pb[k]+pf[k]))[:30]:print(f'{pb[k]} | {pf[k]}  {k}')
