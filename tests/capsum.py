import json,sys,statistics as st
def load(d,s):
    return json.loads(open(f'{d}/r_{s}.out').read().strip().split('\n')[-1])
MON=['1939/12','1940/6','1941/3','1941/9','1942/6','1943/6']
for s in [1,2,3]:
    A=load('base3',s);B=load(sys.argv[1] if len(sys.argv)>1 else 'cap3',s)
    print(f'===== seed {s}')
    for k in sorted(set(A['city'])|set(B['city'])):
        a=A['city'].get(k,'-');b=B['city'].get(k,'-')
        print(f'  {k}: {a} -> {b}'+('' if a==b else '   *'))
    print('  cap',A['cap'],'->',B['cap'])
    print('  war',A['war'],'->',B['war'])
    for m in MON:
        xa=[x for x in A['xm'] if x['d']==m];xb=[x for x in B['xm'] if x['d']==m]
        if not xa or not xb:continue
        print('  ',m)
        for t in ['ENG','USA','ITA','GER','SOV','FRA','JAP','CHI']:
            ta=xa[0]['th'].get(t);tb=xb[0]['th'].get(t)
            fmt=lambda T:' '.join(f"{k}:{v[0]}/{v[1]}" if isinstance(v,list) else f"{k}:{v}" for k,v in sorted((T or {}).items()))
            print(f'    {t}: {fmt(ta)}  ||  {fmt(tb)}')
def agg(d):
    L={};D={}
    for s in [1,2,3]:
        R=load(d,s)
        for x in R['xm']:
            for k,v in x['lo'].items():
                a=L.setdefault(k,{'bd':0,'bdLow':0,'shareW':0,'c1':0,'c125':0,'empty':0,'rr':[]})
                a['bd']+=v['bd'];a['bdLow']+=v['bdLow'];a['shareW']+=v['share']*v['bdLow'];a['c1']+=v['c1'];a['c125']+=v['c125'];a['empty']+=v['empty']
                if v['rrMed']:a['rr'].append(v['rrMed'])
            for k,v in x['de'].items():
                a=D.setdefault(k,{'n':0,'nLow':0,'sw':0})
                a['n']+=v['n'];a['nLow']+=v['nLow'];a['sw']+=(v['avg'] or 0)*v['nLow']
    return L,D
for d in ['base3',sys.argv[1] if len(sys.argv)>1 else 'cap3']:
    L,D=agg(d);print('#####',d)
    for k,a in sorted(L.items(),key=lambda x:-x[1]['bd']):
        if a['bd']<50:continue
        print(f"  battle {k}: bd {a['bd']} lowDays {a['bdLow']/a['bd']:.0%} share {a['shareW']/max(1,a['bdLow']):.2f} cross1 {a['c1']} cross1.25 {a['c125']} noDefLeft {a['empty']} rNo/r med {st.median(a['rr']) if a['rr'] else '-'}")
    for k,a in sorted(D.items(),key=lambda x:-x[1]['n']):
        if a['n']<200:continue
        print(f"  decide {k}: calls {a['n']} withLow {a['nLow']/a['n']:.0%} dsNoLow/ds {a['sw']/max(1,a['nLow']):.2f}")
