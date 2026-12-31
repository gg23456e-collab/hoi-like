// 國內來信(0.48.3):國內的人寫來的信。只有文字,不影響任何數值;只對玩家國家作用。內容是遊戲寫的,不是史料原文。
// 規則:不排隊。寄出的那一天才看「現在」的情況挑信,信裡說的事都要在當天成立;事情變了就不會寄。
// 每年(遊戲裡的年份)最多 HM_YR 封,收復家鄉、戰爭結束的信不佔額度(0.49;原本一局最多 5 封,打很久的戰爭後面幾年都收不到信)、兩封至少隔 HM_GAP 天、同一句話一局只寄一次、同一類至少隔 HM_CAT 天。CAPT=nohome 關閉
'use strict';
/* 收復家鄉:每座城一局一封,不受 HM_CAT 限制;一年內只有第一封開視窗,其他的只放進信箱並在側邊提示(HM_POP)。戰爭結束的信也不佔額度,只要隔 HM_PGAP 天 */
const HM_POP=365,HM_PGAP=30,HM_BACK=150;/* 收復後幾天內可以寄 */const hmFree=c=>c==='back'||c==='peace'||c==='bill'||c==='price';/* 還清帳單一局只有一封,也不佔額度(0.66) */
const HM_YR=1,HM_GAP=120,HM_CAT=540,HM_FOREIGN=20;/* 和外國來信至少隔幾天 */
const HM_LOSS=5,HM_LOSS_D=[25,70],HM_CAS=.1;/* 同一個集團軍 30 天內被殲滅 5 個師;一年傷亡達到可動員人口的 10% */
function hmS(){return S.hm||(S.hm={n:0,last:-999,u:{},cat:{},loss:[],lost:{},back:{},mp:[],f:{},d0:S.day})}
function hmOn(){return !!(S&&S.exp&&S.player&&N_(S.player)&&N_(S.player).alive&&!(typeof window!=='undefined'&&window.CAPT==='nohome'))}
/* 我國的師被殲滅:記下日期、集團軍、地點 */
function hmLoss(d){if(!hmOn()||d.tag!==S.player)return;const N=N_(d.tag),A=(N.armies||[]).find(a=>a.id===d.army);hmS().loss.push({d:S.day,a:A?A.n:null,p:d.p})}
/* 工廠搬遷(東遷、內遷):真的搬了才記 */
function hmMoved(N,mil,civ,p){if(hmOn()&&N.tag===S.player&&mil+civ>0)hmS().rel={d:S.day,mil,civ,p}}
const hmHome=i=>P[i].tag===S.player&&!colonial(S.player,i);
const hmYm=d=>{const x=dateOf(d);return `${x.y}年${x.m}月`};
/* 每天記錄:本國城市失守與收復、國策完成日、戰爭開始與結束、每月傷亡累計 */
function hmTrack(){const H=hmS(),me=S.player,N=N_(me);
  for(let i=0;i<NL;i++){if(PV[i]<5||!hmHome(i))continue;const q=S.prov[i];if(atWar(me,q.c)){if(H.lost[i]==null)H.lost[i]=q.capD!=null&&S.day-q.capD<4000?q.capD:S.day;delete H.back[i]}else if(H.lost[i]!=null){if(q.c===me)H.back[i]={d:S.day,l:H.lost[i],b:(S.btLog||[]).some(r=>r.E===i&&r.d1>=H.lost[i]-3)};delete H.lost[i]}}
  const dn=N.focus&&N.focus.done||[];for(const f of ['sov_halt'])if(dn.includes(f)&&H.f[f]==null)H.f[f]=S.day===H.d0?-9999:S.day;/* 讀舊存檔時早就完成的不算剛完成 */
  if(N.war.length){const s=Math.min(...N.war.map(t=>S.warStart[[me,t].sort().join('-')]??S.day));if(H.ws==null||H.pe!=null){H.ws=s;H.wl=N.stat.mpLoss||0}delete H.pe}else if(H.ws!=null&&H.pe==null)H.pe=S.day;
  if(S.day%30===0){H.mp.push([S.day,N.stat.mpLoss||0]);while(H.mp.length>14)H.mp.shift()}
  while(H.loss.length&&S.day-H.loss[0].d>120)H.loss.shift()}
/* 首都兩省之內有敵軍控制的本土陸地省份,而且有敵軍的師 */
function hmCapNear(N){const c=N.capital;if(c==null||P[c].tag!==N.tag||S.prov[c].c!==N.tag)return null;let best=null;const seen=new Set([c]);let L=[c];for(let k=1;k<=2;k++){const M=[];for(const x of L)for(const y of NB[x]){if(y>=NL||seen.has(y))continue;seen.add(y);M.push(y);if(atWar(N.tag,S.prov[y].c)&&(S.at[y]||[]).some(u=>!u.sea&&atWar(N.tag,u.tag))){const d=km(c,y);if(d<=250&&(!best||d<best.d))best={d,k,p:y}}}L=M}return best}
/* 物價的兩封(0.78.27):只有文字,沒有通貨膨脹的規則。主要吃米的國家寫米店,其他寫麵包店;「一袋米」那封只有吃米的國家會收到(測試員的句子,一字不改)。排在最後面:當天有別的信就讓別的先寄;不佔一年一封,寄完也不讓別的信多等(hmSend 的 H.g0) */
const HM_RICE=new Set([...CHN_SET,'MAN','JAP','SIA','PHI','RAJ','NEP']),HM_PRICE1=730,HM_PRICE2=1460;
const HM_BAG='昨天能買一袋米,今天能買一碗。';
/* 這場戰爭裡本土有沒有丟過省份(大小都算) */
function hmLostAny(w0){const me=S.player;for(let i=0;i<NL;i++)if(hmHome(i)&&(atWar(me,S.prov[i].c)||((S.city&&S.city.L[i])||[]).some(l=>l[0]>=w0&&l[4]==='f'&&l[3]===me&&l[1]!==me)))return true;return false}
/* 今天成立的信:[優先, 類別, 內文, 寄件地, 事實說明] */
const HM_DOOR='他出門前,在門框上刻了孩子的身高。孩子今天高過那條線了。';
function hmList(){const H=hmS(),me=S.player,N=N_(me),R=[],m=dateOf(S.day).m,war=N.war.length>0,add=(p,c,x,f,w)=>{if(!H.u[x])R.push([p,c,x,f,w])};
  const w0=war?Math.min(...N.war.map(t=>S.warStart[[me,t].sort().join('-')]??S.day)):S.day,ws=S.day-w0/* 現在還在打的戰爭裡最早的那一場 */,big=t=>N.war.includes(t);const since=t=>S.day-(S.warStart[[me,t].sort().join('-')]??S.day);
  const lostHome=Object.keys(H.lost).map(Number).filter(i=>atWar(me,S.prov[i].c)&&pname(i)!=='南京').sort((a,b)=>PV[b]-PV[a]);
  const mine=Object.keys(N.lines||{}).length?N.lines:[];const plane=mine.some(l=>['ftr','cas','bmb','nav'].includes(l.eq)&&l.f>0);
  /* 小國的工廠完工,一局一次(small.js) */{const q=facLetter();if(q)add(4,'fac',...q)}
  // 部隊被殲滅:同一個集團軍,最近 25~70 天內
  if(war){const g={};for(const x of H.loss){const a=S.day-x.d;if(a>=HM_LOSS_D[0]&&a<=HM_LOSS_D[1]){const k=x.a||'';(g[k]=g[k]||[]).push(x)}}
    const k=Object.keys(g).filter(k=>g[k].length>=HM_LOSS).sort((a,b)=>g[b].length-g[a].length)[0];if(k!=null){const z=g[k],cnt={};for(const x of z)cnt[x.p]=(cnt[x.p]||0)+1;const p=+Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0],w=`${hmYm(z[0].d)},${k||'我軍'}有 ${z.length} 個師被殲滅,多數在${pname(p)}。`;
      if(k)add(9,'loss',`我兒子在${k}。上個月起沒有信來了。我只想知道一件事:他現在在哪個部隊?`,null,w);
      add(9,'loss',`寄去${pname(p)}的包裹退回來了,上面寫著「查無此單位」。裡面是襪子。請問要改寄到哪裡?`,null,w);
      add(9,'loss','名單上有三個人和他同名。能不能請你們再看一次?',null,w)}}
  // 傷亡很高:最近一年
  if(war){const a=H.mp.find(x=>S.day-x[0]<=370),pop=mobPop(N),n=a?(N.stat.mpLoss||0)-a[1]:0;if(a&&S.day-a[0]>=180&&pop>0&&n>=pop*HM_CAS){const w=`最近 ${Math.round((S.day-a[0])/30)} 個月,我國傷亡約 ${Math.round(n/10)} 萬人。`;
      add(5,'cas','郵差現在走到我們這條街,會先把帽子拿下來。大家看到帽子,就知道不是普通的信。',null,w);
      add(5,'cas','村裡以前拍過一張合照。現在我們用它來數,還有幾個人沒回來。',null,w)}}
  // 首都危險
  if(war){const e=hmCapNear(N);if(e){const c=pname(N.capital),w=`敵軍離${c}約 ${Math.round(e.d)} 公里。`;
      const bt=typeof BT!=='undefined'&&BT.get(N.capital);/* 首都正在打仗,或敵軍在 100 公里內,才聽得到砲聲 */if(e.d<=100||bt&&atWar(me,bt.at)&&S.day-(bt.seen||0)<=3)add(8,'cap','晚上不用開窗,也聽得到砲聲。奶奶說那是打雷。我們都沒有說她錯。',c,w);
      add(8,'cap','學校今天沒有上課。老師教我們怎麼把課本埋起來,說以後還要挖出來用。',c,w)}}
  // 收復家鄉:失守 60 天以上,收復 15~150 天,現在還在我國手上,旁邊沒有敵軍控制的省份
  for(const k of Object.keys(H.back).sort((a,b)=>PV[b]-PV[a])){const i=+k,b=H.back[k],a=S.day-b.d;if(a>HM_BACK){delete H.back[k];continue}if(a<15||b.d-b.l<60||S.prov[i].c!==me||pname(i)==='南京'||NB[i].some(y=>y<NL&&atWar(me,S.prov[y].c)))continue;const c=pname(i),w=`${c}在${hmYm(b.l)}失守,${hmYm(b.d)}收復。`;if(Object.keys(H.u).some(x=>x.startsWith(`我們回到${c}了。`)))continue;/* 這座城寄過了 */
    if(b.b)add(7,'back',`我們回到${c}了。房子沒有了,門還在。我先生說,門還在就算回家。`,c,w);else add(7,'back',`我們回到${c}了。街上的路牌換過,我們還是照原來的路走回家。鑰匙還能用。`,c,w);break}
  // 家鄉被佔領 90 天以上(託人帶出來的信)
  {const i=lostHome.find(i=>S.day-H.lost[i]>=90);if(i!=null)add(4,'occ',`我們還住在原來的地方。收音機藏在櫃子後面,聲音開得很小。這封信是託人帶出來的,請不要回信。`,pname(i),`${pname(i)}從${hmYm(H.lost[i])}起被${nm(S.prov[i].c)}佔領。`)}
  // 被轟炸
  if(war&&(N.bombDmg||0)>=.05)add(4,'bomb','地下室的椅子,大家都有固定的位子了。空著的那一張,沒有人去坐。',null,`敵機轟炸讓我國工業減少 ${Math.round(N.bombDmg*100)}%。`);
  // 戰爭打了三年以上
  if(war&&ws>=1095){const w=`戰爭從${hmYm(w0)}打到現在。`;if((N.bombDmg||0)>.01)add(3,'long','孩子問我,戰爭以前的晚上是什麼樣子。我說,窗戶是亮的。',null,w);
    add(3,'long',HM_DOOR,null,w)}
  // 物價:打滿兩年;打滿四年而且本土丟過省份
  if(war&&ws>=HM_PRICE1&&!H.u[HM_BAG]){const w=`戰爭從${hmYm(w0)}打到現在。`,rice=HM_RICE.has(me);if(rice&&ws>=HM_PRICE2&&hmLostAny(w0))add(2,'price',HM_BAG,null,w);add(1,'price',`${rice?'米':'麵包'}店的價錢牌改用粉筆寫了。老闆說,這樣比較好擦。`,null,w)}
  // 停戰:打了一年以上的戰爭結束 10~60 天,沒有新的戰爭
  if(!war&&!N.over&&H.pe!=null&&S.day-H.pe>=10&&S.day-H.pe<=60&&H.pe-H.ws>=365){const w=`我國的戰爭在${hmYm(H.pe)}結束。`;
    /* 門框那家人的第二封:這一局收過第一封才寄,排在另外兩封前面(0.78.21)。不看傷亡門檻:小國打滿四年也到不了 50k(芬蘭 1945 年只有 11k),會永遠收不到 */if(H.u[HM_DOOR])add(9,'peace','他回來了。他站在門框前,重新刻了一條線。這次,手得舉得比自己還高。',null,w);
    if((N.stat.mpLoss||0)-(H.wl||0)>=50){add(8,'peace','我把他的椅子搬回桌邊了。請問,他們什麼時候可以回家?',null,w);add(8,'peace','今天的晚報沒有地圖。大家都不太會看了。',null,w)}}
  // 沒有靠打仗,把擴軍的帳還清了:「帳還清了」還有效、今天也沒有欠款才寄。不佔一年一封的額度
  if(N.bill&&N.bill.clr!=null&&hasSpirit(N,'bill_free')&&!(N.bill.d>0)&&!(N.bill.mf>0))add(8,'bill','帳本上最後一行是零。我又算了一遍,還是零。沒有人來慶祝,會計科只多煮了一壺咖啡。',null,`${hmYm(N.bill.clr)},我國還清了擴軍的帳單。`);
  // ---- 各國自己的信 ----
  if(me==='SOV'&&H.f.sov_halt>0&&S.day-H.f.sov_halt>=30&&S.day-H.f.sov_halt<=150)add(6,'nat','昨晚樓梯有腳步聲。我們都醒了,沒有人說話。後來才知道,是樓上的人回家了。',S.prov[N.capital].c===me?pname(N.capital):null,`${hmYm(H.f.sov_halt)},我國停止了清洗。`);
  if(H.rel&&S.day-H.rel.d>=15&&S.day-H.rel.d<=75&&S.prov[H.rel.p].c===me){const c=pname(H.rel.p),w=`${hmYm(H.rel.d)},我國把 ${H.rel.mil+H.rel.civ} 座工廠搬到後方。`;
    if(me==='SOV')add(7,'nat',`機器先到,屋頂還沒到。我們在${m>=11||m<=3?'雪裡':'露天'}開工。手套請多寄一些,小號的。`,c,w);
    if(me==='CHI')add(7,'nat',['重慶','成都','宜賓','萬縣','宜昌'].includes(c)?'機器拆成一塊一塊,編了號,用木船拉上來。少了一顆螺絲,全廠的人在江邊找了一天。':'機器拆成一塊一塊,編了號,用牛車拉進來。少了一顆螺絲,全廠的人沿路找了一天。',c,w)}
  if(me==='CHI'&&big('JAP')&&lostHome.length>=8&&S.day-Math.min(...lostHome.map(i=>H.lost[i]))>=180)add(6,'nat','我們把學校搬到山裡了,黑板是門板漆的。今天教地理。地圖上的省,我們一個都沒有擦掉。',null,`我國有 ${lostHome.length} 座城市被敵軍佔領。`);
  if(me==='GER'&&big('SOV')&&(m===12||m===1)&&since('SOV')>=60&&S.units.some(u=>u.tag===me&&!u.sea&&P[u.p].tag==='SOV'))add(6,'nat','我們把滑雪衣和毛襪都交出去了。收東西的人說,東邊已經下雪了。',null,'我軍正在蘇聯境內過冬。');
  if(me==='ENG'&&big('GER')&&since('GER')>=10&&since('GER')<=100&&!lostHome.length)add(6,'nat','媽媽在我的外套上別了一張名牌,送我上火車。這裡的人對我很好。請問名牌什麼時候可以拿下來?',null,`我國在${hmYm(S.day-since('GER'))}和德國開戰。`);
  if(me==='FRA'&&big('GER')&&since('GER')>=60&&since('GER')<=300&&!lostHome.length&&(N.stat.mpLoss||0)-(H.wl||0)<60)add(6,'nat','他說前線很安靜,大家在種玫瑰。我不知道該不該放心。',null,`我國和德國開戰 ${since('GER')} 天,本土沒有城市失守。`);
  if(me==='ITA'&&war&&ws>=365)add(6,'nat','他們說很快就會結束,所以我把他的大衣收起來了。今天又拿出來曬。',null,`戰爭從${hmYm(w0)}打到現在。`);
  if(me==='USA'&&war&&ws>=180&&plane)add(6,'nat','我以前縫裙子,現在做機翼。尺寸大很多,線還是要走直的。',null,'我國的工廠正在生產飛機。');
  if(me==='JAP'&&war&&ws>=730&&plane&&dateOf(S.day).y>=1941)add(6,'nat','家裡的鍋子交上去了。孩子問,會變成飛機的哪一個部分。我說,翅膀。',null,'我國的工廠正在生產飛機。');
  return R}
/* 今年寄過幾封一般的信。舊存檔沒有這個紀錄:最後一封在今年就算 1 封 */
function hmYr(H){const y=dateOf(S.day).y;if(!H.yr)H.yr={y,n:H.n>0&&H.last>=0&&dateOf(H.last).y===y?1:0};if(H.yr.y!==y)H.yr={y,n:0};return H.yr}
/* 信裡沒有寫地點的,郵戳蓋哪座城:首都,不在手上就換還控制著的最大本土城市(mailFrom)。信裡說人在鄉下、山裡的不蓋城市;做機翼的蓋軍工廠最多的城市。只影響郵戳 */
const HM_RURAL=['村裡以前','我們把學校搬到山裡','媽媽在我的外套上'],hmRural=x=>HM_RURAL.some(s=>x.startsWith(s));
function hmCity(x){if(hmRural(x)||typeof mailFrom!=='function')return null;const me=S.player;if(x.includes('現在做機翼')){let b=-1;for(let i=0;i<NL;i++)if(PV[i]>=3&&hmHome(i)&&S.prov[i].c===me&&(b<0||S.prov[i].mil>S.prov[b].mil))b=i;if(b>=0)return pname(b)}const i=mailFrom(me);return i>=0?pname(i):null}
function hmSend(){const H=hmS();if(S.day-H.last<HM_PGAP||S.ltr&&S.day-S.ltr.last<HM_FOREIGN)return;
  if(typeof UI!=='undefined'&&(UI.evOpen||UI.evq&&UI.evq.length||(UI.pauseList||[]).some(x=>x.pr>=4)))return;
  const Y=hmYr(H),g0=H.g0??H.last/* 上一封不是物價信的日子 */;const q=hmList().filter(x=>x[1]==='peace'||x[1]==='bill'||S.day-(x[1]==='price'?H.last:g0)>=HM_GAP).filter(x=>hmFree(x[1])||Y.n<HM_YR).filter(x=>x[1]==='back'||H.cat[x[1]]==null||S.day-H.cat[x[1]]>=HM_CAT).sort((a,b)=>b[0]-a[0])[0];if(!q)return;const[,c,x,f,w]=q;H.n++;if(!hmFree(c))Y.n++;const quiet=c==='back'&&H.pop!=null&&S.day-H.pop<HM_POP;if(c==='back'&&!quiet)H.pop=S.day;if(c==='price')H.g0=g0;else delete H.g0;H.last=S.day;H.u[x]=1;H.cat[c]=S.day;
  const me=S.player,ti=f?`國內來信(${f})`:'國內來信';mailAdd(me,ti,x,w,f?null:hmCity(x));chron(`${ti}:${x}`,'mail');log(`${ti}:${x}`,'');if(typeof window!=='undefined'&&window.ltrShow)window.ltrShow(me,ti,`${x}\n\n(${w})`,quiet)}
/* 敵國士兵沒寄出的家書(0.84.1):我軍殲滅一個離家很遠的敵國師以後,在戰場上撿到。所有國家規則相同,一局最多一封,只有文字。CAPT=nofar 關閉。
   離家很遠 = 離那一國首都 FAR.KM 公里以上,而且 FAR.NEAR 公里內沒有它原本的土地或它附屬國的土地(蘇聯師在滿洲不算);志願軍算派出國。S.far={d,p,t:哪一國} 等著寄,{end:1} 寄過了 */
const FAR={KM:4000,NEAR:1500,WAIT:3,TTL:60};
const FAR_L=['親愛的媽媽,我也不知道這裡是哪裡。地圖上有,但是我們沒有人會唸。','這裡的人問我從哪裡來。我指給他看,地圖不夠大。','出發的時候說只是站崗。沒有人說,是站在這麼遠的地方。'];
function farLoss(d,by){if(!hmOn()||by!==S.player||S.far||window.CAPT==='nofar')return;const t=d.vol||d.tag,N=N_(t),c=N&&(N.cap0!=null?N.cap0:N.capital);if(c==null||c<0||km(c,d.p)<FAR.KM)return;
  for(let q=0;q<NL;q++){const o=P[q].tag;if((o===t||o&&N_(o)&&N_(o).over===t)&&km(q,d.p)<FAR.NEAR)return}
  S.far={d:S.day,p:d.p,t,n:nm(t)}}
function farSend(){const F=S.far;if(!F||F.end||S.day<F.d+FAR.WAIT)return;if(S.day>F.d+FAR.TTL){delete S.far;return}/* 一直有別的信:這次不寄,以後再撿到還可以 */
  if(S.hm&&S.hm.last===S.day||S.ltr&&S.ltr.last===S.day)return;if(typeof UI!=='undefined'&&(UI.evOpen||UI.evq&&UI.evq.length||(UI.pauseList||[]).some(x=>x.pr>=4)))return;
  const x=FAR_L[Math.floor(rh('farltr')*FAR_L.length)%FAR_L.length],ti='沒有寄出的信',w=`${hmYm(F.d)},我軍在${pname(F.p)}殲滅了${F.n}的部隊。這封信是在那裡撿到的。`;S.far={end:1};
  mailAdd(F.t,ti,x,w);mailBox()[mailBox().length-1].ns=1;chron(`${ti}:${x}`,'mail');log(`${ti}:${x}`,'');if(typeof window!=='undefined'&&window.ltrShow)window.ltrShow(F.t,ti,`${x}\n\n(${w})`)}
{const o=window.step;window.step=function(){const r=o.apply(this,arguments);try{if(hmOn()){hmTrack();hmSend();farSend()}}catch(e){if(!window._hmErr){window._hmErr=1;console.error(e)}}return r}}
