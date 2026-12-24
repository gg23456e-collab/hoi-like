// 0.47:城市歸出力最多的國家、義大利對美表態、解放國加入陣營。H=tests/sim/h.js APP=app node tests/v47.js
const {open}=require(process.env.H);(async()=>{const {b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message.slice(0,200)));
console.log(await p.evaluate(()=>{const out=[],ok=(c,t)=>out.push((c?'過 ':'錯 ')+t);let q=[];window.ask=(t,h,x,o,d)=>q.push({t,h,o});window.showEvent=()=>{};
 const ng=t=>{newGame(t,{exp:true});UI.started=true;rebuildIndex();refreshAll();computeSupply();computeAir();q=[]};
 // 出力
 ng('ENG');joinFaction('ENG','AL');joinFaction('FRA','AL');declareWar('ENG','GER');if(!atWar('FRA','GER'))declareWar('FRA','GER');const E=S.prov.findIndex((x,i)=>P[i].tag==='GER'&&i!==N_('GER').capital&&NB[i].some(y=>y<NL&&P[y].tag==='FRA')),s=NB[E].find(y=>y<NL&&P[y].tag==='FRA');
 const run=(we,wf)=>{S.prov[E].c='GER';S.units=S.units.filter(u=>u.p!==E&&u.p!==s);addUnit('ENG','inf',s,1,1);const u=S.units[S.units.length-1];u.org=1;rebuildIndex();computeSupply();S.log=[];BT.set(E,{E,at:'FRA',dt:'GER',a:new Map(),d:new Map(),w:{ENG:we,FRA:wf},d0:S.day,seen:S.day});advanceInto(E,[u]);BT.delete(E);return S.prov[E].c};
 ok(run(3,9)==='FRA','法國出力多、英軍先進城:歸法國。'+S.log.map(l=>l.msg).filter(m=>/接管/.test(m)));ok(run(9,3)==='ENG','英國出力多:歸英國');ok(run(5,5)==='ENG','一樣多:歸先進城的');window.CAPT='oldcap';ok(run(3,9)==='ENG','開關恢復舊規則');window.CAPT='';
 // 表態
 ng('SWI');joinFaction('GER','AX');joinFaction('ITA','AX');declareWar('GER','ENG');if(!atWar('ITA','ENG'))declareWar('ITA','ENG');declareWar('GER','USA');axisUsaAsk();const a=q.filter(x=>x.h==='對美宣戰');ok(a.length===1&&a[0].t==='ITA','詢問:'+a.map(x=>x.t));a[0].o[0][1]();ok(atWar('ITA','USA'),'選宣戰:義美開戰');q=[];axisUsaAsk();ok(!q.length,'已經開戰:不再問');
 // 加入
 ng('ENG');joinFaction('ENG','AL');S.warStart=S.warStart||{};S.warStart['GER-NET']=S.day-100;S.fac.AL.m.push('GER');N_('GER').fac='AL';ok(/曾經和德國交戰/.test(inviteWhy('NET','AL')),'德國沒投降:'+inviteWhy('NET','AL'));(S.caps=S.caps||[]).push({d:S.day-10,t:'GER',main:'ENG'});ok(!/曾經和/.test(inviteWhy('NET','AL')),'德國投降過:不算');S.caps=[];N_('GER').over='ENG';ok(!foughtWith('NET','GER'),'德國是附屬國:不算');window.CAPT='oldjoin';ok(foughtWith('NET','GER'),'開關恢復舊規則');window.CAPT='';
 return out.join('\n')}));console.log('errs',JSON.stringify(er));await b.close()})().catch(e=>{console.log('ERR',e.message.slice(0,700));process.exit(1)});
