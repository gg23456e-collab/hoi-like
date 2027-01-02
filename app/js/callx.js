// 先打電話(0.115.0):收到「不接受就開戰」的要求(含慕尼黑)時,回覆之前可以先打給沒有加入陣營的小國。對方答應的話,我國說「不」的那天它一起參戰,部隊可以互相進出(coop.js),一年內雙方都不能單獨談和。
// 所有國家相同;電腦只在有「小協約國」關係時打給玩家。文字(使用者 2027-01-02 同意)。設計:docs/待辦.md「捷克專屬國策」。CAPT=nocze 關閉
'use strict';
const TELX={NEED:40,GREAT:15,ENT:15,TRAIN:15,WALK:10,AID:10,AIDD:730,TOO:10,STRONG:-10,UNST:-10,STAB:.5,LOCK:365,MAX:4};
const telOn=()=>!!S&&!!S.exp&&!(typeof window!=='undefined'&&window.CAPT==='nocze');
/* 小協約國:1920–21 年起的三國 */
const TEL_ENT=['CZE','ROM','YUG'];
const telEnt=(b,t)=>TEL_ENT.includes(b)&&TEL_ENT.includes(t)&&[b,t].some(x=>N_(x).focus&&N_(x).focus.done.includes('cz_entente'));
const telYes=(a,b)=>S.tel&&S.tel.a===a&&S.tel.b===b?S.tel.yes.filter(t=>alive(t)&&!atWar(t,b)&&!allied(t,a)):[];
/* 開戰的話,馬上一起打的大國 */
const telGreat=(a,b)=>[...new Set(callPlan(a,b).now)].filter(t=>alive(t)&&t!==a&&t!==b&&N_(t).major&&!allied(t,a)).concat(atWar(a,b)&&typeof plPal==='function'?plPal(b,a).filter(t=>N_(t).major):[]/* 已經開戰才打電話的(波蘭):正在一起打的大國 */);
/* 對方肯不肯:逐項列出 */
function telRows(a,b,t){const r=[],Y=telYes(a,b).filter(x=>x!==t),G=telGreat(a,b),T=N_(t);
  if(G.length)r.push([`${G.slice(0,2).map(nm).join('、')}會一起打`,TELX.GREAT]);if(telEnt(b,t))r.push(['小協約國',TELX.ENT]);if(N_(b).czTrain===t)r.push(['收過那列火車',TELX.TRAIN]);if(N_(b).plBr&&t==='ROM')r.push(['橋上的燈留著',PLX.TEL]);if(N_(b).plCz)r.push(['記得切欣的事',PLX.TESCH]);
  if([b,...Y].some(x=>borders(x,t)))r.push(['部隊走得到',TELX.WALK]);if((S.aidLog||[]).some(x=>x.f===b&&x.t===t&&S.day-x.d<=TELX.AIDD))r.push(['兩年內援助過它',TELX.AID]);if(Y.length)r.push([`${Y.map(nm).join('、')}已經答應`,TELX.TOO]);
  const us=new Set([b,t,...Y,...G]);let o=0;for(const x of us)o+=bkArmy(x);if(bkArmy(a)>o)r.push([`${nm(a)}的兵力比我們全部加起來還多`,TELX.STRONG]);if((T.stab||0)<TELX.STAB)r.push(['它國內不穩',TELX.UNST]);return r}
const telSum=(a,b,t)=>telRows(a,b,t).reduce((s,x)=>s+x[1],0);
/* 可以打給誰:沒有陣營、不是大國和附屬國、沒在打仗,而且接壤、送過援助或是小協約國 */
function telList(a,b){const G=new Set(telGreat(a,b));return Object.values(S.nations).filter(X=>X.alive&&X.tag!==a&&X.tag!==b&&!X.major&&!X.fac&&!(X.over&&alive(X.over))&&!X.war.length&&!G.has(X.tag)&&!atWar(X.tag,b)&&!hasNap(X.tag,a)
  &&(borders(b,X.tag)||telEnt(b,X.tag)||N_(b).czTrain===X.tag||TEL_ENT.includes(b)&&TEL_ENT.includes(X.tag)||(S.aidLog||[]).some(x=>x.f===b&&x.t===X.tag&&S.day-x.d<=TELX.AIDD))).map(X=>({t:X.tag,v:telSum(a,b,X.tag)})).sort((x,y)=>(TEL_ENT.includes(b)?(TEL_ENT.includes(y.t)?1:0)-(TEL_ENT.includes(x.t)?1:0):0)/* 小協約國的國家排前面 */||y.v-x.v||bkDv(y.t)-bkDv(x.t)||(x.t<y.t?-1:1)).slice(0,TELX.MAX)}
const TEL_SAY={ROM:['「他聽完,只問了一句:科希策的鐵軌,和我們的一樣寬嗎?」','「線路很清楚。對方說,線路不好,聽不清楚。」'],YUG:['「我們離得遠,會晚一點到。先不要關燈。」','「電話響了很久。接的人說,能決定的人都出去了。」']};
const telSay=(t,ok,b)=>(b!=='POL'&&TEL_SAY[t]&&TEL_SAY[t][ok?0:1])||(ok?'「我們會來。」':'「線路很清楚。對方說,線路不好,聽不清楚。」');
/* 南邊的鄰國參戰,可能把別的大國也引過來:接壤、和提出要求的國家同陣營的大國 */
const telRisk=(a,t)=>Object.values(S.nations).filter(X=>X.alive&&X.major&&X.tag!==a&&allied(X.tag,a)&&borders(X.tag,t)).map(X=>X.tag);
/* 說「不」以後:答應的國家一起參戰 */
function telJoin(a,b){const L=telYes(a,b);delete S.tel;if(!L.length||!atWar(a,b))return;const J=[];for(const t of L){if(!alive(t)||allied(t,a))continue;if(!atWar(t,a))declareWar(t,a,{force:true});if(atWar(t,a)){coopBack(t,b);J.push(t);log(`${nm(t)}依照電話裡說好的,和${nm(b)}一起對${nm(a)}作戰。`,'big')}}
  if(J.length){(S.telP=S.telP||[]).push({a,L:[b,...J],u:S.day+TELX.LOCK});(S.telL=S.telL||[]).push([S.day,a,b,J.join('+')])}if(coopOn())coopCalc()}
/* 說好一起打的:一年內不能單獨和同一個敵人談和(說好的國家只剩自己還在打,就不算) */
function telShut(x,y){let d=0;if(!telOn()||!S.telP)return 0;for(const p of S.telP){const me=p.a===x?y:p.a===y?x:null;if(!me||!p.L.includes(me)||p.u<=S.day)continue;if(p.L.some(t=>t!==me&&alive(t)&&atWar(t,p.a)))d=Math.max(d,p.u-S.day)}return d}
function telTxt(a,b){const Y=telYes(a,b);return Y.length?`\n\n電話裡答應一起打的:${Y.map(nm).join('、')}。我國說「不」,它們當天參戰,部隊可以互相進出;一年內雙方都不能單獨談和。`:''}
/* 回覆要求:opts[0] 接受、opts[1] 說「不」。代替 ask */
function telAsk(a,b,title,text,opts,def,inf){if(!telOn())return ask(b,title,text,opts,def,inf);S.tel={a,b,yes:[],no:[]};const no=()=>{opts[1][1]();telJoin(a,b)},yes=()=>{delete S.tel;opts[0][1]()};
  if(N_(b).ai){const me=S.player;if(me&&alive(me)&&!N_(me).ai&&telEnt(b,me)&&telList(a,b).some(x=>x.t===me)){telRing(a,b,me,ok=>{if(!ok){delete S.tel;return ask(b,title,text,opts,def,inf)}S.tel={a,b,yes:[me],no:[]};for(const x of telList(a,b))if(x.t!==me&&telEnt(b,x.t)&&telSum(a,b,x.t)>=TELX.NEED)S.tel.yes.push(x.t);no()});return}
    delete S.tel;return ask(b,title,text,opts,def,inf)}
  const again=()=>{const more=telList(a,b).some(x=>!S.tel.yes.includes(x.t)&&!S.tel.no.includes(x.t));ask(b,title,text+telTxt(a,b),[[opts[0][0],yes],[opts[1][0],no],...(more?[['先打電話',show]]:[])],def,inf)};
  const show=()=>{const L=telList(a,b).filter(x=>!S.tel.yes.includes(x.t)&&!S.tel.no.includes(x.t));const row=x=>`・${nm(x.t)}(${bkDv(x.t)} 個師):${telRows(a,b,x.t).map(r=>`${r[0]} ${r[1]>0?'+':'−'}${Math.abs(r[1])}`).join('、')||'沒有特別的理由'} → 合計 ${x.v}${(k=>k.length?`。它參戰的話,${k.map(nm).join('、')}可能也會打過來`:'')(telRisk(a,x.t))}`;
    ask(b,'先打電話',`要打給誰?滿 ${TELX.NEED} 分的國家會來。\n\n${L.map(row).join('\n')}\n\n答應的國家,在我國說「不」的那天一起參戰,部隊可以互相進出;一年內雙方都不能單獨談和。我國接受要求的話,電話裡說的就不算。${telTxt(a,b)}`,[...L.map(x=>[`打給${nm(x.t)}`,()=>call(x.t)]),['放下電話',again]],0)};
  const call=t=>{const ok=telSum(a,b,t)>=TELX.NEED;(ok?S.tel.yes:S.tel.no).push(t);ask(b,nm(t),`${telSay(t,ok)}\n\n${nm(t)}${ok?'答應了':'沒有答應'}。`,[['放下電話',again]],0)};
  again()}
/* 打給玩家 */
function telRing(a,b,me,cb){const G=telGreat(a,b),K=telRisk(a,me);ask(me,`${nm(b)}打電話來`,`${nm(a)}向${nm(b)}提出要求,它還沒有回覆。它想先知道一件事:說「不」的話,我國來不來。\n\n・${nm(a)}${bkAbout(bkDv(a))} 個師。\n・我國 ${bkDv(me)} 個師,${nm(b)}${bkAbout(bkDv(b))} 個師${G.length?`,${G.map(x=>`${nm(x)}${bkAbout(bkDv(x))} 個師也會一起打`).join('、')}`:''}。\n\n・答應:${nm(b)}會說「不」。我國立刻和${nm(a)}開戰,兩國的部隊可以進入對方領土;一年內雙方都不能單獨談和。${K.length?`${K.map(nm).join('、')}可能也會打過來。`:''}\n・不答應:${nm(b)}自己回覆,很可能會接受。`,[['我們會來',()=>cb(true)],['這次不行',()=>cb(false)]],1)}
Object.assign(window,{telAsk,telRows,telSum,telList,telJoin,telShut});
