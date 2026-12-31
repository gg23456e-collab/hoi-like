// 英國新版國策(實驗模式)。設計稿:docs/國策設計稿-英國.md。數值暫定。
'use strict';
// ---------- 國家精神 ----------
Object.assign(SPIRITS,{
  eng_smallarmy:{n:'小型職業陸軍',d:'英國陸軍規模小、徵兵制度尚未建立,擴軍需要時間。',m:{trainSpd:-.1,infAD:-.05},
    end:N=>warDaysWithMajor(N)>=180,endTxt:'與大國交戰滿 180 天(或完成「國民兵役法」)'},
  eng_earlycost:{n:'備戰的財政壓力',d:'提早備戰擠壓了民生支出。',m:{consumer:.03},
    end:N=>N.war.some(e=>N_(e)&&N_(e).major),endTxt:'與大國交戰'},
  eng_air_first:{n:'空軍優先',d:'資源優先投入戰鬥機與雷達預警。',m:{air:.05,milOut:.05}},
  eng_navy_first:{n:'海軍優先',d:'擴大造艦與護航能力。',m:{shipOut:.15}},
  eng_army_first:{n:'陸軍優先',d:'重建遠征陸軍,補足裝甲與訓練。',m:{trainSpd:.1,infAD:.05}},
  eng_stand:{n:'屹立不搖',d:'巴黎陷落或法國投降後,英國決心堅持到底,民心更加團結。',m:{ws:.1,stab:.05},
    end:N=>atWar('SOV','GER')||atWar('USA','GER'),endTxt:'蘇聯或美國與德國交戰'},
  eng_time:{n:'爭取時間',d:'以讓步換取備戰的時間。',m:{cons:.1},end:N=>atWar(N.tag,'GER'),endTxt:'與德國開戰'},
  eng_radar:{n:'本土預警',d:'雷達鏈提早發現來襲的轟炸機,工廠來得及疏散與防護。',m:{bombRed:.25}},
  eng_dowding:{n:'道丁系統',d:'雷達、觀測哨與管制中心整合,戰鬥機能在本土上空準確攔截。',m:{homeAir:.1}},
  eng_convoy:{n:'護航船團',d:'商船集結成船團,由護航艦保護橫越大西洋。',m:{raidDef:.2}},
  eng_amph:{n:'兩棲作戰',d:'人工港與登陸艇讓大規模的兩棲登陸成為可能。',m:{invAtk:.15}},
  eng_oil:{n:'波斯石油',d:'擴大英伊石油公司的開採。',m:{add_oil:4}},
  eng_pref:{n:'帝國特惠制',d:'從帝國屬地優先取得橡膠與礦產。',m:{add_rubber:3,add_steel:2}},
});
START_SPIRITS.ENG=['eng_appease','eng_smallarmy'];

// ---------- 條件與小工具 ----------
const E_CZE_GONE={f:()=>!alive('CZE')||(()=>{const p=provByCity('布拉格');return p>=0&&S.prov[p].c==='GER'})()||S.day>=dayOf(1939,4,1),t:'德國佔領捷克,或 1939 年 4 月起',v:()=>{const x=dateOf(S.day);return `目前 ${x.y} 年 ${x.m} 月`.slice(3)}};
const E_YEAR=y=>({f:()=>dateOf(S.day).y>=y,t:`${y} 年起`,v:()=>`${dateOf(S.day).y} 年`});
const E_SOVGER={f:()=>alive('SOV')&&atWar('SOV','GER')&&!atWar('SOV','ENG'),t:'蘇聯與德國交戰中,且蘇聯不與英國交戰'};
// 指定城市所在省份與相鄰的本國省份,要塞 +lv
function engFortAt(N,city,lv){const p=provByCity(city);if(p<0)return;focusQueueForts(N,[p,...NB[p]].filter(i=>i<NL&&S.prov[i].c===N.tag),lv,city+'要塞')}/* 排工程,建造速度 +100% */

// ---------- 國策 ----------
FOCUS2.ENG=()=>[
  // 政治
  {id:'e_white',n:'防務白皮書',branch:'pol',tier:'s',x:2,y:0,ai:1,d:'十年規則廢止後,政府公布重整軍備的計畫。',fx:[['build','mil',1],['pp',50]]},
  {id:'e_appease',n:'綏靖政策',branch:'pol',tier:'m',x:1,y:1,req:['e_white'],excl:['e_early'],ai:3,d:'以讓步換取和平,避免再一次大戰。',fx:[['stab',.05],['pp',50],['spirit','eng_time']]},
  {id:'e_early',n:'提早對抗',branch:'pol',tier:'m',x:3,y:1,req:['e_white'],excl:['e_appease'],hist:false,d:'不再姑息,邱吉爾提早出任首相。',
    fx:[['fn','邱吉爾提早出任首相,戰爭支持 +15%;移除「綏靖政策」',N=>{FX.lead(N,'邱吉爾','堅持到底');FX.ws(N,.15);removeSpirit(N,'eng_appease','國策')}],['spirit','eng_earlycost']]},
  {id:'e_czech',n:'保證捷克',branch:'pol',tier:'m',x:3,y:2,req:['e_early'],hist:false,d:'在慕尼黑會議之前就表態保證捷克斯洛伐克,德國無法再用談判取得蘇台德(與綏靖路線不相容;歷史上英國是先綏靖,慕尼黑會議後才口頭保證剩下的捷克,半年後德國就佔領了布拉格)。',fx:[['guar','CZE'],['fn','德國無法用慕尼黑會議取得蘇台德',N=>{N.altEarly=1}]]},
  {id:'e_guar',n:'保證波蘭',branch:'pol',tier:'s',x:1,y:2,reqAny:['e_appease','e_early'],avail:E_CZE_GONE,bypass:{f:N=>N.guar.includes('POL')||allied(N.tag,'POL')||!alive('POL')||!!N_('POL').over||atWar(N.tag,'POL'),t:'已經保證波蘭(例如由事件),或波蘭已不存在、已成為別國的附屬國、已成為敵國'},ai:9,d:'德國的下一個目標是波蘭。',fx:[['guar','POL'],['ws',.05]]},
  {id:'e_conscr',n:'國民兵役法',branch:'pol',tier:'m',x:2,y:2,req:['e_white'],avail:E_YEAR(1939),ai:8,d:'和平時期首次實施徵兵。',
    fx:[['mp',100],['stab',-.03],['unspirit','eng_smallarmy']]},
  {id:'e_cabinet',n:'戰時內閣',branch:'pol',tier:'m',x:2,y:3,reqAny:['e_guar','e_czech'],avail:CND.atWar(),ai:12,d:'精簡決策,集中權力指揮戰爭。',fx:[['ws',.1],['spirit','el_cabinet']]},
  {id:'e_special',n:'英美特殊關係',branch:'pol',tier:'m',x:1,y:4,req:['e_cabinet'],avail:{f:()=>!alive('USA')||!hasSpirit(N_('USA'),'usa_neutral'),t:'美國沒有中立法限制(美國完成「現購自運」或「介入主義」後解除)'},ai:14,d:'與美國建立緊密的軍事與情報合作,引進美國的生產技術。',fx:[['fn','英國得到 2 座軍工廠的外援(變賣黃金與海外資產向美國購買,不扣美國的工廠)',N=>{N.lend+=2}],['spirit','el_special'],['spirit','el_cashdebt']]},
  {id:'e_ansov',n:'英蘇協定',branch:'pol',tier:'s',x:2,y:4,req:['e_cabinet'],avail:E_SOVGER,ai:13,d:'德國進攻蘇聯後,英蘇共同對抗德國。',
    fx:[['ws',.05],['fn','蘇聯獲得 2 座軍工廠的英國援助(英國軍工廠 −1)',N=>FX.lend(N,'SOV',2)]]},
  {id:'e_grand',n:'大同盟',branch:'pol',tier:'m',x:3,y:3,req:['e_czech'],hist:false,avail:{f:()=>alive('SOV')&&!atWar('ENG','SOV'),t:'蘇聯存在,且沒有和英國交戰'},bypass:{f:()=>allied('ENG','SOV'),t:'已經和蘇聯同一陣營'},d:'拉攏蘇聯,組成對抗德國的聯盟。',
    fx:[['ws',.05],['fn','發出事件邀請蘇聯加入同盟國(回覆後會跳出通知)。電腦控制的蘇聯只在和德國交戰時答應(史實上蘇聯在德國入侵前沒有加入英國陣營)。拒絕時解鎖決議「再次邀請蘇聯」(到總覽的「決議」區塊使用)',N=>engGrandAsk(N)]]},
  // 工業
  {id:'e_shadow',n:'影子工廠',branch:'ind',tier:'m',x:5,y:0,ai:2,d:'在平時建立可轉為軍用的影子工廠。',fx:[['build','mil',2]]},
  {id:'e_ind',n:'帝國工業',branch:'ind',tier:'m',x:5,y:1,req:['e_shadow'],ai:4,d:'整合本土與帝國的工業。',fx:[['fn','民用工廠 +2,蓋在離倫敦 1500 公里以外的英國領土(避開德國轟炸;加拿大、印度、澳洲是獨立國家,不在此列)',N=>buildAway(N,'civ',2,1500)]]},
  {id:'e_oil',n:'波斯石油',branch:'ind',tier:'m',x:4,y:2,req:['e_ind'],ai:10,d:'擴大中東的石油開採。',fx:[['spirit','eng_oil']]},
  {id:'e_pref',n:'帝國特惠制',branch:'ind',tier:'m',x:5,y:2,req:['e_ind'],ai:11,d:'從帝國屬地優先取得原料。',fx:[['spirit','eng_pref']]},
  {id:'e_arsenal',n:'戰時生產部',branch:'ind',tier:'l',x:6,y:2,req:['e_ind'],avail:CND.atWar(),ai:15,d:'把全國工業轉為戰時生產。',fx:[['build','mil',2],['spirit','el_arsenal']]},
  {id:'e_tizard',n:'蒂澤德科研代表團',branch:'ind',tier:'s',x:5,y:3,avail:E_YEAR(1940),ai:16,d:'把英國的科技成果交給美國,換取工業支援。',fx:[[(typeof window!=='undefined'&&window.T_OFF&&T_OFF.slot)?'slot':'resx',.1],['fn','美國立即得到「雷達」科技',N=>{const U=N_('USA');if(U&&U.alive)FX.tech(U,'radar')}]]},
  {id:'e_ultra',n:'超級機密',branch:'ind',tier:'m',x:5,y:4,req:['e_tizard'],ai:17,d:'布萊切利園破解敵方密碼。',now:()=>alive('GER')&&!N_('GER').over&&!allied('ENG','GER')?'':'柏林的發報機已經停了。德國不再是對手,「德國」那三項用不到:只剩密碼破譯和特工 +1 有用',fx:[['tech','crypto'],['fn','特工 +1',N=>FX.spy(N)],['fn','破譯 Enigma:看得到德國集結登陸部隊;對德國的情報行動成功率 +20%;德國潛艇的通商破壞 −10%',N=>{N.ultra='GER'}]]},
  // 軍事:先選主力
  {id:'e_air',n:'空軍優先',branch:'mil',tier:'m',x:8,y:0,excl:['e_navy','e_army'],ai:5,d:'優先擴張戰鬥機部隊與雷達預警。',fx:[['spirit','eng_air_first'],['main','air']]},
  {id:'e_navy',n:'海軍優先',branch:'mil',tier:'m',x:10,y:0,excl:['e_air','e_army'],hist:false,d:'優先擴大艦隊與護航。',fx:[['spirit','eng_navy_first'],['build','dock',2],['ships',{dd:4}],['main','navy']]},
  {id:'e_army',n:'陸軍優先',branch:'mil',tier:'m',x:12,y:0,excl:['e_air','e_navy'],hist:false,d:'優先重建遠征陸軍。',fx:[['spirit','eng_army_first'],['main','army']]},
  {id:'e_radar',n:'本土雷達網',branch:'mil',line:'air',tier:'m',x:7,y:1,reqAny:['e_air','e_navy','e_army'],ai:6,d:'沿海岸建立預警雷達鏈。',fx:[['tech','gci'],['rboost','air',.5],['spirit','eng_radar']]},
  {id:'e_fighter',n:'戰鬥機司令部',branch:'mil',line:'air',tier:'m',x:8,y:1,reqAny:['e_air','e_navy','e_army'],ai:7,d:'擴編戰鬥機部隊。',fx:[['stock','ftr',200],['spirit','eng_dowding']]},
  {id:'e_bomber',n:'轟炸機司令部',branch:'mil',line:'air',tier:'m',x:7,y:2,req:['e_radar'],ai:18,d:'發展戰略轟炸。',fx:[['stock','bmb',100],['tech','sb1']]},
  {id:'e_asw',n:'反潛戰',branch:'mil',line:'navy',tier:'m',x:10,y:1,reqAny:['e_air','e_navy','e_army'],ai:30,d:'發展聲納與反潛戰術。',fx:[['tech','asw1']]},
  {id:'e_convoy',n:'護航體系',branch:'mil',line:'navy',tier:'m',x:10,y:2,req:['e_asw'],ai:31,d:'建立大西洋護航體系。',fx:[['tech','convoy'],['rboost','nav',.5],['spirit','eng_convoy']]},
  {id:'e_faa',n:'艦隊航空隊',branch:'mil',line:'navy',tier:'m',x:10,y:3,req:['e_convoy'],ai:32,d:'發展航艦打擊。',fx:[['stock','nav',100],['tech','cvd1'],['decision','e_taranto','解鎖決議「塔蘭托空襲」']]},
  {id:'e_tank',n:'戰車研發',branch:'mil',line:'army',tier:'m',x:12,y:1,reqAny:['e_air','e_navy','e_army'],ai:33,d:'研發新式戰車。',fx:[['rboost','arm',.5],['tech','arm1b']]},
  {id:'e_commando',n:'突擊隊',branch:'mil',line:'army',tier:'m',x:12,y:2,req:['e_tank'],ai:34,d:'組建特種部隊。',fx:[['tech','mtn1'],['decision','e_raid','解鎖決議「突擊隊襲擊」']]},
  {id:'e_mulberry',n:'人工港',branch:'mil',line:'army',tier:'l',x:12,y:3,req:['e_commando'],avail:E_YEAR(1941),ai:35,d:'預製的人工港讓登陸部隊不必先佔領港口。',fx:[['tech','lnd1'],['spirit','eng_amph']]},
  // 外交 / 帝國
  {id:'e_empire',n:'帝國防務會議',branch:'dip',tier:'s',x:15,y:0,ai:3.5,d:'協調帝國各地的防務。',fx:[['stab',.05],['mp',100]]},
  {id:'e_dom',n:'自治領動員',branch:'dip',tier:'m',x:14,y:1,req:['e_empire'],ai:19,d:'動員加拿大、澳大利亞、紐西蘭與南非。',
    fx:[['fn','加拿大、澳大利亞、紐西蘭、南非各獲得 2 個步兵師',N=>{for(const t of['CAN','AST','NZL','SAF'])if(alive(t))FX.div(N_(t),2)}],['decision','e_levy','解鎖決議「帝國徵兵」']]},
  {id:'e_india',n:'印度軍擴編',branch:'dip',tier:'m',x:14,y:2,req:['e_dom'],ai:20,d:'擴編英屬印度軍。',fx:[['fn','英屬印度獲得 4 個步兵師',N=>{if(alive('RAJ'))FX.div(N_('RAJ'),4)}]]},
  {id:'e_singapore',n:'新加坡戰略',branch:'dip',tier:'m',x:15,y:1,req:['e_empire'],ai:21,d:'把新加坡建成遠東的海軍要塞。',
    fx:[['fn','新加坡與周邊省份排 1 級要塞工程(排在建造佇列最前面,可以自己往後調;建造速度 +100%),造船廠 +1',N=>{engFortAt(N,'新加坡',1);FX.build(N,'dock',1)}]]},
  {id:'e_suez',n:'蘇伊士防務',branch:'dip',tier:'m',x:16,y:1,req:['e_empire'],ai:22,d:'保衛通往印度的帝國動脈。',
    fx:[['fn','亞歷山大港與周邊省份排 1 級要塞工程(排在建造佇列最前面,可以自己往後調;建造速度 +100%)',N=>engFortAt(N,'亞歷山大港',1)]]},
];

// 突擊隊襲擊:敵國沿海省份中,造船廠最多(沒有就找工廠)的一個
function engRaidSpot(t){let best=-1,bv=0;for(let i=0;i<NL;i++){const q=S.prov[i];if(q.c!==t||!P[i].s||!P[i].s.length)continue;const v=(q.dock||0)*3+(q.mil||0)*2+(q.civ||0);if(v>bv){bv=v;best=i}}return best}
const engRaidTargets=N=>N.war.filter(t=>alive(t)&&engRaidSpot(t)>=0);

// ---------- 決議 ----------
Object.assign(DECISIONS,{
  e_raid:{n:t=>`突擊隊襲擊:${nm(t)}`,d:'突擊隊從海上潛入敵國沿海,破壞港口或工廠。成功率:目標省份沒有敵軍時 60%,有駐軍時 30%;失敗就沒有破壞。',cat:'war',cost:40,cd:180,
    noT:'要和沿海有工廠或造船廠的國家交戰中,才會出現對象。',targets:N=>engRaidTargets(N),
    fx:t=>[['fn',`嘗試破壞${nm(t)}一個沿海省份的造船廠或工廠 1 座(成功率 60%,有駐軍時 30%)`,N=>{const i=engRaidSpot(t);if(i<0)return;const q=S.prov[i];
      if(rh('raid',S.day,N.tag,t)>(garrisonAt(t,i)>0?.3:.6)){if(N.tag===S.player||t===S.player)log(`突擊隊襲擊${pname(i)}失敗,沒有造成破壞。`,t===S.player?'good':'warn');return}const k=q.dock>0?'dock':q.mil>0?'mil':'civ';q[k]--;
      const W={dock:'造船廠',mil:'軍工廠',civ:'民用工廠'}[k];if(N.tag===S.player||t===S.player)log(`突擊隊襲擊:${pname(i)}的${W}被破壞。`,t===S.player?'bad':'good')}]],
    ai:(N,t)=>(N.pp||0)>50},
  e_taranto:{n:t=>`塔蘭托空襲:${nm(t)}`,d:'艦載魚雷轟炸機夜襲停在港內的敵方艦隊(約兩艘戰艦的損傷)。',cat:'war',cost:40,once:true,
    noT:'要和在地中海停有戰艦、航艦或巡洋艦的國家交戰中,才會出現對象。目前沒有符合的敵方艦隊。',targets:N=>N.war.filter(t=>medFleetsOf(t).length),
    fx:t=>[['fn',`對${nm(t)}在地中海的艦隊造成約兩艘戰艦的損傷`,N=>{const fs=medFleetsOf(t);if(!fs.length)return;const g=fs.sort((a,b)=>fleetHP(b)-fleetHP(a))[0];const s0={...g.ships};applyNavDmg(g,SHIPS.bb.hp*2,N.tag);
      /* 寫出實際戰果:擊沉幾艘(依艦種),其餘是損傷(需要回港修理) */const sunk=SHIP_KEYS.filter(k=>s0[k]>g.ships[k]).map(k=>`${SHIPS[k].n} ${s0[k]-g.ships[k]} 艘`);const left=SHIP_KEYS.reduce((a,k)=>a+g.ships[k],0);
      if(N.tag===S.player||t===S.player)log(`塔蘭托空襲:${nm(t)}停在${SEA(g.z).name}的艦隊遭到夜襲。${sunk.length?`擊沉 ${sunk.join('、')}`:'沒有艦艇被擊沉'};其餘 ${left} 艘中有艦艇受損(合計約兩艘戰艦的傷害)。`,t===S.player?'bad':'good')}]],
    ai:(N,t)=>(N.pp||0)>50},
  e_levy:{n:'帝國徵兵',d:'向自治領與印度徵召新兵。',cat:'war',cost:40,cd:90,
    fx:[['mp',80],['fn','自治領穩定度 −2%',N=>{for(const t of['CAN','AST','NZL','SAF','RAJ'])if(alive(t))FX.stab(N_(t),-.02)}]],
    ai:N=>N.war.some(e=>N_(e)&&N_(e).major)&&N.mp<mpNow(N)*4},
});

// ---------- 事件 ----------
// 張伯倫下台:德國進攻挪威滿 30 天,或德國進攻西歐(荷比盧,或法國首都失守、已投降),看哪個先到(0.47;CAPT=oldwar1 恢復成德國進攻挪威當天)
function engCabinet(){if(!atWar('ENG','GER'))return false;if(window.CAPT==='oldwar1')return !!(S.fired.weser||S.fired.gelb);const w=t=>(S.warStart||{})[['GER',t].sort().join('-')];
  if(['NET','BEL','LUX'].some(t=>w(t)!=null))return true;if(!alive('FRA')||surrenderInfo(N_('FRA')).capLost)return true;const n=w('NOR');return n!=null&&S.day-n>=30}
Object.assign(EVX,{
  eng_churchill:{trig:engCabinet,lapse:()=>!alive('ENG')||(N_('ENG').focus&&N_('ENG').focus.done.includes('e_early'))},
  eng_stand:{trig:()=>{const F=N_('FRA');return atWar('ENG','GER')&&(!alive('FRA')||(F&&surrenderInfo(F).capLost))},
    lapse:()=>!alive('ENG')||atWar('SOV','GER')||atWar('USA','GER')},
});
EXP_EVENTS.push(
  {id:'eng_churchill',cond:()=>alive('ENG'),run(){const E=N_('ENG');FX.lead(E,'邱吉爾','堅持到底');FX.ws(E,.1);notifyT('ENG','邱吉爾出任首相',`${!alive('NOR')?'挪威戰役失利':atWar('GER','NOR')?'德軍入侵挪威,英國的應對受到國會猛烈批評':'德軍在西線發動攻勢'},張伯倫內閣倒台,邱吉爾出任首相並組成聯合政府。`)}},
  {id:'eng_stand',cond:()=>alive('ENG'),run(){addSpirit(N_('ENG'),'eng_stand');log(alive('FRA')?'巴黎陷落,法國戰局危急。英國決心與法國並肩作戰到底,民心更加團結。':'歐洲大陸淪陷,英國孤軍奮戰。','big')}},
);

// ================= 中後期國策(設計稿:docs/英國中後期國策大綱.md) =================
Object.assign(SPIRITS,{
  el_soe:{n:'特別行動處',d:'訓練並空投特工,支援被佔領國家的抵抗運動。',m:{soe:.25}},
  el_ration:{n:'戰時配給',d:'糧食、衣物與燃料實施配給。',m:{consumer:-.1}},
  el_ftr:{n:'戰鬥機優先',d:'飛機工廠優先生產戰鬥機,轟炸機的補充變慢。',m:{homeAir:.2,bomb:-.2}},
  el_map:{n:'飛機生產部',d:'比弗布魯克勳爵主持飛機生產,不計代價地趕工。',m:{airOut:.2,consumer:.05}},
  el_hold:{n:'死守本土',d:'每一寸海灘都要守住。',m:{allDef:.05}},
  el_carry:{n:'帝國繼續作戰',d:'本土失守時,政府與艦隊撤往加拿大繼續作戰。',m:{capHalf:1,will:.3,allDef:-.03}},
  el_gold:{n:'黃金外運',d:'英格蘭銀行的黃金運往加拿大,用來支付海外採購。',m:{consumer:-.05}},
  el_homefleet:{n:'本土艦隊集結',d:'主力艦集中在本土水域,護航兵力被抽走。',m:{nav:.1,convoy:.1}},
  el_area:{n:'區域轟炸',d:'夜間轟炸德國的工業城市;比較安全,但打不準。',m:{bmbLoss:-.4}},
  el_escort:{n:'護航航艦',d:'小型航艦隨船團出航,填補大西洋中部的空中掩護空隙。',m:{convoy:-.2}},
  el_escortb:{n:'航艦改裝',d:'商船改裝成護航航艦,占用造船廠。',m:{shipOut:-.1}},
  el_vlr:{n:'超遠程巡邏機',d:'長程巡邏機從轟炸機司令部調來,獵殺大西洋上的潛艇。',m:{raidDef:.15,bomb:-.1}},
  el_mew:{n:'經濟戰部',d:'以海上封鎖與搶購戰略物資,讓敵國的進口更困難。',m:{},eco:{res:['tungsten','chromium'],v:.5},txt:'和英國交戰的國家,進口鎢和鉻占用的民用工廠 +50%(多國同類效果取最大值)'},
  el_desert:{n:'沙漠空軍',d:'戰術空軍與第八軍團密切協同。',m:{desertMove:.2,cas:.15}},
  el_mobil:{n:'帝國總動員',d:'帝國各地全面徵兵。',m:{mpm:.1}},
  el_torch:{n:'火炬行動',d:'英美聯軍在北非登陸。',m:{invAtk:.15}},
  el_belly:{n:'歐洲的柔軟下腹',d:'從地中海進攻義大利的山地。',m:{mtnAtk:.15}},
  el_overlord:{n:'霸王行動',d:'橫渡海峽,在諾曼第登陸。',m:{invAtk:.2}},
  el_cruiser:{n:'巡航戰車量產',d:'克倫威爾與彗星戰車量產。',m:{armMove:.15,armAtk:.05}},
  el_21ag:{n:'第 21 集團軍群',d:'蒙哥馬利只打準備充分的仗:先取得制空權,再發動進攻(阿拉曼、諾曼第)。',m:{gAirAtk:.12}},
  el_bbc:{n:'解放的廣播',d:'BBC 對被佔領的歐洲廣播,與抵抗組織協調起義。',m:{retake:.2}},
  el_cabinet:{n:'戰時內閣',d:'小型戰時內閣集中決策,政策推行更快。',m:{decCd:.25}},
  el_arsenal:{n:'戰時生產部',d:'統一調度全國的軍需生產。',m:{prodCap:.1}},
});
const EL_SOVOK={f:()=>alive('SOV')&&allied('ENG','SOV')&&atWar('SOV','GER')&&atWar('ENG','GER'),t:'和蘇聯同陣營,且都和德國交戰'};
/* 霸王行動:西歐還有地方要解放才有意義 */
const EL_WEST={f:N=>S.prov.some((q,i)=>i<NL&&['FRA','BEL','NET','LUX'].includes(P[i].tag)&&atWar(N.tag,q.c)),t:'敵人還佔領著法國、比利時、荷蘭或盧森堡的土地'};
const EL_USAOK={f:()=>alive('USA')&&allied('ENG','USA'),t:'美國存在,且和英國同陣營'};
const EL_ALONE=CND.any(CND.homeDanger(),CND.all(L_FELL('FRA'),CND.atWarWith('GER')));EL_ALONE.t='本土危急,或法國已投降而且英國和德國交戰中';
const EL_LONG=CND.any(CND.stalemate(),CND.all(L_YEAR(1941),CND.atWarWith('GER'),{f:N=>!homeDanger(N)&&!(N.vpLost>0),t:'英國本土沒有被佔領',off:()=>'英國本土有地方被佔領'}));
const EL_LIB=CND.any(CND.warGood(),CND.all(L_YEAR(1942),EL_USAOK,{f:()=>atWar('USA','GER'),t:'美國和德國交戰中',off:()=>'美國和德國沒有在交戰'}));
// 海岸防衛:離倫敦最近的 5 個本國沿海省份
function engCoast(N){const L=provByCity('倫敦');if(L<0)return[];const ps=[];for(let i=0;i<NL;i++)if(P[i].tag==='ENG'&&S.prov[i].c===N.tag&&P[i].s.length&&km(i,L)<400)ps.push(i);return ps.sort((a,b)=>km(a,L)-km(b,L)).slice(0,5)}
{const base=FOCUS2.ENG;FOCUS2.ENG=()=>base().concat(lateTree({y0:6,
  entry:{id:'el_finest',n:'最光輝的時刻',branch:'pol',tier:'s',avail:CND.any(CND.all(CND.focus('e_cabinet','戰時內閣'),CND.any(L_WAR('GER',365),L_FELL('FRA'))),L_YEAR(1942)),d:'「如果大英帝國與聯邦能延續千年,人們仍會說:這是他們最光輝的時刻。」之後依戰況開放三條路線。',fx:[['pp',25]]},
  shared:[
    {id:'el_soe',n:'特別行動處',branch:'dip',tier:'m',d:'「讓歐洲燃燒起來。」',fx:[['spirit','el_soe']]},
    {id:'el_ration',n:'戰時配給',branch:'pol',tier:'s',avail:CND.ws(.5),d:'全面實施配給制度。',fx:[['spirit','el_ration'],['stab',.05],['ws',-.05]]},
    {id:'el_arctic',n:'北極船團',branch:'dip',tier:'m',avail:EL_SOVOK,d:'經北冰洋把物資送到摩爾曼斯克。',fx:[['fn','蘇聯得到 2 座軍工廠的援助(英國軍工廠 −1)',N=>FX.lend(N,'SOV',2)]]},
  ],
  routes:[
    {n:'孤軍奮戰',cond:EL_ALONE,items:[
      {id:'el_coast',n:'海岸防衛',branch:'mil',tier:'m',d:'在英格蘭南部的海灘構築防線。',fx:[['fn','離倫敦最近的 5 個本國沿海省份各排 1 級要塞工程(排在建造佇列最前面,可以自己往後調;建造速度 +100%)',N=>focusFortsAt(N,engCoast(N),1,'海岸防衛')]]},
      {id:'el_hg',n:'國民軍',branch:'pol',tier:'s',d:'組織地方志願軍,防備德軍登陸。',fx:[['decision','el_hg','解鎖決議「動員國民軍」(到總覽的「決議」區塊使用):在本土組建步兵師,照常扣裝備與人力']]},
      {id:'el_ftr',n:'戰鬥機優先',branch:'mil',line:'air',tier:'m',avail:CND.focus('e_fighter','戰鬥機司令部'),d:'所有飛機工廠優先生產颶風式與噴火式。',fx:[['spirit','el_ftr',180]]},
      {id:'el_map',n:'飛機生產部',branch:'ind',tier:'s',d:'成立飛機生產部,由比弗布魯克勳爵主持。',fx:[['spirit','el_map',365]]},
      {id:'el_hold',n:'死守本土',branch:'pol',tier:'m',excl:['el_carry'],d:'「我們將在海灘上作戰。」',fx:[['spirit','el_hold']]},
      {id:'el_carry',n:'帝國繼續作戰',branch:'pol',tier:'m',excl:['el_hold'],hist:false,d:'本土失守時,政府撤往加拿大繼續作戰。',fx:[['spirit','el_carry']]},
      {id:'el_coal',n:'戰時聯合政府',branch:'pol',tier:'s',d:'保守黨、工黨與自由黨共組舉國一致政府。',fx:[['stab',.1],['pp',50]]},
      {id:'el_gold',n:'黃金外運',branch:'ind',tier:'s',d:'把黃金運往加拿大,支付海外採購。',fx:[['pp',75],['spirit','el_gold',365],['stab',-.05]]},
      {id:'el_homefleet',n:'本土艦隊集結',branch:'mil',line:'navy',tier:'s',d:'主力艦集中到斯卡帕灣與本土水域。',fx:[['spirit','el_homefleet',180]]},
    ]},
    {n:'長期戰爭',cond:EL_LONG,items:[
      {id:'el_area',n:'區域轟炸',branch:'mil',line:'air',tier:'l',avail:CND.focus('e_bomber','轟炸機司令部'),d:'哈里斯指揮轟炸機司令部夜襲德國城市。',fx:[['spirit','el_area'],['ws',-.05]]},
      {id:'el_escort',n:'護航航艦',branch:'mil',line:'navy',tier:'m',avail:CND.focus('e_convoy','護航體系'),d:'商船改裝成小型航艦,隨船團出航。',fx:[['spirit','el_escort'],['spirit','el_escortb',180]]},
      {id:'el_vlr',n:'超遠程巡邏機',branch:'mil',line:'navy',tier:'m',avail:CND.focus('e_asw','反潛戰'),d:'從轟炸機司令部調撥長程巡邏機獵殺潛艇。',fx:[['spirit','el_vlr']]},
      {id:'el_mew',n:'經濟戰部',branch:'dip',tier:'m',d:'封鎖與搶購,讓敵國買不到戰略物資。',fx:[['spirit','el_mew']]},
      {id:'el_desert',n:'沙漠空軍',branch:'mil',line:'air',tier:'m',avail:CND.all(CND.controls('開羅'),CND.any(CND.atWarWith('ITA'),CND.atWarWith('GER'))),d:'戰術空軍與第八軍團密切協同。',fx:[['spirit','el_desert']]},
      {id:'el_mideast',n:'中東司令部',branch:'mil',line:'army',tier:'m',avail:CND.controls('開羅'),d:'統一指揮埃及、巴勒斯坦與伊拉克的部隊。',fx:[['decision','el_mideast','解鎖決議「增援埃及」(到總覽的「決議」區塊使用):最多 4 個閒置的沿海師經海路送到開羅(亞歷山大港);敵方艦隊可以攔截']]},
      {id:'el_lend',n:'租借物資',branch:'dip',tier:'s',avail:EL_USAOK,d:'美國的租借物資運抵英國。',fx:[['fn','英國得到 3 座軍工廠的外援(租借欠下的債由英國自己承擔,不扣美國的工廠)',N=>{N.lend+=3}],['spirit','el_lldebt']]},
      {id:'el_mobil',n:'帝國總動員',branch:'pol',tier:'l',avail:CND.focus('e_dom','自治領動員'),d:'帝國各地全面徵兵。',fx:[['spirit','el_mobil'],['stab',-.05]]},
    ]},
    {n:'解放歐洲',cond:EL_LIB,items:[
      {id:'el_torch',n:'火炬行動',branch:'mil',line:'army',tier:'l',avail:L_ENEMY_CTRL('的黎波里','班加西','突尼斯'),d:'英美聯軍在法屬北非登陸。',fx:[['spirit','el_torch',180]]},
      {id:'el_belly',n:'歐洲的柔軟下腹',branch:'mil',line:'army',tier:'m',avail:CND.atWarWith('ITA'),d:'從西西里與義大利半島進攻軸心國。',fx:[['spirit','el_belly']]},
      {id:'el_overlord',n:'霸王行動',branch:'mil',line:'army',tier:'l',avail:CND.all(CND.focus('e_mulberry','人工港'),EL_USAOK,EL_WEST),d:'橫渡英吉利海峽,在諾曼第登陸。',fx:[['spirit','el_overlord',180]]},
      {id:'el_cruiser',n:'巡航戰車量產',branch:'ind',line:'army',tier:'m',d:'克倫威爾與彗星戰車量產。',fx:[['spirit','el_cruiser']]},
      {id:'el_para',n:'空降部隊',branch:'mil',line:'army',tier:'m',d:'第 1 與第 6 空降師成軍。',fx:[['tech','para1'],['tech','para2']]},
      {id:'el_21ag',n:'第 21 集團軍群',branch:'mil',line:'army',tier:'m',d:'蒙哥馬利指揮英國與加拿大的主力。',fx:[['spirit','el_21ag']]},
      {id:'el_bbc',n:'解放的廣播',branch:'pol',tier:'s',avail:CND.focus('el_soe','特別行動處'),d:'BBC 對歐洲廣播,與抵抗組織協調起義。',fx:[['spirit','el_bbc']]},
      {id:'el_cdn',n:'加拿大第一軍',branch:'mil',line:'army',tier:'m',d:'加拿大第一軍在英國集結待命。',fx:[['ldiv','inf','加拿大第一軍']]},
    ]},
  ]}))}
// 中後期決議
Object.assign(DECISIONS,{
  el_hg:{n:'動員國民軍',d:'在本土組建 2 個步兵師(照常扣步兵師的裝備與人力)。',cat:'war',cost:25,cd:90,
    fx:[['fn','本土組建 2 個步兵師(扣裝備與人力)',N=>{const u=decDiv(N,2,deployProv(N));if(N.tag===S.player)log(`國民軍:${u.length} 個師成軍。`,u.length?'good':'warn')}]],ai:N=>homeDanger(N)},
  el_mideast:{n:'增援埃及',d:'把最多 4 個閒置、在沿海省份的師經海路送到開羅(亞歷山大港)。敵方艦隊可以攔截。',cat:'war',cost:25,cd:180,
    avail:CND.controls('開羅'),fx:[['fn','最多 4 個閒置的沿海師經海路前往開羅',N=>seaLift(N,'開羅',4)]],ai:N=>atWar(N.tag,'ITA')&&!homeDanger(N)},
});
Object.assign(SPIRITS,{el_special:{n:'英美特殊關係',d:'與美國分享情報與技術。',m:{res:.05}},
  el_cashdebt:{n:'變賣海外資產',d:'現購自運:英國用黃金和海外投資付款買美國的武器,出口賺來的錢都拿去還帳。',m:{consumer:.03}},
  el_lldebt:{n:'租借債務',d:'租借物資不是白送的,英國戰後還了六十年。',m:{consumer:.03}}});
// 大同盟:邀請蘇聯(蘇聯決定;電腦蘇聯在和德國交戰時才接受)
/* 拒絕的那句話要符合當天的情況:蘇聯正在打英國的盟友或英國保證的國家、英國已經和德國開戰、其他 */
function engSovNo(N){const V=N_('SOV');if(V.war.some(t=>alive(t)&&(allied(N.tag,t)||N.guar.includes(t))))return'東歐的事,蘇聯自己會處理。英國的信已經存檔。';
  return atWar(N.tag,'GER')?'英國已經開戰,這一點莫斯科看得到。蘇聯目前沒有對德國開戰的理由。':'英國還沒證明願意為東歐流血,蘇聯不會為倫敦簽字。'}
function engGrandAsk(N){const V=N_('SOV');if(!V||!V.alive||!N.fac||atWar('SOV',N.tag))return;
  const yes=()=>{if(V.fac)leaveFaction('SOV');joinFaction('SOV',N.fac);log('蘇聯加入了同盟國。','big')};
  const sovAI=V.ai;/* 電腦蘇聯的條件是固定的:拒絕時寫出原因和怎樣會改變,玩家才知道下次什麼時候再邀請 */
  const yes0=()=>{yes();if(sovAI&&N.tag===S.player)notify('大同盟','蘇聯接受邀請,加入同盟國,共同對抗德國。')};
  const no=()=>{if(N.tag===S.player)ltrMark('fac','SOV');N.decUnl=N.decUnl||[];if(!N.decUnl.includes('el_grand2'))N.decUnl.push('el_grand2');
    if(sovAI&&N.tag===S.player){const t=`蘇聯外交人民委員部回覆:「${engSovNo(N)}」\n拒絕原因:蘇聯還沒和德國交戰(電腦控制的蘇聯只在和德國交戰時加入同盟國)。德蘇開戰後,可以在總覽的「決議」區塊用「再次邀請蘇聯」再邀一次。`;log('蘇聯拒絕加入同盟國:'+t.split('\n')[1],'big');notify('大同盟:蘇聯拒絕',t)}
    else log('蘇聯拒絕加入同盟國。英國可以在總覽的「決議」區塊再次邀請。','big')};
  ask('SOV','大同盟','英國邀請蘇聯加入同盟國,共同對抗德國。',[['加入',yes0],['拒絕',no]],atWar('SOV','GER')?0:1,sovAI&&N.tag===S.player?undefined:N.tag)}
DECISIONS.el_grand2={n:'再次邀請蘇聯',d:'再次邀請蘇聯加入同盟國(回覆後會跳出通知)。電腦控制的蘇聯只在和德國交戰時答應,還沒開戰時這項決議不能執行,免得白花政治點數。',cat:'dip',cost:50,cd:180,
  avail:CND.all({f:N=>alive('SOV')&&!allied(N.tag,'SOV')&&!atWar(N.tag,'SOV'),t:'蘇聯存在、不在同盟國,且沒有和英國交戰'},{f:()=>!N_('SOV')||!N_('SOV').ai||atWar('SOV','GER'),t:'蘇聯正在和德國交戰(電腦控制的蘇聯只在這時答應)',v:()=>atWar('SOV','GER')?'交戰中':'還沒開戰'}),
  fx:[['fn','邀請蘇聯加入同盟國',N=>engGrandAsk(N)]],ai:N=>atWar('SOV','GER')};
