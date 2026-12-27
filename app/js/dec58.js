// 平時與戰時的六個決議(0.58):公共工程、學術交流、國事訪問、前線輪休、護航動員、安撫佔領區。設計:docs/待辦.md「平時與戰時的決議」。CAPT=nodec58 關閉
'use strict';
/* 所有國家同一套規則;每個都不和自己疊加,冷卻從執行那天算 */
const D8={CONS:.1,CONSC:.03,RES:.05,ORG:.1,ORGC:.05,RAID:.15,SHIP:.1,OCC:.1,OCCC:.1,DAYS:180,REST:90,VIS:365,VCD:180};
const d8On=()=>!!S.exp&&window.CAPT!=='nodec58';
const D8W={end:N=>N.war.length>0,endTxt:'進入戰爭'};
Object.assign(SPIRITS,{
  d8_works:{n:'公共工程',d:'道路、水壩和車站同時開工,工地上缺的是水泥,不缺人。',m:{cons:D8.CONS,consumer:D8.CONSC},...D8W},
  d8_study:{n:'學術交流',d:'兩國的研究人員交換論文,也交換彼此的咖啡。',m:{res:D8.RES},end:N=>N.war.length>0||!(N.xch&&alive(N.xch.t)&&!N_(N.xch.t).war.length),endTxt:'其中一國進入戰爭或已經不存在',onEnd:N=>{delete N.xch}},
  d8_rest:{n:'前線輪休',d:'部隊輪流退到後方,洗澡、睡覺,換一雙乾的襪子。',m:{org:D8.ORG,milOut:-D8.ORGC},end:N=>!N.war.length,endTxt:'戰爭結束'},
  d8_convoy:{n:'護航動員',d:'船塢先修護航艦,新船晚一點再造。',m:{raidDef:D8.RAID,shipOut:-D8.SHIP},end:N=>!N.war.length,endTxt:'戰爭結束'},
  d8_occ:{n:'安撫佔領區',d:'發還徵收的糧食,重新開放市場和學校。',m:{occRes:-D8.OCC,occOut:-D8.OCCC},end:N=>!N.war.length,endTxt:'戰爭結束'},
});

// ---------- 學術交流 ----------
const d8Study=N=>N.xch&&hasSpirit(N,'d8_study')?N.xch.t:null;
function d8Mates(N){if(!d8On())return[];const me=N.tag;return Object.values(S.nations).filter(X=>X.alive&&X.tag!==me&&!X.war.length&&!demandsOn(X.tag,me)&&!demandsOn(me,X.tag)).sort((a,b)=>(allied(me,b.tag)?1:0)-(allied(me,a.tag)?1:0)||(b.major?1:0)-(a.major?1:0)||(b.ideo===N.ideo?1:0)-(a.ideo===N.ideo?1:0)).map(X=>X.tag)}
function d8StudyGo(t){return N=>{const T=N_(t);N.xch={t,d:S.day};T.xch={t:N.tag,d:S.day};addSpirit(N,'d8_study',D8.DAYS);addSpirit(T,'d8_study',D8.DAYS);if(t===S.player)log(`${nm(N.tag)}和我國進行學術交流:${D8.DAYS} 天內兩國研究速度 +${Math.round(D8.RES*100)}%。`,'good')}}

// ---------- 國事訪問 ----------
/* 一年內有效,換一個國家訪問時,上一國的就結束(N.sv 只記一國);inviteScore 讀 d8Visit */
const d8Visit=(m,t)=>{const v=N_(m).sv;return d8On()&&!!v&&v.t===t&&S.day-v.d<D8.VIS};
function d8Hosts(N){if(!d8On()||!N.fac)return[];return Object.values(S.nations).filter(X=>X.alive&&!X.fac&&!X.over&&X.tag!==N.tag&&!X.war.length).sort((a,b)=>inviteScore(b.tag,N.fac).s-inviteScore(a.tag,N.fac).s).map(X=>X.tag)}
function d8VisTxt(N){const v=N.sv;return v&&alive(v.t)&&S.day-v.d<D8.VIS?`目前維持的訪問:${nm(v.t)},還有 ${D8.VIS-(S.day-v.d)} 天;改訪別國,這一國的就結束`:''}

// ---------- 電腦的判斷 ----------
/* 先把點數留給別的事:想聘而還沒聘的顧問,或現在就想執行、只差點數的其他決議。有的話就存著 */
function d8Hold(N){if(p2On(N))for(const r of new Set(p2Adv(N.tag).map(a=>a.role))){const cur=p2Role(N,r),c=p2Adv(N.tag).filter(a=>a.role===r&&a.ai!=null&&p2AdvState(N,a)==='avail').sort((a,b)=>a.ai-b.ai)[0];if(c&&!(cur&&(cur.ai==null?99:cur.ai)<=c.ai)&&!(p2St(N).lock[r]>S.day))return true}
  const pp=N.pp;N.pp=999;try{for(const{id,t,D}of decList(N)){if(!D.ai||D.d8)continue;if(!decCheck(N,id,t).ok)continue;let y=false;try{y=D.ai(N,t)}catch(e){}if(y)return true}}finally{N.pp=pp}return false}
const d8Ai=f=>(N,t)=>f(N,t)&&!d8Hold(N);
/* 公共工程:建造工廠都有工作,而且快起來的比民生多占的還多 */
function d8WantWorks(N){if(!N.cons.length||idleCiv(N)>0||hasSpirit(N,'d8_works'))return false;const c=mods(N).cons,a=consCiv(N),b=a-N.cCiv*D8.CONSC*stabMult(N);return b*(c+D8.CONS)>a*c}
/* 學術交流:盟友或同一種意識形態;不找在準備對付自己的國家 */
function d8WantStudy(N,t){return N.res.length>0&&(allied(N.tag,t)||N_(t).ideo===N.ideo)&&planTarget(N_(t))!==N.tag&&planTarget(N)!==t}
/* 前線輪休:前線等著恢復的比例帶來的好處,要大過少掉的軍工產出;裝備不夠補充時不休 */
function d8WantRest(N){if(aiUnderstrength(N))return false;let n=0,l=0;const mx=1+(mods(N).orgMax||0);for(const u of S.units)if(u.tag===N.tag&&!u.sea&&!u.dead&&hostileAdj(N.tag,u.p)){n++;if(u.org<mx-.01&&u.att==null)l++}return n>0&&l/n*D8.ORG/mods(N).org>D8.ORGC/(1+(mods(N).milOut||0))}
/* 護航動員:少損失的軍工產出,要大過少造的船(都用工廠數比) */
function d8RaidGain(N){const r=N.raid||0,k=1-Math.min(.9,mods(N).raidDef||0);if(r<=0||k<=0)return 0;const raw=r/k,af=raw*(1-Math.min(.9,(mods(N).raidDef||0)+D8.RAID));return (r-af)*(N.cMil||0)}
function d8WantConvoy(N){const dk=N.ships.reduce((a,s)=>a+Math.min(10,s.d||5),0);return d8RaidGain(N)>Math.min(N.cDock||0,dk)*D8.SHIP}
/* 安撫佔領區:往後 180 天少掉的抵抗,換回多少工廠產出、保住多少條補給線(抵抗 60% 會切斷補給),和少收的產出比 */
function d8OccCalc(N){const R=S.resist||[];let gain=0,cost=0;for(let i=0;i<NL;i++){const q=S.prov[i];if(q.c!==N.tag||!occupiedForeign(i))continue;const f=q.civ+q.mil+q.dock,m=occMult(i),r=R[i]||0,last=(N._occR||{})[i],up=last==null?0:Math.max(0,r-last.r)/Math.max(1,S.day-last.d)*D8.DAYS;/* 照最近的速度推到 180 天後 */
    cost+=f*m*D8.OCCC;const e0=Math.min(1,r+up),e1=Math.min(1,r+up*(1-D8.OCC));gain+=f*(e0-e1)*.7*.5;if(r<.6&&e0>=.6&&e1<.6)gain+=1+f}return{gain,cost}}
function d8OccNote(N){const R=S.resist||[],o={};for(let i=0;i<NL;i++)if(S.prov[i].c===N.tag&&occupiedForeign(i)){const p=(N._occR||{})[i];o[i]=p&&S.day-p.d<30?p:{r:R[i]||0,d:S.day}}N._occR=o}
function d8WantOcc(N){const c=d8OccCalc(N);d8OccNote(N);return c.gain>c.cost}

const D8PEACE={f:N=>!N.war.length,t:'沒有戰爭'},D8WAR={f:N=>N.war.length>0,t:'交戰中'};
const d8V=(c,g)=>({f:N=>d8On()&&c.f(N)&&(!g||g(N)),t:c.t});
const d8Occ=N=>{for(let i=0;i<NL;i++)if(S.prov[i].c===N.tag&&occupiedForeign(i))return true;return false};
const p8=x=>Math.round(x*100)+'%';
Object.assign(DECISIONS,{
  d8_works:{d8:1,n:'公共工程',d:`同時開工修路、建水壩。${D8.DAYS} 天內建造速度 +${p8(D8.CONS)},但有更多民用工廠要供應民生。開戰就提早結束;期間不會疊加。`,cat:'eco',cost:50,cd:D8.DAYS,open:true,vis:d8V(D8PEACE),avail:D8PEACE,fx:[['spirit','d8_works',D8.DAYS]],ai:d8Ai(d8WantWorks)},
  d8_study:{d8:1,n:t=>t?`學術交流:${nm(t)}`:'學術交流',d:`和一個國家交換研究人員。${D8.DAYS} 天內兩國研究速度都 +${p8(D8.RES)}。一國同時只能有一份;其中一國開戰就提早結束。`,cat:'dip',cost:40,open:true,vis:d8V(D8PEACE),avail:D8PEACE,targets:d8Mates,noT:'沒有其他和平的國家',
    tok:(N,t)=>{const a=d8Study(N);if(a)return `正在和${nm(a)}交流,還要 ${Math.max(1,D8.DAYS-(S.day-N.xch.d))} 天`;const T=t&&N_(t),b=T&&d8Study(T);return b?`${nm(t)}正在和${nm(b)}交流`:true},
    fx:t=>[['fn',`${D8.DAYS} 天內,我國和${t?nm(t):'對方'}研究速度都 +${p8(D8.RES)}`,d8StudyGo(t)]],ai:d8Ai(d8WantStudy)},
  /* 電腦目前不用:電腦的陣營領袖只邀請已經有共同敵人的國家,和平時加的意願對它沒有作用,花了是浪費 */
  d8_visit:{d8:1,n:t=>t?`國事訪問:${nm(t)}`:'國事訪問',d:`元首親自去一趟。一年內,對方加入我國陣營的意願 +${INV_W.sv}。同時只能維持一國;${D8.VCD} 天後才能再訪問。`,cat:'dip',cost:30,open:true,vis:d8V(D8PEACE,N=>!!N.fac),avail:D8PEACE,targets:d8Hosts,noT:'沒有其他還沒加入陣營的和平國家',
    tok:N=>N.sv&&S.day-N.sv.d<D8.VCD?`冷卻中,還要 ${D8.VCD-(S.day-N.sv.d)} 天`:true,note:(t,N)=>[t&&N.fac?`現在的加入意願 ${inviteScore(t,N.fac).s}/${INV_NEED}`:'',d8VisTxt(N)].filter(Boolean).join(';'),
    fx:t=>[['fn',`一年內,${t?nm(t):'對方'}加入我國陣營的意願 +${INV_W.sv}`,N=>{N.sv={t,d:S.day}}]]},
  d8_rest:{d8:1,n:'前線輪休',d:`讓部隊輪流到後方休息。${D8.REST} 天內組織恢復 +${p8(D8.ORG)},軍工產出 −${p8(D8.ORGC)}。不會疊加。`,cat:'war',cost:40,cd:D8.DAYS,open:true,vis:d8V(D8WAR),avail:D8WAR,fx:[['spirit','d8_rest',D8.REST]],ai:d8Ai(d8WantRest)},
  d8_convoy:{d8:1,n:'護航動員',d:`商船編隊航行,船塢先修護航艦。${D8.DAYS} 天內受到的通商破壞 −${p8(D8.RAID)},造艦速度 −${p8(D8.SHIP)}。不會疊加。`,cat:'war',cost:40,cd:D8.DAYS,open:true,vis:d8V(D8WAR,N=>N.cDock>=1),avail:{f:N=>N.war.length>0&&N.cDock>=1,t:'交戰中,而且至少有 1 座造船廠'},note:(t,N)=>`目前因通商破壞減產 ${pct(N.raid||0)}`,fx:[['spirit','d8_convoy',D8.DAYS]],ai:d8Ai(d8WantConvoy)},
  d8_occ:{d8:1,n:'安撫佔領區',d:`發還徵收的糧食,放寬管制。${D8.DAYS} 天內佔領區抵抗成長 −${p8(D8.OCC)},佔領區產出 −${p8(D8.OCCC)}。不會疊加。`,cat:'pol',cost:40,cd:D8.DAYS,open:true,vis:d8V(D8WAR,d8Occ),avail:{f:N=>N.war.length>0&&d8Occ(N),t:'交戰中,而且手上有佔領區'},fx:[['spirit','d8_occ',D8.DAYS]],ai:d8Ai(d8WantOcc)},
});
