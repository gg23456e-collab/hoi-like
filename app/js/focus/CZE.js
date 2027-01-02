// 捷克斯洛伐克專屬國策(0.115.0):誰會來。文字和數值(使用者 2027-01-02 同意)。設計:docs/待辦.md。首都丟了、戰後兩組照樣適用(SMALL_TREE)。CAPT=nocze 恢復通用國策;舊存檔已經在走通用國策的,照舊走完
'use strict';
const CZX={INF:300,ART:20,MOVE:3,STOP:30,GATE:.1};
/* 送一列火車:步兵裝備和火砲從庫存扣,送給對方 */
function czTrainGo(N,t){const T=N_(t);if(!T||!T.alive)return;for(const[k,n]of[['inf',CZX.INF],['art',CZX.ART]]){const x=Math.min(n,Math.floor(N.stock[k]||0));if(x<=0)continue;const ga=genTakeProp(N,k,x);aidGift(T,k,x,ga)}N.czTrain=t;
  if([N.tag,t].includes(S.player))log(`一列火車從${nm(N.tag)}開往${nm(t)}:步兵裝備 ${CZX.INF}、火砲 ${CZX.ART}。`,'good','dip')}
const czTrainC=t=>({f:N=>alive(t)&&!atWar(N.tag,t)&&(N.stock.inf||0)>=CZX.INF&&(N.stock.art||0)>=CZX.ART,get t(){return `${nm(t)}還在,庫存有步兵裝備 ${CZX.INF}、火砲 ${CZX.ART}`}});
/* 把機器搬上火車:和敵人相鄰的省,工廠拆走,停工後裝到離敵人最遠、有空格的本國省 */
function czMoveGo(N){const m={mil:0,civ:0};let n=0;for(const k of['mil','civ'])for(let i=0;i<NL&&n<CZX.MOVE;i++){const q=S.prov[i];if(q.c!==N.tag||q.o!==N.tag||!hostileAdj(N.tag,i))continue;while(q[k]>0&&n<CZX.MOVE){q[k]--;m[k]++;n++}}
  if(!n){if(N.tag===S.player)log('和敵人相鄰的省份沒有工廠可以搬。','');return}N.czMv={d:S.day+CZX.STOP,...m};refreshAll();if(N.tag===S.player)log(`${n} 座工廠的機器上了火車,${CZX.STOP} 天後在東邊重新開工。第 417 號是牆上的鐘。`,'good')}
function czMoveDay(){for(const N of Object.values(S.nations)){const m=N.czMv;if(!m||!N.alive||S.day<m.d)continue;const D=i=>{let d=1e9;for(let j=0;j<NL;j++)if(atWar(N.tag,S.prov[j].c)){const x=km(i,j);if(x<d)d=x}return d};
    const L=[];for(let i=0;i<NL;i++){const q=S.prov[i];if(q.c===N.tag&&q.o===N.tag&&!hostileAdj(N.tag,i)&&q.civ+q.mil+q.dock<q.sl)L.push([D(i),i])}L.sort((a,b)=>b[0]-a[0]);let k=0;const at=new Set();
    for(const[,i]of L){const q=S.prov[i];while((m.mil||m.civ)&&q.civ+q.mil+q.dock<q.sl){const z=m.mil?'mil':'civ';m[z]--;q[z]++;k++;at.add(i)}if(!m.mil&&!m.civ)break}
    if(!m.mil&&!m.civ)delete N.czMv;if(k){refreshAll();if(N.tag===S.player)log(`搬來的 ${k} 座工廠在${[...at].map(pname).join('、')}開工了。`,'good')}}}
{const o=window.step;window.step=function(){const r=o.apply(this,arguments);try{czMoveDay()}catch(e){if(!window._czErr){window._czErr=1;console.error(e)}}return r}}
/* 開門:來幫忙的師(一起守的國家和盟友)在它的本土防禦 +10% */
function czGate(u,E){const t=P[E]&&P[E].tag,N=t!==u.tag&&N_(t);return N&&N.czGate&&S.prov[E].c===t&&withus(u.tag,t)?1+CZX.GATE:1}
const czOK={f:()=>!!S.fired.munichOK,t:'接受了慕尼黑協定'};
FOCUS2.CZE=()=>[
  {id:'cz_plzen',n:'皮爾森的工廠',branch:'ind',tier:'l',x:0,y:0,ai:1,d:'工廠的汽笛一天響四次。鎮上的人用它對時,也用它叫小孩回家吃飯。',fx:[['build','civ',1],['build','mil',1]]},
  {id:'cz_rail',n:'鐵路往東修',branch:'ind',tier:'l',x:0,y:1,req:['cz_plzen'],ai:5,d:'東邊的車站剛蓋好,時刻表上只有兩班車。站長說,先把鐘掛上去。',fx:[['build','civ',2]]},
  {id:'cz_tank',n:'輕戰車',branch:'ind',tier:'m',x:0,y:2,req:['cz_plzen'],ai:6,d:'試車的那天下雨。駕駛員說,裡面比外面乾,就是聽不到別人說話。',fx:[['build','mil',1],['rboost','arm']]},
  {id:'cz_fly',n:'飛行俱樂部',branch:'mil',tier:'m',x:1,y:0,ai:2,d:'會員證上寫著:週日上午開放。最近每天早上都有人來。',fx:[['stock','ftr',50],['build','mil',1]]},
  {id:'cz_map',n:'地圖室',branch:'mil',tier:'m',x:1,y:1,req:['cz_fly'],ai:7,d:'牆上的地圖換成比較大張的。山還是那些山,只是看得更清楚。',fx:[['fn','特工 +1',N=>FX.spy(N)],['rboost','doc']]},
  {id:'cz_fort',n:'邊境的碉堡',branch:'mil',tier:'m',x:1,y:2,req:['cz_map'],ai:8,d:'碉堡的門很重,要兩個人推。入口貼了一張紙:進來請擦鞋。',fx:[['fort',['GER','AUS'],1]]},
  {id:'cz_may',n:'五月的動員',branch:'mil',tier:'s',x:1,y:3,req:['cz_fort'],avail:CND.gone('AUS'),ai:3,d:'通知是晚上貼的。到早上,大部分的人已經在車站了。',fx:[['div',2],['mp',50],['ws',.1]]},
  {id:'cz_seven',n:'每天晚上七點',branch:'pol',tier:'s',x:2,y:0,ai:3,d:'七點播新聞,七點十五分播舞曲。很多人是為了舞曲才打開的。',fx:[['stab',.1]]},
  {id:'cz_london',n:'問問倫敦',branch:'dip',tier:'s',x:2,y:1,req:['cz_seven'],ai:10,d:'倫敦回信了。信紙很好。',fx:[['pp',100]]},
  {id:'cz_entente',n:'小協約國',branch:'dip',tier:'s',x:3,y:0,ai:4,d:'三個國家的外交部長每年見一次面。今年多約了一次,沒有寫在公報上。',fx:[['fn','羅馬尼亞和南斯拉夫更願意接電話:收到「不接受就開戰」的要求時,可以先打電話問它們來不來(評估 +15)',()=>{}]]},
  {id:'cz_train_r',n:'開往布加勒斯特的火車',branch:'dip',tier:'s',x:3,y:1,req:['cz_entente'],excl:['cz_train_y'],avail:czTrainC('ROM'),ai:9,d:'貨單上寫著「機械零件」。邊境的人看了一眼箱子的長度,蓋了章。',fx:[['fn',`送給羅馬尼亞步兵裝備 ${CZX.INF}、火砲 ${CZX.ART}(從庫存扣)。之後打電話給它,評估 +15`,N=>czTrainGo(N,'ROM')]]},
  {id:'cz_train_y',n:'開往貝爾格勒的火車',branch:'dip',tier:'s',x:4,y:1,req:['cz_entente'],excl:['cz_train_r'],avail:czTrainC('YUG'),ai:11,d:'這列車要換三次車頭。每一站的人都問,裡面是什麼。',fx:[['fn',`送給南斯拉夫步兵裝備 ${CZX.INF}、火砲 ${CZX.ART}(從庫存扣)。之後打電話給它,評估 +15`,N=>czTrainGo(N,'YUG')]]},
  {id:'cz_radio',n:'布拉格還在廣播',branch:'pol',tier:'s',x:0,y:4,avail:CND.atWarWith('GER'),ai:0,d:'今天的新聞和昨天一樣:我們還在這裡。',fx:[['stab',.05],['ws',.1]]},
  {id:'cz_move',n:'把機器搬上火車',branch:'ind',tier:'m',x:1,y:4,req:['cz_radio'],avail:CND.atWarWith('GER'),ai:0,d:'每個零件都貼了號碼。第 417 號是牆上的鐘。',fx:[['fn',`和敵人相鄰的省份,最多 ${CZX.MOVE} 座工廠(軍工廠先)搬到離敵人最遠、還有空格的本國省份;停工 ${CZX.STOP} 天`,czMoveGo]]},
  {id:'cz_gate',n:'開門',branch:'dip',tier:'s',x:2,y:4,req:['cz_radio'],avail:CND.atWarWith('GER'),ai:0,d:'科希策車站多了一塊牌子,寫的是他們的字。拼錯了一個,沒有人去改。',fx:[['fn','來幫忙的師(一起守的國家和盟友)在我國本土防禦 +10%',N=>{N.czGate=1}]]},
  {id:'cz_fort2',n:'新的碉堡',branch:'mil',tier:'m',x:3,y:4,excl:['cz_school'],avail:CND.all(czOK,CND.peace()),ai:21,d:'舊的那些,鑰匙已經交出去了。',fx:[['fort',['GER'],1],['ws',.05]]},
  {id:'cz_school',n:'拿去蓋學校',branch:'ind',tier:'m',x:4,y:4,excl:['cz_fort2'],avail:CND.all(czOK,CND.peace()),ai:20,d:'水泥本來是要做碉堡的。窗戶所以開得有點小。',fx:[['build','civ',1],['stab',.1]]},
  {id:'cz_slovak',n:'布拉提斯拉瓦的議會',branch:'pol',tier:'s',x:3,y:5,reqAny:['cz_fort2','cz_school'],avail:CND.peace(),ai:22,d:'第一天開會,大家花了一個上午決定誰坐哪裡。下午就很快了。',fx:[['stab',.05],['pp',50]]},
];
