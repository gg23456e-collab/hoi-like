import json,sys
for f in sys.argv[1:]:
    S=json.load(open(f))['snaps'];print('=====',f)
    for s in S:
        if not s['war'] and s['d']<'1939/09': continue
        if s['d'][5:7] not in ('01','03','05','07','09','11') or not s['d'].endswith('/1'): continue
        print(s['d'],'paris',s['paris'],'arm',s['nArm'],s['cat'],s['st'],'tg',s['tg'],'pass now/conc/armOnly',s['passNow'],s['passConc'],s['passArmOnly'],'best',s['bestNow'],s['best'],'sent',s['sent'],'bat',s['bat'])
        print('   maj',s['maj'],'top',s['rows'][:3])
