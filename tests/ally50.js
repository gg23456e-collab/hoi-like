/* 0.50:盟友投降時的撤退規則、投降前提醒、被俘師數、包圍敵軍的通知 */
const {open}=require(process.env.H||'./sim/h.js');
(async()=>{const {b,p}=await open(692);const R=await p.evaluate(()=>{const out=[],ok=(n,c,x)=>out.push((c?'PASS ':'FAIL ')+n+(x!=null?' | '+x:''));
  const ng=()=>{newGame('SOV',{exp:true});UI.started=true;document.getElementById('start').hidden=true;window.ask=()=>Promise.resolve(0);window.showEvent=()=>{};
    const f=N_('POL').fac||Object.keys(S.fac)[0];for(const t of['POL','SOV'])if(N_(t).fac!==f)joinFaction(t,f);declareWar('GER','POL',{force:true});declareWar('GER','SOV',{force:true});rebuildIndex();computeSupply();computeAir();return N_('SOV')};
  const deep=()=>{const L=[];for(let i=0;i<NL;i++)if(S.prov[i].c==='POL'&&!NB[i].some(q=>q<NL&&S.prov[q].c!=='POL')&&S.sup.SOV[i]>0)L.push(i);return L};
  let hits=[];window.autoPauseHit=(k,m,o,q)=>hits.push([k,m,q]);
  const put=n=>{const q=deep()[0],us=S.units.filter(u=>u.tag==='SOV'&&!u.sea).slice(0,n);for(const u of us){u.p=q;u.path=[];u.att=null}rebuildIndex();return{q,us}};
  let N=ng();ok('同一陣營',allied('SOV','POL'));let r=put(6);ok('深處省份有補給',r.us.every(inSupply),pname(r.q));
  /* 舊規則:全部被俘 */
  window.CAPT='oldevn';evacAllies('POL');ok('舊規則:深處的師被俘',r.us.every(u=>!S.units.includes(u)));ok('被俘師數',N.stat.capt===6&&N.stat.lostDiv===0,N.stat.capt);window.CAPT=null;
  N=ng();r=put(6);evacAllies('POL');ok('新規則:走得回來的師退回',r.us.every(u=>S.units.includes(u)&&S.prov[u.p].c==='SOV'),pname(r.us[0].p));ok('組織度歸零、兵力不變',r.us.every(u=>u.org===0&&u.str>.5));ok('沒有被俘',!N.stat.capt);
  /* 路被敵軍擋住:旁邊全是敵軍 */
  N=ng();r=put(4);const en=S.units.filter(u=>u.tag==='GER'&&!u.sea);NB[r.q].filter(q=>q<NL).forEach((q,i)=>{en[i].p=q;en[i].path=[]});rebuildIndex();const lk=evacWay(r.us[0],'POL');ok('四周都是敵軍:走陸路退不了',!lk||lk.k!=='land',JSON.stringify(lk));
  /* 斷補給 */
  N=ng();r=put(4);const s0=window.inSupply;window.inSupply=()=>false;const w2=evacWay(r.us[0],'POL');window.inSupply=s0;ok('斷補給:走陸路退不了',!w2||w2.k!=='land');
  /* 投降前提醒 */
  N=ng();r=put(5);const si0=window.surrenderInfo;let v=.4;window.surrenderInfo=X=>X.tag==='POL'?{total:100*v,thr:100}:si0(X);
  S.day=S.day-S.day%3+3;hits=[];warNotices(N);ok('四成不提醒',!hits.some(h=>h[0]==='ally'));
  const g=S.units.filter(u=>u.tag==='GER'&&!u.sea);const ring=NB[r.q].filter(q=>q<NL);ring.forEach((q,i)=>{g[i].p=q;g[i].path=[]});rebuildIndex();v=.6;S.day+=3;warNotices(N);const h=hits.filter(h=>h[0]==='ally');ok('六成且會被俘:提醒一次',h.length===1,h[0]&&h[0][1]);S.day+=3;warNotices(N);ok('不重複',hits.filter(h=>h[0]==='ally').length===1);
  ok('待辦清單',[...document.querySelectorAll('*')].length>0&&allyRisk(N).length===1,allyRiskTxt(allyRisk(N)[0]));window.surrenderInfo=si0;
  /* 包圍通知 */
  N=ng();const e=[...Array(NL).keys()].find(i=>S.prov[i].c==='SOV'&&NB[i].filter(q=>q<NL).length>=4&&NB[i].every(q=>q<NL&&S.prov[q].c==='SOV'));S.prov[e].c='GER';S.units.filter(u=>u.tag==='SOV'&&u.p===e).forEach(u=>u.p=NB[e][0]);
  const big=S.units.filter(u=>u.tag==='GER'&&!u.sea);big.slice(0,4).forEach(u=>{u.p=e;u.path=[]});rebuildIndex();S.pkt={GER:{[e]:S.day}};hits=[];warNotices(N);ok('4 師不通知',!hits.some(h=>h[0]==='opp'));
  big[4].p=e;big[4].path=[];rebuildIndex();warNotices(N);const o=hits.filter(h=>h[0]==='opp');ok('5 師通知並可定位',o.length===1&&o[0][2]===e,o[0]&&o[0][1]);S.day++;warNotices(N);ok('同一個口袋只通知一次',hits.filter(h=>h[0]==='opp').length===1);
  S.pkt={};S.day+=40;warNotices(N);S.pkt={GER:{[e]:S.day}};warNotices(N);ok('解圍一個月後再被圍,會再通知',hits.filter(h=>h[0]==='opp').length===2);
  const j=JSON.stringify(S.encN);ok('存得進存檔',j.includes(String(e)));return out});
  console.log(R.join('\n'));console.log('errs',JSON.stringify((p._errs||[]).slice(0,3)));await b.close()})();
