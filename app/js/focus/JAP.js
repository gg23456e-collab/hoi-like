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
  jap_steel:{n:'鋼鐵統制',d:'鋼鐵的生產與分配由政府統制。',m:{add_steel:6}},
  jap_synoil:{n:'人造石油',d:'以煤炭液化生產燃料。',m:{add_oil:4}},
  jap_ships:{n:'計畫造船',d:'造船業依計畫擴充產能。',m:{shipOut:.1}},
  jap_oilres:{n:'石油儲備',d:'禁運前囤積的石油。每天只補當天的缺口,用完就沒了。剩多少、還能撐幾天寫在貿易頁。',m:{}},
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
Object.assign(SPIRITS,{
  jap_seisan:{n:'生產力擴充',d:'擴充基礎工業,減少對進口原料的依賴。',m:{resPen:.1}},
  jap_manshu2:{n:'專心經營滿洲',d:'滿洲的礦場與油頁岩廠全力生產。',m:{add_steel:4,add_oil:2}},
  jap_senji:{n:'戰時體制',d:'民生物資讓位給軍需。',m:{consumer:-.05}},
  jap_para:{n:'挺進部隊',d:'空降部隊的訓練與降落更熟練。',m:{paraOrg:1}},
  jap_yamato:{n:'大和級戰艦',d:'世界上最大的戰艦,但占用大量造船產能。',m:{nav:.1,shipOut:-.1}},
  jap_kido:{n:'機動部隊',d:'航艦集中運用。',m:{navb:.05}},
});
START_SPIRITS.JAP=['jap_rivalry','jap_import'];

// ---------- 條件 ----------
const J_ANTI_OK={f:()=>alive('GER')&&!(N_('GER').focus&&N_('GER').focus.done.includes('ger_china')),t:'德國存在,且沒有走「親華路線」'};
const J_CHI_WAR=CND.atWarWith('CHI');
// 盧溝橋選過「就地解決」、之後一直沒有和中國開戰:回傳上一次把衝突壓下來的日子,否則 null(舊存檔也適用)
const jCalm=()=>{if(!S.fired||!S.fired.marco||!(S.firedD&&S.firedD.marco>=0)||S.warStart&&S.warStart['CHI-JAP']!=null||!alive('JAP')||!alive('CHI')||atWar('JAP','CHI')||allied('JAP','CHI'))return null;return S.jcD!=null?S.jcD:S.firedD.marco};
/* 另一條路(0.54.4):過了 1937/12/15(「北平的冬天」),從沒和中國開戰、也沒做「華北分離工作」。華北沒起過衝突,所以 jCalmDay 和北平的信都不適用 */
const jQuiet=()=>S.day>=dayOf(1937,12,15)&&!(S.warStart&&S.warStart['CHI-JAP']!=null)&&alive('JAP')&&alive('CHI')&&!atWar('JAP','CHI')&&!allied('JAP','CHI')&&!jFocusDone('jap_huabei');
const J_CALM={f:()=>jCalm()!=null||jQuiet(),t:'沒和中國開戰,盧溝橋「就地解決」或 1937/12/15 後沒做「華北分離工作」'};
const jWarDays=t=>{const st=S.warStart[['JAP',t].sort().join('-')];return atWar('JAP',t)&&st!=null?S.day-st:-1};
// 日本(與盟友)佔領的中國各派省份
const jChinaOcc=()=>{let n=0;for(let i=0;i<NL;i++)if(CHN_SET.has(S.prov[i].o)&&!CHN_SET.has(S.prov[i].c)&&(S.prov[i].c==='JAP'||allied('JAP',S.prov[i].c)))n++;return n};
// 理由是缺石油,不是禁運本身:禁運、封鎖、油田被佔都算(石油供應不到需求的一半)
const J_EMB={f:N=>embargoed('USA','JAP')||!!(N&&N.oilAvg!=null&&N.oilAvg<.5),t:'遭到美國石油禁運,或石油供應長期不到需求的一半(約 3 個月平均)'};
/* 禁運後先談判:電腦在禁運滿 40 天後才開始準備對美開戰(史實 1941/8/1 禁運、10/18 東條組閣、12/7 開戰);玩家不受限。CAPT=oldjp 恢復 */
const J_TALK=40,jOld=()=>typeof window!=='undefined'&&window.CAPT==='oldjp';
const J_WARPREP={...J_EMB,f:N=>J_EMB.f(N)&&(!N||!N.ai||jOld()||!embargoed('USA','JAP')||S.embJ==null||S.day-S.embJ>=J_TALK)};
/* 南進:日本可能先被盟約拖進對美戰爭,這時「對美開戰準備」不跳過,完成後改問要不要進攻英國和荷蘭。CAPT=oldsouth 恢復 */
const jSouthT=()=>window.CAPT==='oldsouth'?[]:['ENG','NET'].filter(t=>alive(t)&&!atWar('JAP',t)&&!allied('JAP',t));
function jSouthAsk(){const l=jSouthT();if(!alive('JAP')||!atWar('JAP','USA')||!l.length)return;const n=l.map(nm).join('和');
  ask('JAP','南方作戰',`我國已經和美國交戰。要進攻${n}在東南亞的屬地,奪取南方的油田嗎?\n\n・發動攻擊:立刻向${n}宣戰。美國已有戒備,沒有奇襲效果。\n・不要:只和現在的敵人作戰。`+warWho('JAP',...jSouthT()),[['發動攻擊',()=>{for(const t of jSouthT())declareWar('JAP',t);log(`日本發動南方作戰,向${n}宣戰。`,'big')}],['不要',()=>{}]],0)}
const J_FRA_DOWN={f:()=>!alive('FRA')||alive('VIC'),t:'德國戰勝法國'};
const J_MOB={f:N=>CND.warMajor().f(N)||window.CAPT!=='oldmob'&&Object.values(S.nations).some(x=>x.major&&x.tag!==N.tag&&S.warStart[[x.tag,N.tag].sort().join('-')]!=null),t:'與大國交戰中,或已經和大國打過仗'},J_TAISEI={f:N=>jWarDays('CHI')>=1095||J_FRA_DOWN.f(N),t:'與中國交戰滿 3 年,或德國戰勝法國',v:()=>{const d=jWarDays('CHI');return d<0?'沒有與中國交戰':`與中國交戰 ${d} 天`}};
const jCtrl=city=>{const p=provByCity(city);return p>=0&&(S.prov[p].c==='JAP'||allied('JAP',S.prov[p].c))};
const J_SPHERE={f:N=>(atWar(N.tag,'USA')||atWar(N.tag,'ENG'))&&(jCtrl('新加坡')||jCtrl('馬尼拉')),t:'與美國或英國交戰中,且佔領新加坡或馬尼拉'};
const jNetCtrl=()=>{let n=0;for(let i=0;i<NL;i++)if(P[i].tag==='NET'&&P[i].lon>90&&(S.prov[i].c==='JAP'||allied('JAP',S.prov[i].c)))n++;return n};
const J_NANYO={f:()=>jNetCtrl()>=3,t:'控制荷屬東印度 3 個省份以上'};
const J_GER_WEST={f:()=>alive('GER')&&(atWar('GER','ENG')||atWar('GER','FRA')),t:'德國與英國或法國交戰中'};

// ---------- 特殊效果 ----------
// 朝鮮北部(接近滿洲)的日本省份建工廠
function japBuildKorea(N,k,n){const L=[];for(let i=0;i<NL;i++)if(S.prov[i].c===N.tag&&S.prov[i].o===N.tag&&P[i].lon<130&&P[i].lat>37)L.push(i);
  if(!L.length){FX.build(N,k,n);return}let j=0;for(let c=0;c<n;c++){const q=S.prov[L[j++%L.length]];if(q.civ+q.mil+q.dock>=q.sl)q.sl++;q[k]++}refreshAll()}
// 關東軍:部署在滿洲(滿洲國控制的最大城市);沒有就用一般部署地
function japKwantung(N,n){let p=-1,b=-1;for(let i=0;i<NL;i++)if(P[i].tag==='MAN'&&(S.prov[i].c==='MAN'||S.prov[i].c===N.tag)&&PV[i]>b){b=PV[i];p=i}
  if(p<0){FX.div(N,n);return}n=confFit(N,n);for(let i=0;i<n;i++)addUnit(N.tag,'inf',p,1,.8);rebuildIndex()}
// 華北邊境要塞:日本與滿洲國和中國各派接壤的省份
function japNorthForts(N){const ps=[];for(let i=0;i<NL;i++){const c=S.prov[i].c;if(c!==N.tag&&!(N_(c)&&N_(c).over===N.tag))continue;if(NB[i].some(x=>x<NL&&CHN_SET.has(S.prov[x].c)))ps.push(i)}focusFortsAt(N,ps,1,'華北邊境要塞')}/* 排工程;滿洲國的省份由滿洲國自己蓋 */
// 降低日本佔領區的抵抗
function japPacify(N,v){const R=resArr();for(let i=0;i<NL;i++)if(S.prov[i].c===N.tag&&occupiedForeign(i))R[i]=Math.max(0,R[i]-v)}
// 國策天數修正
const jFdm=(N,id,mul)=>{N.fdm=N.fdm||{};N.fdm[id]=+((N.fdm[id]||1)*mul).toFixed(3)};

// ---------- 國策 ----------
const JLH=(id,d)=>['spiritLv',id,d];
const J_MAINS=['jap_army','jap_navy','jap_air'];
FOCUS2.JAP=()=>[
  // 政治
  {id:'jap_kokutai',n:'國體明徵',branch:'pol',tier:'s',x:0,y:0,ai:1,d:'強調天皇統治的國體,壓制自由主義的學說。',fx:[['ws',.05],['pp',50]]},
  {id:'jap_tosei',n:'統制派主導',branch:'pol',tier:'m',x:0,y:1,req:['jap_kokutai'],excl:['jap_kodo'],ai:3,d:'二二六事件後,主張總體戰體制的統制派掌握陸軍。',fx:[['stab',.05],['fn','「國家總動員法」「戰時體制」國策天數 −25%',N=>{jFdm(N,'jap_mob',.75);jFdm(N,'jap_senji',.75)}]]},
  {id:'jap_kodo',n:'皇道派',branch:'pol',tier:'m',x:1,y:1,req:['jap_kokutai'],excl:['jap_tosei'],hist:false,d:'主張以精神與天皇親政改造國家,視蘇聯為頭號敵人。',
    fx:[['ws',.1],['stab',-.05],['fn','「北進」國策天數 −25%',N=>jFdm(N,'jap_north',.75)]]},
  {id:'jap_mob',n:'國家總動員法',branch:'pol',tier:'m',x:0,y:2,reqAny:['jap_tosei','jap_kodo'],avail:J_MOB,ai:9,d:'政府可以不經議會調度人力與物資。',fx:[['ws',.1],['spirit','jap_mob'],['decision','jap_seishin','解鎖決議「國民精神總動員運動」:「國際譴責」−1 級(有「國際譴責」時才能用)']]},
  {id:'jap_ighq',n:'大本營統合',branch:'pol',tier:'l',x:0,y:3,req:['jap_mob'],ai:14,d:'陸海軍在大本營之下協調作戰與資源分配。',fx:[JLH('jap_rivalry',-.5)]},
  {id:'jap_taisei',n:'大政翼贊會',branch:'pol',tier:'m',x:1,y:3,req:['jap_mob'],avail:J_TAISEI,ai:16,d:'解散政黨,建立舉國一致的新體制。',fx:[['stab',.1],['spirit','jap_taisei']]},
  {id:'jap_tojo',n:'東條內閣',branch:'pol',tier:'s',x:1,y:4,req:['jap_taisei'],avail:J_WARPREP,ai:19,d:'陸軍大臣東條英機組閣,準備對美開戰。',
    fx:[['ws',.15],['fn','「對美開戰準備」天數 −50%',N=>jFdm(N,'jap_usawar',.5)],['event','tojo','事件:東條英機出任首相']]},
  {id:'jap_wang',n:'扶植汪政權',branch:'pol',tier:'m',x:2,y:0,avail:CND.controls('南京'),ai:11,d:'拉攏汪精衛,在南京另立政府。',
    fx:[['decision','jap_wang_gov','解鎖決議「建立南京國民政府」']]},
  {id:'jap_sphere',n:'大東亞共榮圈',branch:'pol',tier:'l',x:2,y:1,avail:J_SPHERE,ai:22,d:'以「解放亞洲」為號召,建立日本主導的經濟圈。',
    fx:[['fn','日本佔領區的抵抗 −25%',N=>japPacify(N,.25)],['pp',100]]},
  // 工業
  {id:'jap_seisan',n:'生產力擴充計畫',branch:'ind',tier:'m',x:4,y:0,ai:2,d:'以五年為期擴充基礎工業。',fx:[['build','civ',2],['spirit','jap_seisan']]},
  {id:'jap_nanyo',n:'南洋資源開發',branch:'ind',tier:'l',x:3,y:0,avail:J_NANYO,ai:20,d:'開發南洋的油田與橡膠園。',fx:[['spirit','jap_nanyo'],JLH('jap_import',-.5)]},
  {id:'jap_manshu',n:'滿洲產業開發',branch:'ind',tier:'m',x:3,y:1,req:['jap_seisan'],ai:4,d:'開發滿洲與朝鮮北部的煤、鐵與重工業。',
    fx:[['fn','朝鮮北部(接近滿洲)民用工廠 +2、軍工廠 +1',N=>{japBuildKorea(N,'civ',2);japBuildKorea(N,'mil',1)}],JLH('jap_import',-.5)]},
  {id:'jap_zaibatsu',n:'財閥協力',branch:'ind',tier:'m',x:5,y:1,req:['jap_seisan'],ai:6,d:'財閥配合國家的產業政策。',fx:[['build','civ',2],['spirit','jap_zaibatsu']]},
  {id:'jap_synoil',n:'人造石油',branch:'ind',tier:'m',x:3,y:2,req:['jap_manshu'],ai:10,d:'以撫順的煤炭液化生產燃料。',fx:[['tech','synth'],['spirit','jap_synoil']]},
  {id:'jap_steel',n:'鋼鐵統制',branch:'ind',tier:'m',x:4,y:2,req:['jap_zaibatsu'],ai:12,d:'統一鋼鐵的生產與分配。',fx:[['spirit','jap_steel']]},
  {id:'jap_senji',n:'戰時體制',branch:'ind',tier:'l',x:5,y:2,req:['jap_zaibatsu'],avail:CND.warMajor(),ai:8,d:'民用工業轉為軍需生產。',fx:[['build','mil',3],['ws',.05],['spirit','jap_senji']]},
  {id:'jap_ships',n:'計畫造船',branch:'ind',tier:'m',x:6,y:2,req:['jap_zaibatsu'],ai:13,d:'依計畫擴充造船產能。',fx:[['build','dock',2],['spirit','jap_ships']]},
  {id:'jap_oilres',n:'石油儲備',branch:'ind',tier:'s',x:3,y:3,req:['jap_synoil'],avail:{f:()=>alive('USA')&&!embargoed('USA','JAP'),t:'美國存在,且還沒有對日本禁運'},ai:15,d:'在禁運之前囤積石油。',
    fx:[['fn','遭到石油禁運時,動用「石油儲備」:一共 2920,每天只補石油的缺口(每天缺 8 可以撐一年)',N=>{N.oilRes=1}]]},
  // 軍事:先選主力
  {id:'jap_army',n:'陸軍優先',branch:'mil',tier:'s',x:7,y:0,excl:['jap_navy','jap_air'],hist:false,d:'陸軍主導國家的戰略。海軍對此不滿。',
    fx:[['spirit','jap_army_first'],['main','army'],['fn','「陸海軍對立」暫時加重 20%(180 天內消退)',N=>bumpSpirit(N,'jap_rivalry',.2,180)]]},
  {id:'jap_navy',n:'海軍優先',branch:'mil',tier:'s',x:8,y:0,excl:['jap_army','jap_air'],ai:5,d:'海軍主導國家的戰略。陸軍對此不滿。',
    fx:[['spirit','jap_navy_first'],['main','navy'],['fn','「陸海軍對立」暫時加重 20%(180 天內消退)',N=>bumpSpirit(N,'jap_rivalry',.2,180)]]},
  {id:'jap_air',n:'航空優先',branch:'mil',tier:'s',x:9,y:0,excl:['jap_army','jap_navy'],hist:false,d:'陸海軍都以航空兵力為優先。',fx:[['spirit','jap_air_first'],['main','air']]},
  {id:'jap_kanto',n:'關東軍增強',branch:'mil',line:'army',tier:'m',x:7,y:1,reqAny:J_MAINS,ai:7,d:'增派部隊到滿洲。',fx:[['fn','步兵師 +4(部署在滿洲國的最大城市;滿洲全部失守時改在首都)',N=>japKwantung(N,4)]]},
  {id:'jap_para',n:'挺進部隊',branch:'mil',line:'army',tier:'m',x:7,y:2,req:['jap_kanto'],ai:21,d:'組建空降部隊。',fx:[['tech','para1'],['div',2],['spirit','jap_para']]},
  {id:'jap_yamato',n:'大和級戰艦',branch:'mil',line:'navy',tier:'l',x:8,y:1,reqAny:J_MAINS,ai:17,d:'建造世界上最大的戰艦。',fx:[['ships',{bb:2}],['tech','bb2'],['spirit','jap_yamato']]},
  {id:'jap_kido',n:'機動部隊',branch:'mil',line:'navy',tier:'m',x:8,y:2,reqAny:J_MAINS,ai:12,d:'把航空母艦集中成一支打擊艦隊。',fx:[['ships',{cv:2}],['rboost','nav',.5],['spirit','jap_kido']]},
  {id:'jap_zero',n:'零式艦上戰鬥機',branch:'mil',line:'air',tier:'m',x:9,y:1,reqAny:J_MAINS,ai:18,d:'航程與運動性都極為出色的艦載戰鬥機。',fx:[['stock','ftr',120],['tech','ftr2'],['spirit','jap_aces']]},
  {id:'jap_navair',n:'海軍航空隊',branch:'mil',line:'air',tier:'m',x:9,y:2,reqAny:['jap_zero','jap_kido'],ai:23,d:'以陸基與艦載航空兵力打擊敵方艦隊。',fx:[['stock','nav',80],['spirit','jap_navair']]},
  // 外交與戰略
  {id:'jap_huabei',n:'華北分離工作',branch:'dip',tier:'m',x:12,y:0,ai:1.5,d:'在華北扶植親日的地方政權,擴大日本的勢力範圍。',
    fx:[['claim','CHI'],['fn','與中國接壤的日本、滿洲國省份排 1 級要塞工程(排在建造佇列最前面,可以自己往後調;建造速度 +100%;滿洲國的由滿洲國自己蓋)',japNorthForts],['fn','之後會觸發「盧溝橋事變」(最早 1937 年 7 月 7 日)',()=>{}]]},
  {id:'jap_nonexp',n:'不擴大方針',branch:'dip',tier:'s',x:14,y:0,avail:J_CALM,hist:false,d:'石原莞爾主張不把衝突擴大,先把國力養起來。',
    fx:[['pp',50],['ws',-.05],['fn','之後壓下華北衝突的政治點數減半',()=>{}]]},
  {id:'jap_chitrade',n:'日中通商',branch:'dip',tier:'m',x:14,y:1,req:['jap_nonexp'],avail:J_CALM,hist:false,d:'重訂關稅與航運協定,讓商船取代軍艦。',
    fx:[['build','civ',2],['fn','中華民國民用工廠 +1',()=>{const C=N_('CHI');if(C&&C.alive)FX.build(C,'civ',1)}],['fn','放棄對中國的戰爭藉口;華北不再發生衝突。之後若對中國宣戰,穩定度 −10%',N=>{if(N.justDone&&N.justDone.tgt==='CHI')N.justDone=null}]]},
  {id:'jap_manshu2',n:'專心經營滿洲',branch:'dip',tier:'m',x:14,y:2,req:['jap_chitrade'],avail:J_CALM,hist:false,d:'把預算留給礦場與鐵路。陸軍裡有人不高興。',
    fx:[['build','civ',2],['spirit','jap_manshu2'],['stab',-.05]]},
  {id:'jap_anticom',n:'防共協定',branch:'dip',tier:'s',x:10.5,y:0,bypass:{f:()=>!!S.fired.anticomOK,t:'已與德國簽訂防共協定'},ai:6.5,d:'與德國共同對抗共產國際。',
    fx:[['event','anticom','事件:向德國提議防共協定(德國決定;接受後德國顧問團撤出中國,回覆後會跳出通知)'],['decision','jap_border','解鎖決議「張鼓峰試探」(結果影響「北進」的天數)']]},
  {id:'jap_north',n:'北進',branch:'dip',tier:'l',x:10,y:1,req:['jap_anticom'],excl:['jap_south'],hist:false,d:'向西伯利亞擴張,奪取蘇聯遠東的資源。',
    fx:[['claim','SOV'],['spirit','jap_north']]},
  {id:'jap_tri',n:'三國同盟',branch:'dip',tier:'m',x:11,y:1,req:['jap_anticom'],avail:{f:()=>J_GER_WEST.f()&&!atWar('JAP','GER'),t:J_GER_WEST.t+',而且沒有和日本交戰'},bypass:{f:()=>allied('JAP','GER'),t:'已經和德國同一陣營'},ai:16.5,d:'與德國、義大利結成軍事同盟。',
    fx:[['fn','請求加入德國的陣營(由陣營領袖決定)',N=>{const G=N_('GER');if(G&&G.fac&&!atWar(N.tag,'GER'))joinAsk(N.tag,G.fac)}]]},
  {id:'jap_south',n:'南進',branch:'dip',tier:'l',x:12,y:1,req:['jap_huabei'],excl:['jap_north'],ai:9.5,d:'向東南亞擴張,奪取石油與橡膠。',
    fx:[['spirit','jap_south'],['fn','解鎖決議「進駐北部印度支那」與「進駐南部印度支那」',N=>{for(const id of['jap_indo_n','jap_indo_s'])EFX.decision.run(N,id)}]]},
  {id:'jap_nap',n:'日蘇中立條約',branch:'dip',tier:'s',x:11.5,y:2,req:['jap_south'],avail:{f:N=>alive('SOV')&&!atWar(N.tag,'SOV')&&(!N.ai||S.day>=dayOf(1941,1,1)),t:'蘇聯存在,且沒有與日本交戰'},bypass:{f:()=>hasNap('JAP','SOV'),t:'已經和蘇聯有互不侵犯條約'},ai:11.5,/* 電腦照史實 1941 年以後才簽 */d:'穩住北方,專心南進。',
    fx:[['fn','與蘇聯簽訂互不侵犯條約(5 年;電腦不會主動破壞,滿洲的駐軍可以抽調)',N=>{const go=()=>{addNap(N.tag,'SOV',1825);log('日本與蘇聯簽訂中立條約。','big')};if(S.player!=='SOV')return go();
        ask('SOV','日蘇中立條約',`日本提議簽訂中立條約,為期 5 年。\n\n・簽字:期間日本的電腦不會主動攻擊我國;盟友和日本開戰時,我國不會自動參戰;我國對日本宣戰會撕毀條約。${S.sovAid>0?`\n・簽字後,我國會停止援助中國(現在是 ${S.sovAid} 座軍工廠)。`:''}\n・拒絕:兩國關係照舊,日本可能把更多部隊留在滿洲。`,[['簽字',()=>{if(alive('JAP')&&alive('SOV')&&!atWar('JAP','SOV'))go()}],['拒絕',()=>log('蘇聯拒絕了日本的中立條約提議。','big')]],0)}]]},
  {id:'jap_usawar',n:'對美開戰準備',branch:'dip',bypass:{f:()=>atWar('JAP','USA')&&!jSouthT().length,t:'已經和美國交戰,也沒有還沒開戰的英國或荷蘭可以進攻'},tier:'l',x:12.5,y:2,req:['jap_south'],avail:J_WARPREP,ai:19.5,d:'石油耗盡之前,奪取南方的資源。',
    fx:[['event','pearl','觸發「偷襲珍珠港」事件(完成「機動部隊」才能重創美國艦隊)'],['fn','已經和美國交戰時:沒有奇襲,改為決定要不要進攻英國和荷蘭的屬地',()=>jSouthAsk()]]},
];

// ---------- 決議 ----------
Object.assign(DECISIONS,{
  jap_wang_gov:{n:'建立南京國民政府',d:'由汪精衛在南京成立政府,協助日本治理佔領區。',cat:'pol',cost:75,once:true,
    vis:CND.alive('CHI'),avail:CND.controls('南京'),
    fx:[['fn','日本佔領區的抵抗 −20%',N=>japPacify(N,.2)],['fn','中華民國獲得精神「汪精衛政權」(抗戰意志 −10:投降門檻 −10)',()=>{const C=N_('CHI');if(C&&C.alive)addSpirit(C,'chi_wang')}]],ai:()=>true},
  jap_indo_n:{n:'進駐北部印度支那',d:'要求維琪法國允許日軍進駐,切斷滇越鐵路。',cat:'dip',cost:50,once:true,
    vis:CND.alive('VIC'),avail:CND.alive('VIC'),
    fx:[['event','indo1','事件:維琪法國決定是否接受']],ai:()=>true},
  jap_indo_s:{n:'進駐南部印度支那',d:'取得進攻東南亞的跳板。賣石油給我國的國家會更不滿。',cat:'dip',cost:50,once:true,
    vis:CND.alive('VIC'),avail:CND.all(CND.alive('VIC'),{f:()=>!!S.fired.indoN,t:'已進駐北部印度支那'}),
    fx:[['event','indo2','事件:維琪法國決定是否接受。各國對我國的不滿增加']],ai:()=>S.day>=(jOld()?dayOf(1941,6,1):dayOf(1941,7,20))},/* 電腦照史實 1941 年 7 月下旬才南進;玩家不受限制 */
  jap_seishin:{n:'國民精神總動員運動',d:'以「舉國一致、盡忠報國、堅忍持久」為口號,動員國民對抗國際的譴責與經濟壓力。「國際譴責」−1 級,戰爭支持 +3%。',cat:'pol',cost:50,once:true,
    avail:{f:N=>hasSpirit(N,'jap_condemn'),t:'受到「國際譴責」'},
    fx:[['fn','「國際譴責」−1 級',N=>{const s=N.spirits.find(x=>x.id==='jap_condemn');if(s)setSpiritLv(N,'jap_condemn',(s.lv==null?1:s.lv)-1)}],['ws',.03]],ai:()=>true},
  jap_border:{n:'張鼓峰試探',d:'在蘇聯邊境發動有限的衝突,試探紅軍的實力。',cat:'war',cost:50,once:true,
    vis:CND.all(CND.alive('SOV'),CND.not(CND.focus('jap_north','北進')),CND.not(CND.focus('jap_south','南進'))),avail:CND.all(CND.alive('SOV'),CND.not(CND.atWarWith('SOV'))),
    fx:[['event','nomonhan','事件:諾門罕事件(結果依雙方在邊境的兵力而定)']]},
});

// ---------- 事件 ----------
/* 就地解決之後:每過一年華北再出一次事,最多 3 次。和大國交戰時不發生,「日中通商」完成後不再發生 */
const JC_PP=[50,75,100],JC_DAYS=365;
function jCalmDay(){if(!S.exp)return;const d=jCalm();if(d==null)return;const J=N_('JAP'),n=S.jcN||0;if(n>=JC_PP.length||S.day-d<JC_DAYS||J.over||J.war.some(e=>N_(e)&&N_(e).major)||jFocusDone('jap_chitrade'))return;
  S.jcD=S.day;S.jcN=n+1;const c=Math.round(JC_PP[n]*(jFocusDone('jap_nonexp')?.5:1)),me=S.player==='JAP'||S.player==='CHI';
  const ok=()=>{if((J.pp||0)>=c){J.pp-=c;FX.stab(J,-.03)}else FX.stab(J,-.08);const m='華北又起衝突,日本再次壓了下來,沒有開戰。';log(m,me?'big':'');if(me&&typeof chron==='function')chron(m,'dip')};
  ask('JAP','華北又起衝突',`關東軍的部隊又在華北和中國軍隊交火,前線要求增援。這是就地解決之後的第 ${n+1} 次(最多 ${JC_PP.length} 次)。\n\n壓下來:${(J.pp||0)>=c?`政治點數 −${c}、穩定度 −3%`:`政治點數不夠(要 ${c}),改成穩定度 −8%`}。\n開戰:對中國全面宣戰。`,[['全面侵華',()=>declareWar('JAP','CHI',{call:true})],['壓下來',ok]],0,'CHI')}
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
    const go=()=>{cede(l,'JAP');S.fired.indoS=true;S.wt+=5;log('日軍進駐南部法屬印度支那。','big')};
    if(!l.length){S.fired.indoS=true;return}
    ask('VIC','日本的要求','日本要求進駐南部印度支那。',[['接受',go],['拒絕',()=>{S.fired.indoS=true;declareWar('JAP','VIC')}]],0,'JAP')}},
  // 石油禁運:日本進駐南部印度支那;或與中國交戰滿 4 年且佔領 25 省以上(史實 1941/8,盧溝橋事變後約 4 年)。由美國決定
  embargo:{early:[1937,1,1],trig:()=>!!S.fired.indoS||(jWarDays('CHI')>=1460&&jChinaOcc()>=25),lapse:()=>!alive('JAP')||!alive('USA'),run(){
    ask('USA','對日石油禁運','日本在中國與東南亞的擴張威脅到美國的利益。要凍結日本資產並實施石油禁運嗎?(英國、荷蘭會跟進)',[
      ['實施禁運',()=>{S.embJ=S.day;S.embargo=S.embargo||{};for(const t of['USA','ENG','NET'])if(alive(t)&&!allied(t,'JAP'))(S.embargo[t]=S.embargo[t]||[]).push('JAP');resTick();
        const J=N_('JAP');if(J&&J.oilRes){J.oilRes=0;oilGive(J,OIL.DAY*OIL.DAYS)}
        log('美國、英國與荷蘭宣布對日本實施石油禁運!',(S.player==='JAP'||S.player==='USA')?'big':'warn')}],
      ['繼續貿易',()=>{}]],0,'JAP')}},
  tojo:{byFocus:true,lapse:()=>!alive('JAP')},
  pearl:{byFocus:true,lapse:()=>!alive('JAP')||!alive('USA'),run(){
    ask('JAP','偷襲珍珠港','聯合艦隊已就位。要同時偷襲珍珠港並進攻英美荷在東南亞的屬地嗎?',[['發動攻擊',()=>{
      declareWar('JAP','USA');for(const t of['ENG','NET'])if(alive(t)&&!atWar('JAP',t))declareWar('JAP',t);
      const kido=jFocusDone('jap_kido');
      if(kido){const pz=provByCity('珍珠港');if(pz>=0)for(const f of S.fleets)if(f.tag==='USA'&&P[pz].s.includes(f.z)){const y=p2Has('JAP','JAP_yamamoto')?.1:0;/* 山本五十六:奇襲效果加強 */f.ships.bb=Math.floor(f.ships.bb*(.3-y));f.ships.cl=Math.floor(f.ships.cl*(.7-y));f.ships.dd=Math.floor(f.ships.dd*(.8-y))}}
      if(S.fac.AL&&!N_('USA').fac)joinFaction('USA','AL');
      if(alive('GER')&&!atWar('GER','USA')&&allied('GER','JAP'))ask('GER','對美宣戰','日本已經攻擊美國。德國要履行盟約對美國宣戰嗎?',[['宣戰',()=>{declareWar('GER','USA');axisUsaAsk()}],['不要',()=>{}]],0);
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
  for(const[u,route]of go){u.sea={dst,days,inv:true,danger:false,from:u.p,route,keepOrg:true};u.path=[];u.att=null;mvNote(u,'ev','第二次上海事變')}
  if(go.length&&typeof addSpirit==='function')addSpirit(J,'jap_navsup',120+days);
  return go.length}
EXP_EVENTS.push(
  {id:'shanghai',cond:()=>alive('JAP')&&alive('CHI')&&atWar('JAP','CHI'),run(){
    ask('JAP','第二次上海事變','上海的日本海軍陸戰隊與中國軍隊爆發衝突。要動員後備師團登陸上海,開闢第二戰場嗎?(新動員 6 個步兵師,扣人力與裝備;另派最多 4 個不在前線的師;由海軍護航。登陸後 120 天取得「日本海軍支援」:上海 300 公里內的沿海省份,日軍攻防 +20%、組織度損失 −25%)',[
      ['登陸上海',()=>{const n=jShanghaiLand();if(n)log(`第二次上海事變:日軍 ${n} 個師的登陸艦隊出發,前往${pname(provByCity('上海'))}一帶。抵達後才會登陸,守軍夠強時登陸會被擊退。`,'big');else log('第二次上海事變:日本沒有可以派出的部隊,登陸取消。','warn')}],
      ['就地解決',()=>{const m='上海的衝突就地解決,日本沒有派師團登陸。',me=S.player==='JAP'||S.player==='CHI';log(m,me?'big':'');if(me&&typeof chron==='function')chron(m,'dip')}]],0,'CHI')}},
  {id:'nomonhan',cond:()=>alive('JAP')&&alive('SOV')&&!atWar('JAP','SOV'),run(){const J=N_('JAP');
    const jp=jBorderPow('JAP',new Set(['SOV','MON']))+1,sp=jBorderPow('SOV',new Set(['JAP','MAN']))+jBorderPow('MON',new Set(['JAP','MAN']))+1;
    if(jp>sp*1.2){jFdm(J,'jap_north',.75);FX.ws(J,.05);notify('諾門罕事件',`日軍在滿蒙邊境的衝突中佔了上風(邊境兵力 ${jp.toFixed(0)} 對 ${sp.toFixed(0)})。「北進」國策天數 −25%、日本戰爭支持 +5%。`)}
    else{S.fired.nomonSov=true;jFdm(J,'jap_north',1.5);FX.stab(J,-.05);addSpirit(J,'jap_nomon',365);notify('諾門罕事件',`紅軍在滿蒙邊境重創日軍(邊境兵力 ${jp.toFixed(0)} 對 ${sp.toFixed(0)})。「北進」國策天數 +50%、日本穩定度 −5%,一年內攻擊 −5%。`)}}},
);

// ================= 中後期國策(設計稿:docs/日本中後期國策大綱.md) =================
Object.assign(SPIRITS,{
  jl_escort:{n:'海上護衛總司令部',d:'統一指揮商船護航。',m:{raidDef:.25}},
  jl_gakuto:{n:'學徒出陣',d:'大學生停止緩召,投入戰場。',m:{mpm:.1,res:-.1}},
  jl_selfsup:{n:'以戰養戰',d:'就地徵收佔領區的物資,部隊在當地取得補給。',m:{supStepChi:2},occA:{tags:['CHI','GXC','SHX','YUN','XSM','SIK','TIB','PRC','CCP','MEN'],out:.3,res:.3},txt:'佔領的中國省份:產出 +30%,抵抗 +30%;在中國境內的部隊補給距離少算 2 格'},
  jl_chq:{n:'重慶轟炸',d:'轟炸中國的臨時首都。',m:{bombCap:.4}},
  jl_block:{n:'封鎖中國沿海',d:'封鎖中國的港口與海上補給線。',m:{},eco:{tags:['CHI'],lend:2},txt:'和日本交戰時,中國的外援軍工 −2(海上援助被切斷)'},
  jl_ichigo:{n:'一號作戰',d:'打通從華北到法屬印度支那的大陸交通線。',m:{atkChina:.15}},
  jl_rail:{n:'大陸鐵道網',d:'鐵道部隊快速修復中國佔領區的鐵路。',m:{hubChi:.5}},
  jl_south:{n:'南方作戰',d:'對東南亞發動登陸作戰。',m:{invAtk:.15}},
  jl_oil:{n:'南方油田復舊',d:'修復巨港、巴里巴板、打拉根的油田(依控制的數量)。',m:{add_oil:12}},
  jl_1af:{n:'第一航空艦隊',d:'六艘航艦集中編成第一航空艦隊。',m:{navb:.1}},
  jl_zengen:{n:'漸減邀擊作戰',d:'以艦隊決戰為重,輕視護航。',m:{nav:.1,convoy:.1}},
  jl_southhq:{n:'南方軍總司令部',d:'南方軍統一指揮東南亞作戰;關東軍的精銳一再被抽調南下。',m:{gSouth:.1,gManDef:-.05}},
  jl_gea:{n:'大東亞會議',d:'召集佔領區的政權在東京開會。',m:{ws:.05}},
  jl_shiden:{n:'紫電改與疾風',d:'新一代戰鬥機,性能好,但工業能力不足,很難量產。',m:{air:.15,ftrCost:.15}},
  jl_zone:{n:'絕對國防圈',d:'劃定必須死守的島嶼防衛圈,敵人只能從海上來。',m:{invDef:.3}},
  jl_tokko:{n:'特別攻擊隊',d:'以自殺攻擊對付敵艦;飛行員越來越少。',m:{navb:.3,air:-.1}},
  jl_giyu:{n:'國民義勇隊',d:'動員民眾組成義勇戰鬥隊,工廠的人手變少(每次動員都疊加)。',m:{milOut:-.05}},
  jl_under:{n:'地下工廠',d:'把工廠搬進山洞與地下。',m:{bombRed:.4}},
  jl_homeair:{n:'本土防空',d:'戰鬥機調回本土,專門攔截來襲的轟炸機。',m:{bmbInt:.6}},
  jl_gyokusai:{n:'一億玉碎',d:'「一億國民總玉碎」。',m:{allDef:.1,ws:.1}},
});
const JL_OILC=['巨港','巴里巴板','打拉根'];
const JL_OWN=c=>({f:N=>{const p=provByCity(c);return p>=0&&S.prov[p].c===N.tag},t:`控制${c}`});
const JL_LONG=CND.any(CND.stalemate(),CND.all(L_WAR('CHI',1095),{f:()=>alive('CHI')&&!(N_('CHI').capSI),t:'中國還沒投降',off:()=>'中國已經投降'}));
const JL_SOUTH=CND.any(CND.warGood(),CND.controls('新加坡'));
const JL_HOME=CND.any(CND.homeDanger(),L_ENEMY_CTRL('塞班'));
// 東南亞:原主不是日本、中國,北緯 23 度以南、東經 90~170 度
const jlSEA=i=>{const p=P[i];return p.tag!=='JAP'&&p.tag!=='CHI'&&p.lat<23&&p.lat>-15&&p.lon>=90&&p.lon<=170};
function jlPeace(N){log('終戰工作:日本政府向美國、英國提出停戰。','big');
  lateArmistice(N,{to:['USA','ENG'],title:'日本的停戰提議',why:'日本政府提議停戰:日軍撤出東南亞的佔領區(原主國還在就歸還,否則復國),雙方停止作戰。日本與中國、蘇聯的戰爭會繼續。',inReg:jlSEA,keep:['CHI','SOV']})}
LATE_MONTHLY.push(()=>{const N=N_('JAP');if(N&&N.alive&&N.focus&&N.focus.done.includes('jl_oil'))lateCtrlSpirit(N,'jl_oil',JL_OILC,'油田失守')});
/* 從來沒有和中國、美國、英國打過仗的日本:入口國策不叫「大東亞戰爭」(效果、條件都一樣) */
const jlGea=()=>!S||!S.warStart||['CHI-JAP','ENG-JAP','JAP-USA'].some(k=>S.warStart[k]!=null);
{const o=FOCUS2SIG.JAP;FOCUS2SIG.JAP=()=>(o?o():'')+(jlGea()?'':'peace')}
{const base=FOCUS2.JAP;FOCUS2.JAP=()=>base().concat(lateTree({y0:6,
  entry:{id:'jl_war',n:jlGea()?'大東亞戰爭':'國策再檢討',branch:'pol',tier:'s',avail:CND.any(L_WAR('CHI',1095),CND.atWarWith('USA'),CND.atWarWith('ENG'),L_YEAR(1942)),d:jlGea()?'把中日戰爭與對英美的戰爭合稱「大東亞戰爭」。之後依戰況開放三條路線。':'大本營與政府重新檢討今後的國策。之後依局勢開放三條路線。',fx:[['pp',25]]},
  shared:[
    {id:'jl_escort',n:'海上護衛總司令部',branch:'mil',line:'navy',tier:'m',avail:CND.any(CND.atWarWith('USA'),CND.atWarWith('ENG')),d:'成立海上護衛總司令部。',fx:[['spirit','jl_escort']]},
    {id:'jl_gakuto',n:'學徒出陣',branch:'pol',tier:'m',avail:CND.warMajor(365),d:'大學生停止緩召入伍。',fx:[['spirit','jl_gakuto']]},
    {id:'jl_unify',n:'陸海軍航空統合',branch:'mil',line:'air',tier:'l',avail:CND.focus('jap_ighq','大本營統合'),d:'陸海軍的航空兵力統一運用。',fx:[['unspirit','jap_rivalry']]},
  ],
  routes:[
    {n:'持久戰',cond:JL_LONG,items:[
      {id:'jl_selfsup',n:'以戰養戰',branch:'ind',tier:'m',d:'就地徵收佔領區的物資。',fx:[['spirit','jl_selfsup']]},
      {id:'jl_chqpeace',n:'對重慶和平工作',branch:'dip',tier:'m',avail:CND.atWarWith('CHI'),d:'祕密接觸重慶政府(桐工作)。',fx:[['stab',.05],['decision','jl_chqtalk','解鎖決議「向重慶提出和談」(到總覽的「決議」區塊使用):日本保留滿洲與黃河以北(北緯 35 度以北)的佔領區,黃河以南的佔領區歸還中國,日中停戰。中國決定接受或拒絕,回覆後會跳出通知']]},
      {id:'jl_pacify',n:'治安肅正作戰',branch:'mil',line:'army',tier:'m',d:'掃蕩佔領區的游擊隊。',fx:[['fn','日本佔領區的抵抗 −20%',N=>japPacify(N,.2)],['stab',-.03]]},
      {id:'jl_huabei',n:'華北治安軍',branch:'mil',line:'army',tier:'m',d:'在華北編成治安部隊。',fx:[['ldiv','gar','華北治安軍','北平']]},
      {id:'jl_chq',n:'重慶轟炸',branch:'mil',line:'air',tier:'m',avail:CND.atWarWith('CHI'),d:'轟炸中國的臨時首都。',fx:[['spirit','jl_chq']]},
      {id:'jl_block',n:'封鎖中國沿海',branch:'mil',line:'navy',tier:'m',avail:CND.atWarWith('CHI'),d:'封鎖中國的港口。',fx:[['spirit','jl_block']]},
      {id:'jl_ichigo',n:'一號作戰',branch:'mil',line:'army',tier:'l',avail:L_WAR('CHI',1825),d:'打通大陸交通線,摧毀美軍在中國的機場。',fx:[['spirit','jl_ichigo',180]]},
      {id:'jl_rail',n:'大陸鐵道網',branch:'ind',tier:'m',d:'修復並連接佔領區的鐵路。',fx:[['spirit','jl_rail']]},
    ]},
    {n:'南方作戰',cond:JL_SOUTH,items:[
      {id:'jl_south',n:'南方作戰',branch:'mil',line:'navy',tier:'l',d:'對東南亞發動登陸作戰。',fx:[['spirit','jl_south',180]]},
      {id:'jl_oil',n:'南方油田復舊',branch:'ind',tier:'m',avail:L_CTRL_ANY(...JL_OILC),d:'修復被破壞的油田。',now:N=>lateCtrlNow(N,JL_OILC,4),fx:[['fn','我方(含盟友)每控制巨港、巴里巴板、打拉根其中 1 處,石油 +4(最多 +12;每月依控制數量調整,油田被奪回就減少)',N=>lateCtrlSpirit(N,'jl_oil',JL_OILC)]]},
      {id:'jl_1af',n:'第一航空艦隊',branch:'mil',line:'navy',tier:'m',avail:CND.focus('jap_kido','機動部隊'),d:'航艦集中編成第一航空艦隊。',fx:[['spirit','jl_1af']]},
      {id:'jl_zengen',n:'漸減邀擊作戰',branch:'mil',line:'navy',tier:'m',d:'以潛艇與航空兵削弱來犯的美國艦隊,再以主力決戰。',fx:[['spirit','jl_zengen']]},
      {id:'jl_southhq',n:'南方軍總司令部',branch:'mil',line:'army',tier:'m',d:'統一指揮東南亞的陸軍。',fx:[['spirit','jl_southhq']]},
      {id:'jl_ina',n:'印度國民軍',branch:'dip',tier:'s',avail:JL_OWN('仰光'),d:'鮑斯在新加坡組織印度國民軍。',fx:[['ldiv','inf','印度國民軍','仰光']]},
      {id:'jl_gea',n:'大東亞會議',branch:'dip',tier:'m',avail:CND.all(CND.focus('jap_sphere','大東亞共榮圈'),L_YEAR(1943)),d:'召集佔領區的政權在東京開會。',fx:[['fn','日本佔領區的抵抗 −15%',N=>japPacify(N,.15)],['spirit','jl_gea']]},
      {id:'jl_shiden',n:'紫電改與疾風',branch:'mil',line:'air',tier:'m',avail:L_YEAR(1943),d:'新一代戰鬥機,抵銷熟練飛行員耗盡的影響。',fx:[['spirit','jl_shiden']]},
    ]},
    {n:'本土決戰',cond:JL_HOME,items:[
      {id:'jl_zone',n:'絕對國防圈',branch:'mil',line:'army',tier:'l',d:'劃定必須死守的防衛圈。',fx:[['spirit','jl_zone'],['lfort',['塞班','帕勞','那霸','拉包爾'],2]]},
      {id:'jl_tokko',n:'特別攻擊隊',branch:'mil',line:'air',tier:'m',d:'以自殺攻擊對付敵艦。',fx:[['spirit','jl_tokko']]},
      {id:'jl_homearmy',n:'本土防衛總軍',branch:'mil',line:'army',tier:'m',d:'編成本土決戰的兵力。',fx:[['ldiv','inf','本土防衛總軍','東京']]},
      {id:'jl_giyu',n:'國民義勇隊',branch:'pol',tier:'s',d:'動員民眾組成義勇戰鬥隊。',fx:[['decision','jl_giyu','解鎖決議「國民義勇戰鬥隊」(到總覽的「決議」區塊使用):在本土組建步兵師,照常扣裝備與人力;每次使用軍工產出 −5%']]},
      {id:'jl_under',n:'地下工廠',branch:'ind',tier:'m',d:'把工廠搬進山洞與地下。',fx:[['spirit','jl_under']]},
      {id:'jl_homeair',n:'本土防空',branch:'mil',line:'air',tier:'s',d:'戰鬥機調回本土攔截來襲的轟炸機。',fx:[['spirit','jl_homeair']]},
      {id:'jl_gyokusai',n:'一億玉碎',branch:'pol',tier:'l',excl:['jl_peace'],d:'「本土決戰,一億玉碎。」',fx:[['spirit','jl_gyokusai']]},
      {id:'jl_peace',n:'終戰工作',branch:'pol',tier:'l',excl:['jl_gyokusai'],hist:false,avail:{f:N=>(N.stab||0)<.4,t:'穩定度低於 40%'},d:'重臣與外交官祕密尋求結束戰爭。',
        fx:[['fn','停戰提案一定送出:向美國、英國提出停戰,條件是日本撤出東南亞的佔領區(原主國還在就歸還,否則復國);和中國、蘇聯的戰爭繼續。美英可以拒絕;電腦控制的美英只有在自己本土危急時才接受,否則要求無條件投降,這時日本獲得精神「沒有退路」(戰爭支持 +5%,一年)。對方回覆後會跳出通知',N=>jlPeace(N)]]},
    ]},
  ]}))}
Object.assign(DECISIONS,{
  jl_giyu:{n:'國民義勇戰鬥隊',d:'在本土組建 2 個步兵師(照常扣步兵師的裝備與人力)。每次使用,軍工產出 −5%(疊加)。',cat:'war',cost:25,cd:90,
    fx:[['fn','本土組建 2 個步兵師(扣裝備與人力);軍工產出 −5%(疊加)',N=>{const u=decDiv(N,2,deployProv(N));const s=(N.spirits||[]).find(x=>x.id==='jl_giyu');if(s)setSpiritLv(N,'jl_giyu',(s.lv==null?1:s.lv)+1);else addSpirit(N,'jl_giyu',0,1);if(N.tag===S.player)log(`國民義勇戰鬥隊:${u.length} 個師成軍。`,u.length?'good':'warn')}]],ai:N=>homeDanger(N)},
});

// 對重慶和談:黃河以北(北緯 35 度以北)與滿洲歸日本,以南的佔領區歸還中國,日中停戰。中國決定
const JL_HUANGHE=35;
function jlChqProv(){const L=[];for(let i=0;i<NL;i++){if(P[i].tag!=='CHI'||P[i].lat>=JL_HUANGHE)continue;const c=S.prov[i].c;if(c==='JAP'||OVERLORD[c]==='JAP')L.push(i)}return L}
// 中國(電腦)接受:沒有英美一起對日作戰,而且自己撐不下去(投降進度到門檻的 70% 以上,或戰爭支持低於 40%)
// 電腦日本什麼時候提:中國處境夠差就提(不管英美有沒有對日作戰;接不接受由中國決定);中國一年內拒絕過就不再提
/* 撐不下去:用所有國家共用的投降進度(到門檻 70% 以上),或戰爭支持低於 40%。原本看「本土失去 30%」,1941 年幾乎每局都成立,中國戰意很高也會接受 */
const JL_CHQ_NEAR=.7;
function jlChqNear(C){const s=surrenderInfo(C);return s.total>=s.thr*JL_CHQ_NEAR||(C.ws||0)<.4}
function jlChqOfferOK(C){return !hasSpirit(C,'cl_refuse')&&jlChqNear(C)}
/* 0.49:接不接受用所有國家共用的和談分數表(peace.js),滿 PN.OK 分才接受;條件 = 黃河為界。雙方互佔的地照緯度切開:日方佔著的,北緯 35 度以北留下、以南歸還;中方打下的留在中方(和原本相同)。CAPT=oldchq 恢復 */
const jlChqNew=()=>pnOn()&&!(typeof window!=='undefined'&&window.CAPT==='oldchq');
function jlChqTerms(){const X=new Set(pnSide('CHI')),bl=[],pick=new Set();
  for(const L of pnBlocks('JAP','CHI')){const jp=X.has(L.o),N=L.ps.filter(i=>P[i].lat>=JL_HUANGHE),Z=L.ps.filter(i=>P[i].lat<JL_HUANGHE);
    for(const[ps,k]of jp?[[N,1],[Z,0]]:[[L.ps,1]])if(ps.length){const id=bl.length;bl.push({...L,id,ps,v:ps.reduce((s,i)=>s+PV[i],0)});if(k)pick.add(id)}}
  return{bl,pick}}
function jlChqEval(){const T=jlChqTerms();return{...T,...pnScore('CHI','JAP',T.bl,'pick',T.pick),votes:pnVotes('CHI','JAP',T.bl,'pick',T.pick)}}
const jlChqUS=()=>['USA','ENG'].filter(t=>alive(t)&&atWar(t,'JAP')&&(allied(t,'CHI')||atWar('CHI','JAP')));
function jlChqAiOK(C){if(jlChqNew())return !jlChqUS().length&&jlChqEval().tot>=PN.OK;const ally=['USA','ENG'].some(t=>alive(t)&&atWar(t,'JAP')&&(allied(t,'CHI')||atWar('CHI','JAP')));return !ally&&jlChqNear(C)}
function jlChqTalk(N){const C=N_('CHI');if(!C||!C.alive||!atWar(N.tag,'CHI'))return;const nw=jlChqNew(),E=nw?jlChqEval():null,L=nw?E.bl.filter(b=>!E.pick.has(b.id)).flatMap(b=>b.ps):jlChqProv();
  const big=L.slice().sort((a,b)=>PV[b]-PV[a]).slice(0,5).map(pname).join('、');
  const why=`日本透過祕密管道提議和談:\n・黃河以南的日軍佔領區歸還中國(${L.length} 個省份${big?',包括'+big:''})。\n・滿洲與黃河以北(北緯 ${JL_HUANGHE} 度以北)的佔領區歸日本。\n・${nw?`${pnSide('CHI').filter(x=>!E.votes.some(v=>v.m===x&&!v.ok)).map(nm).join('、')}和日本停戰。${E.votes.map(v=>`\n・${nm(v.m)}要讓出 ${v.n} 省,${v.ok?'願意接受':`不接受(${v.tot} 分,要 ${PN.OK} 分):會退出統一戰線,自己繼續打`}。`).join('')}`:'日中停戰。'}\n拒絕的話,中國獲得精神「拒絕和談」(抗戰意志 +5:投降門檻 +5,一年)。`;
  const acc=()=>{if(nw){const T=jlChqTerms();pnDo(N.tag,'CHI','pick',T.pick,T.bl,'以黃河為界');return}for(const i of jlChqProv())S.prov[i].c='CHI';makePeace(N.tag,'CHI');refreshAll();log(`中國接受了日本的和談:黃河以南的佔領區歸還中國,日中停戰。`,'big')};
  const chiAI=C.ai,me=chiAI&&N.tag===S.player;
  const no=()=>{if(C.tag===S.player)ltrMark('peace',N.tag);addSpirit(C,'cl_refuse',365);if(me){const al=['USA','ENG'].some(t=>alive(t)&&atWar(t,'JAP'));const t='重慶回覆:「'+(al?'盟友已經和我們並肩作戰,':'')+'只要還有一寸土地可守,中國不會在佔領線上簽字。」\n拒絕原因:'+jlChqWhy(C)+'。中國獲得精神「拒絕和談」(一年)。';log('中國拒絕了日本的和談提議:'+t.split('\n')[1],'big');notify('日本的和談提議:中國拒絕',t)}else log('中國拒絕了日本的和談提議,獲得精神「拒絕和談」。','big')};
  const acc0=()=>{acc();if(me)notify('日本的和談提議','中國接受了和談:黃河以南的佔領區歸還中國,日中停戰。')};
  ask('CHI','日本的和談提議',why,[['接受',acc0],['拒絕',no]],jlChqAiOK(C)?0:1,me?undefined:N.tag)}
/* 電腦中國拒絕和談的原因(條件和 jlChqAiOK 相同) */
function jlChqWhy(C){if(jlChqNew()){const r=[],al=jlChqUS();if(al.length)r.push(al.map(nm).join('、')+'正和中國一起對日作戰');const E=jlChqEval();if(E.tot<PN.OK)r.push(`和談分數 ${E.tot},要 ${PN.OK} 分以上(${E.rows.filter(x=>x[1]).map(x=>`${x[0]} ${x[1]>0?'+':'−'}${Math.abs(x[1])}`).join('、')})`);return r.join(';')||'無'}
  const s=surrenderInfo(C);const r=[];const al=['USA','ENG'].filter(t=>alive(t)&&atWar(t,'JAP')&&(allied(t,'CHI')||atWar('CHI','JAP')));if(al.length)r.push(al.map(nm).join('、')+'正和中國一起對日作戰');
  if(!jlChqNear(C))r.push(`中國還撐得下去(投降進度 ${Math.round(s.total/s.thr*100)}% 門檻,要 ${Math.round(JL_CHQ_NEAR*100)}% 以上;戰爭支持 ${Math.round((C.ws||0)*100)}%,要低於 40%,兩者有一項就夠)`);return r.join(';')||'無'}
Object.assign(SPIRITS,{cl_refuse:{n:'拒絕和談',d:'拒絕日本的和談提議,全國更加團結。',m:{will:.05}}});
DECISIONS.jl_chqtalk={n:'向重慶提出和談',d:'日本保留滿洲與黃河以北(北緯 35 度以北)的佔領區,黃河以南的佔領區歸還中國,日中停戰。中國決定接受或拒絕;電腦控制的日本在中國撐不下去(投降進度到門檻的 70% 以上,或戰爭支持低於 40%)時提出,中國一年內拒絕過就不再提;電腦控制的中國在沒有英美一起對日作戰、而且和談分數滿 50 分時才接受(和其他國家談和用同一張表:離投降多近、兵力、僵持多久、戰爭支持、要讓出多少土地)。統一戰線的地方勢力要讓出自己的地時,也會自己決定簽不簽。',cat:'dip',cost:100,cd:180,
  avail:CND.all(CND.atWarWith('CHI'),{f:N=>{const C=N_('CHI');return N.ai||!C||!C.ai||jlChqAiOK(C)},/* 只擋玩家:電腦日本照舊(維持原本的平衡) */t:'電腦控制的中國會接受(沒有英美一起對日作戰,而且和談分數滿 50 分)',v:()=>{const C=N_('CHI');return C&&C.ai&&!jlChqAiOK(C)?'不會接受:'+jlChqWhy(C):'會接受'}}),fx:[['fn','向中國提出和談(中國決定,回覆後會跳出通知)',N=>jlChqTalk(N)]],ai:N=>{const C=N_('CHI');return !!C&&C.alive&&jlChqOfferOK(C)}};
