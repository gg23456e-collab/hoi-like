// 0.49 駝峰航線:可以和滇緬公路同時使用,運量逐年增加
const {open}=require(process.env.H);(async()=>{const {b,p}=await open(7);
const r=await p.evaluate(()=>{const R=[],ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x));newGame('CHI',{exp:true});UI.started=true;window.ask=()=>{};window.showEvent=()=>{};computeSupply();rebuildIndex();computeAir();S.day=dayOf(1942,1,1);const N=N_('CHI');declareWar('JAP','CHI',{force:true});
 addSpirit(N,'chi_burma');ok('還沒和美國一起作戰:不能推行',!C_HUMP.f(N),1);declareWar('JAP','USA',{force:true});ok('滇緬公路還通也能推行',C_HUMP.f(N),C_HUMP.t);
 N.lend=30;let r=chiRoute(N);ok('只有滇緬公路:6',r.sc===6&&!r.hump,r.sc);addSpirit(N,'chi_hump');const L=[];for(let y=0;y<4;y++){L.push(chiRoute(N).sc);if(!y)ok('說明寫出下次增加',/第 1 年,上限 3,1943\/1\/1 起增加到 6/.test(chiRouteText(N)),chiRouteText(N));S.day+=365}ok('加上駝峰:9、12、15、15',L.join()==='9,12,15,15',L);ok('第三年以後不寫下次',!/起增加/.test(chiRouteText(N)),chiRouteText(N));
 removeSpirit(N,'chi_burma','測試');ok('滇緬公路斷了只剩駝峰 9',chiRoute(N).sc===9,chiRouteText(N));const t=serialize();ok('開通日會存檔',/humpD/.test(typeof t==='string'?t:JSON.stringify(t)),1);
 return R});console.log(r.join('\n'));console.log('errs',JSON.stringify(p._errs||[]));await b.close()})().catch(e=>{console.log('ERR',(e.stack||e.message).slice(0,700));process.exit(1)})
