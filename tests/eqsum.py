import json,sys,glob,os
# 用法: eqsum.py dir [tags]
D=sys.argv[1];TAGS=(sys.argv[2] if len(sys.argv)>2 else 'GER,SOV,FRA,ENG,ITA,JAP,CHI,USA').split(',')
for f in sorted(glob.glob(D+'/s*.json')):
  r=json.load(open(f));M=r['M'];S={s['d']:s['c'] for s in r['snaps']}
  print('=== seed',r['seed'])
  for t in TAGS:
    print('--',t,' 月份 | 毛產量 訓練用 補充用 其他 | 庫存/目標 | 軍工(峰值) 步兵線工廠 效率 倍率 資源 | 師數 缺員師 缺額 人力 訓練中 | 補充卡裝備/卡人力(次) 失師')
    ks=sorted(S.keys());prev=None
    for i,k in enumerate(ks):
      c=S[k].get(t)
      if not c: continue
      # 月度流量:snap 在月初,流量 M[上個月]
      if prev and prev in M and t in M[prev] and k[-2:] in ('01','04','07','10'):
        pass
      prev=k
    # 季度彙總:每 3 個月
    q={}
    for m,v in M.items():
      if t not in v: continue
      y,mm=m.split('/');qk=y+'Q'+str((int(mm)-1)//3+1)
      a=q.setdefault(qk,{'pr':0,'tr':0,'re':0,'blkEq':0,'blkMp':0,'born':0})
      for x in a: a[x]+=v[t][x]
    for qk in sorted(q):
      y,qq=qk.split('Q');m0='%s/%02d'%(y,(int(qq)-1)*3+1);
      y1,m1=int(y),(int(qq))*3+1
      if m1>12:y1+=1;m1=1
      k1='%d/%02d'%(y1,m1)
      c0=S.get(m0,{}).get(t);c1=S.get(k1,{}).get(t)
      if not c0: continue
      a=q[qk];gross=a['pr']+a['tr'];oth=(c1['stock']-c0['stock']-a['pr']+a['re']) if c1 else 0
      print('%s | %6d %6d %6d %6d | %6d/%5d | %3d(%3d) %3d %.2f %.2f %.2f | %3d %3d %5.1f %6d %2d | %3d/%3d %4d'%(qk,gross,a['tr'],a['re'],oth,c0['stock'],c0['ti'],c0['mil'],c0['peak'],c0['iF'],c0['iE'],c0['mult'],c0['res'],c0['n'],c0['low'],c0['gap'],c0['mp'],c0['trq'],a['blkEq'],a['blkMp'],c0['lost']))
