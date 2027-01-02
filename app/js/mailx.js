// 信件補充(0.52.3):打仗那幾年盟友寫來的信、再次保證的回電、郵票與郵戳。只有文字和畫面,不影響任何數值。
// 規則:不排隊,寄出的那一天才看當天成立的事。打仗的信和和平的信各算各的,每年(遊戲裡的年份)各最多 WL_YR 封,和平的信第一封在 2 到 9 月之間才開始寄、留 1 封給十二月 10 日以後;和其他外國來信隔 LTR_GAP 天、和國內來信隔 WL_HOME 天、
// 同一句話一局只寄一次、每局用種子隨機挑句子(用 rh,不動到戰局的隨機數)、同一類至少隔 WL_CAT 天。南京不寄。CAPT=nowl 關閉。內容是遊戲寫的,不是史料原文。
'use strict';
const WL_YR=2,WL_HOME=20,WL_CAT=365,WL_CAMP=60,WL_AID=90,WL_LOST=365,WL_BACK=120,WL_LONG=1095,WL_YEAR=365,WL_WIN=[5,45],WL_MOVE=30;
const WL={
  camp:['你們的廚房和我們的廚房併在一起了。兩邊都說,另一邊煮的比較難吃。',
    '兩邊的士兵學會了對方的三個字。兩個是罵人的話,另一個是謝謝。',
    '兩邊的士兵交換了手套。現在每個人都有一隻合手,一隻太大。',
    '昨晚輪到貴國的人守夜。我們的人說,這是幾個月來睡得最好的一次。',
    '貴國的軍樂隊只會三首曲子。我們的人現在都會哼了。',
    '營區養了一隻狗,兩邊各取了一個名字。牠兩個都不理,只聽開罐頭的聲音。'],
  aid:['東西收到了。木箱沒有丟,現在是教室的椅子。',
    '說明書看不懂,我們照著圖裝好了。多出來一顆螺絲,隨信寄還。',
    '箱子上寫著「小心輕放」。搬的人看不懂,但是每個人都放得很輕。',
    '每個箱子裡都有一張檢查員的簽名。我們的人開始猜,他長什麼樣子。'],
  back:['郵局今天開門了。第一個來的人,寄的是城破以前就寫好的信。',
    '路燈先亮了一半。大家都走有燈的那一邊,說話也變大聲了。',
    '理髮店今天排了一整天。老闆說,大家想先看起來像以前的樣子。',
    '圖書館清點過了,少了四百本。下午有人推著車來,還了三百多本。'],
  xmas:['今年紙不夠,賀卡印得很小。寄給貴國的這張,是最大的。',
    '年底的晚餐,我們多擺了一副餐具。那是留給貴國的。',
    '合唱團今年少了幾個人。空著的位子沒有補,歌還是照原來的分部唱。',
    '寄給貴國的餅乾,路上應該會碎。請當成本來就是這樣做的。',
    '今年沒有煙火。大家說好了,到十二點整一起敲鍋子。',
    '孩子們畫了貴國的雪人。他們沒見過,所以每一個都戴軍帽。'],
  siege:['首都的鐘還是每天準時敲。昨天慢了一分鐘,全城的人都注意到了。',
    '圖書館還開著。今天有人來還書,書晚還了三天,他照樣付了罰款。',
    '路上的招牌都拆下來了,免得敵人認路。昨天,郵差自己迷路了。',
    '麵包店今天照常開門。隊伍比平常長,沒有人插隊。',
    '電車少了兩站。司機每次開到最後一站,還是會報下一站的站名。'],
  move:['政府搬家了,新地址寫在背面。辦公桌還沒到,這封信是在箱子上寫的。',
    '新的辦公室以前是小學。部長們開會,坐的是孩子的位子。',
    '印章帶出來了,印泥沒有。這封信上的紅色,是跟藥房借的。'],
  long:['兩國外交部通了三年電話,每次都從軍情開始。今天第一次,有人先問了天氣。',
    '翻譯官今天請假。會議照開,大家發現已經不太需要他了。',
    '最早的那份協議找出來了。紙已經黃了,上面的人還有一半在同一張桌子上。'],
  win:['街上有人舉著貴國的國旗。拿反了,沒有人在意。',
    '今天的報紙賣完了,又加印一次。第二次還是賣完了。',
    '車站和學校的鐘一起響,響的時間不一樣。今天沒有人去校準。'],
  calm:['這一年,邊界沒有新的消息。我們第一次覺得,沒有消息也是好消息。',
    '防空洞改成放醬菜的地方了。溫度剛好。',
    '印刷廠問,明年的地圖要不要先空著。我們說,今年不用了。',
    '空襲警報器今天試響了一次。街上沒有人跑,只有一隻狗跟著叫。',
    '今年有很多人把軍大衣拿去改。裁縫說,改成小孩的外套最多。',
    '以前配給站前面排隊的人,現在還是每個星期三在那裡見面。他們改成下棋了。'],
  year:['今年兩國的會議只開了二十分鐘。剩下的時間,大家在討論午餐。',
    '大使館的院子種了一棵樹。園丁說,要很多年才看得出是什麼樹。',
    '兩國的電話線修好了。第一通是打錯的,兩邊還是聊了十分鐘。',
    '外交部整理檔案,貴國的那一櫃滿了。大部分是請帖。',
    '貴國的菜出現在這裡的菜單上了。做法不太對,但是每天都賣完。',
    '兩國的學生開始通信。第一封信問的是:你們的作業多不多?'],
  bord:['邊界的崗哨今天只登記了一件事:一隻羊走過來,又走回去了。',
    '兩邊的邊防隊踢了一場足球。比分兩邊記得不一樣,所以約了下一場。',
    '邊界的橋重新漆過。兩邊各漆一半,中間那一段顏色不太一樣。',
    '邊界兩邊的村子,今年同一天辦市集。有人在這邊買了椅子,到那邊才想起沒付錢。',
    '海關今天沒收了一顆太大的南瓜。後來查了規定,又還回去了。',
    '界碑旁邊長了一棵蘋果樹。兩邊說好,掉在哪邊就算哪邊的。'],
  host:['貴國的士兵學會了在市場殺價。賣菜的人說,下次不教了。',
    '營區旁邊的麵包店,招牌多寫了一行貴國的文字。有一個字寫錯,沒有人去提醒。',
    '貴國的士兵幫忙修好了學校的屋頂。下雨那天,全班都抬頭看。',
    '房東說,貴國的軍官每個月都準時付房租。她想問,能不能多派幾位。'],
  pxmas:['年底的郵件比平常多。郵局的人說,今年大多是賀卡。',
    '附上一本明年的日曆。假日是照我們國家印的,請見諒。',
    '今年的賀卡寄早了。郵局說,路上比他們想的還要順。',
    '年底聚餐那晚,大使館的燈亮到很晚。鄰居沒有抗議,他們也在裡面。',
    '今年最後一次會議,議程上只有一項:明年的會議在哪裡開。',
    '我們寄了一棵小樹過去。說明書寫著要澆水,請不要照做,那是假的。'],
  away:['這裡晚上不開燈了。聽說貴國的街上還亮著,請替我們多看一眼。',
    '貴國寄來的雜誌,大家輪著看。最多人停下來的那一頁,是食譜。',
    '廣播今天多報了一次貴國的天氣。聽說是晴天。',
    '有個孩子問,還有沒有不打仗的地方。老師在地圖上指了貴國。'],
  /* 不是盟友也會寄的三種:我國保證獨立的國家、學術交流的對象、我國元首訪問過的國家 */
  guar:['貴國的聲明,我們又讀了一次。一個字都沒有變,這樣很好。',
    '有學生問老師,保證是什麼意思。老師想了一下,說:就是有人先說好了會來。',
    '外交部換了新的檔案櫃。貴國的聲明還是放在第一格,比較好找。',
    '今天沒有什麼事要通知貴國。我們想,這也值得寫一封信。',
    '我們把貴國的聲明翻成了五種方言。有一種沒有「保證」這個詞,只好寫成「說話算話」。',
    '議會今天為了預算吵了一整天。唯一沒有人反對的一條,是感謝貴國。',
    '去年這個時候,大家都在問會不會打仗。今年他們在問會不會下雨。',
    '新來的哨兵問,貴國離這裡多遠。班長說很遠。他又問,那為什麼還要管我們。班長想了一個晚上。'],
  study:['貴國寄來的一箱書到了。海關打開檢查,看了一個下午才放行。',
    '兩邊的學者為了一個小數點,寫了六封信。最後發現是印刷廠印錯了。',
    '交換來的學者問,實驗室的茶為什麼是鹹的。我們才發現他拿錯了罐子。',
    '兩邊的天文台約好同一晚看同一顆星。我們這邊下雨,請問它好看嗎。',
    '交換來的學者學會了我們的話。他說的第一句是:這本字典是錯的。',
    '貴國借去的書晚了三個月還。裡面夾著一張紙條,寫著對不起,和第兩百頁那題的答案。',
    '貴國的學者回去以後,植物園那盆仙人掌開花了。他說過要通知他,所以寫了這封信。',
    '學生問,為什麼兩國的尺刻度不一樣。兩位教授吵了一個下午,晚上一起去吃飯。',
    '實驗失敗了四十次。第四十一次成功的時候大家都去吃午飯了,只有貴國的學者看到。',
    '黑板上的公式寫滿了。清潔的人不敢擦,在旁邊貼了張紙條:這個還要用嗎?'],
  visit:['歡迎的紅毯收起來了。量過以後才知道,那天短了兩步。',
    '樂隊為了那次訪問,把貴國的國歌練了三個星期。現在還是會不小心吹出來。',
    '貴國元首坐過的那張椅子,到現在都沒有人敢坐。清潔的人說,它特別乾淨。',
    '晚宴的菜單被廚師裱起來了。他說那天的湯其實太鹹,謝謝貴國元首喝完。',
    '有個孩子那天忘了獻花,又把花抱回家了。現在那束花夾在他的課本裡。',
    '那天的合照洗出來了。所有人都看著鏡頭,只有貴國元首在看窗外的鴿子。',
    '司機說,貴國元首在車上問了他家裡的事。他到現在還在跟每個乘客講。']};
/* 和平時的信(我國沒有在打仗),和打仗時的信分開算每年的額度 */
const BOX_L=WL.aid[0],BOX_BACK='最後一班郵車把信退回來了。信封背面有人用鉛筆寫:椅子還在。';/* 寄過「木箱」那封信的盟友投降時(letters.js ltrFall) */
const WL_P=new Set(['calm','year','bord','host','pxmas','away','guar','study','visit']);
const wlOn=()=>ltrOn()&&!(typeof window!=='undefined'&&window.CAPT==='nowl');
const wlS=()=>{const L=ltrS();return L.wl=L.wl||{u:{},cat:{},yr:null,camp:{},eq:{},back:{},lost:{},win:{},d0:S.day}};
const wlSince=(a,b)=>(S.warStart||{})[[a,b].sort().join('-')];
/* 和我國一起打同一個敵人的盟友;同時在打好幾國時用一起打最久的那一個 */
function wlPals(){const me=S.player,M=N_(me);return Object.values(S.nations).filter(N=>N.alive&&N.tag!==me&&!N.over&&allied(me,N.tag)).map(N=>{const c=N.war.filter(e=>M.war.includes(e)&&alive(e)).map(e=>({e,d:Math.max(wlSince(N.tag,e)??S.day,wlSince(me,e)??S.day)})).sort((a,b)=>a.d-b.d)[0];return c&&{t:N.tag,N,e:c.e,d:S.day-c.d}}).filter(Boolean).sort((a,b)=>b.N.major-a.N.major||b.N.vp-a.N.vp)}
/* 每天記錄:同駐一省的天數、盟友城市失守與收復、共同的敵人投降 */
function wlTrack(){const W=wlS(),me=S.player;const mine=new Set(),at={};
  for(const u of S.units)if(!u.sea&&!u.dead){if(u.tag===me)mine.add(u.p);else if(allied(me,u.tag))(at[u.tag]=at[u.tag]||new Set()).add(u.p)}
  {const h={};for(const p of mine){const t=S.prov[p]&&S.prov[p].c;if(t&&t!==me&&p<NL&&allied(me,t)&&!(N_(t)&&N_(t).over)){const k=t+':'+p;h[k]=((W.host||{})[k]||0)+1}}W.host=h}
  const c={};for(const t in at)for(const p of at[t])if(mine.has(p)){const k=t+':'+p;c[k]=(W.camp[k]||0)+1}W.camp=c;
  for(let i=0;i<NL;i++){if(PV[i]<5)continue;const o=P[i].tag;if(o===me)continue;const q=S.prov[i].c;
    if(atWar(me,q)&&alive(o)&&allied(me,o)){if(W.lost[i]==null){const d=S.prov[i].capD;W.lost[i]=d!=null&&d<=S.day?d:S.day}delete W.back[i]}
    else if(W.lost[i]!=null&&!atWar(me,q)){if(q===o)W.back[i]={d:S.day,l:W.lost[i]};delete W.lost[i]}}
  for(const x of S.caps||[])if(x.d>=W.d0&&W.win[x.t]==null&&S.day-x.d<=1&&wlP&&wlP.some(p=>p.w.includes(x.t)))W.win[x.t]={d:x.d,al:wlP.filter(p=>p.w.includes(x.t)).map(p=>p.t)};
  /* 今天的共同敵人,明天有人投降時用 */const M=N_(me);wlP=Object.values(S.nations).filter(N=>N.alive&&N.tag!==me&&allied(me,N.tag)).map(N=>({t:N.tag,w:N.war.filter(e=>M.war.includes(e)&&N_(e).major)}))}
let wlP=null;
/* 實際滿幾年(原本固定寫一年或三年,年數看起來會倒退) */const wlYrN=d=>{const n=Math.floor(d/WL_YEAR);return['零','一','兩','三','四','五','六','七','八','九','十'][n]||String(n)};
/* 今天成立的信:[優先, 類別, 寄件國, 事實說明, 寄件城市] */
function wlList(){const W=wlS(),me=S.player,R=[],m=dateOf(S.day).m,L=wlPals(),add=(p,c,t,w,i)=>R.push([p,c,t,w,i]);
  for(const k in W.win){const w=W.win[k],a=S.day-w.d;if(a<WL_WIN[0]||a>WL_WIN[1])continue;const t=w.al.filter(t=>alive(t)&&allied(me,t)).sort((a,b)=>N_(b).vp-N_(a).vp)[0];if(t)add(7,'win',t,`${ltrYm(w.d)},我們共同的敵人${nm(k)}投降了。`)}
  for(const x of L){const t=x.t,N=x.N,c=ltrCap(t),cl=c!=null&&c>=0&&atWar(t,S.prov[c].c);
    for(const k in W.back){const i=+k,b=W.back[k];if(P[i].tag!==t||S.prov[i].c!==t||pname(i)==='南京'||S.day-b.d<10||S.day-b.d>WL_BACK||b.d-b.l<WL_LOST||hostileAdj(t,i))continue;add(6,'back',t,`${pname(i)}在${ltrYm(b.l)}失守,${ltrYm(b.d)}收復。`,i)}
    if(c!=null&&c>=0&&pname(c)!=='南京'){if(!cl&&S.prov[c].c===t&&hostileAdj(t,c)&&S.day-(wlSince(t,x.e)??S.day)>=30)add(5,'siege',t,`敵軍就在${pname(c)}旁邊。`,c);
      if(cl&&N.capital!==c&&N.capital>=0&&S.prov[N.capital].c===t&&W.lost[c]!=null&&S.day-W.lost[c]>=WL_MOVE)add(5,'move',t,`${pname(c)}失守後,${nm(t)}的政府遷到${pname(N.capital)}。`,N.capital)}
    {const k=Object.keys(W.camp).filter(k=>k.startsWith(t+':')&&W.camp[k]>=WL_CAMP).sort((a,b)=>W.camp[b]-W.camp[a])[0];if(k){const i=+k.split(':')[1];if(pname(i)!=='南京')add(4,'camp',t,`兩國的部隊一起駐在${pname(i)},這一次已經連續 ${W.camp[k]} 天。`,i)}}
    if(W.eq[t]!=null&&S.day-W.eq[t]>=WL_AID)add(4,'aid',t,`${ltrYm(W.eq[t])},我國送過裝備給${nm(t)}。`);
    if(m===12&&dateOf(S.day).d>=10&&x.d>=WL_YEAR)add(5,'xmas',t,`兩國一起和${nm(x.e)}作戰已經超過${wlYrN(x.d)}年。`);
    if(x.d>=WL_LONG)add(3,'long',t,`兩國一起和${nm(x.e)}作戰已經超過${wlYrN(x.d)}年。`)}
  /* 和平:雙方都打過仗、都已經一年沒有交戰,而且同陣營滿一年 */{const ok=t=>{const d=typeof postLastWar==='function'?postLastWar(N_(t)):null;return d!=null&&S.day-d>=WL_YEAR};
    if(ok(me)){const J=S.facJ||{},c=Object.values(S.nations).filter(N=>N.alive&&N.tag!==me&&!N.over&&allied(me,N.tag)&&(J[N.tag]==null||S.day-J[N.tag]>=WL_YEAR)&&ok(N.tag)).sort((a,b)=>(J[b.tag]!=null)-(J[a.tag]!=null)||b.vp-a.vp)[0];if(c)add(3,'calm',c.tag,`我國和${nm(c.tag)}都已經超過一年沒有打仗。`)}}
  if(!N_(me).war.length)wlPeace(W,me,m,add);
  return R.map(r=>[...r,wlPick(W,r[1],r[2])]).filter(r=>r[5]&&(W.cat[r[1]]==null||S.day-W.cat[r[1]]>=WL_CAT)).sort((a,b)=>b[0]-a[0]||(W.cat[a[1]]??-1)-(W.cat[b[1]]??-1))}
/* 和平時的信:每一類挑最久沒來信的盟友,一樣久就挑勝利點多的 */
/* 寄信的非盟友:還在、不是附屬國、沒有交戰、我國沒有在索取它的領土或製造對它的戰爭藉口。guar 有日期的要滿 WL_CAMP 天(國策給的保證沒有日期) */
function wlFriends(me,add){if(typeof window!=='undefined'&&window.CAPT==='oldwlf')return;const M=N_(me),ok=t=>{const T=N_(t);return T&&T.alive&&!T.over&&!T.war.length&&!allied(me,t)&&!demandsOn(me,t)&&!(M.just&&M.just.tgt===t)&&!(M.justDone&&M.justDone.tgt===t)};
  {const L=M.guar.filter(t=>ok(t)&&!((M.guarB||{})[t]!=null&&S.day-M.guarB[t]<WL_CAMP)).sort((a,b)=>N_(b).vp-N_(a).vp)[0];if(L){const d=(M.guarB||{})[L];add(3,'guar',L,d!=null?`${ltrYm(d)}起,我國保證${nm(L)}的獨立。`:`我國保證${nm(L)}的獨立。`)}}
  {const x=M.xch;if(x&&ok(x.t)&&hasSpirit(M,'d8_study')&&S.day-x.d>=30)add(3,'study',x.t,`${ltrYm(x.d)}起,我國和${nm(x.t)}進行學術交流。`)}
  {const v=M.sv;if(v&&ok(v.t)&&d8Visit(me,v.t)&&S.day-v.d>=30)add(3,'visit',v.t,`${ltrYm(v.d)},我國元首訪問了${nm(v.t)}。`)}}
function wlPeace(W,me,m,add){wlFriends(me,add);const J=S.facJ||{},y=dateOf(S.day).y,fr=W.from||{},calm=N=>{const d=typeof postLastWar==='function'?postLastWar(N):null;return d==null||dateOf(d).y<y};
  const A=Object.values(S.nations).filter(N=>N.alive&&N.tag!==me&&!N.over&&allied(me,N.tag)).sort((a,b)=>(fr[a.tag]??-1)-(fr[b.tag]??-1)||b.vp-a.vp||(a.tag<b.tag?-1:1)),Q=A.filter(N=>!N.war.length),n=Q.find(N=>S.day-Math.max(J[N.tag]||0,J[me]||0)>=WL_YEAR);
  if(m===12&&dateOf(S.day).d>=10&&calm(N_(me))){const x=Q.find(calm);if(x)add(5,'pxmas',x.tag,`我國和${nm(x.tag)}今年都沒有打仗。`)}
  {let b=null;for(const N of Q){const k=Object.keys(W.host||{}).filter(k=>k.startsWith(N.tag+':')&&W.host[k]>=WL_CAMP&&pname(+k.split(':')[1])!=='南京').sort((a,c)=>W.host[c]-W.host[a])[0];if(k){b=[N.tag,+k.split(':')[1],W.host[k]];break}}if(b)add(4,'host',b[0],`我國的部隊駐在${pname(b[1])},已經 ${b[2]} 天。`,b[1])}
  {const x=A.find(N=>N.war.some(e=>alive(e)));if(x){const e=x.war.filter(e=>alive(e)).sort((a,b)=>N_(b).vp-N_(a).vp)[0];add(3,'away',x.tag,`${nm(x.tag)}正在和${nm(e)}作戰,我國沒有參戰。`)}}
  {const x=Q.find(N=>wlBord(me,N.tag));if(x)add(2,'bord',x.tag,`我國和${nm(x.tag)}有共同的邊界。`)}
  if(n)add(2,'year',n.tag,`我國和${nm(n.tag)}同在一個陣營,已經超過一年。`)}
/* 陸地相鄰才算共同邊界(隔著海峽的不算) */
function wlBord(a,b){for(let p=0;p<NL;p++)if(S.prov[p].c===a)for(const q of P[p].n)if(q<NL&&S.prov[q].c===b)return true;return false}
/* 每局的順序由種子決定,同一局讀檔不會變 */
/* 「貴國離這裡多遠」只由真的很遠的國家寄:不接壤,而且兩國首都相隔 1000 公里以上 */const WL_FAR=WL.guar.find(x=>x.includes('離這裡多遠'));function wlFar(a,b){const x=N_(a),y=N_(b);return !borders(a,b)&&x.capital>=0&&y.capital>=0&&km(x.capital,y.capital)>=1000}
function wlPick(W,c,t){/* 說同一種話的兩國不需要翻譯官 */const same=t&&sameTongue(S.player,t);if(c==='long'&&t&&cpPair(S.player,t)&&!W.u[CP_TR])return CP_TR;const L=seenLess(WL[c].filter(x=>!W.u[x]&&!(same&&x.includes('翻譯官'))&&!(x===WL_FAR&&t&&!wlFar(S.player,t))));return L[Math.floor(rh('wl',c,L.length)*L.length)]}
function wlFree(W,c){const Y=wlYr(W);if(!WL_P.has(c))return Y.n<WL_YR;const x=dateOf(S.day);if(x.m===12&&x.d>=10)return(Y.p||0)<WL_YR;return(Y.p||0)<WL_YR-1&&S.day>=wlOpen(x.y)}
/* 每年第一封和平來信最早哪一天寄:2 月到 9 月之間,由種子決定,每年不同(不會開局第一天就來信,也不會每年同一天) */
function wlOpen(y){return dayOf(y,2,1)+Math.floor(rh('wlo',y)*240)}
function wlYr(W){const y=dateOf(S.day).y;if(!W.yr||W.yr.y!==y)W.yr={y,n:0};return W.yr}
function wlSend(){const W=wlS(),L=ltrS(),me=S.player,Y=wlYr(W);if(Y.n>=WL_YR&&(Y.p||0)>=WL_YR||L.q.length&&S.day-L.last<LTR_GAP+5||S.day-L.last<LTR_GAP||S.hm&&S.day-S.hm.last<WL_HOME)return;
  if(typeof UI!=='undefined'&&(UI.evOpen||UI.evq&&UI.evq.length||(UI.pauseList||[]).some(x=>x.pr>=4)))return;
  const q=wlList().find(q=>wlFree(W,q[1]));if(!q)return;const[,c,t,w,i,x]=q;if(WL_P.has(c))Y.p=(Y.p||0)+1;else Y.n++;(W.from=W.from||{})[t]=S.day;W.u[x]=S.day;seenAdd(x);W.cat[c]=S.day;L.last=S.day;
  const ti=`${nm(t)}來信`;mailAdd(t,ti,x,w,i!=null?pname(i):null);chron(`${ti}:${x}`,'mail');log(`${ti}:${x}`,'');if(window.ltrShow)window.ltrShow(t,ti,`${x}\n\n(${w})`)}
/* 我國暫管的地期滿歸還:幾天後從還回去的最大城市寄來一封。不佔每年的額度;同一句一局只寄一次 */
const ADM_DAYS=5,ADM_L=['代管的旗子今天降下來了。繩子打了死結,是貴國的士兵幫忙解開的。','代管的旗子今天降下來了。鑰匙放在桌上,旁邊有一張紙條,寫著哪一把比較難轉。'];
window.admLtr=function(o,L){if(!wlOn())return;const p=L.find(i=>PV[i]>=5&&pname(i)!=='南京');if(p==null)return;/* 沒有我軍駐守過,就不提士兵 */S.admQ={d:S.day+ADM_DAYS,t:o,p,g:S.admG&&S.admG.includes(p)?1:0}};
function admSend(){const q=S.admQ;if(!q||S.day<q.d)return;if(typeof UI!=='undefined'&&UI.evOpen)return;delete S.admQ;const x=ADM_L[q.g?0:1];if(!alive(q.t)||atWar(S.player,q.t)||S.prov[q.p].c!==q.t||mailBox().some(m=>m.x===x))return;
  const ti=`${pname(q.p)}來信`,w=`我國暫管期滿,${pname(q.p)}歸還${nm(q.t)}。`;ltrS().last=S.day;mailAdd(q.t,ti,x,w,pname(q.p));chron(`${ti}:${x}`,'mail');log(`${ti}:${x}`,'');if(window.ltrShow)window.ltrShow(q.t,ti,`${x}\n\n(${w})`)}
/* 盧溝橋選過「就地解決」、滿 BJ_DAYS 天沒有和中國開戰:北平寄來一封(玩家是日本或中國)。一局一次,不佔每年的額度 */
const BJ_DAYS=730,BJ_L='橋上的石獅子有人又數了一遍。數目和去年不一樣,大概是數的人換了。';
function bjSend(){if(!wlOn()||S.bjL||S.player!=='JAP'&&S.player!=='CHI'||typeof jCalm!=='function'||jCalm()==null||S.day-S.firedD.marco<BJ_DAYS)return;if(typeof UI!=='undefined'&&(UI.evOpen||UI.evq&&UI.evq.length))return;const p=ltrP('北平');if(p<0||S.prov[p].c==='JAP'||N_(S.prov[p].c)&&N_(S.prov[p].c).over==='JAP')return;
  S.bjL=S.day;const w='盧溝橋的衝突就地解決以後,兩國一直沒有開戰。';ltrS().last=S.day;mailAdd('CHI','北平來信',BJ_L,w,'北平');chron(`北平來信:${BJ_L}`,'mail');log(`北平來信:${BJ_L}`,'');if(window.ltrShow)window.ltrShow('CHI','北平來信',`${BJ_L}\n\n(${w})`)}
{const o=window.confMonthly;if(o)window.confMonthly=function(){/* 歸還前記下哪些暫管地有我軍駐守 */try{const s=new Set(S.units.filter(u=>u.tag===S.player&&!u.sea).map(u=>u.p));S.admG=[...s].filter(i=>S.prov[i].adm&&S.prov[i].adm.by===S.player)}catch(e){}const r=o.apply(this,arguments);delete S.admG;return r}}
{const o=window.aidSendEq;if(o)window.aidSendEq=function(D,R){const r=o.apply(this,arguments);try{if(r&&r.ok&&D&&R&&D.tag===S.player&&wlOn()){const W=wlS();if(W.eq[R.tag]==null)W.eq[R.tag]=S.day}}catch(e){}return r}}
{const o=window.step;window.step=function(){const r=o.apply(this,arguments);try{if(wlOn()){wlTrack();admSend();bjSend();wlSend()}}catch(e){if(!window._wlErr){window._wlErr=1;console.error(e)}}return r}}

// ---------- 再次保證的回電 ----------
/* 同一國收過一次回電以後,換一句沒用過的;都用過就挑最久以前的 */
const GUAR_RE2={CZE:['「聲明收到了。上次是在廣播裡唸的,這次也唸了。唸的是同一個人。」'],POL:['「檔案櫃換過了。貴國的聲明,還是放在第一格。」'],AUS:['「謝謝。上次那份,我們沒有來得及回第二封。」'],CHI:['「來電收到了。這次譯得比較快。大家已經認得貴國的開頭。」']},
  GUAR_NEW='「上一份聲明,是寄給以前那個政府的。這一份,我們自己收。」',GUAR_GEN2=['「字和上一份差不多。我們還是從頭讀了一遍。」','「收到了。這一次,我們多抄了兩份。」'];
{const o=window.guarReply;window.guarReply=function(t){const x=o.apply(this,arguments),B=mailBox().filter(q=>q.t===t),at=y=>{let r=-1;B.forEach((q,i)=>{if(q.x===y)r=i});return r};if(at(x)<0)return x;
  const L=[...(GUAR_RE2[t]||[]),...((S.caps||[]).some(c=>c.t===t)||S.ltr&&S.ltr.m['guar:'+t]&&S.ltr.dead&&S.ltr.dead[t]?[GUAR_NEW]:[]),...GUAR_GEN2];return L.find(y=>at(y)<0)||[x,...L].sort((a,b)=>at(a)-at(b))[0]}}

// ---------- 郵票與郵戳 ----------
const mxE=x=>String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
/* 圖案:每國一個固定的(沒有指定的國家從通用圖案裡挑,同一國永遠同一個) */
const STM={
  gate:'<path d="M4 26V14h24v12M8 26V17M13 26V17M19 26V17M24 26V17M3 14h26M6 10h20v4"/>',
  crown:'<path d="M5 24h22M6 24L4 11l7 6 5-9 5 9 7-6-2 13"/>',
  tower:'<path d="M16 4l-2 9-4 8-4 6M16 4l2 9 4 8 4 6M12 14h8M10 20h12"/>',
  arch:'<path d="M3 26h26M5 26V11h22v15M9 26v-6a3 3 0 016 0v6M17 26v-6a3 3 0 016 0v6M5 15h22"/>',
  torch:'<path d="M13 14h6l-1 13h-4zM11 14h10M16 11c-4-2-1-5 0-8 1 3 4 6 0 8z"/>',
  wheat:'<path d="M16 28V6M16 10l-5-4M16 10l5-4M16 15l-6-4M16 15l6-4M16 20l-6-4M16 20l6-4"/>',
  fuji:'<path d="M2 26l10-15h8l10 15zM10 14l3 3 3-3 3 3 3-3"/><circle cx="25" cy="8" r="3"/>',
  pagoda:'<path d="M16 3v3M9 11l7-5 7 5zM11 11v4M21 11v4M7 19l4-4h10l4 4zM10 19v7M22 19v7M5 26h22"/>',
  ship:'<path d="M4 20h24l-4 6H8zM15 20V5M15 6l9 11h-9M13 8l-6 9h6"/>',
  mount:'<path d="M2 26l9-15 6 9 4-6 9 12zM9 15l2 2 2-2"/>',
  bird:'<path d="M3 12c6-2 9 1 13 5 3-6 7-8 13-8-4 3-5 9-11 12-4 2-9 0-15-9z"/>',
  light:'<path d="M12 27l2-17h4l2 17zM13 10V6h6v4M4 6l7 2M28 6l-7 2M10 27h12"/>',
  bridge:'<path d="M2 22h28M8 26V8M24 26V8M2 18C6 16 8 12 8 8c4 11 12 11 16 0 0 4 2 8 6 10"/>',
  tree:'<path d="M16 28v-8M16 4l-7 9h4l-6 7h18l-6-7h4z"/>'};
const STM_OF={GER:'gate',ENG:'crown',FRA:'tower',ITA:'arch',USA:'torch',SOV:'wheat',JAP:'fuji',CHI:'pagoda',SWI:'mount',NOR:'ship',DEN:'ship',NET:'ship',SWE:'tree',FIN:'tree',CZE:'bridge',POL:'bird',GRE:'arch',TUR:'light',POR:'ship',AUS:'mount',YUG:'mount'},STM_GEN=['ship','mount','bird','light','bridge','tree'];
const stmH=t=>[...String(t)].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7);
/* 底色用國家在地圖上的顏色;票面只是裝飾 */
function stampSVG(t){const D=NATION_DEF[t],c=D?D[1]:'#8a8468',k=STM_OF[t]||STM_GEN[stmH(t)%STM_GEN.length];return `<svg viewBox="0 0 40 48" width="40" height="48" aria-hidden="true"><rect x="1.5" y="1.5" width="37" height="45" fill="#f3ead2" stroke="#1b1e18" stroke-width="3" stroke-dasharray="0 4.1" stroke-linecap="round"/><rect x="4.5" y="4.5" width="31" height="39" fill="${c}"/><g transform="translate(6 6) scale(.875)" fill="none" stroke="#f8f1dc" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round">${STM[k]}</g><text x="20" y="40.5" text-anchor="middle" font-size="7.5" fill="#f8f1dc" font-weight="700">${[1,2,3,5,8,10][stmH(t+'v')%6]}</text></svg>`}
/* 寄出的城市:記下來的優先;舊信從標題「國內來信(城市)」找,找不到就只寫日期 */
const mailCity=q=>q.c||(/^國內來信\((.+)\)$/.exec(q.h||'')||[])[1]||(q.h==='國內來信'?mailOld(q):'');
/* 0.78.17 以前沒有寫地點的國內來信沒有記城市:從城市歷史查寄信那天首都(或遷都後的首都)在不在我國手上,在才蓋;查不到就照舊只有日期 */
function mailOld(q){const N=N_(q.t);if(!N||typeof hmRural!=='function'||hmRural(q.x)||q.x.includes('現在做機翼'))return'';const at=i=>{const L=(S.city&&S.city.L&&S.city.L[i])||[],b=L.filter(l=>l[0]<=q.d).pop();return b?b[1]:L.length?L[0][3]:S.prov[i].c};
  const i=[N.cap0,N.capital].find(i=>i!=null&&i>=0&&at(i)===q.t);return i==null?'':pname(i)}
const mailTel=q=>/來電$/.test(q.h||'');
/* 戳上的日期:日 月 年 */
function postHTML(q){const d=dateOf(q.d),c=mailCity(q),dt=`${d.y}.${d.m}.${d.d}`;
  if(mailTel(q))return `<div class="mtel" title="電報">電報<br><span>${dt}</span></div>`;
  const t=q.t&&NATION_DEF[q.t]?q.t:S.player,r=stmH(q.d+q.x.slice(0,4))%25-12;
  if(q.ns)return `<div class="mstamp" title="${mxE(q.n||cityNm(t,q.d))}的郵票,沒有寄出">${stampSVG(t)}</div>`;/* 沒有寄出的信:沒有郵戳 */
  return `<div class="mstamp" title="${mxE(q.n||(typeof cityNm==='function'?cityNm(t,q.d):nm(t)))}的郵票${c?`,${mxE(c)}寄出`:''}">${stampSVG(t)}<svg class="mpost" viewBox="0 0 60 60" width="56" height="56" style="transform:rotate(${r}deg)" aria-hidden="true"><circle cx="30" cy="30" r="26"/><circle cx="30" cy="30" r="22"/>${c?`<text x="30" y="24" font-size="${c.length>4?7:9}">${mxE(c.slice(0,7))}</text><path d="M9 29h42"/><text x="30" y="40" font-size="8">${dt}</text>`:`<text x="30" y="33" font-size="8.5">${dt}</text>`}</svg></div>`}
/* 寄信時記下城市:國名來信用當時的首都;首都在敵人手上時用它還控制的最大本土城市,一個都沒有就只蓋日期 */
function mailFrom(t){const N=N_(t),c=N&&N.capital;if(!N||!N.alive)return -1;if(c!=null&&c>=0&&(S.prov[c].c===t||allied(t,S.prov[c].c)))return c;let b=-1;for(let i=0;i<NL;i++)if(PV[i]>=3&&P[i].tag===t&&S.prov[i].c===t&&(b<0||PV[i]>PV[b]))b=i;return b}
{const o=window.mailAdd;window.mailAdd=function(t,h,x,w,c){o(t,h,x,w);const q=mailBox()[mailBox().length-1];if(!q||mailTel(q))return;
  if(c==null){const f=/^(.+)來信$/.exec(h||''),N=t&&N_(t);if(f&&f[1]!==nm(t)&&ltrP(f[1])>=0)c=f[1];else if(f&&N&&f[1]===nm(t)){const i=mailFrom(t);if(i>=0)c=pname(i)}}if(c)q.c=c}}
