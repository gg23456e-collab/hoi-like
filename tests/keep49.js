/* 0.49:「打下並守住」與「不要動」選單。用真的按鈕操作 */
const {open}=require(process.env.H||'./sim/h.js');
(async()=>{const {b,p}=await open(692);const R=await p.evaluate(()=>{const out=[],ok=(n,c,x)=>out.push((c?'PASS ':'FAIL ')+n+(x!=null?' | '+x:''));
  newGame('GER',{exp:true});UI.started=true;computeSupply();rebuildIndex();computeAir();window.ask=()=>Promise.resolve(0);window.showEvent=()=>{};
  const N=N_('GER');const click=q=>{const e=document.querySelector(q);if(!e)return false;e.click();return true};
  const act=(a,k,v)=>{const e=document.createElement('button');e.dataset.act=a;if(k!=null)e.dataset.k=k;if(v!=null)e.dataset.v=v;document.getElementById('pane').appendChild(e);e.click();e.remove()};document.getElementById('start').hidden=true;const pane=()=>{document.querySelector('[data-tab="pol"],[data-tab="overview"]').click();document.querySelector('[data-tab="army"]').click()};
  N.autoDef=false;pane();const A=(N.armies||[]).slice().sort((a,b)=>armyUnits(N,b).length-armyUnits(N,a).length)[0];
  const card=()=>document.getElementById('pane').textContent;
  ok('卡片有「打下並守住」',!!document.querySelector(`[data-act="aobj"][data-v="k"][data-k="${A.id}"]`));
  /* 自己的城:直接派師守住 */
  const home=armyUnits(N,A)[0].p;const city=NB[home].concat(home).find(q=>q<NL&&S.prov[q].c==='GER');
  click(`[data-act="aobj"][data-v="k"][data-k="${A.id}"]`);ok('按下後進入選城',UI.planArmy===A.id&&UI.planKeep===A.id,document.getElementById('planhint').textContent);
  act('atgt',A.id,city);const L=()=>S.units.filter(u=>u.kp===city);
  ok('派 3 師',L().length===3,L().length);ok('還在集團軍',L().every(u=>u.army===A.id&&!u.gar));ok('選城模式結束',UI.planArmy==null&&UI.planKeep==null);
  ok('卡片顯示',card().includes('守住'+pname(city)));
  click(`[data-act="kpn"][data-k="${A.id}:${city}"][data-v="1"]`);ok('+1 變 4 師',L().length===4,L().length);
  click(`[data-act="kpn"][data-k="${A.id}:${city}"][data-v="-1"]`);click(`[data-act="kpn"][data-k="${A.id}:${city}"][data-v="-1"]`);ok('-2 變 2 師',L().length===2&&S.units.filter(u=>u.army===A.id&&u.man).length===2);
  const ids=L().map(u=>u.id);
  /* 攻下目標 */
  declareWar('GER','POL',{force:true});const tq=[...Array(NL).keys()].find(q=>S.prov[q].c==='POL'&&PV[q]);A.front={tgt:'POL'};
  click(`[data-act="aobj"][data-v="k"][data-k="${A.id}"]`);act('atgt',A.id,tq);ok('目標與留守都記下',A.obj===tq&&A.objK&&A.objK.e===tq&&A.objK.n===3);
  const mv=armyUnits(N,A).filter(u=>u.kp==null).slice(0,4);for(const u of mv){u.p=tq;u.path=[]}S.prov[tq].c='GER';rebuildIndex();plansTick(N);
  const W=S.units.filter(u=>u.kp===tq);ok('攻下後留 3 師',A.obj==null&&W.length===3&&W.every(u=>u.army===A.id),W.length);
  ok('日誌',(S.log||[]).some(l=>JSON.stringify(l).includes('留 3 個師守住這座城')));
  /* 自動防禦、換前線、過 60 天都不動 */
  N.autoDef=true;const w=W.map(u=>u.id).sort().join();A.front={tgt:null};for(let d=0;d<60;d++){try{step()}catch(e){ok('tick',false,e.message);break}}
  const now=S.units.filter(u=>u.kp===tq);ok('60 天後仍守 '+pname(tq),friendly('GER',tq)&&now.length>0&&now.every(u=>u.army===A.id&&!u.gar),`${now.filter(u=>u.p===tq).length}/${now.length}`);
  ok('沒有走掉',now.every(u=>u.p===tq||u.path[u.path.length-1]===tq),now.map(u=>u.p+':'+u.path).join(' '));
  /* 存檔再載入 */
  const D=serialize();applySaveText(D);const N2=N_('GER'),A2=N2.armies.find(a=>a.id===A.id);ok('讀檔後保留',(A2.posts||[]).some(o=>o.p===tq)&&S.units.filter(u=>u.kp===tq).length===now.length);
  UI.started=true;pane();click(`[data-act="kpx"][data-k="${A.id}:${tq}"]`);ok('解除',!S.units.some(u=>u.kp===tq)&&!(A2.posts||[]).some(o=>o.p===tq));
  /* 手動移走一個師:不再守城,由別的師補 */
  const u0=S.units.find(u=>u.kp===city);if(u0){UI.units=[u0];act('unman');ok('按「交還集團軍」就離開守城',u0.kp==null&&!u0.man);plansTick(N2);ok('自動補一個師',S.units.filter(u=>u.kp===city).length===2)}
  /* 「不要動」選單 */
  const B=N2.armies.filter(a=>a!==A2&&!a.hold&&armyUnits(N2,a).length>1).sort((a,b)=>armyUnits(N2,b).length-armyUnits(N2,a).length)[0];const bn=armyUnits(N2,B).length;
  pane();click(`[data-act="staym"][data-k="${B.id}"]`);const m=document.querySelector('#pane .staymenu');ok('選單四項',m&&['停在原地','固守','駐守','守備池'].every(t=>m.textContent.includes(t)),m&&m.innerText);
  click(`.staymenu [data-act="stayput"][data-k="${B.id}"]`);const pu=armyUnits(N2,B);ok('停在原地仍在集團軍',pu.length===bn&&pu.every(u=>u.sea||u.put&&u.man),pu.length+'/'+bn);
  const P0=pu.map(u=>u.p).join();B.front={tgt:'POL'};plansTick(N2);ok('換前線也不動',pu.every(u=>u.sea||u.put&&!u.path.length));
  pane();click(`.staymenu [data-act="stayput"][data-k="${B.id}"]`);ok('再按一次交還',pu.every(u=>!u.put&&!u.man));
  UI.units=pu.slice(0,2);UI.stayM=null;act('staym','sel');ok('選取列選單',!!document.querySelector('.staymenu [data-k="sel"]'));
  click('.staymenu [data-act="stayput"][data-k="sel"]');ok('選取的師停在原地',UI.units.every(u=>u.put));
  act('unman');ok('交還集團軍清掉標記',UI.units.every(u=>!u.put&&!u.man));
  return out});console.log(R.join('\n'));console.log('errs',JSON.stringify(p._errs));await b.close()})();
