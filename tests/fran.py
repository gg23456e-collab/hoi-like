import json,sys,statistics as st
for f in sys.argv[1:]:
    r=json.load(open(f))['M'];print('=====',f)
    started=False
    for k in sorted(r):
        m=r[k];sn=m['snap']
        if not started:
            if any(s['war'] for s in sn) or m['bat']: started=True
            else: continue
        s=sn[-1] if sn else None
        days=len(sn)*15 or 30
        L=m['log'];w=m['weak'];o=m['ok']
        fr=s['fr'] if s else []
        print(k,'bat/d %.1f'%(m['bat']/30),'A %.1f/%.1f'%(m['batA']/max(1,m['bat']),m['batAall']/max(1,m['bat'])),'D %.1f/%.1f'%(m['batD']/max(1,m['bat']),m['batDall']/max(1,m['bat'])),
              'r~%.2f'%(st.median(m['batR']) if m['batR'] else 0),'log',L,'weak~%.2f'%(st.median(w) if w else 0),'n',len(w),'sentDiv',m['sentDiv'],'cap',len(m['cap']),'lost',len(m['capLost']))
        if s: print('    G tot',s['gTot'],'adj',s['gAdj'],'idle',s['gIdle'],'elig',s['gElig'],'org',s['gOrg'],'str',s['gStr'],'nosup',s['gNoSup'],'| FRA',s['fTot'],'alW',s['alW'],'rs',s.get('rs'),s.get('H'),'paris',s['paris'],'front',len(fr),'fill',[x[4] for x in fr][:12])
        if m['sal']: print('    sal',sorted(m['sal'].items(),key=lambda x:-x[1])[:4])
        if s and s['paris']!='FRA' and s['paris']!='ENG': break
