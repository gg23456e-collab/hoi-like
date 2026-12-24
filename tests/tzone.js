// 0.48.2:準備進攻的空域也派飛機(上海 → 南京)
const {open}=require(process.env.H);(async()=>{const {b,p,errs}=await open(7);
const r=await p.evaluate(()=>{const R=[];const ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+(x!==undefined?' '+JSON.stringify(x):''));window.showEvent=()=>{};window.ask=()=>{};newGame('JAP',{exp:true});UI.started=true;rebuildIndex();
 const J=N_('JAP'),K=N_('CHI');declareWar('JAP','CHI');const sh=provByCity('上海'),nj=provByCity('南京'),zs=PAZ[sh],zn=PAZ[nj];S.prov[sh].c='JAP';let k=0;for(const u of S.units){if(u.tag==='JAP'&&!u.sea&&k<8){u.p=sh;u.path=[];k++}else if(u.tag==='CHI'&&u.p===sh)u.p=nj}let c=0;for(const u of S.units)if(u.tag==='CHI'&&!u.sea&&c<20){u.p=nj;c++}rebuildIndex();
 J.stock.ftr=500;J.stock.cas=80;K.wing={[zn]:{ftr:60,cas:0,bmb:0,nav:0,trp:0}};K.stock.ftr=60;computeSupply();computeAir();
 window.CAPT='oldtz';aiAir(J);const o=(J.wing[zn]||{}).ftr||0;window.CAPT='';aiAir(J);const n=(J.wing[zn]||{}).ftr||0;ok('兩個空域不同',zs!==zn);ok('舊規則南京沒有飛機、新規則有',o===0&&n>=60,[o,n]);airDay(true);ok('南京制空權過半',supPct('JAP',zn)>50,supPct('JAP',zn));ok('有寫理由',J.airWhy[zn].tz===1);
 const s=Object.values(J.wing).reduce((a,w)=>a+w.ftr,0);ok('總數不超過庫存',s<=500&&s>485,s);
 for(const u of S.units)if(u.tag==='JAP'&&u.p===sh)u.p=J.capital;rebuildIndex();aiAir(J);ok('旁邊沒有我方部隊時不算',!(J.airWhy[zn]&&J.airWhy[zn].tz));return R});
console.log(r.join('\n'));console.log('errs',JSON.stringify(errs||[]));await b.close()})().catch(e=>{console.log('ERR',e.message.slice(0,600));process.exit(1)});
