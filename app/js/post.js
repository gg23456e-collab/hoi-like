// 戰後國策(0.48,八國共用,自己一個分頁)。設計:docs/待辦.md「戰後國策」
'use strict';
/* 開啟條件(所有國家相同):打過仗的國家,沒有任何戰爭滿 POST_PEACE 天(談和也算);沒打過仗的,POST_YEAR 年以後而且沒有戰爭。
   電腦多一個考慮:還有大國在交戰時先不復員。CAPT=oldpost 關閉 */
const POST_PEACE=30,POST_YEAR=1940,POST_DAYS=365;
/* 最後一次交戰的日子(每天記);舊存檔沒有紀錄時,用和約、對手投降的日期推算。沒打過仗回傳 null */
function postLastWar(N){if(N.war.length)return S.day;if(N.lastWar!=null)return N.lastWar;let d=null;
  for(const k in S.warStart||{}){const p=k.split('-');if(!p.includes(N.tag))continue;const x=p[0]===N.tag?p[1]:p[0];
    let e=Math.max(S.warStart[k],(S.peaceT&&S.peaceT[k])??-1e9);for(const c of S.caps||[])if((c.t===x||c.t===N.tag)&&c.d>=S.warStart[k])e=Math.max(e,c.d);if(d==null||e>d)d=e}return d}
function postDay(){for(const t of POST_TAGS){const N=N_(t);if(N&&N.alive&&N.war.length)N.lastWar=S.day}}
function postOpen(N){if(!S.exp||window.CAPT==='oldpost'||N.war.length)return false;const d=postLastWar(N);if(d==null?dateOf(S.day).y<POST_YEAR:S.day-d<POST_PEACE)return false;
  if(N.ai&&Object.values(S.nations).some(X=>X.alive&&X.major&&X.war.length))return false;return true}
const L_POST={f:postOpen,t:`沒有任何戰爭滿 ${POST_PEACE} 天;沒打過仗的國家,${POST_YEAR} 年以後`,v:N=>{if(N.war.length)return '正在交戰';const d=postLastWar(N);return d==null?'還沒打過仗':`停戰 ${S.day-d} 天`}};
const POST_END={end:N=>N.war.length>0,endTxt:'再次開戰'};
Object.assign(SPIRITS,{
  post_home:{n:'讓他們回家',d:'大批士兵復員,工地和農田重新有了人手。',m:{cons:.2,consumer:-.05,mobPeace:-.3,trainSpd:-.25},...POST_END},
  post_army:{n:'留下常備軍',d:'和平時期仍維持一支隨時能出動的軍隊。',m:{orgMax:.05,consumer:.05},...POST_END},
});
Object.assign(SPIRIT_TXT,{mobPeace:x=>`平時動員門檻降為 ${Math.round((1+x)*100)}%(已經有的師不受罰)`});
/* 復員開始時記下現在的動員率:已經有的師不受罰,之後只能往下降(和停戰後復員同一套規則) */
function postHome(N){if(N._lw==null){const i=mobInfo(N);N._lwR=Math.min(i.thr,i.r)/* 原本就超編的,不會因此變輕鬆 */;N._lw=S.day;N._lwD=null}addSpirit(N,'post_home',POST_DAYS)}
const POST_TREE=()=>[
  {id:'post_home',n:'讓他們回家',branch:'pol',tier:'m',post:1,x:0,y:100,excl:['post_army'],avail:L_POST,ai:200,d:'車站的公告欄換了內容。以前貼的是名單,現在貼的是班次。',fx:[['fn',EFX.spirit.t('post_home',POST_DAYS),postHome]]},
  {id:'post_army',n:'留下常備軍',branch:'mil',tier:'m',post:1,x:1,y:100,excl:['post_home'],avail:L_POST,ai:201,d:'操場的燈還是每天五點亮。只是沒有人再問,今天會不會出發。',fx:[['spirit','post_army',POST_DAYS]]},
];
const POST_TAGS=['GER','ENG','FRA','SOV','ITA','USA','JAP','CHI'].filter(t=>FOCUS2[t]);
for(const t of POST_TAGS){const base=FOCUS2[t];FOCUS2[t]=()=>base().concat(POST_TREE())}
