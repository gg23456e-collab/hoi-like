// 會議桌(戰後的世界第三塊):和平的大國每年開一次會,輪流出題:調停別人的戰爭、某塊地該是誰的、一起裁軍。所有國家同一條規則。設計:docs/待辦.md「會議桌」。CAPT=notable 關閉
'use strict';
/* YEAR 幾天開一次;MED 每個贊成的大國讓交戰雙方停戰意願加多少、MEDX 最多;CUT 裁多少師;REF 不肯歸還時別國加入意願;BRK、BRKD、BRKS 答應裁軍沒做到的意願、天數、穩定度;PP 每次說服的點數、PER 說服一次加多少;AIPP 電腦至少留多少點數 */
const RDT={YEAR:365,MED:10,MEDX:30,CUT:.1,REF:-3,REFX:-15,BRK:-15,BRKD:1095,BRKS:-.05,PP:[50,100,150],PER:10,AIPP:80};
const RDT_SEAT=['GER','ENG','FRA','SOV','ITA','USA','JAP','CHI'];
const rdtOn=()=>!!S.exp&&!(typeof window!=='undefined'&&window.CAPT==='notable');
Object.assign(SPIRITS,{rdt_arm:{n:'一起裁軍',d:'兵營的燈一間一間關掉。門口的哨兵還在。',m:{stab:.03}}});
const rdtS=()=>S.rdt=S.rdt||{n:0,last:null,h:null,med:[],ref:[],brk:{},arm:null,L:[],U:{}};
const rdtDiv=t=>S.units.reduce((n,u)=>n+(u.tag===t?1:0),0);
const rdtJ=L=>L.map(afNm).join('、');
/* 出席:沒有戰爭的大國(附屬國除外),打過仗的要自己停戰滿半年(0.97);至少兩國,而且至少一國和大國打過仗 */
function rdtSeats(){return RDT_SEAT.filter(t=>{const N=N_(t);return N&&N.alive&&N.major&&!N.war.length&&!(N.over&&alive(N.over))&&(window.CAPT==='oldseat'||(d=>d==null||S.day-d>=AF.PEACE)(postLastWar(N)))})}
function rdtOpen(){if(!rdtOn()||S.conf)return null;const P0=rdtSeats();return P0.length>=2&&P0.some(t=>afOpen(N_(t)))?P0:null}
/* ---------- 題目 ---------- */
/* 還在打的大國戰爭:同一對陣營算一場 */
function rdtWars(){const M=RDT_SEAT.filter(t=>alive(t)&&N_(t).major),W={};
  for(const a of M)for(const b of M)if(a<b&&atWar(a,b)){const k=[N_(a).fac||a,N_(b).fac||b].sort().join('|'),v=rdtDiv(a)+rdtDiv(b);if(!W[k]||v>W[k].v)W[k]={k,a,b,v}}
  return Object.values(W).map(w=>{const al=x=>Object.values(S.nations).filter(X=>X.alive&&(X.tag===x||allied(X.tag,x))).map(X=>X.tag),A0=al(w.a),B0=al(w.b),A=A0.filter(x=>B0.some(y=>atWar(x,y))),B=B0.filter(y=>A0.some(x=>atWar(x,y)));
    return{k:'med',id:w.k,a:w.a,b:w.b,A,B,d0:S.warStart[[w.a,w.b].sort().join('-')]||S.day}}).sort((x,y)=>x.id<y.id?-1:1)}
/* 出席的國家手上、原本屬於別國的土地 */
function rdtLands(P0){const L=[];for(const c of P0)for(const t of afList(c)){const ps=afLand(c,t);if(!ps.length||afSub(c,t)||afWhy(c,t)||P0.includes(t)&&atWar(c,t))continue;const v=afP(c,t);if(v&&v.k==='due')continue;/* 已經約好日期 */L.push({k:'land',id:c+'>'+t,c,t,ps})}return L.sort((x,y)=>y.ps.length-x.ps.length||(x.id<y.id?-1:1))}
function rdtTopics(P0){const o=[...rdtWars(),...rdtLands(P0)];if(!rdtS().arm)o.push({k:'arm',id:'arm'});return o}
const rdtName=g=>g.k==='med'?`調停${nm(g.a)}和${nm(g.b)}的戰爭`:g.k==='land'?`${afNm(g.c)}手上的${afNm(g.t)}土地(${g.ps.length} 省)`:'一起裁軍';
const rdtYears=g=>Math.floor((S.day-g.d0)/365);
/* ---------- 各國的態度:每一條都寫出原因,加起來大於 0 就贊成 ---------- */
function rdtRows(x,g,P0){const N=N_(x),r=[];
  if(g.k==='med'){r.push(['仗打得越久,對誰都沒有好處',5]);const y=rdtYears(g);if(y>0)r.push([`那場仗已經打了 ${y} 年`,Math.min(20,5*y)]);
    const s=g.A.some(z=>allied(x,z))?1:g.B.some(z=>allied(x,z))?2:0;
    if(s){const[p,q]=s===1?[g.a,g.b]:[g.b,g.a],f=pnForce(p,q,{})/Math.max(1,pnForce(q,p,{}));if(f<.7)r.push([`盟友${nm(p)}兵力吃緊`,20]);else if(f>1.4)r.push([`盟友${nm(p)}占上風,不急著停`,-25])}
    else if(N_(g.a).ideo!==N.ideo&&N_(g.b).ideo!==N.ideo)r.push(['兩邊都不是朋友,不急著勸',-15]);
    if([...g.A,...g.B].some(z=>borders(x,z)))r.push(['邊界旁邊就有交戰國',15]);if(N.ideo==='dem')r.push(['民眾希望世界停下來',10]);return r}
  if(g.k==='land'){
    if(x===g.c){const w=afWeigh(g.c,g.t),v=Math.max(-40,Math.min(40,Math.round((w.go-w.keep)*100)));r.push([v>=0?'守著那裡不划算':'那裡的工廠和駐軍對它有用',v]);return r}
    const C=N_(g.c),T=alive(g.t)?N_(g.t):null;r.push(['土地應該還給原來的人',5]);
    if(allied(x,g.c))r.push([`${nm(g.c)}是盟友`,-20]);else if(C.ideo!==N.ideo)r.push([`不希望${nm(g.c)}變大`,15]);
    if(T&&allied(x,g.t))r.push([`${nm(g.t)}是盟友`,20]);if(afList(x).length)r.push(['自己手上也有別國的地方',-15]);if(N.ideo==='dem')r.push(['民眾同情那裡的人',5]);return r}
  const me=rdtDiv(x);let mx=0,who=null;for(const X of Object.values(S.nations)){if(!X.alive||X.tag===x||allied(x,X.tag)||!(X.major||borders(x,X.tag))||!(borders(x,X.tag)||P0.includes(X.tag)))continue;const q=rdtDiv(X.tag)/Math.max(1,me);if(q>mx){mx=q;who=X.tag}}
  r.push(['養兵花的錢可以拿去做別的事',5]);
  if(mx>=2)r.push([`${nm(who)}的師數是它的 ${mx.toFixed(1)} 倍`,-25]);else if(mx>=1.2)r.push([`${nm(who)}的師比較多`,-10]);else if(mx<.7)r.push(['沒有誰的軍隊比它多',5]);
  if(N.bill&&N.bill.d>0)r.push(['擴軍的帳單還沒還清',20]);if(mobInfo(N).pen>0)r.push(['動員過頭,工廠缺人',10]);if((N.stab||0)<.5)r.push(['國內不安定',5]);
  if(N.ideo==='dem')r.push(['民眾希望軍人回家',10]);if(N.ideo==='fas')r.push(['軍方反對',-10]);
  if(Object.values(S.nations).some(X=>X.alive&&X.major&&X.war.length&&!allied(x,X.tag)&&borders(x,X.tag)))r.push(['邊界旁邊還在打仗',-15]);
  if(planTarget(N))r.push(['不肯說原因',-30]);const b=rdtS().brk;if(P0.some(p=>p!==x&&b[p]!=null&&S.day-b[p]<RDT.BRKD))r.push(['有人上次答應了沒有做到',-10]);return r}
/* pers 說服加的;sup 土地的占有國:其他國家贊成越多,壓力越大 */
function rdtAtt(c,x){const r=rdtRows(x,c.g,c.P);if(c.g.k==='land'&&x===c.g.c){const n=c.P.filter(y=>y!==x&&(y===c.me?c.mine===true:rdtAtt(c,y).yes)).length;if(n)r.push([`${n} 國希望它歸還`,5*n])}
  if(c.pers[x])r.push(['有人私下談過',c.pers[x]]);const tot=r.reduce((s,z)=>s+z[1],0);return{x,rows:r,tot,yes:tot>0}}
/* 電腦出題:挑自己最想談的;和上次同一題比較不想再提 */
function rdtPick(h,P0){const s=rdtS(),l=s.L[s.L.length-1],T=rdtTopics(P0).filter(g=>!(g.k==='land'&&g.c===h));if(!T.length)return null;
  return T.map(g=>({g,v:rdtAtt({g,P:P0,pers:{}},h).tot-(l&&l.id===g.id?15:0)})).sort((a,b)=>b.v-a.v||(a.g.id<b.g.id?-1:1))[0].g}
/* ---------- 台詞(遊戲寫的,不是史料原文)。ok 沒寫的,什麼情況都說得通 ---------- */
const RDT_NUM=['零','一','兩','三','四','五','六','七','八'];
const rdtEver=(a,b)=>!!(S.warStart&&S.warStart[[a,b].sort().join('-')]!=null);
/* f:說話的人 x、我國 me、出席 P、題目 g、第幾次 n、上次的紀錄 l、同一題上次的紀錄 q */
const RDT_T={
  open:[
    {x:'長桌只坐了兩個人。中間空著的那些椅子,沒有人想搬走。',ok:f=>f.P.length===2&&!f.w},
    {x:'兩個人面對面坐下,才發現桌子太長,說話要稍微大聲一點。',ok:f=>f.P.length===2&&!f.w},
    {x:'長桌擦得很亮。名牌的順序,昨天改了三次。',ok:f=>f.P.length>=3},
    {x:f=>`口譯先試了麥克風,用${RDT_NUM[f.lang]}種語言說了同一句早安。`,ok:f=>f.lang>=3},
    {x:'「上一次見面,」他說,「我們之間隔著很多大砲。」他把椅子拉近了一點。',ok:f=>f.x!==f.me&&rdtEver(f.x,f.me)},
    {x:'我們和他從來沒有打過仗。他好像也是第一次注意到這件事。',ok:f=>f.x!==f.me&&!rdtEver(f.x,f.me)},
    {x:'還是同一張桌子。上次有人用筆在桌角畫的記號,還在。',ok:f=>f.n>=2},
    {x:'屋子裡還是上一次的味道。有人先去把窗戶打開。',ok:f=>f.n>=2},
    {x:'上次我們的那杯水沒有人動過。這次服務生倒水的時候,多看了我們一眼。',ok:f=>f.l&&f.l.abs},
    {x:'他的大衣沒有脫。「暖氣等一下就會熱,」有人說。一直到散會都沒有。',ok:f=>[12,1,2].includes(dateOf(S.day).m)},
    {x:'這是第一次開會。沒有人知道該誰先說話,所以大家一起喝了水。',ok:f=>f.n===1&&f.P.length>=3},
    {x:'交戰的兩邊也派人來了。兩個人走同一扇門進來,都說對方先請。',ok:f=>f.g&&f.g.k==='med'},
    {x:'他把筆、紙和手錶排成一排,然後說,可以開始了。'},
    {x:'牆上的鐘慢了兩分鐘。每個人都看到了,沒有人說。'}],
  med:[
    {x:'「開戰那年出生的孩子,」他說,「已經會問問題了。」',ok:f=>rdtYears(f.g)>=3},
    {x:'他翻開卷宗。最前面那幾頁,紙已經黃了。',ok:f=>rdtYears(f.g)>=4},
    {x:'「他們才打了不到一年,」他說,「還在用整數算日子。」',ok:f=>rdtYears(f.g)<1},
    {x:'他把地圖攤開,又摺起來。「和去年同一張,」他說。',ok:f=>rdtYears(f.g)>=1&&pnStall(f.g.a,f.g.b)>=365},
    {x:'說到盟友的時候,他停了一下。口譯以為自己漏了一句。',ok:f=>[...f.g.A,...f.g.B].some(z=>allied(f.x,z))},
    {x:f=>`他把上次的講稿拿出來,只把「第${rdtOrd(f.q.y+1)}年」改成「第${rdtOrd(rdtYears(f.g)+1)}年」。`,ok:f=>f.q&&f.q.h===f.x&&f.q.y!=null&&rdtYears(f.g)>f.q.y},
    {x:'他看了我們一眼。「你們從那場仗裡走出來了,」他說,「知道門在哪裡。」',ok:f=>f.x!==f.me&&(f.g.A.some(z=>rdtEver(f.me,z))||f.g.B.some(z=>rdtEver(f.me,z)))},
    {x:'「晚上聽得到,」他說,「我們邊界那邊的人,現在分得出是哪一種砲。」',ok:f=>[...f.g.A,...f.g.B].some(z=>borders(f.x,z))},
    {x:'「他們兩邊都說自己快贏了,」他說,「這句話,坐在這裡的人都說過。」',ok:f=>f.P.every(p=>afFought(N_(p)))},
    {x:'他唸了一個數字,是昨天的。然後他說,今天的還沒有送到。'},
    {x:'「我們不是要你們今天就停,」他對那兩個人說,「先告訴我們,停下來以前要先做什麼。」'}],
  land:[
    {x:'原本該坐在這裡的人沒有來。他的國家,現在沒有地方可以派人。',ok:f=>!alive(f.g.t)},
    {x:'他沒有看地圖。他看著我們。',ok:f=>f.g.c===f.me&&f.x!==f.me},
    {x:'他說話的時候很小心。他自己的口袋裡,也有別人的鑰匙。',ok:f=>f.x!==f.me&&afList(f.x).length>0},
    {x:'「我們只問一件事,」他說,「那裡的路牌,現在是哪一種字。」',ok:f=>!afSame(f.g.c,f.g.t)},
    {x:'「只有一個省,」他說,「所以應該很快。」說完他把手錶拿了下來。',ok:f=>f.g.ps.length===1},
    {x:f=>`他把省名一個一個唸完,一共 ${f.g.ps.length} 個。有兩個他唸錯了,沒有人糾正。`,ok:f=>f.g.ps.length>=4},
    {x:'他從紀錄裡找到同一個問題。答案那一欄,是空的。',ok:f=>f.q&&!f.q.ok},
    {x:'桌上有兩張地圖,邊界畫在不同的地方。印刷廠是同一家。'},
    {x:'「那不是一塊地,」他說,「那裡有人住。」會議紀錄把這句話寫進去了。'}],
  arm:[
    {x:'他把各國的師數唸了一遍。唸到我們的時候,聲音沒有變,只是慢了一點。',ok:f=>f.x!==f.me&&f.P.every(p=>p===f.me||rdtDiv(p)<rdtDiv(f.me))},
    {x:'「我們願意當榜樣,」他說。他的軍隊是這裡最多的。沒有人接話。',ok:f=>f.P.every(p=>p===f.x||rdtDiv(p)<rdtDiv(f.x))},
    {x:'「我的鄰居沒有睡,」他說,「所以我也不太敢睡。」',ok:f=>f.P.concat(Object.keys(S.nations)).some(y=>y!==f.x&&alive(y)&&!allied(y,f.x)&&borders(f.x,y)&&rdtDiv(y)>=2*rdtDiv(f.x))},
    {x:'他帶來一張照片,是一座空的兵營。操場上有人在種菜。',ok:f=>(f.last||[]).includes(f.x)},
    {x:'上次的裁軍協議還放在桌上。有人拿它來墊杯子。',ok:f=>f.P.some(p=>rdtS().brk[p]!=null&&S.day-rdtS().brk[p]<RDT.BRKD)},
    {x:'他把一疊帳單翻過來,蓋在桌上。「我們是真心的,」他說。',ok:f=>N_(f.x).bill&&N_(f.x).bill.d>0},
    {x:'「外面還有人在打仗,」他說,「我們在這裡數自己的師。」',ok:f=>Object.values(S.nations).some(X=>X.alive&&X.major&&X.war.length)},
    {x:'「我可以先減,」他說,「只要有人跟我同時先減。」'},
    {x:'大家都同意軍隊太多了。沒有人說是誰的。'}],
  ok:[
    {x:'休息時間,兩個人在走廊抽了一根菸。回來以後,他把筆記劃掉一行。'},
    {x:'他打了一通電話回國。講了很久,回來只說了一個字:「好。」'},
    {x:'他沒有說為什麼改變主意。他只是把「反對」兩個字擦掉了。'}],
  near:[
    {x:'他聽得很仔細,還做了筆記。然後他說,他的指示還沒有變。'},
    {x:'「我會轉達,」他說。這次他真的把那句話寫了下來。'},
    {x:'他說他需要再想一想。說完,他把我們的茶也喝完了。'}],
  done:[
    {x:'兩個人簽了同一張紙,換過來,又簽了一次。',ok:f=>f.P.length===2&&!f.w},
    {x:'簽字的筆傳了一圈,回來的時候換了一枝。',ok:f=>f.P.length>=4},
    {x:'交戰的兩邊各拿到一份副本。兩個人都把它折得很小。',ok:f=>f.g.k==='med'},
    {x:'那一頁地圖要重印了。有人問,舊的能不能留一張。',ok:f=>f.g.k==='land'},
    {x:'晚上的新聞唸了一個比較小的數字。唸的人又確認了一次,才繼續往下唸。',ok:f=>f.g.k==='arm'},
    {x:'握手的時候攝影師沒有拍到,所以他們又握了一次。'},
    {x:'拍完照,有人發現筆還在自己手上。他把它放回桌子正中間。'}],
  fail:[
    {x:'他把答案寫在紙上推過去。紙又被推了回來。',ok:f=>f.g.k==='land'&&f.ref&&f.g.c!==f.me},
    {x:'我們說不。沒有人驚訝。這是整場會議最安靜的一刻。',ok:f=>f.g.k==='land'&&f.ref&&f.g.c===f.me},
    {x:'會議紀錄寫了四十頁。最後一行是明年的日期。'},
    {x:'散會以後,椅子都推回了原位。看起來像沒有人來過。'},
    {x:'大家都說這次談得很好。協議那一欄,還是空的。'}],
  abs:[
    {x:'名牌還是擺了。那杯水沒有人動過。'},
    {x:'會議紀錄送來了一份。我國那一頁是空白的。'},
    {x:'輪到我國發言的時候,大家等了一分鐘,才接下去。',ok:f=>f.P.length>=3},
    {x:'他等到十點,把自己的茶喝完,然後把兩張椅子都推回去。',ok:f=>f.P.length===2}]};
const rdtOrd=n=>['零','一','二','三','四','五','六','七','八','九','十'][n]||String(n);
/* 用過的先不重複,輪完才重來 */
function rdtSay(k,f){const U=rdtS().U,u=U[k]=U[k]||[],L=RDT_T[k].map((z,i)=>({...z,i})).filter(z=>!z.ok||z.ok(f));let A=L.filter(z=>!u.includes(z.i));if(!A.length){U[k]=u.filter(i=>!L.some(z=>z.i===i));A=L}
  /* 有根據實際情況的先用 */const B=A.filter(z=>z.ok),f0=z=>typeof z.x==='function'?'rdt'+k+z.i:z.x,T=seenLess(B.length?B:A,f0),z=T[Math.floor(rh('rdt'+k,S.day+U[k].length)*T.length)];U[k].push(z.i);seenAdd(f0(z));return typeof z.x==='function'?z.x(f):z.x}
const rdtLang=P0=>{const s=[];for(const t of P0)if(!s.some(y=>afSame(y,t)))s.push(t);return s.length};
function rdtF(c,x){const s=rdtS(),L=s.L;return{P:c.P,g:c.g,me:c.me,x:x||c.h,n:c.n,l:L[L.length-1]||null,q:[...L].reverse().find(z=>z.id===c.g.id)||null,lang:rdtLang(c.P),w:!!c.w||c.g.k==='med',last:s.kept||[],ref:c.ref}}
/* ---------- 開會 ---------- */
function rdtBegin(P0){const s=rdtS(),me=P0.includes(S.player)&&!N_(S.player).ai?S.player:null;let i=RDT_SEAT.indexOf(s.h);let h=null;for(let k=1;k<=RDT_SEAT.length&&!h;k++){const t=RDT_SEAT[(i+k)%RDT_SEAT.length];if(P0.includes(t))h=t}
  s.last=S.day;s.h=h;s.n++;const c={n:s.n,P:P0,h,me,pers:{},used:0,g:null,mine:null};
  if(h===me)return rdtChoose(c);c.g=rdtPick(h,P0);if(!c.g)return;if(me)rdtAsk(c);else rdtEnd(c)}
/* 輪到玩家出題 */
function rdtChoose(c){const T=rdtTopics(c.P),pick=[...T.filter(g=>g.k==='med').slice(0,3),...T.filter(g=>g.k==='land').slice(0,4),...T.filter(g=>g.k==='arm')];if(!pick.length)return;const f=rdtF({...c,g:{k:'',id:''},w:pick.some(g=>g.k==='med')},c.P.find(p=>p!==c.me));
  const T2=pick.map(g=>{const A=c.P.filter(p=>p!==c.me).map(p=>rdtAtt({...c,g},p));return `・${rdtName(g)}:${A.map(a=>`${nm(a.x)}${a.yes?'傾向贊成':'傾向反對'}`).join('、')}`});
  ask(c.me,'會議桌:輪到我國出題',`${rdtSay('open',f)}\n\n出席:${rdtJ(c.P)}。這次由我國選題目。\n\n${T2.join('\n')}`,[...pick.map(g=>[rdtName(g),()=>{c.g=g;rdtAsk(c)}]),['這次不出席',()=>{c.abs=1;const Q=c.P.filter(p=>p!==c.me);c.h=Q[0];c.g=rdtPick(c.h,c.P)||pick[0];rdtEnd(c)}]],0)}
const rdtWhat=g=>g.k==='med'?`每個贊成的大國,讓交戰雙方的停戰意願 +${RDT.MED}(最多 +${RDT.MEDX}),維持一年。交戰的兩邊也派人來,但是不投票。`:g.k==='land'?`過半數贊成,就請${nm(g.c)}歸還${g.ps.slice(0,4).map(pname).join('、')}${g.ps.length>4?` 等 ${g.ps.length} 省`:''}。歸還的話,${afNm(g.t)}的加入意願 +${AF.GIVE};不肯還,其他和平的國家對${nm(g.c)}的加入意願 −${-RDT.REF},維持一年。`:`贊成的國家一年內把師減少 ${RDT.CUT*100}%,穩定度 +3%,維持一年。期限到了沒做到:穩定度 −${-RDT.BRKS*100}%,別國的加入意願 −${-RDT.BRK},維持三年。中途又和大國開戰就作廢。至少兩國贊成才成立。`;
const rdtSg=n=>n<0?`−${-n}`:n>0?`+${n}`:'0';
const rdtAttTxt=a=>`・${nm(a.x)}:${a.yes?'贊成':'反對'}(${rdtSg(a.tot)})— ${a.rows.map(z=>`${z[0]} ${rdtSg(z[1])}`).join('、')}`;
function rdtAsk(c,top){const me=c.me,g=c.g,own=g.k==='land'&&g.c===me,A=c.P.filter(p=>p!==me).map(p=>rdtAtt(c,p)),cost=RDT.PP[c.used];
  const intro=top||`${c.h===me?'':rdtSay('open',rdtF(c))+'\n\n'}${rdtSay(g.k,rdtF(c,c.h===me?c.P.find(p=>p!==me):c.h))}`;
  const no=A.filter(a=>!a.yes&&(g.k!=='land'||a.x!==me)).sort((a,b)=>b.tot-a.tot).slice(0,3),op=[];
  op.push([own?`歸還(${g.ps.length} 省)`:'贊成',()=>{c.mine=true;rdtEnd(c)}],[own?'不還':'反對',()=>{c.mine=false;rdtEnd(c)}]);
  if(cost!=null)for(const a of no)if((N_(me).pp||0)>=cost)op.push([`說服${nm(a.x)}(${cost} 點)`,()=>{N_(me).pp-=cost;c.used++;c.pers[a.x]=(c.pers[a.x]||0)+RDT.PER;const b=rdtAtt(c,a.x);rdtAsk(c,`${rdtSay(b.yes?'ok':'near',rdtF(c,a.x))}\n(${nm(a.x)}的態度 +${RDT.PER},${b.yes?'改成贊成':`還差 ${1-b.tot}`})`)}]);
  if(c.h!==me&&!c.used)op.push(['這次不出席',()=>{c.abs=1;rdtEnd(c)}]);
  const mine=g.k==='arm'?`\n我國贊成的話:現在 ${rdtDiv(me)} 師,一年內要降到 ${rdtGoal(rdtDiv(me))} 師。`:own?`\n我國歸還的話,馬上失去:${afLose(me,g.t)}。`:'';
  ask(me,`會議桌:${rdtName(g)}`,`${intro}\n\n出席:${rdtJ(c.P)}。這次由${c.h===me?'我國':nm(c.h)}出題${top?'':`,說話的是${nm(c.h===me?c.P.find(p=>p!==me):c.h)}的代表`}。\n${rdtWhat(g)}${mine}\n\n各國的態度(大於 0 贊成):\n${A.map(rdtAttTxt).join('\n')}${cost!=null&&no.length?`\n\n說服一次:態度 +${RDT.PER}。這場會議最多 ${RDT.PP.length} 次,已經用了 ${c.used} 次。我國有 ${Math.floor(N_(me).pp||0)} 點。`:''}`,op,1)}
const rdtGoal=n=>Math.max(1,Math.floor(n*(1-RDT.CUT)));
/* 電腦出題的國家也會說服別人(同樣的點數) */
function rdtAiPers(c){const H=N_(c.h);if(!H.ai)return;while(c.used<RDT.PP.length&&(H.pp||0)-RDT.PP[c.used]>=RDT.AIPP){const left=RDT.PP.length-c.used,A=c.P.filter(p=>p!==c.h&&p!==c.me).map(p=>rdtAtt(c,p)).filter(a=>!a.yes&&a.tot+RDT.PER*left>0).sort((a,b)=>b.tot-a.tot);if(!A.length||!rdtAtt(c,c.h).yes)return;H.pp-=RDT.PP[c.used];c.used++;c.pers[A[0].x]=(c.pers[A[0].x]||0)+RDT.PER}}
function rdtEnd(c){const s=rdtS(),g=c.g,me=c.me;if(!g)return;rdtAiPers(c);const V=c.P.filter(p=>!(p===me&&c.abs)),yes=V.filter(p=>p===me?c.mine===true:rdtAtt(c,p).yes),no=V.filter(p=>!yes.includes(p));let ok=false,m='';
  if(V.length<2)m=`只有${rdtJ(V)}出席,這次會議沒有開成。`;
  else if(g.k==='med'){ok=yes.length>0;if(ok){const v=Math.min(RDT.MEDX,RDT.MED*yes.length);s.med=s.med.filter(z=>z.e>S.day&&z.id!==g.id);s.med.push({id:g.id,A:g.A,B:g.B,v,e:S.day+365,n:yes.length});m=`${rdtJ(yes)}出面調停${nm(g.a)}和${nm(g.b)}的戰爭,雙方停戰意願 +${v},維持一年。`}else m=`沒有國家願意出面調停${nm(g.a)}和${nm(g.b)}的戰爭。`}
  else if(g.k==='land'){const O=V.filter(p=>p!==g.c),y=O.filter(p=>yes.includes(p)),give=yes.includes(g.c);
    if(y.length*2<=O.length&&!give)m=`${rdtName(g)}:贊成歸還的國家沒有過半,沒有結論。`;
    else if(give){const r=afHand(g.c,g.t);ok=r.ok;m=ok?`${nm(g.c)}在會議上同意,把 ${g.ps.length} 省還給${afNm(g.t)}。`:`${nm(g.c)}同意歸還,但是現在辦不到:${r.why}。`}
    else if(c.abs&&g.c===me)m='我國沒有出席,這塊地的事沒有結論。';
    else{c.ref=1;s.ref=s.ref.filter(z=>S.day-z[1]<365);s.ref.push([g.c,S.day]);m=`${nm(g.c)}不肯歸還${afNm(g.t)}的土地。其他和平的國家加入意願 −${-RDT.REF},維持一年。`}}
  else{ok=yes.length>=2;if(ok){const who={};for(const t of yes){who[t]=rdtDiv(t);addSpirit(N_(t),'rdt_arm',365)}s.arm={d:S.day,due:S.day+365,who};const d=dateOf(s.arm.due);m=`${rdtJ(yes)}約好一起裁軍:${d.y} 年 ${d.m} 月 ${d.d} 日以前,各自減少 ${RDT.CUT*100}% 的師${yes.includes(me)?`(我國要降到 ${rdtGoal(who[me])} 師以下)`:''}。穩定度 +3%。`}else m='願意一起裁軍的國家不到兩個,沒有結論。'}
  const rec={n:c.n,d:S.day,h:c.h,k:g.k,id:g.id,t:rdtName(g),yes,no,ok:ok?1:0,abs:c.abs?1:0,y:g.k==='med'?rdtYears(g):null};const f=rdtF(c);s.L.push(rec);if(s.L.length>60)s.L.shift();
  const v=V.length<2?'':`贊成:${yes.length?rdtJ(yes):'沒有'}。反對:${no.length?rdtJ(no):'沒有'}。`;
  if(me){const t=`${m}${v}`,x=rdtSay(c.abs?'abs':ok?'done':'fail',f);log(`會議桌:${t}`,'big');if(typeof chron==='function')chron(`會議桌:${m}`,'dip');if(typeof mailAdd==='function')mailAdd(me,`第 ${c.n} 次會議`,x,t);if(window.ltrShow)window.ltrShow(me,`第 ${c.n} 次會議`,`${x}\n\n(${t})`)}
  else log(`${rdtJ(c.P)}開會:${m}`,g.k==='med'&&ok&&(g.A.includes(S.player)||g.B.includes(S.player))?'big':'');refreshAll()}
/* ---------- 效果 ---------- */
function rdtPn(x,y){const s=S.rdt;if(!s||!rdtOn())return[];for(const z of s.med)if(z.e>S.day&&(z.A.includes(x)&&z.B.includes(y)||z.B.includes(x)&&z.A.includes(y)))return[[`${z.n} 個大國出面調停`,z.v]];return[]}
function rdtInv(t,f){const s=S.rdt;if(!s||!rdtOn())return[];const o=[];let r=null,b=null;
  for(const m of f.m){if(m===t)continue;if(!N_(t).war.length){const n=s.ref.filter(z=>z[0]===m&&S.day-z[1]<365).length;if(n&&(!r||n>r.n))r={m,n}}if(s.brk[m]!=null&&S.day-s.brk[m]<RDT.BRKD)b=m}
  if(r)o.push([`${nm(r.m)}在會議上不肯歸還土地`,Math.max(RDT.REFX,RDT.REF*r.n)]);if(b)o.push([`${nm(b)}答應過裁軍,沒有做到`,RDT.BRK]);return o}
/* 答應裁軍的期間,電腦不再訓練到超過目標 */
function rdtCap(N,n){const a=S.rdt&&S.rdt.arm;return rdtOn()&&!!a&&a.who[N.tag]!=null&&n+(N.train||[]).length>=rdtGoal(a.who[N.tag])}
function rdtCut(N,base){const n=rdtDiv(N.tag)-rdtGoal(base);if(n<=0)return;const k=Math.min(n,Math.max(1,Math.ceil(base*.02)));if(N.train&&N.train.some(t=>!t.paid))N.train=N.train.filter(t=>t.paid);
  const L=S.units.filter(u=>u.tag===N.tag&&!u.sea&&!u.cv&&u.type==='inf'&&u.og==null&&!u.vol&&!u.elite&&!disbandWhy(u)).sort((a,b)=>a.str-b.str||a.id-b.id).slice(0,k);if(L.length)disbandUnits(N,L)}
function rdtArmDay(s){const a=s.arm,d=dateOf(S.day);
  for(const t of Object.keys(a.who)){const N=N_(t);if(!N||!N.alive||afBig(N)){delete a.who[t];if(N&&N.alive){removeSpirit(N,'rdt_arm','又和大國開戰');if(t===S.player)log('我國又和大國開戰,裁軍的約定作廢。')}}else if(N.ai&&d.d===1)rdtCut(N,a.who[t])}
  const me=S.player;if(a.who[me]!=null&&!N_(me).ai&&!a.w&&a.due-S.day<=60){a.w=1;const g=rdtGoal(a.who[me]);if(rdtDiv(me)>g)log(`裁軍的約定還有 ${a.due-S.day} 天:我國現在 ${rdtDiv(me)} 師,要降到 ${g} 師以下。`,'warn')}
  if(S.day<a.due)return;s.kept=[];const bad=[];for(const t in a.who){if(rdtDiv(t)<=rdtGoal(a.who[t]))s.kept.push(t);else{bad.push(t);s.brk[t]=S.day;FX.stab(N_(t),RDT.BRKS)}}s.arm=null;
  const m=`裁軍的期限到了。${s.kept.length?`做到的:${rdtJ(s.kept)}。`:''}${bad.length?`沒做到的:${rdtJ(bad)}(穩定度 −${-RDT.BRKS*100}%,別國的加入意願 −${-RDT.BRK},三年)。`:''}`;if(s.kept.length||bad.length)log(m,s.kept.concat(bad).includes(me)?'big':'')}
function rdtDay(){if(!rdtOn())return;const s=S.rdt;if(s&&s.arm)rdtArmDay(s);if(s&&s.last!=null&&S.day-s.last<RDT.YEAR)return;if(S.day%7)return;const P0=rdtOpen();if(P0)rdtBegin(P0)}
{const o=window.step;window.step=function(){const r=o.apply(this,arguments);try{rdtDay()}catch(e){if(!window._rdtErr){window._rdtErr=1;console.error(e)}}return r}}
/* 調停中的戰爭,雙方離停戰還差幾分:用和談本來的分數,只是顯示。兩種條件、由哪一邊提,挑最接近談成的那一種。每天算一次。CAPT=oldmed 關閉 */
let _medC={};
function rdtNear(z){const k=z.id+'|'+S.day+'|'+S.seed;if(_medC.k===k)return _medC.v;const g=rdtWars().find(w=>w.id===z.id);let best=null;if(g)for(const[a,b]of[[g.a,g.b],[g.b,g.a]]){const J=pnJoint(a,b);pnJ(J,()=>{const bl=pnBlocks(a,b);for(const c of PN_AI){
    const X=t=>{const r=[...pnBase(t,t===b?a:b,{}),...pnTerms(t,t===b?a:b,bl,c)];return{m:t,rows:r,tot:pnSum(r)}},V=[X(b),...(J?pnNeed(J,bl,c).map(m=>pnAlly(J,m,bl,c)):[X(a)])],gap=V.reduce((s,v)=>s+Math.max(0,PN.OK-v.tot),0);if(!best||gap<best.gap)best={gap,c,V}}})}
  _medC={k,v:best};return best}
function rdtNearTxt(z){const n=rdtNear(z);if(!n)return '';const lo=n.V.filter(v=>v.tot<PN.OK),L=[...n.V].sort((p,q)=>p.tot-q.tot);
  return `調停進度:要同意的國家都滿 ${PN.OK} 分就會停戰。最接近的條件是「${PN_NAME[n.c].split(/[:：,,(（]/)[0]}」:${L.map(v=>`${nm(v.m)} ${v.tot} 分${v.tot<PN.OK?`(還差 ${PN.OK-v.tot})`:''}`).join('、')}。${lo.map(v=>{const w=v.rows.filter(r=>r[1]<0).sort((p,q)=>p[1]-q[1]).slice(0,2);return w.length?`拖住${nm(v.m)}的是:${w.map(r=>`${r[0]}(−${-r[1]})`).join('、')}。`:''}).join('')}調停的加分到 ${(d=>`${d.y}/${d.m}/${d.d}`)(dateOf(z.e))} 為止。`}
/* 外交頁:下一次、上一次、裁軍進度 */
function rdtHTML(){const s=S.rdt,me=S.player;if(!s||!s.n||!rdtOn())return '';const l=s.L[s.L.length-1],d=dateOf(s.last+RDT.YEAR),P0=rdtSeats(),E=x=>String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));let h='<h2>會議桌</h2>';
  h+=`<p class="small">${l?`上一次:${E(l.t)},${l.ok?'談成了':'沒有談成'}(贊成 ${E(l.yes.length?rdtJ(l.yes):'沒有')})。`:''}<span class="mut">下一次約 ${d.y}/${d.m}。${P0.length<2?'現在和平的大國不到兩個,可能開不成。':P0.includes(me)?`現在會出席:${E(rdtJ(P0))}。`:'我國不在出席名單(要是沒有戰爭的大國)。'}</span></p>`;
  if(window.CAPT!=='oldmed')for(const z of s.med)if(z.e>S.day){const t=rdtNearTxt(z);if(t)h+=`<p class="small">${E(t)}</p>`}
  if(s.arm&&s.arm.who[me]!=null){const g=rdtGoal(s.arm.who[me]),n=rdtDiv(me);h+=`<p class="small${n>g?'':' mut'}">裁軍的約定:現在 ${n} 師,${s.arm.due-S.day} 天內要降到 ${g} 師以下${n<=g?'(已經做到)':`(還要減 ${n-g} 師)`}。</p>`}return h}
Object.assign(window,{RDT,RDT_T,rdtOpen,rdtBegin,rdtAtt,rdtPn,rdtInv,rdtCap,rdtHTML,rdtDay,rdtEnd,rdtTopics,rdtSay,rdtF,rdtSeats,rdtPick,rdtAsk,rdtGoal,rdtNear,rdtNearTxt});
