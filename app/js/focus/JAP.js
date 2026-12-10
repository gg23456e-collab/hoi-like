// 日本新版國策(實驗模式)。設計稿:docs/國策設計稿-日本.md。數值暫定。
'use strict';
// ---------- 國家精神 ----------
Object.assign(SPIRITS,{
  jap_import:{n:'資源仰賴進口',d:'石油、鋼鐵、橡膠大量仰賴美國與東南亞的進口。',m:{resPen:-.2,impCost:.1}},
  jap_army_first:{n:'陸軍優先',d:'資源優先分配給陸軍。',m:{res_inf:.1,trainSpd:.1}},
  jap_navy_first:{n:'海軍優先',d:'資源優先分配給海軍。',m:{res_nav:.1,shipOut:.1}},
  jap_air_first:{n:'航空優先',d:'陸海軍都把航空兵力放在第一位。',m:{res_air:.15,air:.05}},
  jap_mob:{n:'國家總動員',d:'人力與物資由政府統一調度。',m:{mpm:.1}},
  jap_taisei:{n:'大政翼贊會',d:'各政黨解散,併入單一的翼贊體制。',m:{ppg:.2}},
  jap_zaibatsu:{n:'財閥協力',d:'三井、三菱、住友等財閥配合國家的產業政策。',m:{cons:.05}},
  jap_steel:{n:'鋼鐵統制',d:'鋼鐵的生產與分配由政府統制。',m:{add_steel:6}},/* 舊存檔用 */
  jap_shintaisei:{n:'經濟新體制',d:'企劃院以計畫經濟統制物資與生產,財閥的利潤受到限制,經濟界與保守派強烈不滿。',m:{add_steel:6,stab:-.05}},
  jap_yamato_b:{n:'大和級建造中',d:'兩艘世界最大的戰艦佔用了吳與長崎的大型船塢和大量鋼材。期滿時大和、武藏完工(戰艦 +2)。',m:{shipOut:-.15},
    onEnd:N=>{FX.ships(N,{bb:2});if(N.tag===S.player)log('大和級戰艦「大和」「武藏」完工,編入聯合艦隊。','good')}},
  jap_synoil:{n:'人造石油',d:'以煤炭液化生產燃料。',m:{add_oil:4}},
  jap_ships:{n:'計畫造船',d:'造船業依計畫擴充產能。',m:{shipOut:.1}},
  jap_oilres:{n:'石油儲備',d:'禁運前囤積的石油,可以支撐一段時間。',m:{add_oil:8}},
  jap_nanyo:{n:'南洋資源',d:'荷屬東印度的油田與橡膠園。',m:{add_oil:10,add_rubber:6}},
  jap_north:{n:'北進',d:'陸軍的目標是西伯利亞。',m:{allAtk:.05}},
  jap_south:{n:'南進',d:'海軍的目標是東南亞的資源地帶。',m:{nav:.05}},
  jap_navair:{n:'海軍航空隊',d:'以陸基與艦載航空兵力打擊敵方艦隊。',m:{navb:.15}},
  jap_aces:{n:'熟練飛行員',d:'開戰初期日本飛行員訓練精良,但補充跟不上;與美國交戰滿 2 年後,精銳逐漸耗盡。',m:{air:.1},
    end:N=>jWarDays('USA')>=730,endTxt:'與美國交戰滿 2 年,熟練的飛行員已經耗盡'},
  jap_nomon:{n:'諾門罕的教訓',d:'與紅軍的邊境衝突暴露了裝備與戰術的落後。',m:{allAtk:-.05}},
  chi_wang:{n:'汪精衛政權',d:'日本在南京扶植的政權,動搖了部分人的抗戰意志。',m:{will:-.1}},
  chi_indocut:{n:'滇越鐵路中斷',d:'經法屬印度支那的援華路線被切斷。',m:{lend:-1}},
});
START_SPIRITS.JAP=['jap_rivalry','jap_import'];

// ---------- 條件 ----------
const J_ANTI_OK={f:()=>alive('GER')&&!(N_('GER').focus&&N_('GER').focus.done.includes('ger_china')),t:'德國存在,且沒有走「親華路線」'};
const J_CHI_WAR=CND.atWarWith('CHI');
const jWarDays=t=>{const st=S.warStart[['JAP',t].sort().join('-')];return atWar('JAP',t)&&st!=null?S.day-st:-1};
// 日本(與盟友)佔領的中國各派省份
const jChinaOcc=()=>{let n=0;for(let i=0;i<NL;i++)if(CHN_SET.has(S.prov[i].o)&&!CHN_SET.has(S.prov[i].c)&&(S.prov[i].c==='JAP'||allied('JAP',S.prov[i].c)))n++;return n};
// 理由是缺石油,不是禁運本身:禁運、封鎖、油田被佔都算(石油供應不到需求的一半)
const J_EMB={f:N=>embargoed('USA','JAP')||!!(N&&N.oilAvg!=null&&N.oilAvg<.5),t:'遭到美國石油禁運,或石油供應長期不到需求的一半(約 3 個月平均)'};
const J_FRA_DOWN={f:()=>!alive('FRA')||alive('VIC'),t:'德國戰勝法國'};
const J_TAISEI={f:N=>jWarDays('CHI')>=1095||J_FRA_DOWN.f(N),t:'與中國交戰滿 3 年,或德國戰勝法國',v:()=>{const d=jWarDays('CHI');return d<0?'目前沒有與中國交戰':`與中國交戰 ${d} 天`}};
const jCtrl=city=>{const p=provByCity(city);return p>=0&&(S.prov[p].c==='JAP'||allied('JAP',S.prov[p].c))};
const J_SPHERE={f:N=>(atWar(N.tag,'USA')||atWar(N.tag,'ENG'))&&(jCtrl('新加坡')||jCtrl('馬尼拉')),t:'與美國或英國交戰中,且佔領新加坡或馬尼拉'};
const jNetCtrl=()=>{let n=0;for(let i=0;i<NL;i++)if(P[i].tag==='NET'&&P[i].lon>90&&(S.prov[i].c==='JAP'||allied('JAP',S.prov[i].c)))n++;return n};
const J_NANYO={f:()=>jNetCtrl()>=(jFocusDone('jap_para')?2:3),t:'控制荷屬東印度 3 個省份以上(完成「挺進部隊」後只要 2 個)',v:()=>`控制 ${jNetCtrl()} 個`};
// 汪政權:控制南京;「桐工作」失敗後,控制北平也可以(史實 1937 年 12 月已在北平成立「中華民國臨時政府」)
const J_WANG={f:()=>jCtrl('南京')||(!!S.fired.kiriFail&&jCtrl('北平')),t:'控制南京;或「桐工作」失敗後,控制北平'};
const J_TALKS={f:()=>embargoed('USA','JAP')&&!atWar('JAP','USA')&&!jFocusDone('jap_usawar'),t:'遭到美國石油禁運,還沒有對美開戰,也沒有完成「對美開戰準備」'};
const J_KIRI={f:()=>jWarDays('CHI')>=1095&&!jCtrl('南京'),t:'與中國交戰滿 3 年,且還沒有佔領南京',v:()=>{const d=jWarDays('CHI');return (d<0?'目前沒有與中國交戰':`與中國交戰 ${d} 天`)+(jCtrl('南京')?',已佔領南京':'')}};
const J_GER_WEST={f:()=>alive('GER')&&(atWar('GER','ENG')||atWar('GER','FRA')),t:'德國與英國或法國交戰中'};

// ---------- 特殊效果 ----------
// 朝鮮北部(接近滿洲)的日本省份建工廠
function japBuildKorea(N,k,n){const L=[];for(let i=0;i<NL;i++)if(S.prov[i].c===N.tag&&S.prov[i].o===N.tag&&P[i].lon<130&&P[i].lat>37)L.push(i);
  if(!L.length){FX.build(N,k,n);return}let j=0;for(let c=0;c<n;c++){const q=S.prov[L[j++%L.length]];if(q.civ+q.mil+q.dock>=q.sl)q.sl++;q[k]++}refreshAll()}
// 關東軍:部署在滿洲(滿洲國控制的最大城市);沒有就用一般部署地
function japKwantung(N,n){let p=-1,b=-1;for(let i=0;i<NL;i++)if(P[i].tag==='MAN'&&(S.prov[i].c==='MAN'||S.prov[i].c===N.tag)&&PV[i]>b){b=PV[i];p=i}
  if(p<0){FX.div(N,n);return}for(let i=0;i<n;i++){const u=addUnit(N.tag,'inf',p,1,.8);if(u){u.kw=true;u.kwP=p}}rebuildIndex()}
// 關東軍:「北進」完成、對蘇開戰或滿洲國滅亡之前,不能離開滿洲(玩家和電腦相同)
const kwZone=i=>i>=0&&i<NL&&P[i].tag==='MAN';
const kwFree=()=>jFocusDone('jap_north')||atWar('JAP','SOV')||!alive('MAN');
function kwBlock(u,nx){if(kwFree()){u.kw=false;return false}if(!kwZone(u.p)||(nx>=0&&kwZone(nx)))return false;
  if(u.tag===S.player&&!(S.day-(S._kwMsg??-99)<30)){S._kwMsg=S.day;log('關東軍的師在「北進」完成或對蘇開戰之前不能離開滿洲,命令取消。','warn')}return true}
// 電腦:關東軍留在原地駐守
function kwHold(N){if(N.tag!=='JAP')return;const free=kwFree();for(const u of S.units)if(u.tag==='JAP'&&(u.kw||u.kwH)){if(free||!u.kw){u.kw=false;if(u.kwH){u.kwH=false;u.hg=null}}else{u.hg=kwZone(u.p)?u.p:u.kwP;u.kwH=true}}}
// 華北邊境要塞:日本與滿洲國和中國各派接壤的省份
function japNorthForts(N){for(let i=0;i<NL;i++){const c=S.prov[i].c;if(c!==N.tag&&!(N_(c)&&N_(c).over===N.tag))continue;if(NB[i].some(x=>x<NL&&CHN_SET.has(S.prov[x].c)))S.prov[i].fort=Math.min(3,(S.prov[i].fort||0)+1)}}
// 降低日本佔領區的抵抗
function japPacify(N,v){const R=resArr();for(let i=0;i<NL;i++)if(S.prov[i].c===N.tag&&occupiedForeign(i))R[i]=Math.max(0,R[i]-v)}
// 國策天數修正
const jFdm=(N,id,mul)=>{N.fdm=N.fdm||{};N.fdm[id]=+((N.fdm[id]||1)*mul).toFixed(3)};

// ---------- 國策 ----------
const JLH=(id,d)=>['spiritLv',id,d];
const J_MAINS=['jap_army','jap_navy','jap_air'];
FOCUS2.JAP=()=>[
  // 政治
  {id:'jap_kokutai',n:'國體明徵',branch:'pol',tier:'s',x:0,y:0,ai:1,d:'強調天皇統治的國體,壓制自由主義的學說(1935 年天皇機關說事件)。學界與政黨受到打壓。',fx:[['ws',.05],['stab',-.03],['pp',50]]},
  {id:'jap_tosei',n:'統制派主導',branch:'pol',tier:'m',x:0,y:1,req:['jap_kokutai'],excl:['jap_kodo'],ai:3,d:'二二六事件後,主張總體戰體制的統制派掌握陸軍。',fx:[['stab',.05],['fn','「國家總動員法」「戰時體制」國策天數 −25%',N=>{jFdm(N,'jap_mob',.75);jFdm(N,'jap_senji',.75)}]]},
  {id:'jap_kodo',n:'皇道派',branch:'pol',tier:'m',x:1,y:1,req:['jap_kokutai'],excl:['jap_tosei'],hist:false,d:'主張以精神與天皇親政改造國家,視蘇聯為頭號敵人。',
    fx:[['ws',.1],['stab',-.05],['fn','「北進」國策天數 −25%',N=>jFdm(N,'jap_north',.75)]]},
  {id:'jap_mob',n:'國家總動員法',branch:'pol',tier:'m',x:0,y:2,reqAny:['jap_tosei','jap_kodo'],avail:J_CHI_WAR,ai:9,d:'政府可以不經議會調度人力與物資。',fx:[['ws',.1],['spirit','jap_mob'],['decision','jap_seishin','解鎖決議「國民精神總動員運動」:「國際譴責」−1 級(有「國際譴責」時才能用)']]},
  {id:'jap_ighq',n:'大本營統合',branch:'pol',tier:'l',x:0,y:3,req:['jap_mob'],ai:14,d:'陸海軍在大本營之下協調作戰與資源分配。',fx:[JLH('jap_rivalry',-.5)]},
  {id:'jap_taisei',n:'大政翼贊會',branch:'pol',tier:'m',x:1,y:3,req:['jap_mob'],avail:J_TAISEI,ai:16,d:'解散政黨,建立舉國一致的新體制。',fx:[['stab',.1],['spirit','jap_taisei']]},
  {id:'jap_tojo',n:'東條內閣',branch:'pol',tier:'s',x:1,y:4,req:['jap_taisei'],avail:J_EMB,ai:19,d:'陸軍大臣東條英機組閣,準備對美開戰。',
    fx:[['ws',.15],['fn','「對美開戰準備」天數 −50%',N=>jFdm(N,'jap_usawar',.5)],['event','tojo','事件:東條英機出任首相']]},
  {id:'jap_wang',n:'扶植汪政權',branch:'pol',tier:'m',x:2,y:0,avail:J_WANG,ai:11,d:'拉攏汪精衛,在南京另立政府。',
    fx:[['decision','jap_wang_gov','解鎖決議「建立南京國民政府」']]},
  {id:'jap_kiri',n:'桐工作',branch:'pol',tier:'m',x:1,y:2,avail:J_KIRI,hist:false,d:'戰爭陷入泥沼,陸軍透過香港的管道,秘密與重慶政府接觸,試探停戰的可能(史實 1940 年)。',
    fx:[['fn','向中華民國提出停戰條件:承認滿洲國,雙方以目前的戰線停火(佔領區歸日本)。中國接受就停戰;拒絕的話,「國際譴責」+1 級,但之後控制北平也能扶植汪政權',N=>jKiri(N)]]},
  {id:'jap_sphere',n:'大東亞共榮圈',branch:'pol',tier:'l',x:2,y:1,avail:J_SPHERE,ai:22,d:'以「解放亞洲」為號召,建立日本主導的經濟圈。',
    fx:[['fn','日本佔領區的抵抗 −25%',N=>japPacify(N,.25)],['pp',100]]},
  // 工業
  {id:'jap_seisan',n:'生產力擴充計畫',branch:'ind',tier:'m',x:4,y:0,ai:2,d:'以五年為期擴充基礎工業。',fx:[['build','civ',2]]},
  {id:'jap_nanyo',n:'南洋資源開發',branch:'ind',tier:'l',x:3,y:0,avail:J_NANYO,ai:20,d:'開發南洋的油田與橡膠園。',fx:[['spirit','jap_nanyo'],JLH('jap_import',-.5)]},
  {id:'jap_manshu',n:'滿洲產業開發',branch:'ind',tier:'m',x:3,y:1,req:['jap_seisan'],ai:4,d:'開發滿洲與朝鮮北部的煤、鐵與重工業。',
    fx:[['fn','朝鮮北部(接近滿洲)民用工廠 +2、軍工廠 +1',N=>{japBuildKorea(N,'civ',2);japBuildKorea(N,'mil',1)}],JLH('jap_import',-.5)]},
  {id:'jap_zaibatsu',n:'財閥協力',branch:'ind',tier:'m',x:5,y:1,req:['jap_seisan'],excl:['jap_shintaisei'],ai:6,d:'財閥配合國家的產業政策。',fx:[['build','civ',2],['spirit','jap_zaibatsu']]},
  {id:'jap_synoil',n:'人造石油',branch:'ind',tier:'m',x:3,y:2,req:['jap_manshu'],ai:10,d:'以撫順的煤炭液化生產燃料。',fx:[['tech','synth'],['spirit','jap_synoil']]},
  {id:'jap_shintaisei',n:'經濟新體制',branch:'ind',tier:'m',x:6,y:1,req:['jap_seisan'],excl:['jap_zaibatsu'],hist:false,d:'革新官僚推動計畫經濟,把財閥納入國家統制(史實 1940 年提出,遭財閥與保守派抵制而淡化)。',fx:[['build','mil',2],['spirit','jap_shintaisei']]},
  {id:'jap_senji',n:'戰時體制',branch:'ind',tier:'l',x:5,y:2,reqAny:['jap_zaibatsu','jap_shintaisei'],avail:J_CHI_WAR,ai:8,d:'民用工業轉為軍需生產。',fx:[['build','mil',3],['ws',.05]]},
  {id:'jap_ships',n:'計畫造船',branch:'ind',tier:'m',x:6,y:2,reqAny:['jap_zaibatsu','jap_shintaisei'],ai:13,d:'依計畫擴充造船產能。',fx:[['build','dock',2],['spirit','jap_ships']]},
  {id:'jap_oilres',n:'石油儲備',branch:'ind',tier:'s',x:3,y:3,req:['jap_synoil'],avail:{f:()=>alive('USA')&&!embargoed('USA','JAP'),t:'美國存在,且還沒有對日本禁運'},ai:15,d:'在禁運之前囤積石油。',
    fx:[['fn','遭到石油禁運時,獲得一年的「石油儲備」(石油 +8)',N=>{N.oilRes=1}]]},
  // 軍事:先選主力
  {id:'jap_army',n:'陸軍優先',branch:'mil',tier:'s',x:7,y:0,excl:['jap_navy','jap_air'],hist:false,d:'陸軍主導國家的戰略。海軍對此不滿。',
    fx:[['spirit','jap_army_first'],['main','army'],['fn','「陸海軍對立」暫時加重 20%(180 天內消退)',N=>bumpSpirit(N,'jap_rivalry',.2,180)]]},
  {id:'jap_navy',n:'海軍優先',branch:'mil',tier:'s',x:8,y:0,excl:['jap_army','jap_air'],ai:5,d:'海軍主導國家的戰略。陸軍對此不滿。',
    fx:[['spirit','jap_navy_first'],['main','navy'],['fn','「陸海軍對立」暫時加重 20%(180 天內消退)',N=>bumpSpirit(N,'jap_rivalry',.2,180)]]},
  {id:'jap_air',n:'航空優先',branch:'mil',tier:'s',x:9,y:0,excl:['jap_army','jap_navy'],hist:false,d:'陸海軍都以航空兵力為優先。',fx:[['spirit','jap_air_first'],['main','air']]},
  {id:'jap_kanto',n:'關東軍增強',branch:'mil',line:'army',tier:'m',x:7,y:1,reqAny:J_MAINS,ai:7,d:'增派部隊到滿洲,防備蘇聯。',fx:[['fn','步兵師 +4,部署在滿洲。這 4 個師在「北進」完成、對蘇開戰或滿洲國滅亡之前不能離開滿洲(玩家和電腦相同)',N=>japKwantung(N,4)],['fn','「諾門罕事件」中,日軍的邊境兵力 ×1.3',()=>{}]]},
  {id:'jap_para',n:'挺進部隊',branch:'mil',line:'army',tier:'m',x:7,y:2,req:['jap_kanto'],ai:21,d:'組建空降部隊。史實上 1942 年傘兵奪取了蘇門答臘的巨港油田。',fx:[['tech','para1'],['fn','「南洋資源開發」的條件從控制荷屬東印度 3 個省份降為 2 個',()=>{}]]},
  {id:'jap_yamato',n:'大和級戰艦',branch:'mil',line:'navy',tier:'l',x:8,y:1,reqAny:J_MAINS,ai:17,d:'建造世界上最大的戰艦。大型船塢和鋼材長期被佔用。',fx:[['tech','bb2'],['spirit','jap_yamato_b',540],['fn','540 天後完工:戰艦 +2(大和、武藏)',()=>{}]]},
  {id:'jap_kido',n:'機動部隊',branch:'mil',line:'navy',tier:'m',x:8,y:2,reqAny:J_MAINS,ai:12,d:'把航空母艦集中成一支打擊艦隊。',fx:[['ships',{cv:2}],['rboost','nav',.5]]},
  {id:'jap_zero',n:'零式艦上戰鬥機',branch:'mil',line:'air',tier:'m',x:9,y:1,reqAny:J_MAINS,ai:18,d:'航程與運動性都極為出色的艦載戰鬥機。',fx:[['stock','ftr',120],['tech','ftr2'],['spirit','jap_aces']]},
  {id:'jap_navair',n:'海軍航空隊',branch:'mil',line:'air',tier:'m',x:9,y:2,reqAny:['jap_zero','jap_kido'],ai:23,d:'以陸基與艦載航空兵力打擊敵方艦隊。',fx:[['stock','nav',80],['spirit','jap_navair']]},
  // 外交與戰略
  {id:'jap_huabei',n:'華北分離工作',branch:'dip',tier:'m',x:12,y:0,ai:1.5,d:'在華北扶植親日的地方政權,擴大日本的勢力範圍。',
    fx:[['claim','CHI'],['fn','與中國接壤的日本、滿洲國省份要塞 +1',japNorthForts],['fn','之後會觸發「盧溝橋事變」(最早 1937 年 7 月 7 日)',()=>{}]]},
  {id:'jap_anticom',n:'防共協定',branch:'dip',tier:'s',x:10.5,y:0,avail:J_ANTI_OK,bypass:{f:()=>!!S.fired.anticomOK,t:'已與德國簽訂防共協定'},ai:6.5,d:'與德國共同對抗共產國際。',
    fx:[['event','anticom','事件:與德國簽訂防共協定(德國顧問團撤出中國)'],['decision','jap_border','解鎖決議「張鼓峰試探」(結果影響「北進」的天數)']]},
  {id:'jap_north',n:'北進',branch:'dip',tier:'l',x:10,y:1,req:['jap_anticom'],excl:['jap_south'],hist:false,d:'向西伯利亞擴張,奪取蘇聯遠東的資源。',
    fx:[['claim','SOV'],['spirit','jap_north']]},
  {id:'jap_tri',n:'三國同盟',branch:'dip',tier:'m',x:11,y:1,req:['jap_anticom'],avail:J_GER_WEST,ai:16.5,d:'與德國、義大利結成軍事同盟。',
    fx:[['fn','加入德國的陣營',N=>{const G=N_('GER');if(G&&G.fac&&!atWar(N.tag,'GER'))joinFaction(N.tag,G.fac)}]]},
  {id:'jap_south',n:'南進',branch:'dip',tier:'l',x:12,y:1,req:['jap_huabei'],excl:['jap_north'],ai:9.5,d:'向東南亞擴張,奪取石油與橡膠。',
    fx:[['spirit','jap_south'],['fn','解鎖決議「進駐北部印度支那」與「進駐南部印度支那」',N=>{for(const id of['jap_indo_n','jap_indo_s'])EFX.decision.run(N,id)}]]},
  {id:'jap_nap',n:'日蘇中立條約',branch:'dip',tier:'s',x:11.5,y:2,req:['jap_south'],avail:{f:N=>alive('SOV')&&!atWar(N.tag,'SOV')&&(!N.ai||S.day>=dayOf(1941,1,1)),t:'蘇聯存在,且沒有與日本交戰'},ai:11.5,/* 電腦照史實 1941 年以後才簽 */d:'穩住北方,專心南進。',
    fx:[['fn','與蘇聯簽訂互不侵犯條約(5 年;電腦不會主動破壞,滿洲的駐軍可以抽調)',N=>{addNap(N.tag,'SOV',1825);log('日本與蘇聯簽訂中立條約。','big')}]]},
  {id:'jap_talks',n:'日美交涉',branch:'dip',tier:'m',x:13.5,y:2,req:['jap_huabei'],avail:J_TALKS,hist:false,d:'野村大使在華盛頓與赫爾國務卿談判,試圖以撤出南部印度支那換取解除禁運(史實 1941 年)。',
    fx:[['fn','撤出南部印度支那(歸還維琪法國),美、英、荷解除石油禁運',N=>jTalks(N)],['ws',-.1],['stab',-.1],['fn','「陸海軍對立」暫時加重 30%(365 天內消退)',N=>bumpSpirit(N,'jap_rivalry',.3,365)],
      ['fn','約 90 天後美國決定是否提出「赫爾備忘錄」(要求日本撤出中國):日本接受就與中國停戰;拒絕的話禁運恢復,可以走「對美開戰準備」',()=>{}]]},
  {id:'jap_usawar',n:'對美開戰準備',branch:'dip',tier:'l',x:12.5,y:2,req:['jap_south'],avail:J_EMB,ai:19.5,d:'石油耗盡之前,奪取南方的資源。',
    fx:[['event','pearl','觸發「偷襲珍珠港」事件(完成「機動部隊」才能重創美國艦隊)']]},
];

// ---------- 決議 ----------
Object.assign(DECISIONS,{
  jap_wang_gov:{n:'建立南京國民政府',d:'由汪精衛在南京成立政府,協助日本治理佔領區。',cat:'pol',cost:75,once:true,
    vis:CND.alive('CHI'),avail:J_WANG,
    fx:[['fn','日本佔領區的抵抗 −20%',N=>japPacify(N,.2)],['fn','中華民國獲得精神「汪精衛政權」(抗戰意志 −10%)',()=>{const C=N_('CHI');if(C&&C.alive)addSpirit(C,'chi_wang')}]],ai:()=>true},
  jap_indo_n:{n:'進駐北部印度支那',d:'要求維琪法國允許日軍進駐,切斷滇越鐵路。',cat:'dip',cost:50,once:true,
    vis:CND.alive('VIC'),avail:CND.all(CND.alive('VIC'),CND.atWarWith('CHI')),
    fx:[['event','indo1','事件:維琪法國決定是否接受']],ai:()=>true},
  jap_indo_s:{n:'進駐南部印度支那',d:'取得進攻東南亞的跳板。美國將考慮實施石油禁運。',cat:'dip',cost:50,once:true,
    vis:CND.alive('VIC'),avail:CND.all(CND.alive('VIC'),{f:()=>!!S.fired.indoN,t:'已進駐北部印度支那'}),
    fx:[['event','indo2','事件:維琪法國決定是否接受;美國會考慮石油禁運']],ai:()=>S.day>=dayOf(1941,6,1)},/* 電腦照史實 1941 年中才南進(史實 1941/7);玩家不受限制 */
  jap_seishin:{n:'國民精神總動員運動',d:'以「舉國一致、盡忠報國、堅忍持久」為口號,動員國民對抗國際的譴責與經濟壓力。「國際譴責」−1 級,戰爭支持 +3%。',cat:'pol',cost:50,once:true,
    avail:{f:N=>hasSpirit(N,'jap_condemn'),t:'受到「國際譴責」'},
    fx:[['fn','「國際譴責」−1 級',N=>{const s=N.spirits.find(x=>x.id==='jap_condemn');if(s)setSpiritLv(N,'jap_condemn',(s.lv==null?1:s.lv)-1)}],['ws',.03]],ai:()=>true},
  jap_border:{n:'張鼓峰試探',d:'在蘇聯邊境發動有限的衝突,試探紅軍的實力。',cat:'war',cost:50,once:true,
    vis:CND.all(CND.alive('SOV'),CND.not(CND.focus('jap_north','北進')),CND.not(CND.focus('jap_south','南進'))),avail:CND.all(CND.alive('SOV'),CND.not(CND.atWarWith('SOV'))),
    fx:[['event','nomonhan','事件:諾門罕事件(結果依雙方在邊境的兵力而定)']]},
});

// ---------- 事件 ----------
const jFocusDone=id=>{const J=N_('JAP');return !!(J&&J.focus&&J.focus.done.includes(id))};
// 日、蘇在滿洲與蒙古邊境的兵力
function jBorderPow(tag,foes){let p=0;for(let i=0;i<NL;i++){if(!NB[i].some(x=>x<NL&&foes.has(S.prov[x].c)))continue;for(const u of S.at[i]||[])if(u.tag===tag)p+=unitPow(u,i,false)}return p}
Object.assign(EVX,{
  // 盧溝橋事變:日本完成「華北分離工作」,最早 1937/7/7(史實日期);玩家和電腦相同
  marco:{early:[1937,7,7],trig:()=>jFocusDone('jap_huabei'),lapse:()=>!alive('JAP')||!alive('CHI')},
  // 第二次上海事變:中日開戰約 40 天後(史實 1937/8/13),日本可以在上海一帶登陸,開闢第二戰場
  shanghai:{early:[1937,1,1],trig:()=>jWarDays('CHI')>=40,lapse:()=>{const p=provByCity('上海');return !alive('JAP')||!alive('CHI')||p<0||S.prov[p].c!=='CHI'||jWarDays('CHI')>365}},
  indo1:{byFocus:true,lapse:()=>!alive('JAP')||(S.evReq&&S.evReq.indo1!=null&&!alive('VIC')),run(){
    const l=[];for(let i=0;i<NL;i++)if(S.prov[i].o==='VIC'&&S.prov[i].c==='VIC'&&P[i].lon>100&&P[i].lon<110&&P[i].lat>17&&P[i].lat<24)l.push(i);if(!l.length)return;
    ask('VIC','日本的要求','日本要求進駐北部印度支那,切斷援華的滇越鐵路。維琪法國無力抵抗。',[
      ['接受',()=>{cede(l,'JAP');S.fired.indoN=true;const C=N_('CHI');if(C&&C.alive)addSpirit(C,'chi_indocut');log('日軍進駐北部法屬印度支那,滇越鐵路中斷。','big')}],
      ['拒絕',()=>{S.fired.indoN=true;declareWar('JAP','VIC')}]],0,'JAP')}},
  indo2:{byFocus:true,lapse:()=>!alive('JAP')||(S.evReq&&S.evReq.indo2!=null&&!alive('VIC')),run(){
    const l=[];for(let i=0;i<NL;i++)if(S.prov[i].o==='VIC'&&S.prov[i].c==='VIC'&&P[i].lon>100&&P[i].lon<110&&P[i].lat<24&&P[i].lat>8)l.push(i);
    const go=()=>{cede(l,'JAP');S.fired.indoS=true;S.indoSL=l.slice();S.wt+=5;log('日軍進駐南部法屬印度支那。','big')};
    if(!l.length){S.fired.indoS=true;return}
    ask('VIC','日本的要求','日本要求進駐南部印度支那。',[['接受',go],['拒絕',()=>{S.fired.indoS=true;declareWar('JAP','VIC')}]],0,'JAP')}},
  // 石油禁運:日本進駐南部印度支那;或與中國交戰滿 4 年且佔領 25 省以上(史實 1941/8,盧溝橋事變後約 4 年)。由美國決定
  embargo:{early:[1937,1,1],trig:()=>!!S.fired.indoS||(jWarDays('CHI')>=1460&&jChinaOcc()>=25),lapse:()=>!alive('JAP')||!alive('USA'),run(){
    ask('USA','對日石油禁運','日本在中國與東南亞的擴張威脅到美國的利益。要凍結日本資產並實施石油禁運嗎?(英國、荷蘭會跟進)',[
      ['實施禁運',()=>{S.embargo=S.embargo||{};for(const t of['USA','ENG','NET'])if(alive(t)&&!allied(t,'JAP'))(S.embargo[t]=S.embargo[t]||[]).push('JAP');resTick();
        const J=N_('JAP');if(J&&J.oilRes){J.oilRes=0;addSpirit(J,'jap_oilres',365)}
        log('美國、英國與荷蘭宣布對日本實施石油禁運!',(S.player==='JAP'||S.player==='USA')?'big':'warn')}],
      ['繼續貿易',()=>{}]],0,'JAP')}},
  tojo:{byFocus:true,lapse:()=>!alive('JAP')},
  pearl:{byFocus:true,lapse:()=>!alive('JAP')||!alive('USA'),run(){
    ask('JAP','偷襲珍珠港','聯合艦隊已就位。要同時偷襲珍珠港並進攻英美荷在東南亞的屬地嗎?',[['發動攻擊',()=>{
      declareWar('JAP','USA');for(const t of['ENG','NET'])if(alive(t)&&!atWar('JAP',t))declareWar('JAP',t);
      const kido=jFocusDone('jap_kido');
      if(kido){const pz=provByCity('珍珠港');if(pz>=0)for(const f of S.fleets)if(f.tag==='USA'&&P[pz].s.includes(f.z)){const y=p2Has('JAP','JAP_yamamoto')?.1:0;/* 山本五十六:奇襲效果加強 */f.ships.bb=Math.floor(f.ships.bb*(.3-y));f.ships.cl=Math.floor(f.ships.cl*(.7-y));f.ships.dd=Math.floor(f.ships.dd*(.8-y))}}
      if(S.fac.AL&&!N_('USA').fac)joinFaction('USA','AL');
      if(alive('GER')&&!atWar('GER','USA')&&allied('GER','JAP'))ask('GER','對美宣戰','日本已經攻擊美國。德國要履行盟約對美國宣戰嗎?',[['宣戰',()=>declareWar('GER','USA')],['不要',()=>{}]],0);
      notify('珍珠港事件',kido?'日本機動部隊偷襲珍珠港,美國太平洋艦隊損失慘重。太平洋戰爭爆發。':'日本對美國宣戰,但偷襲珍珠港的效果有限(沒有完成「機動部隊」)。太平洋戰爭爆發。')}],['不要',()=>{}]],0,'USA')}},
  nomonhan:{byFocus:true,lapse:()=>!alive('JAP')||!alive('SOV')||atWar('JAP','SOV')},
});
// 上海登陸:選 8 個不在前線、在沿海的日本師(本土優先),由海軍護航直接登陸上海或附近沒有守軍的沿海省份
// 上海登陸:動員 6 個後備師團(史實的上海派遣軍、第十軍,扣人力與裝備),加上最多 4 個不在前線的沿海師(本土只派超過守備需要的部分),
// 由海軍護航同一天登陸上海(租界內已有海軍陸戰隊接應,登陸不減組織度);上海守軍太強時改在附近守軍最少的沿海省份上岸
function jShanghaiLand(){const sh=provByCity('上海');if(sh<0)return 0;const J=N_('JAP');
  const home=bfsHops('JAP',[J.capital],y=>S.prov[y].c==='JAP');
  const land=S.units.filter(u=>u.tag==='JAP'&&!u.sea);let spare=land.filter(u=>home[u.p]>=0).length-homeGarrison(J,land.length);
  const src=S.units.filter(u=>u.tag==='JAP'&&!u.sea&&u.hg==null&&!u.gar&&!u.man&&u.att==null&&P[u.p].s.length&&!hostileAdj('JAP',u.p)&&u.str>.7)
    .sort((a,b)=>(home[b.p]>=0)-(home[a.p]>=0)||km(a.p,sh)-km(b.p,sh));
  const us=[];for(const u of src){if(us.length>=4)break;if(home[u.p]>=0){if(spare<=0)continue;spare--}if(seaRoute(u.p,sh))us.push(u)}
  // 動員:在本土港口新增步兵師
  let port=J.capital;if(!P[port].s.length){port=-1;for(let i=0;i<NL;i++)if(home[i]>=0&&P[i].s.length&&(port<0||PV[i]>PV[port]))port=i}
  if(port>=0){const tp=tplStats(J,'inf');for(let k=0;k<6;k++){if(J.mp<tp.mp)break;J.mp-=tp.mp;pay(J,tp,1);us.push(addUnit('JAP','inf',port,1,1))}}
  if(!us.length)return 0;
  const dp=i=>{let s=0;for(const u of hostileUnits('JAP',i))s+=unitPow(u,i,false);return s};
  const ap=i=>us.reduce((s,u)=>s+unitPow(u,i,true),0)*(has(J,'lnd1')?.75:.5);
  let dst=S.prov[sh].c==='CHI'&&ap(sh)>dp(sh)*1.2?sh:-1;
  if(dst<0){const tg=[];for(let i=0;i<NL;i++)if(S.prov[i].c==='CHI'&&P[i].s.length&&km(i,sh)<300)tg.push(i);tg.sort((a,b)=>dp(a)-dp(b));dst=tg.length?tg[0]:-1}
  if(dst<0)return 0;
  const go=us.map(u=>[u,seaRoute(u.p,dst)]).filter(x=>x[1]);
  // 全部同一天抵達(以最遠的為準),一起登陸
  const days=Math.max(0,...go.map(([u,r])=>Math.round(3+r.length*1.4+3)));
  for(const[u,route]of go){u.sea={dst,days,inv:true,danger:false,from:u.p,route,keepOrg:true};u.path=[];u.att=null}
  if(go.length&&typeof addSpirit==='function')addSpirit(J,'jap_navsup',120+days);
  return go.length}
EXP_EVENTS.push(
  {id:'shanghai',cond:()=>alive('JAP')&&alive('CHI')&&atWar('JAP','CHI'),run(){
    ask('JAP','第二次上海事變','上海的日本海軍陸戰隊與中國軍隊爆發衝突。要動員後備師團登陸上海,開闢第二戰場嗎?(新動員 6 個步兵師,扣人力與裝備;另派最多 4 個不在前線的師;由海軍護航。登陸後 120 天取得「日本海軍支援」:上海 300 公里內的沿海省份,日軍攻防 +20%、組織度損失 −25%)',[
      ['登陸上海',()=>{const n=jShanghaiLand();if(n)log(`第二次上海事變:日軍 ${n} 個師從海上登陸${pname(provByCity('上海'))}一帶,淞滬會戰爆發。`,'big');else log('第二次上海事變:日本沒有可以派出的部隊,登陸取消。','warn')}],
      ['就地解決',()=>{}]],0,'CHI')}},
  {id:'nomonhan',cond:()=>alive('JAP')&&alive('SOV')&&!atWar('JAP','SOV'),run(){const J=N_('JAP');
    const jp=jBorderPow('JAP',new Set(['SOV','MON']))*(jFocusDone('jap_kanto')?1.3:1)+1,sp=jBorderPow('SOV',new Set(['JAP','MAN']))+jBorderPow('MON',new Set(['JAP','MAN']))+1;
    if(jp>sp*1.2){jFdm(J,'jap_north',.75);FX.ws(J,.05);notify('諾門罕事件',`日軍在滿蒙邊境的衝突中佔了上風(邊境兵力 ${jp.toFixed(0)} 對 ${sp.toFixed(0)})。「北進」國策天數 −25%、日本戰爭支持 +5%。`)}
    else{S.fired.nomonSov=true;jFdm(J,'jap_north',1.5);FX.stab(J,-.05);addSpirit(J,'jap_nomon',365);notify('諾門罕事件',`紅軍在滿蒙邊境重創日軍(邊境兵力 ${jp.toFixed(0)} 對 ${sp.toFixed(0)})。「北進」國策天數 +50%、日本穩定度 −5%,一年內攻擊 −5%。`)}}},
);

// ---------- 日美交涉、赫爾備忘錄、桐工作 ----------
const JEMB=['USA','ENG','NET'];
function jEmbargo(on){S.embargo=S.embargo||{};for(const t of JEMB){if(!alive(t))continue;const L=S.embargo[t]=S.embargo[t]||[];const k=L.indexOf('JAP');if(on&&k<0&&!allied(t,'JAP'))L.push('JAP');if(!on&&k>=0)L.splice(k,1)}resTick()}
// 日美交涉:撤出南部印度支那,解除禁運;約 90 天後美國決定是否提出赫爾備忘錄
function jTalks(N){const l=(S.indoSL||[]).filter(i=>S.prov[i].c==='JAP');const to=alive('VIC')?'VIC':alive('FRA')?'FRA':null;
  if(l.length&&to)cede(l,to);jEmbargo(false);S.jTalksD=S.day;
  log(`日美交涉:日本${l.length&&to?'撤出南部印度支那,':''}美國、英國與荷蘭解除石油禁運。`,(S.player==='JAP'||S.player==='USA')?'big':'warn')}
// 中國各派與日本(及盟友)停戰
function jChinaPeace(){for(const t of CHN_SET)if(alive(t))for(const x of[...N_(t).war])if(x==='JAP'||allied('JAP',x))makePeace(x,t)}
function jHullAccept(){const J=N_('JAP');
  // 撤出中國:日本與盟友佔領的中國各派省份(滿洲國以外)歸還原主
  for(let i=0;i<NL;i++){const q=S.prov[i];if(CHN_SET.has(q.o)&&alive(q.o)&&(q.c==='JAP'||(q.c!==q.o&&allied('JAP',q.c)&&!CHN_SET.has(q.c))))q.c=q.o}
  jChinaPeace();S.fired.hullOK=true;FX.stab(J,-.15);FX.ws(J,-.15);bumpSpirit(J,'jap_rivalry',.3,365);
  let coup='';if(Math.random()<.25){FX.stab(J,-.1);J.pp=Math.max(0,(J.pp||0)-100);coup='陸軍少壯派不滿撤兵而發動政變,被鎮壓(穩定度再 −10%、政治點數 −100)。'}
  refreshAll();notify('赫爾備忘錄',`日本接受美國的要求,撤出中國(滿洲國除外),中日戰爭結束。${coup}`)}
function jHullReject(){S.fired.hullNo=true;jEmbargo(true);notify('赫爾備忘錄','日本拒絕撤出中國。美國、英國與荷蘭恢復石油禁運。')}
EXP_EVENTS.push({id:'hull',cond:()=>alive('JAP')&&alive('USA')&&!atWar('JAP','USA'),
  x:{trig:()=>S.jTalksD!=null&&S.day-S.jTalksD>=90,lapse:()=>!alive('JAP')||!alive('USA')||atWar('JAP','USA')},
  run(){if(!jWarDays('CHI')||jWarDays('CHI')<0){notify('日美交涉','美國接受日本撤出南部印度支那的條件,禁運維持解除。');return}
    ask('USA','赫爾備忘錄','日本已經撤出南部印度支那。要進一步要求日本撤出中國(赫爾備忘錄)嗎?日本拒絕的話,禁運會恢復,戰爭的可能性很高。',[
      ['提出赫爾備忘錄',()=>ask('JAP','赫爾備忘錄','美國要求日本撤出中國(滿洲國除外)。接受就與中國停戰,佔領區歸還中國,國內(特別是陸軍)會強烈不滿;拒絕的話,石油禁運恢復。',[
        ['接受(撤出中國)',jHullAccept],['拒絕',jHullReject]],1,'USA')],
      ['接受現狀',()=>notify('日美交涉','美國接受日本撤出南部印度支那的條件,禁運維持解除。')]],0,'JAP')}});
// 桐工作:中國依戰況決定是否接受停戰(電腦:失去 35% 以上的勝利點,或穩定度低於 35% 才接受)
function jKiri(N){const C=N_('CHI');if(!C||!C.alive||!atWar('JAP','CHI'))return;
  const lost=C.vpOwn>0?C.vpLost/C.vpOwn:0,acc=lost>=.35||(C.stab!=null&&C.stab<.35);
  ask('CHI','桐工作',`日本透過香港的管道秘密提議停戰:中國承認滿洲國,雙方以目前的戰線停火,日本保有佔領區。(中國目前失去 ${Math.round(lost*100)}% 的勝利點)`,[
    ['接受停戰',()=>{jChinaPeace();S.fired.kiriOK=true;notify('桐工作','中華民國接受了日本的停戰條件,中日戰爭結束。')}],
    ['拒絕',()=>{S.fired.kiriFail=true;const J=N_('JAP');const s=J.spirits&&J.spirits.find(x=>x.id==='jap_condemn');addSpirit(J,'jap_condemn',365,Math.min(2,(s?s.lv:0)+1));if(s)s.until=S.day+365;
      notify('桐工作','中華民國拒絕了日本的停戰提議,消息走漏後各國譴責日本(「國際譴責」+1 級)。日本之後控制北平也可以扶植汪政權。')}]],acc?0:1,'JAP')}
