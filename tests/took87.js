// 被拿走領土的記恨、盟友駐軍擋住時不算進攻失敗(H=… APP=… node tests/took87.js)
const {open}=require(process.env.H||'./sim/h.js');(async()=>{const{b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message));p.on('console',m=>m.type()==='error'&&er.push(m.text()));
console.log(await p.evaluate(()=>{const R=[],ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x===undefined?0:x));window.ask=(t,h,x,op,d)=>op[d||0][1]();const nw=t=>{newGame(t,{exp:true});UI.started=true;UI.evq=[];rebuildIndex();refreshAll();computeSupply();computeAir()};
 {nw('SWI');takDay();const fk=N_('SOV').fac,ro=[];for(let i=0;i<NL;i++)if(P[i].tag==='ROM')ro.push(i);const s0=inviteScore('ROM',fk).s;ok('沒拿過:沒有這一項',!takInv('ROM',S.fac[fk]).length);
  S.prov[ro[0]].o='SOV';S.prov[ro[0]].c='SOV';takDay();const v=()=>takInv('ROM',S.fac[fk]);ok('割地當天 −20',v().length===1&&v()[0][1]===-20,v());ok('算進意願',inviteScore('ROM',fk).parts.some(x=>/拿走過/.test(x[0])),[s0,inviteScore('ROM',fk).s]);
  S.day+=548;ok('一年半剩一半',v()[0][1]===-10,v());S.day+=540;ok('三年後沒了',!v().length);
  S.prov[ro[0]].o='ROM';takDay();ok('拿回自己的地不算',!(N_('ROM').takB||{}).SOV);S.prov[ro[1]].o='SOV';S.prov[ro[1]].adm=1;S.day++;const d=N_('SOV').takB.ROM;takDay();ok('代管不算',N_('SOV').takB.ROM===d);
  ok('別的陣營不受影響',!takInv('ROM',S.fac[N_('ENG').fac]||{m:['ENG']}).length)}
 {nw('FRA');const N=N_('FRA');declareWar('FRA','GER',{force:true});const ax=Object.keys(S.fac).find(x=>S.fac[x].m.includes('GER'));if(!allied('JAP','GER'))joinFaction('JAP',ax);let m=-1,f=-1;for(let i=0;i<NL&&m<0;i++)if(S.prov[i].c==='GER')for(const q of NB[i])if(q<NL&&S.prov[q].c==='FRA'){m=i;f=q;break}
  const far=P.findIndex((x,i)=>i<NL&&pname(i)==='柏林');for(const u of S.units)if(u.tag==='GER'&&u.p===m)u.p=far;S.units.filter(u=>u.tag==='JAP'&&!u.sea).slice(0,2).forEach(u=>{u.p=m;u.path=[]});organize(N);rebuildIndex();const A=N.armies[0];A._atk={[m]:{r:44}};A._stop={};A._fail={};S.battles=[];S.log=[];
  for(const u of S.units)if(u.army===A.id){u.att=null;u.path=[]}A.front=A.front||{tgt:'GER'};A.stance=A.stance||'att';armyPlanTick(N,A);ok('不算失敗、不休整',!A._stop[m]&&!A._fail[m],[A._stop,A._fail]);ok('寫出原因',S.log.some(l=>/進不去/.test(l.msg)&&/日本駐軍/.test(l.msg)),S.log.map(l=>l.msg).slice(0,3))}
 return R.join('\n')}));if(er.length)console.log('ERR',er.slice(0,4));await b.close()})().catch(e=>{console.log('ERR',(e.stack||e.message).slice(0,700));process.exit(1)})
