// 事件看戰況(0.47):H=tests/sim/h.js APP=app node tests/warview.js
const {open}=require(process.env.H);(async()=>{const {b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message.slice(0,200)));
console.log(await p.evaluate(()=>{const out=[],ok=(c,t)=>out.push((c?'過 ':'錯 ')+t);window.ask=()=>{};window.showEvent=()=>{};
 const ng=()=>{newGame('USA',{exp:true});UI.started=true;rebuildIndex();refreshAll();declareWar('GER','FRA');declareWar('GER','ENG')};
 ng();ok(!itaWarReady(),'剛開戰:義大利不參戰');S.day+=366;ok(itaWarReady(),'滿一年、德國完好:參戰');const g=[...Array(NL).keys()].find(i=>P[i].tag==='GER'&&i!==N_('GER').capital);S.prov[g].c='FRA';ok(!itaWarReady(),'德國本土被佔:先觀望');window.CAPT='oldwar1';ok(itaWarReady(),'開關恢復舊規則');window.CAPT='';S.prov[g].c='GER';ok(itaWarReady(),'收復後:參戰');
 S.prov[N_('FRA').capital].c='GER';refreshAll();ok(itaWarReady(),'巴黎失守:參戰');
 ng();ok(!engCabinet(),'開戰:張伯倫還在');declareWar('GER','NOR');ok(!engCabinet(),'進攻挪威當天:還在');S.day+=29;ok(!engCabinet(),'29 天:還在');S.day+=1;ok(engCabinet(),'30 天:邱吉爾');
 ng();declareWar('GER','NOR');S.day+=5;declareWar('GER','BEL');ok(engCabinet(),'5 天後進攻比利時:邱吉爾');
 return out.join('\n')}));console.log('errs',JSON.stringify(er));await b.close()})().catch(e=>{console.log('ERR',e.message.slice(0,700));process.exit(1)});
