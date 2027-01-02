// 撐腰:「不接受就開戰」的最後通牒,先問盟主和保證國要不要撐腰;有人撐腰,提出要求的國家再決定退讓或開戰。所有國家同一條規則。設計:docs/待辦.md「撐腰」。CAPT=nostand 關閉
'use strict';
/* WS、STB 退讓的代價;CD 幾天內不能再提同樣的要求;FULL 戰爭支持到多少算全力;BILL 每 1 點帳單壓力讓勝算多算多少;DICE 每次的賭性;SEA 隔幾片海域時力量剩一半;RE 電腦想再提時隔幾天重看一次 */
const BACK={WS:.05,STB:.05,CD:365,FULL:.5,BILL:.04,DICE:.2,SEA:5,RE:90};
const backOn=()=>!!S.exp&&!(typeof window!=='undefined'&&window.CAPT==='nostand');
const bkDv=t=>S.units.reduce((n,u)=>n+(u.tag===t?1:0),0);
const bkAbout=n=>n<5?` ${n}`:`約 ${Math.round(n/5)*5}`;
const bkArmy=t=>{let s=0;for(const u of S.units)if(u.tag===t)s+=unitPow(u,u.p,false);return s};
/* 幫不幫得上忙:陸地走得到(經自己和盟友的土地)算全部;只能走海路的,隔越多海域越少;到不了是 0 */
function bkReach(x,ts){const T=new Set(ts),LD=friendComp(x),cap=N_(x).capital,k=cap!=null?LD[cap]:-1,mine=[],goal=new Set();
  for(let i=0;i<NL;i++){if(T.has(S.prov[i].c)){for(const z of P[i].s||[])goal.add(z)}else if(friendly(x,i)&&LD[i]===k){for(const q of NB[i])if(q<NL&&T.has(S.prov[q].c))return 1;if(S.prov[i].c===x)for(const z of P[i].s||[])mine.push(z)}}
  if(!goal.size||!mine.length)return 0;const d=new Map(mine.map(z=>[z,1])),Q=[...d.keys()];for(let i=0;i<Q.length;i++){const z=Q[i];if(goal.has(z))return 1/(1+d.get(z)/BACK.SEA);for(const q of SEA(z).n)if(q>=NL&&!d.has(q)){d.set(q,d.get(z)+1);Q.push(q)}}return 0}
/* 已經在別處打仗:照那些敵人的兵力打折 */
function bkFree(x,ex){const o=bkArmy(x);let e=0;for(const t of N_(x).war)if(!ex.includes(t)&&alive(t))e+=bkArmy(t);return o>0?o/(o+e):0}
const bkWs=x=>Math.min(1,(N_(x).ws||0)/BACK.FULL);
const bkHelp=(x,ts)=>bkArmy(x)*bkReach(x,ts)*bkFree(x,ts)*bkWs(x);
/* 會被問的國家:b 的盟主,和保證 b 獨立的國家 */
function bkCand(a,b){const r=new Set(),f=factionOf(b);if(f){const L=f.m.filter(t=>t!==b&&alive(t)).sort((x,y)=>(N_(y).major?1e4:0)+N_(y).cMil-(N_(x).major?1e4:0)-N_(x).cMil)[0];const l=f.leader&&f.leader!==b&&alive(f.leader)?f.leader:L;if(l)r.add(l)}
  for(const X of Object.values(S.nations))if(X.alive&&(X.guar||[]).includes(b))r.add(X.tag);
  return[...r].filter(t=>{const X=N_(t);return t!==a&&t!==b&&!allied(t,a)&&!hasNap(t,a)&&!(X.over&&alive(X.over))&&!(!atWar(t,a)&&S.exp&&mods(X).noDeclare)})}
/* 提出要求那一邊:自己,加上幫得上忙的盟友 */
function bkSide(a,b,L){const f=factionOf(a),ts=[b,...L];let s=bkArmy(a)*bkFree(a,ts);if(f)for(const t of f.m)if(t!==a&&alive(t))s+=bkHelp(t,ts);return s}
/* 提出要求的國家的勝算:帳單壓力大,更不甘心空手而回 */
function bkOdds(a,b,L){let o=bkArmy(b);for(const t of L)o+=bkHelp(t,[a,b]);return bkSide(a,b,L)/Math.max(1,o)*(1+(typeof billP==='function'?billP(N_(a)):0)*BACK.BILL)}
/* 電腦要不要撐腰:大家一起打不打得過,國內肯不肯打 */
function bkWill(x,a,b,L){if(atWar(x,a))return 9;let o=bkArmy(b)+bkArmy(x)*bkReach(x,[a,b])*bkFree(x,[a,b]);for(const t of L)if(t!==x)o+=bkHelp(t,[a,b]);return o/Math.max(1,bkSide(a,b,L))*bkWs(x)*(1+(typeof precN==='function'?precN(a)*VC.WILL:0))}
const bkDice=()=>1+(Math.random()*2-1)*BACK.DICE;
const bkL=L=>L.map(nm).join('、');
const bkKey=(a,b)=>a+'-'+b;
/* ans:b 自己答覆(沒有人撐腰時,和原本一樣) */
function bkAsk(a,b,ans){if(!backOn())return ans();const C=bkCand(a,b);if(!C.length)return ans();
  const yes=[],no=[],st=S.bkN=S.bkN||{ask:0,back:0,yield:0,war:0};st.ask++;
  const ai=C.filter(t=>N_(t).ai),me=C.filter(t=>!N_(t).ai);for(const t of ai)(bkWill(t,a,b,C)*bkDice()>=1?yes:no).push(t);
  const refuse=()=>{for(const t of no)if(!atWar(t,a))N_(t).guarBrk=S.day};
  const done=()=>{refuse();if(!alive(a)||!alive(b)||atWar(a,b))return;
    if(!yes.length){log(`${bkL(no)}讓${nm(b)}自己答覆${nm(a)}的要求。`,'big');return ans()}
    st.back++;log(`${bkL(yes)}替${nm(b)}撐腰,反對${nm(a)}的要求。`,'big');
    const back=()=>{st.yield++;const A=N_(a);FX.ws(A,-BACK.WS);FX.stab(A,-BACK.STB);if(typeof vcAdd==='function')vcAdd(A,VC.YIELD);(S.bk=S.bk||{})[bkKey(a,b)]=S.day+BACK.CD;log(`${nm(a)}收回對${nm(b)}的要求。${nm(a)}的戰爭支持 −${Math.round(BACK.WS*100)}%、穩定度 −${Math.round(BACK.STB*100)}%。`,'big');if(b===S.player||yes.includes(S.player))notify(`${nm(a)}退讓了`,`${bkL(yes)}替${nm(b)}撐腰以後,${nm(a)}收回了要求。${BACK.CD} 天內不會再提。`)};
    const war=()=>{if(!alive(a)||!alive(b)||atWar(a,b))return;st.war++;S._bkY=yes;try{declareWar(a,b)}finally{delete S._bkY}if(!atWar(a,b))return;const more=[];for(const t of yes){if(!alive(t)||atWar(t,a)||allied(t,a))continue;declareWar(t,a,{force:true});if(atWar(t,a))more.push(t)}for(const t of yes)if(atWar(t,a))coopBack(t,b);if(coopOn())coopCalc()};
    const f=factionOf(a),pal=f?f.m.filter(t=>t!==a&&alive(t)&&bkReach(t,[b,...yes])>0):[];
    ask(a,`${bkL(yes)}替${nm(b)}撐腰`,`${nm(b)}沒有答應。${bkL(yes)}表示,我國開戰的話,會一起參戰。\n\n・對方:${[b,...yes].map(t=>`${nm(t)}${bkAbout(bkDv(t))} 個師`).join('、')}。\n・我方:我國 ${bkDv(a)} 個師${pal.length?`,盟友 ${pal.map(t=>`${nm(t)}${bkAbout(bkDv(t))} 個師`).join('、')}`:''}。\n\n・退讓:戰爭支持 −${Math.round(BACK.WS*100)}%、穩定度 −${Math.round(BACK.STB*100)}%,${BACK.CD} 天內不能再提同樣的要求。其他開戰計畫不受影響。\n・開戰:立刻和${nm(b)}、${bkL(yes)}進入戰爭。`,[['退讓',back],['開戰',war]],N_(a).ai&&bkOdds(a,b,yes)*bkDice()>=1?1:0)};
  const next=()=>{const t=me.shift();if(!t)return done();if(atWar(t,a)){yes.push(t);return next()}const oth=C.filter(x=>x!==t),g=(N_(t).guar||[]).includes(b),f=factionOf(a),pal=f?f.m.filter(x=>x!==a&&alive(x)&&bkReach(x,[b,t])>0):[];
    ask(t,`要替${nm(b)}撐腰嗎?`,`${nm(a)}對${nm(b)}發出最後通牒,要求它併入。${g?`我國保證過${nm(b)}的獨立`:`${nm(b)}是我國的盟友`},它想知道我國會不會站在它這邊。\n\n・${nm(a)}${bkAbout(bkDv(a))} 個師${pal.length?`,盟友 ${pal.map(x=>`${nm(x)}${bkAbout(bkDv(x))} 個師`).join('、')}`:''}。\n・我國 ${bkDv(t)} 個師,${nm(b)}${bkAbout(bkDv(b))} 個師。${yes.length?`\n・已經表示撐腰:${yes.map(x=>`${nm(x)}${bkAbout(bkDv(x))} 個師`).join('、')}。`:''}${no.length?`\n・不打算介入:${bkL(no)}。`:''}${bkPalTxt(t,a,b)}\n\n・撐腰:${nm(a)}要決定退讓或開戰。它開戰的話,我國立刻參戰${coopOn()?`,兩國的部隊可以進入對方領土一起作戰`:''}。\n・讓它自己決定:${nm(b)}自行答覆,很可能會接受。${GUAR_BRK} 天內,我國的保證不再增加別國的加入意願。`,[['撐腰',()=>{yes.push(t);next()}],['讓它自己決定',()=>{no.push(t);next()}]],1)};
  next()}
/* ---------- 各個最後通牒的答覆(事件和一年後再提共用) ---------- */
const ULT={
  'GER-AUS':()=>telAsk('GER','AUS','德國的最後通牒','德國要求奧地利併入德國。你要接受,還是抵抗?\n\n・接受併入:你的國家不再存在,這局遊戲到此結束。\n・武力抵抗:立刻和德國開戰。'+ultNote('GER','AUS'),[['接受併入',()=>annex('GER','AUS','德奧合併:奧地利併入德國。')],['武力抵抗',()=>declareWar('GER','AUS')]],0,S.exp?'GER':undefined),
  'GER-CZE':()=>telAsk('GER','CZE','德國的最後通牒','德國要求接管捷克斯洛伐克剩餘領土。\n\n・屈服:你的國家不再存在,這局遊戲到此結束。\n・抵抗:立刻和德國開戰。'+ultNote('GER','CZE'),[['屈服',()=>{annex('GER','CZE','德國佔領了捷克斯洛伐克。');if(window.CAPT!=='oldczmp')for(let i=0;i<NL;i++)if(P[i].tag==='CZE'&&S.prov[i].o==='GER'&&!SUDETEN.includes(pname(i)))S.prov[i].nd=1/* 史實:保護國的捷克人和斯洛伐克人不編入德軍。CAPT=oldczmp 恢復 */}],['抵抗',()=>declareWar('GER','CZE')]],0),
  'ITA-ALB':()=>telAsk('ITA','ALB','義大利的最後通牒','義大利要求接管阿爾巴尼亞。\n\n・屈服:你的國家不再存在,這局遊戲到此結束。\n・抵抗:立刻和義大利開戰。'+ultNote('ITA','ALB'),[['屈服',()=>annex('ITA','ALB','義大利吞併了阿爾巴尼亞。')],['抵抗',()=>declareWar('ITA','ALB')]],0),
};
for(const t of['EST','LAT','LIT'])ULT['SOV-'+t]=()=>telAsk('SOV',t,'蘇聯的最後通牒','蘇聯要求你併入蘇聯。\n\n・接受:你的國家不再存在,這局遊戲到此結束。\n・抵抗:立刻和蘇聯開戰。'+ultNote('SOV',t),[['接受',()=>annex('SOV',t,`${nm(t)}併入蘇聯。`)],['抵抗',()=>declareWar('SOV',t)]],0);
function ultGo(a,b){return bkAsk(a,b,ULT[bkKey(a,b)])}
/* 退讓滿一年:可以再提一次。電腦先看勝算,沒把握就過一陣子再看 */
function bkDay(){if(!S.bk)return;for(const k in S.bk){if(S.day<S.bk[k])continue;const[a,b]=k.split('-');if(!alive(a)||!alive(b)||atWar(a,b)||allied(a,b)||hasNap(a,b)||N_(b).over||!ULT[k]){delete S.bk[k];continue}
  if(!annexOK(a,b)){S.bk[k]=S.day+30;continue}
  if(N_(a).ai){const C=bkCand(a,b);if(C.length&&bkOdds(a,b,C)<1){S.bk[k]=S.day+BACK.RE;continue}delete S.bk[k];ultGo(a,b)}
  else{delete S.bk[k];ask(a,`再次向${nm(b)}提出要求`,`一年前,我國收回了對${nm(b)}的要求。現在可以再提一次。${bkCand(a,b).length?`\n\n${bkL(bkCand(a,b))}仍然可能替它撐腰。`:'\n\n目前沒有國家保證它的獨立。'}`,[['再提一次',()=>ultGo(a,b)],['不要',()=>{}]],1)}}}
{const o=window.step;window.step=function(){const r=o.apply(this,arguments);try{bkDay();guarLapse()}catch(e){if(!window._bkErr){window._bkErr=1;console.error(e)}}return r}}
Object.assign(window,{bkAsk,bkOdds,bkWill,bkCand,bkReach,ultGo});
