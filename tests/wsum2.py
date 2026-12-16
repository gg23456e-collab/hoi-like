import json,sys,statistics as st,glob
D=sys.argv[1] if len(sys.argv)>1 else 'wd4'
def med(x):return round(st.median(x),2) if x else '-'
for f in sorted(glob.glob(D+'/w_*.json')):
  r=json.load(open(f));print('=====',f,'end',r['end'],'sent',len(r['SENT']),'battles',len(r['B']))
  for K in sorted(r['CK']):
    c=r['CK'][K];adj=c['adj']
    cols=list(zip(*adj)) if adj else []
    a=' adj(tot,att,mv,lowOrg,lowStr,ok,hg) med '+str([med(list(x)) for x in cols]) if cols else ''
    print(f"  {K:14} n{c['n']:5} {dict(sorted(c['k'].items(),key=lambda x:-x[1]))} fort {med(c['fort'])} weakRat {med(c['rat'])}{a}")
  # sent -> battle within 8 days
  Bs=[(b['E'],b['m']) for b in r['B']]
