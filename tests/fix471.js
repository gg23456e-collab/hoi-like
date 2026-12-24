// 0.47.1:敵國快投降、首都不在我國手上時提醒。用法:H=.../tests/sim/h.js APP=.../app node tests/fix471.js
const {open}=require(process.env.H);
(async()=>{const {b,p}=await open(471);const r=await p.evaluate(()=>{const R=[];const ok=(n,v)=>R.push([n,!!v]);
  newGame('GER',{exp:true});UI.started=true;rebuildIndex();refreshAll();computeSupply();computeAir();
  declareWar('GER','SOV',{force:true});const N=N_('SOV'),out=[];const l0=window.log;log=(m,k)=>out.push(m);
  S.ctb=S.ctb||{};S.ctb.SOV={GER:[5,0,0,0,0,0]};let tot=89;const s0=surrenderInfo;surrenderInfo=x=>({total:x===N?tot:0,thr:100});
  const run=()=>{out.length=0;capHintDay();return out.filter(m=>m.includes('快要投降'))};const cap=N.capital;
  ok('89 不提醒',!run().length);tot=90;const a=run();ok('90 提醒',a.length===1&&a[0].includes(pname(cap))&&a[0].includes('還不在我國手上'));
  ok('只提醒一次',!run().length);
  const c2=S.prov.findIndex((q,i)=>i!==cap&&q.o==='SOV'&&q.c==='SOV');N.capital=c2;const d=run();ok('遷都再提醒',d.length===1&&d[0].includes(pname(c2)));
  N.capHint=null;S.prov[c2].c='GER';ok('我國佔著首都不提醒',!run().length);
  S.prov[c2].c='ITA';const e=run();ok('盟友佔著寫出是誰',e.length===1&&e[0].includes('目前由'+nm('ITA')));
  N.capHint=null;S.ctb.SOV={};ok('沒有貢獻不提醒',!run().length);S.ctb.SOV={GER:[5]};
  /* 和真正的和會一致 */const pot=S.prov.map((q,i)=>i).filter(i=>S.prov[i].o==='SOV');
  ok('和會:盟友佔首都,我國不能扶植',confBuild('SOV',['GER'],pot).capBy!=='GER'&&!confBuild('SOV',['GER'],pot).lots.some(L=>L.kind==='gov'));
  S.prov[c2].c='GER';ok('和會:我國佔首都就能',confBuild('SOV',['GER'],pot).lots.some(L=>L.kind==='gov'&&L.capBy==='GER'));
  surrenderInfo=s0;log=l0;N.capital=cap;S.prov[c2].c='SOV';for(let i=0;i<10;i++)step();ok('照常過 10 天',S.day>=10);return R});
  await b.close();const bad=r.filter(x=>!x[1]);r.forEach(x=>console.log(x[1]?'✓':'✗',x[0]));console.log(`${r.length-bad.length}/${r.length}`);process.exit(bad.length?1:0)})().catch(e=>{console.error(e);process.exit(1)});
