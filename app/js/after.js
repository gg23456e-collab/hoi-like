// 之後該交給誰(戰後的世界第一塊):停戰半年後,附屬國和拿來的土地各派代表來談。還給他們、訂一個日期,或不談。所有國家同一條規則。設計:docs/待辦.md「戰後的世界」。CAPT=noafter 關閉
'use strict';
/* PEACE 停戰幾天後開始;GAP 兩位代表至少隔幾天;AGAIN 不談之後多久再來;WARN 到期前幾天提醒;STAB 開局就有的附屬國穩定度低於多少才來
   GIVE、KEPT、OTH 加入意願(還給他們、準時還、其他國家每次);BRK、BRKD 失約的意願與天數;NOM 不談時每月增加;EXT、BRI 延期與失約讓獨立運動(或抵抗)增加多少 */
const AF={PEACE:180,GAP:90,AGAIN:365,WARN:30,STAB:.5,GIVE:20,KEPT:15,OTH:3,OTHX:15,BRK:-15,BRKD:1095,NOM:.02,EXTS:-.03,EXT:.25,BRKS:-.05,BRI:.5};
const afOn=()=>!!S.exp&&!(typeof window!=='undefined'&&window.CAPT==='noafter');
Object.assign(SPIRITS,{af_give:{n:'把鑰匙還回去',d:'辦公室清空了。門牌留給下一個人自己寫。',m:{stab:.02}}});
const afS=N=>N.af=N.af||{last:null,v:{}};
const afP=(me,t)=>{const N=N_(me);return N&&N.af&&N.af.v[t]||null};
const afSub=(me,t)=>alive(t)&&N_(t).over===me;
/* 我國手上屬於對方的土地(同一個國家的不同政府、中國各勢力之間不算;東北對中國各勢力是收復的本土,滿洲國不派代表來要) */
const afCn=(me,t)=>CHN_SET.has(me)&&(CHN_SET.has(t)||t==='MAN');
function afLand(me,t){return afCn(me,t)||OCC_SAME[t]===me?[]:retList(me,t)}
/* 談得成的對象:附屬國,或有土地在我國手上的國家;已經滅亡的要連首都都在我國手上才能復國 */
function afCan(me,t){return t!==me&&(afSub(me,t)||(alive(t)?afLand(me,t).length>0:afLand(me,t).length>0&&retDead(me).includes(t)))}
function afList(me){const L=Object.values(S.nations).filter(X=>X.alive&&afCan(me,X.tag)).map(X=>X.tag);for(const t of retDead(me))if(!L.includes(t)&&afCan(me,t))L.push(t);return L}
/* 現在能不能真的交出去 */
function afWhy(me,t){if(S.conf)return '和平會議還沒結束';return afSub(me,t)?'':retWhy(me,t)}
const afBig=N=>N.war.some(e=>N_(e)&&N_(e).major);
function afFought(N){for(const k in S.warStart||{}){const p=k.split('-');if(p.includes(N.tag)){const x=N_(p[0]===N.tag?p[1]:p[0]);if(x&&x.major)return true}}return false}
function afOpen(N){if(!afOn()||!N.alive||N.over||N.war.length||S.conf||!afFought(N))return false;const d=postLastWar(N);return d!=null&&S.day-d>=AF.PEACE}
/* 有多不穩:獨立運動、抵抗、穩定度 */
function afUnrest(me,t){if(afSub(me,t)){const X=N_(t);return Math.max(X.indep||0,.6-(X.stab||0),0)}const L=afLand(me,t).filter(occupiedForeign);return L.length?L.reduce((a,i)=>a+(S.resist&&S.resist[i]||0),0)/L.length:0}
/* 誰會自己來:開局就有的附屬國,不穩定或已經在鬧獨立才來;不談過一次的隔一年再來一次 */
function afComes(me,t){const v=afP(me,t);if(v){if(v.k!=='no'&&v.k!=='part'||v.n>=2||S.day-v.d<AF.AGAIN)return false}
  if(afSub(me,t)){const X=N_(t);if(X.overD==null&&!(X.stab<AF.STAB||X.indep>0))return false}return !afWhy(me,t)}
const afFac=(me,t)=>{let c=0,m=0;for(const i of afLand(me,t)){c+=S.prov[i].civ||0;m+=S.prov[i].mil||0}if(afSub(me,t))m+=tribF(N_(t));return{c,m}};
/* ---------- 獨立運動與抵抗 ---------- */
/* 約定期間不增加;不談時每月增加(穩定的附屬國也不會退回去) */
function afIndep(X,was,next){const v=X.over&&afOn()?afP(X.over,X.tag):null;if(!v)return next;return v.k==='due'?Math.min(was,next):v.k==='no'?Math.min(1,Math.max(next,was+AF.NOM)):next}
function afGrow(c,core){const v=afOn()?afP(c,retTo(core)||core):null;return v&&(v.k==='due'||v.k==='part'&&S.day-v.d<AF.AGAIN)?0:1}
function afBump(me,t,x){if(afSub(me,t)){const X=N_(t);X.indep=Math.min(1,(X.indep||0)+x)}const R=resArr();for(const i of afLand(me,t))if(occupiedForeign(i))R[i]=Math.min(1,(R[i]||0)+x)}
/* ---------- 加入意願 ---------- */
/* 不談的地方如果沒有獨立運動也沒有抵抗,代價改成別國的看法:不談的期間,其他和平國家每處 −OTH */
const afQuiet=(me,t)=>!afSub(me,t)&&!afLand(me,t).some(occupiedForeign);
const afHeld=(N,t)=>{let n=0;const V=N.af&&N.af.v||{};for(const k in V)if(V[k].k==='no'&&k!==t&&afCan(N.tag,k)&&afQuiet(N.tag,k))n++;return n};
function afInv(t,f){if(!afOn())return[];const o=[];let g=null,k=null,b=null,h=null;
  for(const m of f.m){const N=N_(m);if(!N||!N.af||m===t)continue;const a=N.af;if(a.b&&a.b[t]&&(!g||a.b[t]>g.v))g={m,v:a.b[t]};if(a.c&&!N_(t).war.length&&(!k||a.c>k.n))k={m,n:a.c-(a.b&&a.b[t]?1:0)};if(a.brk!=null&&S.day-a.brk<AF.BRKD)b=m;if(!N_(t).war.length){const n=afHeld(N,t);if(n&&(!h||n>h.n))h={m,n}}}
  if(g)o.push([`${nm(g.m)}${g.v===AF.GIVE?'把該還的還給了它':'照約定的日期還給了它'}`,g.v]);if(k&&k.n>0)o.push([`${nm(k.m)}把別人的地方還了回去(${k.n} 次)`,Math.min(AF.OTHX,k.n*AF.OTH)]);if(h)o.push([`${nm(h.m)}不願意談拿來的土地(${h.n} 處)`,-Math.min(AF.OTHX,h.n*AF.OTH)]);if(b)o.push([`${nm(b)}答應過歸還,沒有做到`,AF.BRK]);return o}
/* ---------- 台詞(遊戲寫的,不是史料原文)---------- */
const AF_LANG=[['GER','AUS','SWI'],['ENG','USA','CAN','AST','NZL'],['CHI','PRC','MAN'],['SPA','NSP','ARG','MEX']];
const afSame=(a,b)=>AF_LANG.some(L=>L.includes(a)&&L.includes(b));
const afTroop=(me,t)=>S.units.some(u=>u.tag===me&&!u.sea&&(P[u.p].tag===t));
const AF_T={
  first:[{x:'代表坐下以後,先把帽子放在桌上。「我們不是來抱怨的,」他說,「只是想問,學校明年要印課本,國名那一欄要寫什麼。」',ok:(a,t)=>afSub(a,t)||!alive(t)},
    {x:'「你們的士兵很有禮貌,」他說,「我的孩子已經會用你們的話說早安了。我來,是因為他還不太會用我們的話說。」',ok:(a,t)=>afTroop(a,t)&&!afSame(a,t)},
    {x:'他帶了一張舊地圖來,折線都快斷了。「不急,」他說,「我只是想知道,新的什麼時候可以印。」'},
    {x:'代表準備了一份很長的講稿。他看了看時鐘,把講稿收起來,說:「其實只有一件事。」'},
    {x:'「我們那裡的郵局問,」他說,「郵票上可不可以換一張圖。他們沒有說要換成什麼。」'},
    {x:'他說路上有人攔住他的車,問他是不是要去談那件事。他說是。那個人就把路讓開了。'}],
  /* 沒有打過仗就併進來的(例如德奧合併) */
  calm:['「那年沒有人開槍,」他說,「所以也沒有人問過我們第二次。」',{x:'「合併那天學校放假一天,」他說,「孩子們問,分開的話會不會也放假。」',ok:(a,t)=>!alive(t)},'他說這次來,是想把當年沒有談的那部分,談一談。'],
  again:['「我說過我會再來,」他說。這次他沒有把帽子放下。','他坐在去年的那張椅子上。講稿也是去年的,只改了日期。','「路上比去年快,」他說,「大概是因為我走過了。」'],
  give:['他站起來,又坐下。他說,他準備了三頁反駁的話,現在不知道該收在哪裡。','他問了兩次,確定自己沒有聽錯。然後他借了電話。','他把帽子戴反了才走出去。沒有人提醒他。','交接的那天,有人把鑰匙一把一把試過,每一扇門都打得開。'],
  date:['他把日期抄了兩遍,一張放進公事包,一張放進胸前的口袋。','他請我們把日期再唸一次。不是沒有聽清楚,他說,是想再聽一次。','他算了一下,那年他的孩子剛好上學。'],
  no:['他把帽子戴回去。「那我明年再來,」他說,「路我已經認得了。」','他把水喝完,杯子放得很輕。外面等他的人沒有問結果。','他說謝謝我們的時間。文件留在桌上,他說我們也許會想再看看。'],
  noend:['他把文件收了回去,一張也沒有留下。','他沒有說下次。'],
  due:['他沒有帶公事包,只帶了那張抄著日期的紙。','他早到了一個小時,坐在走廊上。那張紙的邊角已經磨圓了。','「今天就是那一天,」他說。他好像怕我們忘了。'],
  kept:['他把那張紙留在桌上。「用不到了,」他說。','他跟每個人都握了手,連門口的警衛也握了。','聽說他回去的那天,有人從早上就在等,帶了椅子。'],
  ext:['他在那張紙上劃掉舊的日期,寫上新的。字寫得比上次小。','「一年,」他重複了一遍。這次他沒有抄兩份。'],
  brk:['他把那張紙折好,放回口袋。「我會留著,」他說。','他沒有問為什麼。走到門口,他才問,這張紙還給我們好,還是他留著好。'],
};
/* 對方的土地是不是沒有打過仗就拿來的:附屬國不算,對方投降過或和我國打過也不算 */
const afCalm=(me,t)=>!afSub(me,t)&&!(S.warStart&&S.warStart[[me,t].sort().join('-')]!=null)&&!(S.caps||[]).some(c=>c.t===t);
/* 同一類輪完才重來 */
function afSay(k,a,t){const U=S.afU=S.afU||{},u=U[k]=U[k]||[],L=AF_T[k].map((x,i)=>typeof x==='string'?{x,i}:{x:x.x,i,ok:x.ok}).filter(x=>!x.ok||x.ok(a,t));let A=L.filter(x=>!u.includes(x.i));if(!A.length){u.length=0;A=L}A=seenLess(A,z=>z.x);const x=A[Math.floor(rh('af'+k,S.day+u.length)*A.length)];u.push(x.i);seenAdd(x.x);return x.x}
const afNm=t=>alive(t)?nm(t):(NATION_DEF[t]||[t])[0];
/* ---------- 四種結果 ---------- */
function afRec(me,t,k){(S.afL=S.afL||[]).push([S.day,me,t,k]);if(S.afL.length>200)S.afL.shift()}
function afTell(me,t,sayK,m){if(me===S.player){log(m,'big');if(typeof chron==='function')chron(m,'dip');const x=afSay(sayK,me,t);if(typeof mailAdd==='function')mailAdd(me,`${afNm(t)}的代表`,x,m);if(window.ltrShow)window.ltrShow(me,`${afNm(t)}的代表`,`${x}\n\n(${m})`)}else if(t===S.player)notify(`${nm(me)}的答覆`,m);else log(m)}
/* 真的交出去:附屬國恢復主權、留在原本的陣營;土地全部歸還 */
function afHand(me,t,kept){const w=afWhy(me,t);if(w)return{ok:false,why:w};const N=N_(me),A=afS(N),sub=afSub(me,t),L=afLand(me,t),name=afNm(t);
  if(sub){const X=N_(t);X.over=null;X.overD=null;X.trib=0;X.indep=0;X.stab=Math.max(X.stab||0,.5);X._m=null;tribGov(X)}
  if(L.length){const r=retLand(me,t,L);if(!r.ok&&!sub)return r}
  (A.b=A.b||{})[t]=kept?AF.KEPT:AF.GIVE;A.c=(A.c||0)+1;delete A.v[t];
  if(!kept)addSpirit(N,'af_give',365);afRec(me,t,kept?'kept':'give');
  afTell(me,t,kept?'kept':'give',`${nm(me)}${kept?'照約定的日期,':''}${sub?`讓${name}恢復主權${L.length?`,並歸還 ${L.length} 省`:''}`:`把 ${L.length} 省還給${name}`}。`);
  S.dirtyMap=true;refreshAll();return{ok:true}}
function afDate(me,t,y){const A=afS(N_(me)),v=A.v[t]||{n:0};A.v[t]={k:'due',n:v.n,d:S.day,s:S.day,due:S.day+365*y,y};afRec(me,t,'date');const d=dateOf(S.day+365*y);
  afTell(me,t,'date',`${nm(me)}和${afNm(t)}約定,${d.y} 年 ${d.m} 月 ${d.d} 日以前${afSub(me,t)?'讓它恢復主權':'把土地還給它'}。`)}
function afNo(me,t){const A=afS(N_(me)),v=A.v[t]||{n:0};A.v[t]={k:'no',n:v.n+1,d:S.day,brk:v.brk};afRec(me,t,'no');afTell(me,t,v.n+1>=2?'noend':'no',`${nm(me)}不願意談${afNm(t)}之後的事。`)}
/* 只還一部分:只有還存在的國家、而且不只一省時;剩下的一年後再談,期間抵抗不增加 */
const afPartOK=(me,t)=>alive(t)&&!afSub(me,t)&&!!window.showRet&&afLand(me,t).length>1;
function afPart(me,t){const A=afS(N_(me)),v=A.v[t]||{n:0};if(!afCan(me,t)){/* 全部勾了:和「還給他們」一樣算 */(A.b=A.b||{})[t]=AF.GIVE;A.c=(A.c||0)+1;delete A.v[t];addSpirit(N_(me),'af_give',365);afRec(me,t,'give');afTell(me,t,'give',`${nm(me)}把土地全部還給${afNm(t)}。`);return}
  /* 說好一年後再來,就一定會再來一次 */A.v[t]={k:'part',n:Math.min(1,v.n),d:S.day,brk:v.brk};afRec(me,t,'part')}
function afExt(me,t){const N=N_(me),v=afP(me,t);v.ext=1;v.due+=365;v.w=0;FX.stab(N,AF.EXTS);afBump(me,t,AF.EXT);afRec(me,t,'ext');afTell(me,t,'ext',`${nm(me)}把歸還${afNm(t)}的日期延後一年。`)}
function afBreak(me,t){const N=N_(me),A=afS(N);A.v[t]={k:'no',n:2,d:S.day,brk:1};A.brk=S.day;FX.stab(N,AF.BRKS);afBump(me,t,AF.BRI);afRec(me,t,'brk');afTell(me,t,'brk',`${nm(me)}答應過${afNm(t)}的日期到了,沒有歸還。`)}
/* ---------- 電腦怎麼選 ---------- */
/* 留著的好處:那裡的工廠占我國多少(附屬國另外算跟著參戰的師)。放手的理由:不穩、要派去守的兵、自己的意識形態 */
function afWeigh(me,t){const N=N_(me),f=afFac(me,t),all=Math.max(1,(N.cCiv||0)+(N.cMil||0)),sub=afSub(me,t);let my=0,gd=0,th=0;const pr=new Set(afLand(me,t));
  for(const u of S.units){if(u.sea)continue;if(u.tag===me){my++;if(pr.has(u.p)&&u.og!=null||sub&&S.prov[u.p].c===t)gd++}else if(sub&&u.tag===t)th++}
  const keep=3*(f.c+f.m)/all+(sub?Math.min(.3,.5*th/Math.max(1,my)):0);
  const go=.05+.5*afUnrest(me,t)+.5*gd/Math.max(1,my)+(N.ideo==='dem'?.15:N.ideo==='fas'?-.05:0);
  return{keep:keep*(.8+.4*rh('afw'+me+t,S.day)),go:Math.max(0,go)}}
function afAi(me,t){const w=afWeigh(me,t);if(w.go>=w.keep)return afHand(me,t);if(w.go>=w.keep*.5)return afDate(me,t,w.go>=w.keep*.8?1:w.go>=w.keep*.65?2:3);afNo(me,t)}
function afAiDue(me,t){const w=afWeigh(me,t),v=afP(me,t);if(!v.ext&&w.keep>w.go+.1)return afExt(me,t);if(v.ext&&w.keep>w.go+.25)return afBreak(me,t);afHand(me,t,true)}
/* ---------- 視窗 ---------- */
const afBill=(me,t)=>{const f=afFac(me,t),s=typeof billAfter==='function'?billAfter(N_(me),f.c,f.m):'';return s?'\n  '+s+'。':''};
function afLose(me,t){const f=afFac(me,t),sub=afSub(me,t),L=afLand(me,t),o=[];if(L.length)o.push(`${L.slice(0,4).map(pname).join('、')}${L.length>4?` 等 ${L.length} 省`:''}`);if(f.c)o.push(`民用工廠 ${f.c}`);if(f.m)o.push(`軍工廠 ${f.m}`);
  if(sub){const D=S.units.filter(u=>u.tag===t).length;o.push(`它的 ${D} 個師不再跟著我國參戰`)}return o.join('、')||'沒有工廠'}
const afRise=(me,t,x)=>afSub(me,t)?`獨立運動 +${Math.round(x*100)}%`:afLand(me,t).some(occupiedForeign)?`那裡的抵抗 +${Math.round(x*100)}%`:'';
const afJ=(...L)=>L.filter(Boolean).join('、');
function afAsk(me,t,own){const v=afP(me,t),n=v?v.n:0,brk=v&&v.brk,N=N_(me),name=afNm(t),sub=afSub(me,t),op=[['還給他們',()=>{const r=afHand(me,t);if(!r.ok)toast(`現在不能歸還:${r.why}。`,'warn')}]];
  if(!brk)for(const y of[1,2,3])op.push([`${['','一','兩','三'][y]}年後還`,()=>afDate(me,t,y)]);const pt=me===S.player&&afPartOK(me,t);if(pt)op.push(['只還一部分',()=>{window.showRet(t,{n:`他一年後再來談剩下的。這段期間,那裡的抵抗不會增加。`,ok:()=>afPart(me,t),no:()=>afAsk(me,t,own)})}]);
  op.push(own?['先不談',()=>{}]:['不談',()=>afNo(me,t)]);
  const T=[`・還給他們:${sub?'它恢復主權'+(N.fac?',留在我國的陣營':''):!alive(t)?`${name}復國${N.fac?',加入我國的陣營':''}`:'土地全部歸還'}。馬上失去:${afLose(me,t)}。${name}的加入意願 +${AF.GIVE},其他和平的國家 +${AF.OTH}(最多 +${AF.OTHX}),我國穩定度 +2%,維持一年。${afBill(me,t)}`];
  if(!brk)T.push(`・訂一個日期:期間工廠和資源照舊,${sub?'獨立運動':'抵抗'}不會增加。準時還,${name}的加入意願 +${AF.KEPT},其他和平的國家 +${AF.OTH}。\n  到期不還:可以延一次、一年(${afJ(`穩定度 −${-AF.EXTS*100}%`,afRise(me,t,AF.EXT))});反悔的話,${afJ(`穩定度 −${-AF.BRKS*100}%`,`所有國家的加入意願 −${-AF.BRK}(三年)`,afRise(me,t,AF.BRI))}。又和大國開戰時,日期會暫停。`);
  if(pt)T.push(`・只還一部分:自己挑要還哪些省。${name}的加入意願只加「歸還土地」的 +${INV_W.ret},沒有其他好處。他一年後再來談剩下的,這段期間那裡的抵抗不會增加。`);
  if(!own)T.push(`・不談:${afRise(me,t,AF.NOM)?afRise(me,t,AF.NOM).replace(' +',' 每月 +'):`那裡沒有抵抗運動,但不談的期間,其他和平的國家加入意願 −${AF.OTH}`}。${n?'他不會再來,之後要談,可以到外交頁找他。':'一年後他會再來一次。'}`);
  const say=own?`我國請${name}的代表來一趟。`:afSay(n?'again':afCalm(me,t)?'calm':'first',me,t);
  ask(me,`${name}的代表`,`${say}\n\n${T.join('\n')}`,op,op.length-1)}
function afAskDue(me,t){const v=afP(me,t),name=afNm(t),op=[['照約定還',()=>{const r=afHand(me,t,true);if(!r.ok)toast(`現在不能歸還:${r.why}。`,'warn')}]];if(!v.ext)op.push(['延後一年',()=>afExt(me,t)]);op.push(['不還了',()=>afBreak(me,t)]);
  ask(me,`約定的日子:${name}`,`${afSay('due',me,t)}\n\n・照約定還:失去${afLose(me,t)}。${name}的加入意願 +${AF.KEPT},其他和平的國家 +${AF.OTH}。${afBill(me,t)}${v.ext?'':`\n・延後一年:${afJ(`穩定度 −${-AF.EXTS*100}%`,afRise(me,t,AF.EXT))}。只能延一次。`}\n・不還了:${afJ(`穩定度 −${-AF.BRKS*100}%`,`所有國家的加入意願 −${-AF.BRK}(三年)`,afRise(me,t,AF.BRI))}。`,op,0)}
/* 外交頁:約定的狀態與「談之後的事」按鈕 */
function afHTML(t){const me=S.player;if(!me||!afOn()||N_(me).over||!afCan(me,t))return '';const v=afP(me,t),w=afWhy(me,t)||(afBig(N_(me))?'正在和大國交戰':''),d=v&&v.k==='due'?dateOf(v.due):null;
  const s=d?`約定 ${d.y}/${d.m}/${d.d} 以前歸還(還有 ${Math.max(0,v.due-S.day)} 天${afBig(N_(me))?',交戰中暫停':''})。`:v&&v.k==='part'?'上次先還了一部分。':v?`${v.brk?'答應過歸還,沒有做到。':'上次沒有談成。'}${afSub(me,t)?`獨立運動每月 +${AF.NOM*100}%。`:afLand(me,t).some(occupiedForeign)?`抵抗每月 +${AF.NOM*100}%。`:`其他和平的國家加入意願 −${AF.OTH}。`}`:'';
  return `<div class="row small"><span class="grow">之後的事:${s||'還沒有談過。'}</span><button class="sm" data-act="aftalk" data-k="${t}"${w?` disabled title="${w}"`:` title="${d?'可以提早歸還':'還給他們,或訂一個日期'}"`}>${d?'提早歸還':'談之後的事'}</button></div>`}
function afTalk(t){const me=S.player;if(!afCan(me,t)||afWhy(me,t))return;const v=afP(me,t);if(v&&v.k==='due')return ask(me,`提早歸還:${afNm(t)}`,`失去:${afLose(me,t)}。\n${afNm(t)}的加入意願 +${AF.KEPT},其他和平的國家 +${AF.OTH}。${afBill(me,t)}`,[['現在就還',()=>afHand(me,t,true)],['再等等',()=>{}]],1);afAsk(me,t,true)}
/* ---------- 每天 ---------- */
function afDay(){if(!afOn())return;const m1=dateOf(S.day).d===1;
  for(const N of Object.values(S.nations)){if(!N.alive)continue;const me=N.tag,A=N.af;
    if(A)for(const t in A.v){const v=A.v[t];
      if(!afCan(me,t)){/* 已經不在我國手上:自己先還清的算守約 */if(v.k==='due'&&alive(t)&&N.retB&&N.retB[t]>=v.s){(A.b=A.b||{})[t]=AF.KEPT;A.c=(A.c||0)+1;afRec(me,t,'kept')}delete A.v[t];continue}
      if(v.k==='no'){if(m1){const R=resArr();for(const i of afLand(me,t))if(occupiedForeign(i))R[i]=Math.min(1,(R[i]||0)+AF.NOM)}continue}
      if(v.k==='part')continue;
      if(alive(t)&&atWar(me,t)){delete A.v[t];continue}
      if(afBig(N)||afWhy(me,t)){v.due++;continue}
      if(me===S.player&&!v.w&&v.due-S.day<=AF.WARN&&v.due>S.day){v.w=1;log(`答應歸還${afNm(t)}的日子,還有 ${v.due-S.day} 天。`,'warn')}
      if(S.day>=v.due){if(N.ai)afAiDue(me,t);else if(v.q!==S.day&&!(v.q!=null&&S.day-v.q<7)){v.q=S.day;afAskDue(me,t)}}}
    if(!afOpen(N)||A&&A.last!=null&&S.day-A.last<AF.GAP)continue;
    const L=afList(me).filter(t=>afComes(me,t));if(!L.length)continue;L.sort((a,b)=>afUnrest(me,b)-afUnrest(me,a)||(a<b?-1:1));afS(N).last=S.day;
    if(N.ai)afAi(me,L[0]);else afAsk(me,L[0])}}
{const o=window.step;window.step=function(){const r=o.apply(this,arguments);try{afDay()}catch(e){if(!window._afErr){window._afErr=1;console.error(e)}}return r}}
Object.assign(window,{afDay,afCan,afList,afHand,afDate,afNo,afExt,afBreak,afWeigh,afHTML,afTalk,afInv,afIndep,afGrow});
