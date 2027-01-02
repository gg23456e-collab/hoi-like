// 0.104.1:反戰車改編提示、比薩拉比亞最後通牒、佔著本土的國家不能邀請(H=… APP=… node tests/part1041.js)
const {open}=require(process.env.H||'./sim/h.js');(async()=>{const{b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load/.test(m.text()))er.push(m.text())});
console.log(await p.evaluate(()=>{const R=[],ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x===undefined?0:x));window.showEvent=()=>{};const A=[];window.ask=(t,ti,tx,o,d)=>{A.push([t,ti,tx]);if(t!=='ROM')try{(o[d||0]||o[0])[1]()}catch(e){}};window.autoPauseHit=()=>{};
 newGame('ROM',{exp:true});UI.started=true;UI.evq=[];rebuildIndex();refreshAll();computeSupply();
 const N=N_('ROM'),E=provByCity('克拉約瓦'),t={E,at:'GER',dt:'ROM',maxA:20,maxD:20,cr:{n:9,x:1,d:1,a:1,t:.3,r:9,rd:9,ra:9,k:9,ap:1,al:6,g:{GER:30},m:{GER:3}}};
 N.done=N.done.filter(x=>x!=='at1');let x=crTxt(t,true);ok('沒研究:寫要先研究',x.includes('研究「反戰車砲 I」以後'),x);S.day+=30;ok('半年內不重複',!crTxt(t,true).includes('反戰車'));S.day+=160;N.done.push('at1');x=crTxt(t,true);ok('研究過:寫可以改編',x.includes('在陸軍頁'),x);
 S.atTip=null;ok('打不穿的是別國:不寫',!crTxt({...t,dt:'BUL'},true).includes('改編'));N.tpl.p_at={n:'反戰車步兵師',b:{inf:6,art:1,at:1}};S.units.find(u=>u.tag==='ROM').tp='p_at';ok('已經有反戰車師:不寫',!crTxt(t,true).includes('改編'));
 S.fired.pactOK=1;const ev=EVENTS.find(e=>e.id==='bess');ev.run();const a=A.find(a=>a[1]==='蘇聯的最後通牒');ok('最後通牒寫省份和後果',!!a&&a[2].includes('基希涅夫')&&a[2].includes('拒絕:蘇聯立刻向我國宣戰')&&!/undefined|NaN/.test(a[2]),a&&a[2]);
 const k=provByCity('布加勒斯特');for(const X of['GER','HUN'])(S.warStart=S.warStart||{})[[X,'ROM'].sort().join('-')]=1;ok('平常兩國都能邀請',qtGuests(N).includes('GER')&&qtGuests(N).includes('HUN'));S.prov[k].c=S.prov[k].o='GER';ok('德國佔著首都:只剩匈牙利',!qtGuests(N).includes('GER')&&qtGuests(N).includes('HUN'),qtGuests(N));
 return R.join('\n')}));console.log('errs',JSON.stringify(er));await b.close()})().catch(e=>{console.log('錯 '+e.message.slice(0,500));process.exit(1)})
