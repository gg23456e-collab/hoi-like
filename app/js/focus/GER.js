// 德國新版國策(實驗模式)。設計稿:docs/國策設計稿-德國.md。數值暫定。
'use strict';
const MUNICH_PARTY=new Set(['ENG','FRA','ITA']);/* 慕尼黑會議的參加國 */
// ---------- 國家精神 ----------
Object.assign(SPIRITS,{
  ger_forex:{n:'外匯短缺',d:'馬克無法自由兌換,進口原料處處受限。',m:{impCost:.5,res_ind:-.1}},
  ger_versailles:{n:'凡爾賽條約的束縛',d:'軍備與兵力受到和約限制,重整軍備只能暗中進行。',m:{milOut:-.1,ws:-.05}},
  ger_cult:{n:'領袖崇拜',d:'宣傳機器把領袖塑造成民族的救星。',m:{ppg:.3,stab:.05}},
  ger_party:{n:'黨國一體',d:'黨的組織滲透到國家的每個角落。',m:{stab:.08,focusSpd:.1,qual:-.03}},
  ger_blitz:{n:'閃擊戰',d:'集中運用裝甲與空軍的作戰方式。對陸地接壤(自己或附庸國的領土)、陸軍 10 個師以上的國家宣戰時,取得 120 天的「閃擊攻勢」:裝甲師進攻 +60%,步兵不受影響(再次取得時刷新天數,不疊加)。',m:{},blitz:true},
  ger_tradition:{n:'國防軍的戰術傳統',d:'任務式指揮與嚴格的士官訓練,讓德軍在戰場上的應變與協同優於對手。',m:{qual:.1}},
  ger_officer:{n:'專業軍官團',d:'國防軍保有獨立的指揮傳統與專業訓練。',m:{allAtk:.05,org:.1,ppg:-.2}},
  ger_totalwar:{n:'總體戰',d:'整個社會為戰爭服務。',m:{milOut:.2,mpm:.15,stab:-.1}},
  ger_autarky:{n:'自給自足',d:'以國內原料與代用品取代進口。',m:{resPen:.5,consumer:.05}},
  ger_schacht:{n:'沙赫特的財政',d:'以雙邊貿易與梅福券支撐進口與擴軍。',m:{impCost:-.3},
    end:N=>atWar(N.tag,'ENG')||atWar(N.tag,'USA'),endTxt:'與英國或美國開戰(海上貿易被封鎖)'},
  ger_trade:{n:'國際貿易協定',d:'與瑞典、羅馬尼亞等國的長期供貨合約。',m:{impCost:-.15}},
  ger_autobahn:{n:'帝國高速公路網',d:'大型公共工程帶動建設。',m:{cons:.1}},
  ger_leuna:{n:'洛伊納化工',d:'煤炭液化廠全力運轉。',m:{add_oil:5}},
  ger_wareco:{n:'戰時經濟',d:'民生物資配給,資源優先供應軍需。',m:{consumer:-.05}},
  ger_armament:{n:'軍備部',d:'集中管理軍備生產,推行標準化與流水線。',m:{milOut:.15,prodCap:.1}},
  ger_army_first:{n:'陸軍優先',d:'資源優先分配給陸軍。',m:{res_arm:.1,res_inf:.1}},
  ger_navy_first:{n:'海軍優先',d:'資源優先分配給海軍。',m:{res_nav:.15,shipOut:.1}},
  ger_air_first:{n:'空軍優先',d:'資源優先分配給空軍。',m:{res_air:.15,air:.05}},
  ger_gestapo:{n:'秘密警察',d:'蓋世太保與保安處監控佔領區。',m:{occRes:-.15}},
  ger_staff:{n:'參謀本部',d:'獨立的參謀本部培養出優秀的指揮官與作戰計畫。',m:{genBonus:.03,res_doc:.15}},
  ger_purge_sa:{n:'國防軍的支持',d:'清洗衝鋒隊後,國防軍承認領袖的地位。',m:{genBonus:.03}},
  ger_mefo:{n:'梅福券',d:'以秘密的票據支付軍火商,暫時不必動用預算。',m:{milOut:.15},then:['ger_mefo_due',365]},
  ger_mefo_due:{n:'梅福券到期',d:'票據到期,政府被迫增稅與印鈔來償還。',m:{stab:-.1,consumer:.05}},
  ger_interior:{n:'內線機動',d:'高速公路與鐵路網讓部隊在本土快速調動。',m:{homeMove:.3}},
  ger_stuka:{n:'斯圖卡',d:'俯衝轟炸機為裝甲部隊提供精準的空中支援。',m:{cas:.25}},
  ger_luftx:{n:'空軍軍備優先',d:'戈林的空軍在軍備預算中優先分配原料與工廠。',m:{airOut:.2}},
  ger_raid:{n:'通商破壞',d:'潛艇專門攻擊敵國的商船。',m:{raidMul:.5}},
  ger_tungsten:{n:'中國鎢砂',d:'以軍火換取中國的鎢砂。',m:{add_tungsten:8}},
  // 給中華民國的(親華路線)
  ger_mobsocx:{n:'動員社會',d:'青年在入伍前就接受準軍事訓練。',m:{trainSpd:.1}},
  ger_hgwx:{n:'赫爾曼・戈林工廠',d:'開採國內的低品位鐵礦。',m:{add_steel:4}},
  ger_draftx:{n:'普遍義務兵役',d:'每年徵召的新兵增加。',m:{mpm:.1}},
  ger_panzerx:{n:'裝甲兵團',d:'古德里安的裝甲兵學說。',m:{armAtk:.05}},
  ger_zx:{n:'Z 計畫',d:'擴充造船廠,建造大艦隊。',m:{shipOut:.15}},
  ger_atlx:{n:'大西洋之戰',d:'潛艇攻擊大西洋上的商船。',m:{raidMul:.1}},
  ger_advisors:{n:'德國軍事顧問團',d:'德國顧問協助整訓中央軍與構築國防工事。',m:{qual:.08,org:.1}},
});
START_SPIRITS.GER=['ger_forex','ger_versailles','ger_tradition'];

// ---------- 條件 ----------
const SCW_ON={f:()=>!!S.scw&&atWar('NSP','SPA'),t:'西班牙內戰進行中'};
// 東進的時機:法國已投降;或沒有與法國交戰、德蘇條約簽署滿一年且與蘇聯接壤(避免兩線作戰)
// 法國已退出戰局:投降,或巴黎被德國或其盟國佔領(法國遷往阿爾及爾繼續作戰時也算)
const FRA_OUT={f:N=>{if(!alive('FRA'))return true;const p=provByCity('巴黎');return p>=0&&(S.prov[p].c===N.tag||allied(N.tag,S.prov[p].c))},t:'法國已投降,或巴黎被德國或盟國佔領'};
const EAST_READY={f:N=>FRA_OUT.f(N)||(!atWar(N.tag,'FRA')&&S.firedD&&S.firedD.pact>0&&S.day-S.firedD.pact>=365&&neighborTags(N).includes('SOV')),t:'法國已投降或巴黎被德國或盟國佔領;或未與法國交戰、德蘇條約簽署滿 365 天且與蘇聯接壤',
  v:N=>{const pd=S.firedD&&S.firedD.pact>0?S.day-S.firedD.pact:null;return [atWar(N.tag,'FRA')?'與法國交戰中':'未與法國交戰',pd==null?'德蘇條約尚未簽署':`德蘇條約已簽 ${pd}/365 天`,neighborTags(N).includes('SOV')?'與蘇聯接壤':'未與蘇聯接壤'].join(',')}};

// ---------- 國策 ----------
FOCUS2.GER=()=>[
  // 政治
  {id:'ger_consol',n:'鞏固政權',branch:'pol',tier:'m',x:0,y:0,ai:3,d:'清除黨內外的反對勢力,把權力集中到領袖手中。',fx:[['spirit','ger_cult'],['fn','觸發事件「衝鋒隊的去留」二選一:清洗衝鋒隊(穩定度 +5%,國防軍支持:將領指揮加成 +3%,等同 +1 星)或保留衝鋒隊(戰爭支持 +5%,穩定度 −5%)',N=>gerLongKnives(N)]]},
  {id:'ger_propmin',n:'宣傳部',branch:'pol',tier:'s',x:0,y:1,req:['ger_consol'],ai:12,d:'由宣傳部統一管理報紙、廣播與電影。',
    fx:[['decision','ger_rally','解鎖決議「群眾集會」:戰爭支持 +6%,冷卻 180 天']]},
  {id:'ger_ss',n:'黨衛軍擴張',branch:'pol',tier:'m',x:0,y:2,req:['ger_propmin'],excl:['ger_wehr'],ai:17,d:'讓黨的武裝與情報機構凌駕於傳統體制之上。',fx:[['spirit','ger_party'],['spirit','ger_gestapo'],['decision','ger_waffenss','解鎖決議「組建武裝親衛隊師」:政治點數 50、冷卻 180 天,產生 1 個精銳師(攻防 +15%)']]},
  {id:'ger_wehr',n:'國防軍自主',branch:'pol',tier:'m',x:1,y:2,req:['ger_propmin'],excl:['ger_ss'],hist:false,d:'讓職業軍人保有指揮與人事的自主權。',fx:[['spirit','ger_officer'],['spirit','ger_staff']]},
  {id:'ger_mobsoc',n:'動員社會',branch:'pol',tier:'m',x:0.5,y:3,reqAny:['ger_ss','ger_wehr'],avail:CND.tension(40),ai:22,d:'讓民眾為戰爭做好心理準備。',fx:[['ws',.1],['spirit','ger_mobsocx']]},
  {id:'ger_totalwar',n:'總體戰',branch:'pol',tier:'l',x:0.5,y:4,req:['ger_mobsoc'],avail:CND.warMajor(180),ai:40,d:'把整個社會的人力與資源投入戰爭。',fx:[['spirit','ger_totalwar']]},
  // 工業
  {id:'ger_4yp',n:'四年計畫',branch:'ind',tier:'l',x:2,y:0,excl:['ger_schacht'],ai:2,d:'四年內讓經濟做好戰爭準備,減少對進口的依賴。',
    fx:[['unspirit','ger_forex'],['spirit','ger_autarky']]},
  {id:'ger_schacht',n:'沙赫特路線',branch:'ind',tier:'l',x:4,y:0,excl:['ger_4yp'],hist:false,d:'以穩健的財政和雙邊貿易換取擴軍所需的原料。',
    fx:[['unspirit','ger_forex'],['build','civ',3],['spirit','ger_schacht'],['decision','ger_mefo','解鎖決議「梅福券」(一次):接下來 365 天軍工產出 +15%,到期後,多造的軍火算進「擴軍的帳單」']]},
  {id:'ger_reichw',n:'帝國工程',branch:'ind',tier:'m',x:3,y:1,reqAny:['ger_4yp','ger_schacht'],ai:6,d:'高速公路與大型公共工程。',fx:[['build','civ',3],['spirit','ger_interior']]},
  {id:'ger_synth',n:'合成燃料廠',branch:'ind',tier:'m',x:2,y:1,req:['ger_4yp'],ai:9,d:'以煤炭生產石油與橡膠。',fx:[['tech','synth'],['spirit','ger_leuna']]},
  {id:'ger_trade',n:'國際貿易協定',branch:'ind',tier:'m',x:4,y:1,req:['ger_schacht'],hist:false,d:'與瑞典、羅馬尼亞簽訂長期的原料供應合約。',fx:[['spirit','ger_trade']]},
  {id:'ger_hgw',n:'赫爾曼・戈林工廠',branch:'ind',tier:'m',x:3,y:2,req:['ger_reichw'],ai:13,d:'國營的鋼鐵與軍工聯合企業。',fx:[['tech','steel1'],['build','mil',2],['spirit','ger_hgwx']]},
  {id:'ger_rearm',n:'重整軍備',branch:'ind',tier:'l',x:3,y:3,req:['ger_hgw'],ai:15,d:'公開撕毀凡爾賽條約的軍備限制。',fx:[['unspirit','ger_versailles'],['build','mil',3]]},
  {id:'ger_wareco',n:'戰時經濟',branch:'ind',tier:'m',x:3,y:4,req:['ger_rearm'],avail:CND.atWar(),ai:30,d:'實施配給,把民生產能轉向軍需。',fx:[['build','mil',3],['spirit','ger_wareco']]},
  {id:'ger_speer',n:'軍備部改組',branch:'ind',tier:'l',x:3,y:5,req:['ger_wareco'],avail:CND.warMajor(365),ai:35,d:'由軍備部統一管理生產,推行標準化。',fx:[['spirit','ger_armament']]},
  // 軍事:先選主力
  {id:'ger_army',n:'陸軍優先',branch:'mil',tier:'s',x:5,y:0,excl:['ger_navy','ger_airf'],ai:5,d:'德國是陸權國家,決戰在歐陸。',fx:[['spirit','ger_army_first'],['main','army']]},
  {id:'ger_airf',n:'空軍優先',branch:'mil',tier:'s',x:6,y:0,excl:['ger_army','ger_navy'],hist:false,d:'以強大的空軍震懾鄰國。',fx:[['spirit','ger_air_first'],['main','air']]},
  {id:'ger_navy',n:'海軍優先',branch:'mil',tier:'s',x:7.5,y:0,excl:['ger_army','ger_airf'],hist:false,d:'重建公海艦隊,挑戰英國的海上霸權。',fx:[['spirit','ger_navy_first'],['main','navy']]},
  {id:'ger_draft',n:'擴大徵兵',branch:'mil',line:'army',tier:'m',x:5,y:1,reqAny:['ger_army','ger_airf','ger_navy'],ai:8,d:'恢復普遍義務兵役。',fx:[['mp',200],['div',2],['spirit','ger_draftx']]},
  {id:'ger_panzer',n:'裝甲兵團',branch:'mil',line:'army',tier:'m',x:5,y:2,req:['ger_draft'],ai:18,d:'組建獨立的裝甲師。',fx:[['tech','arm2'],['rboost','arm',.5],['spirit','ger_panzerx']]},
  {id:'ger_mobwar',n:'機動戰的實踐',branch:'mil',line:'army',tier:'m',x:5,y:3,req:['ger_panzer'],ai:18.5,d:'在演習中驗證裝甲、步兵與空軍的協同。',fx:[['rboost','doc',.7],['fn','獲得精神「閃擊戰」:對陸地接壤、陸軍 10 個師以上的國家宣戰時,取得 120 天的「閃擊攻勢」(裝甲師進攻 +60%,步兵不受影響)',N=>addSpirit(N,'ger_blitz')]]},
  {id:'ger_luft',n:'空軍擴張',branch:'mil',line:'air',tier:'m',x:6,y:1,reqAny:['ger_army','ger_airf','ger_navy'],ai:20,d:'公開德國空軍的存在並大量擴編。',fx:[['stock','ftr',150],['stock','cas',80],['spirit','ger_stuka'],['spirit','ger_luftx']]},
  {id:'ger_condor',n:'禿鷹軍團',branch:'mil',line:'air',tier:'s',x:6,y:2,req:['ger_luft'],avail:SCW_ON,ai:14,d:'在西班牙測試新式飛機與戰術。',
    fx:[['decision','ger_condor','解鎖決議「派遣禿鷹軍團」:志願軍與空軍經驗']]},
  {id:'ger_z',n:'Z 計畫',branch:'mil',line:'navy',tier:'m',x:7,y:1,reqAny:['ger_army','ger_airf','ger_navy'],excl:['ger_u'],hist:false,d:'建造以戰艦為核心的大艦隊。',fx:[['ships',{bb:1,cl:2}],['spirit','ger_zx']]},
  {id:'ger_u',n:'潛艇戰',branch:'mil',line:'navy',tier:'m',x:8,y:1,reqAny:['ger_army','ger_airf','ger_navy'],excl:['ger_z'],ai:26,d:'以潛艇切斷英國的海上補給線。',fx:[['ships',{ss:8}],['tech','trd1'],['spirit','ger_raid']]},
  {id:'ger_atl',n:'大西洋之戰',branch:'mil',line:'navy',tier:'m',x:7.5,y:2,reqAny:['ger_z','ger_u'],ai:32,d:'為長期的海上戰爭做準備。',fx:[['rboost','nav',.5],['build','dock',1],['spirit','ger_atlx']]},
  // 外交:歷史事件鏈
  {id:'ger_rhine',n:'萊茵蘭再軍事化',branch:'dip',tier:'s',x:10,y:0,ai:1,d:'派兵進駐萊茵蘭非軍事區,試探英法的底線。',
    fx:[['event','rhine','事件:法國決定是否出兵干預。默認的話,德國戰爭支持 +5%,「凡爾賽條約的束縛」減半']]},
  {id:'ger_axis',n:'羅馬—柏林軸心',branch:'dip',tier:'s',x:10,y:1,req:['ger_rhine'],avail:{f:()=>!!S.fac.AX&&S.fac.AX.m.includes('GER'),t:'德國在軸心國裡(軸心國已經解散,或德國已經退出時不能選)'},bypass:{f:()=>allied('GER','ITA'),t:'義大利已經和德國同一陣營'},ai:4,d:'與義大利結盟。',fx:[['fn','德國領導「軸心國」陣營(開局就存在)',()=>{}],['event','axis','事件:邀請義大利加入軸心國(義大利決定,回覆後會跳出通知)']]},
  {id:'ger_china',n:'親華路線',branch:'dip',tier:'m',x:11.5,y:1,excl:['ger_japan'],avail:{f:()=>!allied('GER','JAP'),t:'沒有和日本同一陣營'},hist:false,d:'延續與中華民國的軍事合作,以軍火交換鎢砂。',
    fx:[['fn','還沒和日本簽防共協定時,中華民國獲得精神「德國軍事顧問團」(部隊素質 +8%、組織恢復 +10%;中國「中德合作」給的是同一個精神,不會疊加)',()=>{const C=N_('CHI');if(C&&C.alive&&!S.fired.anticomOK)addSpirit(C,'ger_advisors')}],['spirit','ger_tungsten']]},
  {id:'ger_japan',n:'親日路線(防共協定)',branch:'dip',tier:'m',x:9,y:2,req:['ger_axis'],excl:['ger_china'],bypass:{f:()=>allied('GER','JAP'),t:'日本已經和德國同一陣營'},ai:7,d:'與日本簽訂防共協定,放棄與中國的合作。',
    fx:[['stab',.05],['event','anticom','事件:邀請日本簽訂防共協定(日本決定,回覆後會跳出通知)']]},
  {id:'ger_anschluss',n:'德奧合併',branch:'dip',tier:'m',x:10,y:2,req:['ger_axis'],bypass:CND.gone('AUS'),ai:11,d:'實現大德意志的統一。',
    fx:[['decision','ger_press_aus','解鎖決議「向奧地利施壓」:奧地利決定接受併入或武力抵抗']]},
  {id:'ger_sudeten',n:'蘇台德問題',branch:'dip',tier:'m',x:10,y:3,req:['ger_anschluss'],avail:CND.gone('AUS'),bypass:CND.gone('CZE'),ai:16,d:'以保護日耳曼少數民族為名,要求捷克斯洛伐克割讓蘇台德。',
    fx:[['decision','ger_sudeten','解鎖決議「要求蘇台德」:觸發慕尼黑會議']]},
  {id:'ger_pact',n:'德蘇互不侵犯',branch:'dip',tier:'s',x:10,y:4,req:['ger_sudeten'],avail:CND.borders('POL'),ai:19,d:'避免兩線作戰,與蘇聯瓜分東歐。',fx:[['pp',50],['event','pact','事件:蘇聯決定是否簽約、劃分勢力範圍(回覆後會跳出通知)']]},
  {id:'ger_danzig',n:'但澤或戰爭',branch:'dip',tier:'m',x:10,y:5,req:['ger_pact'],bypass:{f:N=>!alive('POL')||!!N_('POL').over||atWar(N.tag,'POL'),t:'波蘭已不存在、成為傀儡(包括德國自己的),或已經和波蘭開戰'},ai:21,d:'要求收回但澤自由市與波蘭走廊。',
    fx:[['claim','POL'],['event','weiss','觸發「白色方案」']]},
  {id:'ger_east',n:'東方生存空間',branch:'dip',tier:'m',x:9.5,y:6,req:['ger_danzig'],excl:['ger_west'],avail:EAST_READY,ai:28,d:'向東擴張,消滅布爾什維克。',
    fx:[['claim','SOV'],['ws',.1],['fn','開始在蘇聯邊境集結部隊',N=>{N.plan={t:'SOV',d:S.day}}],['event','barbarossa','觸發「巴巴羅薩行動」(最早 1941 年 1 月;電腦操控時,要等邊境集結四成兵力或準備滿 150 天,且邊境不是泥濘或冬季)']]},
  {id:'ger_west',n:'西方優先',branch:'dip',tier:'m',x:10.5,y:6,req:['ger_danzig'],excl:['ger_east'],avail:FRA_OUT,hist:false,d:'先迫使英國退出戰爭,再考慮東方。',
    fx:[['decision','ger_sealion','解鎖決議「海獅計畫準備」:登陸艇與制空']]},
];

// 衝鋒隊的去留(長刀之夜是 1934 年,開局前的事)
function gerLongKnives(N){ask(N.tag,'衝鋒隊的去留','1934 年的「長刀之夜」後,衝鋒隊(SA)失去了領導層,但隊伍還在。剩下的人仍想分到兵權,國防軍將領對此不安。\n・清洗衝鋒隊:穩定度 +5%,換取國防軍的支持(將領指揮加成 +3%,等同 +1 星,滿星的將領也有效)。\n・保留衝鋒隊:群眾動員的力量保留下來(戰爭支持 +5%),但黨與軍的矛盾持續(穩定度 −5%)。',[
  ['清洗衝鋒隊',()=>{FX.stab(N,.05);addSpirit(N,'ger_purge_sa');log('衝鋒隊的殘餘勢力被清除,國防軍更加支持領袖。','big')}],
  ['保留衝鋒隊',()=>{FX.ws(N,.05);FX.stab(N,-.05);log('衝鋒隊保留了下來,黨與軍的矛盾持續。','big')}]],0)}

// ---------- 決議 ----------
Object.assign(DECISIONS,{
  ger_rally:{n:'群眾集會',d:'在紐倫堡舉行盛大的黨代會與閱兵。',cat:'pol',cost:40,cd:180,fx:[['ws',.06]],ai:N=>(N.ws||0)<.6},
  ger_press_aus:{n:'向奧地利施壓',d:'要求奧地利接受德國的條件,否則出兵。',cat:'dip',cost:25,once:true,
    vis:CND.alive('AUS'),avail:CND.alive('AUS'),fx:[['event','anschluss','事件:奧地利決定接受併入或武力抵抗(最早 1938 年 1 月)']],ai:()=>true},
  ger_sudeten:{n:'要求蘇台德',d:'要求捷克斯洛伐克割讓日耳曼人聚居的蘇台德地區。',cat:'dip',cost:25,once:true,
    vis:CND.alive('CZE'),avail:CND.all(CND.gone('AUS'),CND.alive('CZE')),fx:[['event','munich','觸發「慕尼黑會議」(最早 1938 年 6 月)']],ai:()=>true},
  ger_condor:{n:'派遣禿鷹軍團',d:'派遣志願部隊與空軍參加西班牙內戰。',cat:'war',cost:25,once:true,
    vis:SCW_ON,avail:SCW_ON,fx:[['fn','向國民軍派出 1 個師的志願軍',N=>volunteers(N.tag,'NSP',1)],['rboost','air',.6]],ai:()=>true},
  ger_waffenss:{n:'組建武裝親衛隊師',d:'以黨的力量組建一個精銳師(攻防 +15%),部署在首都(首都失守時改在不和敵軍接壤、價值最高的本國省份)。不用訓練時間,但跟一般步兵師一樣從庫存扣裝備與 1 萬人力;不夠時未滿編成軍。',cat:'war',cost:50,cd:180,
    fx:[['fn','產生 1 個精銳步兵師(攻防 +15%;扣步兵師的裝備與人力)',N=>{const p=deployProv(N);if(p<0)return;const u=decDiv(N,1,p)[0];if(!u)return;u.elite=true;u.nm='武裝親衛隊';if(N.tag===S.player)log(`武裝親衛隊師在${pname(p)}成軍。`,'good')}]],
    ai:N=>N.war.length>0&&(N.pp||0)>120},
  ger_mefo:{n:'梅福券',d:'以秘密票據支付軍火商:接下來 365 天軍工產出 +15%;之後 365 天「梅福券到期」:穩定度 −10%、民生消費 +5%。',cat:'eco',cost:25,once:true,
    fx:[['spirit','ger_mefo',365]],ai:N=>S.wt>=40},
  ger_sealion:{n:'海獅計畫準備',d:'集結渡海船隻,爭取英吉利海峽的制空權。',cat:'war',cost:50,once:true,
    avail:CND.gone('FRA'),fx:[['tech','lnd1'],['stock','ftr',150],['rboost','nav',.5]]},
});

// ---------- 事件(實驗模式:由國策或決議觸發,有最早日期) ----------
// 電腦操控的德國:擴張事件照史實日期前後觸發(最早在史實日期前 30 天);玩家操控時照原本的最早日期,可以提早
const gHist=(y,m,d)=>{const G=N_('GER');return !G||!G.ai||S.day>=dayOf(y,m,d)-30};
// 電腦操控的德國:發動攻勢前先在目標邊境集結(N.plan),集結到全軍的一定比例或準備滿一定天數才發動
/* 已經和目標國交戰(例如低地國先加入同盟國參戰):不用再集結。planReady 會清掉 G.plan,原本接著讀 G.plan.d 就出錯,時間停在 1940/4/1 */
const gPlan=(t,ready,days)=>{const G=N_('GER');if(!G||!G.ai||atWar('GER',t))return true;if(!G.plan||G.plan.t!==t)G.plan={t,d:S.day};if(!planWxOK(G,t))return false;const r=planReady(G);/* 目標已經同陣營等情形會清掉計畫:不進攻 */return !!G.plan&&(r>=ready||S.day-G.plan.d>=days)};
const dw=(a,b)=>{const st=S.warStart[[a,b].sort().join('-')];return atWar(a,b)&&st!=null?S.day-st:-1};
Object.assign(EVX,{
  rhine:{early:[1936,3,7],byFocus:true,run(){
    const G=N_('GER');
    ask('FRA','萊茵蘭再軍事化','德軍開進萊茵蘭非軍事區。法國要出兵干預嗎?\n\n・默認既成事實:世界緊張度 +4;德國戰爭支持 +5%,「凡爾賽條約的束縛」效果減半(軍工產出 −10% 變 −5%)。\n・出兵干預:一定成功,德軍會後撤,不會因此開戰。世界緊張度 +6;德國戰爭支持 −5%、穩定度 −5%;法國戰爭支持 +5%。',[
      ['默認既成事實',()=>{S.wt+=4;FX.ws(G,.05);setSpiritLv(G,'ger_versailles',.5);log('萊茵蘭再軍事化:法國決定不出兵,德國的威信大增。','big')}],
      ['出兵干預',()=>{S.wt+=6;FX.ws(G,-.05);FX.stab(G,-.05);const F=N_('FRA');FX.ws(F,.05);log('萊茵蘭再軍事化:法國調動部隊進行干預,德軍被迫後撤,德國國內威信受挫。','big')}]],0,'GER')}},
  axis:{early:[1936,6,1],byFocus:true},
  anticom:{early:[1936,9,1],byFocus:true},
  anschluss:{early:[1938,1,1],byFocus:true,trig:()=>gHist(1938,3,12),lapse:()=>!alive('AUS'),run(){
    ultGo('GER','AUS')}},
  // 慕尼黑協定:只有參加會議的英、法、義放棄對捷克的保證(例如蘇聯「保衛捷克與波蘭」的保證仍然有效)
  munich:{early:[1938,6,1],byFocus:true,trig:()=>gHist(1938,9,30),lapse:()=>!alive('CZE'),run(){
    const sud=sudeten();
    // 慕尼黑協定成立:同意割讓的列強等於放棄對捷克的承諾,取消所有對捷克的保證
    const doIt=()=>{cede(sud,'GER');S.fired.munichOK=true;S.wt+=6;let g=0;const gl=[];for(const X of Object.values(S.nations))if(MUNICH_PARTY.has(X.tag)&&X.guar.includes('CZE')){X.guar=X.guar.filter(t=>t!=='CZE');g++;gl.push(X.tag)}
      const keep=Object.values(S.nations).filter(X=>X.alive&&X.guar.includes('CZE')).map(X=>nm(X.tag));
      log('慕尼黑協定:蘇台德地區割讓給德國。'+(g?gl.map(nm).join('、')+'對捷克斯洛伐克的保證隨之失效。':'')+(keep.length?`沒有參加會議的${keep.join('、')}仍維持保證。`:''),'big');
      if(S.player&&N_(S.player).alive&&N_(S.player).guar.includes('CZE')){/* 保證還在的玩家:用視窗寫清楚 */if(typeof showEvent==='function')showEvent(null,'慕尼黑協定',`蘇台德地區割讓給德國。${g?gl.map(nm).join('、')+'對捷克斯洛伐克的保證隨之失效。':''}\n\n沒有參加會議的${keep.join('、')}仍維持保證。\n\n德國如果進攻捷克斯洛伐克,我國會依照保證自動參戰。`,[['了解',()=>{}]])}
      else if(S.player&&S.player!=='GER'&&S.player!=='CZE')guarLost('CZE','慕尼黑協定:蘇台德地區割讓給德國。',gl.includes(S.player),'參加會議的英國、法國、義大利同意割讓,等於放棄原本的承諾。捷克斯洛伐克還在,想繼續保護它,可以到外交頁重新保證。');
      if(S.player==='GER')notify('慕尼黑協定','英法同意德國的要求,捷克斯洛伐克接受割讓:蘇台德地區併入德國。\n世界緊張度 +6。'+(g?gl.map(nm).join('、')+'對捷克斯洛伐克的保證隨之失效。':'')+(keep.length?`沒有參加會議的${keep.join('、')}仍維持保證。`:'')+'\n之後可能從 1939 年起佔領捷克剩餘部分。')};
    const czeAsk=t=>{telAsk('GER','CZE','慕尼黑協定',t+'\n\n接受:失去蘇台德(邊境要塞地帶),避免戰爭,但德國之後可能佔領剩餘國土。\n拒絕並抵抗:德國立刻宣戰;'+(Object.values(S.nations).some(X=>X.alive&&X.guar.includes('CZE'))?'保證你獨立的國家會依約參戰。':(L=>L.length?`同陣營的${L.slice(0,3).map(nm).join('、')}${L.length>3?`等 ${L.length} 國`:''}會依照義務參戰。`:'目前沒有國家保證你的獨立,可能要獨自作戰。')(N_('CZE').fac&&S.fac[N_('CZE').fac]?S.fac[N_('CZE').fac].m.filter(x=>x!=='CZE'&&alive(x)):[])),[['接受',doIt],['拒絕並抵抗',()=>{declareWar('GER','CZE');if(S.player==='GER')notify('慕尼黑協定','捷克斯洛伐克拒絕割讓蘇台德,德國已向捷克斯洛伐克宣戰。')}]],0)};
    const ap=['ENG','FRA'].find(t=>alive(t)&&!N_(t).ai);
    // 寫明兩個選項的後果:誰會因為保證或陣營跟著參戰
    const gs=Object.values(S.nations).filter(X=>X.alive&&X.guar.includes('CZE')).map(X=>nm(X.tag));const cf=N_('CZE').fac&&S.fac[N_('CZE').fac];
    const war=gs.length||cf?`保證捷克的國家(${[...gs,...(cf?[cf.n+'成員']:[])].join('、')})會依約參戰`:'目前沒有任何國家保證捷克,不會有國家自動參戰(之後仍可自行宣戰)';
    const brit=()=>alive('ENG')&&alive('FRA')&&allied('ENG','FRA');const britTxt=brit()&&N_('FRA').guar.includes('CZE')&&!N_('ENG').guar.includes('CZE')?'法國參戰時,英國也會一起參戰。':'';
    const txtAP=`德國要求取得蘇台德地區。是否同意以換取和平?\n\n同意:蘇台德(捷克的邊境要塞地帶)割讓給德國,世界緊張度 +6,英法對捷克的保證隨之失效;德國之後可能從 1939 年起佔領捷克剩餘部分。\n拒絕:德國立刻對捷克宣戰。${war}。${britTxt}`;
    if(ap)ask(ap,'慕尼黑會議',txtAP,[['同意',()=>czeAsk('列強決定把蘇台德割讓給德國。你要接受嗎?')],['拒絕',()=>{log('英法拒絕德國的要求,捷克斯洛伐克準備抵抗。','big');if(ap===S.player){S._gOwn='我國在慕尼黑會議拒絕了德國的要求。';if(ap==='FRA'&&brit())S._gWith='ENG'}/* 自己選的,不寫「自動發生」 */try{declareWar('GER','CZE')}finally{delete S._gOwn;delete S._gWith}/* 拒絕是英法共同的決定:法國因此參戰時,同陣營的英國一起參戰(1938/9/26 英國外交部公開聲明會站在法國這邊) */if(brit()&&atWar('FRA','GER')&&!atWar('ENG','GER')){declareWar('ENG','GER',{silent:true});log('英國依照先前的公開聲明,和法國一起對德國作戰。','big')}if(S.player==='GER')notify('慕尼黑會議','英法拒絕德國的要求,德國已向捷克斯洛伐克宣戰。')}]],0);
    else czeAsk('英法同意把蘇台德割讓給德國。你要接受嗎?')}},
  prague:{early:[1939,1,1],trig:()=>gHist(1939,3,15),lapse:()=>!alive('CZE')},
  guarPOL:{early:[1939,1,1],trig:mo=>!alive('CZE')||atWar('GER','CZE')||mo>=6,lapse:()=>!alive('POL')},
  pact:{early:[1938,1,1]/* 國策完成就提出(國策本身要先完成蘇台德);原本最早 1939/3,玩家提早打波蘭時條約會在戰後才簽。電腦的時機仍看 gHist */,byFocus:true,trig:()=>gHist(1939,8,23),run(){
    const go=()=>{S.fired.pactOK=true;S.wt+=5;log('德蘇互不侵犯條約簽署,秘密議定書劃分了東歐勢力範圍。','big')};
    // 蘇聯已經和英國或法國同陣營(例如英國的「大同盟」):不會和德國瓜分東歐
    if(allied('SOV','ENG')||allied('SOV','FRA')){log('蘇聯已加入對抗德國的同盟,拒絕了德國的互不侵犯提議。','big');return}
    // 完成「莫洛托夫外交」的蘇聯一定簽署
    if(N_('SOV').molotov){go();return}
    ask('SOV','德蘇互不侵犯條約','德國提議簽署互不侵犯條約並劃分東歐勢力範圍。',[['簽署',go],['拒絕',()=>log('蘇聯拒絕了德國的提議。','big')]],0,'GER')}},
  // 白色方案:電腦操控的德國先在波蘭邊境集結(全軍四成或準備滿 60 天),最早 1939/8/25
  weiss:{early:[1939,6,1],byFocus:true,trig:()=>{const r=gPlan('POL',.4,60);return gHist(1939,9,24)&&r&&!hasNap('GER','POL')},lapse:()=>!alive('POL')||everWar('GER','POL')},
  sovpol:{trig:()=>dw('GER','POL')>=14,lapse:()=>!alive('POL')},
  weser:{trig:()=>Math.max(dw('GER','ENG'),dw('GER','FRA'))>=210,lapse:()=>!alive('NOR')},
  // 黃色方案:對法開戰滿 180 天。電腦操控的德國只在 4~9 月發動(避開冬季),並先在比利時邊境集結至少 30 天
  gelb:{trig:()=>{const w=dw('GER','FRA');if(w<180)return false;const G=N_('GER');if(!G||!G.ai)return true;/* 柏林失守(首都失守會遷都,所以看開局的首都):先收復本土,不發動新的攻勢(原本柏林丟了還照樣對荷比盧宣戰) */if(MAP.caps.GER!=null&&!friendly('GER',MAP.caps.GER))return false;const m=dateOf(S.day).m;if(m<4||m>9)return false;return gPlan('BEL',1,30)},lapse:()=>!alive('FRA'),run(){
    ask('GER','黃色方案','經由荷蘭、比利時、盧森堡繞過馬其諾防線進攻法國?\n後果:德國會對荷蘭、比利時、盧森堡宣戰。'+warWho('GER','NET','BEL','LUX'),[['進攻低地國家',()=>{for(const t of['NET','BEL','LUX'])if(alive(t))declareWar('GER',t)}],['不要',()=>{}]],0)}},
  yugo:{early:[1940,10,1],trig:mo=>mo>=6||(alive('GRE')&&atWar('ITA','GRE')&&mo>=3)},
  tripartite:{early:[1940,6,1],trig:mo=>!alive('FRA')||mo>=6},
  // 電腦操控的德國:避開嚴冬,並等邊境集結到全軍四成(或準備滿 150 天)才發動
  barbarossa:{early:[1941,1,1],byFocus:true,lapse:()=>!alive('SOV')||everWar('GER','SOV'),trig:()=>{const G=N_('GER');if(!G||!G.ai)return true;if(allied('GER','SOV'))return false;const m=dateOf(S.day).m;if(m>=11||m<=3)return false;
    if(!planWxOK(G,'SOV'))return false;/* 邊境還在泥濘或冬季 */return planReady(G)>=.4||!G.plan||S.day-G.plan.d>=150}},
});
EXP_EVENTS.push(
  // 誰發起就問另一方:德國走親日路線 → 問日本;日本國策發起 → 問德國(德國正在或已經走親華路線時,AI 德國會拒絕)
  {id:'anticom',cond:()=>alive('GER')&&alive('JAP'),run(){
    const sign=()=>{S.fired.anticomOK=true;S.wt+=2;FX.pp(N_('JAP'),25);const C=N_('CHI');if(C&&C.alive&&S.player==='CHI'&&hasSpirit(C,'ger_advisors')&&typeof ltrQ==='function'&&ltrOn())ltrQ('ger_adv','GER','geradv','德國顧問把講義留在桌上,翻到還沒教的那一頁。',`${ltrYm(S.day)},德國和日本簽訂防共協定,停止對我國的軍事援助。`,{pri:3,ttl:90});if(C)removeSpirit(C,'ger_advisors','德國改與日本合作');log('德日簽訂防共協定,德國停止對中國的軍事援助。','big')};
    const G=N_('GER'),gf=G.focus||{done:[]};
    if(gf.done.includes('ger_japan')){ask('JAP','防共協定','德國提議簽訂防共協定,共同對抗共產國際。要簽署嗎?',[['簽署',sign],['拒絕',()=>{}]],0,'GER');return}
    const pro=gf.done.includes('ger_china')||gf.cur==='ger_china';
    ask('GER','防共協定','日本提議簽訂防共協定,共同對抗共產國際。簽署後德國會停止對中國的軍事援助(德國顧問團撤出),也無法再走「親華路線」。要簽署嗎?',[
      ['簽署',()=>{sign();if(gf.cur==='ger_china'){gf.cur=null;gf.prog=0}}],
      ['拒絕(維持與中國的合作)',()=>{log('德國拒絕了日本的防共協定提議。','')}]],pro?1:0,'JAP')}},
);
