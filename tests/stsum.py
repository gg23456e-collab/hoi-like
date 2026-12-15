import json,sys,statistics as st
def med(a):return round(st.median(a),2) if a else '-'
def mean(a):return round(st.mean(a),2) if a else '-'
for f in sys.argv[1:]:
  R=json.load(open(f));S=R['snaps'];M=R['M']
  paris=next((x['d'] for x in S if x['paris'] not in ('FRA','ENG')),'-')
  print('=====',f,'sec',R['sec'],'paris',paris)
  for x in S:
    if x['d']<'1939/09' or x['d']>'1941/06':continue
    by=x['by'];g=x['ger'];a=x['al']
    print(x['d'],'tg',x['tg'],'GER',by.get('GER',0),'FRA',by.get('FRA',0),'ENG',by.get('ENG',0),f"(eng tot {x['eng']} inW {x['engW']})",'BEL',by.get('BEL',0),'NET',by.get('NET',0),
      '| stack',x['stack'],'full',x['full'],'entr',x['entr'],'fort',x['fort'],'tdef',x['tdef'],
      '| ger',g['n'],'att',g['att'],'mv',g['move'],'ok',g['idleOK'],'lowO',g['lowOrg'],'lowS',g['lowStr'],'hg',g['hg'],'noSup',g['noSup'],'str',g['str'],'org',g['org'],
      '| al str',a['str'],'org',a['org'],'noSup',a['noSup'],'| mp F',x.get('fraMp'),'G',x['gerMp'],'inf F',x.get('fraInf'),'G',x['gerInf'],'stop',x['stop'])
  print('month bat/day r_med nD nDall ended won days_med rf rfDiv ret kill moves bounce zA zD arm/bat FRLOG')
  for k in sorted(M):
    m=M[k]
    if not m['bat'] and not m['fr']:continue
    print(k,round(m['bat']/30,1),med(m['r']),mean(m['nD']),mean(m['nDall']),m['ended'],m['won'],med(m['days']),m['rf'],m['rfDiv'],m['ret'],m['kill'],m['moves'],m['bounce'],mean(m['zA']),mean(m['zD']),round(m['batArm']/max(1,m['bat']),1),m['fr'],'terr',m['terr'],m['terrWin'],'sal',m['sal'])
