/* 0.49:空軍頁的一句建議 */
const {open}=require(process.env.H||'./sim/h.js');
(async()=>{const {b,p}=await open(692);const R=await p.evaluate(()=>{const out=[],ok=(n,c,x)=>out.push((c?'PASS ':'FAIL ')+n+(x!=null?' | '+x:''));
  newGame('CHI',{exp:true});UI.started=true;document.getElementById('start').hidden=true;computeSupply();rebuildIndex();computeAir();window.ask=()=>Promise.resolve(0);window.showEvent=()=>{};
  const N=N_('CHI'),J=N_('JAP');ok('和平時沒有建議',airTip(N)==null);declareWar('JAP','CHI',{force:true});
  /* 在接觸的空域放日軍飛機 */
  const u=S.units.find(u=>u.tag==='CHI'&&!u.sea&&NB[u.p].some(x=>x<NL&&hostileUnits('CHI',x).length));ok('有接敵的師',!!u);const z=PAZ[u.p];
  N.wing={};J.wing={};J.stock.ftr=400;J.stock.cas=60;const q=airQ(J);J.wing[z]={ftr:Math.round(190/q),cas:22,bmb:0,nav:0,trp:0};N.stock.ftr=40;airDay(true);
  const t=airTip(N);ok('有建議,就是那個空域',t&&t.z===z,JSON.stringify(t));
  /* 和真的公式對照(平地、沒有季風) */
  const pp=AZ[z].p.find(x=>airTerr(x)===1&&weather(x)!=='monsoon'&&!(S.prov[x].aa));
  if(pp!=null){const e=()=>zoneMod('JAP',pp,1)/zoneMod('CHI',pp,1)-1;const e0=e();N.wing[z]={ftr:t.n,cas:0,bmb:0,nav:0,trp:0};airDay(true);const e1=e();ok('數字和實際公式相同',Math.abs(e0-t.a0)<.02&&Math.abs(e1-t.a1)<.02,`${e0.toFixed(3)}/${t.a0.toFixed(3)} ${e1.toFixed(3)}/${t.a1.toFixed(3)}`);N.wing={};airDay(true)}else out.push('SKIP 沒有平地');
  document.querySelector('[data-tab="air"]').click();const T=document.getElementById('pane').innerText;const i=T.indexOf('最值得');ok('空軍頁顯示',i>=0,T.slice(i,i+170));
  J.wing={};airDay(true);ok('敵方沒有飛機就沒有建議',airTip(N)==null);return out});console.log(R.join('\n'));console.log('errs',JSON.stringify(p._errs));await b.close()})();
