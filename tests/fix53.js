// 0.53 小修正:和會自動存檔、登陸組織度、箇朗(H=… APP=… node tests/fix53.js)
const {open}=require(process.env.H);(async()=>{const {b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message));
console.log((await p.evaluate(async()=>{const R=[],ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x===undefined?0:x)),zz=t=>new Promise(r=>setTimeout(r,t));
 newGame('ENG',{exp:true});UI.started=true;rebuildIndex();refreshAll();computeSupply();computeAir();const E=N_('ENG');E.ai=false;
 const all=JSON.stringify(P.map(x=>x.c||[]));const names=P.flatMap(x=>(x.c||[]).map(c=>c[0]));ok('科隆只有一個',names.filter(x=>x==='科隆').length===1&&names.includes('箇朗'),all.length);
 ok('沒有登陸科技 30%',landOrg('ENG')===.3,landOrg('ENG'));E.done.push('lnd1');E._m=null;ok('有登陸科技 15%',landOrg('ENG')===.15,landOrg('ENG'));
 E.war=[...new Set([...E.war,'HOL'])];const T=['NET','BEL','DEN'].find(t=>N_(t)&&N_(t).alive);E.war.push(T);N_(T).war.push('ENG');S.warStart[['ENG',T].sort().join('-')]=S.day;
 const pot=[];S.prov.forEach((q,i)=>{if(q.o===T&&pot.length<4){q.c='ENG';pot.push(i)}});S.ctb=S.ctb||{};S.ctb[T]={ENG:[5,5,5,5,5]};
 confStart(T,['ENG'],pot,'ENG');ok('和會開始',!!(S.conf&&S.conf.stage==='decl'));await zz(1500);const L=await saveList(),m=L[SAVE_AUTO];ok('自動存檔寫入',!!m&&m.day===S.day,m&&m.day);
 const r=await loadFrom(SAVE_AUTO);ok('讀檔回到和會第一步',r.ok&&S.conf&&S.conf.stage==='decl'&&S.conf.wait);return R})).join('\n'));
if(er.length)console.log('ERR',er);await b.close()})().catch(e=>{console.log('ERR',e.message.slice(0,600));process.exit(1)});
