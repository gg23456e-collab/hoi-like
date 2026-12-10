// 義大利新版國策(實驗模式)。設計稿:docs/國策設計稿-義大利.md。數值暫定。
'use strict';
// ---------- 國家精神 ----------
Object.assign(SPIRITS,{
  ita_sanction:{n:'國際聯盟制裁',d:'入侵衣索比亞招來國際聯盟的經濟制裁。',m:{impCost:.1,consumer:.05},
    end:N=>{if(alive('ETH')&&atWar('ITA','ETH'))return false;N._ethEnd=N._ethEnd==null?S.day:N._ethEnd;return S.day-N._ethEnd>=90},endTxt:'衣索比亞戰爭結束 90 天後'},
  ita_respoor:{n:'資源匱乏',d:'本土缺乏石油、橡膠與煤,工業仰賴進口。',m:{resPen:-.2}},
  ita_guerrilla:{n:'東非游擊',d:'衣索比亞的抵抗運動牽制了大量部隊。',m:{mpm:-.1,stab:-.03}},
  ita_nonbel:{n:'非交戰國',d:'暫不參戰,利用中立地位整備經濟與軍隊。',m:{consumer:-.05,cons:.1},
    end:N=>atWar(N.tag,'ENG')||atWar(N.tag,'FRA'),endTxt:'與英國或法國開戰'},
  ita_parallel:{n:'平行戰爭',d:'在地中海與非洲發動獨立於德國的戰爭。',m:{allAtk:.1}},
  ita_army_first:{n:'陸軍優先',d:'資源優先投入陸軍與山地部隊。',m:{res_inf:.1,infAD:.05}},
  ita_navy_first:{n:'海軍優先',d:'皇家海軍是地中海霸權的支柱。',m:{res_nav:.1,shipOut:.1}},
  ita_air_first:{n:'空軍優先',d:'以強大的空軍展示國力。',m:{res_air:.15,air:.05}},
  ita_medhome:{n:'我們的海',d:'地中海是義大利的內海:基地近、航線熟。',m:{medNav:.25}},
  ita_torp:{n:'魚雷轟炸',d:'SM.79 從本土與北非的基地出擊,攻擊地中海的敵艦。',m:{medTorp:.25}},
  ita_alpini:{n:'山地專家',d:'阿爾卑斯山地兵擅長在山地與丘陵作戰。',m:{mtnAtk:.1}},
  ita_desert:{n:'沙漠機動',d:'大量的飛雅特卡車讓部隊在北非沙漠快速移動。',m:{desertMove:.2}},
  ita_gaid:{n:'德國物資援助',d:'依照卡瓦列羅備忘錄,德國在義大利參戰前提供鋼鐵與石油。',m:{add_steel:4,add_oil:2},
    end:N=>atWar(N.tag,'ENG')||atWar(N.tag,'FRA'),endTxt:'與英國或法國開戰'},
  ita_terni:{n:'特爾尼鋼鐵廠',d:'擴充國營鋼廠。',m:{add_steel:4}},
  ita_alboil:{n:'阿爾巴尼亞石油',d:'開採阿爾巴尼亞的油田。',m:{add_oil:3}},
  ita_coal:{n:'德國煤炭',d:'向德國購買煤炭,維持鋼鐵生產。',m:{add_steel:6}},
  ita_warprod:{n:'戰時生產',d:'工業全面轉向軍需。',m:{prodCap:.05}},
});
START_SPIRITS.ITA=['ita_unready','ita_sanction','ita_respoor'];

// ---------- 條件與小工具 ----------
const itaHome=i=>P[i].tag==='ITA'&&!colonial('ITA',i);
const itaProvs=(N,f)=>{const L=[];for(let i=0;i<NL;i++)if(S.prov[i].c===N.tag&&S.prov[i].o===N.tag&&f(i))L.push(i);return L};
const itaEastAfrica=N=>itaProvs(N,i=>P[i].lat<16&&P[i].lon>32);
const itaSouth=N=>itaProvs(N,i=>itaHome(i)&&P[i].lat<41.5);
const I_ETH_DONE={f:N=>!(alive('ETH')&&atWar(N.tag,'ETH')),t:'衣索比亞戰爭已經結束'};
const I_AT_WAR_WEST=CND.any(CND.atWarWith('ENG'),CND.atWarWith('FRA'));
const I_NONBEL={f:N=>['ENG','FRA'].some(t=>alive(t)&&atWar('GER',t))&&!atWar(N.tag,'ENG')&&!atWar(N.tag,'FRA'),t:'德國與英法交戰中,義大利還沒參戰'};
const I_ALB={f:N=>{for(let i=0;i<NL;i++)if(P[i].tag==='ALB'&&S.prov[i].o===N.tag)return true;return false},t:'擁有阿爾巴尼亞'};
const I_AUS={f:()=>!alive('AUS'),t:'德國已併入奧地利'};
// 參戰時機:法國首都失守、法國投降進度達門檻的 30%,或法國已退出戰爭;德國與英法開戰滿一年時也會參戰
function itaWarReady(){const F=N_('FRA');const k=['FRA','GER'].sort().join('-');
  if(F&&F.alive&&atWar('GER','FRA')){const si=surrenderInfo(F);if(si.capLost||si.total>=si.thr*.3)return true}
  if(!alive('FRA')||!atWar('GER','FRA'))return true;
  const st=Math.min(...['ENG','FRA'].filter(t=>atWar('GER',t)).map(t=>S.warStart[[t,'GER'].sort().join('-')]??1e9));return S.day-st>=365}
// 大議會:與大國交戰,敵軍踏上義大利本土,投降進度達門檻的 50%
function itaCouncilReady(){const I=N_('ITA');if(!I||!I.alive||!I.war.some(e=>N_(e)&&N_(e).major))return false;
  let land=false;for(let i=0;i<NL;i++)if(itaHome(i)&&atWar('ITA',S.prov[i].c)){land=true;break}
  if(!land)return false;const si=surrenderInfo(I);return si.total>=si.thr*.5}

// ---------- 國策 ----------
const ILH=(id,d)=>['spiritLv',id,d];
const I_MAINS=['ita_army','ita_navy','ita_air'];
FOCUS2.ITA=()=>[
  // 政治
  {id:'ita_empire',n:'帝國宣言',branch:'pol',tier:'s',x:1,y:0,avail:I_ETH_DONE,ai:2,d:'墨索里尼宣布義大利帝國成立。',fx:[['ws',.05],['pp',50],['decision','ita_gold','解鎖決議「黃金獻給祖國」']]},
  {id:'ita_corp',n:'統合主義國家',branch:'pol',tier:'m',x:0,y:1,req:['ita_empire'],ai:6,d:'以統合主義組織經濟與社會。',fx:[['stab',.05],['build','civ',1]]},
  {id:'ita_mvsn',n:'黑衫軍',branch:'pol',tier:'m',x:1,y:1,req:['ita_empire'],ai:10,d:'擴充國家安全志願民兵。',fx:[['mp',100],['decision','ita_mvsn_mob','解鎖決議「黑衫軍動員」']]},
  {id:'ita_aoi',n:'東非總督府',branch:'pol',tier:'m',x:2,y:1,req:['ita_empire'],ai:14,d:'整頓義屬東非的統治與建設。',
    fx:[['fn','「東非游擊」減輕 50%',N=>{N.itaGov=1;const s=N.spirits&&N.spirits.find(x=>x.id==='ita_guerrilla');if(s)setSpiritLv(N,'ita_guerrilla',+((s.lv||1)-.5).toFixed(2))}],
      ['fn','東非 民用工廠 +1',N=>fraBuildIn(N,itaEastAfrica(N),'civ',1)]]},
  {id:'ita_nonbel',n:'非交戰國',branch:'pol',tier:'s',x:0,y:2,req:['ita_corp'],avail:I_NONBEL,ai:15,d:'暫不參戰,利用中立地位整備。',fx:[['spirit','ita_nonbel']]},
  {id:'ita_badoglio',n:'巴多格里奧改革',branch:'pol',tier:'m',x:1,y:2,req:['ita_corp'],avail:CND.warMajor(180),ai:22,d:'在戰爭的教訓下改革軍隊。',fx:[ILH('ita_unready',-.5),['stab',-.05]]},
  {id:'ita_parallel',n:'平行戰爭',branch:'pol',tier:'m',x:0,y:3,avail:I_AT_WAR_WEST,ai:18,d:'在地中海與非洲發動獨立於德國的戰爭。',fx:[['ws',.1],['spirit','ita_parallel',60]]},
  {id:'ita_total',n:'全國總動員',branch:'pol',tier:'l',x:0,y:4,req:['ita_parallel'],ai:21,d:'動員全國投入戰爭。',fx:[['build','mil',2],['ws',.1]]},
  // 工業
  {id:'ita_autarky',n:'自給自足',branch:'ind',tier:'m',x:3.5,y:0,ai:1,d:'在制裁下推動經濟自給。',fx:[['build','civ',2],['tech','synth'],ILH('ita_respoor',-.5)]},
  {id:'ita_heavy',n:'重工業',branch:'ind',tier:'m',x:5,y:0,ai:4,d:'擴充北部的重工業。',fx:[['build','mil',2]]},
  {id:'ita_terni',n:'特爾尼鋼鐵廠',branch:'ind',tier:'m',x:3,y:1,req:['ita_autarky'],ai:8,d:'擴充國營鋼廠。',fx:[['spirit','ita_terni'],['build','civ',1]]},
  {id:'ita_south',n:'南方工業化',branch:'ind',tier:'m',x:4,y:1,req:['ita_autarky'],ai:12,d:'在南部建立工業。',fx:[['fn','南部 民用工廠 +2',N=>fraBuildIn(N,itaSouth(N),'civ',2)]]},
  {id:'ita_ansaldo',n:'安薩爾多兵工廠',branch:'ind',tier:'m',x:5,y:1,req:['ita_heavy'],avail:CND.tension(15),ai:9,d:'擴大安薩爾多的兵器生產。',fx:[['build','mil',2]]},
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
  {id:'ita_littorio',n:'利托里奧級戰艦',branch:'mil',line:'navy',tier:'l',x:8.5,y:2,req:['ita_mare'],ai:7,d:'建造新一代的快速戰艦。',fx:[['ships',{bb:1}],['tech','bb2']]},
  {id:'ita_mas',n:'MAS 突擊艇隊',branch:'mil',line:'navy',tier:'m',x:9.5,y:2,req:['ita_mare'],ai:20,d:'以快艇與蛙人襲擊敵方港口。',fx:[['ships',{dd:4}],['decision','ita_frog','解鎖決議「蛙人突襲」']]},
  {id:'ita_sm79',n:'SM.79 魚雷轟炸機',branch:'mil',line:'air',tier:'m',x:10.5,y:1,reqAny:I_MAINS,ai:24,d:'量產魚雷轟炸機。',fx:[['stock','nav',100],['tech','navb1'],['spirit','ita_torp']]},
  // 外交
  {id:'ita_axis',n:'羅馬—柏林軸心',branch:'dip',tier:'m',x:12,y:0,excl:['ita_stresa'],ai:2.5,d:'與德國結盟。',
    fx:[['fn','德國已有陣營時加入;否則德國邀請時自動同意',N=>{N.itaAxis=1;const G=N_('GER');if(G&&G.alive&&G.fac&&!atWar(N.tag,'GER'))joinFaction(N.tag,G.fac)}]]},
  {id:'ita_spain',n:'援助佛朗哥',branch:'dip',tier:'s',x:13,y:0,avail:SCW_ON,ai:3.5,d:'派遣志願軍與飛機支援西班牙的國民軍。',fx:[['ws',.05],['rboost','air',.5],['fn','派出志願軍團(最多 3 個師);內戰結束後活著歸國的師成為精銳「西班牙老兵」',N=>itaCTV(N)]]},
  {id:'ita_alb',n:'阿爾巴尼亞問題',branch:'dip',tier:'m',x:12,y:1,req:['ita_axis'],avail:I_AUS,ai:11.5,d:'把阿爾巴尼亞納入義大利的控制。',fx:[['event','albania','事件:入侵阿爾巴尼亞']]},
  {id:'ita_steel',n:'鋼鐵條約',branch:'dip',tier:'s',x:11.5,y:2,req:['ita_alb'],ai:12.5,d:'與德國簽訂正式的軍事同盟。',fx:[['fn','事件:全面履約,或以卡瓦列羅備忘錄換取德國物資',N=>itaSteel(N)]]},
  {id:'ita_greece',n:'希臘問題',branch:'dip',tier:'m',x:12.5,y:2,req:['ita_alb'],avail:I_AT_WAR_WEST,ai:18.5,d:'從阿爾巴尼亞進攻希臘。',fx:[['event','grc','事件:進攻希臘']]},
  {id:'ita_stresa',n:'斯特雷沙陣線',branch:'dip',tier:'m',x:14,y:0,excl:['ita_axis'],hist:false,d:'與英法站在一起對抗德國。',
    fx:[['fn','不加入軸心國,歷史上的軸心國事件不再發生',N=>{N.altStresa=1;if(N.fac&&N.fac==='AX')leaveFaction(N.tag)}],['stab',.05]]},
  {id:'ita_danube',n:'多瑙河保護',branch:'dip',tier:'s',x:14,y:1,req:['ita_stresa'],hist:false,d:'保護多瑙河流域的小國不受德國吞併。',fx:[['guar','AUS'],['guar','YUG'],['fort',['GER','AUS'],2]]},
  {id:'ita_allies',n:'加入同盟國',branch:'dip',tier:'m',x:14,y:2,req:['ita_danube'],avail:CND.tension(30),hist:false,d:'加入英法所在的陣營。',fx:[['fn','加入英法所在的陣營',N=>FX.joinAllies(N)]]},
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
  ita_gold:{n:'黃金獻給祖國',d:'號召民眾捐出黃金與婚戒,對抗國際聯盟的制裁。',cat:'econ',cost:25,once:true,
    avail:{f:N=>hasSpirit(N,'ita_sanction'),t:'正受到國際聯盟制裁'},
    fx:[['fn','「國際聯盟制裁」減半',N=>{const s=N.spirits.find(x=>x.id==='ita_sanction');if(s)setSpiritLv(N,'ita_sanction',+((s.lv==null?1:s.lv)-.5).toFixed(2))}],['stab',.03]],ai:()=>true},
  ita_frog:{n:t=>`蛙人突襲:${nm(t)}`,d:'以人操魚雷潛入敵方錨地,攻擊停在地中海的艦隊(約一艘戰艦的損傷)。',cat:'war',cost:40,cd:365,
    noT:'要和在附近海域停有大型艦艇的國家交戰中,才會出現對象。',targets:N=>itaFrogTargets(N),
    fx:t=>[['fn',`對${nm(t)}在地中海的艦隊造成約一艘戰艦的損傷`,N=>{const fs=itaFrogFleets(N,t);if(!fs.length)return;const g=fs.sort((a,b)=>fleetHP(b)-fleetHP(a))[0];applyNavDmg(g,SHIPS.bb.hp,N.tag);
      if(N.tag===S.player||t===S.player)log(`蛙人突襲:${nm(t)}停在${SEA(g.z).name}的艦隊遭到攻擊。`,t===S.player?'bad':'good')}]],
    ai:(N,t)=>(N.pp||0)>60},
  ita_mvsn_mob:{n:'黑衫軍動員',d:'把黑衫軍編成作戰部隊:人力 +5 萬,並組建 1 個步兵師(扣一般步兵師的裝備與人力;不夠時未滿編)。',cat:'war',cost:30,cd:120,
    fx:[['mp',50],['fn','步兵師 +1(扣裝備與人力)',N=>decDiv(N,1)],['stab',-.02]],ai:N=>N.war.some(e=>N_(e)&&N_(e).major)},
  ita_coal:{n:'向德國購買煤炭',d:'以外匯向德國購買煤炭,維持鋼鐵生產。',cat:'econ',cost:25,cd:180,
    vis:CND.allied('GER'),avail:CND.allied('GER'),fx:[['spirit','ita_coal',180]],ai:N=>N.war.length>0},
});

// ---------- 事件 ----------
Object.assign(EVX,{
  eth:{early:[1936,3,1],trig:mo=>{const E=N_('ETH');return (E&&S.prov[E.capital].c==='ITA')||mo>=4},lapse:()=>!alive('ETH')||!alive('ITA')},
  albania:{byFocus:true,lapse:()=>!alive('ALB')||!alive('ITA')},
  itawar:{trig:itaWarReady,lapse:()=>!alive('ITA')||!alive('GER')},
  grc:{byFocus:true,lapse:()=>!alive('GRE')||!alive('ITA')},
  ita_ethres:{trig:()=>!alive('ETH'),lapse:()=>!alive('ITA')},
  ita_council:{trig:itaCouncilReady,lapse:()=>!alive('ITA')},
});
// 德國邀請義大利組成軸心:完成「羅馬—柏林軸心」的義大利自動加入
if(EVX.axis){EVX.axis.run=function(){const I=N_('ITA');if(I&&I.itaAxis&&S.fac.AX){joinFaction('ITA','AX');return}EVENTS.find(e=>e.id==='axis').run.call(this)}}
EXP_EVENTS.push(
  {id:'ita_ethres',cond:()=>alive('ITA')&&itaEastAfrica(N_('ITA')).length>0,run(){const I=N_('ITA');addSpirit(I,'ita_guerrilla',0,I.itaGov?.5:1);
    if(I.tag===S.player)notifyT('ITA','東非的抵抗','衣索比亞的抵抗運動在山區持續游擊,牽制了大量部隊。')}},
  {id:'ita_council',cond:()=>alive('ITA'),run(){const I=N_('ITA');const si=surrenderInfo(I);
    ask('ITA','大議會的決議',`敵軍已經登陸義大利本土(投降進度 ${Math.round(si.total)} / ${Math.round(si.thr)})。法西斯大議會要求墨索里尼交出軍隊指揮權。要怎麼做?`,[
      ['罷黜墨索里尼,請求停戰',()=>{S.fired.itaDepose=true;log('義大利國王罷黜墨索里尼,新政府請求停戰。','big');capitulate('ITA')}],
      ['繼續作戰',()=>{FX.stab(I,-.1);FX.ws(I,.1);log('墨索里尼壓下大議會的反對,義大利繼續作戰。','big')}]],0)}},
);
