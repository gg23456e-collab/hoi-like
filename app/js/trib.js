// 傀儡國的徵收(和會第 2 階段):宗主國自己決定徵收程度;交得越多,傀儡國越不穩定,穩定度低於 30% 會出現獨立運動
// 所有附庸(包括開局就有的自治領)同一套規則;電腦宗主國照同樣的取捨調整
const TRIB=[{n:'寬鬆',r:0,st:0},{n:'一般',r:.15,st:.05},{n:'沉重',r:.3,st:.12},{n:'壓榨',r:.5,st:.25}];
const TRIB_INDEP=.3/* 穩定度低於這個開始有獨立運動 */;
const tribLv=X=>X&&X.alive&&X.over&&alive(X.over)?(X.trib||0):0;
function puppetsOf(t){return Object.values(S.nations).filter(X=>X.alive&&X.over===t)}
// 軍工廠:按比例交出去(像租借)
const tribF=X=>Math.round(TRIB[tribLv(X)].r*X.cMil);
function tribNet(N){if(!S.exp)return 0;let v=-tribF(N);for(const X of puppetsOf(N.tag))v+=tribF(X);return v}
// 資源:傀儡國少掉比例,宗主國拿到
function tribRes(N,o){if(!S.exp)return o;const r=TRIB[tribLv(N)].r;if(r)for(const k in o)o[k]*=(1-r);
  for(const X of puppetsOf(N.tag)){const rx=TRIB[tribLv(X)].r;if(!rx)continue;const x=resProd(X,true);for(const k in x)o[k]=(o[k]||0)+x[k]*rx}return o}
// 每月:獨立運動、電腦宗主國調整徵收
function tribMonthly(){if(!S.exp)return;tribNote();for(const X of Object.values(S.nations)){if(!X.alive||!X.over)continue;const O=N_(X.over);if(!O||!O.alive)continue;
    // 電腦宗主國:傀儡國不穩就放鬆,穩定又在打仗就加重
    if(O.ai){const p=X.indep||0;let lv=X.trib||0;if(X.stab<.35||p>0)lv=Math.max(0,lv-1);else if(O.war.length&&X.stab>.55)lv=Math.min(2,lv+1);else if(!O.war.length&&lv>1)lv=1;X.trib=lv}
    // 獨立運動
    const troops=S.units.some(u=>u.tag===O.tag&&!u.sea&&S.prov[u.p].c===X.tag);const bad=typeof coreLost==='function'&&coreLost(O)>.1;
    const was=X.indep||0;
    if(X.stab<TRIB_INDEP)X.indep=Math.min(1,was+.08*(bad?1.5:1)*(troops?.6:1.3));else X.indep=Math.max(0,was-.05);if(typeof afIndep==='function')X.indep=afIndep(X,was,X.indep);
    const me=O.tag===S.player||X.tag===S.player;
    for(const th of[.5,.8])if(was<th&&X.indep>=th&&me)log(`${nm(X.tag)}的獨立運動已達 ${Math.round(th*100)}%:${O.tag===S.player?'降低徵收或派兵進駐可以讓它退回去':'宗主國的控制正在鬆動'}。`,'warn');
    if(X.indep>=1)tribFree(X)}}
/* 恢復主權:不再叫臨時政府(所有國家相同) */
function tribGov(X){if(X.leader!=='臨時政府')return;X.leader=`${(NATION_DEF[X.tag]||[nm(X.tag)])[0]}政府`;X.noLd=1}
/* 新的附屬國第一次到月初:單獨告訴玩家現在徵收多少、在哪裡改(每個附屬國一次);舊存檔裡已經恢復主權的補改名稱(一次) */
function tribNote(){if(!S.exp)return;
  if(!S.tgv){S.tgv=1;for(const r of S.afL||[])if((r[3]==='give'||r[3]==='kept')&&alive(r[2])&&!N_(r[2]).over)tribGov(N_(r[2]))}
  for(const X of puppetsOf(S.player)){const k=tribLv(X);if(!k||X.tribT===S.player)continue;X.tribT=S.player;const f=tribF(X);
    log(`${nm(X.tag)}要交出 ${Math.round(TRIB[k].r*100)}% 的軍工廠和資源給我國(徵收「${TRIB[k].n}」${f?`,目前是 ${f} 座軍工廠`:''}),它的穩定度會因此降低。可以在外交頁${nm(X.tag)}那裡調整。`,'big')}}
/* 和會扶植的附屬國不是宗主國讓它走,而是宗主國倒了、或自己爭取到獨立:扶植的政府下台,恢復原本的政體和領袖(和「扶植的政府被打敗」的 confFreeDo 相同)。
   開局就有的附屬國、宗主國主動恢復主權的不變。所有國家相同;CAPT=oldreg 關閉 */
function subRestore(X){const D=NATION_DEF[X.tag];if(!S.exp||capOff('oldreg')||!D||!X.pup)return false;X.ideo=D[2];X.leader=D[3];delete X.pup;delete X.pupFoe;delete X.pupOv;delete X.noLd;delete X.p2rev;X._m=null;S.dirtyMap=true;return true}
function tribFree(X){const O=X.over;X.over=null;subRestore(X);X.trib=0;X.indep=0;tribGov(X);leaveFaction(X.tag);for(const e of X.war.slice())makePeace(X.tag,e,true);X.stab=Math.max(X.stab,.4);
  log(`${nm(X.tag)}宣布脫離${nm(O)}獨立!`,O===S.player||X.tag===S.player?'big':'');refreshAll()}
// 介面用:改成某個程度後,傀儡國穩定度長期會趨向多少
function tribStabTarget(X,lv){const mp=moraleParts(X);let ts=0;for(const x of mp.ts)ts+=x[1];return Math.max(0,Math.min(1,ts+TRIB[tribLv(X)].st-TRIB[lv].st))}
