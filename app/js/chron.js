// 我國編年史:把玩家國家經歷的重大時刻另外記下來(不會像日誌一樣被截短),在戰爭報告裡回顧。
// 援助的後續回報:受援國收復首都或重要城市、受援國的敵人投降時,告訴玩家「我國曾經伸出援手」。
// 只記錄、只顯示,不影響遊戲數值。所有國家同一套規則(只對玩家國家記錄)。
'use strict';
const CHRON_MAX=1500;/* 回憶錄要能翻完整場戰爭:原本 400 筆,後期會把前幾年擠掉 */
const CHRON_CITY_PV=5;   // 本國的重要城市:勝利點 5 以上
const CHRON_AIDCITY_PV=9; // 受援國的重要城市:首都或勝利點 9 以上
function chronOn(){return !!(S&&S.player&&N_(S.player))}
function chron(msg,kind){if(!chronOn())return;const L=S.chron=S.chron||[];const last=L[L.length-1];if(last&&last.d===S.day&&last.msg===msg)return;L.push({d:S.day,msg,k:kind||''});if(L.length>CHRON_MAX)L.splice(0,L.length-CHRON_MAX)}
// 援助紀錄:我國援助過誰(第一次援助的日期)
function chronAided(t){if(!chronOn())return;const A=S.aidBy=S.aidBy||{};if(A[t]==null){A[t]=S.day;chron(`第一次援助${nm(t)}。`,'aid')}}
/* 一國一局只說一次 */function chronAidSaid(t){return !!(S.aidSaid&&S.aidSaid[t]!=null)}
function chronAidLine(t){const d=S.aidBy&&S.aidBy[t];if(chronAidSaid(t))return '';if(d!=null)(S.aidSaid=S.aidSaid||{})[t]=S.day;return d!=null?`在${nm(t)}最困難的時候,我國曾伸出援手(${dstr(d)}起)。`:''}
// ---------- 掛在既有函式上(只讀結果,不改行為) ----------
{const o=window.aidSendEq;window.aidSendEq=function(D,R,k,n){const r=o.apply(this,arguments);try{if(r&&r.ok&&D&&D.tag===S.player&&R){chronAided(R.tag);chron(`援助${nm(R.tag)}:${EQ[k]?EQ[k].n:k} ${Math.round(r.n||n)}。`,'aid')}}catch(e){}return r}}
{const o=window.aidLend;window.aidLend=function(D,R,n,months){const r=o.apply(this,arguments);try{if(r&&r.ok&&D&&D.tag===S.player&&R){chronAided(R.tag);chron(`借給${nm(R.tag)} ${Math.round(r.n||n)} 座軍工廠${months?`,為期 ${months} 個月`:''}。`,'aid')}}catch(e){}return r}}
{const o=window.declareWar;window.declareWar=function(a,b){const me=S.player;const w0=me&&N_(me)?new Set(N_(me).war):null;/* 單純因為保證獨立而參戰的國家(和被攻擊的國家不同陣營):寫明是保證 */const gu=w0&&N_(b)?new Set(Object.values(S.nations).filter(x=>x.alive&&x.guar.includes(b)&&!allied(x.tag,b)).map(x=>x.tag)):new Set();const r=o.apply(this,arguments);
  try{if(w0){const M=N_(me);for(const e of M.war)if(!w0.has(e))chron(a===me&&b===e?`我國向${nm(e)}宣戰。`:b===me&&a===e?`${nm(e)}向我國宣戰。`:(()=>{const ov=N_(e)&&N_(e).over;return ov&&ov!==me&&alive(ov)&&atWar(me,ov)?`${nm(e)}(${nm(ov)}的附屬國)跟著${nm(ov)}參戰,我國與它自動進入戰爭。`:e===a&&gu.has(me)?`我國履行對${nm(b)}的保證,與${nm(e)}進入戰爭。`:a===me&&gu.has(e)?`${nm(e)}履行對${nm(b)}的保證,與我國進入戰爭。`:`我國與${nm(e)}進入戰爭(${a===me||b===me?'對方的盟國參戰':'隨盟國參戰'})。`})(),'war')}}catch(e){}return r}}
/* 登陸或空降敵國本土:同一個敵國 180 天記一次 */
function chronLand(p,n,para){if(!chronOn()||!(n>=1))return;const t=P[p].tag;if(t===S.player||!atWar(S.player,t))return;const L=S.chLd=S.chLd||{};if(L[t]!=null&&S.day-L[t]<180)return;L[t]=S.day;chron(`${n} 個師${para?'空降':'登陸'}${nm(t)}的${pname(p)}。`,'win')}
/* 和盟友一起守住盟友控制的城市(我國 3 師以上、打了 3 天以上):同一座城 180 天記一次 */
function chronStand(r){const me=S.player;if(!chronOn()||r.won||r.d1-r.d0<3||PV[r.E]<3||!(r.dt===me||(r.td||[]).includes(me)))return;const c=S.prov[r.E].c;if(c===me||!allied(me,c)||(S.at[r.E]||[]).filter(u=>u.tag===me&&!u.sea).length<3)return;const L=S.chHd=S.chHd||{};if(L[r.E]!=null&&S.day-L[r.E]<180)return;L[r.E]=S.day;chron(`和${nm(c)}一起守住${pname(r.E)},擋下${nm(r.at)}的進攻。`,'win')}
/* 離開陣營時,記下當時一起打仗的盟友:之後一年內對方投降,回憶錄照樣記 */
{const o=window.leaveFaction;window.leaveFaction=function(t){try{const me=S.player,F=me&&t===me&&N_(me).fac&&S.fac[N_(me).fac];if(F){const X=S.exAl=S.exAl||{};for(const m of F.m)if(m!==me&&N_(m)&&N_(m).over!==me&&N_(m).war.some(e=>atWar(me,e)))X[m]=S.day}}catch(e){}return o.apply(this,arguments)}}
{const o=window.joinFaction;window.joinFaction=function(t,fk){const was=N_(t)&&N_(t).fac;const r=o.apply(this,arguments);try{if(t===S.player&&N_(t).fac===fk&&was!==fk)chron(`加入「${S.fac[fk].n}」陣營。`,'dip')}catch(e){}return r}}
{const o=window.capitulate;window.capitulate=function(t){const me=S.player,n0=nm(t);/* 投降前的國名(和會可能立刻把它改成傀儡政府) */const en=me&&atWar(me,t),al=me&&t!==me&&allied(me,t),ex=me&&!al&&!en&&S.exAl&&S.exAl[t]!=null&&S.day-S.exAl[t]<=365;const pupT=N_(t)&&N_(t).pup&&N_(t).pup===N_(t).over;/* 傀儡政府投降不說「最困難的時候」 *//* 起義復國不到 180 天又被打倒的(例如捷克起義 4 天):不算「最困難的時候」的敵人,不說,也不用掉那一次(0.78.21,所有國家相同)。起義一局一次,日子看它現在這些戰爭最早哪天開始 */const upT=t!==me&&S.revived&&S.revived[t]&&N_(t)&&S.day-Math.min(S.day,...N_(t).war.map(e=>(S.warStart||{})[[t,e].sort().join('-')]??S.day))<=180;const aidedEn=S.aidBy&&!pupT&&!upT?Object.keys(S.aidBy).filter(x=>x!==t&&alive(x)&&atWar(x,t)):[];const r=o.apply(this,arguments);
  try{if(t===me)chron('我國投降。','loss');else if(en)chron(`敵國${n0}投降。`,'win');else if(al)chron(`盟國${n0}投降。`,'loss');else if(ex)chron(`曾經並肩作戰的${n0}投降。`,'loss');
    /* 只在受援國現在還不是我國的敵人、投降的也不是我國盟友時才提(原本法國投降時會說「波蘭的敵人法國投降了,我國曾援助波蘭」,而波蘭已經是敵國) */if(!al&&t!==me)for(const x of aidedEn)if(alive(x)&&x!==me&&!atWar(me,x)&&!chronAidSaid(x)){const m=`${nm(x)}的敵人${n0}投降了。${chronAidLine(x)}`;chron(m,'aid');log(m,'good')}}catch(e){}return r}}
{const o=window.confApply;window.confApply=function(c){const me=S.player;const before=new Set();if(me)for(let i=0;i<NL;i++)if(S.prov[i].o===me)before.add(i);const t=c&&c.t;const r=o.apply(this,arguments);
  try{if(me&&t){const got=[];for(let i=0;i<NL;i++)if(S.prov[i].o===me&&!before.has(i))got.push(i);got.sort((a,b)=>PV[b]-PV[a]);
    if(got.length)chron(`${nm(t)}和會:我國取得${got.slice(0,3).map(pname).join('、')}${got.length>3?` 等 ${got.length} 個省份`:''}。`,'win');
    else if(c.parts&&c.parts.includes(me))chron(`參加${nm(t)}和會。`,'dip')}}catch(e){}return r}}
{const o=window.flushAnnih;window.flushAnnih=function(){try{if(S.sevQ&&S.player)for(const[p,n]of Object.entries(S.sevQ))if(n>=3)chron(`${n} 個師從${pname(+p)}由艦隊撤回本國。`,'loss');const Q=S.annQ;if(Q&&S.player){for(const q of Object.values(Q)){const n=Object.values(q.n).reduce((a,b)=>a+b,0);
  {const X=chronX();if(q.mine)X.lost+=n;else if(q.en)X.kill+=n}
  if(q.mine&&n>=3)chron(`${n} 個師在${pname(q.p)}被殲滅。`,'loss');else if(!q.mine&&n>=5)chron(`在${pname(q.p)}殲滅${nm(q.tag)} ${n} 個師。`,'win')}}}catch(e){}return o.apply(this,arguments)}}
// 國策:只記路線選擇(有互斥)、非歷史與大型國策
{const o=window.focusDay;window.focusDay=function(N){const me=N&&N.tag===S.player&&N.focus;const n0=me?N.focus.done.length:0;const r=o.apply(this,arguments);
  try{if(me&&N.focus.done.length>n0)for(const id of N.focus.done.slice(n0)){const f=focusById(N.tag,id);if(!f||N.focus.skip&&N.focus.skip[id])continue;const op=focusOpt(f);if(f[6].length||op.alt||op.tier==='l')chron(`完成國策「${f[1]}」。`,'focus')}}catch(e){}return r}}
// 每天:本國重要城市的得失、攻佔敵國首都、受援國收復首都或重要城市
function chronCtl(i,t){const c=S.prov[i].c;return c===t||allied(t,c)}
/* 這次易手是不是打仗以外的原因(停戰歸還、和會、併入):看城市歷史紀錄;還沒記到的先補記 */function chronHow(i){try{cityScan('e',i)}catch(e){}const L=S.city&&S.city.L[i],l=L&&L[L.length-1];if(l&&l[0]>=S.day-1&&l[1]===S.prov[i].c)return l[4]!=='f';/* 沒有紀錄:控制者換人、又沒有交戰,就不是被打下來的 */return !atWar(S.player,S.prov[i].c)}
/* 停戰(0.52.2):我國和哪些國家停戰;同一天的寫成一筆。附屬國跟著宗主國,不另外記;投降由投降那一筆記 */
function chronPeace(a,b){if(!chronOn()||a!==S.player&&b!==S.player)return;const t=a===S.player?b:a,X=N_(t);if(!X||X.over&&X.over!==S.player&&alive(X.over)||(S.caps||[]).some(c=>c.d===S.day&&(c.t===t||c.t===S.player)))return;
  const L=S.chron||[],l=L.find(x=>x.d===S.day&&x.pk);if(l){if(!l.pk.includes(t)){l.pk.push(t);l.msg=`我國與${l.pk.map(nm).join('、')}停戰。`}return}
  chron(`我國與${nm(t)}停戰。`,'dip');const n=(S.chron||[])[S.chron.length-1];if(n&&n.d===S.day&&/停戰。$/.test(n.msg))n.pk=[t]}
{const o=window.makePeace;window.makePeace=function(a,b){const w=atWar(a,b),r=o.apply(this,arguments);try{if(w&&!atWar(a,b))chronPeace(a,b)}catch(e){}return r}}
/* 曾經和我國交戰的國家換邊,加入我國的陣營 */
{const o=window.joinFaction;window.joinFaction=function(t){const was=N_(t)&&N_(t).fac,r=o.apply(this,arguments);try{const me=S.player,f=me&&N_(me)&&N_(me).fac;if(f&&t!==me&&N_(t).fac===f&&was!==f&&!N_(t).over&&(S.warStart||{})[[t,me].sort().join('-')]!=null&&!atWar(t,me))chron(`曾和我國交戰的${nm(t)}換邊,加入「${S.fac[f].n}」陣營。`,'dip');else if(f&&t!==me&&N_(t).fac===f&&was!==f&&!N_(t).over&&chronOn())chron(`${nm(t)}加入「${S.fac[f].n}」陣營。`,'dip');if(f&&t!==me&&N_(t).fac===f&&was!==f)(S.facJ=S.facJ||{})[t]=S.day}catch(e){}return r}}
/* 0.52.2 以前的存檔沒有記停戰:從停戰日期補上(投降當天的不算) */
function chronPeaceFill(){if(S.chPk)return;S.chPk=1;const me=S.player,by={};for(const k in S.peaceT||{}){const x=k.split('-');if(!x.includes(me))continue;const t=x[0]===me?x[1]:x[0],d=S.peaceT[k];if(d<=0||d>=S.day||!N_(t)||N_(t).over||!((S.warStart||{})[k]<d)||(S.caps||[]).some(c=>c.d===d))continue;(by[d]=by[d]||[]).push(t)}
  const C=S.chron=S.chron||[];for(const d in by)if(!C.some(x=>x.d===+d&&/停戰。$/.test(x.msg)))C.push({d:+d,msg:`我國與${by[d].map(nm).join('、')}停戰。`,k:'dip'});C.sort((a,b)=>a.d-b.d)}
function chronDaily(){if(!chronOn())return;chronPeaceFill();const me=S.player,M=N_(me);const W=S.chronW=S.chronW||{c:{},a:{}};
  if(M.alive)for(let i=0;i<NL;i++){const hc=i===M.cap0;if(!hc&&(P[i].tag!==me||PV[i]<CHRON_CITY_PV))continue;const ok=chronCtl(i,me),cn=hc?'首都':'';const was=W.c[i];if(was==null){W.c[i]=ok?1:0;continue}
    if(was&&!ok){W.c[i]=0;chron(chronHow(i)?`${cn}${pname(i)}轉由${nm(S.prov[i].c)}控制。`:`${cn}${pname(i)}失守(被${nm(S.prov[i].c)}佔領)。`,'loss')}else if(!was&&ok){W.c[i]=1;chron(`收復${cn}${pname(i)}。`,'win')}}
  /* 外國的重要城市(勝利點 5 以上,首都另外記):攻下、被奪回。第一次看到只記現況 */const F=W.f=W.f||{};const Fp=W.fp=W.fp||{};/* 不在我國手上時記下誰控制 */if(M.alive)for(let i=0;i<NL;i++){if(P[i].tag===me||i===M.cap0||PV[i]<CHRON_CITY_PV)continue;const c=S.prov[i].c,mine=c===me;const fp=Fp[i];if(mine)delete Fp[i];else Fp[i]=c;const was=F[i];if(was==null){F[i]=mine?1:0;continue}
    if(mine&&!was){F[i]=1;if(!(N_(P[i].tag)&&N_(P[i].tag).cap0===i&&alive(P[i].tag)&&M.war.includes(P[i].tag)))/* 交戰中敵國的首都由下面另外記;對方已投降(例如波蘭)時,首都失而復得照一般城市記 */chron(S.prov[i].o===me&&!M.war.includes(P[i].tag)?`取得${pname(i)}(${nm(P[i].tag)})。`:`我軍攻佔${pname(i)}(${cityWas(i,fp||(S.prov[i].o!==me?S.prov[i].o:null))})。`,'win')/* 和平併入、割讓或和會得到的寫「取得」 */}else if(!mine&&was){F[i]=0;{const h=chronHow(i);chron(h?(P[i].tag===c?`${pname(i)}交還${nm(c)}。`:`${pname(i)}轉由${nm(c)}控制。`):`${pname(i)}被${nm(c)}奪回。`,h?'dip':'loss')}}}
  /* 已不再交戰的國家,首都的紀錄要清掉:否則對方復國再參戰時沿用舊紀錄,收復首都不會寫進大事記 */for(const k of Object.keys(W.c))if(k[0]==='e'&&!M.war.includes(k.slice(1)))delete W.c[k];
  for(const t of M.war){const E=N_(t);if(!E||!E.alive||E.cap0==null)continue;const i=E.cap0;const k='e'+t;const mine=S.prov[i].c===me;if(W.c[k]==null){W.c[k]=mine?1:0;continue}/* 第一次看到(開戰當下、讀舊存檔):只記下現況,不寫成剛攻佔 */if(mine&&!W.c[k]){W.c[k]=1;chron(`我軍攻佔${nm(t)}的首都${pname(i)}。`,'win')}else if(!mine&&W.c[k])W.c[k]=0}
  /* 我國保證過捷克斯洛伐克:布拉格落到別國手上那天記一行(只記一次,不跳視窗)。第一次看到只記現況 */
  if(me!=='CZE'&&!W.czq&&N_('CZE')&&N_('CZE').cap0!=null&&(M.guar.includes('CZE')||S.ltr&&S.ltr.m&&S.ltr.m['guar:CZE'])){const c=S.prov[N_('CZE').cap0].c,on=c==='CZE'||c===me||allied(me,c);if(on)W.czr=1;else if(W.czr){W.czq=1;chron('布拉格的電台停了。','loss')}}
  if(S.aidBy)for(const t in S.aidBy){const R=N_(t);if(!R||!R.alive||t===me||atWar(me,t))continue;if(R.capSI){delete W.a[t];continue}/* 受援國已投降:和會把城市劃回去不算「收復」(原本德國投降後接著記「德國收復柏林」) */const A=W.a[t]=W.a[t]||{};
    for(let i=0;i<NL;i++){if(P[i].tag!==t||(i!==R.cap0&&PV[i]<CHRON_AIDCITY_PV))continue;const ok=chronCtl(i,t);const was=A[i];if(was==null){A[i]=ok?1:0;continue}
      if(was&&!ok)A[i]=0;else if(!was&&ok){A[i]=1;if(S.day>=S.aidBy[t]){const m=`${nm(t)}收復${pname(i)}${i===R.cap0?'(首都)':''}。${chronAidLine(t)}`;chron(m,'aid');log(m,'good')}}}}}
// 將領離開(殉國、被俘、撤職、受傷休養、調走等):只記我國的將領
{const o=window.p2GenGone;if(o)window.p2GenGone=function(g,why,temp){const r=o.apply(this,arguments);try{if(g&&g.tag===S.player&&!g.generic){if(!temp)chronX().gens++;}if(g&&g.tag===S.player&&!g.generic)chron(`將領${g.n}${why}${temp?'':',不會再回來'}。`,'gen')}catch(e){}return r}}
{const o=window.p2GenAway;if(o)window.p2GenAway=function(g,days,why){const r=o.apply(this,arguments);try{if(g&&g.tag===S.player&&!g.generic)chron(`將領${g.n}${why}(${days} 天後回來)。`,'gen')}catch(e){}return r}}
// 長期堅守:我國部隊守住同一個省份,敵軍一再進攻(中間停不到 30 天),滿 180 天、一年、兩年各記一次,寫出守在那裡的集團軍
const CHRON_HOLD=[180,365,730];
function chronHold(){const me=S.player,W=S.chronW;const H=W.h=W.h||{};const seen=new Set();
  for(const b of S.battles||[]){const E=b.E;if(!chronCtl(E,me)||!(b.ds||[]).some(d=>d.tag===me))continue;seen.add(E);let h=H[E];if(!h||S.day-h.l>30)h=H[E]={s:S.day,l:S.day,m:0};h.l=S.day;
    const cnt={};for(const d of b.ds)if(d.tag===me&&d.army!=null)cnt[d.army]=(cnt[d.army]||0)+1;const aid=Object.keys(cnt).sort((x,y)=>cnt[y]-cnt[x])[0];if(aid!=null){const A=(N_(me).armies||[]).find(a=>String(a.id)===aid);if(A)h.a=A.n}
    const days=S.day-h.s;{const X=chronX();if(days>(X.hold?X.hold.d:0))X.hold={d:days,p:E,a:h.a||''}}if(h.m<CHRON_HOLD.length&&days>=CHRON_HOLD[h.m]){h.m++;chron(`${h.a||'我軍'}在${pname(E)}擋住${nm(b.at)}的進攻已經 ${days>=365?Math.floor(days/365)+' 年':days+' 天'}。`,'hold')}}
  for(const k of Object.keys(H))if(!seen.has(+k)&&(S.day-H[k].l>30||!chronCtl(+k,me)))delete H[k]}
/* 反覆易手(只改顯示,紀錄都留著):同一國每次投降相隔不到一年、連續 3 次以上時,第一次照舊單獨寫,之後的合成一行。所有國家同一條規則,玩家自己的國家不合併。
   回傳 [{t, N:用過的國名, d0:第一次投降, a:第二次, b:最後一次, n:第二次起共幾次, D:那些日子}] */
const FLIP_GAP=365,FLIP_MIN=3;
function chronReps(){const by={},R=[];for(const c of S.caps||[])if(c.t!==S.player)(by[c.t]=by[c.t]||[]).push(c);
  for(const t in by){const L=by[t].slice().sort((x,y)=>x.d-y.d);let g=[];const end=()=>{if(g.length>=FLIP_MIN){const r=g.slice(1);R.push({t,N:[...new Set([nm0(t),nm(t),...g.map(c=>c.n).filter(Boolean)])],d0:g[0].d,a:r[0].d,b:r[r.length-1].d,n:r.length,D:new Set(r.map(c=>c.d))})}g=[]};
    for(const c of L){if(g.length&&c.d-g[g.length-1].d>FLIP_GAP)end();g.push(c)}end()}return R}
function chronRepTxt(r){const f=d=>{const x=dateOf(d);return`${x.y} 年 ${x.m} 月`},a=f(r.a),b=f(r.b);return`${a===b?a:`${a}到 ${b}`},${nm0(r.t)}在兩邊之間易手 ${r.n} 次。`}
/* 編年史和回憶錄:合併投降和「參加和會」 */
function chronFold(C){const R=chronReps();if(!R.length)return C;const hit=new Set();const O=C.filter(l=>{const r=R.find(r=>l.d>=r.a&&l.d<=r.b&&r.N.some(n=>l.msg===`盟國${n}投降。`||l.msg===`敵國${n}投降。`||l.msg===`曾經並肩作戰的${n}投降。`||l.msg===`參加${n}和會。`));if(r)hit.add(r);return!r});
  for(const r of hit){let i=O.findIndex(l=>l.d>r.b);if(i<0)i=O.length;O.splice(i,0,{d:r.b,msg:chronRepTxt(r),k:'flip'})}return O}
/* 世界大事記(新的在前):合併首都被攻佔、傀儡政府被推翻、重整後參戰。最後一次投降後 60 天內的重整也算 */
function chronFoldBig(L){const R=chronReps();if(!R.length)return L;const hit=new Set();const O=L.filter(l=>{const r=R.find(r=>l.d>r.d0&&l.d<=r.b+60&&r.N.some(n=>l.msg.includes(`攻佔了${n}的首都`)||l.msg.startsWith(`${n}被推翻:`)||l.msg.startsWith(n)&&l.msg.includes('重整完畢,跟著')));if(r)hit.add(r);return!r});
  for(const r of hit){let i=O.findIndex(l=>l.d<=r.b);if(i<0)i=O.length;O.splice(i,0,{d:r.b,msg:chronRepTxt(r),kind:'big'})}return O}
// 結束畫面用的統計(只從紀錄算):重要城市易手次數(只算牽涉我方或盟友的易手)、被殲滅與殲滅的師、一去不回的將領、守最久的省份
function chronX(){const W=S.chronW=S.chronW||{c:{},a:{}};return W.x=W.x||{own:{},flip:{},lost:0,kill:0,gens:0,hold:null}}
function chronFlips(){const me=S.player,X=chronX();for(let i=0;i<NL;i++){if(PV[i]<CHRON_CITY_PV)continue;const c=S.prov[i].c,o=X.own[i];if(o==null){X.own[i]=c;continue}
  if(o!==c){X.own[i]=c;if(o===me||c===me||allied(me,o)||allied(me,c))X.flip[i]=(X.flip[i]||0)+1}}}
function chronEndText(){const C=S.chron||[],X0=chronX(),X={...X0},me=S.player,L=[];/* 投降當天的結局視窗比當天的殲滅紀錄早開:還沒記進去的先加上 */for(const q of Object.values(S.annQ||{})){const n=Object.values(q.n).reduce((a,b)=>a+b,0);if(q.mine)X.lost+=n;else if(q.en)X.kill+=n}if(!C.length)return '';
  /* 開局就在打的戰爭(例如義大利與衣索比亞)沒有宣戰紀錄,從 warStart 找;取最早的 */const ws=Object.entries(S.warStart||{}).filter(([k])=>k.split('-').includes(me)).map(([,d])=>d);const w1=C.find(l=>l.k==='war');const w=w1||ws.length?{d:Math.min(w1?w1.d:1e9,...ws)}:null;if(w){const m=Math.max(0,Math.round((S.day-w.d)/30.44));L.push(`從${dstr(w.d)}的第一場戰爭算起,過了 ${m>=12?Math.floor(m/12)+' 年'+(m%12?` ${m%12} 個月`:''):m+' 個月'}。`)}
  const fl=Object.entries(X.flip).filter(([,n])=>n>=2).sort((a,b)=>b[1]-a[1]).slice(0,2);if(fl.length)L.push(`${fl.map(([p,n])=>`${pname(+p)}易手 ${n} 次`).join(',')}。`);
  if(S.yan&&S.yan.k==='held'&&['CHI','PRC'].includes(me))L.push('兩邊借了一張桌子,坐滿了一年。');
  if(X.lost||X.kill)L.push(`${X.lost?`我國有 ${X.lost} 個師被殲滅,再也沒有回來`:'我國沒有整師被殲滅'}${X.kill?`;我軍殲滅敵軍 ${X.kill} 個師`:''}。`);
  if(X.gens)L.push(`${X.gens} 位將領離開後沒有再回來。`);
  if(X.hold&&X.hold.d>=180)L.push(`守得最久的是${pname(X.hold.p)}:${X.hold.a||'我軍'}在那裡擋了 ${X.hold.d>=365?(X.hold.d/365).toFixed(1)+' 年':X.hold.d+' 天'}。`);
  /* 援助過誰:送得最多的兩國 */{const O=(S.aidOut||{})[me]||{},A=Object.entries(S.aidBy||{}).sort((a,b)=>((O[b[0]]||{}).ic||0)-((O[a[0]]||{}).ic||0)).slice(0,2);if(A.length)L.push(`我國援助過${A.map(([t,d])=>`${nm0(t)}(${dstr(d)}起)`).join('、')}。`)}
  if(S.cpP)L.push(`${dstr(S.cpP.d)},政府垮台${S.cpP.bk?`,擴軍的帳單欠了 ${S.cpP.bk} 點`:''}。`);
  L.push(`還記得${dstr(C[0].d)}嗎?回憶錄的第一頁寫著:${C[0].msg}`);return L.join('\n')}
/* 每月 1 日從上個月的紀錄挑一件最重要的事,放在戰報最上面(只顯示,不跳視窗)。先看和我國有關的,沒有才看世界大事 */
function chronTopW(l){const m=l.msg,pv=()=>{const i=P.findIndex((x,i)=>i<NL&&PV[i]>=CHRON_CITY_PV&&m.includes(pname(i)));return i<0?0:Math.min(9,PV[i]/3)};
  if(l.k==='mail')return 0;if(m==='我國投降。')return 100;if(l.k==='war')return /宣戰。$/.test(m)?95:70;if(/停戰。$/.test(m))return 92;if(/^敵國.*投降。$/.test(m))return 90;if(/的首都/.test(m))return 88;
  if(/失守/.test(m))return 75+pv();if(/^盟國.*投降。$/.test(m))return 74;if(/^收復/.test(m))return 65+pv();if(/攻佔/.test(m))return 60+pv();if(/被殲滅。$/.test(m))return 62;if(/殲滅/.test(m))return 58;return{dip:50,loss:48,win:46,hold:35,gen:30,ask:28,aid:20,focus:15}[l.k]||10}
/* 本土省份的得失和首都被進攻(0.78.27):編年史只記勝利點 5 以上的城市,小國丟了省份月報會寫「沒有大事」。所有國家同一套;從城市歷史紀錄算,不靠戰報。回傳 {w:重要程度, msg} */
function chronHomeMon(a,b){const me=S.player,N=N_(me),ours=c=>c===me||allied(me,c),lost=[],rec=[],fl=[],lf=[],occ=[];
  for(const k in S.city&&S.city.L||{}){const i=+k;if(!homeLand0(me,i))continue;const E=S.city.L[k].filter(l=>l[0]>=a&&l[0]<b&&l[4]==='f'&&ours(l[3])!==ours(l[1]));if(!E.length)continue;const z=E[E.length-1],was=ours(E[0][3]),now=ours(z[1]);
    if(was&&!now){lost.push(i);if(!occ.includes(z[1]))occ.push(z[1])}else(was?fl:now?rec:lf).push(i)}
  const dl=i=>S.city.L[i].filter(l=>l[0]<b).pop()[0],/* 最多寫四個:挑勝利點高的,照發生的先後列 */J=L=>{return L.slice().sort((x,y)=>PV[y]-PV[x]).slice(0,4).sort((x,y)=>dl(x)-dl(y)).map(pname).join('、')+(L.length>4?` 等 ${L.length} 個省份`:'')};
  const cap=lost.find(i=>i===N.cap0||i===N.capital),at=(S.capAt||[]).find(x=>x[0]>=a&&x[0]<b&&x[2]===N.capital);
  const T=[];let w=0;const rest=L=>{const x=[L.length&&`丟了${J(L)}`,rec.length&&`收復了${J(rec)}`].filter(Boolean).join(',');if(x)T.push(`這個月還${x}。`)};
  if(cap!=null){w=85;T.push(`首都${pname(cap)}失守,被${nm(S.city.L[cap].filter(l=>l[0]<b).pop()[1])}佔領。`);rest(lost.filter(i=>i!==cap))}
  else if(at){w=68;const w0=(S.warStart||{})[[me,at[1]].sort().join('-')]??0;T.push(`${nm(at[1])}${S.capAt.some(x=>x[0]<a&&x[0]>=w0&&x[1]===at[1]&&x[2]===at[2])?'再次':'開始'}進攻首都${pname(at[2])}。`);rest(lost)}
  else if(lost.length){w=Math.min(60,46+2*lost.length);T.push(`${J(lost)}被${occ.map(nm).join('、')}佔領${rec.length?`,收復了${J(rec)}`:''}。`)}
  else if(rec.length){w=Math.min(56,45+2*rec.length);T.push(`收復了${J(rec)}。`)}
  if(fl.length)T.push(`${J(fl)}一度失守,又收復了。`);if(lf.length)T.push(`${J(lf)}收復以後又失守。`);if(!w&&T.length)w=46;return T.length?{w,msg:T.join('')}:null}
function chronTop(){const x=dateOf(S.day),y=x.m===1?x.y-1:x.y,m=x.m===1?12:x.m-1,a=dayOf(y,m,1),b=S.day-x.d+1,inM=l=>l.d>=a&&l.d<b;let best=null,w=0;for(const l of S.chron||[])if(inM(l)){const v=chronTopW(l);if(v>w){w=v;best=l}}
  {const h=chronHomeMon(a,b);if(h&&h.w>w){S.mTop={y,m,msg:h.msg};return}}
  if(w<30){const g=S.log.filter(l=>l.kind==='big'&&inM(l)).pop();if(g)best=g}
  S.mTop={y,m,msg:best?best.msg.length>90?best.msg.slice(0,best.msg.indexOf('。')>0&&best.msg.indexOf('。')<90?best.msg.indexOf('。')+1:88)+(best.msg.indexOf('。')>0&&best.msg.indexOf('。')<90?'':'…'):best.msg:'沒有大事。'}}
{const o=window.step;window.step=function(){const r=o.apply(this,arguments);try{chronDaily();if(chronOn()&&dateOf(S.day).d===1)chronTop();if(chronOn()&&S.chronW){chronHold();chronFlips()}}catch(e){}return r}}
// ---------- 城市的歷史紀錄(0.46):每個省份何時、被誰、從誰手上拿走。所有國家都記;只記錄、只顯示 ----------
// S.city = { s:[目前記到的「控制者/擁有者」], L:{省份:[[日期, 新控制者, 實際打下來的國家或 0, 原控制者, 原因]]} };原因:f 作戰、c 和會、p 和談、a 併入、e 其他
const CITY_MAX=40;
const cityKey=i=>{const q=S.prov[i];return q.c+'/'+q.o};
function cityInit(){if(!S.city||!S.city.s){S.city={s:[],L:{}};for(let i=0;i<NL;i++)S.city.s[i]=cityKey(i)}return S.city}
let CITY_CUR=null;/* 正在處理的攻佔:[省份, 攻下的國家];攻下首都當場投降開和會時,先把這次攻佔記成作戰 */
function cityScan(k,only,by){if(!S||!S.prov||!S.nations)return;const C=cityInit();if(CITY_CUR&&only==null){const[p,x]=CITY_CUR;CITY_CUR=null;cityScan('f',p,x)}const f=i=>{const n=cityKey(i),o=C.s[i];if(n===o)return;C.s[i]=n;const[c0,w0]=o.split('/'),[c1,w1]=n.split('/');
    if(c0===c1&&(w0===w1||k==='f'||k==='e'||k==='a'&&w1!==c1/* 併入時被別國佔著的省份:控制的國家沒有變,不記 */))return;const L=C.L[i]=C.L[i]||[];{const M={};for(const t of[c1,by,c0])if(t&&nm(t)!==nm0(t))M[t]=nm(t);L.push([S.day,c1,by&&by!==c1?by:0,c0,k,M,S.prov[i].o===c1?1:0])}/* M:當時和本名不同的國名(附屬國),之後改名也不會改到舊紀錄 */if(L.length>CITY_MAX)L.shift()};
  if(only!=null)f(only);else for(let i=0;i<NL;i++)f(i)}
function cityLog(p){return((S.city&&S.city.L[p])||[]).filter(l=>!(l[4]==='a'&&l[1]===l[3]&&l[6]===0)/* 0.83.1 以前的存檔多記的 */).map(([d,t,by,o,k,M,ow],j,A)=>{const nm=x=>cityNm(x,d,M);/* 同一國族的土地:打回時是自己擁有的,或之前已經併入過 */const mine=P[p].tag===t||CHN_SET.has(P[p].tag)&&CHN_SET.has(t)&&(ow||A.slice(0,j).some(x=>x[1]===t&&x[4]==='a'));return{d,t,s:k==='c'?(t===o?`和會後正式歸${nm(t)}`:`和會後由${nm(t)}接管`):k==='p'?(t===o?`和談後正式歸${nm(t)}`:`和談後由${nm(t)}接管`):k==='a'?(t===o?`正式併入${nm(t)}`:`隨${nm(o)}併入${nm(t)}`):
  k==='e'?`由${nm(o)}轉到${nm(t)}手中`:by?`${nm(by)}從${nm(o)}手中解放,交還${nm(t)}`:mine?`${nm(t)}從${nm(o)}手中收復`:`失守,被${nm(t)}攻下`}})}
/* 當時的國名。舊存檔沒有記:投降成為附屬國之前的紀錄用本名 */
function cityNm(x,d,M){if(M)return M[x]||nm0(x);const c=(S.caps||[]).find(c=>c.t===x);return c&&d<=c.d?nm0(x):nm(x)}
{const wrap=(n,k,cap)=>{const o=window[n];if(typeof o!=='function')return;window[n]=function(a,b){if(cap){try{cityInit()}catch(e){}const pr=CITY_CUR;CITY_CUR=[a,b];const r=o.apply(this,arguments);if(CITY_CUR)try{cityScan(k,a,b)}catch(e){}CITY_CUR=pr;return r}
    try{cityScan('e')}catch(e){}/* 之前累積的變動先記,原因才不會混在一起 */const r=o.apply(this,arguments);try{cityScan(k)}catch(e){}return r}};
  wrap('capture','f',1);wrap('confApply','c');wrap('confFallback','c');wrap('confApplyNeg','p');wrap('pnDo','p');wrap('annex','a');
  const o=window.step;window.step=function(){try{cityInit()}catch(e){}const r=o.apply(this,arguments);try{cityScan('e')}catch(e){}return r}}
