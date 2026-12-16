import json,sys,glob
# 各國總表:開戰前庫存/目標、開戰後第一年步兵線佔軍工、補充/產量比、最低庫存、工廠損失、卡人力/卡裝備次數
D=sys.argv[1];TAGS='GER,SOV,FRA,ENG,ITA,JAP,CHI,USA'.split(',')
print('國 種子 | 開戰月 | 開戰前庫存/目標 | 第一年:步兵線/軍工 毛產量 補充+訓練 | 全程最低庫存(月) | 軍工峰值→最低 | 卡裝備/卡人力 | 人力 開戰→最低')
for t in TAGS:
  for f in sorted(glob.glob(D+'/s*.json')):
    r=json.load(open(f));M=r['M'];S=[s for s in r['snaps'] if t in s['c']]
    if not S: continue
    w=[s for s in S if s['c'][t]['war']>0 and s['d']>='1937/08']
    if not w: print(t,r['seed'],'| 沒開戰');continue
    w0=w[0]['d'];i0=[s['d'] for s in S].index(w0);pre=S[max(0,i0-1)]['c'][t]
    yr=S[i0:i0+12];pr=sum(M.get(s['d'],{}).get(t,{}).get('pr',0)+M.get(s['d'],{}).get(t,{}).get('tr',0) for s in yr)
    use=sum(M.get(s['d'],{}).get(t,{}).get('re',0)+M.get(s['d'],{}).get(t,{}).get('tr',0) for s in yr)
    lf=sum(s['c'][t]['iF'] for s in yr)/len(yr);mil=sum(s['c'][t]['mil'] for s in yr)/len(yr)
    ws=S[i0:];mn=min(ws,key=lambda s:s['c'][t]['stock'])
    pk=max(s['c'][t]['peak'] for s in ws);lo=min(s['c'][t]['mil'] for s in ws[ws.index(max(ws,key=lambda s:s['c'][t]['mil'])):])
    be=sum(v.get(t,{}).get('blkEq',0) for k,v in M.items() if k>=w0);bm=sum(v.get(t,{}).get('blkMp',0) for k,v in M.items() if k>=w0)
    mp0=pre['mp'];mpl=min(s['c'][t]['mp'] for s in ws)
    print('%s %d | %s | %6d/%5d | %4.1f/%4.1f %6d %6d | %6d(%s) | %3d→%3d | %3d/%3d | %5d→%5d'%(t,r['seed'],w0,pre['stock'],pre['ti'],lf,mil,pr,use,mn['c'][t]['stock'],mn['d'],pk,lo,be,bm,mp0,mpl))
