// 美國新版國策(實驗模式)。設計稿:docs/國策設計稿-美國.md。數值暫定。
'use strict';
// ---------- 國家精神 ----------
Object.assign(SPIRITS,{
  usa_dep:{n:'大蕭條',d:'經濟還沒走出大蕭條,失業與貧困拖累國力。',m:{consumer:.05,stab:-.05}},
  usa_unmob:{n:'未動員的陸軍',d:'和平時期的美國陸軍規模很小,擴軍需要時間。',m:{trainSpd:-.1},
    end:N=>warDaysWithMajor(N)>=180,endTxt:'與大國交戰滿 180 天(或完成「義務兵役法」)'},
  usa_navy_first:{n:'海軍優先',d:'建設足以同時應付兩洋的艦隊。',m:{res_nav:.1,shipOut:.1}},
  usa_army_first:{n:'陸軍優先',d:'建立機械化的現代陸軍。',m:{res_inf:.1,res_arm:.1}},
  usa_air_first:{n:'空軍優先',d:'以戰略轟炸贏得戰爭。',m:{res_air:.15}},
  usa_rubber:{n:'合成橡膠計畫',d:'東南亞的天然橡膠斷絕後,大規模生產合成橡膠。',m:{add_rubber:6}},
  usa_neutral:{n:'中立法',d:'法律禁止向交戰國出售或提供武器。期間不能提供任何援助(租借、現購自運都無效)。',m:{stab:.1},txt:'穩定度(目標值) +10%;不能援助任何國家(完成「現購自運」或「介入主義」時移除)'},
  usa_miracle:{n:'生產奇蹟',d:'標準化與大量生產讓美國的工廠越做越快。',m:{effGrow:1}},
  usa_liberty:{n:'自由輪',d:'以標準化設計大量建造的運輸船,損失得起也補得快。',m:{convoy:-.3,ocCap:.25}},
  usa_marine:{n:'兩棲作戰',d:'海軍陸戰隊發展出成熟的兩棲登陸戰術。',m:{invAtk:.15}},
  usa_fdr:{n:'羅斯福的廣播',d:'羅斯福擅長透過廣播直接對民眾說話。',m:{},txt:'決議「爐邊談話」冷卻 −30%(90 天 → 63 天)'},
  usa_osrd:{n:'軍事科研動員',d:'科學家投入雷達、近炸引信等軍事研究。',m:{res_ind:.1}},
  usa_louis:{n:'路易斯安那演習',d:'數十萬人的大規模演習,暴露並修正了訓練的問題。',m:{trainSpd:.15}},
  usa_trucks:{n:'卡車大軍',d:'大量卡車讓補給線可以拉得更長。',m:{supStep:1}},
  usa_para:{n:'空降戰術',d:'空降部隊的集結與降落更有效率。',m:{paraOrg:1}},
  usa_daylight:{n:'日間精準轟炸',d:'重轟炸機白天精準轟炸工業目標;轟炸機都拿去打戰略目標,近接支援變弱。',m:{bomb:.15,cas:-.1}},
  usa_escort:{n:'長程護航',d:'野馬戰鬥機護航轟炸機深入敵境,轟炸機不必再全數投入戰略目標。',m:{bomb:.15}},
  usa_sherman:{n:'量產優先',d:'可靠、容易量產的中型戰車,但單車性能不是最強。',m:{armCost:-.15,armAD:-.05}},
});
START_SPIRITS.USA=['usa_iso','usa_dep','usa_unmob'];

// ---------- 條件與小工具 ----------
const U_YEAR=y=>({f:()=>dateOf(S.day).y>=y,t:`${y} 年起`,v:()=>`${dateOf(S.day).y} 年`});
const U_MAINS=['u_navy','u_army','u_air'];
const U_EUWAR={f:()=>atWar('GER','ENG')||atWar('GER','FRA'),t:'德國與英國或法國交戰中'};
const U_BIGWAR={f:N=>U_EUWAR.f()||N.war.some(e=>N_(e)&&N_(e).major),t:'德國與英國或法國交戰中,或美國正在和大國交戰'};/* 動員不只看歐洲(0.51) */
const U_GERENG={f:()=>atWar('GER','ENG'),t:'德國與英國交戰中'};
const U_FRAOUT={f:()=>{const F=N_('FRA');return !alive('FRA')||(F&&surrenderInfo(F).capLost)||(S.warStart&&atWar('GER','ENG')&&S.day-(S.warStart[['ENG','GER'].sort().join('-')]||S.day)>=180)},t:'法國已投降,或德國與英國交戰滿 180 天'};
const U_CHIWAR={f:()=>alive('CHI')&&atWar('CHI','JAP'),t:'中國與日本交戰中'};
const U_WORLDWAR=CND.any(U_CHIWAR,U_EUWAR);/* 說服民意走出中立:要世界真的打起來(0.50) */
const U_PANAM_OUT=['ARG','CHL'];/* 歷史上保持中立到戰爭末期,泛美防衛會議不會拉進陣營 */
const uLatin=()=>Object.values(S.nations).filter(n=>n.alive&&n.tag!=='USA'&&P[n.capital]&&P[n.capital].lon<-30&&P[n.capital].lat<30);
function usaFortAt(N,city,lv){const p=provByCity(city);if(p<0)return;const own=S.prov[p].c;if(!(own===N.tag||OVERLORD[own]===N.tag))return;focusFortsAt(N,[p,...NB[p]].filter(i=>i<NL&&S.prov[i].c===own),lv,city+'要塞')}/* 排工程;菲律賓的省份由菲律賓自己蓋 */

// 民主兵工廠:把民用工廠就地改成軍工廠(民用工廠最多的省份先轉)
function usaConvert(N,n){const ps=[];for(let i=0;i<NL;i++){const q=S.prov[i];if(q.c===N.tag&&q.o===N.tag&&q.civ>0)ps.push(i)}ps.sort((a,b)=>S.prov[b].civ-S.prov[a].civ);
  let k=0;for(const i of ps){const q=S.prov[i];while(q.civ>0&&k<n){q.civ--;q.mil++;k++}if(k>=n)break}refreshAll();return k}
// 租借分配的對象:和軸心國(德、義、日)交戰的國家
const U_AXIS=['GER','ITA','JAP'];
function usaLLTargets(N){return Object.values(S.nations).filter(X=>X.alive&&X.tag!==N.tag&&!atWar(N.tag,X.tag)&&U_AXIS.some(a=>alive(a)&&atWar(X.tag,a))&&!(X.tag==='CHI'&&chiRouteRoom(X,'USA')<=0)/* 援華路線滿了:運不進去,不再分配 */).map(X=>X.tag)}

function usaLLWorst(ts){let best=null,bv=-1;for(const t of ts){const X=N_(t),v=X.vpOwn>0?X.vpLost/X.vpOwn:0;if(v>bv){bv=v;best=t}}return best}

// ---------- 國策 ----------
FOCUS2.USA=()=>[
  // 政治
  {id:'u_fdr',n:'羅斯福連任',branch:'pol',tier:'s',x:1,y:0,avail:{f:()=>S.day>=dayOf(1936,10,1),t:'1936 年 10 月起(11 月大選)'},ai:1,d:'1936 年大選,羅斯福以壓倒性勝利連任。',fx:[['stab',.05],['pp',50],['spirit','usa_fdr']]},
  {id:'u_neutral',n:'中立法',branch:'pol',tier:'s',x:1,y:1,req:['u_fdr'],ai:4,d:'禁止向交戰國出售武器,避免捲入戰爭。國內很支持,但之後要先走出中立,才能援助任何國家。',fx:[['spirit','usa_neutral']]},
  {id:'u_quar',n:'防疫隔離演說',branch:'pol',tier:'s',x:1,y:2,req:['u_neutral'],avail:CND.any(U_YEAR(1937),U_CHIWAR),ai:8,d:'羅斯福呼籲把侵略國「隔離」起來。說服民意是一段過程:之後可以用「爐邊談話」一點一點改變孤立主義。',fx:[['ws',.05],['decision','u_fireside','解鎖決議「爐邊談話」:政治點數 30、冷卻 90 天;每次「孤立主義」減弱 20%(5 次後消失)、戰爭支持 +2%']]},
  {id:'u_draft',n:'義務兵役法',branch:'pol',tier:'m',x:0,y:3,req:['u_quar'],avail:U_BIGWAR,ai:13,d:'美國史上第一次和平時期徵兵。',fx:[['mp',300],['ws',.05],['unspirit','usa_unmob']]},
  {id:'u_mob',n:'全國總動員',branch:'pol',tier:'l',x:0,y:4,req:['u_draft'],avail:CND.warMajor(),ai:23,d:'全國投入戰爭。',fx:[['ws',.15],['mp',300],['decision','u_bonds','解鎖決議「戰爭債券」']]},
  {id:'u_inter',n:'介入主義',branch:'pol',tier:'m',x:2,y:3,req:['u_quar'],excl:['u_gradual'],avail:U_WORLDWAR,hist:false,d:'美國不能坐視歐洲與亞洲淪陷。',fx:[['ws',.15],['stab',-.05],['unspirit','usa_neutral']]},
  {id:'u_joinal',n:'加入同盟國',branch:'pol',tier:'m',x:2,y:4,req:['u_inter'],avail:U_GERENG,bypass:{f:N=>allied(N.tag,'ENG')||allied(N.tag,'FRA'),t:'已經和英法同一陣營'},hist:false,d:'與英國並肩作戰。',
    fx:[['unspirit','usa_iso'],['stab',-.1],['fn','加入同盟國,並參加它們的戰爭',N=>FX.joinAllies(N,()=>FX.joinWars(N))]]},
  // 外交
  {id:'u_goodn',n:'睦鄰政策',branch:'dip',tier:'s',x:4,y:0,ai:2,d:'不再干涉拉丁美洲的內政。',fx:[['pp',50],['fn','拉丁美洲國家穩定度 +5%',()=>{for(const n of uLatin())FX.stab(n,.05)}],['decision','u_panam','解鎖決議「泛美防衛會議」:美國和大國交戰、且已加入陣營時可執行;和平中的拉丁美洲國家加入美國所在的陣營(阿根廷、智利除外)']]},
  {id:'u_gradual',n:'漸進援助',branch:'dip',tier:'s',x:3,y:3,req:['u_quar'],excl:['u_inter'],ai:9,d:'在不參戰的前提下,一步步援助民主國家。',fx:[['pp',50],['decision','u_llalloc','解鎖決議「租借分配」:對每個和軸心國交戰的國家各一個;政治點數 25、冷卻 60 天,給該國 +1 座軍工廠的援助(這個決議合計最多 6 座;中立法生效期間不能用)']]},
  {id:'u_cash',n:'現購自運',branch:'dip',tier:'s',x:3,y:4,req:['u_gradual'],avail:U_GERENG,ai:12,d:'交戰國可以付現金、自己運走美國的武器。',fx:[['unspirit','usa_neutral'],['fn','英國、法國各獲得 2 座軍工廠的援助(美國軍工廠各 −1,共 −2)',N=>{FX.lend(N,'ENG',2);FX.lend(N,'FRA',2)}]]},
  {id:'u_dest',n:'驅逐艦換基地',branch:'dip',tier:'s',x:3,y:5,req:['u_cash'],avail:U_FRAOUT,ai:16,d:'以舊驅逐艦換取英國在西半球的基地租借權。',fx:[['fn','英國獲得 1 座軍工廠的援助(美國軍工廠 −1)',N=>FX.lend(N,'ENG',1,'驅逐艦換基地')],['fn','英國獲得美國的 4 艘驅逐艦(美國艦隊 −4)',N=>FX.giveShips(N,'ENG',{dd:4})]]},
  {id:'u_lend',n:'租借法案',branch:'dip',tier:'m',x:3,y:6,reqAny:['u_dest','u_inter'],/* 介入主義的代價在政治,不該連援助工具一起鎖掉 */ai:18,d:'美國成為「民主國家的兵工廠」。',
    fx:[['fn','軍工廠援助:英國 +4;中國 +4(與日本交戰中);蘇聯 +4、法國 +4(與德國交戰中)。中國、蘇聯、法國之後才符合的,符合時獲得。美國每援助一國,軍工廠 −2(援助方付出援助量的一半)',N=>{FX.lend(N,'ENG',4,'租借法案');N.llAct=1}]]},
  {id:'u_charter',n:'大西洋憲章',branch:'dip',tier:'s',x:3,y:7,req:['u_lend'],avail:U_GERENG,ai:20,d:'羅斯福與邱吉爾共同宣示戰後世界的原則,給被佔領的人民帶來希望。',fx:[['ws',.1],['pp',100],['fn','美國參戰後才有效:美國的敵國所佔領的地區,抵抗運動成長 +25%',()=>{S.charter=true}]]},
  {id:'u_atl',n:'大西洋護航',branch:'dip',tier:'m',x:3,y:8,req:['u_charter'],ai:21,d:'美國海軍為大西洋的商船護航。',fx:[['tech','asw1'],['ships',{dd:4},[37,-76,'美國東岸']],['event','usa_atl','事件:大西洋上的衝突(90 天後,德國與英國仍在交戰)']]},
  {id:'u_tigers',n:'飛虎隊',branch:'dip',tier:'s',x:5,y:1,avail:{f:()=>alive('CHI')&&atWar('CHI','JAP')&&!hasSpirit(N_('USA'),'usa_neutral'),t:'中國與日本交戰中,且中立法已解除'},ai:9.5,d:'美國志願飛行員協助中國作戰。',fx:[['fn','中國戰鬥機 +100',()=>{if(alive('CHI')){aidGift(N_('CHI'),'ftr',100);if(S.player==='CHI')log('美國的「飛虎隊」抵達中國:戰鬥機 +100。','good')}}]]},
  {id:'u_phil',n:'菲律賓防衛',branch:'dip',tier:'m',x:4,y:1,req:['u_goodn'],avail:CND.tension(30),ai:10,d:'加強菲律賓的防務。',
    fx:[['fn','馬尼拉與周邊省份排 1 級要塞工程(排在建造佇列最前面,可以自己往後調;建造速度 +100%;菲律賓的由菲律賓自己蓋);菲律賓步兵師 +2',N=>{usaFortAt(N,'馬尼拉',1);if(alive('PHI'))FX.div(N_('PHI'),2)}]]},
  // 工業
  {id:'u_deal',n:'新政',branch:'ind',tier:'l',x:7,y:0,ai:3,d:'以公共工程與社會安全制度復甦經濟。',fx:[['build','civ',3],['spiritLv','usa_dep',-.5]]},
  {id:'u_tva',n:'田納西河谷管理局',branch:'ind',tier:'m',x:7,y:1,req:['u_deal'],ai:7,d:'興建水壩與電力網。',fx:[['build','civ',2]]},
  {id:'u_arsenal',n:'民主兵工廠',branch:'ind',tier:'l',x:7,y:2,req:['u_tva'],avail:U_BIGWAR,ai:14,d:'把民用工業轉為軍需生產:現有的工廠改產軍火,而不是憑空多出新工廠。',fx:[['fn','轉產:4 座民用工廠改成軍工廠',N=>usaConvert(N,4)],['build','mil',2],['unspirit','usa_dep']]},
  {id:'u_osrd',n:'科學研究發展局',branch:'ind',tier:'s',x:6,y:3,req:['u_arsenal'],avail:U_YEAR(1941),ai:19,d:'統籌全國的軍事科研:雷達、近炸引信等。',fx:[[(typeof window!=='undefined'&&window.T_OFF&&T_OFF.slot)?'slot':'resx',.1],['spirit','usa_osrd']]},
  {id:'u_wpb',n:'戰時生產局',branch:'ind',tier:'l',x:8,y:3,req:['u_arsenal'],avail:CND.warMajor(),ai:22,d:'統一調度全國的戰時生產。美國的優勢是越做越快。',fx:[['spirit','usa_miracle'],['stab',.05]]},
  {id:'u_liberty',n:'自由輪',branch:'ind',tier:'m',x:8,y:4,req:['u_wpb'],ai:24,d:'以標準化設計大量建造運輸船。',fx:[['build','dock',3],['tech','convoy'],['spirit','usa_liberty']]},
  {id:'u_rubber',n:'合成橡膠計畫',branch:'ind',tier:'m',x:7,y:4,req:['u_wpb'],avail:CND.atWarWith('JAP'),ai:25,d:'東南亞的橡膠斷絕後,改用合成橡膠。',fx:[['spirit','usa_rubber']]},
  // 軍事:先選主力
  {id:'u_navy',n:'海軍優先',branch:'mil',tier:'m',x:11,y:0,excl:['u_army','u_air'],ai:5,d:'建設足以同時應付兩洋的艦隊。',fx:[['spirit','usa_navy_first'],['main','navy']]},
  {id:'u_army',n:'陸軍優先',branch:'mil',tier:'m',x:13,y:0,excl:['u_navy','u_air'],hist:false,d:'建立機械化的現代陸軍。',fx:[['spirit','usa_army_first'],['main','army']]},
  {id:'u_air',n:'空軍優先',branch:'mil',tier:'m',x:15,y:0,excl:['u_navy','u_army'],hist:false,d:'以戰略轟炸贏得戰爭。',fx:[['spirit','usa_air_first'],['main','air']]},
  {id:'u_vinson',n:'文森法案',branch:'mil',line:'navy',tier:'m',x:11,y:1,reqAny:U_MAINS,ai:6,d:'擴建艦隊到條約上限。',fx:[['ships',{bb:1,cl:2}]]},
  {id:'u_twoocean',n:'兩洋海軍法',branch:'mil',line:'navy',tier:'l',x:11,y:2,req:['u_vinson'],avail:U_FRAOUT,ai:15,d:'法國淪陷後,國會通過史上最大的造艦案。',fx:[['build','dock',3],['ships',{cv:1}]]},
  {id:'u_essex',n:'艾塞克斯級航艦',branch:'mil',line:'navy',tier:'m',x:11,y:3,req:['u_twoocean'],ai:17,d:'大量建造新一代艦隊航艦。',fx:[['tech','cv2'],['rboost','nav',.5]]},
  {id:'u_marine',n:'海軍陸戰隊',branch:'mil',line:'navy',tier:'m',x:10,y:2,req:['u_vinson'],ai:11,d:'發展兩棲登陸作戰。',fx:[['tech','lnd1'],['spirit','usa_marine']]},
  {id:'u_armyx',n:'陸軍擴編',branch:'mil',line:'army',tier:'m',x:13,y:1,reqAny:U_MAINS,ai:26,d:'擴大陸軍的規模,並在路易斯安那舉行大規模演習。',fx:[['div',4],['spirit','usa_louis']]},
  {id:'u_motor',n:'全摩托化陸軍',branch:'mil',line:'army',tier:'m',x:13,y:2,req:['u_armyx'],ai:27,d:'以卡車取代騾馬。',fx:[['tech','mot1'],['stock','mot',300],['spirit','usa_trucks']]},
  {id:'u_sherman',n:'雪曼戰車',branch:'mil',line:'army',tier:'m',x:13,y:3,req:['u_motor'],ai:28,d:'可靠、容易量產的中型戰車:數量取勝,單車不是最強。',fx:[['tech','arm2'],['spirit','usa_sherman']]},
  {id:'u_airborne',n:'空降師',branch:'mil',line:'army',tier:'m',x:13,y:4,req:['u_sherman'],ai:31,d:'組建空降部隊。',fx:[['tech','para1'],['stock','trp',100],['spirit','usa_para']]},
  {id:'u_aac',n:'陸軍航空隊',branch:'mil',line:'air',tier:'m',x:15,y:1,reqAny:U_MAINS,ai:29,d:'擴編陸軍航空隊。',fx:[['stock','ftr',200],['stock','bmb',80]]},
  {id:'u_b17',n:'空中堡壘',branch:'mil',line:'air',tier:'m',x:15,y:2,req:['u_aac'],ai:30,d:'四引擎的重型轟炸機。',fx:[['tech','bmb2'],['tech','sb1'],['spirit','usa_daylight']]},
  {id:'u_p51',n:'野馬戰鬥機',branch:'mil',line:'air',tier:'m',x:15,y:3,req:['u_b17'],avail:U_YEAR(1942),ai:32,d:'航程足以護航轟炸機深入德國。',fx:[['tech','ftr2b'],['stock','ftr',200],['unspirit','usa_daylight'],['spirit','usa_escort']]},
];

// ---------- 決議 ----------
Object.assign(DECISIONS,{
  u_bonds:{n:'戰爭債券',d:'向民眾發行戰爭債券。',cat:'war',cost:40,cd:180,fx:[['ws',.03],['stab',.03]],ai:N=>N.war.some(e=>N_(e)&&N_(e).major)},
  u_fireside:{n:'爐邊談話',d:'羅斯福透過廣播向全國說明國際局勢。每次「孤立主義」減弱 20%(5 次後消失),戰爭支持 +2%。',cat:'pol',cost:30,cd:90,cdN:N=>hasSpirit(N,'usa_fdr')?63:90,
    vis:CND.spirit('usa_iso'),avail:CND.all(CND.spirit('usa_iso'),U_WORLDWAR),
    fx:[['fn','「孤立主義」減弱 20%',N=>{const s=(N.spirits||[]).find(x=>x.id==='usa_iso');if(s){setSpiritLv(N,'usa_iso',+((s.lv==null?1:s.lv)-.2).toFixed(2));if(N.tag===S.player)log(hasSpirit(N,'usa_iso')?'爐邊談話:孤立主義的聲浪減弱了。':'爐邊談話:孤立主義已經不再左右國會。','good')}}],['ws',.02]],
    // 電腦照歷史節奏:法國淪陷或德英交戰半年後才開始說服民意
    ai:N=>condOK(U_FRAOUT,N)&&(N.pp||0)>80},
  u_llalloc:{n:t=>`租借分配:援助${nm(t)}`,d:'給這個國家 +1 座軍工廠的援助(美國軍工廠 −1)。這個決議合計最多提供 6 座。',cat:'dip',cost:25,cd:60,
    noT:'目前沒有正在和軸心國作戰、而且我國沒和它交戰的國家。',targets:N=>usaLLTargets(N),
    avail:{f:N=>!hasSpirit(N,'usa_neutral')&&(N.llGiven||0)<6,t:'中立法已解除,且這個決議提供的援助還不到 6 座',v:N=>(N.llGiven||0)>=6?'已達上限 6 座,不能再分配':`已分配 ${N.llGiven||0}/6 座`},
    fx:t=>[['fn',`${nm(t)}獲得 1 座軍工廠的援助(美國軍工廠 −1)`,N=>{FX.lend(N,t,1,'租借分配');N.llGiven=(N.llGiven||0)+1}]],
    // 電腦:給失去最多勝利點的國家;玩家的選單也預設選這一國
    def:(N,ts)=>usaLLWorst(ts),
    ai:(N,t)=>(N.pp||0)>=60&&usaLLWorst(usaLLTargets(N))===t},
  u_panam:{n:'泛美防衛會議',d:'召集美洲各國共同防衛西半球:和平中的拉丁美洲國家加入美國所在的陣營(阿根廷、智利保持中立)。',cat:'dip',cost:50,once:true,
    avail:CND.all(CND.warMajor(),CND.inFaction()),
    fx:[['fn','和平中的拉丁美洲國家加入美國所在的陣營(阿根廷、智利保持中立)',N=>{const j=[];for(const X of uLatin()){if(X.war.length||X.fac||U_PANAM_OUT.includes(X.tag))continue;joinFaction(X.tag,N.fac,true);j.push(nm(X.tag))}
      if(N.tag===S.player||allied(S.player,N.tag))log(j.length?`泛美防衛會議:${j.length} 個拉丁美洲國家加入了${S.fac[N.fac]?S.fac[N.fac].n:'陣營'}(${j.join('、')})。`:'沒有可以加入的拉丁美洲國家。',j.length?'good':'warn')}]],ai:()=>true},
});

// ---------- 事件 ----------
const uDays=(a,b)=>{const st=S.warStart[[a,b].sort().join('-')];return atWar(a,b)&&st!=null?S.day-st:-1};
Object.assign(EVX,{
  usa_atl:{byFocus:true,trig:()=>S.evReq&&S.day-S.evReq.usa_atl>=90&&atWar('GER','ENG'),lapse:()=>!alive('USA')||atWar('USA','GER')},
  // 對德宣戰:美國與日本交戰滿 7 天而德國沒有宣戰,或「大西洋上的衝突」180 天後
  usa:{trig:()=>uDays('USA','JAP')>=7||(S.firedD&&S.firedD.usa_atl>0&&S.day-S.firedD.usa_atl>=180),lapse:()=>!alive('USA')||!alive('GER')||atWar('USA','GER'),run(){
    ask('USA','對德宣戰',`德國與義大利仍在歐洲作戰。美國要加入同盟國,對軸心國宣戰嗎?\n\n加入同盟國:移除孤立主義,加入同盟國並向德國宣戰${alive('ITA')&&allied('ITA','GER')?'、義大利':''};德國的盟國${(()=>{const f=factionOf('GER');const o=f?f.m.filter(t=>t!=='GER'&&t!=='ITA'&&alive(t)&&!atWar(t,'USA')):[];return o.length?'('+o.map(nm).join('、')+')':''})()}會依同盟一起對美國開戰。\n維持中立:不會發生任何事,之後不會再詢問。`,[['加入同盟國',()=>{const U=N_('USA');removeSpirit(U,'usa_iso','事件');if(S.fac.AL&&!U.fac)joinFaction('USA','AL');if(!atWar('USA','GER'))declareWar('USA','GER',{call:true});if(alive('ITA')&&!atWar('USA','ITA')&&allied('ITA','GER'))declareWar('USA','ITA')}],['維持中立',()=>{}]],0)}},
  usa_ll_chi:{trig:()=>atWar('CHI','JAP'),lapse:()=>!alive('CHI')||!alive('USA')},
  usa_ll_sov:{trig:()=>atWar('SOV','GER'),lapse:()=>!alive('SOV')||!alive('USA')},
  usa_ll_fra:{trig:()=>atWar('FRA','GER'),lapse:()=>!alive('FRA')||!alive('USA')},/* 法國還在和德國作戰時,和蘇聯同一個條件(史實上租借法案通過時法國已經投降,所以沒有法國) */
});
EXP_EVENTS.push(
  // 1940 年大選:羅斯福第三任期,或威爾基當選(孤立主義回升)
  {id:'usa_elec',d:[1940,11,5],cond:()=>alive('USA'),run(){const U=N_('USA');
    ask('USA','1940 年大選','羅斯福打破慣例,競選第三任期;共和黨推出威爾基。\n・羅斯福續任:政策延續,但打破兩任慣例引起爭議(穩定度 −5%)。\n・威爾基當選:國內較團結(穩定度 +5%),但國會的孤立主義回升(「孤立主義」+20%;已消失的話重新出現,強度 20%),羅斯福的「爐邊談話」特質不再生效。',[
      ['羅斯福續任',()=>{FX.stab(U,-.05);log('1940 年大選:羅斯福贏得第三任期。','big')}],
      ['威爾基當選',()=>{FX.stab(U,.05);U.prez='威爾基';FX.lead(U,'威爾基',null);const s=(U.spirits||[]).find(x=>x.id==='usa_iso');if(s)setSpiritLv(U,'usa_iso',+Math.min(1,(s.lv==null?1:s.lv)+.2).toFixed(2));else addSpirit(U,'usa_iso',0,.2);log('1940 年大選:威爾基當選總統。','big')}]],0)}},
  // 1944 年大選(只有國內的影響;電腦照史實選羅斯福)
  {id:'usa_elec44',d:[1944,11,7],cond:()=>alive('USA')&&S.day<=dayOf(1944,12,31),run(){const U=N_('USA'),w=U.prez==='威爾基',me=w?'杜魯門':'羅斯福';
    ask('USA','1944 年大選',`${w?'威爾基上個月病逝,民主黨推出杜魯門':'羅斯福競選第四任期。他瘦了很多,幕僚請攝影師不要拍他走路'};共和黨推出紐約州長杜威。\n・${me}當選:政策延續(戰爭支持 +3%,穩定度 −3%)。\n・杜威當選:國內想換人做做看(穩定度 +3%,戰爭支持 −3%)${w?'':',羅斯福的「爐邊談話」特質不再生效'}。`,[
      [`${me}當選`,()=>{FX.ws(U,.03);FX.stab(U,-.03);if(w){U.prez=me;FX.lead(U,me,null)}log(w?'1944 年大選:杜魯門當選總統。':'1944 年大選:羅斯福贏得第四任期。','big')}],
      ['杜威當選',()=>{FX.stab(U,.03);FX.ws(U,-.03);U.prez='杜威';FX.lead(U,'杜威',null);log('1944 年大選:杜威當選總統。','big')}]],0)}},
  {id:'usa_atl',cond:()=>alive('USA'),run(){const U=N_('USA');FX.ws(U,.1);const f=S.fleets.filter(f=>f.tag==='USA'&&(f.ships.dd||0)>0).sort((a,b)=>b.ships.dd-a.ships.dd)[0];if(f){f.ships.dd--;if(!f.ships.dd)f.dmg.dd=0;S.fleets=S.fleets.filter(x=>Object.values(x.ships).some(v=>v>0))}
    notifyT('USA','大西洋上的衝突',`德國潛艇擊沉了護航的美國驅逐艦,美國民意轉向參戰。\n\n效果:美國戰爭支持 +10%${f?';美國驅逐艦 −1':''};180 天後(若德國與英國仍在交戰)美國可以選擇是否對德宣戰。`)}},
  {id:'usa_ll_chi',cond:()=>alive('USA')&&!!N_('USA').llAct,run(){FX.lend(N_('USA'),'CHI',4,'租借法案')}},
  {id:'usa_ll_sov',cond:()=>alive('USA')&&!!N_('USA').llAct,run(){FX.lend(N_('USA'),'SOV',4,'租借法案')}},
  {id:'usa_ll_fra',cond:()=>alive('USA')&&!!N_('USA').llAct,run(){FX.lend(N_('USA'),'FRA',4,'租借法案')}},
);

// ================= 中後期國策(設計稿:docs/美國中後期國策大綱.md) =================
Object.assign(SPIRITS,{
  ul_women:{n:'婦女投入生產',d:'「鉚釘女工蘿西」:數百萬婦女進入工廠。代價是工資上漲、家庭消費增加,民生消費占比也跟著提高。',m:{milOut:.05,mpm:.05,consumer:.05}},
  ul_lend:{n:'租借擴大',d:'租借物資大量運往盟國,國內的軍需生產要讓出一部分。',m:{lendGive:.25,milOut:-.05}},
  ul_oss:{n:'戰略情報局',d:'多諾萬的戰略情報局支援被佔領地區的抵抗運動。',m:{soe:.25}},
  ul_8af:{n:'第八航空軍',d:'從英國起飛,日間精準轟炸德國的工業;打得準,但沒有護航時損失很重。',m:{bomb:.3,bmbLoss:.3}},
  ul_90div:{n:'九十師計畫',d:'陸軍只維持 90 個師,把人力留給工廠。',m:{milOut:.1,mpm:-.1}},
  ul_bigarmy:{n:'大陸軍',d:'把陸軍擴充到 200 個師以上,工廠的人手變少。',m:{mpm:.15,milOut:-.05}},
  ul_winter:{n:'冬季裝備與後勤',d:'冬季服裝與後勤體系到位。',m:{winter:.5}},
  ul_3army:{n:'第三軍團',d:'巴頓的裝甲部隊高速追擊。',m:{armAbroad:.2,armCost:.05}},
  ul_p47:{n:'P-47 戰鬥轟炸機',d:'雷霆式戰鬥轟炸機直接支援地面部隊。',m:{cas:.2}},
  ul_shaef:{n:'盟軍遠征軍最高司令部',d:'艾森豪的長處是協調英美聯軍並肩作戰。',m:{gAlly:.1}},
  ul_owi:{n:'戰時新聞局',d:'統一戰時宣傳,鞏固國內民心。',m:{ws:.1,stab:.05}},
  ul_tf58:{n:'快速航艦特遣艦隊',d:'艾塞克斯級航艦組成的快速特遣艦隊。',m:{navb:.2}},
  ul_hop:{n:'跳島戰術',d:'繞過堅固據點,奪取關鍵島嶼。',m:{invAtk:.1}},
  ul_sub:{n:'無限制潛艇戰',d:'潛艇攻擊所有敵國商船。',m:{raidMul:.5}},
  ul_seabee:{n:'海蜂工兵營',d:'海軍工兵營快速修建機場、港口與道路。',m:{cons:.1,hubPort:.7}},
  ul_b29:{n:'B-29 超級堡壘',d:'航程更遠、載彈更多的重轟炸機,為轟炸日本本土而設計。',m:{bombJap:.4}},
});
// ================= 和平時期的準備(0.51;玩家與電腦相同) =================
Object.assign(SPIRITS,{
  usa_navapp:{n:'海軍撥款',d:'國會通過新的造艦預算。',m:{shipOut:.1}},
  usa_budget:{n:'平衡預算',d:'政府縮減公共支出,工程進度放慢。',m:{cons:-.1}},
  usa_spend:{n:'擴大支出',d:'公共工程重新開工。',m:{cons:.1}},
});
const U_PREP={f:N=>N.tag==='USA'&&!N.war.some(e=>N_(e)&&N_(e).major),t:'美國沒有和大國交戰'};
/* 互惠貿易協定:對象要真的有石油或橡膠可以賣;供應量從對方的產量扣(和會的資源供應同一套 S.resSup) */
const RTA_D=180,RTA_AMT=2;
function rtaRes(X){const p=resProd(X,true);const k=(p.rubber||0)>=1?'rubber':(p.oil||0)>=1?'oil':null;return k?{k,amt:Math.min(RTA_AMT,Math.floor(p[k]*10)/10)}:null}
const rtaLeft=N=>N.rtaD==null?0:Math.max(0,N.rtaD+RTA_D-S.day);
const U_ISLES=['珍珠港','關島','帕果帕果'];
const uIsle=(N,c)=>{const p=provByCity(c);return p>=0&&S.prov[p].c===N.tag?p:-1};
Object.assign(DECISIONS,{
  u_navapp:{n:'海軍撥款',d:'說服國會增加造艦預算。180 天內造艦速度 +10%。',cat:'eco',cost:50,cd:180,open:true,vis:U_PREP,avail:U_PREP,
    fx:[['spirit','usa_navapp',180]],ai:N=>(N.pp||0)>=150&&N.ships.length>0},
  u_rta:{n:t=>`互惠貿易協定:${nm(t)}`,d:'國務卿赫爾推動互相降低關稅。180 天內由對方供應石油或橡膠(從對方的產量撥出),對方穩定度 +3%。同一時間只能有一份協定。',cat:'dip',cost:40,open:true,vis:U_PREP,
    noT:'目前沒有產石油或橡膠、而且願意簽約的拉丁美洲國家。',targets:N=>uLatin().filter(X=>!atWar(N.tag,X.tag)&&!X.over&&rtaRes(X)).map(X=>X.tag),
    avail:CND.all(U_PREP,{f:N=>!rtaLeft(N),t:'上一份協定已經期滿',v:N=>rtaLeft(N)?`還有 ${rtaLeft(N)} 天`:'可以簽'}),
    note:(t,N)=>{const r=rtaRes(N_(t));return r?`${nm(t)}每天供應${RES[r.k]} ${r.amt}`:''},
    fx:t=>[['fn','180 天內對方供應石油或橡膠,每天最多 2;對方穩定度 +3%',N=>{const X=N_(t),r=X&&X.alive&&rtaRes(X);if(!r)return;(S.resSup=(S.resSup||[]).filter(x=>x.until>S.day)).push({from:t,to:N.tag,k:r.k,amt:r.amt,until:S.day+RTA_D,rta:1});N.rtaD=S.day;FX.stab(X,.03);if(N.tag===S.player||t===S.player)log(`${nm(N.tag)}和${nm(t)}簽訂互惠貿易協定:${RTA_D} 天內${nm(t)}每天供應${RES[r.k]} ${r.amt}。`,'good')}]],
    def:(N,ts)=>ts.find(t=>rtaRes(N_(t)).k==='rubber')||ts[0],
    ai:(N,t)=>(N.pp||0)>=200&&t===DECISIONS.u_rta.def(N,DECISIONS.u_rta.targets(N))},
  u_isles:{n:c=>`太平洋島嶼防務:${c}`,d:'在太平洋的基地修築工事:排 1 級要塞工程(排在建造佇列最前面,可以自己往後調;建造速度 +100%;要塞本身仍要花建造量)。每個島一次。',cat:'war',cost:40,once:true,open:true,vis:U_PREP,avail:U_PREP,
    noT:'珍珠港、關島、帕果帕果都不在我國手上。',targets:N=>U_ISLES.filter(c=>uIsle(N,c)>=0),
    tok:(N,c)=>decFortSpots(N,[uIsle(N,c)].filter(p=>p>=0)).length?true:'這裡的要塞已經滿級或都已排入建造',
    fx:c=>[['fn',`${c}排 1 級要塞工程(排在建造佇列最前面,可以自己往後調)`,N=>{const p=uIsle(N,c);if(p>=0)decQueueForts(N,[p],'isles',1)}]],
    ai:N=>S.day>=dayOf(1939,9,1)&&(N.pp||0)>=200},
});
EXP_EVENTS.push(
  {id:'usa_recess',d:[1937,10,19],cond:()=>alive('USA')&&U_PREP.f(N_('USA')),run(){const U=N_('USA');
    ask('USA','1937 年的衰退','股市在十月大跌,工廠又開始裁員,失業的人回到了救濟站。財政部主張平衡預算;另一派認為支出砍得太早了。\n\n・平衡預算:政治點數 +100;180 天內建造速度 −10%。\n・擴大支出:180 天內建造速度 +10%;穩定度 −5%。',[
      ['平衡預算',()=>{FX.pp(U,100);addSpirit(U,'usa_budget',180);log('1937 年的衰退:美國政府決定平衡預算。','big')}],
      ['擴大支出',()=>{FX.stab(U,-.05);addSpirit(U,'usa_spend',180);log('1937 年的衰退:美國政府決定擴大支出。','big')}]],1)}},/* 電腦照歷史:1938 年春恢復支出 */
  {id:'usa_panay',d:[1937,12,12],cond:()=>alive('USA')&&alive('JAP')&&alive('CHI')&&atWar('CHI','JAP')&&U_PREP.f(N_('USA'))&&!allied('USA','JAP'),run(){const U=N_('USA');
    ask('USA','班乃號事件','日本飛機在長江炸沉了美國砲艇班乃號。船上掛著美國國旗,天氣晴朗。東京說是誤認,願意道歉並賠償。\n\n・接受道歉:穩定度 +5%。\n・強硬抗議:戰爭支持 +5%;「孤立主義」減弱 20%(已經消失就沒有這一項);日本的戰爭支持 +3%。',[
      ['接受道歉',()=>{FX.stab(U,.05);log('班乃號事件:美國接受了日本的道歉與賠償。','big')}],
      ['強硬抗議',()=>{FX.ws(U,.05);FX.ws(N_('JAP'),.03);const s=(U.spirits||[]).find(x=>x.id==='usa_iso');if(s)setSpiritLv(U,'usa_iso',+((s.lv==null?1:s.lv)-.2).toFixed(2));log('班乃號事件:美國向日本提出強硬抗議。','big')}]],0,'JAP')}},/* 電腦照歷史:接受道歉 */
);
// 戰區優先:先完成的那一個為準,另一個戰區的國策天數 ×1.5
function usaTheater(N,t){if(!N.theaterPri)N.theaterPri=t}
const UL_GER=CND.atWarWith('GER'),UL_JAP=CND.atWarWith('JAP');
{const base=FOCUS2.USA;FOCUS2.USA=()=>base().concat(lateTree({y0:10,
  entry:{id:'ul_victory',n:'勝利計畫',branch:'pol',tier:'s',avail:CND.any(CND.warMajor(365),L_YEAR(1942)),d:'陸軍計畫處估算打贏戰爭需要的兵力與物資。之後依交戰對象開放兩條路線。',fx:[['pp',25]]},
  shared:[
    {id:'ul_women',n:'婦女投入生產',branch:'ind',tier:'m',avail:CND.warMajor(),d:'「我們做得到!」',fx:[['spirit','ul_women']]},
    {id:'ul_lend',n:'租借擴大',branch:'dip',tier:'m',avail:CND.focus('u_lend','租借法案'),d:'擴大租借法案的規模。',fx:[['spirit','ul_lend']]},
    {id:'ul_oss',n:'戰略情報局',branch:'dip',tier:'m',avail:CND.any(UL_GER,UL_JAP),d:'成立戰略情報局(OSS)。',fx:[['spirit','ul_oss']]},
  ],
  routes:[
    {n:'歐洲優先',cond:UL_GER,theater:'eu',items:[
      {id:'ul_eu',n:'歐洲優先',branch:'dip',tier:'s',d:'先打敗德國。之後太平洋優先路線的國策天數 ×1.5(太平洋優先先完成則不生效)。',
        fx:[['fn','英國、蘇聯各得到 2 座軍工廠的援助(和德國交戰中才給;美國軍工廠各 −1)',N=>{for(const t of['ENG','SOV'])if(alive(t)&&atWar(t,'GER'))FX.lend(N,t,2,'歐洲優先')}],
          ['fn','之後太平洋優先路線的國策天數 ×1.5(已選太平洋優先則不變)',N=>usaTheater(N,'eu')]]},
      {id:'ul_8af',n:'第八航空軍',branch:'mil',line:'air',tier:'l',avail:CND.focus('u_b17','空中堡壘'),d:'第八航空軍進駐英國。',fx:[['spirit','ul_8af']]},
      {id:'ul_90div',n:'九十師計畫',branch:'pol',tier:'m',excl:['ul_bigarmy'],d:'陸軍只維持 90 個師,人力留給工廠。',fx:[['spirit','ul_90div']]},
      {id:'ul_bigarmy',n:'大陸軍',branch:'pol',tier:'m',excl:['ul_90div'],hist:false,d:'把陸軍擴充到 200 個師以上。',fx:[['spirit','ul_bigarmy']]},
      {id:'ul_winter',n:'冬季裝備與後勤',branch:'mil',line:'army',tier:'m',d:'準備歐洲的冬季作戰。',fx:[['spirit','ul_winter']]},
      {id:'ul_3army',n:'第三軍團',branch:'mil',line:'army',tier:'m',d:'巴頓指揮第三軍團。',fx:[['spirit','ul_3army']]},
      {id:'ul_p47',n:'P-47 戰鬥轟炸機',branch:'mil',line:'air',tier:'m',d:'雷霆式戰鬥轟炸機量產。',fx:[['spirit','ul_p47']]},
      {id:'ul_shaef',n:'盟軍遠征軍最高司令部',branch:'mil',line:'army',tier:'m',avail:{f:N=>alive('ENG')&&allied(N.tag,'ENG'),t:'英國是盟友'},d:'艾森豪出任盟軍最高統帥。',fx:[['spirit','ul_shaef']]},
      {id:'ul_owi',n:'戰時新聞局',branch:'pol',tier:'m',d:'成立戰時新聞局。',fx:[['spirit','ul_owi']]},
    ]},
    {n:'太平洋優先',cond:UL_JAP,theater:'pac',items:[
      {id:'ul_pac',n:'太平洋優先',branch:'dip',tier:'s',d:'先打敗日本。之後歐洲優先路線的國策天數 ×1.5(歐洲優先先完成則不生效)。',
        fx:[['fn','中國得到 2 座軍工廠的援助(和日本交戰中才給;美國軍工廠 −1)',N=>{if(alive('CHI')&&atWar('CHI','JAP'))FX.lend(N,'CHI',2,'太平洋優先')}],
          ['fn','之後歐洲優先路線的國策天數 ×1.5(已選歐洲優先則不變)',N=>usaTheater(N,'pac')]]},
      {id:'ul_tf58',n:'快速航艦特遣艦隊',branch:'mil',line:'navy',tier:'l',avail:CND.focus('u_essex','艾塞克斯級航艦'),d:'快速航艦組成特遣艦隊。',fx:[['spirit','ul_tf58']]},
      {id:'ul_hop',n:'跳島戰術',branch:'mil',line:'navy',tier:'l',d:'繞過堅固據點,奪取關鍵島嶼。',fx:[['spirit','ul_hop']]},
      {id:'ul_sub',n:'無限制潛艇戰',branch:'mil',line:'navy',tier:'m',d:'潛艇攻擊所有敵國商船。潛艇要夠多才有效。',fx:[['spirit','ul_sub']]},
      {id:'ul_seabee',n:'海蜂工兵營',branch:'ind',tier:'m',d:'組建海軍工兵營。',fx:[['spirit','ul_seabee']]},
      {id:'ul_b29',n:'B-29 超級堡壘',branch:'mil',line:'air',tier:'l',avail:CND.focus('u_b17','空中堡壘'),d:'B-29 量產。',fx:[['spirit','ul_b29']]},
      {id:'ul_usmc',n:'海軍陸戰隊擴編',branch:'mil',line:'navy',tier:'m',d:'海軍陸戰隊擴編成多個師。',fx:[['ldiv','inf','海軍陸戰隊']]},
      {id:'ul_hump',n:'駝峰航線',branch:'dip',tier:'m',avail:U_CHIWAR,d:'從印度飛越喜馬拉雅山運補中國。',fx:[['fn','中國得到 3 座軍工廠的援助(美國軍工廠 −1)',N=>{if(alive('CHI'))FX.lend(N,'CHI',3,'駝峰航線')}]]},
    ]},
  ]}))}
