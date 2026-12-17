// 傀儡國的徵收(和會第 2 階段):宗主國自己決定徵收程度;交得越多,傀儡國越不穩定,穩定度低於 30% 會出現獨立運動
// 所有附庸(包括開局就有的自治領)同一套規則;電腦宗主國照同樣的取捨調整
const TRIB=[{n:'寬鬆',r:0,st:0},{n:'一般',r:.15,st:.05},{n:'沉重',r:.3,st:.12},{n:'壓榨',r:.5,st:.25}];
const TRIB_INDEP=.3/* 穩定度低於這個開始有獨立運動 */;
const tribLv=X=>X&&X.alive&&X.over&&alive(X.over)&&subjKind(X)==='pup'?(X.trib||0):0;/* 只有傀儡國能徵收 */
// 附屬國分三類,只有徵收與獨立運動不同(參戰、停戰、不單獨投降、宗主國投降後恢復獨立都相同):
//  傀儡國(戰敗後扶植的政權、滿洲國、蒙古、印度):可以徵收,有獨立運動
//  自治領(開局就是附屬、自願跟著宗主國參戰:加拿大、澳洲、紐西蘭、南非、菲律賓):不能徵收,沒有獨立運動
//  地方軍(加入統一戰線的軍閥):不能徵收,沒有獨立運動。CAPT='oldkind' 時三類都照傀儡國規則(對照用)
const SUBJ_DOM=new Set(['CAN','AST','NZL','SAF','PHI']);
function subjKind(X){if(!X||!X.over)return null;if(window.CAPT==='oldkind')return 'pup';if(X.subK)return X.subK;return SUBJ_DOM.has(X.tag)&&OVERLORD[X.tag]===X.over?'dom':'pup'}
const subjLabel=X=>({front:'地方軍',dom:'自治領',pup:'傀儡國'})[subjKind(X)]||'附屬國';
// 統一戰線:地方軍加入時成為宗主國(中華民國)的附屬,沿用附屬國規則:宗主國還在打仗、自己還有領土時不單獨投降,跟著宗主國參戰與停戰;徵收從「寬鬆」開始。CAPT='oldwl' 關閉
function frontSubject(t,ov){const X=N_(t);if(!S.exp||window.CAPT==='oldwl'||!X||!X.alive||X.over||!alive(ov))return;X.over=ov;X.trib=0;X.indep=0;X.subK='front'}
// 前線附屬國:自己的領土緊鄰交戰中的敵國。這時電腦宗主國不加重徵收(前線要靠自己的工廠打仗),獨立運動也不會增加(外敵打到家門口不會脫離保護國)。所有附屬國相同
function subjFront(X){for(let i=0;i<NL;i++){if(S.prov[i].c!==X.tag)continue;for(const q of NB[i])if(q<NL&&atWar(X.tag,S.prov[q].c))return true}return false}
function puppetsOf(t){return Object.values(S.nations).filter(X=>X.alive&&X.over===t)}
// 軍工廠:按比例交出去(像租借)
const tribF=X=>Math.round(TRIB[tribLv(X)].r*X.cMil);
function tribNet(N){if(!S.exp)return 0;let v=-tribF(N);for(const X of puppetsOf(N.tag))v+=tribF(X);return v}
// 資源:傀儡國少掉比例,宗主國拿到
function tribRes(N,o){if(!S.exp)return o;const r=TRIB[tribLv(N)].r;if(r)for(const k in o)o[k]*=(1-r);
  for(const X of puppetsOf(N.tag)){const rx=TRIB[tribLv(X)].r;if(!rx)continue;const x=resProd(X,true);for(const k in x)o[k]=(o[k]||0)+x[k]*rx}return o}
// 每月:獨立運動、電腦宗主國調整徵收
function tribMonthly(){if(!S.exp)return;for(const X of Object.values(S.nations)){if(!X.alive||!X.over)continue;const O=N_(X.over);if(!O||!O.alive)continue;if(subjKind(X)!=='pup'){X.trib=0;X.indep=0;continue}/* 自治領、地方軍:不能徵收,沒有獨立運動 */
    // 電腦宗主國:傀儡國不穩就放鬆,穩定又在打仗就加重
    const fr=window.CAPT!=='oldwl'&&subjFront(X);if(O.ai){const p=X.indep||0;let lv=X.trib||0;if(X.stab<.35||p>0)lv=Math.max(0,lv-1);else if(O.war.length&&X.stab>.55&&!fr)lv=Math.min(2,lv+1);else if(!O.war.length&&lv>1)lv=1;X.trib=lv}
    // 獨立運動
    const troops=S.units.some(u=>u.tag===O.tag&&!u.sea&&S.prov[u.p].c===X.tag);const bad=typeof coreLost==='function'&&coreLost(O)>.1;
    const was=X.indep||0;
    if(X.stab<TRIB_INDEP){if(!fr)X.indep=Math.min(1,was+.08*(bad?1.5:1)*(troops?.6:1.3))}else X.indep=Math.max(0,was-.05);
    const me=O.tag===S.player||X.tag===S.player;
    for(const th of[.5,.8])if(was<th&&X.indep>=th&&me)log(`${nm(X.tag)}的獨立運動已達 ${Math.round(th*100)}%:${O.tag===S.player?'降低徵收或派兵進駐可以讓它退回去':'宗主國的控制正在鬆動'}。`,'warn');
    if(X.indep>=1)tribFree(X)}}
function tribFree(X){const O=X.over;X.over=null;X.trib=0;X.indep=0;leaveFaction(X.tag);for(const e of X.war.slice())makePeace(X.tag,e,true);X.stab=Math.max(X.stab,.4);
  log(`${nm(X.tag)}宣布脫離${nm(O)}獨立!`,O===S.player||X.tag===S.player?'big':'');refreshAll()}
// 介面用:改成某個程度後,傀儡國穩定度長期會趨向多少
function tribStabTarget(X,lv){const mp=moraleParts(X);let ts=0;for(const x of mp.ts)ts+=x[1];return Math.max(0,Math.min(1,ts+TRIB[tribLv(X)].st-TRIB[lv].st))}
