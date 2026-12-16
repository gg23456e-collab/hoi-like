// 史實里程碑模擬:每個種子一局 AI 對 AI(瑞士觀戰),每局結果寫成 <輸出資料夾>/r_<種子>.out(一行 JSON)。
// 用法:node tests/hist.js <輸出資料夾> [起始種子=1] [結束種子=24] [結束年=1944] [同時幾局=4]
//   環境變數 APP=<app 資料夾> 可測暫存副本;CAPT=... 會設成 window.CAPT(規則 A/B 開關)。
//   DIAG=1 時每月一號記一筆檢測資料(r.mon):各國師數、平均兵力/組織度、人力、工廠、步兵裝備庫存、損失/殲敵師數、戰爭疲勞、師團在誰的領土上(看兵力分配)
//   已有結果的種子會跳過,中斷後重跑同一指令只補缺的。
// 不需要瀏覽器:用 tests/headless.js 在 Node 裡直接載入遊戲。
// 打分:node tests/milestones.js <輸出資料夾>
const fs=require('fs'),path=require('path'),{fork}=require('child_process');
if(process.argv[2]==='--one'){one(+process.argv[3],+process.argv[4],process.argv[5]);return}
const OUT=process.argv[2];if(!OUT){console.error('用法:node tests/hist.js <輸出資料夾> [起始種子] [結束種子] [結束年] [同時幾局]');process.exit(1)}
const A=+(process.argv[3]||1),B=+(process.argv[4]||24),Y=+(process.argv[5]||1944),PAR=+(process.argv[6]||4);
fs.mkdirSync(OUT,{recursive:true});
const todo=[];for(let s=A;s<=B;s++)if(!fs.existsSync(path.join(OUT,'r_'+s+'.out')))todo.push(s);
let i=0;const t0=Date.now();
function next(){if(i>=todo.length)return Promise.resolve();const s=todo[i++];return new Promise(res=>{
  const c=fork(__filename,['--one',s,Y,OUT],{stdio:['ignore','inherit','inherit','ipc']});c.on('exit',code=>{console.log(`種子 ${s} 結束(${code===0?'完成':'錯誤 '+code}),已過 ${Math.round((Date.now()-t0)/1000)} 秒`);res()})}).then(next)}
Promise.all([...Array(Math.min(PAR,todo.length))].map(next)).then(()=>console.log('done'));

function one(seed,Y,OUT){
  const {load}=require('./headless');const G=load(seed,{app:process.env.APP});const errs=[];
  if(process.env.CAPT)G.CAPT=process.env.CAPT;
  const t0=Date.now();
  let r;try{r=G.run(`(${sim})(${Y},${seed},${process.env.DIAG?1:0},${process.env.EXT?1:0})`)}catch(e){r={error:String(e&&e.stack||e).slice(0,500)}}
  r.seed=seed;r.sec=Math.round((Date.now()-t0)/1000);r.app=process.env.APP||'app';if(process.env.CAPT)r.capt=process.env.CAPT;if(errs.length)r.errs=errs;
  fs.writeFileSync(path.join(OUT,'r_'+seed+'.out'),JSON.stringify(r)+'\n');process.exit(r.error?1:0)}

// 在遊戲環境裡執行(不能用外面的變數)
function sim(Y,seed,DIAG,EXT){
  __reseed(seed);
  newGame('SWI',{exp:true});UI.started=true;computeSupply();rebuildIndex();computeAir();N_('SWI').ai=true;
  window.ask=function(t,ti,tx,o,d){try{(o[d||0]||o[0])[1]()}catch(e){}};
  window.autosave=function(){};
  const CN=['CHI','PRC','SHX','GXC','YUN','XSM'];
  const ym=()=>{const d=dateOf(S.day);return d.y+'/'+d.m};
  const CT={華沙:'POL',倫敦:'ENG',巴黎:'FRA',莫斯科:'SOV',列寧格勒:'SOV',史達林格勒:'SOV',上海:'CHI',南京:'CHI',武漢:'CHI',廣州:'CHI',重慶:'CHI'};
  if(EXT){for(const n of ['基輔','開羅','托布魯克','巴格達','長沙','西安','馬尼拉','新加坡','香港','巴達維亞','仰光','羅馬','柏林','東京']){const p=provByCity(n);if(p>=0){let c=S.prov[p].c;if(CN.includes(c))c='CHI';CT[n]=c}}}
  const grp=t=>t==='CHI'?CN:[t];
  const cp={};for(const n in CT){const p=provByCity(n);if(p>=0)cp[n]=p}
  const WARS={'GER-POL':['GER','POL'],'GER-SOV':['GER','SOV'],'GER-USA':['GER','USA'],'JAP-CHI':['JAP','CHI'],'JAP-USA':['JAP','USA']};
  const city={},war={},cap={};let cend=null,cw=false;
  const _cap=window.capitulate;window.capitulate=function(t){const N=N_(t);const was=N&&N.alive;const n0=(S.caps||[]).length;const r=_cap.apply(this,arguments);
    if(was&&!(t in cap)&&(!N.alive||(S.caps||[]).length>n0))cap[t]=ym();return r};
  const fall=(n,c)=>{const o=CT[n];if(grp(o).includes(c))return false;if(alive(o)&&allied(c,o))return false;return true};
  const KN=['GER','ITA','FRA','ENG','POL','SOV','USA','JAP','CHI'],mon=[];let lastM=-1;
  const snap=()=>{const o={d:ym()},by={};for(const u of S.units){if(u.sea)continue;const t=CN.includes(u.tag)?'CHI':u.tag;(by[t]=by[t]||[]).push(u)}
    for(const t of KN){const N=N_(t);if(!N||!N.alive)continue;const us=by[t]||[];const where={};
      for(const u of us){let w=S.prov[u.p].o;if(CN.includes(w))w='CHI';where[w]=(where[w]||0)+1}
      let mp=0,civ=0,mil=0,inf=0,lost=0,kill=0;for(const g of t==='CHI'?CN:[t]){const M=N_(g);if(!M||!M.alive)continue;mp+=M.mp||0;civ+=M.cCiv||0;mil+=M.cMil||0;inf+=(M.stock&&M.stock.inf)||0;lost+=M.stat.lostDiv;kill+=M.stat.killDiv}
      const av=k=>us.length?+(us.reduce((a,u)=>a+(u[k]||0),0)/us.length).toFixed(2):0;
      let idle=0,mov=0,atk=0,nosup=0;const fr={};for(const u of us){if(u.att!=null)atk++;else if(u.path.length)mov++;else idle++;if(typeof inSupply==='function'&&!inSupply(u))nosup++;
        const en=new Set();for(const q of NB[u.p])if(q<NL){let c=S.prov[q].c;if(atWar(u.tag,c)){if(CN.includes(c))c='CHI';en.add(c)}}for(const c of en)fr[c]=(fr[c]||0)+1;if(!en.size)fr._rear=(fr._rear||0)+1}
      let mob=null;try{const mi=mobInfo(N,0);mob={r:+mi.r.toFixed(3),thr:+(+mi.thr).toFixed(3),pen:+(+mi.pen).toFixed(3)}}catch(e){}
      o[t]={born:BORN[t]||0,mob,trq:(N.train||[]).length,idle,mov,atk,nosup,fr,n:us.length,str:av('str'),org:av('org'),mp:Math.round(mp),civ,mil,inf:Math.round(inf),lost,kill,wr:+(N.weary||0).toFixed(2),war:N.war.length,at:Object.fromEntries(Object.entries(where).sort((a,b)=>b[1]-a[1]).slice(0,6))}}
    for(const k in BTM)BTM[k].r=+BTM[k].r.toFixed(1);o.bt=BTM;BTM={};o.days=DAYS;o.bdays=SEEN;o.bnc=BNC;DAYS=0;SEEN={};BNC={};o.mvby=MVBY;o.bncby=BNCBY;o.aid=AIDM;o.aidst=aidSnap();MVBY={};BNCBY={};AIDM={};
    for(const k in ATT)for(const b in ATT[k]){const x=ATT[k][b];for(const f of ['sA','oA','sD','oD'])x[f]=+x[f].toFixed(4)}o.att=ATT;ATT={};
    o.bend=BEND;BEND={};o.rt=RT;RT={};o.be=BE;BE={};o.wsc=wsSnap();o.res=resSnap();o.ter=TER;TER={};BORN={};mon.push(o)};
  let BORN={},ATT={},BEND={},TER={};const prev=new Map(),live=new Map();
  const _au=window.addUnit;window.addUnit=function(tag){const u=_au.apply(this,arguments);if(S.day>0){const t=CN.includes(tag)?'CHI':tag;BORN[t]=(BORN[t]||0)+1}return u};
  const bk=r=>r<1?'<1':r<1.5?'1-1.5':r<2?'1.5-2':r<3?'2-3':'3+';
  const fkey=b=>{let w=S.prov[b.E].o;if(CN.includes(w))w='CHI';let a=b.at;if(CN.includes(a))a='CHI';return a+'>'+w};
  const attDay=()=>{const seen=new Set();
    for(const b of S.battles||[]){const k=fkey(b);if(k!=='GER>FRA'&&k!=='JAP>CHI'&&k!=='GER>SOV'&&k!=='GER>POL')continue;
      const B=(ATT[k]=ATT[k]||{})[bk(b.r)]=(ATT[k]||{})[bk(b.r)]||{n:0,sA:0,oA:0,sD:0,oD:0,nu:0};
      const dl=(us,side)=>{let ds=0,dor=0,c=0;for(const u of us){const p=prev.get(u.id);if(!p)continue;ds+=p[0]-u.str;dor+=p[1]-u.org;c++}return c?[ds/c,dor/c]:null};
      const a=dl(b.us),d=dl(b.ds);if(a&&d){B.n++;B.sA+=a[0];B.oA+=a[1];B.sD+=d[0];B.oD+=d[1]}
      const id=b.E+'|'+b.at;seen.add(id);if(!live.has(id))live.set(id,{d0:S.day,k,E:b.E,at:b.at});
      const T=(TER[k]=TER[k]||{});const tn=PT[b.E];T[tn]=(T[tn]||0)+1;T._fort=(T._fort||0)+(S.prov[b.E].fort||0)}
    for(const [id,x] of live){if(seen.has(id))continue;live.delete(id);const c=S.prov[x.E].c;const won=c===x.at||allied(x.at,c);
      const E=(BEND[x.k]=BEND[x.k]||{won:0,stop:0,len:0});E[won?'won':'stop']++;E.len+=S.day-x.d0}
    prev.clear();for(const u of S.units)if(!u.sea)prev.set(u.id,[u.str,u.org])};
  /* 每月:有戰鬥的天數(依 攻方>省份擁有者)、來回移動(20 天內回到剛離開的省份) */let DAYS=0,SEEN={},BNC={};const MV=new WeakMap();
  const mvDay=()=>{for(const u of S.units){if(u.sea)continue;inst(u);let m=MV.get(u);if(!m){MV.set(u,{lp:u.p,prev:-1,lt:S.day,ol:''});continue}if(m.lp!==u.p){const t=CN.includes(u.tag)?'CHI':u.tag;const pl=PL.get(u);const l=pl?pl.l:'none';const M=(MVBY[t]=MVBY[t]||{});M[l]=(M[l]||0)+1;if(m.prev===u.p&&S.day-m.lt<20){BNC[t]=(BNC[t]||0)+1;const B=(BNCBY[t]=BNCBY[t]||{}),k=m.ol+'→'+l;B[k]=(B[k]||0)+1}m.prev=m.lp;m.lp=u.p;m.lt=S.day;m.ol=l}}};
  let BTM={};const btDay=()=>{DAYS++;const seen=new Set();for(const b of S.battles||[]){let w=S.prov[b.E].o;if(CN.includes(w))w='CHI';let a=b.at;if(CN.includes(a))a='CHI';const k=a+'>'+w;seen.add(k);
    const x=BTM[k]=BTM[k]||{bd:0,r:0,nA:0,nD:0,nDall:0,over:0,lose:0};x.bd++;x.r+=b.r;x.nA+=b.nAall;x.nD+=b.nD;x.nDall+=b.nDall;if(b.nDall>provCap(b.E))x.over++;
    if(!(S.at[b.E]||[]).some(d=>!d.sea&&atWar(b.at,d.tag)))x.lose++}for(const k of seen)SEEN[k]=(SEEN[k]||0)+1};
  /* 檢測(DIAG):每次部隊被下移動命令時記下是哪一段電腦判斷(包一層函式 + 攔截 u.path 設定),來回移動時記「出去的命令→回來的命令」;各國每月收到的援助 */
  /* 量測(DIAG):陣營、撤退與殲滅、戰鬥結束、戰況分數、和談與政變紀錄、後期資源 */
  const side=t=>{if(!t||!N_(t))return 'OT';for(const x of ['GER','ITA','JAP'])if(t===x||allied(t,x))return 'AX';for(const x of ['ENG','USA','SOV','FRA','CHI'])if(t===x||allied(t,x))return 'AL';return 'OT'};
  const gtag=t=>CN.includes(t)?'CHI':KN.includes(t)?t:'other';let RT={},BE={};const EV=[];const BLV=new Map();
  if(DIAG){const _lg=window.log;window.log=function(msg){if(EV.length<600&&/和談|和約|停戰|政變|求和|投降|退出戰爭/.test(String(msg)))EV.push(ym()+' '+String(msg).slice(0,90));return _lg.apply(this,arguments)}}
  const beDay=()=>{const seen=new Set();for(const b of S.battles||[]){const id=b.E+'|'+b.at;seen.add(id);if(!BLV.has(id))BLV.set(id,{E:b.E,at:b.at,dt:S.prov[b.E].c})}
    for(const[id,x]of BLV){if(seen.has(id))continue;BLV.delete(id);const c=S.prov[x.E].c;const won=c===x.at||allied(x.at,c);const k=side(x.at)+'>'+side(x.dt);const E=BE[k]=BE[k]||{won:0,stop:0};E[won?'won':'stop']++}};
  const MAJ=['GER','ITA','JAP','ENG','FRA','SOV','USA','CHI'];
  const wsSnap=()=>{const o={};for(let i=0;i<MAJ.length;i++)for(let j=i+1;j<MAJ.length;j++){const a=MAJ[i],b=MAJ[j];if(!alive(a)||!alive(b)||!atWar(a,b))continue;
      const sp=t=>{try{const x=surrenderInfo(N_(t));return +(x.total/x.thr).toFixed(2)}catch(e){return null}};o[a+'-'+b]=[+warScore(a,b).toFixed(2),sp(a),sp(b)]}return o};
  const resSnap=()=>{const o={};const TT=Object.keys(TECH).length;for(const t of MAJ){const N=N_(t);if(!N||!N.alive)continue;let av=0;for(const id in TECH)if(techAvail(N,id))av++;
      o[t]={pp:Math.round(N.pp||0),done:N.done.length,tt:TT,avail:av,slots:N.slots,busy:(N.res||[]).length,mil:N.cMil,used:lineFactories(N),inf:Math.round(N.stock.inf||0),train:(N.train||[]).length,focus:N.focus?1:0}}
    const C=N_('CHI');if(C&&C.alive){const lf=C.vpOwn>0?C.vpLost/C.vpOwn:0;o.CHIm={stab:+C.stab.toFixed(2),exVP:+Math.min(1,C.stab+lf*.5).toFixed(2),lostF:+lf.toFixed(2),low:C.lowStab||0,ws:+C.ws.toFixed(2),hl:C.hOwn>0?+(C.hLost/C.hOwn).toFixed(2):null}}return o};
  let STEPN=0,MVBY={},BNCBY={},AIDM={};const STK=[],PL=new WeakMap();window.__ST='';
  const curLab=()=>{const n=STK.length;if(!n)return 'step';const t=STK[n-1];const lab=x=>x==='aiArmy'?'army:'+(window.__ST||'?'):x;if(t==='orderSea'&&n>1)return lab(STK[n-2])+'+sea';return lab(t)};
  const inst=u=>{if(!DIAG||u.__pi)return;let v=u.path;Object.defineProperty(u,'__pi',{value:1,enumerable:false});
    Object.defineProperty(u,'path',{get(){return v},set(x){v=x;if(x&&x.length)PL.set(u,{l:curLab(),s:STEPN})},enumerable:true,configurable:true})};
  if(DIAG){for(const name of ['aiHomeGuard','aiReinforce','aiArmy','aiDecongest','aiInvade','aiNavy','aiRecall','retakeHome','aiPeacetime','occGuardAssign','orderSea','orderUnits','plansTick','aiTrain','aiStopBattles','aiTick']){
      const f=window[name];if(typeof f!=='function')continue;window[name]=function(){STK.push(name);if(name==='aiArmy')window.__ST='frontAssign';try{return f.apply(this,arguments)}finally{STK.pop()}}}
    const _rt=window.retreat;window.retreat=function(d,by){if(d.rtd===S.day)return _rt.apply(this,arguments);const p0=d.p;const ins=inSupply(d),again=d.rtd!=null&&S.day-d.rtd<5;
      const r=_rt.apply(this,arguments);if(d.p!==p0)PL.set(d,{l:'retreat',s:STEPN});
      /* 量測:被擊退的師團結果(撤走/敦克爾克/突圍/殲滅),依攻方陣營與攻方國家;殲滅時記下有沒有補給、是不是 5 天內第二次 */
      const out=d.dead?'dead':d.p!==p0?'ret':'esc';for(const k of [side(by)+'>'+side(d.tag),'by:'+gtag(by)]){const R=RT[k]=RT[k]||{ret:0,esc:0,dead:0,dNoSup:0,dAgain:0,dBoth:0,rNoSup:0};R[out]++;
        if(out==='dead'){if(!ins)R.dNoSup++;if(again)R.dAgain++;if(!ins&&again)R.dBoth++}else if(!ins)R.rNoSup++}return r};
    const _ad=window.advanceInto;window.advanceInto=function(E,us){const r=_ad.apply(this,arguments);for(const u of us||[])if(u.p===E)PL.set(u,{l:'advance',s:STEPN});return r};
    for(const u of S.units)inst(u);const _au2=window.addUnit;window.addUnit=function(){const u=_au2.apply(this,arguments);if(u)inst(u);return u}}
  const AIDSEEN=new WeakSet();const aidDayD=()=>{const L=S.aidLog||[];for(let i=L.length-1;i>=0&&i>=L.length-80;i--){const e=L[i];if(AIDSEEN.has(e))continue;AIDSEEN.add(e);
      let t=e.t;if(CN.includes(t))t='CHI';const x=((AIDM[t]=AIDM[t]||{})[e.f]=(AIDM[t]||{})[e.f]||{ic:0});x.ic+=typeof aidIC==='function'?aidIC(e.e,e.n):0;x[e.e]=(x[e.e]||0)+e.n}};
  const aidSnap=()=>{const o={};for(const t of KN){const N=N_(t);if(!N||!N.alive)continue;
      const fac=(typeof aidS==='function'?aidS():[]).filter(a=>a.k==='fac'&&a.t===t).map(a=>a.f+':'+a.n+(a.on?'':'(未到)'));
      o[t]={lendOf:typeof lendOf==='function'?lendOf(N):null,lend:N.lend||0,modLend:Math.round((mods(N).lend)||0),facIn:typeof aidFacNet==='function'?aidFacNet(N):0,fac,stockInf:Math.round(N.stock.inf||0),cMil:N.cMil,lines:(()=>{const L={};for(const l of N.lines||[])if(l.f>0)L[l.eq]=(L[l.eq]||0)+l.f;return L})()}}return o};
  /* EXT(2026-12-16):各戰場前線/後方師數,逐場守方低組織度師(org<.3)的影響,電腦評估守方戰力時低組織度師占多少 */
  const THN=['GER','ITA','JAP','ENG','FRA','SOV','USA','CHI'];const XM=[];let XL={},XD={},xLastM=-1;
  const thOf=i=>{const q=P[i],t=q.tag,la=q.lat,lo=q.lon;if(CN.includes(t)||t==='MAN')return 'china';if(t==='ENG'&&!colonial('ENG',i))return 'uk';
    if(la>=42&&la<=56&&lo>=-6&&lo<=10)return 'west';if(lo>=14&&lo<=62&&(la>=46||(t==='SOV'&&la>=38&&lo>=30)))return 'east';
    if(la>=34&&la<=47&&lo>=7&&lo<30)return 'med';if(la>=-5&&la<=40&&lo>=-18&&lo<=62)return 'nafme';if((lo>=90||lo<=-120)&&la>=-15&&la<=50)return 'pac';return 'other'};
  const TH=new Int8Array(NL);const THL=['china','uk','west','east','med','nafme','pac','other'];for(let i=0;i<NL;i++)TH[i]=THL.indexOf(thOf(i));
  const thN=i=>THL[TH[i]];
  if(EXT){const _bt=window.btTrack;window.btTrack=function(b,A,D){try{const E=b.E;const th=thN(E);const x=XL[th]=XL[th]||{bd:0,bdLow:0,nD:0,nLow:0,share:0,c1:0,c125:0,empty:0,rr:[]};
        x.bd++;let dp=0,lp=0,nl=0;for(const d of D){const v=unitPow(d,E,false);dp+=v;if(d.org<.3){lp+=v;nl++}}x.nD+=D.length;
        if(nl){x.bdLow++;x.nLow+=nl;x.share+=dp>0?lp/dp:0;const all=(S.at[E]||[]).filter(d=>!d.sea&&atWar(b.at,d.tag)&&d.org>=.3).map(d=>[d,unitPow(d,E,false)]).sort((p,q)=>q[1]-p[1]);
          let w=0,dn=0;const cap=(b.wD||8)*13;for(const[d,v]of all){const uw=UT(d).w;if(w&&w+uw>cap)continue;w+=uw;dn+=v}
          if(dn<=0)x.empty++;else{const rn=b.r*dp/dn;if(x.rr.length<4000)x.rr.push(+(rn/Math.max(.01,b.r)).toFixed(3));if(b.r<1&&rn>=1)x.c1++;if(b.r<1.25&&rn>=1.25)x.c125++}}}catch(e){}return _bt.apply(this,arguments)};
    const _ef=window.enemyFrontPow;window.enemyFrontPow=function(tag,p){const v=_ef.apply(this,arguments);try{const at=S.at[p]||[];let low=false;for(const u of at)if(!u.sea&&u.org<.3&&atWar(tag,u.tag)){low=true;break}
        const th=thN(p);const x=XD[th]=XD[th]||{n:0,nLow:0,rs:0,rr:[]};x.n++;if(low&&v>0){x.nLow++;const l=[];for(const u of at)if(!u.sea&&u.org>=.3&&atWar(tag,u.tag))l.push([u,unitPow(u,p,false)]);const vn=capPow(l,(WIDTH[PT[p]]||8)*13);x.rs+=vn/v;if(x.rr.length<4000)x.rr.push(+(vn/v).toFixed(3))}}catch(e){}return v}}
  const xSnap=()=>{const o={d:ym(),th:{}};for(const t of THN){const N=N_(t);if(!N||!N.alive)continue;const T={};for(const u of S.units){if(u.sea||(t==='CHI'?!CN.includes(u.tag):u.tag!==t))continue;const th=thN(u.p);
        const fr=NB[u.p].some(q=>q<NL&&atWar(u.tag,S.prov[q].c));const k=T[th]=T[th]||[0,0];k[fr?0:1]++}
      let sea=0;for(const u of S.units)if(u.sea&&u.tag===t)sea++;if(sea)T._sea=sea;o.th[t]=T}
    const med=a=>{if(!a.length)return null;const b=a.slice().sort((x,y)=>x-y);return b[b.length>>1]};
    o.lo={};for(const k in XL){const x=XL[k];o.lo[k]={bd:x.bd,bdLow:x.bdLow,nD:x.nD,nLow:x.nLow,share:x.bdLow?+(x.share/x.bdLow).toFixed(3):0,c1:x.c1,c125:x.c125,empty:x.empty,rrMed:med(x.rr)}}
    o.de={};for(const k in XD){const x=XD[k];o.de[k]={n:x.n,nLow:x.nLow,avg:x.nLow?+(x.rs/x.nLow).toFixed(3):null,med:med(x.rr)}}
    XL={};XD={};XM.push(o)};
  while(S.day<dayOf(Y,1,1)){STEPN++;step();UI.evq=[];if(DIAG)aidDayD();
    if(DIAG){btDay();attDay();mvDay();beDay();const m=dateOf(S.day).m;if(m!==lastM){lastM=m;snap()}}
    if(EXT){const m=dateOf(S.day).m;if(m!==xLastM){xLastM=m;xSnap()}}
    for(const n in cp){if(n in city)continue;const c=S.prov[cp[n]].c;if(fall(n,c))city[n]=ym()+':'+c}
    for(const k in WARS)if(!(k in war)&&atWar(...WARS[k]))war[k]=ym();
    const cj=alive('CHI')&&alive('JAP')&&atWar('CHI','JAP');
    if(cj)cw=true;else if(cw&&!cend)cend={d:ym(),why:('CHI' in cap)?'cap':(!alive('JAP')||('JAP' in cap))?'japcap':'peace',vp:+(N_('CHI').vpLost/Math.max(1,N_('CHI').vpOwn)).toFixed(2)}}
  return{v:2,xm:EXT?XM:undefined,mon:DIAG?mon:undefined,ev:DIAG?EV:undefined,war,city,cap,cend:cend||undefined,_cw:cw,
    chi:{alive:alive('CHI'),vp:+(N_('CHI').vpLost/Math.max(1,N_('CHI').vpOwn)).toFixed(2)},
    divs:Object.fromEntries(['GER','SOV','FRA','JAP','CHI','ENG','USA','ITA'].map(t=>[t,S.units.filter(u=>u.tag===t&&!u.sea).length]))}
}
