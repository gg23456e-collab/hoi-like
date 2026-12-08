// 統一測試腳本:同種子可重現的 AI 對 AI 模擬
// 用法:node tests/run.js [起始種子=1] [局數=6] [結束年=1943] [同時幾局=3] [輸出檔(JSON lines)]
//  - 每局用 seed, seed+1, ... ;Math.random 換成 mulberry32(seed),遊戲本身不需修改
//  - 改動前後用同一組種子比較(A/B)
// 指標(全部以「開局時的省份」為準,不受投降、轉移影響):
//  - lost:開局時屬於該國(中國為中國各派系)的勝利點,目前被別國控制的比例
//  - cap:主要國家投降日期
//  - peakLoss:單月最多被殲滅師數
//  - ev:歷史事件發生日期(-1 = 前提不成立而放棄;沒列出 = 沒發生)
// 環境變數 EXP=1:以實驗模式(新版國策與科技)執行
const {chromium}=require('playwright');const fs=require('fs');
const SEED=+(process.argv[2]||1),NR=+(process.argv[3]||6),Y=+(process.argv[4]||1943),PAR=+(process.argv[5]||3),OUT=process.argv[6]||'';
const URL='http://localhost:8765/';

function sim([Y,seed,exp,alt]){
  __reseed(seed);// 模擬開始時重設種子(載入期間可能已用掉亂數)
  const CN=['CHI','PRC','SHX','GXC','YUN','XSM'];
  const GROUPS={CHI:CN,FRA:['FRA'],SOV:['SOV'],GER:['GER'],ENG:['ENG'],ITA:['ITA'],JAP:['JAP'],POL:['POL']};
  newGame('SWI',{exp:!!exp});UI.started=true;computeSupply();rebuildIndex();computeAir();N_('SWI').ai=true;
  // ALT=1:電腦優先選非歷史國策(測試非歷史路線用)
  if(alt){window.aiFocus=function(N){N.focus=N.focus||{cur:null,prog:0,done:[]};if(N.focus.cur)return;const f=focusList(N.tag).filter(x=>focusAvail(N,x)).sort((a,b)=>(focusOpt(a).alt?0:1)-(focusOpt(b).alt?0:1)||aiPri(a)-aiPri(b))[0];if(f)startFocus(N,f[0])}}
  // ---- 診斷資料收集:只包住遊戲函式做記錄,不改變行為、不使用亂數 ----
  const MAJ=['CHI','JAP','GER','SOV','FRA','ENG','ITA','POL','USA'];const ym=()=>{const d=dateOf(S.day);return d.y+'-'+d.m};
  const capInfo=[];const _cap=window.capitulate;window.capitulate=function(t){const N=N_(t);const was=N&&N.alive;
    const pre=was?{t,d:ym(),ratio:Math.round(N.vpLost/Math.max(1,N.vpOwn)*100),capLost:S.prov[N.capital].c!==t,divs:S.units.filter(u=>u.tag===t).length,provs:N.provs}:null;
    const n0=(S.caps||[]).length;const r=_cap.apply(this,arguments);if(pre&&(S.caps||[]).length>n0){const c=S.caps[S.caps.length-1];pre.main=c.main;capInfo.push(pre)}return r};
  const deaths=[];const _ret=window.retreat;window.retreat=function(d,by){const p=d.p;const r=_ret.apply(this,arguments);if(d.dead)deaths.push([S.day,d.tag,p,by]);return r};
  const monthly={};
  // 德國國策完成順序(實驗模式檢查用)
  const gfoc=[],cfoc=[],jfoc=[],ffoc=[],ifoc=[],sfoc=[],efoc=[],ufoc=[];const _fd=window.focusDay;window.focusDay=function(N){const n0=N.focus?N.focus.done.length:0;const r=_fd.apply(this,arguments);if(({GER:1,CHI:1,JAP:1,FRA:1,ITA:1,SOV:1,ENG:1,USA:1})[N.tag]&&N.focus&&N.focus.done.length>n0)({GER:gfoc,CHI:cfoc,JAP:jfoc,FRA:ffoc,ITA:ifoc,SOV:sfoc,ENG:efoc,USA:ufoc})[N.tag].push(N.focus.done[N.focus.done.length-1]+'@'+ym());return r};
  // 開局時各組的省份
  const own={};for(const[g,ts]of Object.entries(GROUPS)){own[g]=[];for(let i=0;i<NL;i++)if(ts.includes(S.prov[i].o))own[g].push(i)}
  const lostShare=g=>{const ts=GROUPS[g];let a=0,l=0;for(const i of own[g]){const v=Math.max(1,PV[i]||0);a+=v;if(!ts.includes(S.prov[i].c))l+=v}return a?Math.round(l/a*100):0};
  const lost={};for(const g in GROUPS)lost[g]={};
  const prevLost={};for(const g in GROUPS)prevLost[g]=0;const peak={};let mk=-1;
  const divs={};const KEYS=Object.keys(GROUPS);
  while(S.day<dayOf(Y,1,1)){step();UI.evq=[];const d=dateOf(S.day);
    if(d.y*100+d.m!==mk){mk=d.y*100+d.m;
      for(const g of KEYS){const L=GROUPS[g].reduce((s,t)=>s+((N_(t)&&N_(t).stat.lostDiv)||0),0);const dl=L-prevLost[g];prevLost[g]=L;if(!peak[g]||dl>peak[g][0])peak[g]=[dl,d.y+'-'+d.m]}
      {const o={};for(const t of MAJ){const N=N_(t);if(!N||!N.alive)continue;o[t]=[S.units.filter(u=>u.tag===t).length,Math.round(N.mp),Math.round(N.stock.inf||0),N.cMil]}monthly[ym()]=o}
      if(d.m===1||d.m===7){const k=d.y+'-'+d.m;for(const g of KEYS)lost[g][k]=lostShare(g);
        const c={};for(const u of S.units)if(!u.sea)c[u.tag]=(c[u.tag]||0)+1;divs[k]={GER:c.GER||0,SOV:c.SOV||0,FRA:c.FRA||0,JAP:c.JAP||0,CHI:CN.reduce((s,t)=>s+(c[t]||0),0)}}}}
  const cap={};for(const l of S.log){const m=/^(.+?)投降了!/.exec(l.msg);if(!m)continue;for(const g of KEYS)if(nm(g)===m[1]&&!(g in cap))cap[g]=dateOf(l.d).y+'-'+dateOf(l.d).m}
  const fin={};for(const g of KEYS)fin[g]=lostShare(g);
  // 開戰日期(主要國家之間)
  const wars={};for(const[k,v]of Object.entries(S.warStart||{})){const[a,b]=k.split('-');if(MAJ.includes(a)&&MAJ.includes(b)){const t=dateOf(v);wars[k]=t.y+'-'+t.m}}
  // 包圍殲滅:同一國、同一月、相鄰省份群的殲滅合併成一次事件,取前 5 大
  const ev=new Map();for(const[day,tag,p,by]of deaths){const t=dateOf(day);const k=tag+'|'+t.y+'-'+t.m;if(!ev.has(k))ev.set(k,{tag,by,d:t.y+'-'+t.m,n:0,pv:{}});const e=ev.get(k);e.n++;const nmP=pname(p);e.pv[nmP]=(e.pv[nmP]||0)+1}
  const pockets=[...ev.values()].sort((a,b)=>b.n-a.n).slice(0,5).map(e=>({...e,pv:Object.entries(e.pv).sort((a,b)=>b[1]-a[1]).slice(0,4)}));
  const evs={};for(const[k,v]of Object.entries(S.firedD||{})){if(v<0){evs[k]=-1;continue}const t=dateOf(v);evs[k]=t.y+'-'+String(t.m).padStart(2,'0')}
  return{cap,lost,fin,peak,divs,ev:evs,exp:!!S.exp,...(S.exp?{gfoc,cfoc,jfoc,ffoc,ifoc,sfoc,efoc,ufoc,usa:{spirits:(N_("USA").spirits||[]).map(s=>s.id+":"+spiritLvEff(s)),war:N_("USA").war.join(","),fac:N_("USA").fac||"-",lend:["ENG","SOV","CHI"].map(t=>alive(t)?N_(t).lend:"-").join("/")},eng:{spirits:(N_("ENG").spirits||[]).map(s=>s.id+":"+spiritLvEff(s)),alive:alive("ENG"),surr:alive("ENG")?Math.round(surrenderInfo(N_("ENG")).total)+"/"+Math.round(surrenderInfo(N_("ENG")).thr):"-"},sov:{spirits:(N_('SOV').spirits||[]).map(s=>s.id+':'+spiritLvEff(s)),cap:S.prov[N_('SOV').capital].c,vp:N_('SOV').vpLost+'/'+N_('SOV').vpOwn},ita:{alive:alive('ITA'),fac:alive('ITA')&&N_('ITA').fac,war:alive('ITA')?N_('ITA').war.join(','):'-',spirits:alive('ITA')?(N_('ITA').spirits||[]).map(s=>s.id+':'+spiritLvEff(s)):[],surr:alive('ITA')?Math.round(surrenderInfo(N_('ITA')).total)+'/'+Math.round(surrenderInfo(N_('ITA')).thr):'-'},fra:{alive:alive('FRA'),vic:alive('VIC'),fight:!!S.fired.fraFight,surr:alive('FRA')?Math.round(surrenderInfo(N_('FRA')).total)+'/'+Math.round(surrenderInfo(N_('FRA')).thr):'-'},jap:{spirits:(N_('JAP').spirits||[]).map(s=>s.id+':'+spiritLvEff(s)),occ:typeof jChinaOcc==='function'?jChinaOcc():0,emb:embargoed('USA','JAP'),fac:N_('JAP').fac||'-',dec:N_('JAP').decDone||[]},chi:{integ:N_('CHI').integrated||0,spirits:(N_('CHI').spirits||[]).map(s=>s.id+':'+spiritLvEff(s)),alive:['SHX','GXC','YUN','XSM','PRC'].filter(alive),fac:(S.fac.CN||{m:[]}).m.join(','),surr:N_('CHI').alive?Math.round(surrenderInfo(N_('CHI')).total)+'/'+Math.round(surrenderInfo(N_('CHI')).thr):'-'}}:{}),diag:{capInfo,wars,pockets,monthly}}}

(async()=>{const b=await chromium.launch();const seeds=process.env.SAME?Array(NR).fill(SEED):[...Array(NR)].map((_,i)=>SEED+i);const res=[];let next=0;
  async function worker(){while(next<seeds.length){const seed=seeds[next++];const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text())});
    await p.addInitScript(s=>{let a=s>>>0;window.__reseed=x=>{a=x>>>0};Math.random=function(){a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}},seed);
    await p.goto(URL);await p.waitForFunction(()=>typeof newGame==='function'&&typeof P!=='undefined'&&P&&P.length,null,{timeout:60000});
    const t0=Date.now();let r;try{r=await p.evaluate(sim,[Y,seed,!!process.env.EXP,!!process.env.ALT])}catch(e){r={error:String(e.message||e).slice(0,300)}}
    r.seed=seed;r.sec=Math.round((Date.now()-t0)/1000);if(errs.length)r.errs=errs.slice(0,3);res.push(r);
    console.log(`種子 ${seed} (${r.sec}s): `+(r.error?'錯誤 '+r.error:`投降 ${JSON.stringify(r.cap)} | 最終失地% ${JSON.stringify(r.fin)}`));
    if(OUT)fs.appendFileSync(OUT,JSON.stringify(r)+'\n');await p.close()}}
  await Promise.all([...Array(Math.min(PAR,NR))].map(worker));await b.close();
  // 彙整:每項指標的中位數與範圍
  const ok=res.filter(r=>!r.error).sort((a,b)=>a.seed-b.seed);if(!ok.length)return;
  const G=Object.keys(ok[0].fin);const med=a=>{const s=[...a].sort((x,y)=>x-y);return s[s.length>>1]};
  console.log(`\n== 彙整 ${ok.length} 局(種子 ${process.env.SAME?SEED+' ×'+NR:SEED+'~'+(SEED+NR-1)},至 ${Y} 年) ==`);
  for(const g of G){const f=ok.map(r=>r.fin[g]);const c=ok.filter(r=>r.cap[g]).map(r=>r.cap[g]);
    console.log(`${g}: 最終失地% 中位 ${med(f)} 範圍 ${Math.min(...f)}~${Math.max(...f)} [${f.join(',')}] | 投降 ${c.length}/${ok.length} ${c.join(' ')}`)}
  // 歷史事件:發生局數與日期範圍
  const ids=[...new Set(ok.flatMap(r=>Object.keys(r.ev||{})))];if(ids.length){console.log('\n歷史事件(發生局數/總局數,日期最早~最晚;放棄=前提不成立):');
    for(const id of ids.sort()){const ds=ok.map(r=>(r.ev||{})[id]).filter(v=>v&&v!==-1).sort();const gave=ok.filter(r=>(r.ev||{})[id]===-1).length;
      console.log(`  ${id}: ${ds.length}/${ok.length}${ds.length?` ${ds[0]}~${ds[ds.length-1]}`:''}${gave?` 放棄 ${gave}`:''}`)}}})();
