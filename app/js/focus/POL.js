// 波蘭專屬國策(0.116.0):誰會真的來。文字和數值(使用者 2027-01-02 同意)。設計:docs/待辦.md。首都丟了、戰後兩組照樣適用(SMALL_TREE)。CAPT=nopol 恢復通用國策;舊存檔已經在走通用國策的,照舊走完
'use strict';
const PLX={TEL:15,TESCH:-10,SAW:.03,SAWN:5,LATE:15,LATEWS:-.05,ASK:30,NAP:365,GIVE:-.1,EAST:30,FLY:.03};
const plOn=()=>!!S&&!!S.exp&&!(typeof window!=='undefined'&&window.CAPT==='nopol');
const plLog=(...a)=>{(S.plL=S.plL||[]).push([S.day,...a])};
const plDid=(N,id)=>!!(N&&N.focus&&(N.focus.done||[]).includes(id));
const plAfter=(y,m,d)=>({f:()=>S.day>=dayOf(y,m,d),t:`${y} 年 ${m} 月${d>1?` ${d} 日`:''}起`});
/* 一年內:免得 1943 年復國的捷克還被問(0.116.0 試跑種子 473) */
const plMun=()=>({f:()=>!!S.fired.munichOK&&S.day-((S.firedD||{}).munich??S.day)<=365,t:'慕尼黑協定之後一年內'});
Object.assign(SPIRITS,{
  pl_east:{n:'往東邊退',d:'路上的人都往同一個方向走。沒有人問還有多遠。',m:{homeMove:.25},end:N=>!N.war.length,endTxt:'停戰'},
  pl_fly:{n:'波蘭中隊',d:'地圖是借來的。油剛好夠。',m:{air:PLX.FLY},end:N=>!N.war.includes('GER'),endTxt:'和德國停戰'},
});
/* 中央工業區:離德國和蘇聯最遠的本國省份 */
function plFar(N){const F=[];for(let j=0;j<NL;j++)if(['GER','SOV'].includes(S.prov[j].c))F.push(j);let b=-1,bd=-1;for(let i=0;i<NL;i++){const q=S.prov[i];if(q.c!==N.tag||q.o!==N.tag||P[i].tag!==N.tag||hostileAdj(N.tag,i))continue;let d=1e9;for(const j of F){const x=km(i,j);if(x<d)d=x}if(d>bd){bd=d;b=i}}return b}
function plCop(N){const i=plFar(N);if(i<0){FX.build(N,'civ',1);FX.build(N,'mil',1);return}const q=S.prov[i];q.civ++;q.mil++;if(q.civ+q.mil+q.dock>q.sl)q.sl=q.civ+q.mil+q.dock;refreshAll();if(N.tag===S.player)log(`中央工業區在${pname(i)}開工:民用工廠 +1、軍工廠 +1。`,'good')}
/* 切欣:向捷克斯洛伐克要俄斯特拉發 */
const plTp=()=>provByCity('俄斯特拉發');
const PL_TC={f:N=>{const p=plTp();return !(S.czK&&N.ai)&&alive('CZE')&&!atWar(N.tag,'CZE')&&!allied(N.tag,'CZE')&&p>=0&&S.prov[p].c==='CZE'&&S.prov[p].o==='CZE'},t:'捷克斯洛伐克還在、不是盟友,而且控制俄斯特拉發'};
function plTesch(N){const t=N.tag,p=plTp();if(!PL_TC.f(N))return;N.plCz=S.day;const q=S.prov[p],w=`民用工廠 ${q.civ}、軍工廠 ${q.mil}`;
  telAsk(t,'CZE',`${nm(t)}要俄斯特拉發`,`${nm(t)}趁我國剛割讓蘇台德,要求割讓俄斯特拉發(${w})。\n\n接受:失去俄斯特拉發。\n拒絕並抵抗:${nm(t)}立刻宣戰。`,[
    ['接受',()=>{cede([p],t);plLog('tesch');log(`捷克斯洛伐克把俄斯特拉發割讓給${nm(t)}。`,'big')}],
    ['拒絕並抵抗',()=>{declareWar(t,'CZE');log(`捷克斯洛伐克拒絕割讓俄斯特拉發,${nm(t)}宣戰。`,'big')}]],0)}
/* 一起打的國家:和我國打同一個敵人,而且同陣營、一起守,或保證過我國 */
const plPal=(t,e)=>Object.values(S.nations).filter(X=>X.alive&&X.tag!==t&&X.tag!==e&&atWar(X.tag,e)&&!atWar(X.tag,t)&&(allied(t,X.tag)||X.guar.includes(t)||withus(X.tag,t))).map(X=>X.tag);
/* 數日子(巴黎的借款):盟友每開始一次進攻,我國穩定度和戰爭支持增加;開戰滿 15 天沒有人動,戰爭支持減少。一場戰爭算一次 */
function plCount(){for(const N of Object.values(S.nations)){if(!N.alive||N.over/* 別國的附屬國不算 */||!plDid(N,'pl_loan')){if(N.plW)delete N.plW;continue}if(!N.war.length){if(N.plW)delete N.plW;continue}
  const W=N.plW=N.plW||{d:S.day,n:0,on:[]},E=new Set(N.war),pals=new Set(N.war.flatMap(e=>plPal(N.tag,e))),on=[];
  for(const b of S.battles||[]){if(!pals.has(b.at)||!E.has(b.dt))continue;const k=b.at+b.E;if(on.includes(k))continue;on.push(k);if(W.on.includes(k)||W.n>=PLX.SAWN)continue;W.n++;plLog('saw',b.at,b.E);FX.stab(N,PLX.SAW);FX.ws(N,PLX.SAW);
    if(N.tag===S.player)log(`數日子:${nm(b.at)}開始進攻${pname(b.E)}。我國穩定度 +3%、戰爭支持 +3%(第 ${W.n} 次,最多 ${PLX.SAWN} 次)。`,'good','dip')}
  W.on=on;if(!W.n&&!W.l&&S.day-W.d>=PLX.LATE){W.l=1;plLog('late');FX.ws(N,PLX.LATEWS);if(N.tag===S.player)log(`數日子:開戰滿 ${PLX.LATE} 天,還沒有盟友進攻。我國戰爭支持 −5%。`,'warn','dip')}}}
/* 布加勒斯特的橋:投降當下,在羅馬尼亞邊境的師過橋,換上盟友的旗(要在退出陣營之前) */
function plCross(t){const N=N_(t);if(!plOn()||!plDid(N,'pl_bridge')||!alive('ROM')||atWar('ROM',t)||N.war.some(e=>allied('ROM',e)))return;
  const A=[...new Set(N.war.flatMap(e=>plPal(t,e)))].filter(x=>{const X=N_(x);return X.capital!=null&&S.prov[X.capital].c===x}).sort((a,b)=>N_(b).cMil-N_(a).cMil);if(!A.length)return;const a=A[0];let n=0;
  for(const u of S.units)if(u.tag===t&&!u.dead&&!u.sea&&!u.vol&&NB[u.p].some(q=>S.prov[q]&&S.prov[q].c==='ROM')){u.tag=a;u.p=N_(a).capital;u.army=null;u.path=[];u.att=null;u.hg=u.og=null;u.gar=null;n++}
  if(n){rebuildIndex();plLog('cross',a,n);if([t,a].includes(S.player)||allied(S.player,a)||atWar(S.player,t))log(`${nm(t)}投降了,但是 ${n} 個師過了羅馬尼亞的橋,換上${nm(a)}的旗繼續作戰。`,'big')}}
/* 德國來要但澤:只問玩家的波蘭(電腦的波蘭一定拒絕,等於照舊),慕尼黑後 30 天,一局一次 */
function plDanzig(){const N=N_('POL');if(S.player!=='POL'||S.plDz||!N||!N.alive||N.ai||!S.fired.munichOK)return;S.plMu=S.plMu||S.day;if(S.day-S.plMu<PLX.ASK||S.conf||typeof UI!=='undefined'&&UI.evOpen)return;
  if(!alive('GER')||N.over||atWar('GER','POL')||allied('GER','POL')||eventBlocked('weiss')||!alive('DAN')||N_('DAN').over||S.prov[N_('DAN').capital].c!=='DAN')return;S.plDz='ask';
  const g=['ENG','FRA'].filter(t=>alive(t)).map(nm).join('、');
  ask('POL','德國來要但澤',`德國的代表說,但澤本來就是德國的城市。\n\n・給他:但澤併入德國,德國 ${PLX.NAP} 天內不打我國;${g?`${g}不再保證我國;`:''}我國穩定度 −10%、戰爭支持 −10%。\n・不給:照舊。德國之後可能會打過來。`,[
    ['不給',()=>{S.plDz='no';log('我國拒絕了德國對但澤的要求。','big')}],
    ['給他',()=>{S.plDz='yes';if(alive('DAN'))annex('GER','DAN','波蘭同意德國的要求。');addNap('GER','POL',PLX.NAP);for(const t of['ENG','FRA'])if(N_(t))N_(t).guar=N_(t).guar.filter(x=>x!=='POL');FX.stab(N_('POL'),PLX.GIVE);FX.ws(N_('POL'),PLX.GIVE);log(`我國同意把但澤交給德國。兩國 ${PLX.NAP} 天內互不侵犯。`,'big')}]],0)}
/* 給了但澤:英法不再保證 */
const plNoGuar=(a,t)=>t==='POL'&&S.plDz==='yes'&&(a==='ENG'||a==='FRA');
/* 開戰那天打電話:玩家的波蘭被攻擊時,可以打給附近沒有加入陣營的小國。評分和規則同「先打電話」 */
function plPhone(){const N=N_('POL');if(S.player!=='POL'||!N||!N.alive||N.ai||!telOn()||S.plTel||typeof UI!=='undefined'&&UI.evOpen)return;const a=['GER','SOV'].find(x=>alive(x)&&atWar(x,'POL')&&S.day-((S.warStart||{})[[x,'POL'].sort().join('-')]??-99)<=3&&(S.warBy||{})[[x,'POL'].sort().join('-')]!=='POL');if(!a||!telList(a,'POL').length)return;S.plTel=S.day;
  S.tel={a,b:'POL',yes:[],no:[]};const left=()=>telList(a,'POL').filter(x=>!S.tel.yes.includes(x.t)&&!S.tel.no.includes(x.t));
  const show=()=>{const L=left();if(!L.length){telJoin(a,'POL');return}const row=x=>`・${nm(x.t)}(${bkDv(x.t)} 個師):${telRows(a,'POL',x.t).map(r=>`${r[0]} ${r[1]>0?'+':'−'}${Math.abs(r[1])}`).join('、')||'沒有特別的理由'} → 合計 ${x.v}${(k=>k.length?`。它參戰的話,${k.map(nm).join('、')}可能也會打過來`:'')(telRisk(a,x.t))}`;
    ask('POL','打電話',`${nm(a)}打過來了。電話還通。滿 ${TELX.NEED} 分的國家會來。\n\n${L.map(row).join('\n')}\n\n答應的國家,掛上電話後馬上參戰,部隊可以互相進出;一年內雙方都不能單獨談和。${S.tel.yes.length?`\n\n已經答應:${S.tel.yes.map(nm).join('、')}。`:''}`,[...L.map(x=>[`打給${nm(x.t)}`,()=>call(x.t)]),['放下電話',()=>telJoin(a,'POL')]],0)};
  const call=t=>{const ok=telSum(a,'POL',t)>=TELX.NEED;(ok?S.tel.yes:S.tel.no).push(t);ask('POL',nm(t),`${telSay(t,ok,'POL')}\n\n${nm(t)}${ok?'答應了':'沒有答應'}。`,[['放下電話',show]],0)};show()}
/* 往西邊靠:德國答應以後才給但澤 */
const PL_NCOM={f:N=>N.ideo!=='com',t:'我國不是共產政體'};
function plWest(N){const f=alive('GER')&&N_('GER').fac;if(!f)return;joinAsk(N.tag,f,()=>{if(N.fac!==f)return;const D=N_('DAN');if(alive('DAN')&&D.ai&&!D.over&&!atWar('GER','DAN'))annex('GER','DAN','波蘭和德國站到同一邊。');FX.joinWars(N)})}
/* 聖誕節的旗 */
function plXmas(){const N=N_('POL');if(S.player!=='POL'||S.plX||!N||!N.alive||S.day!==dayOf(1939,12,25))return;const w=provByCity('華沙');if(!N.war.length||w<0||S.prov[w].c!=='POL')return;S.plX=1;smMail('POL','聖誕節的信','旗還在。有人說風很大,我們說沒關係。','1939 年的聖誕節,華沙還在我國手上。','華沙')}
function plDay(){if(!plOn())return;plCount();plDanzig();plPhone();plXmas()}
{const o=window.step;window.step=function(){const r=o.apply(this,arguments);try{plDay()}catch(e){if(!window._plErr){window._plErr=1;console.error(e)}}return r}}
const PL_LOST={f:N=>N.war.length>0&&N.capital!=null&&S.prov[N.capital].c!==N.tag&&!allied(N.tag,S.prov[N.capital].c),t:'交戰中,首都失守'};
const PL_ENG={f:()=>alive('ENG')&&atWar('ENG','GER'),t:'英國正在和德國作戰'};
FOCUS2.POL=()=>[
  {id:'pl_cop',n:'中央工業區',branch:'ind',tier:'l',x:0,y:0,ai:1,d:'地圖上量過了,離兩邊都最遠。其實也沒有多遠。',fx:[['fn','民用工廠 +1、軍工廠 +1,蓋在離德國和蘇聯最遠的本國省份',plCop]]},
  {id:'pl_rail',n:'往海邊的鐵路',branch:'ind',tier:'l',x:0,y:1,req:['pl_cop'],ai:5,d:'車廂裡一半是煤,一半是要去看海的人。',fx:[['build','civ',1]]},
  {id:'pl_radom',n:'拉多姆的工廠',branch:'ind',tier:'l',x:0,y:2,req:['pl_cop'],ai:6,d:'鎮上的人不問裡面做什麼。麵包店知道他們幾點換班。',fx:[['build','mil',1]]},
  {id:'pl_fund',n:'國防基金',branch:'pol',tier:'s',x:1,y:0,ai:2,d:'有人捐戒指,有人捐一匹馬。馬的名字也登記了。',fx:[['stock','inf',300],['ws',.05]]},
  {id:'pl_crane',n:'格丁尼亞的起重機',branch:'ind',tier:'m',x:1,y:1,req:['pl_fund'],ai:9,d:'十年前這裡只有漁夫。現在也有,只是要繞過起重機。',fx:[['build','dock',1]]},
  {id:'pl_radio',n:'每個村子一台收音機',branch:'pol',tier:'m',x:1,y:2,req:['pl_fund'],ai:10,d:'收音機放在學校。晚上大人去聽,坐的是小孩的椅子。',fx:[['stab',.05]]},
  {id:'pl_hosp',n:'後方的醫院',branch:'pol',tier:'m',x:1,y:3,req:['pl_radio'],ai:15,d:'床單是各家捐的,花色都不一樣。',fx:[['mp',50]]},
  {id:'pl_horse',n:'騎兵學校',branch:'mil',tier:'s',x:2,y:0,ai:4,d:'馬跑得比電話線快。至少在還沒架電話線的地方。',fx:[['div',2]]},
  {id:'pl_moto',n:'摩托化旅',branch:'mil',tier:'m',x:2,y:1,req:['pl_horse'],ai:11,d:'他們還是穿騎兵的靴子。沒有人叫他們換。',fx:[['rboost','arm']]},
  {id:'pl_cadet',n:'軍官學校',branch:'mil',tier:'m',x:2,y:2,req:['pl_horse'],ai:8,d:'畢業照拍了兩次,第一次有人眨眼睛。',fx:[['rboost','doc']]},
  {id:'pl_plane',n:'飛機工廠',branch:'mil',tier:'m',x:3,y:0,ai:3,d:'第一架飛起來的時候,全廠的人都跑出來看。第二架就沒有人了。',fx:[['stock','ftr',50],['build','mil',1]]},
  {id:'pl_roof',n:'屋頂上的人',branch:'mil',tier:'m',x:3,y:1,req:['pl_plane'],ai:14,d:'他們在屋頂上看天空,帶著望遠鏡和三明治。',fx:[['stock','ftr',30]]},
  {id:'pl_math',n:'三個數學家',branch:'pol',tier:'m',x:4,y:0,ai:7,d:'他們整天在猜一台機器在想什麼。午餐忘了吃。',fx:[['fn','特工 +1',N=>FX.spy(N)]]},
  {id:'pl_back',n:'備用的電台',branch:'pol',tier:'s',x:4,y:1,req:['pl_math'],ai:16,d:'平常不開。每個月有人去擦一次灰塵。',fx:[['pp',50]]},
  {id:'pl_west',n:'西邊的工事',branch:'mil',tier:'l',x:3,y:2,req:['pl_plane'],ai:12,d:'圖紙上是一條線。現場是很多個洞。',fx:[['fort',['GER'],1]]},
  {id:'pl_sand',n:'華沙的沙袋',branch:'mil',tier:'m',x:3,y:3,req:['pl_west'],ai:13,d:'小孩以為是在蓋城堡。大人說,對。',fx:[['fn','首都要塞 +1(最高 3 級)',N=>{const q=S.prov[N.capital];if(q&&q.c===N.tag)q.fort=Math.min(3,(q.fort||0)+1)}]]},
  {id:'pl_loan',n:'巴黎的借款',branch:'dip',tier:'m',x:5,y:0,excl:['pl_bridge','pl_alone'],ai:4.5,d:'合約有十四頁。會不會來,寫在第十五頁。',fx:[['build','civ',1],['build','mil',1],['fn',`開戰後數日子:和我國打同一個敵人的盟友每開始一次進攻,穩定度和戰爭支持各 +3%(最多 ${PLX.SAWN} 次);滿 ${PLX.LATE} 天還沒有人動,戰爭支持 −5%`,()=>{}]]},
  {id:'pl_bridge',n:'布加勒斯特的橋',branch:'dip',tier:'m',x:6,y:0,excl:['pl_loan','pl_alone'],hist:false,ai:4.6,d:'橋很窄,一次只能過一輛車。他們說,燈會留著。',fx:[['fn',`打電話給羅馬尼亞時,評估 +${PLX.TEL};我國投降時,在羅馬尼亞邊境的師過橋,換上盟友的旗繼續作戰(羅馬尼亞還在、沒有和我國的敵人同陣營)`,N=>{N.plBr=S.day}]]},
  {id:'pl_alone',n:'誰都不靠',branch:'mil',tier:'m',x:7,y:0,excl:['pl_loan','pl_bridge'],hist:false,ai:4.7,d:'兩邊都寫信來,兩封都沒有回。',fx:[['fort',['GER','SOV'],1]]},
  {id:'pl_tesch',n:'切欣',branch:'dip',tier:'s',x:5,y:1,excl:['pl_lamp'],avail:CND.all(plMun(),CND.peace(),PL_TC),ai:0,d:'隔壁家裡有人哭的時候,我們去把籬笆往前移了一點。',fx:[['fn',`向捷克斯洛伐克要俄斯特拉發;對方拒絕就開戰。之後小國接我國電話,評估 −${-PLX.TESCH}`,plTesch]]},
  {id:'pl_lamp',n:'門口的燈',branch:'dip',tier:'s',x:6,y:1,excl:['pl_tesch'],avail:CND.all(plMun(),CND.peace(),CND.alive('CZE')),hist:false,aiAlt:()=>!!S.czK,ai:.5,d:'我們什麼都沒有拿。他們記得。',fx:[['guar','CZE'],['stab',.05]]},
  {id:'pl_west2',n:'往西邊靠',branch:'dip',tier:'s',x:6,y:2,excl:['pl_east2'],hist:false,avail:CND.all(plAfter(1937,1,1),turnC('GER'),PL_NCOM),ai:4.8,d:'火車往西開。沒有人問,回程票買了沒有。',fx:[['fn','但澤併入德國,我國加入德國的陣營,馬上參加它正在打的戰爭(之後任何成員遭到攻擊,其他成員都會參戰)',plWest]]},
  {id:'pl_east2',n:'往東邊靠',branch:'dip',tier:'s',x:7,y:2,excl:['pl_west2'],hist:false,avail:CND.all(plAfter(1937,1,1),turnC('SOV',1)),ai:4.9,d:'代表團帶了三頂帽子。到了那邊,只有一頂夠暖。',fx:[['fn',turnEastTxt,turnEast]]},
  {id:'pl_button',n:'一顆鈕扣也不給',branch:'pol',tier:'s',x:6,y:3,avail:plAfter(1939,4,1),ai:0,d:'有人問,那可以給什麼。會議室裡沒有人笑。',fx:[['ws',.05]]},
  {id:'pl_crop',n:'先收割',branch:'pol',tier:'s',x:7,y:3,avail:plAfter(1939,6,1),ai:0,d:'今年收得比較早。沒有人說是為什麼。',fx:[['mp',50]]},
  {id:'pl_tree',n:'今年的聖誕樹',branch:'pol',tier:'s',x:5,y:2,avail:CND.all(plAfter(1939,12,1),CND.peace()),ai:20,d:'今年的樹比去年高。沒有人說為什麼要買高一點的。',fx:[['stab',.1]]},
  {id:'pl_twice',n:'播音員唸了兩次',branch:'pol',tier:'s',inst:1,x:0,y:5,avail:CND.atWar(),ai:0,d:'他唸了我國的名字,唸了兩次。',fx:[['stab',.05],['ws',.1]]},
  {id:'pl_out',n:'往東邊退',branch:'mil',tier:'s',inst:1,x:1,y:5,avail:CND.atWar(),ai:0,d:'路上的人都往同一個方向走。沒有人問還有多遠。',fx:[['spirit','pl_east',PLX.EAST]]},
  {id:'pl_parcel',n:'給倫敦和巴黎的包裹',branch:'dip',tier:'s',inst:1,x:4,y:5,req:['pl_math'],avail:CND.atWar(),ai:0,d:'裡面是一台機器,和三個人寫的筆記。',fx:[['fn','英國和法國各得特工 +1(沒有和我國交戰的才給)',N=>{for(const t of['ENG','FRA'])if(t!==N.tag&&alive(t)&&!atWar(t,N.tag))FX.spy(N_(t))}]]},
  {id:'pl_sky',n:'飛去英國',branch:'mil',tier:'s',inst:1,x:2,y:5,avail:CND.all(PL_LOST,PL_ENG),ai:0,d:'地圖是借來的。油剛好夠。',fx:[['fn',`英國獲得精神「波蘭中隊」:空軍品質 +${PLX.FLY*100}%,直到英國和德國停戰`,()=>{if(alive('ENG'))addSpirit(N_('ENG'),'pl_fly')}]]},
];
