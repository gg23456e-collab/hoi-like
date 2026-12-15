import json,sys,statistics as st
for f in sys.argv[1:]:
    r=json.load(open(f))['M'];ks=sorted(r)
    paris=next((k for k in ks if any(s['paris'] not in('FRA','ENG') for s in r[k]['snap'])),'-')
    W=[k for k in ks if '1940/05'<=k<='1940/12']
    bat=sum(r[k]['bat'] for k in W)/max(1,len(W)*30)
    wk=[x for k in W for x in r[k]['weak']];ok=sum(len(r[k]['ok']) for k in W)
    L={}
    for k in W:
        for a,b in r[k]['log'].items():L[a]=L[a]+b if a in L else b
    cap=sum(len(r[k]['cap']) for k in W)
    s=[r[k]['snap'][-1] for k in W if r[k]['snap']]
    alW=[x['alW'] for x in s];gA=[x['gAdj'] for x in s];el=[x['gElig'] for x in s]
    maxfill=[max([y[4] for y in x['fr']] or [0]) for x in s]
    dall=sum(r[k]['batDall'] for k in W)/max(1,sum(r[k]['bat'] for k in W));d=sum(r[k]['batD'] for k in W)/max(1,sum(r[k]['bat'] for k in W))
    sal=sum(v for k in W for kk,v in r[k]['sal'].items())
    print(f,'paris',paris,'bat/d %.1f'%bat,'weak n',len(wk),'med %.2f'%(st.median(wk) if wk else 0),'ok',ok,'cap',cap,'alW',min(alW or[0]),max(alW or[0]),'gAdj',min(gA or[0]),max(gA or[0]),'elig~',int(st.mean(el or[0])),'D in/all %.1f/%.1f'%(d,dall),'maxfill~%.1f'%st.mean(maxfill or[0]),'sal',sal,L)
