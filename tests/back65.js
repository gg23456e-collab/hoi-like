// 回家繞路:最短航線被強敵擋住時,走避得開的路回來
const {open}=require(process.env.H);(async()=>{const{b,p}=await open(473);const r=await p.evaluate(()=>{const o=[],ok=(n,v,x)=>o.push((v?'過 ':'沒過 ')+n+(v?'':' '+x));
  newGame('SWI',{exp:true});UI.started=true;computeSupply();rebuildIndex();
  const all=new Set();for(let i=0;i<NL;i++)for(const z of P[i].s)all.add(z);for(const z of all)for(const y of seaNb(z,'ENG'))if(y>=NL)all.add(y);
  const Z=n=>[...all].find(z=>SEA(z).name===n),AD=Z('亞得里亞海'),TN=Z('第勒尼安海(北)'),IO=Z('愛奧尼亞海');const N=N_('ENG'),H=N.homeZone;
  const mk=(id,tag,z,n)=>({id,tag,z,path:[],ships:{dd:n*4,cl:n,bb:n,cv:0,ss:0},dmg:{dd:0,cl:0,bb:0,cv:0,ss:0},prog:0});
  S.nations.ENG.war=['ITA'];S.nations.ITA.war=['ENG'];const A=mk(9001,'ENG',AD,10),I=mk(9002,'ITA',TN,12);S.fleets=[A,I];
  ok('最短航線打不過',navStr(A)<=fleetPathEnemy(A,H)*1.3,navStr(A)+'/'+fleetPathEnemy(A,H));
  const b1=fleetBack(A,H);ok('找得到繞路',!!b1&&b1[b1.length-1]===H,b1);ok('繞路不經過敵方主力所在海域',b1&&!b1.includes(TN));ok('每一步都相鄰',b1&&b1.every((z,i)=>seaNb(i?b1[i-1]:AD,'ENG').includes(z)));
  const hc=window.homeCovered;window.homeCovered=()=>false;N._hMain=A.id;A._inv=0;A.path=[];aiNavy(N);ok('家裡守不住時真的出發回家',A.path[A.path.length-1]===H&&!A.path.includes(TN),A.path);
  window.CAPT='noback';A.path=[];aiNavy(N);ok('原本停在原地',A.path.length===0,A.path);window.CAPT=null;
  I.z=IO;A.path=[];aiNavy(N);ok('唯一出口有強敵:不硬闖',A.path.length===0,A.path);
  I.z=TN;I.ships={dd:1,cl:0,bb:0,cv:0,ss:0};A.path=[];orderFleet(A,H);const s=A.path.join();A.path=[];aiNavy(N);ok('路上安全就走最短的',A.path.join()===s);window.homeCovered=hc;return o.join('\n')});
  console.log(r+'\n'+JSON.stringify((p._errs||[]).slice(0,2)));await b.close()})()
