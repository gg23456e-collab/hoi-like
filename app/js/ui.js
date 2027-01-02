// 介面:地圖繪製、互動、面板
'use strict';
{
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* 戰報裡的地名可以點:顯示時比對省份與城市名稱(舊存檔也適用)。同名的地方、包含在國名或將領名字裡的地名不連結 */
let _PL=null;function placeRx(){if(_PL&&_PL.S===S)return _PL;const M=new Map(),dup=new Set();for(let i=0;i<NL;i++)for(const n of new Set([P[i].name,...(P[i].c||[]).map(x=>x[0])])){if(!n||n.length<2)continue;if(M.has(n)&&M.get(n)!==i)dup.add(n);else M.set(n,i)}
  for(const n of dup)M.delete(n);
  /* 國名、人名、地區名一起比對、先吃掉,裡面的地名就不會被誤連(「丹麥加入」不連到麥加、「比薩拉比亞」不連到薩拉、人名邱吉爾不連到同名城市) */
  const B=new Set([...Object.values(NATION_DEF).map(d=>d[0]),...Object.values(S.gens||{}).map(g=>g.n),'比薩拉比亞','蘇台德','阿爾薩斯','洛林','但澤走廊','滿洲','華北','華南','西伯利亞','高加索','巴爾幹','斯堪地那維亞','北非','東非','中東']);
  const walk=o=>{if(!o||typeof o!=='object')return;if(Array.isArray(o)){o.forEach(walk);return}if(typeof o.n==='string')B.add(o.n);for(const k in o)if(typeof o[k]==='object')walk(o[k])};if(typeof PEOPLE2!=='undefined')walk(PEOPLE2);if(typeof ADVISORS!=='undefined')walk(ADVISORS);
  for(const n of B)if(n&&n.length>=2&&M.has(n)&&M.get(n)!=null)M.delete(n);
  const ks=[...new Set([...M.keys(),...[...B].filter(n=>n&&n.length>=2)])].sort((a,b)=>b.length-a.length).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));_PL={S,M,rx:new RegExp(ks.join('|'),'g')};return _PL}
function linkPlaces(h){if(window.CAPT==='oldpl')return h;const L=placeRx();return h.replace(L.rx,m=>{const p=L.M.get(m);return p==null?m:`<a href="#" class="plk" data-act="gop" data-k="${p}" title="在地圖上查看${m}">${m}</a>`})}
const fmt=n=>{n=Math.round(n);return n>=10000?(n/1000).toFixed(0)+'k':n.toLocaleString('en-US')};
/* 單位本來就是千人的數字(人力、傷亡):不再縮成「10kk」 */const fmtK=n=>Math.round(n).toLocaleString('en-US')+'k';
const pct=v=>Math.round(v*100)+'%';
const UI={exp:true,stayPaused:(()=>{try{return !!localStorage.getItem('wf-stay')}catch(_){return false}})(),tab:'overview',units:[],fleet:null,prov:-1,k:1,tx:0,ty:0,mode:'pol',started:false,pick:null,evq:[],evOpen:false,down:false,dipSel:null,counters:[],fleetHits:[],box:null,lastPane:0};
window.UI=UI;
let cv,ctx,dpr=1,TOPO,OBJ,RP=[],RB=[],meshBarR,meshBarM,meshProv,meshCoast,meshSea,meshAir,borderP,labels=[],hitCtx;
const SPEEDS=[0,.8,1.6,3.2,6.4,12,400];/* 6 = 快轉:盡量快地推進,直到自動暫停或事件 */

// ---------- 載入 ----------
/* 線上目前的版本:直接問伺服器,不用快取;問不到(離線、太久)就不擋 */
async function liveVersion(){const c=new AbortController(),k=setTimeout(()=>c.abort(),5000);try{const r=await fetch('index.html?t='+Date.now(),{cache:'no-store',signal:c.signal});if(!r.ok)return null;const x=/PAGE_V='([^']+)'/.exec(await r.text());return x?x[1]:null}catch(_){return null}finally{clearTimeout(k)}}
const verStale=w=>window.PAGE_V!==VERSION||!!w&&w!==VERSION;
function showStale(w){const e=$('loading');e.innerHTML=`遊戲已經更新${w?`到 v${esc(w)}`:''},但瀏覽器還留著一部分舊檔案。為了保護存檔,先不開始遊戲。存檔都還在。<br><button class="primary" id="stalebtn" style="margin-top:10px">重新載入新版</button><br><span class="small">如果按了還是一樣,請清除瀏覽器快取的檔案(不要清除網站資料,存檔在裡面)。</span>`;
  $('stalebtn').onclick=async()=>{try{await Promise.all([...document.querySelectorAll('script[src]')].map(s=>fetch(s.src,{cache:'reload'})).concat(fetch(location.pathname,{cache:'reload'})))}catch(_){}location.replace(location.pathname+'?r='+Date.now())}}
async function boot(){
  try{
    /* 檔案網址帶版本號(tools/changelog.js 會同步);網頁還是舊的、或程式檔新舊混用時不開始遊戲,自然也不會存檔 */
    const q='?v='+encodeURIComponent(VERSION);const [m,t,w]=await Promise.all([fetch('data/map.json'+q).then(r=>r.json()),fetch('data/topo.json'+q).then(r=>r.json()),liveVersion()]);
    if(verStale(w)){showStale(w);return}
    initMap(m);TOPO=t;OBJ=t.objects.r;buildPaths();
  }catch(e){$('loading').textContent='地圖載入失敗,請重新整理頁面。';return}
  cv=$('map');ctx=cv.getContext('2d');hitCtx=document.createElement('canvas').getContext('2d');
  const ro=new ResizeObserver(resize);ro.observe($('mapwrap'));resize();
  bindMap();buildChrome();
  // 預覽用狀態:未開始時顯示 1936 局勢
  newGame('GER');S.player=null;for(const N of Object.values(S.nations))N.ai=true;S.log=[];
  recomputeBorders();centerOn(P[MAP.caps.GER].x+120,P[MAP.caps.GER].y+120,.55);
  renderStart();requestAnimationFrame(loop);
}
function buildPaths(){const fc=topojson.feature(TOPO,OBJ);RP=[];RB=[];
  for(const f of fc.features){const p=new Path2D();let a=1e9,b=1e9,c=-1e9,d=-1e9;
    for(const poly of f.geometry.coordinates)for(const r of poly){r.forEach((q,i)=>{i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]);if(q[0]<a)a=q[0];if(q[1]<b)b=q[1];if(q[0]>c)c=q[0];if(q[1]>d)d=q[1]});p.closePath()}
    RP[f.id]=p;RB[f.id]=[a,b,c,d]}
  meshProv=meshPath(topojson.mesh(TOPO,OBJ,(a,b)=>a!==b&&a.id<NL&&b.id<NL));
  meshCoast=meshPath(topojson.mesh(TOPO,OBJ,(a,b)=>(a===b&&a.id<NL)||((a.id<NL)!==(b.id<NL))));
  meshSea=meshPath(topojson.mesh(TOPO,OBJ,(a,b)=>a!==b&&a.id>=NL&&b.id>=NL));
  meshAir=meshPath(topojson.mesh(TOPO,OBJ,(a,b)=>a!==b&&a.id<NL&&b.id<NL&&PAZ[a.id]!==PAZ[b.id]))
  /* 天險邊界(大河藍線、山脈褐色虛線) */const bk=(a,b)=>a!==b&&a.id<NL&&b.id<NL&&barrierAt(a.id,b.id);meshBarR=meshPath(topojson.mesh(TOPO,OBJ,(a,b)=>{const d=bk(a,b);return!!d&&d.k==='river'}));meshBarM=meshPath(topojson.mesh(TOPO,OBJ,(a,b)=>{const d=bk(a,b);return!!d&&d.k!=='river'}))}
/* 很短的省界(兩省只碰到一小段,肉眼看不出相鄰,但部隊走得過去、也能突圍):選取省份時在地圖上標出來 */
const SLK_MAX=8;let SLK=null;
function shortLinks(p){if(!SLK){SLK={};const own={},w=(a,id)=>{if(Array.isArray(a))for(const x of a)w(x,id);else{const k=a<0?~a:a;(own[k]=own[k]||new Set()).add(id)}};for(const g of OBJ.geometries)w(g.arcs,g.id);const B={};
    for(const k in own){const l=[...own[k]].filter(i=>i<NL).sort((a,b)=>a-b);if(l.length!==2||!NB[l[0]].includes(l[1]))continue;const c=topojson.feature(TOPO,{type:'LineString',arcs:[+k]}).geometry.coordinates;let d=0;for(let i=1;i<c.length;i++)d+=Math.hypot(c[i][0]-c[i-1][0],c[i][1]-c[i-1][1]);const q=B[l]=B[l]||{l,d:0,m:0,c:null};q.d+=d;if(d>=q.m){q.m=d;q.c=c}}
    for(const k in B){const q=B[k];if(q.d>=SLK_MAX)continue;const a=q.c[0],z=q.c[q.c.length-1],x=(a[0]+z[0])/2,y=(a[1]+z[1])/2,n=Math.hypot(z[0]-a[0],z[1]-a[1])||1;const L={x,y,nx:-(z[1]-a[1])/n,ny:(z[0]-a[0])/n};for(const i of [0,1])(SLK[q.l[i]]=SLK[q.l[i]]||[]).push({to:q.l[1-i],...L})}}
  return SLK[p]||[]}
function drawShortLinks(){if(!(UI.prov>=0&&UI.prov<NL)||UI.k<.8)return;for(const q of shortLinks(UI.prov)){const[x,y]=toS(q.x,q.y),h=13;ctx.lineCap='round';for(const[c,w]of [['rgba(20,14,8,.9)',7],['#ffb347',3.5]]){ctx.strokeStyle=ctx.fillStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x-q.nx*h,y-q.ny*h);ctx.lineTo(x+q.nx*h,y+q.ny*h);ctx.stroke();for(const s of [-1,1]){ctx.beginPath();ctx.arc(x+s*q.nx*h,y+s*q.ny*h,w===7?6:4,0,7);ctx.fill()}}ctx.lineCap='butt'}}
function meshPath(g){const p=new Path2D();for(const l of g.coordinates){l.forEach((q,i)=>i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]))}return p}
function recomputeBorders(){borderP=meshPath(topojson.mesh(TOPO,OBJ,(a,b)=>a.id<NL&&b.id<NL&&a!==b&&S.prov[a.id].c!==S.prov[b.id].c));
  // 國名位置:最大連通區塊
  labels=[];const seen=new Uint8Array(NL);
  const best={};
  for(let i=0;i<NL;i++){if(seen[i])continue;const t=S.prov[i].c;const comp=[i];seen[i]=1;for(let k=0;k<comp.length;k++)for(const q of P[comp[k]].n)if(!seen[q]&&S.prov[q].c===t){seen[q]=1;comp.push(q)}
    const area=comp.reduce((s,q)=>s+P[q].a,0);if(!best[t]||best[t].area<area)best[t]={area,comp}}
  for(const[t,b]of Object.entries(best)){let x=0,y=0;for(const q of b.comp){x+=P[q].x*P[q].a;y+=P[q].y*P[q].a}x/=b.area;y/=b.area;
    let bq=b.comp[0],bd=1e18;for(const q of b.comp){const d=(P[q].x-x)**2+(P[q].y-y)**2;if(d<bd){bd=d;bq=q}}
    labels.push({t,x:(P[bq].x*2+x)/3,y:(P[bq].y*2+y)/3,size:Math.sqrt(b.area)})}
  S.dirtyMap=false;UI.bver=(UI.bver||0)+1}
function resize(){const r=$('mapwrap').getBoundingClientRect();dpr=window.devicePixelRatio||1;cv.width=Math.round(r.width*dpr);cv.height=Math.round(r.height*dpr);UI.dirty=true}
function centerOn(x,y,k){const r=cv.getBoundingClientRect();if(k)UI.k=k;UI.tx=r.width/2-x*UI.k;UI.ty=r.height/2-y*UI.k;UI.dirty=true}
// 地圖左右環繞:x 換到最接近參考點(預設為畫面中心)的副本
let VCX=0;
const wrel=(x,ref)=>x+MAP.W*Math.round((ref-x)/MAP.W);
const toS=(x,y)=>[wrel(x,VCX)*UI.k+UI.tx,y*UI.k+UI.ty];
const toSr=(x,y,ref)=>[wrel(x,ref)*UI.k+UI.tx,y*UI.k+UI.ty];
const toM=(x,y)=>[(x-UI.tx)/UI.k,(y-UI.ty)/UI.k];
function normView(){if(!cv)return;const w=cv.width/dpr,h=cv.height/dpr;const W=MAP.W,H=MAP.H;
  UI.k=Math.max(UI.k,h/H);
  const cx=(w/2-UI.tx)/UI.k;const n=Math.floor(cx/W);if(n)UI.tx+=n*W*UI.k;
  if(H*UI.k<=h)UI.ty=(h-H*UI.k)/2;else UI.ty=clamp(UI.ty,h-H*UI.k,0);
  VCX=(w/2-UI.tx)/UI.k}

// ---------- 顏色 ----------
const NCOL=t=>NATION_DEF[t]?NATION_DEF[t][1]:'#888';
const patCache={};
function occPattern(c,o){const k=c+o;if(patCache[k])return patCache[k];const p=document.createElement('canvas');p.width=p.height=10;const x=p.getContext('2d');x.fillStyle=NCOL(c);x.fillRect(0,0,10,10);x.strokeStyle=NCOL(o);x.lineWidth=2.6;x.beginPath();x.moveTo(-2,12);x.lineTo(12,-2);x.moveTo(-2,2);x.lineTo(2,-2);x.moveTo(8,12);x.lineTo(12,8);x.stroke();patCache[k]=ctx.createPattern(p,'repeat');return patCache[k]}
const TERC={jungle:'#3f6b3a',plains:'#a7a676',forest:'#5f7d4c',hills:'#9a8560',mountain:'#7d6f62',marsh:'#6f8a78',desert:'#d6c08a',urban:'#a35d4f'};
// 敵我關係:自己、同陣營盟友、並肩作戰(有共同敵人)、交戰中、敵方盟友(尚未交戰)、中立
const REL={me:['#5d9a52','你自己'],ally:['#4a7cc0','同陣營盟友'],co:['#5fa8b0','有共同敵人(不是盟友)'],war:['#c4553e','交戰中'],pot:['#c9924a','敵人的盟友(尚未交戰)'],neu:['#6b6d64','中立']};
function relOf(t){const me=S.player;if(!me||!t)return 'neu';if(t===me)return 'me';if(atWar(me,t))return 'war';if(allied(me,t))return 'ally';
  const N=N_(me),T=N_(t);if(!N||!T)return 'neu';if(N.war.some(e=>T.war.includes(e)))return 'co';if(N.war.some(e=>allied(e,t)))return 'pot';return 'neu'}
function relations(){const out={war:[],ally:[],co:[],pot:[]};if(!S.player)return out;for(const t of Object.keys(S.nations)){if(!alive(t)||t===S.player)continue;const r=relOf(t);if(out[r])out[r].push(t)}return out}
function renderLegend(){let el=$('legend');if(UI.mode!=='rel'){if(el)el.hidden=true;return}
  if(!el){el=document.createElement('div');el.id='legend';$('modes').parentNode.appendChild(el)}el.hidden=false;
  el.innerHTML=Object.values(REL).map(([c,n])=>`<div><i style="background:${c}"></i>${n}</div>`).join('')}
function provFill(i){const q=S.prov[i];
  if(UI.mode==='rel')return REL[relOf(q.c)][0];
  if(UI.mode==='ter')return TERC[PT[i]];
  if(UI.mode==='fac'){const N=N_(q.c);if(N&&N.fac)return S.fac[N.fac]?S.fac[N.fac].c:'#777';return '#8b8a7e'}
  if(UI.mode==='sup'){if(!S.player)return '#777';const s=S.sup&&S.sup[S.player];if(!friendly(S.player,i))return atWar(S.player,q.c)?'#6b3b30':'#55584e';return s&&s[i]?'#5f8f4e':'#b3843a'}
  if(UI.mode==='res'){const o=PR[i];let k0=null,v0=0;for(const k in o)if(o[k]>v0){v0=o[k];k0=k}if(!k0||v0<.3)return '#4a4d44';const C={oil:[40,40,40],steel:[120,130,150],rubber:[70,150,80],tungsten:[160,110,180],chromium:[200,170,60]}[k0];const a=Math.min(1,.35+v0/6);return `rgb(${C[0]*a+74*(1-a)|0},${C[1]*a+77*(1-a)|0},${C[2]*a+68*(1-a)|0})`}
  if(UI.mode==='occ'){const r=S.resist?S.resist[i]||0:0;if(i>=NL||!occupiedForeign(i))return '#4a4d44';if(S.exp&&typeof resCut==='function'&&resCut(i))return '#e0302a';/* 游擊隊切斷補給 */return `rgb(${120+130*r|0},${110-60*r|0},${70-30*r|0})`}
  if(UI.mode==='wx'){const w=weather(i);return w?WX[w].c:'#6f8f5e'}
  if(UI.mode==='air'){const z=PAZ[i];const r=S.zair&&S.zair[z];const sel=z===UI.az;if(!S.player||!r||!Object.values(r.F).some(v=>v>0))return sel?'#6f7468':'#55584e';const s=supAt(S.player,z);const g=sel?30:0;return `rgb(${(200-120*s+g)|0},${(70+120*s+g)|0},${(60+g)|0})`}
  if(UI.mode==='ind'){const n=q.civ+q.mil+q.dock;if(!n)return '#3e4238';const v=Math.min(1,n/12);return `rgb(${60+v*170|0},${66+v*110|0},${56+v*40|0})`}
  if(q.c!==q.o&&alive(q.o))return occPattern(q.c,q.o);
  return NCOL(q.c)}

// ---------- 繪圖 ----------
function draw(){if(S.dirtyMap)recomputeBorders();normView();
  const w=cv.width,h=cv.height;ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#1c3143';ctx.fillRect(0,0,w,h);
  const k=UI.k;const [mx0,vy0]=toM(0,0),[mx1,vy1]=toM(w/dpr,h/dpr);const W=MAP.W;
  if(k*dpr<=WCK*1.1&&worldCache()){const f=k/WCK;for(let o=Math.floor(mx0/W);o*W<=mx1;o++){const ox=o*W;ctx.setTransform(dpr*f,0,0,dpr*f,dpr*(UI.tx+ox*k),dpr*UI.ty);ctx.drawImage(WC,0,0);
      if(UI.prov>=0){ctx.setTransform(dpr*k,0,0,dpr*k,dpr*(UI.tx+ox*k),dpr*UI.ty);ctx.lineWidth=2.6/k;ctx.strokeStyle='#fff6d8';ctx.stroke(RP[UI.prov])}}}
  else for(let o=Math.floor(mx0/W);o*W<=mx1;o++){const ox=o*W;drawWorld(k,ox,mx0-ox,vy0,mx1-ox,vy1)}
  // 螢幕座標層
  ctx.setTransform(dpr,0,0,dpr,0,0);
  if(UI.mode==='name'){UI.counters=[];UI.fleetHits=[];drawCities();drawBattles();drawPing();drawPlaceNames()}else{drawCities();drawForts();drawPlans();if(UI.mode==='air')drawAirLabels();else drawLabels();drawArrows();drawSeaMoves();drawBattles();drawPing();drawFleets();drawEmpty();drawUnits();drawCityNames();drawShortLinks()}
  if(UI.box){const b=UI.box;ctx.strokeStyle='#f3e3b5';ctx.setLineDash([4,3]);ctx.lineWidth=1;ctx.strokeRect(Math.min(b.x0,b.x1)+.5,Math.min(b.y0,b.y1)+.5,Math.abs(b.x1-b.x0),Math.abs(b.y1-b.y0));ctx.setLineDash([])}
  UI.dirty=false}
// 縮小檢視時:整張世界先畫進一張快取圖,之後只在地圖內容改變時重畫
const WCK=Math.min(1,4096/5600);let WC=null,WCX=null;
function worldSig(){let s=UI.mode+'|'+(S.player||'')+'|'+(UI.pick||'')+'|'+(UI.fleet?UI.fleet.z:'')+'|'+(UI.bver||0)+'|';for(let i=0;i<NL;i++)s+=provFill(i);
  if(S.player&&UI.mode==='pol')for(let i=0;i<NL;i++)s+=atWar(S.player,S.prov[i].c)&&NB[i].some(q=>friendly(S.player,q))?1:0;return s}
function worldCache(){const now=performance.now();
  if(!WC){WC=document.createElement('canvas');WC.width=Math.round(MAP.W*WCK);WC.height=Math.round(MAP.H*WCK);WCX=WC.getContext('2d');WC.sig=null;WC.t=0}
  const key=UI.mode+'|'+(S.player||'')+'|'+(UI.pick||'')+'|'+(UI.fleet?UI.fleet.z:'')+'|'+(UI.bver||0)+'|'+UI.az;
  if(WC.sig!=null&&WC.key===key&&now-WC.t<600)return true;WC.key=key;WC.t=now;const sig=worldSig();if(sig===WC.sig)return true;
  WC.sig=sig;const c0=ctx;ctx=WCX;ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,WC.width,WC.height);ctx.setTransform(WCK,0,0,WCK,0,0);
  try{paintWorld(WCK*.8,()=>true)}finally{ctx=c0}return true}
function drawWorld(k,ox,vx0,vy0,vx1,vy1){
  ctx.setTransform(dpr*k,0,0,dpr*k,dpr*(UI.tx+ox*k),dpr*UI.ty);
  const vis=i=>{const b=RB[i];return b&&b[2]>=vx0&&b[0]<=vx1&&b[3]>=vy0&&b[1]<=vy1};
  paintWorld(k,vis);
  if(UI.hl&&UI.hl.length){ctx.fillStyle='rgba(240,196,90,.38)';ctx.strokeStyle='#ffd877';ctx.lineWidth=2.2/k;for(const i of UI.hl){ctx.fill(RP[i]);ctx.stroke(RP[i])}}/* 和會:滑鼠移到拍賣品上,地圖亮起那塊地 */
  if(UI.prov>=0){ctx.lineWidth=2.6/k;ctx.strokeStyle='#fff6d8';ctx.stroke(RP[UI.prov])}}
function paintWorld(k,vis){
  // 海域
  for(let i=NL;i<RP.length;i++){if(!vis(i))continue;let c='#223a4f';if(UI.fleet&&i===UI.fleet.z)c='#2c4c66';ctx.fillStyle=c;ctx.fill(RP[i])}
  ctx.lineWidth=1/k;ctx.strokeStyle='rgba(170,200,220,.10)';ctx.stroke(meshSea);
  // 陸地
  for(let i=0;i<NL;i++){if(!vis(i))continue;ctx.fillStyle=provFill(i);ctx.fill(RP[i])}
  // 前線高亮(交戰中)
  if(S.player&&UI.mode==='pol'){ctx.fillStyle='rgba(201,85,58,.12)';for(let i=0;i<NL;i++){if(!vis(i))continue;if(atWar(S.player,S.prov[i].c)&&NB[i].some(q=>friendly(S.player,q)))ctx.fill(RP[i])}}
  ctx.lineWidth=.8/k;ctx.strokeStyle='rgba(15,12,8,.28)';ctx.stroke(meshProv);
  ctx.lineWidth=Math.max(1.6/k,.9);ctx.strokeStyle='rgba(18,14,10,.9)';ctx.stroke(borderP);
  ctx.lineWidth=1.1/k;ctx.strokeStyle='rgba(8,16,24,.7)';ctx.stroke(meshCoast);
  if(S.exp&&meshBarR){ctx.save();ctx.lineCap='round';ctx.lineWidth=Math.max(3.2/k,1.8);ctx.strokeStyle='rgba(80,150,225,.95)';ctx.stroke(meshBarR);ctx.setLineDash([5/k,3/k]);ctx.lineWidth=Math.max(3.2/k,1.8);ctx.strokeStyle='rgba(200,140,70,.95)';ctx.stroke(meshBarM);ctx.restore()}/* 天險 */
  if(UI.mode==='air'){ctx.lineWidth=Math.max(2.2/k,1.2);ctx.strokeStyle='rgba(235,225,190,.75)';ctx.stroke(meshAir)}}
function txt(s,x,y,font,fill,halo,align){ctx.font=font;ctx.textAlign=align||'center';ctx.textBaseline='middle';ctx.lineJoin='round';if(halo){ctx.lineWidth=3;ctx.strokeStyle=halo;ctx.strokeText(s,x,y)}ctx.fillStyle=fill;ctx.fillText(s,x,y)}
function drawLabels(){if(UI.k>2.6)return;const a=UI.k>1.4?.35:.85;
  for(const l of labels){if(!alive(l.t))continue;const fs=Math.min(44,l.size*UI.k*.11);if(fs<10)continue;const[x,y]=toS(l.x,l.y);
    ctx.globalAlpha=a;txt(nm(l.t),x,y,`900 ${fs|0}px "Noto Serif TC",serif`,'rgba(24,20,14,.9)','rgba(240,230,205,.35)');ctx.globalAlpha=1}}
function drawPlans(){if(!S.player||!alive(S.player))return;const N=N_(S.player);
  for(const A of N.armies||[]){const us=armyUnits(N,A).filter(x=>!x.sea);if(!us.length)continue;
    let x=0,y=0;const r0=P[us[0].p].x;for(const q of us){x+=wrel(P[q.p].x,r0);y+=P[q.p].y}x/=us.length;y/=us.length;const[sx,sy]=toS(x,y);
    if(A.front){const F=planFront(N,A);ctx.fillStyle='rgba(255,220,120,.5)';for(const p of F){const[fx,fy]=toS(P[p].x,P[p].y);ctx.fillRect(fx-2,fy-2,4,4)}}
    if(A.obj!=null){const[tx,ty]=toS(wrel(P[A.obj].x,x),P[A.obj].y);ctx.strokeStyle='rgba(220,70,50,.9)';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(tx,ty);ctx.stroke();
      const an=Math.atan2(ty-sy,tx-sx);ctx.fillStyle='rgba(220,70,50,.95)';ctx.beginPath();ctx.moveTo(tx+Math.cos(an)*10,ty+Math.sin(an)*10);ctx.lineTo(tx+Math.cos(an+2.5)*14,ty+Math.sin(an+2.5)*14);ctx.lineTo(tx+Math.cos(an-2.5)*14,ty+Math.sin(an-2.5)*14);ctx.fill();
      txt(A.n,(sx+tx)/2,(sy+ty)/2-8,'700 11px "Noto Sans TC",sans-serif','#ffe2c8','rgba(20,10,8,.9)')}}}
function drawAirLabels(){if(!S.player)return;const N=N_(S.player);
  for(const z of AZ){const r=S.zair&&S.zair[z.id];const c=P[z.c];const [x,y]=toS(c.x,c.y);if(x<-60||y<-30||x>cv.width/dpr+60||y>cv.height/dpr+30)continue;
    const w=N.wing&&N.wing[z.id];const act=r&&Object.values(r.F).some(v=>v>0);
    if(UI.k<.45&&!act&&!w)continue;
    let line=z.name.replace('空域','');if(act)line+=' '+supPct(S.player,z.id)+'%';
    txt(line,x,y,'700 11px "Noto Sans TC",sans-serif','#f6efd9','rgba(10,10,8,.85)');
    if(w){const s=AIR_KEYS.filter(k=>w[k]>=1).map(k=>AIR_T[k].n.slice(0,2)+Math.round(w[k])).join(' ');if(s)txt(s,x,y+13,'600 10px "Noto Sans TC",sans-serif','#cfe3b0','rgba(10,10,8,.85)')}}}
/* 地名模式:不畫部隊、艦隊,寫出每個省份和海域的名字;重要的先放,字疊在一起時略過次要的(放大就會出現) */
function drawPlaceNames(){const k=UI.k,W=cv.width/dpr,H=cv.height/dpr,boxes=[],fs=k>2?13:k>1.2?12:11;
  const it=[];for(let i=0;i<NL;i++){const c=P[i].c[0];it.push([i,(c?c[1]:0)+(UI.prov===i?1e3:0)])}for(let i=NL;i<RP.length;i++)if(SEA(i))it.push([i,-1]);it.sort((a,b)=>b[1]-a[1]);
  const hit=(x0,y0,x1,y1)=>boxes.some(b=>x0<b[2]&&x1>b[0]&&y0<b[3]&&y1>b[1]);
  for(const[i]of it){const sea=i>=NL;const q=sea?SEA(i):P[i];const[x,y]=toS(q.x,q.y);if(x<-80||y<-20||x>W+80||y>H+20)continue;
    const t=sea?q.name:pname(i);const f=`${sea?'italic 500':'600'} ${fs}px "Noto Sans TC",sans-serif`;ctx.font=f;const w=ctx.measureText(t).width/2+3,h=fs/2+2;
    if(hit(x-w,y-h,x+w,y+h))continue;boxes.push([x-w,y-h,x+w,y+h]);txt(t,x,y,f,sea?'#bfe0f0':UI.prov===i?'#fff6d8':'#f4ecd6',sea?'rgba(8,20,30,.85)':'rgba(15,12,8,.85)')}}
/* 城市名最後才畫(在部隊標記之上),部隊多的地方也看得到城市名 */
/* 城市名稱避開部隊方塊:預設寫在城市上方,被擋住時依序試右、左、下方與稍遠的位置,選重疊最少的;重要的城市先放,名稱之間也互相避開 */
const NAME_OFF=[[0,-10,0],[1,0,2],[-1,0,2],[0,13,3],[1,-13,4],[-1,-13,4],[1,13,4],[-1,13,4],[0,-24,7],[0,27,8],[1,-26,9],[-1,-26,9],[1,26,9],[-1,26,9]];
function drawCityNames(){const L=(UI.cityTx||[]).slice().sort((a,b)=>(b[4]||0)-(a[4]||0));const R=(UI.counters||[]).map(c=>[c.x-1,c.y-1,c.x+c.w+1,c.y+c.h+1]);
  for(const[t,x,y,f]of L){ctx.font=f;const w=ctx.measureText(t).width+4,h=(parseInt(f.split(' ')[1])||11)+3,cy=y+10;let best=null,bs=1e9;
    const near=R.filter(r=>r[2]>x-1.5*w-12&&r[0]<x+1.5*w+12&&r[3]>cy-26-h&&r[1]<cy+27+h);
    for(const[sx,dy,pen]of NAME_OFF){const nx=x+sx*(w/2+7),ny=cy+dy,l=nx-w/2,u=ny-h/2;let o=0;for(const r of near){const ox=Math.min(l+w,r[2])-Math.max(l,r[0]),oy=Math.min(u+h,r[3])-Math.max(u,r[1]);if(ox>0&&oy>0)o+=ox*oy}
      const sc=o/(w*h)*100+pen;if(sc<bs){bs=sc;best=[nx,ny,l,u]}if(!o)break}
    R.push([best[2],best[3],best[2]+w,best[3]+h]);txt(t,best[0],best[1],f,'#f4ecd6','rgba(15,12,8,.85)')}}
function drawCities(){const k=UI.k;UI.cityTx=[];
  for(const p of P){if(!p.c.length)continue;const c=p.c[0];const vp=c[1];if(vp<5&&k<1.6)continue;if(vp<10&&k<.95)continue;
    const[x,y]=toS(c[2]+.5,c[3]+.5);if(x<-50||y<-20||x>cv.width/dpr+50||y>cv.height/dpr+20)continue;
    const isCap=Object.values(S.nations).some(N=>N.alive&&N.capital===p.id);
    ctx.fillStyle=isCap?'#f6e7b8':'#ece4cf';ctx.strokeStyle='#1a1712';ctx.lineWidth=1.2;
    if(isCap){ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?2.4:5.6;ctx[i?'lineTo':'moveTo'](x+Math.cos(a)*r,y+Math.sin(a)*r)}ctx.closePath();ctx.fill();ctx.stroke()}
    else{ctx.fillRect(x-2.5,y-2.5,5,5);ctx.strokeRect(x-2.5,y-2.5,5,5)}
    if(k>1.15||(vp>=15&&k>.7))UI.cityTx.push([c[0],x,y-10,`500 ${k>2?13:11}px "Noto Sans TC",sans-serif`,vp+(isCap?100:0)])}
  if(k>2.3)for(const p of P){if(p.c.length)continue;const[x,y]=toS(p.x,p.y);txt(p.name||'',x,y-12,'400 11px "Noto Sans TC",sans-serif','rgba(25,20,14,.8)',null)}}
function drawForts(){if(UI.k<.75)return;for(let i=0;i<NL;i++){const f=S.prov[i].fort;if(!f)continue;const[x,y]=toS(P[i].x,P[i].y);if(x<-20||y<-20||x>cv.width/dpr+20||y>cv.height/dpr+20)continue;
  const bx=x-16,by=y-16;ctx.fillStyle='#3b3a34';ctx.strokeStyle='#e8dcc0';ctx.lineWidth=1;for(let k=0;k<f;k++){ctx.fillRect(bx+k*6,by,5,6);ctx.strokeRect(bx+k*6+.5,by+.5,4,5)}}}
// 兵種簡稱:裝(裝甲)、摩(摩托化/機械化)、步(步兵)
const CAT_ORD='裝摩步';
function ucat(u){const s=UT(u);return s.af>=.4?'裝':s.spd>=30?'摩':'步'}
// 縮放倍率低於這個值時隱藏部隊標記
const UNIT_HIDE_K=.6;
/* 地圖縮小時簡化牌子(只改畫面):同一省的盟友合併成一塊、敵方合併成一塊、中立國照陣營合併;離前線遠、不到 3 個師的別國部隊縮成小圓點;自己在後方駐守的師縮成「駐」字。
   合併的牌子下面有顏色條:照各國師數分長短。放大到 SPLIT_K2 以上才一國一塊;選取中的部隊一律完整顯示。艦隊同樣合併 */
/* SPLIT_K~SPLIT_K2:盟友仍合併成一塊,但不縮成圓點;再放大才一國一塊 */const SPLIT_K=2,SPLIT_K2=4,STRIP_N=2;/* STRIP_N 以上牌子變大,顏色條寫出各國師數;以下只有細顏色條 */
const stripMin=n=>String(n).length*5+4;
/* 縮到看得見大半個歐洲時,自己在後方、不到 3 個師的省份也縮成小圓點 */const OWN_DOT_K=1;
function sideKey(t){const me=S.player;return t===me?'0':allied(me,t)?'1':atWar(me,t)?'2':'3'+((N_(t)||{}).fac||t)}
/* 前線省份:旁邊有和控制國交戰的國家、省內有敵對雙方,或和玩家的領土相鄰(邊境對面有多少部隊要看得到) */
function nearFront(p,tags){const c=S.prov[p].c;if(tags.some(t=>atWar(c,t)))return true;for(const q of NB[p])if(q<NL){const d=S.prov[q].c;if(atWar(c,d)||c!==S.player&&d===S.player)return true}return false}
function simplify(m,p){const G=new Map();for(const[t,us]of m){const k=sideKey(t);if(!G.has(k))G.set(k,[]);G.get(k).push([t,us])}const near=nearFront(p,[...m.keys()]);m.clear();
  for(const k of[...G.keys()].sort()){const L=G.get(k).sort((a,b)=>b[1].length-a[1].length),us=L.length>1?L.flatMap(x=>x[1]):L[0][1];us._by=L.length>1?L.map(x=>[x[0],x[1].length]):null;us._sm=near||UI.k>=SPLIT_K?'':k==='0'&&us.every(u=>u.gar)?'gar':us.length<3&&(k!=='0'||UI.k<OWN_DOT_K)?'dot':'';m.set(L[0][0],us)}}
/* 空城提示:和我方或參戰盟友的控制區相鄰的敵國城市(勝利點 3 以上),守軍只有 0~1 個師。敵軍師數地圖上本來就看得到,這裡只是標出來 */
const EMPTY_VP=3;
function emptyCities(){const me=S.player,o=[];if(!me||!S.at||!N_(me)||!N_(me).war.length)return o;
  for(let i=0;i<NL;i++){if(!(PV[i]>=EMPTY_VP))continue;const c=S.prov[i].c;if(!atWar(me,c))continue;let n=0;for(const u of S.at[i]||[])if(!u.sea&&atWar(me,u.tag))n++;if(n>1)continue;
    if(NB[i].some(q=>{if(q>=NL)return false;const d=S.prov[q].c;return d===me||allied(me,d)&&atWar(d,c)}))o.push([i,n])}return o}
function drawEmpty(){UI.emp=null;if(UI.k<UNIT_HIDE_K)return;const L=emptyCities();UI.emp=new Map(L);if(!L.length)return;ctx.save();
  for(const[p]of L){const[x,y]=toS(P[p].x,P[p].y);if(x<-20||y<-20||x>cv.width/dpr+20||y>cv.height/dpr+20)continue;const R0=UI.k<1?10:14;ctx.fillStyle='rgba(150,235,150,.2)';ctx.beginPath();ctx.arc(x,y,R0,0,7);ctx.fill();ctx.setLineDash([]);ctx.lineWidth=4;ctx.strokeStyle='rgba(12,30,12,.75)';ctx.stroke();ctx.setLineDash([5,3]);ctx.lineWidth=2.4;ctx.strokeStyle='#b4ff9a';ctx.stroke()}ctx.restore()}
/* 海上部隊在地圖上的位置:沿著航線(經過的海域中心)走,不直線穿過陸地;每片海域花的天數相同,和 seaAt 一致 */
function boatPos(u){const s=u.sea,a=P[s.from],b=P[s.dst],f=Math.max(0,Math.min(1,1-s.days/Math.max(1,(s.tot||(s.tot=s.days)))));
  const pts=[[a.x,a.y]];let rx=a.x;for(const z of s.route||[]){const q=SEA(z);const sx=wrel(q.x,rx);pts.push([sx,q.y]);rx=sx}pts.push([wrel(b.x,rx),b.y]);
  const g=f*(pts.length-1),i=Math.min(pts.length-2,Math.floor(g)),t=g-i;return[pts[i][0]+(pts[i+1][0]-pts[i][0])*t,pts[i][1]+(pts[i+1][1]-pts[i][1])*t]}
function drawUnits(){UI.counters=[];const k=UI.k;const W0=k<.7?26:32,CW=k<.7?10:12;
  const byP=new Map();for(const u of S.units){if(u.sea)continue;let m=byP.get(u.p);if(!m){m=new Map();byP.set(u.p,m)}if(!m.has(u.tag))m.set(u.tag,[]);m.get(u.tag).push(u)}
  const selSet=new Set(UI.units);const simp=k<SPLIT_K2&&!!S.player;
  /* 有自己部隊的省份最後畫,不會被別省的牌子蓋住 */const order=[...byP].sort((a,b)=>(a[1].has(S.player)?1:0)-(b[1].has(S.player)?1:0));
  for(const[p,m]of order){if(simp)simplify(m,p);let sx=0;const[x0,y0]=toS(P[p].x,P[p].y);let off=0;
    for(const[t,us]of m){const cats=[...new Set(us.map(ucat))].sort((a,b)=>CAT_ORD.indexOf(a)-CAT_ORD.indexOf(b));const by=us._by,big=by&&k>=STRIP_N,nb=by&&k>=STRIP_N,sh=by?nb?12:4:0;const H_=(k<.7?14:17)+(big?3:0);const W_=Math.max(W0+(cats.length-1)*CW+(big?12:0),nb?by.reduce((a,q)=>a+stripMin(q[1]),0):0);const x=x0-W_/2,y=y0+6+off,dy=H_+3+(by?sh+2:0);off+=dy;
      if(x<-40||y<-30||x>cv.width/dpr+40||y>cv.height/dpr+30)continue;
      const sel=us.some(u=>selSet.has(u));const mine=t===S.player;
      if(k<UNIT_HIDE_K&&!sel){off-=dy;continue}/* 縮得很小時不畫部隊(太擠又拖慢畫面),只保留選取中的 */
      if(sel)us._sm='';
      if(us._sm&&!sel){off-=dy;const g=us._sm==='gar',w=g?12:8,cx=x0+sx,cy=y+6;sx+=w+2;
        if(g){ctx.fillStyle='#3a5a8a';ctx.fillRect(cx-6,cy-6,12,12);ctx.strokeStyle='#e8e0c8';ctx.lineWidth=1;ctx.strokeRect(cx-5.5,cy-5.5,11,11);txt('駐',cx,cy+.5,'700 9px "Noto Sans TC",sans-serif','#fff',null)}
        else{ctx.fillStyle=UI.mode==='rel'?REL[relOf(t)][0]:NCOL(t);ctx.strokeStyle='#f0e6c8';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(cx,cy,3.6,0,7);ctx.fill();ctx.stroke()}
        UI.counters.push({x:cx-7,y:cy-7,w:14,h:14,p,t,us});continue}
      ctx.fillStyle='rgba(10,10,8,.55)';ctx.fillRect(x+1.5,y+2,W_,H_);
      ctx.fillStyle=UI.mode==='rel'?REL[relOf(t)][0]:NCOL(t);ctx.fillRect(x,y,W_,H_);
      ctx.lineWidth=sel?2.4:1;ctx.strokeStyle=sel?'#fff4c8':mine?'#f0e6c8':'#151210';ctx.strokeRect(x+.5,y+.5,W_-1,H_-1);
      // 兵種文字
      ctx.fillStyle='rgba(12,10,8,.78)';ctx.fillRect(x+2,y+2,cats.length*CW+2,H_-4);
      txt(cats.join(''),x+3+cats.length*CW/2,y+H_/2,`700 ${k<.7?9:11}px "Noto Sans TC",sans-serif`,'#f3ead2',null);
      txt(String(us.length),x+W_-(big?14:8),y+H_/2-.5,`700 ${k<.7?10:big?15:12}px "Noto Sans TC",sans-serif`,'#0f0d0a',null);
      const str=us.reduce((a,u)=>a+u.str,0)/us.length,org=us.reduce((a,u)=>a+u.org,0)/us.length;
      ctx.fillStyle='#111';ctx.fillRect(x,y+H_,W_,4);ctx.fillStyle='#8dbb72';ctx.fillRect(x,y+H_,W_*str,2);ctx.fillStyle='#d9a441';ctx.fillRect(x,y+H_+2,W_*org,2);
      if(mine&&us.some(u=>u.gar)){const g=us.every(u=>u.gar);ctx.fillStyle=g?'#3a5a8a':'#5a6a80';ctx.fillRect(x-8,y-5,11,11);ctx.strokeStyle='#e8e0c8';ctx.lineWidth=1;ctx.strokeRect(x-7.5,y-4.5,10,10);txt('駐',x-2.5,y+.5,'700 8px "Noto Sans TC",sans-serif','#fff',null)}/* 駐守標示:全部駐守深藍,部分駐守灰藍 */
      if(mine&&us.some(u=>u.cv)){ctx.fillStyle='#7a5a24';ctx.fillRect(x+W_-3,y-5,11,11);ctx.strokeStyle='#e8e0c8';ctx.lineWidth=1;ctx.strokeRect(x+W_-2.5,y-4.5,10,10);txt('改',x+W_+2.5,y+.5,'700 8px "Noto Sans TC",sans-serif','#fff',null)}/* 改編中 */
      if(by){/* 顏色條:各國師數,照比例分長短 */const yy=y+H_+4,tot=us.length;let xx=x;ctx.fillStyle='#151210';ctx.fillRect(x-1,yy-.5,W_+2,sh+1.5);const mn=n=>nb?stripMin(n):Math.min(4,W_/by.length),ex=W_-by.reduce((a,q)=>a+mn(q[1]),0);
        by.forEach(([c,n],q)=>{const w=q===by.length-1?x+W_-xx:mn(n)+ex*n/tot;ctx.fillStyle=NCOL(c);ctx.fillRect(xx+.5,yy+.5,w-1,sh-.5);if(nb)txt(String(n),xx+w/2,yy+sh/2+.5,'700 10px "Noto Sans TC",sans-serif','#0f0d0a',null);xx+=w})}
      UI.counters.push({x,y,w:W_,h:H_+4+(by?sh+1:0),p,t,us})}}
  // 海運中的部隊
  UI.boatHits=[];
  for(const u of S.units){if(!u.sea)continue;const[bx,by]=boatPos(u);const[x,y]=toS(bx,by);drawBoat(x,y,UI.mode==='rel'?REL[relOf(u.tag)][0]:NCOL(u.tag),.8);if(u.tag===S.player){if(UI.units.includes(u)){ctx.strokeStyle='#fff4c8';ctx.lineWidth=2;ctx.strokeRect(x-13,y-9,26,18)}const h=UI.boatHits.find(h=>h.dst===u.sea.dst&&Math.hypot(h.x-x,h.y-y)<2);if(h)h.us.push(u);else UI.boatHits.push({x,y,dst:u.sea.dst,us:[u]})}}}
function drawBoat(x,y,col,s){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.fillStyle=col;ctx.strokeStyle='#0d0c0a';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(-12,-1);ctx.lineTo(12,-1);ctx.lineTo(8,5);ctx.lineTo(-9,5);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillRect(-4,-6,7,5);ctx.strokeRect(-4,-6,7,5);ctx.restore()}
function drawFleets(){UI.fleetHits=[];const byZ=new Map();for(const f of S.fleets){if(!byZ.has(f.z))byZ.set(f.z,[]);byZ.get(f.z).push(f)}
  const simp=UI.k<SPLIT_K&&!!S.player;const tot=f=>SHIP_KEYS.reduce((a,k)=>a+f.ships[k],0);
  /* 縮小時:同一海域的盟友艦隊合併、敵方合併,顏色用艦艇最多的國家;自己的每支艦隊獨立 */
  const mergeFl=fl=>{const G=new Map(),out=[];for(const f of fl){if(f.tag===S.player){out.push(f);continue}const k=sideKey(f.tag);if(!G.has(k))G.set(k,[]);G.get(k).push(f)}
    for(const k of[...G.keys()].sort()){const L=G.get(k);if(L.length===1){out.push(L[0]);continue}const by={},sh={};for(const f of L){by[f.tag]=(by[f.tag]||0)+tot(f);for(const q of SHIP_KEYS)sh[q]=(sh[q]||0)+f.ships[q]}const T=Object.keys(by).sort((a,b)=>by[b]-by[a]);out.push({tag:T[0],ships:sh,z:L[0].z,path:[],_n:T.length})}return out};
  for(const[z,fl0]of byZ){const s=SEA(z);const[x0,y0]=toS(s.x,s.y);const fl=simp?mergeFl(fl0):fl0;fl.forEach((f,i)=>{const x=x0+(i%3)*30-((Math.min(fl.length,3)-1)*15),y=y0+Math.floor(i/3)*20;
      drawBoat(x,y,UI.mode==='rel'?REL[relOf(f.tag)][0]:NCOL(f.tag),UI.k<.7?.85:1.05);const n=SHIP_KEYS.reduce((a,k)=>a+f.ships[k],0);
      txt(String(n),x,y+13,'700 11px "Noto Sans TC",sans-serif','#f4ecd6','rgba(10,10,8,.9)');
      if(f.ships.ss&&isSubFleet(f))txt('潛',x+15,y-6,'700 10px "Noto Sans TC",sans-serif','#f4ecd6','rgba(10,10,8,.9)');
      if(f._n>1){ctx.fillStyle='#f3ead2';ctx.fillRect(x-17,y-11,10,10);ctx.strokeStyle='#151210';ctx.lineWidth=1;ctx.strokeRect(x-16.5,y-10.5,9,9);txt(String(f._n),x-12,y-5.5,'700 8px "Noto Sans TC",sans-serif','#151210',null)}
      if(UI.fleet===f){ctx.strokeStyle='#fff4c8';ctx.lineWidth=2;ctx.strokeRect(x-15,y-10,30,30)}
      UI.fleetHits.push({x:x-15,y:y-10,w:30,h:30,f})})}
  // 選取艦隊路徑
  for(const f of S.fleets){if(!f.path.length||(f.tag!==S.player))continue;ctx.strokeStyle=f===UI.fleet?'#fff4c8':'rgba(220,235,245,.5)';ctx.setLineDash([5,4]);ctx.lineWidth=1.5;ctx.beginPath();let ref=wrel(SEA(f.z).x,VCX);let[x,y]=toS(SEA(f.z).x,SEA(f.z).y);ctx.moveTo(x,y);for(const z of f.path){[x,y]=toSr(SEA(z).x,SEA(z).y,ref);ref=wrel(SEA(z).x,ref);ctx.lineTo(x,y)}ctx.stroke();ctx.setLineDash([])}}
function arrow(x0,y0,x1,y1,col,w){const a=Math.atan2(y1-y0,x1-x0),L=Math.hypot(x1-x0,y1-y0);if(L<4)return;ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1-Math.cos(a)*7,y1-Math.sin(a)*7);ctx.stroke();ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x1-Math.cos(a-.45)*10,y1-Math.sin(a-.45)*10);ctx.lineTo(x1-Math.cos(a+.45)*10,y1-Math.sin(a+.45)*10);ctx.closePath();ctx.fill()}
function drawArrows(){const sel=new Set(UI.units);
  for(const u of S.units){if(u.tag!==S.player||u.sea)continue;
    if(u.att!=null){const[a,b]=toS(P[u.p].x,P[u.p].y),[c,d]=toSr(P[u.att].x,P[u.att].y,wrel(P[u.p].x,VCX));arrow(a,b,(a+c*2)/3,(b+d*2)/3,'rgba(214,74,52,.95)',3);continue}
    if(!u.path.length)continue;const s=sel.has(u);ctx.lineWidth=s?2.5:1.6;
    let ref=wrel(P[u.p].x,VCX);let[x,y]=toS(P[u.p].x,P[u.p].y);const pts=[[x,y],...u.path.map(q=>{const r=toSr(P[q].x,P[q].y,ref);ref=wrel(P[q].x,ref);return r})];
    ctx.strokeStyle=s?'#fff1c2':'rgba(240,228,195,.55)';ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.stroke();
    const n=pts.length;arrow(pts[n-2][0],pts[n-2][1],pts[n-1][0],pts[n-1][1],s?'#fff1c2':'rgba(240,228,195,.55)',ctx.lineWidth)}}
// 海運中部隊:起點到目的地的虛線
function drawSeaMoves(){const sel=new Set(UI.units);const seen=new Set();
  for(const u of S.units){if(u.tag!==S.player||!u.sea)continue;const k=u.sea.from+'>'+u.sea.dst;if(seen.has(k)&&!sel.has(u))continue;seen.add(k);
    const[a,b]=toS(P[u.sea.from].x,P[u.sea.from].y),[c,d]=toSr(P[u.sea.dst].x,P[u.sea.dst].y,wrel(P[u.sea.from].x,VCX));
    ctx.setLineDash([6,5]);ctx.strokeStyle=sel.has(u)?'#bfe0f5':'rgba(190,220,240,.55)';ctx.lineWidth=sel.has(u)?2.2:1.5;ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.stroke();ctx.setLineDash([]);
    arrow((a+c*3)/4,(b+d*3)/4,c,d,ctx.strokeStyle,ctx.lineWidth)}}
function drawBattles(){UI.battleHits=[];for(const b of S.battles||[]){const f=b.from[0];const[x0,y0]=toS(P[f].x,P[f].y),[x1,y1]=toSr(P[b.E].x,P[b.E].y,wrel(P[f].x,VCX));const x=(x0+x1)/2,y=(y0+y1)/2;UI.battleHits.push({x,y,E:b.E});
    let col='#9a9384';if(S.player){const pa=b.at===S.player||allied(S.player,b.at),pd=b.dt===S.player||allied(S.player,b.dt);if(pa||pd){const adv=pa?b.r:1/b.r;col=adv>1.1?'#6e9e55':adv<.9?'#c9553a':'#c79a3a'}}
    ctx.fillStyle=col;ctx.strokeStyle='#111';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,y,10,0,7);ctx.fill();ctx.stroke();
    ctx.strokeStyle='#f6eedb';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-5,y-5);ctx.lineTo(x+5,y+5);ctx.moveTo(x+5,y-5);ctx.lineTo(x-5,y+5);ctx.stroke()}}

// ---------- 地圖互動 ----------
function attackTip(){let t=document.getElementById('atip');if(!t){t=document.createElement('div');t.id='atip';t.hidden=true;t.style.cssText='position:fixed;z-index:50;pointer-events:none;max-width:310px;background:rgba(20,24,20,.94);border:1px solid #6a8a5a;border-radius:6px;padding:6px 9px;font-size:12px;line-height:1.5;white-space:pre-line;color:#e8e4d8';document.body.appendChild(t)}return t}
function regionAt(mx,my){let[x,y]=toM(mx,my);x=((x%MAP.W)+MAP.W)%MAP.W;for(let i=0;i<RP.length;i++){const b=RB[i];if(!b||x<b[0]||x>b[2]||y<b[1]||y>b[3])continue;if(hitCtx.isPointInPath(RP[i],x,y,'evenodd'))return i}return -1}
function bindMap(){let st=null;
  cv.addEventListener('pointerdown',e=>{if(e.button!==0)return;st={x:e.offsetX,y:e.offsetY,tx:UI.tx,ty:UI.ty,moved:false,box:e.shiftKey};cv.setPointerCapture(e.pointerId)});
  cv.addEventListener('pointermove',e=>{if(!st)return;const dx=e.offsetX-st.x,dy=e.offsetY-st.y;if(Math.abs(dx)+Math.abs(dy)>4)st.moved=true;
    if(st.box){UI.box={x0:st.x,y0:st.y,x1:e.offsetX,y1:e.offsetY};UI.dirty=true}else if(st.moved){UI.tx=st.tx+dx;UI.ty=st.ty+dy;UI.dirty=true}});
  cv.addEventListener('pointerup',e=>{if(!st)return;const s=st;st=null;
    if(s.box&&UI.box){const b=UI.box;UI.box=null;const x0=Math.min(b.x0,b.x1),x1=Math.max(b.x0,b.x1),y0=Math.min(b.y0,b.y1),y1=Math.max(b.y0,b.y1);
      UI.units=[];for(const c of UI.counters)if(c.t===S.player&&c.x+c.w/2>=x0&&c.x+c.w/2<=x1&&c.y>=y0&&c.y<=y1)UI.units.push(...c.us);UI.fleet=null;UI.dirty=true;renderSel();return}
    if(!s.moved)leftClick(e.offsetX,e.offsetY,e.shiftKey)});
  cv.addEventListener('contextmenu',e=>{e.preventDefault();rightClick(e.offsetX,e.offsetY,e.shiftKey)});
  // 勝算預估:選了師團後,滑鼠移到交戰國的省份上,顯示預估戰力比與可上場師數
  cv.addEventListener('pointermove',e=>{if(st)return;const now=performance.now();if(now-(UI._pvT||0)<120)return;UI._pvT=now;
    const tip=attackTip();const us=UI.units.filter(u=>u.tag===S.player&&!u.sea);if(!UI.started||UI.fleet||UI.planArmy!=null){tip.hidden=true;return}
    const r=regionAt(e.offsetX,e.offsetY);
    /* 滑鼠在合併的牌子、小圓點或「駐」字上:列出各國師數(選了師團、指著交戰國時仍顯示進攻預估) */
    {const mx=e.offsetX,my=e.offsetY,c=UI.counters.find(c=>(c.us._by||c.us._sm)&&mx>=c.x&&mx<=c.x+c.w&&my>=c.y&&my<=c.y+c.h);
      if(c&&!(us.length&&r>=0&&r<NL&&atWar(S.player,S.prov[r].c))){UI._pvR=null;const by=c.us._by||[[c.t,c.us.length]];const k=sideKey(c.t);
        tip.innerHTML=`<b>${esc(pname(c.p))}的${k==='0'?(c.us._sm==='gar'?'駐守部隊':'我軍'):k==='1'?'盟軍':k==='2'?'敵軍':'部隊'}</b>\n${by.map(([t,n])=>`${esc(nm(t))} ${n} 個師`).join('、')}\n<span class="mut">放大地圖會分開顯示</span>`;
        tip.style.borderColor=k==='1'?'#5a7fc0':k==='2'?'#a0503c':'#555';const b=cv.getBoundingClientRect();tip.style.left=Math.min(b.left+mx+16,innerWidth-330)+'px';tip.style.top=Math.min(b.top+my+16,innerHeight-140)+'px';tip.hidden=false;return}}
    /* 滑鼠移到省份或海域上:顯示名稱、控制國(和勝利點) */const nameTip=()=>{if(r<0){tip.hidden=true;return}UI._pvR=null;
      if(r>=NL){const z=SEA(r);if(!z){tip.hidden=true;return}tip.innerHTML=`<b>${esc(z.name)}</b>${seaAirTip(r)}${seaFleetTip(r)}${(L=>L.length?`<div class="small" style="color:#e8a07a">${esc(straitTxt(S.player,L))}</div>`:'')(straitShut(S.player).filter(T=>r===T.a||r===T.b))}`}else{const q=S.prov[r];tip.innerHTML=`<b>${esc(pname(r))}</b> <span class="mut">${q.c?esc(nm(q.c)):''}${PV[r]?` · 勝利點 ${PV[r]}`:''}${q.o&&q.o!==q.c?` · 原屬${esc(nm(q.o))}`:''}</span>${UI.emp&&UI.emp.has(r)?`\n<span style="color:#a5e39a">空城:守軍只有 ${UI.emp.get(r)} 個師</span>`:''}`}tip.style.borderColor='#555';place()};
    const place=()=>{const b=cv.getBoundingClientRect();tip.hidden=false;/* 先顯示才量得到高度:進攻的提示有十幾行,指著畫面下方時整個往上移,不會被切掉 */tip.style.left=Math.min(b.left+e.offsetX+16,innerWidth-330)+'px';tip.style.top=Math.max(8,Math.min(b.top+e.offsetY+16,innerHeight-Math.max(140,(tip.offsetHeight||0)+8)))+'px'};
    /* 空降模式:下令前先顯示派得出幾個師、勝算多少 */
    if(UI.para&&us.length&&r>=0&&r<NL){UI._pvR=null;const q=paraPlan(us,r);tip.innerHTML=`<b>空降${esc(pname(r))}</b>\n`+esc(q.ok.length?`可以出動 ${q.ok.length} / ${us.length} 師(那裡能出動的運輸機 ${q.trp} 架,每師要 ${PARA_TR} 架)。\n${q.v.nD?paraTxt(q.v):'目前沒有守軍,可以直接佔領。'}\n${landSupTxt(S.player,r).replace('登陸後','落地後')}${q.err?'\n其他師不能出動:'+q.err:''}`:'不能空降:'+q.err);tip.style.borderColor=!q.ok.length||q.x!=null&&q.x<1||!landSup(S.player,r).ok?'#a0503c':q.x!=null&&q.x<1.3?'#8a7a44':'#6a8a5a';place();return}
    // 盟軍師團的國籍:滑鼠移到有盟軍(非本國)部隊的省份上,列出各國師數
    if(r>=0&&r<NL&&(!us.length||!atWar(S.player,S.prov[r].c))){const cnt={};for(const u of S.at[r]||[])if(u.tag!==S.player&&allied(S.player,u.tag))cnt[u.tag]=(cnt[u.tag]||0)+1;
      const ks=Object.keys(cnt);if(!ks.length){nameTip();return}UI._pvR=null;
      tip.innerHTML=`<b>${esc(pname(r))}的盟軍</b>\n`+ks.sort((a,b)=>cnt[b]-cnt[a]).map(t=>`${esc(nm(t))} ${cnt[t]} 個師`).join('、');tip.style.borderColor='#5a7fc0';place();return}
    if(!us.length||r<0||r>=NL||!atWar(S.player,S.prov[r].c)){nameTip();return}
    if(UI._pvR!==r||UI._pvD!==S.day||UI._pvN!==us.length){UI._pvR=r;UI._pvD=S.day;UI._pvN=us.length;const v=attackPreview(S.player,us,r),od=S.exp?[crOrderTxt(us,r,undefined,true),pjTxt(us,r)].filter(Boolean).join('\n'):'';
      tip.innerHTML=(v?`<b>進攻${esc(pname(r))}</b>\n`+esc(previewTxt(v)):`<b>${esc(pname(r))}</b>\n目前沒有敵軍,可以直接佔領`)+(od?'\n'+esc(od):'');tip.style.borderColor=!v?'#6a8a5a':v.r>=1?'#6a8a5a':v.r>=.6?'#8a7a44':'#a0503c'}
    place()});
  cv.addEventListener('pointerleave',()=>{attackTip().hidden=true});
  cv.addEventListener('wheel',e=>{e.preventDefault();zoomAt(e.offsetX,e.offsetY,Math.exp(-e.deltaY*.0015))},{passive:false});
  $('zfind').onclick=()=>movePicker(true);
  $('zin').onclick=()=>{const r=cv.getBoundingClientRect();zoomAt(r.width/2,r.height/2,1.35)};
  $('zout').onclick=()=>{const r=cv.getBoundingClientRect();zoomAt(r.width/2,r.height/2,1/1.35)};
  addEventListener('change',e=>{if(e.target&&e.target.type==='checkbox')e.target.blur()},true);
  addEventListener('keydown',e=>{if(e.code==='Space'&&UI.started&&e.target.matches&&e.target.matches('input[type=number]')){e.preventDefault();e.target.blur();/* 數字欄用不到空白鍵:先套用數字,再照常暫停或繼續 */setSpeed(S.speed?0:(UI.lastSpd||2));return}
    if(e.target.closest&&e.target.closest('textarea,input:not([type=checkbox])'))return;
    if(e.key==='Escape'&&$('apm')&&!$('apm').hidden){e.preventDefault();$('apm').hidden=true;return}/* Esc 關掉自動暫停選單 */
    if(e.key==='Escape'){const m=$('modal');const c=m&&!m.hidden&&m.querySelector('[data-close]');if(c){e.preventDefault();c.click();return}}
    if(!UI.started)return;
    if(e.code==='KeyF'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!UI.evOpen&&!document.getElementById('mvpk')){e.preventDefault();movePicker(true);return}
    if(e.code==='Space'){e.preventDefault();setSpeed(S.speed?0:(UI.lastSpd||2))}
    else if(/^Digit[1-5]$/.test(e.code))setSpeed(+e.code.slice(5));
    else if(e.key==='Escape'){if(UI.planArmy!=null){if(UI.spo&&UI.spo.pick)UI.spo=null;UI.planArmy=null;planHint();renderPane(true)}UI.units=[];UI.fleet=null;UI.prov=-1;renderSel();renderPinfo();UI.dirty=true}});
}
function zoomAt(x,y,f){const k2=clamp(UI.k*f,Math.max(.12,cv.height/dpr/MAP.H),7);const[mx,my]=toM(x,y);UI.k=k2;UI.tx=x-mx*k2;UI.ty=y-my*k2;UI.dirty=true}
function leftClick(x,y,shift){
  for(const c of UI.counters){if(x>=c.x&&x<=c.x+c.w&&y>=c.y&&y<=c.y+c.h){
    if(c.t===S.player&&UI.started){if(shift)UI.units=[...new Set([...UI.units,...c.us])];else UI.units=c.us.slice();UI.fleet=null;UI.prov=-1;renderSel();renderPinfo();UI.dirty=true;return}
    UI.prov=c.p;renderPinfo();UI.dirty=true;return}}
  for(const h of UI.battleHits||[]){if(Math.hypot(x-h.x,y-h.y)<=12){UI.prov=h.E;renderPinfo();UI.dirty=true;return}}
  for(const h of UI.fleetHits){if(x>=h.x&&x<=h.x+h.w&&y>=h.y&&y<=h.y+h.h){if(h.f.tag===S.player&&UI.started){UI.fleet=h.f;UI.units=[];renderSel();UI.dirty=true;return}}}
  /* 點海上的運兵船:選取船上的師,可以改目的地 */if(UI.started)for(const h of UI.boatHits||[]){if(Math.abs(x-h.x)<=13&&Math.abs(y-h.y)<=9){const L=h.us.filter(u=>u.sea);if(!L.length)continue;UI.units=shift?[...new Set([...UI.units,...L])]:L;UI.fleet=null;UI.prov=-1;renderSel();renderPinfo();UI.dirty=true;return}}
  const r=regionAt(x,y);
  if(!UI.started){if(r>=0&&r<NL){UI.pick=S.prov[r].c;renderStart();{const ch=document.querySelector('#start .chosen');if(ch)ch.scrollIntoView({block:'nearest',behavior:'smooth'})}UI.prov=r;UI.dirty=true}return}
  if(!shift){UI.units=[];UI.fleet=null}
  UI.prov=r<NL?r:-1;renderSel();renderPinfo();UI.dirty=true;
  if(r>=0&&(UI.tab==='air'||UI.mode==='air')){const z=r<NL?PAZ[r]:SAZ[r-NL];if(z>=0){UI.az=z;UI.tab='air';renderPane(true)}}
  if(r>=0&&r<NL&&UI.tab==='dip'){UI.dipSel=S.prov[r].c;renderPane(true)}}
// keep:按住 Shift 下令時保留選取(方便連續下令);否則下令成功後自動取消選取
function rightClick(x,y,keep){if(!UI.started)return;orderRegion(regionAt(x,y),keep)}
// 對選取的部隊或艦隊下令前往區域 r(右鍵與「移動到…」共用)
function orderRegion(r,keep){if(!UI.started)return;
  if(UI.planArmy!=null&&!UI.units.length&&!UI.fleet&&(r<0||r>=NL)){toast('正在選擇進攻目標:請右鍵點交戰國控制的陸地省份,或按 Esc 取消。','warn');return}if(r<0){if(UI.units.length||UI.fleet)toast('這裡無法前往:請右鍵點在省份(或海域)範圍內。','warn');return}
  if(r>=NL&&UI.units.length&&!UI.fleet&&!UI.para){toast('陸軍不能直接開進海域:請右鍵點目標沿海省份,會自動安排海運或登陸。','warn');return}
  if(UI.fleet){let z=r>=NL?r:P[r].s[0];if(z==null){toast('那裡不靠海。','warn');return}const so=straitOn(UI.fleet.tag,[UI.fleet.z],[z]);/* 玩家自己下令:不再自動去找主力艦隊 */if(UI.fleet.join||UI.fleet.jw){UI.fleet.join=null;delete UI.fleet.jw;delete UI.fleet.jb}if(!orderFleet(UI.fleet,z))toast('艦隊無法抵達該海域。'+straitTxt(UI.fleet.tag,so),'warn');else{if(so.length)toast(`${straitTxt(UI.fleet.tag,so)}艦隊改走別的航線(${UI.fleet.path.length} 片海域)。`,'warn');if(!keep){UI.fleet=null;renderSel()}}UI.dirty=true;return}
  if(UI.planArmy!=null&&r<NL){const N=N_(S.player);const A=(N.armies||[]).find(a=>a.id===UI.planArmy);if(!A){UI.planArmy=null;planHint();return}
    if(A)setArmyTarget(N,A,r);return}
  paraChk();if(UI.para&&UI.units.length&&r<NL){const fly=()=>{UI.para=false;let ok=0,err='';const go=[];for(const u of UI.units){const e=orderPara(u,r);if(e===true){ok++;go.push(u)}else err=e}if(ok){toast(`${ok} 個師團開始空降${pname(r)}。`,'good');const v=invPow(S.player,go,r);if(v.nD)toast('空降預估:'+paraTxt(v),v.ap<=v.dp*.8*1.3?'warn':'good');{const ls=landSup(S.player,r);if(!ls.ok)toast(landSupTxt(S.player,r).replace('登陸後','落地後'),'warn')}if(err)toast(`${UI.units.length-ok} 個師沒有出發:${err}`,'warn');if(!keep)UI.units=[]}else toast(err,'warn');UI.dirty=true;renderSel();};
    /* 預估不夠:起飛前再問一次(失敗會兵力減半、組織度歸零) */const q=paraPlan(UI.units,r);if(q.x!=null&&q.x<1){const us=UI.units.slice();askYes(`空降${pname(r)}的戰力不夠。\n${paraTxt(q.v)}\n\n還是要出發嗎?`,'照樣出發','先不要').then(y=>{if(!y)return;UI.units=us.filter(u=>S.units.includes(u));if(UI.units.length)fly()})}else fly();return}
  /* 海上的師:改目的地(今天才下令、還沒出港的,取消後照一般命令重下) */if(UI.units.length&&r<NL){for(const u of UI.units)if(u.sea&&u.sea.d0===S.day)seaCancel(u);const at=UI.units.filter(u=>u.sea);if(at.length){let ok=0,d=0,err='',bad=null;for(const u of at){const e=seaDivert(u,r,'pl');if(e===true){ok++;d=Math.max(d,u.sea.days);if(u.sea.danger)bad=u.sea.route}else err=e}
      if(ok){const m=`${ok} 個在海上的師改往${pname(r)},約 ${d} 天後抵達。`;log(m,'','mil');toast(m+(bad?`注意:航線會被敵艦威脅,${routeWorstTxt(S.player,bad)}`:''),bad?'warn':'good')}if(err)toast(`${at.length-ok} 個在海上的師沒有改變航向:${err}`,'warn');
      if(ok&&!keep)UI.units=UI.units.filter(u=>!u.sea);UI.dirty=true;renderSel();if(!UI.units.some(u=>!u.sea))return}}
  if(UI.units.length&&r<NL){const us=UI.units.slice(),go=opt=>{UI.units=us.filter(u=>S.units.includes(u));orderGo(r,keep,opt)};const sc=seaChoice(us,r);
    if(sc&&sc.noCtl==null){const t=sc.thru.slice(0,3).map(pname).join('、')+(sc.thru.length>3?' 等':'');askPick(`進攻${pname(r)}:要怎麼去?\n\n・走陸路:約 ${sc.ld} 天(不含戰鬥),要先打過${t}。\n・經海路登陸:約 ${sc.sd} 天,直接在${pname(r)}上岸,登陸時攻擊力打折,途中需要艦隊護航。${(x=>x?'\n\n經海路:'+x.t:'')(landPlan(us,r,{sea:true}))}`,['走陸路','經海路登陸']).then(k=>{if(k<0)return;go(k===1?{sea:true}:null)});return}
    /* 只能從海上登陸敵方省份:出發前先問,並顯示勝算 */const lp=landPlan(us,r,null);if(lp){askYes(`登陸${pname(r)}:${lp.n} 個師經海路進攻,約 ${lp.d} 天後上岸。\n\n${lp.t}${lp.n<us.length?`\n\n另外 ${us.length-lp.n} 個師走陸路,或不能出發。`:''}`,'出發登陸','取消').then(y=>{if(y)go(null)});return}
    go(null);if(sc)toast(`${pname(r)}也可以經海路登陸,但${SEA(sc.noCtl).name}的制海權不足(${seaCtlTxt(S.player,sc.noCtl)}),這次走陸路。`,'')}}
/* 這次下令會有哪些師經海路登陸敵方省份;沒有就回傳 null。判斷和 orderUnits、orderSea 相同 */
function landPlan(us,r,opt){if(!P[r].s.length||!atWar(S.player,S.prov[r].c))return null;const go=[];let d=0,bad=null,rt0=null;
  for(const u of us){if(u.sea||u.tag!==S.player||u.p===r||!P[u.p].s.length||NB[u.p].includes(r))continue;if(!(opt&&opt.sea)&&findPath(u.tag,u.p,r,u.type))continue;const rt=seaRoute(u.p,r,u.tag);if(!rt)continue;
    const c=seaControl(u.tag,rt[rt.length-1]);if(c.mine<=0||c.mine<c.en)continue;go.push(u);d=Math.max(d,Math.round(6+rt.length*1.4));if(!bad&&!convoyOld()&&routeThreat(u.tag,rt)>0)bad=rt;if(!rt0||rt.length>rt0.length)rt0=rt}
  if(!go.length)return null;const v=invPow(S.player,go,r),x=v.ap/Math.max(1,v.dp*.8);
  const ls=landSup(S.player,r);return{n:go.length,d,x:v.nD?x:null,sup:ls.ok,t:(v.nD?`守軍 ${v.nD} 師。登陸戰力約為需要的 ${x.toFixed(2)} 倍:${x<1?'不夠,照目前的守軍會失敗(兵力減半、組織度歸零)':x<1.3?'勉強夠,守軍增援就會失敗':'足夠'}。`:'目前沒有守軍,抵達時還是沒有就直接上岸。')+`這是現在的守軍,約 ${d} 天後抵達時可能已經增加。`+`\n上岸成功後,組織度會少 ${Math.round(landOrg(S.player)*100)}%。`+'\n'+landSupTxt(S.player,r)+(bad?`\n航線會被敵艦威脅,${routeWorstTxt(S.player,bad)}。照現在的情況,途中大約損失 ${Math.round(routeLoss(S.player,bad)*100)}% 的兵力${routeBack(S.player,bad)?',而且會被迫折返':''}`:(e=>e?'\n'+e:'')(noEscTxt(S.player,rt0)))}}
window.landPlan=landPlan;window.orderGo=orderGo;window.idleRear=idleRear;window.idleKeep=idleKeep;/* 測試用 */
/* 不是登陸的海運(登陸前已經問過):航線上敵艦比我方強(抵達時會有損失)就在出港前先問;取消就留在原本的港口。內陸目的地先海運到別的港口,一樣會問 */
function convoyAsk(us,r){const L=us.filter(u=>u.sea&&!u.sea.inv&&!u.sea.para&&(u.sea.dst===r||u.sea.then===r)&&u.sea.d0===S.day&&routeThreat(S.player,u.sea.route)>0);if(!L.length)return;L.sort((a,b)=>routeLoss(S.player,b.sea.route)-routeLoss(S.player,a.sea.route));const rt=L[0].sea.route,ls=Math.max(...L.map(u=>routeLoss(S.player,u.sea.route)));
  askYes(`${L.length} 個師要經海路前往${pname(r)},但航線上有比護航更強的敵艦。\n\n照現在的情況,抵達時大約會損失 ${Math.round(ls*100)}% 的兵力。${routeWorstTxt(S.player,rt)}。\n損失依抵達那天的艦隊計算,先派水面艦護航可以減少。`,'照樣出發','先不要出發').then(y=>{if(y)return;const cx=[];for(const u of L)if(u.sea){const q=seaGoal(u);if(seaCancel(u))cx.push(q)}seaCxLog(cx);toast(`${L.length} 個師留在原本的港口。`,'');UI.dirty=true;renderSel()})}
function orderGo(r,keep,opt){const cv=UI.units.filter(u=>u.cv);if(cv.length&&!(opt&&opt.cvk)){askYes(`選取的師裡有 ${cv.length} 個正在改編。要取消改編、讓它們移動嗎?\n已經補的裝備會退回倉庫,做過的天數不保留。`,'取消改編並移動','繼續改編').then(y=>{if(y){for(const u of cv)cvCancel(N_(S.player),u)}else UI.units=UI.units.filter(u=>!u.cv);if(UI.units.length)orderGo(r,keep,Object.assign({},opt,{cvk:1}));UI.dirty=true;renderSel()});return}
  if(opt&&opt.cvk){opt=Object.assign({},opt);delete opt.cvk;if(!Object.keys(opt).length)opt=undefined}const res=orderUnits(UI.units,r,opt||undefined);markManual(UI.units.filter(u=>!(res.bad||[]).includes(u)));if(!res.ok)toast(res.fail||`選取的師團無法前往${pname(r)}。`,'warn');else{orderFeedback(UI.units,r,res);convoyAsk(UI.units,r);{const m=portLeave(UI.units,r);if(m){toast(m,'warn');log(m,'warn')}}if(res.fail){const b=res.bad||[];const where=[...new Set(b.map(u=>pname(u.p)))].slice(0,3).join('、');toast(`${b.length} 個師團無法前往${where?'(位於'+where+')':''}:${res.fail} 這些師團仍保持選取。`,'warn');if(b.length)UI.units=b.slice()}else if(!keep)UI.units=[]}UI.dirty=true;renderSel()}
// 手動下令的集團軍師團:記下當時的前線與目標,集團軍不再把它拉回,直到玩家交還
function markManual(us){const N=N_(S.player);markManual._og=0;for(const u of us){if(u.tag!==S.player||!u.path.length&&u.att==null)continue;if(u.spA!=null)spoFree(N,u,true);/* 玩家另外下令:退出集中攻勢 */kpDrop(u);const A=u.army!=null?(N.armies||[]).find(a=>a.id===u.army):null;/* 自動防禦派去佔領區駐守的師:玩家另外下令就解除這項守備任務,否則抵達後會被送回原守備省份 */if(u.og!=null){u.og=null;u.ogk=null;u.gar=false;markManual._og=(markManual._og||0)+1}u.man=true;u.manK=A?(A.front?(A.front.tgt||'')+(A.front.border?'b':''):'-')+'|'+A.obj:null;{const d=u.att!=null?u.att:u.path[u.path.length-1];u.mDst=d!=null?d:null;/* 玩家命令的目的地:抵達前,自動編組、集團軍換前線或目標都不會改派 */u.manAtk=d!=null&&d<NL&&atWar(S.player,S.prov[d].c)?d:null/* 手動進攻:打完自動交還 */}}if(markManual._og){const fr=occGuardPool(N).filter(u=>u.type==='inf'&&u.og==null).length;log(`${markManual._og} 個原本派去佔領區或港口駐守的師改聽你的命令,守備任務已解除。`+(N.autoDef?(fr?`自動防禦會從可調的師(預備隊、未編組的師、沒有前線的集團軍、前線補給已滿而在後方待命的師,目前 ${fr} 個步兵師)另派。`:'目前沒有可調的師(自動防禦只從預備隊、未編組的師、沒有前線的集團軍、前線補給已滿而在後方待命的師調兵),那裡暫時會沒有守軍;要補上請把一些師移出集團軍或設成預備隊。'):'沒有開「持續自動防禦」,不會自動另派。'),'','mil')}}
// 下令成功的回饋:提示訊息 + 目標省份閃爍標記
function orderFeedback(us,r,res){if(!res.ok)return;
  if(S.exp&&friendly(S.player,r)){const c=provCap(r);let n=0;for(const u of S.units){if(u.sea||!(u.tag===S.player||withus(S.player,u.tag)))continue;const d=u.path.length?u.path[u.path.length-1]:u.p;if(d===r)n++}if(n>c){let na=0;for(const u of S.units){if(u.sea||u.tag===S.player||!withus(S.player,u.tag))continue;const d=u.path.length?u.path[u.path.length-1]:u.p;if(d===r)na++}toast(`${pname(r)}的補給上限是 ${c} 個師,抵達後會有 ${n} 個師${na?`(其中盟軍 ${na} 師,我們調不動)`:''}(超出時全省部隊的組織度恢復變慢)。`,'warn')}}
  const sea=us.filter(u=>u.sea&&u.sea.dst===r),land=res.ok-sea.length,enemy=atWar(S.player,S.prov[r].c);
  const wr=[],rw=[];/* rw:路線提醒,排在最前面 */
  /* 目的地在盟友的土地上,旁邊就是我國的敵人,但盟友沒有參戰:下令時就說不能從那裡進攻 */
  if(friendly(S.player,r)&&S.prov[r].c!==S.player){const en=[...new Set(NB[r].filter(q=>q<NL&&atWar(S.player,S.prov[q].c)&&!canStrike(S.player,r,q)).map(q=>nm(S.prov[q].c)))];if(en.length)rw.push(`${nm(S.prov[r].c)}沒有和${en.slice(0,2).join('、')}交戰,部隊到了${pname(r)}也不能從那裡進攻`)}
  {const x=siegeTxt(S.player,r);if(x)wr.push(x)}
  let m=`${res.ok} 個師團${enemy?'進攻':'前往'}${pname(r)}`;
  if(sea.length){const sk=sea.map(u=>straitRisk(S.player,u.sea.route)).join('');if(sk)wr.push(sk);const d=Math.max(...sea.map(u=>u.sea.days));m+=sea.length===res.ok?`,經海路${sea[0].sea.inv?'登陸':'運輸'},約 ${d} 天`:`(其中 ${sea.length} 個經海路,約 ${d} 天)`;if(us._wait)m+=`(${us._wait.n} 個師從 ${us._wait.ports} 個港口出發,會等齊後同一天一起登陸)`;if(sea.some(u=>u.sea.auto))m+=sea.some(u=>u.sea.auto==='thru')?'(陸路要穿過敵區或中立國,自動改走海路)':'(陸路比海路慢一倍以上,自動改走海路)';if(sea.some(u=>u.sea.danger))m+='。注意:航線會被敵艦威脅,'+routeWorstTxt(S.player,sea.find(u=>u.sea.danger).sea.route);
    if(sea.some(u=>u.sea.inv)&&enemy){const v=invPow(S.player,sea.filter(u=>u.sea.inv),r);if(v.nD){const x=v.ap/Math.max(1,v.dp*.8);wr.push(`登陸預估:登陸戰力 ${Math.round(v.ap)}(登陸時攻擊力打折),守軍 ${v.nD} 師、防禦 ${Math.round(v.dp)}。登陸戰力要超過守軍的 0.8 倍才能成功,目前約為需要的 ${x.toFixed(2)} 倍${x<1?'(不夠:登陸失敗會兵力減半、組織度歸零)':x<1.3?'(勉強,守軍增援就會失敗)':''}。這是現在的守軍,抵達時可能已經增加。航行途中被敵艦攻擊還會再損失兵力。`)}else wr.push(`登陸預估:${pname(r)}目前沒有守軍,抵達時沒有守軍就直接登陸成功。`);wr.push(landSupTxt(S.player,r))}}
  else if(land){const L=us.filter(u=>!u.sea).map(u=>u.path.length);const mx=Math.max(0,...L);if(mx)m+=`,最遠的需走 ${mx} 個省份`;if(us._via&&us._via.size){m+=`(已避開敵方控制的${[...us._via.keys()].slice(0,2).map(pname).join('、')},改走我方控制的路線)`;us._via=null}}
  if(us._emk)m+=`。沒有陸路可到:${Object.entries(us._emk).map(([p,n])=>`${n} 個師先走到${pname(+p)}`).join('、')},到港口後自動上船`;
  // 多批部隊抵達時間不同:先到的會單獨開打
  if(enemy){const eta=u=>{if(u.sea&&u.sea.dst===r)return u.sea.days;const e=crEta(u,r);if(e!=null)return e;/* 和「約幾天後開打」同一套算法 */let d=0,a=u.p;for(const b of u.path){if(b===r)break;d+=travelDays(a,b,u.type,UT(u).spd)-(a===u.p?u.prog||0:0);a=b}return Math.max(0,Math.round(d))};
    const all=S.units.filter(u=>u.tag===S.player&&(u.sea?u.sea.dst===r:(u.att===r||u.path.includes(r)||NB[u.p].includes(r)&&us.includes(u))));
    if(all.length>1){const L=all.map(eta).sort((a,b)=>a-b);const first=L[0],late=L.filter(x=>x-first>=3);if(late.length){const nF=L.length-late.length;
      wr.push(`抵達時間不同:${nF} 個師約 ${first} 天後先到、會先開打,另外 ${late.length} 個師要再晚 ${late[0]===late[late.length-1]?late[0]-first:`${late[0]-first}~${late[late.length-1]-first}`} 天。先到的部隊會單獨作戰,可以晚一點再讓先到的部隊出發。`)}}}
  // 調走後會沒有守軍的重要省份(勝利點 3 以上、首都,或沿海的灘頭):旁邊有敵軍時警告
  {const N=N_(S.player);const out=new Map();for(const u of us)if(!u.sea&&u.path.length&&u.path[0]!==u.p)out.set(u.p,(out.get(u.p)||0)+1);const bad=[];
    for(const[p,n]of out){if(!friendly(S.player,p))continue;const stay=(S.at[p]||[]).filter(x=>!x.sea&&(x.tag===S.player||withus(S.player,x.tag))&&!us.includes(x)).length;if(stay)continue;
      if(!(PV[p]>=3||p===N.capital||P[p].s.length&&P[p].tag!==S.player))continue;let en=0;for(const q of NB[p])if(q<NL)for(const x of S.at[q]||[])if(!x.sea&&atWar(S.player,x.tag))en++;const enC=NB[p].some(q=>q<NL&&atWar(S.player,S.prov[q].c));if(!en&&!enC)continue;bad.push(`${pname(p)}${en?`(旁邊有敵軍 ${en} 師)`:'(和敵方領土相鄰)'}`)}
    if(bad.length)wr.push(`調走後沒有守軍:${bad.slice(0,3).join('、')}${bad.length>3?' 等':''}。敵軍可以直接開進來佔領;想守住請至少留 1 個師(下次可以先按選取列的「留下守軍」)。`)}
  // 路線途中要先打下的敵方省份:部隊會在那裡先開打,勝算另外算
  {const mid=new Map();for(const u of us){if(u.sea||!u.path.length)continue;for(const q of u.path){if(q===r)break;if(hostileAt(S.player,q)){if(!mid.has(q))mid.set(q,[]);mid.get(q).push(u);break}}}
    for(const[q,g]of[...mid].slice(0,2)){const nD=(S.at[q]||[]).filter(d=>!d.sea&&atWar(S.player,d.tag)).length;const v=S.exp?attackPreview(S.player,g,q):null;
      /* 手動「移動」(目的地是我方)途中遇到敵區不會開打,會繞路或停下(moveUnits,CAPT=oldman);手動「進攻」才會在途中先打。預告要和實際行為一致 */
      if(S.exp&&!enemy&&window.CAPT!=='oldman')rw.push(`路線經過敵區:${g.length} 個師的路線要經過${pname(q)}(${nm(S.prov[q].c)}控制,有敵軍 ${nD} 師)。移動命令不會自動進攻,走到那裡前會先找安全的繞路,找不到就停下回報。要打下${pname(q)}請另外對它下進攻命令${v?`(預估戰力比 ${v.r.toFixed(2)}${v.r<.9?',偏低':''})`:''}${seaAlt(g[0].p,r)}。`);
      else rw.push(`途中會先打仗:${g.length} 個師的路線要先經過${pname(q)}(${nm(S.prov[q].c)}控制,有敵軍 ${nD} 師),會在那裡先開打${v?`,那一仗的預估戰力比 ${v.r.toFixed(2)}${v.r<.9?'(偏低)':''}`:''}。上面的預估只算${pname(r)}。可以先打下${pname(q)},或把部隊移到港口改走海路。`)}
    if(mid.size>2)rw.push(`另有 ${mid.size-2} 處途中省份也要先打。`)}
  let pv=null;if(enemy&&S.exp){pv=attackPreview(S.player,us.filter(u=>!u.sea),r);if(pv){m+=`。預估戰力比 ${pv.r.toFixed(2)}${pv.r2!=null?`(只算省內守軍;旁邊 ${pv.reinf} 師敵軍增援時約 ${pv.r2.toFixed(2)})`:''},可上場 ${pv.nA} / ${pv.nAll} 師`;predNote(S.player,r,pv.r)}}
  /* 約幾天後開打、敵軍最快幾天能來增援(credit.js) */if(enemy&&S.exp){const o=us.filter(u=>!u.sea&&(u.att===r||u.path.includes(r))),x=crOrderTxt(o.length?o:us,r,o.length||!sea.length?undefined:Math.max(...sea.map(u=>u.sea.days)));if(x)m+='。'+x.replace(/。$/,'');const j=pjTxt(o.length?o:us,r);if(j)m+='。'+j.replace(/。$/,'')}
  if(pv&&pv.r<.6)wr.unshift(`勝算偏低:${previewTxt(pv).split('\n').slice(1).join(';')}`);wr.unshift(...rw);toast(m+'。',pv&&pv.r<.6?'warn':'good');if(wr.length)toast(wr.join('\n'),'warn');attackTip().hidden=true;UI.ping={p:r,t:performance.now(),enemy}}
function drawPing(){const g=UI.ping;if(!g)return;const a=(performance.now()-g.t)/1400;if(a>=1){UI.ping=null;return}
  const[x,y]=toS(P[g.p].x,P[g.p].y);ctx.strokeStyle=g.enemy?`rgba(235,90,60,${1-a})`:`rgba(255,241,194,${1-a})`;ctx.lineWidth=3;
  for(const o of[0,.35]){const b=(a+o)%1;ctx.beginPath();ctx.arc(x,y,8+b*26,0,7);ctx.stroke()}UI.dirty=true}

// ---------- 主迴圈 ----------
let last=performance.now(),acc=0;
/* 推進或畫面出錯時:暫停並告訴玩家,主迴圈繼續跑(原本整個迴圈停掉,日期不動、地圖不能移動,也沒有任何提示) */
function loopErr(e){console.error(e);acc=0;if(S)S.speed=0;const k=String(e&&e.message);if(UI._errK===k&&performance.now()-(UI._errT||0)<8000)return;UI._errK=k;UI._errT=performance.now();
  const at=(String(e&&e.stack||'').match(/js\/([\w./]+\.js)[^\s:]*:(\d+)/)||[]).slice(1).join(':');
  try{askYes(`遊戲在${S?dstr(S.day):''}出錯,已經自動暫停。\n\n錯誤訊息:${k}${at?`(${at})`:''}\n\n・可以先存檔、匯出檔案,連同這段訊息回報。\n・要繼續玩,建議讀取較早的自動存檔;直接按繼續可能會再停在同一天。`,'知道了','關閉')}catch(_){}
  }
function loop(now){try{loopBody(now)}catch(e){try{loopErr(e)}catch(_){}}requestAnimationFrame(loop)}
function loopBody(now){const dt=Math.min(.25,(now-last)/1000);last=now;
  if(UI.started&&S.speed&&!UI.evOpen&&!S.over){acc+=dt*SPEEDS[S.speed];let n=0;const t0=performance.now();/* 每幀最多花約 12 毫秒推進,電腦算不快時降速而不是卡住畫面 */const ff=S.speed===6;while(acc>=1&&n<(ff?60:4)&&S.speed&&!UI.evOpen&&(n===0||performance.now()-t0<(ff?45:12))){acc-=1;step();n++;UI.dirty=true}if(acc>2)acc=2;if(n)UI.tick=true}else acc=0;
  if(S&&S.conf&&S.conf.wait&&!UI.confOn&&UI.started)confOpen();/* 和會進行中(含讀檔) */
  pauseBadge();if(UI.dirty)draw();
  if(UI.tick&&(now-UI.lastPane>600||!S.speed||UI.evOpen)){/* 暫停或跳出事件時立刻更新,頂部日期才不會比日誌慢一天 */UI.tick=false;UI.lastPane=now;renderTop();if(!UI.down&&!(UI.paneHover&&now-(UI.paneT||0)<3000)){UI.paneLate=false;renderPane()}else UI.paneLate=true;renderSel(true);if(UI.prov>=0)renderPinfo()}
  /* 滑鼠停在面板上而略過的那一次要補畫:原本暫停後就不再重畫,上方顯示 50 點、按鈕還停在「點數不足」 */else if(UI.paneLate&&UI.started&&!UI.down&&!UI.paneDown&&!(UI.paneHover&&now-(UI.paneT||0)<3000)){UI.paneLate=false;renderPane()}}

// ---------- 介面框架 ----------
const TABS=[['overview','總覽'],['prod','生產'],['build','建造'],['res','研究'],['army','陸軍'],['air','空軍'],['navy','海軍'],['dip','外交']];
const MODES=[['pol','政治'],['rel','敵我'],['fac','陣營'],['ter','地形'],['sup','補給'],['ind','工業'],['res','資源'],['air','空域'],['wx','天氣'],['occ','抵抗'],['name','地名']];
function openTab(k){UI.scr=UI.scr||{};UI.scr[UI.tab]=$('pane').scrollTop;UI.tab=k;$('pane').innerHTML='';renderPane(true);$('pane').scrollTop=UI.scr[UI.tab]||0}
function buildChrome(){
  $('tabs').innerHTML=TABS.map(([k,n])=>`<button data-tab="${k}">${n}</button>`).join('');
  $('tabs').onclick=e=>{const b=e.target.closest('[data-tab]');if(b)openTab(b.dataset.tab)};
  try{UI.todoMin=!!localStorage.getItem('wf-tdmin')}catch(_){}
  $('todo').onclick=e=>{{const x=e.target.closest('[data-tdx]');if(x){const id=x.dataset.tdx;const N=N_(S.player);const it=todoItems(N).find(y=>todoSid(y)===id);const red=!it||todoRed(it);askPick(`忽略這項提醒多久?\n${it?'「'+it[1].slice(0,60)+'」\n':''}(之後再出現時只留一個小圖示。隨時可以從右邊的「已忽略」恢復。包圍、首都失守、投降等警報不受影響)`,['30 天','90 天','直到情況改變',...(red?[]:['這局不再提醒'])]).then(i=>{if(i<0)return;const sn=N.todoSn=N.todoSn||{};sn[id]={u:i===0?S.day+30:i===1?S.day+90:null,t:it?it[1].slice(0,60):''};if(i===3)sn[id].ev=1;renderTodo();
      const t=document.createElement('div');t.className='toast';t.textContent=`已忽略這項提醒(${['30 天','90 天','直到情況改變','這局不再提醒'][i]})。 `;const bt=document.createElement('button');bt.className='sm';bt.textContent='復原';bt.style.pointerEvents='auto';bt.onclick=()=>{const m=N_(S.player).todoSn;if(m)delete m[id];const q=N_(S.player).todoIc;if(q)delete q[id];renderTodo();t.remove()};t.appendChild(bt);toastBox(t,8000)});return}
    if(e.target.closest('[data-fwd]')){fleetPull((UI.fdList||[])[0]);return}
    if(e.target.closest('[data-idk]')){const n=idleKeep(N_(S.player));toast(`${n} 個師留在原地,不再提醒閒置。移動到別的省份後會重新提醒。`,'good');renderTodo();return}
    {const z=e.target.closest('[data-azu]');if(z){const N=N_(S.player),k=z.dataset.azu;if(N.airLock)delete N.airLock[k];if(N.airAuto)aiAir(N);toast(`${AZ[k].name}已交還自動部署,接下來幾週會逐步調飛機過去。`,'good');UI.dirty=true;renderPane(true);renderTodo();return}}
    if(e.target.closest('[data-tdc]')){UI.todoMin=!UI.todoMin;if(UI.todoMin){const N=N_(S.player),sn=N.todoSn||{};UI.todoSeen=todoItems(N).filter(todoRed).map(todoSid).filter(i=>!sn[i])}try{localStorage.setItem('wf-tdmin',UI.todoMin?'1':'')}catch(_){}renderTodo();return}
    if(e.target.closest('[data-tdr]')){todoMuted();return}
    if(e.target.closest('[data-tdm]')){UI.todoAll=!UI.todoAll;renderTodo();return}}
    const b=e.target.closest('[data-todo]');if(!b)return;const k=b.dataset.todo;if(k==='dec'){UI.tab='overview';UI.fold=UI.fold||{};UI.fold['決議']=false;renderPane(true);const e=document.getElementById('decH');if(e)e.scrollIntoView({block:'start'});return}if(k==='airz'){const lk=lockLow(N_(S.player))[0];if(!lk)return;UI.tab='air';UI.az=lk.z;const c=P[AZ[lk.z].c];centerOn(c.x,c.y,Math.max(UI.k,.9));UI.dirty=true;renderPane(true);return}if(k==='focus')showFocus();else if(k==='fdan'){const d=(UI.fdList||[])[0];if(!d)return;centerOn(SEA(d.z).x,SEA(d.z).y,UI.k);UI.fleet=d.fs[0];UI.units=[];renderSel();UI.dirty=true}else if(k==='over'){const g=UI.ovList||[];if(!g.length)return;UI.ovI=((UI.ovI||0)+1)%g.length;const p=g[UI.ovI];UI.prov=p;centerOn(P[p].x,P[p].y,Math.max(UI.k,1.3));renderPinfo();UI.dirty=true}else if(k==='weak'||k==='soon'){const g=(k==='soon'?UI.soonList:UI.weakList)||[];if(!g.length)return;UI.wkI=((UI.wkI||0)+1)%g.length;const p=g[UI.wkI];UI.prov=p;centerOn(P[p].x,P[p].y,Math.max(UI.k,1.3));renderPinfo();UI.dirty=true}else if(k==='empty'){const g=UI.emptyList||[];if(!g.length)return;UI.emI=((UI.emI||0)+1)%g.length;const p=g[UI.emI];UI.prov=p;centerOn(P[p].x,P[p].y,Math.max(UI.k,1.3));renderPinfo();UI.dirty=true}else if(k==='blk'){const g=UI.blkList||[];if(!g.length)return;UI.bkI=((UI.bkI||0)+1)%g.length;const p=g[UI.bkI];UI.prov=p;centerOn(P[p].x,P[p].y,Math.max(UI.k,1.3));renderPinfo();UI.dirty=true}else if(k==='emb'){const L=embStuck();if(!L.length)return;UI.emI=((UI.emI==null?-1:UI.emI)+1)%L.length;const x=L[UI.emI];UI.units=x.us;UI.fleet=null;UI.prov=-1;centerOn(P[x.p].x,P[x.p].y,Math.max(UI.k,1.3));renderSel();renderPinfo();UI.dirty=true}else if(k==='idle'){const g=UI.idleList||[];if(!g.length)return;UI.idI=((UI.idI||0)+1)%g.length;const p=g[UI.idI];UI.prov=p;centerOn(P[p].x,P[p].y,Math.max(UI.k,1.3));renderPinfo();UI.dirty=true}else if(k==='home'){const g=UI.homeList||[];if(!g.length)return;UI.hmI=((UI.hmI||0)+1)%g.length;const p=g[UI.hmI];UI.prov=p;centerOn(P[p].x,P[p].y,Math.max(UI.k,1.3));renderPinfo();UI.dirty=true}else if(k==='rear'){const g=UI.rearList||[];if(!g.length)return;UI.rrI=((UI.rrI||0)+1)%g.length;const p=g[UI.rrI];UI.prov=p;centerOn(P[p].x,P[p].y,Math.max(UI.k,1.3));renderPinfo();UI.dirty=true}else if(k==='gar'){const g=UI.garList||[];if(!g.length)return;UI.garI=((UI.garI||0)+1)%g.length;const p=g[UI.garI%g.length];UI.prov=p;centerOn(P[p].x,P[p].y,Math.max(UI.k,1.3));renderPinfo();UI.dirty=true}else{if(k==='dip'&&b.dataset.dip)UI.dipSel=b.dataset.dip;openTab(k)}};
  $('modes').innerHTML=MODES.map(([k,n])=>`<button data-m="${k}"${k==='name'?' title="只顯示省份和海域的名字,不顯示部隊,方便找地方;點省份同樣打開省份資訊"':''}>${n}</button>`).join('');
  $('modes').onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;UI.mode=b.dataset.m;UI.dirty=true;markModes();renderLegend()};markModes();
  $('spd').innerHTML=['❚❚','1','2','3','4','5','⏩'].map((s,i)=>`<button data-s="${i}" title="${i===6?'快轉:盡量快地推進,直到下一次自動暫停或事件(要停在哪些事情,可以在自動暫停設定裡勾選)':i?'速度 '+i:'暫停'}">${s}</button>`).join('');
  $('spd').onclick=e=>{const b=e.target.closest('[data-s]');if(b&&UI.started)setSpeed(+b.dataset.s)};
  // 自動暫停(存在瀏覽器;預設關閉)
  try{UI.ap=JSON.parse(localStorage.getItem('wf-ap')||'null')}catch(_){UI.ap=null}if(!UI.ap)UI.ap={focus:true,res:true};for(const k of['war','city','enc','gen','home','navb','inv','evhold','good','dec','ally','ord','world','opp','idle','mail','coup','route'])if(UI.ap[k]==null)UI.ap[k]=true;for(const k of['guer','navs'])if(UI.ap[k]==null)UI.ap[k]=false;/* 這幾類太頻繁,預設只寫進戰報、不暫停;決議冷卻對舊設定也關一次,之後照玩家勾選 */try{if(!localStorage.getItem('wf-ap2')){UI.ap.dec=false;localStorage.setItem('wf-ap2','1');localStorage.setItem('wf-ap',JSON.stringify(UI.ap))}}catch(_){UI.ap.dec=false}/* 預設開啟;新項目對舊設定也預設開啟 */
  for(const c of $('apm').querySelectorAll('[data-ap]')){c.checked=!!UI.ap[c.dataset.ap];c.onchange=()=>{UI.ap[c.dataset.ap]=c.checked;try{localStorage.setItem('wf-ap',JSON.stringify(UI.ap))}catch(_){};apLabel()}}
  $('apb').onclick=e=>{e.stopPropagation();$('apm').hidden=!$('apm').hidden};$('apm').onclick=e=>e.stopPropagation();document.addEventListener('click',()=>{$('apm').hidden=true});apLabel();
  $('saveb').onclick=()=>showSaves()/* 選國畫面也能開(只能載入) */;
  $('helpb').onclick=showHelp;$('verb').textContent='v'+VERSION;$('verb').onclick=showChanges;{const sv=$('startver');if(sv)sv.textContent='版本 v'+VERSION+' · 右上角版號按鈕可查看更新內容';}
  $('reportb').onclick=()=>{if(UI.started)showReport()};
  $('pane').addEventListener('pointerdown',()=>UI.down=true);addEventListener('pointerup',()=>setTimeout(()=>UI.down=false,50));
  $('pane').addEventListener('click',paneClick);
  $('conf').addEventListener('click',confClick);$('conf').addEventListener('input',confInput);$('conf').addEventListener('mouseover',confHover);$('conf').addEventListener('click',e=>{const L=e.target.closest('[data-lot]');if(!L||e.target.closest('button,input'))return;const c=S.conf;const ps=c&&c.lots[+L.dataset.lot].ps;if(ps&&ps.length)confFocus(ps)});
  // 空軍:直接輸入部署數量;閒置不夠時從其他空域調(由部署最多的空域開始)
  $('pane').addEventListener('change',e=>{const r=e.target.closest('[data-mz]');if(!r||!S.player)return;const N=N_(S.player),k=r.dataset.mz;N.mz=N.mz||{};if(r.value)N.mz[k]={z:r.value,lock:1};else delete N.mz[k];renderPane(true)});
  $('pane').addEventListener('change',e=>{const r=e.target.closest('[data-decsel]');if(!r||!S.player)return;UI.decSel=UI.decSel||{};UI.decSel[r.dataset.decsel]=r.value;renderPane(true)});
  $('pane').addEventListener('change',e=>{const r=e.target.closest('[data-aidv]');if(!r||!S.player)return;UI.aid=UI.aid||{};UI.aid[r.dataset.aidv]=r.value;if(r.tagName==='SELECT'||r.dataset.aidv==='n')renderPane(true)});
  $('pane').addEventListener('change',e=>{const r=e.target.closest('[data-joinmain]');if(!r||!S.player)return;N_(S.player).joinMain=r.checked;toast(r.checked?'新艦下水後會開往主力艦隊。':'新艦下水後留在下水海域。','good')});
  $('pane').addEventListener('change',e=>{const r=e.target.closest('[data-rally]');if(!r||!S.player)return;const N=N_(S.player);N.rally=r.value===''?null:+r.value;toast(N.rally==null?'新艦改回在母港下水。':`新艦將在${SEA(N.rally).name}下水。`,'good');renderPane(true)});
  $('pane').addEventListener('change',e=>{const el=e.target.closest('[data-lfn]');if(!el||!S.player)return;const N=N_(S.player);const l=lineByKey(N,el.dataset.lfn);if(!l)return;setLineF(N,l,+el.value);el.blur();renderPane(true)});
  $('pane').addEventListener('change',e=>{const el=e.target.closest('[data-lgen]');if(!el||!S.player)return;const N=N_(S.player);const l=lineByKey(N,el.dataset.lgen);if(!l)return;setLineGen(N,l,+el.value);toast(`產線改造${genLabel(l.eq,+el.value)},效率剩 ${Math.round(genKeep(N)*100)}%。`,'good');el.blur();renderPane(true)});
  $('pane').addEventListener('change',e=>{const el=e.target.closest('[data-wingn]');if(!el||!S.player)return;const N=N_(S.player);const z=UI.az;if(z==null)return;const k=el.dataset.wingn;const n=+el.value;
    /* 閒置的不夠、要從別的空域抽飛機:先說從哪裡抽幾架,再決定 */const T=wingTake(N,z,k,n);if(!T.length){wingSet(N,z,k,n);el.blur();return}if(UI._wAsk)return;UI._wAsk=true;
    askYes(`${AZ[z].name}要部署 ${Math.min(Math.max(0,Math.floor(n||0)),Math.floor(N.stock[k]||0))} 架${AIR_T[k].n},閒置的飛機不夠。\n\n會從這些空域抽走:\n${T.map(x=>`・${AZ[x[0]].name}:抽走 ${x[1]} 架,剩 ${x[2]} 架${N.airLock&&N.airLock[x[0]]?'(你鎖定的空域)':''}`).join('\n')}`,'抽調過來','先不要').then(y=>{UI._wAsk=false;if(y)wingSet(N,z,k,n);else renderPane(true)})});
  function wingTake(N,z,k,n){const w=(N.wing||{})[z]||{},cur=Math.floor(w[k]||0),total=Math.floor(N.stock[k]||0),want=Math.min(Math.max(0,Math.floor(n||0)),total),free=Math.max(0,Math.floor(total-deployed(N,k)+1e-6));let need=Math.ceil(want-cur-free);const R=[];if(need<=0)return R;
    for(const[zz,x]of Object.entries(N.wing||{}).filter(([zz,x])=>+zz!==+z&&(x[k]||0)>=1).sort((a,b)=>(b[1][k]||0)-(a[1][k]||0))){if(need<=0)break;const t=Math.min(need,Math.floor(x[k]));need-=t;R.push([zz,t,Math.floor(x[k])-t])}return R}
  window.wingTake=wingTake;
  function wingSet(N,z,k,n){let want=Math.max(0,Math.floor(n||0));const w=wingOf(N,z);const cur=Math.floor(w[k]||0);const total=Math.floor(N.stock[k]||0);want=Math.min(want,total);
    let free=Math.max(0,Math.floor(total-deployed(N,k)+1e-6));const moved=[];/* 一律用整數架數(飛機損失會留下小數,以前通知出現 956.0006… 這種數字) */
    if(want>cur+free){let need=Math.ceil(want-cur-free);const others=Object.entries(N.wing||{}).filter(([zz,x])=>+zz!==z&&(x[k]||0)>=1).sort((a,b)=>(b[1][k]||0)-(a[1][k]||0));
      for(const[zz,x]of others){if(need<=0)break;const t=Math.min(need,Math.floor(x[k]));x[k]-=t;need-=t;free+=t;moved.push(`${AZ[zz].name} ${t}`)}}
    w[k]=Math.min(want,cur+free);if(w[k]<want&&want-w[k]<1)w[k]=want;/* 小數誤差不該少派一架 */(N.airLock=N.airLock||{})[z]=true;clipWings(N);
    toast(`${AIR_T[k].n}:${AZ[z].name}部署 ${Math.floor(w[k])} 架${moved.length?`(從${moved.join('、')}調來)`:''}${w[k]<want?`;共有 ${total} 架,其他空域已部署 ${Math.max(0,total-Math.floor(w[k]))} 架,這裡最多 ${Math.floor(w[k])} 架`:''}。${N.airAuto?'這個空域已鎖定,自動部署不會再改動這裡;其他空域照常自動。':''}`,'good');renderPane(true);UI.dirty=true}
  window.wingSet=wingSet;
  $('pane').addEventListener('input',e=>{if(e.target.dataset&&e.target.dataset.trn){(UI.trainN=UI.trainN||{})[e.target.dataset.trn]=e.target.value;return}/* 訓練數量:輸入時記下(畫面重畫不會清掉) */if(e.target.id==='tplname'&&UI.ted){UI.ted.n=e.target.value.slice(0,16);return}/* 師團設計器:名稱一輸入就記下(按加減營會重畫畫面,原本只在儲存時讀取,輸入的名稱會被清掉) */if(e.target.id!=='dipq')return;UI.dipQ=e.target.value;const r=$('dipres');if(r)r.innerHTML=dipSearchHTML(UI.dipQ)});
  $('pane').addEventListener('keydown',e=>{if(e.target.id!=='dipq'||e.key!=='Enter')return;const L=dipMatches(UI.dipQ);if(L[0]){UI.dipSel=L[0].tag;UI.dipQ='';e.target.blur();renderPane(true);const p=N_(L[0].tag).capital;if(p!=null&&P[p])centerOn(P[p].x,P[p].y,Math.max(UI.k,.9))}});$('pinfo').addEventListener('click',paneClick);$('pane').addEventListener('pointerdown',()=>{UI.paneDown=true});$('pane').addEventListener('pointerenter',()=>{UI.paneHover=true});$('pane').addEventListener('pointerleave',()=>{UI.paneHover=false});/* 滑鼠在面板上時最多 3 秒重畫一次,按鈕不會一直被換掉 */addEventListener('pointerup',()=>setTimeout(()=>{UI.paneDown=false},60),true);addEventListener('pointercancel',()=>{UI.paneDown=false},true);$('selbar').addEventListener('click',paneClick);
}
function markModes(){for(const b of $('modes').children)b.classList.toggle('on',b.dataset.m===UI.mode)}
// 頂端按鈕寫出勾了幾類,滑鼠移上去列出開著與關著的類別(避免「開」被當成全部都會停)
const AP_NAMES={focus:'國策完成',res:'研究槽空出',war:'開戰',city:'城市失守',enc:'斷補給/包圍',home:'本土失守',gen:'將領',navb:'海戰',navs:'懸殊的小海戰',guer:'游擊隊切斷補給',inv:'敵軍登陸',good:'收復城市',dec:'決議冷卻',ally:'盟友投降或退出陣營',ord:'命令失效',world:'外交與世界大事',opp:'反擊機會',idle:'民用工廠閒置',mail:'各國來信',coup:'政變警告',route:'國策路線開關'};
function apLabel(){const ks=Object.keys(AP_NAMES);const on=ks.filter(k=>UI.ap&&UI.ap[k]);const b=$('apb');b.textContent=on.length?`自動暫停:${on.length}/${ks.length} 類`:'自動暫停:關';b.classList.toggle('ghost',!on.length);
  b.title=`開著:${on.map(k=>AP_NAMES[k]).join('、')||'無'}\n關著:${ks.filter(k=>!on.includes(k)).map(k=>AP_NAMES[k]).join('、')||'無'}\n點一下調整。`}
// 自動暫停的重要程度:戰鬥、失地、包圍優先;同時有好幾則時,頂部顯示最重要的,並寫出另有幾則
/* 傀儡國在名單裡註明宗主國,例如「盧森堡(德國傀儡)」 */function nmSub(t){const X=N_(t);return nm(t)+(X&&X.over&&alive(X.over)?`(${nm(X.over)}傀儡)`:'')}
const AP_PRI={guer:2,navs:2,idle:2,opp:3,navb:5,coup:5,enc:5,home:5,city:4,war:4,ally:4,ord:3,inv:3,good:2,gen:2,world:2,dec:1,focus:1,res:1,route:3};
function autoPauseHit(k,msg,modal,p){msg=dtS(msg);if(!UI.started||!UI.ap||!UI.ap[k])return;/* 研究完成:空槽沒補上時 30 天內只暫停一次,其餘只提示;補上了就重新算(game.js resRefill) */if(k==='res'&&!apOnce('res',30)){toastQ(msg,'');return}const pr=AP_PRI[k]||1;
  const L=UI.pauseList=(UI.pauseList||[]).filter(x=>x.msg!==msg);L.push({k,msg,p,pr});L.sort((a,b)=>b.pr-a.pr);UI.pauseWhy=L[0];UI._pb=null;if(S.player)renderTop();
  if(modal){if(S.speed)setSpeed(0);if(typeof showEvent==='function')showEvent(null,'自動暫停',msg,[['了解',()=>{}]]);return}
  // 已經有事件視窗開著:重要的暫停(海戰、包圍、失地)排到下一個視窗,不會被後面的事件蓋掉
  if(pr>=4&&UI.evOpen&&!$('modal').hidden&&UI.evq){const nd=NAV_K.has(k)?navPull(p):null;UI.evq.unshift({tag:null,title:'自動暫停',text:msg,opts:[['了解',()=>{}],...(nd&&nd.to!=null?[[`撤退到${SEA(nd.to).name}`,()=>{const d=navPull(p);if(d&&d.to!=null)fleetPullGo(d)}]]:[])],d0:S.day});evMore();return}
  const was=S.speed;if(was)setSpeed(0);if(was||pr>=4)toastQ(`自動暫停:${msg}`,'warn')}
window.autoPauseHit=autoPauseHit;
/* 各國來信(letters.js):開著時暫停並開視窗,關掉後只在側邊提示 */window.ltrShow=function(t,title,text,quiet/* 只在側邊提示,不暫停 */){if(!UI.started)return;if(!quiet&&UI.ap&&UI.ap.mail){if(S.speed)setSpeed(0);const q=mailBox()[mailBox().length-1];showEvent(t,title,text,[['收下',()=>{}]],q&&q.h===title&&text.startsWith(q.x)?{mail:q,html:''}:undefined)}else toastQ(text.split('\n')[0],'')};
// 遊戲內確認視窗(取代瀏覽器原生 confirm):回傳 Promise<boolean>;開著時遊戲暫停推進
// 多個選項的對話框:回傳選到的序號,取消回傳 -1
function askPick(msg,opts){return new Promise(res=>{const prev=UI.evOpen;UI.evOpen=true;
  const bg=document.createElement('div');bg.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:9999;display:flex;align-items:center;justify-content:center';
  bg.innerHTML=`<div role="dialog" aria-modal="true" style="background:#1e231b;border:1px solid #5a6450;border-radius:8px;padding:16px 18px;max-width:420px;box-shadow:0 8px 30px rgba(0,0,0,.5)"><p style="margin:0 0 14px;line-height:1.6;white-space:pre-line">${esc(msg)}</p><div class="btns" style="justify-content:flex-end">${opts.map((o,i)=>`<button data-pk="${i}">${esc(o)}</button>`).join('')}<button class="ghost" data-pk="-1">取消</button></div></div>`;
  const kd=e=>{if(e.key==='Escape'){e.preventDefault();done(-1)}};const done=v=>{UI.evOpen=prev;bg.remove();removeEventListener('keydown',kd,true);res(v)};
  bg.onclick=e=>{const b=e.target.closest('[data-pk]');if(b)done(+b.dataset.pk);else if(e.target===bg)done(-1)};addEventListener('keydown',kd,true);document.body.appendChild(bg)})}
function askYes(msg,yes='確定',no='取消',html){if(window.__autoYes)return Promise.resolve(true);return new Promise(res=>{const prev=UI.evOpen;UI.evOpen=true;
  const bg=document.createElement('div');bg.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.7);backdrop-filter:blur(1.5px);z-index:9999;display:flex;align-items:center;justify-content:center';
  bg.innerHTML=`<div role="dialog" aria-modal="true" style="background:#1e231b;border:1px solid #5a6450;border-radius:8px;padding:16px 18px;max-width:${html?'min(900px,94vw)':'420px'};max-height:90vh;overflow:auto;box-shadow:0 8px 30px rgba(0,0,0,.5)"><p style="margin:0 0 14px;line-height:1.6;white-space:pre-line">${esc(msg)}</p>${html||''}<div class="btns" style="justify-content:flex-end">${no?`<button class="ghost" data-yn="0">${esc(no)}</button>`:''}${yes?`<button class="pri" data-yn="1">${esc(yes)}</button>`:''}</div></div>`;
  const done=v=>{UI.evOpen=prev;bg.remove();removeEventListener('keydown',kd,true);res(v)};
  const kd=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();done(false)}else if(e.key==='Enter'){e.preventDefault();e.stopPropagation();done(true)}else if(e.key===' ')e.stopPropagation()};
  bg.onclick=e=>{const b=e.target.closest('[data-yn]');if(b){done(b.dataset.yn==='1');return}if(e.target===bg){/* 點到視窗外:不再默默當成取消(原本看起來像下面的按鈕壞了),提醒先回答這個視窗 */const d=bg.firstElementChild;if(d){d.style.borderColor='#e8c07a';d.style.boxShadow='0 0 0 3px rgba(232,192,122,.5),0 8px 30px rgba(0,0,0,.5)';if(!d.querySelector('.ynhint')){const t=document.createElement('p');t.className='ynhint small';t.style.cssText='margin:8px 0 0;color:#e8c07a';t.textContent=`請先按${[yes,no].filter(Boolean).map(x=>`「${x}」`).join('或')}${no?`(按 Esc 等於「${no}」)`:''},下面的畫面暫時不能操作。`;d.appendChild(t)}}}};
  addEventListener('keydown',kd,true);document.body.appendChild(bg);bg.querySelector('[data-yn]:last-child').focus()})}
window.askYes=askYes;
/* 改編視窗(規則在 cvt.js)。us=選取的師;從編制頁按的時候 us=null,先勾要改哪些編制的師 */
function cvDialog(us,to){const N=N_(S.player);const T0=Object.keys(N.tpl||{}).filter(k=>tplCanUse(N,N.tpl[k])),T=T0.filter(k=>!cvBar(N,null,k));const mine=us||S.units.filter(u=>u.tag===S.player&&!u.sea&&(UT(u),u.tp!==to&&!cvBar(N,u.tp,to)));if(!mine.length){toast('沒有可以改編的師。','warn');return}
  const page=!us,grp={};for(const u of mine){UT(u);(grp[u.tp]=grp[u.tp]||[]).push(u)}const pick=new Set();if(page&&tplStats(N,to).cat==='arm')for(const k in grp)if(tplStats(N,k).cat==='arm')pick.add(k);
  if(!to){const c=mine[0].type,same=T.filter(k=>!mine.every(u=>u.tp===k));to=same.find(k=>k==='arm'&&c==='arm')||same.find(k=>tplStats(N,k).cat===c)||same[0]}if(!to){toast('沒有別的編制可以改。先到編制頁設計一個。','warn');return}
  let max=null;const prev=UI.evOpen;UI.evOpen=true;const bg=document.createElement('div');bg.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.7);z-index:9999;display:flex;align-items:center;justify-content:center';
  const bt=b=>Object.entries(b).filter(x=>x[1]).map(([k,n])=>`${n} ${BAT[k].n}`).join('・'),src=()=>page?mine.filter(u=>pick.has(u.tp)):mine;let R=null;
  const draw=()=>{R=cvPlan(N,src(),to,max);const from=[...new Set(R.L.map(u=>u.tp))];const keys=Object.keys(R.need);
    const row=(n,a,b,ok,opt)=>`<tr><td>${esc(n)}</td><td style="text-align:right">${a}</td><td style="text-align:right">${b}</td><td style="color:${ok?'#9ccb84':opt?'#e0c070':'#e08a78'}">${ok?'✓':opt?'不夠也能改':'✗ 不夠'}</td></tr>`;
    const lack=keys.find(k=>!OPT_EQ[k]&&R.need[k]>(N.stock[k]||0)+1e-6),mpL=R.mp>N.mp,no=Object.entries(R.no),nn=no.reduce((a,x)=>a+x[1],0);
    bg.innerHTML=`<div role="dialog" aria-modal="true" aria-label="改編師團" style="background:#1e231b;border:1px solid #5a6450;border-radius:8px;padding:16px 18px;width:min(460px,94vw);max-height:90vh;overflow:auto;line-height:1.6">
<b>改編師團</b>${page?`<p class="small mut" style="margin:6px 0 2px">要改哪些師:</p>${Object.keys(grp).map(k=>`<label class="small" style="display:block"><input type="checkbox" data-cg="${esc(k)}" ${pick.has(k)?'checked':''}> ${esc(tplStats(N,k).n)}(${grp[k].length} 個師)</label>`).join('')}`:''}
<p style="margin:8px 0">改成 <select data-ct>${T.map(k=>`<option value="${esc(k)}" ${k===to?'selected':''}>${esc(tplStats(N,k).n)}</option>`).join('')}${T0.filter(k=>!T.includes(k)).map(k=>`<option disabled>${esc(tplStats(N,k).n)}(${esc(cvBar(N,null,k))})</option>`).join('')}</select>${R.ok.length>1?` 改 <input type="number" data-cn min="1" max="${R.ok.length}" value="${R.L.length}" style="width:56px"> 個師`:''}</p>
${R.L.length?`<div class="small">${from.slice(0,3).map(k=>`${esc(tplStats(N,k).n)}:${bt(N.tpl[k].b)}`).join('<br>')}${from.length>3?'<br>…':''}<br>→ ${esc(tplStats(N,to).n)}:${bt(N.tpl[to].b)}</div>
<table class="small" style="width:100%;margin:8px 0"><tr class="mut"><td></td><td style="text-align:right">需要</td><td style="text-align:right">庫存</td><td></td></tr>${keys.map(k=>row(EQ[k].n,fmt(Math.ceil(R.need[k]-1e-6)),fmt(Math.floor(N.stock[k]||0)),R.need[k]<=(N.stock[k]||0)+1e-6,OPT_EQ[k])).join('')}${R.mp>0?row('人力',R.mp.toFixed(1)+'k',Math.floor(N.mp)+'k',!mpL):''}</table>
${ayOn()&&R.need.art>(N.stock.art||0)+1e-6?`<div class="small" style="color:#e0c070;margin-bottom:6px">火砲還差 ${fmt(Math.ceil(R.need.art-(N.stock.art||0)-1e-6))} 門。照樣可以改編,但缺的部分砲兵營發揮不了戰力(主要是進攻變弱);之後庫存有火砲會自動補上。</div>`:''}
${Object.keys(R.back).length||R.mp<0?`<div class="small">完成時退回:${Object.keys(R.back).map(k=>`${EQ[k].n} ${fmt(Math.round(R.back[k]))}`).concat(R.mp<0?[`人力 ${(-R.mp).toFixed(1)}k`]:[]).join('、')}</div>`:''}
<div class="small">需要約 ${R.days} 天。期間不能移動和進攻,組織度最高 ${Math.round(CV_ORG*100)}%,被攻擊時用舊編制防守。</div>${(c=>c==null?'':`<div class="small" title="主力型號的庫存加 12 個月產量,夠不夠補所有裝甲師 12 個月的損失。每個裝甲師每月損失約 ${tankWear(N).toFixed(1)} 輛(沒打過大仗時先用 ${TKW_BASE} 輛估)" style="margin-top:4px">照目前的坦克產量,大約養得起 ${c} 個裝甲師(現在有 ${S.units.filter(u=>u.tag===S.player&&(u.type==='arm'||u.cv&&u.cv.t===to)).length} 個)。只是提醒,不限制。</div>`)(tankCarry(N,to))}`:'<p class="small mut">沒有可以改編的師。</p>'}
${R.L.length&&R.n<R.L.length?`<div class="small" style="color:#e0c070">${lack?EQ[lack].n:'人力'}${R.n?`只夠 ${R.n} 個師先改`:'不夠改 1 個師'}。</div>`:''}${nn?`<div class="small mut">${nn} 個師不能改:${no.map(([w,n])=>`${w} ${n}`).join('、')}。</div>`:''}
<div class="btns" style="justify-content:flex-end;margin-top:12px"><button class="ghost" data-cx="0">取消</button><button class="pri" data-cx="1" ${R.n?'':'disabled'}>改編 ${R.n} 個師</button></div></div>`};
  const done=y=>{UI.evOpen=prev;bg.remove();removeEventListener('keydown',kd,true);if(y&&R&&R.n){const n=cvStart(N,R.go,to);toast(`${n} 個師開始改編成${tplStats(N,to).n},約 ${R.days} 天。`,'good')}renderSel();renderPane(true);UI.dirty=true};
  const kd=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();done(false)}else if(e.key===' ')e.stopPropagation()};
  bg.onclick=e=>{const b=e.target.closest('[data-cx]');if(b&&!b.disabled)done(b.dataset.cx==='1')};
  bg.addEventListener('change',e=>{const x=e.target;if(x.dataset.ct!=null){to=x.value;max=null}else if(x.dataset.cn!=null)max=Math.max(1,Math.floor(+x.value)||1);else if(x.dataset.cg!=null){x.checked?pick.add(x.dataset.cg):pick.delete(x.dataset.cg);max=null}draw()});
  addEventListener('keydown',kd,true);document.body.appendChild(bg);draw()}
window.cvDialog=cvDialog;
// 新和談機制的畫面(規則在 peace.js):小地圖(現在/停戰後)、得失、對方的分數
// 小地圖:依停戰後的歸屬上色;會換控制者的省份畫金框,hi 是滑到的那一塊
function pnMap(cvs,bl,after,hi){const x=cvs.getContext('2d'),W=cvs.width,H=cvs.height;let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const L of bl)for(const i of L.ps){const r=RB[i];a=Math.min(a,r[0]);b=Math.min(b,r[1]);c=Math.max(c,r[2]);d=Math.max(d,r[3])}
  const pad=Math.max(40,(c-a+d-b)*.14);a-=pad;b-=pad;c+=pad;d+=pad;const k=Math.min(W/(c-a),H/(d-b)),ox=(W-(c-a)*k)/2-a*k,oy=(H-(d-b)*k)/2-b*k;
  const vis=i=>{const r=RB[i];return r[2]*k+ox>0&&r[0]*k+ox<W&&r[3]*k+oy>0&&r[1]*k+oy<H};const own={},chg=new Set();for(const L of bl)for(const i of L.ps){const to=after?after(L):L.c;own[i]=to;if(after&&to!==L.c)chg.add(i)}
  const ow=i=>own[i]||S.prov[i].c;x.setTransform(1,0,0,1,0,0);x.fillStyle='#16232c';x.fillRect(0,0,W,H);x.setTransform(k,0,0,k,ox,oy);
  for(let i=0;i<NL;i++)if(vis(i)){x.fillStyle=NCOL(ow(i));x.fill(RP[i])}
  x.lineWidth=.6/k;x.strokeStyle='rgba(0,0,0,.35)';x.stroke(meshProv);
  x.lineWidth=2.6/k;x.strokeStyle='rgba(15,15,10,.9)';x.stroke(meshPath(topojson.mesh(TOPO,OBJ,(p,q)=>p.id<NL&&q.id<NL&&p!==q&&ow(p.id)!==ow(q.id))));x.lineWidth=1.2/k;x.strokeStyle='rgba(0,0,0,.7)';x.stroke(meshCoast);
  x.lineWidth=1.8/k;x.strokeStyle='#ffd166';for(const i of chg)x.stroke(RP[i]);
  if(hi){x.fillStyle='rgba(255,255,255,.45)';x.strokeStyle='#fff';x.lineWidth=2.4/k;for(const i of hi.ps){x.fill(RP[i]);x.stroke(RP[i])}}
  x.setTransform(1,0,0,1,0,0);x.textAlign='center';x.lineJoin='round';const put=(s,px,py,f,col)=>{x.font=f;x.lineWidth=4;x.strokeStyle='rgba(0,0,0,.75)';x.strokeText(s,px,py);x.fillStyle=col;x.fillText(s,px,py)};const used=[];const free=(px,py,w,h)=>{const r=[px-w/2,py-h,px+w/2,py+4];if(r[0]<0||r[2]>W||r[1]<0||r[3]>H||used.some(u=>r[0]<u[2]&&r[2]>u[0]&&r[1]<u[3]&&r[3]>u[1]))return false;used.push(r);return true};
  const cs=(hi?[hi]:[]).concat(bl.slice().sort((p,q)=>q.v-p.v));for(const L of cs){const i=L.ps.slice().sort((p,q)=>PV[q]-PV[p])[0],px=P[i].x*k+ox,py=P[i].y*k+oy;const s=pname(i);if(free(px,py-6,s.length*22+8,24)){put(s,px,py-6,'600 21px sans-serif','#fff');x.beginPath();x.arc(px,py,3.5,0,7);x.fillStyle='#fff';x.fill()}}
  const cen={};for(let i=0;i<NL;i++)if(vis(i)){const px=P[i].x*k+ox,py=P[i].y*k+oy;if(px<0||px>W||py<0||py>H)continue;const z=cen[ow(i)]=cen[ow(i)]||[0,0,0];z[0]+=px*P[i].a;z[1]+=py*P[i].a;z[2]+=P[i].a}
  for(const[t,z]of Object.entries(cen).sort((p,q)=>q[1][2]-p[1][2]).slice(0,8)){const px=z[0]/z[2],py=z[1]/z[2],s=nm(t);if(free(px,py,s.length*26+8,30))put(s,px,py,'700 25px serif','#f1e3bd')}}
/* 誰跟著停戰、誰不簽字 */
function pnSideHTML(me,t,bl,kind,pick){const why=v=>v.rows.map(([n,k])=>`${n} ${k>0?'+':k<0?'−':''}${Math.abs(k)}`).join('、');
  return[[me,t],[t,me]].map(([a,b])=>{const V=pnVotes(a,b,bl,kind,pick),no=new Set(V.filter(v=>!v.ok).map(v=>v.m)),W=pnSide(a).filter(x=>x!==a&&!no.has(x)&&atWar(x,b));
  return (W.length?`<div class="row small" style="align-items:flex-start"><span class="mut" style="min-width:4.5em">一起停戰</span><span class="grow">${esc(W.map(nm).join('、'))}<span class="mut">(${pnIn(a)?'全陣營一起':a===me?'跟著我國':'跟著'+esc(nm(a))})</span></span></div>`:'')+
    V.map(v=>`<div class="row small" data-pnvote="${v.m}" style="align-items:flex-start"><span class="mut" style="min-width:4.5em">${esc(nm(v.m))}</span><span class="grow" style="color:${v.ok?'#9fc77e':'#e0907a'}">${v.ok?`接受:條約包含${esc(nm(v.m))} ${v.n} 省。`:`反對:條約包含${esc(nm(v.m))} ${v.n} 省。${a===me?'我國':esc(nm(a))}簽字後,${esc(nm(v.m))}會退出統一戰線自己繼續打,這 ${v.n} 省不割讓。`}<span class="mut"><br>${esc(why(v))}(合計 ${v.tot} / ${PN.OK})</span></span></div>`).join('')}).join('')}
function pnGainHTML(me,t,bl,kind,pick,cost){const g=pnGain(me,t,bl,kind,pick);const by=pnByTag(me,bl,kind,pick,t);const r=[['得到',g.get,'#9fc77e',by.get],['收回',g.back,'#9fc77e',by.back],['讓出',g.give,'#e0907a',by.give],['歸還',g.ret,'#e0907a',by.ret]].filter(x=>x[1]).map(([n,z,c,w])=>{const y=pnTagTxt(me,w);return[n,pnGainText(z)+(y?`(${y})`:''),c]});
  if(!r.length)r.push(['領土','不變','inherit']);if(g.out)r.push(['軍隊',`${g.out} 個師要撤回來`,'#e8c07a']);if(bl.rev)r.push(['復國',pnRevTxt(bl),bl.rev.from===me?'#e0907a':'#9fc77e']);const left=pnLeft(me,t);r.push(['我國還在交戰',left.length?left.slice(0,8).map(nm).join('、')+(left.length>8?` 等 ${left.length} 國`:''):'無','inherit']);{const st=pnStay(me,t,new Set(pnVotes(me,t,bl,kind,pick).filter(v=>!v.ok).map(v=>v.m)));if(st.length){r.push(['繼續作戰的盟友',pnStayT(st),'#e8c07a']);const w=pnStayWhy(me,t,new Set(pnVotes(me,t,bl,kind,pick).filter(v=>!v.ok).map(v=>v.m)));if(w)r.push(['留下的盟友',w,'#e8c07a']);const op=pnOpenT(me,t,bl,kind,pick,new Set(pnVotes(me,t,bl,kind,pick).filter(v=>!v.ok).map(v=>v.m)));if(op)r.push(['交還的地',op,'#e8c07a'])}}if(cost)r.push(['其他代價',cost,'#e0907a']);else if(!pnLeaves(me,t))r.push(['其他代價','我國的穩定度、戰爭支持度不變','inherit']);
  if(pnLeaves(me,t))r.push(['陣營',`單獨談和,退出${S.fac[N_(me).fac].n}`,'#e8c07a']);
  return `<h3 style="margin:8px 0 4px">停戰後</h3>${r.map(([n,v,c])=>`<div class="row small" style="align-items:flex-start"><span class="mut" style="min-width:4.5em">${n}</span><span class="grow" style="color:${c}">${esc(v)}</span></div>`).join('')}${pnSideHTML(me,t,bl,kind,pick)}`}
const pnMapBox=()=>`<div class="btns" style="margin:0 0 6px;justify-content:flex-start"><button data-pnv="0">現在</button><button data-pnv="1">停戰後</button></div><canvas class="pncv" width="840" height="520" style="width:100%;border:1px solid #3c4434;border-radius:6px;display:block"></canvas><p class="small mut" style="margin:4px 0 0">金框:停戰後會換人控制的省份;沒有金框就是照現在的戰線停下來。</p>`;
// 地圖切換與滑到地塊時亮起;st:{bl,kind(),pick()}
function pnMapBind(root,st){let af=1,hi=null;const cvs=root.querySelector('.pncv');if(!cvs)return()=>{};const draw=()=>{pnMap(cvs,st.bl.rev?[...st.bl,...st.bl.rev.L.map(r=>({ps:r.ps,rv:r.t}))]:st.bl,af?L=>L.rv?L.rv:pnKeeps(L,st.kind(),st.pick())?L.c:L.o:null,hi);root.querySelectorAll('[data-pnv]').forEach(b=>{b.classList.toggle('pri',+b.dataset.pnv===af);b.setAttribute('aria-pressed',+b.dataset.pnv===af)})};
  root.addEventListener('click',e=>{const b=e.target.closest('[data-pnv]');if(b){e.stopPropagation();af=+b.dataset.pnv;draw()}});const ov=e=>{const r=e.target.closest&&e.target.closest('[data-pnr]');const n=r?st.bl[+r.dataset.pnr]:null;if(n!==hi){hi=n;draw()}};root.addEventListener('mouseover',ov);root.addEventListener('focusin',ov);root.addEventListener('mouseleave',()=>{if(hi){hi=null;draw()}});draw();return draw}
const pnRowsHead=bl=>bl.length?`<p class="small mut" style="margin:8px 0 2px">這次會處理的土地:共 ${bl.reduce((s,b)=>s+b.ps.length,0)} 省、${bl.length} 塊${bl.length>6?'(清單可以往下捲)':''}</p>`:'';
const pnRows=(bl,kind,pick,no)=>bl.map(b=>{const k=pnKeeps(b,kind,pick);return`<label class="row small" data-pnr="${b.id}" style="gap:8px">${kind==='pick'&&!b.cd?`<input type="checkbox" data-pnb="${b.id}" ${k?'checked':''}>`:''}<span class="grow">${esc(b.n)} <span class="mut">${b.cd?`割讓,現在是${esc(nm(b.o))}的`:`${b.ps.length} 省,原屬${esc(nm(b.o))},現由${esc(nm(b.c))}佔領`}</span></span><b>${no&&(no.has(b.o)||no.has(b.c))?'不簽字,繼續打':'→ '+esc(nm(k?b.c:b.o))}</b></label>`}).join('');
// 對方的分數表:玩家提議和電腦提議共用
const pnRowsHTML=rows=>rows.map(([n,v])=>`<div class="row small"><span class="grow">${esc(n)}</span><b class="num" style="color:${v>0?'#9fc77e':v<0?'#e0907a':'inherit'}">${v>0?'+':v<0?'−':''}${Math.abs(v)}</b></div>`).join('');
/* 一起談時每個盟友的分數,點開看細項 */const pnAllyHTML=v=>{const w=v.rows.filter(r=>r[1]<0).sort((a,b)=>a[1]-b[1])[0];return `<details class="small" data-pnal="${v.m}"><summary><b>${esc(nm(v.m))}</b> <span style="color:${v.ok?'#9fc77e':'#e0907a'}">${v.ok?'同意':`反對,差 ${PN.OK-v.tot} 分`}</span> <span class="mut">${v.tot<0?'−':''}${Math.abs(v.tot)} / ${PN.OK}${!v.ok&&w?`,主要是${esc(w[0])}`:''}</span></summary>${pnRowsHTML(v.rows)}</details>`};
const pnSumRow=s=>`<div class="row" style="border-top:1px solid #5a6450;margin-top:4px;padding-top:4px"><span class="grow"><b>合計</b></span><b class="num">${s<0?'−':''}${Math.abs(s)} / ${PN.OK}</b></div>`;
// 按「接受」後的確認文字
function pnSure(me,t,bl,kind){const by=pnByTag(me,bl,kind,null,t),no=pnVotes(me,t,bl,kind).filter(v=>!v.ok),L=[['get',cdOf(bl).length?'得到':'留下'],['back','收回'],['give','讓出'],['ret','歸還']].filter(x=>by[x[0]]).map(([k,v])=>pnTagL(me,by[k]).slice(0,4).map(([x,n])=>`${x===me?'我國':nm(x)}${v} ${n} 省`).join('、'));
  return `接受後,立刻和${nm(t)}停戰。\n${L.length?L.join('\n'):bl.rev?'':'雙方邊界不變。'}${bl.rev?`${L.length?'\n':''}交出土地,讓${bl.rev.L.map(r=>nm(r.t)).join('、')}復國。`:''}${no.length?`\n${no.map(v=>nm(v.m)).join('、')}反對:會退出統一戰線,自己繼續打。`:''}\n\n確定要接受嗎?`}
/* 這次開口的主因:分數表裡加分最多的一項 */
const pnMain=(t,R)=>{const b=R.flat().filter(r=>r[1]>0).sort((p,q)=>q[1]-p[1])[0];return b?`<p class="small" data-pnmain style="margin:2px 0 6px">${esc(nm(t))}這次開口,主要是因為:<b>${esc(b[0])}</b></p>`:''};
// 電腦提議時的事件畫面(score:列出對方為什麼來談)
window.pnView=function(me,t,bl,kind,foot,score,cost/* 這份條件另外附帶的代價(陶德曼調停) */){const sc=score===1||score===true?pnScore(t,me,bl,kind):null,/* 整個陣營一起來談:列出真正在算的那一套分數(交戰的大國,和要讓地的國家),不是帶頭那一國單獨談的分數 */sj=score&&score.L?pnNeed(score,bl,kind,null).map(z=>pnAlly(score,z,bl,kind)):null;return{confirm:pnSure(me,t,bl,kind),html:`<div class="pnv" style="display:flex;flex-wrap:wrap;gap:16px"><div style="flex:1 1 380px;min-width:0">${bl.length||bl.rev?pnMapBox():'<p class="small mut">雙方沒有互相佔領的地,停戰後邊界不變。</p>'}</div><div style="flex:1 1 300px;min-width:0">${pnGainHTML(me,t,bl,kind,null,cost)}${sc?`<h3 style="margin:12px 0 4px">${esc(nm(t))}怎麼想(滿 ${PN.OK} 分就願意停戰)</h3>${pnMain(t,[sc.rows])}${pnRowsHTML(sc.rows)}${pnSumRow(sc.tot)}`:''}${sj&&sj.length?`<h3 style="margin:12px 0 4px">對方陣營怎麼想(一起談用另一套分數,每一國都滿 ${PN.OK} 分才會來)</h3>${pnMain(t,sj.map(v=>v.rows))}${sj.map(v=>`<div class="small" style="margin-top:6px"><b>${esc(nm(v.m))}</b></div>${pnRowsHTML(v.rows)}${pnSumRow(v.tot)}`).join('')}`:''}${pnRowsHead(pnReal(me,t,bl,kind))}<div style="max-height:26vh;overflow:auto">${pnRows(pnReal(me,t,bl,kind),kind)}</div></div></div><p class="small mut" style="margin:10px 0;white-space:pre-line">${esc(foot)}</p>`,init:m=>{const r=m.querySelector('.pnv');if(r)pnMapBind(r,{bl,kind:()=>kind,pick:()=>null})}}};
// 玩家提議:選條件 → 看結果與對方的分數 → 送出
window.pnDialog=pnDialog;window.pnKit={map:pnMapBind,rows:pnRowsHTML,sum:pnSumRow}/* 蘇芬談判的視窗借用 */;Object.assign(window,{eqTight,seaAlt,playerBuild,repSumHTML});
/* onBack:從對方的提議進來的,沒談成就回到那個提議 */function pnDialog(t,onBack,J){return pnJ(J,()=>pnDialog0(t,onBack,J))}
/* J:和盟友一起談(peace.js pnJoint) */function pnDialog0(t,onBack,J){const me=S.player,why=pnWhy(me,t);if(why){toast(why,'warn');if(onBack)onBack();return}
  const X=new Set(pnSide(me)),revs=pnRevList(t,me),sel=new Set();let bl=pnBlocks(me,t),pick=new Set();for(const b of bl)if(!X.has(b.o))pick.add(b.id);const st={bl,kind:()=>kind,pick:()=>pick};
  /* 割地求和:bl0 是互相佔領的地,cs 是勾選要割讓的省份;每種條件各自算哪些省份接壤 */let bl0=bl;const cs=new Set(),BL=k=>{if(!cs.size)return bl0;const ok=new Set(cdList(me,t,bl0,k,pick));return cdAdd(bl0,me,t,[...cs].filter(i=>ok.has(i)))},cdHTML=()=>{const L=cdList(me,t,bl0,kind,pick),V=pnVP(me);return L.length?`<details class="small" data-pncdbox ${cdOpen?'open':''} style="margin:8px 0 2px"><summary><b>割讓土地</b> <span class="mut">主動讓出和對方接壤的省份,對方會更願意停戰${cs.size?`;已經勾 ${cdOf(bl).length} 省`:''}</span></summary><div style="max-height:18vh;overflow:auto">${L.map(i=>`<label class="row small" style="gap:8px"><input type="checkbox" data-pncd="${i}" ${cs.has(i)?'checked':''}><span class="grow">${esc(pname(i))}</span><span class="mut">我國勝利點的 ${(PV[i]/V*100).toFixed(1)}%</span></label>`).join('')}</div></details>`:''};let cdOpen=false;
  /* 勾選或取消復國:重新切地塊,已經勾的「留下」照省份對回去 */const reb=()=>pnJ(J,()=>{bl=bl0;const on=new Set(bl.filter(b=>pick.has(b.id)).flatMap(b=>b.ps)),was=new Set(bl.flatMap(b=>b.ps));bl=pnBlocks(me,t,sel.size?{from:t,L:revs.filter(r=>sel.has(r.t))}:null);pick=new Set(bl.filter(b=>b.ps.some(i=>on.has(i))||!b.ps.some(i=>was.has(i))&&!X.has(b.o)).map(b=>b.id));bl0=bl;st.bl=bl=BL(kind);if(!KS().some(k=>k[0]===kind))kind='keep'});
  const revHTML=()=>revs.length?`<p class="small" style="margin:8px 0 2px"><b>要求復國</b> <span class="mut">對方交出土地,那個國家復國並保持中立</span></p>`+revs.map(r=>`<label class="row small" style="gap:8px"><input type="checkbox" data-pnrev="${r.t}" ${sel.has(r.t)?'checked':''}><span class="grow">${flagHTML(r.t,'s')} ${esc(nm(r.t))} <span class="mut">${r.ps.length} 省:${esc(r.ps.slice(0,3).map(pname).join('、'))}${r.ps.length>3?' 等':''}</span></span></label>`).join(''):'';const C={},base=pnBase(t,me,C),bs=pnSum(base);const back=pnBackTxt(me,t);
  const tot=k=>bs+pnSum(pnTerms(t,me,BL(k),k,pick)),wait=k=>Math.max(pnWait(me,t,pnCost(t,me,BL(k),k,pick),k),J?pnJWait(J,BL(k),k,pick):0),votes=k=>J?pnNeed(J,BL(k),k,pick,me).map(z=>pnAlly(J,z,BL(k),k,pick)):[],good=k=>tot(k)>=PN.OK&&votes(k).every(v=>v.ok),KS=()=>[['restore','各自歸還'],['keep','照現在的戰線'],['pick','逐塊決定']].filter(k=>bl0.length||k[0]==='keep');
  let kind=KS().map(k=>k[0]).sort((a,b)=>tot(b)-tot(a)).find(k=>k!=='pick')||'keep';const num=v=>`${v<0?'−':''}${Math.abs(v)}`;
  const top=()=>`<div class="btns" style="margin-bottom:6px">${KS().map(([k,n])=>{const s=tot(k),w=wait(k);return`<button data-pnk="${k}" class="${kind===k?'pri':''}" aria-pressed="${kind===k}">${bl0.length?n:sel.size?'停戰,交出土地':cs.size?'停戰,割讓土地':'停戰,邊界不變'} <b>${num(s)}</b> / ${PN.OK}${w?`・還要 ${w} 天`:good(k)?J?'・都會答應':'・會答應':''}</button>`}).join('')}</div><p class="small mut" style="margin:0 0 8px">${bl0.length?{restore:'雙方互相歸還佔領的土地。',keep:'雙方各自留下現在佔領的土地。',pick:'勾選的地歸佔領的一方,沒勾的歸還原本的國家。'}[kind]:sel.size?'對方交出勾選國家的土地,其他邊界不變。':'雙方沒有互相佔領的地。'}${cdOf(bl).length?` ${esc(cdTxt(bl))}。`:''}</p>`;
  /* 對方整個陣營一起來談時用的是另一套分數(peace.js pnAlly):由對方提出,每個要同意的國家都要滿分 */
  const EJ=J?null:pnJoint(t,me),ejHTML=()=>{if(!EJ)return'';const L=pnJ(EJ,()=>{const b=pnBlocks(t,me);return PN_AI.filter(k=>b.length||k==='keep').map(k=>{const V=pnNeed(EJ,b,k).map(z=>pnAlly(EJ,z,b,k));return{k,V}})}).filter(x=>x.V.length);if(!L.length)return'';
    return `<h3 style="margin:12px 0 4px">對方整個陣營一起談</h3><p class="small mut" style="margin:0 0 4px">${esc(EJ.L.slice(0,5).map(nm).join('、'))}${EJ.L.length>5?` 等 ${EJ.L.length} 國`:''}一起停戰時,用另一套分數,由對方派使者來提。上面的分數不夠,它們仍可能自己來談。</p>${L.map(x=>`<p class="small" style="margin:2px 0">${x.k==='restore'?'各自歸還':'照現在的戰線'}:${x.V.map(v=>`${esc(nm(v.m))} <b>${num(v.tot)}</b> / ${PN.OK}`).join('、')}</p>`).join('')}`};
  /* 和上次被拒絕時比 */const was=()=>{const o=((pnS().sc||{})[me+'>'+t]||{})[kind],s=tot(kind);if(J||!o||S.warStart[pnKey(me,t)]!==o.w)return'';const d=s-o.s;return `<p class="small mut" style="margin:4px 0">上次被拒絕是 ${dstr(o.d)},${num(o.s)} 分;現在${d>0?`近了 ${d} 分`:d<0?`遠了 ${-d} 分`:'一樣'}${s<PN.OK?`,還差 ${PN.OK-s} 分`:''}。</p>`};
  const right=()=>{const rows=[...base,...pnTerms(t,me,bl,kind,pick)],s=tot(kind),w=wait(kind),V=votes(kind),bad=V.filter(v=>!v.ok);
    return `${pnGainHTML(me,t,bl,kind,pick)}<h3 style="margin:12px 0 4px">${esc(nm(t))}怎麼想(滿 ${PN.OK} 分就答應)</h3>${pnRowsHTML(rows)}
      ${pnSumRow(s)}${was()}${ejHTML()}${J?`<h3 style="margin:12px 0 4px">盟友怎麼想(都要滿 ${PN.OK} 分)</h3>${V.length?V.map(pnAllyHTML).join(''):'<p class="small mut">沒有別的盟友需要同意,小國會跟著停戰。</p>'}`:''}
      ${J&&!w?`<p class="small" style="color:${s>=PN.OK&&!bad.length?'#9fc77e':'#e8c07a'};margin:6px 0">${s>=PN.OK&&!bad.length?`大家都會答應:${esc(J.L.map(nm).join('、'))}一起和${esc(nm(t))}停戰,沒有人退出陣營。`:`談不成:${esc([s<PN.OK?`${nm(t)}差 ${PN.OK-s} 分`:'',...bad.map(v=>`${nm(v.m)}差 ${PN.OK-v.tot} 分`)].filter(Boolean).join('、'))}。戰爭會繼續,陣營不受影響;同樣的條件 ${PN.GAP} 天內不能再提,給反對的一方更好的條件就可以馬上再提。`}</p>`:J?`<p class="small" style="color:#e8c07a;margin:6px 0">這份條件被拒絕過,還要 ${w} 天才能再提;可以改條件再提。</p>`:''}
      <p class="small" ${J?'hidden':''} style="color:${!w&&s>=PN.OK?'#9fc77e':'#e8c07a'};margin:6px 0">${w?`${esc(nm(t))}拒絕過同樣或更寬的條件,還要 ${w} 天才能再提;讓步多一點(至少寬 ${PN.SOFT}% 勝利點)就可以馬上提。`:s>=PN.OK?`${esc(nm(t))}會答應。`:`${esc(nm(t))}會拒絕,還差 ${PN.OK-s} 分。被拒絕後,${PN.GAP} 天內不能再提同樣或更苛刻的條件,但可以馬上讓步、提比較寬的。`}</p>${back?`<p class="small mut" style="margin:6px 0">繼續打到${esc(nm(t))}投降的話,這些省份不會在和會拍賣,會直接還給原主:${esc(back)}。${/我國現在佔著/.test(back)?'我國佔著的想留下,就要在談和時談。':''}</p>`:''}`};
  const cdAny=pnJ(J,()=>cdList(me,t,bl0,kind,pick).length>0);const pr=askYes(J?`和盟友一起向${nm(t)}提議停戰`:`向${nm(t)}提議和談`,'送出提議','先不要',`<div id="pnbox"><div data-z="top"></div><div style="display:flex;flex-wrap:wrap;gap:16px"><div style="flex:1 1 400px;min-width:0">${bl.length||revs.length||cdAny?pnMapBox():''}<div data-z="rev"></div><div data-z="list" style="max-height:24vh;overflow:auto;margin-top:6px"></div></div><div data-z="right" style="flex:1 1 300px;min-width:0"></div></div></div>`);const box=$('pnbox');
  if(box){const p=box.closest('[role=dialog]'),z=n=>box.querySelector(`[data-z=${n}]`),go=p&&p.querySelector('[data-yn="1"]');if(p)p.style.width=bl.length||revs.length||cdAny?'min(900px,94vw)':'min(460px,94vw)';let map=()=>{};
    const draw=()=>pnJ(J,()=>{const f=document.activeElement,fk=f&&box.contains(f)?(f.dataset.pnk?`[data-pnk="${f.dataset.pnk}"]`:f.dataset.pnb?`[data-pnb="${f.dataset.pnb}"]`:f.dataset.pnrev?`[data-pnrev="${f.dataset.pnrev}"]`:f.dataset.pncd?`[data-pncd="${f.dataset.pncd}"]`:''):'';st.bl=bl=BL(kind);{const d=box.querySelector('[data-pncdbox]');if(d)cdOpen=d.open;const sc=d&&d.lastElementChild.scrollTop;z('rev').innerHTML=revHTML()+cdHTML();const e=box.querySelector('[data-pncdbox]');if(e&&sc)e.lastElementChild.scrollTop=sc}z('top').innerHTML=top();const y=z('list').scrollTop;z('list').innerHTML=pnRowsHead(bl)+pnRows(bl,kind,pick,pnNo(me,t,bl,kind,pick));z('list').scrollTop=y;z('right').innerHTML=right();if(go)go.disabled=!!wait(kind);map();if(fk){const e=box.querySelector(fk);if(e)e.focus()}});
    draw();map=pnMapBind(box,st);
    box.addEventListener('click',e=>{const k=e.target.closest('[data-pnk]');if(k){kind=k.dataset.pnk;draw()}});
    box.addEventListener('change',e=>{const v=e.target.closest('[data-pnrev]');if(v){v.checked?sel.add(v.dataset.pnrev):sel.delete(v.dataset.pnrev);reb();draw();return}const c=e.target.closest('[data-pncd]');if(c){c.checked?cs.add(+c.dataset.pncd):cs.delete(+c.dataset.pncd);draw();return}const k=e.target.closest('[data-pnb]');if(k){k.checked?pick.add(+k.dataset.pnb):pick.delete(+k.dataset.pnb);draw()}})}
  pr.then(ok=>pnJ(J,()=>{if(!ok||!alive(t)||!atWar(me,t)||wait(kind)){if(onBack)onBack();return}const s=tot(kind);
    if(J&&!good(kind)){const bad=votes(kind).filter(v=>!v.ok);if(s<PN.OK)pnRefuse(me,t,pnCost(t,me,bl,kind,pick));if(bad.length)pnJNo(J,bl,kind,pick);const m=`全陣營停戰沒有談成:${[s<PN.OK?`${nm(t)}(${s} / ${PN.OK} 分)`:'',...bad.map(v=>`${nm(v.m)}(${v.tot} / ${PN.OK} 分)`)].filter(Boolean).join('、')}反對。`;log(m+`戰爭繼續,同樣的條件要等 ${PN.GAP} 天。`,'warn');toast(m,'warn');if(onBack)onBack();UI.dirty=true;renderPane(true);return}
    if(s>=PN.OK){pnDo(me,t,kind,pick,bl);toast(J?`大家都答應了,全陣營和${nm(t)}停戰。`:`${nm(t)}答應了,雙方停戰。`,'good')}else{pnRefuse(me,t,pnCost(t,me,bl,kind,pick));const sc=pnS().sc=pnS().sc||{},o=(sc[me+'>'+t]||{})[kind],w=S.warStart[pnKey(me,t)],d=o&&o.w===w?s-o.s:null;(sc[me+'>'+t]=sc[me+'>'+t]||{})[kind]={d:S.day,s,w};log(`${nm(t)}拒絕了我國的和談提議(${s} / ${PN.OK} 分,還差 ${PN.OK-s} 分${d==null?'':d>0?`,比上次近了 ${d} 分`:d<0?`,比上次遠了 ${-d} 分`:',和上次一樣'})。可以馬上改提比較寬的條件,同樣的條件要等 ${PN.GAP} 天。`,'warn');if(onBack){toast(`${nm(t)}拒絕了我們的條件,原本的提議還在。`,'warn');onBack()}}UI.dirty=true;renderPane(true)}))}
// 和會進行中:時間暫停,速度鍵與快捷鍵停用
function spdLock(){const on=!!(S&&S.conf&&S.conf.wait);for(const b of $('spd').children){b.disabled=on;b.title=on?'和平會議進行中,時間暫停':''}}
/* 這一局已經結束:按播放時一定再開結局畫面(時間到、投降、政府垮台都一樣),才找得到「繼續玩」。舊存檔沒有記下結局(S.ov),照現在的情況補 */
function overAgain(){const o=S.ov,N=N_(S.player);if(o)return showGameOver(o.m,o.o);if(N&&N.alive&&S.day<dayOf(1948,1,1))return showGameOver('軍事委員會接管了政府。',{h:'政府垮台了',sub:'這一局的回顧'});gameOver(N&&!N.alive?`${goneTxt()}。`:overTxt())}
/* 玩家的國家已經投降或被併入:面板只能看,不能下命令 */
const goneN=()=>{const N=S&&S.player&&N_(S.player);return N&&!N.alive?N:null};
function goneTxt(){const N=goneN();if(!N)return'';if(N.anx)return`我國已經併入${nm(N.anx)}`;const c=(S.caps||[]).filter(x=>x.t===S.player).pop();return c?`我國已經在${dstr(c.d)}投降`:'我國已經不存在'}
const goneNo=()=>`${goneTxt()},不能再下命令。`;
/* 只看不改的按鈕;不在這裡的,亡國後一律鎖住(以後新增的按鈕預設也會鎖) */const GONE_OK=new Set('logf tree rescat resall gop mail selsea selp fold advopen xo defopen selmore focus seldip airzone azloc tgtmore gotoyard logdt logmore airgo btdet btopen nvopen desel dippin dipsel dipgo ctbgo ctbnum pcity pclose evopt sellist selloc tcancel'.split(' '));
function goneLock(el){if(!goneN())return;const t=goneNo();for(const b of el.querySelectorAll('button[data-act],input,select,textarea')){if(b.dataset.act?GONE_OK.has(b.dataset.act):b.id==='dipq')continue;b.disabled=true;b.title=t}}
const goneBar=()=>goneN()?`<p class="small gonebar" style="color:#e0c070;border:1px solid #6b5a2c;border-radius:6px;padding:6px 10px;margin:0 0 8px">${esc(goneTxt())}。這裡的數字停在最後一天,只能看,不能下命令。時間可以繼續走,看其他國家打下去。</p>`:'';
function setSpeed(s){if(S.over){if(s&&!UI.evOpen)overAgain();return}if(s&&S.conf&&S.conf.wait){toast('和平會議進行中,時間暫停。','warn');return}S.speed=s;if(s)UI.lastSpd=s;for(const b of $('spd').children)b.classList.toggle('on',+b.dataset.s===s);pauseBadge()}
// 暫停提示:手動暫停,或開著視窗(國策、科技樹、事件)時時間也不走
// 自動暫停時寫出原因(國策完成、研究完成、斷補給、城市失守…),有地點的附「定位」按鈕;恢復時間後清除
function pauseBadge(){const pb=$('pausebadge');if(!pb)return;const win=UI.evOpen&&S&&S.speed;const key=!UI.started?'':!S.speed?'p':win?'w':'';
  if(S&&S.speed){UI.pauseWhy=null;UI.pauseList=null}const W=key==='p'&&UI.pauseWhy;const more=W&&UI.pauseList?UI.pauseList.length-1:0;/* 打不過的海戰:直接附「撤退」按鈕(會先問) */const NX=W?(UI.pauseList||[W]).find(x=>NAV_K.has(x.k)&&navPull(x.p)):null,ND=NX?navPull(NX.p):null;const k2=(S&&S.over?'over|':'')+key+(W?'|'+W.msg+'|'+more+(ND?`|${ND.z}>${ND.to}x${ND.fs.length}`:''):'');
  if(k2===UI._pb)return;UI._pb=k2;pb.hidden=!key;
  if(key==='w'){pb.textContent='❚❚ 視窗開啟中,時間暫停';return}if(key==='p'&&S.over){pb.title='';pb.textContent='❚❚ 這一局結束了 · 按播放或空白鍵回到結局畫面';return}
  const FC=more?UI.pauseList.slice(1).filter(x=>x.k==='focus'||x.k==='res'):[],m2=more-FC.length;/* 國策完成、研究完成不能只藏在「另有 N 則」裡 */
  pb.title=more?'這次暫停期間的其他通知:\n'+UI.pauseList.slice(1).map(x=>'・'+x.msg).join('\n'):'';const LW=W&&(W.p!=null?W:(UI.pauseList||[]).find(x=>x.p!=null));pb.innerHTML=W?`❚❚ ${LW?`<button class="sm" data-pz="1" style="pointer-events:auto;margin-right:6px" title="${esc(LW.msg)}">定位</button>`:''}${ND&&ND.to!=null?`<button class="sm" data-nvp="1" style="pointer-events:auto;margin-right:6px" title="把${esc(SEA(ND.z).name)}的我方艦隊撤到${esc(SEA(ND.to).name)}(會先問你)">撤退${NX===W?'':`(${esc(SEA(ND.z).name)})`}</button>`:''}自動暫停:${esc(W.msg)}${ND&&ND.to==null?'<br><span class="small">附近沒有能安全撤到的海域</span>':''}${FC.map(x=>`<br><span class="small">${esc(x.msg)}</span>`).join('')}${FC.length&&m2?'<br>':''}${m2?`<span class="small">(另有 ${m2} 則,滑鼠移到這裡查看)</span>`:''} · 空白鍵繼續`:'❚❚ 已暫停 · 空白鍵繼續';
  {const v=pb.querySelector('[data-nvp]');if(v)v.onclick=e=>{e.stopPropagation();const d=navPull(ND.z);if(d&&d.to!=null)fleetPull(d);else{UI._pb=null;pauseBadge()}}}
  const b=pb.querySelector('[data-pz]');if(b)b.onclick=e=>{e.stopPropagation();const p=LW.p;if(p>=NL){const z=SEA(p);if(z)centerOn(z.x,z.y,Math.max(UI.k,.9));UI.dirty=true;return}if(!P[p])return;centerOn(P[p].x,P[p].y,Math.max(UI.k,1.3));/* 那裡有我方師團(被包圍、斷補給等)就直接選取,方便下令撤退 */const mu=S.units.filter(u=>u.tag===S.player&&u.p===p&&!u.sea);if(mu.length){UI.units=mu;UI.fleet=null;UI.prov=-1;renderSel();renderPinfo()}else{UI.prov=p;renderPinfo()}UI.dirty=true}}
// 待辦提醒:常駐在地圖右上角,點一下開啟對應分頁
// 訓練佇列卡住的原因:缺人力或缺哪些裝備
/* 訓練缺的裝備:工廠有在做,但幾乎全部拿去補充前線,講清楚為什麼練不了新兵 */
function eqTight(N,t){const F=N.eqFL;if(!F||!(F.d>0))return'';for(const[k,v]of Object.entries(tplStats(N,t.t).eq)){if(OPT_EQ[k]||(N.stock[k]||0)>=v)continue;const p=F.pr[k]||0,u=F.re[k]||0;if(p>=1&&u>=p*.8)return `。${EQ[k].n}的產量只夠補充前線,練不了新兵:最近 ${F.d} 天生產 ${fmt(Math.round(p))}、補充用掉 ${fmt(Math.round(u))}`}return''}
/* 陸路要穿過敵區時,海路能不能替代:走不通就寫出真正的原因(例如丹麥海峽關閉時從波羅的海去基爾) */
function seaAlt(from,to){if(!P[to].s.length)return'';if(P[from].s.length&&!seaRoute(from,to,S.player)){const w=(iceTxt(P[from].s,P[to].s)+straitTxt(S.player,straitOn(S.player,P[from].s,P[to].s))).replace(/。$/,'');return w?`。改走海路也不行:${w}`:'。這兩地之間也沒有海路'}return',或把部隊移到港口改走海路'}
function trainWait(N,t){const tp=tplStats(N,t.t);const miss=[];if(N.mp<tp.mp)miss.push('人力');for(const[k,v]of Object.entries(tp.eq))if(!OPT_EQ[k]&&(N.stock[k]||0)<v)miss.push(EQ[k].n);const opt=Object.entries(tp.eq).filter(([k,v])=>OPT_EQ[k]&&(N.stock[k]||0)<v).map(([k])=>EQ[k].n);return (miss.length?'缺'+miss.join('、'):'即將開始')+(opt.length?`(${opt.join('、')}庫存也不足,不會擋住訓練${opt.includes(EQ.art.n)&&ayOn()?'。火砲沒到齊的師進攻較弱,之後庫存有火砲會自動補上':''})`:'')}
function autoShips(N){const used=N.ships.reduce((a,s)=>a+Math.min(10,s.d||5),0);let free=N.cDock-used;if(free<=0)return 0;
  /* 先補滿現有的造艦項目(每項最多 10 座) */for(const s of N.ships){if(free<=0)return N.ships.length;const add=Math.min(10-Math.min(10,s.d||5),free);if(add>0){s.d=Math.min(10,s.d||5)+add;free-=add}}if(free<=0)return N.ships.length;
  const mix=['dd','ss','cl','dd'].filter(k=>has(N,SHIPS[k].tech));if(!mix.length)return -1;let i=N.ships.length,n=0;
  while(free>0){const d=Math.min(10,free);N.ships.push({t:mix[i%mix.length],prog:0,d,rep:true});free-=d;i++;n++}return n}
window.todoItems=(...a)=>todoItems(...a);/* 測試用 */window.renderSel=(...a)=>renderSel(...a);/* 測試用 */window.orderRegion=(...a)=>orderRegion(...a);/* 測試用 */window.__pb=b=>playerBuild(b);/* 測試用 */window.renderPinfo=(...a)=>renderPinfo(...a);/* 測試用 */window.renderPane=(...a)=>renderPane(...a);window.renderTop=(...a)=>renderTop(...a);window.markManual=(...a)=>markManual(...a);window.UI_=UI;/* 測試用 */
/* 盟友的敵人就在旁邊、我國卻還沒和它開戰:部隊進不去,敵軍卻能從那裡出兵。條件:我國在打仗;它和我的盟友交戰,而且和我的敵國同陣營或境內有我的敵軍;它的省份和我控制的省份或我軍所在的省份相鄰。每天算一次 */
function coWarGap(N){if(N._cwg&&N._cwg.d===S.day&&N._cwg.w===N.war.length)return N._cwg.v;const v=[];if(N.fac&&N.war.length&&S.fac[N.fac]){const me=N.tag,al=S.fac[N.fac].m.filter(m=>m!==me&&alive(m));const T=new Set();for(const m of al)for(const e of N_(m).war)if(alive(e)&&!atWar(me,e)&&!allied(me,e))T.add(e);
    if(T.size){const my=new Set();for(const u of S.units)if(u.tag===me&&!u.sea)my.add(u.p);const near={},host={};for(let i=0;i<NL;i++){const c=S.prov[i].c;if(!T.has(c))continue;if(!near[c]&&NB[i].some(q=>q<NL&&(S.prov[q].c===me||my.has(q))))near[c]=1;for(const u of S.at[i]||[])if(!u.sea&&atWar(me,u.tag)){(host[c]=host[c]||{})[u.tag]=1}}
      for(const t of T)if(near[t]){const h=Object.keys(host[t]||{}),f=N.war.filter(e=>allied(t,e));if(h.length||f.length)v.push({t,by:al.filter(m=>atWar(m,t)),h})}}}
  N._cwg={d:S.day,w:N.war.length,v};return v}
window.coWarGap=coWarGap;/* 測試用 */
/* 我軍正在進攻或防守的空域裡一架我方飛機都沒有,別的空域卻有:手動鎖定或手動部署時才會這樣,提醒玩家 */
function airMiss(N){if(!S.exp||!N.war.length||N.airAuto&&!Object.keys(N.airLock||{}).length)return null;const tot=AIR_KEYS.reduce((s,k)=>s+((k==='ftr'||k==='cas')?N.stock[k]||0:0),0);if(tot<20)return null;
  const Z={};for(const b of S.battles||[]){if(b.E==null)continue;const z=PAZ[b.E],n=S.units.filter(u=>u.tag===N.tag&&!u.sea&&(u.att===b.E||u.p===b.E)).length;if(n)Z[z]=(Z[z]||0)+n}
  const rc=airReach(N.tag);let w=null;for(const z in Z){const g=(N.wing||{})[z]||{};if((g.ftr||0)+(g.cas||0)>=1||!rc.has(+z)||Z[z]<3)continue;if(!w||Z[z]>w.n)w={z:+z,n:Z[z]}}if(!w)return null;
  let f=null;for(const z in N.wing||{}){const n=(N.wing[z].ftr||0)+(N.wing[z].cas||0);if(n>=1&&(!f||n>f.n))f={z:+z,n}}return{...w,f}}
/* 政治點數現在能買的東西(只列現在按得下去的):決議(現在最有用的在前,和電腦用同一套估計)、特工、反情報、顧問。同一個決議有好幾個對象時算一項。
   short 是提醒上寫的三項:空著的顧問職位、最有用的決議、特工;tip 是全部,滑鼠移上去看 */
let _PPB={};
function ppBuys(N){const pp=Math.floor(N.pp||0),k=S.day+'|'+pp+'|'+N.tag+'|'+(N.adv||[]).length+'|'+JSON.stringify(N.decCd||0).length+'|'+spyOf(N).ag+spyOf(N).ci;if(_PPB.k===k&&_PPB.s===S)return _PPB.v;
  const dec=[],by={};for(const{id,t,D}of decList(N)){if(!decCheck(N,id,t).ok)continue;if(by[id]){by[id].m++;continue}let n=decName(D,t||'');if(D.targets)n=n.replace(/[::].*$/,'');let e='';try{e=fxText(decFx(D,t)).replace(/\(一次性[^)]*\)/g,'').replace(/[;;]移除條件[^;;]*/g,'').replace(/^獲得精神「[^」]*」(\(\d+ 天\))[::]/,'$1:')}catch(x){}dec.push(by[id]={id,n,c:decCost(N,D,t),e,m:1})}
  let rk=[];try{rk=N.war.length?ppRank(N).filter(x=>!x.w).map(x=>x.id):[]}catch(x){}const ix=x=>{const i=rk.indexOf(x.id);return i<0?99:i};dec.sort((a,b)=>ix(a)-ix(b));
  const adv=[],swp=[];if(p2On(N)){for(const a of p2Adv(N.tag)){const c=p2Cost(N,a);if(p2AdvState(N,a)!=='avail'||p2St(N).lock[a.role]>S.day||pp<c)continue;const cur=p2Role(N,a.role);(cur?swp:adv).push({n:a.n,c,e:p2AdvEffects(N.tag,a).join('、')+(cur?`(要換掉${cur.n})`:''),r:ADV_ROLE2[a.role]})}}
  else if(pp>=ADV_COST)for(const a of advList(N.tag)){if(!advHired(N).some(x=>x.role===a.role))adv.push({n:a.n,c:ADV_COST,e:ADV_TRAIT[a.tr].d,r:ADV_ROLE[a.role]})}
  const sp=spyOf(N),spy=[];if(sp.ag<SPY_MAX&&pp>=SPY_COST)spy.push({n:'特工',c:SPY_COST,e:`現在 ${sp.ag} / ${SPY_MAX} 名,可以派去收集情報、破壞工業、支援抵抗`});if(sp.ci<3&&pp>=CI_COST)spy.push({n:'反情報',c:CI_COST,e:`現在 ${sp.ci} / 3 級,降低敵方間諜的成功率`});
  const all=[...adv,...dec,...spy,...swp],pick=[...adv.slice(0,1),...dec.slice(0,adv.length?1:2),...spy.slice(0,1)];for(const x of all)if(pick.length<3&&!pick.includes(x))pick.push(x);
  const row=x=>`・${x.r?`顧問 `:''}${x.n}${x.m>1?`(${x.m} 個對象)`:''} ${x.c} 點${x.e?(x.e[0]==='('?x.e:`:${x.e}`):''}`;
  const v={n:all.length,short:pick.map(x=>x.r?`顧問${x.n}`:x.n).join('、'),tip:all.map(row).join('\n')};_PPB={k,s:S,v};return v}
const ppIdle=(N,b)=>b.n?`現在能買:${b.short}${b.n>3?`等 ${b.n} 項`:''}`:'決議都在冷卻或條件還沒到,可以先存著';
window.ppBuys=ppBuys;/* 測試用 */
function todoItems(N){const L=[];
  if(coupStab(N)<.15&&(N.lowStab||0)>0&&!coupSafe(N))L.push(['overview',coupTell(N)+'(點擊前往總覽頁)',true,'coup']);
  {const a=airMiss(N);if(a)L.push(['air',`${AZ[a.z].name}有 ${a.n} 個我國的師在作戰,但那裡沒有我國飛機${a.f?`(最多的在${AZ[a.f.z].name},${Math.round(a.f.n)} 架)`:''}(點擊前往空軍頁)`,false,'airMiss:'+a.z])}
  for(const x of coWarGap(N))L.push(['dip',`${nm(x.t)}正和你的盟友${x.by.slice(0,2).map(nm).join('、')}交戰,但你還沒和它開戰:你的部隊不能進入${x.h.length?`,境內卻有敵軍(${x.h.slice(0,3).map(nm).join('、')})`:''}。要打的話請宣戰(點擊前往外交頁)`,false,'coWar:'+x.t,{dip:x.t}]);
  if(N.autoDef&&(N._alyF||[]).length){const T=N._alyF.filter(t=>alive(t)&&atWar(N.tag,t)&&!(N.defPref||{})[t]);if(T.length)L.push(['army',`自動防禦沒有派兵去盟友對${T.map(nm).join('、')}的戰線。${ALLY_HINT}(點擊前往陸軍頁)`,false,'allyFr:'+T.slice().sort().join('-')])}
  for(const a of allyRisk(N))L.push(['army',allyRiskTxt(a)+'(點擊前往陸軍頁)',a.x>0,'alyR:'+a.t]);
  const F=N.focus||{cur:null,done:[]};if(!F.cur&&focusList(S.player).some(f=>focusAvail(N,f)))L.push(['focus','尚未選擇國策',false,'focus']);
  const sl=mods(N).slots-N.res.length;if(sl>0&&Object.keys(TECH).some(id=>techAvail(N,id)))L.push(['res',`研究槽空著 ${sl} 個`,false,'res']);
  if(N.autoFac)fillIdleLines(N);/* 自動補產線:同一天裡工廠數剛變動(例如城市收復、搬遷完成)時先補上,不顯示過時的閒置提醒 */
  const im=availMil(N)-lineFactories(N);if(im>0)L.push(['prod',`閒置軍工廠 ${im} 座`,false,'mil',{im}]);
  if(S.exp&&N.autoDef){const ms=occGuardMissing(N.tag);if(ms.length&&!occGuardPool(N).some(u=>u.type==='inf'&&u.og==null))L.push(['army',`${ms.length} 個佔領區缺守軍,自動防禦沒有可調的師(只從預備隊、未編組的師、沒有前線的集團軍、後方待命的師調兵;抵抗超過 60% 會被游擊隊切斷補給):${ms.slice(0,3).map(pname).join('、')}${ms.length>3?' 等':''}`])}
  // 裝備即將耗盡:最近一段時間用掉的(補充+訓練)比生產多,照這個速度 60 天內庫存會用完
  {const F=N.eqFL||(N.eqF&&S.day-N.eqF.d0>=10?{d:S.day-N.eqF.d0,...N.eqF}:null);if(F&&F.d>0&&N.war.length){let worst=null;
    for(const k of Object.keys(EQ)){const use=(F.re[k]||0)+(F.tr[k]||0),pr=F.pr[k]||0;const net=(use-pr)/F.d;if(net<=0||use<pr*1.5)continue;const days=(N.stock[k]||0)/net;if(days<60&&(!worst||days<worst[1]))worst=[k,days,pr,use]}
    if(worst)L.push(['prod',`${EQ[worst[0]].n}約 ${Math.max(0,Math.round(worst[1]))} 天後耗盡(最近 ${F.d} 天生產 ${fmt(Math.round(worst[2]))}、用掉 ${fmt(Math.round(worst[3]))})`,false,'eqOut:'+worst[0],{eq:worst[0]}])}}
  const ic=idleCiv(N);if(ic>=3){if(N._icD==null)N._icD=S.day;const dd=S.day-N._icD;/* 閒置多(10 座以上或四分之一以上)或閒置超過 30 天時改成醒目的顏色 */L.push(['build',`閒置民用工廠 ${ic} 座(沒有建造項目${dd>=15?`,已 ${dd} 天`:''}${(N.tradeCiv|0)>0?`;進口用掉 ${N.tradeCiv|0} 座,數字會隨貿易變動`:''})`,ic>=Math.max(10,N.cCiv*.25)||dd>=30,'civ'])}else N._icD=null;
  /* 交戰前線上、沒有進攻目標超過 30 天的集團軍:只會防守,不會主動進攻 */{const no=[];for(const A of N.armies||[]){const on=N.war.length&&A.front&&!A.front.border&&A.obj==null&&!A.reserve&&!A.hold&&armyUnits(N,A).length>=8;if(!on){A._no0=null;continue}if(A._no0==null)A._no0=S.day;/* 只提醒剛閒置的(30~90 天);更久的改在集團軍卡片上標「沒有進攻目標」,不再一直佔著待辦 */if(S.day-A._no0>=30&&S.day-A._no0<90)no.push(A.n)}
    if(no.length)L.push(['army',`${no.length} 個集團軍最近開始在交戰前線上沒有進攻目標,只會防守(${no.slice(0,2).join('、')}${no.length>2?' 等':''});要推進請在陸軍頁「設定進攻目標」;超過 90 天的不再列在這裡,改在集團軍卡片上標示`,false,'noGoal'])}
  {const rw=(N.armies||[]).reduce((a,A)=>a+(A._rear||0),0);/* 已有師團因為前線補給上限在後方待命:再訓練也上不了前線,說明原因(原本整個不提醒,看起來像提醒壞了) */const mo=S.exp?mobInfo(N):null;if(mo&&mo.pen>0){/* 超額動員:寫出代價與解法,這時不再提醒「沒有師團在訓練」 */L.push(['army',`動員率 ${(mo.r*100).toFixed(1)}%,超過門檻 ${((mo.r-mo.thr)*100).toFixed(1)} 點:軍工產出與建造速度${mo.pen<.005?'只降不到 1%':` −${Math.round(Math.min(1,mo.pen)*100)}%`}。${N.train.length?`取消訓練中的 ${N.train.length} 個師,或`:'可以'}解散後方的師團(選取後按「更多」)`,mo.pen>=.2])}
  else if(!N.train.length){if(N.war.length||!S.exp||postLastWar(N)==null/* 停戰後不再提醒;第一場仗開打前照舊 */)L.push(['army',rw?`沒有師團在訓練(後方還有 ${rw} 個師待命,前線補給已滿,可以先不訓練)`:'沒有師團在訓練',false,'train'])}
  else if(N.train.length&&!N.train.some(t=>t.paid)){const w=trainWait(N,N.train[0]);L.push(['army',`沒有師團在訓練(${N.train.length} 個在等待:${w})`,false,'trWait',{w}])}}
  // 生產卡住:訓練等裝備超過 30 天;訓練或補充缺的裝備沒有任何生產線在做
  {const st=N.train.filter(t=>!t.paid&&t.w0!=null&&S.day-t.w0>=30);if(st.length)L.push(['prod',`${st.length} 個師團訓練停滯超過 30 天(${trainWait(N,st[0])})${eqTight(N,st[0])}`,false,'stall',{n:st.length,w:trainWait(N,st[0])}]);
    const miss=new Set();for(const t of N.train){if(t.paid)continue;const tp=tplStats(N,t.t);for(const[k,v]of Object.entries(tp.eq))if(!OPT_EQ[k]&&(N.stock[k]||0)<v)miss.add(k)}
    const need={};for(const u of S.units){if(u.tag!==N.tag||u.sea||u.str>=.95)continue;const tp=UT(u);for(const[k,v]of Object.entries(tp.eq))if(!OPT_EQ[k])need[k]=(need[k]||0)+v*(1-u.str)}
    for(const k in need)if((N.stock[k]||0)<need[k])miss.add(k);
    const nl=[...miss].filter(k=>EQ[k]&&!N.lines.some(l=>l.eq===k&&l.f>0));if(nl.length)L.push(['prod',`缺${nl.map(k=>EQ[k].n).join('、')},沒有生產線在做(訓練或補充需要)`,false,'noLine:'+nl.join(),{nl}])}
  if(typeof mpShort==='function'&&mpShort(N)){const h=mpHelp(N);L.push(['dec',`人力快用完了(剩 ${Math.floor(N.mp)}k,每月 +${mpMonthly(N)}k)${h.length?':還有 '+h.length+' 個辦法,詳見日誌':''}`,true])}
  {const lk=lockLow(N)[0];if(lk)L.push(['airz',`${AZ[lk.z].name}已鎖定,自動部署不會補飛機:我國戰鬥機只剩 ${lk.my} 架,敵方 ${lk.en} 架`,true,'airz:'+lk.z,{z:lk.z}])}
  if((N.pp||0)>=500){const b=ppBuys(N);L.push(['dec',`政治點數 ${Math.floor(N.pp)} 點閒置,${ppIdle(N,b)}`,false,'pp',{tip:b.tip?`${b.tip}\n\n點擊前往決議;特工和顧問在同一頁(總覽)`:''}])}
  {const idleD=Math.floor(N.cDock-N.ships.reduce((a,s)=>a+Math.min(10,s.d||5),0)-(N.repD||0));if(N.cDock>0&&idleD>0)L.push(['prod',dockTxt(N,idleD),false,'dock'])}
  if(S.exp&&N.war.length){const si=surrenderInfo(N);if(si.total>=si.thr&&subjBound(N))L.unshift(['overview',`投降進度 ${siN(si)}/${Math.round(si.thr)}:已達門檻,但我國是${nm(N.over)}的附屬國,宗主國還在作戰時不會單獨投降`]);else if(si.total>=si.thr){const d=((3-S.day%7)+7)%7;L.unshift(['overview',`投降進度 ${siN(si)}/${Math.round(si.thr)}:已達投降門檻,${d?`${d} 天後`:'今天'}結算(每週一次;結算前降回門檻以下就不會投降)`])}else if(si.total>=si.thr*.8)L.unshift(['overview',`投降進度 ${siN(si)}/${Math.round(si.thr)},接近投降`])}
  if(S.exp){const tag=N.tag,seen=new Set(),ov=[];for(const u of S.units){if(u.sea||u.tag!==tag||seen.has(u.p))continue;seen.add(u.p);if(sideCount(tag,u.p)>provCap(u.p))ov.push(u.p)}UI.ovList=ov;if(ov.length)L.unshift(['over',`${ov.length} 個省份超出補給上限${ov.length===1?':'+pname(ov[0]):''}(組織度恢復變慢)`])}
  if(ocOn()){const n=ocCount(N.tag),c=ocCap(N.tag);if(n>c)L.push(['army',`遠洋運力超過上限(${n} / ${c} 師):遠洋部隊的組織度恢復與補充變慢`])}
  for(const x of embStuck())L.push(['emb',`${x.us.length} 個師在${pname(x.p)}上不了船,沒有前往${pname(x.dst)}:${x.why}(點擊選取這些師)`,false,'emb:'+x.p+':'+x.dst,{p:x.p,dst:x.dst}]);
  {const id=idleRear(N);UI.idleList=id.map(x=>x[0]);if(id.length){const n=id.reduce((a,x)=>a+x[1],0);L.push(['idle',`${n} 個師閒置在後方(沒有指派前線,或前線在海外、還沒渡海):${id.slice(0,2).map(x=>pname(x[0])+' '+x[1]+' 師').join('、')}${id.length>2?' 等':''}(點擊查看)`,false,'idle'])}}
  /* 庫存夠把現有的師全部再裝備一次,工廠卻還在做(不暫停) */if(S.exp&&N.lines.some(o=>o.f>0&&!lineGlut(N,o))){const G=N.lines.filter(l=>l.f>1&&lineGlut(N,l)&&lineSpare(N,l)>0);if(G.length)L.push(['prod',`${G.map(l=>`${EQ[l.eq].n} ${fmt(N.stock[l.eq])}`).filter((x,i,a)=>a.indexOf(x)===i).join('、')}:庫存夠現有的師再裝備一次,還有 ${G.reduce((a,l)=>a+l.f,0)} 座軍工廠在做,可以轉走 ${G.reduce((a,l)=>a+lineSpare(N,l),0)} 座(點擊前往生產頁)`,false,'glut'])}
  /* 庫存裡放著沒用的坦克、火砲、卡車(不暫停) */if(S.exp&&typeof spareNow==='function')for(const x of spareNow(N))L.push(['army',`庫存有 ${x.free} ${x.k==='art'?'門':'輛'}${EQ[x.k].n}沒有部隊使用,${x.n?`依「${x.tp}」範本夠編 ${x.n} 個師(其他裝備與人力另計)`:'目前沒有師團範本用到它'}(點擊前往陸軍頁)`,false,'spare:'+x.k]);
  {const sp=N.spy;if(sp&&sp.ag>0&&spyFree(N)>0)L.push(['dip',`${spyFree(N)} 名特工閒置(外交分頁選一個國家派任務)`,false,'spy'])}
  {/* 只在交戰中、而且前線對象還在交戰時提醒(和平時期或對象已不在交戰,「全部前線」本來就沒有地方去) */const nf=N.war.length?(N.armies||[]).filter(A=>A.front&&!A.front.border&&(!A.front.tgt||atWar(N.tag,A.front.tgt))&&A._hadF===false&&!A.hold&&armyUnits(N,A).some(u=>!u.sea)):[];if(nf.length)L.push(['army',`${nf.map(A=>A.n).slice(0,2).join('、')}${nf.length>2?' 等':''}${(()=>{const f=armyFar(N,nf[0]);return f?`在${f}待命:那邊的陸地上已經沒有走得到的敵人,前線要渡海才到得了(可以登陸、海運,或留著守海岸;點擊前往陸軍分頁)`:'的前線已消失,部隊在原地待命(點擊前往陸軍分頁重新指派)'})()}`])}
  {const b=(S.blk||[]).filter(x=>S.day-x.d<=20&&atWar(S.player,S.prov[x.E].c));UI.blkList=b.map(x=>x.E);if(b.length)L.unshift(['blk',b.length===1?`${b[0].n} 個師前往${pname(b[0].dst)}的移動在${pname(b[0].E)}受阻、已取消(點擊查看)`:`${b.length} 道移動命令途中受阻、已取消(點擊查看)`])}
  {const e=emptyWon(N);UI.emptyList=e;if(e.length)L.unshift(['empty',`${e.length===1?pname(e[0]):e.length+' 個省份'}的守軍已被擊退,目前沒有敵軍,派兵進入就能佔領(點擊查看)`])}
  {const r=rearLost(N);UI.rearList=r;if(r.length)L.unshift(['rear',`後方 ${r.length} 個省份被敵軍佔領${r.length===1?':'+pname(r[0]):''}(${rearWhy(r)},點擊查看)`])}
  {const h=typeof homeLostList==='function'?homeLostList(N.tag).filter(p=>!(UI.rearList||[]).includes(p)):[];UI.homeList=h;if(h.length){const D=S.hlD||{};const old=Math.max(0,...h.map(p=>D[p]!=null?S.day-D[p]:0));const en=h.reduce((s,p)=>s+(S.at[p]||[]).filter(d=>!d.sea&&atWar(N.tag,d.tag)).length,0);L.unshift(['home',`本土 ${h.length} 個省份被敵軍佔領${h.length===1?':'+pname(h[0]):''}(最久 ${old} 天,省內敵軍 ${en} 師,點擊查看)`])}}
  {const d=typeof fleetDangerList==='function'?fleetDangerList(N.tag):[];UI.fdList=d;if(d.length)L.unshift(['fdan',`${SEA(d[0].z).name}的我方艦隊有危險:${fleetWhy(d[0])}${d[0].to==null?'。周圍沒有能安全撤到的海域':''}${d.length>1?`(另有 ${d.length-1} 處)`:''}`])}
  const g=unguarded(N);UI.garList=g;if(g.length)L.unshift(['gar',`${g.length} 處重要城市或要塞沒有守軍(只剩殘兵也算)${g.length===1?':'+pname(g[0]):''}`]);
  {const w=weakGarrison(N);UI.weakList=w.map(x=>x.p);if(w.length)L.splice(g.length?1:0,0,['weak',`${w.length} 座重要城市守軍不足:${w.slice(0,2).map(x=>pname(x.p)+'('+x.why+')').join('、')}${w.length>2?' 等':''}`])}
  {const s=soonEmpty(N,g);UI.soonList=s.map(x=>x.p);if(s.length)L.splice((g.length?1:0)+(UI.weakList.length?1:0),0,['soon',`${s.length} 座重要城市沒有守軍,敵軍只隔 1 個省份:${s.slice(0,2).map(x=>pname(x.p)+'('+x.why+')').join('、')}${s.length>2?' 等':''}`])}
  return todoMerge(L)}
/* 同一個原因只說一次:缺裝備時,「快耗盡、沒有師在訓練、訓練停滯、沒有生產線、軍工廠閒置」合併成一則,並寫出解法 */
function todoMerge(L){const f=k=>L.find(x=>x[3]&&(x[3]===k||x[3].startsWith(k+':')));const nl=f('noLine'),st=f('stall'),tw=f('trWait'),im=f('mil'),eo=f('eqOut');const drop=new Set();
  if(nl){const ks=nl[4].nl,nm=ks.map(k=>EQ[k].n).join('、');const byEq=x=>x&&/^缺/.test(x[4].w)&&!/^缺人力/.test(x[4].w);const parts=[];
    if(byEq(st)){parts.push(`${st[4].n} 個師卡在訓練`);drop.add(st)}if(byEq(tw)&&(byEq(st)||!st)){if(!parts.length)parts.push('沒有師團能開始訓練');drop.add(tw)}
    if(eo&&ks.includes(eo[4].eq))drop.add(eo);if(im)drop.add(im);
    parts.push(im?`沒有生產線在做,但有 ${im[4].im} 座軍工廠閒著`:'沒有生產線在做');
    L[L.indexOf(nl)]=['prod',`缺${nm}:${parts.join(',')}(點擊前往生產頁)`,false,nl[3].replace('noLine','short')]}
  else if(st&&tw&&tw[4].w===st[4].w)drop.add(tw);
  return L.filter(x=>!drop.has(x))}
/* 提醒分級:紅色=不處理會失去東西,一定全部顯示;其他=會浪費東西,最多顯示 TODO_MAX 則,其餘收合 */
const TODO_MAX=3,TODO_RED=new Set(['gar','weak','soon','rear','home','fdan']);
const TODO_ORD=['coup','empty','blk','short','focus','res','over','stall','eqOut','noGoal','mil','civ','train','trWait','idle','spare','spy','pp','dock'];
function todoRed(x){return TODO_RED.has(x[0])||!!x[2]||x[0]==='overview'}
function todoRank(x){const k=(x[3]||x[0]).split(':')[0];const i=TODO_ORD.indexOf(k);return i<0?6.5:i}
// 打贏但尚未佔領:最近 15 天內我方(或盟軍)打退守軍的省份,現在仍由敵方控制、裡面沒有敵軍,而且我方有師團在相鄰省份
// 部隊目前的命令(選取清單用)
function unitOrder(u){if(u.sea)return (u.sea.para?'空降':u.sea.inv?'登陸':'海運')+'往'+pname(u.sea.dst);if(u.att!=null)return '進攻'+pname(u.att);
  if(u.path.length)return '前往'+pname(u.path[u.path.length-1])+(u.path.length>1?`(剩 ${u.path.length} 省)`:'');
  if(u.kp!=null)return '守住'+pname(u.kp);if(u.ck!=null)return '留守'+pname(u.ck);if(u.put)return '停在原地';const A=(N_(u.tag).armies||[]).find(a=>a.id===u.army);if(A&&A.hold)return '固守';return '待命'}
function emptyWon(N){const tag=N.tag,out=[];for(const r of S.btLog||[]){if(!r.won||r.why!=='守方撤退'||S.day-r.d1>15||!(r.at===tag||allied(tag,r.at)))continue;const E=r.E;if(out.includes(E)||!atWar(tag,S.prov[E].c))continue;
    if((S.at[E]||[]).some(u=>!u.sea&&atWar(tag,u.tag)))continue;if(!NB[E].some(q=>q<NL&&(S.at[q]||[]).some(u=>u.tag===tag&&!u.sea)))continue;out.push(E)}return out}
// 後方閒置:交戰中,不在前線、沒有移動或進攻、所屬集團軍沒有前線或進攻目標(固守與駐守除外)的師團,依省份合計;總數 6 師以上才提醒
/* 海域滑鼠提示:這片海域歸哪個空域(海軍轟炸機要放在那個空域才會攻擊這裡的敵艦)、我國有幾架海軍轟炸機在那裡 */
function seaAirTip(z){const a=SAZ?SAZ[z-NL]:-1;if(!(a>=0)||!AZ[a])return'';const N=S.player&&N_(S.player),w=N&&N.wing&&N.wing[a],n=Math.round(w&&w.nav||0);return `<div class="small mut">屬於${esc(AZ[a].name)}${N?` · 我國海軍轟炸機 ${n.toLocaleString('en')} 架 · 制空權 ${supPct(S.player,a)}%`:''}</div>`}
/* 海域滑鼠提示:這片海域有哪些國家的艦隊。他國艘數是概數(10 艘以上取到 5),敵方艦隊和我方主力比較強弱(估計) */
function seaFleetTip(z){const by={};for(const f of S.fleets){if(f.z!==z)continue;const o=by[f.tag]=by[f.tag]||{n:0,cap:0,ss:0,st:0};for(const k of SHIP_KEYS)o.n+=f.ships[k];o.cap+=f.ships.bb+f.ships.cv;o.ss+=f.ships.ss;o.st+=navStr(f)}
  const ks=Object.keys(by).filter(t=>by[t].n>0);if(!ks.length)return '';const pl=S.player;const mn=pl&&N_(pl)?mainFleet(N_(pl)):null;const ms=mn?navStr(mn):0;
  const approx=n=>n<10?`${n}`:`約 ${Math.round(n/5)*5}`;
  return ks.sort((a,b)=>(b===pl)-(a===pl)||by[b].st-by[a].st).map(t=>{const o=by[t],me=t===pl,en=pl&&atWar(pl,t);
    let cmp='';if(en&&ms>0){const r=o.st/ms;cmp=r>1.5?'<span style="color:#e8a07a">比我方主力艦隊強</span>':r>.67?'<span style="color:#e8c07a">和我方主力艦隊相當</span>':'<span style="color:#a7d38c">比我方主力艦隊弱</span>'}
    return `<div class="small">${flagHTML(t,'s')} ${esc(nm(t))}${en?'(敵方)':''}:${me?o.n:approx(o.n)} 艘${o.cap?`,主力艦 ${me?o.cap:approx(o.cap)}`:''}${o.ss&&o.ss<o.n?`,其中潛艇 ${me?o.ss:approx(o.ss)}`:o.ss===o.n?'(潛艇)':''}${cmp?` · ${cmp}(估計)`:''}</div>`}).join('')}
/* 「是我留的」:目前閒置的師記住所在省份 */function idleKeep(N){const ps=new Set(idleRear(N).map(x=>x[0]));let n=0;const L=idleRear.L||[];for(const u of L)if(ps.has(u.p)){u.idk=u.p;n++}return n}
function idleRear(N){idleRear.L=[];if(!N.war.length)return[];const tag=N.tag,by={};let n=0;const Am={};for(const A of N.armies||[])Am[A.id]=A;
  for(const u of S.units){if(u.tag!==tag||u.sea||u.gar||u.man||u.path.length||u.att!=null||u.idk===u.p/* 玩家說留在這裡就好 */)continue;const A=u.army!=null&&Am[u.army];if(A&&(A.front||A.obj!=null||A.hold||A.reserve)&&!overseasFromFront(N,A,u))continue;/* 前線在海外、還沒渡海的師也算閒置 *//* 預備隊不算閒置 */
    if(NB[u.p].some(q=>q<NL&&atWar(tag,S.prov[q].c)))continue;by[u.p]=(by[u.p]||0)+1;idleRear.L.push(u);n++}
  return n<6?[]:Object.entries(by).map(([p,c])=>[+p,c]).sort((a,b)=>b[1]-a[1])}
// 後方失地:本國省份被敵軍佔領,而且這塊敵佔區很小(3 省以內)、跟敵方主要佔領區不相連,也就是被包在我方後方
/* 30 天內才失守的寫滲透或空降;更早就被佔著的,是被我方包圍的敵軍 */function rearWhy(r){const old=r.filter(p=>S.prov[p].capD==null||S.day-S.prov[p].capD>=30).length;return old===r.length?'被我方包圍的敵軍還佔著':old?'有的是被包圍的敵軍,有的是滲透或空降':'敵軍滲透或空降'}
function rearLost(N){if(!S.exp||!N.war.length)return[];const tag=N.tag,seen=new Set(),out=[];const en=i=>atWar(tag,S.prov[i].c);
  for(let i=0;i<NL;i++){if(seen.has(i)||S.prov[i].o!==tag||!en(i))continue;const comp=[i],st=[i];seen.add(i);let big=false;
    while(st.length&&!big){const x=st.pop();for(const q of NB[x]){if(q>=NL||seen.has(q)||!en(q))continue;seen.add(q);comp.push(q);st.push(q);if(comp.length>3){big=true;break}}}
    /* 只算被我方領土包住的(四周陸地都是我方或盟友):正面戰線上失守的省份不算「後方」 */if(!big&&window.CAPT!=='oldrear'){const cs=new Set(comp);if(comp.some(x=>NB[x].some(q=>q<NL&&!cs.has(q)&&!friendly(tag,q))))continue}
    if(!big)for(const q of comp)if(S.prov[q].o===tag)out.push(q)}
  return out.sort((a,b)=>PV[b]-PV[a])}
// 戰時沒有守軍的重要城市:緊鄰敵軍控制區的城市(勝利點 3 以上、首都或 2 級以上要塞),或敵方有艦隊時的沿海大城(勝利點 8 以上)
function unguarded(N){if(!N.war.length)return[];const tag=N.tag;
  // 敵方艦隊開得到的海域(例如裏海沿岸的巴庫,敵方艦隊開不進去,就不算沿海威脅)
  const rz=new Set();{const q=[];for(const f of S.fleets)if(atWar(tag,f.tag)&&!rz.has(f.z)){rz.add(f.z);q.push(f.z)}for(let k=0;k<q.length;k++)for(const y of SEA(q[k]).n||[])if(!rz.has(y)){rz.add(y);q.push(y)}}
  const navy=rz.size>0;const out=[];
  for(let i=0;i<NL;i++){if(S.prov[i].c!==tag)continue;const cap=i===N.capital;if(PV[i]<3&&!cap&&!((S.prov[i].fort||0)>=2))continue;/* 2 級以上要塞的省份也算重要:丟了要塞線就難收回 */
    /* 有效守軍:兵力 30% 以上而且組織度 20% 以上;只剩殘兵(例如兵力、組織度都是 0 的盟軍師)時照樣列為沒有守軍 */
    if((S.at[i]||[]).some(u=>!u.sea&&(u.tag===tag||withus(tag,u.tag))&&u.str>=.3&&u.org>=.2))continue;
    const front=NB[i].some(q=>q<NL&&atWar(tag,S.prov[q].c));const coast=navy&&P[i].s.some(z=>rz.has(z))&&(PV[i]>=8||cap);
    if(front||coast)out.push(i)}
  return out.sort((a,b)=>PV[b]-PV[a])}
// 提早提醒:重要城市(勝利點 3 以上或首都)沒有守軍,敵軍師團只隔 1 個省份,而且中間那個省份沒有守軍、或敵軍戰力超過守軍防禦的 1.5 倍(前線守得穩的不列,避免後方城市一直跳提醒);已有師正在前往的也不列。
// g = 已經列為「沒有守軍」的省份,不重複
function soonWhy(N,i){const tag=N.tag,own=u=>!u.sea&&(u.tag===tag||withus(tag,u.tag))&&u.str>=.3&&u.org>=.2;
  if(S.prov[i].c!==tag||PV[i]<3&&i!==N.capital||(S.at[i]||[]).some(own))return null;
  let b=null;for(const q of NB[i]){if(q>=NL||!friendly(tag,q))continue;const E=[];for(const r of NB[q])if(r<NL&&r!==i)for(const u of S.at[r]||[])if(!u.sea&&u.str>=.3&&atWar(tag,u.tag))E.push(u);if(!E.length)continue;
    const D=(S.at[q]||[]).filter(own);if(!D.length){b={r:99,why:`中間的${pname(q)}也沒有守軍`};break}
    const w=(WIDTH[PT[q]]||8)*13,r=widthPow(E,q,true,w*1.5)/Math.max(1,widthPow(D,q,false,w));if(r>1.5&&(!b||r>b.r))b={r,why:`擋在前面的${pname(q)},敵軍約為守軍的 ${r.toFixed(1)} 倍`}}
  if(b&&S.units.some(u=>u.tag===tag&&!u.sea&&u.path.length&&u.path[u.path.length-1]===i))return null;return b}
function soonEmpty(N,g){if(!N.war.length)return[];const sk=new Set(g||[]),out=[];for(let i=0;i<NL;i++){if(S.prov[i].c!==N.tag||PV[i]<3&&i!==N.capital||sk.has(i))continue;const w=soonWhy(N,i);if(w)out.push({p:i,...w})}return out.sort((a,b)=>PV[b.p]-PV[a.p]||b.r-a.r)}
window.soonEmpty=soonEmpty;/* 測試用 */
// 戰時守軍不足的重要城市(勝利點 5 以上或首都,已有守軍):相鄰敵軍的進攻戰力超過守軍防禦的 1.5 倍;
// 或敵方有艦隊時,不在陸上前線、守軍不到 2 個師的沿海大城(勝利點 8 以上或首都),可能遭到登陸
function weakGarrison(N){if(!N.war.length)return[];const tag=N.tag;const navy=S.fleets.some(f=>atWar(tag,f.tag));const out=[];
  for(let i=0;i<NL;i++){if(S.prov[i].c!==tag)continue;const cap=i===N.capital;if(PV[i]<5&&!cap)continue;
    const D=(S.at[i]||[]).filter(u=>!u.sea&&(u.tag===tag||withus(tag,u.tag)));if(!D.length)continue;
    const E=[];for(const q of NB[i])if(q<NL)for(const u of S.at[q]||[])if(!u.sea&&atWar(tag,u.tag))E.push(u);
    const w=(WIDTH[PT[i]]||8)*13;
    if(E.length){const r=widthPow(E,i,true,w*1.5)/Math.max(1,widthPow(D,i,false,w));if(r>1.5)out.push({p:i,v:PV[i]*r,why:`鄰近敵軍約為守軍的 ${r.toFixed(1)} 倍`})}
    else if(navy&&P[i].s.length&&(PV[i]>=8||cap)&&D.length<PORT_N)out.push({p:i,v:PV[i],why:`沿海,只有 ${D.length} 師,可能遭到登陸`})}
  return out.sort((a,b)=>b.v-a.v)}
// 可以按「派兵增援」的省份:守軍不足的重要城市,或完全沒有守軍、會被直接走進去的城市(勝利點 3 以上或首都,旁邊有敵軍控制區,或沿海而敵方有艦隊)
function weakAt(N,p){if(S.prov[p].c!==N.tag||!N.war.length||skipDef(N.tag,p))return null;const w=weakGarrison(N).find(x=>x.p===p);if(w)return w;if(PV[p]<3&&p!==N.capital)return null;
  if((S.at[p]||[]).some(u=>!u.sea&&(u.tag===N.tag||withus(N.tag,u.tag))&&u.str>=.3&&u.org>=.2))return null;
  const front=NB[p].some(q=>q<NL&&atWar(N.tag,S.prov[q].c)),coast=P[p].s.length&&S.fleets.some(f=>atWar(N.tag,f.tag));if(front||coast)return{p,v:PV[p],why:'沒有守軍,敵軍可以直接開進來'};const s=soonWhy(N,p);return s?{p,v:PV[p],why:`城裡沒有守軍,敵軍只隔 1 個省份(${s.why})`}:null}
// 提醒的識別碼:種類 + 去掉數字的文字(數字變動仍算同一項;省份或內容不同就算新的提醒)
/* 艦隊危險警告的「撤回」:確認後把那片海域的我方艦隊開到最近的安全海域 */
/* 艦隊危險的原因:敵方艦隊、敵方海軍轟炸機,或兩者都有 */function fleetWhy(d){const a=[];if(d.ez!=null)a.push(`${d.ez===d.z?'同一海域':'旁邊的'+SEA(d.ez).name}的敵方艦隊約 ${d.r.toFixed(1)} 倍`);if(d.air)a.push(`敵方海軍轟炸機正在攻擊,約 ${d.air.days} 天會全部沉沒`);return a.join(';')}
/* 正在打、而且打不過的海戰:這片海域可以撤的我方艦隊(停著的;已經下令離開的不算)。格式同 fleetDangerList;沒有這種海戰時回傳 null,附近沒有安全海域時 to 是 null */
function navPull(z){z=+z;const me=S&&S.player;if(!me||!(z>=NL))return null;const fs=[];let fr=0,en=0;for(const f of S.fleets){if(f.z!==z)continue;if(atWar(me,f.tag))en+=navStr(f);else if(allied(me,f.tag)){fr+=navStr(f);if(f.tag===me&&!(f.path&&f.path.length)&&navStr(f)>0)fs.push(f)}}if(!fs.length||!(en>fr))return null;
  return{z,fs,to:fleetSafeZone(me,z,fs.reduce((a,f)=>a+fleetHP(f),0),fs.reduce((a,f)=>a+navStr(f),0)),ez:z,r:en/Math.max(1,fr),air:null,bt:1}}
const NAV_K=new Set(['navb','navs']);
function fleetPullGo(d){let n=0;const own=d.fs.reduce((a,f)=>a+navStr(f),0);for(const f of d.fs)if(S.fleets.includes(f)&&orderFleetSafe(f,d.to,own))n++;toast(n?`${n} 支艦隊撤往${SEA(d.to).name}。`:'艦隊無法抵達安全海域。'+straitTxt(S.player),n?'good':'warn');UI.dirty=true;UI._pb=null;pauseBadge();renderTodo();renderSel();renderPane(true)}
function fleetPull(d){if(!d||d.to==null)return;askYes(`把${SEA(d.z).name}的 ${d.fs.length} 支艦隊撤到${SEA(d.to).name}?\n・目前:${fleetWhy(d)}\n・${SEA(d.to).name}目前沒有比我方強的敵艦、沒有大批敵方海軍轟炸機,也不緊鄰敵方海岸${SEA(d.to).n.some(q=>q>=NL&&seaStrong(S.player,q,d.fs.reduce((a,f)=>a+navStr(f),0)))?'\n・注意:旁邊的海域還有較強的敵艦,附近沒有更安全的地方':''}${d.bt?'\n・離開這片海域要 2 天,走之前還會再挨打 1 天':''}`,d.bt?'撤退':'撤回','取消').then(y=>{if(y)fleetPullGo(d)})}
window.fleetPull=fleetPull;/* 測試用 */
/* 閒置越久,說法越有感覺;佇列裡還有船在造(只有一部分閒置)時不誇張 */function dockTxt(N,n){const d=N.dockD==null?0:S.day-N.dockD,y=Math.floor(d/365);if(d<182)return `閒置造船廠 ${n} 座`;const t=y>=1?`${y} 年`:'半年';if(N.ships.length)return `閒置造船廠 ${n} 座,已經${y>=1?' '+t:t}沒有用上`;return y<1?`閒置造船廠 ${n} 座,已經半年沒開工`:y<2?`閒置造船廠 ${n} 座:船塢長滿雜草(已閒置 1 年)`:`閒置造船廠 ${n} 座:工人開始在船塢種番茄(已閒置 ${y} 年)`}
const TODO_IC={focus:'📜',res:'🔬',prod:'🏭',build:'🏗️',army:'🪖',idle:'🪖',air:'✈️',airz:'✈️',navy:'⚓',yard:'⚓',dip:'✉️',dec:'📌'};
function todoSid(x){return x[3]?'#'+x[3]:x[0]+'|'+String(x[1]).replace(/\d+(\.\d+)?/g,'#').slice(0,60)}
/* 決議按鈕寫出決議名稱,不會每個都叫「執行(50)」 */
function decBtn(N,D,t){let n='';try{n=decName(D,t||'').replace(/[::]\s*$/,'')}catch(e){}return `<span class="decb"><span>${esc(n||'執行')}</span><small>${decCost(N,D,t||null)} 點</small></span>`}
/* 提醒清單展開時不蓋住部隊面板:只用面板上方的空間,放不下就在清單裡捲動 */
function fitTodo(){const el=$('todo'),b=$('selbar');if(!el||el.hidden)return;let mh='';if(b&&!b.hidden){const r=b.getBoundingClientRect(),e=el.getBoundingClientRect();if(r.right>e.left&&r.left<e.right)mh=Math.max(40,r.top-e.top-6)+'px'}if(el.style.maxHeight!==mh){el.style.maxHeight=mh;el.style.overflowY=mh?'auto':''}}
function renderTodo(){renderTodo0();fitTodo()}
function renderTodo0(){const el=$('todo');if(!el||!S.player||!UI.started)return;const N=N_(S.player);if(!N||!N.alive){el.hidden=true;return}
  const L0=todoItems(N);/* 玩家可以暫時忽略提醒:30 天、90 天,或直到情況改變(這項提醒消失一次)為止 */const sn=N.todoSn=N.todoSn||{};const now=new Set(L0.map(x=>todoSid(x)));
  for(const id in sn){const v=sn[id];if(v.ev)continue;if(v.u!=null?S.day>=v.u:!now.has(id)){delete sn[id];(N.todoIc=N.todoIc||{})[id]=1/* 關掉過、期限到了:再出現時只留小圖示 */}}
  const ic=N.todoIc||{},V0=L0.filter(x=>!sn[todoSid(x)]),IC=V0.filter(x=>ic[todoSid(x)]&&!todoRed(x)),V=V0.filter(x=>!IC.includes(x));const nSn=Object.keys(sn).length;el.hidden=!V.length&&!nSn&&!IC.length;const red=V.filter(todoRed),oth=V.filter(x=>!todoRed(x)).map((x,i)=>[x,i]).sort((a,b)=>todoRank(a[0])-todoRank(b[0])||a[1]-b[1]).map(x=>x[0]);
  const more=oth.length>TODO_MAX+1?oth.length-TODO_MAX:0;const L=red.concat(more&&!UI.todoAll?oth.slice(0,TODO_MAX):oth);
  /* 收合成一行:收合之後才出現的緊急提醒會讓這一行變紅 */
  if(UI.todoMin&&V.length){const ids=red.map(todoSid);UI.todoSeen=(UI.todoSeen||ids/* 剛開遊戲或讀檔:當時已有的不算新的 */).filter(i=>ids.includes(i));const nw=red.filter(x=>!UI.todoSeen.includes(todoSid(x)));
    const h=`<button class="sm tdc${nw.length?' alarm':''}" data-tdc="1" title="點擊展開">${nw.length?`新的緊急提醒:${esc(nw[0][1].slice(0,16))}${nw[0][1].length>16?'…':''}(共 ${V.length} 則)`:`${V.length} 則提醒(點擊展開)`}</button>`;if(el.innerHTML!==h)el.innerHTML=h;return}
  const h=(V.length?'<button class="sm ghost tdr" data-tdc="1" title="把提醒收成一行,不擋住地圖;有新的緊急提醒時會變紅">收合提醒</button>':'')+L.map(x=>{const[k,t]=x;return `<span class="tdw">${k==='overview'?'':`<button class="sm tdx" data-tdx="${esc(todoSid(x))}" title="不再提醒這一項(可以選多久,之後隨時能恢復)">×</button>`}<button class="sm${todoRed(x)?' alarm':''}" data-todo="${k}"${x[4]&&x[4].dip?` data-dip="${x[4].dip}"`:''} title="${x[4]&&x[4].tip?esc(x[4].tip):k==='gar'||k==='weak'||k==='soon'||k==='rear'||k==='home'||k==='idle'||k==='empty'||k==='blk'?'點擊依序查看這些省份':'點擊開啟'}">${esc(t)}</button>${k==='fdan'&&UI.fdList&&UI.fdList[0]&&UI.fdList[0].to!=null?'<button class="sm" data-fwd="1" title="把這片海域的我方艦隊開到最近的安全海域(會先問你)">撤回</button>':''}${k==='idle'?'<button class="sm" data-idk="1" title="這些師留在現在的省份,不再提醒閒置。只影響提醒,部隊照常受命令;移動到別的省份後會重新提醒">是我留的</button>':''}${k==='airz'?`<button class="sm" data-azu="${x[4].z}" title="解除鎖定,讓自動部署重新分配這個空域的飛機">交還自動部署</button>`:''}</span>`}).join('')
    +(more?`<button class="sm ghost tdr" data-tdm="1">${UI.todoAll?'收起':`還有 ${more} 則(點擊展開)`}</button>`:'')+(IC.length?`<span class="tdw" style="flex-wrap:wrap;justify-content:flex-end">${IC.map(x=>`<button class="sm ghost tdi" data-todo="${x[0]}"${x[4]&&x[4].dip?` data-dip="${x[4].dip}"`:''} style="width:auto;padding:2px 7px" title="${esc(x[1])}(你關掉過這項提醒,所以只留小圖示。點擊照樣會帶你過去;要恢復文字,點「已忽略」)" aria-label="${esc(x[1])}">${TODO_IC[x[0]]||'❗'}</button>`).join('')}</span>`:'')+(nSn||IC.length?`<button class="sm ghost tdr" data-tdr="1" title="查看並恢復忽略的提醒">已忽略 ${nSn+IC.length} 項(點擊查看、恢復)</button>`:'');if(el.innerHTML!==h){if(el.childNodes.length)morphPane(el,h);else el.innerHTML=h}}/* 只改有變的部分,按鈕不會在點擊途中被換掉 */
/* 已忽略的提醒:列出每一項和期限,可以逐項或全部恢復 */
function todoMuted(){const N=N_(S.player),sn=N.todoSn=N.todoSn||{},ic=N.todoIc||{};/* 小圖示的也列在這裡 */const at={};for(const x of todoItems(N))at[todoSid(x)]=x[1];const ks=[...Object.keys(sn),...Object.keys(ic).filter(k=>!sn[k]&&at[k])];if(!ks.length)return;
  const lim=v=>v.ev?'這局不再提醒':v.u!=null?`還有 ${Math.max(0,v.u-S.day)} 天`:'直到情況改變';
  askPick('已忽略的提醒:點一項就恢復它。',[...ks.map(k=>`恢復:${String(sn[k]?sn[k].t||k.replace(/^#/,''):at[k]).slice(0,34)}(${sn[k]?lim(sn[k]):'小圖示'})`),...(ks.length>1?['全部恢復']:[])]).then(i=>{if(i<0)return;if(i>=ks.length){N.todoSn={};N.todoIc={}}else{delete sn[ks[i]];delete ic[ks[i]]}renderTodo();toast(i>=ks.length?'已恢復全部提醒。':'已恢復這項提醒。','good')})}
function renderTop(){spdLock();if(!S.player){return}const N=N_(S.player);
  $('who').innerHTML=`${flagHTML(S.player)}<span>${esc(nm(S.player))}</span>`;
  const ships=S.fleets.filter(f=>f.tag===S.player).reduce((a,f)=>a+SHIP_KEYS.reduce((b,k)=>b+f.ships[k],0),0);
  const divs=S.units.filter(u=>u.tag===S.player).length;
  const c=[['政治點數',Math.floor(N.pp||0)],['戰爭支持',pct(N.ws||0)],['穩定度',pct(N.stab||0)],['人力',fmtK(N.mp)],['民用工廠',N.cCiv],['軍工廠',N.cMil+(lendOf(N)>0?` +${lendOf(N)} 外援`:lendOf(N)<0?` −${-lendOf(N)} 援外`:'')],['造船廠',N.cDock],['師團',divs],['艦艇',ships],['飛機',fmt(AIR_KEYS.reduce((a,k)=>a+(N.stock[k]||0),0))],['步兵裝備',fmt(N.stock.inf)],['世界緊張度',Math.floor(S.wt)+'%']];
  if(N.war.length)c.push(['交戰國',N.war.length]);
  const tip={};{const mp=moraleParts(N);const sm=a=>a.reduce((x,y)=>x+y[1],0);const tr=(t,cur)=>Math.abs(t-cur)<.005?'已接近目標':t>cur?'正在上升':'正在下降';
    const ts=clamp(sm(mp.ts),0,1),tw=clamp(sm(mp.tw),.02,1);
    tip['穩定度']=`目標值 ${pct(ts)},${tr(ts,N.stab||0)}(每天移動差距的 1%)。\n${stabEffTxt(N)}\n詳細來源見「總覽」分頁。`;
    tip['戰爭支持']=`目標值 ${pct(tw)},${tr(tw,N.ws||0)}(每天移動差距的 1.2%)。\n詳細來源見「總覽」分頁。`}
  /* 政治點數到上限 999:換顏色並寫明再累積會浪費 */const ppMax=(N.pp||0)>=999;if(ppMax)tip['政治點數']='政治點數已達上限 999,之後每天增加的點數都會浪費。'+(b=>ppIdle(N,b)+(b.tip?'\n'+b.tip:''))(ppBuys(N));
  $('chips').innerHTML=c.map(([a,b])=>a==='政治點數'&&ppMax?`<div class="chip" title="${esc(tip[a])}"><small>${a}</small><b style="color:#e8a040">${b} <span style="font-size:11px">已滿</span></b></div>`:`<div class="chip"${tip[a]?` title="${esc(tip[a])}"`:''}><small>${a}</small><b>${b}</b></div>`).join('');renderTodo();
  $('date').textContent=dstr(S.day)}
function stabEffTxt(N){const st=N.stab||0;const m=stabMult(N);const pol=Math.min(25,Math.max(0,.5-st)*50);
  return `目前效果:工廠與建造 ×${m.toFixed(2)}${N.war.length?`,投降進度 +${Math.round(pol)}`:''}${coupStab(N)<.15?`,${coupSafe(N)?'不算失地的部分低於 15%,但現在不會政變':coupRule(N)}`:''}。`}
function bar(v,cls){return`<div class="bar ${cls||''}"><i style="width:${clamp(v,0,1)*100}%"></i></div>`}
// 面板定時更新時只改有變的文字與屬性,不整頁換掉:按鈕留在原位,點擊、滑鼠提示、自動化測試的點擊都不會因為重畫而失效
function morphPane(el,html){const t=document.createElement('template');t.innerHTML=html;morphKids(el,t.content)}
function morphKids(a,b){const A=[...a.childNodes],B=[...b.childNodes];
  for(let i=0;i<B.length;i++){const x=A[i],y=B[i];
    if(!x){a.appendChild(y);continue}
    if(x.nodeType!==y.nodeType||x.nodeName!==y.nodeName||(x.nodeType===1&&(x.tagName==='INPUT'||x.tagName==='SELECT'||x.tagName==='TEXTAREA')&&x.outerHTML!==y.outerHTML&&document.activeElement!==x)){a.replaceChild(y,x);continue}
    if(x.nodeType===3||x.nodeType===8){if(x.nodeValue!==y.nodeValue)x.nodeValue=y.nodeValue;continue}
    if(x.nodeType!==1)continue;
    for(const at of [...x.attributes])if(!y.hasAttribute(at.name))x.removeAttribute(at.name);
    for(const at of [...y.attributes])if(x.getAttribute(at.name)!==at.value)x.setAttribute(at.name,at.value);
    if(x.tagName==='INPUT'||x.tagName==='SELECT'||x.tagName==='TEXTAREA'){continue}
    morphKids(x,y)}
  for(let i=A.length-1;i>=B.length;i--)A[i].remove()}
function renderPane(force){if(!UI.started)return;renderTodo();if(!force&&UI.paneDown)return;/* 滑鼠在面板上按著時不重畫:按下與放開之間換掉按鈕會讓點擊消失 */if(!force&&document.activeElement&&document.activeElement.tagName==='INPUT'&&$('pane').contains(document.activeElement))return;for(const b of $('tabs').children)b.classList.toggle('on',b.dataset.tab===UI.tab);
  const f={overview:paneOverview,prod:paneProd,build:paneBuild,res:paneRes,army:paneArmy,air:paneAir,navy:paneNavy,dip:paneDip}[UI.tab];
  const h=goneBar()+f();if(force||h!==UI._lastHtml){const st=$('pane').scrollTop;if(force||!UI._lastHtml)$('pane').innerHTML=h;else morphPane($('pane'),h);goneLock($('pane'));$('pane').scrollTop=st;UI._lastHtml=h;UI.paneT=performance.now()}
  // 外交分頁換了選取的國家:捲回上方的國家詳情
  if(UI.tab==='dip'&&UI.dipSel!==UI._dipShown){if(UI._dipShown!==undefined&&UI.dipSel)$('pane').scrollTo({top:0,behavior:'smooth'});UI._dipShown=UI.dipSel}}
// 投降進度(測試版):四項來源 + 抗戰意志的來源,全部寫在畫面上
function surrenderHTML(N,other){const si=!N.alive&&N.capSI?N.capSI:surrenderInfo(N);const r=Math.min(1,si.total/si.thr);const col=r>=.8?'#e0664a':r>=.5?'#d9a441':'#8dbb72';
  /* 不足 10 點時顯示一位小數:例如被殲滅 3 師只有 +0.4,不要顯示成 +0 看起來像沒算 */const spt=x=>'+'+(x>0&&x<10?x.toFixed(1):Math.round(x));
  const row=(a,b,c)=>`<div class="row" style="padding:2px 0"><span class="grow small" style="min-width:5.2em">${a}</span><span class="small mut">${b}</span><b class="small" style="min-width:44px;text-align:right;white-space:nowrap">${c}</b></div>`;
  const srcs=(N.spirits||[]).filter(s=>SPIRITS[s.id]&&SPIRITS[s.id].m.will).map(s=>{const x=SPIRITS[s.id].m.will*spiritLvEff(s);return `${SPIRITS[s.id].n} ${x>0?'+':''}${Math.round(x*100)}%`});
  let h=`<h2>${other?esc(nm(N.tag))+'的投降進度':'投降進度'}</h2><div class="row" style="border:0"><span class="grow"><b style="color:${col}">${siN(si)}</b> / 門檻 ${Math.round(si.thr)}</span></div>${!N.alive&&N.capSI?`<p class="small" style="color:#e07a6a">已於${dstr(N.capSI.d)}投降。以下是投降當下的進度(投降後領土與部隊已清空,不再重新計算)。</p>`:N.alive&&subjBound(N)?`<p class="small" style="color:#e0c070">${si.total>=si.thr?'已達投降門檻,但':''}${esc(nm(N.tag))}是${esc(nm(N.over))}的附屬國:宗主國還在作戰時,附屬國不會單獨投降,要等宗主國投降或停戰,或本土全部被佔領。</p>`:si.total>=si.thr?`<p class="small" style="color:#e07a6a">已達投降門檻。投降每週結算一次(${((3-S.day%7)+7)%7||'今'}${((3-S.day%7)+7)%7?' 天後':'天'});結算前降回門檻以下就不會投降。</p>`:''}
  <div style="height:8px;background:#2a2e27;border-radius:4px;overflow:hidden"><div style="height:100%;width:${r*100}%;background:${col}"></div></div>
  <p class="small mut" style="margin:6px 0">進度達到門檻就投降(所有國家同一套規則)。門檻 = 100 ×(1 + 抗戰意志)。附屬國(自治領、傀儡國)例外:宗主國還在作戰時不會單獨投降,要等宗主國投降或停戰,或本土全部被佔領。</p>`;
  h+=row('失去本土勝利點(殖民地不算)',`${Math.round(si.vp*100)}% × ${SURR_W.vp}`,spt(si.parts.vp));
  h+=row(N.cap0!=null&&N.cap0!==N.capital?`首都失守(遷都後,原首都${esc(pname(N.cap0))}被佔也算)`:'首都失守',si.capLost?`已 ${capLoseDays(N)} 天(20 分,30 天內升到 30 分,收復就歸零)`:'否',spt(si.parts.cap));
  h+=row('軍隊崩潰(這場戰爭被殲滅的師團)',`${si.dead} 師,${si.army>0&&si.army<.1?(si.army*100).toFixed(1):Math.round(si.army*100)}% × ${SURR_W.army}`,spt(si.parts.army));
  h+=row('政治崩潰(穩定度低於 50%)',`穩定度 ${Math.round((N.stab||0)*100)}%${Math.round(si.st*100)!==Math.round((N.stab||0)*100)?`,扣掉失地的影響後 ${Math.round(si.st*100)}%`:''}`,spt(si.parts.pol));
  {const d=Math.round(si.st*100)-Math.round((N.stab||0)*100);if(d>0)h+=`<p class="small mut" style="margin:2px 0 4px">穩定度 ${Math.round((N.stab||0)*100)}% 裡,有 ${d} 個百分點是失去勝利點造成的,這部分不重複算進政治崩潰;扣掉後是 ${Math.round(si.st*100)}%${si.st>=.5?',沒有低於 50%,所以政治崩潰 +0':`,低於 50% 的部分才算進政治崩潰`}。</p>`}
  h+=row('抗戰意志',srcs.length?srcs.join('、'):'無(只能由國策、事件取得)',`門檻 ${si.will>=0?'+':'−'}${Math.round(Math.abs(si.will)*100)}`);
  if(other&&N.alive){/* 敵國:列出還在對方手上的主要城市,讓玩家知道往哪裡推最有效 */
    const L=[];S.prov.forEach((q,i)=>{if(P[i].tag===N.tag&&PV[i]>0&&(!(N.hOwn>0)||!colonial(N.tag,i))&&!(q.c!==N.tag&&!allied(N.tag,q.c)))L.push(i)});
    L.sort((a,b)=>PV[b]-PV[a]||(b===N.capital)-(a===N.capital));
    const top=L.slice(0,8);
    h+=`<p class="small mut" style="margin:6px 0">失去本土勝利點和首都佔進度的大部分,打下殖民地不會增加進度;只把敵軍逼退不會增加進度,要包圍或擊潰才算「被殲滅」。地盤大小本身不算,勝利點少的省份吃再多也漲得慢。</p>`;
    if(top.length)h+=`<div class="small"><b>還在${esc(nm(N.tag))}手中的本土主要城市</b>(勝利點,佔下後的總進度增加約多少):</div>`+top.map(i=>{const cap=i===N.capital?` <span class="tag war">首都</span>`:'';
      const gain=PV[i]/Math.max(1,N.hOwn||N.vpOwn)*SURR_W.vp+(i===N.capital&&!si.capLost?SURR_W.cap:0);
      return `<div class="row" style="padding:2px 0"><span class="grow small">${esc(pname(i))}${cap}</span><span class="small mut">${PV[i]}</span><b class="small" style="width:44px;text-align:right">+${Math.round(gain)}</b></div>`}).join('')}
  return h}
// 總覽各區的標題可以點擊收合(記住選擇);沒有選過的區塊依預設:和平時收起「投降進度」,平常收起「情報機構」
const FOLD_DEF={'投降進度':N=>!N.war.length,'情報機構':()=>true};
// 規則說明預設收起;點開後會記住(集團軍、決議的只記在這一局的畫面上,其他存進瀏覽器)
function xoMap(){if(!UI.xo){UI.xo={};try{UI.xo=JSON.parse(localStorage.getItem('wf-xo')||'{}')||{}}catch(e){UI.xo={}}}return UI.xo}
function xo(k,t,body){return body?`<details class="small xo"${xoMap()[k]?' open':''}><summary data-act="xo" data-k="${esc(k)}" style="cursor:pointer;color:#a9b39a">${t}</summary><div class="mut" style="margin:2px 0 4px">${body}</div></details>`:''}
function xoToggle(k){const m=xoMap();if(m[k])delete m[k];else m[k]=1;const keep={};for(const q in m)if(!q.includes(':'))keep[q]=1;try{localStorage.setItem('wf-xo',JSON.stringify(keep))}catch(e){}}
function foldSecs(h,N){UI.fold=UI.fold||{};const parts=h.split(/<h2(?=[ >])/);let out=parts[0];
  for(const c0 of parts.slice(1)){const g=c0.indexOf('>'),at=c0.slice(0,g),c=c0.slice(g+1);const e=c.indexOf('</h2>');if(e<0){out+='<h2'+c0;continue}const t=c.slice(0,e),k=t.replace(/<[^>]*>/g,'').trim(),body=c.slice(e+5);
    const fd=UI.fold[k]!=null?UI.fold[k]:!!(FOLD_DEF[k]&&FOLD_DEF[k](N));
    out+=`<h2${at} class="fold" data-act="fold" data-k="${esc(k)}" role="button" aria-expanded="${!fd}" style="cursor:pointer"><span class="mut" style="display:inline-block;width:1em">${fd?'▸':'▾'}</span>${t}</h2>${fd?'':`<div>${body}</div>`}`}
  return out}
function paneOverview(){const N=N_(S.player);const f=N.fac?S.fac[N.fac]:null;
  let h=`<div class="row" style="border:0;gap:12px">${flagHTML(S.player,'big')}<div class="grow"><b style="font:900 22px/1.1 'Noto Serif TC',serif">${esc(nm(S.player))}</b><div class="mut small">${esc(N.leader)} · ${IDEO[N.ideo]} · ${f?esc(f.n)+(f.m.filter(x=>alive(x)).length===1?'(目前只有我國)':''):'未加入陣營'}</div></div></div>`;
  const st=[['勝利點',N.vp],['省份',N.provs],['民用工廠',N.cCiv],['軍工廠',N.cMil+(lendOf(N)>0?`(另有外援 ${lendOf(N)} 座)`:lendOf(N)<0?`(其中 ${-lendOf(N)} 座的產能援助他國)`:'')],...(typeof chiRouteText==='function'&&chiRouteText(N)?[['援華運輸',chiRouteText(N),'對日戰爭期間,援助要有路才運得進來,超過上限的部分不會送達。蘇聯走西北公路;美國等海外援助走滇緬公路(仰光失守就中斷)和駝峰航線(和美國一起作戰後可以開通,運量逐年增加),控制緬北的密支那後可修中印公路。']]:[]),['造船廠',N.cDock],['人力',fmtK(N.mp)+(!N.alive?'':'(每月 +'+mpMonthly(N)+'k'+(()=>{const g=mpTarget(N),e=mpNow(N);if(!N.mpm||g>=N.mpm*.98&&e>=N.mpm*.98)return'';const lost=Math.round((1-g/N.mpm)*100);return lost>0?`;${mpLostTxt(N,lost)}${Math.abs(e-g)>N.mpm*.02?',人力會在約 3 個月內逐步'+(g<e?'減少':'恢復'):''}`:''})()+')')],['戰鬥機 / 其他飛機',fmt(N.stock.ftr)+' / '+fmt(N.stock.cas+N.stock.bmb+N.stock.nav+N.stock.trp)],['研究槽',N.res.length+' / '+mods(N).slots],['破交損失',pct(N.raid)],['轟炸損失',pct(N.bombDmg)],['殲敵師團',N.stat.killDiv,'由我軍打下最後一擊的師。'],...(N.stat.asKill?[['協助殲滅',N.stat.asKill,'盟友或其他國家殲滅敵軍時,我軍就在隔壁一起圍著的師數。不算在「殲敵師團」裡。0.55.1 起才開始計算。']]:[]),['被殲滅師團',N.stat.lostDiv,'整個師團被消滅(被包圍、無處可退)的次數。打輸撤退的師團不算在內。'],...(N.stat.capt?[['被俘師團',N.stat.capt,'盟友投降時退不回來、在它境內被俘的師。不算在「被殲滅師團」裡。0.50 起才開始計算。']]:[]),['傷亡人力(估計)',N.stat.mpLoss!=null?fmtK(N.stat.mpLoss):'—','補充兵員用掉的人力,加上被消滅師團剩下的兵力。佔領區的守軍被游擊隊打傷也算,所以沒有戰爭時也會增加。舊存檔從 0.33.1 起才開始累計。']];
  h+=`<div class="grid2">${st.map(([a,b,t])=>`<div class="stat"${t?` title="${esc(t)}"`:''}><small>${a}</small><b>${b}</b></div>`).join('')}</div>`;
  if(S.exp)h+=surrenderHTML(N);
  {const R=relations();const coFoes=t=>{const L=N.war.filter(e=>alive(e)&&atWar(t,e)).sort((x,y)=>(N_(y).major?1:0)-(N_(x).major?1:0));return L.length?`(${L.slice(0,3).map(nm).join('、')}${L.length>3?` 等 ${L.length} 國`:''})`:''};const chips=(a,c,x)=>a.length?a.map(t=>`<button class="sm ghost" data-act="seldip" data-k="${t}" style="border-color:${c}">${flagHTML(t,'s')} ${esc(nm(t))}${x?esc(x(t)):''}</button>`).join(''):'<span class="small mut">無</span>';
   h+=`<h2>敵我關係</h2><div class="small mut">點國名可到外交分頁查看;地圖下方的「敵我」模式會用顏色標出所有國家。</div>
   <div class="small" style="margin-top:6px;color:${REL.war[0]}"><b>交戰中</b></div><div class="btns">${chips(R.war,REL.war[0])}</div>
   <div class="small" style="margin-top:6px;color:${REL.ally[0]}"><b>同陣營盟友</b></div><div class="btns">${chips(R.ally,REL.ally[0])}</div>
   ${R.co.length?`<div class="small" style="margin-top:6px;color:${REL.co[0]}"><b>有共同敵人(不是盟友)</b> <span class="mut">括號裡是共同的敵人;對方和你的其他敵人不一定在打仗</span></div><div class="btns">${chips(R.co,REL.co[0],coFoes)}</div>`:''}
   ${R.pot.length?`<div class="small" style="margin-top:6px;color:${REL.pot[0]}"><b>敵人的盟友(尚未交戰,可能參戰)</b></div><div class="btns">${chips(R.pot,REL.pot[0])}</div>`:''}`}
  {const F=N.focus||{cur:null,prog:0,done:[]};const cf=F.cur&&focusById(S.player,F.cur);
  h+=`<h2>國策</h2><div class="row"><span class="grow">${cf?`<b>${esc(cf[1])}</b><div class="small mut">${esc(cf[2])} · 剩 ${Math.max(1,Math.ceil((focusDays(cf,N)-F.prog)/focusRate(N)))} 天</div>`:'<span style="color:#e8c27a">尚未選擇國策</span><div class="small mut">國策是國家的長期方針,每項需 '+(hasFocus2(S.player)?'35、70 或 105':'35 或 70')+' 天,完成後獲得工廠、科技、兵力或戰爭藉口。已完成 '+F.done.length+' / '+focusList(S.player).length+'。</div>'}</span>${cf?bar(F.prog/focusDays(cf,N)):''}<button class="sm${cf?'':' pri'}" data-act="focus">國策樹</button>${cf?'<button class="sm ghost" data-act="focusx" title="進度會保留,之後再選會接著做">停止</button>':''}</div>`;{const d=cpxLeft(N);if(d)h+=`<div class="row"><span class="grow"><b>首都丟了</b><div class="small mut">還有 ${d} 天可以決定接下來怎麼辦,選了當天生效。</div></span><button class="sm pri" data-act="cpx">決定</button></div>`}if(N.smAsk&&!N.war.length)h+=`<div class="row"><span class="grow"><b>請別國幫忙</b><div class="small mut">還沒決定請哪一國來蓋工廠。</div></span><button class="sm pri" data-act="smx">選一個國家</button></div>`}
  {const O=overseasInfo(N);if(O.length){h+=`<h2>海外防務</h2><p class="small mut" style="margin:0 0 4px">和本土陸路不相連的領土(隔著盟國控制的省份仍算相連)。敵軍=相鄰省份的交戰國師數。點地名在地圖上查看。${ovHome(N)!==N.capital?`首都目前在${esc(pname(N.capital))},本土以${esc(pname(ovHome(N)))}所在的地區計算。`:''}</p><table class="small" style="width:100%"><tr class="mut"><td>地區</td><td>省份</td><td>我軍</td><td>盟軍</td><td>敵軍</td><td>狀態</td></tr>`+O.map(o=>`<tr><td><a href="#" data-act="gop" data-k="${o.top}">${esc(pname(o.top))}</a>${o.n>1?` 等`:''}</td><td>${o.n}</td><td>${o.my}</td><td>${o.al}</td><td>${o.en}</td><td style="color:${o.st==='交戰中'?'#e8a07a':o.st==='兵力不足'?'#e8c07a':'#9c9'}">${o.st}</td></tr>`).join('')+'</table>'}}
  {const sp=spyOf(N);h+=`<h2>情報機構</h2><div class="row"><span class="grow">特工 <b>${sp.ag}</b> / ${SPY_MAX}(空閒 ${spyFree(N)})· 反情報等級 <b>${sp.ci}</b> / 3<div class="small mut">特工可在外交分頁對選取的國家執行任務。反情報降低敵方間諜成功率。${sp.stolen?`敵方至今竊取了我們 ${sp.stolen} 項科技(我們沒有損失,只是對方省下研究時間)。`:''}</div>${sp.ops.map(o=>`<div class="small">${flagHTML(o.t,'s')} ${SPY_OPS[o.k].n}:剩 ${o.d} 天</div>`).join('')}</span><span style="display:flex;flex-direction:column;gap:4px"><button class="sm" data-act="spyrec" ${(N.pp||0)<SPY_COST||sp.ag>=SPY_MAX?'disabled':''}>招募特工(${SPY_COST})</button><button class="sm" data-act="spyci" ${(N.pp||0)<CI_COST||sp.ci>=3?'disabled':''}>提升反情報(${CI_COST})</button>${(()=>{const w=[];if(sp.ag>=SPY_MAX)w.push('特工已滿');else if((N.pp||0)<SPY_COST)w.push(`招募需要 ${SPY_COST} 點(目前 ${Math.floor(N.pp||0)})`);if(sp.ci<3&&(N.pp||0)<CI_COST)w.push(`反情報需要 ${CI_COST} 點`);return w.length?`<span class="small mut">${w.join(';')}</span>`:''})()}</span></div>`;
  const occN=S.prov.reduce((a,q,i)=>a+(i<NL&&q.c===S.player&&occupiedForeign(i)?1:0),0);
  if(occN){const R=resArr();let avg=0;S.prov.forEach((q,i)=>{if(i<NL&&q.c===S.player&&occupiedForeign(i))avg+=R[i]});avg/=occN;
    h+=`<h2>佔領區</h2><p class="small mut">你控制 ${occN} 個外國省份,平均抵抗程度 ${pct(avg)}。</p>${(()=>{const g={};S.prov.forEach((q,i)=>{if(i<NL&&q.adm&&q.adm.by===S.player&&q.c===S.player){const k=admDue(q)+'|'+q.o;(g[k]=g[k]||[]).push(i)}});return Object.entries(g).map(([k,L])=>{const[d,o]=k.split('|');L.sort((a,b)=>PV[b]-PV[a]);return `<p class="small">暫管中:${L.slice(0,3).map(i=>esc(pname(i))).join('、')}${L.length>3?` 等 ${L.length} 省`:''},${dstr(+d)}歸還${esc(nm(o))}。</p>`}).join('')})()}${xo('occ','抵抗的規則',`抵抗會降低當地工廠產出;超過 60% 時游擊隊會襲擊駐軍(最多每 5 天 −0.5% 兵力,最低到七成),並破壞補給線(補給路線每經過一個這樣的省份,戰力計算多算 1 格距離)${S.exp?';如果當地守軍兵力合計不到 0.7,游擊隊會<b>切斷補給</b>:補給線無法通過,省內城市也不能當補給中心(地圖「抵抗」模式標成紅色)。陸軍頁的「自動派守備到佔領區」可以自動派兵':''}。抵抗會隨佔領時間變強;佔領國打輸、對方流亡政府還在作戰時也會變強,和會劃走的地較弱。被征服國家的抵抗超過 85%、當地沒有駐軍,而且你在戰爭中失利時,可能起義復國。在省份駐紮部隊可以壓制抵抗(地圖「抵抗」模式可查看)。${S.exp?'<br><b>抵抗下降</b>:守軍兵力合計 1.4 以上(約 2 個滿編師;勝利點 10 以上的城市要 2.1,約 3 個)時,抵抗每 5 天降 1 個百分點,直到底線。底線看佔領政策:寬容 25%、標準 40%、高壓 55%;原主國停戰或滅亡後是 10%、15%、25%。佔領國每失去 10% 勝利點,底線 +5 點(最多 +25)。':''}`)}<div class="btns">${Object.entries(OCC_POL).map(([k,o])=>`<button class="sm${(N.occPol||'std')===k?' pri':''}" data-act="occpol" data-k="${k}" title="${o.d}">${o.n}</button>`).join('')}</div><p class="small mut">${OCC_POL[N.occPol||'std'].d}</p>`}}
  const lt=leaderTrait(N);
  h+=`<h2>${S.exp&&N.tag==='JAP'?'首相 <span class="small mut">(裕仁天皇在位)</span>':'國家首領'}</h2><div class="row"><span class="grow"><b>${esc(N.leader)}</b>${lt?` <span class="tag">${esc((S.exp?ltrNm(N):N.ltr)||LEADERS[N.tag])}</span><div class="small mut">${lt.d}</div>`:'<div class="small mut">沒有特殊效果</div>'}</span></div>`;
  h+=`<h2>民心</h2><div class="row"><span class="grow"><b>戰爭支持度</b> ${pct(N.ws||0)}${(N.ws||0)<.25?'<div class="small" style="color:#e8a07a">低於 25%,無法主動宣戰</div>':''}${xo('ws','說明','影響人力增長與組織恢復。民主國家要靠世界緊張度與遭受攻擊來提高;低於 25% 時無法主動宣戰。')}</span>${bar(N.ws||0,'y')}</div>
    <div class="row"><span class="grow"><b>穩定度</b> ${pct(N.stab||0)}<div class="small mut">${stabEffTxt(N)} · 戰爭疲勞 ${pct(N.weary||0)}</div>${xo('stab','說明','影響:低於 50% 時工廠產出與民用建造變慢(最多 ×0.75),並增加戰時投降進度(最多 +25);不算失地扣分的部分低於 15% 連續超過 90 天後,每天有 1% 的機率政變;中國的軍閥是否服從也看穩定度。<br>戰爭疲勞:來自傷亡(每傷亡可動員人口的 1%,+1%;人口以開戰時和現在較多的為準)、被殲滅的師團(每師 +0.4%)與戰略轟炸,每天自然消退約 0.2%;會降低穩定度目標(疲勞 × 40%)與戰爭支持目標(疲勞 × 50%)。')}</span>${bar(N.stab||0,(N.stab||0)<.3?'r':'')}</div>`;
  {const mp=moraleParts(N);const sum=a=>a.reduce((x,y)=>x+y[1],0);const sg=v=>(v>=0?'+':'−')+Math.abs(Math.round(v*100))+'%';
    const det=(L,cur,lo,nm,rate)=>{const t=clamp(sum(L),lo,1);const dir=Math.abs(t-cur)<.005?'已接近目標':t>cur?'正在上升':'正在下降';
      return `<details class="small"><summary>${nm}目標值 ${pct(t)}(目前 ${pct(cur)},${dir})</summary><p class="mut" style="margin:2px 0">${nm}每天往目標值移動差距的 ${rate}。國策、決議的一次性加減會改變目前值,之後一樣會慢慢回到目標值;精神與顧問則會改變目標值本身。</p>${L.filter(x=>Math.abs(x[1])>=.005).map(x=>`<div class="row" style="padding:1px 0"><span class="grow">${esc(x[0])}</span><span class="num" style="color:${x[1]<0?'#e8866a':'#9fcf7f'}">${sg(x[1])}</span></div>`).join('')}</details>`};
    h+=det(mp.ts,N.stab||0,0,'穩定度','1%')+det(mp.tw,N.ws||0,.02,'戰爭支持','1.2%')}
  if(S.exp)h+=spiritsHTML(N)+decisionsHTML(N);
  if(p2On(N))h+=p2AdvPane(N);else{
  h+=`<h2>顧問</h2><p class="small mut">政治點數 ${Math.floor(N.pp||0)}(每日 ${ppRate(N)<0?'−':'+'}${Math.abs(ppRate(N)).toFixed(1)}${guarUpkeep(N)?`,已扣掉維持保證 ${guarUpkeep(N).toFixed(1)}`:''})。聘用一位顧問需要 ${ADV_COST} 點,每個職位一人,換人不退點數。</p>`;
  const hired=advHired(N);
  for(const[r,rn]of Object.entries(ADV_ROLE)){const cur=hired.find(a=>a.role===r);const cand=advList(S.player).filter(a=>a.role===r&&(!cur||a.id!==cur.id));
    h+=`<div class="row"><span class="grow"><small class="mut">${rn}</small><div>${cur?`<b>${esc(cur.n)}</b> <span class="small mut">${ADV_TRAIT[cur.tr].d}</span>`:'<span class="mut">空缺</span>'}</div>${cand.map(a=>`<div class="small">${esc(a.n)}:${ADV_TRAIT[a.tr].d} <button class="sm" data-act="hire" data-k="${a.id}" ${(N.pp||0)<ADV_COST?`disabled title="政治點數不足(需要 ${ADV_COST})"`:''}>聘用</button>${(N.pp||0)<ADV_COST?` <span class="small mut">(政治點數不足)</span>`:''}${cur?` <span class="small mut">(將取代${esc(cur.n)})</span>`:''}</div>`).join('')}</span></div>`}}
  if(!S.exp&&S.player==='SOV'&&S.day<PURGE_END)h+=`<p class="small" style="color:#e8c27a">大清洗後遺症:1942 年 6 月前,紅軍攻擊 −30%、防禦 −15%。</p>`;
  h+='<h2>戰爭</h2>';
  if(!N.war.length)h+='<p class="mut">目前和平。到「外交」分頁可以製造戰爭藉口、結盟或保證他國獨立。</p>';
  else h+=N.war.filter(alive).map(t=>{const ws=warScore(S.player,t);return`<div class="row">${flagHTML(t,'s')}<span class="grow">${esc(nm(t))}</span><span class="small mut" title="我方角度:正數表示我方佔優">戰況</span>${bar(.5+ws/2,ws<0?'r':'')}<span class="num small">${ws>=0?'+':''}${Math.round(ws*100)}</span><button class="sm ghost" data-act="ctbgo" data-k="${t}" title="到外交分頁看各國對${esc(nm(t))}的擊傷、損失、投入兵力">各國貢獻</button></div>`}).join('');
  {const aw=allyWarFoes(N);if(aw.length)h+='<p class="small" style="color:#e0b050">盟友正在和'+aw.map(t=>esc(nm(t))).join('、')+'作戰,我國還沒參戰。盟友遭到大國或我國鄰國攻擊時,我國會自動參戰;盟友主動開戰時,只有少數情況會拉我國進去(例如德國進攻蘇聯),盟友因為保證別國而開戰時不會。想參戰可以到「外交」分頁選對方,按「加入盟友的戰爭」(準備 7 天)。</p>'}
  const lf=UI.logF||'all';const cat=l=>l.c||logCat(l.msg);
  h+='<h2>戰報與紀錄</h2>'+(S.mTop?`<div class="ltop"><span class="small mut">${S.mTop.y} 年 ${S.mTop.m} 月最重要的事</span><br>${linkPlaces(esc(S.mTop.msg))}</div>`:'')+'<div class="btns" style="margin-bottom:4px">'+LOG_CATS.map(([k,n])=>`<button class="sm${lf===k?' pri':''}" data-act="logf" data-k="${k}">${n}</button>`).join('')+'</div>'+((()=>{const LL=lf==='loss'?(S.lossLog||[]):S.log.filter(l=>lf==='all'||cat(l)===lf);const n=UI.logN||40;return ((lf==='loss'?'<p class="small mut" style="margin:2px 0 4px">斷補給、被擊退後沒有補給、被包圍殲滅、艦隊損失過半或覆沒、主力艦被擊沉、登陸船團受損。保留最近 100 條,不會被其他紀錄擠掉,也不受自動暫停設定影響。</p>':'')+LL.slice(0,n).map(l=>`<div class="log ${l.kind}"><span class="d">${dstr(l.d)}</span>${linkPlaces(esc(l.msg))}${logAir(l.msg)}${l.dt?` <button class="sm ghost" data-act="logdt" data-k="${esc(l.d+'|'+l.msg.slice(0,40))}">${UI.logDt===l.d+'|'+l.msg.slice(0,40)?'收起':'詳細'}</button>${UI.logDt===l.d+'|'+l.msg.slice(0,40)?`<div class="small mut">${linkPlaces(esc(l.dt))}</div>`:''}`:''}${l.n>1?` <b class="mut" title="同樣的訊息在 10 天內出現了 ${l.n} 次(是 ${l.n} 件不同的事,不是重複記錄);日期是最後一次">(10 天內 ${l.n} 次)</b>`:''}</div>`).join('')||'<p class="small mut">目前沒有這類紀錄。</p>')+(LL.length>n?`<button class="sm ghost" data-act="logmore">顯示更早的紀錄(還有 ${LL.length-n} 條;最多保留最近 300 條)</button>`:'')})());
  return foldSecs(h,N)}
/* 通商破壞:現在還能用的辦法和各能降到多少(和 computeRaid 同一條公式);都沒有就不寫 */
function raidHelpHTML(N){const r=N.raid||0;if(!S.exp||r<.005)return'';const L=[],to=x=>`${pct(r)} → ${pct(x)}`,go=(k,t)=>` <button class="sm" data-act="raidgo" data-k="${k}">${t}</button>`;
  if(typeof d8On==='function'&&d8On()){const D=DECISIONS.d8_convoy,c=1-Math.min(.9,mods(N).raidDef||0),x=d=>r/c*(1-Math.min(.9,(mods(N).raidDef||0)+d)),sp=(N.spirits||[]).find(s=>s.id==='d8_convoy');
    if(sp)L.push(`<b>護航動員</b>:執行中${sp.until?`,還有 ${Math.max(0,sp.until-S.day)} 天`:''}。結束後會回到 ${pct(x(-D8.RAID))},要再執行一次。`);
    else if(condOK(D.vis,N)){const ck=decCheck(N,'d8_convoy');L.push(`<b>護航動員</b>(決議,${decCost(N,D)} 點,維持 ${D8.DAYS} 天):減產 ${to(x(D8.RAID))},期間造艦速度 −${pct(D8.SHIP)}。${ck.ok?'':`<span style="color:#e8a07a">${esc(ck.why)}</span>`}${go('dec','到決議')}`)}}
  for(const id in RAID_T){const T=TECH[id];if(!T||has(N,id))continue;const g=`減產 ${to(r*RAID_T[id])}`;if(N.res.some(x=>x.id===id))L.push(`<b>${T.n}</b>:研究中,完成後${g}。`);
    else if(techAvail(N,id))L.push(`<b>${T.n}</b>(研究,約 ${techCost(N,id)} 天):完成後${g}。${go('res','到研究')}`);
    else if(id==='asw1')L.push(`<b>${T.n}</b>(要先研究${T.r.filter(x=>!has(N,x)).map(x=>`「${TECH[x].n}」`).join('、')}):完成後${g}。${go('res','到研究')}`)}
  return L.length?`<div class="small" style="margin:4px 0 8px"><span style="color:#e0c070">敵方潛艇的通商破壞讓產量和進口資源少 ${pct(r)}。${L.some(x=>/→/.test(x))?'可以降低的辦法:':''}</span>${L.map(x=>`<div>・${x}</div>`).join('')}</div>`:''}
function paneProd(){const N=N_(S.player);/* 每日產量和實際結算同一套:動員率、穩定度、破交、轟炸都算進去 */const mobM=S.exp&&typeof mobInfo==='function'?mobInfo(N).mult:1,stM=stabMult(N);const used=lineFactories(N),av=availMil(N);
  let h=`<h2>軍工廠生產線</h2><p class="small mut">已分配 ${used} / ${av} 座軍工廠。效率會隨時間提高(上限 ${pct(mods(N).prodCap)})。${N.raid+N.bombDmg>0?`目前因破交與轟炸減產 ${pct(1-(1-N.raid)*(1-N.bombDmg))}。`:''}${stM<.995?`穩定度低,減產 ${pct(1-stM)}。`:''}${mobM<.995?`動員率超過門檻,減產 ${pct(1-mobM)}。`:''}下面的每日產量已經算進這些減產。</p>`+raidHelpHTML(N)+mobHtml(N);
  for(const l of N.lines){const rm=lineResMult(N,l.eq),out=l.f*l.eff*(1-N.raid)*(1-N.bombDmg)*stabMult(N)*mobM*(1+(mods(N).milOut||0)+(AIR_EQ[l.eq]?(mods(N).airOut||0):(mods(N).nonAirOut||0)))*rm/eqCost(N,l.eq,undefined,l.g);const lk=lineKey(l);const gq=isGenEq(l.eq)&&l.g!=null;
    // 缺資源時直接寫出缺什麼、產量剩幾成(玩家才能決定要繼續造,還是把工廠轉去別的產線)
    const nd=RES_NEED[l.eq]||{},sh=N.rr?Object.keys(nd).filter(k=>Math.round(N.rr[k]*100)<100):[];
    const rs=sh.length?`<div class="small" style="color:#d9a066">缺${sh.map(k=>`${RES[k]}(滿足 ${Math.round(N.rr[k]*100)}%)`).join('、')}:產量只剩 ${Math.round(rm*100)}%</div>`:'';
    /* 庫存換算成「可以再裝備幾個師」(依現有師團的平均編制);超過現有師數時提醒可能造太多 */
    const ex=(()=>{let tot=0,nd=0;for(const u of S.units)if(u.tag===N.tag&&!u.sea){const v=UT(u).eq[l.eq];if(v){tot+=v;nd++}}if(!nd)return'';const per=tot/nd,x=Math.floor((N.stock[l.eq]||0)/per);if(x<1)return'';
      return x>=Math.max(10,nd)?`<div class="small" style="color:#e0c070">庫存夠再裝備約 ${x} 個師,比現有用這項裝備的 ${nd} 個師還多。沒有要擴軍的話,可以把工廠轉去其他產線。${l.f>1&&lineSpare(N,l)>0&&N.lines.some(o=>o!==l&&o.f>0&&!lineGlut(N,o))?` <button class="sm" data-act="lspare" data-k="${lk}" title="留下補充損耗要用的工廠,其他的照比例分給還缺的產線">轉走 ${lineSpare(N,l)} 座</button>`:''}</div>`:` · 夠再裝備約 ${x} 個師`})();
    /* 裝備代數:可以改造哪一代;有更新的一代時提示升級(效率剩六成) */
    const gsel=gq?(()=>{const mx=genMax(N,l.eq),lo=l.eq==='inf'?1:0;let o='';for(let g=lo;g<=mx;g++)o+=`<option value="${g}"${g===l.g?' selected':''}>${genName(l.eq,g)}</option>`;return mx>lo?` <select data-lgen="${lk}" title="改造另一代:效率剩 ${Math.round(genKeep(N)*100)}%(新一代較貴、較強;舊一代便宜,效率不掉)" style="padding:0 2px;background:#1f2320;color:#efe6cf;border:1px solid #555;border-radius:4px">${o}</select>`:''})():'';
    const gup=gq&&genMax(N,l.eq)>l.g?`<div class="small" style="color:#9fc3e0">可以改造 ${genLabel(l.eq,genMax(N,l.eq))}(係數 ×${GEN_EQ[l.eq].f[genMax(N,l.eq)].toFixed(2)},目前 ×${GEN_EQ[l.eq].f[l.g].toFixed(2)}) <button class="sm" data-act="lgen" data-k="${lk}" data-v="${genMax(N,l.eq)}" title="這條產線改造新一代:效率變成目前的 ${Math.round(genKeep(N)*100)}%,之後再慢慢回升">升級到新一代</button></div>`:'';
    h+=`<div class="row"><span class="grow"><b>${gq?genLabel(l.eq,l.g):EQ[l.eq].n}</b>${gsel}<div class="small mut">${perDay(out,l.eq)} · 庫存 ${fmt(N.stock[l.eq])}${ex.startsWith(' ·')?ex:''}</div>${ex.startsWith(' ·')?'':ex}${rs}${gup}</span>${bar(l.eff/mods(N).prodCap,'y')}<button class="sm" data-act="lf" data-k="${lk}" data-v="-1" title="減 1 座工廠(按住 Shift 減 5)">−</button><input type="number" min="0" data-lfn="${lk}" value="${l.f}" title="直接輸入工廠數,按 Enter 套用" style="width:3.2em;padding:1px 3px;background:#1f2320;color:#efe6cf;border:1px solid #555;border-radius:4px;text-align:center"><button class="sm" data-act="lf" data-k="${lk}" data-v="1" title="加 1 座工廠(按住 Shift 加 5)">+</button>${l.f?'':`<button class="sm ghost" data-act="ldel" data-k="${lk}" title="這條產線目前 0 座工廠:移除整條產線">移除</button>`}</div>`}
  {const old=N.lines.filter(l=>isGenEq(l.eq)&&l.g!=null&&l.f>0&&genMax(N,l.eq)>l.g);if(old.length)h+=`<div class="btns"><button class="sm" data-act="lgenall" title="把所有還在做舊一代的產線改造成最新一代:每條效率剩 ${Math.round(genKeep(N)*100)}%,之後慢慢回升">全部升級到最新代(${old.length} 條)</button></div>`}
  const can=Object.keys(EQ).filter(k=>(!EQ[k].exp||S.exp)&&(isGenEq(k)?!N.lines.some(l=>l.eq===k&&l.g===genMax(N,k)):!N.lines.some(l=>l.eq===k))&&(!EQ[k].tech||has(N,EQ[k].tech)));
  if(can.length)h+=`<div class="btns">${can.map(k=>`<button class="sm" data-act="addline" data-k="${k}">+ ${isGenEq(k)?genLabel(k,genMax(N,k)):EQ[k].n}</button>`).join('')}</div>`;
  h+=`<div class="row"><label class="grow" style="cursor:pointer"><input type="checkbox" data-act="autofac"${N.autoFac?' checked':''}> <b>新工廠自動補進生產線</b> <span class="small" style="color:${N.autoFac?'#9c6':'#e8a07a'}">(目前:${N.autoFac?'開啟':'關閉'})</span><div class="small mut">新增的軍工廠(新建、國策、收復或搬遷回來)依照原本生產線的比例補進去;你自己空出來的不會被補回。新增的造船廠補到現有的造艦項目(每項最多 10 座)。</div></label><button class="sm" data-act="autoline" title="依照目前的需求重新分配全部生產線(會改動已排好的部分)">全部重新分配</button></div>`;
  h+=paneResources(N);
  h+=`<h2>庫存</h2><div class="grid2">${Object.keys(EQ).filter(k=>!EQ[k].exp||S.exp).map(k=>`<div class="stat"><small>${EQ[k].n}</small><b>${fmt(N.stock[k])}</b>${isGenEq(k)&&N.stock[k]>=1?`<div class="small mut">${genStock(N,k).map((c,g)=>c>=1?`${genName(k,g)} ${fmt(c)}`:'').filter(Boolean).join(' · ')}</div>`:''}</div>`).join('')}</div>`+(S.exp?'<p class="small mut">步兵裝備、火砲與坦克分代:補充與訓練先用最新的一代;庫存有較新的一代時,部隊每 5 天換掉約一成舊裝備(約 50 天換完),換下的回到庫存。</p>':'');
  {const F=N.eqFL||(N.eqF&&S.day-N.eqF.d0>=5?{d:S.day-N.eqF.d0,...N.eqF}:null);
    if(F){const ks=Object.keys(EQ).filter(k=>(F.pr[k]||0)+(F.re[k]||0)+(F.tr[k]||0)>=.5);const f=v=>v?fmt(Math.round(v)):'—';
    h+=`<h2>裝備流向</h2><p class="small mut">最近 ${F.d} 天:生產多少、補充現有師團用掉多少、訓練新師團用掉多少。每天先替訓練中的師團付裝備,再補充戰損的師團;庫存不夠時,補充會先停,師團就一直維持缺額。</p>
    <div class="row small mut"><span class="grow">裝備</span><span class="num" style="width:56px">生產</span><span class="num" style="width:56px">補充</span><span class="num" style="width:56px">訓練</span></div>`+
    ks.map(k=>`<div class="row small"><span class="grow">${EQ[k].n}</span><span class="num" style="width:56px">${f(F.pr[k])}</span><span class="num" style="width:56px">${f(F.re[k])}</span><span class="num" style="width:56px">${f(F.tr[k])}</span></div>`).join('')}}
  if(S.exp&&typeof genProgHTML==='function')h+=genProgHTML(N);
  h+=`<h2 id="yard">造船廠</h2><p class="small mut">共 ${N.cDock} 座造船廠,每艘船最多使用 10 座。${repYardTxt(N)}</p>`;
  N.ships.forEach((s,i)=>{h+=`<div class="row"><span class="grow"><b>${SHIPS[s.t].n}</b><div class="small mut">${Math.round(s.prog)} / ${SHIPS[s.t].cost}${s.hold?'<span style="color:#e0c070"> · 已完工,附近海域被敵方艦隊控制,留在港內等待下水</span>':''}</div></span>${bar(s.prog/SHIPS[s.t].cost)}<label class="small"><input type="checkbox" data-act="rep" data-i="${i}" ${s.rep?'checked':''}> 重複</label><button class="sm" data-act="sd" data-i="${i}" data-v="-1">−</button><span class="num" style="width:1.6em">${s.d}</span><button class="sm" data-act="sd" data-i="${i}" data-v="1">+</button><button class="sm ghost" data-act="sup" data-i="${i}"${i?'':' disabled'} title="往前排一位:造船廠不夠時從最後一項開始縮減,排越前面越晚被縮減" aria-label="往前排">↑</button><button class="sm ghost" data-act="sdel" data-i="${i}" aria-label="移除">✕</button></div>`});
  const sc=SHIP_KEYS.filter(k=>has(N,SHIPS[k].tech));
  h+=N.cDock?`<div class="btns">${sc.map(k=>`<button class="sm" data-act="addship" data-k="${k}">+ ${SHIPS[k].n}</button>`).join('')}</div><div class="btns"><button class="sm" data-act="autoship" title="把閒置的造船廠排滿驅逐艦、潛艇、巡洋艦(勾選重複);戰艦與航艦請自行安排">自動分配</button></div>`:'<p class="mut small">沒有造船廠。可以在「建造」分頁的沿海省份建造。</p>';
  return h}
function paneResources(N){if(!N.rp)return '';let h=`<h2>戰略資源</h2><p class="small mut">進口占用 ${N.tradeCiv||0} 座民用工廠;出口多得 ${N.exportCiv||0} 座。</p>${xo('rsc','說明',`生產線需要資源,不足時產出最多降到 ${(()=>{const rp=mods(N).resPen||0,f=Math.round((.3+.7*Math.min(1,rp))*100);return f===30?'30%':`${f}%(一般國家 30%,${rp<0?'國家精神加重':'國家精神等減輕'}了缺資源的懲罰;造船廠不受影響,仍是 30%)`})()};石油也是裝甲師、飛機與艦隊的燃料,缺油會降低它們的戰力。每進口 ${CIV_PER} 單位資源占用 1 座民用工廠;出口則讓你多得民用工廠。交戰國之間不貿易,也不和敵人的盟友貿易(兩國有互不侵犯條約時例外)。`)}`;
  h+=`<div class="row" style="font-size:12px"><span style="width:3.5em"></span><span class="grow mut">產量 / 需求 · 進口 · 出口</span><span class="mut" style="width:3em">滿足</span><span style="width:5.2em"></span></div>`;
  for(const k of RES_KEYS){const p=N.rp[k],d=N.rd[k],i=(N.ri&&N.ri[k])||0,x=(N.rx&&N.rx[k])||0,r=N.rr[k];
    h+=`<div class="row"><b style="width:3.5em">${RES[k]}</b><span class="grow small num">${p.toFixed(1)} / ${d.toFixed(1)}${i?` · <span style="color:#a7d38c">+${i.toFixed(0)}</span>`:''}${x?` · <span style="color:#e8a07a">−${x.toFixed(0)}</span>`:''}</span><span class="num small" style="width:3em;${r<1?'color:#e8a07a':''}">${Math.round(r*100)}%</span><button class="sm" data-act="imp" data-k="${k}" data-v="-1">−</button><button class="sm" data-act="imp" data-k="${k}" data-v="1">進口</button></div>`}
  if(N.oilStk>0)h+=`<div class="small" style="color:#e8c98a">${oilTxt(N)}</div>`;
  {const w=N.tradeAuto!==false&&N.tradeWhy?RES_KEYS.filter(k=>N.rr[k]<1&&N.tradeWhy[k]):[];if(w.length)h+=`<div class="small" style="color:#e8a07a">${w.map(k=>`${RES[k]}沒有補足:${esc(N.tradeWhy[k])}`).join('<br>')}</div>`}
  if(N.trade.length)h+=`<div class="small mut">貿易夥伴:${N.trade.map(t=>`<span style="white-space:nowrap">${flagHTML(t.from,'s')} ${RES[t.r]} ${Math.round(t.amt*10)/10}</span>`).join('、')}</div>`;
  {const b=blkTxt(N);if(b)h+=`<div class="small" style="color:#e8a07a">${esc(b)}</div>`}
  h+=grvPane(N);
  h+=`<div class="row"><span class="grow"><b>自動貿易</b><div class="small mut">每 30 天自動補足短缺的資源(缺口 0.25 以上就進口;貿易最多占用 30% 的民用工廠)。</div></span><button class="sm${N.tradeAuto!==false?' pri':''}" data-act="tradeauto" style="${tw('自動中','改為自動')}">${N.tradeAuto!==false?'自動中':'改為自動'}</button></div>`;
  return h}
function paneBuild(){const N=N_(S.player);const civ=Math.max(0,consCiv(N));const sm=stabMult(N);
  const ex=[];if(N.tradeCiv)ex.push(`進口資源佔 ${N.tradeCiv} 座`);if(N.exportCiv)ex.push(`出口收入 +${N.exportCiv} 座`);if(sm<.995)ex.push(`穩定度偏低 ×${sm.toFixed(2)}`);for(const j of S.smxJ||[]){if(j.h===S.player)ex.push(j.left>0?`派去${nm(j.t)}幫忙 ${SMX.USE} 座(還要 ${j.left} 天)`:`${nm(j.t)}替我國做事 +1 座`);else if(j.t===S.player&&j.left<=0)ex.push(`替${nm(j.h)}做事 1 座(還有 ${j.e-S.day} 天)`)}
  let h=`<h2>建造</h2><p class="small mut">${N.cCiv} 座民用工廠,其中 ${Math.round((.12+(mods(N).consumer||0))*100)}% 用於民生${ex.length?','+ex.join(','):''};實際 <b>${civ}</b> 座可投入建造。工廠依佇列順序分配,每項工程最多 10 座,所以排在前面的先蓋好。</p>`;
  const sp=UI.prov>=0&&S.prov[UI.prov].c===S.player&&S.prov[UI.prov].o===S.player?UI.prov:-1;
  h+=`<p class="small">${sp>=0?`建造地點:<b>${esc(pname(sp))}</b>(${slotsUsed(sp)} / ${S.prov[sp].sl} 格)`:UI.prov>=0&&S.prov[UI.prov].c===S.player?`選取的${esc(pname(UI.prov))}是佔領地,還不是我國領土。`:'目前會自動選擇最適合的省份。先在地圖上點選你的省份,可以指定地點。'}</p>`;
  /* 選取的省份蓋不了:按下去之前就寫明會改建在哪裡 */
  {const w=UI.prov>=0&&S.prov[UI.prov].c===S.player?UI.prov:-1;if(w>=0){const by={};for(const k in BUILD){if(k==='fort')continue;const q=buildSpot(N,k,w);if(q!=null)(by[q]=by[q]||[]).push(BUILD[k].n)}const L=Object.entries(by);
    if(L.length)h+=`<p class="small" style="color:#e8c27a">目前選取的${esc(pname(w))}不能蓋:${L.map(([q,n])=>+q<0?`${n.join('、')}(相連的領土也沒有地方,不會排入)`:`${n.join('、')}(會改建在<b>${esc(pname(+q))}</b>)`).join(';')}。要蓋在其他地方,請先在地圖上點選那個省份。</p>`}}
  {const w=UI.prov>=0&&S.prov[UI.prov].c===S.player?UI.prov:-1;if(w>=0&&fortLv(N,w)>=3)h+=`<p class="small" style="color:#e8c27a">${esc(pname(w))}的要塞已滿 3 級${N.cons.some(c=>c.p===w&&c.b==='fort')?'(含排隊中的)':''},不能再蓋。</p>`}
  {const ic=idleCiv(N);if(ic>0)h+=`<div class="row" style="border:0"><span class="grow small" style="color:#e8c27a">閒置民用工廠 ${ic} 座${(N.tradeCiv|0)>0?`<span class="mut">(進口貿易用掉 ${N.tradeCiv|0} 座;自動貿易增減進口時,閒置數也會跟著變)</span>`:''}</span><button class="sm pri" data-act="fillcons">填滿:排 ${Math.ceil(ic/10)} 項${consN(N)}</button></div>`}
  h+=`<div class="row" style="border:0"><label class="grow small" style="cursor:pointer"><input type="checkbox" data-act="autocons"${N.autoCons?' checked':''}> 自動排建造:民用工廠閒置時,自動排入${consN(N)}(地點自動選)</label></div><div class="row" style="border:0"><span class="grow small">填滿和自動排建造要蓋</span>${[['mil','軍工廠'],['civ','民用工廠']].map(([k,n])=>`<button class="sm${(N.consK==='civ'?'civ':'mil')===k?' pri':''}" data-act="consk" data-k="${k}">${n}</button>`).join('')}</div>`;
  h+=`<div class="btns">${Object.entries(BUILD).map(([k,b])=>`<button data-act="build" data-k="${k}">+ ${b.n}</button>`).join('')}</div><p class="small mut">要塞不佔建築格,每級讓守軍防禦 +22%,最多 3 級,適合蓋在邊境。防空砲也不佔建築格,最多 5 級,能削弱敵方轟炸與近接支援並擊落敵機。</p>`;
  if(typeof bwHTML==='function')h+=bwHTML();h+='<h2>建造佇列</h2>';
  if(!N.cons.length)h+='<p class="mut">沒有進行中的工程。</p>';
  /* 照現在的順序分配民用工廠(和每天結算同一個算法),調整後馬上看得到 */{let cv=consCiv(N);for(const c of N.cons){c.f=Math.max(0,Math.min(10,cv));cv-=c.f}}
  N.cons.forEach((c,i)=>{const rate=(c.f||0)*mods(N).cons*.11*(1+(c.bst||0));const left=rate?Math.ceil((BUILD[c.b].cost-c.prog)/rate):'—';h+=`<div class="row"><span class="grow"><b>${BUILD[c.b].n}</b><div class="small mut">${esc(pname(c.p))}${c.want!=null?`<span style="color:#e0c070">(原本選${esc(pname(c.want))},${c.wy?`那裡${esc(c.wy)}`:'無法建造'},改建在此)</span>`:''} · ${c.f||0} 座工廠 · ${left==='—'?'還沒分到民用工廠,有空閒的工廠時開始':`約 ${left} 天`}</div></span>${bar(c.prog/BUILD[c.b].cost)}<label class="small" title="完工後自動再排一座同樣的建築(原地蓋滿就換到其他省份)"><input type="checkbox" data-act="crep" data-i="${i}" ${c.rep?'checked':''}> 重複</label><button class="sm ghost" data-act="cup" data-i="${i}" aria-label="往前移" title="往前移" ${i?'':'disabled'}>▲</button><button class="sm ghost" data-act="cdn" data-i="${i}" aria-label="往後移" title="往後移" ${i<N.cons.length-1?'':'disabled'}>▼</button><button class="sm ghost" data-act="cdel" data-i="${i}" aria-label="取消">✕</button></div>`});
  return h}
function slotsUsed(p){const q=S.prov[p];const N=N_(S.player);return q.civ+q.mil+q.dock+N.cons.filter(c=>c.p===p&&c.b!=='fort'&&c.b!=='aa').length}
function paneRes(){const N=N_(S.player);const m=mods(N);
  let h=`<h2>研究</h2><div class="btns"><button class="pri" data-act="tree">開啟科技樹</button></div>`;
  for(let i=0;i<m.slots;i++){const r=N.res[i];if(r){const c=techCost(N,r.id);h+=`<div class="row"><span class="grow"><b>${TECH[r.id].n}</b><div class="small mut">剩約 ${Math.ceil((c-r.prog)/m.res)} 天</div></span>${bar(r.prog/c)}<button class="sm ghost" data-act="rdel" data-i="${i}" aria-label="取消">✕</button></div>`}else h+=`<div class="row"><span class="grow mut">空的研究槽</span></div>`}
  /* 剛排入的科技在原位保留 6 秒(標示已排入),列表不會立刻上移,連點同一個位置不會排到下一項 */const jr=UI.resJust||{};const just=id=>jr[id]&&Date.now()-jr[id]<6000&&N.res.some(r=>r.id===id);
  const avAny=TECHS.filter(t=>techAvail(N,t.id)||just(t.id)).sort((a,b)=>a.y-b.y);/* 分類篩選:選了分類就顯示這一類的全部 */const cat=UI.resCat&&avAny.some(t=>t.l===UI.resCat)?UI.resCat:null;const avAll=cat?avAny.filter(t=>t.l===cat):avAny;const av=UI.resAll||cat?avAll:avAll.slice(0,10);
  h+=`<div class="btns" style="flex-wrap:wrap"><button class="sm${cat?' ghost':' pri'}" data-act="rescat" data-k="">全部 ${avAny.length}</button>${TECH_LINES.map(([k,n])=>{const c=avAny.filter(t=>t.l===k).length;return c?`<button class="sm${cat===k?' pri':' ghost'}" data-act="rescat" data-k="${k}">${n} ${c}</button>`:''}).join('')}</div>`;
  h+=`<h2>可研究</h2><p class="small mut">${cat?`「${(TECH_LINES.find(x=>x[0]===cat)||[,''])[1]}」`:''}共 ${avAll.length} 項${!cat&&avAll.length>10?(UI.resAll?',全部顯示':`,依年份顯示最早的 10 項;可以用上面的分類篩選`):''}。完整的分支與前置關係請看<a href="#" data-act="tree">科技樹</a>。${!cat&&avAll.length>10?` <button class="sm ghost" data-act="resall" style="${tw('只顯示 10 項','顯示全部')}">${UI.resAll?'只顯示 10 項':'顯示全部'}</button>`:''}</p>`+av.map(t=>`<div class="row"><span class="grow"><b>${t.n}</b> <span class="tag">${t.y}</span><div class="small mut">${t.d}</div></span><span class="small mut num">${techCost(N,t.id)} 天</span>${just(t.id)?'<button class="sm" disabled>已排入</button>':`<button class="sm" data-act="research" data-k="${t.id}" ${N.res.length>=m.slots?'style="opacity:.5" title="研究槽已滿,請先取消一項研究"':''}>研究</button>`}</div>`).join('');
  return h}
// 外交頁:別國的動員率與裝備。盟友和附屬國直接看得到;敵國和中立國要先派特工「收集情報」
function infoDipHTML(T){if(!S.exp||typeof eqState!=='function')return '';const pl=S.player,own=allied(pl,T.tag)||T.over===pl||N_(pl).over===T.tag;
  if(!own&&!intelOn(pl,T.tag))return '<div class="small mut">動員率、裝備:未知(派特工「收集情報」可以查看)</div>';return mobDipHTML(T)+eqDipHTML(T,own)}
function eqDipHTML(T,own){const pl=S.player,s=eqState(T.tag);
  return `<div class="small mut" title="庫存和全軍編制需要量相比。見底:補不滿現有的師,或庫存不到編制的 2%;吃緊:不到 10%"><span style="color:${s.out.length?'#e8a07a':s.low.length?'#e8c27a':'inherit'}">${esc(eqStateTxt(T.tag))}</span>${own?'':`(情報到 ${dstr(N_(pl).intel[T.tag])})`}</div>`}
// 外交頁:別國的動員率與減產(和我國同一條公式),附上我國的數字方便比較
function mobDipHTML(T){if(!S.exp||typeof mobInfo!=='function')return '';const P=x=>(x*100).toFixed(1)+'%',m=mobInfo(T);if(!(m.pop>0))return '';
  const cut=m=>m.pen<=0?'沒有減產':m.pen<.01?'減產不到 1%':`減產 ${Math.round(Math.min(1,m.pen)*100)}%`;const me=mobInfo(N_(S.player));
  return `<div class="small mut" title="動員率 = 現役兵力 ÷ 可動員人口。超過門檻時,軍工產出與建造速度下降;所有國家同一套規則">動員率 ${P(m.r)} / 門檻 ${P(m.thr)} · <span style="color:${m.pen>=.01?'#e8a07a':'inherit'}">${cut(m)}</span>(我國 ${P(me.r)} / ${P(me.thr)},${cut(me)})</div>`}
// 動員率說明(陸軍頁、生產頁共用)
function mobHtml(N,next){if(!S.exp||typeof mobInfo!=='function')return '';const m=mobInfo(N),P=x=>Math.round(x*100)+'%';
  let top=`動員率 <b style="color:${m.pen>0?'#e8a07a':'inherit'}">${P(m.r)}</b> / 門檻 ${P(m.thr)}${m.pen>0?`:<span style="color:#e8a07a">超過門檻 ${((m.r-m.thr)*100).toFixed(0)} 點,軍工產出與建造速度 −${P(Math.min(1,m.pen))}${mobOld()?'':`,穩定度目標 −${((m.r-m.thr)*100).toFixed(0)}%,人力月增長 −${Math.min(100,Math.round((m.r-m.thr)*400))}%`}</span>(工人被徵去當兵)。取消訓練中的師,或解散後方的師團(選取後按「更多」→「解散師團」)可以降低動員率`:',沒有影響工業'}`;
  if(!next)return `<div class="small" style="margin:4px 0 6px">${top}。<span class="mut">(計算方式與代價表在陸軍頁)</span></div>`;
  let h=`現役兵力 ${Math.round(m.sol)}k(含訓練中)÷ 可動員人口 ${Math.round(m.pop)}k(每月徵兵量 × ${MOB_POP}${mobLost(N)>0?`,含被敵軍佔領的本土按一半計算的 ${Math.round(mobLost(N)*(1+(mods(N).mpm||0))*MOB_POP)}k:難民西遷、當地早已徵召過的兵,失地不會讓動員率暴增;但被佔領區不提供每月新兵`:''})。${mobThrTxt(N)}。`+(mobOld()?'超過門檻每 10 個百分點,產出 −5%。':`超過門檻越多,代價增加得越快(所有國家相同):<table class="small" style="margin:3px 0;border-collapse:collapse">${[[0,'—'],[2],[5],[8],[10],[15],[20]].map(([x])=>{const cur=Math.round((m.r-m.thr)*100);const pen=Math.min(80,Math.round(x+.2*x*x));return `<tr${x&&Math.abs(cur-x)<=1&&cur>0?' style="color:#e8a07a"':''}><td style="padding:0 8px 0 0">超過 ${x} 點</td><td style="padding:0 8px">師數約 ×${((m.thr+x/100)/m.thr).toFixed(2)}</td><td style="padding:0 8px">產出 −${pen}%</td><td style="padding:0 8px">穩定度目標 −${x}%</td><td>人力增長 −${Math.min(100,x*4)}%</td></tr>`}).join('')}</table>超過 10 點以後,產出跟不上新增的師,補不到裝備,整體戰力反而下降。電腦平時停在門檻;本土危急或首都受威脅時,會超量到產出約 −20% 為止。降回門檻以下,代價就消失。`);
  {const t=tplStats(N,'inf');const o=x=>P(Math.max(0,1-Math.min(1,x.pen)));
    const room=t.mp>0?Math.max(0,Math.floor((m.thr*m.pop-m.sol)/t.mp)):0;
    const eqN=Math.min(...Object.entries(t.eq||{}).map(([k,v])=>v>0?Math.floor((N.stock[k]||0)/v):1e9));
    top+=`<br>${room>0?`到門檻前還能再練約 <b>${room}</b> 個步兵師`:'已經在門檻以上,再練每一個師都會降低產出'}${eqN<1e9?`(庫存裝備夠 ${eqN} 個)`:''}`;
    h+=`<div style="margin-top:4px;color:#c8b88a">再練步兵師的代價(動員率 → 軍工產出、建造速度):`+[1,5,10].map(k=>{const n=mobInfo(N,t.mp*k);return `${k} 個:${P(m.r)} → ${P(n.r)},產出 ${o(m)} → ${o(n)}`}).join(';')+`。</div>`;}
  return `<div class="small" style="margin:4px 0 6px">${top}。${xo('mob','計算方式與代價表',h)}</div>`}
// 遠洋運力:陸軍分頁的說明
function ocHtml(N){if(!ocOn())return '';const r=ocRoot(N.tag),R=N_(r),c=ocCap(N.tag),n=ocCount(N.tag),grp=Object.values(S.nations).filter(X=>X.alive&&X.over===r).length;if(!c&&!n)return '';
  let d=0;for(const X of Object.values(S.nations))if(X.alive&&(X.tag===r||X.over===r))d+=X.cDock||0;const f=Math.min(OC_MAX,OC_BASE+OC_STEP*ocMonths(R)),b=mods(R).ocCap||0,over=n>c;
  return `<div class="row"><div class="grow"><b>遠洋運力 <span style="${over?'color:#e07a6a':''}">${n} / ${c} 師</span></b>${over?`<div class="small" style="color:#e8c07a">已經超過:遠洋部隊的組織度恢復與兵力補充 ×${Math.max(OC_MIN,c/n).toFixed(2)}(攻防戰力不變)。</div>`:''}${xo('oc','說明',`離首都 ${OC_KM} 公里以上、陸路不相連的外國領土上的師(含正在運過去的)要靠遠洋船隊供應;本國與附屬國的原有領土不算。上限 = 造船廠 ${d} 座${grp?'(宗主國與附屬國合計,兵力也合計)':''} × ${f.toFixed(2)}${b?` × ${(1+b).toFixed(2)}(國策)`:''}。倍率隨對大國作戰的時間每月 +${OC_STEP},最高 ${OC_MAX}。要提高上限:多蓋造船廠${N.tag==='USA'&&!b?',或完成國策「自由輪」(+25%)':''}。超過仍可派兵,但遠洋部隊的組織度恢復與兵力補充會變慢(最低 ×0.5)。`)}</div></div>`}
/* 陸軍頁:斷補給的師在哪裡、為什麼(同樣原因的省份寫在一起) */
function supListHTML(us){const M=new Map();for(const u of us){if(u.sea||inSupply(u))continue;const w=supWhy(S.player,u.p)||'不在我方控制的省份,補給到不了。',x=M.get(w)||{n:0,p:new Set()};x.n++;x.p.add(u.p);M.set(w,x)}
  return [...M].sort((a,b)=>b[1].n-a[1].n).slice(0,4).map(([w,x])=>`<p class="small" style="color:#e8a07a;margin:4px 0"><b>${x.n} 個師斷補給</b>(${[...x.p].slice(0,3).map(p=>esc(pname(p))).join('、')}${x.p.size>3?` 等 ${x.p.size} 省`:''}):${esc(w)}</p>`).join('')}
function paneArmy(){const N=N_(S.player);const us=S.units.filter(u=>u.tag===S.player);
  const inf=us.filter(u=>u.type==='inf').length,arm=us.length-inf;
  let h=`<h2>陸軍</h2><div class="grid2"><div class="stat"><small>步兵師</small><b>${inf}</b></div><div class="stat"><small>裝甲師</small><b>${arm}</b></div><div class="stat"><small>訓練中</small><b>${N.train.length}</b></div><div class="stat"><small>缺乏補給</small><b>${us.filter(u=>!inSupply(u)).length}</b></div></div>`+supListHTML(us)+mobHtml(N,true);
  h+=`<div class="row"><div class="grow"><label style="cursor:pointer"><input type="checkbox" data-act="autodeft"${N.autoDef?' checked':''}> <b>持續自動防禦</b></label>${xo('odef','說明',`每 15 天依威脅重新分配集團軍到各條前線(已設定進攻目標或駐守的不變)。首都沒有守軍時,平時和戰時都會派 1 個步兵師駐守。`)}</div><button class="sm" data-act="autodef">立刻分配</button></div>`;
  h+=`<div class="row"><div class="grow"><label style="cursor:pointer${N.autoDef?'':';opacity:.55'}"><input type="checkbox" data-act="autoret"${N.autoRetake!==false?' checked':''}${N.autoDef?'':' disabled'}> 自動收復本土${N.autoDef?'':'(要先開啟上面的「持續自動防禦」才會運作)'}</label>${xo('oret','說明',`本土省份被敵軍佔領時,先估算勝算:兵力夠才從預備隊、未編組的師與沒有指派前線的集團軍調兵,在失地旁集結,到齊再一起進攻;一次收復一處。緊鄰失地的前線部隊勝算夠時也會就近收復。不動駐守、手動下令的師,也不動已設定進攻目標或固守的集團軍。`)}</div></div>`;
  if(S.exp)h+=`<div class="row"><div class="grow"><label style="cursor:pointer${N.autoDef?'':';opacity:.55'}"><input type="checkbox" data-act="autoocc"${N.autoOcc!==false?' checked':''}${N.autoDef?'':' disabled'}> 自動派守備到佔領區${N.autoDef?'':'(要先開啟上面的「持續自動防禦」才會運作)'}</label>${xo('oocc','說明',`後方佔領區的抵抗超過 50% 時,從預備隊、未編組的師與沒有指派前線的集團軍派步兵師去駐守(優先派兵力低、距離近的),每省派到兵力合計 1.4 以上(勝利點 10 以上的城市 2.1);守軍最多全軍 35%;交戰時,連同首都、港口的留守合計最多 25%。抵抗超過 60% 又沒有守軍的省份會被游擊隊切斷補給。派出的師會標成「駐守」。抵抗降下來以後,那裡沒有別的部隊的話會留下一個師,其他的自動解除。`)}</div></div>`;
  if(S.exp)h+=`<div class="row"><div class="grow"><label style="cursor:pointer${N.autoDef?'':';opacity:.55'}"><input type="checkbox" data-act="autoport"${N.autoPort!==false?' checked':''}${N.autoDef?'':' disabled'}> 留守重要港口與大城市${N.autoDef?'':'(要先開啟上面的「持續自動防禦」才會運作)'}</label>${xo('oport','說明',`交戰國有艦隊時,本土(不含殖民地)勝利點 ${PORT_PV} 以上的沿海城市先各留 1 個步兵師,再補到 ${PORT_N} 個;合計最多全軍 ${Math.round(PORT_MAX*100)}%,勝利點高的優先。佔領來的城市,勝利點 ${PCG_PV} 以上的也算。勝利點 ${PCG_PV} 以上的城市(內陸也算),敵軍在 2 個省份內時也各留 ${PORT_N} 個師,而且最先派;城市已經在前線上時,直接留下城裡的師。後方的城市(內陸也算,包括和平併入的地方),勝利點 ${REAR_PV} 以上、離前線 ${REAR_HOP} 個省份內,另外用最多全軍 ${Math.round(REAR_MAX*100)}% 留守:每城至少 1 個師,勝利點高的多留,城裡已經有兵就算數,閒置的師不夠時就先派能派的。其他調兵範圍和「自動派守備到佔領區」相同,不從別處前線抽兵。派出的師會標成「駐守」,戰爭結束或關閉這項後自動解除。`)}</div></div>`;
  h+=ocHtml(N);
  // 「沒有師團在訓練」的提示放在範本下方(訓練佇列的位置),按下訓練時上面的範本按鈕不會移動
  h+=paneTemplates(N);
  if(!N.train.length)h+=`<p class="small" style="color:#e8c07a;border:1px solid #6a5a34;border-radius:6px;padding:6px 8px">目前沒有師團在訓練。在上方的師團範本旁按「訓練」就能增加部隊(需要人力與裝備)。</p>`;
  N.train.forEach((t,i)=>{h+=`<div class="row"><span class="grow">${esc(tplStats(N,t.t).n)}<div class="small mut">${t.paid?`剩 ${Math.ceil(t.days)} 天`:'等待中:'+trainWait(N,t)}</div></span>${bar(t.paid?1-t.days/tplStats(N,t.t).days:0)}<button class="sm${t.rep?' pri':' ghost'}" data-act="trep" style="${tw('持續中','持續')}" data-i="${i}" title="持續訓練:完成後自動再排一個同樣的範本(人力或裝備不夠時會等待)">${t.rep?'持續中':'持續'}</button><button class="sm ghost" data-act="tdel" data-i="${i}" aria-label="取消">✕</button></div>`});
  h+=paneArmies(N);
  h+=`<h2>部隊位置</h2><div class="btns"><button class="sm" data-act="selall">選取全部</button></div>`;
  const by={};for(const u of us){const k=u.sea?'sea':u.p;(by[k]=by[k]||[]).push(u)}
  for(const[p,l]of Object.entries(by)){const str=l.reduce((a,u)=>a+u.str,0)/l.length;
    h+=`<div class="row"><span class="grow"><b>${p==='sea'?'海上運輸中':esc(pname(+p))}</b><div class="small mut">${l.filter(u=>u.type==='inf').length} 步兵 · ${l.filter(u=>u.type==='arm').length} 裝甲${l.some(u=>u.att!=null)?' · 進攻中':''}</div></span>${bar(str)}${p==='sea'?(l.some(u=>u.sea&&u.sea.d0===S.day&&!u.sea.para)?`<button class="sm" data-act="seacx" title="今天才下令、還沒出港的海運可以取消,部隊留在原本的港口">取消今天的海運(${l.filter(u=>u.sea&&u.sea.d0===S.day&&!u.sea.para).length})</button>`:''):`<button class="sm" data-act="selp" data-k="${p}">選取</button>`}</div>`;
    /* 海上的部隊依目的地分列,選取後可以改目的地 */if(p==='sea'){const g={};for(const u of l)if(!u.sea.para)(g[u.sea.dst]=g[u.sea.dst]||[]).push(u);for(const d in g)h+=`<div class="row small"><span class="grow mut">前往${esc(pname(+d))} · ${g[d].length} 師 · 約 ${Math.max(...g[d].map(u=>u.sea.days))} 天</span><button class="sm" data-act="selsea" data-k="${d}" title="選取後,右鍵點我方或盟友的港口可以改目的地,也可以返航">選取</button></div>`}}
  return h}
/* 取消海運寫進戰報:下令時戰報已經寫了「先海運到……」,只跳小字的話會以為部隊出發了。L:取消前記下的 [出發港, 目的地] */
const seaGoal=u=>[u.sea.from!=null?u.sea.from:u.p,u.sea.then!=null?u.sea.then:u.sea.dst];
function seaCxLog(L){const g={};for(const[a,b]of L)g[a+'>'+b]=(g[a+'>'+b]||0)+1;for(const k in g){const[a,b]=k.split('>').map(Number);log(`取消海運:${g[k]} 個師沒有出發,留在${pname(a)}(原本要前往${pname(b)})。`,'','mil')}}
/* 還沒出港的海運(今天才下令,例如暫停中下的命令)可以取消:部隊留在原本的港口 */function seaCancel(u){const s=u.sea;if(!s||s.d0!==S.day||s.para)return false;if(S._emb){const k=s.from+'>'+s.dst;const e=S._emb[k];if(e&&--e.n<=0)delete S._emb[k]}u.sea=null;if(s.from!=null)u.p=s.from;rebuildIndex();return true}
function paneAir(){const N=N_(S.player);
  let h=`<h2>空軍</h2>${xo('air','說明',`把飛機派到空域執行任務。戰鬥機決定制空權:制空權高的一方地面戰鬥加成較高,敵方制空權過高時部隊行軍變慢。地圖左下切換「空域」模式,可以看各空域的制空權。${S.exp?'制空權讓地面戰鬥最多 ±15%;近接支援機最多再 +15%,並且每天打掉敵軍組織度(最多 2%)。森林、丘陵、沼澤、城市的空軍效果 75%,山地、叢林 50%。':''}`)}`;
  h+=`<div class="grid2">${AIR_KEYS.filter(k=>has(N,EQ[k].tech)||N.stock[k]>=1).map(k=>`<div class="stat"><small>${AIR_T[k].n}(已部署 / 總數)</small><b>${deployed(N,k)|0} / ${Math.floor(N.stock[k])}</b></div>`).join('')}</div>`;
  h+=airTipHTML(N);
  h+=`<div class="row"><span class="grow"><b>自動部署</b><div class="small mut">${N.airAuto?`參謀部每 10 天自動把飛機分配到前線、工業區與海域;前線的戰鬥機依敵機多寡分配。你手動調整過的空域會鎖定,不被改動${Object.keys(N.airLock||{}).length?`(目前鎖定 ${Object.keys(N.airLock).length} 個)`:''}。`:'手動部署中,參謀部不會改動任何空域。'}</div></span><button class="sm${N.airAuto?' pri':''}" data-act="airauto" style="${tw('自動中','改為自動')}">${N.airAuto?'自動中':'改為自動'}</button></div>`;
  const z=UI.az;
  if(z!=null&&AZ[z]){const A=AZ[z];const r=S.zair&&S.zair[z];const reach=airReach(S.player).has(z);const w=(N.wing&&N.wing[z])||{};
    h+=`<h2>${esc(A.name)}</h2><p class="small">我方制空權 <b>${supPct(S.player,z)}%</b>${N.airAuto?(N.airLock&&N.airLock[z]?' · <span style="color:#9fc3e0">已鎖定:自動部署不會改動這裡</span> <button class="sm ghost" data-act="airunlock">交還自動部署</button>':' · <span class="mut">自動部署中(手動調整後,這個空域會鎖定)</span>'):''}${reach?'':' · <span style="color:#e8a07a">超出航程,無法部署(要控制緊鄰這個空域的省份,或在 1000 公里內有空域據點,盟友的也算)</span>'}</p><p class="small mut">制空權 =(我方空戰力 + 1)÷(雙方空戰力合計 + 2),空戰力 = 戰鬥機數 × 品質(科技、本土雷達、燃料),盟友的戰鬥機也算我方。雙方都沒有戰鬥機時是 50%;要拉高制空權,就要派比對手更多的戰鬥機。</p>`;
    h+=airGapTxt(N,z,reach);
    if(r){const own=[],en=[];for(const t of r.T){const W=N_(t).wing[z];if(!W)continue;const s=AIR_KEYS.filter(k=>W[k]>=1).map(k=>AIR_T[k].n+' '+Math.round(W[k])).join('、');if(!s)continue;if(allied(S.player,t))own.push(`${flagHTML(t,'s')} ${s}`);else if(atWar(S.player,t))en.push(`${flagHTML(t,'s')} ${s}`)}
      if(own.length)h+=`<div class="small">我方與盟友:${own.join(' · ')}</div>`;if(en.length)h+=`<div class="small" style="color:#e8a07a">敵方:${en.join(' · ')}</div>`}
    if(reach)for(const k of AIR_KEYS){if(!has(N,EQ[k].tech)&&!(N.stock[k]>=1))continue;
      h+=`<div class="row"><span class="grow"><b>${AIR_T[k].n}</b> <input type="number" min="0" step="10" data-wingn="${k}" value="${Math.round(w[k]||0)}" title="輸入要部署的數量後按 Enter 或旁邊的「套用」。閒置的飛機不夠時,會從其他空域調過來" style="width:64px;padding:1px 4px;background:#1f2320;color:#efe6cf;border:1px solid #555;border-radius:4px"><div class="small mut">${AIR_T[k].m}</div></span><button class="sm" data-act="wingapply" data-k="${k}">套用</button><button class="sm ghost" data-act="wing" data-k="${k}" data-v="-2">清空</button><button class="sm" data-act="wing" data-k="${k}" data-v="-1">−</button><button class="sm" data-act="wing" data-k="${k}" data-v="1">+</button><button class="sm ghost" data-act="wing" data-k="${k}" data-v="2" title="把所有還沒部署的這種飛機派到這個空域">派出全部閒置</button></div>`}}
  else h+='<p class="mut small">在地圖上點一個省份或海域,選取它所在的空域。</p>';
  const mine=Object.entries(N.wing||{}).filter(([,w])=>AIR_KEYS.some(k=>w[k]>=1));
  h+='<h2>部署中的空域</h2>'+(mine.length?mine.map(([zz,w])=>`<div class="row" data-act="airzone" data-k="${zz}" style="cursor:pointer"><span class="grow"><b>${esc(AZ[zz].name)}</b><div class="small mut">${AIR_KEYS.filter(k=>w[k]>=1).map(k=>AIR_T[k].n+' '+Math.round(w[k])).join('、')}</div>${N.airAuto?airWhyTxt(N,zz):''}</span>${bar(supAt(S.player,+zz))}<span class="num small">${supPct(S.player,+zz)}%</span><button class="sm ghost" data-act="azloc" data-k="${zz}" title="把地圖移到這個空域">定位</button></div>`).join(''):'<p class="mut">沒有部署中的飛機。</p>');
  return h}
/* 制空權的差距:雙方空戰力的數字,以及要到 50% 還差多少戰鬥機(只是說明) */
/* 能直接得到戰鬥機的決議(例如法國的現購自運),制空權落後時列出來 */
function ftrDecTxt(N){const o=[];for(const{id,t,D}of decList(N)){if(D.targets||!Array.isArray(D.fx))continue;const f=D.fx.find(x=>x[0]==='stock'&&x[1]==='ftr'&&x[2]>0);if(!f)continue;const c=decCheck(N,id,t);o.push(`「${decName(D,t)}」戰鬥機 +${f[2]}(${c.ok?`現在可以執行,${decCost(N,D,t)} 政治點數`:c.why})`)}return o.length?'可以得到戰鬥機的決議:'+o.join(';'):''}
function airTipHTML(N){const t=airTip(N);if(!t)return'';const pc=x=>`${x>=0?'+':'−'}${Math.abs(Math.round(x*100))}%`;
  return `<div class="row"><span class="grow small"><b>最值得放戰鬥機的地方:${esc(AZ[t.z].name)}</b><br>敵方戰鬥機戰力約 ${Math.round(t.en)},我軍 ${t.div} 個師在那裡接敵。${t.mine>=1?'再加':'放'} ${t.n} 架戰鬥機,敵方的空中優勢會從 ${pc(t.a0)} 降到約 ${pc(t.a1)}。每月約損失 ${Math.max(1,Math.round(t.loss))} 架,要 ${t.fac} 座全速生產的軍工廠補充。${t.have<t.n?`<span style="color:#e8c07a">我國現在只有 ${t.have} 架。</span>`:''}</span><button class="sm ghost" data-act="airzone" data-k="${t.z}">看這個空域</button></div>`}
function airGapTxt(N,z,reach){const r=S.zair&&S.zair[z];if(!r||!r.F)return'';let own=0,en=0,ownN=0;for(const t in r.F){if(allied(S.player,t))own+=r.F[t];else if(atWar(S.player,t))en+=r.F[t]}
  const myF=(N.wing[z]&&N.wing[z].ftr)||0,q=airQ(N);if(en<1)return own>=1?'':`<p class="small mut">這個空域目前沒有敵方戰鬥機。</p>`;
  const sp=supPct(S.player,z);const gap=en-own,need=gap>0?Math.ceil(gap/Math.max(.1,q)):0;const idle=Math.max(0,Math.floor((N.stock.ftr||0)-Object.values(N.wing||{}).reduce((s,w)=>s+(w.ftr||0),0)));
  const why=[];if(!reach)why.push('這個空域超出航程,飛機派不進來(先打下緊鄰這個空域的省份就能派)');if(need>0)why.push(`要追平(50%)約還要 ${need} 架戰鬥機(以我方品質 ×${q.toFixed(2)} 計算)${idle?`;目前閒置 ${idle} 架`:';目前沒有閒置的戰鬥機,要從別的空域調或增產'}`);if(need>0){const w=ftrDecTxt(N);if(w)why.push(w)}
  return `<p class="small">空戰力:我方與盟友 <b>${Math.round(own)}</b>(我國戰鬥機 ${Math.round(myF)} 架 × 品質 ${q.toFixed(2)})對 敵方 <b style="color:#e8a07a">${Math.round(en)}</b>,所以制空權是 ${sp}%。${why.length?'<br>'+why.join('。')+'。':''}</p>`}
// 自動部署選這個空域的理由(上次分配時的戰鬥與鄰近敵軍)
function airWhyTxt(N,z){const w=N.airWhy&&N.airWhy[z];if(!w)return'';const a=[];if(w.bat)a.push(`${w.bat} 場戰鬥(${w.div} 個師交戰)`);if(w.en)a.push(`鄰近敵軍 ${w.en} 個師`);if(w.sup)a.push('以盟軍為主力,戰鬥機算支援盟軍');if(w.tz)a.push('準備進攻的方向');if(w.fb>1)a.push('戰況吃緊,多派');else if(w.fb<1)a.push('戰況穩定,少派');if(w.core)a.push('首都或大城市在前線附近');if(w.bmb)a.push(`戰略轟炸:${w.bmb.tp>=0?`主要目標${pname(w.bmb.tp)}(${nm(S.prov[w.bmb.tp].c)},${S.prov[w.bmb.tp].civ+S.prov[w.bmb.tp].mil+S.prov[w.bmb.tp].dock} 座工廠);`:''}空域內敵方工廠 ${w.bmb.fac} 座,離我方前線約 ${w.bmb.km} 公里,我方制空權 ${w.bmb.sup}%`);if(!a.length&&w.home)a.push(`本土防空(這個空域裡有我國${w.cap?'首都、':''}工廠 ${w.fac} 座)`);if(!a.length&&!w.own)a.push('只有盟軍在此作戰');return a.length?`<div class="small mut">選擇理由:${a.join('、')}</div>`:''}
function stars(n){return '★'.repeat(n)+'☆'.repeat(5-n)}
function genShort(g){return g?`<b title="${esc(g.tr.map(t=>gtN(g,t)+':'+GTRAIT[t].d).join(';'))}">${esc(g.n)}</b> <span style="color:#e8c27a">${stars(g.sk)}</span>`:'<span class="mut">無</span>'}
function genLine(g){if(!g)return '<span class="mut">無</span>';return `<b>${esc(g.n)}</b> <span class="small" style="color:#e8c27a">${stars(g.sk)}</span>${g.tr.length?' <span class="small mut">'+g.tr.map(t=>gtN(g,t)).join('、')+'</span>':''}${g.rec&&(g.rec.b||g.rec.k)?` <span class="small mut">· 戰績:進攻 ${g.rec.b} 次、勝 ${g.rec.w} 次${g.rec.k?`、殲滅 ${g.rec.k} 師`:''}</span>`:''}${g.rec&&g.rec.cn?(()=>{const L=g.rec.c||[],ds=d=>{const t=dateOf(d);return t.y+'/'+t.m+'/'+t.d};return ` <span class="small mut" title="${esc('攻下的城市(最近 '+L.length+' 座):'+L.slice().reverse().map(([p,d])=>pname(p)+' '+ds(d)).join('、'))}">· 攻下 ${g.rec.cn} 座城市:${L.slice(-3).reverse().map(([p,d])=>`<a href="#" data-act="gop" data-k="${p}">${esc(pname(p))}</a> ${ds(d)}`).join('、')}${g.rec.cn>3?' 等(游標停在這裡看完整清單)':''}</span>`})():''}`}
function paneArmies(N){let h=`<h2>集團軍</h2><label class="small" style="display:block;cursor:pointer;margin:2px 0 6px"><input type="checkbox" data-act="manback"${N.manKeep?'':' checked'}> 手動下令進攻的師團,進攻結束(攻下或停止)後自動交還集團軍</label><p class="small mut">每個集團軍最多 ${ARMY_MAX} 個師,由一位將領指揮(能力每級 +3% 戰力,外加特長);元帥最多統領 ${MAR_MAX} 個集團軍(每級 +2%)。新訓練的師團會自動編入附近的集團軍;想讓部隊留在原地,按「不要動」選一種做法。</p>`;
  h+=`<div class="btns"><button class="sm pri" data-act="autodef" title="依照威脅,自動把集團軍分配到各條前線或邊境(已設定進攻目標的集團軍不變)">自動防禦</button></div>`;
  {const nb=defDirs(N);const pf=N.defPref||{};
    if(nb.length)h+=`<details class="small"${UI.defOpen?' open':''}><summary data-act="defopen">自動防禦的方向(優先 / 排除)</summary><p class="mut">自動防禦依威脅分配:鄰國在邊界附近的兵力、是否正在對你製造戰爭藉口、是否與你的盟友交戰;附庸國與宗主國一起計算;和平的民主國家威脅較低。<b>只有盟友和它接壤的交戰國,標為「盟友的戰線」,預設不派兵;同時和你接壤的交戰國,預設只守你自己(和附庸)的省份。選「優先」才會連盟友的省份一起守,部隊可能走到很遠的地方。</b>「優先」威脅 ×4,「排除」不布防。</p>`+nb.map(({t,via,ally})=>{const v=pf[t]||'';const b=(k,l)=>`<button class="sm ${v===k?'pri':'ghost'}" data-act="defpref" data-k="${t}" data-v="${k}">${l}</button>`;return `<div class="row"><span class="grow">${flagHTML(t,'s')} ${esc(nm(t))}${OVERLORD[t]&&alive(OVERLORD[t])?` <span class="mut">(${esc(nm(OVERLORD[t]))}的附庸)</span>`:''}${via?` <span class="mut">${via.length?`(經${esc(via.slice(0,2).map(nm).join('、'))}${via.length>2?'等國':''}的土地接壤${(b=>b.length?`;${esc(b.slice(0,2).map(nm).join('、'))}沒有和它交戰,不能從那裡進攻`:'')(frontNoAtk(N,t))})`:'(目前沒有接壤)'}</span>`:''}${ally?`<div class="small" style="color:${v==='pri'?'#a7d38c':'#e8c07a'}">盟友的戰線:${v==='pri'?'會派兵幫忙':'不會自動派兵,想幫忙請按「優先」'}</div>`:''}</span>${b('',ally?'不派兵':'一般')}${b('pri','優先')}${b('ex','排除')}</div>`}).join('')+'</details>'}
  {const L=(S.btLog||[]).filter(r=>r.at===N.tag||r.dt===N.tag||allied(N.tag,r.at)||allied(N.tag,r.dt)).slice(-8).reverse();if(L.length)h+=`<details class="small"${UI.btOpen?' open':''}><summary data-act="btopen">最近結束的戰鬥(${L.length})</summary>${L.map(r=>`<div class="row"><span title="攻方 對 守方" style="white-space:nowrap">${(r.ta||[r.at]).map(x=>flagHTML(x,'s')).join('')} <span class="mut">對</span> ${(r.td||[r.dt]).map(x=>flagHTML(x,'s')).join('')}</span><span class="grow">${btHTML(r)}</span></div>`).join('')}</details>`}
  {const gs=S.units.filter(u=>u.tag===N.tag&&u.gar);if(gs.length){const by={};for(const u of gs)by[u.p]=(by[u.p]||0)+1;
    h+=`<div class="row"><span class="grow"><b>駐守部隊</b> <span class="small mut">${gs.length} 個師 · 不屬於集團軍,不會被調走</span><div class="small">${Object.entries(by).map(([p,n])=>`${esc(pname(+p))} ${n}`).join('、')}</div></span></div>`}}
  if(UI.units.length)h+=`<div class="btns"><button class="sm pri" data-act="mkarmy">用選取的 ${UI.units.length} 個師團組成新集團軍</button></div>`;
  const mzG=mzGroups(N),mzAny=mzG.some(x=>x[0]!=null);for(const[mzI,mzA]of mzG){if(mzAny)h+=mzHead(N,mzI,mzA);
  for(const A of mzA){const us=armyUnits(N,A);if(!us.length){if(A.gpool)h+=`<div class="row"><span class="grow"><b>${esc(A.n)}</b> <span class="tag">守備池</span><div class="small mut">目前沒有師:都派出去駐守了,或還沒有新練好的守備師。</div></span><button class="sm" data-act="agpool" data-k="${A.id}">取消守備池</button></div>`;continue}const g=S.gens[A.gen],M=A.mar&&S.gens[A.mar];
    h+=`<div class="row" style="align-items:flex-start"><span class="grow"><b>${esc(A.n)}</b>${A.reserve&&!A.front&&A.obj==null&&!A.hold?' <span class="tag" title="自動防禦留下的預備隊:不負責前線;勾選「自動收復本土」時,後方被佔領會優先調用">預備隊</span>':''}${A._no0!=null&&S.day-A._no0>=30&&A.obj==null&&!A.hold?` <span class="tag" style="color:#e8c07a" title="在交戰前線上 ${S.day-A._no0} 天沒有進攻目標,只會防守">沒有進攻目標</span>`:''} <span class="small mut">${us.length} 個師${us.some(u=>u.att!=null)?' · 進攻中':''}</span>${A.front?`<span class="tag">${A.front.border?esc(nm(A.front.tgt))+'邊境布防':A.front.tgt?'對'+esc(nm(A.front.tgt))+'前線':'全部前線'}</span>`:''}${A.obj!=null?`<span class="tag war">目標:${esc(pname(A.obj))}</span>`:''}${A.obj!=null&&A.front&&A.front.tgt&&!A.front.border&&S.prov[A.obj].c!==A.front.tgt?`<span class="tag" style="color:#e8c07a" title="目標現在由${esc(nm(S.prov[A.obj].c))}控制,不在對${esc(nm(A.front.tgt))}的前線上。可以切換前線或清除目標">不在本前線</span>`:''}${A.preObj!=null&&A.obj==null?`<span class="tag" title="和這個國家開戰時自動轉為進攻目標">開戰後目標:${esc(pname(A.preObj))}</span>`:''}
      <div class="small">將領:${genShort(g)} · 元帥:${genShort(M)}</div>
      ${armyPlanButtons(N,A)}</span>
      <span style="display:flex;flex-direction:column;gap:4px"><button class="sm" data-act="asel" data-k="${A.id}">選取</button><button class="sm" data-act="agen" data-k="${A.id}">換將領</button><button class="sm" data-act="amar" data-k="${A.id}">換元帥</button></span></div>`;
    if(UI.genPick&&UI.genPick.a===A.id){const mar=UI.genPick.mar;const pool=mar?marPick(N,A):freeGens(N);
      h+=`<div style="margin:0 0 8px 12px;padding:6px 8px;border:1px solid #4a5240;border-radius:6px"><div class="small mut">選擇${mar?'元帥':'將領'}(目前:${(mar?M:g)?esc((mar?M:g).n):'無'}):</div>${mar&&A.mar?`<div class="small"><button class="sm" data-act="gset" data-k="${A.id}:none">不設元帥</button></div>`:''}${pool.map(x=>`<div class="small" style="display:flex;gap:6px;align-items:center;margin-top:3px"><button class="sm" data-act="gset" data-k="${A.id}:${x.id}">指派</button><span>${genLine(x)}${mar&&marCnt(N,x)?`(已帶 ${marCnt(N,x)} 個集團軍,最多 ${marCap(x)} 個)`:''}</span></div>`).join('')||'<div class="small mut">沒有其他可用的人選。</div>'}${mar?(L=>L.length?`<div class="small mut" style="margin-top:6px">正在帶集團軍的元帥(指派後,原本的集團軍會自動換一位將領):</div>`+L.map(([B,x])=>`<div class="small" style="display:flex;gap:6px;align-items:center;margin-top:3px"><button class="sm" data-act="gmar" data-k="${A.id}:${B.id}">調來當元帥</button><span>${genLine(x)}(${esc(B.n)},${armyUnits(N,B).length} 師)</span></div>`).join(''):'')(marSwap(N,A)):''}${!mar?(()=>{/* 其他集團軍的將領:可以對調(例如把好將領換到主力集團軍) */const o=(N.armies||[]).filter(B=>B!==A&&B.gen!=null).map(B=>[B,gensOf(N.tag).find(x=>x.id===B.gen)]).filter(([B,x])=>x&&(!S.exp||p2GenUsable(x)));return o.length?`<div class="small mut" style="margin-top:6px">或與其他集團軍對調:</div>`+o.map(([B,x])=>`<div class="small" style="display:flex;gap:6px;align-items:center;margin-top:3px"><button class="sm" data-act="gswap" data-k="${A.id}:${B.id}">對調</button><span>${genLine(x)}(${esc(B.n)},${armyUnits(N,B).length} 師)</span></div>`).join(''):''})():''}</div>`}}
  }
  const all=gensOf(S.player).sort((a,b)=>b.mar-a.mar||b.sk-a.sk);
  const used=new Map();for(const A of N.armies||[]){if(A.gen)used.set(A.gen,A.n);if(A.mar)used.set(A.mar,(used.get(A.mar)?used.get(A.mar)+'、':'')+A.n)}
  h+=`<h2>將領名冊</h2>`+all.map(g=>`<div class="row"${S.exp&&!p2GenUsable(g)?' style="opacity:.6"':''}><span class="grow">${g.mar?'<span class="tag">元帥</span> ':''}${genLine(g)}<div class="small mut">${S.exp&&!p2GenUsable(g)?p2GenStatus(g):used.has(g.id)?'指揮:'+esc(used.get(g.id)):'待命'}${g.tr.length?' · '+g.tr.map(t=>GTRAIT[t].d).join(';'):''}</div>${S.exp?p2GenHTML(g):''}</span></div>`).join('');
  return h}
// 前線選項:全部交戰前線、各交戰國、各接壤國家的邊境布防
// 自動防禦:依威脅把集團軍分配到前線。交戰中 = 接壤的交戰國;和平時 = 威脅最大的鄰國(最多 3 個)。
// 兵力多時留一個離首都最近的集團軍當預備隊。已設定進攻目標的集團軍不動。
/* 海外閒置提醒:海外前線用不到的師達到 15 師時通知一次;持續閒置的話每 90 天再提醒一次 */
function farIdleNotify(N){const W=N._farW=N._farW||{};
  for(const none of[false,true]){const k=none?'z':'e',L=(N._farIdle||[]).filter(x=>x.n>=15&&!!x.none===none);if(!L.length){delete W[k];continue}if(W[k]!=null&&S.day-W[k]<90)continue;W[k]=S.day;
    for(const x of L){const m=none?`海外有 ${x.n} 個師閒置:${pname(x.q)}一帶所在的陸地上已經沒有接壤的敵軍。可以把這些師經海路調回本土或其他前線。`
      :`海外有 ${x.n} 個師閒置:${pname(x.q)}一帶的前線附近只有約 ${x.en} 個敵軍師,自動防禦最多派約 ${x.cap} 師過去,其餘留在原地當預備隊。自動防禦只守不攻,可以到陸軍頁把其中一個集團軍的進攻目標設成${pname(x.q)},或把多出來的師經海路調回本土。`;log(m,'warn','mil');autoPauseHit('opp',m,false,x.q)}}}
window.farIdleNotify=farIdleNotify;
window.autoDefense=(...a)=>autoDefense(...a);window.defDirs=N=>defDirs(N);/* 測試用 */
/* 自動防禦會考慮的方向(和 autoDefense 用同一套條件):直接接壤的國家,加上經盟友或附庸的土地碰得到的交戰國;via = 經過哪些國家的土地 */
function defDirs(N){const LD=friendComp(N.tag),nb=borderNations(N).filter(t=>!allied(N.tag,t)),out=nb.map(t=>({t,via:null}));
  for(const t of N.war){if(!alive(t)||nb.includes(t))continue;const by={};let oth=0;for(let i=0;i<NL;i++){const c=S.prov[i].c;if(c===N.tag||!friendly(N.tag,i))continue;if(NB[i].some(q=>q<NL&&S.prov[q].c===t)){by[c]=(by[c]||0)+1;if(!allyFrontProv(N,i,LD))oth++}}
    const v=Object.keys(by).sort((a,b)=>by[b]-by[a]);if(v.length)out.push({t,via:v,ally:!oth})}
  for(const t in N.defPref||{})if(N.defPref[t]&&alive(t)&&!allied(N.tag,t)&&!out.some(x=>x.t===t))out.push({t,via:[]});/* 以前設定過、現在碰不到的:仍列出來,才能改回來 */
  return out}
/* 盟友的戰線:和首都同一塊陸地、而且是盟友(不是我國或我國附庸)土地上的前線省份。預設不自動派兵,選「優先」才派;海外的(例如英軍已經在法國)是玩家自己送過去的,照舊分配 */
const ALLY_HINT='想幫忙的話,到陸軍頁「自動防禦的方向」把它設成「優先」';
function autoDefense(N){organize(N);const tag=N.tag;
  // 只看本土(首都 1500 公里內的核心省份)的邊界;本土沒有陸地邊界時才看全部
  const cap=N.capital;const home=i=>S.prov[i].c===tag&&P[i].tag===tag&&(cap==null||km(i,cap)<1500);
  const bmap=only=>{const m={};for(let i=0;i<NL;i++){if(S.prov[i].c!==tag||(only&&!home(i)))continue;for(const q of NB[i]){if(q>=NL)continue;const c=S.prov[q].c;if(c&&c!==tag&&alive(c)&&!allied(tag,c))(m[c]=m[c]||new Set()).add(i)}}return m};
  let bm=bmap(true);if(!Object.keys(bm).length)bm=bmap(false);
  // 交戰國不管戰線在哪都列進來:經過自己、附庸或盟友的土地和它接壤就算(例如日本經滿洲國對中國)
  const aly=[],LD0=friendComp(tag),pf0=N.defPref||{};for(const t of N.war){if(!alive(t)||bm[t])continue;const set=new Set();let al=0;for(let i=0;i<NL;i++){if(!friendly(tag,i))continue;if(NB[i].some(q=>q<NL&&S.prov[q].c===t)){if(pf0[t]!=='pri'&&allyFrontProv(N,i,LD0))al++;else set.add(i)}}if(set.size)bm[t]=set;else if(al&&pf0[t]!=='ex')aly.push(t)}
  /* 沒有派兵的盟友戰線:每個交戰國第一次出現時寫一則日誌,右側提醒也會列出(N._alyF) */
  N._alyF=aly;{const W=N._alyW=N._alyW||{};const nw=aly.filter(t=>!W[t]);for(const t of nw)W[t]=S.day||1;if(nw.length&&tag===S.player)log(`自動防禦沒有派兵去盟友對${nw.map(nm).join('、')}的戰線。${ALLY_HINT}。`,'','mil')}
  const alyT=aly.length?`沒有派兵去盟友對${aly.map(nm).join('、')}的戰線;${ALLY_HINT}。`:'';
  // 威脅:對方(含宗主國與其附庸)在邊界 600 公里內的師團數 + 全國師團數 ×0.1(最多 8);大國、意識形態不同、正在對我製造藉口、與我的盟友交戰時加重,和平的民主國家減輕;玩家可設定優先(×4)或排除
  // 附庸國與宗主國合併計算(例如滿洲國 + 日本):兵力一起算,態度看宗主國
  const head=t=>{const o=OVERLORD[t];return o&&alive(o)&&!allied(tag,o)?o:t};
  const bloc=t=>{const h=head(t);return new Set([t,h,...Object.keys(OVERLORD).filter(k=>OVERLORD[k]===h&&alive(k))])};
  /* 對方正和別國(不是我國或盟友)交戰、部隊就在那條戰線上的不算威脅(例如西班牙內戰的國民軍) */
  const busy=u=>{const W=N_(u.tag).war;if(!W.length||atWar(tag,u.tag))return false;return NB[u.p].some(q=>q<NL&&W.includes(S.prov[q].c)&&S.prov[q].c!==tag&&!allied(tag,S.prov[q].c))};
  const near=(t,set)=>{const L=[...set],B=bloc(t);let n=0;for(const u of S.units){if(!B.has(u.tag)||u.sea||busy(u))continue;for(const b of L)if(km(u.p,b)<600){n++;break}}return n};
  const pref=N.defPref||{};
  let fr=Object.entries(bm).filter(([t])=>pref[t]!=='ex').map(([t,set])=>{const H=N_(head(t));const war=atWar(tag,t);const en=near(t,set);let w=en+Math.min(8,.1*S.units.filter(u=>bloc(t).has(u.tag)).length)+1;
    if(!war){const hostile=(H.just&&H.just.tgt===tag)||H.war.some(e=>allied(tag,e));w*=(H.major?1.5:1)*(H.ideo!==N.ideo?1.5:1);if(H.just&&H.just.tgt===tag)w*=3;if(H.war.some(e=>allied(tag,e)))w*=2;if(H.ideo==='dem'&&!hostile)w*=.4}
    const w0=w;if(pref[t]==='pri')w*=4;return{tgt:t,border:!war,war,w,w0,en}});
  // 交戰中:保留交戰國的前線;另外保留設為「優先」的邊境,以及兵力相當於交戰前線一半以上的大國邊境(例如打芬蘭時不清空德國邊境)
  if(N.war.length){const topW=Math.max(0,...fr.filter(f=>f.war).map(f=>f.w0));fr=fr.filter(f=>f.war||pref[f.tgt]==='pri'||(N_(head(f.tgt)).major&&f.w0>=topW*.5));
    /* 沒有交戰的邊境分到的兵力最多約為主要戰線的 1/3(設為優先的除外) */const topWW=Math.max(0,...fr.filter(f=>f.war).map(f=>f.w));for(const f of fr)if(!f.war&&pref[f.tgt]!=='pri')f.w=Math.min(f.w,topWW*.35)}
  // 本土被入侵:交戰國佔著我國核心省份(首都 1500 公里內)時,那條戰線加重 3 倍,和平邊境(設為優先的除外)暫時不分配
  {const inv={};for(let i=0;i<NL;i++)if(P[i].tag===tag&&(cap==null||km(i,cap)<1500)&&atWar(tag,S.prov[i].c)&&!smallIsle(tag,i)/* 離島被佔不算本土遭入侵 */){const c=S.prov[i].c;inv[c]=(inv[c]||0)+1;const h=OVERLORD[c];if(h)inv[h]=(inv[h]||0)+1}
    if(Object.keys(inv).length){for(const f of fr)if(f.war&&inv[f.tgt]){f.w*=3;f.inv=true}fr=fr.filter(f=>f.war||pref[f.tgt]==='pri')}}
  fr.sort((a,b)=>b.w-a.w);if(!N.war.length){const top=Math.max(0,...fr.map(x=>x.w0));fr=fr.filter(x=>x.w>=top*.25&&x.w>1).slice(0,3)}
  if(!fr.length)return{ok:false,msg:N.war.length?(alyT?'我國領土沒有和交戰國接壤,部隊維持原位。'+alyT:'沒有與交戰國陸地接壤的前線(可能需要經海路作戰),部隊維持原位。'):'沒有接壤的潛在威脅,部隊維持原位。'};
  /* 只分配和這些前線在同一塊陸地上的集團軍;在別的陸地(殖民地、海外)的集團軍改守自己那塊陸地上的交戰前線,沒有就維持原狀 */
  const LD=friendComp(tag),frL=new Set();for(const f of fr)for(const i of bm[f.tgt])frL.add(LD[i]);const far=[];
  /* 剛攻下目標(20 天內)或正在進攻的集團軍不重新分配,免得打下馬特魯港就被調去另一條前線 */const busyA=A=>!!A._held||armyUnits(N,A).some(u=>!u.sea&&u.att!=null);
  for(const A of N.armies||[])if(A.gpool){A.front=null;A.reserve=false}/* 守備池:留給自動派守備,不分配前線 */
  const mzL=mzPlan(N,fr,bm,busyA),mzS=new Set(mzL.map(x=>x[0]));/* 元帥負責的戰區:先安排,後面不再調動 */
  const Ar=(N.armies||[]).filter(A=>armyUnits(N,A).length&&A.obj==null&&!A.hold&&!A.manFront&&!A.gpool&&!busyA(A)&&!mzS.has(A)).filter(A=>{const ls=armyLands(N,A);if(!ls.size||[...ls].some(x=>frL.has(x)))return true;far.push(A);return false});
  /* 海外的交戰前線和本土用同一個兵力上限:附近敵軍的 3 倍(最少 8 師),也不超過前線省份補給上限合計 ×1.5;超過的集團軍留在原地當預備隊。
     (GPT 法國局:北非打完後,73 個師全部擠到東非,圍著哈爾格薩的 2 個義大利師) */
  const farG={};let farX=0,farA=0;for(const A of far){A.reserve=false;const k=[...armyLands(N,A)][0];(farG[k]=farG[k]||[]).push(A)}N._farIdle=[];
  for(const k in farG){const bp=[],ep=new Set();for(let i=0;i<NL;i++){if(LD[i]!==+k||!friendly(tag,i))continue;let h=false;for(const q of NB[i])if(q<NL&&atWar(tag,S.prov[q].c)){h=true;ep.add(q)}if(h)bp.push(i)}
    if(!bp.length){/* 分到的和平邊境已經走不到(隔著海):改當預備隊,留在原地(0.58.2) */for(const A of farG[k])if(A.front&&A.front.border){A.front=null;A.reserve=true}/* 這塊陸地上已經沒有交戰前線(首都所在的陸地除外,那是本土守軍) */let m=0;const at={};
      /* 附近的邊境對面有非盟友大國的軍隊(駐地離邊境 300 公里內、對方軍隊離邊境 600 公里內):在看守邊境,不算閒置 */const fc={},facing=p=>{if(fc[p]!=null)return fc[p];for(let i=0;i<NL;i++){if(LD[i]!==+k||!friendly(tag,i)||km(i,p)>300)continue;for(const q of NB[i]){if(q>=NL)continue;const c=S.prov[q].c;if(friendly(tag,q)||!N_(c)||!N_(c).major)continue;if(S.units.some(u=>!u.sea&&u.tag===c&&km(u.p,q)<600))return fc[p]=true}}return fc[p]=false};
      for(const A of farG[k]){A._far=false;if(A.front&&!A.front.border&&A.front.tgt!=null)continue;for(const u of armyUnits(N,A))if(!u.sea&&!u.eh&&LD[u.p]===+k&&!(tag===S.player&&facing(u.p))){/* 只算真的在這塊陸地上的師;正在分批回國的(u.eh)不算閒置 */m++;at[u.p]=(at[u.p]||0)+1}}
      if(m&&+k>=0&&(N.capital==null||LD[N.capital]!==+k))N._farIdle.push({n:m,none:true,q:+Object.keys(at).sort((x,y)=>at[y]-at[x])[0]});continue}
    let en=0;for(const u of S.units)if(!u.sea&&atWar(tag,u.tag)&&bp.some(b=>km(u.p,b)<600))en++;
    let c=0;for(const i of bp)c+=Math.max(0,provCap(i)-(S.at[i]||[]).filter(u=>!u.sea&&u.tag!==tag).length);const cap=Math.max(8,Math.min(Math.round(c*1.5),en*3));
    /* 有目標、手動指定前線或正在進攻的集團軍不調動,但兵力算進這條前線 */let g=0;for(const A of N.armies||[])if(!far.includes(A)&&!A.gpool&&(A.obj!=null||A.hold||A.manFront||busyA(A))&&armyLands(N,A).has(+k))g+=armyUnits(N,A).length;
    const n=A=>armyUnits(N,A).length,L=farG[k].slice();const take=A=>{L.splice(L.indexOf(A),1);A.front={tgt:null};A._far=true;g+=n(A)};
    /* 原本就守著的優先留下,避免每 15 天換人;不夠時挑剛好補滿的最小集團軍,都補不滿就挑最大的 */for(const A of L.filter(A=>A._far))if(g<cap)take(A);
    while(g<cap&&L.length){L.sort((x,y)=>n(x)-n(y)||x.id-y.id);take(L.find(A=>g+n(A)>=cap)||L[L.length-1])}
    let idle=0;for(const A of L){A.front=null;A.reserve=true;A._far=false;idle+=armyUnits(N,A).filter(u=>!u.sea&&LD[u.p]===+k).length;farA++}farX+=idle;
    if(idle){const T=[...ep].map(q=>[q,(S.at[q]||[]).filter(u=>!u.sea&&atWar(tag,u.tag)).length]).sort((x,y)=>x[1]-y[1]||x[0]-y[0])[0];N._farIdle.push({n:idle,en,cap,q:T[0]})}}
  if(!Ar.length&&mzL.length)return{ok:true,msg:'各集團軍留在元帥負責的戰區。'};
  if(!Ar.length)return{ok:false,msg:'沒有可以分配的集團軍(已設定進攻目標、固守、設為守備池,或手動指定前線的不會變動)。'};
  /* 只派兵到走得到的前線:前線和集團軍要在同一塊相連的陸地上(例如德國經日本的緬甸、滿洲國才接壤的英屬印度、蒙古,德軍走不到,不派兵) */
  const exN=(N.armies||[]).filter(A=>armyUnits(N,A).length&&(A.obj!=null||A.hold||A.manFront||A.gpool)).length;
  let unr=[];{const AL=new Set();for(const A of Ar)for(const x of armyLands(N,A))AL.add(x);unr=fr.filter(f=>![...bm[f.tgt]].some(i=>AL.has(LD[i])));if(unr.length&&unr.length<fr.length)fr=fr.filter(f=>!unr.includes(f));else if(unr.length)return{ok:false,msg:`${unr.map(f=>nm(f.tgt)).join('、')}的前線和參與分配的集團軍(${Ar.slice(0,3).map(A=>A.n).join('、')}${Ar.length>3?' 等':''})不在同一塊相連的陸地上,部隊維持原位${exN?`;另外 ${exN} 個集團軍手動指定前線、設了進攻目標、固守或設為守備池,不參與自動分配`:''}。`}}
  const ctr=A=>{const us=armyUnits(N,A).filter(u=>!u.sea);return us.length?us[0].p:N.capital};
  const dist=(A,t)=>{const p=ctr(A),ls=armyLands(N,A);let d=1e9;for(const q of bm[t]){const x=km(p,q)+(ls.has(LD[q])?0:5000);if(x<d)d=x}return d};
  const pool=Ar.slice();let reserve=null;
  // 預備隊:留師數最少的集團軍(同樣大小時選離首都近的),不負責前線;自動收復本土時會優先調用後方部隊
  // 原本的預備隊保留身分(補滿後也不會被換掉);新選時挑 8 個師以上最小的集團軍,不會越換越小
  const prevR=pool.find(A=>A.reserve);for(const A of N.armies||[])if(!far.includes(A)&&!mzS.has(A))A.reserve=false;
  if(pool.length>=fr.length+2&&N.capital!=null){const sz=A=>armyUnits(N,A).length;pool.sort((a,b)=>sz(a)-sz(b)||km(ctr(a),N.capital)-km(ctr(b),N.capital));
    const totP=pool.reduce((a,A)=>a+sz(A),0),okR=A=>sz(A)<=Math.max(4,totP*.34);/* 預備隊最多約占三分之一,不會把主力整個留在後方 */
    reserve=prevR&&sz(prevR)>=4&&okR(prevR)?prevR:(pool.find(A=>sz(A)>=8&&okR(A))||pool.filter(okR).pop()||null);if(reserve){pool.splice(pool.indexOf(reserve),1);reserve.front=null;reserve.reserve=true}}
  const got={};for(const f of fr)got[f.tgt]=0;const plan={};
  /* 前線容量:前線省份的補給上限(扣掉盟軍已佔用的)合計 ×1.5(含一層縱深),而且最多是附近敵軍師數的 3 倍(最少 8 師)。超過的集團軍不再派過去,留在原地當預備隊
     (例如英軍只在義大利南端有灘頭時,不會把全部集團軍塞進卡拉布里亞,法國海岸的部隊留在原地) */
  for(const[A,f]of mzL)if(f&&got[f.tgt]!=null){got[f.tgt]+=armyUnits(N,A).length;(plan[f.tgt]=plan[f.tgt]||[]).push(A.n+'(元帥戰區)')}
  for(const f of fr){let c=0;for(const p of bm[f.tgt]){const oth=(S.at[p]||[]).filter(u=>!u.sea&&u.tag!==tag).length;c+=Math.max(0,provCap(p)-oth)}f.cap=Math.max(8,Math.min(Math.round(c*1.5),f.en*3))}
  const room=f=>got[f.tgt]<f.cap;const spare=[];
  /* 走得到:集團軍要和前線在同一塊相連的陸地上(全在船上的照舊可派)。否則例如東非的集團軍會因為蘇聯前線一個集團軍都沒有,被派去蘇聯而卡在原地 */
  const reach=(A,f)=>{const ls=armyLands(N,A);return !ls.size||[...bm[f.tgt]].some(i=>ls.has(LD[i]))};
  /* 手動指定前線、剛攻下目標或正在進攻的集團軍不重新分配,但它的兵力算進那個方向 */for(const A of N.armies||[])if((A.manFront||(A.obj==null&&!A.hold&&busyA(A)))&&!mzL.some(x=>x[0]===A&&x[1])&&A.front&&got[A.front.tgt]!=null&&armyUnits(N,A).length){got[A.front.tgt]+=armyUnits(N,A).length;(plan[A.front.tgt]=plan[A.front.tgt]||[]).push(A.n+(A.manFront?'(手動)':A._held?'(剛攻下目標)':'(作戰中)'))}
  const give=f=>{const ok=pool.filter(A=>reach(A,f));if(!ok.length)return;ok.sort((a,b)=>dist(a,f.tgt)-dist(b,f.tgt));const A=ok[0];pool.splice(pool.indexOf(A),1);A.front=f.border?{tgt:f.tgt,border:true}:{tgt:f.tgt};got[f.tgt]+=armyUnits(N,A).length;(plan[f.tgt]=plan[f.tgt]||[]).push(A.n)};
  // 黏性:原本就在某條前線、而且那條前線還在名單上的集團軍,優先留在原地(兵力不超過應得份額的 1.3 倍),避免威脅接近的兩個方向之間每 15 天對調
  {const tot=pool.reduce((a,A)=>a+armyUnits(N,A).length,0)+Object.values(got).reduce((a,b)=>a+b,0),W=fr.reduce((a,f)=>a+f.w,0)||1;
    const prevT=A=>A.front&&!A.reserve?A.front.tgt:undefined;
    for(const A of pool.slice().sort((a,b)=>armyUnits(N,b).length-armyUnits(N,a).length)){const f=fr.find(x=>x.tgt===prevT(A)&&!!x.border===!!(A.front&&A.front.border));if(!f)continue;
      const n=armyUnits(N,A).length;if(got[f.tgt]&&got[f.tgt]+n>tot*f.w/W*1.3)continue;if(!room(f))continue;pool.splice(pool.indexOf(A),1);got[f.tgt]+=n;(plan[f.tgt]=plan[f.tgt]||[]).push(A.n)}}
  // 黏性留下之後如果有前線一個集團軍都沒有,從分得最多(相對威脅)且有 2 個以上集團軍的前線讓出一個
  for(const f of fr){if(got[f.tgt]||pool.length)continue;const rich=fr.filter(x=>(plan[x.tgt]||[]).length>=2).sort((a,b)=>got[b.tgt]/b.w-got[a.tgt]/a.w)[0];if(!rich)continue;
    const nmv=plan[rich.tgt].pop();const A=(N.armies||[]).find(x=>x.n===nmv&&!x.manFront);if(!A){plan[rich.tgt].push(nmv);continue}got[rich.tgt]-=armyUnits(N,A).length;pool.push(A)}
  for(const f of fr)if(!got[f.tgt])give(f);
  while(pool.length){const f=fr.filter(f=>room(f)&&pool.some(A=>reach(A,f))).sort((a,b)=>got[a.tgt]/a.w-got[b.tgt]/b.w)[0];if(!f){/* 所有走得到的前線都滿了:剩下的集團軍留在原地當預備隊 */for(const A of pool){A.front=null;A.reserve=true;spare.push(A.n)}pool.length=0;break}give(f)}
  /* 集團軍大小差很多時(例如 20 師和 1 師),以整個集團軍分配會讓某條前線幾乎沒人:從超出份額最多的前線,把同一區、離得最近的師撥過去(撥到那條前線的集團軍,沒有就新建一個) */
  const moved=[];{const W=fr.reduce((a,f)=>a+f.w,0)||1,tot=fr.reduce((a,f)=>a+got[f.tgt],0);
    for(const f of fr){/* 和平邊境有上限(設為優先的除外):撥師最多撥到上限。原本照份額撥過去,下面又把超過上限的裁出來另編新的集團軍,每 15 天重複一次 */const fair0=tot*f.w/W,fair=!N.war.length&&f.border&&pref[f.tgt]!=='pri'?Math.min(fair0,f.cap*1.25):fair0;if(fair<2||got[f.tgt]>=fair*.6)continue;
      const rich=fr.filter(x=>x!==f&&got[x.tgt]>tot*x.w/W*1.1).sort((a,b)=>(got[b.tgt]-tot*b.w/W)-(got[a.tgt]-tot*a.w/W))[0];if(!rich)continue;
      const RA=(N.armies||[]).filter(A=>!A.manFront&&!mzS.has(A)&&!A.reserve&&!busyA(A)&&A.front&&A.front.tgt===rich.tgt&&!!A.front.border===!!rich.border);
      let PA=(N.armies||[]).find(A=>!A.manFront&&!mzS.has(A)&&!A.reserve&&A.front&&A.front.tgt===f.tgt&&!!A.front.border===!!f.border);
      const tgtP=[...bm[f.tgt]];const dF=u=>Math.min(...tgtP.map(q=>km(u.p,q)));
      const cand=RA.flatMap(A=>armyUnits(N,A)).filter(u=>!u.sea&&!u.gar&&!u.man&&u.att==null&&tgtP.some(q=>LD[q]>=0&&LD[q]===LD[u.p])).sort((a,b)=>dF(a)-dF(b));
      const need=Math.min(Math.ceil(fair*.8)-got[f.tgt],Math.floor(got[rich.tgt]-tot*rich.w/W));if(need<1||!cand.length)continue;
      if(!PA){PA=newArmy(N,[]);PA.front=f.border?{tgt:f.tgt,border:true}:{tgt:f.tgt};(plan[f.tgt]=plan[f.tgt]||[]).push(PA.n)}
      let k=0;for(const u of cand.slice(0,need)){/* 集團軍最多 ARMY_MAX 個師:滿了就換同一條前線還有空位的集團軍,沒有就新建 */if(armyUnits(N,PA).length>=ARMY_MAX){PA=(N.armies||[]).find(A=>!A.manFront&&!mzS.has(A)&&!A.reserve&&A.front&&A.front.tgt===f.tgt&&!!A.front.border===!!f.border&&armyUnits(N,A).length<ARMY_MAX)||(()=>{const X=newArmy(N,[]);X.front=f.border?{tgt:f.tgt,border:true}:{tgt:f.tgt};(plan[f.tgt]=plan[f.tgt]||[]).push(X.n);return X})()}u.army=PA.id;u.path=[];k++}got[f.tgt]+=k;got[rich.tgt]-=k;if(k)moved.push(`${nm(rich.tgt)}方向撥 ${k} 師到${nm(f.tgt)}方向`)}}
  /* 和平時的邊境(設為優先的除外):集團軍是整個派的,小鄰國也會分到一整個集團軍(美國 24 個師守加拿大邊境,對面只有 3 個師)。超過上限(附近對方兵力的 3 倍,最少 8 師)的師改編進預備隊,留在原地 */
  let trim=0;if(!N.war.length)for(const f of fr){if(!f.border||pref[f.tgt]==='pri'||got[f.tgt]<=f.cap*1.25)continue;const tp=[...bm[f.tgt]],dB=u=>Math.min(...tp.map(q=>km(u.p,q)));
    const us=(N.armies||[]).filter(A=>!A.manFront&&!mzS.has(A)&&!A.reserve&&!busyA(A)&&A.front&&A.front.border&&A.front.tgt===f.tgt).flatMap(A=>armyUnits(N,A)).filter(u=>!u.sea&&!u.gar&&!u.man&&u.att==null).sort((a,b)=>dB(b)-dB(a)).slice(0,got[f.tgt]-f.cap);
    for(const u of us){let R=(N.armies||[]).find(A=>!A.front&&A.obj==null&&!A.hold&&!A.gpool&&!A.manFront&&armyUnits(N,A).length<ARMY_MAX&&armyUnits(N,A).some(v=>!v.sea&&LD[v.p]===LD[u.p]));if(!R)R=newArmy(N,[]);R.front=null;R.reserve=true;u.army=R.id;u.path=[];trim++}got[f.tgt]-=us.length}
  /* 調動來源:記下這個集團軍的前線是自動防禦依什麼理由分的(師移動時寫進師的調動紀錄) */{const Wt0=fr.reduce((a,f)=>a+f.w,0)||1;for(const A of N.armies||[]){if(A.manFront||!A.front){A._fBy=null;continue}const f=fr.find(x=>x.tgt===A.front.tgt&&!!x.border===!!A.front.border);A._fBy=f?`${nm(f.tgt)}${f.border?'邊境':'方向'},威脅 ${Math.round(f.w/Wt0*100)}%`:null}}
  const miss=fr.filter(f=>!got[f.tgt]).map(f=>nm(f.tgt));
  /* 每個方向寫出理由:邊界附近敵軍師數、佔全部威脅的比例、是否本土被入侵、玩家設為優先 */const Wt=fr.reduce((a,f)=>a+f.w,0)||1;const why=f=>`附近敵軍約 ${f.en} 師、威脅佔 ${Math.round(f.w/Wt*100)}%${f.inv?'、本土被入侵(加重 3 倍)':''}${pref[f.tgt]==='pri'?'、你設為優先':''}${f.border?'、尚未交戰':''}`;
  const txt=fr.filter(f=>plan[f.tgt]).map(f=>`${nm(f.tgt)}方向共 ${got[f.tgt]} 師(${why(f)}):${plan[f.tgt].join('、')}`).join(';');/* 師數是這個方向的合計,寫在前面,免得看起來像最後一個集團軍的師數 */
  /* 短句:每個方向幾師、為什麼多派;集團軍名單與威脅計算放進詳細 */const nR=spare.length+(reserve?1:0);const sh=fr.filter(f=>plan[f.tgt]).map(f=>{const y=[f.inv?'本土被入侵,優先防守':'',pref[f.tgt]==='pri'?'你設為優先':'',f.border?'尚未交戰':''].filter(Boolean).join(',');return `${nm(f.tgt)}方向 ${got[f.tgt]} 師${y?`(${y})`:''}`}).join('、');
  const full=`${txt}${reserve?`;${reserve.n}留作預備隊`:''}${moved.length?`;兵力不平均,${moved.join('、')}`:''}${spare.length?`;${fr.some(f=>!room(f))?`前線已滿(${fr.filter(f=>!room(f)).map(f=>`${nm(f.tgt)}方向上限約 ${f.cap} 師`).join('、')})`:'附近沒有走得到、還有空位的前線'},${spare.join('、')}留在原地當預備隊`:''}${trim?`;尚未交戰的邊境只派對方附近兵力的 3 倍(最少 8 師),多出來的 ${trim} 師改當預備隊、留在原地`:''}${far.length?`;海外 ${far.length} 個集團軍守在原本的陸地${farA?`,其中 ${farA} 個(${farX} 師)超過當地前線需要的兵力,留在原地當預備隊`:''}`:''}${unr.length?`;${unr.map(f=>nm(f.tgt)).join('、')}的前線和參與分配的集團軍(${Ar.slice(0,3).map(A=>A.n).join('、')}${Ar.length>3?' 等':''})不在同一塊相連的陸地上,不派兵${exN?`(另外 ${exN} 個集團軍手動指定前線、設了進攻目標、固守或設為守備池,不參與自動分配)`:''}`:''}${miss.length?`。集團軍不足,${miss.join('、')}方向沒有部署`:''}。`;
  return{ok:true,rep:Object.fromEntries(fr.filter(f=>plan[f.tgt]).map(f=>[f.tgt,[got[f.tgt],f.inv?1:0]])),msg:dtl(`自動防禦調整了前線:${sh}。${spare.length&&fr.some(f=>!room(f))?'前線已滿,':''}${nR?`${nR} 個集團軍當預備隊。`:''}${miss.length?`集團軍不足,${miss.join('、')}方向沒有部署。`:''}`,full)}}
function frontOpts(N){return [...(N.war.length?[{tgt:null},...N.war.filter(alive).map(t=>({tgt:t}))]:[]),...borderNations(N).filter(t=>!atWar(N.tag,t)).map(t=>({tgt:t,border:true}))]}
/* 只碰得到盟友的土地,而那個盟友沒有和對方交戰:部隊可以過去,但不能從那裡進攻。回傳擋住的盟友 */
function frontNoAtk(N,t){const by=new Set();for(let i=0;i<NL;i++){if(!friendly(N.tag,i))continue;for(const q of NB[i])if(q<NL&&S.prov[q].c===t){if(canStrike(N.tag,i,q))return[];by.add(S.prov[i].c)}}return[...by]}
window.frontNoAtk=frontNoAtk;window.armyWhyTxt=armyWhyTxt;window.confRender=confRender;window.orderFeedback=orderFeedback;window.selJoinHTML=selJoinHTML;
function frontPicker(N,A){if(UI.frontPick!==A.id)return '';const O=frontOpts(N);
  if(!O.length)return '<div class="small mut" style="margin-top:4px">沒有交戰國,也沒有接壤的國家可以布防。</div>';
  const cur=o=>A.front&&A.front.tgt===o.tgt&&!!A.front.border===!!o.border;
  /* 威脅:緊鄰我方(含盟友)控制省份的該國陸軍師數;有威脅的排在前面並標出師數 */const th={};for(const u of S.units)if(!u.sea&&!u.dead&&u.tag!==N.tag&&NB[u.p]&&NB[u.p].some(q=>q<NL&&friendly(N.tag,q)))th[u.tag]=(th[u.tag]||0)+1;
  const btn=(o,i)=>`<button class="sm${cur(o)?' pri':''}" data-act="afset" data-k="${A.id}" data-i="${i}"${o.tgt?` title="緊鄰我方的${esc(nm(o.tgt))}部隊約 ${th[o.tgt]||0} 師"`:''}>${o.tgt?flagHTML(o.tgt,'s')+' '+esc(nm(o.tgt))+(th[o.tgt]?` <span class="mut">${th[o.tgt]} 師</span>`:''):'全部交戰前線'}</button>`;
  const srt=a=>a.sort((x,y)=>(!x[0].tgt?-1:0)-(!y[0].tgt?-1:0)||(th[y[0].tgt]||0)-(th[x[0].tgt]||0));
  const W=srt(O.map((o,i)=>[o,i]).filter(([o])=>!o.border)),B=srt(O.map((o,i)=>[o,i]).filter(([o])=>o.border));
  return `<div style="margin-top:4px;padding:6px;border:1px solid var(--line);border-radius:6px">${A.manFront?`<div class="small" style="color:#9fc3e0">這個集團軍的前線是你手動指定的,持續自動防禦不會改掉。<button class="sm ghost" data-act="afauto" data-k="${A.id}">交給自動防禦</button></div>`:''}${W.length?`<div class="small mut">作戰前線(緊鄰我方的敵軍多的排前面)</div><div class="btns">${W.map(([o,i])=>btn(o,i)).join('')}</div>${W.map(([o])=>{const b=o.tgt?frontNoAtk(N,o.tgt):[];return b.length?`<div class="small" style="color:#e8a07a">${esc(nm(o.tgt))}:只能從${esc(b.slice(0,3).map(nm).join('、'))}的土地接觸,${b.length>1?'它們':esc(nm(b[0]))}沒有和${esc(nm(o.tgt))}交戰,不能從那裡進攻</div>`:''}).join('')}`:''}${B.length?`<div class="small mut">邊境布防(和平時期;只列和我國領土接壤的國家,盟友和它接壤的不算;邊境部隊多的排前面)</div><div class="btns">${B.map(([o,i])=>btn(o,i)).join('')}</div>`:''}</div>`}
// 陸地分塊(以陸路相連的省份為一塊),用來判斷進攻目標是否只能經海路到達
let LANDC=null;
function landComp(){if(LANDC)return LANDC;LANDC=new Int32Array(NL).fill(-1);let c=0;for(let i=0;i<NL;i++){if(LANDC[i]>=0)continue;const q=[i];LANDC[i]=c;
  for(let k=0;k<q.length;k++)for(const y of NB[q[k]])if(y<NL&&LANDC[y]<0){LANDC[y]=c;q.push(y)}c++}return LANDC}
// 回傳不在目標那塊陸地上的師數(0 = 沒問題)
function armyOffshore(N,A){if(A.obj==null)return 0;const L=landComp();return armyUnits(N,A).filter(u=>!u.sea&&L[u.p]!==L[A.obj]).length}
function armyOverseas(N,A){const us=armyUnits(N,A).filter(u=>!u.sea);return us.length>0&&armyOffshore(N,A)===us.length}
const OVERSEAS_TXT='目標在海外:集團軍只會走陸路,不會自動渡海。請先派艦隊取得登陸海域的制海權,再選取部隊右鍵點目標所在陸地的沿海省份登陸;上岸的部隊會由集團軍接手繼續進攻。';
// 等待進攻的原因:差多少、我方卡在哪裡、敵方最大的優勢、可以怎麼做
/* 卡片建議裡直接點名編制:要塞→工兵連、守軍工事→砲兵營、寬度已滿→換攻擊力高的營(只給目前規則下真的有效的建議) */
function armyTplTip(N,A,B){if(!N||!A||!B)return '';const us=armyUnits(N,A).filter(u=>!u.sea);if(!us.length)return '';const c={};for(const u of us)c[u.tp]=(c[u.tp]||0)+1;const tp=Object.keys(c).sort((a,b)=>c[b]-c[a])[0];const T=N.tpl&&N.tpl[tp];if(!T)return '';const tn=esc(T.n),st=UT(us.find(u=>u.tp===tp));const L=[];const inUse=typeof tplInUse==='function'&&tplInUse(N,tp);const sv=inUse?'':`在編制「${tn}」`,sv2='';
  if(B.fort&&typeof engFortOn==='function'&&engFortOn()){const ne=us.filter(u=>UT(u).eng).length;if(ne<us.length*.5)L.push(`${sv}加工兵連${sv2}:進攻有要塞的省份時,要塞對有工兵的師效果減半(目前 ${us.length} 個師裡 ${ne} 個有工兵)`)}
  if(B.entr>.2&&typeof bombOn==='function'&&bombOn()){let a=0;for(const u of us)a+=UT(u).art||0;a/=us.length;if(a<2)L.push(`${sv}多加砲兵營${sv2}:每師平均每個砲兵營每天削掉守軍工事 2%(最多 6%,目前平均每師 ${a.toFixed(1)} 個)`)}
  if(B.wide&&st)L.push(`寬度已滿:${inUse?'把部分步兵營換成砲兵營或戰車營':`把編制「${tn}」的部分步兵營換成砲兵營或戰車營`},同樣寬度攻擊力更高`);
  let idle='';if(B.wide||B.r<(B.thr||1)){const avg=us.reduce((s,u)=>s+(UT(u).atk||0),0)/us.length;const tgt=A.obj;const free=S.units.filter(u=>u.tag===N.tag&&!u.sea&&u.p<NL&&!u.gar&&!(u.path&&u.path.length)&&u.att==null&&u.army!==A.id&&(UT(u).atk||0)>=avg*1.3&&(()=>{const B2=u.army!=null&&(N.armies||[]).find(x=>x.id===u.army);return!B2||B2.obj==null})());
    if(free.length){const by={},at={};for(const u of free){const n=esc(UT(u).n||u.type);by[n]=(by[n]||0)+1;at[u.p]=(at[u.p]||0)+1}const loc=+Object.keys(at).sort((a,b)=>at[b]-at[a])[0];const nA=armyUnits(N,A).length;idle=`後方有 ${free.length} 個比本集團軍強的師待命(${Object.entries(by).map(([k,v])=>v+' 個'+k).join('、')},多數在${esc(pname(loc))}):${nA>=ARMY_MAX?`${esc(A.n)}已滿編(${nA}/${ARMY_MAX} 師),可以把它們另組一個集團軍、設同一個進攻目標,或先把${esc(A.n)}較弱的師移出再編入;也可以選取它們直接右鍵進攻。`:`可以框選後按「編入${esc(A.n)}」(還有 ${ARMY_MAX-nA} 個空位),或選取它們直接右鍵進攻。`}`}}
  return (L.length?(inUse?`編制:「${tn}」已有師團在用,不能直接修改(現有的師不會改變);可以以它另存新範本來訓練新師,新範本裡`:'編制:')+L.join(';')+'。':'')+idle}
/* 目標沒有守軍卻不打:寫明戰力比算的是旁邊能趕來的敵軍 */const emptyTxt=n=>`目前是空城,但旁邊有 ${n||0} 師敵軍能趕來,戰力比是和它們比的;要搶空城可以自己選幾個師下令`;
/* 和這個集團軍站在同一省、但屬於其他集團軍的我軍師數 */function otherHere(N,A){const ps=new Set(armyUnits(N,A).filter(u=>!u.sea).map(u=>u.p));let n=0;for(const p of ps)for(const u of S.at[p]||[])if(!u.sea&&u.tag===N.tag&&u.army!==A.id)n++;return n}
function armyWhyTxt(B){const L=[`等待進攻:最有把握的是${esc(pname(B.e))},戰力比 ${B.r.toFixed(2)}(需要 ${(B.thr||1).toFixed(1)} 以上,${B.r>=(B.thr||1)*.83?'只差一點':B.r>=.5?'還差不少':'差很多'})。`];
  const mine=[`相鄰可用 ${B.n} 師`];if(B.lo)mine.push(`相鄰但組織度或兵力不足 ${B.lo} 師`);if(B.road)mine.push(`還在路上 ${B.road} 師`);if(B.kept)mine.push(`留守 ${B.kept} 師`);if(B.wide)mine.push(`超出戰場寬度 ${B.wide} 師(上不了場)`);
  L.push('我方:'+mine.join('、')+(B.dirs>1?`;從 ${B.dirs} 個方向進攻`:';只從 1 個方向進攻')+'。');
  const en=[];if(B.fort)en.push(`要塞 ${B.fort} 級(防禦 +${B.fort*22}%)`);if(B.entr>.2)en.push(`守軍工事(防禦約 +${Math.round(B.entr*25)}%)`);if(B.tdef>1)en.push(`地形${B.tn}(防禦 ×${B.tdef})`);if(B.air<.9)en.push(`敵方空中優勢(我方戰力 ×${B.air.toFixed(2)})`);
  if(!B.nD&&B.nr)L.push(emptyTxt(B.nr)+'。');
  if(en.length)L.push('敵方優勢:'+en.join('、')+'。');
  const fix=[];if(B.lo||B.road)fix.push('等部隊恢復或抵達');if(B.dirs<2&&!B.wide)fix.push('從另一個方向的相鄰省份一起進攻(寬度加大)');if(B.wide)fix.push('換上更強的師(寬度已滿,再加師沒用)');if(B.air<.9)fix.push('先爭取這個空域的制空權'+(()=>{const w=ftrDecTxt(N_(S.player));return w?`(${w})`:''})());if(B.fort>=2)fix.push('改打旁邊沒有要塞的省份,或換一個進攻目標');
  if(fix.length)L.push('可以:'+fix.join(';')+'。');return L.join('')}
function armyPlanButtons(N,A){const off=armyOffshore(N,A);const wt=!off?'':armyOverseas(N,A)?OVERSEAS_TXT:`有 ${off} 個師不在目標所在的陸地上,集團軍不會自動把它們運過海。請選取它們,右鍵點我方已佔領的灘頭省份運過去。`;
  // 休整狀態:攻勢受挫後 20 天內不再進攻的省份
  const rest=Object.entries(A._stop||{}).filter(([e,d])=>S.day-d<20).map(([e,d])=>`${esc(pname(+e))}(上次戰力比 ${A._stopR&&A._stopR[e]!=null?A._stopR[e].toFixed(2):'過低'},再 ${20-(S.day-d)} 天才會再進攻)`);
  const rs=rest.length?`<p class="small" style="color:#9fc3e0;margin:4px 0">休整中:${rest.join('、')}。休整期間部隊原地恢復組織度;要提前進攻,可以手動選取部隊右鍵下令。</p>`:'';
  /* 卡片上只留一行現況(sl),完整說明收進「詳細」 */
  const sl=[],WC='#e8c07a',say=(t,c)=>sl.push(c?`<span style="color:${c}">${t}</span>`:t);
  let atk='';{const g={};for(const u of armyUnits(N,A))if(u.att!=null&&!u.sea)g[u.att]=(g[u.att]||0)+1;const ks=Object.keys(g);if(ks.length)say(`進攻中:${ks.map(e=>`${esc(pname(+e))}(${g[e]} 師)`).join('、')}`,'#e0a070');if(ks.length)atk=`<p class="small" style="color:#e0a070;margin:4px 0">進攻中:${ks.map(e=>`${esc(pname(+e))}(${g[e]} 師)`).join('、')}。</p>`}
  /* 全集團軍的師在做什麼:進攻、防守前線、後方待命、恢復中、移動中、站在不能出擊的盟友省份 */
  if(A.front&&!A.front.border&&N.war.length){const us=armyUnits(N,A).filter(u=>!u.sea);const t=A.front.tgt;let a=0,mv=0,lo=0,al=0,df=0,ov=0;
    for(const u of us){if(u.att!=null){a++;continue}if(u.path.length){mv++;continue}if(overseasFromFront(N,A,u)){ov++;continue}const h=S.prov[u.p].c;if(h!==N.tag&&!N.war.some(e=>(!t||e===t)&&atWar(h,e))){al++;continue}if(!(u.org>.55&&u.str>.4)){lo++;continue}df++}
    const rr=Math.min(df,A._rear||0);df-=rr;const parts=[a?`進攻中 ${a}`:'',df?`防守前線 ${df}`:'',rr?`後方待命 ${rr}(前線補給上限已滿)`:'',lo?`組織度或兵力不足 ${lo}`:'',mv?`移動中 ${mv}`:'',al?`在沒有參戰的盟友省份 ${al}(不能從那裡進攻)`:'',ov?`<span style="color:#e8c07a">在海外 ${ov}(前線不在同一塊陸地,集團軍不會自己渡海:選取後用「移動到…」選前線那邊的省份,會自動安排海運)</span>`:''].filter(Boolean);
    if(!A.hold&&A.obj==null&&!(A._no0!=null&&S.day-A._no0>=30))say('沒有進攻目標,只會防守',WC);if(!A.hold&&A.obj!=null&&!a&&!A._why)say(`往${esc(pname(A.obj))}推進中`);
    if(lo)say(`${lo} 師組織度或兵力不足`);if(al)say(`${al} 師在沒有參戰的盟友省份,不能從那裡進攻`,WC);if(ov)say(`${ov} 師在海外,不會自己渡海(選取後用「移動到…」)`,WC);
    atk+=`<p class="small mut" style="margin:4px 0">全集團軍 ${us.length} 師:${parts.join('、')}。${A.obj==null?'<span style="color:#e8c07a">沒有進攻目標:集團軍不會主動推進。旗下的師另外下令、或移動途中遇到敵軍時仍會進攻,打下的城市記在集團軍名下。</span>':'只有和目標方向相鄰、組織度 55% 與兵力 40% 以上的師會參加進攻。'}</p>`}
  const gv=Object.entries(A._give||{}).filter(([e])=>!friendly(N.tag,+e)).map(([e])=>esc(pname(+e)));const gs=gv.length?`<p class="small" style="color:#d08080;margin:4px 0">已放棄:${gv.join('、')}(連續 3 次攻不下,不再自動進攻;重新設定進攻目標會重新嘗試)。</p>`:'';
  if(gv.length)say(`已放棄:${gv.join('、')}`,'#d08080');{const L=Object.entries(A._stop||{}).filter(([e,d])=>S.day-d<20);if(L.length)say(`休整中:${L.map(([e,d])=>`${esc(pname(+e))}(再 ${20-(S.day-d)} 天)`).join('、')}`,'#9fc3e0')}
  const scope=A.obj!=null?`<p class="small mut" style="margin:4px 0">進攻目標是${esc(pname(A.obj))}:集團軍會從前線上離目標最近的省份一路往目標推進,不一定直接打目標本身。${(x=>x?`下一步:${esc(pname(x.p))}${x.d>1?`(離目標還有 ${x.d-1} 個省份)`:''}。`:'')(armyNext(N,A))}</p>`:'';
  // 等待中:有進攻目標但這幾天沒有出手(勝算不足或部隊還沒到前線)
  const W=A._why&&S.day-A._why.d<5?A._why:null;let ws='';
  /* 卡片只寫勝算最高的省份時,補上指定目標自己為什麼沒打 */
  const OB=W&&W.obj&&W.best&&W.best.e!==A.obj&&W.obj.e===A.obj?W.obj:null;const obT=!OB?'':OB.n?`指定目標${esc(pname(A.obj))}:戰力比 ${OB.r.toFixed(2)},不到 ${OB.thr.toFixed(1)},所以還沒打(我方相鄰可用 ${OB.n} 師;${OB.nD?`守軍 ${OB.nD} 師${OB.nr?`,另外算進旁邊可能趕來增援的 ${OB.nr} 師`:''}`:emptyTxt(OB.nr)})。`:`指定目標${esc(pname(A.obj))}:旁邊沒有可以進攻的師(要有組織度 55% 以上、兵力 40% 以上、站在能出擊的省份),所以還沒打。`;
  if(A.obj!=null&&W&&!A.hold)say(W.best?`等待進攻:${esc(pname(W.best.e))},戰力比 ${W.best.r.toFixed(2)}(需要 ${(W.best.thr||1).toFixed(1)})${OB?`;目標${esc(pname(A.obj))}${OB.n?` ${OB.r.toFixed(2)}`:'旁邊沒有可用的師'}`:''}`:W.kept?`等待進攻:${A.n}在每省留守 ${W.keep} 師後,沒有多的師可以進攻${(n=>n?`(同省其他集團軍還有 ${n} 師,由它們自己指揮,不算在內)`:'')(otherHere(N,A))}`:'等待進攻:部隊正在集結或恢復',WC);
  if(A.obj!=null&&W)ws=W.best?`<p class="small" style="color:#e8c07a;margin:4px 0">${(obT?obT+'<br>':'')+armyWhyTxt(W.best)+((t=>t?'<br>'+t:'')(armyTplTip(N,A,W.best)))}${A._w0!=null&&S.day-A._w0>=30?`<br>從 ${dstr(A._w0)}起已經等待 ${S.day-A._w0} 天(和日誌「幾天沒有發動進攻」是同一個計數;換目標或前線時重新計算)。`:''}</p>`:`<p class="small" style="color:#e8c07a;margin:4px 0">${W.kept?`等待進攻:目標旁邊的省份各只有 ${W.keep} 個師以內,都設定為留守,所以沒有師可以進攻。多派部隊過去,或把下面的「進攻時每省留守」調低。`:'等待進攻:前線旁還沒有組織度足夠(55% 以上)的師,部隊正在集結或恢復。'}</p>`;
  {const mu=armyUnits(N,A).filter(u=>u.man&&u.kp==null&&(u.path.length||u.att!=null));if(mu.length){say(`手動移動中 ${mu.length} 師`,'#9fc3e0');const g={};for(const u of mu){const d=u.att!=null?u.att:u.path[u.path.length-1];g[d]=(g[d]||0)+1}
    ws+=`<p class="small" style="color:#9fc3e0;margin:4px 0">手動移動中:${Object.entries(g).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([d,n])=>`${n} 個師前往${esc(pname(+d))}`).join('、')}${Object.keys(g).length>3?'等':''}。抵達前集團軍不會指揮它們;要交還,選取後按「交還集團軍」。</p>`}}
  {const mi=armyUnits(N,A).filter(u=>u.man&&u.kp==null&&u.ck==null&&!u.path.length&&u.att==null);const ck=armyUnits(N,A).filter(u=>u.ck!=null);if(ck.length)ws+=`<p class="small mut" style="margin:4px 0">自動留守剛打下的${esc([...new Set(ck.map(u=>pname(u.ck)))].join('、'))}:${ck.length} 個師。旁邊的敵軍離開後會放回前線。</p>`;if(mi.length){say(`手動停在原地 ${mi.length} 師(集團軍不會調動)`,'#9fc3e0');const w=[...new Set(mi.map(u=>pname(u.p)))].slice(0,3).join('、');
    ws+=`<p class="small" style="color:#9fc3e0;margin:4px 0">手動指揮中、停在原地:${mi.length} 個師(${esc(w)})。換前線或目標時也不會加入。<button class="sm" data-act="unmana" data-k="${A.id}">全部交還</button></p>`}}
  if(A.front&&A._rear>=3)ws+=`<p class="small mut" style="margin:4px 0">${A._rear} 個師在後方待命:前線省份已達補給上限,有空位時會自動補上。</p>`;
  /* 固守中又有進攻目標:說清楚目前不會進攻,解除固守後才執行(固守+預定目標本身是合理的用法,例如冬季休整) */
  let hb='';if(A.hold&&(A.obj!=null||A.preObj!=null))hb=`<p class="small" style="color:#e8c07a;border:1px solid #6a5a34;border-radius:6px;padding:6px 8px;margin:4px 0">🛡️ 固守中。預定進攻目標:${esc(pname(A.obj!=null?A.obj:A.preObj))}。目前不會發動進攻,解除固守後才會執行。<button class="sm" data-act="ahold" data-k="${A.id}" style="margin-left:6px">解除固守並進攻</button></p>`;
  const gm=[A.gen,A.mar].map(x=>x&&S.gens[x]);const det=`<div>將領:${genLine(gm[0])}</div><div>元帥:${genLine(gm[1])}</div>`+scope+atk+rs+gs+ws;
  return hb+(sl.length?`<div class="small" style="margin:2px 0">${sl.join(' · ')}</div>`:'')+xo('army:'+A.id,'詳細(將領戰績、部隊狀態、進攻條件)',det)+spoHTML(N,A)+(wt?`<p class="small" style="color:#e8c07a;border:1px solid #6a5a34;border-radius:6px;padding:6px 8px;margin:4px 0">${wt}</p>`:'')+`<div class="btns" style="margin-top:4px"><button class="sm${UI.frontPick===A.id?' pri':''}" data-act="afront" style="${tw('切換前線','指派前線')}" data-k="${A.id}">${A.front?'切換前線':'指派前線'}</button><button class="sm${UI.planArmy===A.id&&UI.planKeep!==A.id?' pri':''}" data-act="aobj" data-k="${A.id}">設定進攻目標</button>${S.exp?`<button class="sm${UI.planKeep===A.id?' pri':''}" data-act="aobj" data-v="k" data-k="${A.id}" title="按一次再點一座城:集團軍去打,打下後留 ${KP_N} 個師長期守著(師數可以改)。留守的師不離開集團軍,自動防禦和自動撤兵都不會調走">打下並守住</button>`:''}${N.war.length&&!N.pso?`<button class="sm${UI.spo&&UI.spo.A===A.id?' pri':''}" data-act="spo" data-k="${A.id}" title="把自己和其他集團軍的師集中到一個目標旁邊,就位後由你按下發動。打完自動歸還">集中攻勢</button>`:''}${A.front||A.obj!=null?`<button class="sm ghost" data-act="astop" data-k="${A.id}">取消計畫</button>`:''}<button class="sm${A.hold||A.gpool||UI.stayM===''+A.id?' pri':' ghost'}" data-act="staym" data-k="${A.id}" aria-expanded="${UI.stayM===''+A.id}">${A.hold?'固守中':A.gpool?'守備池':'不要動'} ${UI.stayM===''+A.id?'▴':'▾'}</button></div>`+(UI.stayM===''+A.id?stayHTML(N,''+A.id):'')+(S.exp?kpHTML(N,A):'')+(A.obj!=null?`<div class="btns small" style="margin-top:4px;align-items:center"><span class="mut" title="集團軍進攻時,每個出發省份至少留下這麼多個師不參加進攻,免得防線被抽空">進攻時每省留守</span>${[0,1,2,3].map(n=>`<button class="sm${armyKeep(N,A)===n?' pri':' ghost'}" data-act="akeep" data-k="${A.id}" data-v="${n}">${n}</button>`).join('')}</div><div class="btns small" style="margin-top:4px;align-items:center"><span class="mut" title="預估戰力比(我方 ÷ 敵方,已算戰場寬度、地形、要塞、空優與旁邊會增援的敵軍)達到這個值,集團軍才會自動進攻。1.0 表示預估勢均力敵以上才打;要穩一點可以設 1.2 或 1.5">進攻門檻(戰力比)</span>${[.8,1,1.2,1.5].map(n=>`<button class="sm${(A.atkR||1)===n?' pri':' ghost'}" data-act="athr" data-k="${A.id}" data-v="${n}">${n.toFixed(1)}</button>`).join('')}</div>`:'')+(UI.planArmy===A.id?(()=>{const L=targetList(N,A);const H=lostHome(N,A,L);return (L.length?`<div class="small mut" style="margin-top:4px">${(A.front&&A.front.tgt?atWar(S.player,A.front.tgt):N.war.length)?'或從清單選城市':`或從清單選城市(還沒和${A.front&&A.front.tgt?esc(nm(A.front.tgt)):'任何國家'}開戰:選了只是記成開戰後的目標,現在不會進攻)`}:</div><div class="btns small" style="margin-top:2px">${L.map(([i,d])=>`<button class="sm ghost" data-act="atgt" data-k="${A.id}" data-v="${i}" title="${esc(nm(S.prov[i].c))}控制,勝利點 ${PV[i]},距離約 ${Math.round(d)} 公里">${esc(pname(i))}</button>`).join('')}${L.length>=10?`<button class="sm" data-act="tgtmore" data-k="${A.id}" title="清單先列對方本國的城市,海外殖民地排後面,同一類照距離排;也可以直接在地圖上右鍵點任何敵方省份">${UI.tgtMore===A.id?'只列最近 10 個':'更多城市'}</button>`:''}</div>`:'')+(H.length?`<div class="small mut" style="margin-top:4px">失守的本土${H.some(([i])=>A.front&&A.front.tgt&&S.prov[i].c!==A.front.tgt)?'(由其他國家控制的,選了會把前線改成對那個國家)':''}:</div><div class="btns small" style="margin-top:2px">${H.map(([i,d])=>`<button class="sm ghost" data-act="ahome" data-k="${A.id}" data-v="${i}" title="${esc(nm(S.prov[i].c))}佔領,勝利點 ${PV[i]},距離約 ${Math.round(d)} 公里">${esc(pname(i))}</button>`).join('')}</div>`:'')})():'')+frontPicker(N,A)}
function paneTemplates(N){let h='<h2>師團範本與訓練</h2>';
  if(UI.ted){const e=UI.ted;const s=calcTpl(e);
    if(e.id!=null&&tplInUse(N,e.id))h+=`<p class="small" style="color:#e0c070">「${esc(N.tpl[e.id]?N.tpl[e.id].n:e.n)}」已有師團在使用:修改後會另存成新範本,現有的師團維持原本的編制。之後訓練時選新範本即可。</p>`;
    h+=`<div class="row" style="border:0;gap:6px;align-items:center"><span class="small mut">範本名稱</span><input id="tplname" value="${esc(e.n)}" maxlength="16" title="可以自己取名;和其他範本同名時會自動加編號" style="flex:1;padding:4px 6px;background:#1f2320;color:#efe6cf;border:1px solid #555;border-radius:4px"></div>`;
    for(const k of BAT_KEYS){const B=batOf(k);if(!B||B.tech&&!has(N,B.tech)){continue}
      h+=`<div class="row"><span class="grow"><b>${B.n}</b> <span class="num">${e.b[k]||0}</span><div class="small mut">${B.sup?B.d:`攻 ${B.atk} 防 ${B.def} 寬 ${B.w}${B.ap>=4?' · 穿甲 '+B.ap:''}${S.exp&&B.arml?' · 裝甲 '+B.arml:''}${S.exp&&B.d?' · '+B.d:''}`} · ${Object.entries(B.eq).map(([q,v])=>EQ[q].n+' '+v).join('、')}</div></span><button class="sm" data-act="tbat" data-k="${k}" data-v="-1">−</button><button class="sm" data-act="tbat" data-k="${k}" data-v="1">+</button></div>`}
    h+=`<div class="grid2"><div class="stat"><small>攻擊 / 防禦</small><b>${s.atk} / ${s.def}</b></div><div class="stat"><small>戰鬥寬度</small><b>${s.w}</b></div><div class="stat"><small>裝甲化 / 穿甲${S.exp&&s.hard>0?' / 裝甲':''}</small><b>${Math.round(s.hard*100)}% / ${s.ap}${S.exp&&s.hard>0?' / '+s.arml:''}</b></div><div class="stat"><small>速度 · 訓練</small><b>${s.spd} · ${s.days} 天</b></div><div class="stat"><small>人力</small><b>${s.mp}k</b></div><div class="stat"><small>裝備</small><b class="small">${Object.entries(s.eq).map(([q,v])=>EQ[q].n+' '+v).join('、')}</b></div></div>`;
    h+=`<p class="small mut">一場戰鬥能投入的寬度有限(平原約 130):大師團單位強,但同樣寬度能放的師團較少。裝甲化高的師團較難被打傷,穿甲可以抵消敵方的裝甲化${S.exp?'(敵方穿甲達到我方的裝甲值才完全抵消:輕坦 5、中坦 6、重坦 9)':''}。戰車營占戰鬥營 40% 以上時算裝甲師(移動較快)。</p>`;
    h+=`<div class="btns"><button class="sm pri" data-act="tsave">儲存範本</button><button class="sm ghost" data-act="tcancel">取消</button></div>`;
    return h}
  h+=`<div class="btns"><button class="sm pri" data-act="tnew">+ 設計新師團</button>${TPL_PRESETS.filter(p=>!(N.tpl||{})[p.id]&&(!p.exp||S.exp)).map(p=>{const ok=!p.tech||has(N,p.tech);return `<button class="sm" data-act="tpreset" data-k="${p.id}" ${ok?'':'disabled'} title="${esc(p.d)}${ok?'':'(需要科技「'+TECH[p.tech].n+'」)'}">+ ${esc(p.n)}</button>`}).join('')}</div><p class="small mut">範本數量不限;常用範本可以一鍵加入,加入後也能再編輯。</p>`;
  {const rear=(N.armies||[]).reduce((a,A)=>a+(A.front&&A._rear||0),0);if(rear>=3)h+=`<p class="small" style="color:#e0c070">已有 ${rear} 個師因為前線省份達到補給上限,在後方待命。再訓練的師暫時也上不了前線;可以先把人力和裝備用在補充現有部隊、建補給設施,或開新的戰線。</p>`}
  for(const[k,T]of Object.entries(N.tpl||{})){if(!tplCanUse(N,T))continue;const t=tplStats(N,k);const cost=Object.entries(t.eq).map(([e,v])=>`${EQ[e].n} ${v}`).join('、');const nu=S.units.filter(x=>x.tag===S.player&&x.tp===k).length;
    h+=`<div class="row"><span class="grow"><b>${esc(t.n)}</b><span class="small mut">:${nu?`${nu} 個師`:'沒有師團使用'}${(el=>el.length?`(其中 ${el.length} 個精銳師:${[...new Set(el.map(x=>x.nm||'精銳'))].join('、')},攻防 +15%)`:'')(S.units.filter(x=>x.tag===S.player&&x.tp===k&&x.elite))}</span><div class="small mut">${Object.entries(T.b).map(([b,n])=>BAT[b].n+'×'+n).join('、')}</div><div class="small mut">攻 ${t.atk} 防 ${t.def} 寬 ${t.w} · 人力 ${t.mp}k、${cost} · ${t.days} 天</div></span><span style="display:flex;flex-direction:column;gap:4px;width:88px;flex-shrink:0"><span style="display:flex;gap:3px"><input type="number" min="1" max="50" value="${(UI.trainN||{})[k]||1}" data-trn="${k}" title="一次排入幾個師" style="width:38px;padding:2px;background:#1f2320;color:#efe6cf;border:1px solid #555;border-radius:4px"><button class="sm" data-act="train" data-k="${k}" style="flex:1">訓練</button></span><button class="sm ghost" data-act="tedit" data-k="${k}" title="${tplInUse(N,k)?'已有師團使用這個範本:修改後會另存成新範本,現有的師團不會改變':'修改這個範本'}">${tplInUse(N,k)?'另存新範本':'編輯'}</button>${S.exp&&cvOn()?(w=>`<button class="sm ghost" data-act="cvtp" data-k="${k}" ${w?'disabled':''} title="${w?esc(w):'把其他編制的師改成這個,會先列出需要的裝備和天數'}">現有師改編</button>${w?`<span class="small mut" style="font-size:11px;line-height:1.3">${esc(w)}</span>`:''}`)(cvNo(N,null,k)):''}${k!=='inf'&&k!=='arm'&&!nu?`<button class="sm ghost" data-act="tdelt" data-k="${k}">刪除</button>`:''}</span></div>`}
  return h}
// 常用範本(玩家一鍵加入;電腦不使用)
const TPL_PRESETS=[
  {id:'p_gar',n:'守備師',b:{inf:4},d:'便宜、訓練快,適合守城市和海岸'},
  {id:'p_hinf',n:'重步兵師',b:{inf:6,art:2,eng:1},d:'火砲較多,攻防都比較強,但寬度大、成本高'},
  {id:'p_at',n:'反戰車步兵師',b:{inf:6,art:1,at:1},d:'有穿甲能力,用來對付裝甲師',tech:'at1'},
  {id:'p_mtn',n:'山地師',b:{mtn:5,art:1},d:'在山地、丘陵進攻時,大幅抵銷守方的地形優勢;平地稍弱',tech:'mtn1',exp:1},
  {id:'p_mot',n:'摩托化師',b:{mot:6,art:1},d:'移動快,適合追擊與快速補防',tech:'mot1'},
  {id:'p_mech',n:'機械化師',b:{mech:6,arm:2},d:'快速又有一定的裝甲',tech:'mech1'},
];
window.TPL_PRE_N=TPL_PRESETS.map(p=>p.n);/* 師的名冊用:沒改名的常用範本不列 */
function paneNavy(){const N=N_(S.player);const fl=S.fleets.filter(f=>f.tag===S.player);
  let h=`<h2>海軍</h2>${N.cDock>0?(()=>{const used=N.ships.reduce((a,x)=>a+Math.min(10,x.d||5),0),idle=Math.max(0,Math.floor(N.cDock-used-(N.repD||0)));return `<div class="row"><span class="grow small mut">造船廠 ${N.cDock} 座,建造中 ${N.ships.length} 艘${N.repD>=.5?`,修船 ${Math.round(N.repD)} 座`:''}${idle?`,<span style="color:#e8c07a">閒置 ${idle} 座</span>`:''}</span><button class="sm" data-act="gotoyard">造船廠排程</button></div>`})():''}<h2>艦隊</h2><p class="small mut">點選地圖上的艦隊,再右鍵點海域移動。有制海權時,沿海部隊可以右鍵點敵方沿海省份進行登陸。潛艇停在敵方沿岸海域可以破壞其生產。</p>`;
  {const L=(S.navLog||[]).filter(r=>r.fr.includes(N.tag)||r.fr.some(t=>allied(N.tag,t))).slice(-30).reverse();if(L.length)h+=`<details class="small"${UI.nvOpen?' open':''}><summary data-act="nvopen">海戰紀錄(${L.length})</summary>${L.map(r=>`<div class="row"><span title="${esc(r.fr.map(nm).join('、')+' 對 '+(r.en.map(nm).join('、')||'敵方'))}" style="flex:0 0 auto;max-width:38%">${nvSide(r.fr)} <span class="mut">對</span> ${nvSide(r.en)||'敵方'}</span><span class="grow" style="min-width:0"><span${r.k==='good'?' style="color:#a7d38c"':r.k==='bad'?' style="color:#e8a07a"':''}>${(d=>`${d.y}/${d.m}/${d.d}`)(dateOf(r.d))} ${esc(r.msg)}</span></span></div>`).join('')}</details>`}
  {const Ls=[...launchZones(N)];if(Ls.length){const cur=N.rally!=null&&Ls.includes(N.rally)?N.rally:null;const LZ=launchZone(N);
    h+=`<div class="row"><span class="grow"><b>新艦下水海域</b><div class="small mut">${LZ.z!=null?`目前:${esc(SEA(LZ.z).name)}${LZ.moved!=null?`(${esc(SEA(LZ.moved).name)}危險,已改道)`:LZ.danger?'(危險,附近沒有安全海域)':''}`:''}</div>${xo('launch','說明','新造的船在這裡下水、加入艦隊。預定海域的敵方艦隊比我方強時,會自動改到最近的安全本國海域。')}${LZ.z!=null&&iceShut()&&iceSet().has(LZ.z)?`<div class="small" style="color:#e8c07a">${esc(SEA(LZ.z).name)}現在結冰,新艦下水後要等 7~9 月才出得來。可以改選別的海域。</div>`:''}</span>
    <select data-rally="1" style="background:#1f2320;color:#efe6cf;border:1px solid #555;border-radius:4px"><option value=""${cur==null?' selected':''}>母港${N.homeZone!=null?'('+esc(SEA(N.homeZone).name)+')':''}</option>${Ls.map(z=>{const c=seaControl(N.tag,z);return `<option value="${z}"${cur===z?' selected':''}>${esc(SEA(z).name)}${c.en>c.mine?'(危險)':''}</option>`}).join('')}</select></div>`+`<div class="row"><label class="grow small"><input type="checkbox" data-joinmain="1"${N.joinMain?' checked':''}> 新造的水面艦下水後,自動開往主力艦隊(戰力最大的那支)合併。每天重看航線,前面有較強的敵方艦隊就繞路;沒有安全的路時先在安全海域等,和其他新艦併成一支。潛艇不受影響。</label></div>`}}
  if(!fl.length)h+='<p class="mut">沒有艦隊。</p>';
  /* 正在交戰而且敵方比我方強的艦隊:上方列出、可以直接選取,方便馬上調走。清單順序固定,不因交戰改變 */
  const zs=z=>{let en=0,mine=0;for(const g of S.fleets){if(g.z!==z)continue;if(atWar(S.player,g.tag))en+=navStr(g);else if(g.tag===S.player||allied(S.player,g.tag))mine+=navStr(g)}return{en,mine,fight:!!(S.navB&&S.navB[z]&&S.navB[z].seen===S.day)}};
  const lose=f=>{const q=zs(f.z);return q.fight&&q.en>q.mine};
  {const L=fl.filter(lose);if(L.length)h+=`<div class="row" style="border-color:#a05040"><span class="grow small" style="color:#e08070">⚠ ${L.length} 支艦隊正在打不贏的海戰中。點海域名稱直接選取那支艦隊,再右鍵點安全海域撤退。</span>${L.map(f=>`<button class="sm pri" data-act="selfleet" data-k="${f.id}">${esc(SEA(f.z).name)}</button>`).join('')}</div>`}
  for(const f of fl){const comp=SHIP_KEYS.filter(k=>f.ships[k]).map(k=>`${SHIPS[k].n} ${f.ships[k]}`).join('、');const hp=fleetHP(f),dm=SHIP_KEYS.reduce((a,k)=>a+f.dmg[k],0);
    h+=`<div class="row"><span class="grow"><b>${esc(SEA(f.z).name)}</b>${f.path.length?' <span class="tag">航行中</span>':''}<div class="small mut">${comp} · 戰力 ${Math.round(navStr(f))}</div>${(t=>t?`<div class="small" style="color:#e8c07a">${t}</div>`:'')([shipHurtTxt(f),fleetOilTxt(f)].filter(Boolean).join(';'))}${fleetEnemyHTML(f)}</span>${bar(1-dm/Math.max(1,hp))}<button class="sm${lose(f)?' pri':''}" data-act="selfleet" data-k="${f.id}" title="選取艦隊,地圖移到它所在的海域">選取</button>${N.homeZone!=null&&f.z!==N.homeZone?`<button class="sm ghost" data-act="fhome" data-k="${f.id}" title="返回母港修理(路線危險時會先確認)">回港</button>`:''}</div>`}
  return h}
// 傀儡國的徵收程度(只有宗主國看得到)
function tribHTML(N,T){if(T.over!==N.tag||!S.exp)return '';const lv=T.trib||0;
  const raw=resProd(T,true);let h=`<div class="ctb"><h4>👑 傀儡國:${esc(nm(T.tag))}</h4><div class="sub">${esc(nm(T.tag))}跟著我國參戰、加入我國陣營${subjWait(T)>0?`(剛成立,重整中:還有 ${subjWait(T)} 天才會參戰,這段期間不能從它的領土進攻)`:''};它的土地不會有抵抗運動。可以向它徵收軍工廠產能與資源,但交得越多它越不穩定,穩定度低於 ${Math.round(TRIB_INDEP*100)}% 會出現獨立運動。</div>`;
  h+=`<div class="cf-ctl" style="border:0;padding:0"><div class="seg">${TRIB.map((x,i)=>`<button class="sm${i===lv?' on':''}" data-act="trib" data-k="${i}" title="徵收 ${Math.round(x.r*100)}%;穩定度 −${Math.round(x.st*100)}%">${x.n} ${Math.round(x.r*100)}%</button>`).join('')}</div></div>`;
  const rows=TRIB.map((x,i)=>{const f=Math.round(x.r*T.cMil);const rs=Object.entries(raw).filter(([,v])=>v*x.r>=.5).map(([k,v])=>`${RES[k]} ${(v*x.r).toFixed(1)}`);const st=tribStabTarget(T,i);
    return `<tr${i===lv?' class="me"':''}><td>${x.n}</td><td>${f} 座</td><td style="text-align:left">${rs.join('、')||'—'}</td><td style="${st<TRIB_INDEP?'color:#e8806a':''}">約 ${Math.round(st*100)}%${st<TRIB_INDEP?' ⚠':''}</td></tr>`}).join('');
  h+=`<table><tr><th>程度</th><th>軍工廠</th><th style="text-align:left">資源(每天)</th><th>穩定度會趨向</th></tr>${rows}</table>`;
  h+=`<div class="ft"><span>目前穩定度 ${Math.round((T.stab||0)*100)}%${T.indep>0?` · <b style="color:#e8806a">獨立運動 ${Math.round(T.indep*100)}%</b>(降低徵收或派兵進駐可以讓它退回去)`:''}</span></div></div>`;return h}
// 戰爭貢獻卡(外交頁選取的國家):各國對這個國家的貢獻,一項一條分色長條
function ctbHTML(en){const c=ctbOf(en);if(!c)return '';const{tot}=c;
  // 份量小的國家(每一項都不到 3%)合併成「其他」,最多單獨列 7 國,顏色才不會重複
  const big=r=>r.t===S.player||r.v.some((x,i)=>tot[i]>0&&x/tot[i]>=.03);const mx=r=>(r.t===S.player?9:0)+Math.max(...r.v.map((x,i)=>tot[i]>0?x/tot[i]:0));const keep=new Set(c.rows.filter(big).sort((a,b)=>mx(b)-mx(a)).slice(0,7));let rows=c.rows.filter(r=>keep.has(r));const rest=c.rows.filter(r=>!rows.includes(r));
  if(rest.length)rows=rows.concat([{t:'_o',n:rest.length,v:CTB_K.map((_,i)=>rest.reduce((s,r)=>s+r.v[i],0)),who:rest.map(r=>ctbName(r.t,en)).join('、')}]);
  const col={};rows.forEach((r,i)=>col[r.t]=r.t==='_o'?'#6b6f63':CTB_PAL[i%CTB_PAL.length]);const rn=r=>r.t==='_o'?`其他 ${r.n} 國`:ctbName(r.t,en);
  const fmtv=(v,k)=>k.dg?v.toFixed(v<10?1:0):Math.round(v).toLocaleString();
  let h=`<div class="ctb" id="ctbcard"><h4>⚔ 對${esc(nm(en))}的戰爭貢獻</h4><div class="sub">各國打${esc(nm(en))}出了多少力。打敗${esc(nm(en))}後的和會,會用這些來分配戰果(按比重換算成出價的點數)。滑鼠移到長條上看細節。</div>`;
  h+=`<div class="lg">${rows.map(r=>`<span${r.who?` title="${esc(r.who)}"`:''}><i style="background:${col[r.t]}"></i>${r.t==='_o'?'':flagHTML(r.t,'s')}${r.t===S.player?'<b>':''}${esc(rn(r))}${r.t===S.player?'(我國)</b>':''}</span>`).join('')}</div>`;
  CTB_K.forEach((k,i)=>{const T=tot[i];const me=rows.find(r=>r.t===S.player);
    const seg=T>0?rows.filter(r=>r.v[i]>0).map(r=>{const p=r.v[i]/T;return `<i style="width:${(p*100).toFixed(2)}%;background:${col[r.t]}" title="${esc(rn(r))}:${Math.round(p*100)}%(${fmtv(r.v[i],k)} ${k.u})"></i>`}).join(''):'';
    h+=`<div class="it"><span title="${esc(k.d)}">${k.n}</span><div class="stk${T>0?'':' none'}" title="${T>0?'':'還沒有紀錄'}">${seg}</div><b title="我國佔比">${me&&T>0?Math.round(me.v[i]/T*100)+'%':''}</b></div>`});
  if(UI.ctbNum){h+=`<table><tr><th>國家</th>${CTB_K.map(k=>`<th title="${esc(k.n+':'+k.d)}">${k.s}<br><span style="font-size:10.5px">${k.u}</span></th>`).join('')}</tr>`+
    rows.map(r=>`<tr${r.t===S.player?' class="me"':''}><td>${r.t==='_o'?'':flagHTML(r.t,'s')} ${esc(rn(r))}</td>${CTB_K.map((k,i)=>`<td>${r.v[i]>0?fmtv(r.v[i],k):'—'}</td>`).join('')}</tr>`).join('')+'</table>'}
  h+=`<div class="ft"><span>右欄是我國佔比</span><button class="sm ghost" data-act="ctbnum">${UI.ctbNum?'隱藏數字':'顯示數字'}</button></div></div>`;return h}
// 省份持有權(被佔領的省份):佔領者 20% 起,其餘按在這個省份的擊傷比例
/* 整數百分比,合計剛好 100(先取整,剩下的補給小數最大的) */function pct100(v){const s=v.reduce((a,x)=>a+x,0)||1,r=v.map(x=>x/s*100),o=r.map(Math.floor);let n=100-o.reduce((a,x)=>a+x,0);r.map((x,i)=>[x-o[i],i]).sort((a,b)=>b[0]-a[0]).forEach(([,i])=>{if(n-->0)o[i]++});return o}
if(typeof window!=='undefined')window.pct100=pct100;
function hsHTML(q){if(!q.hs||q.c===q.o)return '';const E=Object.entries(q.hs).filter(([t,v])=>v>0&&alive(t)).sort((a,b)=>b[1]-a[1]);if(!E.length)return '';
  const tw=E.reduce((s,x)=>s+x[1],0),pc=pct100(E.map(x=>x[1]));const pal=E.map((x,i)=>x[0]===q.c?'#e0a63a':CTB_PAL[(i+1)%CTB_PAL.length]);
  return `<span title="打下這個省份時各國的份額:佔領者先拿 20%,其餘按在這裡造成的傷害分。和會時用來分配這個省份。和戰報的出力比例(按接戰的師和天數)算法不同。">持有權</span><span class="hsbar"><span class="stk">${E.map(([t,v],i)=>`<i style="width:${(v/tw*100).toFixed(1)}%;background:${pal[i]}" title="${esc(nm(t))} ${pc[i]}%"></i>`).join('')}</span><span class="small">${E.map(([t,v],i)=>`<i class="d" style="background:${pal[i]}"></i> ${esc(nm(t))} ${pc[i]}%`).join(' · ')}</span></span>`}
/* 海戰紀錄的參戰國:超過 2 國只寫前 2 國,完整名單在提示裡 */function nvSide(l){return l.slice(0,2).map(x=>flagHTML(x,'s')+esc(nm(x))).join('、')+(l.length>2?` 等 ${l.length} 國`:'')}
// ---------- 和平會議畫面 ----------
const CONF_KIND={land:'領土',col:'殖民地',gov:'政府',eq:'物資',fac:'工廠',res:'資源'};
const CONF_STAGE=[['decl','表態'],['r1','土地'],['r2','資源'],['r3','裝備'],['r4','流拍品'],['res','結果']];
const CONF_RN={1:'第 1 輪:土地',2:'第 2 輪:資源',3:'第 3 輪:裝備與工廠',4:'第 4 輪:流拍品(土地除外)'};
function confStageKey(c){return c.stage==='decl'?'decl':c.stage==='res'?'res':'r'+(c.round+1)}
function confOpen(){const c=S.conf;if(!c)return;if(!UI.confOn)UI.cfCam=[UI.k,UI.tx,UI.ty];/* 結束後回到原本看的地方 */UI.confOn=true;UI.cf={decl:{},cash:{},bids:{},gov:false};const me=S.player;
  for(const L of c.lots){UI.cf.decl[L.id]=L.kind==='land'&&(L.hold[me]||0)>=.5?1:0}/* 自己佔一半以上的地預設「想要」,其他預設「不要」 */
  if(S.speed)setSpeed(0);spdLock();$('conf').hidden=false;confRender();confFocus(c.lots.filter(L=>L.kind==='land').flatMap(L=>L.ps))}
// 地圖移到這些省份,放在面板左邊看得到的地方
function confFocus(ps){if(!ps||!ps.length)return;let x=0,y=0;for(const i of ps){x+=P[i].x;y+=P[i].y}x/=ps.length;y/=ps.length;const r=cv.getBoundingClientRect();const w=$('conf').getBoundingClientRect().width||0;
  centerOn(x,y,Math.max(UI.k,1.1));UI.tx-=Math.min(w,r.width-120)/2;UI.dirty=true}
window.confOpen=confOpen;
function confLotInfo(L,c){if(L.kind==='land'){let vp=0,mil=0,civ=0;const rs={};for(const i of L.ps){const q=S.prov[i];vp+=PV[i];mil+=q.mil||0;civ+=q.civ||0;if(PR[i])for(const k in PR[i])rs[k]=(rs[k]||0)+PR[i][k]}
    const r=Object.entries(rs).filter(([,v])=>v>=.5).map(([k,v])=>`${RES[k]} ${Math.round(v)}`);
    return `${L.ps.length} 個省份 · 勝利點 ${vp} · 軍工 ${mil} · 民用 ${civ}${r.length?' · '+r.join('、'):''}${(o=>!L.win&&!L.resv&&o.txt?` · 沒人標時:${o.all?o.txt:o.seg}`:'')(confOrphText(c,L))}`}
  if(L.kind==='gov')return `不拍賣。只有親自佔著首都的${nm(L.capBy)}能在表態時決定要不要扶植傀儡:先付 ${L.base} 點,首都地區保留給傀儡;土地那一輪結束後,按傀儡實際管到的地收費,其餘退回。傀儡成立後要重整 ${SUBJ_WAIT} 天,這段期間不參戰,也不能從它的領土進攻(還在打鄰國的話,先算好時間)。不扶植:${nm(c.t)}成為中立小國,5 年內軍隊不超過 10 個師(土地全在佔領國手上、它的盟友又還在作戰時,不成立政府,由佔領國繼續佔著);但如果土地全部被各國標走,${nm(c.t)}就不再存在。`;
  if(L.kind==='eq')return '戰敗國交出一半庫存,其中約五成能用(繳獲的武器要另外的彈藥與零件)。實際得到:'+Object.entries(L.amt).map(([k,v])=>`${EQ[k].n} ${fmt(v)}`).join('、');
  if(L.kind==='fac')return `從${nm(c.t)}各地拆走 ${L.f} 座軍工廠(從工廠最多的省份拆),運回後得到一半,約 ${Math.ceil(L.f/2)} 座。`;
  if(L.kind==='res')return `每天 ${L.amt} ${RES[L.k]},由${nm(c.t)}供應 12 個月。`;return ''}
function confRender(){const c=S.conf,el=$('conf');if(!c){el.hidden=true;return}const me=S.player,cf=UI.cf;const st=confStageKey(c);
  const col={};c.parts.slice().sort((a,b)=>c.pts0[b]-c.pts0[a]).forEach((t,i)=>col[t]=t===me?'#e0a63a':CTB_PAL[(i+1)%CTB_PAL.length]);
  const G=c.lots.find(L=>L.kind==='gov');
  const cashSel=c.stage==='decl'?c.lots.reduce((s,L)=>s+(cf.cash[L.id]&&!(cf.gov&&G&&G.capLot===L.id)?Math.round(CONF_CASH*L.base*(L.hold[me]||0)):0),0):0;
  const myLeft=c.pts[me]+(c.stage==='decl'?c.lots.reduce((s,L)=>s+(cf.cash[L.id]&&!(cf.gov&&G&&G.capLot===L.id)?Math.round(CONF_CASH*L.base*(L.hold[me]||0)):0),0)-(cf.gov&&G?G.base:0):0);
  const bidSum=Object.values(cf.bids).reduce((s,v)=>s+(+v||0),0);
  let h=`<div class="cf-head"><div><div class="cf-k">${c.neg?'和談':'和平會議'}</div><h2>${flagHTML(c.t,'s')} ${esc(nm(c.t))}${c.neg?'和談':'投降'}</h2><div class="cf-sub">${dstr(c.d)} · ${c.parts.length} 國參加 · 戰果按貢獻點競標${c.free?`<br><b>本土 ${c.free.home.length} 個省份不拍賣:它是和會扶植的傀儡政府,本土交還給原本的國家</b>`:''}</div></div>
    <ol class="cf-steps">${CONF_STAGE.map(([k,n],i)=>{const idx=CONF_STAGE.findIndex(x=>x[0]===st);return `<li class="${k===st?'on':i<idx?'done':''}"><span>${/^r\d$/.test(k)?k[1]:'·'}</span>${n}</li>`}).join('')}</ol></div>`;
  // 左欄:參加國
  h+=`<div class="cf-body"><aside class="cf-parts"><h3>參加國與貢獻點</h3>`;
  const mx=Math.max(...c.parts.map(t=>c.pts0[t]),1);
  for(const t of c.parts.slice().sort((a,b)=>c.pts0[b]-c.pts0[a])){const E=(S.ctb&&S.ctb[c.t]||{})[t];
    h+=`<div class="cf-p${t===me?' me':''}"><div class="cf-pn"><i style="background:${col[t]}"></i>${flagHTML(t,'s')} ${esc(nmSub(t))}${t===me?'(我國)':''}</div>
      <div class="cf-pb"><span style="width:${(t===me?c.pts0[t]:Math.round(c.pts0[t]/CONF_SEE)*CONF_SEE)/mx*100}%;background:${col[t]}"></span><b>${t===me?myLeft:confSeeTxt(c.pts[t])}</b><small>/ ${t===me?c.pts0[t]:confSeeTxt(c.pts0[t])}</small></div>${(k=>k>0?`<div class="cf-pc">${t===me?`兌現 +${k}`:'有兌現'}</div>`:'')((c.cashed&&c.cashed[t]||0)+(t===me?Math.max(0,cashSel):0))}</div>`}
  if(c.neg)h+=`<p class="cf-note"><b>這是和談,不是投降。</b>${esc(nm(c.neg.W))}的戰況優勢 ${Math.round(Math.abs(c.neg.s)*100)},換成談判點共 ${Object.values(c.pts0).reduce((a,b)=>a+b,0)} 點(最多 ${Math.round(NEG_MAX*CONF_PTS)}),再按下面的貢獻比重分配。沒有政府與拆工廠;沒換走的地全部歸還。</p>`;
  h+=`<p class="cf-note">${c.neg?'各國分到的談判點':'貢獻點'}按對${esc(nm(c.t))}的擊傷(40%)、投入兵力(20%)、援助(15%)、自身損失(10%)、擊沉(10%)、擊落(5%)的比重分配${c.neg?'':`,總共 ${CONF_PTS} 點`}。點數只能在這場${c.neg?'和談':'和會'}用,沒用完就作廢。別國剩下的點數只看得到大概,別國看你也一樣。</p>`;
  if(c.hist.length){h+=`<h3>開標紀錄</h3>`;for(const x of c.hist)h+=`<div class="cf-hist"><b>第 ${x.r} 輪</b> ${x.won.length?x.won.map(id=>{const L=c.lots[id];return `<div>${esc(L.n)} → ${esc(nm(L.win))} ${L.price}${(L.bl||[]).length>1?`<div class="mut" style="padding-left:1em">${L.bl.slice().sort((a,b)=>b[2]-a[2]).map(([x,b,e])=>`${x===me?'你':esc(nm(x))}出 ${b}${e!==b?`,換算 ${e}`:''}`).join('<br>')}</div>`:''}</div>`}).join(''):x.none?'沒有拍品':'沒有成交'}</div>`}
  {const my=(c.deals||[]).filter(d=>d.a===me||d.b===me),of=c.stage==='bid'?(c.offers||[]):[];
    if(my.length||of.length){h+=`<h3>私下協議</h3>`;
      of.forEach((o,k)=>{const L=c.lots[o.l];h+=`<div class="cf-deal in">${flagHTML(o.a,'s')} <b>${esc(nm(o.a))}</b>提議:你不標<b>${esc(L.n)}</b>,它給你 <b>${o.p}</b> 點<div class="cf-dbtn"><button class="sm pri" data-cf="oacc" data-id="${k}">答應</button><button class="sm" data-cf="orej" data-id="${k}">拒絕</button></div></div>`});
      for(const d of my){const L=c.lots[d.l],B=d.s!=null?c.lots[d.s]:null,o=d.a===me?d.b:d.a;
        h+=`<div class="cf-deal">${flagHTML(o,'s')} 與${esc(nm(o))}(第 ${d.r} 輪前):${d.b===me?'你':esc(nm(d.b))}不標${esc(L.n)}${B?`,${d.a===me?'你':esc(nm(d.a))}不標${esc(B.n)}`:`,${d.a===me?'你':esc(nm(d.a))}付 ${d.p} 點`}</div>`}
      h+=`<p class="cf-note">協議只有雙方知道,答應了就自動執行,不能反悔。</p>`}}
  h+=`</aside><section class="cf-lots">`;
  const rN=c.round+1,show=c.stage==='bid'?c.lots.filter(L=>confInRound(L,rN)):c.lots.slice();
  if(c.stage==='bid')h+=`<div class="cf-rhead">${CONF_RN[rN]}${show.length?'':':這一輪沒有拍品'}</div>`;
  if(c.stage==='decl'||c.stage==='bid')h+=`<p class="cf-note cf-how">${c.stage==='decl'?`<b>吞併</b>:標下別國原有的領土會有抵抗,產出下降(最多 −70%),抵抗 60% 以上又沒有守軍還會切斷補給,要派兵駐守。${c.neg?'':`<b>傀儡</b>:領土留在當地政府手上,沒有抵抗,可以徵收產出;只有佔著首都的國家能扶植。`}<br>`:''}<b>估值</b>只能和這場${c.neg?'和談':'和會'}的其他項目比較${c.neg?'':':每場的估值加起來都差不多,國家越小,單塊的數字就越大'}。</p>`;
  /* 扶植傀儡排最前面;估值 2 點以下、還沒成交的小塊土地收在最後,點開才顯示(只改顯示,拍賣規則不變) */
  const small=L=>L.kind==='land'&&!L.win&&!L.resv&&L.base<=2,sm=show.filter(small),fold=sm.length>=3;show.sort((a,b)=>(b.kind==='gov')-(a.kind==='gov')||(fold?small(a)-small(b):0));let smOn=false;
  /* 私下談的按鈕與提議表單:這一輪的土地和後面幾輪的拍品共用 */
  const talkHTML=L=>{let h='';const rivals=c.parts.filter(t=>t!==me&&(c.decl[t]||{})[L.id]>0&&confCan(t,L,c));const D=UI.cfDeal&&UI.cfDeal.l===L.id?UI.cfDeal:null;
      if(rivals.length&&!D&&c.round===0)h+=`<div class="cf-talk"><span class="mut" title="用點數換對方保證這件不出價,或用「我不標另一件」交換。只有第 1 輪能談,後面幾輪的拍品也要現在談">私下談(用點數換對方不出價,或拿別件交換):</span>${rivals.map(t=>`<button class="sm" data-cf="talk" data-id="${L.id}" data-v="${t}"${c.tried?.[t+':'+L.id]===c.round?' disabled title="這輪已經談過了"':''}>${flagHTML(t,'s')} ${esc(nm(t))}</button>`).join('')}</div>`;
      if(D){const gives=c.lots.filter(x=>x!==L&&!x.win&&confCan(me,x,c)&&(c.decl[D.b]||{})[x.id]>0);
        h+=`<div class="cf-dform"><div><b>請${esc(nm(D.b))}不要標${L.kind==='land'?'這塊':'這件'}</b>,交換條件:</div><div class="seg"><button class="sm${D.t==='buy'?' on':''}" data-cf="dt" data-v="buy">補償點數</button><button class="sm${D.t==='swap'?' on':''}" data-cf="dt" data-v="swap"${gives.length?'':' disabled title="對方想要的其他拍賣品你都不能標"'}>我不標別塊</button></div>
          ${D.t==='buy'?`<label>給 <input type="number" min="1" step="1" data-cfdeal="p" value="${esc(String(D.p))}" style="width:70px"> 點(你有 ${c.pts[me]})</label>`:`<label>我不標 <select data-cfdeal="s"><option value="">選一塊</option>${gives.map(x=>`<option value="${x.id}"${+D.s===x.id&&D.s!==''?' selected':''}>${esc(x.n)}</option>`).join('')}</select></label>`}
          <div class="cf-dbtn"><button class="sm pri" data-cf="dsend">提出</button><button class="sm" data-cf="dcancel">取消</button></div><small class="mut">每輪每個國家每塊只能談一次;答應了就自動執行,不能反悔。</small></div>`}
    return h};
  for(const L of show){if(fold&&!smOn&&small(L)){smOn=true;h+=`<button class="sm ghost" style="grid-column:1/-1" data-cf="small">${UI.cfSmall?'▲ 收起':'▼ 顯示'}小塊土地 ${sm.length} 件(估值各 2 點以下)</button>`}if(smOn&&!UI.cfSmall)continue;const kind=L.kind==='land'&&L.col?'col':L.kind;const won=L.win;const min=Math.ceil(L.base*CONF_MIN);const myH=L.hold[me]||0;
    const capP=c.stage==='decl'&&cf.gov&&G&&G.capLot===L.id/* 選了扶植傀儡:首都地區會保留給傀儡,不能兌現 */;
    const noC=c.stage==='decl'&&myH>0&&confNoCash(c,L);
    const cashed=c.keep[me]?.[L.id]===false||c.stage==='decl'&&cf.cash[L.id]&&!capP;
    const H=Object.entries(L.hold).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]);
    h+=`<div class="cf-lot${won?' won':''}${cashed?' cashed':''}" data-lot="${L.id}"><div class="cf-lt"><span class="cf-kind k-${kind}">${CONF_KIND[kind]}</span><b>${esc(L.n)}</b>${L.kind==='gov'?`<span class="cf-base" title="先付全價,土地那一輪結束後按傀儡管到的地退款"><small>全價 </small>${L.base}<small> 點</small></span>`:`<span class="cf-base" title="底價 = 估值的 ${Math.round(CONF_MIN*100)}%,沒人競爭時出底價就能得標。估值依勝利點、工廠、資源,只能和這場${c.neg?'和談':'和會'}的其他項目比較"><small>底價 </small>${min}<small> 點</small><small class="cf-val">估值 ${L.base}</small></span>`}</div>
      <div class="cf-info">${esc(confLotInfo(L,c))}</div>${L.kind==='land'&&!L.resv&&!capP&&!cashed&&(!won||won===me)&&(won||confCan(me,L,c))?`<div class="cf-who mut" title="別國原有的領土被你拿走後,抵抗會慢慢升高。抵抗 60% 以上、守軍兵力合計又不夠的省份,會被游擊隊切斷補給。每省約 1 個師,盟軍的師也算。不必馬上派滿,等抵抗接近 50% 再派也來得及">${confGarText(c,L,me)}</div>`:''}`;
    if(H.length)h+=`<div class="cf-hold" title="佔領時的持有權:佔領者 20% 起,其餘按在那裡造成的傷害分,和戰報的出力比例(按接戰的師和天數)算法不同。保留:自己標時打七折(乘上份額);兌現:當場拿點數,放棄這塊。"><span>持有權</span><div class="stk">${H.map(([t,v],i)=>`<i style="width:${v*100}%;background:${col[t]||'#6b6f63'}" title="${esc(nm(t))} ${pct100(H.map(x=>x[1]))[i]}%"></i>`).join('')}</div><small>${H.map(([t,v],i)=>`${esc(nm(t))} ${pct100(H.map(x=>x[1]))[i]}%`).join(' · ')}</small></div>`;
    const ds=c.parts.filter(t=>t!==me&&(c.decl[t]||{})[L.id]>0).sort((a,b)=>(c.decl[b][L.id]-c.decl[a][L.id]));
    if(ds.length||c.decl[me])h+=`<div class="cf-decl">${ds.map(t=>`<span class="${c.decl[t][L.id]===2?'v2':'v1'}" title="${esc(nm(t))}:${c.decl[t][L.id]===2?'非常想要':'想要'}">${flagHTML(t,'s')} ${c.decl[t][L.id]===2?'非常想要':'想要'}</span>`).join('')}${c.decl[me]&&c.decl[me][L.id]?`<span class="mine ${c.decl[me][L.id]===2?'v2':'v1'}">我國 ${c.decl[me][L.id]===2?'非常想要':'想要'}</span>`:''}</div>`;
    /* 誰能出價:直接寫在卡片上(原本要從別張卡的「不能標」反推) */if(!won&&L.kind!=='gov'&&!L.resv&&c.stage!=='res'){const can=c.parts.filter(t=>confCan(t,L,c)&&!(c.keep[t]?.[L.id]===false));const oth=can.filter(t=>t!==me);
      if(can.length)h+=`<div class="cf-who mut">可出價:${can.includes(me)&&!oth.length?'<b>只有你</b>(沒有競爭,出底價就能得標)':can.map(t=>t===me?'你':`${esc(nm(t))}(剩${confSeeTxt(c.pts[t])} 點${confEff(c,t,L,1)>1.005?`,出價 ×${confEff(c,t,L,1).toFixed(2)}`:''})`).join('、')}</div>`;else h+=`<div class="cf-who mut">沒有國家能出價(會流標)</div>`;
      if(L.kind==='land'&&L.by){const no=c.parts.filter(t=>t!==me&&!confMine(t,L)&&((L.hold[t]||0)>0||c.pts0[t]>=100));if(no.length)h+=`<div class="cf-who mut">${esc(no.slice(0,4).map(nm).join('、'))}${no.length>4?' 等':''}不能出價:這裡由${esc(nm(L.by))}佔著,${no.length>1?'它們':esc(nm(no[0]))}和${esc(nm(L.by))}不是盟友</div>`}}
    if(won&&L.kind==='gov')h+=`<div class="cf-won">${flagHTML(won,'s')} ${esc(nm(won))}扶植傀儡:${L.settled?`實付 <b>${L.price}</b> 點(預付 ${L.paid},退回 ${L.refund})`:`已預付 <b>${L.paid}</b> 點,土地那一輪結束後按傀儡管到的地退款`}</div>`;
    else if(won)h+=`<div class="cf-won">${flagHTML(won,'s')} ${esc(nm(won))} 以 <b>${L.price}</b> 點得標(第 ${L.rd} 輪)</div>`;
    else if(L.resv||capP)h+=`<div class="cf-won mut">首都地區:${capP?'你選了扶植傀儡,這塊會':''}保留給${esc(nm(c.t))}的傀儡政府,不拍賣${capP?'、不能兌現':''}</div>`;
    else if(c.ban?.[me]?.[L.id]){const d=(c.deals||[]).find(d=>d.b===me&&d.l===L.id||d.a===me&&d.s===L.id);h+=`<div class="cf-won mut">你在私下協議中答應${d?esc(nm(d.a===me?d.b:d.a)):''}不標這塊</div>`}
    else if(L.kind==='gov'&&L.capBy!==me)h+=`<div class="cf-won mut">首都由${esc(nm(L.capBy))}佔著,只有它能扶植傀儡</div>`;
    else if(L.kind==='gov'&&confSubj(me))h+=`<div class="cf-won mut">你是${esc(nm(N_(me).over))}的附庸國,不能扶植傀儡政權</div>`;
    else if(L.kind==='gov'){if(c.stage==='decl')h+=`<div class="cf-ctl"><div class="seg"><button class="sm${cf.gov?'':' on'}" data-cf="gov" data-v="0">不扶植</button><button class="sm${cf.gov?' on':''}" data-cf="gov" data-v="1"${confGovCan(c,cf)<L.base?` disabled title="點數不足:需要 ${L.base},目前可用 ${confGovCan(c,cf)}(含選擇兌現的點數,首都地區不算)"`:''}>扶植傀儡(先付 ${L.base})</button></div></div>`;else h+=`<div class="cf-won mut">你沒有扶植傀儡</div>`}
    else if(!confCan(me,L,c))h+=`<div class="cf-won mut">${flagHTML(L.by,'s')} ${esc(nm(L.by))}實際佔著這裡,你們不是盟友,不能標${myH>0?(cashed?`(已兌現 +${Math.round(CONF_CASH*L.base*myH)} 點)`:noC?';這裡還是前線,不能兌現':`;可以兌現持有權 +${Math.round(CONF_CASH*L.base*myH)} 點`):''}</div>${myH>0&&!noC&&c.stage==='decl'?`<div class="cf-ctl"><div class="seg">${[['keep','不兌現'],['cash',`兌現 +${Math.round(CONF_CASH*L.base*myH)}`]].map(([v,n])=>`<button class="sm${(v==='cash')===!!cf.cash[L.id]?' on':''}" data-cf="cash" data-id="${L.id}" data-v="${v}">${n}</button>`).join('')}</div></div>`:''}`;
    else if(cashed)h+=c.stage==='decl'?`<div class="cf-won mut">你選擇兌現這塊(+${Math.round(CONF_CASH*L.base*myH)} 點),之後不能標。公開表態前都可以改回保留</div><div class="cf-ctl"><div class="seg"><button class="sm" data-cf="cash" data-id="${L.id}" data-v="keep">改回保留</button><button class="sm on" data-cf="cash" data-id="${L.id}" data-v="cash">兌現 +${Math.round(CONF_CASH*L.base*myH)}</button></div></div>`:`<div class="cf-won mut">你已兌現這塊(+${Math.round(CONF_CASH*L.base*myH)} 點),不能再標</div>`;
    else if(c.stage==='decl'){h+=`<div class="cf-ctl"><div class="seg">${[['0','不要'],['1','想要'],['2','非常想要']].map(([v,n])=>`<button class="sm${+cf.decl[L.id]===+v?' on':''}" data-cf="decl" data-id="${L.id}" data-v="${v}">${n}</button>`).join('')}</div>
        ${noC?`<small class="mut">${esc(nm(c.t))}的盟友還在和佔領國作戰,這塊不能兌現</small>`:myH>0?`<div class="seg">${[['keep',`保留(七折 ×${Math.round(myH*100)}%)`],['cash',`兌現 +${Math.round(CONF_CASH*L.base*myH)}`]].map(([v,n])=>`<button class="sm${(v==='cash')===!!cf.cash[L.id]?' on':''}" data-cf="cash" data-id="${L.id}" data-v="${v}">${n}</button>`).join('')}</div>`:''}</div>`}
    else if(c.stage==='bid'){h+=talkHTML(L);
      h+=`<div class="cf-ctl"><label>出價 <input type="number" min="0" step="1" data-cfbid="${L.id}" value="${cf.bids[L.id]??''}" placeholder="底價 ${min}"></label>${myH>0&&c.keep[me]?.[L.id]!==false?`<small class="mut" title="有持有權的國家出價會乘上倍數,換算後最高的得標;付的是自己出的點數">你有 ${Math.round(myH*100)}% 持有權,出價 ×${confEff(c,me,L,1).toFixed(2)}:<b data-cfeff="${L.id}">${confEffTxt(c,L,cf.bids[L.id])}</b></small>`:''}</div>`}
    else if(c.stage==='res')h+=`<div class="cf-won mut">流標${L.kind==='land'&&c.neg?`:歸還${esc(nm(c.t))}`:L.kind==='land'?(d=>d.or.all?`:${esc(d.or.txt)}`:(d.or.txt?`:${esc(d.or.seg)},${d.or.rest}`:':')+(d.adm?d.held?`由${esc(nm(d.adm))}繼續佔領(${esc(nm(c.t))}的盟友還在作戰)`:`由${esc(nm(d.adm))}暫管 3 年後歸還${esc(nm(c.t))}`:`歸還${esc(nm(c.t))}${d.gw?'(傀儡政府)':''}`))({...confLandDest(c,L),or:confOrphText(c,L)}):''}</div>`;
    h+='</div>'}
  /* 私下協議只有第 1 輪能談:後面幾輪的拍品(資源、裝備、拆工廠)也在這裡列出談的入口(原本只有土地看得到按鈕) */
  if(c.stage==='bid'&&c.round===0){const Q=c.lots.filter(L=>!L.win&&!L.resv&&confLotRound(L)>1&&confCan(me,L,c)),riv=L=>c.parts.filter(t=>t!==me&&(c.decl[t]||{})[L.id]>0&&confCan(t,L,c)),deal=L=>(c.deals||[]).filter(d=>d.a===me&&d.l===L.id);
    if(Q.length){const T=Q.filter(L=>riv(L).length||deal(L).length);h+=`<div class="cf-rhead">後面幾輪的拍品:現在可以先私下談,出價等到那一輪</div>`;
      if(!T.length)h+=`<p class="cf-note" style="grid-column:1/-1">沒有別國表態想要後面的拍品,不用談。</p>`;
      for(const L of T){const R=riv(L);h+=`<div class="cf-lot" data-lot="${L.id}"><div class="cf-lt"><span class="cf-kind k-${L.kind}">${CONF_KIND[L.kind]}</span><b>${esc(L.n)}</b><span class="cf-base"><small>第 ${confLotRound(L)} 輪 · 底價 </small>${Math.ceil(L.base*CONF_MIN)}<small> 點</small><small class="cf-val">估值 ${L.base}</small></span></div>
        <div class="cf-info">${esc(confLotInfo(L,c))}</div>${R.length?`<div class="cf-decl">${R.map(t=>`<span class="${c.decl[t][L.id]===2?'v2':'v1'}">${flagHTML(t,'s')} ${esc(nm(t))} ${c.decl[t][L.id]===2?'非常想要':'想要'}</span>`).join('')}</div>`:''}${deal(L).map(d=>`<div class="cf-who mut">談好了:${esc(nm(d.b))}不標</div>`).join('')}${talkHTML(L)}</div>`}}}
  h+=`<div class="cf-more" hidden>▼ 下面還有內容,往下捲</div></section>`+confAllHTML(c,col)+`</div>`;
  // 底部
  let tip='',btn='';
  if(c.stage==='decl'){tip='先公開你想要哪些(其他國家看得到,電腦出價時會參考)。你佔領的地可以選「保留」(自己標時打折)或「兌現」(當場換點數)。';btn='公開表態,開始出價'}
  else if(c.stage==='bid'){tip=`${CONF_RN[c.round+1]}(共 ${CONF_ROUNDS} 輪):密封出價,換算後最高的得標、付自己出的價(有持有權的國家出價有加成,倍數寫在拍品上);同價時貢獻點高的優先。沒用完的點數留到下一輪${c.round===0?';私下協議只能在這一輪談,後面幾輪的拍品(例如拆工廠)也要現在談,列在土地的下面,之後就不能談了。拍品旁的國旗是想要它的國家,可以按「私下談」用點數換對方保證不出價,或用自己不標別件來交換':''}。出價總和 <b class="${bidSum>c.pts[me]?'bad':''}">${bidSum}</b> / ${c.pts[me]}`;btn=`送出出價`}
  else{tip=c.neg?'四輪結束。按下後套用結果:得標的領土、物資交給得標國;沒換走的地全部歸還。':'四輪結束。按下後套用結果:得標的領土、物資交給得標國;流標的地由佔著的國家暫管 3 年。';btn=c.neg?'完成和談':'完成和會'}
  h+=`<div class="cf-foot"><div class="cf-tip">${tip}</div>${c.stage==='bid'?`<button data-cf="solo" title="只有你能標的拍品,還沒填出價的都填底價;你表態「不要」的不填。送出前可以再改"${confSolo(c,cf).length?'':' disabled'}>沒有競爭的都出底價</button><button data-cf="skip">這輪不出價</button>`:''}<button class="pri" data-cf="go">${btn}</button></div>`;
  const top0=(el.querySelector('.cf-lots')||{}).scrollTop||0;el.innerHTML=h;
  /* 名單沒捲到底時,下緣提示還有內容;重畫後留在原本捲到的位置 */const Z=el.querySelector('.cf-lots'),M=el.querySelector('.cf-more');if(Z&&M){Z.scrollTop=UI.cfSt===st+c.t?top0:0;UI.cfSt=st+c.t;const f=()=>{M.hidden=Z.scrollHeight-Z.scrollTop-Z.clientHeight<40};Z.onscroll=f;f()}}
// 這一輪沒有任何拍品:直接跳過(電腦也沒東西可標)
function confSkipEmpty(c){while(c.round<CONF_ROUNDS&&!c.lots.some(L=>confInRound(L,c.round+1))){const bids={};for(const X of c.parts)if(X!==S.player)bids[X]=confBidsAI(c,X);confRound(c,bids)}}
// 右欄「全部拍品」:每一項在第幾輪、誰拿到、流拍到哪裡
function confAllHTML(c,col){const off=UI.cfAllOff;let h=`<aside class="cf-all${off?' off':''}"><h3><button class="sm ghost" data-cf="cfall" title="${off?'展開':'收起'}全部拍品">${off?'◂':'▸'}</button>${off?'':' 全部拍品'}</h3>`;if(off)return h+'</aside>';
  const G=c.lots.find(L=>L.kind==='gov');
  if(c.free)h+=`<div class="cf-ar mut">本土不拍賣:會後恢復原本的國家,傀儡政府結束</div>`;
  else if(!G&&!c.neg&&!c.vic)h+=`<div class="cf-ar mut">首都不在任何戰勝國手上:不能扶植傀儡,${confHeld(c)?'沒人標走的地由佔領國繼續佔領':`${esc(nm(c.t))}會成為中立小國`}</div>`;
  const grp=[['land','土地'],['gov','政府'],['res','資源'],['eq','裝備與工廠']];
  for(const[g,gn]of grp){const L0=c.lots.filter(L=>g==='eq'?(L.kind==='eq'||L.kind==='fac'):L.kind===g);if(!L0.length)continue;h+=`<div class="cf-ag">${gn}</div>`;
    for(const L of L0){let st;const r=confLotRound(L);
      if(L.kind==='gov')st=L.win?`${esc(nm(L.win))}扶植傀儡${L.settled?`(${L.price} 點)`:'(已預付)'}`:c.stage==='decl'?`${esc(nm(L.capBy))}決定中`:'沒有扶植';
      else if(L.win)st=`<i style="background:${col[L.win]||'#6b6f63'}"></i>${esc(nm(L.win))} ${L.price}`;
      else if(L.resv)st='保留給傀儡';
      else if(c.keep[S.player]?.[L.id]===false&&L.hold[S.player]>0)st='你已兌現';
      else if(c.stage==='decl'||c.round<r)st=`第 ${r} 輪`;
      else if(c.stage==='bid'&&confInRound(L,c.round+1))st='<b>本輪</b>';
      else if(L.kind!=='land'&&c.round<4)st='流拍 → 第 4 輪';
      else if(L.kind==='land'&&c.neg)st=`流拍 → 歸還${esc(nm(c.t))}`;else if(L.kind==='land'){const d=confLandDest(c,L),or=confOrphText(c,L);st=or.all?`流拍 → ${esc(or.txt)}`:d.adm?`流拍 → ${esc(nm(d.adm))}${d.held?'繼續佔領':'暫管'}`:d.gw?'流拍 → 傀儡':`流拍 → ${esc(nm(c.t))}`;if(!or.all&&or.txt)st=`流拍 → ${esc(or.txt)},${or.rest}${d.adm?esc(nm(d.adm))+(d.held?'繼續佔領':'暫管'):d.gw?'歸傀儡政府':'歸還'+esc(nm(c.t))}`}
      else st='流拍';
      const ds=c.parts.filter(t=>(c.decl[t]||{})[L.id]>0);
      h+=`<div class="cf-ar${L.win?' won':''}" data-lot="${L.id}"><span class="cf-an">${esc(L.n)}</span><span class="cf-as">${st}</span>${ds.length&&!L.win?`<span class="cf-ad">${ds.map(t=>flagHTML(t,'s')).join('')}</span>`:''}</div>`}}
  return h+'</aside>'}
/* 扶植傀儡能用的點數:現有點數 + 選擇兌現的點數(首都地區保留給傀儡,不算) */
function confGovCan(c,cf){const me=S.player,G=c.lots.find(L=>L.kind==='gov');return c.pts[me]+c.lots.reduce((s,L)=>s+(cf.cash[L.id]&&!L.resv&&L.hold[me]>0&&!(G&&G.capLot===L.id)?Math.round(CONF_CASH*L.base*L.hold[me]):0),0)}
/* 這一輪只有我國能標、還沒填出價的拍品(貴的在前);表態過「不要」的不算 */
function confSolo(c,cf){const me=S.player,D=c.decl[me]||{};if(c.stage!=='bid')return[];return c.lots.filter(L=>confInRound(L,c.round+1)&&!(+cf.bids[L.id]>0)&&D[L.id]!==0&&confCan(me,L,c)&&c.keep[me]?.[L.id]!==false&&!c.parts.some(t=>t!==me&&confCan(t,L,c)&&c.keep[t]?.[L.id]!==false)).sort((a,b)=>b.base-a.base)}
function confClick(e){const b=e.target.closest('[data-cf]');const c=S.conf;if(!b||!c)return;const me=S.player,cf=UI.cf;const a=b.dataset.cf,id=+b.dataset.id,v=b.dataset.v;
  if(a==='decl'){cf.decl[id]=+v;confRender();return}
  if(a==='gov'){const G=c.lots.find(L=>L.kind==='gov');cf.gov=v==='1'&&!!G&&confGovCan(c,cf)>=G.base;confRender();return}
  if(a==='solo'){let left=c.pts[me]-Object.values(cf.bids).reduce((s,x)=>s+(+x||0),0),n=0,no=0;for(const L of confSolo(c,cf)){const m=Math.ceil(L.base*CONF_MIN);if(m>left){no++;continue}cf.bids[L.id]=m;left-=m;n++}toast(`${n} 件填了底價${no?`,${no} 件點數不夠,沒有填`:''}。送出前可以再改。`,no?'warn':'good');confRender();return}
  if(a==='small'){UI.cfSmall=!UI.cfSmall;confRender();return}
  if(a==='cfall'){UI.cfAllOff=!UI.cfAllOff;confRender();return}
  if(a==='cash'){const L0=c.lots.find(L=>L.id===id);if(L0&&confNoCash(c,L0))return;cf.cash[id]=v==='cash';const G=c.lots.find(L=>L.kind==='gov');if(cf.gov&&G&&confGovCan(c,cf)<G.base){cf.gov=false;toast(`取消兌現後點數不夠(扶植傀儡需要 ${G.base} 點),已改回「不扶植」。`,'warn')}confRender();return}
  if(a==='talk'){UI.cfDeal={l:id,b:v,t:'buy',p:'',s:''};confRender();return}
  if(a==='dt'){UI.cfDeal.t=v;confRender();return}
  if(a==='dcancel'){UI.cfDeal=null;confRender();return}
  if(a==='dsend'){const D=UI.cfDeal;if(!D)return;const L=c.lots[D.l],B=D.t==='swap'&&D.s!==''?c.lots[+D.s]:null;const p=D.t==='buy'?Math.floor(+D.p||0):0;
    if(D.t==='swap'&&!B){toast('請選一塊你願意不標的拍賣品','warn');return}if(D.t==='buy'&&!(p>0)){toast('請填補償的點數','warn');return}
    (c.tried=c.tried||{})[D.b+':'+L.id]=c.round;const w=confDealAns(c,me,D.b,L,p,B);
    if(w)toast(`${nm(D.b)}拒絕了:${w}`,'warn');else{confDealDo(c,me,D.b,L,p,B);delete cf.bids[L.id];if(B)delete cf.bids[B.id];toast(`${nm(D.b)}答應了:它不標${L.n}${B?`,你不標${B.n}`:`,你付 ${p} 點`}`,'good')}
    UI.cfDeal=null;confRender();return}
  if(a==='oacc'||a==='orej'){const o=(c.offers||[])[id];if(!o)return;c.offers.splice(id,1);const L=c.lots[o.l];
    if(a==='oacc'){if(L.win||c.pts[o.a]<o.p){toast('這個提議已經失效','warn')}else{confDealDo(c,o.a,me,L,o.p);delete cf.bids[L.id];toast(`你答應不標${L.n},得到 ${o.p} 點`,'good')}}
    confRender();return}
  if(a==='go'||a==='skip'){
    if(c.stage==='decl'){/* 先兌現、再付扶植傀儡的錢;首都地區要保留給傀儡,不能兌現 */const gl=cf.gov&&c.lots.find(L=>L.kind==='gov');c.decl[me]={...cf.decl};c.keep[me]={};for(const L of c.lots)if(L.hold[me]>0){c.keep[me][L.id]=true;if(cf.cash[L.id]&&!(gl&&gl.capLot===L.id))confCash(c,me,L)}if(gl&&!confGovBuy(c,me))toast('點數不足,沒有扶植傀儡。','warn');c.stage='bid';confDealsAI(c);confRender();return}
    if(c.stage==='bid'){/* 不出價會放掉自己表態想要的拍品:先問一次 */if(!cf._ok&&c.pts[me]>0&&(a==='skip'||!Object.values(cf.bids).some(x=>+x>0))){const W=c.lots.filter(L=>confInRound(L,c.round+1)&&(c.decl[me]||{})[L.id]>0&&confCan(me,L,c));
        if(W.length){askYes(`第 ${c.round+1} 輪不出價?\n這一輪有你表態想要的:${W.map(L=>L.n).join('、')}。\n不出價的話,這些可能會被別國拿走。`,'不出價','回去出價').then(ok=>{if(!ok)return;cf._ok=1;try{confClick(e)}finally{cf._ok=0}});return}
        /* 沒有特別想要的,但這一輪還有標得起的(底價付得出來、沒有表態「不要」):也問一次,免得連按兩下就跳過兩輪。都標不起就不問 */const A=c.lots.filter(L=>confInRound(L,c.round+1)&&(c.decl[me]||{})[L.id]!==0&&confCan(me,L,c)&&c.keep[me]?.[L.id]!==false&&Math.ceil(L.base*CONF_MIN)<=c.pts[me]).sort((x,y)=>y.base-x.base);
        if(A.length){askYes(`第 ${c.round+1} 輪不出價?\n你有 ${c.pts[me]} 點,這一輪還有 ${A.length} 件標得起:\n${A.slice(0,5).map(L=>`・${L.n}(底價 ${Math.ceil(L.base*CONF_MIN)} 點)`).join('\n')}${A.length>5?`\n・其他 ${A.length-5} 件`:''}\n${c.round+1>=CONF_ROUNDS?'這是最後一輪,沒用完的點數會作廢。':'沒用完的點數會留到下一輪。'}`,'不出價','回去出價').then(ok=>{if(!ok)return;cf._ok=1;try{confClick(e)}finally{cf._ok=0}});return}}
      const mine={};if(a==='go')for(const k in cf.bids){const x=Math.floor(+cf.bids[k]||0);if(x>0)mine[k]=x}
      const w=confCheck(c,me,mine);if(w){toast(w,'warn');return}
      const bids={[me]:mine};for(const X of c.parts)if(X!==me)bids[X]=confBidsAI(c,X);const won=confRound(c,bids);cf.bids={};
      const mineWon=won.filter(id=>c.lots[id].win===me).map(id=>c.lots[id].n);toast(`第 ${c.round} 輪開標:成交 ${won.length} 項${mineWon.length?`,你標到 ${mineWon.join('、')}`:''}。`,mineWon.length?'good':'');
      UI.cfDeal=null;c.offers=[];confSkipEmpty(c);if(c.round>=CONF_ROUNDS)c.stage='res';confRender();return}
    if(c.stage==='res'){c.wait=false;confApply(c);UI.confOn=false;UI.hl=null;if(UI.cfCam){[UI.k,UI.tx,UI.ty]=UI.cfCam;UI.cfCam=null}$('conf').hidden=true;UI.dirty=true;refreshAll();renderPane(true);renderTop();
      showEvent(null,`${nm(c.t)}的和平會議`,(c.out||[]).map(x=>'・'+x).join('\n'),[['了解',()=>{}]]);return}}}
// 自己的出價換算後是多少(沒填就用底價示範)
const confEffTxt=(c,L,v)=>{const b=+v>0?+v:Math.ceil(L.base*CONF_MIN);return`出 ${b} 算 ${Math.round(confEff(c,S.player,L,b))}`};
function confInput(e){const dv=e.target.closest('[data-cfdeal]');if(dv&&UI.cfDeal){UI.cfDeal[dv.dataset.cfdeal]=dv.value;return}const r=e.target.closest('[data-cfbid]');if(!r)return;UI.cf.bids[r.dataset.cfbid]=r.value;const c=S.conf;{const x=$('conf').querySelector(`[data-cfeff="${r.dataset.cfbid}"]`);if(x)x.textContent=confEffTxt(c,c.lots[r.dataset.cfbid],r.value)}const s=Object.values(UI.cf.bids).reduce((a,v)=>a+(+v||0),0);const t=$('conf').querySelector('.cf-tip b');if(t){t.textContent=s;t.className=s>c.pts[S.player]?'bad':''}}
function confHover(e){const L=e.target.closest('[data-lot]');const c=S.conf;const ps=L&&c?c.lots[+L.dataset.lot].ps:null;if((ps||null)!==(UI.hl||null)){UI.hl=ps||null;UI.dirty=true}}
// 援助區塊(外交頁選取的國家)
function aidHTML(N,T){if(atWar(N.tag,T.tag))return '';const A=UI.aid=UI.aid||{e:'inf',n:'',f:'',m:3,rk:'inf',rn:'',rf:''};
  const why=aidWhy(N,T),r=aidRoute(N.tag,T.tag);const dis=why?' disabled':'';
  let h=`<h2>援助:${esc(nm(T.tag))}</h2>${aidResultHTML(N,T)}<p class="small mut">${r.days?`路線:${r.land?'陸路':r.via!=null?`海路到${esc(pname(r.via))},再走陸路`:'海路'},約 ${r.days} 天送達。`:''}${why?`<span style="color:#e8a07a">不能援助:${esc(why)}</span>。下面的送裝備、借軍工廠要等條件符合才能按;請求援助不受影響。`:'對方只會收下用得到的量(補滿部隊缺額,加約 60 天戰損),多的退回。收到的援助不能轉送。'}</p>`;
  /* 送裝備的清單列出所有種類(庫存 0 的也列,標明可送數量),和請求援助的清單一致 */const kinds=Object.keys(EQ);
  /* 每種裝備寫出對方現在收多少(受援國只收用得到的量),免得送了才知道被婉拒 */const tw2=k=>aidAccept(T,k,1e9);const opt=(k,sel,f)=>{const w=tw2(k);return `<option value="${k}"${k===sel?' selected':''}>${EQ[k].n}${f!=null?`(可送 ${f} · 對方${w>0?(AID_LAND_EQ.includes(k)?`要 ${w}`:`最多收 ${w}`):'不需要'})`:''}</option>`};
  const free=aidFree(N,A.e);
  h+=`<div class="row" style="flex-wrap:wrap;gap:6px"><span class="grow" style="flex-basis:100%"><b>送裝備</b><div class="small mut">可送 ${free}${aidDutyTxt(N,A.e)}${aidRcv(N,A.e)>0?`(另有收到的 ${Math.floor(aidRcv(N,A.e))} 不能轉送)`:''} · ${esc(nm(T.tag))}目前收${EQ[A.e].n} ${tw2(A.e)>0?tw2(A.e)+(AID_LAND_EQ.includes(A.e)?'':'(飛機是上限:每 60 天最多 50 架或對方庫存的 30%,不代表對方用得到)'):'0(用不到,送了會被婉拒)'} · 我方自己的部隊缺額 ${eqShortTxt(eqNeed(N),A.e)}${aidDayTxt(T,A.e,+A.n||0)}</div></span>
    <select data-aidv="e">${kinds.map(k=>opt(k,A.e,aidFree(N,k))).join('')}</select><input type="number" min="0" data-aidv="n" value="${esc(String(A.n))}" style="width:56px">
    ${[.1,.25,.5].map(x=>`<button class="sm" data-act="aidpct" data-k="${x}">${x*100}%</button>`).join('')}<button class="sm pri" data-act="aideq"${dis}>送出</button></div>`;
  const fw=why?'':aidFacWhy(N,T),room=Math.min(aidFacRoom(N),aidFacRouteRoom(N,T));
  h+=`<div class="row" style="flex-wrap:wrap;gap:6px"><span class="grow" style="flex-basis:100%"><b>借軍工廠</b><div class="small mut">可借 ${room} 座(上限是自己軍工廠的 25%,別人借來的不能轉借);1 座借出,自己就少 1 座,到期自動收回${fw?`<br><span style="color:#e8a07a">現在不能借:${esc(fw)}</span>`:''}</div></span>
    <input type="number" min="1" max="${room}" data-aidv="f" value="${esc(String(A.f))}" style="width:55px">座 <select data-aidv="m"><option value="3"${+A.m===3?' selected':''}>3 個月</option><option value="6"${+A.m===6?' selected':''}>6 個月</option></select><button class="sm pri" data-act="aidfac"${dis||(fw||room<=0?' disabled':'')}>借出</button></div>`;
  if(T.ai){const cd=S.aidCd&&S.aidCd[N.tag+'>'+T.tag];const left=cd!=null?AID_CD-(S.day-cd):0;
    h+=`<div class="row" style="flex-wrap:wrap;gap:6px"><span class="grow" style="flex-basis:100%"><b>請求援助</b><div class="small mut">${left>0?`還要 ${left} 天才能再請求`:`對同一個國家 ${AID_CD} 天只能請求一次;被拒絕會告訴你原因`}</div></span>
    <select data-aidv="rk">${Object.keys(EQ).map(k=>opt(k,A.rk)).join('')}<option value="fac"${A.rk==='fac'?' selected':''}>軍工廠(3 個月)</option></select><input type="number" min="1" data-aidv="rn" value="${esc(String(A.rn))}" style="width:70px"><button class="sm" data-act="aidreq"${left>0?' disabled':''}>請求</button></div>`}
  const L=aidS().filter(a=>(a.f===N.tag&&a.t===T.tag)||(a.f===T.tag&&a.t===N.tag));
  for(const a of L){const out=a.f===N.tag;const txt=a.k==='eq'?`${out?'送往':'來自'}${esc(nm(out?a.t:a.f))}:${EQ[a.e].n} ${a.n},約 ${Math.max(0,a.arr-S.day)} 天後送達`:
      `${out?'借給':'借自'}${esc(nm(out?a.t:a.f))}:軍工廠 ${a.n} 座,${a.on?`剩 ${Math.max(0,a.end-S.day)} 天`:`約 ${Math.max(0,a.arr-S.day)} 天後開始生產`}`,gt=aidGateTxt(a);
    h+=`<div class="row"><span class="grow small">${txt}${gt?'。'+linkPlaces(esc(gt)):''}</span>${a.k==='fac'&&out?`<button class="sm" data-act="aidrecall" data-k="${a.id}">提前收回</button>`:''}</div>`}
  return h}
// 同陣營盟友正在交戰、但我國還沒參戰的對象(用來提示「加入盟友的戰爭」)
function allyWarFoes(N){if(!N.fac||!S.fac[N.fac])return[];const o=new Set();for(const m of S.fac[N.fac].m)if(m!==N.tag&&alive(m))for(const e of N_(m).war)if(alive(e)&&!atWar(N.tag,e)&&!allied(N.tag,e))o.add(e);return[...o]}
/* 附屬國合計(外交頁):宗主國開戰時附屬國會一起參戰,原本要一國一國查。國外 = 不在自己原有領土上的師(含海上) */
function subjSumHTML(t){const L=Object.values(S.nations).filter(X=>X.alive&&X.over===t);if(!L.length)return '';const by={};for(const X of L)by[X.tag]={n:0,out:0};let eu=0;
  for(const u of S.units){const o=by[u.tag];if(!o)continue;o.n++;if(!u.sea&&P[u.p].tag===u.tag)continue;o.out++;if(!u.sea){const q=P[u.p];if(q.lat>36&&q.lon>-11&&q.lon<40)eu++}}
  let n=0,m=0,out=0;for(const X of L){n+=by[X.tag].n;out+=by[X.tag].out;m+=X.cMil}L.sort((a,b)=>by[b.tag].n-by[a.tag].n);
  return `<div class="small" style="margin-top:4px;color:#e0c070" title="宗主國開戰時,附屬國會一起參戰">附屬國合計 ${n} 師、軍工 ${m}${out?`,已派到國外 ${out} 師${eu?`(歐洲 ${eu})`:''}`:',目前都在自己的領土'}</div><div class="small mut">${L.map(X=>`${esc(nm(X.tag))} ${by[X.tag].n} 師、軍工 ${X.cMil}`).join(' · ')}</div>`}
window.subjSumHTML=subjSumHTML;/* 測試用 */
function paneDip(){const N=N_(S.player);let h=`<div class="btns"><button class="sm" data-act="mail" title="收過的來信都在這裡">✉️ 信箱(${mailBox().length})</button></div>${typeof rdtHTML==='function'?rdtHTML():''}<div class="row" style="border:0"><input id="dipq" type="search" placeholder="搜尋國家…(輸入名稱,Enter 選第一個)" value="${esc(UI.dipQ||'')}" autocomplete="off" style="flex:1;padding:6px 8px;background:#1f2320;color:#efe6cf;border:1px solid #555;border-radius:4px"></div><div id="dipres">${dipSearchHTML(UI.dipQ)}</div>`;
  /* 釘選的國家:常關心的國家放在最上面,直接看師團、投降進度、穩定度、戰爭 */{const pins=(N.pins=N.pins||[]).filter(t=>N_(t));if(pins.length){h+='<div class="small mut" style="margin:6px 0 2px">⭐ 釘選的國家</div>'+pins.map(t=>{const X=N_(t);if(!X.alive)return `<div class="row small" data-act="dipsel" data-k="${t}" style="cursor:pointer">${flagHTML(t,'s')}<span class="grow">${esc(nm(t))}</span><span class="mut">已滅亡</span><button class="sm ghost" data-act="dippin" data-k="${t}" title="取消釘選">✕</button></div>`;
    const dv=S.units.filter(u=>u.tag===t&&!u.sea).length;let sp='';if(X.war.length&&S.exp){const si=surrenderInfo(X);sp=` · 投降 ${siN(si)}/${Math.round(si.thr)}`}
    return `<div class="row small" data-act="dipsel" data-k="${t}" style="cursor:pointer">${flagHTML(t,'s')}<span class="grow"><b>${esc(nm(t))}</b> <span class="mut">${dv} 師 · 穩定 ${Math.round((X.stab||0)*100)}%${sp}${X.war.length?' · 交戰:'+X.war.filter(alive).slice(0,3).map(nm).join('、')+(X.war.length>3?' 等':''):' · 和平'}</span></span><button class="sm ghost" data-act="dippin" data-k="${t}" title="取消釘選">✕</button></div>`}).join('')}}
  h+=retDeadHTML();
  const t=UI.dipSel&&alive(UI.dipSel)&&UI.dipSel!==S.player?UI.dipSel:null;
  if(t){const T=N_(t);const f=T.fac?S.fac[T.fac]:null;
    h+=`<div class="row" style="border:0;gap:10px">${flagHTML(t,'big')}<div class="grow"><b style="font:900 20px 'Noto Serif TC',serif">${esc(nm(t))}</b> <button class="sm ghost" data-act="dippin" data-k="${t}" title="${(N.pins||[]).includes(t)?'取消釘選':'釘選:放在外交頁最上面,隨時查看'}">${(N.pins||[]).includes(t)?'★ 已釘選':'☆ 釘選'}</button><div class="small mut">${esc(T.leader)} · ${IDEO[T.ideo]} · ${f?esc(f.n):'無陣營'} · 軍工 ${T.cMil} · 師團 ${S.units.filter(u=>u.tag===t).length}</div>${infoDipHTML(T)}${subjSumHTML(t)}</div></div><div class="btns">`;
    if(atWar(S.player,t)){const ws=warScore(S.player,t);const pnN=typeof pnOn==='function'&&pnOn();h+=pnN?`<span class="small" title="我方角度:正數表示我方佔優">戰況(我方角度)${ws>=0?'+':''}${Math.round(ws*100)}</span><button data-act="peace" title="先選條件,對方照離投降多遠、盟友、兵力、僵持多久和條件打分數,滿 ${PN.OK} 分就答應">提議和談</button>${pnJoint(S.player,t)?`<button data-act="peacej" title="陣營裡正在和${esc(nm(t))}交戰的國家一起停戰,沒有人退出陣營。要同意的:${esc(nm(t))}、交戰的大國、要割地的國家">和盟友一起談</button>`:''}${pnOnlyOn(t,S.player)?`<div class="small mut" style="flex-basis:100%">已告訴${esc(nm(t))}:除非願意讓地,否則不必再來。<button class="sm ghost" data-act="pnonly" data-k="${t}">取消</button></div>`:''}`:`<span class="small" title="我方角度:正數表示我方佔優。對方的角度正負號相反,對方要在它的角度是 −${30+Math.round(peaceWill(t)*100)} 以下(交戰滿一年後 −${10+Math.round(peaceWill(t)*100)} 以下)才會接受和談${peaceWill(t)>0?'(已加上它的抗戰意志)':''};交戰滿一年而雙方互相打不到時也會接受">戰況(我方角度)${ws>=0?'+':''}${Math.round(ws*100)}</span><button data-act="peace">提議和談</button>`}
    else if(!allied(S.player,t)){
      if(N.just&&N.just.tgt===t)h+=`<span class="small mut">正在製造戰爭藉口,剩 ${N.just.days} 天</span>`;
      else if(N.justDone&&N.justDone.tgt===t&&S.day<N.justDone.until)h+=`<button class="pri" data-act="war">宣戰</button>`;
      else h+=allyWarFoes(N).includes(t)?`<button data-act="justify" title="同陣營盟友正在和${esc(nm(t))}作戰,準備 7 天後可以宣戰">加入盟友對${esc(nm(t))}的戰爭(準備 7 天)</button>`:`<button data-act="justify">製造戰爭藉口</button>`;
      h+=N.guar.includes(t)?`<button data-act="unguar" title="${guarPaid(N,t)?`維持中:每天 −${GUAR_PP} 政治點數。`:'國策或事件給的保證,不扣政治點數。'}取消要付代價,按下後會先說明">取消保證</button>`:guarWhy(N,t)?`<button disabled title="${esc(guarWhy(N,t))}">保證獨立</button><div class="small mut" style="flex-basis:100%">不能保證獨立:${esc(guarWhy(N,t))}</div>`:`<button data-act="guar" title="它第一次被攻擊時,我國一定參戰。按下後會先列出誰會一起參戰與代價">保證獨立</button>`;
      h+=sellDip(N,t);
      if(T.war.length&&!N.war.length){const sent=S.units.filter(u=>u.vol===S.player).length+volWait(S.player).length,vr=volRouteOn()?aidRoute(S.player,t):{days:1};h+=!vr.days?`<button disabled title="${esc(vr.why)}">派遣志願軍</button><div class="small mut" style="flex-basis:100%">志願軍到不了${esc(nm(t))}:${esc(vr.why)}</div>`:`<button data-act="vol" title="派出最多 ${VOL_MAX} 個師參戰,不必宣戰;戰爭結束後回國">派遣志願軍(${sent}/${VOL_MAX})</button>`}h+=volHTML(t);
      if(N.fac&&S.fac[N.fac].leader===S.player&&!T.fac){const c=inviteCost(t,N.fac),iw=inviteWhy(t,N.fac);h+=`<button data-act="invite" title="花費政治點數 ${c}(25 + 對方的師數;已有共同敵人的國家只要 25)、世界緊張度 +2%;按下後會先顯示對方會不會接受與後果">邀請加入${esc(S.fac[N.fac].n)}(${c})</button><div class="small mut" style="flex-basis:100%">${iw?`不會接受邀請:${esc(iw)}`:'會接受邀請'}</div>`}
      h+=recHTML(N,T);
      if(T.fac&&N.fac!==T.fac){const L=S.fac[T.fac].leader,why=joinWhy(S.player,T.fac),lead=L!==t?`(領袖:${esc(nm(L))})`:'';
        h+=why?`<button disabled title="${esc(why)}">申請加入${esc(f.n)}${lead}</button><div class="small mut" style="flex-basis:100%">無法加入:${esc(why)}</div>`:`<button data-act="join">申請加入${esc(f.n)}${lead}</button>`}}
    /* 歸還土地 */{const L=retList(S.player,t);if(L.length){const w=retWhy(S.player,t);h+=w?`<button disabled title="${esc(w)}">歸還土地(${L.length} 省)</button><div class="small mut" style="flex-basis:100%">現在不能歸還:${esc(w)}</div>`:`<button data-act="retland" title="把我國擁有或佔領、原本屬於對方的省份還回去;按下後先列出會失去什麼">歸還土地(${L.length} 省)</button>`}}
    h+='</div>';
    if(S.exp&&T.war.length)h+=surrenderHTML(T,true);
    h+=tribHTML(N,T)+(typeof afHTML==='function'?afHTML(T.tag):'')+aidHTML(N,T)+ctbHTML(T.tag)}
  else h+='<p class="mut small">在下方清單或地圖上點選一個國家,查看外交選項。</p>';
  if(t){const sp=spyOf(N);h+=`<h2>間諜任務:${esc(nm(t))}</h2><p class="small mut">空閒特工 ${spyFree(N)} 名。${N_(t).spy&&N_(t).spy.ci?`對方反情報等級 ${N_(t).spy.ci},成功率降低。`:''}失敗會損失特工。</p>`;
    for(const[k,O]of Object.entries(SPY_OPS)){const ok=opAllowed(N,t,k);h+=`<div class="row"><span class="grow"><b>${O.n}</b> <span class="small mut">${O.days} 天</span><div class="small mut">${O.d}${ok!==true?` · <span style="color:#e8a07a">${esc(ok)}</span>`:''}</div></span><button class="sm" data-act="spyop" data-k="${k}" ${ok!==true?'disabled':''}>派遣</button></div>`}}
  /* 我國的陣營操作放在陣營清單旁,不放在選取國家的按鈕下面(免得看西班牙時以為是對西班牙的動作) */
  {const r=N.war.length&&S.exp?allyPin(N.tag):null;if(r&&r.n)h+=`<h2>盟友戰況</h2><div class="small" id="allypin">盟友目前${esc(allyPinTxt(N.tag,r))}。</div>`}
  h+='<h2>陣營</h2>'+`<div class="btns"><span class="small mut">我國:${N.fac?esc(S.fac[N.fac].n):'未加入陣營'}</span>${N.fac?`<button class="sm" data-act="leave">退出${esc(S.fac[N.fac].n)}</button>`:N.major?`<button class="sm" data-act="mkfac">成立新陣營</button>`:''}</div>`+Object.values(S.fac).map(f=>`<div class="row"><span style="width:10px;height:10px;background:${f.c};border-radius:2px"></span><b class="grow">${esc(f.n)}</b><span>${f.m.map(m=>flagHTML(m,'s')).join(' ')}</span></div>`).join('');
  h+='<h2>各國</h2>';
  const list=Object.values(S.nations).filter(n=>n.alive&&n.tag!==S.player).sort((a,b)=>b.major-a.major||b.cMil+b.cCiv-a.cMil-a.cCiv);
  for(const X of list){const st=atWar(S.player,X.tag)?'<span class="tag war">交戰中</span>':allied(S.player,X.tag)?'<span class="tag ally">盟友</span>':N.guar.includes(X.tag)?'<span class="tag">受保證</span>':'';
    h+=`<div class="row" data-act="dipsel" data-k="${X.tag}" style="cursor:pointer">${flagHTML(X.tag,'s')}<span class="grow">${esc(nm(X.tag))} <span class="small mut">${IDEO[X.ideo]}${X.fac?' · '+esc(S.fac[X.fac].n):''}</span></span>${st}</div>`}
  return h}
// 外交頁搜尋:名稱或代碼包含輸入文字的國家(最多 10 個)
function dipMatches(q){q=(q||'').trim().toLowerCase();if(!q)return [];return Object.values(S.nations).filter(n=>n.alive&&n.tag!==S.player&&(nm(n.tag).toLowerCase().includes(q)||n.tag.toLowerCase()===q)).sort((a,b)=>b.major-a.major||b.cMil+b.cCiv-a.cMil-a.cCiv).slice(0,10)}
function dipSearchHTML(q){if(!(q||'').trim())return '';const L=dipMatches(q);if(!L.length)return '<p class="small mut">找不到符合的國家。</p>';
  return L.map(X=>`<div class="row" data-act="dipsel" data-k="${X.tag}" style="cursor:pointer">${flagHTML(X.tag,'s')}<span class="grow">${esc(nm(X.tag))}</span>${atWar(S.player,X.tag)?'<span class="tag war">交戰中</span>':allied(S.player,X.tag)?'<span class="tag ally">盟友</span>':''}</div>`).join('')}
// 設定生產線工廠數:加的部分受閒置軍工廠限制,不夠時加到上限並提示
function setLineF(N,l,want){want=Math.max(0,Math.floor(want||0));if(want>l.f){const idle=availMil(N)-lineFactories(N);if(idle<=0){toast('沒有閒置的軍工廠。','warn');return}if(want-l.f>idle){toast(`閒置的軍工廠只有 ${idle} 座,先加到 ${l.f+idle}。`,'warn');want=l.f+idle}}
  l.f=want;N.lineW=null}/* 調到 0 座時保留這條產線(之後可以直接再調回來);要移除請按產線的移除按鈕 */
function paneClick(e){const b=e.target.closest('[data-act]');if(!b||!S.player)return;if(b.tagName==='A')e.preventDefault();const N=N_(S.player);const a=b.dataset.act,k=b.dataset.k,i=+b.dataset.i,v=+b.dataset.v;if(!N.alive&&!GONE_OK.has(a)){toast(goneNo(),'warn');renderPane(true);return}
  switch(a){
    case'lf':{const l=lineByKey(N,k);if(!l)break;setLineF(N,l,l.f+v*(e.shiftKey?5:1));break}
    case'lspare':{const l=lineByKey(N,k);if(!l)break;const r=lineMove(N,l);toast(r.n?`${r.n} 座軍工廠從${EQ[l.eq].n}轉到${r.to.map(([q,n])=>`${EQ[q].n} ${n}`).join('、')}。`:'沒有可以轉過去的產線。',r.n?'good':'warn');break}
    case'ldel':{const l=lineByKey(N,k);if(!l||l.f)break;N.lines=N.lines.filter(x=>x!==l);N.lineW=null;break}
    case'lgenall':{const n=genUpAll(N);toast(n?`${n} 條產線改造成最新一代,效率剩 ${Math.round(genKeep(N)*100)}%。`:'沒有需要升級的產線。','good');break}
    case'lgen':{const l=lineByKey(N,k);if(!l)break;setLineGen(N,l,v);toast(`產線改造${genLabel(l.eq,v)},效率剩 ${Math.round(genKeep(N)*100)}%。`,'good');break}
    case'addline':{N.lineW=null;N.lines.push(newLine(N,k));const nd=RES_NEED[k]||{},sh=N.rr?Object.keys(nd).filter(x=>Math.round(N.rr[x]*100)<100):[];
      if(sh.length)toast(`${EQ[k].n}需要${sh.map(x=>`${RES[x]}(目前只滿足 ${Math.round(N.rr[x]*100)}%)`).join('、')}。資源不夠時產量會打折,可以先在下方「資源」進口。`,'warn');break}
    case'autoline':autoLines(N);break;
    case'autoship':{const n=autoShips(N);toast(n>0?`已排入 ${n} 艘艦艇(重複建造)。`:n<0?'還沒有研究任何可建造的艦種。':'沒有閒置的造船廠。',n>0?'good':'warn');break}
    case'sd':{const s=N.ships[i];if(s){s.d=clamp(s.d+v,1,10);s.d0=null}break}
    case'sdel':N.ships.splice(i,1);break;
    case'sup':if(i>0&&N.ships[i]){const s=N.ships[i];N.ships[i]=N.ships[i-1];N.ships[i-1]=s}break;
    case'logf':UI.logF=k;break;
    case'dec':{const r=execDecision(N,k,b.dataset.t||null);if(r!==true)toast(r,'warn');break}
    case'rep':{const s=N.ships[i];if(s)s.rep=b.checked;break}
    case'crep':{const c=N.cons[i];if(c)c.rep=b.checked;break}/* 勾選框:點擊當下記錄(之後面板會重繪) */
    case'addship':N.ships.push({t:k,prog:0,d:Math.min(10,Math.max(1,N.cDock)),rep:k==='ss'||k==='dd'/* 潛艇、驅逐艦通常大量建造:預設重複;主力艦預設只造一艘 */});if(k==='ss'||k==='dd')toast(`${SHIPS[k].n}預設「重複」生產,完工後會自動再排一艘;不需要時取消勾選即可。`);break;
    case'build':playerBuild(k);break;
    case'autocons':N.autoCons=!N.autoCons;if(N.autoCons){const n=fillCons(N);if(n)toast(`已排入 ${n} 項${consN(N)}。`,'good')}break;
    case'consk':N.consK=k;UI.dirty=true;renderPane(true);break;
    case'fillcons':{/* 一鍵填滿:閒置的民用工廠每 10 座排一項軍工廠,地點自動選 */const n=fillCons(N);
      toast(n?`已排入 ${n} 項${consN(N)}${idleCiv(N)>0?`;還有 ${idleCiv(N)} 座閒置(沒有可以蓋的省份了)`:''}。`:`沒有可以蓋${consN(N)}的省份。`,n?'good':'warn');break}
    case'cdel':N.cons.splice(i,1);break;
    case'cup':if(i>0){const t=N.cons[i];N.cons[i]=N.cons[i-1];N.cons[i-1]=t}break;
    case'cdn':if(i<N.cons.length-1){const t=N.cons[i];N.cons[i]=N.cons[i+1];N.cons[i+1]=t}break;
    case'tree':showTree();break;
    case'rescat':UI.resCat=k||null;renderPane(true);break;
    case'resall':UI.resAll=!UI.resAll;renderPane(true);break;
    case'research':{const w=resWhy(N,k);if(w){toast(w,'warn');break}startRes(N,k);(UI.resJust=UI.resJust||{})[k]=Date.now()}break;
    case'rdel':cancelRes(N,i);break;
    case'trep':{const t=N.train[i];if(t){t.rep=!t.rep;toast(t.rep?`${tplStats(N,t.t).n}改為持續訓練:完成後會自動再排一個。`:'已取消持續訓練。','good')}break}
    case'train':{const n=Math.max(1,Math.min(50,Math.floor(+((UI.trainN||{})[k])||1)));for(let j=0;j<n;j++)N.train.push({t:k,days:tplStats(N,k).days,paid:false});if(UI.trainN)delete UI.trainN[k];/* 排入後數量框回到 1,下次不會沿用上一次的數字 */if(n>1)toast(`已排入 ${n} 個${tplStats(N,k).n}。`,'good');break}
    case'tedit':{const T=tplOf(N,k);UI.ted={id:k,n:T.n,b:{...T.b}};break}
    case'tpreset':{const p=TPL_PRESETS.find(x=>x.id===k);if(!p)break;if(p.tech&&!has(N,p.tech)){toast(`需要科技「${TECH[p.tech].n}」。`,'warn');break}N.tpl=N.tpl||defaultTpls();N.tpl[p.id]={n:p.n,b:{...p.b}};toast(`已加入範本:${p.n}`,'good');break}
    case'tnew':{const used=new Set(Object.values(N.tpl||{}).map(t=>t.n));let j=1;while(used.has('自訂師 '+j))j++;UI.ted={id:null,n:'自訂師 '+j,b:{inf:4,art:1}};break}
    case'tbat':{const e=UI.ted;if(!e)break;const B=BAT[k];const line=Object.entries(e.b).filter(([x])=>!BAT[x].sup).reduce((s,[,n])=>s+n,0);const sup=Object.entries(e.b).filter(([x])=>BAT[x].sup).reduce((s,[,n])=>s+n,0);
      if(v>0){if(B.sup?(sup>=MAX_SUP||e.b[k]):line>=MAX_LINE){toast(B.sup?`支援連最多 ${MAX_SUP} 種,每種 1 個。`:`戰鬥營最多 ${MAX_LINE} 個。`,'warn');break}e.b[k]=(e.b[k]||0)+1}else e.b[k]=Math.max(0,(e.b[k]||0)-1);if(!e.b[k])delete e.b[k];break}
    case'tsave':{const e=UI.ted;if(!e)break;const nmEl=document.getElementById('tplname');if(nmEl&&nmEl.value.trim())e.n=nmEl.value.trim().slice(0,16);else if(!String(e.n||'').trim())e.n='自訂師';
      const line=Object.entries(e.b).filter(([x])=>!BAT[x].sup).reduce((s,[,n])=>s+n,0);if(!line){toast('至少需要一個戰鬥營。','warn');break}
      let id=e.id;if(id==null||tplInUse(N,id)&&JSON.stringify(N.tpl[id].b)!==JSON.stringify(e.b)){id='t'+Date.now().toString(36);if(e.id!=null&&e.n===N.tpl[e.id].n)e.n+='(新)'}
      /* 名字和其他範本重複時自動加編號,避免兩個「自訂師」分不出來;名字可以在設計器上方的欄位改 */{const used=new Set(Object.entries(N.tpl||{}).filter(([k])=>k!==id).map(([,t])=>t.n));if(used.has(e.n)){const b=e.n;let j=2;while(used.has(`${b} ${j}`))j++;e.n=`${b} ${j}`}}
      N.tpl[id]={n:e.n,b:{...e.b}};UI.ted=null;toast(`已儲存範本:${e.n}`,'good');break}
    case'tcancel':UI.ted=null;break;
    case'tdelt':{if(k==='inf'||k==='arm'){toast('預設範本不能刪除。','warn');break}if(tplInUse(N,k)){toast('還有部隊使用這個範本。','warn');break}delete N.tpl[k];break}
    case'afront':{UI.frontPick=UI.frontPick===+k?null:+k;break}
    case'afauto':{const A=(N.armies||[]).find(a=>a.id===+k);UI.frontPick=null;if(!A)break;A.manFront=false;if(N.autoDef){const r=autoDefense(N);toast(r.msg,r.ok?'good':'warn')}else toast(`${A.n}的前線改回由自動防禦分配。`,'good');break}
    case'afset':{const A=(N.armies||[]).find(a=>a.id===+k);UI.frontPick=null;if(!A)break;const o=frontOpts(N)[i];
      if(!o){A.front=null;A.obj=null;toast(`${A.n}:取消前線。`,'');break}
      A.front={...o};A.manFront=true;A.gpool=false;/* 手動指定的前線:持續自動防禦不會改掉 */let clr='';if(A.obj!=null){const c=S.prov[A.obj].c;if(o.border?true:(!atWar(S.player,c)||(o.tgt&&c!==o.tgt))){clr=`舊的進攻目標${pname(A.obj)}已清除。`;A.obj=null}}
      toast(`${A.n}:${o.border?`沿${nm(o.tgt)}邊境布防`:o.tgt?`對${nm(o.tgt)}作戰`:'負責所有交戰前線'}。${clr}`,'good');break}
    case'aobj':{const A=(N.armies||[]).find(a=>a.id===+k);if(!A)break;if(UI.spo&&UI.spo.pick){UI.spo=null;UI.planArmy=null}{const kp=b.dataset.v==='k',on=UI.planArmy===A.id&&(UI.planKeep===A.id)===kp;UI.planArmy=on?null:A.id;UI.planKeep=!on&&kp?A.id:null}planHint(A);break}
    case'kpn':{const[a,p]=k.split(':'),A=(N.armies||[]).find(x=>x.id===+a);if(!A)break;const o=p==='o'?A.objK:(A.posts||[]).find(x=>x.p===+p);if(o){o.n=Math.max(1,Math.min(ARMY_MAX,o.n+(+v)));if(p!=='o')kpTick(N)}UI.dirty=true;renderPane(true);break}
    case'kpx':{const[a,p]=k.split(':'),A=(N.armies||[]).find(x=>x.id===+a);if(!A)break;kpDel(N,A,+p);toast(`${A.n}不再固定留守${pname(+p)},這些師交還集團軍指揮。`,'good');UI.dirty=true;renderPane(true);break}
    case'pnonly':pnOnlySet(k,S.player,false);toast(`${nm(k)}之後可以再派使者來。`,'good');renderPane(true);break;
    case'staym':UI.stayM=UI.stayM===k?null:k;renderSel();renderPane(true);break;
    case'stayput':{const us=(k==='sel'?UI.units:S.units.filter(u=>u.army===+k)).filter(u=>u.tag===S.player&&!u.sea);if(!us.length){toast('海上的師要靠岸後才能停下。','warn');break}const on=!us.every(u=>u.put);for(const u of us){if(!on){kpFree(u);continue}if(u.spA!=null)spoFree(N,u,true);if(u.kp!=null)delete u.kp;delete u.ck;if(u.og!=null){u.og=null;u.ogk=null}u.gar=false;u.put=1;u.man=true;u.manK='put';u.manAtk=null;u.mDst=null;u.path=[];u.att=null}if(on)organize(N);toast(on?`${us.length} 個師停在原地,等你下令。還在集團軍裡。`:`${us.length} 個師交還集團軍指揮。`,'good');UI.dirty=true;renderSel();renderPane(true);break}
    case'ahome':{const A=(N.armies||[]).find(a=>a.id===+k);if(!A)break;const c=S.prov[+v].c;if(A.front&&A.front.tgt&&A.front.tgt!==c)A.front={tgt:c};setArmyTarget(N,A,+v);break}
    case'atgt':{const A=(N.armies||[]).find(a=>a.id===+k);if(!A)break;A.gpool=false;setArmyTarget(N,A,+v);break}
    case'agpool':{const A=(N.armies||[]).find(a=>a.id===+k);if(!A)break;const setP=()=>{A.gpool=!A.gpool;if(!A.gpool&&!armyUnits(N,A).length){N.armies=N.armies.filter(B=>B!==A);toast(`${A.n}已撤銷(沒有師)。`,'');renderPane(true);return}if(A.gpool){A.front=null;A.manFront=false;A.hold=false;A.obj=null;A.preObj=null;A.reserve=false}toast(A.gpool?`${A.n}設為守備池:不指派前線,自動防禦不會調動它;新練好的守備師會優先編進來,自動派守備會從這裡調人去佔領區。`:`${A.n}不再是守備池,之後由自動防禦分配前線。`,'good');renderPane(true)};const n=armyUnits(N,A).length;if(A.gpool||!n){setP();break}askYes(`把${A.n}(${n} 個師)設為守備池?\n\n守備池不是預備隊:裡面的師會被分批派到佔領區各省駐守,整個集團軍會分散開來,也會取消現在的前線和進攻目標。番號與將領會保留。駐守結束後,只有守備類的師(只有步兵營、4 營以下)會回到守備池,其他師會編進附近的集團軍。\n\n想留一支不動的預備隊,請改用「固守」。`,'設為守備池').then(y=>{if(y&&(N.armies||[]).includes(A))setP()});break}
    case'spo':{const A=(N.armies||[]).find(a=>a.id===+k);if(!A)break;if(UI.spo&&UI.spo.A===A.id){UI.spo=null;UI.planArmy=null}else{UI.spo={A:A.id,e:null,lend:[],pick:true};UI.planArmy=A.id}planHint(A);break}
    case'spoe':{if(!UI.spo)break;UI.spo.e=+k;UI.spo.d=S.day;UI.spo.pick=false;UI.planArmy=null;planHint();UI.dirty=true;break}
    case'spob':{if(!UI.spo)break;UI.spo.e=null;UI.spo.pick=true;UI.planArmy=UI.spo.A;planHint(spoArmy(N,UI.spo.A));break}
    case'spol':{if(!UI.spo)break;const L=UI.spo.lend,j=L.indexOf(+k);if(j<0)L.push(+k);else L.splice(j,1);break}
    case'spos':{const o=UI.spo;if(!o||o.e==null)break;const A=spoArmy(N,o.A);if(!A)break;const m=spoStart(N,A,o.e,o.lend);if(m)toast(m+'。','warn');else{toast(`${A.n}開始向${pname(o.e)}旁邊集結。`,'good');UI.spo=null}UI.planArmy=null;planHint();UI.dirty=true;break}
    case'spog':{const m=spoLaunch(N);if(m)toast(m+'。','warn');UI.dirty=true;break}
    case'spox':spoCancel(N);UI.dirty=true;break;
    case'astop':{const A=(N.armies||[]).find(a=>a.id===+k);if(!A)break;A.obj=null;A.preObj=null;A.front=null;A._atk=null;A._why=null;A._fail={};A._give={};A._stop={};A._stopR={};/* 卡片不再顯示舊目標 */for(const x of armyUnits(N,A)){x.path=[];x.att=null}break}
    case'tdel':N.train.splice(i,1);break;
    case'selall':UI.units=S.units.filter(u=>u.tag===S.player&&!u.sea);UI.fleet=null;renderSel();UI.dirty=true;break;
    case'gop':{const p=+k;UI.prov=p;centerOn(P[p].x,P[p].y,Math.max(UI.k,1.2));renderPinfo();UI.dirty=true;break}
    case'mail':showMail(0);return;
    case'aftalk':afTalk(k);return;
    case'bw':showBw();return;
    case'bwcancel':askYes('取消這項大工程?已經做的進度不會保留,退回 '+BW.PP+' 政治點數。','取消工程','繼續做').then(y=>{if(y){bwCancel(N_(S.player),'依照指示');UI.dirty=true;renderPane(true)}});return;
    case'retland':showRet(k||UI.dipSel);return;
    case'selsea':UI.units=S.units.filter(u=>u.tag===S.player&&u.sea&&!u.sea.para&&u.sea.dst===+k);UI.fleet=null;UI.prov=-1;renderSel();UI.dirty=true;break;
    case'selp':{const p=+k;UI.units=S.units.filter(u=>u.tag===S.player&&u.p===p&&!u.sea);UI.fleet=null;UI.prov=p;centerOn(P[p].x,P[p].y,Math.max(UI.k,1.2));renderSel();renderPinfo();break}
    case'selfleet':{const f=S.fleets.find(x=>x.id===+k);if(f){UI.fleet=f;UI.units=[];centerOn(SEA(f.z).x,SEA(f.z).y,Math.max(UI.k,.9));renderSel()}break}
    case'p2dis':{if(p2Dismiss(N,k))toast('已解聘。同職位 30 天內不能再聘。','');break}
    case'fold':{UI.fold=UI.fold||{};const cur=UI.fold[k]!=null?UI.fold[k]:!!(FOLD_DEF[k]&&FOLD_DEF[k](N));UI.fold[k]=!cur;break}
    case'advopen':{UI.advOpen=UI.advOpen===k?null:k;break}
    case'hire':{const r=hireAdv(N,k);if(r!==true)toast(r,'warn');else if(!p2On(N))toast('已聘用新顧問。','good');/* 人物系統開著時,聘用的消息已經寫出是誰 */break}
    case'xo':e.preventDefault();xoToggle(k);renderPane(true);break;
    case'defopen':e.preventDefault();UI.defOpen=!UI.defOpen;renderPane(true);break;
    case'defpref':{N.defPref=N.defPref||{};const vv=b.dataset.v;if(vv)N.defPref[k]=vv;else delete N.defPref[k];renderPane(true);break}
    case'autofac':N.autoFac=!N.autoFac;if(N.autoFac){fillIdleDocks(N,true);const n=fillIdleLines(N,true);if(n)toast(`${n} 座閒置軍工廠已補進生產線。`,'good')}break;
    case'autoret':N.autoRetake=N.autoRetake===false;renderPane(true);break;
    case'autoport':N.autoPort=N.autoPort===false;if(N.autoDef){playerPortGuard(N);playerRearGuard(N)}renderPane(true);break;
    case'autoocc':N.autoOcc=N.autoOcc===false;renderPane(true);break;
    case'autodeft':N.autoDef=!N.autoDef;if(N.autoDef){const r=autoDefense(N);toast(r.msg,r.ok?'good':'warn')}else toast('已關閉持續自動防禦:之後不會再自動分配前線,但各集團軍現有的前線計畫仍保留、照常運作。要停住部隊請在集團軍卡片按「不要動」→「固守」,或清除該集團軍的前線。','warn');break;
    case'selmore':UI.selMore=!UI.selMore;renderSel();break;
    case'autodef':{askYes('自動防禦會重新分配集團軍的前線(已設定進攻目標的集團軍不變)。要執行嗎?').then(ok=>{if(!ok)return;const r=autoDefense(N);toast(r.msg,r.ok?'good':'warn');if(r.ok)log(r.msg,'good');renderPane(true)});break}
    case'joinarmy':{const A=(N.armies||[]).find(a=>a.id===+k);if(!A)break;const us=UI.units.filter(u=>u.tag===S.player&&!u.sea&&u.army!==A.id);let room=ARMY_MAX-armyUnits(N,A).length;let n=0;
      for(const u of us){if(room<=0)break;u.army=A.id;u.gar=false;kpDrop(u);u.man=false;u.manK=null;room--;n++}toast(n<us.length?`${n} 個師編入${A.n}(集團軍已滿 ${ARMY_MAX} 師,其餘 ${us.length-n} 個師沒有編入)。`:`${n} 個師編入${A.n}。`,'good');UI.dirty=true;renderSel&&renderSel();renderPane(true);break}
    case'mkarmy':{const us=UI.units.filter(x=>x.tag===S.player);if(!us.length)break;for(const u of us)u.gar=false;/* 每個集團軍最多 ARMY_MAX 個師:選太多就分成幾個 */const made=[];for(let i=0;i<us.length;i+=ARMY_MAX){const A=newArmy(N,us.slice(i,i+ARMY_MAX));made.push(A.n)}organize(N);toast(made.length>1?`選取 ${us.length} 個師,超過每個集團軍 ${ARMY_MAX} 個師的上限,已分成${made.join('、')}。`:`已組成${made[0]}。`,'good');break}
    case'mzsel':{UI.units=(N.armies||[]).filter(A=>k===''?A.mar==null||!S.gens[A.mar]:String(A.mar)===k).flatMap(A=>armyUnits(N,A)).filter(x=>!x.sea);UI.fleet=null;renderSel();break}
    case'mzlock':{const m=N.mz&&N.mz[k];if(!m)break;m.lock=m.lock?0:1;if(m.lock)toast(`自動防禦不會把${S.gens[k].n}的師調離${m.z}。`,'good');renderPane(true);break}
    case'asel':{const A=(N.armies||[]).find(a=>a.id===+k);if(!A)break;UI.units=armyUnits(N,A).filter(x=>!x.sea);UI.fleet=null;renderSel();break}
    case'agen':case'amar':{const A=(N.armies||[]).find(a=>a.id===+k);if(!A)break;const mar=a==='amar';
      if(UI.genPick&&UI.genPick.a===A.id&&UI.genPick.mar===mar){UI.genPick=null;break}
      const pool=mar?marPick(N,A):freeGens(N);if(!pool.length&&!mar&&!(N.armies||[]).some(B=>B!==A&&B.gen!=null)){toast('沒有其他可用的將領。','warn');break}if(mar&&!pool.length&&!A.mar&&!marSwap(N,A).length){const ms=gensOf(N.tag).filter(g=>g.mar===true&&!g.hide&&!g.gone);const why=ms.map(g=>{const B=(N.armies||[]).find(b=>b.mar===g.id),C=(N.armies||[]).find(b=>b.gen===g.id);return B?`${g.n}已帶滿 ${marCap(g)} 個集團軍`:C?`${g.n}正擔任${C.n}的將領(先換下來才能當元帥)`:(S.exp&&typeof p2GenUsable==='function'&&!p2GenUsable(g))?`${g.n}暫時離職(${g.away?dstr(g.away):'之後'}回來)`:null}).filter(Boolean);toast(ms.length?`沒有可用的元帥:${why.join(';')||'都已指派'}。`:'沒有可用的元帥:我國目前沒有元帥級的將領。','warn');break}
      UI.genPick={a:A.id,mar};break}
    case'gset':{const[aid,gid]=k.split(':');const A=(N.armies||[]).find(a=>a.id===+aid);if(!A||!UI.genPick)break;const mar=UI.genPick.mar;const v=gid==='none'?null:gid;
      const L=mar?marPick(N,A):freeGens(N);if(v!=null&&!L.some(g=>String(g.id)===v)){toast('這位將領已經不能指派。','warn');UI.genPick=null;break}
      const g=v!=null?L.find(g=>String(g.id)===v).id:null;if(mar){A.mar=g;if(g==null)A.noMar=1;else delete A.noMar}else A.gen=g;UI.genPick=null;break}
    case'gmar':{const[aid,bid]=k.split(':').map(Number);const A=(N.armies||[]).find(x=>x.id===aid),r=A&&marSwap(N,A).find(([B])=>B.id===bid);if(!r)break;const[B,g]=r,f=freeGens(N).filter(x=>!x.mar).sort((a,b)=>b.sk-a.sk)[0]||genericGen(N.tag,false);B.gen=f.id;A.mar=g.id;UI.genPick=null;toast(`${g.n}擔任${A.n}的元帥,${B.n}改由${f.n}指揮。`,'good');break}
    case'gswap':{const[aid,bid]=k.split(':').map(Number);const A=(N.armies||[]).find(x=>x.id===aid),B=(N.armies||[]).find(x=>x.id===bid);if(!A||!B)break;const t=A.gen;A.gen=B.gen;B.gen=t;UI.genPick=null;toast(`${A.n}與${B.n}的將領已對調。`,'good');break}
    case'imp':{if(v>0){const r=addImport(N,k);if(r!==true)toast(r,'warn')}else removeImport(N,k);if(N.tradeAuto!==false)toast('手動調整貿易後,自動貿易已關閉(免得被自動改掉)。要恢復可以按「自動貿易」。','warn');N.tradeAuto=false;break}
    case'sellset':sellSet(N,k,v);UI.dirty=true;renderPane(true);break;
    case'tradeauto':N.tradeAuto=N.tradeAuto===false;if(N.tradeAuto!==false)aiTrade(N);resTick();break;
    case'focus':showFocus();break;case'cpx':window.cpxShow();break;case'smx':window.smxShow();break;
    case'spyrec':{const r=recruitSpy(N);if(r!==true)toast(r,'warn');break}
    case'spyci':{const r=upgradeCI(N);if(r!==true)toast(r,'warn');break}
    case'spyop':{const r=startOp(N,UI.dipSel,k);if(r!==true)toast(r,'warn');else toast('特工已出發:'+SPY_OPS[k].n,'good');break}
    case'occpol':N.occPol=k;refreshAll();break;
    case'seldip':UI.scr=UI.scr||{};UI.scr[UI.tab]=$('pane').scrollTop;UI.dipSel=k;UI.tab='dip';$('pane').scrollTop=0;renderPane(true);break;
    case'vol':{const t=UI.dipSel;const sent=S.units.filter(u=>u.vol===S.player).length+volWait(S.player).length,vr=volRouteOn()?aidRoute(S.player,t):null;askYes(`向${nm(t)}派出最多 2 個師的志願軍(目前已派 ${sent}/${VOL_MAX})?\n\n志願軍交由${nm(t)}指揮,不必宣戰;戰爭結束後回國。作戰中的損失由我國承擔,派出的師在回國前不能調回。${vr&&vr.days?`\n\n${volWay(vr)},約 ${vr.days} 天後抵達。抵達前先留在國內;到時候路不通、${nm(t)}已經停戰,或我國自己參戰,就不會成行。`:''}`).then(ok=>{if(!ok)return;const r=volunteers(S.player,t,2);if(r!==true)toast(r,'warn');renderPane(true)});break}
    case'para':UI.para=!UI.para;UI.paraS=UI.units.slice();renderSel();return;
    case'airauto':N.airAuto=!N.airAuto;if(N.airAuto)aiAir(N);break;
    case'wingapply':{const el=$('pane').querySelector(`[data-wingn="${k}"]`);if(el)el.dispatchEvent(new Event('change',{bubbles:true}));return}
    case'wing':{const z=UI.az;if(z==null)break;const w=wingOf(N,z);const free=Math.max(0,Math.floor(N.stock[k])-deployed(N,k));const step=Math.max(10,Math.round(N.stock[k]*.1/10)*10);
      if(v===1)w[k]+=Math.min(step,free);else if(v===-1)w[k]=Math.max(0,w[k]-step);else if(v===2)w[k]+=free;else if(v===-2)w[k]=0;(N.airLock=N.airLock||{})[z]=true;clipWings(N);break}
    case'airunlock':{if(N.airLock)delete N.airLock[UI.az];if(N.airAuto)aiAir(N);break}
    case'airzone':{UI.az=+k;UI.dirty=true;renderPane(true);break}
    case'azloc':{const c=P[AZ[+k].c];centerOn(c.x,c.y,Math.max(UI.k,.9));break}
    case'tgtmore':{UI.tgtMore=UI.tgtMore===+k?null:+k;renderPane(true);break}
    case'athr':{const A=(N.armies||[]).find(a=>a.id===+k);if(A){A.atkR=+v;toast(`${A.n}預估戰力比達到 ${(+v).toFixed(1)} 以上才會自動進攻。`,'good');renderPane(true)}break}
    case'akeep':{const A=(N.armies||[]).find(a=>a.id===+k);if(A){A.keep=v;toast(v?`${A.n}進攻時,每個出發省份至少留守 ${v} 個師。`:`${A.n}進攻時不留守,所有相鄰的師都可以參加進攻。`,'good');renderPane(true)}break}
    case'selnogar':UI.units=UI.units.filter(u=>!u.gar);UI.dirty=true;renderSel();break;
    case'selown':UI.units=UI.units.filter(u=>k==='n'?!u.gar&&(u.army==null||!(N.armies||[]).some(a=>a.id===u.army)):!u.gar&&'a'+u.army===k);UI.dirty=true;renderSel();break;
    case'gotoyard':openTab('prod');setTimeout(()=>{const y=document.getElementById('yard'),pn=$('pane');if(y)pn.scrollTop+=y.getBoundingClientRect().top-pn.getBoundingClientRect().top-8},60);return;
    case'logdt':UI.logDt=UI.logDt===k?null:k;break;
    case'logmore':UI.logN=(UI.logN||40)+100;break;
    case'seltpl':UI.units=UI.units.filter(u=>UT(u).n===k);UI.dirty=true;renderSel();break;
    case'manback':N.manKeep=!N.manKeep;break;
    case'unmana':{const A=(N.armies||[]).find(a=>a.id===+k);if(!A)break;let c=0;for(const u of armyUnits(N,A))if(u.man&&u.kp==null&&u.ck==null&&u.spA==null&&!u.path.length&&u.att==null){kpDrop(u);u.man=false;u.manK=null;u.mDst=null;u.manAtk=null;c++}toast(`${c} 個師已交還${A.n}指揮。`,'good');UI.dirty=true;break}
    case'unman':{let c=0;for(const u of UI.units)if(u.tag===S.player&&!u.cv){if(u.spA!=null)spoFree(N,u,true);kpDrop(u);u.man=false;u.manK=null;u.mDst=null;u.manAtk=null;if(u.path.length||u.att!=null){u.path=[];u.att=null;c++}}UI.dirty=true;toast(`這些師團已交還集團軍指揮${c?`;其中 ${c} 個師原本的手動移動或進攻已取消,由集團軍重新安排`:''}。`,'good');}renderSel();break;
    case'selloc':{const u=UI.units[0];if(u){const q=u.sea?(([x,y])=>({x,y}))(boatPos(u)):P[u.p];centerOn(q.x,q.y,Math.max(UI.k,1))}break}
    case'selcat':UI.units=UI.units.filter(u=>ucat(u)===k);UI.dirty=true;renderSel();break;
    case'selkeep':{const n=+k||Math.floor(+(($('selkeepn')||{}).value)||0);if(!(n>=1)){toast('請填要留下的師數(1 以上)。','warn');break}selKeepDo(n);break}
    case'selfree':UI.units=UI.units.filter(u=>!hasOrd(u));UI.dirty=true;renderSel();break;
    case'selhalf':UI.units=UI.units.slice(0,Math.ceil(UI.units.length/2));UI.dirty=true;renderSel();break;
    case'disband':{const mine=UI.units.filter(u=>u.tag===S.player);const ok=mine.filter(u=>!disbandWhy(u));const no={};for(const u of mine){const w=disbandWhy(u);if(w)no[w]=(no[w]||0)+1}const nt=Object.keys(no).map(w=>`${no[w]} 個師${w}`).join('、');
      if(!ok.length){toast(`選取的師團現在不能解散:${nt}。`,'warn');break}
      const G=disbandGain(ok),a=mobInfo(N),z=mobInfo(N,-G.mp);const P1=x=>(x*100).toFixed(1)+'%',O=m=>Math.round(m.mult*100)+'%';
      askYes(`確定要解散 ${ok.length} 個師團嗎?這個動作不能復原。\n退回人力 ${Math.round(G.mp)}k;裝備:${Object.keys(G.eq).filter(e=>G.eq[e]>=.5).map(e=>`${EQ[e].n} ${fmt(Math.round(G.eq[e]))}`).join('、')||'無'}。${S.exp?`\n動員率 ${P1(a.r)} → ${P1(z.r)}(門檻 ${P1(a.thr)}),軍工產出與建造速度 ${O(a)} → ${O(z)}。`:''}${nt?`\n以下的師不會解散:${nt}。`:''}`,'解散','取消').then(y=>{if(!y)return;const r=disbandUnits(N,ok);UI.units=UI.units.filter(u=>!u.dead);log(`解散了 ${r.n} 個師團,退回人力 ${Math.round(r.mp)}k 與裝備。`,'','mil');toast(`解散了 ${r.n} 個師團。`,'good');renderSel();renderPane(true);UI.dirty=true});break}
    case'cvt':if(cvOn())cvDialog(UI.units.filter(u=>u.tag===S.player));break;
    case'cvtp':if(cvOn())cvDialog(null,k);break;
    case'cvx':{const L=UI.units.filter(u=>u.cv&&u.tag===S.player);askYes(`確定要取消 ${L.length} 個師的改編嗎?\n已經補的裝備會退回倉庫,做過的天數不保留。`,'取消改編','繼續改編').then(y=>{if(!y)return;for(const u of L)cvCancel(N,u);toast(`${L.length} 個師取消改編。`,'good');renderSel();renderPane(true);UI.dirty=true});break}
    case'sellist':UI.selList=!UI.selList;renderSel();break;
    case'seldrop':UI.units.splice(i,1);UI.dirty=true;renderSel();break;
    case'airgo':{const z=PAZ[+k];if(!(z>=0))break;UI.tab='air';UI.az=z;const c=P[AZ[z].c];centerOn(c.x,c.y,Math.max(UI.k,.9));UI.dirty=true;renderPane(true);break}
    case'btdet':{const kk=b.dataset.k;UI.btDet=UI.btDet===kk?null:kk;renderPane(true);if(UI.prov>=0)renderPinfo();break}
    case'btopen':e.preventDefault();UI.btOpen=!UI.btOpen;renderPane(true);break;
    case'nvopen':e.preventDefault();UI.nvOpen=!UI.nvOpen;renderPane(true);break;
    case'stop':{let cx=0,on=0;const cl=[];for(const u of UI.units){u.path=[];u.att=null;if(u.sea){const q=seaGoal(u);if(seaCancel(u)){cx++;cl.push(q)}else on++}}seaCxLog(cl);if(cx||on)toast(`${cx?`已取消 ${cx} 個師的海運(今天才下令,還沒出港)。`:''}${on?`${on} 個師已經在海上,不能停下;可以右鍵點我方或盟友的港口改目的地,或返航。`:''}`,cx?'good':'warn');UI.dirty=true;renderSel();renderPane(true);break}
    /* 只停這一路:同一省從好幾個方向進攻時,只停從 k 這一省出發的師 */
    case'btoff':{const n=btOff(+v,+k);if(n)toast(`從${pname(+k)}進攻${pname(+v)}的 ${n} 個師停下來了,留在原地等你下令。其他方向照常進攻。`,'good');UI.dirty=true;renderSel();renderPane(true);renderPinfo();break}
    case'focusx':{const cf=N.focus&&N.focus.cur&&focusById(S.player,N.focus.cur);if(cf)askYes(`停止「${cf[1]}」?\n進度會保留,之後再選會接著做。`,'停止','繼續這項國策').then(ok=>{if(ok){cancelFocus(N);toast('已停止國策:'+cf[1]+'(進度保留)','');renderPane(true)}});break}
    case'seacx':{let cx=0;const cl=[];for(const u of S.units)if(u.tag===S.player&&u.sea){const q=seaGoal(u);if(seaCancel(u)){cx++;cl.push(q)}}seaCxLog(cl);toast(cx?`已取消 ${cx} 個師今天下的海運,部隊留在原本的港口。`:'沒有可以取消的海運(已經出港的不能取消)。',cx?'good':'warn');UI.dirty=true;renderPane(true);break}
    case'moveto':movePicker();return;
    case'reinf':if(UI.prov>=0)reinfGo(UI.prov);return;
    case'pskip':if(UI.prov>=0){toast(skipToggle(N,UI.prov),'good');renderPinfo();renderTodo();UI.dirty=true}return;
    case'ahold':{const A=(N.armies||[]).find(a=>a.id===+k);if(!A)break;A.hold=!A.hold;if(A.hold)for(const u of armyUnits(N,A))if(!u.man){u.path=[];u.att=null}toast(A.hold?`${A.n}改為固守:留在原地,保留將領加成,不執行前線與進攻計畫。`:`${A.n}解除固守,恢復原本的前線與進攻計畫。`,'good');renderPane(true);UI.dirty=true;break}
    case'garr':{const mine=(k==null||k===''||k==='sel'?UI.units:S.units.filter(u=>u.army===+k)).filter(u=>u.tag===S.player);const on=!mine.every(u=>u.gar);
      const doIt=()=>{for(const u of mine){kpFree(u);if(on){u.gar=true;gqOld(u);u.army=null;u.path=[];u.att=null}else{u.gar=false;u.og=null;u.ogk=null}}if(!on)organize(N);toast(on?`${mine.length} 個師團改為駐守:已離開集團軍,留在原地。`:`${mine.length} 個師團解除駐守,已編回集團軍。`,'good');renderSel();renderPane(true);UI.dirty=true};
      // 駐守會讓師團離開集團軍(失去將領加成),先說清楚
      const byA={};if(on)for(const u of mine)if(u.army!=null){const A=(N.armies||[]).find(a=>a.id===u.army);if(A){const k=A.n+(A.gen!=null?`(將領 ${(S.gens[A.gen]||{}).n||''})`:'');byA[k]=(byA[k]||0)+1}}
      const ks=Object.keys(byA);if(ks.length)askYes(`駐守會讓這些師團離開集團軍,不再享有將領加成,也不會跟著集團軍移動:\n${ks.map(k=>`${k}:${byA[k]} 個師`).join('\n')}\n之後解除駐守,會重新編入集團軍(不一定是原本那個)。\n如果想保留集團軍和將領、只是讓它留在原地,請改用「停在原地」。\n確定要駐守嗎?`).then(ok=>{if(ok)doIt()});else doIt();break}
    case'desel':UI.units=[];UI.fleet=null;renderSel();UI.dirty=true;break;
    case'fpull':fleetPull(fleetDangerList(S.player).find(d=>d.fs.includes(UI.fleet)));break;
    case'fhome':{const f=k!=null&&k!==''?S.fleets.find(x=>x.id===+k):UI.fleet;if(!f)break;if(N.homeZone==null){toast('沒有可用的母港。','warn');break}const hz=SEA(N.homeZone).name;
      if(f.z===N.homeZone){f.path=[];toast(`艦隊已在母港(${hz})。`,'');break}
      if(f.join||f.jw){f.join=null;delete f.jw;delete f.jb}if(!orderFleet(f,N.homeZone)){toast(`艦隊無法抵達母港(${hz})。`,'warn');break}
      const days=p=>Math.ceil(p.length*(isSubFleet(f)?1.6:1.3));const dg=fleetDanger(f,f.path);
      if(dg.length){/* 路線經過敵方較強的海域:先確認,能避開就提供安全路線 */const p0=f.path.slice();f.path=[];const sp=fleetSafePath(f,N.homeZone);const wasSp=S.speed;if(S.speed)setSpeed(0);
        const txt=`回母港的路線會經過敵方較強的海域:${dg.map(d=>`${SEA(d.z).name}(敵方約 ${d.r.toFixed(1)} 倍)`).join('、')}。艦隊可能在途中被攔截。`+(sp?`\n\n有一條避開這些海域的路線,約 ${days(sp)} 天(原路線約 ${days(p0)} 天)。`:'\n\n找不到能完全避開的路線。');
        const go=(p,m)=>{f.path=p;f.prog=0;toast(m,'good');UI.dirty=true;if(wasSp)setSpeed(wasSp)};
        showEvent(null,'回母港路線危險',txt,[...(sp?[['走安全路線',()=>go(sp,`艦隊改走安全路線返回母港(${hz}),約 ${days(sp)} 天。`)]]:[]),['照原路線',()=>go(p0,`艦隊照原路線返回母港(${hz}),約 ${days(p0)} 天。`)],['取消',()=>{if(wasSp)setSpeed(wasSp)}]]);break}
      toast(`艦隊返回母港(${hz}),約 ${days(f.path)} 天。`,'good');UI.dirty=true;break}
    case'fsplit':{const f=UI.fleet;if(!f)break;const nf=addFleet(f.tag,f.z,{dd:0,cl:0,bb:0,cv:0,ss:0});for(const s of SHIP_KEYS){const h=Math.floor(f.ships[s]/2);if(h){const d=(f.dmg[s]||0)*h/f.ships[s];nf.dmg[s]=d;f.dmg[s]-=d}f.ships[s]-=h;nf.ships[s]=h}if(!SHIP_KEYS.some(s=>nf.ships[s]))S.fleets=S.fleets.filter(x=>x!==nf);UI.dirty=true;break}
    case'fmerge':{const f=UI.fleet;if(!f)break;for(const g of S.fleets.filter(g=>g!==f&&g.tag===f.tag&&g.z===f.z&&!g.path.length)){for(const s of SHIP_KEYS){f.ships[s]+=g.ships[s];f.dmg[s]+=g.dmg[s]}g.ships={dd:0,cl:0,bb:0,cv:0,ss:0}}S.fleets=S.fleets.filter(g=>SHIP_KEYS.some(s=>g.ships[s]));renderSel();UI.dirty=true;break}
    case'dippin':{const P_=N.pins=N.pins||[];const i=P_.indexOf(k);if(i>=0)P_.splice(i,1);else P_.push(k);break}
    case'dipsel':UI.dipSel=k;UI.tab='dip';if(b.closest('#dipres')){UI.dipQ='';const p=N_(k).capital;if(p!=null&&P[p])centerOn(P[p].x,P[p].y,Math.max(UI.k,.9))}break;
    case'raidgo':if(k==='res'){UI.resCat='nav';openTab('res')}else{UI.fold=UI.fold||{};UI.fold['決議']=false;openTab('overview');const e=document.getElementById('decH');if(e)e.scrollIntoView({block:'start'})}return;
    case'dipgo':UI.dipSel=k;UI.tab='dip';break;
    case'ctbgo':UI.dipSel=k;UI._dipShown=k;openTab('dip');{const c=$('ctbcard');if(c)c.scrollIntoView({block:'start'})}break;
    case'justify':{const t=UI.dipSel;const T=N_(t);if(T.over===S.player||N.over===t){toast(T.over===S.player?'不能對自己的傀儡國製造戰爭藉口。':'傀儡國不能對宗主國製造戰爭藉口。','warn');break}const ally=N.fac&&S.fac[N.fac].m.some(m=>atWar(m,t));
      if(N.ideo==='dem'&&S.wt<40&&!ally){toast('民主國家需要世界緊張度達到 40% 以上(或目標正與盟友交戰)才能製造戰爭藉口。','warn');break}
      if(N.just){toast('已經有一個正在進行的戰爭藉口。','warn');break}
      {const days=ally?7:(N.ideo==='dem'?60:30);askYes(`對${nm(t)}製造戰爭藉口?\n需要 ${days} 天,完成後才能宣戰\n世界緊張度立刻 +2%${(o=>o?`\n\n注意:戰爭藉口一次只能留一個。完成後,手上對${nm(o)}的戰爭藉口(到 ${dstr(N.justDone.until)})會作廢`:'')(justOld(N,t))}`,'開始','取消').then(ok=>{if(!ok)return;N.just={tgt:t,days};S.wt=Math.min(100,S.wt+2);toast(`開始對${nm(t)}製造戰爭藉口(${days} 天)。`,'');renderPane(true)})}break}
    case'war':{const t=UI.dipSel;if(S.exp&&mods(N).noDeclare){toast('國家精神限制(例如孤立主義):目前不能主動宣戰。','warn');break}if((N.ws||0)<.25&&!N.war.length){toast('戰爭支持度不足 25%,民眾不支持開戰。','warn');break}// 宣戰是不可逆的大決定:先確認,並列出會跟著參戰的國家(防守方陣營、保證國)與世界緊張度變化
      {const T=N_(t);const cp=callPlan(S.player,t),oD=cp.opt.map(x=>[x,acDays(x,[S.player])]);/* 已經在為它打仗的盟友:看戰爭支持度決定要不要多打一國 */const join=cp.now.concat(oD.filter(x=>x[1]===0).map(x=>x[0])),oL=oD.filter(x=>x[1]!==0),brk=N.guarAly&&N.guarAly[t]!=null&&factionOf(S.player)&&factionOf(S.player).m.some(m=>m!==S.player&&atWar(m,t));
        /* 我方陣營盟友:和電腦宣戰同一條規則(declareWar 的 call) */const fa=factionOf(S.player);const exA=fa?fa.m.filter(x=>x!==S.player&&atWar(x,t)):[];/* 對方已經在和盟友交戰:加入既有的戰爭,不拉其他盟友 */const mj=fa&&!exA.length?fa.m.filter(x=>x!==S.player&&alive(x)&&[t,...join].some(e=>warRelevant(x,e)&&!atWar(x,e)&&!allied(x,e)&&!hasNap(x,e)))/* 也算跟著對我國宣戰的國家:盟友會因為它們參戰 */:[];
        const acp=allyCallOn()&&fa&&!exA.length?acPlan(S.player,[t,...join]):null;const acTxt=p=>`${p.now.length?`馬上跟著我國參戰的盟友:${p.now.map(nmSub).join('、')}\n`:''}${p.later.length?`先觀望的盟友:${p.later.map(([x,d])=>`${nm(x)}(約 ${d} 天後)`).join('、')}\n`:''}${p.no.length?`戰爭支持度太低,暫時不會來:${p.no.map(nm).join('、')}\n`:''}${p.now.length+p.later.length+p.no.length?'盟友看自己的戰爭支持度決定:50% 以上(本土和敵國接壤是 40%)馬上參戰;不到的先觀望,門檻每 30 天降 5 個百分點,最低 30%\n':''}`;
        const stk=warStuck(S.player,[t,...join],[...exA,...(acp?acp.now:mj)]).map(([c,n,ps])=>`我國有 ${n} 個師在${nm(c)}境內(${ps.slice(0,3).map(pname).join('、')}${ps.length>3?'等地':''}),${nm(c)}不會馬上參戰:它參戰以前,不能從那裡進攻\n`).join('');
        askYes(`確定要向${nm(t)}宣戰嗎?\n${join.length?`以下國家會跟著對我國宣戰:${join.map(nmSub).join('、')}`:'沒有其他國家會因為陣營或保證跟著對我國宣戰'}\n${oL.length?`已經在和它一起打仗、可能之後才對我國宣戰的盟友:${oL.map(([x,d])=>`${nm(x)}(${d?`約 ${d} 天後`:'戰爭支持度太低,暫時不會'})`).join('、')}\n`:''}${cp.gu.length?`保證過它、但已經在為它打仗,這次不會自動對我國宣戰:${cp.gu.map(nm).join('、')}\n`:''}${stk}${brk?`我國保證過${nm(t)}的獨立,跟著盟友打它算毀約:戰爭支持 −${Math.round(GUAR_WS*100)}%、穩定度 −${Math.round(GUAR_STAB*100)}%\n`:''}${exA.length?`${nm(t)}已經在和盟友${exA.map(nm).join('、')}交戰:這是加入既有的戰爭,不會拉其他盟友參戰\n`:acp?acTxt(acp):mj.length?`以下盟友會跟著我國參戰:${mj.map(nmSub).join('、')}(陣營成員,而且這場戰爭和它有關:對方是大國或和它陸地接壤)\n`:''}世界緊張度 +${T.major?12:5}%${hasNap(S.player,t)?'\n會撕毀與對方的互不侵犯條約':''}`,'宣戰','取消').then(ok=>{if(!ok)return;declareWar(S.player,t,{call:true});N.justDone=null;UI.dirty=true;renderPane(true)})}break}
    case'ctbnum':UI.ctbNum=!UI.ctbNum;break;
    case'trib':{const T=N_(UI.dipSel);if(T&&T.over===S.player){T.trib=+k;resTick();toast(`${nm(T.tag)}的徵收程度改為「${TRIB[+k].n}」。`,'good')}break}
    case'aidpct':{const A=UI.aid;A.n=Math.floor(aidFree(N,A.e)*+k);break}
    case'aideq':{const T=N_(UI.dipSel),A=UI.aid;const n=Math.floor(+A.n||0);if(!(n>0)){toast('請先輸入數量。','warn');break}
      const go=()=>{const r=aidSendEq(N,T,A.e,n);if(!r.ok){log(`援助${nm(T.tag)}沒有成功:${r.why}。`,'warn');return}A.n='';
        const m=`送出${EQ[A.e].n} ${r.n} 給${nm(T.tag)},約 ${r.days} 天後送達。`+(r.back>0?`${nm(T.tag)}婉拒了剩下的 ${r.back}:目前用不到。`:'');log(m,'good');renderPane(true)};
      const short=eqNeed(N).d[A.e]||0,left=(N.stock[A.e]||0)-Math.min(n,aidFree(N,A.e));
      if(short>0&&left<short)askYes(`送出後,我國${EQ[A.e].n}剩 ${Math.floor(left)},不夠補滿自己部隊的缺額(${Math.round(short)})。\n確定要送嗎?`,'送出','取消').then(ok=>{if(ok)go()});else go();break}
    case'aidfac':{const T=N_(UI.dipSel),A=UI.aid;const n=Math.floor(+A.f||0);if(!(n>0)){toast('請先輸入座數。','warn');break}const r=aidLend(N,T,n,+A.m||3);
      if(!r.ok){log(`借工廠給${nm(T.tag)}沒有成功:${r.why}。`,'warn');break}A.f='';const m=`借給${nm(T.tag)} ${r.n} 座軍工廠 ${+A.m||3} 個月,約 ${r.days} 天後開始生產。`;log(m,'good');break}
    case'aidrecall':{if(aidRecall(+k))toast('已收回。','good');break}
    case'aidreq':{const T=N_(UI.dipSel),A=UI.aid;const n=Math.floor(+A.rn||0);if(!(n>0)){toast('請先輸入數量。','warn');break}const fac=A.rk==='fac';
      const r=aidAsk(N,T,fac?'fac':'eq',A.rk,n);ltrNeed(T.tag);if(!r.ok){ltrMark('aidref',T.tag);const m=`${nm(T.tag)}拒絕了援助請求:${r.why}。`;log(m,'warn');break}
      const what=fac?`軍工廠 ${r.n} 座(3 個月)`:`${EQ[A.rk].n} ${r.n}`;
      const give=()=>{const g=fac?aidLend(T,N,r.n,3):(()=>{const days=aidShip(T,N,A.rk,r.n);return{ok:true,n:r.n,days}})();
        if(!g.ok){toast(g.why,'warn');return}const m=`${nm(T.tag)}同意援助:${what},約 ${g.days} 天後${fac?'開始生產':'送達'}。${nm(T.tag)}:「${aidReply(N,T,A.rk)}」`;log(m,'good');renderPane(true)};
      if(r.part)askYes(`${nm(T.tag)}只能給一部分:${what}(你要的是 ${n})。\n要接受嗎?`,'接受','不用了').then(ok=>{if(ok)give()});else give();break}
    case'peacej':{const t=UI.dipSel,J=pnJoint(S.player,t);if(J)pnDialog(t,null,J);break}
    case'peace':{const t=UI.dipSel;if(typeof pnOn==='function'&&pnOn()){pnDialog(t);break}if(aiAcceptPeace(t,S.player)||!N_(t).ai){/* 先確認再停戰:寫明會不會開和會、土地怎麼算、停戰後還在和誰打 */
      const cf=!S.conf&&typeof confNeg==='function'&&window.CAPT!=='oldconf'?confNeg(S.player,t):null;const off=new Set(cf?[...cf.neg.sw,...cf.neg.sl]:[t,...Object.values(S.nations).filter(X=>X.over===t).map(X=>X.tag)]);const left=N.war.filter(x=>alive(x)&&!off.has(x));
      askYes(`${nm(t)}願意和談。\n\n${cf?'・會召開和會,只談雙方實際佔著的土地;談完就停戰,沒有談到的佔領區歸還原本的國家。':'・立刻停戰,不召開和會;雙方佔著的省份歸佔領的一方。'}${left.length?`\n・停戰後仍在交戰:${left.slice(0,8).map(nm).join('、')}${left.length>8?` 等 ${left.length} 國`:''}。`:''}\n\n要現在開始嗎?`,'開始和談','先不要').then(ok=>{if(!ok||!alive(t)||!atWar(S.player,t))return;makePeace(S.player,t,true);UI.dirty=true;renderPane(true)})}else log(peaceWhy(t,S.player),'warn');/* log 的 warn 也會跳提示,同時留在戰報 */break}
    case'guar':{const t=UI.dipSel;if(N.guar.includes(t))break;if(guarWhy(N,t)){toast(guarWhy(N,t)+'。','warn');break}askYes(guarText(N,t),'保證獨立','取消').then(ok=>{if(!ok||!alive(t)||atWar(S.player,t)||N.guar.includes(t)||guarWhy(N,t))return;const again=!!(N.guarBrkT&&N.guarBrkT[t]);guarAdd(N,t);log(`你保證了${nm(t)}的獨立。`);
      guarMail(t,again);UI.dirty=true;renderPane(true)});break}
    case'unguar':{const t=UI.dipSel,thr=guarThreat(t),ot=N.guar.filter(x=>x!==t&&alive(x)&&!allied(N.tag,x));
      askYes(`確定要取消對${nm(t)}的保證嗎?\n・戰爭支持 −${Math.round(GUAR_WS*100)}%${thr?`\n・${nm(t)}正受到威脅,這時候抽手:穩定度 −${Math.round(GUAR_STAB*100)}%`:''}${ot.length?`\n・其他受我國保證的國家(${ot.slice(0,4).map(nm).join('、')}${ot.length>4?` 等 ${ot.length} 國`:''})半年內不再因為保證而增加加入意願`:''}`,'取消保證','維持').then(ok=>{if(!ok||!N.guar.includes(t))return;const r=guarDrop(N,t);ltrUnmark('guar',t);log(`我國取消了對${nm(t)}的保證:戰爭支持 −${Math.round(GUAR_WS*100)}%${r?`、穩定度 −${Math.round(GUAR_STAB*100)}%`:''}。`,'warn');UI.dirty=true;renderPane(true)});break}
    case'invite':{const t=UI.dipSel,T=N_(t),fk=N.fac,f=S.fac[fk];const w=inviteWhy(t,fk);if(w){toast(`${nm(t)}不會接受:${w}。`,'warn');break}
      const cost=inviteCost(t,fk);if((N.pp||0)<cost){toast(`政治點數不足(邀請需要 ${cost})。`,'warn');break}
      const wars=T.war.filter(alive);
      askYes(`邀請${nm(t)}加入${f.n}?\n・花費:政治點數 ${cost},世界緊張度 +2%\n・${nm(t)}會接受。\n・陣營是防禦同盟:${wars.length?`${nm(t)}目前和${wars.map(nm).join('、')}交戰,加入後陣營成員不會自動加入這些戰爭;`:''}之後只要有成員遭到攻擊,其他成員都會向攻擊者宣戰(對方是大國或和自己陸地接壤的戰爭)。\n・已經在為它打仗時,又有別國加入進攻:要不要多打一國,由各國自己決定,不打沒有代價。${nbNote(t,fk)}`,'邀請','取消')
        .then(ok=>{if(!ok||N.fac!==fk||T.fac)return;payInvite(N,t);joinFaction(t,fk);renderPane(true);renderTop();if(UI.prov>=0)renderPinfo();UI.dirty=true});break}
    case'recm':{const t=UI.dipSel,w=recWhy(N,t);if(w){toast(`現在不能推薦:${w}。`,'warn');break}askYes(recAskTxt(N,t),'推薦','取消').then(ok=>{if(!ok)return;const w=recWhy(N,t);if(w){toast(`現在不能推薦:${w}。`,'warn');return}recDo(N,t);renderPane(true);renderTop();UI.dirty=true});break}
    case'join':{const t=UI.dipSel;const T=N_(t);const why=joinWhy(S.player,T.fac);if(why){toast(`無法加入:${why}`,'warn');break}/* 先說明陣營規則:之後自動參戰的情況不能選擇 */const fk=T.fac;askYes(`加入${S.fac[fk].n}?\n・陣營成員被攻擊時,我國會自動參戰(對方是大國或和我國陸地接壤的戰爭)。\n・已經在為它打仗時,又有別國加入進攻:要不要多打一國由我國決定,不打沒有代價。\n・盟友主動對新的國家開戰時,會問我國要不要參戰。戰爭支持度夠高卻選擇觀望,會扣戰爭支持度。\n・加入時不會自動加入盟友已經在打的戰爭;要參加的話,可以到外交頁另外宣戰。${nbNote(S.player,fk)}`,'加入','取消').then(ok=>{if(!ok)return;if(!joinWhy(S.player,fk))joinFaction(S.player,fk);renderPane(true)});break}
    case'leave':{const x=exitPreview(S.player);askYes(`確定要退出陣營嗎?原本的盟友會變成中立國。${x.n?`\n\n我國有 ${x.n} 個師在盟友領土上:${x.land?`\n・${x.land} 個師有路走回來,撤回己方(組織度歸零)`:''}${x.sea?`\n・${x.sea} 個師從海上撤回本國(重裝備丟失,兵力剩一半)`:''}${x.lost?`\n・${x.lost} 個師沒有路、也沒有航線回國,會被俘(${x.ps.slice(0,3).map(pname).join('、')}${x.ps.length>3?' 等地':''})`:''}`:''}`,x.lost?`退出,放棄 ${x.lost} 個師`:'退出','取消').then(ok=>{if(!ok)return;{const al=Object.values(S.nations).filter(X=>X.alive&&X.tag!==S.player&&!X.over&&allied(S.player,X.tag)&&X.war.length).sort((a,b)=>b.vp-a.vp);if(al[0])ltrMark('left',al[0].tag,{top:1})}leaveFaction(S.player);log('你退出了陣營。');renderPane(true);UI.dirty=true});break}
    case'mkfac':{const d0=nm(S.player)+'同盟';let v=d0;/* 先確認、可以取名 */
      const pr=askYes('成立新陣營?\n\n・你是領袖,可以到外交頁邀請其他國家。\n・成員被攻擊時,其他成員會一起參戰;已經在為它打仗時,要不要再多打一國各自決定。\n・之後可以退出,沒有成員的陣營會消失。','成立','取消',`<label class="small" style="display:block;margin:0 0 12px">陣營名稱(最多 12 個字)<input id="mkfn" maxlength="12" value="${esc(d0)}" style="display:block;width:100%;margin-top:4px"></label>`);
      const inp=document.getElementById('mkfn');if(inp)inp.addEventListener('input',()=>{v=inp.value});
      pr.then(ok=>{const M=N_(S.player);if(!ok||!M||M.fac)return;const key='P'+S.player;const n0=v.trim().slice(0,12)||d0;const n=Object.values(S.fac).some(f=>f.n===n0)?d0:n0;S.fac[key]={n,leader:S.player,m:[S.player],c:NCOL(S.player)};M.fac=key;log(`你成立了${n}。`,'big');renderPane(true);renderTop();UI.dirty=true});break}
    case'pcity':UI.pcAll=UI.pcAll===UI.prov?-1:UI.prov;renderPinfo();return;
    case'pclose':UI.prov=-1;$('pinfo').hidden=true;UI.dirty=true;return;
    case'evopt':return;
  }
  renderPane(true);renderTop();if(UI.prov>=0)renderPinfo();UI.dirty=true}/* 省份資訊(含國家陣營)一起更新 */
// 閒置的民用工廠每 10 座排一項軍工廠(地點自動選);回傳排了幾項
const consN=N=>N.consK==='civ'?'民用工廠':'軍工廠';/* 一鍵填滿和自動排建造要蓋哪一種 */
function fillCons(N){const keep=UI.prov;UI.prov=-1;let n=0;const ot=toast;let why='';toast=(m)=>{why=m||why};
  try{for(let i=0;i<20&&idleCiv(N)>0;i++){const c0=N.cons.length;playerBuild(N.consK==='civ'?'civ':'mil');if(N.cons.length===c0)break;n++}}finally{toast=ot;UI.prov=keep}N._consWhy=idleCiv(N)>0?why:'';return n}
// 勾選「自動排建造」時由遊戲每 5 天呼叫
window.autoConsFill=N=>{const n=fillCons(N);if(n)log(`建造佇列空出:自動排入 ${n} 項${consN(N)}。`,'','eco');
  /* 排不進去(例如沒有空的建築格)而還有民用工廠閒置:說明原因,60 天提醒一次 */const idle=idleCiv(N);if(idle>=5&&!(N._consW>S.day)){N._consW=S.day+60;log(`自動排建造:還有 ${Math.floor(idle)} 座民用工廠閒置,沒辦法再排${consN(N)}${N._consWhy?`(${N._consWhy.replace(/[。.]$/,'')})`:''}。可以研究擴大工業用地,或手動排不佔建築格的項目(例如基礎設施、要塞)。`,'warn','eco')}return n};
/* 在選取的省份蓋不了時會改建在哪裡(和 playerBuild 同一套規則):回傳省份、-1 = 沒有地方、null = 選取的省份可以蓋(要塞的選址另外說明) */
/* 選取的省份為什麼蓋不了 */
function buildNo(N,b,p){const x=S.prov[p];if(!x||x.c!==N.tag)return'不在我國手上';if(b==='aa')return'防空砲已滿 5 級(含排隊中的)';if(x.o!==N.tag)return'是佔領的土地';if(b==='dock'&&!P[p].s.length)return'不靠海';if(slotsUsed(p)>=x.sl)return`${x.sl} 格建築格已滿(含排隊中的)`;return''}
function buildSpot(N,b,want){const ok=q=>{const x=S.prov[q];if(x.c!==N.tag)return false;if(b==='aa')return (x.aa||0)+N.cons.filter(c=>c.p===q&&c.b==='aa').length<5;return x.o===N.tag&&slotsUsed(q)<x.sl&&(b!=='dock'||P[q].s.length)};
  if(want>=0&&ok(want))return null;const land=want>=0?bfsHops(N.tag,[want],y=>friendly(N.tag,y)):null;
  const c=[];S.prov.forEach((x,i)=>{if(ok(i)&&(!land||land[i]>=0)&&!hostileAdj(N.tag,i))c.push(i)});const rk=i=>S.exp&&b!=='aa'?buildRisk(N.tag,i):0;/* 先選後方(不接壤交戰國或非盟國),再看勝利點 */c.sort((a,c2)=>(rk(a)-rk(c2))||(PV[c2]-PV[a]));return c.length?c[0]:-1}
const fortLv=(N,p)=>(S.prov[p].fort||0)+N.cons.filter(c=>c.p===p&&c.b==='fort').length;
function playerBuild(b){const N=N_(S.player);/* 指定的省份要塞已滿:不改蓋到別處(要塞的位置是玩家挑的) */if(b==='fort'&&UI.prov>=0&&S.prov[UI.prov].c===S.player&&fortLv(N,UI.prov)>=3){toast(`${pname(UI.prov)}的要塞已滿 3 級(含排隊中的),沒有排入。要蓋在別處,請先點選那個省份;取消選取省份則會自動選邊境。`,'warn');return}
  let p=UI.prov;const want=UI.prov>=0&&S.prov[UI.prov].c===S.player?UI.prov:-1;
  const ok=q=>{const x=S.prov[q];if(b==='aa')return x.c===S.player&&(x.aa||0)+N.cons.filter(c=>c.p===q&&c.b==='aa').length<5;if(b==='fort')return x.c===S.player&&(x.fort||0)+N.cons.filter(c=>c.p===q&&c.b==='fort').length<3;return x.c===S.player&&x.o===S.player&&slotsUsed(q)<x.sl&&(b!=='dock'||P[q].s.length)};
  /* 點選了自己的省份但那裡蓋不了:只在相連的領土(隔著盟國也算)找別的地點,找不到就不蓋。原本會從全世界挑,馬賽的要塞蓋到撒哈拉去 */
  const land=want>=0&&!ok(want)?bfsHops(S.player,[want],y=>friendly(S.player,y)):null;const near=i=>!land||land[i]>=0;
  const noLand=()=>toast(`${pname(want)}不能再蓋${BUILD[b].n},相連的領土也沒有可以蓋的地方,所以沒有排入。要蓋在其他地區,請先點選那裡的省份。`,'warn');
  if(b==='fort'&&(p<0||!ok(p))){/* 自動選址:只看和非盟國接壤的陸地邊境;先選交戰國邊境,再選要塞等級低的,最後看省份價值 */
    const fl=q=>(S.prov[q].fort||0)+N.cons.filter(c=>c.p===q&&c.b==='fort').length,war=i=>NB[i].some(q=>q<NL&&atWar(S.player,S.prov[q].c));
    const c=[];S.prov.forEach((x,i)=>{if(ok(i)&&near(i)&&NB[i].some(q=>q<NL&&!friendly(S.player,q)))c.push(i)});c.sort((a,c2)=>(war(c2)-war(a))||(fl(a)-fl(c2))||(PV[c2]-PV[a]));if(!c.length){if(land)noLand();else toast('沒有可以建造要塞的邊境省份。','warn');return}
    const q=c[0],why=`${war(q)?'和交戰國接壤':'和非盟國接壤'}、目前要塞 ${fl(q)} 級${c.length>1?'、在同樣要塞等級的邊境裡價值最高':''}`;
    toast((p>=0&&S.prov[p].c===S.player?'選取的省份要塞已滿,':'沒有選取省份,')+`自動建在${pname(q)}(${why})。想指定位置:先點選省份再按建造。`,'warn');p=q}
  if(p<0||!ok(p)){p=buildSpot(N,b,want);if(p==null)p=-1;
    if(UI.prov>=0&&S.prov[UI.prov].c===S.player&&p>=0)toast(`${pname(UI.prov)}${buildNo(N,b,UI.prov)||'無法建造'},改建在${pname(p)}。`,'warn')}
  if(p<0&&land){noLand();return}
  if(p<0){toast(b==='dock'?'沒有可建造的沿海省份。':'沒有可建造的省份。','warn');return}
  const c={b,p,prog:0,f:0};if(want>=0&&want!==p){c.want=want;const w=buildNo(N,b,want);if(w)c.wy=w}N.cons.push(c);toast(`已排入建造:${BUILD[b].n}(${pname(p)})`,'')}
// 選取部隊的準備狀況:兵力補充、組織恢復、補給、戰場寬度,集中在一行
function readyHTML(us){const N=N_(S.player);us=us.filter(u=>u.tag===S.player&&!u.sea&&!u.cv);/* 改編中的師另外寫 */if(!us.length||!N)return '';const parts=[];
  const reinf=us.filter(u=>u.str<.995);if(reinf.length){const miss=new Set();let blocked=0,nosup=0;
    for(const u of reinf){if(!inSupply(u)){nosup++;continue}const tp=UT(u),need=Math.min(.03,1-u.str);let bad=false;
      for(const[k,v]of Object.entries(tp.eq))if(!OPT_EQ[k]&&(N.stock[k]||0)<v*need){miss.add(EQ[k].n);bad=true}if(N.mp<tp.mp*need){miss.add('人力');bad=true}if(bad)blocked++}
    parts.push(`兵力 ${pct(us.reduce((a,u)=>a+u.str,0)/us.length)}:${reinf.length} 師待補充`+(blocked?`,<span style="color:#e8a07a">${blocked} 師補充受阻(缺${[...miss].join('、')})</span>`:'')+(nosup?`,<span style="color:#e8a07a">${nosup} 師沒有補給無法補充</span>`:''))}
  else parts.push('兵力滿編');
  {const L=us.filter(u=>ayTxt(u));if(L.length){const[h,w]=aySum(us);parts.push(`<span style="color:#e8a07a">${L.length} 師缺火砲(${fmt(Math.floor(h))}/${fmt(Math.ceil(w))} 門),進攻較弱</span>`)}}
  const m=mods(N),mx=1+(m.orgMax||0);const low=us.filter(u=>u.org<mx-.01);
  if(low.length){const att=low.filter(u=>u.att!=null).length;const rest=low.filter(u=>u.att==null);const days=rest.length?Math.max(...rest.map(u=>(mx-u.org)/Math.max(.001,orgRec(u,m)))):0;
    parts.push(`組織 ${pct(us.reduce((a,u)=>a+u.org,0)/us.length)}`+(rest.length?`,最慢約 ${Math.ceil(days)} 天回滿`:'')+(att?`(${att} 師正在進攻,不恢復)`:''))}else parts.push('組織已滿');
  const ns=us.filter(u=>!inSupply(u)).length;if(ns)parts.push(`<span style="color:#e8a07a">${ns} 師缺補給(戰力 ×0.55${S.exp?',不能推進到敵方省份':''})。${esc(supWhy(S.player,us.find(u=>!inSupply(u)).p))}</span>`);
  for(const b of S.battles||[]){if(!(b.us||[]).some(u=>us.includes(u))&&!us.some(u=>u.att===b.E))continue;if(b.nAall>b.nA)parts.push(`<span style="color:#e8a07a">進攻${esc(pname(b.E))}:${b.nAall-b.nA} 師超出戰場寬度</span>`)}
  return `<div class="small" style="width:100%">準備狀況:${parts.join(' · ')}</div>`}
// 會切換文字的按鈕:寬度固定成較長那個文字,避免旁邊的按鈕跟著移動
function tw(...a){return `min-width:calc(${Math.max(...a.map(t=>[...t].reduce((w,c)=>w+(c.charCodeAt(0)>255?1:.55),0)))}em + 16px)`}
function renderSel(soft){renderSel0(soft);fitTodo()}
/* 空降模式只對開啟時選的那批師有效:換選別的師或取消選取就關掉 */function paraChk(){if(UI.para&&(UI.fleet||!UI.units.length||UI.units.some(u=>!(UI.paraS||[]).includes(u))))UI.para=false}
function renderSel0(soft){paraChk();const el=$('selbar');if(soft&&document.activeElement&&document.activeElement.id==='selkeepn')return;/* 正在填留守師數,不要重畫 */
  if(UI.fleet&&S.fleets.includes(UI.fleet)){const f=UI.fleet;const comp=SHIP_KEYS.filter(k=>f.ships[k]).map(k=>`${SHIPS[k].n} ${f.ships[k]}`).join('、');
    el.innerHTML=`<div class="selinfo">${flagHTML(f.tag)}<b>艦隊 · ${esc(SEA(f.z).name)}</b><span class="small selc" title="${esc(comp)}">${comp} · 戰力 ${Math.round(navStr(f))}</span>${fleetEnemyHTML(f)}</div><button class="sm" data-act="moveto">移動到…</button>${f.tag===S.player&&fleetDangerList(f.tag).some(d=>d.to!=null&&d.fs.includes(f))?'<button class="sm pri" data-act="fpull" title="這片海域有危險(更強的敵方艦隊,或敵方海軍轟炸機):開到最近的安全海域(會先問你)">撤回</button>':''}<button class="sm" data-act="fhome">回母港</button><button class="sm" data-act="fsplit">分割</button><button class="sm" data-act="fmerge">合併同海域艦隊</button><button class="sm ghost" data-act="desel">取消選取</button><div class="hint">右鍵點海域(或沿海省份)移動艦隊。</div>`;el.hidden=false;return}
  UI.fleet=null;UI.units=UI.units.filter(u=>S.units.includes(u));
  if(!UI.units.length){el.hidden=true;return}
  const n=UI.units.length,inf=UI.units.filter(u=>u.type==='inf').length;const tc={};for(const u of UI.units){const t=UT(u).n;tc[t]=(tc[t]||0)+1}
  const ce=Object.entries(tc).sort((a,b)=>b[1]-a[1]);const comp=(UI.selMore?ce:ce.slice(0,2)).map(([t,c])=>`${esc(t)} ×${c}`).join('、')+(!UI.selMore&&ce.length>2?` 等 ${ce.length} 種`:'');const str=UI.units.reduce((a,u)=>a+u.str,0)/n,org=UI.units.reduce((a,u)=>a+u.org,0)/n;
  el.innerHTML=`<div class="selinfo">${flagHTML(S.player)}<b>已選取 ${n} 個師團</b>${(L=>L.length?`<span class="small" style="color:#e0c070">${L.length===1?esc(cvTxt(L[0])):`${L.length} 個師改編中(最快剩 ${Math.min(...L.map(u=>Math.ceil(u.cv.d/(1+(mods(N_(u.tag)).trainSpd||0)))))} 天)`}</span>`:'')(UI.units.filter(u=>u.cv))}<span class="small selc" title="${esc(comp)}">${comp}</span>${S.exp?genSelHTML(UI.units):''}${(us=>{if(!us.length)return '';if(us.length===1){const x=ayTxt(us[0]);return x?`<span class="small" style="color:#e8a07a">${x}</span>`:''}const[h,w]=aySum(UI.units);return `<span class="small" style="color:#e8a07a" title="缺火砲的師,砲兵營發揮不了全部戰力,主要是進攻變弱。有補給、庫存有火砲時會自動補上。按「逐一挑選」看每個師差多少">${us.length} 個師缺火砲(合計 ${fmt(Math.floor(h))}/${fmt(Math.ceil(w))} 門)</span>`})(UI.units.filter(u=>ayTxt(u)))}${n===1&&UI.units[0].mv&&UI.units[0].mv.length?`<span class="small mut selg" title="這個師最近 3 次調動是誰下的命令、為什麼">最近調動:${esc(UI.units[0].mv.map(mvText).join(';'))}</span>`:''}<span class="selb"><span class="small mut">兵力</span>${bar(str)}<span class="small mut">組織</span>${bar(org,'y')}</span></div><button class="sm" data-act="moveto">移動到…</button><button class="sm" data-act="stop">停止</button>${(()=>{const mine=UI.units.filter(u=>u.tag===S.player);if(!mine.length)return'';const g=mine.every(u=>u.gar),q=mine.every(u=>u.put),op=UI.stayM==='sel';return`<button class="sm${g||q||op?' pri':''}" data-act="staym" data-k="sel" aria-expanded="${op}">${g?'駐守中':q?'停在原地':'不要動'} ${op?'▴':'▾'}</button>${op?stayHTML(N_(S.player),'sel'):''}`})()}<button class="sm ghost" data-act="selloc" title="把地圖移到選取的師團">定位</button><button class="sm ghost" data-act="desel">取消選取</button><button class="sm ghost" data-act="selmore" style="${tw('收起 ▴','更多 ▾')}" aria-expanded="${!!UI.selMore}">${UI.selMore?'收起 ▴':'更多 ▾'}</button>${has(N_(S.player),'para1')&&inf?`<button class="sm${UI.para?' pri':''}" data-act="para" title="每個師要 ${PARA_TR} 架運輸機,而且要先放在目的地的空域(在「空軍」頁分配);那個空域的制空權要 50% 以上。">空降</button>`:''}${(()=>{const m=UI.units.filter(u=>u.man&&!u.cv&&u.tag===S.player).length;return m?`<span class="small" title="這些師團是你手動下令的,所屬集團軍不會調動它們,直到你按「交還集團軍」。">手動指揮中 ${m} 師</span><button class="sm" data-act="unman">交還集團軍</button>`:''})()}${selFreeHTML()}${selKeepHTML()}${UI.selMore?selSplitHTML()+selJoinHTML()+(UI.units.some(u=>u.tag===S.player)?`<div style="flex-basis:100%;display:flex;gap:6px"><button class="sm ghost" data-act="disband" title="人力與裝備按目前兵力退回,動員率跟著下降。交戰中、沒有補給、緊鄰敵軍或在海上的師不能解散">解散師團…</button>${S.exp&&cvOn()?(w=>`<button class="sm ghost" data-act="cvt" ${w?'disabled':''} title="${w?esc(w):'把選取的師換成另一個編制:只補差額,舊裝備退回,師名和集團軍不變'}">改編…</button>${w?`<span class="small mut" style="align-self:center">不能改編:${esc(w)}</span>`:''}`)(cvNo(N_(S.player),UI.units.filter(u=>u.tag===S.player))):''}${UI.units.some(u=>u.cv)?`<button class="sm ghost" data-act="cvx" title="補過的裝備退回倉庫,天數不保留">取消改編</button>`:''}</div>`:'')+readyHTML(UI.units)+'<div class="hint">':'<div class="hint" hidden>'}${UI.para?'空降模式:右鍵點 '+(has(N_(S.player),'para2')?1000:700)+' 公里內的省份(該空域制空權要 50% 以上;每師要 '+PARA_TR+' 架運輸機,損失 '+PARA_LOSS+' 架,其餘 '+PARA_BUSY+' 天後才能再出動;同一個師 '+PARA_REST+' 天內不能再跳)。滑鼠移到省份上會先顯示勝算。':'右鍵點省份:移動或進攻(下令後自動取消選取;按住 Shift 再右鍵可保留選取)。'}目的地無法走陸路時,會自動從沿海經海路運輸或登陸。</div>`;el.hidden=false}
// 艦隊所在海域的敵我戰力(海戰進行中時標示),讓玩家判斷要不要撤退
function fleetEnemyHTML(f){let en=0,ns=0,mine=0;const who=new Set();for(const g of S.fleets){if(g.z!==f.z)continue;if(atWar(f.tag,g.tag)){en+=navStr(g);ns+=SHIP_KEYS.reduce((a,k)=>a+g.ships[k],0);who.add(nm(g.tag))}else if(g.tag===f.tag||allied(f.tag,g.tag))mine+=navStr(g)}
  if(!ns)return'';const fight=S.navB&&S.navB[f.z]&&S.navB[f.z].seen===S.day;
  return `<span class="small" style="color:${en>mine?'#e08070':'#e0c070'}" title="同一海域所有敵方艦艇的戰力(依目前的艦艇數量計算)">${fight?'交戰中 · ':''}敵方(${esc([...who].join('、'))})${ns} 艘,戰力 ${Math.round(en)};我方與盟軍 ${Math.round(mine)}</span>`}
// 編入集團軍:把選取的師團編入現有的集團軍(還有空位的,離選取部隊近的在前),或組成新集團軍
/* 正在當集團軍將領的元帥(例如英國開局的戈特、亞歷山大):可以直接調去當元帥 */
function marSwap(N,A){return(N.armies||[]).filter(B=>B!==A&&B.gen!=null).map(B=>[B,gensOf(N.tag).find(x=>x.id===B.gen)]).filter(([B,x])=>x&&x.mar&&(!S.exp||p2GenUsable(x)))}
function selJoinHTML(){const N=N_(S.player);const us=UI.units.filter(u=>u.tag===S.player&&!u.sea);if(!us.length)return '';const p0=us[0].p;
  const L=(N.armies||[]).map(A=>{const xs=armyUnits(N,A);return{A,n:xs.length,d:xs.length?Math.min(...xs.slice(0,20).map(u=>km(u.p,p0))):1e9}}).filter(o=>o.n<ARMY_MAX&&!us.every(u=>u.army===o.A.id)).sort((a,b)=>a.d-b.d);/* 全部列出,近的在前(原本只列 6 個) */const full=(N.armies||[]).filter(A=>armyUnits(N,A).length>=ARMY_MAX);
  let h='<div style="flex-basis:100%;display:flex;gap:6px;flex-wrap:wrap;align-items:center;max-height:96px;overflow-y:auto"><span class="small mut">編入集團軍:</span>';
  for(const o of L)h+=`<button class="sm" data-act="joinarmy" data-k="${o.A.id}" title="編入後由這個集團軍指揮(前線、進攻目標、將領加成);目前 ${o.n}/${ARMY_MAX} 師">${esc(o.A.n)}(${o.n}/${ARMY_MAX})</button>`;
  return h+`<button class="sm" data-act="mkarmy">組成新集團軍</button>${full.length?`<span class="small mut">已滿:${esc(full.map(A=>A.n).join('、'))}</span>`:''}</div>`}
/* 選取的師有的已經有命令(正在移動或進攻)、有的沒有:可以只留沒有命令的,第二道命令不會改掉第一道 */
const hasOrd=u=>!u.sea&&(u.path.length>0||u.att!=null);
function selFreeHTML(){const m=UI.units.filter(u=>u.tag===S.player&&!u.sea),o=m.filter(hasOrd);if(!o.length||o.length===m.length)return '';const c={};for(const u of o){const t=unitOrder(u);c[t]=(c[t]||0)+1}const e=Object.entries(c).sort((a,b)=>b[1]-a[1]);
  return `<div style="flex-basis:100%;display:flex;gap:6px;flex-wrap:wrap;align-items:center"><span class="small mut">其中 ${o.length} 師已經有命令(${esc(e.slice(0,2).map(([t,n])=>`${t} ${n} 師`).join('、'))}${e.length>2?' 等':''}),現在下令會一起改。</span><button class="sm" data-act="selfree" title="把已經在移動或進攻的師移出選取,它們照原本的命令走">只留沒有命令的(${m.length-o.length})</button></div>`}
/* 留下守軍:選取的師把某些省份的我軍全部帶走時,每個省份各留 n 師在原地、移出選取,其餘照樣下令 */
function selKeepProv(){const m={};for(const u of UI.units)if(u.tag===S.player&&!u.sea)(m[u.p]=m[u.p]||[]).push(u);
  return Object.entries(m).filter(([p,l])=>l.length>1&&friendly(S.player,+p)&&(S.at[p]||[]).filter(u=>u.tag===S.player&&!u.sea).length===l.length).map(([p,l])=>({p:+p,l,al:(S.at[p]||[]).filter(u=>!u.sea&&u.tag!==S.player&&allied(S.player,u.tag)).length}))}
function selKeepHTML(){if(!N_(S.player).war.length)return '';const L=selKeepProv();if(!L.length)return '';
  const t=L.slice(0,3).map(x=>`${pname(x.p)} ${x.l.length} 師${x.al?`(已有盟軍 ${x.al} 師)`:''}`).join('、')+(L.length>3?` 等 ${L.length} 處`:'');
  return `<div style="flex-basis:100%;display:flex;gap:6px;flex-wrap:wrap;align-items:center" title="每個省份各留下這麼多師,移出選取;其餘的師再下令出發。優先留步兵,再留組織度和兵力較低的。留下的師仍屬於原本的集團軍,想固定留守請另外按「不要動」"><span class="small mut">全部被選取:${esc(t)}。留下守軍,其餘出發:</span><button class="sm" data-act="selkeep" data-k="1">${L.length>1?'每處':''}留 1 師</button><button class="sm" data-act="selkeep" data-k="3">${L.length>1?'每處':''}留 3 師</button><input id="selkeepn" type="number" min="1" step="1" placeholder="自訂" style="width:58px"><button class="sm" data-act="selkeep" data-k="">留下</button></div>`}
function selKeepDo(n){const L=selKeepProv(),out=new Set();const o=[];
  for(const x of L){const busy=u=>u.att!=null||u.path.length?1:0;const s=x.l.slice().sort((a,b)=>(b.gar?1:0)-(a.gar?1:0)||(a.type==='inf'?0:1)-(b.type==='inf'?0:1)||busy(a)-busy(b)||(a.org+a.str)-(b.org+b.str)||a.id-b.id).slice(0,n);
    for(const u of s){out.add(u);if(busy(u)){u.path=[];u.att=null}}o.push(`${pname(x.p)} ${s.length} 師${s.length===x.l.length?'(全部)':''}`)}
  if(!out.size)return;UI.units=UI.units.filter(u=>!out.has(u));toast(`留下守軍:${o.slice(0,4).join('、')}${o.length>4?' 等':''}。${UI.units.length?`其餘 ${UI.units.length} 個師仍在選取中,可以下令出發。`:'沒有剩下可以出發的師。'}`,UI.units.length?'good':'warn');UI.dirty=true;renderSel()}
// 拆開選取:依兵種篩選、分成兩半、逐一移除
function selSplitHTML(){const us=UI.units;if(us.length<2)return '';const cc={};for(const u of us){const c=ucat(u);cc[c]=(cc[c]||0)+1}
  const CN={步:'步兵',摩:'摩托化',裝:'裝甲'};let h='<div style="flex-basis:100%;display:flex;gap:6px;flex-wrap:wrap;align-items:center"><span class="small mut">拆開:</span>';
  if(Object.keys(cc).length>1)for(const c of CAT_ORD.split('').reverse())if(cc[c])h+=`<button class="sm" data-act="selcat" data-k="${c}" title="依兵種大類:${CN[c]}類的所有範本(含守備師)">只留${CN[c]}類(${cc[c]})</button>`;
  {const tc={};for(const u of us){const t=UT(u).n;tc[t]=(tc[t]||0)+1}const te=Object.entries(tc);if(te.length>1)for(const[t,c]of te.sort((a,b)=>b[1]-a[1]))h+=`<button class="sm" data-act="seltpl" data-k="${esc(t)}" title="依範本:只留「${esc(t)}」這一種編制">只留範本「${esc(t)}」(${c})</button>`}
  {const N=N_(S.player);const own=k=>{if(k.gar)return'g';return k.army!=null&&(N.armies||[]).some(a=>a.id===k.army)?'a'+k.army:'n'};const ac={};for(const u of us)if(u.tag===S.player){const x=own(u);ac[x]=(ac[x]||0)+1}const ae=Object.entries(ac);
    if(ae.length>1){if(ac.g)h+=`<button class="sm" data-act="selnogar" title="把駐守部隊移出選取,只留機動部隊">只留非駐守(${us.length-ac.g})</button>`;
      for(const[x,c]of ae.sort((a,b)=>b[1]-a[1])){if(x==='g')continue;const A=x[0]==='a'&&(N.armies||[]).find(a=>a.id===+x.slice(1));h+=`<button class="sm" data-act="selown" data-k="${x}">只留${esc(A?A.n:'未編入集團軍')}(${c})</button>`}}}
  h+=`<button class="sm" data-act="selhalf">分成兩半(留 ${Math.ceil(us.length/2)})</button><button class="sm${UI.selList?' pri':''}" data-act="sellist" style="${tw('收起清單','逐一挑選')}">${UI.selList?'收起清單':'逐一挑選'}</button></div>`;
  if(UI.selList){h+='<div style="flex-basis:100%;max-height:180px;overflow:auto;border-top:1px solid #3a4234">';
    us.forEach((u,i)=>{h+=`<div class="row" style="padding:2px 0"><span class="grow small">${esc(UT(u).n)}${u.elite?` <span class="tag" title="精銳師:攻防 +15%">${esc(u.nm||'精銳')} 攻防+15%</span>`:''} · ${esc(pname(u.p))} · ${u.gar?'<span style="color:#8fb0e0">駐守</span>':esc(((N_(S.player).armies||[]).find(a=>a.id===u.army)||{}).n||'未編入集團軍')} · <span style="color:#c8b88a"${u.mv&&u.mv.length?` title="最近調動:${esc(u.mv.map(mvText).join('\n'))}"`:''}>${esc(u.cv?cvTxt(u):unitOrder(u))}</span>${u.mv&&u.mv.length?`<br><span class="mut">${esc(mvText(u.mv[u.mv.length-1]))}</span>`:''}</span><span class="small mut">兵力 ${pct(u.str)} · 組織 ${pct(u.org)}${(x=>x?`<br><span style="color:#e8a07a">${x}</span>`:'')(ayTxt(u))}</span><button class="sm ghost" data-act="seldrop" data-i="${i}" aria-label="移出選取">✕</button></div>`});h+='</div>'}
  return h}
// 戰鬥資訊:雙方兵力、組織、優勢與各項因素(數值取自今天的戰鬥結算)
function lastBattle(p,at){const L=S.btLog||[];for(let i=L.length-1;i>=0;i--)if(L[i].E===p&&(!at||L[i].at===at||allied(L[i].at,at)))return L[i];return null}
function walkInHTML(p){const w=walkIn(p);return w?`<div class="battle"><b>正在進佔</b><div class="small">這裡目前沒有守軍,${w.n} 個師正在走進去,最快還要約 ${w.left} 天。敵軍回防就會變成進攻。</div></div>`:''}
function lastBattleHTML(p){const r=lastBattle(p);if(!r)return '';return `<div class="battle"><b>上次在此的戰鬥</b><div class="small">${btHTML(r)}</div></div>`}
/* 戰報:先寫結果和主因,按「詳細」才展開全部數字;舊存檔的戰報沒有主因,照舊整段顯示 */
/* 因為空軍輸掉的戰鬥:附一個按鈕直接打開那個空域 */
function airBtn(p){return p>=0&&PAZ[p]>=0?` <button class="sm" data-act="airgo" data-k="${p}" title="打開空軍頁,查看${esc(AZ[PAZ[p]].name)}空域">看空軍</button>`:''}
function btAirLost(r){const me=S.player,mine=t=>t===me||allied(me,t);return /空軍佔優|敵方制空權/.test((r.cs||'')+(r.cs?'':r.top||''))&&(r.won?mine(r.dt):mine(r.at))}
function logAir(m){const x=/進攻(.+?)失敗。.*空軍佔優/.exec(m);if(!x)return'';const p=placeRx().M.get(x[1]);return p==null?'':airBtn(+p)}
function btHTML(r){const ab=btAirLost(r)?airBtn(r.E):'';if(!r.cs)return esc(btLine(r))+ab;const k=r.d0+'|'+r.E+'|'+r.at,on=UI.btDet===k;return `${esc(btHead(r))} <button class="sm ghost" data-act="btdet" data-k="${esc(k)}">${on?'收起':'詳細'}</button>${ab}${on?`<div class="mut">${esc(btLine(r))}</div>`:''}`}
/* 我軍從哪些省份進攻這一省 */
function btDirs(p){const m={};for(const u of S.units)if(u.tag===S.player&&!u.sea&&!u.dead&&u.att===p)m[u.p]=(m[u.p]||0)+1;return Object.entries(m).map(([q,n])=>[+q,n]).sort((a,b)=>b[1]-a[1])}
/* 停下從 q 進攻 p 的我軍。和「停在原地」同一種狀態:還在集團軍裡,不會隔天又自己打過去 */
function btOff(p,q){let n=0;for(const u of S.units)if(u.tag===S.player&&!u.sea&&!u.dead&&u.att===p&&u.p===q){if(u.spA!=null)spoFree(N_(S.player),u,true);if(u.og!=null){u.og=null;u.ogk=null}u.gar=false;if(u.kp!=null)delete u.kp;delete u.ck;u.put=1;u.man=true;u.manK='put';u.manAtk=null;u.mDst=null;u.path=[];u.att=null;n++}return n}
function btDirHTML(p){const L=btDirs(p);return L.length<2?'':`<div class="small" style="margin-top:4px">我軍的進攻方向</div>${L.map(([q,n])=>`<div class="row small"><span class="grow">${esc(pname(q))} ${n} 師</span><button class="sm ghost" data-act="btoff" data-k="${q}" data-v="${p}">只停這一路</button></div>`).join('')}`}
function battleHTML(p){const b=(S.battles||[]).find(x=>x.E===p);if(!b)return '';
  {const c=S.prov[p].c;if(c===b.at||withus(b.at,c))return !BT.has(p)&&lastBattle(p,b.at)?'':`<div class="battle"><b>戰鬥結束</b><div class="small">${esc(nm(b.at))}的進攻成功,${esc(pname(p))}今天已經攻下。</div></div>`}
  // 參戰部隊取自戰鬥結算時的名單(結算後組織過低的攻方會停止進攻,不能再用「正在進攻」篩選)
  const A=(b.us||[]).filter(u=>!u.dead),D=(b.ds||[]).filter(d=>!d.dead&&d.p===p);const stopped=!A.some(u=>u.att===p);
  const avg=(l,f)=>l.length?l.reduce((s,u)=>s+f(u),0)/l.length:0;
  const side=(l,t,n,nAll,def)=>def&&!l.length?`${flagHTML(t,'s')} 守方已撤退`:`${[...new Set(l.map(u=>u.tag))].map(x=>flagHTML(x,'s')).join('')||flagHTML(t,'s')} ${n} 師上場${nAll>n?(def?`、${nAll-n} 師在後面輪替(不恢復組織度,承受四分之一壓力)`:`、${nAll-n} 師超出寬度(排隊造成縱深壓力)`):''} · 兵力 ${pct(avg(l,u=>u.str))} · 組織 ${pct(avg(l,u=>u.org))}`;
  const me=S.player&&(b.at===S.player||allied(S.player,b.at))?'a':S.player&&(b.dt===S.player||allied(S.player,b.dt))?'d':'';
  const adv=me==='d'?1/b.r:b.r;const col=!me?'':adv>1.1?'color:#8fcf6f':adv<.9?'color:#e8866a':'color:#e6c070';
  const lossD=.055*Math.min(6,b.r),lossA=.055*Math.min(6,1/b.r);
  const dDays=lossD>0?avg(D,u=>u.org/strOrg(u))/lossD:99,aDays=lossA>0?avg(A,u=>u.org/strOrg(u))/lossA:99;const dd=x=>x<1?'不到 1 天':`約 ${Math.ceil(x)} 天`;
  const f=battleFactors(b,A,D);const rfT=(()=>{const t=BT.get(p);return t&&t.at===b.at&&(t.rd!=null&&S.day-t.rd<=7||S.day-t.d0>=3&&t.d.size>t.nD0)})();/* 開打後才加入的守軍師數 */
  return `<div class="battle"><b>戰鬥進行中</b>
  <div class="kv"><span>攻方</span><span>${side(A,b.at,b.nA,b.nAall)}</span><span>守方</span><span>${side(D,b.dt,b.nD,b.nDall,1)}</span>
  ${b.wA&&b.wD?`<span>寬度</span><span>攻方 ${b.wA}${b.dirs>1?`(${b.dirs} 個方向夾擊;${window.CAPT==='oldwidth'?'每多一個方向 +50%,最多 2 倍':'每多一個方向 +35%,最多 1.75 倍'})`:''} : 守方 ${b.wD}${b.wA>b.wD?`<span style="color:#e0c070"> · 攻方可上場的師約為守方的 ${(b.wA/b.wD).toFixed(1)} 倍</span>`:''}</span>`:''}
  <span>戰力</span><span>攻 ${Math.round(b.ap)} : 守 ${Math.round(b.dp)}</span>
  <span>優勢</span><span style="${col}">${b.r>=1?'攻方':'守方'} ${(b.r>=1?b.r:1/b.r).toFixed(2)} 倍${me?(adv>1.1?'(我方佔優)':adv<.9?'(我方劣勢)':'(勢均力敵)'):''}</span>
  <span>預估</span><span>${stopped?'攻方組織耗盡,攻勢已停頓':!D.length?'守方已撤退':dDays<=aDays?`守方${dd(dDays)}後組織崩潰撤退${rfT?'(守軍持續增援中,實際會更久)':'(只算現在場上的師,沒算趕來的援軍)'}`:`攻方${dd(aDays)}後攻勢停頓`}</span></div>
  ${(()=>{const n=[];if(S.exp&&!stopped&&D.length&&dDays<=aDays){const oa=avg(A,u=>u.org-lossA*dDays*strOrg(u));if(oa<.3)n.push(`預計守軍撤退時,攻方組織度只剩約 ${pct(Math.max(0,oa))},低於 30% 的師無法立即追擊佔領(追擊需要 30% 以上,並再消耗 20%),要等休整或後續部隊跟上`)}
    {const w=(l,t)=>{const k=l.filter(u=>strOrg(u)>1).length;if(k&&!stopped)n.push(`${t}有 ${k} 個師兵力低於 50%,組織度掉得更快(兵力 30% 時 2 倍,10% 以下 3 倍)`)};w(D,'守方');w(A,'攻方')}
    if(!stopped){const r=btInSum(p),w=(k,t)=>k?`${t}補進 ${k} 個師`:'',x=[w(r.d,'守方'),w(r.a,'攻方')].filter(Boolean);if(x.length&&r.n>0)n.push(`過去 ${r.n} 天${x.join('、')}${r.d&&dDays<=aDays?'。預估天數沒有把之後的援軍算進去':''}`)}
    /* 援軍進城會少多少組織度 */if(!stopped&&D.length&&typeof siegeK==='function'){const k=siegeK(b.dt,p);if(k<1)n.push(`攻方有 ${b.r.toFixed(1)} 倍優勢:現在進城的援軍,組織度只剩約 ${Math.max(1,Math.round(k*100))}%`)}
    /* 守軍換班:攻方有裝甲師、守軍被壓著打時較難換(ai.js drFree) */if(S.exp&&!stopped&&D.length&&typeof drFree==='function'){const k=drFree(p);if(k<.995){const w=[drArm(p)<.995?'攻方裝甲部隊壓著':'',drPress(p)<.995?'守軍被壓著打':''].filter(Boolean).join('、');n.push(`${w},${k<=.005?'來不及換班':`較難換班(同時接班的師約為平常的 ${Math.round(k*100)}%)`}`)}}
    if(me==='d'&&b.dirs>1&&b.wA>b.wD)n.push(`敵軍從 ${b.dirs} 個方向進攻,攻方戰場寬度增加 ${Math.round((b.wA/b.wD-1)*100)}%,守方寬度不變:後面的守軍再多也上不了場。奪回或守住側翼的省份(減少進攻方向),比再往這一省加兵有效`);
    if(me==='a'&&!stopped&&b.r<.35)n.push('戰力比過低,繼續進攻只會耗損組織度與兵力。集團軍自己發動的進攻會自動停止;手動下令的進攻請自行撤回');
    return n.length?`<div class="small" style="margin-top:4px;color:#e0c070">${n.map(esc).join('<br>')}</div>`:''})()}
  ${f.length?`<div class="small mut" style="margin-top:4px">${f.map(esc).join('<br>')}</div>`:''}${(()=>{const L=lastBattle(p,b.at);if(!L)return'';const r=L.r,c=b.r;const d=c-r;return `<div class="small" style="margin-top:4px;color:#e0c070">上次在此(${dateOf(L.d0).y}/${dateOf(L.d0).m}):攻防比 ${r} → 這次 ${c.toFixed(2)}(${d>=0?'+':''}${d.toFixed(2)})。上次${L.won?(L.why==='守方撤退'?'擊退守軍(尚未佔領)':'攻下'):'停頓原因:'+esc(L.why)}${L.f.length?';當時因素:'+L.f.map(esc).join('、'):''}</div>`})()}${btDirHTML(p)}</div>`}
// 決議列表(實驗模式):可執行的亮起,不能執行的灰掉並寫原因
// 決議預覽:把效果換算成「目前 → 執行後」的具體數字
// 互斥:選了 f 之後新增無法選擇的國策(互斥的國策,以及只能經由它們到達的後續國策)
// 永久鎖定的國策:被已完成(或進行中)的國策互斥,或前置國策本身已永久鎖定(走了另一條路線就再也拿不到)
function focusPermLock(N,L,doneOnly){const F=N.focus||{done:[]};const taken=new Set(F.done);if(F.cur&&!doneOnly)taken.add(F.cur);const by={};for(const f of L)by[f[0]]=f;const memo={};
  const pl=id=>{if(memo[id]!=null)return memo[id];memo[id]=false;const f=by[id];if(!f||taken.has(id))return false;
    let r=f[6].some(x=>taken.has(x))||L.some(g=>taken.has(g[0])&&g[6].includes(id));
    if(!r)r=f[5].some(q=>Array.isArray(q)?q.length&&q.every(x=>pl(x)):pl(q));return memo[id]=r};
  const out=new Set();for(const f of L)if(pl(f[0]))out.add(f[0]);return out}
function focusBlocked(N,L,E){const F=N.focus||{done:[]};const done=new Set(F.done);if(F.cur)done.add(F.cur);const bl=new Set(E);for(const g of L)if(!done.has(g[0])&&g[6].some(x=>done.has(x)))bl.add(g[0]);
  for(let ch=true;ch;){ch=false;for(const g of L){if(done.has(g[0])||bl.has(g[0]))continue;if(g[5].some(r=>Array.isArray(r)?r.every(x=>bl.has(x)):bl.has(r))){bl.add(g[0]);ch=true}}}return bl}
// 路線:只能經由 id 到達的後續國策(id 本身不算)
function focusRoute(N,L,id){const b0=focusBlocked(N,L,[]),b1=focusBlocked(N,L,[id]);return L.filter(g=>g[0]!==id&&b1.has(g[0])&&!b0.has(g[0]))}
// 路線比較:互斥的每個選項各列一欄,寫出選項本身和只能經由它到達的後續國策
function focusRouteHTML(N,L,f){const F=N.focus||{done:[]};const opts=[f[0],...f[6]].filter(x=>!F.done.includes(x)&&F.cur!==x).map(x=>L.find(g=>g[0]===x)).filter(Boolean);
  const cut=t=>{t=String(t||'');return t.length>70?t.slice(0,68)+'…':t};
  const col=g=>{const r=focusRoute(N,L,g[0]),days=[g,...r].reduce((a,x)=>a+focusDays(x,N),0);const me=g[0]===f[0];
    return `<div style="flex:1 1 0;min-width:200px;border:1px solid ${me?'#a7d38c':'#5a6450'};border-radius:6px;padding:8px 10px;background:${me?'#232b1e':'#1a1e17'}"><div style="font-weight:700;margin-bottom:2px">${me?'▶ ':''}${esc(g[1])}</div><div class="small mut" style="margin-bottom:6px">${esc(g[2])}</div><div class="small" style="color:#d9b36c;margin-bottom:4px">${r.length?`之後只有這條路才有的國策:${r.length} 項(連同本項共約 ${days} 天)`:'沒有專屬的後續國策'}</div>${r.map(x=>`<div class="small" style="margin:3px 0" title="${esc(x[2])}">· <b>${esc(x[1])}</b><span class="mut"> ${esc(cut(x[2]))}</span></div>`).join('')}${(()=>{const nd=typeof FOCUS2NEED!=='undefined'&&FOCUS2NEED[S.player];if(!nd)return'';const s2=new Set();for(const x of[g,...r])for(const y of nd[x[0]]||[])s2.add(y);return s2.size?`<div class="small" style="color:#9fc3e0;margin-top:6px">中後期的「${esc([...s2].join('」「'))}」需要這條路線上的國策</div>`:''})()}</div>`};
  return `<div style="display:flex;gap:10px;flex-wrap:wrap;margin:0 0 14px">${opts.map(col).join('')}</div>`}
function focusLockOut(N,L,f){const F=N.focus||{done:[]};const done=new Set(F.done);if(F.cur)done.add(F.cur);
  const blocked=E=>focusBlocked(N,L,E);
  const E=new Set(f[6].filter(x=>!done.has(x)));for(const g of L)if(g[6].includes(f[0])&&!done.has(g[0]))E.add(g[0]);E.delete(f[0]);
  if(!E.size)return[];const before=blocked([]),after=blocked([...E]);
  return L.filter(g=>g[0]!==f[0]&&after.has(g[0])&&!before.has(g[0]))}
// 科技卡片說明:研究天數拆開寫(和 techCost 同一套算法,只用來顯示)
function techCostText(N,id){const t=TECH[id];const y=dateOf(S.day).y;const ahead=Math.max(0,t.y-y);const k=S.exp&&!(window.T_OFF&&T_OFF.ahead)?1:.5;
  const p=[`基本 90 天`];if(ahead)p.push(`提前 ${ahead} 年 +${Math.round(90*k*ahead)} 天`);if(!N.major)p.push('非大國 ×1.1');const rb=N.rboost&&N.rboost[t.l];if(rb&&rb!==1)p.push(`國策 ×${+rb.toFixed(2)}`);
  return p.length>1?'天數:'+p.join(' · '):''}
// 這項科技會影響我方目前多少個師(只算描述寫得出對象的陸軍科技)
const TECH_AFF={inf1:['eq','inf','用步兵裝備的師'],inf2:['eq','inf','用步兵裝備的師'],inf3:['eq','inf','用步兵裝備的師'],inf4:['eq','inf','用步兵裝備的師'],iat:['b','inf','有步兵營的師'],
  art2:['b','art','有砲兵營的師'],art3:['b','art','有砲兵營的師'],fp1:['b','art','有砲兵營的師'],at2:['b','at|td','有反戰車或戰車殲擊營的師'],at3:['b','at|td','有反戰車或戰車殲擊營的師'],
  mech2:['b','mech','有機械化步兵營的師'],arm1b:['b','arm','有輕坦營的師'],arm2b:['b','marm','有中坦營的師'],arm4:['b','marm','有中坦營的師'],arm3b:['b','harm','有重坦營的師'],mtn1:['all',0,'所有師(在山地、丘陵作戰時)']};
function techAffect(N,id){const t=TECH[id];if(!t||!['inf','arm','doc'].includes(t.l))return'';let r=TECH_AFF[id];
  if(!r){const d=t.d||'';r=/陸軍所有師團|陸軍組織恢復|進攻時組織度/.test(d)?['all',0,'所有師']:/步兵類師團/.test(d)?['cat','inf','步兵類師']:/裝甲類師團/.test(d)?['cat','arm','裝甲類師']:null}
  if(!r)return'';const us=S.units.filter(u=>u.tag===N.tag);
  const ok=u=>{if(r[0]==='all')return true;if(r[0]==='cat')return u.type===r[1];const T=tplOf(N,u.tp);if(r[0]==='b')return r[1].split('|').some(k=>T.b[k]>0);const st=tplStats(N,u.tp);return st.eq&&st.eq[r[1]]>0};
  const n=us.filter(ok).length;return `影響${r[2]}:目前 ${n} 個${n&&n<us.length?`(全軍 ${us.length} 個)`:''}`}
function decPreview(N,D,t){const o=[];const P_=v=>Math.round(v*100)+'%';let pp=(N.pp||0)-(decCost(N,D,t));
  const mp=moraleParts(N);const sm=a=>a.reduce((x,y)=>x+y[1],0);
  for(const[k,...a]of decFx(D,t)){
    if(k==='pp')pp=Math.min(999,pp+a[0]);
    else if(k==='stab'){const v=clamp((N.stab||0)+a[0],0,1);o.push(`穩定度 ${P_(N.stab||0)} → ${P_(v)}(目標值 ${P_(clamp(sm(mp.ts),0,1))},之後會慢慢回到目標值)`)}
    else if(k==='ws'){const v=clamp((N.ws||0)+a[0],0,1);o.push(`戰爭支持 ${P_(N.ws||0)} → ${P_(v)}(目標值 ${P_(clamp(sm(mp.tw),.02,1))},之後會慢慢回到目標值)`)}
    else if(k==='mp')o.push(`人力 ${fmtK(N.mp)} → ${fmtK(N.mp+a[0])}`);
    else if(k==='stock'&&EQ[a[0]])o.push(`${EQ[a[0]].n} ${fmt(N.stock[a[0]]||0)} → ${fmt((N.stock[a[0]]||0)+a[1])}`);
    else if(k==='spiritLv'){const s=N.spirits&&N.spirits.find(x=>x.id===a[0]);if(s){const cur=spiritLvEff(s),base=+Math.max(0,(s.lv||1)+a[1]).toFixed(2),lv=+Math.max(0,cur+a[1]).toFixed(2);o.push(base<=0?`「${SPIRITS[a[0]].n}」移除(目前:${spiritEffectText(a[0],cur)})`:`「${SPIRITS[a[0]].n}」強度 ×${+cur.toFixed(2)} → ×${lv}(${spiritEffectText(a[0],lv)})`)}}
    else if(k==='unspirit'){const s=N.spirits&&N.spirits.find(x=>x.id===a[0]);if(s)o.push(`失去「${SPIRITS[a[0]].n}」的效果:${spiritEffectText(a[0],spiritLvEff(s))}`)}
    else if(k==='spirit'){const SD=SPIRITS[a[0]];if(!SD)continue;if(hasSpirit(N,a[0])){o.push(`已經有「${SD.n}」,${a[1]?`期限重設為 ${a[1]} 天`:'效果不疊加'}`);continue}
      const m=SD.m||{};if(m.stab){const t=clamp(sm(mp.ts),0,1);o.push(`穩定度目標值 ${P_(t)} → ${P_(clamp(t+m.stab,0,1))}(目前 ${P_(N.stab||0)},會慢慢往新目標移動)`)}
      if(m.ws){const t=clamp(sm(mp.tw),.02,1);o.push(`戰爭支持目標值 ${P_(t)} → ${P_(clamp(t+m.ws,.02,1))}`)}
      if(m.consumer){const c0=Math.max(0,consCiv(N));const c2=Math.max(0,Math.floor((N.cCiv*(.88-(mods(N).consumer||0)-m.consumer)-(N.tradeCiv||0)+(N.exportCiv||0))*stabMult(N)));const c1=typeof bwUse==='function'?c2-bwUse(N,c2):c2;o.push(`可用於建造的民用工廠 ${c0} → ${c1}`)}}}
  if(decCost(N,D,t)||pp!==(N.pp||0))o.unshift(`政治點數 ${Math.floor(N.pp||0)} → ${Math.floor(pp)}`);
  return o.join(';')}
function decisionsHTML(N){const L=decListUI(N);let h=`<h2 id="decH">決議</h2><p class="small mut">花政治點數執行的動作;國策會解鎖更多決議。目前政治點數 ${Math.floor(N.pp||0)}。</p>`;
  {const hid=Object.entries(DECISIONS).filter(([id,D])=>(N.decUnl||[]).includes(id)&&D.vis&&!condOK(D.vis,N)&&!(D.once&&(N.decDone||[]).some(k=>k===id||k.startsWith(id+':'))));
    if(hid.length)h+=`<div class="small mut" style="border:1px dashed #555;border-radius:6px;padding:4px 8px;margin:4px 0">已解鎖、但還不能出現的決議:${hid.map(([id,D])=>`<span style="opacity:.75"><b>${esc(typeof D.n==='function'?(()=>{try{return D.n('')}catch(e){return id}})():D.n)}</b>(出現條件:${esc(D.vis.t||'特定情況')})</span>`).join('、')}</div>`}
  if(!L.length)return h+'<p class="small mut">目前沒有可用的決議。</p>';
  const seenD=new Set();/* 同一個決議有多個對象時(例如邀請各地軍系),共同說明只在第一張卡顯示 */
  /* 對象超過 3 個的決議合併成一張卡,用下拉選單選對象 */
  const grp={};for(const x of L)if(x.D.targets&&!x.done)(grp[x.id]=grp[x.id]||[]).push(x.t);UI.decSel=UI.decSel||{};
  for(const{id,t,D,done,none}of L){
    if(none){let n0;try{n0=decName(D,'').replace(/[::]\s*$/,'')}catch(e){n0=id}h+=`<div class="row" style="align-items:flex-start;opacity:.6"><span class="grow"><b>${esc(n0)}</b> <span class="tag">${DEC_CAT[D.cat]||''}</span><div class="small mut">${esc(D.d||'')}</div><div class="small" style="color:#e8a07a">目前沒有可以選的對象:${esc(D.noT||'條件未達成。')}</div></span><button class="sm" disabled>${decBtn(N,D,'')}</button></div>`;continue}
    if(grp[id]&&grp[id].length>3){if(seenD.has(id))continue;seenD.add(id);const ts=grp[id];const okT=ts.filter(x=>decCheck(N,id,x).ok);let cur=ts.includes(UI.decSel[id])?UI.decSel[id]:((D.def&&okT.length?D.def(N,okT):okT[0])||ts[0]);const c=decCheck(N,id,cur);
      h+=`<div class="row" style="align-items:flex-start"><span class="grow"><b>${esc(decName(D,cur))}</b> <span class="tag">${DEC_CAT[D.cat]||''}</span><div class="small mut">${esc(D.d||'')}</div><div class="small">對象:<select data-decsel="${id}">${ts.map(x=>`<option value="${x}"${x===cur?' selected':''}>${esc((D.tn||nm)(x))}${decCheck(N,id,x).ok?'':'(不能執行)'}</option>`).join('')}</select>(共 ${ts.length} ${D.tu||'國'})</div>${(()=>{const v=D.note?D.note(cur,N):'';return v?`<div class="small" style="color:#e0c070">${D.tn?'':esc(nm(cur))+':'}${esc(v)}</div>`:''})()}<div class="small">效果:${esc(fxText(decFx(D,cur)))}${D.cd?` · 冷卻 ${decCdDays(N,D)} 天(每個對象分開計算)`:''}${D.once?' · 每個對象只能一次':''}</div>${(()=>{if(!c.ok)return '';const pv=decPreview(N,D,cur);return pv?`<div class="small" style="color:#9fc3e0">執行後:${esc(pv)}</div>`:''})()}${c.ok?'':`<div class="small" style="color:#e8a07a">${esc((D.tn||nm)(cur))}:${esc(c.why)}</div>`}</span><button class="sm${c.ok?' pri':''}" data-act="dec" data-k="${id}" data-t="${cur}" ${c.ok?'':'disabled'}>${decBtn(N,D,cur)}</button></div>`;continue}
    const c=decCheck(N,id,t);
    /* 冷卻中:只留一行,說明點開才看 */
    if(!done&&!c.ok&&/^冷卻中/.test(c.why||'')){seenD.add(id);h+=`<div class="row" style="align-items:flex-start"><span class="grow"><b>${esc(decName(D,t))}</b> <span class="small" style="color:#e8a07a">${esc(c.why)}</span>${xo('dec:'+id+':'+(t||''),'說明',`${esc(D.d||'')}<br>效果:${esc(fxText(decFx(D,t)))}${D.cd?` · 冷卻 ${decCdDays(N,D)} 天`:''}`)}</span><button class="sm" disabled>${decBtn(N,D,t)}</button></div>`;continue}
    const dTxt=seenD.has(id)?'(說明同上一張)':(D.d||'');seenD.add(id);
    h+=`<div class="row" style="align-items:flex-start"><span class="grow"><b>${esc(decName(D,t))}</b> <span class="tag">${DEC_CAT[D.cat]||''}</span><div class="small mut">${esc(dTxt)}</div>${(()=>{const v=D.note?D.note(t,N):'';return v?`<div class="small" style="color:#e0c070">${esc(v)}</div>`:''})()}<div class="small">效果:${esc(fxText(decFx(D,t)))}${D.cd?` · 冷卻 ${decCdDays(N,D)} 天`:''}${D.once?' · 只能一次':''}</div>${(()=>{if(!c.ok)return '';/* 不能執行(冷卻中、條件未達)時不顯示預覽,免得看起來可以按 */const pv=decPreview(N,D,t);return pv?`<div class="small" style="color:#9fc3e0">執行後:${esc(pv)}</div>`:''})()}${c.ok?'':`<div class="small" style="color:#e8a07a">${esc(c.why)}</div>`}</span><button class="sm${c.ok?' pri':''}" data-act="dec" data-k="${id}" data-t="${t||''}" ${c.ok&&!done?'':'disabled'}>${done?'已執行':decBtn(N,D,t)}</button></div>`}
  return h}
// 國家精神列表(實驗模式)
function spiritsHTML(N){const L=N.spirits||[];let h='<h2>國家精神</h2>';if(!L.length)return h+'<p class="small mut">目前沒有國家精神。</p>';
  for(const s of L){const D=SPIRITS[s.id];if(!D)continue;
    const lvE=+spiritEff(N,s).lv.toFixed(3);const rf=s.id==='chi_raw'&&refOn(N)?refInfo(N):null;const fx=rf?`<span style="color:${rf.atk||rf.def?'#e8866a':'#8fcf6f'}">${refNum([rf.atk,rf.def])}</span><br><span style="color:#e0c070">${esc(refTxt(N))}</span>`:Object.entries(D.m).map(([k,v])=>{const x=v*lvE;const t=spiritEffectText(s.id,lvE).split(',')[Object.keys(D.m).indexOf(k)];return `<span style="color:${spiritIsBad(k,x)?'#e8866a':'#8fcf6f'}">${esc(t)}</span>`}).join(' · ')||(D.txt?`<span style="color:#e0c070">${esc(D.txt)}</span>`:'');
    h+=`<div class="row" style="align-items:flex-start"><span class="grow"><b>${esc(D.n)}</b>${D.tagF?` <span class="tag">${esc(D.tagF(N,s))}</span>`:lvE!==1?` <span class="tag">強度 ×${lvE}${s.tmp&&s.tmp.length?'(暫時加重,逐漸消退)':''}${s.id==='purge'&&lvE<spiritLvEff(s)?'(培養出新指揮官後逐漸消退)':''}</span>`:''}${s.until?` <span class="small mut">剩 ${s.until-S.day} 天</span>`:''}<div class="small mut">${esc(D.dF&&D.dF(N)||D.d)}</div><div class="small">${fx}</div>${D.txtF?`<div class="small" style="color:#e0c070">${esc(D.txtF(N))}</div>`:''}${D.endTxt?`<div class="small mut">移除條件:${esc(D.endTxt)}</div>`:''}</span></div>`}
  return h}
// 城市的歷史紀錄:平常顯示最近 3 筆,按鈕展開全部
function cityHTML(p){const L=typeof cityLog==='function'?cityLog(p):[];if(!L.length)return'';const all=UI.pcAll===p,R=all?L:L.slice(-3);
  return `<div style="margin-top:8px"><div class="small mut">${esc(pname(p))}的經歷(換手 ${L.length} 次)</div><div style="max-height:180px;overflow:auto">${R.map(e=>`<div class="small"><span class="mut">${dstr(e.d)}</span> ${flagHTML(e.t,'s')} ${esc(e.s)}</div>`).join('')}</div>${L.length>3?`<div class="btns"><button class="sm" data-act="pcity">${all?'只看最近 3 筆':`看全部 ${L.length} 筆`}</button></div>`:''}</div>`}
function renderPinfo(){const el=$('pinfo');const p=UI.prov;if(p<0||!UI.started){el.hidden=true;return}const q=S.prov[p];
  const us=S.units.filter(u=>u.p===p&&!u.sea);const tags=[...new Set(us.map(u=>u.tag))];
  const sup=S.player&&S.sup&&S.sup[S.player]?(S.sup[S.player][p]?'有'+(x=>x?`<br><span class="small mut">${esc(x)}</span>`:'')(supFrom(S.player,p)):'無'+(x=>x?`<br><span class="small" style="color:#e8a07a">${esc(x)}</span>`:'')(supWhy(S.player,p)))+(x=>x?`<br><span class="small" style="color:#e8a07a">${x}</span>`:'')(pktTxt(S.player,p)):'—';
  el.innerHTML=`<h3><span>${esc(pname(p))}</span><button class="sm ghost" data-act="pclose" aria-label="關閉">✕</button></h3>
  <div class="kv"><span>擁有者</span><span>${flagHTML(q.o,'s')} ${esc(nm(q.o))}</span>${q.c!==q.o?`<span>控制者</span><span>${flagHTML(q.c,'s')} ${esc(nm(q.c))}</span>`:''}${q.adm&&q.adm.by===q.c&&q.o!==q.c?`<span>暫管</span><span>${dstr(admDue(q))}歸還${esc(nm(q.o))}</span>`:''}
  <span>地形</span><span>${TERRAIN[PT[p]].n}(防禦 ×${TERRAIN[PT[p]].def})${S.player&&isWinter(p,S.player)?' · 嚴冬':''}</span><span>勝利點</span><span>${PV[p]}${P[p].c.length?' · '+P[p].c.map(c=>esc(c[0])).join('、'):''}</span>
  ${hsHTML(q)}${(()=>{if(!S.exp||!(PV[p]>=3)||q.capD==null||!S.player||!friendly(S.player,p))return'';const h=hubStart(q,p);if(h===0)return'';/* 直接用補給的規則往後推算,不另外寫一份條件 */const wait=f=>{for(let n=1;n<=400;n++)if(f(hubStart({...q,capD:q.capD-n},p)))return n;return null};const n=wait(h<0?x=>x>=0:x=>x===0);const t=h<0?(n?`${n} 天後開始運作`:'還不能運作'):`修復中:目前從 ${h} 格起算${n?`,${n} 天後完全修好`:''}`;return `<span>補給中心</span><span>${t}</span>`})()}${(()=>{if(!S.exp)return'';const bs=NB[p].filter(y=>y<NL&&barrierAt(p,y));if(!bs.length)return'';return `<span>天險</span><span>${bs.map(y=>{const d=barrierAt(p,y);return `${d.n}(與${pname(y)}之間${d.k==='river'?',藍線':',褐色虛線'}):越過它進攻的一方攻擊力 ×${d.m}`}).join('<br>')}</span>`})()}<span>要塞</span><span>${q.fort?'等級 '+q.fort+'(防禦 +'+Math.round(q.fort*22)+'%,守軍組織度損失 −'+Math.round(q.fort*FORT_ORG*100)+'%)':'無'}</span><span>工業</span><span>民用 ${q.civ} · 軍工 ${q.mil} · 船塢 ${q.dock}(${q.civ+q.mil+q.dock}/${q.sl} 格)</span><span>沿海</span><span>${P[p].s.length?'是':'否'}</span><span>資源</span><span>${Object.keys(PR[p]).length?Object.entries(PR[p]).filter(([,v])=>v>=.1).map(([k,v])=>RES[k]+' '+v.toFixed(1)).join('、'):'無'}</span><span>天氣</span><span>${weather(p)?WX[weather(p)].n+'('+WX[weather(p)].d+')':'良好'}</span><span>空域</span><span>${esc(AZ[PAZ[p]].name)}${S.player?' · 制空權 '+Math.round(supProv(S.player,p)*100)+'%':''}${q.aa?' · 防空砲 '+q.aa+' 級':''}</span><span>我方補給</span><span>${sup}</span>${q.c!==S.player&&S.player&&atWar(S.player,q.c)&&(pktAge(q.c,p)>=0||seaFedTxt(q.c,p))?`<span>敵方補給</span><span>${pktAge(q.c,p)>=0?pktTxt(q.c,p):(([a,b])=>esc(a)+(b?`<br><span class="small mut">${esc(b)}</span>`:''))(seaFedTxt(q.c,p))}</span>`:''}
  ${(()=>{const l=shortLinks(p);return l.length?`<span>狹窄相鄰</span><span>${l.map(x=>esc(pname(x.to))).join('、')}<br><span class="small mut">只碰到一小段省界(地圖上的橘線),部隊照樣能通過、進攻、突圍</span></span>`:''})()}
  <span>部隊</span><span>${tags.length?tags.map(t=>`${flagHTML(t,'s')} ${us.filter(u=>u.tag===t).length}`).join(' '):'無'}${(()=>{const mine=us.filter(u=>u.tag===S.player);if(!mine.length)return'';const N=N_(S.player);const g={};
    for(const u of mine){const A=u.army!=null&&(N.armies||[]).find(a=>a.id===u.army);const k=u.gar?'守備部隊':A?A.n:'未編入集團軍';g[k]=(g[k]||0)+1}
    return `<br><span class="small mut">${Object.entries(g).map(([k,n])=>`${esc(k)} ${n} 師`).join('、')}</span>`})()}</span>${S.exp?(()=>{const c=provCap(p);const side=S.player&&(friendly(S.player,p)||us.some(u=>u.tag===S.player||withus(S.player,u.tag)))?S.player:q.c;const n=sideCount(side,p);return `<span>補給上限</span><span style="${n>c?'color:#e07a6a':''}">${c} 個師(${side===S.player?'我方陣營':esc(nm(side))+'陣營'}目前 ${n}${n>c?`,超出:組織度恢復 ×${Math.max(.7,c/n).toFixed(2)}`:''})</span>`})():''}</div>
  ${walkInHTML(p)}${battleHTML(p)||lastBattleHTML(p)}${skipHTML(p)}${cityHTML(p)}
  ${q.c!==S.player?`<div class="btns"><button class="sm" data-act="dipgo" data-k="${q.c}">外交:${esc(nm(q.c))}</button></div>`:''}${(()=>{if(!S.player||q.c!==S.player)return'';const w=weakAt(N_(S.player),p);return w?`<div class="small" style="color:#e8a07a;margin-top:6px">守軍不足:${esc(w.why)}</div><div class="btns"><button class="sm pri" data-act="reinf">派兵增援</button></div>`:''})()}`;el.hidden=false}


// ---------- 面板下令(不用右鍵):移動到…、派兵增援 ----------
// 移動到…:選取部隊或艦隊後,從清單選目的地;和地圖上按右鍵走同一套命令
// 地圖上沒有單獨省份的常見地名:搜尋時換成所在省份的城市
const PALIAS={'加萊':'敦克爾克','布洛涅':'敦克爾克','迪耶普':'勒哈佛爾','多佛':'倫敦','檀香山':'珍珠港','夏威夷':'珍珠港','烏蘭巴托':'庫倫'};
function movePicker(find){if(!S||!S.player||!N_(S.player)){toast('先選一個國家,再查看省份。','warn');return}const fl=!find&&UI.fleet&&S.fleets.includes(UI.fleet)?UI.fleet:null;const us=fl||find?[]:UI.units.filter(u=>S.units.includes(u));if(!find&&!fl&&!us.length)return;
  /* find:查看省份(不下命令),列出全部省份,依離首都的距離排序 */
  const pos=i=>i<NL?P[i]:SEA(i);const cap=N_(S.player).capital;const o=pos(find?(cap!=null?cap:0):fl?fl.z:us[0].p);const dist=i=>{const a=pos(i);return kmLL(o.lat,o.lon,a.lat,a.lon)};
  const ids=[];if(fl){for(let i=NL;i<RP.length;i++)if(SEA(i))ids.push(i)}else for(let i=0;i<NL;i++)ids.push(i);
  const near=ids.map(i=>[i,dist(i)]).sort((a,b)=>a[1]-b[1]);/* 一律列出全部省份(或海域),依距離排序;以前下令時只列最近 600 個,遠的地方(例如從羅馬找摩加迪休)找不到 */
  const map=new Map();const labs=[];for(const[i]of near){let l;if(fl)l=SEA(i).name;else{const c=S.prov[i].c;const ex=P[i].c.slice(1).map(x=>x[0]);l=pname(i)+(ex.length?`(${ex.join('、')})`:'')+(c===S.player?(find?' · 我國':''):` · ${nm(c)}${atWar(S.player,c)?'(交戰中)':!find&&!canEnter(S.player,i)?'(未交戰,不能進入)':''}`)}if(map.has(l))l+=` #${i}`;map.set(l,i);labs.push(l)}
  const prev=UI.evOpen;UI.evOpen=true;const bg=document.createElement('div');bg.id='mvpk';bg.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:9999;display:flex;align-items:center;justify-content:center';
  bg.innerHTML=`<div role="dialog" aria-modal="true" aria-label="${find?'查看省份':'移動到'}" style="background:#1e231b;border:1px solid #5a6450;border-radius:8px;padding:16px 18px;width:min(440px,92vw);box-shadow:0 8px 30px rgba(0,0,0,.5)"><b>${find?'查看哪個省份?':fl?'艦隊要移動到哪個海域?':`${us.length} 個師團要移動到哪裡?`}</b><p class="small mut" style="margin:4px 0 8px">${find?'輸入省份或城市名稱,從清單選一個(依離首都的距離排序)。效果和在地圖上點一下那個省份相同:地圖移過去,並打開省份資訊。快捷鍵 F。':`輸入${fl?'海域':'省份或城市'}名稱,從清單選一個(依距離排序)。效果和在地圖上按右鍵相同${fl?'':';選交戰國的省份就是進攻,選海外省份會自動安排海運'}。`}</p><input id="mvq" list="mvdl" autocomplete="off" style="width:100%;box-sizing:border-box" placeholder="${fl?'例如:東海':'例如:南京'}"><datalist id="mvdl">${labs.map(l=>`<option value="${esc(l)}"></option>`).join('')}</datalist><div class="small" id="mvmsg" style="color:#e8a07a;min-height:1.4em;margin-top:4px"></div><div class="btns" style="justify-content:flex-end"><button class="ghost" data-mv="0">取消</button><button class="pri" data-mv="1">${find?'查看':'前往'}</button></div></div>`;
  const inp=()=>bg.querySelector('#mvq');
  const close=()=>{UI.evOpen=prev;bg.remove();removeEventListener('keydown',kd,true)};
  const go=()=>{const v0=inp().value.trim();const v=PALIAS[v0]||v0;if(!v){bg.querySelector('#mvmsg').textContent='請先輸入或選擇目的地。';return}
    let id=map.get(v);if(id==null){const ex=labs.filter(l=>l.split(/[ (]/)[0]===v);/* 名稱完全相同的優先(柏林不會撞到都柏林) */if(ex.length===1)id=map.get(ex[0])}if(id==null){const hit=labs.filter(l=>l.includes(v));if(hit.length===1)id=map.get(hit[0]);else{bg.querySelector('#mvmsg').textContent=hit.length?`有 ${hit.length} 個符合,請從清單選一個。`:find?'找不到這個地名。':'找不到這個地名。';return}}
    if(!find&&!fl&&!canEnter(S.player,id)){bg.querySelector('#mvmsg').textContent=enterWhy(S.player,id)||`${pname(id)}由${nm(S.prov[id].c)}控制,你和它沒有交戰,也不是同陣營,部隊不能進入。`;return}
    close();if(find){UI.prov=id;centerOn(P[id].x,P[id].y,Math.max(UI.k,1.3));renderSel();renderPinfo();UI.dirty=true;return}if(fl){UI.units=[];UI.fleet=fl}else{UI.fleet=null;UI.units=us}orderRegion(id,false);renderSel();UI.dirty=true};
  const kd=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}else if(e.key==='Enter'){e.preventDefault();e.stopPropagation();go()}else e.stopPropagation()};
  bg.onclick=e=>{const b=e.target.closest('[data-mv]');if(b){if(b.dataset.mv==='1')go();else close()}else if(e.target===bg)close()};
  addEventListener('keydown',kd,true);document.body.appendChild(bg);inp().focus()}
window.movePicker=movePicker;
// 派兵增援:守軍不足的城市,從附近找閒置的師(組織度 50% 以上、30 天內走得到),補到足以應付鄰近敵軍(沿海城市補到 2 個師)
// 不調走前線或重要城市的最後 1 個師;先列出要調哪些師、多久到,確認後才出發
function reinfPlan(p){const N=N_(S.player),tag=S.player;const w=weakAt(N,p);if(!w)return null;
  const D=(S.at[p]||[]).filter(u=>!u.sea&&(u.tag===tag||withus(tag,u.tag)));const inc=S.units.filter(u=>u.tag===tag&&!u.sea&&u.path.length&&u.path[u.path.length-1]===p);
  const E=[];for(const q of NB[p])if(q<NL)for(const u of S.at[q]||[])if(!u.sea&&atWar(tag,u.tag))E.push(u);const wd=(WIDTH[PT[p]]||8)*13;
  const room=Math.max(0,(S.exp?provCap(p):99)-D.length-inc.length);const front=q=>NB[q].some(x=>x<NL&&atWar(tag,S.prov[x].c));
  const cnt={};for(const u of S.units)if(u.tag===tag&&!u.sea)cnt[u.p]=(cnt[u.p]||0)+1;
  const C=[];for(const u of S.units){if(u.tag!==tag||u.sea||u.gar||u.att!=null||u.path.length||u.p===p||u.org<.5||km(u.p,p)>900)continue;
    const path=findPath(tag,u.p,p,u.type,true);if(!path)continue;let s=0,x=u.p;for(const y of path){s+=travelDays(x,y,u.type);x=y}if(s>30)continue;C.push({u,days:Math.max(1,Math.round(s))})}
  C.sort((a,b)=>a.days-b.days);const pick=[];const cur=D.concat(inc);
  const ok=()=>E.length?widthPow(E,p,true,wd*1.5)/Math.max(1,widthPow(cur.concat(pick.map(x=>x.u)),p,false,wd))<=1:cur.length+pick.length>=PORT_N;
  for(const c of C){if(ok()||pick.length>=room)break;if(cnt[c.u.p]<=1&&(front(c.u.p)||PV[c.u.p]>=5||c.u.p===N.capital))continue;pick.push(c);cnt[c.u.p]--}
  return{pick,room,ok:ok(),w}}
function reinfGo(p){const R=reinfPlan(p);if(!R){toast(`${pname(p)}目前沒有守軍不足的問題。`,'');return}
  if(!R.pick.length){toast(R.room<=0?`${pname(p)}已達補給上限(含正在前往的部隊),不能再增派。`:`附近 30 天內走得到的閒置師都調不出來(前線與重要城市至少留 1 個師、組織度要 50% 以上)。`,'warn');return}
  const by={};for(const c of R.pick){const k=pname(c.u.p);by[k]=(by[k]||0)+1}const mx=Math.max(...R.pick.map(c=>c.days));
  askYes(`派 ${R.pick.length} 個師增援${pname(p)}(${R.w.why}):\n・從 ${Object.entries(by).map(([k,n])=>`${k} ${n} 師`).join('、')} 出發\n・最慢約 ${mx} 天抵達\n・${R.ok?'抵達後應該足以應付鄰近敵軍':R.pick.length>=R.room?'已補到補給上限,抵達後可能仍然不足':'附近能調的師不夠,抵達後可能仍然不足'}${(x=>x?'\n・'+x:'')(siegeTxt(S.player,p))}`,'派兵','取消').then(y=>{if(!y)return;
    const us=R.pick.map(c=>c.u).filter(u=>!u.cv);const res=orderUnits(us,p);markManual(us);orderFeedback(us,p,res);UI.dirty=true;renderPane(true);renderPinfo()})}
window.reinfGo=reinfGo;window.reinfPlan=reinfPlan;window.weakGarrison=weakGarrison;/* 測試用 */
// ---------- 開始畫面 ----------
const PICKS=[['GER','大量工業與先進學說,處於擴張起點','進攻'],['ENG','日不落帝國,海軍最強但戰線遍布全球','海權'],['FRA','龐大陸軍,需要撐過德國的攻勢','防守'],['SOV','廣大國土與人力,工業正在起飛','持久'],['USA','世界最大的工業國,但民意孤立','潛力'],['JAP','亞洲最強的海空軍,資源匱乏','擴張'],['ITA','地中海的強權,裝備較落後','進階'],['CHI','人力龐大但工業薄弱,強敵環伺','困難'],['POL','夾在兩強之間,必須奮力求生。注意:波蘭還沒有專屬國策樹,目前用的是通用小國國策','困難·國策未完成']];
function renderStart(){const el=$('start');if(UI.started){if(el)el.remove()/* 遊戲中再載入存檔時,選國畫面早已移除 */;return}
  const t=UI.pick;const T=t&&N_(t);
  el.innerHTML=`<h1>烽火大地 1936</h1><p class="sub">1936 年 1 月 1 日,全世界。選擇一個國家,帶領它走過戰爭的年代。</p>
  <div class="picks">${PICKS.map(([k,d,l])=>`<button class="pick ${t===k?'on':''}" data-pick="${k}">${flagHTML(k)}<span><b>${esc(nm(k))}</b><small>${l}</small></span></button>`).join('')}</div>
  <p class="small mut" style="margin:10px 0 0">也可以直接點地圖上的任何國家。</p>
  ${T?`<div class="chosen"><div class="row" style="border:0">${flagHTML(t,'big')}<div class="grow"><b style="font:900 22px 'Noto Serif TC',serif">${esc(nm(t))}</b><div class="small mut">${esc(UI.exp&&PEOPLE2[t]&&PEOPLE2[t].leaders&&PEOPLE2[t].leaders[0]?PEOPLE2[t].leaders[0].n+(t==='JAP'?'(首相;裕仁天皇在位)':''):T.leader)} · ${IDEO[T.ideo]}${T.fac?' · '+esc(S.fac[T.fac].n)+(S.fac[T.fac].m.filter(x=>alive(x)).length===1?'(目前只有'+esc(nm(t))+')':''):''}</div></div></div>
    <p class="small">${esc((PICKS.find(p=>p[0]===t)||[0,'小國:資源有限,外交與生存是關鍵'])[1])}</p>
    <div class="kv"><span>軍工 / 民用 / 船塢</span><span>${T.cMil}${lendOf(T)?`(${lendOf(T)>0?'另有外援 '+lendOf(T):'援外 −'+(-lendOf(T))})`:''} / ${T.cCiv} / ${T.cDock}</span><span>師團</span><span>${S.units.filter(u=>u.tag===t).length}</span><span>人力</span><span>${fmtK(T.mp)}</span></div>
    <label class="small" style="display:block;margin-top:10px"><input type="checkbox" data-exp="1" ${UI.exp?'checked':''}> <b>新版規則(建議)</b>:目前的平衡與修正(戰鬥、補給、投降、AI、國策與科技)都在這個模式。不勾選會使用舊版規則,只供比較</label>
    <label class="small" style="display:block;margin-top:8px">隨機種子(選填):<input data-seed="1" type="text" inputmode="numeric" value="${esc(UI.seedIn||'')}" placeholder="留空 = 隨機" style="width:120px;padding:3px 6px;background:#1f2320;color:#efe6cf;border:1px solid #555;border-radius:4px"> <span class="mut">輸入同一個數字,開局時的隨機結果相同(遊戲中的操作不同,之後的發展仍會不同)</span></label>
    <div class="btns" style="margin-top:8px"><button class="pri" data-go="1">以${esc(nm(t))}開始${UI.exp?'':'(舊版規則)'}</button></div></div>`:''}
  <div id="loadbox" hidden><div class="btns" style="margin-top:12px"><button data-load="1">載入存檔</button></div><p class="small mut" style="margin:4px 0 0">${esc(SAVE_NOTE)}</p></div>
  <ul class="help"><li>左鍵拖曳移動地圖,滾輪縮放</li><li>點部隊標記選取,<span class="kbd">Shift</span>+拖曳框選</li><li>右鍵點省份:移動/進攻;右鍵點海域:艦隊移動</li><li><span class="kbd">空白鍵</span>暫停/繼續,<span class="kbd">1</span>–<span class="kbd">5</span>調整速度</li></ul>`;
  el.onclick=e=>{const p=e.target.closest('[data-pick]');if(p){UI.pick=p.dataset.pick;const c=N_(UI.pick).capital;UI.prov=c;centerOn(P[c].x,P[c].y,UI.k);renderStart();const ch=el.querySelector('.chosen');if(ch)ch.scrollIntoView({block:'nearest',behavior:'smooth'});return}
    {const x=e.target.closest('[data-exp]');if(x){UI.exp=x.checked;renderStart();return}}
    if(e.target.closest('[data-go]')){const si=el.querySelector('[data-seed]');UI.seedIn=si?si.value.trim():'';startGame(UI.pick)}
    if(e.target.closest('[data-load]'))showSaves()}
  el.oninput=e=>{if(e.target.dataset&&e.target.dataset.seed)UI.seedIn=e.target.value};
  if(UI._hasSave==null){UI._hasSave=false;saveMigrate().then(hasAnySave).then(v=>{UI._hasSave=v;const b=$('loadbox');if(b)b.hidden=!v})}else{const b=$('loadbox');if(b)b.hidden=!UI._hasSave}}
// 隨機種子:有輸入就用它(數字,或任意文字換算成數字);沒有就隨機產生。之後的隨機數都由這個種子決定(讀檔後不再保證相同)
function seedRandom(x){let a=x>>>0;Math.random=function(){a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function seedOf(v){v=String(v||'').trim();if(!v)return (Math.floor(Math.random()*1e9)+1)>>>0;if(/^\d+$/.test(v))return (+v)>>>0;let h=2166136261;for(const c of v){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function startGame(t){const sd=seedOf(UI.seedIn);seedRandom(sd);newGame(t,{exp:!!UI.exp});S.gseed=sd;if(S.player&&N_(S.player)){N_(S.player).joinMain=true;/* 新遊戲預設開啟持續自動防禦(只影響玩家,每個國家相同;舊存檔維持原設定;隨時可以在陸軍頁關掉) */N_(S.player).autoDef=true;N_(S.player)._adNow=true;log('參謀部的「持續自動防禦」已開啟:每 15 天依各方向的威脅,重新把集團軍分配到各條前線,所以你的部隊可能會被調走;它也會自動收復失去的本土、派兵駐守佔領區。想保住自己的佈置,可以把集團軍設為「固守」、把師團設為「駐守」,或手動指定集團軍的前線、設定進攻目標;不想用的話,可以在陸軍頁關掉。','big')}UI.started=true;computeSupply();rebuildIndex();computeAir();afterStart();
  setTimeout(()=>showEvent(null,`${nm(t)},1936 年`,`你是${N_(t).leader}領導下的${nm(t)}。遊戲目前暫停:先看看右側的生產、研究與外交分頁,準備好後按空白鍵或右上角的速度按鈕開始。歷史上的重大事件會依時間發生,輪到你決定時會跳出選項。第一次玩的話,建議先看新手教學。`,[['新手教學',()=>setTimeout(()=>showTut(0),50)],['直接開始',()=>{},'esc'/* 按 Esc 等於這一項 */]]),200);histTick()}
function afterStart(){UI.todoSeen=null;renderStart();UI.prov=-1;UI.units=[];UI.fleet=null;const c=N_(S.player).capital;centerOn(P[c].x,P[c].y,1.05);recomputeBorders();setSpeed(0);renderTop();renderPane(true);renderPinfo()}

// ---------- 事件與彈窗 ----------
// 事件視窗下方寫出還有幾則待處理(排隊中的視窗增加時即時更新)
function evMore(){const e=$('evmore');if(!e)return;const q=UI.evq;e.textContent=q.length?`另有 ${q.length} 則待處理${q.some(x=>x.title==='自動暫停')?'(包含自動暫停通知)':''}`:'';e.hidden=!q.length}
window.showEvent=function(tag,title,text,opts,ext/* {html,init}:額外的畫面(和談的地圖) */){/* 同一天、同標題、只有「了解」的通知:併進還沒顯示的那則,不要連跳 */const info=o=>o&&o.length===1&&o[0][0]==='了解';if(info(opts)){const q=UI.evq.find(x=>x.title===title&&x.tag===tag&&x.d0===S.day&&info(x.opts));if(q){q.text+='\n\n'+text;evMore();return}}UI.evq.push({tag,title,text,opts,ext,d0:S.day});if(!UI.evOpen)nextEvent();else evMore()};
/* 只要按一下收下的來信和通知開著時也能存檔(視窗蓋住了上方的「存檔」)。要做選擇的視窗,或後面還排著要選擇的,不能存:讀檔後那個選擇會不見 */
const evInfo=ev=>ev.opts.length===1&&/^\(\)=>\{\s*\}$/.test(String(ev.opts[0][1]));const evSaveOK=ev=>!!S.player&&evInfo(ev)&&UI.evq.every(evInfo);
function nextEvent(){const ev=UI.evq.shift();const m=$('modal');if(!ev){UI.evOpen=false;m.hidden=true;return}UI.evOpen=true;if(S.player)renderTop();/* 上方日期立刻更新,和事件日期一致 */
  m.innerHTML=`<div class="card ev${ev.ext&&ev.ext.mail?' mailv':''}${ev.ext&&ev.ext.cls?' '+ev.ext.cls:''}" role="dialog" aria-modal="true"${ev.ext&&!ev.ext.mail?` style="width:min(${ev.ext.w||860}px,94vw);max-width:min(${ev.ext.w||860}px,94vw);max-height:92vh;overflow:auto"`:''}>${ev.ext&&ev.ext.mail?postHTML(ev.ext.mail):''}<h2>${ev.tag?flagHTML(ev.tag,'big'):''}<span>${esc(ev.title)}</span></h2><p class="small mut">${dstr(ev.d0??S.day)}</p><p style="white-space:pre-line">${esc(ev.text)}</p>${ev.ext?ev.ext.html:''}<div class="btns">${ev.opts.map((o,i)=>`<button class="${i===0&&!(ev.ext&&ev.ext.confirm)?'pri':''}" data-i="${i}"${o[2]==='esc'?' data-close="1"':''}>${esc(o[0])}</button>`).join('')}${evSaveOK(ev)?'<button class="ghost" data-evsave="1">存檔</button>':''}</div><p id="evmore" class="small mut" style="margin:8px 0 0"></p></div>`;evMore();
  m.hidden=false;m.onclick=e=>{if(e.target.closest('[data-evsave]')){if(!evSaveOK(ev)){toast('後面還有要做選擇的視窗,先處理完才能存檔。','warn');return}UI.evBack=ev;showSaves();return}const b=e.target.closest('[data-i]');if(!b)return;/* 和談:接受前再確認一次 */if(ev.ext&&ev.ext.confirm&&+b.dataset.i===0&&!ev.sure){askYes(ev.ext.confirm,ev.ext.ok||'接受停戰','再想想').then(y=>{if(y){ev.sure=1;b.click()}});return}const o=ev.opts[+b.dataset.i];m.onclick=null;UI.evOpen=false;m.hidden=true;try{o[1]()}catch(err){console.error(err)}
    {const PN=S.player&&N_(S.player);const nw=PN?PN.war.filter(t=>alive(t)&&(S.warStart[[S.player,t].sort().join('-')]??-1)>=(ev.d0??S.day)):[];/* 事件出現當天起開始的戰爭(含別國對我宣戰的通知):關掉後維持暫停 */if(nw.length){if(S.speed)setSpeed(0);toast(`已與${nw.map(nm).join('、')}開戰,遊戲維持暫停。`,'warn')}}
    if(!UI.evq.length&&UI.ap&&UI.ap.evhold&&S.speed){UI.lastSpd=S.speed;setSpeed(0);/* 選項:關閉事件視窗後維持暫停(預設開);前 3 次提示可以在選單裡關掉 */
      let c=0;try{c=+(localStorage.getItem('wf-evhint')||0)}catch(_){}if(c<3){toast('事件看完了,遊戲維持暫停(按空白鍵繼續)。想讓關掉事件後自動繼續,可以在上方「自動暫停」選單取消勾選「關閉事件視窗後維持暫停」。');try{localStorage.setItem('wf-evhint',c+1)}catch(_){}}}
    UI.dirty=true;renderPane(true);renderTop();/* 選項本身又開了視窗時先看那一個,不要被後面排隊的蓋掉 */if(UI.evq.length&&!UI.evOpen)nextEvent()};
  if(ev.ext&&ev.ext.init)try{ev.ext.init(m)}catch(e){console.error(e)}const b=m.querySelector('.btns button[data-i]')||m.querySelector('button');/* 和談視窗不先選任何按鈕,按 Enter 不會直接停戰 */if(ev.ext&&ev.ext.confirm){const c=m.querySelector('.card');c.tabIndex=-1;c.style.outline='none';c.focus()}else if(b)b.focus()}
/* 時間到的時候,世界上還有誰在打:照實寫 */function overWar(){const N=N_(S.player),M=Object.values(S.nations).filter(x=>x.alive&&x.major&&x.war.some(e=>N_(e)&&N_(e).alive&&N_(e).major)).map(x=>x.tag);if(!N)return'';const mine=N.war.filter(alive);
  if(mine.length)return `我國還在和${mine.slice(0,4).map(nm).join('、')}${mine.length>4?` 等 ${mine.length} 國`:''}交戰。`;if(M.length)return `我國沒有戰爭,但${M.map(nm).join('、')}還在打仗。`;return Object.keys(S.warStart||{}).some(k=>k.split('-').every(t=>N_(t)&&N_(t).major))?'戰爭結束了。':'這一局沒有發生大國之間的戰爭。'}
window.showGameOver=function(msg,o){o=o||{};S.ov={m:msg,o};/* 按播放時照這個重開 */const N=S.player&&N_(S.player);let end='';try{end=typeof chronEndText==='function'?chronEndText():''}catch(e){}
  showEvent(null,o.h||'遊戲結束',`${msg}${o.h?'\n\n':' '}${N?`最終勝利點:${N.vp}。`:''}${end||!o.sub?`\n\n${o.sub?o.sub+':':overWar()}${end?'\n'+end:''}`:''}\n\n(${o.go?N&&!N.alive?'「繼續玩」會從這一天接著看其他國家打下去,之後不會再自動結束;我國不能再下命令。':'「繼續玩」會從這一天接著玩,之後不會再自動結束。':''}「返回主選單」會重新整理頁面;存檔都還在。按「關閉」可以留在地圖上繼續看,想回到這裡就按播放鍵。)`,[...(o.go?[['繼續玩',()=>{S.over=false;S.cont=1;delete S.ov;UI.dirty=true;renderTop();toast('接著玩。按空白鍵繼續。','good')}]]:[]),...((S.chron||[]).length?[['翻閱回憶錄',()=>{UI.epiBack='over';showMemoir(0)}]]:[]),['看結算',()=>{UI.epiBack='over';showReport()}],...rosBtn('over'),...(N&&mailBox().length?[['挑一封信當封底',()=>{UI.epiBack='over';showMail(1,1)}]]:[]),['返回主選單',()=>{location.reload()}],['關閉',()=>{}]])};
/* 尾聲(epi.js):號外。first:剛停戰時自動跳出;之後可以從戰爭報告重看 */
window.epiShow=function(p,first){if(!UI.started||!p)return;if(S.speed)setSpeed(0);const A=N_(S.player).war.length||epiS().home?null:epiAway();const x=dateOf(p.d);
  const html=`<div class="epi"><div class="epi-m"><span>號 外</span><span>${esc(nm(S.player))} · ${x.y}年${x.m}月${x.d}日</span></div><div class="epi-h">${esc(p.h)}</div><p class="epi-s">${esc(p.s)}</p><div class="epi-n">${p.n.map(t=>`<p>${esc(t)}</p>`).join('')}</div></div>`;
  showEvent(null,first?'戰爭結束了':'戰後號外','',[...(A&&A.go.length?[[`讓部隊回家(${A.go.length} 個師)`,()=>epiAsk()]]:[]),['翻閱回憶錄',()=>{UI.epiBack=[p,first];showMemoir(0)}],['看結算',()=>{UI.epiBack=[p,first];showReport()}],...rosBtn([p,first]),[first?'繼續':'關閉',()=>{}]],{html})};
/* 首都丟了(capx.js):四選一,可以先關掉,期限內在國策頁再開 */
window.cpxShow=function(first){const N=N_(S.player);if(!UI.started||!N||!cpxLeft(N))return;if(S.speed)setSpeed(0);const K=Object.keys(CPX_K),c=N.cpx;
  const html=`<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:10px;margin:6px 0 12px">${K.map(k=>{const D=CPX_K[k],w=cpxCan(N,k);return`<div style="border:1px solid #4a5140;border-radius:4px;padding:10px 12px${w?';opacity:.6':''}"><b>${esc(D.n)}</b><p class="mut" style="margin:4px 0 6px">${esc(SPIRITS['cpx_'+k].d)}</p><div class="small"><span style="color:#9c9">${esc(D.fx)}</span><br><span style="color:#e8a07a">${esc(D.ct)}</span>${w?`<br><span class="mut">${esc(w)}</span>`:''}</div></div>`}).join('')}</div><p class="small mut">選了當天生效,不花政治點數,也不影響正在做的國策。一場戰爭只能選一次。還有 ${cpxLeft(N)} 天,都沒選的話戰爭支持 −5%。</p>`;
  showEvent(null,'首都丟了',`${pname(c.p)}丟了。電話還打得通,只是接的人說的不是我們的話。`,[...K.filter(k=>!cpxCan(N,k)).map(k=>[CPX_K[k].n,()=>{const r=cpxPick(N,k);if(!r.ok)toast(r.why,'warn');UI.dirty=true;renderTop();renderPane(true)}]),['先想想',()=>{}]],{html,w:900,confirm:1})};
/* 請別國幫忙(smallx.js):挑一個國家 */
window.smxShow=function(){const N=N_(S.player);if(!UI.started||!N||!N.smAsk)return;if(S.speed)setSpeed(0);const L=smxHelpers(N),Y=L.filter(x=>x.v>=SMX.NEED).slice(0,5),no=L.filter(x=>x.v<SMX.NEED).slice(0,4);const row=x=>smxRows(N,N_(x.t)).map(r=>`${esc(r[0])} ${r[1]>0?'+':'−'}${Math.abs(r[1])}`).join('、')||'沒有特別的關係';
  const html=`<div style="margin:6px 0 10px">${Y.map(x=>`<div class="row">${flagHTML(x.t,'s')} <span class="grow"><b>${esc(nm(x.t))}</b><div class="small mut">${row(x)}</div></span><span class="small" style="color:#9c9">願意</span></div>`).join('')}${no.map(x=>`<div class="row" style="opacity:.6">${flagHTML(x.t,'s')} <span class="grow">${esc(nm(x.t))}<div class="small mut">${row(x)}</div></span><span class="small">不願意</span></div>`).join('')}</div><p class="small mut">對方派人來蓋 ${SMX.HELP} 天,完工後民用工廠 +${SMX.GIVE}。完工後一年,我國有 1 座工廠替它做事,加入它陣營的意願 +10。我國再開戰時工程暫停。</p>`;
  showEvent(null,'請別國幫忙',Y.length?'要請哪一國?':'現在沒有國家願意來。可以等一等,或先自己蓋 1 座。',[...Y.map(x=>['請'+nm(x.t),()=>{if(!smxYes(N,N_(x.t))||!smxBegin(N,x.t))toast('對方現在抽不出人手。','warn');UI.dirty=true;renderPane(true)}]),...(Y.length?[]:[['自己蓋 1 座',()=>{smxAlone(N);UI.dirty=true;renderPane(true)}]]),['晚點再決定',()=>{}]],{html,w:620,confirm:1})};
/* 這個世界後來的樣子(afterx.js)。next:結局之前先看這一頁,關掉就接著結局 */
window.aftShow=function(p,next){if(!UI.started||!p)return;if(S.speed)setSpeed(0);const x=dateOf(p.d),bk={aft:p,next};
  const html=`<div class="epi"><div class="epi-m"><span>後 來</span><span>${esc(nm(S.player))} · ${x.y}年${x.m}月${x.d}日</span></div><div class="epi-h">${esc(p.h)}</div><div class="epi-n">${p.n.map(t=>`<p>${esc(t)}</p>`).join('')}</div><p class="epi-s" style="border-top:1px solid #23211b;padding-top:12px;margin:8px 0 0;font-weight:700">${esc(p.z)}</p></div>`;
  showEvent(null,p.h,'',[...((S.chron||[]).length?[['翻閱回憶錄',()=>{UI.epiBack=bk;showMemoir(0)}]]:[]),[next?'看結局':'關閉',()=>{if(next)next()}]],{html})};
/* 師的名冊(roster.js) */function showRoster(b){try{rosDay()}catch(e){}UI.epiBack=b;showEvent(null,'師的名冊','',[['關閉',()=>{epiReturn()}]],{html:rosHTML(),w:680})}
const rosBtn=b=>typeof rosList==='function'&&(()=>{try{rosDay()}catch(e){}return rosList().length})()?[['師的名冊',()=>showRoster(b)]]:[];
/* 從號外或結局畫面打開的回憶錄、結算、信箱,關掉後回到原本的畫面 */function epiReturn(){const b=UI.epiBack;if(!b)return false;UI.epiBack=null;if(b==='over'){if(!S.over)return false;overAgain();return true}if(b.aft){window.aftShow(b.aft,b.next);return true}window.epiShow(b[0],b[1]);return true}
function epiAsk(){const A=epiAway(),B=epiBare(A);showEvent(null,'讓部隊回家',`${A.go.length} 個在海外的師會分批回到本土,離海遠的先走到港口上船。${A.keep.length?`\n${A.keep.length} 個師會留下:你指定駐守的、還需要壓制抵抗的${A.left.length?`,還有 ${A.left.length} 個省會變成沒有守軍,各留一個師`:''}。`:''}${B.length?`\n撤走後有 ${B.length} 個佔領的省份沒有守軍,抵抗會慢慢升高:${B.slice(0,8).map(pname).join('、')}${B.length>8?' 等':''}。想留守軍的話,先按「再等等」,把要留下的師設成駐守。`:''}\n大半部隊要回國的集團軍會解除前線與目標,改成預備隊。途中又開戰的話,還沒上船的會停下來。`,[['讓他們回家',()=>{const r=epiHome();toast(r.ok?`${r.n} 個師開始分批回國。`:r.why,r.ok?'good':'warn')}],['再等等',()=>{}]])}
window.onLog=function(msg,kind,c,ak){if(!UI.started)return;if(c==='intel'&&kind!=='big')return;/* 一般情報只寫進戰報 */if(c==='ppl'){if(kind&&kind!=='lead'&&!window._pModal)pplToast(msg,kind);return}/* 人物:自己一張卡片 */if(kind==='big'||kind==='good'||kind==='bad'||kind==='warn')toastQ(msg,kind,c,ak)};
// 通知:同一批(同一次推進)的訊息合併成一張卡片,相同訊息合併計數;
// 例行訊息(部署、研究、下水等)共用一張卡片,原地更新,不再一張張疊上去。詳細內容仍在戰報
const TOAST_MAX=2;
function toastQ(msg,kind,c,ak){if(c==='eco'&&kind==='good'){routineToast(msg,ak);return}
  UI.tq=UI.tq||[];UI.tq.push([msg,kind]);if(!UI.tqT)UI.tqT=setTimeout(flushToasts,0)}
/* 人物通知:一張卡片,停 9 秒、不暫停;還在畫面上時又有人物的事就加進同一張(最多 4 則),重新計時 */
function pplToast(msg,kind){let t=UI.pt;if(!t||!t.isConnected){t=UI.pt=document.createElement('div');t.className='toast ppl';t._L=[];toastBox(t,9000)}else{clearTimeout(t._tm);t._tm=setTimeout(()=>t.remove(),9000)}
  t._L.push(msg);t.textContent='';const hd=document.createElement('b');hd.textContent='人物';t.appendChild(hd);const L=t._L.slice(-4);if(t._L.length>4){const d=document.createElement('div');d.className='mut';d.textContent=`另外 ${t._L.length-4} 則,請看戰報的「人物」`;t.appendChild(d)}
  for(const m of L){const d=document.createElement('div');/* 故事和說明分開:最後一段括號是說明,用小字 */const x=m.match(/^(.*[。」!])\((.+)\)$/);d.textContent=x?x[1]:m;t.appendChild(d);if(x){const s=document.createElement('div');s.className='mut small';s.textContent=x[2];t.appendChild(s)}}}
function countLines(L){const m=new Map();for(const x of L)m.set(x,(m.get(x)||0)+1);return[...m].map(([x,n])=>n>1?`${x}(同樣的事發生 ${n} 次)`:x)}
function toastBox(t,ms){const box=$('toasts');box.prepend(t);/* 人物通知不佔一般通知的張數,不會被擠掉 */const L=[...box.children].filter(x=>!x.classList.contains('ppl'));while(L.length>TOAST_MAX)L.pop().remove();t._tm=setTimeout(()=>t.remove(),ms)}
function fillToast(t,head,lines){t.textContent='';const hd=document.createElement('b');hd.textContent=head;t.appendChild(hd);
  for(const m of lines.slice(0,5)){const d=document.createElement('div');d.textContent='・'+m;t.appendChild(d)}
  if(lines.length>5){const d=document.createElement('div');d.className='mut';d.textContent=`…另外 ${lines.length-5} 項,請看戰報`;t.appendChild(d)}}
function flushToasts(){UI.tqT=null;let L=UI.tq||[];UI.tq=[];if(!L.length)return;
  /* 同一件事已經有一則消息:「自動暫停:…」那一則不再重複(頂部的暫停橫幅仍會寫出原因) */{const has=new Set(L.map(x=>x[0]));L=L.filter(x=>!(x[0].startsWith('自動暫停:')&&has.has(x[0].slice(5))))}
  const lines=countLines(L.map(x=>x[0]));if(lines.length===1&&L.length===1){toast(L[0][0],L[0][1]);return}
  const rank={bad:4,warn:3,big:2,good:1};const k=L.reduce((a,[,x])=>(rank[x]||0)>(rank[a]||0)?x:a,'');
  const t=document.createElement('div');t.className='toast '+k;fillToast(t,`${L.length} 則消息`,lines);toastBox(t,7000)}
function routineToast(msg,ak){let t=UI.rt;if(!t||!t.isConnected){t=UI.rt=document.createElement('div');t.className='toast good';t._L=[];t._K=[];toastBox(t,6000)}
  else{clearTimeout(t._tm);t._tm=setTimeout(()=>t.remove(),6000)}
  /* 每月合併的消息(例如本月新部署)更新時,只留最新一條 */if(ak){for(let i=t._L.length-1;i>=0;i--)if(t._K[i]===ak){t._L.splice(i,1);t._K.splice(i,1)}}t._L.push(msg);t._K.push(ak||null);if(t._L.length>300){t._L.shift();t._K.shift()}fillToast(t,`例行消息 ${t._L.length} 則`,countLines(t._L).reverse())}
// 產量顯示:每日不到 1 時改用「約每 X 天 1」
const EQ_UNIT={inf:'份',art:'門',tank:'輛',mtank:'輛',htank:'輛',mot:'輛',ftr:'架',bmb:'架',cas:'架',nav:'架',trp:'架'};
function perDay(v,k){const u=EQ_UNIT[k]||'';if(!(v>0))return '每日 0'+u;if(v>=1)return '每日 '+v.toFixed(1)+' '+u;const d=1/v;return '約每 '+(d<10?d.toFixed(1):Math.round(d))+' 天 1 '+u}
function toast(msg,kind){msg=dtS(msg);const t=document.createElement('div');t.className='toast '+(kind||'');t.style.whiteSpace='pre-line';t.textContent=msg;toastBox(t,4500)}
window.toast=toast;window.centerOn=(x,y,k)=>centerOn(x,y,k);
// 更新內容(資料在 version.js)
function showChanges(){const m=$('modal');
  let h=`<div class="card" id="rep" role="dialog" aria-modal="true"><div class="row" style="border:0"><h2 class="grow">更新內容 <span class="small mut" style="font:400 13px sans-serif">目前版本 v${VERSION}</span></h2><button data-close="1">關閉</button></div>`;
  for(const c of CHANGES)h+=`<h2 style="font-size:16px;margin-top:14px">v${esc(c.v)} <span class="small mut" style="font:400 12px sans-serif">${esc(c.d)}</span></h2>`+c.items.map(x=>`<div class="small">· ${esc(x)}</div>`).join('');
  h+='</div>';m.innerHTML=h;m.hidden=false;UI.evOpen=true;
  m.onclick=e=>{if(e.target.closest('[data-close]')){m.hidden=true;UI.evOpen=false;m.onclick=null;if(typeof renderPane==='function'&&S&&S.player)renderPane(true);if(UI.evq&&UI.evq.length)nextEvent()}}}
// 設定進攻目標時,畫面上方持續顯示提示,直到選好或按 Esc
// 海外防務:和本土(首都所在的陸地)不相連的本國控制地區,各自的守軍與相鄰敵軍
/* 本土的起點:平常是首都;首都遷到海外時,改用還在手上的本土省份中勝利點最高的一座 */
function ovHome(N){const t=N.tag,c=N.capital;if(c==null||!(P[c].tag!==t||colonial(t,c)))return c;let b=null;for(let i=0;i<NL;i++)if(P[i].tag===t&&S.prov[i].c===t&&!colonial(t,i)&&(b==null||PV[i]>PV[b]))b=i;return b==null?c:b}
function overseasInfo(N){const tag=N.tag,seen=new Uint8Array(NL),out=[];const mine=i=>S.prov[i].c===tag;
  const comp=st=>{const c=[st];seen[st]=1;for(let j=0;j<c.length;j++)for(const y of NB[c[j]])if(y<NL&&!seen[y]&&mine(y)){seen[y]=1;c.push(y)}return c};
  /* 隔著盟國控制的省份也算陸路相連(部隊與補給都能通過):從首都出發,走我方與盟國的省份 */
  const st0=ovHome(N);
  if(st0!=null&&mine(st0)){const q=[st0],s2=new Uint8Array(NL);s2[st0]=1;for(let j=0;j<q.length;j++)for(const y of NB[q[j]])if(y<NL&&!s2[y]&&friendly(tag,y)){s2[y]=1;q.push(y)}for(const y of q)if(mine(y))seen[y]=1}
  for(let i=0;i<NL;i++){if(seen[i]||!mine(i))continue;const c=comp(i);const set=new Set(c);let my=0,al=0,en=0,war=false;const adj=new Set();
    for(const p of c){for(const u of S.at[p]||[]){if(u.sea)continue;if(u.tag===tag)my++;else if(withus(tag,u.tag))al++}for(const y of NB[p])if(y<NL&&!set.has(y))adj.add(y)}
    for(const y of adj)for(const u of S.at[y]||[])if(!u.sea&&atWar(tag,u.tag))en++;
    for(const b of S.battles||[])if(set.has(b.E)||b.from&&b.from.some(f=>set.has(f)))war=true;
    const vp=c.reduce((a,p)=>a+PV[p],0);if(!vp&&!my&&!en)continue;const top=c.slice().sort((a,b)=>PV[b]-PV[a])[0];
    out.push({top,n:c.length,my,al,en,vp,st:war?'交戰中':en>my+al?'兵力不足':en?'對峙':'安全'})}
  return out.sort((a,b)=>(b.st==='交戰中')-(a.st==='交戰中')||b.en-a.en||b.vp-a.vp).slice(0,12)}
// 設定集團軍進攻目標(右鍵點地圖或從城市清單選):和平時或對方還沒開戰,先記成「開戰後目標」
/* 集中攻勢面板(規則在 spo.js) */
/* 選好目標卻忘了按「開始集結」:SPO_NAG 天後提醒一次 */
const SPO_NAG=3;window.spoNag=function(N){const o=UI.spo;if(!o||o.e==null||o.d==null||o.ng||N.pso||S.day-o.d<SPO_NAG)return;const A=spoArmy(N,o.A);if(!A||spoBlock(N,o.e)||!spoPlan(N,A,o.e,o.lend.filter(id=>spoArmy(N,id))).pick.length)return;o.ng=1;const m=`${A.n}對${pname(o.e)}的集中攻勢還沒開始:要在陸軍頁按「開始集結」,部隊才會移動。`;log(m,'warn','mil');autoPauseHit('ord',m,false,o.e)};
function spoHTML(N,A){const box=x=>`<div class="small" style="border:1px solid #7a5a3a;border-radius:6px;padding:6px 8px;margin:4px 0">${x}</div>`;const rt=r=>r>=99?'沒有守軍':`<b style="color:${r>=SPO_OK?'#9fd08a':r>=1?'#e8c07a':'#e08070'}">${r.toFixed(2)}</b>`;const o=N.pso;
  if(o){if(o.A!==A.id){const n=spoUnits(N).filter(u=>u.army===A.id).length;return n?box(`${n} 個師借調參加對${esc(pname(o.e))}的集中攻勢,結束後自動歸還。`):''}
    if(o.go!=null)return box(`<b>集中攻勢:${esc(pname(o.e))}</b> · 已發動 ${S.day-o.go} 天(${o.ng} 師)<div class="btns" style="margin-top:4px"><button class="sm ghost" data-act="spox">停止進攻並歸還</button></div>`);
    const s=spoState(N);return box(`<b>集中攻勢:${esc(pname(o.e))}</b> · 集結中,還有 ${s.left} 天<br>已就位 ${s.at.length} / ${s.us.length} 師${s.at.length>s.ok.length?`(其中 ${s.at.length-s.ok.length} 師組織度或兵力不足,還在恢復)`:''} · 現在發動的戰力比 ${rt(s.r)}<br><span class="mut">守軍 ${s.o.nD} 師${s.o.nR?`,旁邊還有 ${s.o.nR} 師會增援(已算進去)`:''}。發動時只有已就位、組織度 55% 以上的師參加,其餘歸還。</span><div class="btns" style="margin-top:4px"><button class="sm pri" data-act="spog"${s.ok.length?'':' disabled'}>發動</button><button class="sm ghost" data-act="spox" title="歸還所有師;不算冷卻,但這個目標 ${SPO_RE} 天內不能再選">取消集結</button></div>`)}
  const u=UI.spo;if(!u||u.A!==A.id)return'';
  if(u.e==null){const T=spoTargets(N,A);return box(`<b>集中攻勢:選目標</b><div class="mut">點下面的省份,或在地圖上右鍵點敵方省份。數字是目前就在旁邊的我軍的戰力比。</div>${T.map(t=>`<button class="sm" style="margin:3px 4px 0 0" data-act="spoe" data-k="${t.e}"${t.no?` disabled title="${esc(t.no)}"`:''}>${esc(pname(t.e))}${PV[t.e]?` ★${PV[t.e]}`:''} ${t.r>=99?'空':t.r.toFixed(2)}</button>`).join('')||'<div>這個集團軍旁邊沒有敵方省份。先指派前線,等部隊到前線再選。</div>'}`)}
  const b=spoBlock(N,u.e);if(b)return box(`<b>集中攻勢:${esc(pname(u.e))}</b><br>不能選:${esc(b)}。<div class="btns" style="margin-top:4px"><button class="sm" data-act="spob">換目標</button></div>`);
  u.lend=u.lend.filter(id=>spoArmy(N,id));const v=spoPlan(N,A,u.e,u.lend);const L=(N.armies||[]).filter(B=>B.id!==A.id&&armyUnits(N,B).some(x=>!x.sea&&v.dH[x.p]>=0));/* 只列陸路走得到的 */const F=Object.entries(v.from).sort((a,c)=>c[1].n-a[1].n);
  const near=B=>{let d=1e9;for(const x of armyUnits(N,B))if(!x.sea&&v.dH[x.p]>=0)d=Math.min(d,km(x.p,u.e));return d};
  return box(`<b>集中攻勢:${esc(pname(u.e))}</b>${PV[u.e]?` ★${PV[u.e]}`:''}<br>守軍 ${v.o.nD} 師${v.o.nR?`,旁邊還有 ${v.o.nR} 師會增援`:''}<br>現在就在旁邊:${v.nNow} 師,戰力比 ${v.nNow?rt(v.rNow):'—'}<br>集結完成:${v.pick.length} 師、${v.dirs} 個方向,戰力比 ${v.pick.length?rt(v.r):'—'}${v.eta?`,最遠的約 ${v.eta} 天`:''}${v.r<SPO_OK?`<div style="color:#e8c07a">${esc(spoLack(v))}</div>`:''}
    ${v.pick.length?'<div style="color:#e8c07a;margin-top:4px"><b>還沒開始。</b>按「開始集結」,部隊才會移動。</div>':''}<div class="btns" style="margin-top:4px"><button class="pri" data-act="spos"${v.pick.length?'':' disabled'}>開始集結${v.pick.length?`(${v.pick.length} 師)`:''}</button><button class="sm" data-act="spob">換目標</button><button class="sm ghost" data-act="spo" data-k="${A.id}">關閉</button></div>
    <div style="margin-top:4px">可以借哪些集團軍的師(打完自動歸還):</div>${L.map(B=>[B,near(B)]).sort((a,c)=>a[1]-c[1]).slice(0,10).map(([B,d])=>`<label style="display:block"><input type="checkbox" data-act="spol" data-k="${B.id}"${u.lend.includes(B.id)?' checked':''}> ${esc(B.n)} <span class="mut">${armyUnits(N,B).length} 師 · ${Math.round(d)} 公里${B.obj!=null?` · 正在進攻${esc(pname(B.obj))}`:B.hold?' · 固守中':''}</span></label>`).join('')||'<span class="mut">沒有陸路走得到的其他集團軍。</span>'}
    ${F.length?`<div style="margin-top:4px">會從這些地方抽調(前線省份最多抽一半):</div>${F.slice(0,6).map(([p,f])=>`<div>${esc(pname(+p))}:抽 ${f.n} 師,剩 ${f.left} 師${f.en?` · 隔壁敵軍 <span style="color:${f.en>f.left*2?'#e08070':'inherit'}">${f.en} 師</span>`:' · 後方'}</div>`).join('')}${F.length>6?`<div class="mut">另外 ${F.length-6} 個省份</div>`:''}`:''}
    <span class="mut">最多集結 ${SP_DAYS} 天,就位後通知,由你按下發動。發動或集滿解散後,這一帶 ${SP_CD} 天內不能再集結。</span>`)}
function setArmyTarget(N,A,r){const c=S.prov[r].c;if(UI.spo&&UI.spo.pick&&UI.spo.A===A.id){const b=spoBlock(N,r);if(b){toast(`${pname(r)}不能當集中攻勢的目標:${b}。`,'warn');return}UI.spo.e=r;UI.spo.d=S.day;UI.spo.pick=false;UI.planArmy=null;planHint();renderPane(true);UI.dirty=true;return}
  const kn=UI.planKeep===A.id;if(kn&&friendly(S.player,r)){UI.planArmy=null;UI.planKeep=null;planHint();kpAdd(N,A,r,KP_N);toast(`${A.n}派 ${KP_N} 個師守住${pname(r)}(師數可以在集團軍卡片上改)。`,'good');renderPane(true);UI.dirty=true;return}
  if(!atWar(S.player,c)){if(c===S.player||friendly(S.player,r)){toast('那是本國或盟友控制的省份。請右鍵點敵方省份,或按 Esc 取消。','warn');return}
    if(A.front&&A.front.tgt&&c!==A.front.tgt){toast(`${pname(r)}由${nm(c)}控制,但${A.n}的前線是對${nm(A.front.tgt)}。請改點${nm(A.front.tgt)}的省份,或先改指派前線(Esc 取消)。`,'warn');return}
    UI.planArmy=null;UI.planKeep=null;planHint();A.preObj=r;A.objK=kn?{e:r,n:KP_N}:null;if(!A.front)A.front={tgt:c,border:true};toast(`${A.n}的開戰後目標:${pname(r)}。現在先沿${nm(c)}邊境布防,和${nm(c)}開戰時自動轉為進攻目標。`,'good');renderPane(true);UI.dirty=true;return}
  if(A.front&&A.front.tgt&&c!==A.front.tgt){toast(`${pname(r)}由${nm(c)}控制,但${A.n}的前線是對${nm(A.front.tgt)},只會進攻${nm(A.front.tgt)}的省份。請右鍵點${nm(A.front.tgt)}控制的省份,或先改指派前線(Esc 取消)。`,'warn');return}
  UI.planArmy=null;UI.planKeep=null;planHint();A.obj=r;A.preObj=null;A.objK=kn?{e:r,n:KP_N}:null;A._fail={};A._give={};if(!A.front||A.front.border)A.front={tgt:c};A._misK=r+':'+c;/* 玩家自己設的目標不提醒「不在本前線」,之後目標換國控制才提醒 */toast(A.hold?`${A.n}的預定目標:${pname(r)}(固守中,不會動)`:`${A.n}的進攻目標:${pname(r)}${kn?`;打下後留 ${KP_N} 個師守住(可以在卡片上改)`:''}`,A.hold?'warn':'good');if(A.hold)askYes(`${A.n}正在固守,設了進攻目標也不會出動。要解除固守、開始進攻${pname(r)}嗎?`,'解除固守並進攻','維持固守').then(y=>{if(y&&A.hold){A.hold=false;toast(`${A.n}解除固守,開始往${pname(r)}進攻。`,'good');renderPane(true);UI.dirty=true}});if(armyOverseas(N,A))toast(OVERSEAS_TXT,'warn');renderPane(true);UI.dirty=true}
// 失守的本土城市(被交戰國佔領、有勝利點):不在附近城市清單裡的也列出,例如被登陸佔領的港口
function lostHome(N,A,L){const us=armyUnits(N,A).filter(u=>!u.sea);const ps=[...new Set(us.map(u=>u.p))];const had=new Set(L.map(x=>x[0]));const H=[];
  for(let i=0;i<NL;i++)if(P[i].tag===N.tag&&PV[i]&&!had.has(i)&&atWar(N.tag,S.prov[i].c)){const d=ps.length?Math.min(...ps.map(p=>km(p,i))):0;H.push([i,d])}
  return H.sort((a,b)=>PV[b[0]]-PV[a[0]]||a[1]-b[1]).slice(0,8)}
// 選目標用的城市清單:有勝利點的敵方(或前線對象)省份,離集團軍近的優先
function targetList(N,A){const us=armyUnits(N,A).filter(u=>!u.sea);/* 距離從集團軍主力所在的那塊陸地算(原本只要有一個師在別處,例如東非的集團軍有一個師在歐洲,就會把倫敦排第一) */const LD=friendComp(N.tag),cnt={};for(const u of us){const c=LD[u.p];cnt[c]=(cnt[c]||0)+1}const mc=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0];const ps=[...new Set(us.filter(u=>String(LD[u.p])===mc).map(u=>u.p))];const war=N.war.length>0;
  const ok=i=>{const c=S.prov[i].c;if(!PV[i]||c===S.player||friendly(S.player,i))return false;if(A.front&&A.front.tgt)return c===A.front.tgt;return war?atWar(S.player,c):true};
  const L=[];for(let i=0;i<NL;i++)if(ok(i)){const d=ps.length?Math.min(...ps.map(p=>km(p,i))):0;L.push([i,d])}
  /* 對方本國(首都那塊陸地)和集團軍所在那塊陸地上的城市排前面,海外殖民地排後面,各自再照距離 */const LM=landMass(),my=ps.length?LM[ps[0]]:-1,far=i=>{const O=N_(S.prov[i].c),cp=O?O.capital:null;return LM[i]===my||cp==null||cp<0||LM[i]===LM[cp]?0:1};
  L.sort((a,b)=>far(a[0])-far(b[0])||a[1]-b[1]);const R=L.slice(0,UI.tgtMore===A.id?40:10);/* 清單裡有哪個國家的城市,就一定列出那個國家的首都(原本只看距離,打波蘭時沒有華沙) */const cs=new Set(R.map(x=>S.prov[x[0]].c));
  for(const x of L)if(!R.includes(x)&&cs.has(S.prov[x[0]].c)&&N_(S.prov[x[0]].c)&&N_(S.prov[x[0]].c).capital===x[0])R.push(x);return R}/* 預設列最近的 10 個,按「更多城市」列到 40 個 */
function planHint(A){let el=document.getElementById('planhint');if(!el){el=document.createElement('div');el.id='planhint';el.style.cssText='position:absolute;top:10px;left:50%;transform:translateX(-50%);z-index:8;max-width:calc(100% - 20px);background:#7a2a1a;color:#fff;padding:6px 14px;border-radius:6px;font-size:13px;box-shadow:0 2px 8px #0008;pointer-events:none';($('mapwrap')||document.body).appendChild(el)}
  if(UI.planArmy==null||UI.spo&&UI.spo.pick)UI.planKeep=null;if(UI.planArmy==null){el.hidden=true;return}el.textContent=UI.spo&&UI.spo.pick?`選擇${A?A.n:'集團軍'}集中攻勢的目標:在地圖上右鍵點敵方省份,或從集團軍卡片的清單選。按 Esc 取消。`:UI.planKeep===UI.planArmy?`${A?A.n:'集團軍'}打下並守住:在地圖上右鍵點一座城,或從集團軍卡片的城市清單選。點自己的城就直接派師守住。按 Esc 取消。`:`設定${A?A.n:'集團軍'}的進攻目標:在地圖上右鍵點選敵方省份,或從集團軍卡片的城市清單選。${S.player&&N_(S.player).war.length?'':'還沒開戰:會記成開戰後目標。'}按 Esc 取消。`;el.hidden=false}
/* 操作說明:左邊選主題,右邊看內容;搜尋時列出所有主題裡符合的句子(內容在 help.js) */
function showHelp(){const H=helpTopics(UI.started?S.exp:UI.exp);let cur=Math.min(UI.helpT||0,H.length-1),q='';
  const m=$('modal');m.innerHTML=`<div class="card" id="help" role="dialog" aria-modal="true" aria-label="操作說明"><div class="row" style="border:0"><h2 class="grow">操作說明</h2><input id="helpq" type="search" placeholder="搜尋,例如:補給" aria-label="搜尋操作說明" autocomplete="off"><button data-close="1">關閉</button></div><div class="hsplit"><div class="hnav" role="tablist" aria-label="主題"></div><div class="hbody" id="helpc" role="tabpanel" tabindex="0"></div></div></div>`;
  const hi=x=>{if(!q)return esc(x);let r='',i=0,k;const lx=x.toLowerCase();while((k=lx.indexOf(q,i))>=0){r+=esc(x.slice(i,k))+`<mark>${esc(x.slice(k,k+q.length))}</mark>`;i=k+q.length}return r+esc(x.slice(i))};
  const sec=(t,L)=>`<section><h3>${hi(t)}</h3><ul>${L.map(x=>`<li>${hi(x)}</li>`).join('')}</ul></section>`;
  const draw=()=>{const R=q?H.map(([t,L],i)=>[i,t,t.toLowerCase().includes(q)?L:L.filter(x=>x.toLowerCase().includes(q))]).filter(r=>r[2].length):null;
    m.querySelector('.hnav').innerHTML=H.map(([t],i)=>`<button role="tab" data-ht="${i}" aria-selected="${!q&&i===cur}"${R&&!R.some(r=>r[0]===i)?' class="off"':''}>${esc(t)}</button>`).join('');
    const c=$('helpc');c.innerHTML=R?R.length?R.map(r=>sec(r[1],r[2])).join(''):`<p class="mut">沒有找到「${esc(q)}」。換個短一點的詞試試。</p>`:sec(...H[cur]);c.scrollTop=0};
  draw();m.hidden=false;const prev=UI.evOpen;UI.evOpen=true;const inp=$('helpq');inp.oninput=()=>{q=inp.value.trim().toLowerCase();draw()};
  m.onclick=e=>{const b=e.target.closest('[data-ht]');if(b){cur=UI.helpT=+b.dataset.ht;q=inp.value='';draw();const n=m.querySelector(`[data-ht="${cur}"]`);n&&n.focus();return}
    if(!e.target.closest('[data-close]'))return;m.onclick=null;m.hidden=true;UI.evOpen=prev;if(!prev&&UI.evq.length)nextEvent()}}
// 還沒完成的前置國策名稱(多選一的寫成「A 或 B」)
function focusMissing(N,f){const F=N.focus;return f[5].filter(r=>Array.isArray(r)?!r.some(x=>F.done.includes(x)):!F.done.includes(r)).map(r=>(Array.isArray(r)?r:[r]).map(x=>(focusById(N.tag,x)||[0,x])[1]).join(' 或 ')).join('、')}
/* 國策卡片第一行的結論:現在能不能選、還差什麼 */
function focusGist(N,f,st,PLK,PLK0){const F=N.focus,o=focusOpt(f),nmF=x=>(focusById(N.tag,x)||[0,x])[1],G='#a7d38c',W='#e8c07a',X='#b9b09a';
  if(st==='done')return[F.skip&&F.skip[f[0]]?'已收起(敵人已投降,沒有效果)':'已完成',G];if(st==='doing')return[`進行中,剩 ${Math.max(1,Math.ceil((focusDays(f,N)-F.prog)/focusRate(N)))} 天`,W];
  const ex=f[6].filter(x=>F.done.includes(x));if(ex.length)return[`🔒 永久鎖定:已選了互斥的「${ex.map(nmF).join('、')}」`,X];if(PLK0.has(f[0]))return['🔒 永久鎖定:這條路線已經放棄',X];
  if(PLK.has(f[0]))return[`🔒 和進行中的「${nmF(F.cur)}」互斥。取消它就可以改選`,X];
  if(focusAvail(N,f))return[o.inst?'現在可以選,當天生效':F.cur?`可以選,等「${nmF(F.cur)}」完成`:'現在可以選',G];
  const a=[],m=focusMissing(N,f);if(m)a.push(`先完成「${m}」`);if(o.cond&&!o.cond()){const t=o.cx?condShort(o.cx,N,m?1:2):o.ct;if(t)a.push(t)}return['還差:'+(a.join(';')||'條件未達成'),W]}
function showFocus(){const N=N_(S.player);const m=$('modal');const L=focusList(S.player);const F=N.focus=N.focus||{cur:null,prog:0,done:[]};
  // 欄位可以是半格(例如 0.5,放在兩欄中間):有半格時每欄拆成兩小格
  // 「前期/中後期」分頁:中後期國策(late)放另一頁,各自記住捲動位置與縮放;入口完成後預設打開中後期
  const LL=L.filter(f=>focusOpt(f).late),LP=L.filter(f=>focusOpt(f).post),LE=L.filter(f=>!focusOpt(f).late&&!focusOpt(f).post);
  const ent=LL.find(f=>!focusOpt(f).route),entDone=!!ent&&F.done.includes(ent[0]);
  if(!LL.length&&!LP.length)UI.ftab=null;else if(UI.ftab==null||UI.ftabTag!==S.player||!UI.evOpen){/* 每次重新打開國策樹(不是切換分頁):停在有國策可以選的那一頁;進行中的國策在哪一頁就停哪一頁 */
    const av=X=>X.some(f=>focusAvail(N,f));UI.ftab=F.cur?(LL.some(f=>f[0]===F.cur)?'late':LP.some(f=>f[0]===F.cur)?'post':'early'):!av(LE)&&!av(LL)&&av(LP)?'post':(entDone&&av(LL))||!av(LE)&&(entDone||av(LL))?'late':av(LE)?'early':entDone?'late':'early';UI.ftabTag=S.player}
  const isL=UI.ftab==='late';const isP=UI.ftab==='post'&&LP.length>0;if(isP)delete F.newP;else if(isL)delete F.newL;else delete F.newE;const Lv=!LL.length&&!LP.length?LE:isP?LP:isL?LL:LE,tzk=isP?'focusP':isL?'focusL':'focus';
  const x0=Math.floor(Math.min(...Lv.map(f=>f[3]))),y0=Math.min(...Lv.map(f=>f[4]));
  let tabs='';if(LL.length||LP.length){const heads=[...new Set(LL.map(f=>focusOpt(f).route).filter(r=>r&&r!=='共通'))].map(r=>LL.find(f=>focusOpt(f).route===r));
    const open=heads.filter(f=>{const o=focusOpt(f);/* 只看路線本身的條件,不看第一項自己的額外條件 */return o.rcond?o.rcond.f(N_(S.player)):(F.done.includes(f[0])||!o.cond||o.cond())}).length;
    tabs=`<div class="btns" role="tablist" style="margin:0 0 6px"><button class="sm${isL||isP?'':' pri'}" role="tab" aria-selected="${!isL&&!isP}" data-ftab="early">前期${F.newE&&(isL||isP)?'<b style="color:#e8c060">●有新國策</b>':''}${(n=>n?`(目前可推行 ${n} 項)`:'')(LE.filter(f=>focusAvail(N_(S.player),f)).length)}</button>${LL.length?`<button class="sm${isL?' pri':''}" role="tab" aria-selected="${isL}" data-ftab="late">中後期${F.newL&&!isL?'<b style="color:#e8c060">●有新國策</b>':''}${entDone?`(${open}/${heads.length} 條路線已開放${LL.some(f=>focusOpt(f).route==='共通')?',共通國策隨時可選':''}${(n=>n?`,目前可推行 ${n} 項`:',目前沒有可推行的國策(要等前置國策完成或條件達成)')(LL.filter(f=>focusAvail(N_(S.player),f)).length)})`:`(先完成入口國策「${ent?ent[1]:''}」)`}</button>`:''}${LP.length?`<button class="sm${isP?' pri':''}" role="tab" aria-selected="${isP}" data-ftab="post">戰後${F.newP&&!isP?'<b style="color:#e8c060">●有新國策</b>':''}${(n=>n?`(目前可推行 ${n} 項)`:'')(LP.filter(f=>focusAvail(N_(S.player),f)).length)}</button>`:''}</div>`}
  const sc=Lv.some(f=>f[3]%1)?2:1,cols=(Math.max(...Lv.map(f=>f[3]))-x0+1)*sc,rows=Math.max(...Lv.map(f=>f[4]))-y0+1;
  let h=`<div class="card act" id="tree" role="dialog" aria-modal="true"><div class="row" style="border:0"><h2 class="grow">${flagHTML(S.player,'big')} ${esc(nm(S.player))}的國策</h2>${tzHead(tzk)}<button data-close="1">關閉</button></div>${goneBar()}${tabs}<div class="small mut" style="margin:-2px 0 6px">${hasFocus2(S.player)?'一次推行一項。短 35 天、標準 70 天、重大 105 天(中後期國策 50、100、150 天) · 條件已達成的國策會自動略過':'一次推行一項。外交與政治類 35 天,其他 70 天'} · 標示「互斥」的國策只能選其一 · 「非歷史」路線電腦不會走</div>`;
  {const d=cpxLeft(N);if(d)h+=`<div class="btns small" style="margin:0 0 6px;align-items:center"><span style="color:#e8c27a">首都丟了:還有 ${d} 天可以決定,不影響正在做的國策</span><button class="sm pri" data-cpx="1">決定</button></div>`}
  {/* 現在可以選的國策:各頁合在一起列,點一下跳到那張卡片 */const A=L.filter(f=>focusAvail(N,f));h+=`<div class="btns small" id="fnow" style="align-items:center;max-height:62px;overflow:auto;margin:0 0 6px"><span class="mut">${F.cur?`「${esc((focusById(S.player,F.cur)||[0,''])[1])}」完成後可以選(按一下看卡片):`:'現在可以選的(按一下看卡片):'}</span>${A.length?A.map(f=>`<button class="sm ghost" data-fgo="${f[0]}" title="${esc(f[2])}">${esc(f[1])} <span class="mut">${focusOpt(f).inst?'當天生效':focusDays(f,N)+' 天'}${f[6].length?' · 互斥':''}</span></button>`).join(''):'<span>沒有。每張卡片的第一行寫了還差什麼</span>'}</div>`}
  h+=`<div class="tscroll"><div class="tgrid" id="fg" style="grid-template-columns:repeat(${cols},minmax(${140/sc}px,${210/sc}px));justify-content:safe center;gap:26px ${10/sc}px;margin:0 auto;min-width:${cols*140/sc+(cols-1)*10/sc}px"><svg class="tsvg" id="fsvg"></svg>`;
  const PLK=focusPermLock(N,L),PLK0=focusPermLock(N,L,true);
  for(const f of Lv){const st=F.done.includes(f[0])?'done':F.cur===f[0]?'doing':focusAvail(N,f)&&(!F.cur||focusOpt(f).inst)?'':'lock';
    const o=focusOpt(f),fd=focusDays(f,N);const lost=st==='done'||st==='doing'?[]:focusLockOut(N,L,f);const ex=f[6].length?`<br><span style="color:#e8a07a">互斥:${f[6].map(x=>(focusById(S.player,x)||[0,x])[1]).join('、')}${lost.length?`(選了這項,連同後續共 ${lost.length} 項國策將無法選擇)`:''}</span>${st!=='done'&&st!=='doing'&&!PLK.has(f[0])&&f[6].some(x=>!F.done.includes(x)&&F.cur!==x)?`<br><span class="small" data-fprev="${f[0]}" style="color:#9fc3e0;text-decoration:underline;cursor:pointer">比較路線 ▸</span>`:''}`:'';
    const pre=f[5].some(Array.isArray)?`<br><span class="mut">前置:${f[5].map(r=>Array.isArray(r)?r.map(x=>(focusById(S.player,x)||[0,x])[1]).join(' 或 '):(focusById(S.player,r)||[0,r])[1]).join('、')}</span>`:'';
    const cnd=(o.ct?`<br><span style="color:${o.cond&&!o.cond()?'#e8a07a':'#a7d38c'}">條件:${esc(o.ct)}</span>`:'')+(o.vs&&st!=='done'?`<br><span style="color:#9fc3e0">${o.vs.map(nm).join('、')}投降,或停戰後換到我方陣營(停戰滿 180 天也算)時自動收起</span>`:'')+(x=>x?`<br><span style="color:#d9b36c">${esc(x)}</span>`:'')(st==='done'?'':focusWarTxt(N,f))+(x=>x?`<br><span style="color:#d9b36c">${esc(x)}</span>`:'')(st!=='done'&&o.now?o.now(N):'')+(o.bt?`<br><span style="color:#9fc3e0">已達成即略過:${esc(o.bt)}(${o.bypass()?'已達成':'目前還沒達成'})</span>`:'');
    // 前置國策本身的條件(還沒完成的前置,往上找到最多 3 層):避免只看到「前置:X」卻不知道 X 要等交戰
    const pc=[];if(st!=='done'&&st!=='doing'&&!o.late){/* 中後期國策:入口的條件只寫在入口卡片上,不在每張卡片重複 */const seen=new Set();const walk=(ids,dep)=>{if(dep>3)return;for(const r of ids.flat()){if(seen.has(r)||F.done.includes(r))continue;seen.add(r);const g=focusById(S.player,r);if(!g)continue;const go=focusOpt(g);if(go.ct&&go.cond&&!go.cond())pc.push(`${g[1]}:${go.ct}`);walk(g[5],dep+1)}};walk(f[5],1)}
    const pcH=(pc.length?`<br><span style="color:#d9b36c">前置國策的條件:${esc(pc.join(';'))}</span>`:'')+(!o.late&&typeof FOCUS2NEED!=='undefined'&&FOCUS2NEED[S.player]&&FOCUS2NEED[S.player][f[0]]?`<br><span style="color:#9fc3e0">中後期的「${esc(FOCUS2NEED[S.player][f[0]].join('」「'))}」需要這項</span>`:'');
    const p2d=S.exp?p2FocusCard(N,f,fd,st):{tag:'',html:'',tip:''};
    const tier=o.tier?`<div style="margin-bottom:3px"><span class="tag"${p2d.tip?` title="${esc(p2d.tip)}"`:''}>${BRANCH_N[o.branch]?BRANCH_N[o.branch]+' · ':''}${o.inst?'當天生效':TIER_N[o.tier]+' '+(p2d.tag||fd+' 天')}</span>${o.alt&&!o.hh?' <span class="tag">非歷史</span>':''}${o.route?` <span class="tag" style="background:#3a3326">${esc(o.route==='共通'?'中後期共通':'路線:'+o.route)}</span>`:''}</div>`:'';
    const sv=F.saved&&F.saved[f[0]]?`(已有進度 ${Math.floor(F.saved[f[0]])} 天)`:'';
    const why=!N.alive?sv:st==='doing'?`${pct(F.prog/fd)} · 再點一次可取消`:o.inst&&focusAvail(N,f)?'點擊當天生效,不影響正在做的國策':focusAvail(N,f)&&!F.cur?`點擊開始 · ${fd} 天`+sv:sv;
    const gs=focusGist(N,f,st,PLK,PLK0);
    h+=`<button class="tech ${st}${PLK.has(f[0])&&st==='lock'?' perm':''}${o.alt&&!o.hh?' alt':''}${o.branch?' br-'+o.branch:''}" data-f="${f[0]}" id="f_${f[0]}" title="${esc(o.flavor||'')}" style="grid-row:${f[4]-y0+1};grid-column:${(f[3]-x0)*sc+1} / span ${sc}">${tier}${o.alt&&!o.hh&&!o.tier?'<span class="tag" style="float:right">非歷史</span>':''}<b>${esc(f[1])}</b><span class="fgist" style="display:block;font-weight:700;color:${gs[1]}">${esc(gs[0])}</span>${o.flavor?`<span class="mut" style="display:block;font-style:italic">${esc(o.flavor)}</span>`:''}${esc(f[2])}${ex}${pre}${cnd}${pcH}${p2d.html}${why?`<br><span class="mut">${why}</span>`:''}</button>`}
  const sc0=m.querySelector('.tscroll');UI.fscr=UI.fscr||{};if(sc0&&m.querySelector('#fg')&&UI.ftabShown)UI.fscr[UI.ftabShown]=[sc0.scrollLeft,sc0.scrollTop];const keep=UI.fscr[tzk]&&m.querySelector('#fg')?UI.fscr[tzk]:null;
  h+='</div></div></div>';m.innerHTML=h;m.hidden=false;UI.evOpen=true;treeZoomInit(m,tzk,$('fg'));UI.ftabShown=tzk;
  if(keep){const s2=m.querySelector('.tscroll');s2.scrollLeft=keep[0];s2.scrollTop=keep[1]}
  else if(isL&&ent&&$('f_'+ent[0])){/* 第一次打開中後期:把入口國策捲到畫面中間 */const s2=m.querySelector('.tscroll'),e=$('f_'+ent[0]),a=e.getBoundingClientRect(),r=s2.getBoundingClientRect();s2.scrollLeft+=a.left+a.width/2-(r.left+r.width/2)}
  requestAnimationFrame(()=>{const g=$('fg'),sv=$('fsvg');if(!g)return;const z=tzGet('focus');const g0=g.getBoundingClientRect();const R=el=>{const r=el.getBoundingClientRect();return{left:(r.left-g0.left)/z,right:(r.right-g0.left)/z,top:(r.top-g0.top)/z,bottom:(r.bottom-g0.top)/z,width:r.width/z,height:r.height/z}};const gr={left:0,top:0};sv.setAttribute('width',g.scrollWidth);sv.setAttribute('height',g.scrollHeight);let p='';
    for(const f of Lv)for(const r of f[5].flat()){if(!$('f_'+r))continue;const a=R($('f_'+r)),b=R($('f_'+f[0]));const x0=a.left+a.width/2-gr.left,y0=a.bottom-gr.top,x1=b.left+b.width/2-gr.left,y1=b.top-gr.top,ym=y1-12;p+=`<path data-a="${r}" data-b="${f[0]}" d="M${x0},${y0} V${ym} H${x1} V${y1}" stroke="#6b7560" stroke-width="2" fill="none"/>`}sv.innerHTML=p});
  treeHover(m,'f',id=>{const f=focusById(S.player,id);return f?f[5].flat():[]});
  m.onclick=e=>{if(e.target.closest('[data-cpx]')){closeTree(m);window.cpxShow();return}if(e.target.closest('[data-close]')){closeTree(m);return}
    const gj=e.target.closest('[data-fgo]');if(gj){const id=gj.dataset.fgo,o=focusOpt(focusById(S.player,id)),t=o.post?'post':o.late?'late':'early';if(UI.ftab!=null&&UI.ftab!==t){UI.ftab=t;showFocus()}const c=$('f_'+id),s2=m.querySelector('.tscroll');if(c){const a=c.getBoundingClientRect(),r=s2.getBoundingClientRect();s2.scrollLeft+=a.left+a.width/2-(r.left+r.width/2);s2.scrollTop+=a.top+a.height/2-(r.top+r.height/2);c.style.outline='3px solid #e8c060';setTimeout(()=>{c.style.outline=''},2500)}return}
    const tb=e.target.closest('[data-ftab]');if(tb){if(tb.dataset.ftab!==UI.ftab){UI.ftab=tb.dataset.ftab;showFocus()}return}
    if(treeDragged())return;
    const pv=e.target.closest('[data-fprev]');if(pv){const L0=focusList(S.player),pf=focusById(S.player,pv.dataset.fprev);if(!pf)return;const can=N.alive&&!F.cur&&focusAvail(N,pf);
      askYes(`「${pf[1]}」和${pf[6].map(x=>'「'+((focusById(S.player,x)||[0,x])[1])+'」').join('、')}互斥,只能選一項。下面是每個選項之後的國策:`,can?'開始「'+pf[1]+'」':'',can?'先不要':'關閉',focusRouteHTML(N,L0,pf)).then(ok=>{if(ok&&can&&startFocus(N,pf[0])){toast('開始推行國策:'+pf[1],'good');showFocus();renderPane(true)}});return}
    const b=e.target.closest('[data-f]');if(!b)return;if(!N.alive){toast(goneNo(),'warn');return}
    if(F.cur===b.dataset.f){const cf=focusById(S.player,F.cur);askYes(`停止「${cf[1]}」?\n進度會保留,之後再選會接著做。`,'停止','繼續這項國策').then(ok=>{if(ok){cancelFocus(N);toast('已停止國策:'+cf[1]+'(進度保留)','');showFocus();renderPane(true)}});return}
    if(F.cur&&!(x=>x&&focusOpt(x).inst)(focusById(S.player,b.dataset.f))){toast('一次只能推行一項國策。若要換一項,先再點一次進行中的國策,把它停止。','warn');return}
    const ff=focusById(S.player,b.dataset.f);
    // 鎖住的國策:說清楚為什麼不能開始(原本點了沒有任何反應)
    if(ff&&!F.done.includes(ff[0])&&!focusAvail(N,ff)){const o2=focusOpt(ff);const mx=ff[6].filter(x=>F.done.includes(x)).map(x=>(focusById(S.player,x)||[0,x])[1]);
      const need=focusMissing(N,ff);toast(`「${ff[1]}」還不能開始:`+(mx.length?`已選了互斥的「${mx.join('、')}」`:need?`需要先完成「${need}」`:o2.cond&&!o2.cond()?`條件未達成${o2.ct?'('+o2.ct+')':''}`:'條件未達成'),'warn');return}
    const go=()=>{if(startFocus(N,b.dataset.f)){toast((ff&&focusOpt(ff).inst?'國策生效:':'開始推行國策:')+focusById(S.player,b.dataset.f)[1],'good');showFocus();renderPane(true)/* 暫停中也立刻更新頂部待辦與總覽 */}};const lost=ff&&focusAvail(N,ff)?focusLockOut(N,focusList(S.player),ff):[];
    if(lost.length)askYes(`「${ff[1]}」和其他國策互斥。選了之後,其他選項連同後續共 ${lost.length} 項國策將無法再選。確定要開始嗎?(按「選這條路線並開始」才會開始;按取消則不開始)`,'選這條路線並開始','取消',focusRouteHTML(N,focusList(S.player),ff)).then(ok=>{if(ok)go()});else go()}}

// ---------- 戰爭報告 ----------
/* 我國結算(戰爭報告最上面,遊戲結束時也會打開):開局到現在的變化、戰果、盟友存活、在大國中的排名 */
function repSumHTML(){const t=S.player,N=t&&N_(t);if(!N)return'';const z=S.pl0&&S.pl0.t===t?S.pl0:null;const div=S.units.filter(u=>u.tag===t).length;/* 含海上的師,和上方、下面的表格相同 */
  const ch=(a,b)=>z?`${a} → <b>${b}</b>`:`<b>${b}</b>`;const st=N.stat||{};
  const CA=S.over&&S.capAl||null;/* 投降結束:用投降當下的盟友,不用投降後的陣營 */const al=CA?CA.al.filter(alive):Object.values(S.nations).filter(X=>X.alive&&X.tag!==t&&allied(t,X.tag)&&X.major).map(X=>X.tag),lost=(S.caps||[]).filter(c=>c.t!==t&&c.main&&(CA?CA.en.includes(c.main):atWar(t,c.main)));/* 用投降當時的國名:之後可能改名成傀儡政府 */const lostN=[...new Map(lost.map(c=>[c.t,c.n||nm(c.t)])).values()];
  const rk=k=>{const L=HIST_TAGS.map(x=>N_(x)).filter(X=>X&&X.alive);if(!L.some(X=>X.tag===t))L.push(N);L.sort((a,b)=>k(b)-k(a));return L.findIndex(X=>X.tag===t)+1+' / '+L.length};
  const d=z?dateOf(z.d):null;
  return `<div style="border:1px solid #4a5a44;border-radius:8px;padding:8px 10px;margin:6px 0 10px;background:#232a20"><b>${flagHTML(t,'s')} ${esc(nm(t))}結算</b>${N.alive?'':' <span style="color:#e8a07a">(已投降)</span>'} <span class="small mut">${d?`從 ${d.y}/${d.m}/${d.d} 到 ${dstr(S.day)}`:dstr(S.day)}</span>
    <div class="small" style="margin-top:4px">勝利點 ${ch(z&&z.vp,N.vp)} · 省份 ${ch(z&&z.pv,N.provs)} · 軍工廠 ${ch(z&&z.mil,N.cMil)} · 師團 ${ch(z&&z.div,div)}</div>
    <div class="small">殲滅敵軍 <b>${st.killDiv||0}</b> 師${st.asKill?` · 協助殲滅 <b>${st.asKill}</b> 師`:''} · 被殲滅 <b>${st.lostDiv||0}</b> 師${st.capt?` · 被俘 <b>${st.capt}</b> 師`:''} · 傷亡人力 <b>${st.mpLoss!=null?fmtK(st.mpLoss):'—'}</b></div>
    <div class="small">在大國中排名:勝利點第 ${rk(X=>X.vp)}、軍工廠第 ${rk(X=>X.cMil)}${N.war.length?` · 交戰中:${N.war.filter(alive).map(x=>esc(nm(x))).join('、')}`:' · 目前和平'}</div>
    <div class="small">盟友大國存活:${al.length?al.map(x=>esc(nm(x))).join('、'):'沒有'}${lost.length?` · 向目前敵國投降的國家:${lostN.map(esc).join('、')}`:''}</div></div>`}
const REP_COL=['#338ced','#e76624','#00a888','#d28e05','#e24d8b','#0aac23','#9887ef','#eb6263'];
/* 圖表的線從開局畫起:標本名;投降後成為附屬國而改名的,圖例註明從什麼時候起叫什麼(原本整條線都用現在的名字)。提示框用那一天的國名 */
const repLeg=t=>{const n0=nm0(t),n1=nm(t);if(n1===n0)return esc(n0);const c=(S.caps||[]).filter(c=>c.t===t).pop(),x=c?dateOf(c.d):null;return `${esc(n0)}<span class="mut">(${x?`${x.y}/${x.m} 起:`:'現在是'}${esc(n1)})</span>`};
/* 各大國現況:投降後改了名的,補上原本是哪一國(殲敵、損失、傷亡從開局算起,包含改名以前) */
const repOld=t=>{const n0=nm0(t);if(nm(t)===n0)return'';const c=(S.caps||[]).filter(c=>c.t===t).pop(),x=c?dateOf(c.d):null;return `<br><span class="small mut">原本是${esc(n0)}${x?`,${x.y}/${x.m} 投降`:''}</span>`};
const REP_M=[['軍工廠',0],['師團',1],['勝利點',2],['飛機',3]];
function showReport(){const m=$('modal');UI.repM=UI.repM||0;const H=S.hist||[];const mi=REP_M[UI.repM][1];
  let h=`<div class="card" id="rep" role="dialog" aria-modal="true"><div class="row" style="border:0"><h2 class="grow">戰爭報告${S.gseed!=null?` <span class="small mut" title="開新局時輸入這個種子,開局的隨機結果會相同">種子 ${S.gseed}</span>`:''} <span class="small mut" style="font:400 13px sans-serif">${dstr(S.day)}</span></h2>${S.epi&&S.epi.P&&S.epi.P.length?'<button data-epi="1">戰後號外</button>':''}${S.aft&&S.aft.P.length?`<button data-aft="1">${S.aft.P[S.aft.P.length-1].g?'沒有我們的地圖':'後來的樣子'}</button>`:''}<button data-close="1">關閉</button></div>`;
  h+=repSumHTML();
  h+=`<div class="btns" role="group" aria-label="指標">${REP_M.map(([n],i)=>`<button class="sm${i===UI.repM?' pri':''}" data-rm="${i}">${n}</button>`).join('')}</div>`;
  if(H.length<2)h+=`<p class="mut">每月 1 日記錄一次各大國的數據,遊戲進行一個月後就會出現圖表。</p>`;
  else{const W=1080,Ht=300,L=46,R=70,T=12,B=26;const d0=H[0].d,d1=H[H.length-1].d;let mx=1;for(const r of H)for(const t of HIST_TAGS)if(r.v[t])mx=Math.max(mx,r.v[t][mi]);
    const nice=x=>{const p=Math.pow(10,Math.floor(Math.log10(x)));for(const k of[1,2,2.5,5,10])if(k*p>=x)return k*p;return 10*p};mx=nice(mx*1.05);
    const X=d=>L+(W-L-R)*(d-d0)/Math.max(1,d1-d0),Y=v=>T+(Ht-T-B)*(1-v/mx);
    let s=`<svg id="repsvg" viewBox="0 0 ${W} ${Ht}" width="100%" role="img" aria-label="各大國${REP_M[UI.repM][0]}變化" style="display:block;font:11px sans-serif">`;
    for(let k=0;k<=4;k++){const v=mx*k/4,y=Y(v);s+=`<line x1="${L}" x2="${W-R}" y1="${y}" y2="${y}" stroke="#394033" stroke-width="1"/><text x="${L-6}" y="${y+4}" text-anchor="end" fill="#a9a28c">${Math.round(v)}</text>`}
    {/* 橫軸:跨度短時標月份,長時只標年 */const mo=(d1-d0)/30.4,stp=mo<=12?1:mo<=24?3:mo<=48?6:12;for(let yr=1936;yr<=dateOf(d1).y+1;yr++)for(let mm=1;mm<=12;mm+=stp){const d=dayOf(yr,mm,1);if(d<d0||d>d1)continue;s+=`<text x="${X(d)}" y="${Ht-6}" text-anchor="middle" fill="#a9a28c"${mm===1?' font-weight="bold"':''}>${mm===1?yr:mm+'月'}</text>`}}
    const ends=[];
    HIST_TAGS.forEach((t,ci)=>{let path='',pen=false,last=null;for(const r of H){const v=r.v[t];if(!v){pen=false;continue}path+=(pen?'L':'M')+X(r.d).toFixed(1)+','+Y(v[mi]).toFixed(1);pen=true;last=[r.d,v[mi]]}
      s+=`<path d="${path}" fill="none" stroke="${REP_COL[ci]}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;if(last)ends.push([t,ci,Y(last[1]),X(last[0])])});
    ends.sort((a,b)=>a[2]-b[2]);for(let i=1;i<ends.length;i++)if(ends[i][2]-ends[i-1][2]<13)ends[i][2]=ends[i-1][2]+13;
    for(const[t,ci,y,x]of ends)s+=`<text x="${W-R+6}" y="${y+4}" fill="#ece4cf">${esc(nm0(t))}</text>`;
    s+=`<line id="repx" y1="${T}" y2="${Ht-B}" stroke="#a9a28c" stroke-width="1" visibility="hidden"/><rect x="${L}" y="${T}" width="${W-L-R}" height="${Ht-T-B}" fill="transparent" id="rephit"/></svg>`;
    h+=`<div class="row" style="border:0;flex-wrap:wrap;gap:12px;font-size:12px">${HIST_TAGS.map((t,ci)=>`<span><span style="display:inline-block;width:14px;height:3px;border-radius:2px;background:${REP_COL[ci]};vertical-align:middle"></span> ${flagHTML(t,'s')} ${repLeg(t)}</span>`).join('')}</div>`;
    h+=`<div style="position:relative">${s}<div id="reptip" class="small" style="position:absolute;pointer-events:none;background:#262b23;border:1px solid #394033;border-radius:6px;padding:6px 8px;display:none;white-space:nowrap"></div></div>`}
  // 表格
  h+=`<h2 style="font-size:16px;margin-top:14px">各大國現況</h2><div style="overflow-x:auto"><table class="rep"><thead><tr><th>國家</th><th>狀態</th><th>軍工廠</th><th>師團</th><th>勝利點</th><th>飛機</th><th>艦艇</th><th>殲敵師團</th><th>損失師團</th><th title="補充部隊用掉的人力,加上師團被消滅時剩下的兵力。比「損失師團」更能反映實際消耗:進攻方打不下來只會停下、之後補滿兵力,不會被算成損失師團。">傷亡人力</th></tr></thead><tbody>`;
  for(const t of HIST_TAGS){const N=N_(t);if(!N)continue;const ships=S.fleets.filter(f=>f.tag===t).reduce((a,f)=>a+Object.values(f.ships).reduce((x,y)=>x+y,0),0);
    h+=`<tr${t===S.player?' style="background:#2f3a28"':''}><td>${flagHTML(t,'s')} ${esc(nm(t))}${repOld(t)}</td><td>${N.alive?(N.war.length?'<span style="color:#e8a07a">交戰中</span>':'和平'):'<span class="mut">已投降</span>'}</td><td>${N.alive?N.cMil+(lendOf(N)?`<span class="small mut">(${lendOf(N)>0?'+':'−'}${Math.abs(lendOf(N))} ${lendOf(N)>0?'外援':'援外'})</span>`:''):'—'}</td><td>${N.alive?S.units.filter(u=>u.tag===t).length:'—'}</td><td>${N.alive?N.vp:'—'}</td><td>${N.alive?fmt(N.stock.ftr+N.stock.cas+N.stock.bmb+N.stock.nav+N.stock.trp):'—'}</td><td>${N.alive?ships:'—'}</td><td>${N.stat.killDiv}</td><td>${N.stat.lostDiv}</td><td>${N.stat.mpLoss!=null?fmtK(N.stat.mpLoss):'—'}</td></tr>`}
  h+=`</tbody></table></div><p class="small mut">「損失師團」只算整個師被消滅(通常是被包圍);「傷亡人力」是補充兵力與被消滅部隊的人力合計,較能反映雙方真正的消耗。舊存檔從 0.33.1 起才開始累計傷亡人力。${HIST_TAGS.some(t=>N_(t)&&repOld(t))?'投降後改名的國家,殲敵、損失和傷亡從開局算起,包含改名以前。':''}</p>`;
  const caps=S.caps||[];
  h+=`<h2 style="font-size:16px;margin-top:14px">投降紀錄(${caps.length})</h2>`+(caps.length?caps.map(c=>`<div class="small">${dstr(c.d)} · ${flagHTML(c.t,'s')} ${c.t==='SPA'&&c.main==='NSP'?'西班牙共和政府向佛朗哥的國民軍投降':esc(c.n||NATION_DEF[c.t][0])+'向'+esc(c.mn||nm(c.main))+'投降'}</div>`).join(''):'<p class="small mut">目前還沒有國家投降。</p>');
  const big=chronFoldBig(S.log.filter(l=>(l.kind==='big'||l.kind==='lead')&&!/投降了!/.test(l.msg))).slice(0,25);
  {const C=chronFold(S.chron||[]);const ic=CHRON_IC;h+=`<div class="row" style="border:0;margin-top:14px"><h2 class="grow" style="font-size:16px">${esc(nm(S.player))}編年史(${C.length})</h2><button class="sm" data-mail="1">✉️ 信箱(${mailBox().length})</button>${mailBox().length?`<button class="sm" data-covp="1" title="挑中的信會放在戰爭回憶錄的最後一頁">${mailCov()?'換一封封底':'挑一封信當封底'}</button>`:''}${C.length?'<button class="sm" data-memo="1">按年份翻閱(戰爭回憶錄)</button>':''}</div>`+(C.length?`<div style="max-height:320px;overflow:auto">${C.map(l=>`<div class="small"><span class="mut">${dstr(l.d)}</span> ${ic[l.k]||'·'} ${esc(l.msg)}</div>`).join('')}</div>`:'<p class="small mut">還沒有記錄。宣戰、城市得失、援助、和會、重要國策等會自動記在這裡。</p>')}
  h+=`<h2 style="font-size:16px;margin-top:14px">世界大事記</h2>`+big.map(l=>`<div class="small"><span class="mut">${dstr(l.d)}</span> ${esc(l.msg)}</div>`).join('');
  h+='</div>';m.innerHTML=h;m.hidden=false;UI.evOpen=true;
  const hit=$('rephit');if(hit){const sv=$('repsvg'),tip=$('reptip'),xl=$('repx');
    hit.onmousemove=e=>{const r=sv.getBoundingClientRect(),sx=1080/r.width,px=(e.clientX-r.left)*sx;let best=H[0],bd=1e9;
      const W=1080,L=46,R=70,d0=H[0].d,d1=H[H.length-1].d;for(const row of H){const x=L+(W-L-R)*(row.d-d0)/Math.max(1,d1-d0);if(Math.abs(x-px)<bd){bd=Math.abs(x-px);best=row}}
      const x=L+(W-L-R)*(best.d-d0)/Math.max(1,d1-d0);xl.setAttribute('x1',x);xl.setAttribute('x2',x);xl.setAttribute('visibility','visible');
      const rows=HIST_TAGS.map((t,ci)=>[t,ci,best.v[t]?best.v[t][mi]:null]).sort((a,b)=>(b[2]??-1)-(a[2]??-1));
      tip.innerHTML=`<b>${dstr(best.d)}</b>`+rows.map(([t,ci,v])=>`<div><span style="display:inline-block;width:10px;height:3px;background:${REP_COL[ci]};vertical-align:middle"></span> ${esc(cityNm(t,best.d))} <b style="float:right;margin-left:12px">${v==null?'已投降':v}</b></div>`).join('');
      tip.style.display='block';const left=x/sx;tip.style.left=(left>r.width*.6?left-tip.offsetWidth-12:left+12)+'px';tip.style.top='8px'};
    hit.onmouseleave=()=>{tip.style.display='none';xl.setAttribute('visibility','hidden')}}
  m.onclick=e=>{if(e.target.closest('[data-close]')){m.hidden=true;UI.evOpen=false;m.onclick=null;renderPane(true);if(epiReturn())return;if(UI.evq.length)nextEvent();return}
    if(e.target.closest('[data-memo]')){showMemoir(1);return}if(e.target.closest('[data-mail]')){showMail(1);return}if(e.target.closest('[data-covp]')){showMail(1,1);return}
    if(e.target.closest('[data-aft]')){UI.epiBack=null;m.hidden=true;UI.evOpen=false;m.onclick=null;window.aftShow(S.aft.P[S.aft.P.length-1]);return}
    if(e.target.closest('[data-epi]')){UI.epiBack=null;m.hidden=true;UI.evOpen=false;m.onclick=null;window.epiShow(S.epi.P[S.epi.P.length-1]);return}
    const b=e.target.closest('[data-rm]');if(b){UI.repM=+b.dataset.rm;showReport()}}}
// ---------- 戰爭回憶錄:把我國編年史按年份翻閱(只讀紀錄,不影響遊戲) ----------
const CHRON_IC={war:'⚔️',win:'🏳️',loss:'💀',aid:'🤝',dip:'🕊️',focus:'📜',gen:'🎖️',ask:'📨',hold:'🛡️',mail:'✉️',flip:'🔁'};
const MEMO_SUM=[['win','勝利'],['loss','損失'],['war','開戰'],['hold','堅守'],['gen','將領離開'],['aid','援助'],['ask','求援'],['mail','來信'],['dip','外交'],['focus','國策'],['flip','反覆易手']];
/* 歸還土地:勾選要還的省份,先列出會失去什麼 */
/* 可以讓它復國的亡國:原本的首都在我國手上 */
function retDeadHTML(){const L=retDead(S.player);return L.length?'<div class="small mut" style="margin:6px 0 2px">可以歸還土地、讓它復國的國家</div>'+L.map(t=>`<div class="row small">${flagHTML(t,'s')}<span class="grow"><b>${esc(nm(t))}</b> <span class="mut">已滅亡 · 我國手上有 ${retList(S.player,t).length} 省</span></span><button class="sm" data-act="retland" data-k="${t}">歸還土地</button></div>${typeof afHTML==='function'?afHTML(t):''}`).join(''):''}
/* 預設只勾佔領中的省(擁有權還是對方的);全部都已經是我國的,一個都不勾。復國要連首都一起還,所以全勾。o:從代表的視窗打開(n 說明、ok 還了之後、no 取消) */
function showRet(t,o){const m=$('modal'),me=S.player,L=retList(me,t);if(!L.length)return;const on=new Set(alive(t)?L.filter(i=>S.prov[i].o!==me):L);
  const close=()=>{m.hidden=true;UI.evOpen=false;m.onclick=null;m.onchange=null;UI.dirty=true;renderPane(true);if(UI.evq.length)nextEvent()};
  const sum=()=>{const A=[...on];let civ=0,mil=0,dock=0,vp=0,n=0;const rs={};for(const i of A){const q=S.prov[i];civ+=q.civ||0;mil+=q.mil||0;dock+=q.dock||0;vp+=PV[i]||0;for(const k in PR[i]||{})rs[k]=(rs[k]||0)+PR[i][k]}for(const u of S.units)if(u.tag===me&&!u.sea&&on.has(u.p))n++;
    const dead=!alive(t),own=!dead&&N_(t).over===me,al=allied(me,t)||own||dead&&!!N_(me).fac,dw=retTension(me,t,A.length),lose=[civ&&`民用工廠 ${civ}`,mil&&`軍工廠 ${mil}`,dock&&`造船廠 ${dock}`,vp&&`勝利點 ${vp}`,...Object.keys(rs).filter(k=>rs[k]>=.1).map(k=>`${RES[k]} ${Math.round(rs[k]*10)/10}`)].filter(Boolean);
    return `歸還 ${A.length} / ${L.length} 省\n・我國失去:${lose.join('、')||'沒有工廠或資源'}${(b=>b?`\n・${b}`:'')(billAfter(N_(me),A.reduce((s,i)=>s+(S.prov[i].c===me?S.prov[i].civ||0:0),0),A.reduce((s,i)=>s+(S.prov[i].c===me?S.prov[i].mil||0:0),0)))}\n・世界緊張度:${dw?`−${dw}`:own?'不變(對方是我國的附屬國)':'不變'}\n・${dead?`${nm(t)}復國(要包含原本的首都${pname(MAP.caps[t])})${N_(me).fac?`,加入${S.fac[N_(me).fac].n}`:''}`:`${nm(t)}加入我國陣營的意願 +${INV_W.ret}`}\n・${n?al?`當地我軍 ${n} 個師:對方和我國同一陣營,留在原地`:`當地我軍 ${n} 個師會撤到最近的我國省份`:'當地沒有我軍'}`};
  m.innerHTML=`<div class="card act" id="retbox" style="width:min(560px,94vw);padding:16px 20px" role="dialog" aria-modal="true"><h2 style="margin:0 0 6px">歸還土地給${esc(nm(t))}</h2><div class="btns"><button class="sm" data-rall="1">全選</button><button class="sm" data-rall="0">全部不選</button></div><div style="max-height:40vh;overflow:auto">${L.map(i=>{const q=S.prov[i],x=[q.civ&&`民用 ${q.civ}`,q.mil&&`軍工 ${q.mil}`,q.dock&&`造船 ${q.dock}`].filter(Boolean).join(' · ');return`<label class="row small" style="gap:8px;cursor:pointer"><input type="checkbox" data-rp="${i}"${on.has(i)?' checked':''}><span class="grow"><b>${esc(pname(i))}</b>${q.o!==me?' <span class="mut">(佔領中)</span>':''}</span><span class="mut">${x}${PV[i]?`${x?' · ':''}勝利點 ${PV[i]}`:''}</span></label>`}).join('')}</div><p id="retsum" style="white-space:pre-line;line-height:1.6;margin:10px 0">${esc(sum())}</p>${o?`<p class="small">${esc(o.n)}</p>`:''}<p class="small mut">${alive(t)?'預設只勾佔領中的省份,我國已經擁有的要自己勾。':''}歸還之後不能反悔。</p><div class="btns" style="justify-content:flex-end"><button class="ghost" data-close="1">取消</button><button class="pri" data-rgo="1"${on.size?'':' disabled'}>歸還</button></div></div>`;
  m.hidden=false;UI.evOpen=true;const upd=()=>{$('retsum').textContent=sum();m.querySelector('[data-rgo]').disabled=!on.size};
  m.onchange=e=>{const c=e.target.closest('[data-rp]');if(!c)return;if(c.checked)on.add(+c.dataset.rp);else on.delete(+c.dataset.rp);upd()};
  m.onclick=e=>{if(e.target.closest('[data-close]')){close();if(o)o.no();return}const a=e.target.closest('[data-rall]');if(a){on.clear();if(a.dataset.rall==='1')L.forEach(i=>on.add(i));m.querySelectorAll('[data-rp]').forEach(c=>c.checked=on.has(+c.dataset.rp));upd();return}
    if(e.target.closest('[data-rgo]')&&on.size){const r=retLand(me,t,[...on]);if(r.ok&&o)o.ok();close();if(!r.ok&&o)o.no();toast(r.ok?`已把 ${r.n} 省歸還給${nm(t)}。`:`沒有歸還:${r.why}。`,r.ok?'good':'warn')}}}
window.showRet=showRet;window.decPreview=(...a)=>decPreview(...a);/* 測試用 */
/* 信箱:收過的信集中在一起,新的在上面(只讀) */
function mailCard(q,i,pick){return `<div style="border:1px solid ${q.pin?'#8a7a3c':'#394033'};border-radius:6px;padding:8px 10px;margin:0 0 8px;display:flow-root">${postHTML(q)}<div class="small mut">${q.t&&NATION_DEF[q.t]?flagHTML(q.t,'s')+' ':''}<b style="color:#ece4cf">${esc(q.h)}</b> · ${dstr(q.d)}${pick?'':` <button class="sm" data-pin="${i}" aria-pressed="${!!q.pin}" title="${q.pin?'取消釘選':'釘起來,排在最上面'}" style="padding:1px 7px;margin-left:6px">${q.pin?'取消釘選':'📌 釘起來'}</button>`}</div><div style="margin-top:4px;white-space:pre-wrap">${esc(q.x)}</div>${q.w?`<div class="small mut" style="margin-top:4px">${esc(q.w)}</div>`:''}${pick?`<div class="btns" style="margin-top:6px"><button class="sm${q.cov?' pri':''}" data-cov="${i}">${q.cov?'已經是封底(按一下拿掉)':'用這封當封底'}</button></div>`:''}</div>`}
/* pick:挑一封當回憶錄的封底。釘選和封底記在信上,跟著存檔;不影響遊戲 */
function showMail(back,pick){const m=$('modal'),B=mailBox(),L=B.map((q,i)=>[q,i]).reverse();if(back!=null){UI.mailBack=back;UI.mailPick=!!pick}pick=UI.mailPick;const old=document.querySelector('#mailbox .mlist'),st=back==null&&old?old.scrollTop:0;
  let h=`<div class="card" id="mailbox" style="width:min(560px,94vw);padding:16px 20px" role="dialog" aria-modal="true"><div class="row" style="border:0"><h2 class="grow">${pick?'挑一封信當封底':'信箱'} <span class="small mut" style="font:400 13px sans-serif">${L.length?`收到 ${L.length} 封`:''}</span></h2>${UI.mailBack?'<button data-mback="1">回到戰爭報告</button>':''}<button data-close="1">關閉</button></div>`;
  if(!L.length)h+='<p class="mut">還沒有收到信。各國會依我國做過的事寄信來,收到的信都會留在這裡。</p>';
  else{if(pick)h+='<p class="small mut">挑中的信會放在戰爭回憶錄的最後一頁,那一頁只有這封信。</p>';h+='<div class="mlist" style="max-height:65vh;overflow:auto">';const pn=L.filter(([q])=>q.pin);if(pn.length)h+='<h3 style="font-size:14px;margin:12px 0 4px">📌 釘起來的信</h3>'+pn.map(([q,i])=>mailCard(q,i,pick)).join('');
    let y=0;for(const[q,i]of L){if(q.pin)continue;const d=dateOf(q.d);if(d.y!==y){y=d.y;h+=`<h3 style="font-size:14px;margin:12px 0 4px">${y} 年</h3>`}h+=mailCard(q,i,pick)}h+='</div>'}
  m.innerHTML=h+'</div>';m.hidden=false;UI.evOpen=true;const nl=m.querySelector('.mlist');if(nl)nl.scrollTop=st;
  m.onclick=e=>{if(e.target.closest('[data-close]')){m.hidden=true;UI.evOpen=false;m.onclick=null;UI.mailBack=0;UI.mailPick=false;if(epiReturn())return;if(UI.evq.length)nextEvent();return}
    if(e.target.closest('[data-mback]')){UI.mailBack=0;UI.mailPick=false;showReport();return}
    const a=e.target.closest('[data-pin]'),c=e.target.closest('[data-cov]');
    if(a){const q=mailBox()[+a.dataset.pin];if(q){if(q.pin)delete q.pin;else q.pin=1;showMail()}}
    else if(c){const q=mailBox()[+c.dataset.cov];if(q){const on=!q.cov;for(const x of mailBox())delete x.cov;if(on){q.cov=1;UI.memY='cov';UI.mailPick=false;const b=UI.mailBack;UI.mailBack=0;showMemoir(b||0)}else showMail()}}}}
const mailCov=()=>mailBox().find(q=>q.cov)||null;
window.showMail=showMail;window.showReport=showReport;window.showMemoir=showMemoir;window.pnGainHTML=pnGainHTML;window.nvSide=nvSide;window.battleHTML=battleHTML;/* 測試用 */
function showMemoir(back){const m=$('modal'),C=chronFold(S.chron||[]);const ys=[...new Set(C.map(l=>dateOf(l.d).y))];
  const cov=mailCov();if(UI.memY==null||!(ys.includes(UI.memY)||UI.memY==='cov'&&cov))UI.memY=ys.length?ys[ys.length-1]:dateOf(S.day).y;if(back!=null)UI.memBack=back;
  const L=C.filter(l=>dateOf(l.d).y===UI.memY);const cnt={};for(const l of L)cnt[l.k]=(cnt[l.k]||0)+1;
  let h=`<div class="card" id="memo" role="dialog" aria-modal="true"><div class="row" style="border:0"><h2 class="grow">${esc(nm(S.player))}戰爭回憶錄 <span class="small mut" style="font:400 13px sans-serif">${C.length?`${dstr(C[0].d)} 至 ${dstr(S.day)}`:''}</span></h2>${UI.memBack?'<button data-mback="1">回到戰爭報告</button>':''}<button data-close="1">關閉</button></div>`;
  if(!C.length&&!cov)h+='<p class="mut">還沒有記錄。宣戰、城市得失、長期堅守、將領離開、援助與求援、和會、重要國策等會自動記下來。</p>';
  else{h+=`<div class="btns" role="group" aria-label="年份">${ys.map(y=>`<button class="sm${y===UI.memY?' pri':''}" data-my="${y}">${y} 年</button>`).join('')}${cov?`<button class="sm${UI.memY==='cov'?' pri':''}" data-my="cov">封底</button>`:''}</div>`;
    if(UI.memY==='cov')h+=`<div id="memcov" style="min-height:44vh;display:flex;align-items:center;justify-content:center"><div style="width:min(440px,100%);padding:22px 24px;background:#ece4cf;color:#2a261c;border-radius:4px;display:flow-root">${postHTML(cov)}<div style="font:700 15px 'Noto Serif TC',serif">${esc(cov.h)}</div><div style="margin-top:16px;font:400 18px/1.9 'Noto Serif TC',serif;white-space:pre-wrap">${esc(cov.x)}</div></div></div>`;else{
    h+=`<p class="small">${UI.memY} 年共 ${L.length} 筆:${MEMO_SUM.filter(([k])=>cnt[k]).map(([k,n])=>`${CHRON_IC[k]} ${n} ${cnt[k]}`).join(' · ')}</p>`;
    let mo=0;h+='<div style="max-height:60vh;overflow:auto">';for(const l of L){const t=dateOf(l.d);if(t.m!==mo){mo=t.m;h+=`<h3 style="font-size:14px;margin:10px 0 2px">${t.m} 月</h3>`}h+=`<div class="small"><span class="mut">${t.m}月${t.d}日</span> ${CHRON_IC[l.k]||'·'} ${esc(l.msg)}</div>`}h+='</div>';
    const i=ys.indexOf(UI.memY);h+=`<div class="btns">${i>0?`<button class="sm" data-my="${ys[i-1]}">← ${ys[i-1]} 年</button>`:''}${i<ys.length-1?`<button class="sm" data-my="${ys[i+1]}">${ys[i+1]} 年 →</button>`:cov?'<button class="sm" data-my="cov">封底 →</button>':''}</div>`}}
  h+='</div>';m.innerHTML=h;m.hidden=false;UI.evOpen=true;
  m.onclick=e=>{if(e.target.closest('[data-close]')){m.hidden=true;UI.evOpen=false;m.onclick=null;UI.memBack=0;renderPane(true);if(epiReturn())return;if(UI.evq.length)nextEvent();return}
    if(e.target.closest('[data-mback]')){UI.memBack=0;showReport();return}
    const b=e.target.closest('[data-my]');if(b){UI.memY=b.dataset.my==='cov'?'cov':+b.dataset.my;showMemoir()}}}
// ---------- 新手教學 ----------
const TUT=[
 [null,'歡迎','這是一場從 1936 年開始的世界大戰。遊戲現在是暫停的,教學會帶你看過主要的操作。隨時可以按「結束教學」離開。'],
 ['chips','國力','最上方是你的國力:政治點數、戰爭支持、穩定度、人力、工廠、師團與飛機。滑鼠移到地圖省份上,左上角會顯示省份資訊。'],
 ['spd','時間','用這裡(或鍵盤 1–5)調整速度,空白鍵暫停。遊戲是即時進行的,暫停時也可以下指令。'],
 ['[data-tab="overview"]','國策','總覽分頁的「國策樹」是國家的長期方針。先選一項國策,它會在 35~105 天後完成,帶來工廠、科技或戰爭藉口。這裡也能聘用顧問、招募特工。'],
 ['[data-tab="prod"]','生產','生產分頁把軍工廠分配到步兵裝備、火砲、戰車與飛機。開局已經排好幾條生產線;新蓋好的軍工廠要自己分配,或勾選「新工廠自動補進生產線」(預設關閉)。這裡也能看資源與貿易。'],
 ['[data-tab="build"]','建造','建造分頁用民用工廠興建新的工廠、要塞與防空。早期多蓋民用工廠,戰前再轉向軍工廠。'],
 ['[data-tab="res"]','研究','研究分頁可以開啟科技樹。研究槽有限,提前研究未來年份的科技會比較慢。'],
 ['[data-tab="army"]','陸軍','陸軍分頁訓練新師團、設計師團編制,把師團編成集團軍、指派將領,並設定前線與進攻目標。'],
 ['map','指揮部隊','地圖上的方塊是師團標記:左邊的字是兵種(步=步兵、摩=摩托化或機械化、裝=裝甲),右邊數字是師團數,下方綠條是兵力、黃條是組織度。點選標記(Shift 可多選、Shift+拖曳框選),再用右鍵點目標省份,部隊就會移動或進攻。'],
 ['[data-tab="air"]','空軍','空軍分頁把戰鬥機、轟炸機與近接支援機分配到各個空域。空域的制空權會影響地面戰鬥;也可以交給電腦自動部署。'],
 ['[data-tab="navy"]','海軍','海軍分頁管理艦隊與造船廠。點選地圖上的艦隊,再右鍵點海域移動;有制海權時,沿海部隊可以登陸敵方海岸;潛艇停在敵方沿岸海域可以破壞其生產。'],
 ['[data-tab="dip"]','外交','外交分頁可以製造戰爭藉口、宣戰、結盟、保證他國獨立、派遣志願軍與特工。點地圖上的國家也會打開它。'],
 ['modes','地圖模式','左下角切換地圖模式:政治、敵我、陣營、地形、補給、工業、資源、空域、天氣與抵抗運動。'],
 ['reportb','戰爭報告','「戰報」按鈕可以看各大國工業、師團與飛機的變化曲線,以及投降紀錄與大事記。'],
 [null,'準備好了','歷史上的重大事件會依時間發生,輪到你決定時會跳出選項。按「說明」可以隨時查看完整操作說明。祝你好運!'],
];
function tutTarget(k){if(!k)return null;if(k==='map')return $('map')||document.querySelector('canvas');return k[0]==='['?document.querySelector(k):$(k)}
function showTut(i){document.querySelectorAll('.tut-hl').forEach(e=>e.classList.remove('tut-hl'));let box=$('tut');
  if(i==null||i>=TUT.length){if(box)box.remove();UI.tut=null;return}UI.tut=i;const[k,t,x]=TUT[i];const el=tutTarget(k);if(el&&k!=='map')el.classList.add('tut-hl');
  if(el&&k&&k.startsWith('[data-tab'))el.click();
  if(!box){box=document.createElement('div');box.id='tut';box.setAttribute('role','dialog');box.setAttribute('aria-label','新手教學');document.body.appendChild(box)}
  box.innerHTML=`<div class="small mut">新手教學 ${i+1} / ${TUT.length}</div><b style="font:900 18px 'Noto Serif TC',serif">${t}</b><p style="margin:6px 0 10px">${x}</p><div class="btns">${i>0?'<button class="sm" data-tut="prev">上一步</button>':''}<button class="sm pri" data-tut="next">${i===TUT.length-1?'完成':'下一步'}</button><button class="sm ghost" data-tut="end">結束教學</button></div>`;
  box.onclick=e=>{const b=e.target.closest('[data-tut]');if(!b)return;const a=b.dataset.tut;showTut(a==='end'?null:a==='prev'?i-1:i+1)};box.querySelector('.pri').focus()}
function closeTree(m){m.hidden=true;UI.evOpen=false;if(UI.stayPaused&&S.speed)setSpeed(0);m.onclick=null;m.onmouseover=null;renderPane(true);if(UI.evq.length)nextEvent()}
// 滑鼠移到國策/科技上:標出它的所有前置
function treeHover(m,pre,reqOf){m.onmouseover=e=>{const b=e.target.closest('.tech');m.querySelectorAll('.hl,.hl0').forEach(x=>x.classList.remove('hl','hl0'));if(!b)return;
  const id=b.id.slice(2);const seen=new Set([id]),st=[id];while(st.length){for(const r of reqOf(st.pop()))if(!seen.has(r)){seen.add(r);st.push(r)}}
  for(const x of seen){const el=$(pre+'_'+x);if(el)el.classList.add(x===id?'hl0':'hl')}
  m.querySelectorAll('.tsvg path').forEach(p=>{if(seen.has(p.dataset.a)&&seen.has(p.dataset.b))p.classList.add('hl')})}}
function techRows(){if(UI._trow&&UI._trowX===!!S.exp)return UI._trow;UI._trowX=!!S.exp;const R={},used={};
  for(const t of TECHS){const k=t.l;used[k]=used[k]||{};const pre=t.r.map(r=>R[r]).filter(x=>x!=null&&TECH[t.r[0]]&&TECH[t.r[0]].l===k);let row=pre.length?pre[0]:0;
    const free=r=>!(used[k][r]&&used[k][r].has(t.y));if(!free(row)){row=0;while(!free(row))row++}
    (used[k][row]=used[k][row]||new Set()).add(t.y);R[t.id]=row}
  return UI._trow=R}
function showTree(){const N=N_(S.player);const m=$('modal');const years=[1936,1937,1938,1939,1940,1941,1942,1943,1944,1945];const TR=techRows();
  const rowsPer={};for(const t of TECHS){const k=t.l;rowsPer[k]=Math.max(rowsPer[k]||1,TR[t.id]+1)}
  let rowStart={};let r=2;for(const[l]of TECH_LINES){rowStart[l]=r;r+=rowsPer[l]}
  let h=`<div class="card act" id="tree" role="dialog" aria-modal="true"><div class="row" style="border:0"><h2 class="grow">科技樹</h2><span class="small mut">研究槽 ${N.res.length}/${mods(N).slots} · 提前研究未來年份的科技會比較慢</span>${tzHead('tech')}<button data-close="1">關閉</button></div>${goneBar()}<div class="small mut">同一條科技線內以連線表示前後關係;需要其他科技線的前置,會在格子裡標「需要」。滑鼠移到科技上可以看到完整的前置路線。滾輪縮放、拖曳移動;再點一次研究中的科技可以停止(進度會保留)。</div><div class="small mut" style="margin:2px 0 4px">圖例:<span style="display:inline-block;width:12px;height:10px;vertical-align:-1px;border-radius:2px;background:#2f4a2a;border:1px solid #5f8a4c"></span> 已完成 · <span style="display:inline-block;width:12px;height:10px;vertical-align:-1px;border-radius:2px;background:#5a3a22;border:1px solid #c98a3a"></span> 研究中 · <span style="display:inline-block;width:12px;height:10px;vertical-align:-1px;border-radius:2px;background:#262b23;border:1px solid #555"></span> 可以研究 · <span style="display:inline-block;width:12px;height:10px;vertical-align:-1px;border-radius:2px;background:#262b23;opacity:.6"></span> 需要前置 · <span style="display:inline-block;width:12px;height:10px;vertical-align:-1px;border-radius:2px;outline:2px solid #f0d27a"></span> 黃色外框:滑鼠所在的科技和它的前置路線</div><div class="tscroll"><div class="tgrid" id="tg"><svg class="tsvg" id="tsvg"></svg>`;
  h+=`<div style="grid-row:1;grid-column:1"></div>`+years.map((y,i)=>`<div class="tyear" style="grid-row:1;grid-column:${i+2}">${y}</div>`).join('');
  TECH_LINES.forEach(([l,n],i)=>{h+=`<div class="tband${i%2?' odd':''}" style="grid-row:${rowStart[l]}/span ${rowsPer[l]};grid-column:1/-1"></div><div class="tline" style="grid-row:${rowStart[l]}/span ${rowsPer[l]}">${n}</div>`});
  const LN=Object.fromEntries(TECH_LINES);
  const TT={},TA={};for(const t of TECHS){if(!has(N,t.id)){TT[t.id]=techCostText(N,t.id);TA[t.id]=techAffect(N,t.id)}}
  for(const t of TECHS){const st=has(N,t.id)?'done':N.res.some(r=>r.id===t.id)?'doing':techAvail(N,t.id)?'':'lock';
    h+=`<button class="tech ${st}" data-t="${t.id}" id="t_${t.id}" style="grid-row:${rowStart[t.l]+TR[t.id]};grid-column:${years.indexOf(t.y)+2}"><b>${t.n}</b>${t.d}${t.r.filter(r=>TECH[r]&&TECH[r].l!==t.l).map(r=>`<br><span class="xreq">需要:${TECH[r].n}(${LN[TECH[r].l]})</span>`).join('')}<br><span class="mut">${st==='done'?'已完成':st==='doing'?N.alive?'研究中(點擊取消)':'研究中':st==='lock'?(t.g&&typeof docBlocked==='function'&&docBlocked(N,t.id)?'已選其他學說路線':'需要前置科技'):techCost(N,t.id)+' 天'+(N.resKeep&&N.resKeep[t.id]?`(已有進度 ${Math.floor(N.resKeep[t.id])} 天)`:'')+(N.rboost&&N.rboost[t.l]?' <span style="color:#a7d38c">(國策加成)</span>':'')}</span>${st!=='done'&&st!=='doing'&&TT[t.id]?`<br><span class="small" style="color:#d9b36c">${TT[t.id]}</span>`:''}${(a=>a?`<br><span class="small" style="color:#9fc3e0">${a}</span>`:'')(TA[t.id])}</button>`}
  h+='</div></div></div>';const sc=m.querySelector('.tscroll');const keep=sc?[sc.scrollLeft,sc.scrollTop]:null;m.innerHTML=h;m.hidden=false;UI.evOpen=true;
  treeZoomInit(m,'tech',$('tg'));
  if(keep){const s2=m.querySelector('.tscroll');s2.scrollLeft=keep[0];s2.scrollTop=keep[1]}
  // 連線:只畫同一條科技線內的前後關係,用直角折線(座標換回縮放前)
  requestAnimationFrame(()=>{const g=$('tg'),sv=$('tsvg');if(!g)return;const z=tzGet('tech');const g0=g.getBoundingClientRect();const R=el=>{const r=el.getBoundingClientRect();return{left:(r.left-g0.left)/z,right:(r.right-g0.left)/z,top:(r.top-g0.top)/z,bottom:(r.bottom-g0.top)/z,width:r.width/z,height:r.height/z}};const gr={left:0,top:0};sv.setAttribute('width',g.scrollWidth);sv.setAttribute('height',g.scrollHeight);let p='';
    for(const t of TECHS)for(const r of t.r){if(!TECH[r]||TECH[r].l!==t.l)continue;const a=R($('t_'+r)),b=R($('t_'+t.id));const x0=a.right-gr.left,y0=a.top+a.height/2-gr.top,x1=b.left-gr.left,y1=b.top+b.height/2-gr.top,xm=x1-11;
      p+=`<path data-a="${r}" data-b="${t.id}" d="M${x0},${y0} H${xm} V${y1} H${x1}" stroke="#6b7560" stroke-width="2" fill="none"/>`}sv.innerHTML=p});
  treeHover(m,'t',id=>TECH[id]?TECH[id].r:[]);
  m.onclick=e=>{if(e.target.closest('[data-close]')){closeTree(m);return}
    if(treeDragged())return;const b=e.target.closest('[data-t]');if(!b)return;if(!N.alive){toast(goneNo(),'warn');return}const id=b.dataset.t;
    const ri=N.res.findIndex(r=>r.id===id);if(ri>=0){askYes(`停止研究「${TECH[id].n}」?\n進度會保留,之後再研究會接著做。`,'停止','繼續研究').then(ok=>{if(ok){cancelRes(N,ri);toast('已停止研究:'+TECH[id].n+'(進度保留)','');showTree()}});return}
    const w=resWhy(N,id);if(w){toast(w,has(N,id)?'':'warn');return}startRes(N,id);showTree();renderPane(true)}}
// 研究點了沒開始時的原因(清單和科技樹共用同一套規則)
function resWhy(N,id){const t=TECH[id];if(!t)return '找不到這項科技。';if(has(N,id))return `「${t.n}」已經研究完成。`;if(N.res.some(r=>r.id===id))return `「${t.n}」已經在研究中。`;
  if(t.g&&typeof docBlocked==='function'&&docBlocked(N,id))return `陸軍學說只能選一條路線:你已經走「${DOC_NAME[docOf(N)]}」,不能研究「${DOC_NAME[t.g]}」路線的「${t.n}」。`;const miss=t.r.filter(r=>!has(N,r));if(miss.length)return `「${t.n}」要先完成:${miss.map(r=>'「'+(TECH[r]?TECH[r].n:r)+'」').join('、')}。`;
  if(N.res.length>=mods(N).slots)return `研究槽已滿(${N.res.length}/${mods(N).slots}),請先取消一項研究。`;return ''}
// 研究:取消時進度保留在該科技上(N.resKeep),之後再研究會接著做
function startRes(N,id){const kp=N.resKeep||{};N.res.push({id,prog:kp[id]||0});delete kp[id]}
function cancelRes(N,i){const r=N.res[i];if(!r)return;if(r.prog>0){N.resKeep=N.resKeep||{};N.resKeep[r.id]=r.prog}N.res.splice(i,1)}
// ---------- 國策/科技樹:滾輪縮放、拖曳移動 ----------
// 結構:.tscroll(捲動)> .tzoom(依縮放後尺寸撐開)> .tgrid(transform: scale)
const TZ_DEF=1.15;
function tzGet(k){UI.tz=UI.tz||{};return UI.tz[k]||(UI.tz[k]=TZ_DEF)}
function tzHead(k){return `<span class="small" style="color:#e8a07a;font-weight:700">❚❚ 時間暫停中</span><span class="small mut" style="display:flex;gap:4px;align-items:center">縮放 <b data-zlab>${Math.round(tzGet(k)*100)}%</b><button class="sm" data-zoom="0.85" aria-label="縮小">−</button><button class="sm" data-zoom="1.18" aria-label="放大">+</button><button class="sm ghost" data-zoom="0">重設</button></span>`+
  `<label class="small mut" style="display:flex;gap:4px;align-items:center"><input type="checkbox" data-stay${UI.stayPaused?' checked':''}> 關閉後維持暫停</label>`}
function treeZoomInit(m,k,g){const sc=m.querySelector('.tscroll');if(!sc||!g)return;const sz=document.createElement('div');sz.className='tzoom';g.parentNode.insertBefore(sz,g);sz.appendChild(g);
  g.style.margin='0';g.style.width='max-content';g.style.transformOrigin='0 0';sz.style.margin='0 auto';
  const apply=()=>{const z=tzGet(k);g.style.transform=`scale(${z})`;sz.style.width=g.offsetWidth*z+'px';sz.style.height=g.offsetHeight*z+'px';const lab=m.querySelector('[data-zlab]');if(lab)lab.textContent=Math.round(z*100)+'%'};
  // 科技樹的分類欄與年份列:原本用 CSS sticky,但整棵樹有 scale,sticky 的位移不會跟著縮放而亂跑;改成捲動時依縮放比例自己算
  const stk=[...g.querySelectorAll('.tline,.tyear')];for(const el of stk)el.style.position='relative';
  const pin=()=>{if(!stk.length)return;const z=tzGet(k),r=sc.getBoundingClientRect(),a=sz.getBoundingClientRect();const dx=Math.max(0,(r.left-a.left)/z),dy=Math.max(0,(r.top-a.top)/z);
    for(const el of stk){if(el.classList.contains('tline'))el.style.left=dx+'px';else el.style.top=dy+'px'}};
  const apply0=apply;const applyP=()=>{apply0();pin()};
  applyP();sc.addEventListener('scroll',pin,{passive:true});
  const zoomBy=(f,cx,cy)=>{const z0=tzGet(k),z1=clamp(z0*f,.4,2.2);if(Math.abs(z1-z0)<1e-3)return;const r=sc.getBoundingClientRect();if(cx==null){cx=r.width/2;cy=r.height/2}
    // 讓游標下的那一點縮放後仍在游標下(樹比視窗窄時會置中,所以用實際位置計算)
    const a=sz.getBoundingClientRect(),ux=(cx-(a.left-r.left))/z0,uy=(cy-(a.top-r.top))/z0;UI.tz[k]=z1;applyP();
    const b=sz.getBoundingClientRect();sc.scrollLeft+=(b.left-r.left)-(cx-ux*z1);sc.scrollTop+=(b.top-r.top)-(cy-uy*z1)};
  sc.onwheel=e=>{e.preventDefault();const r=sc.getBoundingClientRect();zoomBy(e.deltaY<0?1.12:1/1.12,e.clientX-r.left,e.clientY-r.top)};
  sc.onpointerdown=e=>{if(e.button!==0)return;const s={x:e.clientX,y:e.clientY,l:sc.scrollLeft,t:sc.scrollTop,mv:false};
    const mv=ev=>{const dx=ev.clientX-s.x,dy=ev.clientY-s.y;if(!s.mv&&Math.hypot(dx,dy)>6){s.mv=true;sc.style.cursor='grabbing'}if(s.mv){sc.scrollLeft=s.l-dx;sc.scrollTop=s.t-dy}};
    const up=()=>{window.removeEventListener('pointermove',mv);window.removeEventListener('pointerup',up);sc.style.cursor='';if(s.mv)UI.treeDrag=performance.now()};
    window.addEventListener('pointermove',mv);window.addEventListener('pointerup',up)};
  m.querySelectorAll('[data-zoom]').forEach(b=>b.onclick=e=>{e.stopPropagation();const v=+b.dataset.zoom;if(!v){UI.tz[k]=TZ_DEF;applyP()}else zoomBy(v)});
  const st=m.querySelector('[data-stay]');if(st)st.onchange=e=>{e.stopPropagation();UI.stayPaused=st.checked;try{localStorage.setItem('wf-stay',st.checked?'1':'')}catch(_){}}}
// 拖曳後放開時不要觸發點擊
function treeDragged(){return performance.now()-(UI.treeDrag||0)<250}
// 測試用:讓自動化測試能操作介面(不影響遊戲)
// ---------- 人物系統(測試版)介面 ----------
const P2G='#a7d38c',P2B='#e8a07a',P2R='#ff8a7a';
function p2Col(t,bad){return `<span style="color:${bad?P2B:P2G}">${esc(t)}</span>`}
// 一位顧問的效果:每項標明「在職期間」或「聘用時一次」
function p2EffHTML(N,a){const L=[];const pc=v=>`${v>0?'+':''}${Math.round(v*100)}%`;
  for(const[k,v]of Object.entries(a.m||{}))L.push(p2Col(p2ModText({[k]:v}),spiritIsBad(k,v)));
  if(a.fd){for(const s of p2FdText(N.tag,{...a.fd,focus:{}}))L.push(p2Col(s,/天數 \+/.test(s)));
    /* 指定國策的天數加成:那項國策已完成時變灰,註明用不到 */
    for(const[fid,v]of Object.entries(a.fd.focus||{})){const t=`「${p2FocusName(N.tag,fid)}」天數 ${v>0?'+':''}${Math.round(v*100)}%`;L.push(p2Focus(N,fid)?`<span class="mut" style="text-decoration:line-through">${esc(t)}</span><span class="mut">(已完成,用不到)</span>`:p2Col(t,v>0))}}
  for(const[id,v]of Object.entries(a.sp||{}))L.push(p2Col(`精神「${SPIRITS[id]?SPIRITS[id].n:id}」${v<0?'減輕':'加重'} ${Math.round(Math.abs(v)*100)}%`,v>0));
  if(a.x)L.push(`<span style="color:#9fc3e0">${esc(a.x)}</span>`);
  if(a.mft)L.push(p2Col(a.mft,true));
  let h=L.length?`<div class="small">在職期間:${L.join(',')}</div>`:'';
  if(a.once)h+=`<div class="small">聘用時一次:${p2Col(a.once.t,false)}${p2St(N).once[a.id]?' <span class="mut">(已給過,重新聘用不再給)</span>':''}</div>`;
  return h}
function p2OutHTML(N,a){const st=p2St(N);
  if(st.gone[a.id])return `<div class="small" style="color:${P2R}">已離開:${esc(st.gone[a.id].why)}${a.back?`(${esc(a.back.t)}後可以再聘)`:''}</div>`;
  if(st.warn[a.id]&&(N.adv||[]).includes(a.id))return `<div class="small" style="color:${P2R}"><b>即將離開</b>${st.warn[a.id]>0?`(剩 ${Math.max(0,st.warn[a.id]-S.day)} 天)`:''}:${esc(a.out.t)}</div>`;
  if(a.out&&a.out.keep&&p2Focus(N,a.out.keep))return `<div class="small mut">不會離開(已完成「${esc(p2FocusName(N.tag,a.out.keep))}」)</div>`;
  return a.out?`<div class="small" style="color:${P2R}">離開:${esc(a.out.t)}${a.back?`;${esc(a.back.t)}後可以再聘`:''}</div>`:'<div class="small mut">不會離開</div>'}
function p2AdvPane(N){const D=PEOPLE2[N.tag];const st=p2St(N);
  let h=`<h2>顧問</h2><p class="small mut">政治點數 ${Math.floor(N.pp||0)}(每日 ${ppRate(N)<0?'−':'+'}${Math.abs(ppRate(N)).toFixed(1)}${guarUpkeep(N)?`,已扣掉維持保證 ${guarUpkeep(N).toFixed(1)}`:''})。每個職位一人;同職位換人直接取代。自己解聘不花點數,但同職位 30 天內不能再聘;顧問被迫離開時,職位可以立刻再聘,下一位半價。紅字是離開的條件。</p>`;
  for(const[r,rn]of Object.entries(ADV_ROLE2)){const L=p2Adv(N.tag).filter(a=>a.role===r);if(!L.length)continue;const cur=p2Role(N,r);
    const title=r==='pol'&&D.polTitle?D.polTitle:rn;const lock=st.lock[r]>S.day?st.lock[r]-S.day:0;
    h+=`<div class="row" style="align-items:flex-start"><span class="grow"><small class="mut">${esc(title)}${st.half[r]?' · <span style="color:#a7d38c">下一位半價</span>':''}${lock?` · <span style="color:${P2B}">${lock} 天後才能再聘</span>`:''}</small>`;
    if(cur)h+=`<div><b>${esc(cur.n)}</b>${cur.sub?` <span class="tag">${esc(cur.sub)}</span>`:''} <button class="sm ghost" data-act="p2dis" data-k="${cur.id}">解聘</button></div>${p2EffHTML(N,cur)}${p2OutHTML(N,cur)}`;
    else h+=`<div class="mut">空缺</div>`;
    {const LC=L.filter(a=>!(cur&&a.id===cur.id)),nC=LC.length,nA=LC.filter(a=>p2AdvState(N,a)==='avail').length;const op=UI.advOpen===r;if(nC)h+=`<div style="margin-top:3px"><button class="sm${op?' pri':''}" data-act="advopen" data-k="${r}">${op?'收起候選人':(cur?'換人':'任用')+`…(${nA} 位可聘${nC>nA?`,另 ${nC-nA} 位還不能聘`:''})`}</button></div>`;if(!op){h+=`</span></div>`;continue}}
    for(const a of L){if(cur&&a.id===cur.id)continue;const s=p2AdvState(N,a);const c=p2Cost(N,a);
      h+=`<div style="margin-top:4px;padding-left:8px;border-left:2px solid #445${s!=='avail'?';opacity:.55':''}"><span class="small"><b>${esc(a.n)}</b>${a.sub?` <span class="tag">${esc(a.sub)}</span>`:''}</span> `+
        (s==='avail'?`<button class="sm" data-act="hire" data-k="${a.id}" ${(N.pp||0)<c||lock?`disabled title="${lock?`這個職位剛解聘,${lock} 天後才能再聘`:`政治點數不足(需要 ${c},目前 ${Math.floor(N.pp||0)})`}"`:''}>聘用(${c}${c<(a.cost||150)?`,原價 ${a.cost||150},半價只適用這個職位的下一位`:''})</button>${lock?` <span class="small mut">(剛解聘,${lock} 天後才能再聘)</span>`:(N.pp||0)<c?` <span class="small mut">(政治點數不足,目前 ${Math.floor(N.pp||0)})</span>`:''}${cur?` <span class="small mut">(將取代${esc(cur.n)})</span>`:''}`:s==='hidden'?`<span class="small mut">尚未登場:${esc(a.in.t)}</span>`:'')+
        p2EffHTML(N,a)+(s==='gone'?p2OutHTML(N,a):a.out?`<div class="small" style="color:${P2R}">離開:${esc(a.out.t)}</div>`:'')+`</div>`}
    h+=`</span></div>`}
  return h}
// 國策卡:即時天數、來源、鎖定、人物影響
function p2FocusCard(N,f,fd,st){const o={tag:'',html:'',tip:''};if(!p2On(N))return o;
  if(st==='doing'&&N.focus.lockD){o.tag=`${fd} 天(天數已鎖定)`;o.tip='國策開始時天數就鎖定,中途換顧問不影響。'}
  else if(st!=='done'){const pm=p2FocusMod(N,f);const ln=focusOpt(f).line;const LN={army:'陸軍',navy:'海軍',air:'空軍',fort:'江防與要塞'};
    const th=focusOpt(f).theater,THN={eu:'歐洲',pac:'太平洋'};const mt=ln&&N.mainForce&&ln!==N.mainForce?`軍事主力不是${LN[ln]||ln}(目前是${LN[N.mainForce]||N.mainForce}):基本天數 ×1.5`:th&&N.theaterPri&&th!==N.theaterPri?`已選擇${THN[N.theaterPri]}優先,這是${THN[th]}戰區的國策:基本天數 ×1.5`:'';
    if(pm.src.length){const base=focusDays(f,N,true);o.tag=`<s class="mut">${base}</s> → ${fd} 天`;
    o.tip=(mt?mt+'\n':'')+'天數增減(相加,最多 −50%):'+pm.src.map(([n,v])=>`${n} ${v>0?'+':''}${Math.round(v*100)}%`).join(';')}
    else if(mt){o.tag=`${fd} 天(×1.5)`;o.tip=mt}}
  const im=p2FocusImpact(N.tag,f[0]);if(im){const p=[];if(im.lose.length)p.push(`<span style="color:${P2R}">立即失去:${esc(im.lose.join('、'))}</span>`);
    if(im.later.length)p.push(`<span style="color:${P2B}">之後失去:${esc(im.later.join('、'))}</span>`);
    if(im.gain.length)p.push(`<span style="color:${P2G}">登場:${esc(im.gain.join('、'))}</span>`);
    if(im.back.length)p.push(`<span style="color:#9fc3e0">救回:${esc(im.back.join('、'))}</span>`);
    if(im.keep.length)p.push(`<span style="color:#9fc3e0">保住:${esc(im.keep.join('、'))}</span>`);
    o.html=`<br><span class="small"><b>人物影響</b> ${p.join(';')}</span>`}
  return o}
function p2GenStatus(g){if(g.hide){const X=p2G(g);const r=X&&X.rules&&X.rules.find(r=>r.act==='show');return `<span style="color:#9fc3e0">尚未登場${r?':'+esc(r.t):''}</span>`}
  if(g.gone)return `<span style="color:${P2R}">已離開:${esc(String(g.gone).replace(/^:/,''))}</span>`;
  if(g.away>S.day)return `<span style="color:${P2B}">暫時離開,${g.away-S.day} 天後回來</span>`;return ''}
function p2GenHTML(g){const X=p2G(g);if(!X)return '';let h='';
  if(X.sp)h+=`<div class="small">專屬能力:${p2Col(X.sp,false)}</div>`;if(X.bad)h+=`<div class="small">缺點:${p2Col(X.bad,true)}</div>`;
  if(X.out)h+=`<div class="small" style="color:${P2R}">離開:${esc(X.out)}</div>`;return h}
// ---------- 存檔視窗 ----------
function saveDesc(meta){if(!meta)return '<span class="mut">空的</span>';const tm=new Date(meta.t);const two=n=>String(n).padStart(2,'0');
  const real=`${tm.getFullYear()}/${tm.getMonth()+1}/${tm.getDate()} ${two(tm.getHours())}:${two(tm.getMinutes())}`;
  const c=saveCompat(meta);
  return `${meta.tag&&NATION_DEF[meta.tag]?flagHTML(meta.tag,'s')+' ':''}<b>${esc(meta.name||nm(meta.tag))}</b><div class="small mut">${esc(nm(meta.tag))} · ${dstr(meta.day)} · v${esc(meta.ver)} · ${meta.exp?'新版規則':'舊版規則'} · 存於 ${real}</div>`+
    (!c.ok?`<div class="small" style="color:#ff8a7a">${esc(c.why)}</div>`:c.warn?`<div class="small" style="color:#e8c27a">版號不同:載入後國策與規則照目前版本</div>`:'')}
function saveShort(meta){return `「${meta.name||nm(meta.tag)}」(${nm(meta.tag)},${dateOf(meta.day).y}/${dateOf(meta.day).m},v${meta.ver})`}
async function showSaves(){const m=$('modal');let L;
  try{L=await saveList()}catch(e){toast('無法開啟存檔:'+(e&&e.message||e),'bad');return}
  const inGame=UI.started&&S&&S.player;const defName=inGame?`${nm(S.player)} ${dateOf(S.day).y}/${dateOf(S.day).m}`:'';
  const row=(k)=>{const meta=L[k];const auto=k===SAVE_AUTO;const c=meta?saveCompat(meta):null;
    return `<div class="row" style="align-items:flex-start"><span class="grow"><small class="mut">${auto?'自動存檔(每 30 天和每次和會開始時,只寫這一格)':'存檔 '+k.slice(1)}</small><div>${saveDesc(meta)}</div>
      ${!auto&&inGame?`<div style="margin-top:4px"><input data-nm="${k}" value="${esc(meta?meta.name:defName)}" placeholder="${esc(defName)}" title="這格目前的名稱(空格顯示目前這局的預設名稱)。按「改名」只改名;按「覆蓋這格」時,如果名稱沒改、而且是自動產生的日期名稱或別局的名稱,會換成目前這局的名稱" maxlength="30" style="width:14em" aria-label="存檔名稱"></div>`:''}</span>
      <span style="display:flex;flex-direction:column;gap:4px;min-width:6.5em">
        ${!auto&&inGame?`<button class="sm pri" data-sv="${k}">${meta?'覆蓋這格':'存到這格'}</button>`:''}
        ${meta&&c.ok?`<button class="sm" data-ld="${k}">載入</button>`:''}
        ${meta&&!auto&&inGame?`<button class="sm" data-rn="${k}">改名</button>`:''}
        ${meta?`<button class="sm" data-ex="${k}">匯出檔案</button>`:''}
        ${!auto?`<button class="sm" data-im="${k}">匯入檔案</button>`:''}
        ${meta?`<button class="sm ghost" data-del="${k}">刪除</button>`:''}</span></div>`};
  m.innerHTML=`<div class="card act" id="rep" role="dialog" aria-modal="true"><div class="row" style="border:0"><h2 class="grow">存檔</h2><button data-close="1">關閉</button></div>
    <p class="small" style="color:#e8c27a">${esc(SAVE_NOTE)}</p><p class="small mut">存檔放在這台電腦的這個瀏覽器裡;清除網站資料或使用無痕視窗時會消失。想長期保留,請用「匯出檔案」另存一份。</p>
    <h3 class="small mut" style="margin:8px 0 0">自動存檔</h3>${row(SAVE_AUTO)}<h3 class="small mut" style="margin:10px 0 0">手動存檔(${SAVE_SLOTS.length} 格)</h3>${SAVE_SLOTS.map(row).join('')}<input type="file" id="saveimp" accept=".json,application/json" hidden></div>`;
  m.hidden=false;UI.evOpen=true;
  const close=()=>{m.hidden=true;UI.evOpen=false;m.onclick=null;/* 從來信或通知打開的:關掉存檔後回到那一則 */if(UI.evBack){const ev=UI.evBack;UI.evBack=null;UI.evq.unshift(ev);nextEvent();return}if(UI.started){renderPane(true);renderTop()}};
  const label=k=>k===SAVE_AUTO?'自動存檔':'存檔 '+k.slice(1);
  m.onclick=async e=>{if(e.target.closest('[data-close]')){close();return}
    const g=a=>{const b=e.target.closest('['+a+']');return b?b.getAttribute(a):null};let k;
    try{
      if((k=g('data-sv'))){let nmv=(m.querySelector(`[data-nm="${k}"]`)||{}).value||defName;
        if(L[k]&&nmv===L[k].name&&(L[k].tag!==S.player||L[k].name==='舊版存檔'||/^.+ \d{4}\/\d{1,2}$/.test(nmv)))nmv=defName;/* 名稱沒改:自動名稱或別局的名稱換成目前這局 */
        if(L[k]&&!await askYes(`將取代${label(k)}的${saveShort(L[k])},確定嗎?`))return;
        const meta=await saveTo(k,nmv.trim()||defName);toast(`已存到${label(k)}:${meta.name}(已確認寫入)。`,'good');showSaves()}
      else if((k=g('data-ld'))){if(inGame&&!await askYes(`載入${saveShort(L[k])}?目前這局沒存的進度會消失。`))return;
        const r=await loadFrom(k);if(!r.ok){toast(r.why,'bad');return}UI.evBack=null;UI.evq=[];/* 上一局排隊中的視窗不帶過來 */close();UI.started=true;afterStart();toast('已載入存檔。','good');
        /* 不用視窗擋住命令:寫進戰報並短暫提示 */if(r.warn){log('版本不同:'+r.warn,'warn');toast('這份存檔是舊版本存的,更新內容寫在戰報裡。','')}}
      else if((k=g('data-rn'))){const v=((m.querySelector(`[data-nm="${k}"]`)||{}).value||'').trim();if(!v){toast('請先輸入名稱。','warn');return}await saveRename(k,v);toast('已改名。','good');showSaves()}
      else if((k=g('data-ex'))){await saveExport(k);toast('已匯出存檔檔案。','good')}
      else if((k=g('data-del'))){if(!await askYes(`刪除${label(k)}的${saveShort(L[k])}?刪除後無法復原。`))return;await saveDelete(k);toast('已刪除。','');showSaves()}
      else if((k=g('data-im'))){const inp=$('saveimp');inp.value='';inp.onchange=async()=>{const f=inp.files&&inp.files[0];if(!f)return;
          try{const txt=await f.text();if(L[k]&&!await askYes(`匯入的檔案將取代${label(k)}的${saveShort(L[k])},確定嗎?`))return;
            const meta=await saveImport(k,txt);toast(`已匯入到${label(k)}:${meta.name||nm(meta.tag)}(已確認寫入)。`,'good');showSaves()}
          catch(err){toast('匯入失敗:'+(err&&err.message||err),'bad')}};inp.click()}
    }catch(err){console.error(err);toast('失敗:'+(err&&err.message||err),'bad')}}}
window.__ui={UI,showMemoir,showReport,orderFeedback,showSaves,startGame,rightClick,leftClick,toS,regionAt,centerOn,renderPane,renderPinfo,renderTop,setSpeed,perDay,autoDefense,toastQ,renderSel,playerBuild,showHelp};
boot();
}
