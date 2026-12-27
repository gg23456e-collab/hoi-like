// 0.59:後方大城留守(玩家的自動防禦與電腦)
const {open}=require(process.env.H);(async()=>{const{b,p}=await open(590);const R=await p.evaluate(()=>{const o=[];const ok=(n,c,x)=>o.push((c?'過 ':'錯 ')+n+(c?'':' '+JSON.stringify(x)));
  newGame('CHI',{exp:true});UI.started=true;computeSupply();rebuildIndex();computeAir();window.ask=()=>{};const id=n=>{for(let i=0;i<NL;i++)if(pname(i)===n)return i};const N=N_('CHI');declareWar('JAP','CHI');
  const K=id('昆明'),W=id('武漢'),X=id('徐州'),C=id('成都');for(let i=0;i<NL;i++)if(P[i].tag==='YUN'){S.prov[i].c='CHI';S.prov[i].an='CHI'}
  const my=S.units.filter(u=>u.tag==='CHI'&&!u.sea);for(const u of my){u.p=X;u.path=[];u.att=null;u.army=null;u.man=false;u.gar=false;u.og=null;u.str=1}N.armies=[];N.autoDef=true;rebuildIndex();computeSupply();
  const L=rearGuardList('CHI'),M=new Map(L);ok('有武漢',M.has(W),L.map(x=>pname(x[0])+x[1]));
  ok('併入的城市算本土',rearOwn('CHI',K)&&!!rearGuardList);ok('佔領的不算',(()=>{const a=S.prov[K].an;S.prov[K].an=null;const r=!rearOwn('CHI',K);S.prov[K].an=a;return r})());
  const sum=L.reduce((a,x)=>a+x[1],0);ok('合計不超過一成',sum<=Math.round(my.length*.1)&&L.every(x=>x[1]>=1),[sum,my.length]);
  ok('勝利點高的不會比低的少',L.every((x,i)=>!i||L[i-1][1]>=x[1]));ok('首都和港口不重複',!M.has(N.capital)&&portGuardList('CHI').every(i=>!M.has(i)));
  playerRearGuard(N);const g=S.units.filter(u=>u.ogk==='rear');ok('派了人',g.filter(u=>u.og===W).length===M.get(W),g.map(u=>pname(u.og)));ok('標成駐守、有來源',g.every(u=>u.gar&&u.army==null&&u.mv.slice(-1)[0].s==='rg'));
  const n=g.length;playerRearGuard(N);ok('再跑一次不重複派',S.units.filter(u=>u.ogk==='rear').length===n);
  // 城裡已經有兵:不派
  for(const u of g){u.og=null;u.ogk=null;u.gar=false;u.path=[]}const us=my.slice(0,M.get(W));for(const u of us){u.p=W;u.man=true}rebuildIndex();playerRearGuard(N);ok('城裡有兵就不派',!S.units.some(u=>u.ogk==='rear'&&u.og===W));
  // 手動、有前線的師不調
  for(const u of S.units)if(u.ogk==='rear'){u.og=null;u.ogk=null;u.gar=false;u.path=[]}for(const u of my)u.man=true;playerRearGuard(N);ok('手動下令的師不調',!S.units.some(u=>u.ogk==='rear'));for(const u of my)u.man=false;
  for(const u of us)u.p=X;rebuildIndex();playerRearGuard(N);ok('又會派',S.units.some(u=>u.ogk==='rear'));N.autoPort=false;playerRearGuard(N);ok('關閉就解除',!S.units.some(u=>u.ogk==='rear'));N.autoPort=true;
  window.CAPT='oldrear';ok('舊版開關',!rearGuardList('CHI').length&&!rearOwn('CHI',K));window.CAPT=null;
  // 電腦:併入的城市也會留守
  S.player='SWI';N.ai=true;for(const u of my){u.hg=null;u.path=[]}aiHomeGuard(N);const h=new Set(my.filter(u=>u.hg!=null).map(u=>u.hg));const D=(()=>{const f=[];for(let i=0;i<NL;i++)if(friendly('CHI',i)&&hostileAdj('CHI',i))f.push(i);return bfsHops('CHI',f,y=>friendly('CHI',y))})();ok('電腦也有留守',h.size>1,[...h].map(pname));o.push('過 (昆明離前線 '+D[K]+',電腦留守 '+h.has(K)+')');
  return o});for(const x of R)console.log(x);await b.close();process.exit(R.some(x=>x.startsWith('錯'))?1:0)})().catch(e=>{console.log('ERR',e.message.slice(0,700));process.exit(1)});
