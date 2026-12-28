// 第二支艦隊:主力忙著別處時,閒著的艦隊去替登陸目標搶制海權(所有國家相同)
const {open}=require(process.env.H);(async()=>{const{b,p}=await open(620);const R=await p.evaluate(()=>{const o=[];const ok=(n,c,x)=>o.push((c?'過 ':'錯 ')+n+(c?'':' '+JSON.stringify(x)));
  newGame('SWI',{exp:true});UI.started=true;computeSupply();rebuildIndex();computeAir();window.ask=()=>{};const N=N_('ENG');declareWar('GER','ENG');
  const zs=new Set();for(let i=0;i<NL;i++)for(const z of P[i].s){zs.add(z);for(const y of SEA(z).n)zs.add(y)}const zi=n=>[...zs].find(z=>SEA(z).name===n);const AD=zi('亞得里亞海'),NS=zi('北海(西)');
  const ef=S.fleets.filter(f=>f.tag==='ENG'&&!isSubFleet(f)).sort((a,b)=>navStr(b)-navStr(a));const A=ef[0],B=ef[1];
  S.fleets=S.fleets.filter(f=>!(f.tag==='ENG')&&!atWar('ENG',f.tag));S.fleets.push(A,B);
  // 沒有部隊可以出發,只看艦隊
  for(const u of S.units)if(u.tag==='ENG')u.org=.1;
  const set=()=>{A.z=AD;A.path=[];A._inv=S.day+90;B.z=NS;B.path=[];B._inv=0;N._invT=0;N._hT=null;N._navR=null;N._stgT=0;rebuildIndex()};
  const go=()=>{set();aiInvade(N);return B.path.length?B.path[B.path.length-1]:null};
  A.path=[];const real=A.path;ok('有兩支艦隊',!!B&&AD>=0&&NS>=0,[AD,NS]);
  const run=mv=>{set();if(mv)A.path=[seaNb(AD,'ENG')[0]];aiInvade(N);return B.path.length?B.path[B.path.length-1]:null};
  const z=run(true);ok('主力在航行時,第二支去搶制海權',z!=null,z);
  if(z!=null)ok('去的是敵國大城外海',S.prov.some((q,i)=>i<NL&&atWar('ENG',q.c)&&PV[i]>=3&&P[i].s.includes(z)),SEA(z).name);
  ok('有登陸任務期限',B._inv===S.day+90);
  set();A.path=[seaNb(AD,'ENG')[0]];B._inv=S.day+30;aiInvade(N);ok('已有任務的不改派',!B.path.length);
  window.CAPT='onefl';ok('原本不派',run(true)==null);window.CAPT=null;
  const G={id:999999,tag:'GER',z:z,path:[],ships:{dd:200,cl:100,bb:60,cv:0,ss:0},dmg:{},prog:0};S.fleets.push(G);const z2=run(true);ok('打不贏就不去那裡',z2!==z,z2);S.fleets.pop();
  // 出門前也先看家:只有這支在顧家,附近又有打得贏剩下艦隊的敵艦
  const hcov=window.homeCovered;let seen=0;window.homeCovered=(n,f,zz)=>{if(f===B){seen++;return false}return hcov(n,f,zz)};ok('家裡守不住就不去',run(true)==null&&seen>0,seen);window.homeCovered=hcov;
  const ht=window.homeThreat;window.homeThreat=()=>({bz:[],en:99,pv:[]});ok('本土受威脅時留守',run(true)==null);window.homeThreat=ht;
  return o});console.log(R.join('\n'));console.log((p._errs||[]).slice(0,3));process.exitCode=R.some(x=>x[0]==='錯')?1:0;await b.close()})();
