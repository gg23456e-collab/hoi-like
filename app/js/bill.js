// 擴軍的帳單(推力一):軍工廠超過經濟養得起的部分,每月欠帳;欠款越重,民生消費越高、穩定度越低。所有國家同一條規則。設計:docs/待辦.md「推力一」。CAPT=nobill 關閉
'use strict';
/* SUP 每座民用工廠養得起幾座軍工廠;BELT 勒緊褲帶時多養得起幾座;CON、STB 壓力每 1 點的效果;MEFO 梅福券每月借多少(軍工廠數的比例,和它的軍工產出加成相同) */
const BILL={SUP:.6,BELT:.2,CON:.01,STB:-.005,BD:365,BCON:.05,BSTB:-.05,CUT:3,CUTR:.1,CUTCD:90,FREE:5,FD:365,FCON:.1,FSTB:.05,MEFO:.15};
const billOn=()=>!!S.exp&&!(typeof window!=='undefined'&&window.CAPT==='nobill');
/* 和大國交戰時暫停:不增不減,效果也停;停戰後帳還在 */
const billStop=N=>N.war.some(e=>N_(e)&&N_(e).major);
const billSt=N=>N.bill||(N.bill={d:0,mx:0,mf:0});
/* 這個月的收支:正的是欠,負的是還 */
function billFlow(N){return N.cMil-N.cCiv*(BILL.SUP+(hasSpirit(N,'bill_belt')?BILL.BELT:0))}
/* 失去 c 座民用、m 座軍工廠以後,帳單每月怎麼變(歸還土地的視窗用);帳單和工廠都不會變時回傳空字串 */
function billAfter(N,c,m){if(!billOn()||!(c||m))return '';const k=BILL.SUP+(hasSpirit(N,'bill_belt')?BILL.BELT:0),f0=billFlow(N),f1=(N.cMil-m)-(N.cCiv-c)*k,D=N.bill?N.bill.d:0;if(f1<=0&&f0<=0)return '';
  const w=f=>f>.05?`每月多欠 ${billNum(f)} 點`:f<-.05?D?`每月還 ${billNum(-f)} 點`:'不欠':'不增不減';return `擴軍的帳單:${w(f0)} → ${w(f1)}(剩下 ${N.cCiv-c} 座民用工廠,養得起 ${billNum(Math.max(0,(N.cCiv-c)*k))} 座軍工廠;我國會有 ${N.cMil-m} 座)${billStop(N)?'。和大國交戰期間暫停計算':''}`}
/* 壓力 = 欠款 ÷ 民用工廠 */
const billP=N=>N.bill?N.bill.d/Math.max(1,N.cCiv):0;
/* 效果跟著壓力走(到小數第一位),不設門檻 */
function billSync(N){const lv=billStop(N)?0:Math.round(billP(N)*10)/10,s=(N.spirits||[]).find(x=>x.id==='bill');if(lv<=0){if(s)removeSpirit(N,'bill',billStop(N)?'和大國交戰,暫停':N.bill&&N.bill.d>0?'快還清了,壓力已經不到 0.1':'帳還清了');return}if(!s)addSpirit(N,'bill',0,lv);else if(s.lv!==lv){s.lv=lv;N._m=null}}
function billMonth(N){const B=billSt(N);if(hasSpirit(N,'ger_mefo'))B.mf+=N.cMil*BILL.MEFO;if(billStop(N)){B.mx=0;return}
  B.d=Math.max(0,B.d+billFlow(N));B.mx=Math.max(B.mx,billP(N));
  if(!B.d&&B.mx>=BILL.FREE){B.mx=0;B.clr=S.day;addSpirit(N,'bill_free',BILL.FD)}else if(!B.d)B.mx=0}
/* 投降:原本的政府垮了,欠條作廢(沒到期的梅福券也一樣)。不算還清:沒有獎勵,也沒有來信。CAPT=oldcapbill 恢復 */
function billCap(N){if(N._capN==null||window.CAPT==='oldcapbill')return;const B=N.bill;if(!B||B.cn===N._capN)return;B.cn=N._capN;const had=B.d+B.mf>0;B.d=0;B.mx=0;B.mf=0;if(hasSpirit(N,'bill'))removeSpirit(N,'bill','投降,欠款作廢');if(had&&N.tag===S.player)log('我國投降,舊政府欠的擴軍帳單作廢。','')}
function billDay(){if(!billOn())return;const m1=dateOf(S.day).d===1;for(const N of Object.values(S.nations)){if(!N.alive)continue;billCap(N);if(m1)billMonth(N);if(N.bill){if(N.bill.mf>0&&!hasSpirit(N,'ger_mefo')){const v=N.bill.mf;N.bill.mf=0;N.bill.d+=v;if(N.tag===S.player)log(`梅福券到期:借的 ${Math.round(v)} 點算進擴軍的帳單。`,'warn')}billSync(N)}}}
{const o=window.step;window.step=function(){const r=o.apply(this,arguments);try{billDay()}catch(e){if(!window._billErr){window._billErr=1;console.error(e)}}return r}}
const billNum=x=>(Math.round(Math.abs(x)*10)/10).toString();
/* 國家精神下面的一行:現在欠多少、這個月往哪邊走 */
function billTxt(N){const f=billFlow(N),k=BILL.SUP+(hasSpirit(N,'bill_belt')?BILL.BELT:0),B=billSt(N);
  return `欠款 ${Math.round(B.d)} 點。${N.cCiv} 座民用工廠養得起 ${billNum(N.cCiv*k)} 座軍工廠,現在有 ${N.cMil} 座:${Math.abs(f)<.05?'每月不增不減':f>0?`每月多欠 ${billNum(f)} 點`:`每月還 ${billNum(f)} 點`}${B.mf>0?`。梅福券還有 ${Math.round(B.mf)} 點沒到期`:''}`}
const pB=x=>Math.round(x*100)+'%';
Object.assign(SPIRITS,{
  bill:{n:'擴軍的帳單',d:'軍火商要收錢,銀行每個月都來電話,麵包店門口的隊伍一個月比一個月長。',dF:N=>N.ideo==='com'?'計畫的數字都達成了,工資晚了兩個月。麵包店門口的隊伍,一個月比一個月長。':null,m:{consumer:BILL.CON,stab:BILL.STB},tagF:(N,s)=>`壓力 ${s.lv}`,txtF:billTxt},
  bill_belt:{n:'勒緊褲帶',d:'先還帳,再談別的。',m:{consumer:BILL.BCON,stab:BILL.BSTB}},
  bill_free:{n:'帳還清了',d:'沒有靠打仗,也把帳還完了。',m:{cons:BILL.FCON,stab:BILL.FSTB},end:N=>billStop(N),endTxt:'與大國交戰'},
});
/* 縮減軍備:把本國的軍工廠改成民用,先改軍工最多的省份 */
const billCutP=N=>{let b=-1;S.prov.forEach((q,i)=>{if(q.o===N.tag&&q.c===N.tag&&q.mil>=1&&!hostileAdj(N.tag,i)&&(b<0||q.mil>S.prov[b].mil))b=i});return b};
/* 一次改幾座:軍工廠的 CUTR,最少 CUT 座(所有國家相同)。CAPT=oldcut 恢復固定 CUT 座 */const billCutN=m=>typeof window!=='undefined'&&window.CAPT==='oldcut'?BILL.CUT:Math.max(BILL.CUT,Math.round(m*BILL.CUTR));
function billCut(N){const x=billCutN(N.cMil);let n=0;for(;n<x;n++){const p=billCutP(N);if(p<0)break;S.prov[p].mil--;S.prov[p].civ++}if(n)refreshAll();return n}
const BILL_V={f:N=>billOn()&&(billP(N)>0||billFlow(N)>0),t:'有擴軍的帳單'},BILL_A={f:N=>billP(N)>0&&!billStop(N),t:'有擴軍的帳單,而且沒有和大國交戰'};
Object.assign(DECISIONS,{
  bill_cut:{n:'縮減軍備',d:`把 ${Math.round(BILL.CUTR*100)}% 的軍工廠(最少 ${BILL.CUT} 座)改成民用工廠。軍工產出變少,但每月欠的帳也變少。`,cat:'eco',cost:40,cd:BILL.CUTCD,open:true,vis:BILL_V,avail:{f:N=>BILL_A.f(N)&&billCutP(N)>=0,t:BILL_A.t+',本國還有軍工廠可以改'},note:(t,N)=>`這次會改 ${billCutN(N.cMil)} 座。`+billTxt(N),fx:[['fn',`${Math.round(BILL.CUTR*100)}% 的軍工廠(最少 ${BILL.CUT} 座)改成民用工廠`,N=>{billCut(N)}]]},
  bill_belt:{n:'勒緊褲帶',d:`增稅、減少進口、凍結薪資。${BILL.BD} 天內,每 10 座民用工廠多養得起 ${BILL.BELT*10} 座軍工廠(還帳更快),但民生消費 +${pB(BILL.BCON)}、穩定度 −${pB(-BILL.BSTB)}。`,cat:'eco',cost:40,cd:BILL.BD,open:true,vis:BILL_V,avail:BILL_A,note:(t,N)=>billTxt(N),fx:[['spirit','bill_belt',BILL.BD]]},
});
/* 梅福券:到期後算進帳單,取代原本固定的一年懲罰;關閉帳單時照舊 */
{const G=SPIRITS.ger_mefo,D=DECISIONS.ger_mefo,t0=G.then,d0=D.d;Object.defineProperty(G,'then',{get:()=>billOn()?null:t0,enumerable:true});
  Object.defineProperty(D,'d',{get:()=>billOn()?'以秘密票據支付軍火商:接下來 365 天軍工產出 +15%。到期後,多造的軍火全部算進「擴軍的帳單」。':d0,enumerable:true})}
