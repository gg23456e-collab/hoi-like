// 投降讓世界緊張度上升多少:按國家大小(勝利點 ÷ 20,最多 3),大國 10
const {open}=require(process.env.H||'./sim/h.js');
(async()=>{const {b,p}=await open(1);const out=await p.evaluate(()=>{const R=[],ok=(c,m)=>R.push((c?'PASS ':'FAIL ')+m);
 const run=(t,by,capt)=>{window.CAPT=capt;newGame('SWI',{exp:true});UI.started=true;computeSupply();rebuildIndex();computeAir();window.ask=()=>{};window.showEvent=()=>{};if(!atWar(by,t))declareWar(by,t,{force:true});
  S.prov.forEach((q,i)=>{if(q.o===t&&!colonial(t,i))q.c=by});refreshAll();S.wt=30;const v=N_(t).vpOwn;capitulate(t);const d=S.wt-30;window.CAPT=undefined;return[d,v]};
 for(const[t,by]of[['PRC','JAP'],['SHX','JAP'],['DEN','GER'],['BEL','GER']]){const[d,v]=run(t,by);ok(Math.abs(d-v/20)<1e-6&&d<3,`${nm(t)} ${v} 點:+${d.toFixed(2)}`)}
 {const[d,v]=run('POL','GER');ok(Math.abs(d-3)<1e-6,`${nm('POL')} ${v} 點:仍是 +${d.toFixed(2)}`)}
 {const[d]=run('FRA','GER');ok(Math.abs(d-10)<1e-6,'大國仍是 +'+d.toFixed(2))}
 {const[d]=run('PRC','JAP','oldcapwt');ok(Math.abs(d-3)<1e-6,'關掉規則時不分大小都是 +'+d.toFixed(2))}
 ok(Math.abs(capWt({major:0,vpOwn:0},S.prov.map((q,i)=>i).filter(i=>S.prov[i].o==='SWE'))-3)<1e-6,'沒有本土資料的政權看擁有的土地');
 return R});console.log(out.join('\n'));await b.close()})().catch(e=>{console.log('FAIL',e.stack);process.exit(1)});
