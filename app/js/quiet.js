// 和平的日子(0.57):修一座橋、去看重建的城市、邀請以前的敵人來訪,以及戰爭結束滿一年、兩年的短信。設計:docs/待辦.md「和平的日子」。CAPT=noquiet 關閉
// 信是遊戲寫的,不是史料原文;只進信箱、不跳視窗。每局用種子隨機挑(用 rh,不動到戰局的隨機數),同一類輪完一遍才會重複
'use strict';
const QT_BPP=20,QT_BDAYS=60,QT_BSTAB=.01,QT_BLAST=365,QT_SPP=10,QT_GPP=25,QT_GDAYS=365,QT_GWT=1,QT_AI=150;
const QT={
  bridge:['工人在橋墩上刻了日期,沒有刻自己的名字。','橋通了。第一個過橋的是賣菜的,第二個是追上來跟他殺價的。','通車典禮說好十點開始。九點半,已經有人牽著腳踏車走過去了。','渡船的老闆今天休息。他說,他也想走一次看看。',
    '橋上原本要掛布條,風太大,後來改寫在黑板上。','有人問橋叫什麼名字。名字還沒有定,大家先叫它新橋。','工程隊留下兩塊木板。孩子們拿去做了翹翹板。','驗收的人來回走了三趟。他說前兩趟是工作,第三趟是想走。',
    '郵差今天提早兩個小時送完信。他在橋上坐了一會兒。','兩岸的學校今天第一次一起上體育課。'],
  bridgeY:['橋通了。第一個過橋的是賣菜的,他說等這天等了{n}年。','繞路繞了{n}年,今天不用了。有人還是照舊的路走,走到一半才想起來。'],
  see:['工廠的人帶我們去看新機器,站長堅持先看他的時鐘,說現在準了。','街上的新房子,窗戶都擦得很亮。有一扇還沒裝玻璃,他們也擦了窗框。','市場的人認出我們,多塞了兩顆蘋果。我們付了錢,她又塞了一顆。','學校請我們在黑板上寫一句話。旁邊已經有人先寫了今天的作業。',
    '路過的老人指著一排新房子,說那裡以前也是房子。','市長說工程做了九十天。旁邊的人說,那是工廠的部分。','新的路牌已經掛好了。帶路的人還是照以前的麵包店認路。','回程的車上,大家帶的都是同一種餅。車站旁邊只有那一家先開了。'],
  seeA:['貴國的人來看那座工廠。機器太吵,大家都用手比,還是聊了很久。','貴國送來的機器,工人取了名字。來看的人問為什麼叫這個,沒有人肯說。','我們準備了正式的歡迎詞。唸到一半停電了,後面是用聊的。','貴國的客人問,還缺什麼。廠長想了一下,說缺一個午休的鐘。',
    '客人走的時候,工廠的人送到門口。後來又送到車站。','導覽原本安排一個小時。有人拿出照片,就變成三個小時。','貴國的人在留言簿上寫了一整頁。我們的翻譯說,大部分是在講午餐。','參觀的路線上沒有那面舊牆。客人自己走過去,看了一會兒。'],
  guest:['客人比預定早到十分鐘。兩邊都假裝沒有發現,在門口站到了時間。','晚餐的座位排了三次。最後是廚房的人說,菜要涼了,大家就坐下了。','翻譯準備了很多難的詞。整個晚上用到最多的是「請用」。','客人帶來的禮物是一盒種子。說明書上寫,要三年才開花。',
    '合照拍了兩張。第一張沒有人笑,第二張是攝影師絆倒以後拍的。','客人問能不能去看學校。孩子們唱了歌,客人跟著打拍子,慢了半拍。','道別的時候沒有人提起下一次。客人的帽子忘在衣帽架上,我們寄了回去。'],
  /* 對方打進過我國:安靜的句子 */
  guestIn:['客人在火車上看了很久的窗外。他說,上次來的時候沒有時間看。','客人請司機在一座橋前面停車。他下去站了一會兒,回來時沒有說話。','客人帶了一份名單,上面是留在這裡沒有回去的人。我們說,會幫忙找。','晚餐很安靜。客人最後說,謝謝你們願意讓我們來。','客人準備了一篇講稿。到了會場,他只唸了第一句和最後一句。','客人帶來一把鑰匙,說是當年從這裡帶走的。他不記得是哪一扇門。'],
  /* 我國打進過對方 */
  guestOut:['客人說,出門前鄰居問他為什麼要去。他說,想看看另一邊。','客人收下我們的禮物,放在桌上看了一會兒,才說謝謝。','客人帶來一張他家鄉的照片,問我們有沒有人去過。有人點了頭,沒有說話。','客人問,當年寫給家裡的信,後來都寄到了嗎。我們說,大部分。','會議提早結束了。客人沒有馬上走,在院子裡多坐了一會兒。','客人說,他本來不打算來。我們說,我們本來也不確定要不要寫那封邀請。'],
  y1:['今天沒有什麼事要報告。寫下來,是因為以前很少有這樣的一天。','鐘錶店說,今年來修鬧鐘的人比修懷錶的多。','郵差問,今天有沒有急件。沒有。他說,那他慢慢騎。','去年的今天,大家都很晚才睡。今年九點就熄燈了,明天要上班。','今天整理抽屜,找到一張舊的配給證。我拿來當書籤。','報紙今天登了一則更正:昨天的天氣寫錯了。'],
  y2:['孩子問我,報紙以前為什麼每天都有地圖。','今天報紙的頭條是一隻走失的牛。晚報說,找到了。','收音機壞了三天才有人發現。以前不會這樣的。','軍裝外套改成了兩件小孩的外套。剩下一顆釦子,縫在我的帽子上。','隔壁搬來新的人家。他們問這裡以前是什麼樣子。我想了一下,說,比較吵。','今天的會議上有人打瞌睡。沒有人叫醒他。'],
};
const qtOn=()=>!!S.exp&&window.CAPT!=='noquiet'&&rbOn();
const qtS=()=>S.qt=S.qt||{u:{},n:0};
/* 以前的局看過的句子:記在瀏覽器裡(每句最近 5 局的種子),這一局還沒用過的句子裡,先挑以前最少看到的。同一局重新讀檔會得到同樣的結果。只影響玩家收到的文字。CAPT=oldseen 關閉 */
const SEEN_K='wf-seen';let _seen=null;
const seenMap=()=>{if(!_seen){try{_seen=JSON.parse(localStorage.getItem(SEEN_K)||'{}')||{}}catch(e){_seen={}}}return _seen};
const seenKey=x=>{let h=5381;const s=String(x);for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return h.toString(36)};
const seenN=x=>(seenMap()[seenKey(x)]||[]).filter(s=>s!==S.seed).length;
/* L 可以挑的;f 取出那一句的文字 */
function seenLess(L,f){if(L.length<2||window.CAPT==='oldseen')return L;const N=L.map(x=>seenN(f?f(x):x)),m=Math.min(...N);return L.filter((x,i)=>N[i]===m)}
function seenAdd(x){if(window.CAPT==='oldseen')return;const M=seenMap(),k=seenKey(x),o=M[k]=M[k]||[];if(o.includes(S.seed))return;o.push(S.seed);if(o.length>5)o.shift();try{localStorage.setItem(SEEN_K,JSON.stringify(M))}catch(e){}}
Object.assign(window,{seenLess,seenAdd});
function qtPick(k,L){const Q=qtS(),u=Q.u[k]=Q.u[k]||[];let A=L.filter(x=>!u.includes(x));if(!A.length){u.length=0;A=L}A=seenLess(A);const x=A[Math.floor(rh('qt',k,Q.n++)*A.length)];u.push(x);seenAdd(x);return x}
/* 進信箱、編年史,側邊提示一行,不暫停 */
function qtMail(t,h,x,w){if(!x)return;mailAdd(t,h,x,w);chron(`${h}:${x}`,'mail');if(window.ltrShow)window.ltrShow(t,h,`${h}:${x}`,true)}

// ---------- 修一座橋 ----------
Object.assign(SPIRITS,{qt_bridge:{n:'新修好的橋',d:'兩岸的人又能走過去了。再修好一座只會重新計算一年,不會加得更多。',m:{stab:QT_BSTAB}}});
const qtBOK=(tag,i)=>{const q=S.prov[i];return P[i].tag===tag&&q.capD!=null&&q.c===tag&&q.o===tag};
function qtBridges(N){if(!qtOn())return[];const L=[],D=new Set(N.decDone||[]);for(let i=0;i<NL;i++)if(qtBOK(N.tag,i)&&!D.has('qt_bridge:'+i))L.push(i);return L.sort((a,b)=>PV[b]-PV[a]||a-b).map(String)}
const qtBTxt=N=>N.qtb?`正在${pname(N.qtb.p)}修橋,還要 ${N.qtb.left} 天${N.war.length?'(交戰中暫停,和平後繼續)':''}`:'';
function qtBDone(N,p){addSpirit(N,'qt_bridge',QT_BLAST);if(N.tag!==S.player)return;log(`${pname(p)}的橋修好了。穩定度 +${Math.round(QT_BSTAB*100)}%,維持一年。`,'good');
  const y=Math.floor((S.day-S.prov[p].capD)/365),cn=['','','兩','三','四','五','六','七','八','九'][y];
  if(pname(p)==='南京')return qtMail(N.tag,'南京來信','橋修好了,今天通車。','南京的橋完工。');
  const x=cn&&rh('qty',qtS().n)<.4?QT.bridgeY:QT.bridge;qtMail(N.tag,`${pname(p)}來信`,qtPick(x===QT.bridge?'b':'by',x).replace('{n}',cn),`${pname(p)}的橋完工。`)}
function qtDay(){if(S.day<=2)S.invR=1;if(!qtOn())return;for(const N of Object.values(S.nations)){const w=N.qtb;if(!w||!N.alive||N.war.length)continue;
    if(!qtBOK(N.tag,w.p)){delete N.qtb;N.pp=(N.pp||0)+QT_BPP;const k='qt_bridge:'+w.p;N.decDone=(N.decDone||[]).filter(x=>x!==k);if(N.decDoneD)delete N.decDoneD[k];if(N.tag===S.player)log(`${pname(w.p)}已經不在我國手上,修橋取消,退回 ${QT_BPP} 政治點數。`,'warn')}
    else if(--w.left<=0){delete N.qtb;qtBDone(N,w.p);if(N.tag===S.player)refreshAll()}}
  qtNew();qtYear()}
/* 「去看重建的城市」「邀請以前的敵人來訪」「國事訪問」第一次可以用的時候,戰報提醒一次 */
function qtNew(){const N=N_(S.player);if(!N||!N.alive||N.war.length)return;S.qtN=S.qtN||{};for(const[id,L]of[['qt_see',qtSees],['qt_guest',qtGuests],['d8_visit',d8Hosts]]){if(S.qtN[id]!=null)continue;const D=DECISIONS[id];if(!D||!condOK(D.vis,N)||!condOK(D.avail,N))continue;const l=L(N);if(!l.length)continue;S.qtN[id]=S.day;const f=id==='qt_see'?qtSeeN:nm;
    log(`新的決議可以用了:「${D.n()}」(${l.slice(0,3).map(f).join('、')}${l.length>3?`等 ${l.length} ${id==='qt_see'?'處':'國'}`:''})。${id==='d8_visit'?'對方加入我國陣營的意願會提高':'每次會收到一封信'},在決議頁的外交分類。`,'big')}}
/* 戰爭結束(報紙號外那天)滿一年、兩年各一封,每場大戰只寄一次;那時又在打仗就不寄 */
function qtYear(){const E=S.epi,p=E&&E.P&&E.P[E.P.length-1];if(!p||N_(S.player).war.length)return;for(const k of [1,2])if(!(p.qy>=k)&&S.day>=p.d+365*k&&S.day<p.d+365*k+30){p.qy=k;qtMail(S.player,'一位市民來信',qtPick('y'+k,QT['y'+k]),`戰爭結束滿${k===1?'一':'兩'}年。`)}}

// ---------- 去看重建的城市 ----------
/* 對象:c:省份(國內,已經重建完成)、n:國家(我國援助過) */
const qtSeeN=k=>k[0]==='c'?pname(+k.slice(2)):nm(k.slice(2));
function qtSees(N){if(!qtOn())return[];const D=new Set(N.decDone||[]),L=[];
  for(const k of N.decDone||[])if(k.startsWith('rb_city:')){const p=+k.slice(8);if(rbCityOK(N.tag,p)&&!(N.rb&&N.rb.c&&N.rb.c.p===p))L.push('c:'+p)}
  for(const t in N.aidB||{})if(alive(t)&&t!==N.tag&&!atWar(N.tag,t)&&!N_(t).war.some(x=>allied(N.tag,x)))L.push('n:'+t);
  return L.filter(k=>!D.has('qt_see:'+k))}
function qtSee(k){return N=>{const t=k.slice(2),me=N.tag===S.player;if(k[0]==='c'){if(!me)return;const c=pname(+t);if(c==='南京')qtMail(N.tag,'南京來信','新的工廠已經開工了。我們去看了,也去獻了花。','我國派人去看重建好的南京。');else qtMail(N.tag,`${c}來信`,qtPick('s',QT.see),`我國派人去看重建好的${c}。`)}
  else{(N.visB=N.visB||{})[t]=S.day;if(me)qtMail(t,`${nm(t)}來信`,qtPick('sa',QT.seeA),`我國派人去看我們援助${nm(t)}重建的工廠。`)}}}

// ---------- 邀請以前的敵人來訪 ----------
const qtFought=(a,b)=>(S.warStart||{})[[a,b].sort().join('-')]!=null;
/* 還佔著我國本土(不含殖民地)的國家:不能邀請來訪 */function qtHolds(me,x){for(let i=0;i<NL;i++)if(P[i].tag===me&&(S.prov[i].c===x||S.prov[i].o===x)&&!colonial(me,i))return true;return false}
function qtGuests(N){if(!qtOn())return[];const D=new Set(N.decDone||[]);return Object.values(S.nations).filter(X=>X.alive&&X.tag!==N.tag&&qtFought(N.tag,X.tag)&&!X.war.some(x=>x===N.tag||allied(N.tag,x))&&!D.has('qt_guest:'+X.tag)&&!qtHolds(N.tag,X.tag)).sort((a,b)=>(b.major?1:0)-(a.major?1:0)).map(X=>X.tag)}
function qtGuest(t){return N=>{(N.oldB=N.oldB||{})[t]=S.day;S.wt=Math.max(0,S.wt-QT_GWT);if(N.tag!==S.player)return;
  const g=(a,b)=>{const G=N_(a).inv;return!!(G&&G[b]!=null)},old=!S.invR&&(postHurt(N.tag)||postHurt(t))/* 舊存檔沒有紀錄:本土被佔領過就用安靜的句子 */,L=g(t,N.tag)?['gi',QT.guestIn]:g(N.tag,t)||old?['go',QT.guestOut]:['g',QT.guest];qtMail(N.tag,'外交部來信',qtPick(L[0],L[1]),`我國邀請${nm(t)}的代表來訪。`)}}
const qtSame=(N,t)=>allied(N.tag,t)||N_(t).over===N.tag;

const qtVis=(L,t)=>({f:N=>qtOn()&&rbSeen(N)&&L(N).length>0,t});
Object.assign(DECISIONS,{
  qt_bridge:{n:t=>t?`修一座橋:${pname(+t)}`:'修一座橋',d:`挑一個曾被佔領的地方,把橋修好。${QT_BDAYS} 天完工,一次一座;途中再開戰就暫停,和平後接著做。穩定度的效果不會疊加,再修好一座只會重新計算一年。`,cat:'pol',cost:QT_BPP,once:true,open:true,tn:t=>pname(+t),tu:'處',
    vis:{f:N=>qtOn()&&rbSeen(N)&&(!!N.qtb||qtBridges(N).length>0),t:'沒有戰爭,而且有曾被佔領的本土省份'},avail:L_POST,targets:qtBridges,tok:N=>N.qtb?`${qtBTxt(N)}。一次只能修一座`:true,noT:'沒有其他曾被佔領、還沒修過橋的本土省份',note:(t,N)=>qtBTxt(N),
    fx:t=>[['fn',`${QT_BDAYS} 天後,穩定度 +${Math.round(QT_BSTAB*100)}%,維持一年(不疊加)`,N=>{N.qtb={p:+t,left:QT_BDAYS}}]],
    ai:N=>(N.pp||0)>=QT_AI&&!rbCities(N).length&&!hasSpirit(N,'qt_bridge')},
  qt_see:{n:t=>t?`去看重建的城市:${qtSeeN(t)}`:'去看重建的城市',d:'派人去看重建好的地方,會收到一封信。每個地方一次。',cat:'dip',cost:QT_SPP,once:true,open:true,tn:qtSeeN,tu:'處',
    vis:qtVis(qtSees,'沒有戰爭,而且完成過「重建城市」或「援助重建」'),avail:L_POST,targets:qtSees,note:(t,N)=>t&&t[0]==='n'&&qtSame(N,t.slice(2))?`${nm(t.slice(2))}已經和我國在一起,只會收到信`:'',
    fx:t=>[['fn',t&&t[0]==='n'?`收到一封信;${nm(t.slice(2))}加入我國陣營的意願 +${INV_W.vis}`:'收到一封信',qtSee(t)]],
    ai:(N,t)=>(N.pp||0)>=QT_AI&&t[0]==='n'&&!qtSame(N,t.slice(2))},
  qt_guest:{n:t=>t?`邀請以前的敵人來訪:${nm(t)}`:'邀請以前的敵人來訪',d:`請曾經交戰的國家派人來。我國沒有戰爭滿一年才能邀請,每國一次。還佔著我國本土的國家不能邀請。`,cat:'dip',cost:QT_GPP,once:true,open:true,
    vis:qtVis(qtGuests,'沒有戰爭,而且有以前交戰過的國家'),avail:{f:N=>{const d=postLastWar(N);return postOpen(N)&&d!=null&&S.day-d>=QT_GDAYS},t:`沒有任何戰爭滿 ${QT_GDAYS} 天`,v:L_POST.v},targets:qtGuests,note:(t,N)=>t&&qtSame(N,t)?`${nm(t)}已經和我國在一起,加入意願不會再有作用`:'',
    fx:t=>[['fn',`收到一封信;${t?nm(t):'對方'}加入我國陣營的意願 +${INV_W.old};世界緊張度 −${QT_GWT}`,qtGuest(t)]],
    ai:(N,t)=>(N.pp||0)>=QT_AI&&!qtSame(N,t)},
});
{const o=window.step;window.step=function(){const r=o.apply(this,arguments);try{qtDay()}catch(e){if(!window._qtErr){window._qtErr=1;console.error(e)}}return r}}
