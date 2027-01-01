// 尾聲(0.46):打完大戰之後的報紙號外、本國人寫的三封信、一鍵讓海外的部隊回家。
// 號外和來信只有文字,不影響任何數值;所有國家用同一套條件(只對玩家國家作用)。台詞整理在 docs/尾聲台詞.md
'use strict';
const EPI_MIN=365;            // 和大國打過至少這麼多天才算一場大戰
const EPI_MAIL=[30,60,90];    // 號外之後第幾天寄出三封信
const EPI_GAP=30;             // 停戰超過這麼多天又開戰,算另一場戰爭
const EPI_BATCH=12;           // 部隊回家:每天最多安排幾個師
const EPI_KEEP=.4;            // 抵抗到這個程度的佔領省份留下守軍
function epiS(){return S.epi=S.epi||{s:null,e:null,al:0,g:{},q:[],P:[],home:null}}
function epiOn(){return !!(S&&S.player&&N_(S.player)&&N_(S.player).alive&&!S.over&&!(typeof window!=='undefined'&&window.CAPT==='noepi'))}
function epiMajor(t){const N=N_(t);return !!(N&&N.alive&&N.major&&!N.over)}
/* 世界上還有大國在互相交戰 */function epiWorldWar(){const A=Object.values(S.nations).filter(N=>epiMajor(N.tag));return A.some(N=>N.war.some(epiMajor))}
const epiNum=n=>n<=10?['','一','兩','三','四','五','六','七','八','九','十'][n]:n<20?'十'+['','一','二','三','四','五','六','七','八','九'][n-10]:String(n);
const epiDur=d=>d>=365?`${Math.floor(d/365)} 年${Math.floor(d%365/30.44)?` ${Math.floor(d%365/30.44)} 個月`:''}`:`${d} 天`;
const epiYm=d=>{const x=dateOf(d);return `${x.y}年${x.m}月`};
const epiCap=()=>{const N=N_(S.player);return N.cap0!=null?N.cap0:N.capital};

/* 真正在打仗的天數(幾場加起來) */function epiDays(E){return E.w&&E.w.length>1?E.w.reduce((a,x)=>a+x[1]-x[0],0):E.e-E.s}
/* 0.52.1 以前,復員的信沒有收進信箱:從編年史補上(讀檔時就補,不用等過一天) */
function epiMailFix(){const E=epiS();if(E.mb)return;E.mb=1;const B=mailBox(),h=new Set(B.map(x=>x.x));for(const l of S.chron||[])if(l.k==='mail'){const i=l.msg.indexOf(':'),x=l.msg.slice(i+1);if(i>0&&!h.has(x))B.push({d:l.d,t:S.player,h:l.msg.slice(0,i),x,w:null})}B.sort((a,b)=>a.d-b.d)}
{const o=window.applySaveText;if(o)window.applySaveText=function(){const r=o.apply(this,arguments);try{if(r!==false&&epiOn())epiMailFix()}catch(e){console.error(e)}return r}}
function epiScan(){const E=epiS(),me=S.player,M=N_(me);
  /* 第一次執行(包括讀舊存檔):從開戰紀錄補上已經在打、或已經打完的大國戰爭 */
  if(!E.i){E.i=1;/* 舊存檔:來信系統記過「保證的國家不在了」,現在又有政府的 */for(const k in(S.ltr&&S.ltr.done)||{})if(k.startsWith('guar:')&&/^(guar_dead|cze_no)$/.test(S.ltr.done[k])&&alive(k.slice(5)))E.g[k.slice(5)]=S.day;const L=Object.entries(S.warStart||{}).filter(([k,d])=>{const x=k.split('-');if(!x.includes(me))return false;const o=x[0]===me?x[1]:x[0];return N_(o)&&N_(o).major}).map(([k,d])=>[k.split('-').find(x=>x!==me),d]);if(L.length&&S.day>0){E.s=Math.min(...L.map(x=>x[1]));/* 已經打完的:停戰日用最後一個大國敵人投降的日期 */const c=M.war.length?[]:(S.caps||[]).filter(c=>L.some(x=>x[0]===c.t)&&c.d>=E.s).map(c=>c.d);E.e=c.length?Math.max(...c):S.day}}
  epiMailFix();
  const mj=M.war.filter(t=>N_(t)&&N_(t).alive&&N_(t).major);
  if(mj.length){if(E.s==null){E.s=S.day;E.al=0}if(!Object.values(S.nations).some(N=>N.alive&&N.tag!==me&&!N.over&&allied(me,N.tag)&&N.war.some(e=>mj.includes(e))))E.al++}
  if(M.war.length&&E.s!=null){/* 中間停戰過的,分成好幾場,和平的日子不算 */const W=E.w||(E.w=[[E.s,E.e!=null&&E.e>E.s?E.e:S.day]]),l=W[W.length-1];if(S.day-l[1]>EPI_GAP&&E.gap)W.push([S.day,S.day]);else l[1]=S.day;E.gap=0;E.e=S.day}
  else if(E.s!=null)E.gap=1;
  /* 保證過的國家:記下它什麼時候不在了 */const G=new Set(M.guar||[]);for(const k in(S.ltr&&S.ltr.m)||{})if(k.startsWith('guar:'))G.add(k.slice(5));for(const t of G)if(N_(t)&&!N_(t).alive&&E.g[t]==null)E.g[t]=S.day;
  if(E.s!=null&&!M.war.length&&!S.conf&&S.day>E.e&&!epiWorldWar()){if(epiDays(E)>=EPI_MIN)epiFire();else{E.s=null;E.al=0;E.w=null;E.gap=0}}}

/* 這局的材料 */
function epiFacts(){const E=epiS(),me=S.player,X=typeof chronX==='function'?chronX():{flip:{}},cap=epiCap(),F={d:epiDays(E),e:E.e,wn:E.w?E.w.length:1,y:Math.floor(epiDays(E)/365.25),s:E.s,cap,hasCap:S.prov[cap].c===me,al:E.al||0};
  const ok=t=>alive(t)&&!atWar(me,t);
  F.prom=Object.keys(E.g).filter(t=>ok(t)&&!N_(t).over).sort((a,b)=>N_(b).vp-N_(a).vp);
  F.flip=Object.entries(X.flip||{}).map(([p,n])=>[+p,n]).filter(([p,n])=>n>=2&&chronCtl(p,me)).sort((a,b)=>(P[b[0]].tag===me)-(P[a[0]].tag===me)||b[1]-a[1]||PV[b[0]]-PV[a[0]]);/* 本國的城市優先 */
  F.capBack=F.hasCap&&(X.flip||{})[cap]>=2;F.hold=X.hold&&X.hold.d>=180?X.hold:null;F.lost=X.lost||0;F.gens=X.gens||0;
  F.ecap=null;{for(const l of S.chron||[]){const m=l.d>=E.s&&(l.msg.match(/^我軍攻佔.+的首都(.+)。$/)||l.msg.match(/^我軍攻佔(.+)\(.+\)。$/));if(!m)continue;const p=ltrP(m[1]);if(p>=0&&P[p].tag!==me&&N_(P[p].tag)&&N_(P[p].tag).major&&N_(P[p].tag).cap0===p)F.ecap=m[1]}}/* 我軍最後攻下的大國首都 */
  F.rev=[...new Set((S.caps||[]).filter(c=>c.d>=E.s&&c.t!==me&&ok(c.t)&&!N_(c.t).over&&allied(me,c.t)).map(c=>c.t))].sort((a,b)=>N_(b).vp-N_(a).vp);
  F.aid=Object.keys(S.aidBy||{}).filter(t=>t!==me&&ok(t)).sort((a,b)=>N_(b).vp-N_(a).vp);
  F.own=F.flip.filter(([p])=>P[p].tag===me);return F}

/* 頭版:標題由上往下挑第一個成立的;用掉的題材不再出現在小新聞 */
function epiPaper(F){const me=S.player,cap=pname(F.cap),since=`自${epiYm(F.s)}起,${F.wn>1?`${epiNum(F.wn)}場戰爭,共 `:''}${F.d.toLocaleString('en-US')} 個日夜,${S.day-F.e>7?epiYm(F.e):'今日'}停戰。`;let h,s=since,u='';
  if(!F.hasCap){h='槍聲停了';s=`${since}${cap}還沒有回來。`}
  else if(F.prom.length){const n=F.prom.slice(0,2).map(nm).join('與');h='答應過的事,都做到了';s=`${n}重新升起了國旗。${since}`;u='rev'}
  else if(F.capBack){h=`${cap},我們回來了`;s=`電車今天照原來的時刻表行駛。${since}`;u='cap'}
  else if(F.y>=5){h=`${epiNum(F.y)}年了,我們回家`}
  else if(F.hold&&F.hold.d>=365){h=`${pname(F.hold.p)}守住了`;s=`${F.hold.a||'我軍'}在那裡守了 ${epiDur(F.hold.d)}。${since}`;u='hold'}
  else if(F.own.length&&F.own[0][1]>=3){/* 標題只用本國的城市(flip 本國的排前面) */h=`${pname(F.flip[0][0])},終於安靜了`;s=`這座城市易手 ${F.flip[0][1]} 次。${since}`;u='flip'}
  else if(F.al>=365){h='那段日子,只有我們';s=`我國獨自作戰 ${epiDur(F.al)}。${since}`}
  else if(F.ecap){h=`最後一站,${F.ecap}`;u='ecap'}
  else h='停戰了';
  const N=[];
  const fl=F.flip.find(([p])=>!(u==='cap'&&p===F.cap)&&!(u==='flip'&&p===F.flip[0][0]));
  if(F.ecap&&u!=='ecap')N.push(`第一個走進${F.ecap}的傳令兵說,街上很安靜,只有一扇窗戶裡開著收音機。`);
  if(fl)N.push(`${pname(fl[0])}在這場戰爭裡易手 ${fl[1]} 次。今天路牌換了最後一次,工人把釘子敲得特別深。`);
  if(F.hold&&u!=='hold')N.push(`${F.hold.a||'我軍'}在${pname(F.hold.p)}守了 ${epiDur(F.hold.d)}。換防的命令送到時,沒有人肯先走。`);
  if(F.rev.length&&u!=='rev')N.push(`${nm(F.rev[0])}的政府今天也升了旗。拍照的記者說,這張照片他等了很久。`);
  if(F.gens)N.push(`${F.gens} 位將領沒有回來。參謀本部的帽架上,他們的位置還空著。`);
  if(F.lost)N.push(`${F.lost} 個師的番號不再使用。軍旗今天收進了博物館。`);
  if(F.aid.length)N.push(`${nm(F.aid[0])}的報紙在頭版感謝我國,日期印的是第一批物資抵達的那一天。`);
  N.push('郵局說,今天寄出的信比平常多三倍,大部分只寫了一句話。','鐵路局加開了夜車。月台上的人比座位多,沒有人抱怨。','停電的街區今晚也點了燈。沒有人問是誰付的錢。');
  return{d:S.day,h,s,n:N.slice(0,3)}}

/* 三封信:前兩封看這局的經歷,第三封是八大國各自專屬 */
const EPI_NAT={
  CHI:F=>{const c=ltrP('重慶');return c>=0&&S.prov[c].c==='CHI'?['重慶','防空洞改成了茶館。座位還是那幾個,只是現在不用抬頭數飛機了。']:null},
  ENG:()=>['曼徹斯特','肉店老闆說,配給還沒有取消,但他今天多切了一片。他請我們不要寫進報告。'],
  USA:()=>['愛荷華','兒子回來了。他把車停在路口,坐了一個小時,才開進家門。'],
  SOV:()=>['一位麵包師傅','今天買麵包不用憑證。大家還是排了隊。他們說,習慣了。'],
  FRA:F=>['一間鄉下咖啡館',`地窖裡的酒搬上來了。擋在前面的那道牆是 ${dateOf(F.s).y} 年砌的,老闆一直記得在哪裡。`],
  GER:()=>['一位小學老師','學生問我,地圖要教哪一張。我請他們先用鉛筆畫。'],
  JAP:()=>['長野','院子裡的柿子熟了。我留了最高的那一顆,等他回來自己摘。',[10,11]/* 只在柿子熟的月份寄 */],
  ITA:()=>['那不勒斯','碼頭上今天有人唱歌。唱到一半停了,因為船靠岸了。']};
/* 同一局第二次收到同一封時換成這一句(用原句開頭 8 個字對照);兩句都寄過就不再寄 */
const EPI_AGAIN={
  '城門又開了。守門':'城門關過一次,又開了。守門的老人還在。他說,這次他沒有數日子。',
  '車站今天賣出第一':'車站又開始賣票了。第一個來的還是那個人,這次他上車了。',
  '路燈今晚全部點亮':'路燈又全部點亮了。孩子這次沒有問,他記得上一次。',
  '今天全連點名。我':'又點了一次名。這次我先唸沒有回來的人,全連站著聽完。',
  '陣地今天填平了。':'陣地又填平了。有人在上面種了樹,說這樣下次就捨不得挖了。',
  '今年的畢業典禮多':'典禮上的那幾張空椅子沒有收起來。校長說,先放著。',
  '報紙說部隊回來了':'部隊又回來了。我學會認幾個字了,先在報紙上找他的名字。',
  '防空洞改成了茶館':'茶館的老闆把防空洞的牌子拆下來,翻到背面寫菜單。',
  '肉店老闆說,配給':'肉店老闆又多切了一片。他說,這次可以寫進報告了。',
  '兒子回來了。他把':'他又回來了。這次沒有把車停在路口,一路開進院子。',
  '今天買麵包不用憑':'今天又不用憑證了。隊伍短了一點。他們說,這次學得比較快。',
  '地窖裡的酒搬上來':'酒又搬上來了。這次老闆沒有砌牆,他說瓶子都認得路了。',
  '學生問我,地圖要':'學生問我,新的地圖什麼時候會印好。我說,鉛筆還夠用。',
  '院子裡的柿子熟了':'柿子又熟了。梯子還靠在樹下,最高的那一顆,還是他的。',
  '碼頭上今天有人唱':'碼頭上又有人唱歌。這次整首唱完了,船才靠岸。',
  '今天的信比平常輕':'今天的信又變輕了。有一封只畫了一扇門,門是開著的。'};
function epiFresh(L){const H=new Set();for(const q of mailBox())H.add(q.x.slice(0,8));for(const l of S.chron||[])if(l.k==='mail'){const i=l.msg.indexOf(':');if(i>0)H.add(l.msg.slice(i+1,i+9))}
  return L.map(q=>{const k=q.x.slice(0,8);if(!H.has(k))return q;const x=EPI_AGAIN[k];return x&&!H.has(x.slice(0,8))?{...q,x}:null}).filter(Boolean)}
function epiLetters(F){const cap=pname(F.cap),L=[];
  const o=F.own.sort((a,b)=>PV[b[0]]-PV[a[0]])[0];
  if(o&&pname(o[0])==='北平')L.push(['北平','城門又開了。守門的老人問我們走了多久,沒有人答得出來。']);
  else if(o)L.push([pname(o[0]),'車站今天賣出第一張車票。買票的人沒有要去哪裡,只是想確認火車會來。']);
  else L.push([F.hasCap?cap:'一位母親','路燈今晚全部點亮了。孩子問我,為什麼晚上不暗了。']);
  if(F.lost)L.push(['一位連長','今天全連點名。我把沒有回來的人也唸了一遍。唸到一半,有人替他們答了「有」。']);
  else if(F.hold)L.push([pname(F.hold.p),'陣地今天填平了。來填土的,就是當年挖它的那些人。']);
  else if(F.gens)L.push(['軍官學校','今年的畢業典禮多擺了幾張椅子。沒有人坐,也沒有人問。']);
  else L.push(['一位士兵的母親','報紙說部隊回來了。報紙我看不懂,我只想看到人。']);
  const f=EPI_NAT[S.player],n=f&&f(F);L.push(n||['一位郵差','今天的信比平常輕。大部分只寫了一句:「我要回來了。」']);
  return epiFresh(L.map(([w,x,m],i)=>m?{d:S.day+EPI_MAIL[i],w,x,m}:{d:S.day+EPI_MAIL[i],w,x}))}
function epiFire(){const E=epiS(),F=epiFacts(),p=epiPaper(F);E.P.push(p);if(E.P.length>4)E.P.shift();E.q=epiLetters(F);E.s=null;E.al=0;E.w=null;E.gap=0;
  chron(`號外:〈${p.h}〉${p.s}`,'dip');log(`號外:〈${p.h}〉${p.s}`,'');if(typeof window!=='undefined'&&window.epiShow)window.epiShow(p,true)}
/* 每天最多一封;又和大國打起來時,剩下的信不寄了 */
function epiMail(){const E=epiS();if(!E.q.length)return;if(N_(S.player).war.some(t=>N_(t)&&N_(t).major)){E.q=[];return}
  const q=E.q[0];if(S.day<q.d||q.m&&!q.m.includes(dateOf(S.day).m))return;const L=S.ltr;if(L&&L.last===S.day)return;if(typeof UI!=='undefined'&&(UI.evOpen||UI.evq&&UI.evq.length||(UI.pauseList||[]).some(x=>x.pr>=4)))return;
  E.q.shift();if(L)L.last=Math.max(L.last,S.day-LTR_GAP+10);/* 外國的來信至少隔 10 天 */
  const ti=`${q.w}來信`;mailAdd(S.player,ti,q.x,null);chron(`${ti}:${q.x}`,'mail');log(`${ti}:${q.x}`,'');if(typeof window!=='undefined'&&window.ltrShow)window.ltrShow(S.player,ti,q.x)}

// ---------- 讓部隊回家 ----------
/* 站在外國原有領土上的師算在海外(中國各勢力:東北和其他地方勢力的地方不算);玩家指定駐守的、還需要壓制抵抗的留下;會變成沒有守軍的佔領省份各留一個(left) */
function epiAway(){const me=S.player,by={},go=[],keep=[],left=[];
  for(const u of S.units){if(u.tag!==me||u.sea||u.dead||P[u.p].tag===me||S.prov[u.p].c===me&&cnHome(me,P[u.p].tag))continue;(by[u.p]=by[u.p]||[]).push(u)}
  for(const k in by){const p=+k,us=by[k];let need=S.prov[p].c===me&&occupiedForeign(p)&&((S.resist&&S.resist[p]||0)>=EPI_KEEP||occStay(me,p))?occNeed(p):0;
    us.sort((a,b)=>(b.gar?1:0)-(a.gar?1:0)||(a.type==='inf'?0:1)-(b.type==='inf'?0:1)||a.str-b.str);
    const g0=go.length,k0=keep.length;for(const u of us){if(u.gar||u.kp!=null){keep.push(u);need-=u.str}else if(need>.01){keep.push(u);need-=u.str}else go.push(u)}
    if(keep.length===k0&&go.length>g0&&S.prov[p].c===me&&occupiedForeign(p)){const u=go.splice(g0,1)[0];keep.push(u);left.push(u)}}
  return{go,keep,left}}
/* 部隊回家之後,會沒有我國部隊的佔領省份(重要的在前) */
function epiBare(A){const me=S.player,K=new Set(A.keep.map(u=>u.p));return[...new Set(A.go.map(u=>u.p))].filter(p=>!K.has(p)&&S.prov[p].c===me&&occupiedForeign(p)).sort((a,b)=>PV[b]-PV[a])}
function epiHome(){const E=epiS(),me=S.player,N=N_(me);if(N.war.length)return{ok:false,why:'我國還在打仗,部隊不能回家。'};const{go,keep,left}=epiAway();if(!go.length)return{ok:false,why:'沒有需要回國的師。'};
  /* 大半要回國的集團軍解除前線和目標,不然會自己又走回去;只有少數師要回國的,那幾個師先離開集團軍 */
  const S1=new Set(go);for(const A of N.armies||[]){const us=armyUnits(N,A),g=us.filter(u=>S1.has(u));if(!g.length)continue;if(g.length*2>=us.length){A.front=null;A.obj=null;A.hold=false;A.manFront=false;A.reserve=true}else if(A.front||A.obj!=null||A.hold)for(const u of g)u.army=null}
  for(const u of left){kpDrop(u);u.put=1;u.man=true;u.manK='put';u.manAtk=null;u.mDst=null;u.path=[];u.att=null}/* 停在原地,集團軍和自動防禦都不會調走 */
  for(const u of go){u.man=false;u.eh=1;u.path=[];delete u.ths}
  E.home={d:S.day,n:go.length,k:keep.length};log(`復員:${go.length} 個海外的師開始分批回國${keep.length?`,${keep.length} 個師留下駐守`:''}。`,'','mil');epiHomeDay();return{ok:true,n:go.length,k:keep.length}}
function epiHomeStop(why){for(const u of S.units){delete u.eh;delete u.ehT;delete u.ehD}epiS().home=null;if(why)log(why,'','mil')}
const HOME_PV=5;
function epiHomeDay(){const E=epiS(),H=E.home,me=S.player;if(!H)return;if(N_(me).war.length){epiHomeStop('我國又進入戰爭,還沒上船的部隊停止回國。');return}
  const L=S.units.filter(u=>u.tag===me&&u.eh&&!u.dead);for(const u of L)if(u.gar||u.og!=null||u.ehT!=null&&u.mv&&u.mv.length&&u.mv[u.mv.length-1].s!=='pl'/* 途中被改派去駐守或邊境布防的不再叫回來(否則兩邊一直拉扯) */||!u.sea&&!u.path.length&&P[u.p].tag===me){delete u.eh;delete u.ehT;delete u.ehD}
  const R=L.filter(u=>u.eh),w=R.filter(u=>!u.sea&&!u.path.length&&u.att==null&&!(u.ehD>S.day));
  if(!R.length){log(`復員完成:${H.n} 個師都回到了本土。`,'good','mil');E.home=null;return}
  if(S.day-H.d>365){epiHomeStop(`復員告一段落:還有 ${R.length} 個師找不到路線或運輸船,留在原地待命。`);return}
  if(!w.length)return;
  /* 目的地:本土省份,先回大城市(勝利點 HOME_PV 以上),依勝利點的比例分配,不超過補給上限的八成;大城市滿了才去其他省份。原本挑直線最近的,從歐洲回日本會去幌筵島、豐原(0.58.2) */const on={};for(const u of S.units)if(!u.dead){const t=u.eh&&u.ehT!=null&&(u.sea||u.path.length)?u.ehT:mvDst(u)??u.p;/* 先走到港口再上船的師,算最後的目的地 */on[t]=(on[t]||0)+1}
  const D=[];for(let i=0;i<NL;i++)if(P[i].tag===me&&S.prov[i].c===me&&!colonial(me,i))D.push(i);const room=i=>(on[i]||0)<Math.floor(provCap(i)*.8);
  let n=0;for(const u of w){if(n>=EPI_BATCH)break;n++;const sc=i=>PV[i]/((on[i]||0)+1),c=D.filter(room).sort((a,b)=>(PV[b]>=HOME_PV?1:0)-(PV[a]>=HOME_PV?1:0)||sc(b)-sc(a)||km(u.p,a)-km(u.p,b)),t=[...c.slice(0,3),...c.filter(i=>P[i].s.length).slice(0,3)];let ok=false;
    for(const d of t){const r=orderUnits([u],d);if(r.ok){ok=true;u.ehT=d;on[d]=(on[d]||0)+1;mvNote(u,'pl','戰後回國');break}}if(!ok)u.ehD=S.day+7}}

function epiDaily(){if(!epiOn())return;epiScan();epiMail();epiHomeDay()}
{const o=window.step;window.step=function(){const r=o.apply(this,arguments);try{epiDaily()}catch(e){if(!window._epiErr){window._epiErr=1;console.error(e)}}return r}}
