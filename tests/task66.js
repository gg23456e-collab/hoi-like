// 照任務分配艦隊:先留看家的,再替想登陸的地方搶制海權,打不贏的不去,做完回來集合
const {open}=require(process.env.H);(async()=>{const{b,p}=await open(621);const R=await p.evaluate(()=>{const o=[];const ok=(n,c,x)=>o.push((c?'過 ':'錯 ')+n+(c?'':' '+JSON.stringify(x)));
  newGame('SWI',{exp:true});UI.started=true;computeSupply();rebuildIndex();computeAir();window.ask=()=>{};const N=N_('ENG');declareWar('GER','ENG');
  const zs=new Set();for(let i=0;i<NL;i++)for(const z of P[i].s){zs.add(z);for(const y of SEA(z).n)zs.add(y)}const zi=n=>[...zs].find(z=>SEA(z).name===n);const AD=zi('亞得里亞海'),NS=N.homeZone,SK=zi('斯卡格拉克海峽'),BI=zi('比斯開灣(東)');
  const mk=(id,tag,z,s)=>({id,tag,z,path:[],ships:{dd:0,cl:0,bb:0,cv:0,ss:0,...s},dmg:{dd:0,cl:0,bb:0,cv:0,ss:0},prog:0});const full={dd:60,cl:30,bb:12,cv:2,ss:0};let A,G;const u=surfStr(mk(1,'GER',SK,{bb:1}));
  const set=(k)=>{A=mk(900001,'ENG',NS,full);G=mk(900002,'GER',SK,{bb:1});G.ships.bb=k*surfStr(A)/u;S.fleets=[A,G];S._hzC=null;N._navR=null;N._hT=null;N_('GER')._navR=null};
  const info=(x)=>({hold:[],block:null,want:[],ok:new Set(),cap:2,fx:1.3,...x});const mine=()=>S.fleets.filter(f=>f.tag==='ENG'),tot=()=>SHIP_KEYS.map(s=>mine().reduce((a,f)=>a+f.ships[s],0)).join(),end=f=>f.path.length?f.path[f.path.length-1]:f.z;
  set(.2);const T0=tot(),hn=homeGuardNeed(N);ok('看家要留敵人的 1.3 倍',Math.abs(hn-surfStr(G)*1.3)<1,[hn,surfStr(G)]);
  fleetTasks(N,info({want:[{t:0,zs:[BI]},{t:1,zs:[AD]}]}));const E=mine();ok('同時派去兩個地方',E.some(f=>f._tz===BI&&end(f)===BI)&&E.some(f=>f._tz===AD&&end(f)===AD),E.map(f=>[f._tz,end(f)]));
  ok('家裡留得夠',E.filter(f=>f._tz==null).reduce((a,f)=>a+surfStr(f),0)>=hn-1e-6);ok('船數不變',tot()===T0);
  const c0=E.length;fleetTasks(N,info({want:[{t:0,zs:[BI]},{t:1,zs:[AD]}]}));ok('任務還在就不重派',mine().length===c0);
  set(.2);fleetTasks(N,info({want:[{t:0,zs:[BI]},{t:1,zs:[AD]}],cap:1}));ok('只排一件時,派最想去的',mine().some(f=>f._tz===BI)&&!mine().some(f=>f._tz===AD));
  set(.95);fleetTasks(N,info({want:[{t:0,zs:[BI]}]}));ok('整支都要看家:不派',mine().length===1&&A._tz==null&&!A.path.length,[A._tz]);
  set(.1);{const I=mk(900003,'GER',BI,{bb:.8*surfStr(A)/u});S.fleets.push(I);S._hzC=null;fleetTasks(N,info({want:[{t:0,zs:[BI]}]}));ok('剩下的打不贏:不派',!mine().some(f=>f._tz===BI))}
  set(.2);A.z=AD;A._tz=AD;A._inv=0;fleetTasks(N,info({}));ok('做完回母港集合',A._tz==null&&end(A)===NS,[A._tz,end(A),NS]);
  {set(.2);const B=mk(900004,'ENG',NS,{dd:10}),C=mk(900005,'ENG',NS,{dd:10});B._tz=NS;S.fleets.push(B,C);aiMergeFleets('ENG');ok('同海域閒著的併在一起,有任務的不併',mine().length===2&&mine().some(f=>f._tz===NS&&f.ships.dd===10))}
  return o.join('\n')});console.log(R+'\n'+JSON.stringify((p._errs||[]).slice(0,2)));await b.close()})()
