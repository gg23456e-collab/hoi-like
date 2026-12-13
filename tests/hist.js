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
  let r;try{r=G.run(`(${sim})(${Y},${seed},${process.env.DIAG?1:0})`)}catch(e){r={error:String(e&&e.stack||e).slice(0,500)}}
  r.seed=seed;r.sec=Math.round((Date.now()-t0)/1000);r.app=process.env.APP||'app';if(process.env.CAPT)r.capt=process.env.CAPT;if(errs.length)r.errs=errs;
  fs.writeFileSync(path.join(OUT,'r_'+seed+'.out'),JSON.stringify(r)+'\n');process.exit(r.error?1:0)}

// 在遊戲環境裡執行(不能用外面的變數)
function sim(Y,seed,DIAG){
  __reseed(seed);
  newGame('SWI',{exp:true});UI.started=true;computeSupply();rebuildIndex();computeAir();N_('SWI').ai=true;
  window.ask=function(t,ti,tx,o,d){try{(o[d||0]||o[0])[1]()}catch(e){}};
  window.autosave=function(){};
  const CN=['CHI','PRC','SHX','GXC','YUN','XSM'];
  const ym=()=>{const d=dateOf(S.day);return d.y+'/'+d.m};
  const CT={華沙:'POL',倫敦:'ENG',巴黎:'FRA',莫斯科:'SOV',列寧格勒:'SOV',史達林格勒:'SOV',上海:'CHI',南京:'CHI',武漢:'CHI',廣州:'CHI',重慶:'CHI'};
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
      o[t]={n:us.length,str:av('str'),org:av('org'),mp:Math.round(mp),civ,mil,inf:Math.round(inf),lost,kill,wr:+(N.weary||0).toFixed(2),war:N.war.length,at:Object.fromEntries(Object.entries(where).sort((a,b)=>b[1]-a[1]).slice(0,6))}}
    for(const k in BTM)BTM[k].r=+BTM[k].r.toFixed(1);o.bt=BTM;BTM={};mon.push(o)};
  let BTM={};const btDay=()=>{for(const b of S.battles||[]){let w=S.prov[b.E].o;if(CN.includes(w))w='CHI';let a=b.at;if(CN.includes(a))a='CHI';const k=a+'>'+w;
    const x=BTM[k]=BTM[k]||{bd:0,r:0,nA:0,nD:0,nDall:0,over:0,lose:0};x.bd++;x.r+=b.r;x.nA+=b.nAall;x.nD+=b.nD;x.nDall+=b.nDall;if(b.nDall>provCap(b.E))x.over++;
    if(!(S.at[b.E]||[]).some(d=>!d.sea&&atWar(b.at,d.tag)))x.lose++}};
  while(S.day<dayOf(Y,1,1)){step();UI.evq=[];
    if(DIAG){btDay();const m=dateOf(S.day).m;if(m!==lastM){lastM=m;snap()}}
    for(const n in cp){if(n in city)continue;const c=S.prov[cp[n]].c;if(fall(n,c))city[n]=ym()+':'+c}
    for(const k in WARS)if(!(k in war)&&atWar(...WARS[k]))war[k]=ym();
    const cj=alive('CHI')&&alive('JAP')&&atWar('CHI','JAP');
    if(cj)cw=true;else if(cw&&!cend)cend={d:ym(),why:('CHI' in cap)?'cap':(!alive('JAP')||('JAP' in cap))?'japcap':'peace',vp:+(N_('CHI').vpLost/Math.max(1,N_('CHI').vpOwn)).toFixed(2)}}
  return{v:2,mon:DIAG?mon:undefined,war,city,cap,cend:cend||undefined,_cw:cw,
    chi:{alive:alive('CHI'),vp:+(N_('CHI').vpLost/Math.max(1,N_('CHI').vpOwn)).toFixed(2)},
    divs:Object.fromEntries(['GER','SOV','FRA','JAP','CHI','ENG','USA','ITA'].map(t=>[t,S.units.filter(u=>u.tag===t&&!u.sea).length]))}
}
