// 義大利新版國策(實驗模式)。設計稿:docs/國策設計稿-義大利.md。數值暫定。
'use strict';
// ---------- 國家精神 ----------
Object.assign(SPIRITS,{
  ita_sanction:{n:'國際聯盟制裁',d:'入侵衣索比亞招來國際聯盟的經濟制裁。攻下衣索比亞首都阿迪斯阿貝巴就能結束戰爭:衣索比亞靠皇帝的威望維繫,首都失守時皇帝流亡、政府瓦解。',m:{impCost:.1,consumer:.05},
    end:N=>{if(alive('ETH')&&atWar('ITA','ETH'))return false;N._ethEnd=N._ethEnd==null?S.day:N._ethEnd;return S.day-N._ethEnd>=90},endTxt:'衣索比亞戰爭結束 90 天後'},
  ita_alpwall:{n:'阿爾卑斯壁壘',d:'北方邊境的山地要塞群。',m:{fortDef:.2}},
  ita_gamelin:{n:'法義參謀協定',d:'與法軍事先協調作戰計畫,和盟軍並肩作戰時更有效。',m:{gAlly:.1},end:N=>atWar(N.tag,'FRA'),endTxt:'與法國交戰'},
  ita_gentle:{n:'地中海君子協定',d:'與英國和解,石油與橡膠經英國控制的航線進口。',m:{add_oil:3,add_rubber:1},end:N=>atWar(N.tag,'ENG'),endTxt:'與英國交戰'},
  ita_respoor:{n:'資源匱乏',d:'本土缺乏石油、橡膠與煤,工業仰賴進口。',m:{resPen:-.2}},
  eth_emperor:{n:'萬王之王',d:'衣索比亞的軍隊與各地首領靠海爾·塞拉西皇帝的威望維繫。首都阿迪斯阿貝巴失守時,皇帝將流亡,政府瓦解,衣索比亞投降(抵抗轉為游擊)。',m:{}},
  ita_guerrilla:{n:'衣索比亞抵抗運動',d:'衣索比亞的抵抗運動牽制了大量部隊。',m:{mpm:-.1,stab:-.03}},
  ita_nonbel:{n:'非交戰國',d:'暫不參戰,利用中立地位整備經濟與軍隊。',m:{consumer:-.05,cons:.1},
    end:N=>N.war.some(t=>N_(t)&&N_(t).major),endTxt:'與任何大國開戰'},
  ita_parallel:{n:'平行戰爭',d:'由義大利自己主導、不聽命於盟國的戰爭。',m:{allAtk:.1}},
  ita_army_first:{n:'陸軍優先',d:'資源優先投入陸軍與山地部隊。',m:{res_inf:.1,infAD:.05}},
  ita_navy_first:{n:'海軍優先',d:'皇家海軍是地中海霸權的支柱。',m:{res_nav:.1,shipOut:.1}},
  ita_air_first:{n:'空軍優先',d:'以強大的空軍展示國力。',m:{res_air:.15,air:.05}},
  ita_medhome:{n:'我們的海',d:'地中海是義大利的內海:基地近、航線熟。',m:{medNav:.25}},
  ita_torp:{n:'魚雷轟炸',d:'SM.79 從本土與北非的基地出擊,攻擊地中海的敵艦。',m:{medTorp:.25}},
  ita_alpini:{n:'山地專家',d:'阿爾卑斯山地兵擅長在山地與丘陵作戰。',m:{mtnAtk:.1}},
  ita_desert:{n:'沙漠機動',d:'大量的飛雅特卡車讓部隊在北非沙漠快速移動。',m:{desertMove:.2}},
  ita_gaid:{n:'德國物資援助',d:'依照卡瓦列羅備忘錄,德國在義大利參戰前提供鋼鐵與石油。',m:{add_steel:4,add_oil:2},
    end:N=>N.war.some(t=>N_(t)&&N_(t).major),endTxt:'與任何大國開戰(包括德國)'},
  ita_terni:{n:'特爾尼鋼鐵廠',d:'擴充國營鋼廠。',m:{add_steel:4}},
  ita_alboil:{n:'阿爾巴尼亞石油',d:'開採阿爾巴尼亞的油田。',m:{add_oil:3}},
  ita_coal:{n:'德國煤炭',d:'向德國購買煤炭,維持鋼鐵生產。',m:{add_steel:6}},
  ita_warprod:{n:'戰時生產',d:'工業全面轉向軍需。',m:{prodCap:.05}},
});
Object.assign(SPIRITS,{
  ita_corpx:{n:'統合主義經濟',d:'由國家協調勞資,壓低民生消費。',m:{consumer:-.05}},
  ita_totalx:{n:'總動員',d:'擴大徵兵。',m:{mpm:.1}},
  ita_heavyx:{n:'北部重工業',d:'米蘭、杜林、熱那亞的重工業。',m:{heavyCost:-.05}},
  ita_ansaldo:{n:'安薩爾多火砲',d:'安薩爾多大量生產火砲。',m:{artCost:-.1}},
  ita_littorio:{n:'利托里奧級戰艦',d:'新一代快速戰艦坐鎮地中海。',m:{medNav:.05}},
});
START_SPIRITS.ITA=['ita_unready','ita_sanction','ita_respoor'];START_SPIRITS.ETH=['eth_emperor'];

// ---------- 條件與小工具 ----------
const itaHome=i=>P[i].tag==='ITA'&&!colonial('ITA',i);
const itaProvs=(N,f)=>{const L=[];for(let i=0;i<NL;i++)if(S.prov[i].c===N.tag&&S.prov[i].o===N.tag&&f(i))L.push(i);return L};
const itaEastAfrica=N=>itaProvs(N,i=>P[i].lat<16&&P[i].lon>32);
const itaSouth=N=>itaProvs(N,i=>itaHome(i)&&P[i].lat<41.5);
const I_ETH_DONE={f:N=>!(alive('ETH')&&atWar(N.tag,'ETH')),t:'衣索比亞戰爭已經結束'};
// 和任何大國交戰中(不寫死英法:站在英法這邊、和德國開戰的義大利也適用)
const I_AT_WAR_WEST={f:N=>N.war.some(t=>N_(t)&&N_(t).major),t:'與大國交戰中'};
// 測試開關 CAPT=oldstr:斯特雷沙路線維持舊版(沒有新增的國策,中後期不換內容),用來比較強度
const I_NEWSTR={f:()=>window.CAPT!=='oldstr',t:''};/* 測試用開關,不顯示條件 */
const I_NONBEL={f:N=>['ENG','FRA'].some(t=>alive(t)&&atWar('GER',t))&&!N.war.some(t=>N_(t)&&N_(t).major),t:'德國與英法交戰中,義大利還沒和任何大國交戰'};
const I_ALB={f:N=>{for(let i=0;i<NL;i++)if(P[i].tag==='ALB'&&S.prov[i].o===N.tag)return true;return false},t:'擁有阿爾巴尼亞'};
const I_AUS={f:()=>!alive('AUS'),t:'德國已併入奧地利'};
// 德國處境不好(本土有省份被敵國佔領,或投降進度達門檻的 30%):義大利先觀望,等情況好轉再問(0.47;CAPT=oldwar1 恢復)
function gerShaky(){if(window.CAPT==='oldwar1')return false;const G=N_('GER');if(!G||!G.alive)return true;for(let i=0;i<NL;i++)if(P[i].tag==='GER'&&atWar('GER',S.prov[i].c))return true;const si=surrenderInfo(G);return si.total>=si.thr*.3}
// 參戰時機:法國首都失守、法國投降進度達門檻的 30%,或法國已退出戰爭;德國與英法開戰滿一年時也會參戰
function itaWarReady(){if(gerShaky())return false;const F=N_('FRA');const k=['FRA','GER'].sort().join('-');
  if(F&&F.alive&&atWar('GER','FRA')){const si=surrenderInfo(F);if(si.capLost||si.total>=si.thr*.3)return true}
  if(!alive('FRA')||!atWar('GER','FRA'))return true;
  const st=Math.min(...['ENG','FRA'].filter(t=>atWar('GER',t)).map(t=>S.warStart[[t,'GER'].sort().join('-')]??1e9));return S.day-st>=365}
const itaSwitched=()=>{const I=N_('ITA');return !!(I&&(I.itaOut||S.fired.itaDepose||I.fac==='AL'))};
// 大議會:與大國交戰,敵軍踏上義大利本土,投降進度達門檻的 50%
function itaCouncilReady(){const I=N_('ITA');if(!I||!I.alive||!I.war.some(e=>N_(e)&&N_(e).major))return false;
  let land=false;for(let i=0;i<NL;i++)if(itaHome(i)&&atWar('ITA',S.prov[i].c)){land=true;break}
  if(!land)return false;const si=surrenderInfo(I);return si.total>=si.thr*.5}

// ---------- 國策 ----------
const ILH=(id,d)=>['spiritLv',id,d];
const I_MAINS=['ita_army','ita_navy','ita_air'];
FOCUS2.ITA=()=>[
  // 政治
  {id:'ita_empire',n:'帝國宣言',branch:'pol',tier:'s',x:1,y:0,avail:I_ETH_DONE,ai:2,d:'墨索里尼宣布義大利帝國成立。',fx:[['ws',.05],['pp',50]]},
  {id:'ita_corp',n:'統合主義國家',branch:'pol',tier:'m',x:0,y:1,req:['ita_empire'],ai:6,d:'以統合主義組織經濟與社會。',fx:[['stab',.05],['build','civ',1],['spirit','ita_corpx']]},
  {id:'ita_mvsn',n:'黑衫軍',branch:'pol',tier:'m',x:1,y:1,req:['ita_empire'],ai:10,d:'擴充國家安全志願民兵。',fx:[['mp',100],['decision','ita_mvsn_mob','解鎖決議「黑衫軍動員」']]},
  {id:'ita_aoi',n:'東非總督府',branch:'pol',tier:'m',x:2,y:1,req:['ita_empire'],ai:14,d:'整頓義屬東非的統治與建設。義軍打下這裡時用過毒氣,羅馬的公報沒有寫。',
    fx:[['fn','「衣索比亞抵抗運動」減輕 50%',N=>{N.itaGov=1;const s=N.spirits&&N.spirits.find(x=>x.id==='ita_guerrilla');if(s)setSpiritLv(N,'ita_guerrilla',+((s.lv||1)-.5).toFixed(2))}],
      ['fn','東非 民用工廠 +1',N=>fraBuildIn(N,itaEastAfrica(N),'civ',1)]]},
  {id:'ita_nonbel',n:'非交戰國',branch:'pol',tier:'s',x:0,y:2,req:['ita_corp'],avail:I_NONBEL,ai:15,d:'暫不參戰,利用中立地位整備。',fx:[['spirit','ita_nonbel']]},
  {id:'ita_badoglio',n:'巴多格里奧改革',branch:'pol',tier:'m',x:1,y:2,req:['ita_corp'],avail:CND.warMajor(180),ai:22,d:'在戰爭的教訓下改革軍隊。',fx:[ILH('ita_unready',-.5),['stab',-.05]]},
  {id:'ita_parallel',n:'平行戰爭',branch:'pol',tier:'m',x:0,y:3,avail:I_AT_WAR_WEST,ai:18,d:'由義大利自己主導、不聽命於盟國的戰爭(歷史上指 1940 年義大利在地中海與非洲獨立於德國作戰)。',fx:[['ws',.1],['spirit','ita_parallel',60]]},
  {id:'ita_total',n:'全國總動員',branch:'pol',tier:'l',x:0,y:4,req:['ita_parallel'],ai:21,d:'動員全國投入戰爭。',fx:[['build','mil',2],['ws',.1],['spirit','ita_totalx']]},
  // 工業
  {id:'ita_autarky',n:'自給自足',branch:'ind',tier:'m',x:3.5,y:0,ai:1,d:'在制裁下推動經濟自給。',fx:[['build','civ',2],['tech','synth'],ILH('ita_respoor',-.5)]},
  {id:'ita_heavy',n:'重工業',branch:'ind',tier:'m',x:5,y:0,ai:4,d:'擴充北部的重工業。',fx:[['build','mil',2],['spirit','ita_heavyx']]},
  {id:'ita_terni',n:'特爾尼鋼鐵廠',branch:'ind',tier:'m',x:3,y:1,req:['ita_autarky'],ai:8,d:'擴充國營鋼廠。',fx:[['spirit','ita_terni'],['build','civ',1]]},
  {id:'ita_south',n:'南方工業化',branch:'ind',tier:'m',x:4,y:1,req:['ita_autarky'],ai:12,d:'在南部建立工業。',fx:[['fn','南部 民用工廠 +2',N=>fraBuildIn(N,itaSouth(N),'civ',2)]]},
  {id:'ita_ansaldo',n:'安薩爾多兵工廠',branch:'ind',tier:'m',x:5,y:1,req:['ita_heavy'],avail:CND.tension(15),ai:9,d:'擴大安薩爾多的兵器生產,特別是火砲。',fx:[['build','mil',2],['spirit','ita_ansaldo']]},
  {id:'ita_fiat',n:'飛雅特卡車',branch:'ind',tier:'m',x:6,y:1,req:['ita_heavy'],ai:13,d:'量產軍用卡車。',fx:[['tech','mot1'],['stock','mot',100],['spirit','ita_desert']]},
  {id:'ita_alboil',n:'阿爾巴尼亞石油',branch:'ind',tier:'s',x:3.5,y:2,avail:I_ALB,ai:16,d:'開採阿爾巴尼亞的油田。',fx:[['spirit','ita_alboil']]},
  {id:'ita_warprod',n:'戰時生產',branch:'ind',tier:'l',x:5,y:2,req:['ita_ansaldo'],avail:CND.atWar(),ai:19,d:'工業全面轉向軍需。',fx:[['build','mil',3],['spirit','ita_warprod']]},
  // 軍事:先選主力
  {id:'ita_army',n:'陸軍優先',branch:'mil',tier:'s',x:7.5,y:0,excl:['ita_navy','ita_air'],hist:false,d:'資源優先投入陸軍與山地部隊。',fx:[['spirit','ita_army_first'],['main','army']]},
  {id:'ita_navy',n:'海軍優先',branch:'mil',tier:'s',x:9,y:0,excl:['ita_army','ita_air'],ai:3,d:'皇家海軍是地中海霸權的支柱。',fx:[['spirit','ita_navy_first'],['main','navy']]},
  {id:'ita_air',n:'空軍優先',branch:'mil',tier:'s',x:10.5,y:0,excl:['ita_army','ita_navy'],hist:false,d:'以強大的空軍展示國力。',fx:[['spirit','ita_air_first'],['main','air']]},
  {id:'ita_alpini',n:'阿爾卑斯山地兵',branch:'mil',line:'army',tier:'m',x:7.5,y:1,reqAny:I_MAINS,ai:11,d:'擴編山地部隊。',fx:[['tech','mtn1'],['spirit','ita_alpini']]},
  {id:'ita_officer',n:'軍官團改革',branch:'mil',line:'army',tier:'m',x:7.5,y:2,req:['ita_alpini'],ai:17,d:'改革軍官的訓練與晉升。',fx:[ILH('ita_unready',-.5),['rboost','doc',.5]]},
  {id:'ita_ariete',n:'公羊裝甲師',branch:'mil',line:'army',tier:'m',x:7.5,y:3,req:['ita_officer'],ai:23,d:'組建裝甲師。',fx:[['tech','arm1b'],['stock','tank',80]]},
  {id:'ita_mare',n:'我們的海',branch:'mil',line:'navy',tier:'m',x:9,y:1,reqAny:I_MAINS,ai:5,d:'讓地中海成為義大利的內海。',fx:[['build','dock',2],['ships',{ss:4}],['spirit','ita_medhome']]},
  {id:'ita_littorio',n:'利托里奧級戰艦',branch:'mil',line:'navy',tier:'l',x:8.5,y:2,req:['ita_mare'],ai:7,d:'建造新一代的快速戰艦。',fx:[['ships',{bb:1}],['tech','bb2'],['spirit','ita_littorio']]},
  {id:'ita_mas',n:'MAS 突擊艇隊',branch:'mil',line:'navy',tier:'m',x:9.5,y:2,req:['ita_mare'],ai:20,d:'以快艇與蛙人襲擊敵方港口。',fx:[['ships',{dd:4}],['decision','ita_frog','解鎖決議「蛙人突襲」']]},
  {id:'ita_sm79',n:'SM.79 魚雷轟炸機',branch:'mil',line:'air',tier:'m',x:10.5,y:1,reqAny:I_MAINS,ai:24,d:'量產魚雷轟炸機。',fx:[['stock','nav',100],['tech','navb1'],['spirit','ita_torp']]},
  // 外交
  {id:'ita_axis',n:'羅馬—柏林軸心',branch:'dip',tier:'m',x:12,y:0,excl:['ita_stresa'],bypass:{f:()=>allied('ITA','GER'),t:'已經和德國同一陣營'},ai:2.5,d:'與德國結盟。',
    fx:[['fn','德國已有陣營時加入;否則德國邀請時自動同意',N=>{N.itaAxis=1;const G=N_('GER');if(G&&G.alive&&G.fac&&!atWar(N.tag,'GER'))joinAsk(N.tag,G.fac)}]]},
  {id:'ita_spain',n:'援助佛朗哥',branch:'dip',tier:'s',x:13,y:0,avail:SCW_ON,ai:3.5,d:'派遣志願軍與飛機支援西班牙的國民軍。',fx:[['ws',.05],['rboost','air',.5],['fn','派出志願軍團(最多 3 個師);內戰結束後活著歸國的師成為精銳「西班牙老兵」',N=>itaCTV(N)]]},
  {id:'ita_alb',n:'阿爾巴尼亞問題',branch:'dip',tier:'m',x:12,y:1,req:['ita_axis'],avail:I_AUS,bypass:CND.gone('ALB'),ai:11.5,d:'把阿爾巴尼亞納入義大利的控制。',fx:[['event','albania','事件:入侵阿爾巴尼亞']]},
  {id:'ita_steel',n:'鋼鐵條約',branch:'dip',tier:'s',x:11.5,y:2,req:['ita_alb'],ai:12.5,d:'與德國簽訂正式的軍事同盟。',fx:[['fn','事件:全面履約,或以卡瓦列羅備忘錄換取德國物資',N=>itaSteel(N)]]},
  {id:'ita_greece',n:'希臘問題',branch:'dip',tier:'m',x:12.5,y:2,req:['ita_alb'],avail:I_AT_WAR_WEST,bypass:{f:()=>!alive('GRE')||atWar('ITA','GRE')||itaSwitched(),t:'希臘已不存在、已經和希臘交戰,或義大利已經停戰換了政府、加入同盟國'},ai:18.5,d:'從阿爾巴尼亞進攻希臘。',fx:[['event','grc','事件:進攻希臘']]},
  {id:'ita_stresa',n:'斯特雷沙陣線',branch:'dip',tier:'m',x:14,y:0,excl:['ita_axis'],hist:false,d:'與英法站在一起對抗德國。',
    fx:[['fn','不加入軸心國,歷史上的軸心國事件不再發生',N=>{N.altStresa=1;if(N.fac&&N.fac==='AX')leaveFaction(N.tag)}],['stab',.05]]},
  {id:'ita_danube',n:'多瑙河保護',branch:'dip',tier:'s',x:13.5,y:1,req:['ita_stresa'],hist:false,d:'保護多瑙河流域的小國不受德國吞併(1934 年羅馬議定書:義大利、奧地利、匈牙利)。',fx:[['guar','AUS'],['guar','HUN']]},
  {id:'ita_brenner',n:'布倫納防線',branch:'dip',tier:'m',x:14.5,y:1,req:['ita_stresa'],avail:I_NEWSTR,hist:false,d:'1934 年奧地利總理陶爾斐斯遇刺,墨索里尼把部隊開到布倫納山口,阻止德國併吞奧地利;義大利也在北方邊境修築「阿爾卑斯壁壘」。',fx:[['fort',['GER','AUS'],2],['spirit','ita_alpwall']]},
  {id:'ita_allies',n:'加入同盟國',branch:'dip',tier:'m',x:13.5,y:2,req:['ita_danube'],avail:CND.tension(30),bypass:{f:N=>allied(N.tag,'ENG')||allied(N.tag,'FRA'),t:'已經和英法同一陣營'},hist:false,d:'加入英法所在的陣營。',fx:[['fn','加入英法所在的陣營',N=>FX.joinAllies(N)]]},
  {id:'ita_gamelin',n:'甘末林—巴多格里奧協定',branch:'dip',tier:'m',x:14.5,y:2,req:['ita_brenner'],avail:I_NEWSTR,hist:false,d:'1935 年法國與義大利的參謀總長簽訂協定,約定共同對付德國:法軍可以經義大利支援奧地利,義軍可以到法國東北作戰。',fx:[['spirit','ita_gamelin']]},
  {id:'ita_balkp',n:'巴爾幹保護者',branch:'dip',tier:'m',x:13.5,y:3,req:['ita_allies'],avail:I_NEWSTR,hist:false,d:'1937 年義大利與南斯拉夫簽訂友好條約。斯特雷沙路線的義大利把巴爾幹視為自己的保護範圍,而不是擴張對象。',fx:[['guar','YUG'],['guar','GRE'],['stab',.03]]},
  {id:'ita_gentle',n:'地中海君子協定',branch:'dip',tier:'m',x:14.5,y:3,req:['ita_gamelin'],avail:I_NEWSTR,hist:false,d:'1937 年英國與義大利約定維持地中海現狀。與英國和解後,石油與橡膠可以經英國控制的航線穩定進口,殖民地也不必再防備英國。',fx:[['spirit','ita_gentle']]},
];

// 援助佛朗哥:派出志願軍,已在西班牙的義大利志願軍一併標記
function itaCTV(N){const r=volunteers(N.tag,'NSP',3);if(r!==true&&N.tag===S.player)log(r,'');let k=0;for(const u of S.units)if(u.vol===N.tag&&k<3){u.ctv=true;k++}}
// 鋼鐵條約:二選一
function itaSteel(N){ask(N.tag,'鋼鐵條約','條約要求義大利在德國開戰時立即參戰。卡瓦列羅將軍提出備忘錄:義大利要到 1943 年才準備好。\n・全面履約:戰爭支持 +10%,政治點數 +100。\n・卡瓦列羅備忘錄:德國提供物資(鋼 +4、石油 +2),直到義大利與英國或法國開戰。',
  [['全面履約',()=>{FX.ws(N,.1);N.pp=(N.pp||0)+100;log('鋼鐵條約:義大利承諾與德國並肩作戰。','big')}],
   ['卡瓦列羅備忘錄',()=>{addSpirit(N,'ita_gaid');log('鋼鐵條約:德國同意在義大利參戰前提供物資。','big')}]],0)}
// 蛙人突襲:地中海裡、交戰中的敵國艦隊
const itaFrogFleets=(N,t)=>medFleetsOf(t);
const itaFrogTargets=N=>N.war.filter(t=>itaFrogFleets(N,t).length);

// ---------- 決議 ----------
Object.assign(DECISIONS,{
  ita_gold:{n:'黃金獻給祖國',d:'號召民眾捐出黃金與婚戒,對抗國際聯盟的制裁。',cat:'eco',cost:25,once:true,open:true,/* 受制裁期間就能用(史實 1935 年 12 月),不必等衣索比亞戰爭結束 */
    vis:{f:N=>N.tag==='ITA'&&hasSpirit(N,'ita_sanction'),t:'正受到國際聯盟制裁'},
    avail:{f:N=>hasSpirit(N,'ita_sanction'),t:'正受到國際聯盟制裁'},
    fx:[['fn','「國際聯盟制裁」減半',N=>{const s=N.spirits.find(x=>x.id==='ita_sanction');if(s)setSpiritLv(N,'ita_sanction',+((s.lv==null?1:s.lv)-.5).toFixed(2))}],['stab',.03]],ai:()=>true},
  ita_frog:{n:t=>`蛙人突襲:${nm(t)}`,d:'以人操魚雷潛入敵方錨地,攻擊停在地中海的艦隊(約一艘戰艦的損傷)。',cat:'war',cost:40,cd:365,
    noT:'要和在附近海域停有大型艦艇的國家交戰中,才會出現對象。',targets:N=>itaFrogTargets(N),
    fx:t=>[['fn',`對${nm(t)}在地中海的艦隊造成約一艘戰艦的損傷`,N=>{const fs=itaFrogFleets(N,t);if(!fs.length)return;const g=fs.sort((a,b)=>fleetHP(b)-fleetHP(a))[0];applyNavDmg(g,SHIPS.bb.hp,N.tag);
      if(N.tag===S.player||t===S.player)log(`蛙人突襲:${nm(t)}停在${SEA(g.z).name}的艦隊遭到攻擊。`,t===S.player?'bad':'good')}]],
    ai:(N,t)=>(N.pp||0)>60},
  ita_mvsn_mob:{n:'黑衫軍動員',d:'把黑衫軍編成作戰部隊:人力 +5 萬,並組建 1 個步兵師(扣一般步兵師的裝備與人力;不夠時未滿編)。',cat:'war',cost:30,cd:120,
    fx:[['mp',50],['fn','步兵師 +1(扣裝備與人力)',N=>decDiv(N,1)],['stab',-.02]],ai:N=>N.war.some(e=>N_(e)&&N_(e).major)},
  ita_coal:{n:'向德國購買煤炭',d:'以外匯向德國購買煤炭,維持鋼鐵生產。',cat:'eco',cost:25,cd:180,
    vis:CND.allied('GER'),avail:CND.allied('GER'),fx:[['spirit','ita_coal',180]],ai:N=>N.war.length>0},
});

// ---------- 事件 ----------
Object.assign(EVX,{
  /* 阿迪斯阿貝巴失守就結束(玩家也一樣):史實 1936/5 首都失守,海爾·塞拉西流亡英國,政府瓦解,抵抗轉為山區游擊。兩國都是電腦時,最晚 1936/5/30 結束(史實 5/5 首都失守) */
  eth:{early:[1936,3,1],pre:()=>{const p=provByCity('阿迪斯阿貝巴');return p>=0&&S.prov[p].c==='ITA'}/* 首都在 3/1 前就失守時立刻結束(原本要等到 3/1) */,trig:mo=>{const p=provByCity('阿迪斯阿貝巴');return (p>=0&&S.prov[p].c==='ITA')||(mo>=3&&N_('ETH').ai&&N_('ITA').ai)},lapse:()=>!alive('ETH')||!alive('ITA'),run(){S.units=S.units.filter(u=>u.tag!=='ETH');/* 衣軍解散、轉為游擊,不會整批變成義大利的師 */
    annex('ITA','ETH','阿迪斯阿貝巴失守,海爾·塞拉西皇帝流亡英國,衣索比亞政府瓦解,被併入義屬東非。');
    for(const t of['ITA','ETH'])if(t===S.player)notifyT(t,'衣索比亞戰爭結束','義大利軍攻陷首都阿迪斯阿貝巴。衣索比亞的軍隊與各地首領靠皇帝的威望維繫,皇帝流亡英國後,中央政府隨即瓦解,戰爭就此結束。\n\n各地的抵抗沒有停止,轉為山區游擊:義大利獲得國家精神「衣索比亞抵抗運動」。')}},
  albania:{byFocus:true,lapse:()=>!alive('ALB')||!alive('ITA')},
  itawar:{trig:itaWarReady,lapse:()=>!alive('ITA')||!alive('GER')},
  /* 義大利停戰換了政府,或已經加入同盟國:不再照墨索里尼的計畫進攻希臘 */
  grc:{byFocus:true,lapse:()=>!alive('GRE')||!alive('ITA')||itaSwitched()},
  ita_ethres:{trig:()=>!alive('ETH'),lapse:()=>!alive('ITA')},
  ita_council:{trig:itaCouncilReady,lapse:()=>!alive('ITA')},
});
// 德國邀請義大利組成軸心:完成「羅馬—柏林軸心」的義大利自動加入
if(EVX.axis){EVX.axis.run=function(){const I=N_('ITA');if(I&&I.itaAxis&&S.fac.AX){joinAsk('ITA','AX');return}EVENTS.find(e=>e.id==='axis').run.call(this)}}
EXP_EVENTS.push(
  {id:'ita_ethres',cond:()=>alive('ITA')&&itaEastAfrica(N_('ITA')).length>0,run(){const I=N_('ITA');addSpirit(I,'ita_guerrilla',0,I.itaGov?.5:1);
    if(I.tag===S.player)notifyT('ITA','東非的抵抗','衣索比亞的抵抗運動在山區持續游擊,牽制了大量部隊。')}},
  /* 玩家:停戰走中後期國策「大議會表決」的同一套流程(停戰 → 中立或加入同盟國),遊戲繼續。電腦的義大利走同一套:停戰後加入同盟國(史實:1943/9 停戰,10 月對德宣戰);CAPT=olditav 恢復直接投降。斯特雷沙路線的電腦照舊直接投降 */
  {id:'ita_council',cond:()=>alive('ITA'),run(){const I=N_('ITA');const si=surrenderInfo(I);const me=I.tag===S.player,foes=I.war.filter(alive).sort((a,b)=>(N_(b).major?1:0)-(N_(a).major?1:0)),big=foes.filter(t=>N_(t).major);
    ask('ITA','大議會表決',`敵軍已經登陸義大利本土(投降進度 ${siN(si)} / ${Math.round(si.thr)})。法西斯大議會要求墨索里尼交出軍隊指揮權。要怎麼做?${me?`\n\n・停戰:墨索里尼下台,政體改為中立/威權,和${big.map(nm).join('、')}等所有交戰國停戰。義軍撤出佔領的外國領土;對方歸還佔領的義大利本土,已經佔領的殖民地則歸對方。之後由你選擇中立或加入同盟國,遊戲繼續。\n・繼續作戰:穩定度 −10%,戰爭支持 +10%。這個表決不會再出現。`:''}`,[
      ['罷黜墨索里尼,請求停戰',()=>{if(me||!I.altStresa&&!(typeof window!=='undefined'&&window.CAPT==='olditav')){S.fired.itaDepose=true;I._ilAsk=0;ilCouncil(I,foes);return}S.fired.itaDepose=true;ilNeu(I);log('義大利國王罷黜墨索里尼,新政府請求停戰。','big');capitulate('ITA')}],
      ['繼續作戰',()=>{FX.stab(I,-.1);FX.ws(I,.1);log('墨索里尼壓下大議會的反對,義大利繼續作戰。','big')}]],0)}},
);

// ================= 中後期國策(設計稿:docs/義大利中後期國策大綱.md) =================
Object.assign(SPIRITS,{
  il_convoy:{n:'利比亞船團護航',d:'加強往利比亞的運輸船團護航。',m:{convoy:-.2}},
  il_comando:{n:'最高統帥部',d:'與德軍聯合作戰,北非的義軍實際上歸隆美爾指揮;聽命於德國有損國家顏面。',m:{gGer:.1,stab:-.03}},
  il_ration:{n:'糧食配給',d:'實施麵包與糧食配給。',m:{consumer:-.05,stab:-.03}},
  il_balbia:{n:'巴爾比亞大道',d:'沿利比亞海岸的公路,補給可以送得更遠。',m:{supStep:1}},
  il_xmas:{n:'第十 MAS 艦隊',d:'蛙人與人操魚雷襲擊敵方港口。',m:{medNav:.1}},
  il_folgore:{n:'福爾戈雷傘兵',d:'精銳的傘兵部隊。',m:{paraOrg:1}},
  il_c202:{n:'馬基 C.202',d:'性能優秀的新戰鬥機,主要在馬爾他與北非上空作戰。',m:{medAir:.15}},
  il_medair:{n:'地中海航空軍',d:'魚雷轟炸機集中攻擊英國船團。',m:{medTorp:.15}},
  il_balkan:{n:'巴爾幹佔領行政',d:'在巴爾幹的佔領區徵收物資。',m:{},occA:{tags:['YUG','GRE','ALB'],out:.25,res:.2},txt:'佔領的南斯拉夫、希臘、阿爾巴尼亞省份:產出 +25%,抵抗 +20%'},
  il_suez:{n:'封鎖蘇伊士',d:'切斷英國經蘇伊士運河的航線。',m:{},eco:{tags:['ENG'],v:.3},txt:'和義大利交戰時,英國進口占用的民用工廠 +30%(船要繞過好望角;多國同類效果取最大值)'},
  il_women:{n:'婦女與青年勞動',d:'婦女與青年進入工廠。',m:{milOut:.05,stab:-.03}},
  il_escort:{n:'護航驅逐艦',d:'更多驅逐艦投入護航。',m:{convoy:-.1}},
  il_desert:{n:'沙漠戰經驗',d:'部隊熟悉了沙漠作戰。',m:{orgDesert:.2}},
  il_disperse:{n:'工業疏散',d:'工廠分散到鄉間。',m:{bombRed:.25}},
  il_gustav:{n:'古斯塔夫與哥德防線',d:'沿半島的山脊構築一道道防線。',m:{hillDefHome:.25}},
  il_homeair:{n:'本土防空',d:'記取塔蘭托夜襲的教訓,加強軍港與沿岸的防空和防雷網。',m:{coastNav:.4}},
  il_arm:{n:'全民武裝',d:'動員民眾,工廠的人手變少(每次動員都疊加)。',m:{milOut:-.05}},
  is_comando:{n:'聯軍最高統帥部',d:'與英法的聯合指揮機構;聽從盟國的作戰安排有損國家顏面。',m:{gAlly:.1,stab:-.03}},
  is_danube:{n:'多瑙河同盟',d:'多瑙河流域的國家向義大利提供糧食與原料。',m:{milOut:.05}},
  is_bavaria:{n:'巴伐利亞攻勢',d:'越過阿爾卑斯山,攻向德國南部。',m:{allAtk:.05}},
  is_mtnwar:{n:'阿爾卑斯山地戰',d:'在山地反覆作戰,累積了攻擊山地陣地的經驗。',m:{mtnAtk:.1}},
  is_unity:{n:'戰時團結內閣',d:'墨索里尼與各派組成團結內閣,全力保衛本土。',m:{allDef:.1,ws:.1}},
  il_rsi:{n:'社會共和國',d:'墨索里尼在北部成立社會共和國,繼續作戰。',m:{allDef:.1,ws:.1}},
});
const IL_LIBYA=L_CTRL_ANY('的黎波里','班加西');
const IL_EAFR=L_ENEMY_CTRL('阿斯馬拉','摩加迪休');
// 大議會表決:停戰後,義大利選中立或加入同盟國
/* 還有同盟國成員(拒絕停戰的玩家)和義大利交戰時不能加入,只能中立 */
function ilAfter(N){if(N._ilAsk){nearSweep();return}N._ilAsk=1;const can=Object.keys(S.fac).some(k=>S.fac[k].m.some(m=>m==='ENG'||m==='FRA')&&!S.fac[k].m.some(m=>atWar(m,N.tag)));
  ask('ITA','停戰之後','對方接受了停戰。義大利新政府要怎麼做?\n・中立:退出軸心,不再參戰。\n・加入同盟國:退出軸心,加入同盟國,並參加同盟國的戰爭'+(alive('GER')&&Object.keys(S.fac).some(k=>S.fac[k].m.includes('ENG')||S.fac[k].m.includes('FRA')?S.fac[k].m.some(m=>atWar(m,'GER')):false)?'(包括對德國)':'')+'。'+(can?'':'\n(同盟國裡還有國家和我國交戰,現在不能加入。)'),[
    ['中立',()=>{nearSweep();if(N.fac)leaveFaction(N.tag);log('義大利退出軸心,宣布中立。','big')}],
    ...(can?[['加入同盟國',()=>{if(N.fac)leaveFaction(N.tag,false,false,true);FX.joinAllies(N,null,true);const w0=new Set(N.war);FX.joinWars(N);const nw=N.war.filter(t=>!w0.has(t)&&N_(t).major);nearSweep();log(`義大利加入同盟國${nw.length?`,對${nw.map(nm).join('、')}宣戰`:''}。`,'big')}]]:[])],can?1:0)}
/* 墨索里尼下台後是軍人與國王的政府,不再是法西斯(0.55)。CAPT=oldneu 關閉 */
function ilNeu(N){if(window.CAPT!=='oldneu'&&N.ideo==='fas')N.ideo='neu'}
function ilCouncil(N,to){N.itaOut=1;/* 墨索里尼已被罷黜 */const me=N.tag===S.player;FX.lead(N,'巴多格里奧',null);ilNeu(N);log(`大議會表決:墨索里尼被罷黜,巴多格里奧政府向${to?to.filter(t=>N_(t).major).map(nm).join('、')+'等交戰國':'英國、美國'}提出停戰。`,'big');
  lateArmistice(N,{restore:me||to?itaHome:null,to:to||['ENG','USA'],title:'義大利的停戰提議',why:`義大利新政府提議停戰:義軍撤出佔領的外國領土(原主國還在就歸還,否則復國),${to?'對方歸還佔領的義大利本土、已經佔領的殖民地歸對方,':''}雙方停止作戰。之後義大利自己選擇中立或加入同盟國。`,inReg:i=>P[i].tag!==N.tag,defect:true,after:N=>ilAfter(N)})}
// 斯特雷沙路線(和英法站在一起對抗德國)的中後期:入口、三條路線的條件照舊,只把只適合軸心路線的國策換成斯特雷沙版(同一個位置)
const IS_ON=()=>window.CAPT!=='oldstr'&&!!(N_('ITA')&&N_('ITA').altStresa);
const SV=(a,b)=>IS_ON()?{...a,...b}:a;
FOCUS2SIG.ITA=()=>IS_ON()?'stresa':'';
function isFreeAustria(N){if(alive('AUS'))return;const ps=[];for(let i=0;i<NL;i++)if(P[i].tag==='AUS'){const c=S.prov[i].c;if(c===N.tag||allied(N.tag,c))ps.push(i)}
  if(!ps.length)return;reviveNation('AUS',ps,null,'dem',N.fac);if(!N.guar.includes('AUS'))N.guar.push('AUS');log('奧地利復國,加入盟國陣營。','big')}
{const base=FOCUS2.ITA;FOCUS2.ITA=()=>base().concat(lateTree({y0:6,
  entry:SV({id:'il_med',n:'地中海戰爭',branch:'pol',tier:'s',avail:CND.any({f:N=>warDaysWithMajor(N)>=180,t:'與大國交戰滿 180 天',v:N=>`${warDaysWithMajor(N)} 天`},L_YEAR(1942)),d:'爭奪地中海的戰爭。之後依戰況開放三條路線。',fx:[['pp',25]]},{n:'阿爾卑斯戰爭',d:'與德國的戰爭進入長期階段。之後依戰況開放三條路線。'}),
  shared:[
    SV({id:'il_convoy',n:'利比亞船團護航',branch:'mil',line:'navy',tier:'m',d:'加強往利比亞的運輸船團護航。',fx:[['spirit','il_convoy']]},{n:'地中海船團護航',d:'與英國海軍協調地中海的運輸船團護航。'}),
    SV({id:'il_comando',n:'最高統帥部',branch:'mil',tier:'m',d:'成立最高統帥部統一指揮三軍。',fx:[['spirit','il_comando']]},{n:'聯軍最高統帥部',d:'與英法成立聯合指揮機構。',fx:[['spirit','is_comando']]}),
    {id:'il_ration',n:'糧食配給',branch:'pol',tier:'m',d:'實施糧食配給。',fx:[['spirit','il_ration']]},
  ],
  routes:[
    {n:'地中海帝國',cond:CND.any(CND.warGood(),L_CTRL_ANY('雅典','開羅')),items:[
      SV({id:'il_balbia',n:'巴爾比亞大道',branch:'ind',tier:'l',avail:IL_LIBYA,d:'擴建沿利比亞海岸的公路。',fx:[['spirit','il_balbia']]},{id:'is_vienna',n:'解放維也納',tier:'m',avail:CND.controls('維也納'),d:'拿下維也納,讓奧地利復國。',fx:[['fn','奧地利已被併吞時復國(得到我方與盟軍控制的奧地利省份),加入我方陣營',N=>isFreeAustria(N)],['stab',.05],['ws',.05]]}),
      {id:'il_xmas',n:'第十 MAS 艦隊',branch:'mil',line:'navy',tier:'m',avail:CND.focus('ita_mas','MAS 突擊艇隊'),d:'蛙人與人操魚雷部隊。',fx:[['spirit','il_xmas']]},
      {id:'il_ariete',n:'公羊與半人馬',branch:'mil',line:'army',tier:'m',avail:CND.focus('ita_ariete','公羊裝甲師'),d:'第 131 半人馬裝甲師成軍。',fx:[['ldiv','arm','公羊與半人馬']]},
      {id:'il_folgore',n:'福爾戈雷傘兵師',branch:'mil',line:'army',tier:'s',d:'第 185 福爾戈雷傘兵師成軍。',fx:[['ldiv','inf','福爾戈雷'],['spirit','il_folgore']]},
      {id:'il_c202',n:'馬基 C.202',branch:'mil',line:'air',tier:'m',avail:L_YEAR(1941),d:'裝上德國引擎的新戰鬥機。',fx:[['spirit','il_c202']]},
      SV({id:'il_medair',n:'地中海航空軍',branch:'mil',line:'air',tier:'m',avail:CND.focus('ita_sm79','SM.79 魚雷轟炸機'),d:'魚雷轟炸機集中攻擊英國船團。',fx:[['spirit','il_medair']]},{d:'魚雷轟炸機集中攻擊敵方船團與港口。'}),
      SV({id:'il_balkan',n:'巴爾幹佔領行政',branch:'pol',tier:'m',avail:CND.controls('雅典'),d:'在希臘與南斯拉夫建立佔領行政。',fx:[['spirit','il_balkan']]},{id:'is_danube',n:'多瑙河同盟',avail:L_CTRL_ANY('維也納','布達佩斯'),d:'多瑙河流域的國家與義大利結成同盟。',fx:[['spirit','is_danube']]}),
      SV({id:'il_suez',n:'封鎖蘇伊士',branch:'mil',line:'navy',tier:'l',avail:CND.controls('開羅'),d:'切斷英國經蘇伊士運河的航線。',fx:[['spirit','il_suez']]},{id:'is_bavaria',n:'巴伐利亞攻勢',avail:CND.all(CND.atWarWith('GER'),L_CTRL_ANY('因斯布魯克','薩爾茲堡')),d:'越過阿爾卑斯山,攻向德國南部。',fx:[['spirit','is_bavaria']]}),
    ]},
    {n:'地中海僵局',cond:CND.any(CND.stalemate(),IL_EAFR),items:[
      {id:'il_autarky',n:'資源統制',branch:'ind',tier:'l',avail:CND.focus('ita_autarky','自給自足'),d:'全面統制戰略物資。',fx:[['unspirit','ita_respoor']]},
      SV({id:'il_nafort',n:'北非防線',branch:'mil',line:'army',tier:'m',d:'在利比亞構築防線。',fx:[['lfort',['的黎波里','班加西'],2]]},{id:'is_mtnwar',n:'阿爾卑斯山地戰',d:'整理山地作戰的經驗,訓練部隊攻擊山地陣地。',fx:[['spirit','is_mtnwar']]}),
      {id:'il_guerrilla',n:'東非殘部游擊',branch:'pol',tier:'s',avail:IL_EAFR,d:'留在東非的義軍轉入游擊戰。',fx:[['fn','被佔領的義大利領土抵抗 +25%',N=>FX.resist(N.tag,.25)]]},
      {id:'il_women',n:'婦女與青年勞動',branch:'ind',tier:'m',d:'婦女與青年進入工廠。',fx:[['spirit','il_women']]},
      {id:'il_escort',n:'護航驅逐艦',branch:'mil',line:'navy',tier:'m',d:'建造更多護航驅逐艦。',fx:[['ships',{dd:4}],['spirit','il_escort']]},
      {id:'il_desert',n:'沙漠戰經驗',branch:'mil',line:'army',tier:'m',avail:IL_LIBYA,d:'部隊熟悉了沙漠作戰。',fx:[['spirit','il_desert']]},
      {id:'il_disperse',n:'工業疏散',branch:'ind',tier:'m',d:'工廠分散到鄉間。',fx:[['spirit','il_disperse']]},
      {id:'il_cavallero',n:'卡瓦列羅動員',branch:'mil',line:'army',tier:'m',d:'參謀總長卡瓦列羅擴編新的師。',fx:[['ldiv','inf','卡瓦列羅動員']]},
    ]},
    {n:'本土防衛',cond:CND.any(CND.homeDanger(),L_ENEMY_CTRL('巴勒摩')),items:[
      {id:'il_coast',n:'沿岸要塞',branch:'mil',line:'army',tier:'m',d:'在西西里、薩丁尼亞與拿坡里構築海岸要塞。',fx:[['lfort',['巴勒摩','卡利亞里','拿坡里'],2]]},
      {id:'il_gustav',n:'古斯塔夫與哥德防線',branch:'mil',line:'army',tier:'l',d:'沿半島構築一道道防線。',fx:[['spirit','il_gustav']]},
      {id:'il_homeair',n:'本土防空',branch:'mil',line:'air',tier:'s',d:'加強軍港與沿岸的防空,保護停在本國沿岸的艦隊。',fx:[['spirit','il_homeair']]},
      {id:'il_reserve',n:'本土預備軍',branch:'mil',line:'army',tier:'m',d:'在本土編成預備部隊。',fx:[['ldiv','inf','本土預備軍','羅馬']]},
      {id:'il_arm',n:'全民武裝',branch:'pol',tier:'s',d:'動員民眾保衛本土。',fx:[['decision','il_arm','解鎖決議「全民武裝」(到總覽的「決議」區塊使用):在本土組建步兵師,照常扣裝備與人力;每次使用軍工產出 −5%']]},
      SV({id:'il_rsi',n:'社會共和國',branch:'pol',tier:'l',excl:['il_council'],d:'墨索里尼在北部繼續作戰。',fx:[['spirit','il_rsi']]},{id:'is_unity',n:'戰時團結內閣',excl:['is_king'],d:'墨索里尼與各派組成團結內閣,全力保衛本土。',fx:[['spirit','is_unity']]}),
      SV({id:'il_council',n:'大議會表決',branch:'pol',tier:'l',excl:['il_rsi'],hist:false,evt:1,avail:{f:N=>(N.stab||0)<.4,t:'穩定度低於 40%'},d:'1943 年 7 月,法西斯大議會表決罷黜墨索里尼。(電腦的義大利由事件觸發,不用推這項國策)',
        fx:[['fn','表決一定通過:墨索里尼下台,政體改為中立/威權,新政府向英國、美國提出停戰,條件是義大利撤出佔領的外國領土(原主國還在就歸還,否則復國)。英美可以拒絕;因為停戰後義大利可以倒戈,電腦控制的英美會接受(被拒絕時義大利獲得精神「沒有退路」,戰爭支持 +5%,一年)。對方接受後,義大利選擇中立或加入同盟國(會跳出選項)',N=>ilCouncil(N)]]},{id:'is_king',n:'國王罷免墨索里尼',excl:['is_unity'],hist:undefined,avail:undefined,d:'國王維托里奧·埃馬努埃萊三世罷免墨索里尼,改由軍方與舊政黨組成政府,義大利走向君主立憲。',fx:[['fn','巴多格里奧接任首相;政體改為民主;穩定度 +15%、戰爭支持度 −5%',N=>{FX.lead(N,'巴多格里奧',null);N.ideo='dem';FX.stab(N,.15);FX.ws(N,-.05);log('義大利國王罷免墨索里尼,巴多格里奧組成新政府。','big')}]]}),
    ]},
  ]}))}
DECISIONS.il_arm={n:'全民武裝',d:'在本土組建 2 個步兵師(照常扣步兵師的裝備與人力)。每次使用,軍工產出 −5%(疊加)。',cat:'war',cost:25,cd:90,
  fx:[['fn','本土組建 2 個步兵師(扣裝備與人力);軍工產出 −5%(疊加)',N=>lateMobDiv(N,'il_arm','全民武裝')]],ai:N=>homeDanger(N)};
