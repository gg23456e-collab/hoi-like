// 0.78.3 非盟友的和平來信、大工程一直顯示、近衛的特質名稱(H=… APP=… node tests/jap100.js)
const {open}=require(process.env.H||'./sim/h.js');(async()=>{const{b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message));p.on('console',m=>m.type()==='error'&&er.push(m.text()));
console.log(await p.evaluate(()=>{const R=[],ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x===undefined?0:x));window.ask=(t,h,x,op,d)=>op[d||0][1]();newGame('JAP',{exp:true});UI.started=true;UI.evq=[];rebuildIndex();refreshAll();computeSupply();computeAir();const N=N_('JAP');
 ok('大工程寫 1940',/還沒打過仗,要到 1940 年/.test(bwHTML())&&/disabled/.test(bwHTML())&&/1940/.test(bwWhy(N,'dam',0)));N.lastWar=S.day=dayOf(1938,3,1);ok('停戰天數',/停戰才 0 天/.test(bwHTML()));delete N.lastWar;
 const L=()=>{const o=[];wlFriends('JAP',(p,c,t,w)=>o.push([c,t,w]));return o};
 ok('沒有關係就沒有信',!L().length,L());N.guar=['CHI'];N.guarB={CHI:S.day-70};ok('保證獨立',L().length===1&&L()[0][0]==='guar'&&/保證中華民國的獨立/.test(L()[0][2]),L());N.guarB.CHI=S.day-10;ok('滿 60 天才寄',!L().length);N.guarB.CHI=S.day-70;N.justDone={tgt:'CHI'};ok('有戰爭藉口就不寄',!L().length);N.justDone=null;
 N.xch={t:'SIA',d:S.day-40};addSpirit(N,'d8_study',100);N.sv={t:'SWE',d:S.day-40};ok('交流、訪問',L().map(x=>x[0]).join()==='guar,study,visit',L());N.xch.t='MAN';ok('附屬國不算',L().length===2);
 N.leader='近衛文麿';N.ltr='不以國民政府為對手';ok('開戰前的名稱',ltrNm(N)==='眾望所歸');declareWar('JAP','CHI',{force:true});ok('開戰後的名稱',ltrNm(N)==='不以國民政府為對手');ok('交戰中的說明',/交戰中,沒有任何戰爭滿 30 天/.test(bwHTML()));
 return R.join('\n')}));if(er.length)console.log('ERR',er.slice(0,4));await b.close()})().catch(e=>{console.log('ERR',(e.stack||e.message).slice(0,700));process.exit(1)})
