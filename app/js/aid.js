// 通用援助:送裝備、借工廠、請求援助(所有國家同一規則)
// ・對象:同陣營、或和同一個敵人交戰的國家;沒有參戰的國家可以送給任何沒和自己交戰的國家(美國中立法生效時不行)
// ・路線:兩國之間有友方陸地相連 14 天;否則兩國都有港口,海運 20 天起、兩國重心每 1000 公里多 5 天(最多 60 天);都不通就不能送。第一版沒有海運風險,途中路線斷了會退回
// ・受援國只收用得到的量(補滿部隊缺額,加約 60 天戰損);多的退回,不算貢獻
// ・收到的裝備、別人借來的工廠都不能轉送/轉借;補充部隊時先用掉收到的裝備
const AID_LAND=14,AID_SEA=20,AID_SEA_MAX=60,AID_CD=30,AID_FAC_CAP=.25,AID_AI_FAC_CAP=.15,AID_DIV_IC=172/* 約 2 個步兵師的裝備 */,AID_FAC_MIN_DIV=5,AID_ASK_IC=86/* 向玩家開口的最低量:約 1 個步兵師的裝備 */,AID_ASK_OWE=20/* 曾經援助過我國的國家:很少的量也會開口 */;
/* 誰援助過誰(整局保留):送到的裝備、借出的工廠,以及援華的國策 */
function aidMark(f,t){(S.aidGv=S.aidGv||{})[f+'>'+t]=1}
function aidOwe(f,t){if(S.aidGv&&S.aidGv[f+'>'+t])return true;return t==='CHI'&&(f==='SOV'&&(S.sovAid>0||hasSpirit(N_(t),'chi_sov_aid'))||f==='USA'&&(hasSpirit(N_(t),'chi_us_aid')||hasSpirit(N_(t),'chi_lendlease')))}

const AID_LAND_EQ=['inf','art','tank','mtank','htank','mot'];
function aidS(){return S.aidQ||(S.aidQ=[])}
// 本土被佔比例(以勝利點加權):本國核心省份不在本國或盟友手上的比例
function coreLost(N){if(N._clD===S.day&&N._clS===S)return N._cl;let a=0,b=0;for(let i=0;i<NL;i++){if(P[i].tag!==N.tag)continue;const w=(PV[i]||0)+1,c=S.prov[i].c;b+=w;if(c!==N.tag&&!allied(N.tag,c))a+=w}
  Object.defineProperty(N,'_clD',{value:S.day,writable:true,configurable:true,enumerable:false});Object.defineProperty(N,'_clS',{value:S,writable:true,configurable:true,enumerable:false});Object.defineProperty(N,'_cl',{value:b?a/b:0,writable:true,configurable:true,enumerable:false});return N._cl}
// 部隊的裝備需求:d=缺額,full=滿編總量
function eqNeed(N){const d={},full={},ns={};for(const u of S.units){if(u.tag!==N.tag)continue;const tp=UT(u);const out=u.str<1&&!u.sea&&typeof inSupply==='function'&&!inSupply(u);for(const k in tp.eq){full[k]=(full[k]||0)+tp.eq[k];if(u.str<1){const x=tp.eq[k]*(1-u.str);d[k]=(d[k]||0)+x;if(out)ns[k]=(ns[k]||0)+x}}if(u.ga!=null&&tp.eq.art){const x=tp.eq.art*u.str*(1-u.ga);d.art=(d.art||0)+x;if(!u.sea&&typeof inSupply==='function'&&!inSupply(u))ns.art=(ns.art||0)+x}}return{d,full,ns}}
// 缺額文字:其中缺乏補給的師(補給恢復前補不了)占多少
function eqShortTxt(nd,k){const d=Math.round(nd.d[k]||0),o=Math.round(nd.ns[k]||0);return o>0?`${d}(其中 ${o} 來自缺乏補給的師,補給恢復前補不了)`:`${d}`}
// 自己需要保留的量:缺額 + 交戰中約 60 天戰損(滿編需求的 10%)
function eqKeep(N,k,nd){nd=nd||eqNeed(N);return (nd.d[k]||0)+(N.war.length?.1*(nd.full[k]||0):0)}
/* 閒置的陸軍裝備(坦克、火砲、卡車;步槍本來就要留庫存,不算):扣掉部隊缺額、交戰預留、等待訓練的師之後,還夠編 2 個師以上。
   持續 90 天後在頂部提示 30 天,同一種裝備一年最多一次。只有玩家,每週更新 */
const SPARE_EQ=AID_LAND_EQ.filter(k=>k!=='inf'),SPARE_WAIT=90,SPARE_SHOW=30;
function spareEq(N){const nd=eqNeed(N),out=[];for(const t of N.train||[])if(!t.paid){const e=tplStats(N,t.t).eq;for(const k in e)nd.d[k]=(nd.d[k]||0)+e[k]}
  for(const k of SPARE_EQ){const free=(N.stock[k]||0)-eqKeep(N,k,nd);if(free<=0)continue;let b=null;for(const id of Object.keys(N.tpl||{})){const T=N.tpl[id];if(!tplCanUse(N,T))continue;const q=tplStats(N,id).eq[k]||0;if(q>0&&(!b||q>b.q))b={q,n:T.n}}
    if(!b){if(free>=120)out.push({k,free:Math.floor(free),n:0})}else if(free>=2*b.q)out.push({k,free:Math.floor(free),n:Math.floor(free/b.q),tp:b.n})}return out}
function spareTick(N){const L=spareEq(N),D=N.spD=N.spD||{};for(const k in D)if(!L.some(x=>x.k===k)){if(D[k].s!=null)D[k].d=null;else delete D[k]}
  for(const x of L){const o=D[x.k]=D[x.k]||{d:S.day};if(o.d==null)o.d=S.day;if(S.day-o.d>=SPARE_WAIT&&(o.s==null||S.day-o.s>=365))o.s=S.day}}
function spareNow(N){const D=N.spD;if(!D||!Object.keys(D).some(k=>D[k].d!=null&&D[k].s!=null&&S.day-D[k].s<SPARE_SHOW))return[];return spareEq(N).filter(x=>{const o=D[x.k];return o&&o.d!=null&&o.s!=null&&S.day-o.s<SPARE_SHOW})}
if(typeof window!=='undefined')Object.assign(window,{spareEq,spareTick,spareNow});
/* 裝備堆太多:庫存夠再裝備的師數,不少於現有用這項裝備的師數(至少 10 個師)。生產頁和提醒用同一個判斷 */
function lineGlut(N,l){let tot=0,nd=0;for(const u of S.units)if(u.tag===N.tag&&!u.sea){const v=UT(u).eq[l.eq];if(v){tot+=v;nd++}}if(!nd)return false;return Math.floor((N.stock[l.eq]||0)/(tot/nd))>=Math.max(10,nd)}
/* 可以轉走幾座:留下補得上最近一期損耗與訓練的工廠(至少 1 座) */
function lineSpare(N,l){const F=N.eqFL;let keep=1;if(F&&F.d>0&&F.pr[l.eq]>0){const f=N.lines.reduce((a,x)=>a+(x.eq===l.eq?x.f:0),0);keep=Math.max(1,Math.ceil(((F.re[l.eq]||0)+(F.tr[l.eq]||0))/F.pr[l.eq]*f))}return Math.max(0,l.f-keep)}
function lineMove(N,l){const T=N.lines.filter(o=>o!==l&&o.f>0&&!lineGlut(N,o)),n=lineSpare(N,l),to={};if(!T.length||n<=0)return{n:0,to:[]};const w=T.map(o=>o.f),tw=w.reduce((a,b)=>a+b,0),got=T.map(()=>0);
  for(let j=0;j<n;j++){let b=0,bd=-1e9;for(let i=0;i<T.length;i++){const d=w[i]/tw*n-got[i];if(d>bd){bd=d;b=i}}got[b]++;T[b].f++}l.f-=n;N.lineW=null;T.forEach((o,i)=>{if(got[i])to[o.eq]=(to[o.eq]||0)+got[i]});return{n,to:Object.entries(to)}}
const aidRcv=(N,k)=>N.rcv&&N.rcv[k]||0;
// 可以送出去的量(收到的不能轉送)
function aidFree(N,k){return Math.max(0,Math.floor((N.stock[k]||0)-aidRcv(N,k)))}
function aidUse(N,k,x){if(N.rcv&&N.rcv[k])N.rcv[k]=Math.max(0,N.rcv[k]-x)}
function aidGift(N,k,v,ga){if(ga&&isGenEq(k))genAddArr(N,k,ga);else genAdd(N,k,v);N.rcv=N.rcv||{};N.rcv[k]=(N.rcv[k]||0)+v}
const shareEnemy=(a,b)=>N_(a).war.some(e=>alive(e)&&atWar(b,e));
const coBell=(a,b)=>allied(a,b)&&a!==b||shareEnemy(a,b);
// 援助被侵略的一方:沒有一起作戰的國家,也願意援助遭到攻擊的國家,條件是:沒有中立法、和侵略國不是盟友、意識形態和侵略國不同(例如 1937~41 年蘇聯援助中國、1939~41 年英國援助中國;所有國家相同)。自己在打別的仗時也可以(0.48.2);CAPT=oldvic 恢復「自己沒有在打仗」
function victimAid(D,R){if(!S.exp||D.war.length&&window.CAPT==='oldvic'||hasSpirit(D,'usa_neutral')||!S.warBy)return '';
  for(const e of R.war){const E=N_(e);if(!E||!E.alive)continue;if(S.warBy[[e,R.tag].sort().join('-')]!==e)continue;if(allied(D.tag,e)||E.ideo===D.ideo)continue;return e}return ''}
const aidOK=(D,R)=>coBell(D,R)||!!victimAid(N_(D),N_(R));
// 「沒有共同的敵人」說明雙方各自在跟誰打
function aidNoEnemy(D,R){const en=R.war.filter(alive).map(nm).join('、');const de=D.war.filter(alive).map(nm).join('、');return `我們沒有共同的敵人(${en?`${nm(D.tag)}沒有和${en}交戰`:`${nm(R.tag)}目前沒有交戰`}${de?`;${nm(D.tag)}的敵人是${de}`:''})`}
// 路線(同一天同一對國家只算一次)
let _AR={d:-1,s:null,m:null};
function aidHub(N){const p=deployProv(N);if(p>=0)return p;for(let i=0;i<NL;i++)if(S.prov[i].c===N.tag)return i;return -1}
function aidCoast(t){for(let i=0;i<NL;i++)if(S.prov[i].c===t&&P[i].s&&P[i].s.length)return true;return false}
/* 援助能不能經過這一省:路線和入口用同一個條件 */function aidPass(a,b){return i=>{const c=S.prov[i].c;if(!c||atWar(a,c)||atWar(b,c))return false;return c===a||c===b||allied(a,c)||allied(b,c)}}
function aidRoute(a,b){if(_AR.d!==S.day||_AR.s!==S)_AR={d:S.day,s:S,m:new Map()};const key=a+'>'+b;if(_AR.m.has(key))return _AR.m.get(key);
  const r=(()=>{const pa=aidHub(N_(a)),pb=aidHub(N_(b));if(pa<0)return{days:0,why:`${nm(a)}沒有可以出貨的領土`};if(pb<0)return{days:0,why:`${nm(b)}沒有可以收貨的領土`};
    const ok=aidPass(a,b);
    const seen=new Uint8Array(NL);const q=[pa];seen[pa]=1;for(let k=0;k<q.length;k++){const x=q[k];if(x===pb)return{days:AID_LAND,land:1};for(const y of NB[x])if(y<NL&&!seen[y]&&ok(y)){seen[y]=1;q.push(y)}}
    const ca=aidCoast(a),cb=aidCoast(b);if(ca&&cb)return{days:Math.min(AID_SEA_MAX,Math.round(AID_SEA+5*aidKm(pa,pb)/1000))};
    /* 先海路、再陸路:有港口的一方運到友方港口,從那裡走友方陸地(反過來也一樣:內陸國先走到友方港口)。天數 = 海運 + 陸運。CAPT=oldaidrt 恢復 */
    if(window.CAPT!=='oldaidrt'){const hop=inl=>{const o=[inl],s2=new Uint8Array(NL);s2[inl]=1;for(let k=0;k<o.length;k++){const x=o[k];if(P[x].s&&P[x].s.length)return x;for(const y of NB[x])if(y<NL&&!s2[y]&&ok(y)){s2[y]=1;o.push(y)}}return -1};
      const x=ca?hop(pb):cb?hop(pa):-1;if(x>=0)return{days:Math.min(AID_SEA_MAX,Math.round(AID_SEA+5*aidKm(ca?pa:pb,x)/1000))+AID_LAND,via:x}}
    return{days:0,why:`兩國之間沒有友方陸地相連,${!ca&&!cb?'雙方':!ca?nm(a):nm(b)}也沒有港口${ca||cb?',走陸路也到不了友方的港口':''}`}})();
  _AR.m.set(key,r);return r}
/* 入口(0.78.27,只給說明和提醒用,不影響到貨):受援國 b 自己控制、接得到收貨地的省份裡,外面直接連著通往援助國 a(或 a 的船到得了的友方港口)的路的那幾省。走法和 aidRoute 相同,所以有入口 = 路線通。
   b 自己有港口時回傳 null:貨直接到自己的港口,沒有「入口」可說。不用當天的快取:省份當天易手要馬上看得出來 */
function aidGates(a,b){if(aidCoast(b))return null;const pa=aidHub(N_(a)),pb=aidHub(N_(b));if(pa<0||pb<0)return[];const ok=aidPass(a,b),A=new Uint8Array(NL),V=new Uint8Array(NL),q=[pb];A[pb]=1;
  for(let k=0;k<q.length;k++)for(const y of NB[q[k]])if(y<NL&&!A[y]&&S.prov[y].c===b){A[y]=1;q.push(y)}
  const o=[];if(!A[pa]){V[pa]=1;o.push(pa)}if(window.CAPT!=='oldaidrt'&&aidCoast(a))for(let i=0;i<NL;i++)if(!A[i]&&!V[i]&&P[i].s&&P[i].s.length&&ok(i)){V[i]=1;o.push(i)}
  for(let k=0;k<o.length;k++)for(const y of NB[o[k]])if(y<NL&&!A[y]&&!V[y]&&ok(y)){V[y]=1;o.push(y)}
  return q.filter(x=>NB[x].some(y=>y<NL&&V[y])).sort((x,y)=>PV[y]-PV[x]||x-y)}
/* 運送清單後面那一句。還在路上的才寫;有自己港口的不寫 */
function aidGateTxt(a){if(a.k==='fac'&&a.on||!alive(a.f)||!alive(a.t))return'';const g=aidGates(a.f,a.t),v=a.f===S.player?'進去':'進來';if(!g)return'';if(!g.length)return'目前沒有入口,到貨日前打通任何一個就還收得到。';
  if(g.length===1)return`目前從${pname(g[0])}${v},只剩這一個入口。`;return`目前能從${g.slice(0,4).map(pname).join('、')}${g.length>4?` 等 ${g.length} 個入口${v}`:`${v},共 ${g.length} 個入口`}。`}
const AID_GTD=30;/* 超過這麼多天沒有東西在路上,重新算起 */
function aidMd(d){const x=dateOf(d);return`${x.y!==dateOf(S.day).y?`${x.y} 年 `:''}${x.m} 月 ${x.d} 日`}
function aidOnWay(L){const o={};for(const a of L){const k=a.k==='fac'?'fac':a.e;o[k]=(o[k]||0)+a.n}return Object.entries(o).map(([k,n])=>k==='fac'?`軍工廠 ${n} 座`:`${EQ[k].n} ${Math.round(n)}`).join('、')}
/* 每天結束時看送往我國的援助還有幾個入口:剩一個寫進戰報;全斷那天暫停一次(重新打通以後再斷才會再停)。只斷了一部分國家的,寫進戰報 */
function aidGateDay(){const me=S.player,M=me&&N_(me);if(!M||!M.alive||M.capSI||!S.aidQ)return;const L=S.aidQ.filter(a=>a.t===me&&!(a.k==='fac'&&a.on)&&a.arr>S.day&&alive(a.f)&&!atWar(a.f,me));if(!L.length)return;
  const G=S.aidGt=S.aidGt||{};for(const f in G)if(S.day-G[f].d>AID_GTD)delete G[f];const F=[...new Set(L.map(a=>a.f))],now={},of=T=>L.filter(a=>T.includes(a.f));for(const f of F){const g=aidGates(f,me);now[f]=g?{n:g.length,p:g.length===1?g[0]:-1}:{n:-1,p:-1}}
  const known=new Set(Object.values(G).filter(x=>x.n===1).map(x=>x.p)),one={},cut=F.filter(f=>now[f].n===0&&!(G[f]&&G[f].n===0));for(const f of F)if(now[f].n===1&&!known.has(now[f].p))(one[now[f].p]=one[now[f].p]||[]).push(f);
  for(const p in one){const all=F.every(f=>now[f].n===1&&now[f].p===+p);log(`${all?'':one[p].map(nm).join('、')+'的'}援助只剩${pname(+p)}一個入口了。路上還有${aidOnWay(of(one[p]))},都要從那裡進來。`,'warn')}
  if(cut.length){const all=F.every(f=>now[f].n===0),W=of(all?F:cut),D=W.map(a=>a.arr),d0=Math.min(...D),d1=Math.max(...D),Q=[...new Set(cut.map(f=>G[f]&&G[f].n===1?G[f].p:-1))],p=Q.length===1?Q[0]:-1,c=p>=0&&S.prov[p].c;
    const why=p<0?'對外的路都斷了':`最後的入口${pname(p)}${c!==me?(atWar(me,c)?'失守':'不在我國手上了'):aidLinked(p,me)?'外面的路斷了':'和後方的路斷了'}`;
    const m=`${all?'':cut.map(nm).join('、')+'的'}援助進不來了:${why}。路上還有${aidOnWay(W)}${d0===d1?`,${aidMd(d0)}前打通任何一個入口就還收得到,不然會退回。`:`。第一批 ${aidMd(d0)}到,最後一批 ${aidMd(d1)}到;到貨日前打通任何一個入口,那一批就還收得到,不然會退回。`}`;
    log(m,all?'bad':'warn');if(all&&window.autoPauseHit)window.autoPauseHit('enc',m,false,p>=0?p:M.capital)}
  for(const f of F)G[f]={n:now[f].n,p:now[f].n===0&&G[f]?G[f].p:now[f].p,d:S.day}}
/* p 和收貨地之間,走自己控制的省份連不連得到 */
function aidLinked(p,t){const h=aidHub(N_(t)),s=new Uint8Array(NL),q=[p];s[p]=1;for(let k=0;k<q.length;k++){if(q[k]===h)return true;for(const y of NB[q[k]])if(y<NL&&!s[y]&&S.prov[y].c===t){s[y]=1;q.push(y)}}return false}
{const o=window.step;window.step=function(){const r=o.apply(this,arguments);try{aidGateDay()}catch(e){if(!window._agErr){window._agErr=1;console.error(e)}}return r}}
function aidKm(i,j){const R=Math.PI/180,a=P[i],b=P[j];const x=Math.sin((b.lat-a.lat)*R/2)**2+Math.cos(a.lat*R)*Math.cos(b.lat*R)*Math.sin((b.lon-a.lon)*R/2)**2;return 12742*Math.asin(Math.sqrt(x))}
// 能不能援助對方(送裝備/借工廠共用)
function aidWhy(D,R){if(!R||!R.alive)return '對方已經不存在';if(D.tag===R.tag)return '不能援助自己';if(atWar(D.tag,R.tag))return '我們正在交戰';
  if(hasSpirit(D,'usa_neutral'))return '中立法生效中,不能援助';if(D.war.length&&!coBell(D.tag,R.tag)&&!victimAid(D,R))return aidNoEnemy(D,R)+',它也不是遭到不同意識形態國家攻擊的一方';
  const r=aidRoute(D.tag,R.tag);if(!r.days)return '路線不通:'+r.why;return ''}
// 受援國願意收多少裝備(電腦只收用得到的;玩家另外用事件決定)
function aidTransit(t,k){let s=0;for(const a of aidS())if(a.k==='eq'&&a.t===t&&a.e===k)s+=a.n;return s}
function aidAccept(R,k,n){if(!R.ai)return n;let cap;
  if(AID_LAND_EQ.includes(k))cap=eqKeep(R,k)-(R.stock[k]||0)-aidTransit(R.tag,k);
  else{if(!R.war.length)return 0;let rec=0;for(const x of S.aidLog||[])if(x.t===R.tag&&x.e===k&&S.day-x.d<60)rec+=x.n;cap=Math.max(50,.3*(R.stock[k]||0))-rec-aidTransit(R.tag,k)}
  return Math.max(0,Math.min(n,Math.floor(cap)))}
const aidIC=(k,n)=>n*EQ[k].cost;
// 貢獻紀錄:平均算在受援國當時的每個敵人身上(給第 1 階段用)
/* 援助成果紀錄(只是顯示,所有國家都記):第一次援助時記下受援國的師數與牽制的敵軍,之後累計送出的裝備與借出的工廠天數 */
function aidEnFront(t){let n=0;const seen=new Set();for(let i=0;i<NL;i++){if(S.prov[i].c!==t)continue;for(const q of NB[i]){if(q>=NL||seen.has(q))continue;seen.add(q);for(const u of S.at[q]||[])if(!u.sea&&atWar(t,u.tag))n++}}return n}
function aidTrack(f,t,ic,fd){const o=((S.aidOut=S.aidOut||{})[f]=S.aidOut[f]||{});let r=o[t];if(!r){r=o[t]={d0:S.day,ic:0,fd:0,div0:S.units.filter(u=>u.tag===t&&!u.sea).length,en0:aidEnFront(t)}}r.ic+=ic||0;r.fd+=fd||0}
function aidLendMonthly(){for(const N of Object.values(S.nations)){if(!N.alive||!N.lendOut)continue;for(const t in N.lendOut)if(alive(t)&&N.lendOut[t]>0)aidTrack(N.tag,t,0,N.lendOut[t]*30)}}
const _aEsc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
function aidResultHTML(N,T){const r=S.aidOut&&S.aidOut[N.tag]&&S.aidOut[N.tag][T.tag];if(!r)return'';const dv=S.units.filter(u=>u.tag===T.tag&&!u.sea).length,en=aidEnFront(T.tag);const d=dateOf(r.d0);
  const sent=[];if(r.ic>=1)sent.push(`裝備和借出的工廠約 ${Math.round(r.ic).toLocaleString('en')} 工廠日`);if(r.fd>=1)sent.push(`國策或事件借出的軍工廠約 ${Math.round(r.fd).toLocaleString('en')} 工廠日`);
  return `<div class="small" style="margin:4px 0 8px;padding:6px 8px;border:1px solid #4a5a44;border-radius:6px"><b>援助成果</b>(從 ${d.y}/${d.m}/${d.d} 第一次援助到現在):${sent.join('、')||'還沒有送達的援助'}。<br>${_aEsc(nm(T.tag))}的師團:${r.div0} → ${dv}。和它接壤的敵軍:${r.en0} → ${en} 個師${T.war.length?'':'(目前沒有交戰)'}。<br><span class="mut">這些是同一段時間的變化,不全是援助造成的;敵軍增加代表它牽制了更多敵人。<br>1 工廠日 = 1 座軍工廠做一天。戰爭貢獻會平均算在${_aEsc(nm(T.tag))}的每個敵人身上,飛機只算一半。</span></div>`}
function aidCredit(f,t,ic,k=1){aidTrack(f,t,ic,0);const en=N_(t).war.filter(alive);if(!en.length||!(ic>0))return;for(const e of en)ctbAdd(e,f,CTB_AID,ic*k/en.length)}
const aidNewId=()=>(S.aidId=(S.aidId||0)+1);
/* 盟友之間的援助:每月合併成一行(依收到的國家);和我國有關的照舊逐筆寫 */
function aidAlly(f,t,k,n){if(!S.player||aidSeen(f,t)||!allied(S.player,t))return;const w=k==='fac'?'借用軍工廠':EQ[k].n;
  logAgg('aidAl','','dip',A=>{const o=A.it[t]=A.it[t]||{};o[w]=(o[w]||0)+n},A=>{const L=Object.entries(A.it);const s=o=>Object.values(o).reduce((a,b)=>a+b,0);L.sort((a,b)=>s(b[1])-s(a[1]));
    return `本月盟友互相援助:${L.slice(0,4).map(([t,o])=>`${nm(t)}收到${Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([w,n])=>`${w} ${n}${w==='借用軍工廠'?' 座':''}`).join('、')}${Object.keys(o).length>3?'等':''}`).join(';')}${L.length>4?`;另有 ${L.length-4} 國`:''}。`})}
const aidSeen=(...t)=>S.player&&t.some(x=>x===S.player);
// 送裝備(呼叫前已確定對方要收 n)
function aidShip(D,R,k,n){const r=aidRoute(D.tag,R.tag);/* 裝備代數:送最新的一代,到貨時保留代數 */let ga=null;if(isGenEq(k)){genSync1(D,k,0);const a=genArr(D,k).slice();D.stock[k]-=n;ga=a.map(()=>0);let left=n;for(let g=a.length-1;g>=0&&left>1e-9;g--){const t=Math.min(a[g],left);ga[g]=t;left-=t}const A=genArr(D,k);for(let g=0;g<A.length;g++)A[g]-=ga[g]}else D.stock[k]-=n;aidS().push({id:aidNewId(),k:'eq',f:D.tag,t:R.tag,e:k,n,arr:S.day+r.days,ga});(S.aidN=S.aidN||{eq:0,fac:0,ic:0}).eq++;return r.days}
// 玩家/電腦送裝備的完整流程。回傳 {ok,n,back,days,why}
function aidSendEq(D,R,k,n){const w=aidWhy(D,R);if(w)return{ok:false,why:w};n=Math.min(Math.floor(n),aidFree(D,k));if(!(n>0))return{ok:false,why:aidRcv(D,k)>0?'沒有可送的量(收到的援助不能轉送)':'庫存不夠'};
  const acc=aidAccept(R,k,n);if(acc<=0)return{ok:false,why:`${nm(R.tag)}婉拒:目前用不到${EQ[k].n}`};const days=aidShip(D,R,k,acc);return{ok:true,n:acc,back:n-acc,days}}
// 借工廠
function aidFacOut(N){let s=0;for(const a of aidS())if(a.k==='fac'&&a.f===N.tag)s+=a.n;return s}
function aidFacIn(N){let s=0;for(const a of aidS())if(a.k==='fac'&&a.t===N.tag&&a.on)s+=a.n;return s}
function aidFacNet(N){return S.aidQ?aidFacIn(N)-aidFacOut(N):0}
// 還能借出幾座:只看自己的軍工廠(別人借來的不能轉借)
function aidFacRoom(N,cap){return Math.max(0,Math.min(Math.floor(N.cMil*(cap||AID_FAC_CAP))-aidFacOut(N),N.cMil-lendOutOf(N)-aidFacOut(N)))}
function aidFacWant(R){return !R.ai||R.war.length>0||coreLost(R)>.2}
const aidFacRouteRoom=(D,R)=>typeof chiRouteRoom==='function'?chiRouteRoom(R,D.tag):Infinity;/* 援華路線還能多運幾座;其他國家不限 */
/* 借不出去的原因(外交頁的按鈕先變灰並寫出來);可以借回傳空字串 */
function aidFacWhy(D,R){if(!(aidFacRoom(D)>0))return'沒有可以借出的軍工廠(上限是自己軍工廠的 25%,別人借來的不能轉借)';
  if(aidFacRouteRoom(D,R)<=0)return`工廠的援助運不進去:${chiRouteText(R)||'通往中國的援助路線(西北公路、滇緬公路等)還沒有開通'}。送裝備走另外的路線,不受影響`;
  return aidFacWant(R)?'':`${nm(R.tag)}婉拒:目前不需要`}
function aidLend(D,R,n,months){const w=aidWhy(D,R)||aidFacWhy(D,R);if(w)return{ok:false,why:w};n=Math.min(Math.floor(n),aidFacRoom(D),aidFacRouteRoom(D,R));if(!(n>0))return{ok:false,why:'請先輸入座數'};const r=aidRoute(D.tag,R.tag);
  aidS().push({id:aidNewId(),k:'fac',f:D.tag,t:R.tag,n,arr:S.day+r.days,end:S.day+r.days+months*30,on:false});(S.aidN=S.aidN||{eq:0,fac:0,ic:0}).fac++;return{ok:true,n,days:r.days}}
function aidRecall(id){const L=aidS(),i=L.findIndex(a=>a.id===id);if(i<0)return false;const a=L[i];if(a.k!=='fac')return false;L.splice(i,1);if(aidSeen(a.f,a.t))log(`${nm(a.f)}提前收回借給${nm(a.t)}的 ${a.n} 座軍工廠。`);return true}
// 受援國投降:借給它的軍工廠立刻還給出借國,運送中的裝備退回(所有國家相同);原本和會讓它以傀儡政府存續時,要等到期或路線中斷才還。CAPT=oldcapaid 恢復
function aidCap(t){if(!S.aidQ||window.CAPT==='oldcapaid')return;for(let i=S.aidQ.length-1;i>=0;i--){const a=S.aidQ[i];if(a.t!==t)continue;S.aidQ.splice(i,1);const F=N_(a.f);if(!F||!F.alive)continue;
  if(a.k==='fac'){if(aidSeen(a.f,t))log(`${nm(t)}投降,${nm(a.f)}借出的 ${a.n} 座軍工廠已收回。`)}else{if(a.ga)genAddArr(F,a.e,a.ga);else F.stock[a.e]+=a.n;if(aidSeen(a.f,t))log(`${nm(t)}投降,還在路上的${EQ[a.e].n} ${a.n} 退回${nm(a.f)}。`)}}}
// 每天:到貨、到期、路線斷了退回
function aidDay(){if(S.player==='CHI')for(const f of['SOV','USA'])if(aidOwe(f,'CHI'))aidMark(f,'CHI');if(!S.aidQ||!S.aidQ.length){aidClamp();return}const L=S.aidQ;
  for(let i=L.length-1;i>=0;i--){const a=L[i],F=N_(a.f),T=N_(a.t);const gone=!F||!F.alive||!T||!T.alive||atWar(a.f,a.t);
    if(a.k==='eq'){if(gone){if(F&&F.alive){if(a.ga)genAddArr(F,a.e,a.ga);else F.stock[a.e]+=a.n}L.splice(i,1);continue}if(S.day<a.arr)continue;L.splice(i,1);
      const r=aidRoute(a.f,a.t);if(!r.days){if(a.ga)genAddArr(F,a.e,a.ga);else F.stock[a.e]+=a.n;if(aidSeen(a.f,a.t))log(`送往${nm(a.t)}的${EQ[a.e].n} ${a.n} 因路線中斷(${r.why})退回${nm(a.f)}。`,'warn');continue}
      aidGift(T,a.e,a.n,a.ga);const ic=aidIC(a.e,a.n);aidCredit(a.f,a.t,ic,!AID_LAND_EQ.includes(a.e)&&window.CAPT!=='oldaidc'?.5:1/* 送飛機的戰爭貢獻只算一半(0.48.3):清倉庫就能拿到很高的份額 */);S.aidN.ic+=ic;aidMark(a.f,a.t);(S.aidLog=S.aidLog||[]).push({d:S.day,f:a.f,t:a.t,e:a.e,n:a.n});if(S.aidLog.length>400)S.aidLog.splice(0,100);
      aidAlly(a.f,a.t,a.e,a.n);if(aidSeen(a.f,a.t))log(`${nm(a.f)}援助的${EQ[a.e].n} ${a.n} 已送達${nm(a.t)}。`,a.t===S.player?'good':'');continue}
    // 工廠
    if(gone){L.splice(i,1);continue}
    if(!a.on){if(S.day<a.arr)continue;const r=aidRoute(a.f,a.t);if(!r.days){L.splice(i,1);if(aidSeen(a.f,a.t))log(`${nm(a.f)}借給${nm(a.t)}的軍工廠因路線中斷(${r.why})取消。`,'warn');continue}
      a.on=true;aidMark(a.f,a.t);aidAlly(a.f,a.t,'fac',a.n);if(aidSeen(a.f,a.t))log(`${nm(a.f)}借給${nm(a.t)}的 ${a.n} 座軍工廠開始生產(到 ${fmtDay(a.end)})。`,a.t===S.player?'good':'');continue}
    if(S.day>=a.end){L.splice(i,1);if(aidSeen(a.f,a.t))log(`${nm(a.f)}借給${nm(a.t)}的 ${a.n} 座軍工廠到期,已收回。`);continue}
    aidCredit(a.f,a.t,a.n);S.aidN.ic+=a.n}
  aidClamp()}
// 收到的裝備不會多於庫存
function aidClamp(){if(S.day%5)return;for(const N of Object.values(S.nations)){if(!N.rcv)continue;for(const k in N.rcv)N.rcv[k]=Math.min(N.rcv[k],N.stock[k]||0)}}
function fmtDay(d){const x=dateOf(d);return `${x.y}/${x.m}/${x.d}`}
// 處境困難:本土被佔超過 20%,或部隊缺額超過約 2 個師的裝備
function aidNeedy(R,nd){if(!R.alive||!R.war.length)return false;if(coreLost(R)>.2)return true;nd=nd||eqNeed(R);let ic=0;for(const k of AID_LAND_EQ)ic+=Math.max(0,(nd.d[k]||0)-(R.stock[k]||0))*EQ[k].cost;return ic>AID_DIV_IC}
// 電腦有沒有多餘:扣掉自己需要保留的量後的一半
function aidSurplus(D,k,nd){return Math.max(0,Math.floor((aidFree(D,k)-eqKeep(D,k,nd))/2))}
// 電腦自己也撐不住
// 自己處境困難(本土被佔、人力用完、部隊缺裝備)的國家不當援助方
const aidWeak=D=>coreLost(D)>.2||typeof mpShort==='function'&&mpShort(D)||aidNeedy(D);
// 請求援助(向電腦要)。回傳 {ok,why,n,part}
function aidAsk(R,D,kind,k,n,months){S.aidCd=S.aidCd||{};const key=R.tag+'>'+D.tag;const cd=S.aidCd[key];
  if(cd!=null&&S.day-cd<AID_CD)return{ok:false,why:`上次請求還不到 ${AID_CD} 天(還要 ${AID_CD-(S.day-cd)} 天)`};
  if(!coBell(D.tag,R.tag)&&hasSpirit(D,'usa_neutral'))return{ok:false,why:'中立法生效中,不能援助'};
  if(!aidOK(D.tag,R.tag))return{ok:false,why:aidNoEnemy(D,R)+',你也不是遭到不同意識形態國家攻擊的一方'};
  const r=aidRoute(D.tag,R.tag);if(!r.days)return{ok:false,why:'路線不通:'+r.why};
  S.aidCd[key]=S.day;
  if(aidWeak(D))return{ok:false,why:'我們自己也撐不住'};
  if(kind==='eq'){const s=aidSurplus(D,k);if(s<=0)return{ok:false,why:`${EQ[k].n}沒有多餘`};const g=Math.min(n,s);return{ok:true,n:g,part:g<n}}
  const room=aidFacRoom(D,AID_AI_FAC_CAP);if(room<=0)return{ok:false,why:'工廠不能再借了'};const g=Math.min(n,room);return{ok:true,n:g,part:g<n}}
// 一年內第 5、6 次的回話(使用者 2026-12-31 同意):同一個月裡每國說的不一樣,第一個開口的說「又是您。」;六句用完就只說後面那句。S.aidRpM = 這個月說過幾句
const AID_AGAIN=['不用報國名,我們認得。','表格先幫您填好了,只差日期。','經辦的人看到開頭,就去拿箱子了。','上次的收據還沒歸檔,正好放一起。','這次也是同一位經辦,他說您好。'];
function aidAgain(){const x=dateOf(S.day),m=x.y*12+x.m,M=S.aidRpM&&S.aidRpM.m===m?S.aidRpM:(S.aidRpM={m,n:0}),i=M.n++,z=AID_AGAIN.length;return i===0?'又是您。':i<=z?AID_AGAIN[(i-1+m)%z]:''}
// 玩家求援成功時對方回的一句話(0.49):看一年內向同一國要到幾次。只有文字,接在戰報那一行後面,不寄信、不暫停。先呼叫再寫戰報
function aidReply(R,D,k){const A=S.aidRp=S.aidRp||{},L=A[D.tag]=(A[D.tag]||[]).filter(d=>S.day-d<365);L.push(S.day);const n=L.length,fac=k==='fac';
  if(k==='inf'&&Object.values(R.lines||{}).some(l=>TANK_EQ[l.eq]&&l.f>0)&&!(S.aidRpT!=null&&S.day-S.aidRpT<365)){S.aidRpT=S.day;return '槍在路上。請問坦克可以借我們看一下嗎?'}
  const on=fac?'工廠已經在安排了。':'東西在路上。';if(n<=2)return '樂意協助。';if(n<=4)return fac?'工廠已經安排好,請查收。':'東西已經寄出,請查收。';if(n<=6)return aidAgain()+on;
  return `來電已收到,前${'零一二三四五六七八九十'[n-1]||(n-1<20?'十'+'一二三四五六七八九'[n-12]:n-1)}封也收到了。${on}`}
// 電腦每 30 天:有多餘就援助處境困難的共同作戰國;自己困難時向玩家請求
// 本土安全:自己控制的本土省份沒有跟交戰國控制的陸地省份接壤
function aidHomeSafe(D){for(let i=0;i<NL;i++){if(P[i].tag!==D.tag||S.prov[i].c!==D.tag)continue;for(const q of NB[i])if(q<NL&&atWar(D.tag,S.prov[q].c))return false}return true}
// 求援視窗的開頭台詞(連第一封固定那句共 46 句,使用者 2026-12-29 看過並同意;文字見 docs/求援開頭台詞.md)。{首都}由遊戲填入;ok:說得通才用
const AID_OPN={
  no:[{x:'「上次您說不方便,我們明白。情況沒有變好,所以又來問一次。」'},
    {x:'「我們討論過要不要再寫這封信。最後還是寫了。」'},
    {x:'「上次的回信我們收在抽屜裡。這封寫得短一點。」'},
    {x:'「離上次問您,已經過了半年。」',ok:x=>x.dn<=250}],
  gave:[{x:'「上次那批收到了,箱子我們也留著。這次想再請您幫一次忙。」'},
    {x:'「上次那批還在用。有幾件修過,修過的也還在用。」'},
    {x:'「上次寄來的東西,現在都在前線。倉庫又空了。」',ok:x=>x.eq&&!(x.D.stock[x.k]>0)},
    {x:'「有人問上次那批是誰送的。我們說了。這次也會說。」'}],
  owe:[{x:'「上次是我們寄,您收。這次想反過來。」'},
    {x:'「上次寄給您的時候,我們沒有想過會換成自己開口。」'},
    {x:'「當時幫您裝箱的那幾個人,這次在等箱子。」'}],
  cap:[{x:'「{首都}的倉庫鑰匙還在我身上。倉庫已經不是我們的了。」'},
    {x:'「政府搬了。信紙上的地址還是舊的,請不要寄到那裡。」'},
    {x:'「{首都}的電話還打得通。接電話的不是我們的人。」'},
    {x:'「我們出來的時候只帶了公文。公文擋不住什麼。」'}],
  fac0:[{x:'「能做這些東西的工廠,現在在前線的另一邊。」'},
    {x:'「工廠的名冊在我們手上,工廠不在。」'},
    {x:'「工人走出來了。機器太重。」'}],
  inf:[{x:'「新兵到了。槍還沒有。」'},
    {x:'「訓練的時候,他們輪流用同一支槍。」'},
    {x:'「名字都登記好了。槍的那一欄還空著。」'},
    {x:'「換哨的時候,槍也跟著換人。」'},
    {x:'「軍服發下去了。有人問,還有別的嗎。」'}],
  art:[{x:'「砲兵都在,砲不夠。他們現在幫忙挖壕溝。」'},
    {x:'「砲兵學會了算距離。現在算的是還剩幾門。」'},
    {x:'「砲位挖好了,偽裝網也蓋好了。底下還沒有砲。」'},
    {x:'「對面開砲的時候,我們記下了時間。能做的先做。」'}],
  tank:[{x:'「駕駛員比戰車多。他們排了班。」'},
    {x:'「我們用木板做了幾輛,遠遠看很像。近看不行。」'},
    {x:'「車庫打掃得很乾淨,因為裡面是空的。」',ok:x=>!(x.D.stock[x.k]>0)},
    {x:'「修理班很會修。能修的已經修完了。」'}],
  mot:[{x:'「我們有司機,有地圖,也有路。只差車。」'},
    {x:'「東西都在車站。前線不在車站旁邊。」'},
    {x:'「馬也很努力。可是馬要休息。」'},
    {x:'「補給單上寫三天到。用走的,三天到不了。」'}],
  fac:[{x:'「我們有工人,只是沒有地方讓他們上工。」'},
    {x:'「三班輪流,機器沒有停過。還是不夠。」',ok:x=>x.D.cMil>0},
    {x:'「圖紙畫好了,料也到了。現在排隊等機器。」',ok:x=>x.D.cMil>0},
    {x:'「廠長說還能再擠一點。他上個月也這麼說。」',ok:x=>x.D.cMil>0}],
  any:[{x:'「這張清單,我們已經刪過一次了。」',ok:x=>x.eq},
    {x:'「這封信來得不是時候。是時候的話,我們也不必寫了。」'},
    {x:'「寫這封信的人改了三次。最後一次比較短。」'},
    {x:'「本來想等好消息一起寫,後來決定先寄。」'},
    {x:'「郵差說這條路今天還能走,所以今天寄。」'},
    {x:'「我們不太會開口,所以直接寫需要什麼。」'}],
};
/* 挑開頭:整局第一封用固定那句;之後依序看拒絕過 → 送過它 → 它送過我國 → 首都失守 → 工廠落在敵人手上 → 缺什麼 → 其他。每句一局一次,用完就不寫 */
function aidOpen(D,Pl,best){if(!S.aidOpn){S.aidOpn=S.day;return'「我們知道貴國也在打仗。」'}
  const U=S.aidOpU=S.aidOpU||[],out=(f,t)=>S.aidOut&&S.aidOut[f]&&S.aidOut[f][t],enemy=i=>S.prov[i].c!==D.tag&&atWar(D.tag,S.prov[i].c);
  const no=S.aidNo&&S.aidNo[D.tag],g=out(Pl.tag,D.tag),w=out(D.tag,Pl.tag),c=D.cap0,x={D,eq:!best.fac,k:best.k,dn:S.day-(no||0)};let f0=false;for(let i=0;i<NL&&!f0;i++)f0=P[i].tag===D.tag&&S.prov[i].mil>0&&enemy(i);
  const K=[no!=null&&'no',g&&g.ic>0&&!best.fac&&'gave',aidOwe(D.tag,Pl.tag)&&(!w||w.ic>0)&&'owe',c!=null&&enemy(c)&&'cap',f0&&'fac0',best.fac?'fac':{inf:'inf',art:'art',tank:'tank',mtank:'tank',htank:'tank',mot:'mot'}[best.k],'any'];
  for(const k of K){if(!k)continue;const L=AID_OPN[k].map((l,i)=>[k+i,l]).filter(([id,l])=>!U.includes(id)&&(!l.ok||l.ok(x)));if(!L.length)continue;const[id,l]=L[Math.floor(rh('aidopn',D.tag,S.day)*L.length)];U.push(id);return l.x.replace('{首都}',c!=null?pname(c):'')}
  return''}
/* 剛投降的前敵國:和玩家打過仗、投降未滿一年,不會來請求援助(已經是玩家自己附屬國的除外) */
const AID_EXFOE=365;
function aidExFoe(t,pl){const X=N_(t);if(!X||X.over===pl)return false;const w=S.warStart&&S.warStart[[t,pl].sort().join('-')];if(w==null)return false;return (S.caps||[]).some(c=>c.t===t&&c.d>=w&&S.day-c.d<AID_EXFOE)}
function aiAid(D){if(!D.alive||!D.ai||!D.war.length||hasSpirit(D,'usa_neutral'))return;
  const ndD=eqNeed(D);
  if(!aidWeak(D)){const C=Object.values(S.nations).filter(R=>R.alive&&R.tag!==D.tag&&R.ai&&aidOK(D.tag,R.tag)&&aidNeedy(R)&&aidRoute(D.tag,R.tag).days).sort((a,b)=>coBell(D.tag,b.tag)-coBell(D.tag,a.tag)/* 一起作戰的國家優先 */||coreLost(b)-coreLost(a));
    const R=C[0];if(R){
      for(const k of AID_LAND_EQ){const s=aidSurplus(D,k,ndD);if(s<=0)continue;const n=aidAccept(R,k,s);if(aidIC(k,n)>=20){aidShip(D,R,k,n);if(aidSeen(R.tag,D.tag))log(`${nm(D.tag)}送出${EQ[k].n} ${n} 援助${nm(R.tag)}。`)}}
    }
    // 主動借工廠:給還在打共同敵人、至少 5 個師的國家(幾乎打不了仗的流亡國家不借);部隊越多越優先,本土被佔越多再加一點
    // 借出方:本土沒有跟敵國陸地接壤(兵工廠角色,例如美國、英國),而且工業比對方大、對方不是自己的附庸,才平常借;盟友本土被佔超過 20% 時任何參戰國都可以借(緊急援助)
    const n=aidFacRoom(D,AID_AI_FAC_CAP);if(n>0){const dv={};for(const u of S.units)if(!u.sea)dv[u.tag]=(dv[u.tag]||0)+1;const safe=aidHomeSafe(D);
      const F=Object.values(S.nations).filter(R=>R.alive&&R.tag!==D.tag&&R.ai&&R.war.length&&aidOK(D.tag,R.tag)&&(dv[R.tag]||0)>=AID_FAC_MIN_DIV&&((safe&&D.cCiv+D.cMil>R.cCiv+R.cMil&&R.over!==D.tag)||coreLost(R)>.2)&&!aidS().some(a=>a.k==='fac'&&a.f===D.tag&&a.t===R.tag)&&aidRoute(D.tag,R.tag).days)
        .sort((a,b)=>(dv[b.tag]||0)*(1+coreLost(b))-(dv[a.tag]||0)*(1+coreLost(a)));
      if(F[0])aidLend(D,F[0],n,3)}}
  // 向玩家請求
  const Pl=S.player&&N_(S.player);if(!Pl||!Pl.alive||Pl.ai||aidWeak(Pl)/* 玩家自己也撐不住時不來要(和電腦援助方同一條規則) */||aidExFoe(D.tag,Pl.tag)||!aidNeedy(D)||!aidOK(Pl.tag,D.tag)/* 玩家援助它:方向和答應時的檢查相同 */||!aidRoute(Pl.tag,D.tag).days)return;
  S.aidCd=S.aidCd||{};const key=D.tag+'>'+Pl.tag;if(S.aidCd[key]!=null&&S.day-S.aidCd[key]<AID_CD)return;
  /* 所有國家合計 90 天內最多請求玩家一次;同時有好幾國缺,由本土被佔最多(其次部隊缺額最多)的那一國開口 */
  if(S.aidAskPl!=null&&S.day-S.aidAskPl<90)return;
  {const top=Object.values(S.nations).filter(X=>X.alive&&X.ai&&X.tag!==Pl.tag&&!aidExFoe(X.tag,Pl.tag)&&aidNeedy(X)&&aidOK(Pl.tag,X.tag)&&!(S.aidCd[X.tag+'>'+Pl.tag]!=null&&S.day-S.aidCd[X.tag+'>'+Pl.tag]<AID_CD)&&aidRoute(Pl.tag,X.tag).days).sort((a,b)=>coreLost(b)-coreLost(a)||S.units.filter(u=>u.tag===b.tag).length-S.units.filter(u=>u.tag===a.tag).length)[0];if(top&&top.tag!==D.tag)return}
  const ndP=eqNeed(Pl),owe=aidOwe(D.tag,Pl.tag);let best=null;
  for(const k of AID_LAND_EQ){const want=Math.floor(eqKeep(D,k,ndD)-(D.stock[k]||0)-aidTransit(D.tag,k));const s=Math.max(0,Math.floor(aidFree(Pl,k)-eqKeep(Pl,k,ndP)));const n=Math.min(want,Math.floor(s/2));if(n>0&&aidIC(k,n)>=(owe?AID_ASK_OWE:AID_ASK_IC)&&(!best||aidIC(k,n)>aidIC(best.k,best.n)))best={k,n}}
  if(!best){if(coreLost(D)>.2&&!aidS().some(a=>a.k==='fac'&&a.f===Pl.tag&&a.t===D.tag)){const n=Math.min(3,aidFacRoom(Pl),typeof chiRouteRoom==='function'?chiRouteRoom(D,Pl.tag):3/* 援華路線滿了就不來借(原本答應後才說運不進去) */);if(n>0)best={fac:1,n}}}
  if(!best){S.aidCd[key]=S.day/* 沒東西可要:先換別國開口 */;return}S.aidCd[key]=S.day;S.aidAskPl=S.day;
  const why0=D.over&&alive(D.over)&&D.over!==Pl.tag?`(${nm(D.tag)}現在是${nm(D.over)}的附屬國)\n`:'';const why=why0+(coreLost(D)>.2?`${nm(D.tag)}本土已被佔約 ${Math.round(coreLost(D)*100)}%`:`${nm(D.tag)}的部隊缺裝備`);const en=(()=>{/* 只列真的在打它的共同敵人:已投降的不算(例如南斯拉夫);佔著它本土的優先,有的話只列這些(原本把陣營宣戰的整串國家都列出來) */const L=D.war.filter(e=>alive(e)&&!(N_(e)&&N_(e).capSI)&&atWar(Pl.tag,e));const oc={};for(let i=0;i<NL;i++)if(P[i].tag===D.tag){const c=S.prov[i].c;if(L.includes(c))oc[c]=(oc[c]||0)+1}
    const O=L.filter(e=>oc[e]).sort((a,b)=>oc[b]-oc[a]);const R=O.length?O:L;return R.slice(0,4).map(nm).join('、')+(R.length>4?` 等 ${R.length} 國`:'')})();
  const want=best.fac?`借 ${best.n} 座軍工廠 3 個月(你有 ${Pl.cMil} 座)`:`${EQ[best.k].n} ${best.n}(約 ${Math.round(aidIC(best.k,best.n))} 工廠日)。${(()=>{const sh=Math.round(ndD.d[best.k]||0),rs=Math.round(eqKeep(D,best.k,ndD)-(ndD.d[best.k]||0)),st=Math.round(D.stock[best.k]||0),tr=Math.round(aidTransit(D.tag,best.k));return `對方的算法:部隊缺額 ${sh}${rs>0?` + 戰時備用 ${rs}(全軍編制的一成)`:''}${st?` − 庫存 ${st}`:''}${tr?` − 運送中 ${tr}`:''}${best.n<Math.floor(eqKeep(D,best.k,ndD)-(D.stock[best.k]||0)-aidTransit(D.tag,best.k))?`,最多只開口要你可送量的一半`:''}。`})()}\n你目前的庫存:${aidFree(Pl,best.k)}(你自己的部隊缺額 ${eqShortTxt(ndP,best.k)})`;
  const yes=()=>{const r=best.fac?aidLend(Pl,D,best.n,3):aidSendEq(Pl,D,best.k,best.n);if(r.ok)log(best.fac?`你借給${nm(D.tag)} ${r.n} 座軍工廠,約 ${r.days} 天後開始生產。`:`你送出${EQ[best.k].n} ${r.n} 給${nm(D.tag)},約 ${r.days} 天後送達。${r.back>0?`(對方這段時間已補上一些,只收 ${r.n},其餘 ${r.back} 留在你的庫存)`:''}`,'good');else log(`援助${nm(D.tag)}沒有成功:${r.why}。`,'warn')};
  /* 開頭:每一句一局只說一次(aidOpen);CAPT=oldopn 恢復每次同一句 */const opn=aidHomeSafe(Pl)?'':window.CAPT==='oldopn'?'「我們知道貴國也在打仗。」':aidOpen(D,Pl,best);
  /* 下次請求的間隔:答應後 60 天(先讓物資送到),拒絕後 180 天(被拒絕不會下個月又來) */
  const vic=en?'':victimAid(Pl,D);(typeof showEvent==='function'&&!Pl.ai?(t,ti,tx,o)=>showEvent(D.tag/* 視窗顯示請求國的國旗(玩家才會收到請求) */,ti,tx,o):ask)(Pl.tag,`${nm(D.tag)}請求援助`,`${opn?opn+'\n\n':''}${why},${en?`正和我們一起對抗${en}`:`正遭到${nm(vic)}攻擊`}。${owe?`${nm(D.tag)}曾經援助過我國。`:''}\n他們希望得到:${want}。${best.fac?'':'\n答應時會照對方當下的缺額重算,別國也送了的話,實收會比較少,其餘留在你的庫存。'}\n(答應後 60 天、拒絕後 180 天內不會再來請求)`,[['答應',()=>{if(S.aidNo)delete S.aidNo[D.tag];S.aidCd[key]=S.day-AID_CD+60;yes();if(typeof chron==='function')chron(`${nm(D.tag)}向我國請求援助(${best.fac?`借 ${best.n} 座軍工廠`:`${EQ[best.k].n} ${best.n}`}),我國答應了。`,'ask')}],['拒絕',()=>{if(typeof ltrMark==='function'){const c=N_(D.tag).cap0;ltrMark('aidno',D.tag,{al:allied(Pl.tag,D.tag)?1:0,cl:c!=null&&S.prov[c].c!==D.tag&&!allied(D.tag,S.prov[c].c)?1:0})}S.aidCd[key]=S.day-AID_CD+180;(S.aidNo=S.aidNo||{})[D.tag]=S.day/* 下次開口的台詞用 */;if(typeof chron==='function')chron(`${nm(D.tag)}向我國請求援助(${best.fac?`借 ${best.n} 座軍工廠`:`${EQ[best.k].n} ${best.n}`}),我國拒絕了。`,'ask');log(`你拒絕了${nm(D.tag)}的援助請求。`)}]],1)}
