// 信件補充(0.52.3):打仗那幾年盟友寫來的信、再次保證的回電、郵票與郵戳。只有文字和畫面,不影響任何數值。
// 規則:不排隊,寄出的那一天才看當天成立的事。每年(遊戲裡的年份)最多 WL_YR 封、和其他外國來信隔 LTR_GAP 天、和國內來信隔 WL_HOME 天、
// 同一句話一局只寄一次、同一類至少隔 WL_CAT 天。南京不寄。CAPT=nowl 關閉。內容是遊戲寫的,不是史料原文。
'use strict';
const WL_YR=1,WL_HOME=20,WL_CAT=540,WL_CAMP=60,WL_AID=90,WL_LOST=365,WL_BACK=120,WL_LONG=1095,WL_YEAR=365,WL_WIN=[5,45],WL_MOVE=30;
const WL={
  camp:['你們的廚房和我們的廚房併在一起了。兩邊都說,另一邊煮的比較難吃。','兩邊的士兵學會了對方的三個字。兩個是罵人的話,另一個是謝謝。'],
  aid:['東西收到了。木箱沒有丟,現在是教室的椅子。','說明書看不懂,我們照著圖裝好了。多出來一顆螺絲,隨信寄還。'],
  back:['郵局今天開門了。第一個來的人,寄的是城破以前就寫好的信。','路燈先亮了一半。大家都走有燈的那一邊,說話也變大聲了。'],
  xmas:['今年紙不夠,賀卡印得很小。寄給貴國的這張,是最大的。','年底的晚餐,我們多擺了一副餐具。那是留給貴國的。'],
  siege:['首都的鐘還是每天準時敲。昨天慢了一分鐘,全城的人都注意到了。'],
  move:['政府搬家了,新地址寫在背面。辦公桌還沒到,這封信是在箱子上寫的。'],
  long:['兩國外交部通了三年電話,每次都從軍情開始。今天第一次,有人先問了天氣。'],
  calm:['這一年,邊界沒有新的消息。我們第一次覺得,沒有消息也是好消息。'],
  win:['街上有人舉著貴國的國旗。拿反了,沒有人在意。']};
const wlOn=()=>ltrOn()&&!(typeof window!=='undefined'&&window.CAPT==='nowl');
const wlS=()=>{const L=ltrS();return L.wl=L.wl||{u:{},cat:{},yr:null,camp:{},eq:{},back:{},lost:{},win:{},d0:S.day}};
const wlSince=(a,b)=>(S.warStart||{})[[a,b].sort().join('-')];
/* 和我國一起打同一個敵人的盟友;同時在打好幾國時用一起打最久的那一個 */
function wlPals(){const me=S.player,M=N_(me);return Object.values(S.nations).filter(N=>N.alive&&N.tag!==me&&!N.over&&allied(me,N.tag)).map(N=>{const c=N.war.filter(e=>M.war.includes(e)&&alive(e)).map(e=>({e,d:Math.max(wlSince(N.tag,e)??S.day,wlSince(me,e)??S.day)})).sort((a,b)=>a.d-b.d)[0];return c&&{t:N.tag,N,e:c.e,d:S.day-c.d}}).filter(Boolean).sort((a,b)=>b.N.major-a.N.major||b.N.vp-a.N.vp)}
/* 每天記錄:同駐一省的天數、盟友城市失守與收復、共同的敵人投降 */
function wlTrack(){const W=wlS(),me=S.player;const mine=new Set(),at={};
  for(const u of S.units)if(!u.sea&&!u.dead){if(u.tag===me)mine.add(u.p);else if(allied(me,u.tag))(at[u.tag]=at[u.tag]||new Set()).add(u.p)}
  const c={};for(const t in at)for(const p of at[t])if(mine.has(p)){const k=t+':'+p;c[k]=(W.camp[k]||0)+1}W.camp=c;
  for(let i=0;i<NL;i++){if(PV[i]<5)continue;const o=P[i].tag;if(o===me)continue;const q=S.prov[i].c;
    if(atWar(me,q)&&alive(o)&&allied(me,o)){if(W.lost[i]==null){const d=S.prov[i].capD;W.lost[i]=d!=null&&d<=S.day?d:S.day}delete W.back[i]}
    else if(W.lost[i]!=null&&!atWar(me,q)){if(q===o)W.back[i]={d:S.day,l:W.lost[i]};delete W.lost[i]}}
  for(const x of S.caps||[])if(x.d>=W.d0&&W.win[x.t]==null&&S.day-x.d<=1&&wlP&&wlP.some(p=>p.w.includes(x.t)))W.win[x.t]={d:x.d,al:wlP.filter(p=>p.w.includes(x.t)).map(p=>p.t)};
  /* 今天的共同敵人,明天有人投降時用 */const M=N_(me);wlP=Object.values(S.nations).filter(N=>N.alive&&N.tag!==me&&allied(me,N.tag)).map(N=>({t:N.tag,w:N.war.filter(e=>M.war.includes(e)&&N_(e).major)}))}
let wlP=null;
/* 今天成立的信:[優先, 類別, 寄件國, 事實說明, 寄件城市] */
function wlList(){const W=wlS(),me=S.player,R=[],m=dateOf(S.day).m,L=wlPals(),add=(p,c,t,w,i)=>R.push([p,c,t,w,i]);
  for(const k in W.win){const w=W.win[k],a=S.day-w.d;if(a<WL_WIN[0]||a>WL_WIN[1])continue;const t=w.al.filter(t=>alive(t)&&allied(me,t)).sort((a,b)=>N_(b).vp-N_(a).vp)[0];if(t)add(7,'win',t,`${ltrYm(w.d)},我們共同的敵人${nm(k)}投降了。`)}
  for(const x of L){const t=x.t,N=x.N,c=ltrCap(t),cl=c!=null&&c>=0&&atWar(t,S.prov[c].c);
    for(const k in W.back){const i=+k,b=W.back[k];if(P[i].tag!==t||S.prov[i].c!==t||pname(i)==='南京'||S.day-b.d<10||S.day-b.d>WL_BACK||b.d-b.l<WL_LOST||hostileAdj(t,i))continue;add(6,'back',t,`${pname(i)}在${ltrYm(b.l)}失守,${ltrYm(b.d)}收復。`,i)}
    if(c!=null&&c>=0&&pname(c)!=='南京'){if(!cl&&S.prov[c].c===t&&hostileAdj(t,c)&&S.day-(wlSince(t,x.e)??S.day)>=30)add(5,'siege',t,`敵軍就在${pname(c)}旁邊。`,c);
      if(cl&&N.capital!==c&&N.capital>=0&&S.prov[N.capital].c===t&&W.lost[c]!=null&&S.day-W.lost[c]>=WL_MOVE)add(5,'move',t,`${pname(c)}失守後,${nm(t)}的政府遷到${pname(N.capital)}。`,N.capital)}
    {const k=Object.keys(W.camp).filter(k=>k.startsWith(t+':')&&W.camp[k]>=WL_CAMP).sort((a,b)=>W.camp[b]-W.camp[a])[0];if(k){const i=+k.split(':')[1];if(pname(i)!=='南京')add(4,'camp',t,`兩國的部隊一起駐在${pname(i)},已經 ${W.camp[k]} 天。`,i)}}
    if(W.eq[t]!=null&&S.day-W.eq[t]>=WL_AID)add(4,'aid',t,`${ltrYm(W.eq[t])},我國送過裝備給${nm(t)}。`);
    if(m===12&&dateOf(S.day).d>=10&&x.d>=WL_YEAR)add(5,'xmas',t,`兩國一起和${nm(x.e)}作戰已經超過一年。`);
    if(x.d>=WL_LONG)add(3,'long',t,`兩國一起和${nm(x.e)}作戰已經超過三年。`)}
  /* 和平:雙方都打過仗、都已經一年沒有交戰,而且同陣營滿一年 */{const ok=t=>{const d=typeof postLastWar==='function'?postLastWar(N_(t)):null;return d!=null&&S.day-d>=WL_YEAR};
    if(ok(me)){const J=S.facJ||{},c=Object.values(S.nations).filter(N=>N.alive&&N.tag!==me&&!N.over&&allied(me,N.tag)&&(J[N.tag]==null||S.day-J[N.tag]>=WL_YEAR)&&ok(N.tag)).sort((a,b)=>(J[b.tag]!=null)-(J[a.tag]!=null)||b.vp-a.vp)[0];if(c)add(1,'calm',c.tag,`我國和${nm(c.tag)}都已經超過一年沒有打仗。`)}}
  return R.map(r=>[...r,WL[r[1]].find(x=>!W.u[x])]).filter(r=>r[5]&&(W.cat[r[1]]==null||S.day-W.cat[r[1]]>=WL_CAT)).sort((a,b)=>b[0]-a[0])}
function wlYr(W){const y=dateOf(S.day).y;if(!W.yr||W.yr.y!==y)W.yr={y,n:0};return W.yr}
function wlSend(){const W=wlS(),L=ltrS(),me=S.player,Y=wlYr(W);if(Y.n>=WL_YR||L.q.length&&S.day-L.last<LTR_GAP+5||S.day-L.last<LTR_GAP||S.hm&&S.day-S.hm.last<WL_HOME)return;
  if(typeof UI!=='undefined'&&(UI.evOpen||UI.evq&&UI.evq.length||(UI.pauseList||[]).some(x=>x.pr>=4)))return;
  const q=wlList()[0];if(!q)return;const[,c,t,w,i,x]=q;Y.n++;W.u[x]=S.day;W.cat[c]=S.day;L.last=S.day;
  const ti=`${nm(t)}來信`;mailAdd(t,ti,x,w,i!=null?pname(i):null);chron(`${ti}:${x}`,'mail');log(`${ti}:${x}`,'');if(window.ltrShow)window.ltrShow(t,ti,`${x}\n\n(${w})`)}
/* 我國暫管的地期滿歸還:幾天後從還回去的最大城市寄來一封。不佔每年的額度;同一句一局只寄一次 */
const ADM_DAYS=5,ADM_L=['代管的旗子今天降下來了。繩子打了死結,是貴國的士兵幫忙解開的。','代管的旗子今天降下來了。鑰匙放在桌上,旁邊有一張紙條,寫著哪一把比較難轉。'];
window.admLtr=function(o,L){if(!wlOn())return;const p=L.find(i=>PV[i]>=5&&pname(i)!=='南京');if(p==null)return;/* 沒有我軍駐守過,就不提士兵 */S.admQ={d:S.day+ADM_DAYS,t:o,p,g:S.admG&&S.admG.includes(p)?1:0}};
function admSend(){const q=S.admQ;if(!q||S.day<q.d)return;if(typeof UI!=='undefined'&&UI.evOpen)return;delete S.admQ;const x=ADM_L[q.g?0:1];if(!alive(q.t)||atWar(S.player,q.t)||S.prov[q.p].c!==q.t||mailBox().some(m=>m.x===x))return;
  const ti=`${pname(q.p)}來信`,w=`我國暫管期滿,${pname(q.p)}歸還${nm(q.t)}。`;ltrS().last=S.day;mailAdd(q.t,ti,x,w,pname(q.p));chron(`${ti}:${x}`,'mail');log(`${ti}:${x}`,'');if(window.ltrShow)window.ltrShow(q.t,ti,`${x}\n\n(${w})`)}
/* 盧溝橋選過「就地解決」、滿 BJ_DAYS 天沒有和中國開戰:北平寄來一封(玩家是日本或中國)。一局一次,不佔每年的額度 */
const BJ_DAYS=730,BJ_L='橋上的石獅子有人又數了一遍。數目和去年不一樣,大概是數的人換了。';
function bjSend(){if(!wlOn()||S.bjL||S.player!=='JAP'&&S.player!=='CHI'||typeof jCalm!=='function'||jCalm()==null||S.day-S.firedD.marco<BJ_DAYS)return;if(typeof UI!=='undefined'&&(UI.evOpen||UI.evq&&UI.evq.length))return;const p=ltrP('北平');if(p<0||S.prov[p].c==='JAP'||N_(S.prov[p].c)&&N_(S.prov[p].c).over==='JAP')return;
  S.bjL=S.day;const w='盧溝橋的衝突就地解決以後,兩國一直沒有開戰。';ltrS().last=S.day;mailAdd('CHI','北平來信',BJ_L,w,'北平');chron(`北平來信:${BJ_L}`,'mail');log(`北平來信:${BJ_L}`,'');if(window.ltrShow)window.ltrShow('CHI','北平來信',`${BJ_L}\n\n(${w})`)}
{const o=window.confMonthly;if(o)window.confMonthly=function(){/* 歸還前記下哪些暫管地有我軍駐守 */try{const s=new Set(S.units.filter(u=>u.tag===S.player&&!u.sea).map(u=>u.p));S.admG=[...s].filter(i=>S.prov[i].adm&&S.prov[i].adm.by===S.player)}catch(e){}const r=o.apply(this,arguments);delete S.admG;return r}}
{const o=window.aidSendEq;if(o)window.aidSendEq=function(D,R){const r=o.apply(this,arguments);try{if(r&&r.ok&&D&&R&&D.tag===S.player&&wlOn()){const W=wlS();if(W.eq[R.tag]==null)W.eq[R.tag]=S.day}}catch(e){}return r}}
{const o=window.step;window.step=function(){const r=o.apply(this,arguments);try{if(wlOn()){wlTrack();admSend();bjSend();wlSend()}}catch(e){if(!window._wlErr){window._wlErr=1;console.error(e)}}return r}}

// ---------- 再次保證的回電 ----------
/* 同一國收過一次回電以後,換一句沒用過的;都用過就挑最久以前的 */
const GUAR_RE2={CZE:['「聲明收到了。上次是在廣播裡唸的,這次也唸了。唸的是同一個人。」'],POL:['「檔案櫃換過了。貴國的聲明,還是放在第一格。」'],AUS:['「謝謝。上次那份,我們沒有來得及回第二封。」'],CHI:['「來電收到了。這次譯得比較快。大家已經認得貴國的開頭。」']},
  GUAR_NEW='「上一份聲明,是寄給以前那個政府的。這一份,我們自己收。」',GUAR_GEN2=['「字和上一份差不多。我們還是從頭讀了一遍。」','「收到了。這一次,我們多抄了兩份。」'];
{const o=window.guarReply;window.guarReply=function(t){const x=o.apply(this,arguments),B=mailBox().filter(q=>q.t===t),at=y=>{let r=-1;B.forEach((q,i)=>{if(q.x===y)r=i});return r};if(at(x)<0)return x;
  const L=[...(GUAR_RE2[t]||[]),...((S.caps||[]).some(c=>c.t===t)||S.ltr&&S.ltr.m['guar:'+t]&&S.ltr.dead&&S.ltr.dead[t]?[GUAR_NEW]:[]),...GUAR_GEN2];return L.find(y=>at(y)<0)||[x,...L].sort((a,b)=>at(a)-at(b))[0]}}

// ---------- 郵票與郵戳 ----------
const mxE=x=>String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
/* 圖案:每國一個固定的(沒有指定的國家從通用圖案裡挑,同一國永遠同一個) */
const STM={
  gate:'<path d="M4 26V14h24v12M8 26V17M13 26V17M19 26V17M24 26V17M3 14h26M6 10h20v4"/>',
  crown:'<path d="M5 24h22M6 24L4 11l7 6 5-9 5 9 7-6-2 13"/>',
  tower:'<path d="M16 4l-2 9-4 8-4 6M16 4l2 9 4 8 4 6M12 14h8M10 20h12"/>',
  arch:'<path d="M3 26h26M5 26V11h22v15M9 26v-6a3 3 0 016 0v6M17 26v-6a3 3 0 016 0v6M5 15h22"/>',
  torch:'<path d="M13 14h6l-1 13h-4zM11 14h10M16 11c-4-2-1-5 0-8 1 3 4 6 0 8z"/>',
  wheat:'<path d="M16 28V6M16 10l-5-4M16 10l5-4M16 15l-6-4M16 15l6-4M16 20l-6-4M16 20l6-4"/>',
  fuji:'<path d="M2 26l10-15h8l10 15zM10 14l3 3 3-3 3 3 3-3"/><circle cx="25" cy="8" r="3"/>',
  pagoda:'<path d="M16 3v3M9 11l7-5 7 5zM11 11v4M21 11v4M7 19l4-4h10l4 4zM10 19v7M22 19v7M5 26h22"/>',
  ship:'<path d="M4 20h24l-4 6H8zM15 20V5M15 6l9 11h-9M13 8l-6 9h6"/>',
  mount:'<path d="M2 26l9-15 6 9 4-6 9 12zM9 15l2 2 2-2"/>',
  bird:'<path d="M3 12c6-2 9 1 13 5 3-6 7-8 13-8-4 3-5 9-11 12-4 2-9 0-15-9z"/>',
  light:'<path d="M12 27l2-17h4l2 17zM13 10V6h6v4M4 6l7 2M28 6l-7 2M10 27h12"/>',
  bridge:'<path d="M2 22h28M8 26V8M24 26V8M2 18C6 16 8 12 8 8c4 11 12 11 16 0 0 4 2 8 6 10"/>',
  tree:'<path d="M16 28v-8M16 4l-7 9h4l-6 7h18l-6-7h4z"/>'};
const STM_OF={GER:'gate',ENG:'crown',FRA:'tower',ITA:'arch',USA:'torch',SOV:'wheat',JAP:'fuji',CHI:'pagoda',SWI:'mount',NOR:'ship',DEN:'ship',NET:'ship',SWE:'tree',FIN:'tree',CZE:'bridge',POL:'bird',GRE:'arch',TUR:'light',POR:'ship',AUS:'mount',YUG:'mount'},STM_GEN=['ship','mount','bird','light','bridge','tree'];
const stmH=t=>[...String(t)].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7);
/* 底色用國家在地圖上的顏色;票面只是裝飾 */
function stampSVG(t){const D=NATION_DEF[t],c=D?D[1]:'#8a8468',k=STM_OF[t]||STM_GEN[stmH(t)%STM_GEN.length];return `<svg viewBox="0 0 40 48" width="40" height="48" aria-hidden="true"><rect x="1.5" y="1.5" width="37" height="45" fill="#f3ead2" stroke="#1b1e18" stroke-width="3" stroke-dasharray="0 4.1" stroke-linecap="round"/><rect x="4.5" y="4.5" width="31" height="39" fill="${c}"/><g transform="translate(6 6) scale(.875)" fill="none" stroke="#f8f1dc" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round">${STM[k]}</g><text x="20" y="40.5" text-anchor="middle" font-size="7.5" fill="#f8f1dc" font-weight="700">${[1,2,3,5,8,10][stmH(t+'v')%6]}</text></svg>`}
/* 寄出的城市:記下來的優先;舊信從標題「國內來信(城市)」找,找不到就只寫日期 */
const mailCity=q=>q.c||(/^國內來信\((.+)\)$/.exec(q.h||'')||[])[1]||'';
const mailTel=q=>/來電$/.test(q.h||'');
/* 戳上的日期:日 月 年 */
function postHTML(q){const d=dateOf(q.d),c=mailCity(q),dt=`${d.y}.${d.m}.${d.d}`;
  if(mailTel(q))return `<div class="mtel" title="電報">電報<br><span>${dt}</span></div>`;
  const t=q.t&&NATION_DEF[q.t]?q.t:S.player,r=stmH(q.d+q.x.slice(0,4))%25-12;
  return `<div class="mstamp" title="${mxE(nm(t))}的郵票${c?`,${mxE(c)}寄出`:''}">${stampSVG(t)}<svg class="mpost" viewBox="0 0 60 60" width="56" height="56" style="transform:rotate(${r}deg)" aria-hidden="true"><circle cx="30" cy="30" r="26"/><circle cx="30" cy="30" r="22"/>${c?`<text x="30" y="24" font-size="${c.length>4?7:9}">${mxE(c.slice(0,7))}</text><path d="M9 29h42"/><text x="30" y="40" font-size="8">${dt}</text>`:`<text x="30" y="33" font-size="8.5">${dt}</text>`}</svg></div>`}
/* 寄信時記下城市:國名來信用當時的首都 */
{const o=window.mailAdd;window.mailAdd=function(t,h,x,w,c){o(t,h,x,w);const q=mailBox()[mailBox().length-1];if(!q||mailTel(q))return;
  if(!c){const f=/^(.+)來信$/.exec(h||''),N=t&&N_(t);if(f&&f[1]!==nm(t)&&ltrP(f[1])>=0)c=f[1];else if(f&&N&&N.alive&&f[1]===nm(t)&&N.capital!=null&&N.capital>=0)c=pname(N.capital)}if(c)q.c=c}}
