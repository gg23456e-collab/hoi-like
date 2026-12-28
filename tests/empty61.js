// 空城守軍:緊鄰敵軍、城裡沒有我方師的大城也要留守,而且先派(玩家與電腦相同)
const {open}=require(process.env.H);(async()=>{const{b,p}=await open(610);const R=await p.evaluate(()=>{const o=[];const ok=(n,c,x)=>o.push((c?'過 ':'錯 ')+n+(c?'':' '+JSON.stringify(x)));
  newGame('CHI',{exp:true});UI.started=true;computeSupply();rebuildIndex();computeAir();window.ask=()=>{};const N=N_('CHI');declareWar('JAP','CHI');
  const X=S.prov.findIndex((q,i)=>pname(i)==='徐州'),W=S.prov.findIndex((q,i)=>pname(i)==='武漢');
  const my=S.units.filter(u=>u.tag==='CHI'&&!u.sea);for(const u of my){u.p=X;u.path=[];u.att=null;u.army=null;u.man=false;u.gar=false;u.og=null;u.hg=null;u.str=1}N.armies=[];N.autoDef=true;
  // 武漢旁邊的一省被日軍佔領,武漢沒有人
  const nb=P[W].n.find(x=>S.prov[x].c==='CHI'&&x!==X&&x!==N.capital);S.prov[nb].c='JAP';rebuildIndex();computeSupply();refreshAll();
  ok('武漢緊鄰敵軍',hostileAdj('CHI',W));ok('算成空城',rearEmpty('CHI',W));
  let L=rearGuardList('CHI');ok('空城在名單上,而且排第一',L.length&&L[0][0]===W,L.map(x=>pname(x[0])+x[1]));
  ok('合計仍不超過一成',L.reduce((a,x)=>a+x[1],0)<=Math.round(my.length*.1));
  window.CAPT='oldempty';ok('原本不算',!rearGuardList('CHI').some(x=>x[0]===W));window.CAPT=null;
  playerRearGuard(N);const g=S.units.filter(u=>u.ogk==='rear'&&u.og===W);ok('派人過去',g.length>=1&&g.every(u=>u.path.length&&u.path[u.path.length-1]===W),g.length);
  ok('還在路上時不會被取消',(playerRearGuard(N),S.units.filter(u=>u.ogk==='rear'&&u.og===W).length===g.length));
  for(const u of g){u.p=W;u.path=[]}rebuildIndex();ok('到了以後不再算空城,守軍留著',!rearEmpty('CHI',W)&&(playerRearGuard(N),S.units.some(u=>u.ogk==='rear'&&u.og===W)));
  for(const u of S.units)if(u.ogk==='rear'){u.og=null;u.ogk=null;u.gar=false;u.path=[];u.p=X}const z=my[0];z.p=W;rebuildIndex();ok('城裡有一個師就不是空城',!rearEmpty('CHI',W)&&!rearGuardList('CHI').some(x=>x[0]===W));z.p=X;rebuildIndex();
  // 電腦
  S.player='SWI';N.ai=true;for(const u of my){u.hg=null;u.og=null;u.path=[]}window.CAPT='oldempty';aiHomeGuard(N);ok('電腦原本不派',!my.some(u=>u.hg===W));window.CAPT=null;for(const u of my){u.hg=null;u.path=[]}aiHomeGuard(N);ok('電腦也派',my.some(u=>u.hg===W),my.filter(u=>u.hg!=null).map(u=>pname(u.hg)));
  return o});for(const x of R)console.log(x);await b.close();process.exit(R.some(x=>x.startsWith('錯'))?1:0)})().catch(e=>{console.log('ERR',e.message.slice(0,700));process.exit(1)});
