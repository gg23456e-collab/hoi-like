// 撐腰:最後通牒先問盟主和保證國,再決定退讓或開戰
const {open}=require(process.env.H);(async()=>{const{b,p}=await open(67);
 const R=await p.evaluate(()=>{const o=[];const ok=(n,c,x)=>o.push((c?'過 ':'錯 ')+n+(c?'':' '+JSON.stringify(x)));let pick={},seen=[];
  const real=window.ask;const nw=(me)=>{pick={};seen=[];newGame(me,{exp:true});UI.started=true;computeSupply();rebuildIndex();S.day=802};
  showEvent=window.showEvent=function(t,ti,tx,op){seen.push([t,ti,tx]);if(!op||t==null)return;const k=Object.keys(pick).find(k=>ti.includes(k));op[k?pick[k]:op.length-1][1]()};
  const rnd=Math.random,ms=()=>S.log.map(l=>l.msg).join('\n');const set=(t,v)=>{N_(t).ws=v};
  nw('SWI');for(const X of Object.values(S.nations))X.guar=X.guar.filter(t=>t!=='AUS');ultGo('GER','AUS');ok('沒人保證:和原本一樣併入',!alive('AUS')&&!S.bkN);
  nw('SWI');N_('FRA').guar.push('AUS');set('FRA',.05);ultGo('GER','AUS');ok('法國國內不想打:不撐腰,奧地利接受',!alive('AUS')&&S.bkN.back===0&&N_('FRA').guarBrk===S.day,[S.bkN,ms().slice(0,200)]);
  // 玩家是保證國
  nw('FRA');N_('FRA').guar.push('AUS');pick={'撐腰':0};Math.random=()=>1;set('GER',.9);const w0=bkOdds('GER','AUS',['FRA']);
  const N0=S.units.length;S.units=S.units.filter((u,i)=>u.tag!=='GER'||i%4===0);rebuildIndex();const s0=N_('GER').stab,q0=N_('GER').ws;ultGo('GER','AUS');Math.random=rnd;
  ok('玩家撐腰、德國弱:退讓',alive('AUS')&&!atWar('GER','AUS')&&S.bkN.yield===1,[S.bkN,w0]);ok('退讓的代價',Math.abs(q0-N_('GER').ws-.05)<1e-6&&N_('GER').stab<s0,[q0,N_('GER').ws]);ok('有問玩家,並通知退讓',seen.some(x=>x[1].includes('撐腰嗎'))&&seen.some(x=>x[1].includes('退讓了')),seen.map(x=>x[1]));o.push('視窗:'+seen[0][2]);
  ok('一年內不再提',S.bk['GER-AUS']===S.day+365);const d=S.day;S.day=S.bk['GER-AUS']-1;bkDay();ok('滿一年前沒動作',S.bk['GER-AUS']===d+365);S.day++;bkDay();ok('滿一年、電腦沒把握:先不提',S.bk['GER-AUS']===S.day+90,S.bk);N_('FRA').guar=[];S.day+=90;bkDay();ok('保證沒了:再提,奧地利接受',!alive('AUS')&&!S.bk['GER-AUS'],S.bk);
  nw('FRA');N_('FRA').guar.push('AUS');pick={'撐腰':0};Math.random=()=>1;S.units=S.units.filter((u,i)=>u.tag!=='FRA'||i%4===0);rebuildIndex();ultGo('GER','AUS');Math.random=rnd;ok('玩家撐腰、德國強:開戰,法國一起參戰',atWar('GER','AUS')&&atWar('GER','FRA')&&S.bkN.war===1,S.bkN);
  nw('FRA');N_('FRA').guar.push('AUS');pick={'撐腰':1};ultGo('GER','AUS');ok('玩家不撐腰:奧地利自己答覆',!alive('AUS')&&N_('FRA').guarBrk===S.day&&!atWar('GER','FRA'));
  // 玩家是德國
  for(const c of[0,1]){nw('GER');N_('FRA').guar.push('CZE');set('FRA',1);pick={'撐腰':c};S.units=S.units.filter((u,i)=>u.tag!=='GER'||i%5===0);rebuildIndex();ultGo('GER','CZE');ok(c?'玩家德國選開戰':'玩家德國選退讓',c?atWar('GER','CZE')&&atWar('GER','FRA'):!atWar('GER','CZE')&&alive('CZE')&&!!S.bk['GER-CZE'],[S.bkN,seen.map(x=>x[1])])}
  o.push('視窗:'+seen[0][2]);
  // 陣營的盟主
  nw('SWI');joinFaction('AUS',N_('ENG').fac);ok('有陣營:問盟主',bkCand('GER','AUS').includes('ENG'),bkCand('GER','AUS'));
  // 幫不幫得上忙
  nw('SWI');const r=t=>bkReach(t,['GER','CZE']);ok('陸地接壤算全部',r('FRA')===1,r('FRA'));ok('走海路打折,越遠越少',r('ENG')<1&&r('ENG')>r('JAP')&&r('JAP')>0,[r('ENG'),r('JAP')]);const f0=bkFree('FRA',['GER']);N_('FRA').war.push('ITA');N_('ITA').war.push('FRA');ok('在別處打仗會打折',bkFree('FRA',['GER'])<f0,[f0,bkFree('FRA',['GER'])]);
  const a1=bkOdds('GER','CZE',['FRA']);N_('GER').bill={d:N_('GER').cCiv*10,mx:0,mf:0};ok('帳單壓力 10:勝算多算 40%',Math.abs(bkOdds('GER','CZE',['FRA'])/a1-1.4)<1e-6);set('FRA',.5);const h1=bkOdds('GER','CZE',['FRA']);set('FRA',.1);ok('戰爭支持低:當它嚇唬人',bkOdds('GER','CZE',['FRA'])>h1,[h1,bkOdds('GER','CZE',['FRA'])]);set('FRA',.9);const h2=bkOdds('GER','CZE',['FRA']);ok('戰爭支持 50% 以上就算全力',Math.abs(h2-h1)<1e-9,[h1,h2]);
  window.CAPT='nostand';nw('SWI');N_('FRA').guar.push('AUS');ultGo('GER','AUS');ok('CAPT 關閉:照舊',!alive('AUS')&&!S.bkN);window.CAPT='';
  return o.join('\n')});console.log(R);console.log(JSON.stringify((p._errs||[]).slice(0,3)));await b.close()})()
