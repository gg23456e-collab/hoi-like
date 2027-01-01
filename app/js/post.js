// 戰後國策(0.48,八國共用,自己一個分頁)。設計:docs/待辦.md「戰後國策」
'use strict';
/* 開啟條件(所有國家相同):打過仗的國家,沒有任何戰爭滿 POST_PEACE 天(談和也算);沒打過仗的,POST_YEAR 年以後而且沒有戰爭。
   電腦多一個考慮:還有大國在交戰時先不復員。CAPT=oldpost 關閉 */
const POST_PEACE=30,POST_YEAR=1940,POST_DAYS=365;
/* 最後一次交戰的日子(每天記);舊存檔沒有紀錄時,用和約、對手投降的日期推算。沒打過仗回傳 null */
function postLastWar(N){if(N.war.length)return S.day;if(N.lastWar!=null)return N.lastWar;let d=null;
  for(const k in S.warStart||{}){const p=k.split('-');if(!p.includes(N.tag))continue;const x=p[0]===N.tag?p[1]:p[0];
    let e=Math.max(S.warStart[k],(S.peaceT&&S.peaceT[k])??-1e9);for(const c of S.caps||[])if((c.t===x||c.t===N.tag)&&c.d>=S.warStart[k])e=Math.max(e,c.d);if(d==null||e>d)d=e}return d}
function postDay(){if(S.aggrD==null)S.aggrD=S.day;for(const t of POST_TAGS){const N=N_(t);if(N&&N.alive&&N.war.length)N.lastWar=S.day}}
function postOpen(N){if(!S.exp||window.CAPT==='oldpost'||N.war.length)return false;const d=postLastWar(N);if(d==null?dateOf(S.day).y<POST_YEAR:S.day-d<POST_PEACE)return false;
  if(N.ai&&Object.values(S.nations).some(X=>X.alive&&X.major&&X.war.length))return false;return true}
const L_POST={f:postOpen,t:`沒有任何戰爭滿 ${POST_PEACE} 天;沒打過仗的國家,${POST_YEAR} 年以後`,v:N=>{if(N.war.length)return '正在交戰';const d=postLastWar(N);return d==null?'還沒打過仗':`停戰 ${S.day-d} 天`}};
const POST_END={end:N=>N.war.length>0,endTxt:'再次開戰'};
Object.assign(SPIRITS,{
  post_home:{n:'讓他們回家',d:'大批士兵復員,工地和農田重新有了人手。',m:{cons:.2,consumer:-.05,mobPeace:-.3,trainSpd:-.25},...POST_END},
  post_army:{n:'留下常備軍',d:'和平時期仍維持一支隨時能出動的軍隊。',m:{orgMax:.05,consumer:.05},...POST_END},
});
Object.assign(SPIRIT_TXT,{mobPeace:x=>`平時動員門檻降為 ${Math.round((1+x)*100)}%(停戰時沒超過動員門檻的話,已經有的師不受罰;原本就超過的部分照樣受罰)`});
/* 讓他們回家:有代價的戰時動員一起結束,加成和代價都沒了(所有國家相同) */
const POST_WARSP=['ger_totalwar','ger_labor','gl_hj','sov_labor','sl_mob','sov_227','il_ration','il_women','cl_grain','cl_draft','fl_reserve','fl_mil','ul_women','ul_bigarmy','jl_gakuto'];
/* 復員開始時記下現在的動員率:已經有的師不受罰,之後只能往下降(和停戰後復員同一套規則) */
function postHome(N){if(N._lw==null){const i=mobInfo(N);N._lwR=Math.min(i.thr,i.r)/* 原本就超編的,不會因此變輕鬆 */;N._lw=S.day;N._lwD=null}addSpirit(N,'post_home',POST_DAYS);if(!(typeof window!=='undefined'&&window.CAPT==='oldhomesp'))for(const s of POST_WARSP)removeSpirit(N,s,'戰爭結束,動員解除')}
// ---------- 第二組「重建」 ----------
/* 付出的部分維持一年,再次開戰也不提早結束(不能靠宣戰賴帳) */
const POST_CIV=4,POST_AIDN=4,POST_AIDC=2,POST_WT=5;
Object.assign(SPIRITS,{
  post_own:{n:'先修好自己的家',d:'官員忙著國內的工程,對外的事先放一邊。',m:{ppg:-.3}},
  post_aid:{n:'一起重建',d:'一部分物資裝上船,送往別的國家。',m:{consumer:.05}},
});
/* 本土曾經被打下來的省份(之後收復的也算) */
const postHurt=t=>{for(let i=0;i<NL;i++)if(P[i].tag===t&&S.prov[i].capD!=null)return true;return false};
const postLand=t=>{for(let i=0;i<NL;i++)if(S.prov[i].c===t&&S.prov[i].o===t&&!hostileAdj(t,i))return true;return false};
/* 受援國:本土曾被佔領、沒有和我國或我國盟友交戰;盟友和我國的附屬國優先,別國的附屬國排最後(0.48.4),同一級看首都離我國多近 */
function postAidList(N,n){const me=N.tag,ally=t=>allied(me,t)||N_(t).over===me;
  return Object.values(S.nations).filter(X=>X.alive&&X.tag!==me&&!X.war.some(x=>x===me||allied(me,x))&&postHurt(X.tag)&&postLand(X.tag)).map(X=>({t:X.tag,a:X.over&&X.over!==me?2:ally(X.tag)?0:1,d:X.capital!=null&&N.capital!=null?km(N.capital,X.capital):1e9})).sort((x,y)=>x.a-y.a||x.d-y.d).slice(0,n||POST_AIDN).map(x=>x.t)}
/* 蓋在本土(一省一座,勝利點高的優先);本土都不在手上時蓋在其他領土 */
function postBuild(N,n){const ok=i=>S.prov[i].c===N.tag&&S.prov[i].o===N.tag&&!hostileAdj(N.tag,i);const all=[];for(let i=0;i<NL;i++)if(ok(i))all.push(i);const h=all.filter(i=>P[i].tag===N.tag),L=(h.length?h:all).sort((a,b)=>PV[b]-PV[a]);if(!L.length)return 0;
  const used=[];for(let j=0;j<n;j++){const i=L[j%L.length],q=S.prov[i];if(q.civ+q.mil+q.dock>=q.sl)q.sl++;q.civ++;used.push(i)}
  if(N.tag===S.player)log(`民用工廠 +${n}(蓋在${[...new Set(used)].map(pname).join('、')})。`,'good');return n}
function postOwn(N){postBuild(N,POST_CIV);refreshAll();addSpirit(N,'post_own',POST_DAYS)}
function postAid(N){const L=postAidList(N);if(!L.length){if(N.tag===S.player)log('「一起重建」:現在沒有符合條件的受援國,物資留在國內,也不用付出代價。','warn');return}
  N.aidB=N.aidB||{};for(const t of L){postBuild(N_(t),POST_AIDC);N.aidB[t]=S.day}refreshAll();S.wt=Math.max(0,S.wt-POST_WT);addSpirit(N,'post_aid',POST_DAYS);
  const s=L.map(nm).join('、');if(N.tag===S.player||L.includes(S.player))log(`${nm(N.tag)}援助${s}重建:各得到民用工廠 +${POST_AIDC}。世界緊張度 −${POST_WT}。`,'good')}
const L_POST2={f:N=>!N.war.length&&postOpen(N)||!N.war.length&&!N.ai&&window.CAPT!=='oldpost',t:'沒有戰爭'};
/* 電腦的選擇:自己的本土沒被打過、又有國家需要幫忙,就一起重建;否則先修自己的家 */
const L_POSTOWN={f:N=>!N.ai||postHurt(N.tag)||!postAidList(N).length,t:''};
const L_POSTAID={f:N=>postAidList(N).length>0&&(!N.ai||!postHurt(N.tag)),get t(){const N=typeof S!=='undefined'&&S.player&&N_(S.player),L=N?postAidList(N):[];return `有國家可以受援(${L.length?'目前:'+L.map(nm).join('、'):'目前沒有'})`}};
const L_BOTH=(a,b)=>({f:N=>a.f(N)&&b.f(N),get t(){return [a.t,b.t].filter(Boolean).join(',')}});
// ---------- 第三組「審判」 ----------
const POST_TPP=50,POST_TWT=5;
Object.assign(SPIRITS,{
  post_trial:{n:'公開審判',d:'報紙每天刊出證詞,很多人第一次知道發生過什麼。',m:{stab:.05,ws:.05}},
  post_mercy:{n:'把這一頁翻過去',d:'有人鬆了一口氣,也有人問:那我們失去的呢?',m:{stab:-.05,ws:-.05}},
});
/* 審判對象(所有國家相同):和我國打過仗、後來投降,而且是它先動手的國家。先動手 = 先向我國宣戰(S.warBy),或先攻擊我國的盟友、保證國(S.aggr),我國才參戰。
   對方為了保護它的盟友或保證國才向我國宣戰時,先動手的是我國,不算 */
function postHit(x,t,d0){const T=N_(t),H=S.aggr&&S.aggr[x]||{},mine=v=>v!==t&&v!==x&&alive(v)&&(allied(t,v)||(T.guar||[]).includes(v));if(H[t]!=null&&H[t]<=d0)return true;
  /* 我國參戰以前,它就先打過我國現在的盟友或保證國(直接宣戰,或先打了他們當時的盟友),也算(0.48.4;例如美國參戰前,德國已經打了英法)。CAPT=oldtrial 恢復 */
  const nw=window.CAPT!=='oldtrial';if(nw)for(const v in H)if(H[v]<d0&&mine(v))return true;
  /* S.aggrD 以前的戰爭沒有記錄 S.aggr(舊存檔),用現在的盟友與保證推算 */const lim=S.aggrD==null?1e9:S.aggrD;
  for(const k in S.warBy||{}){if(S.warBy[k]!==x)continue;const p=k.split('-'),v=p[0]===x?p[1]:p[0],d=(S.warStart||{})[k]||0;if((d<Math.min(lim,d0+1)||nw&&d<d0)&&mine(v))return true}return false}
function postFoes(N){const L=[],me=N.tag;for(const k in S.warStart||{}){const p=k.split('-');if(!p.includes(me))continue;const x=p[0]===me?p[1]:p[0],d0=S.warStart[k]||0;if(!(S.caps||[]).some(c=>c.t===x&&c.d>=d0))continue;
  if((S.warBy||{})[k]===x?!postHit(me,x,d0):postHit(x,me,d0))L.push(x)}return L}
function postTrial(N){const L=postFoes(N);FX.pp(N,-POST_TPP);N.trialB=N.trialB||{};for(const t of L)N.trialB[t]=S.day;addSpirit(N,'post_trial',POST_DAYS);
  if(L.length&&(N.tag===S.player||L.includes(S.player)))log(`${nm(N.tag)}公開審判${L.map(nm).join('、')}的戰爭責任。`,N.tag===S.player?'good':'warn')}
function postMercy(N){const L=postFoes(N);N.mercyB=N.mercyB||{};for(const t of L)N.mercyB[t]=S.day;S.wt=Math.max(0,S.wt-POST_TWT);addSpirit(N,'post_mercy',POST_DAYS);
  if(L.length&&(N.tag===S.player||L.includes(S.player)))log(`${nm(N.tag)}決定不再追究${L.map(nm).join('、')}的戰爭責任。世界緊張度 −${POST_TWT}。`,'good')}
const L_FOES={f:N=>postFoes(N).length>0,get t(){const N=typeof S!=='undefined'&&S.player&&N_(S.player),L=N?postFoes(N):[];return `有先攻擊我國、盟友或保證國,後來投降的國家(我國參戰前就打了現在的盟友也算;${L.length?'目前:'+L.map(nm).join('、'):'目前沒有'})`}};
/* 電腦的選擇:自己的本土被打過就公開審判,沒被打過就翻過去 */
const L_AITRIAL={f:N=>!N.ai||postHurt(N.tag),t:''},L_AIMERCY={f:N=>!N.ai||!postHurt(N.tag),t:''};
const POST_TREE=()=>[
  {id:'post_home',n:'讓他們回家',branch:'pol',tier:'m',post:1,x:0,y:100,excl:['post_army'],avail:L_POST,ai:200,d:'車站的公告欄換了內容。以前貼的是名單,現在貼的是班次。',fx:[['fn',EFX.spirit.t('post_home',POST_DAYS)+';結束戰時動員的精神(例如總體戰、糧食配給、婦女投入生產),加成和代價都沒有了',postHome]]},
  {id:'post_army',n:'留下常備軍',branch:'mil',tier:'m',post:1,x:1,y:100,excl:['post_home'],avail:L_POST,ai:201,d:'操場的燈還是每天五點亮。只是沒有人再問,今天會不會出發。',fx:[['spirit','post_army',POST_DAYS]]},
  {id:'post_own',n:'先修好自己的家',branch:'ind',tier:'m',post:1,x:0,y:101,reqAny:['post_home','post_army'],excl:['post_aid'],avail:L_BOTH(L_POST2,L_POSTOWN),ai:202,d:'第一批玻璃送到了。大家決定先給學校。',fx:[['fn',`本土民用工廠 +${POST_CIV};`+EFX.spirit.t('post_own',POST_DAYS),postOwn]]},
  {id:'post_aid',n:'一起重建',branch:'dip',tier:'m',post:1,x:1,y:101,reqAny:['post_home','post_army'],excl:['post_own'],avail:L_BOTH(L_POST2,L_POSTAID),ai:203,d:'箱子上印著我們的字。打開箱子的人,看不懂,但知道是什麼意思。',fx:[['fn',`最多 ${POST_AIDN} 個本土曾被佔領的國家,各得到民用工廠 +${POST_AIDC},加入我國陣營的意願 +10(盟友優先,再來是離我國近的;和我國或盟友交戰的除外);世界緊張度 −${POST_WT};`+EFX.spirit.t('post_aid',POST_DAYS),postAid]]},
  {id:'post_trial',n:'公開審判',branch:'pol',tier:'m',post:1,x:0,y:102,reqAny:['post_own','post_aid'],excl:['post_mercy'],avail:L_BOTH(L_BOTH(L_POST2,L_FOES),L_AITRIAL),ai:204,d:'旁聽席坐滿了。翻譯把每一個名字都念得很慢。',fx:[['fn',`政治點數 −${POST_TPP};審判對象加入我國陣營的意願 −15;`+EFX.spirit.t('post_trial',POST_DAYS),postTrial]]},
  {id:'post_mercy',n:'把這一頁翻過去',branch:'dip',tier:'m',post:1,x:1,y:102,reqAny:['post_own','post_aid'],excl:['post_trial'],avail:L_BOTH(L_BOTH(L_POST2,L_FOES),L_AIMERCY),ai:205,d:'檔案裝進箱子,貼上封條。管理員問要保存幾年,沒有人回答。',fx:[['fn',`以前的敵人加入我國陣營的意願 +15;世界緊張度 −${POST_TWT};`+EFX.spirit.t('post_mercy',POST_DAYS),postMercy]]},
];
const POST_TAGS=['GER','ENG','FRA','SOV','ITA','USA','JAP','CHI'].filter(t=>FOCUS2[t]);
for(const t of POST_TAGS){const base=FOCUS2[t];FOCUS2[t]=()=>base().concat(POST_TREE())}

/* 舊敵人的使者(0.55,玩家與電腦相同):停戰滿 ENV_DAYS 天,以前的敵國派人來談互不侵犯條約。每一對國家只來一次;玩家收到的兩次之間至少隔 ENV_GAP 天。CAPT=noenvoy 關閉 */
const ENV_DAYS=730,ENV_GAP=60,ENV_NAP=1825;
function envOk(a,b){const A=N_(a),B=N_(b);if(!A||!B||!A.alive||!B.alive||A.over||B.over||OVERLORD[a]||OVERLORD[b]||atWar(a,b)||allied(a,b)||hasNap(a,b))return false;
  if(A.just&&A.just.tgt===b||B.just&&B.just.tgt===a)return false;/* 有一方的盟友正在和另一方打:不談 */
  return!Object.values(S.nations).some(M=>M.alive&&M.war.length&&(M.tag!==a&&allied(M.tag,a)&&atWar(M.tag,b)||M.tag!==b&&allied(M.tag,b)&&atWar(M.tag,a)))}
/* 停戰那天,對方是不是跟著宗主國和我國交戰的附屬國(它後來獨立,原本的開戰紀錄已經清掉):回傳宗主國 */
function envWas(t,k){const d=S.peaceT[k];if((S.warStart||{})[k]!=null)return null;const c=(S.confs||[]).filter(c=>c.t===t&&c.d<d).pop(),g=c&&(c.lots||[]).find(L=>L.kind==='gov'&&L.win);return g&&(S.caps||[]).some(x=>x.t===g.win&&x.d===d)?g.win:null}
const ENV_SAY=['他說,這次不是來談停戰的。','他帶了兩枝筆,一枝備用。他說,這種事不能因為沒有墨水再等一年。','條約只有兩頁。他說,停戰的那一份比較厚。','他說邊界的檢查站還在,只是這次有人幫他提行李。','他把條約放在桌上,先問附近有沒有郵局。他想寄一張明信片回家。'];
/* 輪著用,全部說過才會重複 */const envSay=()=>{const n=S.envS==null?(S.seed>>>0)%ENV_SAY.length:S.envS+1;S.envS=n;return ENV_SAY[n%ENV_SAY.length]};
function envWeek(){if(!S.exp||window.CAPT==='noenvoy'||S.day%7||S.conf)return;const E=S.env=S.env||{};let me=0;
  for(const k in S.peaceT||{}){if(E[k]!=null||S.day-S.peaceT[k]<ENV_DAYS)continue;const[a,b]=k.split('-');if(!envOk(a,b))continue;
    if(a!==S.player&&b!==S.player){E[k]=S.day;addNap(a,b,ENV_NAP);continue}
    if(me||S.envD!=null&&S.day-S.envD<ENV_GAP)continue;me=1;E[k]=S.day;S.envD=S.day;const t=a===S.player?b:a,P0=S.player,y=Math.floor((S.day-S.peaceT[k])/365),was=envWas(t,k);
    ask(P0,'舊敵人的使者',`${nm(t)}的使者到了。停戰已經 ${y} 年,他帶來一份互不侵犯條約。\n\n${was?`那時${nm(t)}是${(NATION_DEF[was]||[was])[0]}的附屬國,跟著它和我國交戰。${(S.envW=(S.envW||0)+1)%2?'他說,那場仗不是他們選的,條約是。':'他說,這次的文件上只有他們自己的名字。'}`:envSay()}\n\n・期限五年,期間${nm(t)}不會主動攻擊我國\n・我國對${nm(t)}宣戰會撕毀條約\n・盟友和${nm(t)}開戰時,我國不會自動參戰\n・這位使者只會來一次`,[
      ['簽下條約',()=>{if(!envOk(P0,t))return;addNap(P0,t,ENV_NAP);log(`我國與${nm(t)}簽訂互不侵犯條約,為期五年。`,'good','dip');if(typeof chron==='function')chron(`和以前的敵人${nm(t)}簽訂互不侵犯條約。`,'dip')}],
      ['請他把條約帶回去',()=>{log(`我國沒有簽${nm(t)}的互不侵犯條約。使者把它收回公事包,當天就離開了。`,'','dip')}]],0)}}
