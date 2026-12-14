import json,os,re,sys,collections
def load(d):
  R={}
  for f in os.listdir(d):
    m=re.match(r'r_(\d+)\.out$',f)
    if m:
      try:R[int(m.group(1))]=json.load(open(os.path.join(d,f)))
      except Exception as e:pass
  return R
B=load(sys.argv[1]);F=load(sys.argv[2]);seeds=sorted(set(B)&set(F))
def china(o):
  ev=o['ev']
  for e in ev:
    if '中華民國爆發政變' in e and '退出戰爭' in e:return '政變退出 '+e[:7].strip()
    if '中國接受了日本的和談' in e:return '接受日本和談 '+e[:7].strip()
    if '中華民國投降' in e:return '投降 '+e[:7].strip()
  ref=sum('中國拒絕了日本的和談' in e for e in ev)
  return f'打到結束(拒絕和談 {ref} 次)'
def coups(o):
  c=collections.Counter()
  for e in o['ev']:
    m=re.match(r'\S+ (.+?)爆發政變',e)
    if m:c[m.group(1)]+=1
  return c
print('種子 | 改前 中國 | 改後 中國 | 改前政變 | 改後政變')
CB=collections.Counter();CF=collections.Counter();kb=collections.Counter();kf=collections.Counter()
for s in seeds:
  a,b=china(B[s]),china(F[s]);ca,cb=coups(B[s]),coups(F[s]);CB+=ca;CF+=cb;kb[a.split()[0]]+=1;kf[b.split()[0]]+=1
  print(s,'|',a,'|',b,'|',dict(ca),'|',dict(cb))
print('局數',len(seeds));print('中國結局 改前',dict(kb));print('中國結局 改後',dict(kf))
print('政變總數 改前',dict(CB));print('政變總數 改後',dict(CF))
