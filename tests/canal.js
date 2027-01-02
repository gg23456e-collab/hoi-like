// 運河(0.47):H=tests/sim/h.js APP=app node tests/canal.js
const {open}=require(process.env.H);(async()=>{const {b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message.slice(0,200)));
console.log(await p.evaluate(()=>{const out=[],ok=(c,t)=>out.push((c?'過 ':'錯 ')+t);window.ask=()=>{};window.showEvent=()=>{};
 const ng=t=>{newGame(t,{exp:true});UI.started=true;rebuildIndex();refreshAll();computeSupply();computeAir()};const zi=n=>Z.findIndex(z=>z.name===n)+NL;
 const A=zi('東地中海(東)'),B=zi('紅海(北)'),C=zi('加勒比海(西)'),D=zi('巴拿馬灣(東)'),X=zi('斯卡格拉克海峽'),Y=zi('波羅的海(西)');
 ng('ITA');ok(straitInfo().slice(0,3).map(T=>T.n+':'+T.ps.map(pname)).join(' ')==='丹麥海峽:'+straitInfo()[0].ps.map(pname)+' 蘇伊士運河:開羅 巴拿馬運河:巴拿馬城',straitInfo().map(T=>T.n+':'+T.ps.map(pname)).join(' '));
 ok(seaNb(A,'ITA').includes(B)&&!straitTxt('ITA',straitShut('ITA').filter(T=>!T.ntr)),'和平:義大利可以通過');
 const rm=provByCity('拿坡里'),er2=[...Array(NL).keys()].find(i=>P[i].tag==='ITA'&&P[i].s.includes(zi('紅海(南)')));const r0=seaRoute(rm,er2,'ITA');
 const f=S.fleets.find(f=>f.tag==='ITA');f.z=A;orderFleet(f,B);S.log=[];
 declareWar('ITA','ENG');ok(!seaNb(A,'ITA').includes(B)&&seaNb(A,'ENG').includes(B),'英義開戰:義大利不能通過,英國可以');const r1=seaRoute(rm,er2,'ITA');ok(r0&&r1&&r1.length>r0.length,`拿坡里到${pname(er2)}:${r0.length} 片 → 繞路 ${r1&&r1.length} 片`);
 navalDay();ok(f.z===A&&f.path[0]!==B,'途中的艦隊:'+S.log.map(l=>l.msg).filter(m=>/運河/.test(m)).join('|'));
 ok(straitOn('ITA',[A],[B]).length===1&&!straitOn('ITA',[A],[zi('東地中海(西)')]).length,'只列出擋在路上的運河');
 S.prov[provByCity('開羅')].c='ITA';ok(seaNb(A,'ITA').includes(B)&&!seaNb(A,'ENG').includes(B),'義大利拿下開羅:反過來');
 window.CAPT='oldcanal';ok(seaNb(A,'ENG').includes(B),'開關可以恢復舊規則');window.CAPT='';
 ng('JAP');ok(seaNb(C,'JAP').includes(D),'巴拿馬:和平可以通過');declareWar('JAP','PAN');ok(!seaNb(C,'JAP').includes(D)&&!seaNb(D,'JAP').includes(C)&&/巴拿馬城由交戰國巴拿馬控制/.test(straitTxt('JAP')),straitTxt('JAP'));
 ng('JAP');declareWar('JAP','USA');ok(!atWar('JAP','PAN')&&!seaNb(C,'JAP').includes(D)&&!seaNb(D,'JAP').includes(C)&&/由美國管理,我國正在和美國交戰/.test(straitTxt('JAP')),straitTxt('JAP'));
 ok(seaNb(C,'USA').includes(D)&&seaNb(C,'SWE').includes(D),'美國和中立國照常通過');window.CAPT='oldpan';ok(seaNb(C,'JAP').includes(D),'開關可以恢復');window.CAPT='';
 {const pc=provByCity('巴拿馬城');S.prov[pc].c='JAP';ok(seaNb(C,'JAP').includes(D)&&!seaNb(C,'USA').includes(D),'日本拿下巴拿馬城:反過來');S.prov[pc].c='PAN';N_('PAN').over='GER';ok(seaNb(C,'JAP').includes(D),'巴拿馬成為別國的附屬國:美國不再管理');N_('PAN').over=null}
 ng('ENG');declareWar('ENG','GER');ok(!seaNb(X,'ENG').includes(Y)&&/丹麥海峽.*基爾.*這裡/.test(straitTxt('ENG')),'丹麥海峽照舊:'+straitTxt('ENG'));
 return out.join('\n')}));console.log('errs',JSON.stringify(er));await b.close()})().catch(e=>{console.log('ERR',e.message.slice(0,700));process.exit(1)});
