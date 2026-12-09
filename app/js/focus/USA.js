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
});
START_SPIRITS.USA=['usa_iso','usa_dep','usa_unmob'];

// ---------- 條件與小工具 ----------
const U_YEAR=y=>({f:()=>dateOf(S.day).y>=y,t:`${y} 年起`});
const U_MAINS=['u_navy','u_army','u_air'];
const U_EUWAR={f:()=>atWar('GER','ENG')||atWar('GER','FRA'),t:'德國與英國或法國交戰中'};
const U_GERENG={f:()=>atWar('GER','ENG'),t:'德國與英國交戰中'};
const U_FRAOUT={f:()=>{const F=N_('FRA');return !alive('FRA')||(F&&surrenderInfo(F).capLost)||(S.warStart&&atWar('GER','ENG')&&S.day-(S.warStart[['ENG','GER'].sort().join('-')]||S.day)>=180)},t:'法國已投降,或德國與英國交戰滿 180 天'};
const U_CHIWAR={f:()=>alive('CHI')&&atWar('CHI','JAP'),t:'中國與日本交戰中'};
const uLatin=()=>Object.values(S.nations).filter(n=>n.alive&&n.tag!=='USA'&&P[n.capital]&&P[n.capital].lon<-30&&P[n.capital].lat<30);
function usaFortAt(N,city,lv){const p=provByCity(city);if(p<0)return;const own=S.prov[p].c;for(const i of[p,...NB[p]])if(i<NL&&S.prov[i].c===own&&(own===N.tag||OVERLORD[own]===N.tag))S.prov[i].fort=Math.min(3,(S.prov[i].fort||0)+lv)}

// ---------- 國策 ----------
FOCUS2.USA=()=>[
  // 政治
  {id:'u_fdr',n:'羅斯福連任',branch:'pol',tier:'s',x:1,y:0,ai:1,d:'1936 年大選,羅斯福以壓倒性勝利連任。',fx:[['stab',.05],['pp',50]]},
  {id:'u_neutral',n:'中立法',branch:'pol',tier:'s',x:1,y:1,req:['u_fdr'],ai:4,d:'禁止向交戰國出售武器,避免捲入戰爭。',fx:[['stab',.1]]},
  {id:'u_quar',n:'防疫隔離演說',branch:'pol',tier:'s',x:1,y:2,req:['u_neutral'],avail:CND.any(U_YEAR(1937),U_CHIWAR),ai:8,d:'羅斯福呼籲把侵略國「隔離」起來。',fx:[['ws',.05]]},
  {id:'u_draft',n:'義務兵役法',branch:'pol',tier:'m',x:0,y:3,req:['u_quar'],avail:U_EUWAR,ai:13,d:'美國史上第一次和平時期徵兵。',fx:[['mp',300],['ws',.05],['unspirit','usa_unmob']]},
  {id:'u_mob',n:'全國總動員',branch:'pol',tier:'l',x:0,y:4,req:['u_draft'],avail:CND.warMajor(),ai:23,d:'全國投入戰爭。',fx:[['ws',.15],['mp',300],['decision','u_bonds','解鎖決議「戰爭債券」']]},
  {id:'u_inter',n:'介入主義',branch:'pol',tier:'m',x:2,y:3,req:['u_quar'],excl:['u_gradual'],hist:false,d:'美國不能坐視歐洲與亞洲淪陷。',fx:[['ws',.15],['stab',-.05]]},
  {id:'u_joinal',n:'加入同盟國',branch:'pol',tier:'m',x:2,y:4,req:['u_inter'],avail:U_GERENG,hist:false,d:'與英國並肩作戰。',
    fx:[['unspirit','usa_iso'],['stab',-.1],['fn','加入同盟國,並參加它們的戰爭',N=>{FX.joinAllies(N);FX.joinWars(N)}]]},
  // 外交
  {id:'u_goodn',n:'睦鄰政策',branch:'dip',tier:'s',x:4,y:0,ai:2,d:'不再干涉拉丁美洲的內政。',fx:[['pp',50],['fn','拉丁美洲國家穩定度 +5%',()=>{for(const n of uLatin())FX.stab(n,.05)}]]},
  {id:'u_gradual',n:'漸進援助',branch:'dip',tier:'s',x:3,y:3,req:['u_quar'],excl:['u_inter'],ai:9,d:'在不參戰的前提下,一步步援助民主國家。',fx:[['pp',50]]},
  {id:'u_cash',n:'現購自運',branch:'dip',tier:'s',x:3,y:4,req:['u_gradual'],avail:U_GERENG,ai:12,d:'交戰國可以付現金、自己運走美國的武器。',fx:[['fn','英國、法國各獲得 2 座軍工廠的援助',N=>{FX.lend(N,'ENG',2);FX.lend(N,'FRA',2)}]]},
  {id:'u_dest',n:'驅逐艦換基地',branch:'dip',tier:'s',x:3,y:5,req:['u_cash'],avail:U_FRAOUT,ai:16,d:'以舊驅逐艦換取英國在西半球的基地租借權。',fx:[['fn','英國獲得 1 座軍工廠的援助',N=>FX.lend(N,'ENG',1)],['ships',{dd:4}]]},
  {id:'u_lend',n:'租借法案',branch:'dip',tier:'m',x:3,y:6,req:['u_dest'],ai:18,d:'美國成為「民主國家的兵工廠」。',
    fx:[['fn','軍工廠援助:英國 +4;中國 +4(與日本交戰中);蘇聯 +4(與德國交戰中)。中國、蘇聯之後才開戰的,開戰時獲得',N=>{FX.lend(N,'ENG',4);N.llAct=1}]]},
  {id:'u_charter',n:'大西洋憲章',branch:'dip',tier:'s',x:3,y:7,req:['u_lend'],avail:U_GERENG,ai:20,d:'羅斯福與邱吉爾共同宣示戰後世界的原則。',fx:[['ws',.1],['pp',100]]},
  {id:'u_atl',n:'大西洋護航',branch:'dip',tier:'m',x:3,y:8,req:['u_charter'],ai:21,d:'美國海軍為大西洋的商船護航。',fx:[['tech','asw1'],['ships',{dd:4}],['event','usa_atl','事件:大西洋上的衝突(90 天後,德國與英國仍在交戰)']]},
  {id:'u_tigers',n:'飛虎隊',branch:'dip',tier:'s',x:5,y:1,avail:U_CHIWAR,ai:9.5,d:'美國志願飛行員協助中國作戰。',fx:[['fn','中國戰鬥機 +100',()=>{if(alive('CHI'))FX.stock(N_('CHI'),'ftr',100)}]]},
  {id:'u_phil',n:'菲律賓防衛',branch:'dip',tier:'m',x:4,y:1,req:['u_goodn'],avail:CND.tension(30),ai:10,d:'加強菲律賓的防務。',
    fx:[['fn','馬尼拉與周邊省份要塞 +1;菲律賓步兵師 +2',N=>{usaFortAt(N,'馬尼拉',1);if(alive('PHI'))FX.div(N_('PHI'),2)}]]},
  // 工業
  {id:'u_deal',n:'新政',branch:'ind',tier:'l',x:7,y:0,ai:3,d:'以公共工程與社會安全制度復甦經濟。',fx:[['build','civ',3],['spiritLv','usa_dep',-.5]]},
  {id:'u_tva',n:'田納西河谷管理局',branch:'ind',tier:'m',x:7,y:1,req:['u_deal'],ai:7,d:'興建水壩與電力網。',fx:[['build','civ',2]]},
  {id:'u_arsenal',n:'民主兵工廠',branch:'ind',tier:'l',x:7,y:2,req:['u_tva'],avail:U_EUWAR,ai:14,d:'把民用工業轉為軍需生產。',fx:[['build','mil',4],['unspirit','usa_dep']]},
  {id:'u_osrd',n:'科學研究發展局',branch:'ind',tier:'s',x:6,y:3,req:['u_arsenal'],avail:U_YEAR(1941),ai:19,d:'統籌全國的軍事科研。',fx:[['slot']]},
  {id:'u_wpb',n:'戰時生產局',branch:'ind',tier:'l',x:8,y:3,req:['u_arsenal'],avail:CND.warMajor(),ai:22,d:'統一調度全國的戰時生產。',fx:[['build','mil',4],['stab',.05]]},
  {id:'u_liberty',n:'自由輪',branch:'ind',tier:'m',x:8,y:4,req:['u_wpb'],ai:24,d:'以標準化設計大量建造運輸船。',fx:[['build','dock',3],['tech','convoy']]},
  {id:'u_rubber',n:'合成橡膠計畫',branch:'ind',tier:'m',x:7,y:4,req:['u_wpb'],avail:CND.atWarWith('JAP'),ai:25,d:'東南亞的橡膠斷絕後,改用合成橡膠。',fx:[['spirit','usa_rubber']]},
  // 軍事:先選主力
  {id:'u_navy',n:'海軍優先',branch:'mil',tier:'m',x:11,y:0,excl:['u_army','u_air'],ai:5,d:'建設足以同時應付兩洋的艦隊。',fx:[['spirit','usa_navy_first'],['main','navy']]},
  {id:'u_army',n:'陸軍優先',branch:'mil',tier:'m',x:13,y:0,excl:['u_navy','u_air'],hist:false,d:'建立機械化的現代陸軍。',fx:[['spirit','usa_army_first'],['main','army']]},
  {id:'u_air',n:'空軍優先',branch:'mil',tier:'m',x:15,y:0,excl:['u_navy','u_army'],hist:false,d:'以戰略轟炸贏得戰爭。',fx:[['spirit','usa_air_first'],['main','air']]},
  {id:'u_vinson',n:'文森法案',branch:'mil',line:'navy',tier:'m',x:11,y:1,reqAny:U_MAINS,ai:6,d:'擴建艦隊到條約上限。',fx:[['ships',{bb:1,cl:2}]]},
  {id:'u_twoocean',n:'兩洋海軍法',branch:'mil',line:'navy',tier:'l',x:11,y:2,req:['u_vinson'],avail:U_FRAOUT,ai:15,d:'法國淪陷後,國會通過史上最大的造艦案。',fx:[['build','dock',3],['ships',{cv:1}]]},
  {id:'u_essex',n:'艾塞克斯級航艦',branch:'mil',line:'navy',tier:'m',x:11,y:3,req:['u_twoocean'],ai:17,d:'大量建造新一代艦隊航艦。',fx:[['tech','cv2'],['rboost','nav',.5]]},
  {id:'u_marine',n:'海軍陸戰隊',branch:'mil',line:'navy',tier:'m',x:10,y:2,req:['u_vinson'],ai:11,d:'發展兩棲登陸作戰。',fx:[['tech','lnd1']]},
  {id:'u_armyx',n:'陸軍擴編',branch:'mil',line:'army',tier:'m',x:13,y:1,reqAny:U_MAINS,ai:26,d:'擴大陸軍的規模。',fx:[['div',4]]},
  {id:'u_motor',n:'全摩托化陸軍',branch:'mil',line:'army',tier:'m',x:13,y:2,req:['u_armyx'],ai:27,d:'以卡車取代騾馬。',fx:[['tech','mot1'],['stock','mot',300]]},
  {id:'u_sherman',n:'雪曼戰車',branch:'mil',line:'army',tier:'m',x:13,y:3,req:['u_motor'],ai:28,d:'可靠、容易量產的中型戰車。',fx:[['tech','arm2'],['rboost','arm',.5]]},
  {id:'u_airborne',n:'空降師',branch:'mil',line:'army',tier:'m',x:13,y:4,req:['u_sherman'],ai:31,d:'組建空降部隊。',fx:[['tech','para1'],['stock','trp',100]]},
  {id:'u_aac',n:'陸軍航空隊',branch:'mil',line:'air',tier:'m',x:15,y:1,reqAny:U_MAINS,ai:29,d:'擴編陸軍航空隊。',fx:[['stock','ftr',200],['stock','bmb',80]]},
  {id:'u_b17',n:'空中堡壘',branch:'mil',line:'air',tier:'m',x:15,y:2,req:['u_aac'],ai:30,d:'四引擎的重型轟炸機。',fx:[['tech','bmb2'],['tech','sb1']]},
  {id:'u_p51',n:'野馬戰鬥機',branch:'mil',line:'air',tier:'m',x:15,y:3,req:['u_b17'],avail:U_YEAR(1942),ai:32,d:'航程足以護航轟炸機深入德國。',fx:[['tech','ftr2b'],['stock','ftr',200]]},
];

// ---------- 決議 ----------
Object.assign(DECISIONS,{
  u_bonds:{n:'戰爭債券',d:'向民眾發行戰爭債券。',cat:'war',cost:30,cd:120,fx:[['ws',.03],['stab',.03]],ai:N=>N.war.some(e=>N_(e)&&N_(e).major)},
});

// ---------- 事件 ----------
const uDays=(a,b)=>{const st=S.warStart[[a,b].sort().join('-')];return atWar(a,b)&&st!=null?S.day-st:-1};
Object.assign(EVX,{
  usa_atl:{byFocus:true,trig:()=>S.evReq&&S.day-S.evReq.usa_atl>=90&&atWar('GER','ENG'),lapse:()=>!alive('USA')||atWar('USA','GER')},
  // 對德宣戰:美國與日本交戰滿 7 天而德國沒有宣戰,或「大西洋上的衝突」180 天後
  usa:{trig:()=>uDays('USA','JAP')>=7||(S.firedD&&S.firedD.usa_atl>0&&S.day-S.firedD.usa_atl>=180),lapse:()=>!alive('USA')||!alive('GER')||atWar('USA','GER'),run(){
    ask('USA','對德宣戰','德國與義大利仍在歐洲作戰。美國要加入同盟國,對軸心國宣戰嗎?',[['加入同盟國',()=>{const U=N_('USA');removeSpirit(U,'usa_iso','事件');if(S.fac.AL&&!U.fac)joinFaction('USA','AL');if(!atWar('USA','GER'))declareWar('USA','GER',{call:true});if(alive('ITA')&&!atWar('USA','ITA')&&allied('ITA','GER'))declareWar('USA','ITA')}],['維持中立',()=>{}]],0)}},
  usa_ll_chi:{trig:()=>atWar('CHI','JAP'),lapse:()=>!alive('CHI')||!alive('USA')},
  usa_ll_sov:{trig:()=>atWar('SOV','GER'),lapse:()=>!alive('SOV')||!alive('USA')},
});
EXP_EVENTS.push(
  {id:'usa_atl',cond:()=>alive('USA'),run(){FX.ws(N_('USA'),.1);notifyT('USA','大西洋上的衝突','德國潛艇擊沉了護航的美國驅逐艦,美國民意轉向參戰。')}},
  {id:'usa_ll_chi',cond:()=>alive('USA')&&!!N_('USA').llAct,run(){FX.lend(N_('USA'),'CHI',4);if(allied(S.player,'CHI')||S.player==='USA')log('租借法案:中國獲得美國援助。','good')}},
  {id:'usa_ll_sov',cond:()=>alive('USA')&&!!N_('USA').llAct,run(){FX.lend(N_('USA'),'SOV',4);if(allied(S.player,'SOV')||S.player==='USA')log('租借法案:蘇聯獲得美國援助。','good')}},
);
