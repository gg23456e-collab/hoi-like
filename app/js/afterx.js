// 這個世界後來的樣子(0.112.0):打完大戰、停戰滿三年,一頁後來的事;亡國的玩家看到〈沒有我們的地圖〉。只有文字,只寫這一局真的發生過的事。CAPT=noaft 關閉
// 台詞(使用者 2027-01-02 同意)整理在 docs/尾聲台詞.md
'use strict';
const AFT={MIN:365/* 和大國打過幾天 */,Y:1095,END:365/* 1948 結束時停戰滿這麼多天也會出現 */,MAX:7,LEAST:2};
const aftOn=()=>!!S&&!!S.exp&&!!S.player&&!!N_(S.player)&&!(typeof window!=='undefined'&&window.CAPT==='noaft');
const aftDur=d=>{const y=Math.floor(d/365.25);return y>=1?`${y===1?'一':epiNum(y)}年`:`${Math.max(1,Math.floor(d/30.44))} 個月`};
function aftS(){if(!S.aft){const E=epiS();S.aft={n:E.s!=null?epiDays(E):E.P.length?AFT.MIN:0,e:E.e,P:[]}}return S.aft}
const aftGone=()=>!N_(S.player).alive;
/* 我國哪一天不在的 */
function aftGoneD(){const me=S.player,c=(S.caps||[]).filter(x=>x.t===me).pop(),A=S.aft;return c?c.d:A&&A.gd!=null?A.gd:S.day}
/* 每天記:和大國交戰的天數、最後一天打仗是哪天 */
function aftDay(){if(!aftOn())return;const A=aftS(),M=N_(S.player);if(!M.alive){if(A.gd==null){A.gd=S.day;A.done=0}if(!A.done&&S.day-aftGoneD()>=AFT.Y)aftFire();return}
  A.gd=null;if(M.war.length){if(M.war.some(epiMajor)){if(A.done){A.done=0;A.n=0}A.n++}A.e=S.day;return}
  if(!A.done&&!S.conf&&A.e!=null&&A.n>=AFT.MIN&&S.day-A.e>=AFT.Y)aftFire()}
/* 1948 年結束、投降那天的結局之前 */
function aftEnd(){if(!aftOn())return null;const A=aftS();if(A.done)return null;if(aftGone()){if(A.gd==null)A.gd=S.day;return aftPage()}
  return !N_(S.player).war.length&&A.e!=null&&A.n>=AFT.MIN&&S.day-A.e>=AFT.END?aftPage():null}
function aftSeason(d){const m=dateOf(d).m;return m===12||m<=2?['冬天','熱湯']:m<=5?['春天','熱湯']:m<=8?['夏天','水喝']:['秋天','熱湯']}
function aftLines(){const me=S.player,M=N_(me),L=[],X=chronX(),E=epiS(),cap=epiCap(),mine=i=>chronCtl(i,me);
  if(S.prov[cap].c!==me&&!allied(S.prov[cap].c,me))L.push(`${pname(cap)}還沒有回來。政府的信封上,地址一直沒有改。`);
  /* 回家的盟軍 */const o=S.pow;if(o&&o.sent){const k=Object.keys(o.m).filter(k=>alive(k)&&!atWar(me,k)).sort((a,b)=>o.m[b].n-o.m[a].n||(a<b?-1:1))[0];if(k){const q=aftSeason(o.d);L.push(`${nm(k)}的那 ${o.m[k].n} 個師回家以後,每年都有人寄明信片來。收信人寫的是:那年${q[0]}給我們${q[1]}的人。`)}}
  /* 答應過的國家:失而復得的優先,再來是打過仗、撐到現在的 */const ws=Object.keys(S.warStart||{}),ok=t=>N_(t)&&alive(t)&&!N_(t).over&&!atWar(me,t),by=(a,b)=>N_(b).vp-N_(a).vp||(a<b?-1:1);
  const y=Object.keys(E.g).filter(ok).sort(by)[0]||(M.guar||[]).filter(t=>ok(t)&&ws.some(k=>k.split('-').includes(t))).sort(by)[0];if(y)L.push(`${nm(y)}的課本裡有一行寫到我國。只有一行,但每個孩子都要背。`);
  const H=X.hold;if(H&&H.d>=180&&mine(H.p))L.push(`${H.a||'我軍'}在${pname(H.p)}守過${H.d>=365?aftDur(H.d):` ${H.d} 天`}。每年春天,那裡還會有人挖到鋼盔。他們把它排在路邊,不知道該還給誰。`);
  const f=Object.entries(X.flip||{}).map(([p,n])=>[+p,n]).filter(([p,n])=>n>=2&&mine(p)&&!(H&&H.p===p)).sort((a,b)=>(P[b[0]].tag===me)-(P[a[0]].tag===me)||b[1]-a[1]||PV[b[0]]-PV[a[0]])[0];if(f)L.push(`${pname(f[0])}換過 ${f[1]} 次旗。舊的旗子收在市公所的倉庫,後來有人拿去做了窗簾。`);
  let dm=-1;for(let i=0;i<NL;i++){const q=S.prov[i];if(q.dam&&q.damD!=null&&q.o===me&&q.c===me&&S.day-q.damD>=365&&(dm<0||q.damD<S.prov[dm].damD))dm=i}if(dm>=0)L.push(`${pname(dm)}的水壩發電滿${aftDur(S.day-S.prov[dm].damD)}了。附近的孩子以為,晚上本來就是亮的。`);
  const g=Object.keys(E.g).filter(t=>N_(t)&&!alive(t)).sort((a,b)=>PV[N_(b).capital]-PV[N_(a).capital]||(a<b?-1:1))[0];if(g)L.push(`地圖上沒有${nm(g)}了。郵局每年還會收到幾封寄去那裡的信,沒有人願意蓋「查無此地」。`);
  if(X.gens)L.push(`參謀本部換了新的帽架。有 ${X.gens} 個鉤子,大家還是不掛東西。`);
  const w=aftWar();if(w)L.push(`${nm(w[0])}和${nm(w[1])}還在打仗。報紙已經把它排到第四版了。`);return L.slice(0,AFT.MAX)}
/* 還在打的大國戰爭裡,打最久的那一場 */
function aftWar(){let b=null,d=1e9;for(const N of Object.values(S.nations))if(N.tag!==S.player&&epiMajor(N.tag))for(const e of N.war)if(N.tag<e&&e!==S.player&&epiMajor(e)){const s=(S.warStart||{})[pnKey(N.tag,e)]??S.day;if(s<d){d=s;b=[N.tag,e]}}return b}
function aftPage(){const me=S.player,num=n=>n.toLocaleString('en-US');if(aftGone()){const cap=epiCap(),c=S.prov[cap].c;return{d:S.day,g:1,h:'沒有我們的地圖',n:[...(c!==me&&alive(c)?[`${pname(cap)}現在屬於${nm(c)}。電車還是走原來的路線,司機報站的時候,偶爾會報出舊的站名。`]:[]),`有一個人每年都在同一天,到${pname(cap)}的車站坐一下午。沒有人問他在等什麼。`],z:`我們存在過 ${num(aftGoneD())} 天。有人記得。`}}
  const n=aftLines();return n.length<AFT.LEAST?null:{d:S.day,h:'這個世界後來的樣子',n,z:`從 1936 年 1 月 1 日算起,一共 ${num(S.day)} 天。每一天都是您決定的。`}}
function aftKeep(p){const A=aftS();A.done=1;A.P.push(p);if(A.P.length>4)A.P.shift();chron(`〈${p.h}〉${p.n[0]}`,'dip')}
function aftFire(){const p=aftPage();if(!p){aftS().done=1;return}aftKeep(p);log(`〈${p.h}〉${p.z}`,'');if(typeof window!=='undefined'&&window.aftShow)window.aftShow(p)}
{const o=window.step;window.step=function(){const r=o.apply(this,arguments);try{aftDay()}catch(e){if(!window._aftErr){window._aftErr=1;console.error(e)}}return r}}
/* 結局之前先看這一頁,關掉就是原本的結局 */
{const o=window.gameOver;window.gameOver=function(msg){let p=null;try{p=aftEnd()}catch(e){console.error(e)}if(!p||!window.aftShow||typeof UI==='undefined'||!UI.started)return o.apply(this,arguments);S.over=true;S.speed=0;aftKeep(p);window.aftShow(p,()=>o.call(this,msg))}}
