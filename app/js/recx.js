// 推薦入盟(0.106.0,所有國家相同):不是盟主的成員,可以向盟主推薦一個沒有陣營的國家。CAPT=norec 關閉
// 花 REC_PP 政治點數,同一國 REC_CD 天內只能推薦一次。盟主答應就照原本的規則邀請(花盟主的點數、世界緊張度 +2%)。
// 電腦盟主看三件事:對方會不會接受、有沒有任何一個成員和對方有共同的敵人(盟主自己主動邀請時只看自己的敵人)、自己付不付得起。盟主是玩家時跳視窗。
'use strict';
const REC_PP=10,REC_CD=180,REC_AI=10,REC_ASK=60;/* 電腦成員每 10 天想一次;盟主是玩家時,推薦的視窗至少隔 60 天 */
const recOn=()=>!!(S&&S.exp)&&!(typeof window!=='undefined'&&window.CAPT==='norec');
/* 和 t 有共同敵人的成員 */
const recFoes=(t,f)=>f.m.filter(m=>alive(m)&&N_(t).war.some(e=>alive(e)&&atWar(m,e)));
/* 盟主不會答應的原因(空字串=會答應) */
function recLead(t,fk){const f=S.fac[fk],L=f.leader,w=inviteWhy(t,fk);if(w)return `${nm(t)}不會接受邀請:${w}`;
  if(!N_(L).ai)return'';if(!recFoes(t,f).length)return `${nm(L)}不會答應:${nm(t)}沒有和任何成員共同的敵人`;
  const c=inviteCost(t,fk);return(N_(L).pp||0)<c?`${nm(L)}的政治點數不夠(邀請要 ${c},現有 ${Math.floor(N_(L).pp||0)})`:''}
/* 不能推薦的原因(空字串=可以) */
function recWhy(N,t){const f=N.fac&&S.fac[N.fac];if(!recOn()||!f)return'沒有陣營';if(f.leader===N.tag)return'我國就是盟主,可以直接邀請';if(!alive(f.leader))return'盟主已經不在了';
  const d=N.rec&&N.rec[t];if(d!=null&&S.day-d<REC_CD)return `${REC_CD} 天內推薦過,還要 ${REC_CD-(S.day-d)} 天`;const w=recLead(t,N.fac);if(w)return w;return(N.pp||0)<REC_PP?`政治點數不足(推薦需要 ${REC_PP})`:''}
function recJoin(t,fk,by){const f=S.fac[fk],L=N_(f.leader);payInvite(L,t);joinFaction(t,fk);if(N_(t).fac===fk&&S.player&&(by===S.player||f.m.includes(S.player)))log(`${nm(f.leader)}採納${by===S.player?'我國':nm(by)}的推薦,邀請${nm(t)}加入${f.n}。`,'big')}
/* 推薦:付點數、記日子;電腦盟主當場決定,玩家盟主由視窗決定 */
function recDo(N,t){if(recWhy(N,t))return false;const fk=N.fac,f=S.fac[fk];N.pp-=REC_PP;(N.rec=N.rec||{})[t]=S.day;if(N_(f.leader).ai){recJoin(t,fk,N.tag);return true}
  S.recA=S.day;const c=inviteCost(t,fk),w=N_(t).war.filter(alive),by=N.tag,co=recFoes(t,f);
  ask(f.leader,`${nm(by)}推薦${nm(t)}加入${f.n}`,`${nm(by)}建議我國邀請${nm(t)}。它正在和${w.slice(0,4).map(nm).join('、')}交戰,${co.slice(0,3).map(x=>x===S.player?'我國':nm(x)).join('、')}也在和同一個敵人打。\n\n・邀請:花 ${c} 政治點數(現有 ${Math.floor(N_(f.leader).pp||0)}),世界緊張度 +2%,${nm(t)}會接受。加入後不會自動加入它現在的戰爭;之後只要有成員遭到攻擊,其他成員都會向攻擊者宣戰(對方是大國或和自己陸地接壤的戰爭)。${nbNote(t,fk)}\n・不邀請:沒有代價。${nm(by)}半年內不會再推薦它。`,
    [['邀請',()=>{if(S.fac[fk]&&!inviteWhy(t,fk)&&(N_(f.leader).pp||0)>=inviteCost(t,fk))recJoin(t,fk,by);else log(`現在不能邀請${nm(t)}了:${inviteWhy(t,fk)||'政治點數不夠'}。`,'warn')}],['不邀請',()=>{}]],1);return true}
/* 電腦成員:正在和同一個敵人打的國家才推薦,挑師最多的 */
function recAI(N){const f=N.fac&&S.fac[N.fac];if(!f||f.leader===N.tag||!N.war.length||N.over||(N.pp||0)<REC_PP||!alive(f.leader))return;const P1=N_(f.leader);if(!P1.ai&&(S.recA!=null&&S.day-S.recA<REC_ASK))return;
  const L=Object.values(S.nations).filter(X=>X.alive&&X.ai&&!X.fac&&!X.over&&X.war.some(e=>atWar(N.tag,e))&&!recWhy(N,X.tag)&&(P1.pp||0)>=inviteCost(X.tag,N.fac));if(!L.length)return;
  const n=t=>S.units.reduce((a,u)=>a+(u.tag===t?1:0),0);L.sort((a,b)=>n(b.tag)-n(a.tag)||(a.tag<b.tag?-1:1));if(recDo(N,L[0].tag)){S.recN=(S.recN||0)+1;if(window.RECLOG)window.RECLOG(N.tag,L[0].tag)}}
function recDay(){if(!recOn())return;let i=0;for(const N of Object.values(S.nations)){i++;if(N.alive&&N.ai&&N.fac&&(S.day+i)%REC_AI===0)recAI(N)}}
/* 外交頁 */
function recHTML(N,T){const f=N.fac&&S.fac[N.fac];if(!recOn()||!f||f.leader===N.tag||T.fac||!alive(f.leader))return'';const w=recWhy(N,T.tag);
  return w?`<button disabled title="${w}">向${nm(f.leader)}推薦入盟(${REC_PP})</button><div class="small mut" style="flex-basis:100%">現在不能推薦:${w}</div>`:`<button data-act="recm" title="花費政治點數 ${REC_PP};盟主會照一般的規則邀請它,邀請的點數由盟主付">向${nm(f.leader)}推薦入盟(${REC_PP})</button><div class="small mut" style="flex-basis:100%">${nm(f.leader)}會答應,${nm(T.tag)}也會接受</div>`}
function recAskTxt(N,t){const f=S.fac[N.fac],w=N_(t).war.filter(alive);return `向${nm(f.leader)}推薦${nm(t)}加入${f.n}?\n・我國花費:政治點數 ${REC_PP}。邀請的點數由${nm(f.leader)}付。\n・${nm(f.leader)}會答應,${nm(t)}會接受,世界緊張度 +2%。\n・${w.length?`${nm(t)}目前和${w.map(nm).join('、')}交戰,成員不會自動加入這些戰爭。`:''}之後只要有成員遭到攻擊,其他成員(包括我國)都會向攻擊者宣戰(對方是大國或和自己陸地接壤的戰爭)。${nbNote(t,N.fac)}`}
{const o=window.step;window.step=function(){const r=o.apply(this,arguments);try{recDay()}catch(e){if(!window._rcErr){window._rcErr=1;console.error(e)}}return r}}
