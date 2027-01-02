// 台詞(0.48.3):將軍打下名城時的一句話、和談使者的開場白。只有文字,不影響任何規則;只對玩家顯示
// 將軍的話是照人物個性寫的,不是史實語錄。{城} 由遊戲填入。日本打下南京時不放句子
// 情況:base 平常、loss 損失很大、cap 敵國首都、own 收復本國、abroad 在國外、desert、jungle(叢林山地)、winter、siege 打了很久、fast 很快攻下、empty 沒有守軍、cn 調到中國的將領
const GQ={
  'GER:埃爾溫·隆美爾':[['desert','這裡什麼都沒有,所以什麼都藏不住。包括我們。'],['loss','我走得太快了。這句話,請不要寫進報告。'],['base','{城}到了。補給車呢?……那就先等它追上來。']],
  'GER:埃里希·馮·曼施坦因':[['loss','我要求過後撤。地圖可以等,師不能。'],['cap','首都拿下了。敵人的軍隊呢?先告訴我軍隊在哪裡。'],['base','打下{城}不難。難的是讓柏林相信,有時候該退一步。']],
  'GER:海因茨·古德里安':[['fast','不要停下來數俘虜。天黑之前還有路可以走。'],['base','地圖上這一格,我們原本預計走兩個星期。']],
  'GER:瓦爾特·莫德爾':[['winter','把爐子和彈藥一起送上來。先送哪個,你們自己知道。'],['base','先別慶祝。告訴我,{城}要怎麼守。']],
  'ENG:伯納德·蒙哥馬利':[['desert','沙子會跑,計畫不會。照計畫來。'],['loss','數字比我答應的多。這件事,我會自己跟士兵說。'],['base','我說過,準備好了再打。現在各位知道為什麼了。']],
  'ENG:威廉·斯利姆':[['jungle','地圖說這裡沒有路。地圖說得對,我們還是來了。'],['base','功勞是走路來的那些人的。我是坐車來的。']],
  'FRA:夏爾·戴高樂':[['own','法國一直在這裡。今天只是把門打開。'],['loss','把他們的名字刻在牆上。這面牆還在,就是因為他們。'],['base','請把旗子掛高一點,讓遠處的人也看得見。']],
  'FRA:阿方斯·朱安':[['cap','首都到了。讓走在最前面的那個營先進城。'],['base','他們守著大路。所以我們從山上來。']],
  'SOV:格奧爾基·朱可夫':[['winter','他們在等春天。我們沒有等。'],['loss','代價我知道。數字送到我這裡就好。'],['base','{城}已經拿下。預備隊不要停,繼續往前。']],
  'SOV:康斯坦丁·羅科索夫斯基':[['cap','門口站崗的,找最年輕的那幾個。這一天,他們會記得最久。'],['base','把名單送來。我要先看我們少了哪些人。']],
  'SOV:瓦西里·崔可夫':[['loss','昨天這棟樓換了三次主人。今天不換了。'],['base','一條街、一層樓,最後才是一座城。']],
  'ITA:喬瓦尼·梅塞':[['desert','水先給傷兵。勝利可以等一下再喝。'],['base','給士兵熱湯。他們今天做到的,比裝備該做到的多。']],
  'ITA:魯道夫·格拉齊亞尼':[['empty','城裡沒有人?那我們……再偵察一次。'],['base','我本來想再等一個月的。']],
  'USA:喬治·巴頓':[['cap','通知他們的政府,門不用鎖了,我們已經進來了。'],['loss','我知道花了多少。所以更不能停在這裡。'],['base','誰說要休息?下一座城叫什麼名字?']],
  'USA:奧馬爾·布萊德雷':[['loss','每個數字後面都有一個地址。信,我來寫。'],['base','先讓步兵睡一覺。{城}明天還會在這裡。']],
  '*:約瑟夫·史迪威':[['cn','好,打下來了。現在誰去跟委員長報告?'],['base','走了這麼遠,鞋子比我先投降。']],
  'JAP:山下奉文':[['jungle','他們說叢林走不過去。我們騎腳踏車過來的。'],['loss','彈藥快用完了。這件事,先不要讓對面知道。'],['base','把軍紀的命令再唸一遍。唸到每個人都聽見為止。']],
  'JAP:今村均':[['cap','這裡以後還要住人。請各位記得這一點。'],['base','先讓市場開門。城裡的人明天還要吃飯。']],
  'CHI:孫立人':[['own','地圖上這個名字,終於可以改回來了。'],['abroad','離家這麼遠,更不能讓人家說我們打得不好。'],['base','告訴後面的人,路通了,可以過來了。']],
  'CHI:薛岳':[['siege','引他們進來,關上門,再慢慢收。花的時間,都算在裡面了。'],['base','他們退得很整齊。小心,別追進別人的口袋。']],
  'CHI:張自忠':[['loss','我還站在這裡,是因為前面的人沒有退。'],['base','能站在{城}的人,都替沒走到的人多站一會兒。']],
  '*:李宗仁':[['own','老百姓回來得比我們還快。這座城,還活著。'],['base','外面說我們是雜牌。今天這座城,是雜牌打下來的。']],
};
const GQ_ALL=[['cap','這裡是{城}。電報請發短一點,大家都在等這一句。'],['cap','他們走得很急,桌上的茶還是溫的。'],['own','城門口有人問我們,這次會待多久。我說,不走了。'],['own','路牌還沒換回來。先換路牌。'],
  ['empty','城裡沒有守軍。我們在門口多等了十分鐘,怕是陷阱。'],['loss','{城}是我們的了。今天先不要問我花了多少。'],['siege','{城}今天很安靜。這種安靜,我們等了很久。'],['winter','{城}拿下了。先找有屋頂的地方。'],
  ['base','{城}已經在我軍手上。請求下一道命令。'],['base','鐘樓上換了旗。底下的人,大多沒有抬頭。']];
const GQ_PV=10,GQ_HOME=5/* 收復本國城市的門檻 */,GQ_AGAIN=180/* 同一座城隔幾天才會再說 */,GQ_LOSS=.3,GQ_SIEGE=30,GQ_FAST=4;
// 這場仗符合哪些情況
function gqSit(p,tag,old,bt){const s=new Set(['base']),O=N_(old),home=P[p].tag===tag&&!colonial(tag,p);
  if(O&&(O.cap0===p||O.capFell&&O.capFell.p===p))s.add('cap');if(P[p].tag===tag)s.add('own');if(!home&&P[p].tag!==tag)s.add('abroad');if(PT[p]==='desert')s.add('desert');if(PT[p]==='jungle'||PT[p]==='mountain')s.add('jungle');
  {const m=dateOf(S.day).m;if((m===12||m<=2)&&P[p].lat>40)s.add('winter')}
  /* 空降、登陸打下的沒有陸戰紀錄:看那裡當時有沒有守軍 */if(!bt){const c=_seaCap;if(!(c&&c.p===p&&c.tag===tag&&c.d===S.day&&c.m))s.add('empty')}else{const d=S.day-bt.d0;if(d>=GQ_SIEGE)s.add('siege');if(d<=GQ_FAST)s.add('fast');let a=0,b=0;const now={};for(const u of S.units)now[u.id]=u.str;for(const[id,x]of bt.a){a+=x;b+=Math.min(x,now[id]||0)}if(a>0&&(a-b)/a>=GQ_LOSS)s.add('loss')}
  return s}
function gqLines(g){if(!g)return null;return GQ[g.tag+':'+g.n]||GQ['*:'+g.n]||null}
function gqSay(p,tag,old){if(!S.exp||tag!==S.player||PV[p]<(P[p].tag===tag&&!colonial(tag,p)?GQ_HOME:GQ_PV)||S.prov[p].c!==tag||typeof p2CreditA!=='function')return null;
  if(tag==='JAP'&&p===provByCity('南京'))return null;
  const b0=typeof BT!=='undefined'&&BT.get(p),bt=b0&&b0.at===tag&&b0.a&&b0.a.size?b0:null,cr0=p2CreditA(tag,p,bt?bt.a:undefined),cr=cr0&&cr0.g?cr0:p2CreditA(tag,p,bt?bt.a:undefined,true)||cr0;if(!cr)return null;const D=S.gqD=S.gqD||{};if(D[p]!=null&&S.day-D[p]<GQ_AGAIN)return null;
  const s=gqSit(p,tag,old,bt),U=S.gqU=S.gqU||{},ok=(g,l)=>{if(!l||U[l[1]]||!(l[0]==='cn'?g.tag==='CHI':s.has(l[0])))return false;return true};
  let who=null,line=null;const mar=cr.A.mar&&S.gens?S.gens[cr.A.mar]:null;
  for(const g of [cr.g,mar]){const l=(gqLines(g)||[]).find(x=>ok(g,x));if(l){who=g;line=l[1];break}}
  if(line)U[line]=1;/* 專屬句一局只說一次 */
  else{who=cr.g&&!cr.g.generic?cr.g:mar;if(!who)return null;const L=GQ_ALL.filter(x=>s.has(x[0])),best=L.length?L[0][0]:null,G=L.filter(x=>x[0]===best);if(!G.length)return null;
    /* 共用句:同一組輪流用 */const c=S.gqC=S.gqC||{};/* 先說這一局還沒說過的;符合的都說過了才重複 */const fr=window.CAPT==='oldgq'?null:L.find(x=>!U[x[1]]);if(fr){line=fr[1];U[line]=1}else{line=G[(c[best]||0)%G.length][1];c[best]=(c[best]||0)+1}}
  const t=`${who.n}:「${line.replace(/\{城\}/g,pname(p))}」`;log(t,'good');D[p]=S.day;return t}

// ---------- 和談使者 ----------
const EV={
  end:['我就直說了:請您告訴我,要怎樣才肯停。','這把椅子,我大概不會再坐一次了。','這份文件上還有我們政府的印章。下個月有沒有,我不敢保證。'],
  move:['信上的地址換了。我們現在在{新都}辦公。','{舊都}的檔案只搬出來一半。這封信是在{新都}重新打的。','請把答覆送到{新都}。如果到時候我們還在那裡。'],
  city:['上次見面時,{城}還是我們的。','從{城}出來的火車,現在沒有回程了。','{城}的事,您比我更早知道。我們就不必多說了。'],
  wide:['這次的條件和上次不同。您看得出來,我們討論了很久。','上次那份清單,請您當作沒有看過。','有人反對我帶這份條件來。最後,他們還是簽了字。'],
  up:['我們不急。不過您的前線,可能沒有這麼多時間。','現在停下來,您還留得住大部分的東西。','我們提出停戰,是因為想停,不是因為打不下去。'],
  long:['開戰是{年}年的事了。當時沒有人準備打這麼久。','開戰那年出生的孩子,已經會走路了。','我們的地圖已經換過好幾版,戰爭還是同一場。'],
  third:['我們上次也坐這張椅子。','這條路我已經很熟了。我寧可不要這麼熟。','出發前,家裡的人問我這次會不會不一樣。我說不知道。','您如果還是要拒絕,至少讓我把茶喝完。',
    '今天路上沒什麼人。我提早到了,就在外面坐了一會兒。','我帶的還是那支筆。一直沒有用上。','您這邊的翻譯換人了。上一位,還好嗎?','答覆我先寫好了兩份。希望今天用得上另一份。'],
  second:['上次的答覆,我一字不改地帶回去了。他們要我再來問一次。','門口的衛兵還認得我。','信換了一封,想說的事情還是同一件。'],
  first:['我國政府希望,這場戰爭能在雙方都還有餘地的時候結束。','我帶來的只有一封信。請您看完再回答。','打仗的理由,兩邊都講過很多次了。今天想談的是怎麼停。','一路上我經過了兩邊的陣地。兩邊的士兵,看起來都很累。'],
};
const EV_END=.85,EV_UP=1.5,EV_LONG=730,EV_NEW=120,EV_OTH=365;
// 這次的條件換算成省數(以我國這一邊的角度)
function evTerm(me,x,bl,k){const M=new Set(pnSide(me));let a=0,b=0,g=0;const A={};for(const l of bl)if(l.cd)g+=M.has(l.c)?1:-1;else if(M.has(l.c)){a+=l.ps.length;A[l.c]=(A[l.c]||0)+l.ps.length}else b+=l.ps.length;return{d:S.day,k,a,b,A,...(g?{g}:{})}}
function evTermTxt(me,t,o){const r=[],v=t.k==='restore'?'歸還':'留下',L=pnTagL(me,t.A);for(const[x,n]of L.slice(0,3))r.push(`${x===me?'我國':nm(x)}${v} ${n} 省`);if(L.length>3)r.push(`其他 ${L.length-3} 個盟友${v} ${L.slice(3).reduce((s,x)=>s+x[1],0)} 省`);if(t.b)r.push(`${o?nm(o):'對方'}${v} ${t.b} 省`);if(t.g)r.push(`${t.g>0?o?nm(o):'對方':'我國'}割讓 ${Math.abs(t.g)} 省`);
  return `${t.k==='restore'?'各自歸還':'照現在的戰線'}${r.length?`(${r.join('、')})`:''}`}
// 對 me 提議時的開場白與「上次的條件」。同一場戰爭說過的句子不重複,全部說完才從頭輪
function evSay(x,me,bl,k){const X=N_(x),ws=(S.warStart||{})[pnKey(x,me)],R=S.evL=S.evL||{};let r=R[x];if(!r||r.ws!==(ws??null))r=R[x]={ws:ws??null,n:0,u:{},last:null};
  const now=evTerm(me,x,bl,k),last=r.last,since=last?last.d:S.day-EV_NEW;r.n++;
  const G=[];const si=typeof surrenderInfo==='function'?surrenderInfo(X):null;if(si&&si.thr>0&&si.total/si.thr>=EV_END)G.push('end');
  if(X.capMvD!=null&&X.capMvD>since&&X.capital!==X.capMvF)G.push('move');
  let city=-1;for(let i=0;i<NL;i++){const q=S.prov[i];if(P[i].tag===x&&PV[i]>=10&&q.capD!=null&&q.capD>since&&(q.c===me||allied(me,q.c))&&(city<0||PV[i]>PV[city]))city=i}if(city>=0)G.push('city');
  if(last&&last.k==='restore'&&k==='keep'&&now.a>now.b)G.push('wide');
  if(now.b>=now.a&&pnForce(x,me)>=EV_UP*Math.max(1,pnForce(me,x)))G.push('up');
  if(ws!=null&&S.day-ws>=EV_LONG)G.push('long');G.push(r.n>=3?'third':r.n===2?'second':'first');
  /* 別國使者一年內說過的先避開(兩國同一天來,不會說一樣的話);都說過了才放寬 */const oth=new Set();for(const t in R)if(t!==x)for(const s in R[t].u)if(R[t].u[s]>S.day-EV_OTH)oth.add(s);
  let line=null;for(const far of[1,0]){for(const g of G){const L=EV[g].filter(s=>!r.u[s]&&!(far&&oth.has(s))&&!(g==='city'&&!last&&s.startsWith('上次')));if(L.length){line=L[Math.floor(rh('envoy',S.day)*L.length)%L.length];break}}if(line)break}
  if(!line){const L=EV[G[G.length-1]];line=L[r.n%L.length]}r.u[line]=Math.max(1,S.day);r.last=now;
  const say=line.replace(/\{新都\}/g,pname(X.capital)).replace(/\{舊都\}/g,X.capMvF!=null?pname(X.capMvF):'').replace(/\{城\}/g,city>=0?pname(city):'').replace(/\{年\}/g,ws!=null?dateOf(ws).y:'');
  const ds=d=>{const t=dateOf(d);return `${t.y}/${t.m}/${t.d}`};return{say,prev:last?`上次的條件(${ds(last.d)}):${evTermTxt(me,last,x)}\n這次的條件:${evTermTxt(me,now,x)}`:`條件:${evTermTxt(me,now,x)}`}}
