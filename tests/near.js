// 進攻估算把旁邊的敵軍算三分之一、黃色方案文字(H=… APP=… node tests/near.js)
const {open}=require(process.env.H);(async()=>{const {b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message));
const r=await p.evaluate(()=>{const R=[];const ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x));window.ask=()=>{};window.showEvent=()=>{};
 newGame('SWI',{exp:true});UI.started=true;rebuildIndex();refreshAll();computeSupply();computeAir();declareWar('GER','FRA',{force:true});
 const e=provByCity('漢斯'),nb=NB[e].filter(y=>y<NL&&S.prov[y].c==='FRA');const f=S.units.filter(u=>u.tag==='FRA'&&!u.sea&&u.type==='inf');const far=provByCity('馬賽');for(const u of S.units)if(u.tag==='FRA'&&!u.sea){u.p=far;u.path=[];u.att=null;u.org=1;u.str=1}
 const go=()=>rebuildIndex();f[0].p=e;go();const a0=enemyFrontPow('GER',e);ok('旁邊沒有敵軍:和原本一樣',defEstPow('GER',e)===a0&&a0>0,a0);
 for(let k=1;k<=3;k++)f[k].p=nb[0];go();const a1=defEstPow('GER',e),v=unitPow(f[1],e,false);ok('旁邊 3 個師算三分之一',Math.abs(a1-(a0+v))<v*.05,[+a0.toFixed(1),+a1.toFixed(1),+v.toFixed(1)]);
 ok('旁邊的省份正被攻擊就不算',defEstPow('GER',e,new Set([nb[0]]))===a0,1);f[1].att=f[2].att=f[3].att=e+0;f[1].org=.2;ok('正在打仗的師不算',defEstPow('GER',e)===a0,1);for(let k=1;k<=3;k++){f[k].att=null;f[k].org=.2}ok('打累的師不算',defEstPow('GER',e)===a0,1);for(let k=1;k<=3;k++)f[k].org=1;
 for(let k=1;k<f.length;k++)f[k].p=nb[0];go();const all=defEstPow('GER',e);const L=f.map(u=>[u,unitPow(u,e,false)]);ok('最多算到全部進來(戰場寬度)',all<=capPow(L,(WIDTH[PT[e]]||8)*13)+1e-6,[+all.toFixed(1),f.length]);
 f[0].p=far;go();ok('空省份照原本的規則',defEstPow('GER',e)===0,1);f[0].p=e;go();window.CAPT='oldnr';ok('可以關閉',defEstPow('GER',e)===a0,1);window.CAPT='';
 let tx='';window.ask=(t,ti,x)=>{tx=x};const E=EVENTS.find(x=>x.id==='gelb');E.run();ok('黃色方案沒有精神時照實寫',/沒有「閃擊戰」精神/.test(tx)&&!/30%/.test(tx),1);addSpirit(N_('GER'),'ger_blitz');E.run();ok('有精神時寫裝甲師 +60%',/裝甲師進攻 \+60%,步兵不受影響/.test(tx),1);
 for(let k=0;k<5;k++)step();ok('照常推進',true,1);return R});console.log(r.join('\n'));console.log('errs',JSON.stringify(er));await b.close()})().catch(e=>{console.log('ERR',(e.stack||e.message).slice(0,700));process.exit(1)})
