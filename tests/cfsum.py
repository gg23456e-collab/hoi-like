import json,sys,glob,statistics as st,collections
D=sys.argv[1] if len(sys.argv)>1 else 'cf3'
def med(x):return round(st.median(x),2) if x else '-'
def per(y):
  if y<'1939/09':return '1937-39/8'
  if y<'1940/05':return '1939/9-40/4'
  if y<'1941/06':return '1940/5-41/5'
  if y<'1942/01':return '1941/6-12'
  return '1942'
for f in sorted(glob.glob(D+'/c_*.json')):
  r=json.load(open(f));R=r['R'];print('=====',f,'end',r['end'],'sec',r['sec'],'err',R.get('err'),R.get('msg'))
  A=collections.defaultdict(lambda:collections.defaultdict(list))
  for k,v in R.items():
    if '|' not in k:continue
    y,tag,th=k.split('|')
    if tag not in('GER','SOV','JAP','CHI','FRA','ENG','ITA','USA'):continue
    a=A[(per(y),tag,th)]
    for x in['tg','act','cf','cfD','cfD1','moved','ticks']:a[x].append(v.get(x,0) or 0)
    a['hops']+=v['hops'];a['ratA']+=v['ratA'];a['ratCf']+=v['ratCf']
  for key in sorted(A,key=lambda k:(k[0],k[2],k[1])):
    a=A[key];tk=sum(a['ticks']) or 1;tg=sum(a['tg'])
    if tg<40:continue
    act=sum(a['act']);cf=sum(a['cf'])
    print(f"  {key[0]:12} {key[2]:6} {key[1]}: ticks{tk:4} targets/tick {tg/tk:5.1f} pass/tick now {act/tk:4.2f} +moved {cf/tk:4.2f} (x{(act+cf)/max(act,0.01):4.1f}) after defender1hop {sum(a['cfD1'])/tk:4.2f} 2hop {sum(a['cfD'])/tk:4.2f} | div moved/extra {sum(a['moved'])/max(cf,1):4.1f} hops {med(a['hops'])} ratio now med {med(a['ratA'])} after move med {med(a['ratCf'])}")
