// 石油和進口(推力二):賣家對買家的「不滿」。做了什麼 → 漲價 → 少賣 → 不賣,不設門檻,效果跟著數字走。所有國家同一條規則。設計:docs/待辦.md「推力二」。CAPT=nogrv 關閉
'use strict';
/* WAR 主動宣戰;ANX 逼降或吞併;MON 侵略戰爭每持續一個月;NEAR 受害國是賣家的盟友、保證國或鄰國;SOFT 賣家不是民主國家;FADE 沒有侵略戰爭時每月消退,FADE2 停戰後一年內;TRUCE 停戰當下;FRT 緊張度 100 時的海運運費;HALF、STOP 限制對別國出口時對方的不滿;RAIL 陸路超過幾公里算太遠,RCAP 太遠時最多供應需求的幾成;BLOC 有大國正式禁運時,不同陣營的小國合計最多供應幾成;FEAR 小國對接壤大國的不滿上限;COND「國際譴責」每級 */
const GRV={WAR:20,ANX:15,MON:1,NEAR:1.5,SOFT:.5,FADE:1,FADE2:2,TRUCE:10,FRT:.5,HALF:5,STOP:15,COND:5,RAIL:3000,RCAP:.1,BLOC:.1,FEAR:50};
const grvOn=()=>!!S.exp&&!(typeof window!=='undefined'&&window.CAPT==='nogrv');
/* 內戰不算侵略 */
const grvCiv=(a,b)=>CHN_SET.has(a)&&CHN_SET.has(b)||['SPA','NSP'].includes(a)&&['SPA','NSP'].includes(b);
const grvBy=(a,b)=>(S.warBy||{})[[a,b].sort().join('-')];
/* 和受害國關係近的賣家:盟友、保證國、陸地鄰國(在事情發生的當天記下) */
function grvNear(v,a){const r=[],M=baNear()[v]||new Set();for(const X of Object.values(S.nations))if(X.alive&&X.tag!==v&&X.tag!==a&&(allied(X.tag,v)||(X.guar||[]).includes(v)||M.has(X.tag)))r.push(X.tag);return r}
function grvAdd(a,v,k,p,o){if(!grvOn()||!N_(a)||grvCiv(a,v))return;S.grv=S.grv||{};(S.grv[a]=S.grv[a]||[]).push(Object.assign({v,d:S.day,k,p,m:0,al:grvNear(v,a)},o||{}))}
/* 賣家 s 對買家 b 的不滿:[總數(0~100), 明細] */
function grvParts(s,b){const out=[];if(!grvOn()||s===b||allied(s,b))return out;const A=N_(s),B=N_(b);if(!A||!B||A.war.some(e=>B.war.includes(e)))return out;/* 有共同的敵人:不計較 */const soft=A.ideo==='dem'?1:GRV.SOFT;
  for(const g of(S.grv&&S.grv[b])||[]){if(g.only&&g.only!==s)continue;const f=g.only?1:soft*(g.v===s||g.al.includes(s)?GRV.NEAR:1),x=(g.p+g.m)*f;if(x>=.5)out.push({g,x,p:g.p*f,m:g.m*f})}
  if(A.ideo==='dem'){const c=(B.spirits||[]).find(z=>z.id==='jap_condemn');if(c)out.push({t:'國際譴責',x:(c.lv==null?1:c.lv)*GRV.COND})}return out}
/* 小國不敢得罪接壤的大國(或那個大國的陣營) */
function grvFear(s,b){const A=N_(s),B=N_(b);if(!A||!B||A.major||!B.major)return false;for(const y of baNear()[s]||[])if(y===b||allied(y,b))return true;return false}
function griev(s,b){let n=0;for(const x of grvParts(s,b))n+=x.x;return Math.min(n>GRV.FEAR&&grvFear(s,b)?GRV.FEAR:100,n)}
/* 賣家現在肯賣幾成(對方需求的比例)。1 = 不限 */
function sellShare(s,b){if(!grvOn())return 1;let r=1-griev(s,b)/100;if(s==='USA'&&b==='JAP'&&S.embNo!=null&&S.day-S.embNo<365)r=Math.max(r,.1);if(roadTo(b,s)===2)r=Math.min(r,GRV.RCAP);const P=(S.sell&&S.sell[s]||{})[b];return P==null||allied(s,b)?r:r*P}
/* 有大國正式禁運或停售:回傳那個大國 */
function blocBy(b){for(const s in S.embargo||{})if((S.embargo[s]||[]).includes(b)&&N_(s)&&N_(s).major&&alive(s))return s;for(const s in S.sell||{})if(S.sell[s][b]===0&&N_(s)&&N_(s).major&&alive(s)&&!allied(s,b))return s;return null}
/* 會看大國臉色的賣家:小國、不同陣營,也沒有被買家嚇住 */
const blocS=(s,b)=>{const X=N_(s);return !!X&&!X.major&&!allied(s,b)&&!grvFear(s,b)};
const blocHas=(N,k)=>N.trade.reduce((a,t)=>a+(t.r===k&&blocS(t.from,N.tag)?t.amt:0),0);
/* 一個賣家最多再賣多少 */
function sellRoom(s,N,k){const nd=(N.rd&&N.rd[k])||0;let m=1e9;const r=sellShare(s,N.tag);if(r<.999){let h=0;for(const t of N.trade)if(t.from===s&&t.r===k)h+=t.amt;m=r*nd-h}if(blocBy(N.tag)&&blocS(s,N.tag))m=Math.min(m,GRV.BLOC*nd-blocHas(N,k));return Math.max(0,m)}
/* 運輸:0 海路,1 陸路,2 太遠的陸路。賣家的本土(和首都相連的領土)碰到買家的任何領土,或中間只隔一個國家、三國本土相連,就走陸路;賣家首都到交界超過 RAIL 公里算太遠。殖民地互相碰到不算 */
function roadMap(){if(roadMap.d===S.day&&roadMap.s===S)return roadMap.m;const H={},M={},home=(X)=>{let c=X.capital;if(c==null)return null;if(S.prov[c].c!==X.tag){let b=null,bd=1e9;for(let q=0;q<NL;q++)if(S.prov[q].c===X.tag){const d=km(c,q);if(d<bd){bd=d;b=q}}c=b}if(c==null)return null;const s=new Set([c]),Q=[c];for(let i=0;i<Q.length;i++)for(const q of NB[Q[i]])if(q<NL&&!s.has(q)&&S.prov[q].c===X.tag){s.add(q);Q.push(q)}return s};
  for(const X of Object.values(S.nations))if(X.alive)H[X.tag]=home(X);
  /* M[甲][乙] = {a 甲首都到交界最近幾公里,h 是否碰到乙的本土} */
  for(const x in H){if(!H[x])continue;const m=M[x]={},c0=N_(x).capital;for(const p of H[x])for(const q of NB[p]){if(q>=NL)continue;const c=S.prov[q].c;if(!c||c===x)continue;const e=m[c]=m[c]||{a:1e9,h:false};const d=km(c0,p);if(d<e.a)e.a=d;if(!e.h&&H[c]&&H[c].has(q))e.h=true}}
  roadMap.d=S.day;roadMap.s=S;return roadMap.m=M}
function roadTo(b,s){const M=roadMap(),L=M[s];if(!L)return 0;if(L[b])return L[b].a>GRV.RAIL?2:1;let a=1e9;for(const y in L)if(L[y].h&&M[y]&&M[y][b]&&M[y][b].h)a=Math.min(a,L[y].a);return a>=1e9?0:a>GRV.RAIL?2:1}
/* 運費:近的陸路不加 */
const freight=(N,s)=>grvOn()&&roadTo(N.tag,s)!==1?GRV.FRT*Math.min(100,S.wt||0)/100:0;
const tradeUp=(N,s)=>grvOn()?griev(s,N.tag)/100+freight(N,s):0;
/* 合約超過賣家肯賣的量就縮減;電腦和開著自動貿易的玩家隔天改找別家 */
function grvCut(N){if(!grvOn())return;const l=[];for(const t of N.trade){const r=sellShare(t.from,N.tag);if(r>=.999)continue;const mx=r*((N.rd&&N.rd[t.r])||0);if(t.amt<=mx+.05)continue;const c=t.amt-mx;t.amt=mx;N._trCut=1;if(c>=.5)l.push([t.from,t.r,c,mx])}
  const B=blocBy(N.tag);if(B)for(const k of RES_KEYS){let h=blocHas(N,k)-GRV.BLOC*((N.rd&&N.rd[k])||0);if(h<=.05)continue;for(const t of N.trade.slice().sort((a,b)=>(b.d||0)-(a.d||0))){if(h<=.05)break;if(t.r!==k||!blocS(t.from,N.tag))continue;const c=Math.min(t.amt,h);t.amt-=c;h-=c;N._trCut=1;if(c>=.5)l.push([t.from,k,c,t.amt])}}
  if(!l.length||N.tag!==S.player)return;const by={};for(const[f,r,c,mx]of l)(by[f]=by[f]||[]).push(mx<.05?`不再賣${RES[r]}`:`${RES[r]}少賣 ${c.toFixed(1)}`);for(const f in by)log(`${nm(f)}對我國的不滿 ${Math.round(griev(f,N.tag))}${B&&blocS(f,N.tag)?`,也怕得罪${nm(B)}`:''}:${by[f].join('、')}。貿易頁寫了原因。`,'warn','eco')}
/* 舊存檔和開局:把正在進行的侵略戰爭補記進來 */
function grvInit(){S.grv={};for(const k in S.warBy||{}){const a=S.warBy[k],p=k.split('-'),v=p[0]===a?p[1]:p[0];if(!alive(a)||!alive(v)||!atWar(a,v))continue;grvAdd(a,v,'war',GRV.WAR,{d:(S.warStart||{})[k]||0,on:1});const L=S.grv[a];if(L)L[L.length-1].m=Math.floor((S.day-((S.warStart||{})[k]||0))/30)*GRV.MON}}
function grvMonth(){for(const b in S.grv){const L=S.grv[b];if(!alive(b)){delete S.grv[b];continue}let on=false;for(const g of L){if(g.on&&!(alive(g.v)&&atWar(b,g.v)))g.on=0;if(g.on){g.m+=GRV.MON;on=true}}
    if(!on){const T=(S.grvT||{})[b],f0=T!=null&&S.day-T<365?GRV.FADE2:GRV.FADE;let f=f0;for(const g of L){if(g.only)continue;const x=Math.min(f,g.m);g.m-=x;f-=x;const y=Math.min(f,g.p);g.p-=y;f-=y;if(f<=0)break}}
    for(const g of L)if(g.only&&!((S.sell&&S.sell[b]||{})[g.only]<1))g.p=Math.max(0,g.p-GRV.FADE);
    S.grv[b]=L.filter(g=>g.on||g.p+g.m>.01)}
  /* 美國的正式禁運:日本沒有侵略戰爭、不滿也降到 80 以下就解除 */
  if(S.embJ!=null&&embFormal()&&!atWar('USA','JAP')/* 開戰後不滿不計,不能當成解除 */&&griev('USA','JAP')<80&&!(S.grv.JAP||[]).some(g=>g.on)&&N_('USA').ai){S.embargo.USA=S.embargo.USA.filter(x=>x!=='JAP');S.embJ=null;delete S.fired.embargo;log('美國解除對日本的石油禁運。','big')}
  if(S.embNo!=null&&S.day-S.embNo>=365){S.embNo=null;delete S.fired.embargo}}
const embFormal=()=>!!(S.embargo&&S.embargo.USA&&S.embargo.USA.includes('JAP'));
function grvDay(){if(!grvOn())return;if(!S.grv)grvInit();if(dateOf(S.day).d===1)grvMonth();for(const N of Object.values(S.nations))if(N._trCut){delete N._trCut;if(N.alive&&N.rd&&(N.ai||N.tradeAuto!==false))aiTrade(N)}}
{const o=window.step;window.step=function(){const r=o.apply(this,arguments);try{grvDay()}catch(e){if(!window._grvErr){window._grvErr=1;console.error(e)}}return r}}
/* 主動宣戰:履行保證(force)、向正在侵略別國的國家宣戰,不算 */
{const o=window.declareWar;window.declareWar=function(a,b,opt){let ok=false,L=null;try{ok=grvOn()&&!(opt&&opt.force)&&N_(a)&&N_(b)&&!atWar(a,b)&&!grvCiv(a,b)&&!N_(b).war.some(e=>alive(e)&&grvBy(b,e)===b&&!grvCiv(b,e));if(ok)L=grvNear(b,a)}catch(e){}const r=o.apply(this,arguments);
  try{if(ok&&atWar(a,b)&&grvBy(a,b)===a){if(!S.grv)grvInit();const G=(S.grv[a]||[]).find(g=>g.v===b&&g.on);if(!G)grvAdd(a,b,'war',GRV.WAR,{on:1,al:L});else G.al=L}}catch(e){console.error(e)}return r}}
{const o=window.annex;window.annex=function(a,b){let L=null,w=false;try{w=!!N_(b)&&N_(b).alive&&!atWar(a,b)&&!N_(b).over;if(w)L=grvNear(b,a)}catch(e){}const r=o.apply(this,arguments);try{if(w){if(!S.grv)grvInit();grvAdd(a,b,'anx',GRV.ANX,{al:L})}}catch(e){console.error(e)}return r}}
/* 逼別國割地(慕尼黑是列強同意的,不算) */
{const o=window.cede;window.cede=function(l,to){let v=null,L=null;try{v=l.length?S.prov[l[0]].o:null;if(v===to||!v||!alive(v)||v==='CZE'||atWar(v,to)||allied(v,to))v=null;if(v)L=grvNear(v,to)}catch(e){}const r=o.apply(this,arguments);try{if(v){if(!S.grv)grvInit();grvAdd(to,v,'cede',GRV.ANX,{al:L})}}catch(e){console.error(e)}return r}}
/* 和受害國停戰 */
{const o=window.makePeace;window.makePeace=function(a,b){const w=atWar(a,b),r=o.apply(this,arguments);try{if(w&&!atWar(a,b)&&S.grv)for(const[x,v]of[[a,b],[b,a]]){const g=(S.grv[x]||[]).find(z=>z.v===v&&z.on);if(!g||!alive(v))continue;g.on=0;let c=GRV.TRUCE;const m=Math.min(c,g.m);g.m-=m;c-=m;g.p=Math.max(0,g.p-c);(S.grvT=S.grvT||{})[x]=S.day}}catch(e){console.error(e)}return r}}
/* ---------- 畫面 ---------- */
const grvN=x=>Math.round(x),grvE=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;'),grvF=t=>typeof flagHTML==='function'?flagHTML(t,'s'):'';
function grvTxt(s,b){return grvParts(s,b).sort((x,y)=>y.x-x.x).map(x=>{if(x.t)return `${x.t} +${grvN(x.x)}`;const g=x.g,v=nm(g.v);if(g.only)return `限制對它出口 +${grvN(x.x)}`;if(g.k==='anx')return `併吞${v} +${grvN(x.x)}`;if(g.k==='cede')return `逼${v}割地 +${grvN(x.x)}`;return x.p>=.5&&x.m>=.5?`進攻${v} +${grvN(x.p)}、戰爭拖延 +${grvN(x.m)}`:`進攻${v} +${grvN(x.x)}`}).join('、')}
/* 貿易頁:每個賣家的態度。列出正在買的,和本來賣得出我國缺的東西、但有不滿的 */
function grvPane(N){if(!grvOn())return '';const T=new Set(N.trade.map(t=>t.from));for(const X of Object.values(S.nations))if(X.alive&&X.tag!==N.tag&&!atWar(X.tag,N.tag)&&!tradeFoe(N.tag,X.tag)&&X.rp&&griev(X.tag,N.tag)>=1&&RES_KEYS.some(k=>N.rd[k]>N.rp[k]&&surplus(X,k)>1))T.add(X.tag);
  const fm=x=>Math.round(x*100);if(!T.size)return '';const R=[...T].map(t=>({t,g:griev(t,N.tag),f:freight(N,t),r:sellShare(t,N.tag)})).sort((a,b)=>b.g-a.g||a.f-b.f).slice(0,12);
  return `<h3>賣家的態度</h3><div class="small mut">不滿越高,賣得越貴、賣得越少;到 100 就不賣。沒有侵略戰爭時每月 −${GRV.FADE},和受害國停戰時立刻 −${GRV.TRUCE}、之後一年每月 −${GRV.FADE2}。運費跟著世界緊張度漲,近的陸路不加;從賣家首都到邊界超過 ${GRV.RAIL} 公里的陸路最多供應需求的 ${GRV.RCAP*100}%。${blocBy(N.tag)?`<b>${grvE(nm(blocBy(N.tag)))}對我國禁運:不同陣營的小國合計最多供應需求的 ${GRV.BLOC*100}%。</b>`:''}</div>`+R.map(x=>`<div class="row small"><span class="grow">${grvF(x.t)} <b>${grvE(nm(x.t))}</b> 不滿 ${grvN(x.g)}${x.g>=.5?`:${grvE(grvTxt(x.t,N.tag))}`:''}<br><span class="mut">${embargoed(x.t,N.tag)?'禁運中,不賣':x.r<=.005?'不賣':`${x.g>=.5||x.f>=.005?`占用的民用工廠 +${fm(x.g/100+x.f)}%${x.f>=.005?`(運費 ${fm(x.f)}%)`:''}`:'原價'}${x.r<.995?`,最多供應需求的 ${fm(x.r)}%${roadTo(N.tag,x.t)===2?'(陸路太遠)':''}`:''}${grvFear(x.t,N.tag)&&x.g>=GRV.FEAR?',不敢得罪接壤的大國':''}${blocBy(N.tag)&&blocS(x.t,N.tag)?',看大國臉色':''}`}</span></span></div>`).join('')}
const SELL_OPT=[[1,'照常'],[.5,'減半'],[0,'停售']];
function sellSet(N,t,v){S.sell=S.sell||{};const P=S.sell[N.tag]=S.sell[N.tag]||{},old=P[t]==null?1:P[t];if(old===v)return;if(v===1)delete P[t];else P[t]=v;
  if(!S.grv)grvInit();const L=S.grv[N.tag]=S.grv[N.tag]||[],w=v===0?GRV.STOP:v<1?GRV.HALF:0;let g=L.find(x=>x.only===t);if(!g&&w){g={v:t,d:S.day,k:'cut',p:0,m:0,al:[],only:t};L.push(g)}if(g)g.p=Math.max(g.p,w);resTick();log(`我國對${nm(t)}的出口改為「${SELL_OPT.find(o=>o[0]===v)[1]}」。`,'','eco')}
function sellDip(N,t){if(!grvOn()||allied(N.tag,t)||atWar(N.tag,t))return '';const v=((S.sell&&S.sell[N.tag])||{})[t],cur=v==null?1:v,T=N_(t),ex=(T.trade||[]).filter(x=>x.from===N.tag),me=griev(N.tag,t),it=griev(t,N.tag);
  return `<div class="small" style="flex-basis:100%">我國對它出口:${SELL_OPT.map(([k,n])=>`<button class="sm${k===cur?' pri':''}" data-act="sellset" data-k="${t}" data-v="${k}" title="${k===1?'照我國對它的態度賣':`對方對我國的不滿 +${k?GRV.HALF:GRV.STOP};賣得少,出口換來的民用工廠也變少`}">${n}</button>`).join(' ')}<div class="mut">${ex.length?`現在賣給它:${ex.map(x=>`${RES[x.r]} ${Math.round(x.amt*10)/10}`).join('、')}。`:'現在沒有賣東西給它。'}${me>=1?`我國對它的不滿 ${grvN(me)}(${grvE(grvTxt(N.tag,t))}),最多供應它需求的 ${Math.round(100-me)}%。`:''}${it>=1?`它對我國的不滿 ${grvN(it)}(${grvE(grvTxt(t,N.tag))})。`:''}</div></div>`}
/* 舊精神改接到不滿,避免算兩次 */
if(SPIRITS.ita_sanction)delete SPIRITS.ita_sanction.m.impCost;
if(SPIRITS.jap_condemn){SPIRITS.jap_condemn.m={};SPIRITS.jap_condemn.txt=`每級:民主國家對它的不滿 +${GRV.COND}(最多 2 級)`;SPIRITS.jap_condemn.d='國際聯盟的會員國譴責侵略中國的行為,各國商人不願與它交易。'}
/* 對日石油禁運:取消固定條件,美國的不滿到 100 時由美國決定 */
if(typeof EVX!=='undefined'&&EVX.embargo){const o=EVX.embargo,t0=o.trig,r0=o.run;Object.assign(o,{trig:m=>grvOn()?griev('USA','JAP')>=99.5:t0(m),run(){if(!grvOn())return r0.apply(this,arguments);
  ask('USA','對日石油禁運',`國內對日本的不滿已經到頂(${grvTxt('USA','JAP')})。要凍結日本資產並正式實施石油禁運嗎?\n\n・實施:美國完全不賣東西給日本,直到它停止侵略、不滿降到 80 以下。英國和荷蘭看自己的不滿決定賣多少。\n・繼續貿易:一年內仍然賣給日本需求的一成,一年後再考慮。`,[
    ['實施禁運',()=>{S.embJ=S.day;S.embNo=null;S.embargo=S.embargo||{};(S.embargo.USA=S.embargo.USA||[]).push('JAP');resTick();const J=N_('JAP');if(J&&J.oilRes){J.oilRes=0;addSpirit(J,'jap_oilres',365)}log('美國宣布對日本實施石油禁運!',(S.player==='JAP'||S.player==='USA')?'big':'warn')}],
    ['繼續貿易',()=>{S.embNo=S.day}]],0,'JAP')}})}
Object.assign(window,{griev,grvParts,sellShare,sellRoom,freight,tradeUp,grvPane,sellDip,sellSet,grvMonth,grvAdd});
