// 玩家的集中攻勢(0.44):選一個目標,從自己和勾選的集團軍調師到目標旁邊,就位後通知,由玩家按下發動。
// 和電腦的集中攻勢(ai.js 的 SP_*)同一套數字:集結最多 SP_DAYS 天、前線省份最多抽一半、派到 2 倍戰場寬度、預備隊算進戰力比、冷卻 SP_CD 天(SP_CD_KM 公里內)。
// 參加的師記 u.spA(集團軍 id)、u.spQ(集結省份)、u.spH(原駐地),期間 u.man=true,集團軍和自動防禦不會調動;編制不變,結束後自動歸還。
// 一國同時只有一個:N.pso={A,e,d,lend,c0,n,nt,go}。go = 發動日
'use strict';
const SPO_OK=1.25,SPO_RE=15;
function spoArmy(N,id){return(N.armies||[]).find(a=>a.id===id)}
function spoUnits(N){const o=N.pso;return o?S.units.filter(u=>u.tag===N.tag&&u.spA===o.A):[]}
/* 集結省份:目標旁邊、我方或盟友控制、可以從那裡出擊的陸地 */
function spoStage(N,e){return NB[e].filter(q=>q<NL&&friendly(N.tag,q)&&canStrike(N.tag,q,e))}
/* 不能選的理由;'' = 可以 */
function spoBlock(N,e){if(!(e>=0&&e<NL)||!atWar(N.tag,S.prov[e].c))return'不是交戰國控制的省份';if(!spoStage(N,e).length)return'旁邊沒有我方可以出擊的省份';
  if(spCool(N,e)){let m=0;for(const k in N._spCD||{})if(km(+k,e)<=SP_CD_KM)m=Math.max(m,SP_CD-(S.day-N._spCD[k]));return`這一帶(${SP_CD_KM} 公里內)剛發動或解散過集中攻勢,還要 ${m} 天`}
  const x=N._spoX&&N._spoX[e];if(x!=null&&S.day-x<SPO_RE)return`剛取消過這個目標,還要 ${SPO_RE-(S.day-x)} 天`;return''}
/* 戰力比:和集團軍自動進攻同一套(寬度、方向、制空、守軍走到時恢復的組織度、旁邊能增援的敵軍),預備隊照集中攻勢的算法算滿 */
function spoOdds(N,e,us,dirs){const tag=N.tag,wA=Math.round((WIDTH[PT[e]]||8)*flankMult(tag,Math.max(1,dirs),e))*13,cap=(WIDTH[PT[e]]||8)*13;
  const D=(S.at[e]||[]).filter(d=>!d.sea&&atWar(tag,d.tag)),nr=[];for(const q of NB[e])if(q<NL)for(const d of S.at[q]||[])if(!d.sea&&atWar(tag,d.tag)&&(d.path.length===1&&d.path[0]===e||d.att==null&&d.org>.3))nr.push(d);
  const DD=D.concat(nr);let w=0;for(const u of us)w+=UT(u).w;const ds=DD.length?withDefOrg(DD,5,()=>widthPow(DD,e,false,cap))*zoneMod(S.prov[e].c,e,1):0;
  const ap=us.length?widthPow(us,e,true,wA)*zoneMod(tag,e,1)*spDepth(us,wA,e):0;return{r:ds>0?ap/ds:99,w,wA,nD:D.length,nR:nr.length}}
function spoReady(u){return u.org>.55&&u.str>.4}
/* 調兵計畫:從近到遠挑師,直到 2 倍戰場寬度或集結省份滿了。lend = 可以借的集團軍 id */
function spoPlan(N,A,e,lend){const tag=N.tag,key=[S.day,A.id,e,lend.join('.'),S.units.length].join('|');if(spoPlan._k===key&&spoPlan._s===S)return spoPlan._v;
  const stage=spoStage(N,e),stS=new Set(stage),ids=new Set([A.id,...lend]);const dH=bfsHops(tag,stage,y=>friendly(tag,y));
  const can=u=>u.tag===tag&&!u.sea&&ids.has(u.army)&&!u.gar&&!u.man&&u.hg==null&&u.og==null&&u.att==null&&u.str>.4&&dH[u.p]>=0;
  const pool=S.units.filter(can);const at={},room={};for(const q of stage){let n=0;for(const u of S.at[q]||[])if(!u.sea&&friendlyU(tag,u))n++;room[q]=Math.max(0,provCap(q)-n)}
  /* 前線省份最多抽一半、至少留 1 個師(集團軍有設留守數就用較大的);後方省份只看留守數 */
  const left={},cnt={};for(const u of pool)if(!stS.has(u.p))cnt[u.p]=(cnt[u.p]||0)+1;
  const may=p=>{if(left[p]==null){let n=0;for(const u of S.at[p]||[])if(!u.sea&&u.tag===tag)n++;let kp=0;for(const u of S.at[p]||[]){const B=u.tag===tag&&u.army!=null&&spoArmy(N,u.army);if(B)kp=Math.max(kp,armyKeep(N,B))}
      left[p]=hostileAdj(tag,p)?Math.min(Math.floor(n*SP_TAKE),n-Math.max(1,kp)):n-kp}return left[p]};
  const wA=Math.round((WIDTH[PT[e]]||8)*flankMult(tag,stage.length,e))*13;let w=0;const pick=[];
  const add=(u,q)=>{pick.push({u,q});w+=UT(u).w;at[q]=(at[q]||0)+1};
  const here=pool.filter(u=>stS.has(u.p)).sort((a,b)=>unitPow(b,e,true)-unitPow(a,e,true));for(const u of here){if(w>=wA*2)break;add(u,u.p)}
  /* 趕不到的不選:路上超過 SP_DAYS−5 天 */const dayC={};const days=(u,q)=>{const k=u.p+'|'+q+'|'+u.type;if(dayC[k]==null){const pa=findPath(tag,u.p,q,u.type,true);let t=pa?0:999,x=u.p;for(const y of pa||[]){t+=travelDays(x,y,u.type,UT(u).spd);x=y}dayC[k]=t}return dayC[k]};
  let full=false,eta=0;for(const u of pool.filter(u=>!stS.has(u.p)).sort((a,b)=>dH[a.p]-dH[b.p]||unitPow(b,e,true)-unitPow(a,e,true))){if(w>=wA*2)break;if(may(u.p)<=0)continue;
    const q=stage.filter(q=>room[q]>0).sort((a,b)=>(at[a]||0)-(at[b]||0)||km(a,u.p)-km(b,u.p))[0];if(q==null){full=true;break}const t=days(u,q);if(t>SP_DAYS-5)continue;eta=Math.max(eta,t);room[q]--;left[u.p]--;add(u,q)}
  const us=pick.map(x=>x.u),dirs=new Set(pick.map(x=>x.q)).size,o=spoOdds(N,e,us,dirs);
  const now=pick.filter(x=>x.u.p===x.q).map(x=>x.u),on=spoOdds(N,e,now,new Set(now.map(u=>u.p)).size);
  /* 從哪裡抽:抽走幾師、剩幾師、隔壁敵軍幾師 */const from={};for(const x of pick)if(x.u.p!==x.q){const p=x.u.p;const f=from[p]=from[p]||{n:0,arm:new Set()};f.n++;f.arm.add(x.u.army)}
  for(const p in from){let n=0;for(const u of S.at[p]||[])if(!u.sea&&u.tag===tag)n++;let en=0;for(const q of NB[p])if(q<NL)for(const d of S.at[q]||[])if(!d.sea&&atWar(tag,d.tag))en++;from[p].left=n-from[p].n;from[p].en=en}
  const v={stage,pick,from,r:o.r,rNow:on.r,nNow:now.length,o,wfull:w>=wA*1.3,sfull:full,eta:Math.ceil(eta),dirs,dH};
  Object.assign(spoPlan,{_k:key,_s:S,_v:v});return v}
function friendlyU(tag,u){return u.tag===tag||allied(tag,u.tag)}
/* 為什麼還不夠、怎麼補 */
function spoLack(v){if(v.r>=SPO_OK)return'';if(!v.pick.length)return'沒有調得動的師:勾選可以借的集團軍,或先解除固守、手動指揮的師。';
  if(v.wfull)return`戰場寬度已經用滿,再調更多師也幫助不大。可以先取得制空權、打下旁邊的省份增加進攻方向(目前 ${v.dirs} 個方向),或換一個目標。`;
  if(v.sfull)return'目標旁邊的省份已達補給上限,放不下更多師。先打下旁邊的省份,或換一個目標。';
  return`要到 ${SPO_OK} 大約還缺 ${Math.max(1,Math.ceil((SPO_OK/Math.max(.05,v.r)-1)*v.pick.length))} 個同樣的師:勾選可以借的集團軍。`}
function spoStart(N,A,e,lend){if(N.pso)return'已經有一個集中攻勢在進行';const b=spoBlock(N,e);if(b)return b;const v=spoPlan(N,A,e,lend);if(!v.pick.length)return'沒有調得動的師';
  N.pso={A:A.id,e,d:S.day,lend:lend.slice(),c0:S.prov[e].c,n:v.pick.length,nt:0};
  for(const{u,q}of v.pick){u.spA=A.id;u.spQ=q;u.spH=u.p;u.man=true;u.manK='sp';u.manAtk=null;u.mDst=null;spoGo(N,u)}
  log(`${A.n}開始集結:準備對${pname(e)}發動集中攻勢,共 ${v.pick.length} 師(${v.nNow} 師已就位,最遠約 ${v.eta} 天)。最多集結 ${SP_DAYS} 天,就位後會通知你。`,'','mil');spoPlan._k=null;return''}
function spoGo(N,u){if(u.p===u.spQ){u.path=[];return true}const pa=findPath(N.tag,u.p,u.spQ,u.type,true);if(!pa||!pa.length)return false;u.path=pa;u.rd=null;mvNote(u,'pl','集中攻勢集結');return true}
/* 放回原集團軍。原集團軍沒有前線任務、或在固守時,走回原駐地 */
function spoFree(N,u,stay){const h=u.spH;delete u.spA;delete u.spQ;delete u.spH;u.man=false;u.manK=null;u.manAtk=null;u.mDst=null;if(stay)return;u.path=[];u.att=null;
  const B=u.army!=null&&spoArmy(N,u.army);if(h!=null&&h!==u.p&&friendly(N.tag,h)&&(!B||B.hold||!B.front&&B.obj==null)){const pa=findPath(N.tag,u.p,h,u.type,true);if(pa&&pa.length){u.path=pa;mvNote(u,'pl','集中攻勢結束,回原駐地')}}}
function spoEnd(N,msg,kind,cd){const o=N.pso;if(!o)return;for(const u of spoUnits(N))spoFree(N,u);if(cd)(N._spCD=N._spCD||{})[o.e]=S.day;N.pso=null;if(msg)log(msg,kind||'','mil');spoPlan._k=null}
function spoCancel(N){const o=N.pso;if(!o)return;const A=spoArmy(N,o.A);if(o.go!=null){/* 已經發動:停止進攻(冷卻發動時已經開始算) */spoEnd(N,`${A?A.n:'集團軍'}停止對${pname(o.e)}的集中攻勢,部隊歸還原集團軍。`,'warn');return}
  (N._spoX=N._spoX||{})[o.e]=S.day;spoEnd(N,`已取消對${pname(o.e)}的集結,部隊歸還原集團軍。這個目標 ${SPO_RE} 天內不能再選。`,'warn')}
function spoState(N){const o=N.pso,us=spoUnits(N);const at=us.filter(u=>!u.sea&&!u.path.length&&u.att==null&&u.p===u.spQ);const ok=at.filter(spoReady);const od=spoOdds(N,o.e,ok,new Set(ok.map(u=>u.p)).size);return{us,at,ok,r:od.r,o:od,left:SP_DAYS-(S.day-o.d)}}
function spoLaunch(N){const o=N.pso;if(!o||o.go!=null)return'沒有正在集結的攻勢';if(!atWar(N.tag,S.prov[o.e].c))return'目標已經不是交戰國控制';const s=spoState(N);if(!s.ok.length)return'還沒有就位而且組織度足夠的師';const A=spoArmy(N,o.A);
  const go=new Set(s.ok);for(const u of s.us)if(!go.has(u))spoFree(N,u);
  for(const u of s.ok){u.path=[o.e];u.att=null;u.manAtk=o.e;u.mDst=o.e;u.rd=null;if(u.army!==o.A)u.lent={a:o.A,e:o.e};mvNote(u,'at','集中攻勢')}
  o.go=S.day;o.ng=s.ok.length;(N._spCD=N._spCD||{})[o.e]=S.day;if(s.o.nD+s.o.nR>0)predNote(N.tag,o.e,s.r,'spo');
  log(`${A?A.n:'集團軍'}對${pname(o.e)}發動集中攻勢:${s.ok.length} 師${s.us.length>s.ok.length?`(另外 ${s.us.length-s.ok.length} 師還沒就位或組織度不足,已歸還)`:''}${s.o.nD+s.o.nR>0?`,預估戰力比 ${s.r.toFixed(2)}`:''}。`,'big','mil');return''}
function spoTick(N){const o=N.pso;if(!o)return;const tag=N.tag,A=spoArmy(N,o.A),P0=pname(o.e);
  if(!A){spoEnd(N,`對${P0}的集中攻勢取消:負責的集團軍已經解散。`,'warn');return}
  if(friendly(tag,o.e)){spoEnd(N,o.go!=null?`集中攻勢成功:${A.n}攻下${P0}(發動後 ${S.day-o.go} 天,投入 ${o.ng} 師)。借調的師歸還原集團軍。`:`${P0}已經在我方手中,集結取消,部隊歸還。`,'good');return}
  if(!atWar(tag,S.prov[o.e].c)){spoEnd(N,`對${P0}的集中攻勢取消:那裡已經不屬於交戰國。`,'warn');return}
  if(o.go!=null){const us=spoUnits(N);if(S.day-o.go>1&&!us.some(u=>u.att===o.e||u.path.includes(o.e))){spoEnd(N,`${A.n}對${P0}的集中攻勢沒有成功(發動後 ${S.day-o.go} 天停止)。部隊歸還原集團軍。`,'warn')}return}
  if(S.day-o.d>=SP_DAYS){const m=`${A.n}對${P0}的集結滿 ${SP_DAYS} 天沒有發動,已自動解散,部隊歸還。這一帶 ${SP_CD} 天內不能再集結。`;spoEnd(N,m,'warn',true);if(typeof window!=='undefined'&&window.autoPauseHit)window.autoPauseHit('ord',m,false,o.e);return}
  const st=new Set(spoStage(N,o.e));if(!st.size){const m=`對${P0}的集結取消:目標旁邊已經沒有可以出擊的我方省份。`;spoEnd(N,m,'warn');if(typeof window!=='undefined'&&window.autoPauseHit)window.autoPauseHit('ord',m,false,o.e);return}
  for(const u of spoUnits(N)){if(u.sea||u.att!=null)continue;if(!st.has(u.spQ)){/* 集結省份丟了:改到其他集結省份 */const q=[...st].sort((a,b)=>km(a,u.p)-km(b,u.p))[0];u.spQ=q;u.path=[]}if(u.p!==u.spQ&&!u.path.length&&!spoGo(N,u))spoFree(N,u)}
  const s=spoState(N);if(!s.us.length){spoEnd(N,`對${P0}的集結取消:已經沒有參加的師。`,'warn');return}
  /* 通知:第一次戰力比夠(而且至少一半就位),和全部就位時各一次;同時發生只說一次 */const all=s.ok.length>=s.us.length,good=s.r>=SPO_OK&&s.ok.length*2>=s.us.length;
  if(all&&!(o.nt&2)||good&&!(o.nt&3)){o.nt|=all?3:1;const m=`${A.n}對${P0}的集結${all?'已全部就位':'已有足夠兵力'}:${s.ok.length}/${s.us.length} 師可以進攻,預估戰力比 ${s.r>=99?'(沒有守軍)':s.r.toFixed(2)}${s.r<1?',偏低':s.r<SPO_OK?',勉強':''}。還有 ${s.left} 天可以發動:到陸軍頁按「發動」。`;log(m,s.r>=SPO_OK?'good':'warn','mil');if(typeof window!=='undefined'&&window.autoPauseHit)window.autoPauseHit('opp',m,false,o.e)}}
/* 可以選的目標:集團軍所在或相鄰的我方省份旁邊的敵省。照目前就在旁邊的兵力排,勝利點高的加分 */
function spoTargets(N,A){const tag=N.tag,seen=new Set(),T=new Set();for(const u of armyUnits(N,A))if(!u.sea)for(const p of[u.p,...NB[u.p]])if(p<NL)seen.add(p);
  for(const p of seen)if(friendly(tag,p))for(const e of NB[p])if(e<NL&&atWar(tag,S.prov[e].c)&&canStrike(tag,p,e))T.add(e);
  const near=e=>{const us=[];for(const q of spoStage(N,e))for(const u of S.at[q]||[])if(!u.sea&&u.tag===tag)us.push(u);return spoOdds(N,e,us,new Set(us.map(u=>u.p)).size).r};
  return[...T].map(e=>({e,r:near(e),no:spoBlock(N,e)})).sort((a,b)=>!!a.no-!!b.no||PV[b.e]-PV[a.e]||b.r-a.r).slice(0,8)}
