// 國內的聲音與前例(推力三):想打仗的人會來敲門;不戰而得的國家,別國越來越警覺。所有國家同一條規則。設計:docs/待辦.md「推力三」;前例不加別國的戰爭支持(會讓英法連蘇聯也打)。CAPT=novoice 關閉
'use strict';
/* WILL 每次前例讓別國更願意撐腰;FADE 幾天沒有新的就少一次
   WS、K 不滿每月 +(戰爭支持 − WS)× K;STB 不滿每 10 點的穩定度;WIN、YIELD、CLR 不戰而得土地、被逼退、還清帳單;GAP 隔幾天才會再有人上門;DUE 答應後的期限 */
const VC={WILL:.25,FADE:365,WS:.5,K:20,STB:-.01,WIN:-30,YIELD:15,CLR:-20,GAP:180,DUE:180,YES:-20,CALM:-15,CALMPP:30,NO:5,NOWS:-.03,BRK:30,BRKSTB:-.05,AIPP:80,ARM:.05,ARMN:2};
const vcOn=()=>!!S.exp&&!(typeof window!=='undefined'&&window.CAPT==='novoice');
/* ---------- 前例 ---------- */
function precN(x){if(!vcOn()||!S.prec||!S.prec[x])return 0;const p=S.prec[x];return Math.max(0,p.n-Math.floor((S.day-p.d)/VC.FADE))}
function precAdd(x){if(!vcOn())return;const P0=S.prec=S.prec||{},n=precN(x),d=dateOf(S.day),m=d.y*12+d.m;if(P0[x]&&P0[x].m===m)return;P0[x]={n:n+1,d:S.day,m};
  if(x===S.player)log(`我國又一次不戰而得土地(前例 ${n+1})。別國更願意站出來反對我國。`,'warn')}
{const o=window.annex;window.annex=function(a,b,why){const hit=N_(b)&&alive(b)&&!atWar(a,b)&&!!ULT[bkKey(a,b)],r=o.apply(this,arguments);if(hit&&!alive(b)){precAdd(a);vcAdd(N_(a),VC.WIN)}return r}}
{const o=window.cede;window.cede=function(list,to){const hit=N_(to)&&list.some(p=>{const w=S.prov[p].o;return w!==to&&P[p].tag!==to&&N_(w)&&!atWar(w,to)&&!allied(w,to)}),r=o.apply(this,arguments);if(hit){precAdd(to);vcAdd(N_(to),VC.WIN)}return r}}
/* ---------- 國內的聲音 ---------- */
const vcBig=N=>N.war.some(e=>N_(e)&&N_(e).major);
function vcAdd(N,v){if(!vcOn()||!N)return;N.unr=clamp((N.unr||0)+v,0,100);vcSync(N)}
/* 前例寫成國家精神,自己和別國都看得到 */
function precSync(x){const N=N_(x),n=precN(x),s=N&&(N.spirits||[]).find(k=>k.id==='prec');if(!N)return;if(!n){if(s)removeSpirit(N,'prec','一年沒有新的,別國漸漸忘了');return}if(!s)addSpirit(N,'prec',0,n);else if(s.lv!==n){s.lv=n;N._m=null}}
function vcSync(N){const lv=Math.round((N.unr||0))/10,s=(N.spirits||[]).find(x=>x.id==='voice');if(lv<=0){if(s)removeSpirit(N,'voice',vcBig(N)?'和大國交戰':'聲音小了下去');return}if(!s)addSpirit(N,'voice',0,lv);else if(s.lv!==lv){s.lv=lv;N._m=null}}
Object.assign(SPIRITS,{prec:{n:'又一次讓步',d:'每個人都說這是最後一次。上次他們也這麼說。',m:{},tagF:(N,s)=>`前例 ${s.lv}`,txtF:N=>{const n=precN(N.tag);return `不戰而得土地 ${n} 次:別國替受威脅的國家撐腰的意願 +${Math.round(n*VC.WILL*100)}%。同一個月算一次;一年沒有新的,就少一次。`}}});
Object.assign(SPIRITS,{voice:{n:'國內的聲音',d:'酒館裡有人在畫地圖。每一次畫的邊界都不一樣,每一次都比現在大。',dF:N=>N.ideo==='com'?'會議上又有人問起邊境。紀錄寫「討論熱烈」,沒有寫是誰先鼓掌的。':N.ideo==='dem'?'議會裡又有人問,軍隊養著是要做什麼。記者席比平常滿。':null,
  m:{stab:VC.STB},tagF:(N,s)=>`不滿 ${Math.round(s.lv*10)}`,txtF:N=>{const v=((N.ws||0)-VC.WS)*VC.K;return `${N.war.length?'交戰中,不增不減':`戰爭支持 ${Math.round((N.ws||0)*100)}%:每月 ${v>=0?'+':'−'}${Math.abs(v).toFixed(1)}`}。戰爭支持低於 ${VC.WS*100}% 就會慢慢減少;和大國交戰時歸零。${N.vcp?`\n答應過對${nm(N.vcp.t)}動手,還有 ${Math.max(0,N.vcp.due-S.day)} 天。`:''}`}}});
/* 帶什麼東西來。give 先給,back 沒做到時退回(不夠就扣到 0) */
const VC_G={
  pp:{t:'政治點數 +50',b:'退回 50 點政治點數',ok:()=>true,give:N=>FX.pp(N,50),back:N=>{N.pp=Math.max(0,(N.pp||0)-50)}},
  ws:{t:'戰爭支持 +5%',b:'戰爭支持 −5%',ok:()=>true,give:N=>FX.ws(N,.05),back:N=>FX.ws(N,-.05)},
  bill:{t:'擴軍的帳單 −30 點',b:'擴軍的帳單 +30 點',ok:N=>billOn()&&N.bill&&N.bill.d>=30,give:N=>{N.bill.d-=30},back:N=>{billSt(N).d+=30}},
  inf:{t:'步兵裝備 +2000',b:'交回 2000 件步兵裝備',ok:()=>true,give:N=>{N.stock.inf+=2000},back:N=>{N.stock.inf=Math.max(0,N.stock.inf-2000)}},
};
/* 來的人。{國} 對象、{師} 對方大約幾個師 */
const VC_W=[
  {id:'staff',n:'參謀總部的人',g:'pp',x:['參謀總部的人帶了一張地圖來,把{國}折在最上面。「他們才{師} 個師,」他說,「我們的人已經問了三次,什麼時候出發。」','演習的報告送來了。演習的地形和{國}一模一樣。「純屬巧合。」他說。','參謀總部送來一份進攻{國}的計畫。日期的欄位空著,旁邊放了一支筆。']},
  {id:'press',n:'報社主編',g:'ws',x:['報社主編帶了明天的頭版來,標題是「{國}還要等多久」。「還沒印,」他說,「您可以改。最好不要改。」','主編說,讀者來信這個月多了一倍,都在問{國}。他沒有說,有幾封是報社自己寫的。','主編想替{國}做一個專欄,每週一篇。他已經寫好了二十篇。']},
  {id:'ind',n:'鋼鐵廠老闆',nc:'工廠的黨委書記',g:'bill',x:['{人}願意先替國庫墊一筆錢。「不用利息,」他說,「只是{國}那邊有幾座礦,我一直很想去看看。」','{人}說倉庫滿了,新的砲彈只能放在走廊。「總要有個地方用。」他看著牆上的{國}。','{人}把帳本推過來。最後一頁是{國}的鐵路圖,夾得很隨意。']},
  {id:'yng',n:'幾個年輕軍官',g:'inf',x:['幾個年輕軍官在門口等了兩個小時。他們說,部隊自己湊了一批裝備,只差一個方向。最年輕的那個說:「{國}。」','年輕軍官們送來一份聯名信,簽名簽到了背面。信裡只有一個地名:{國}。','他們說士兵們已經在學{國}話了。問學了哪幾句,他們說:「舉起手來。」']},
];
/* 沒有打得過的對象時,改來要軍費:答應就把 ARM 的民用工廠(最少 ARMN 座)改成軍工廠。CAPT=novarm 關閉 */
const VC_B={
  staff:['參謀總部的人帶了兩張表來。一張是現在的兵力,一張是他們想要的。第二張比較長。','參謀總部的人說,今年的演習取消了三次。「砲彈要省著用,」他說,「省給誰用,沒有人告訴我們。」'],
  press:['報社主編帶了一張照片來,是空著的砲廠。「讀者會問的,」他說,「我只是先替他們問。」','主編說,明天的社論寫的是軍費。他把稿子留在桌上,沒有說能不能改。'],
  ind:['{人}說,他的廠房可以做鍋子,也可以做砲管。「鍋子賣得很好,」他說,「可是沒有人為鍋子頒獎章。」','{人}帶了一張新廠房的圖來。圖上什麼都畫好了,只有招牌是空白的。'],
  yng:['幾個年輕軍官說,他們連上兩個人共用一把槍。後來查了一下,是三個人。','年輕軍官們送來一份清單,寫著部隊缺什麼。最後一項是「耐心」。']};
const vcArmN=N=>Math.max(VC.ARMN,Math.round(N.cCiv*VC.ARM));
function vcArm(N){const x=vcArmN(N);let n=0;for(;n<x;n++){let b=-1;S.prov.forEach((q,i)=>{if(q.o===N.tag&&q.c===N.tag&&q.civ>=1&&!hostileAdj(N.tag,i)&&(b<0||q.civ>S.prov[b].civ))b=i});if(b<0)break;S.prov[b].civ--;S.prov[b].mil++}if(n)refreshAll();return n}
function vcArmDo(N,k){if(k==='yes'){N.vca='yes';vcArm(N);vcAdd(N,VC.YES)}else vcDo(N,k)}
function vcVisitArm(N){if(typeof window!=='undefined'&&window.CAPT==='novarm')return;const n=vcArmN(N);if(N.cCiv<n*2)return;N.vcd=S.day;const W=VC_W.filter(w=>w.id!==N.vcw),w=W[Math.floor(Math.random()*W.length)];N.vcw=w.id;
  /* 電腦:改完以後帳單還養得起就答應,否則安撫,點數不夠就拒絕 */if(N.ai)return vcArmDo(N,!billOn()||billFlow(N)+n*(1+BILL.SUP+(hasSpirit(N,'bill_belt')?BILL.BELT:0))<=0?'yes':N.pp>=VC.AIPP?'calm':'no');
  const U=S.vcU=S.vcU||{},K='b_'+w.id,i=U[K]=U[K]||0;U[K]++;const who=vcName(N,w),x=VC_B[w.id][i%VC_B[w.id].length].replace(/\{人\}/g,who),f=billOn()?[billFlow(N),billFlow(N)+n*(1+BILL.SUP+(hasSpirit(N,'bill_belt')?BILL.BELT:0))].map(v=>`${v>=0?'+':'−'}${Math.abs(v).toFixed(1)}`):null;
  const op=[['答應',()=>{vcArmDo(N,'yes');log(`我國答應${who},${n} 座民用工廠改成軍工廠。`,'')}]];if((N.pp||0)>=VC.CALMPP)op.push(['安撫',()=>vcArmDo(N,'calm')]);op.push(['拒絕',()=>vcArmDo(N,'no')]);
  ask(N.tag,`${who}來訪`,`${vcOpen(N)}${x}\n\n・答應:${n} 座民用工廠改成軍工廠、不滿 −${-VC.YES}。${f?`擴軍的帳單每月 ${f[0]} → ${f[1]}。`:''}\n・安撫:花 ${VC.CALMPP} 點政治點數、不滿 −${-VC.CALM}。\n・拒絕:不滿 +${VC.NO}、戰爭支持 −${-VC.NOWS*100}%。`,op,op.length-1)}
const vcAgain={yes:['「上次您答應的事,您做到了,」他開口就說。','桌上還留著上次的地圖。他把它翻到背面,那裡也畫好了。'],calm:['「上次您說再等等,」他說,「我們等了。」','上次給的錢,他說已經花完了。'],no:['「上次您說不,」他說,「我想您可能改變了主意。」','他帶的文件和上次一樣厚,只換了封面。','他一進門就說,這次不會耽誤太久。上次他也是這麼說的。'],brk:['他沒有坐下。「這一次,」他說,「請您寫在紙上。」','「上次的事我們不提了,」他說。然後他提了二十分鐘。']};
/* 開場白:不是每次都有,同一句不連說 */
const vcOpen=N=>{const L=(vcAgain[N.vca]||[]).filter(x=>x!==N.vco);if(!L.length||Math.random()<.4)return '';return (N.vco=L[Math.floor(Math.random()*L.length)])+'\n\n'};
const vcName=(N,w)=>w.nc&&N.ideo==='com'?w.nc:w.n;
const vcOwn=(a,t)=>{let n=0;for(let i=0;i<NL;i++)if(P[i].tag===t&&S.prov[i].o===a)n++;return n};
/* 他們會提哪一國:接壤、打得過、不是自己人。正在索取領土的優先,否則在打得過的裡面挑勝利點最多的三國之一,不連續提同一國 */
function vcTarget(N){const a=N.tag,p=planTarget(N);if(p&&alive(p))return p;const L=[];for(const T of Object.values(S.nations)){const t=T.tag;if(!T.alive||t===a||T.over||N.over===t||allied(a,t)||atWar(a,t)||hasNap(a,t)||N.guar.includes(t)||!borders(a,t))continue;
    const o=bkOdds(a,t,bkCand(a,t));if(o>=1)L.push({t,v:(demandsOn(a,t)?1e6:0)+T.vpOwn})}
  L.sort((x,y)=>y.v-x.v);const K=L.length>1?L.filter(x=>x.t!==N.vcl):L;if(!K.length)return null;return K[0].v>=1e6?K[0].t:K[Math.floor(Math.random()*Math.min(3,K.length))].t}
function vcDo(N,k,t,g){N.vca=k;
  if(k==='yes'){VC_G[g].give(N);vcAdd(N,VC.YES);N.vcp={t,g,due:S.day+VC.DUE,own:vcOwn(N.tag,t)}}
  else if(k==='calm'){N.pp=Math.max(0,(N.pp||0)-VC.CALMPP);vcAdd(N,VC.CALM)}
  else{vcAdd(N,VC.NO);FX.ws(N,VC.NOWS)}}
function vcVisit(N){const t=vcTarget(N);if(!t)return vcVisitArm(N);N.vcd=S.day;N.vcl=t;
  const W=VC_W.filter(w=>VC_G[w.g].ok(N)&&w.id!==N.vcw),w=W[Math.floor(Math.random()*W.length)];N.vcw=w.id;
  if(N.ai){const p=planTarget(N);return vcDo(N,p===t&&bkOdds(N.tag,t,bkCand(N.tag,t))*bkDice()>=1?'yes':N.pp>=VC.AIPP?'calm':'no',t,w.g)}
  /* 同一段話說過就換下一段,全部說過才重來 */const U=S.vcU=S.vcU||{},n=U[w.id]=U[w.id]||0;U[w.id]++;
  const G=VC_G[w.g],who=vcName(N,w),x=w.x[n%w.x.length].replace(/\{國\}/g,nm(t)).replace(/\{師\}/g,bkAbout(bkDv(t)).trim()).replace(/\{人\}/g,who),C=bkCand(N.tag,t);
  const op=[['答應',()=>{vcDo(N,'yes',t,w.g);log(`我國答應${who},${VC.DUE} 天內對${nm(t)}動手。`,'warn')}]];if((N.pp||0)>=VC.CALMPP)op.push(['安撫',()=>vcDo(N,'calm',t,w.g)]);op.push(['拒絕',()=>vcDo(N,'no',t,w.g)]);
  ask(N.tag,`${who}來訪`,`${vcOpen(N)}${x}\n\n・答應:${G.t}、不滿 −${-VC.YES}。${VC.DUE} 天內要拿到${nm(t)}的土地,或和它開戰。${C.length?`${bkL(C)}可能替它撐腰。`:''}\n・答應卻沒做到:${G.b}、不滿 +${VC.BRK}、穩定度 −${-VC.BRKSTB*100}%。\n・安撫:花 ${VC.CALMPP} 點政治點數、不滿 −${-VC.CALM}。\n・拒絕:不滿 +${VC.NO}、戰爭支持 −${-VC.NOWS*100}%。`,op,op.length-1)}
/* 答應過的事 */
function vcProm(N){const p=N.vcp;if(!p)return;const t=p.t,end=()=>{delete N.vcp};
  if(atWar(N.tag,t)||vcOwn(N.tag,t)>p.own||alive(t)&&N_(t).over===N.tag){end();if(N.tag===S.player)log(`我國做到了答應的事(${nm(t)})。`,'good');return}
  if(!alive(t)||allied(N.tag,t)||vcBig(N)){end();return}/* 對象不在了、成了盟友,或我國已經和大國開戰:不算 */
  if(S.day<p.due)return;end();N.vca='brk';VC_G[p.g].back(N);FX.stab(N,VC.BRKSTB);vcAdd(N,VC.BRK);
  if(N.tag===S.player)notify('答應過的事',`${VC.DUE} 天過去了,我國沒有對${nm(t)}動手。\n\n${VC_G[p.g].b}、不滿 +${VC.BRK}、穩定度 −${-VC.BRKSTB*100}%。`)}
function voiceDay(){if(!vcOn())return;const m1=dateOf(S.day).d===1;if(S.prec)for(const x in S.prec)precSync(x);for(const N of Object.values(S.nations)){if(!N.alive)continue;
    if(vcBig(N)){if(N.unr)vcAdd(N,-100)}
    else{if(N.bill&&N.bill.clr===S.day)vcAdd(N,VC.CLR);if(m1&&!N.war.length&&!N.over){vcAdd(N,((N.ws||0)-VC.WS)*VC.K);if(!N.vcp&&!facLock(N)&&(N.vcd==null||S.day-N.vcd>=VC.GAP)&&Math.random()*100<N.unr)vcVisit(N)}}
    vcProm(N)}}
{const o=window.step;window.step=function(){const r=o.apply(this,arguments);try{voiceDay()}catch(e){if(!window._vcErr){window._vcErr=1;console.error(e)}}return r}}
Object.assign(window,{vcArm,vcArmN,vcVisitArm,precN,precAdd,vcAdd,vcVisit,vcTarget,vcDo,vcProm,voiceDay});
