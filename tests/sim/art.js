// 統計(只記錄,不改遊戲):各國的師實際拿到幾成火砲、卡車。用法:H=… APP=… node art.js <種子> [天數]
// 以國家為單位記帳:M=編制該有的數量(含已付裝備、訓練中的師),H=實際有付出去的數量;損失照比例扣;之後庫存有剩就補回來(D=假設已經拿去補的庫存)
const {open}=require(process.env.H);const seed=+process.argv[2],days=+process.argv[3]||2922;
(async()=>{const{b,p}=await open(seed);const er=[];p.on('pageerror',e=>er.push(e.message));
await p.evaluate(()=>{newGame('SWI',{exp:true});UI.started=true;computeSupply();rebuildIndex();computeAir();window.ask=function(t,ti,tx,o,d){try{(o[d||0]||o[0])[1]()}catch(e){}};
 const K=['art','mot'];window._A={};window._O=[];const st=t=>_A[t]=_A[t]||{M:{},H:{},D:{art:0,mot:0},rq:{art:0,mot:0},gv:{art:0,mot:0},R:{art:0,mot:0},G:{art:0,mot:0}};
 const op=window.pay;window.pay=function(N,tp,f){const a=st(N.tag),b0={};for(const k of K)b0[k]=N.stock[k]||0;const r=op.apply(this,arguments);for(const k of K){const v=(tp.eq[k]||0)*f;if(v>0){const g=Math.min(v,Math.max(0,b0[k]-a.D[k]));a.rq[k]+=v;a.gv[k]+=g;a.R[k]+=v;a.G[k]+=g}}return r};
 const need=()=>{const o={};const ad=(t,e,s)=>{const q=o[t]=o[t]||{art:0,mot:0};for(const k of K)if(e[k])q[k]+=e[k]*s};for(const u of S.units)if(!u.dead)ad(u.tag,UT(u).eq,u.str);for(const N of Object.values(S.nations))if(N.alive)for(const t of N.train||[])if(t.paid)ad(N.tag,tplStats(N,t.t).eq,1);return o};
 window._artDay=()=>{const o=need();for(const N of Object.values(S.nations)){if(!N.alive)continue;const t=N.tag,a=st(t),n=o[t]||{art:0,mot:0};for(const k of K){const M0=a.M[k],M1=n[k];if(M0==null){a.M[k]=M1;a.H[k]=M1;continue}
   const loss=M0+a.rq[k]-M1,r=M0+a.rq[k]>0?(a.H[k]+a.gv[k])/(M0+a.rq[k]):1;let h=a.H[k]+a.gv[k];h-=loss>0?loss*r:loss;/* 直接送的師當作帶著裝備 */const s=N.stock[k]||0;a.D[k]=Math.min(a.D[k],s);const x=Math.min(Math.max(0,M1-h),s-a.D[k]);if(x>0){a.D[k]+=x;h+=x}a.H[k]=Math.max(0,Math.min(M1,h));a.M[k]=M1;a.rq[k]=a.gv[k]=0}}
  if(S.day%30===0)for(const N of Object.values(S.nations))if(N.alive){const a=st(N.tag),L=N.lines||[];const f=k=>L.filter(l=>l.eq===k).reduce((s,l)=>s+(l.f||0),0);_O.push([S.day,N.tag,S.units.filter(u=>u.tag===N.tag).length,N.war.length?1:0,...K.flatMap(k=>[Math.round(a.M[k]),a.M[k]>0?+(a.H[k]/a.M[k]).toFixed(3):1,Math.round(N.stock[k]||0),f(k),Math.round(a.R[k]),Math.round(a.G[k])]),Math.round(N.cMil||0)])}};
 const os=window.step;window.step=function(){const r=os.apply(this,arguments);_artDay();return r};_artDay()});
const end=days;for(;;){const d=await p.evaluate(e=>{const t=performance.now();while(S.day<e&&performance.now()-t<8000)step();return S.day},end);if(d>=end)break}
console.log(JSON.stringify({seed,errs:er,O:await p.evaluate(()=>_O)}));await b.close()})().catch(e=>{console.log('ERR',e.message.slice(0,400));process.exit(1)});
