// 蘇聯新版國策(實驗模式)。設計稿:docs/國策設計稿-蘇聯.md。數值暫定。
'use strict';
// ---------- 國家精神 ----------
Object.assign(SPIRITS,{
  sov_overind:{n:'冒進的工業化',d:'五年計畫的指標定得太高,輕工業與民生物資短缺,民怨累積。',m:{consumer:.05,stab:-.05}},
  sov_army_first:{n:'陸軍優先',d:'資源優先投入陸軍的步兵與裝甲。',m:{res_inf:.1,res_arm:.1}},
  sov_navy_first:{n:'海軍優先',d:'建設遠洋艦隊,爭取海上的發言權。',m:{res_nav:.1,shipOut:.1}},
  sov_air_first:{n:'空軍優先',d:'重建紅軍空軍。',m:{res_air:.15,air:.05}},
  sov_baku:{n:'巴庫油田',d:'擴大高加索的石油開採與煉製。',m:{add_oil:6}},
  sov_227:{n:'不後退一步',d:'第 227 號命令:擅自後撤者以軍法論處。',m:{allDef:.1,stab:-.05}},
  sov_winter:{n:'冬季戰備',d:'配發禦寒裝備,訓練部隊在嚴寒中作戰。',m:{winter:.25,orgMax:.05}},
  sov_persia:{n:'波斯走廊',d:'經伊朗運入的英美援助物資。蘇聯以石油供應走廊運輸並部分抵償。',m:{lend:3,add_oil:-5}},
  sov_moscow:{n:'莫斯科保衛戰',d:'史達林留守莫斯科,全軍死守首都。',m:{allDef:.1}},
  sov_deepop:{n:'縱深作戰理論',d:'圖哈切夫斯基的縱深作戰理論。大清洗越重,懂得運用它的軍官越少(效果 = 10% ×(1 − 大清洗等級))。',m:{armAtk:.1},
    sync:(N,s)=>{const p=N.spirits.find(x=>x.id==='purge');const lv=+(p?Math.max(0,1-spiritLvEff(p)):1).toFixed(2);if(s.lv!==lv){s.lv=lv;N._m=null}}},
  sov_t34:{n:'T-34 量產',d:'T-34 設計簡單,適合大量生產。',m:{armCost:-.1}},
  sov_il2:{n:'空中坦克',d:'伊爾-2 裝甲厚重,是紅軍地面部隊最重要的空中支援。',m:{cas:.15}},
  sov_stakh:{n:'生產競賽',d:'勞動模範帶動生產衝刺。',m:{milOut:.1}},
  sov_strife:{n:'黨內暗鬥',d:'清洗中止後,史達林的權威受到質疑,黨內各派系互相猜忌。大敵當前時才會一致對外。',m:{stab:-.12,ppg:-.2},
    end:N=>N.war.some(e=>N_(e)&&N_(e).major),endTxt:'與大國交戰'},
  sov_nkvd:{n:'內務部',d:'內務部的秘密警察嚴密控制佔領區。',m:{occRes:-.15}},
  sov_plan:{n:'計畫經濟',d:'國家計畫委員會統一分配生產與消費。',m:{consumer:-.05}},
  sov_bigfleet:{n:'大艦隊',d:'造船廠優先建造大型艦艇,占用重工業。',m:{shipOut:.15,heavyCost:.05}},
  sov_lesson:{n:'冬季戰爭的教訓',d:'改革訓練,修正對芬蘭作戰暴露的問題。',m:{trainSpd:.1}},
  sov_church:{n:'宗教寬容',d:'東正教會號召信徒保衛祖國。',m:{mpm:.1}},
  // 戰前準備(1939~41):補上與德國開戰前的空窗
  sov_draft:{n:'普遍兵役法',d:'降低徵兵年齡、延長服役期,紅軍兵力大增;工廠與農村的勞動力被抽走。',m:{mpm:.1,consumer:.03}},
  sov_onecmd:{n:'一長制',d:'取消政治委員的雙重指揮,指揮官對部隊有完整的權力;黨對軍隊的控制減弱。',m:{genBonus:.03,stab:-.05}},
  sov_commissar:{n:'政治委員',d:'政治委員與指揮官共同簽署命令,用政治手段維持士氣;指揮官綁手綁腳。',m:{will:.15,stab:.03,genBonus:-.015}},
  sov_labor:{n:'戰時工作日法',d:'八小時工作日、七天工作週,擅自離職與曠工判刑。',m:{milOut:.1,stab:-.1}},
  sov_trade:{n:'蘇德商業協定',d:'以石油與鉻換取德國的機床與技術。與德國開戰時失效。',m:{res:.1,add_oil:-4,add_chromium:-2},end:N=>atWar(N.tag,'GER')||!alive('GER'),endTxt:'與德國開戰,商業協定失效'},
  ger_sovtrade:{n:'蘇聯原料',d:'蘇德商業協定運來的石油與鉻。與蘇聯開戰時失效。',m:{add_oil:4,add_chromium:2},end:N=>atWar(N.tag,'SOV')||!alive('SOV'),endTxt:'與蘇聯開戰,商業協定失效'},
});
// 集體安全:奧地利還在的時候英法不會正式結盟;德國併吞奧地利後加入(每天檢查)。CAPT=oldcs 恢復「點完立刻加入」
function csDay(N){if(alive('AUS')&&window.CAPT!=='oldcs')return;if(!Object.values(S.fac).some(f=>f.m.some(m=>m==='ENG'||m==='FRA')&&!f.m.some(m=>atWar(m,N.tag))))return;delete N.csWait;FX.joinAllies(N)}

START_SPIRITS.SOV=['purge','winter_exp','sov_overind'];

// ---------- 條件與小工具 ----------
const SLH=(id,d)=>['spiritLv',id,d];
const S_MAINS=['sov_army','sov_navy','sov_air'];
const S_WAR_GER=CND.atWarWith('GER');
const S_PACT={f:()=>!!S.fired.pactOK,t:'德蘇條約已簽署'};
const S_EUWAR={f:()=>alive('GER')&&N_('GER').war.some(t=>N_(t)&&N_(t).major),t:'德國與任一大國交戰中'};
const S_FINWAR={f:N=>!!(S.warStart&&S.warStart[['FIN',N.tag].sort().join('-')]!=null),t:'曾經與芬蘭交戰'};
/* 看局勢判斷日本不會北進(史實:確認日本南進後才調兵西援),不等日本做選擇;中立條約也算 */
const S_SIB={f:N=>atWar(N.tag,'GER')&&(hasNap(N.tag,'JAP')||!alive('JAP')||!atWar(N.tag,'JAP')&&(atWar('JAP','USA')||atWar('JAP','ENG'))),t:'與德國交戰中,且日本不威脅東方(與蘇聯有中立條約,或沒有和蘇聯交戰、正在和美國或英國交戰)'};
// 烏拉爾山以東的本土省份
const sovEast=(N,lon)=>{const L=[];for(let i=0;i<NL;i++)if(S.prov[i].c===N.tag&&S.prov[i].o===N.tag&&P[i].tag===N.tag&&P[i].lon>=lon)L.push(i);return L};
// 在指定城市部署步兵師
function sovDivAt(N,n,city){const p=provByCity(city);if(p<0||S.prov[p].c!==N.tag){FX.div(N,n);return}n=confFit(N,n);for(let i=0;i<n;i++)addUnit(N.tag,'inf',p,1,.8);rebuildIndex()}
// 工業東遷:離敵軍 300 公里內的工廠(最多 20 座,軍工優先)搬到烏拉爾以東離敵軍最遠的省份;搬遷的軍工廠停工 60 天(與中國「工廠內遷」同一套做法)
function sovRelocate(N){const en=[];for(let i=0;i<NL;i++)if(atWar(N.tag,S.prov[i].c))en.push(i);
  const dmin=i=>{let d=1e9;for(const e of en){const x=km(i,e);if(x<d)d=x}return d};
  const own=[];for(let i=0;i<NL;i++){const q=S.prov[i];if(q.c===N.tag&&q.o===N.tag&&P[i].tag===N.tag)own.push([i,dmin(i)])}
  const src=own.filter(x=>x[1]<300&&(S.prov[x[0]].mil+S.prov[x[0]].civ)).sort((a,b)=>a[1]-b[1]);
  const dst=own.filter(x=>x[1]>=600&&P[x[0]].lon>=56).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
  if(!src.length||!dst.length){if(N.tag===S.player)log('工業東遷:前線附近沒有需要搬遷的工廠,或烏拉爾以東沒有安全的後方。','warn');return}
  let left=(mods(N).relocN||0)+20,mil=0,civ=0,j=0;for(const k of ['mil','civ'])for(const[i]of src){const q=S.prov[i];while(q[k]>0&&left>0){q[k]--;const t=S.prov[dst[j++%dst.length]];if(t.civ+t.mil+t.dock>=t.sl)t.sl++;t[k]++;left--;if(k==='mil')mil++;else civ++}}
  if(typeof hmMoved==='function')hmMoved(N,mil,civ,dst[0]);refreshAll();const rd=Math.round(60*(1-(mods(N).relocFast||0)));if(mil)addSpirit(N,'chi_reloc',rd,+(mil/Math.max(1,N.cMil)).toFixed(3));
  if(N.tag===S.player)log(`工業東遷:${mil} 座軍工廠、${civ} 座民用工廠搬到烏拉爾以東${mil?`,搬遷的軍工廠停工 ${rd} 天${rd<60?'(顧問縮短,原本 60 天)':''}`:''}。`,'good')}

// ---------- 國策 ----------
FOCUS2.SOV=()=>[
  // 政治
  {id:'sov_const',n:'1936 年憲法',branch:'pol',tier:'s',x:1,y:0,ai:1,d:'史達林憲法確立了蘇維埃國家的制度。',fx:[['stab',.05],['pp',50]]},
  {id:'sov_yezhov',n:'葉若夫主義',branch:'pol',tier:'m',x:0,y:1,req:['sov_const'],excl:['sov_halt'],ai:3,d:'擴大對黨內與軍中「人民公敵」的清洗,鞏固領袖的權力。',fx:[['stab',.1],['pp',100],['spirit','sov_nkvd']]},
  {id:'sov_halt',n:'停止清洗',branch:'pol',tier:'m',x:2,y:1,req:['sov_const'],excl:['sov_yezhov'],hist:false,d:'中止大清洗,保住軍隊的指揮骨幹,但黨內各派系開始互相猜忌。',fx:[SLH('purge',-.5),['spirit','sov_strife'],['fn','剩下的「大清洗」可再靠「平反軍官」減輕,或等新的指揮官培養出來(實戰最快)',()=>{}]]},
  {id:'sov_beria',n:'貝利亞接掌內務部',branch:'pol',tier:'m',x:0,y:2,req:['sov_yezhov'],ai:8,d:'清洗趨緩,內務部由貝利亞接手。',fx:[SLH('purge',-.25),['fn','特工 +1',N=>FX.spy(N)]]},
  {id:'sov_rehab',n:'平反軍官',branch:'pol',tier:'s',x:0,y:3,reqAny:['sov_beria','sov_halt'],avail:CND.atWar(),ai:16,d:'釋放被捕的軍官,讓他們回到指揮崗位。',fx:[SLH('purge',-.25)]},
  {id:'sov_patrie',n:'偉大的衛國戰爭',branch:'pol',tier:'l',x:1,y:4,avail:S_WAR_GER,ai:17,d:'號召全體人民投入衛國戰爭。',
    fx:[['ws',.15],['mp',300],['decision','sov_militia','解鎖決議「人民民兵」']]},
  {id:'sov_227',n:'不後退一步',branch:'pol',tier:'s',x:0,y:5,req:['sov_patrie'],avail:CND.lostVP(.1),ai:19,d:'第 227 號命令:不許再後退一步。',fx:[['spirit','sov_227']]},
  {id:'sov_partisan',n:'游擊運動',branch:'pol',tier:'m',x:1,y:5,req:['sov_patrie'],avail:CND.lostVP(.01),ai:20,d:'在敵後組織游擊隊。',fx:[['fn','被佔領的蘇聯領土抵抗 +30%',N=>FX.resist(N.tag,.3)]]},
  {id:'sov_church',n:'宗教寬容',branch:'pol',tier:'m',x:2,y:5,req:['sov_patrie'],avail:CND.warMajor(365),ai:23,d:'緩和對東正教會的壓制,凝聚民心。',fx:[['stab',.1],['ws',.05],['spirit','sov_church']]},
  // 工業
  {id:'sov_5y2',n:'第二個五年計畫',branch:'ind',tier:'l',x:4,y:0,ai:2,d:'以重工業與交通為重點的第二個五年計畫。',fx:[['build','civ',3],['spirit','sov_plan']]},
  {id:'sov_stakh',n:'斯達漢諾夫運動',branch:'ind',tier:'s',x:4,y:1,req:['sov_5y2'],ai:4,d:'樹立勞動模範,推動生產競賽。',fx:[['pp',50],['rboost','ind',.5],['decision','sov_stakh','解鎖決議「生產競賽」:90 天內軍工產出 +10%,穩定度立刻 −3%']]},
  {id:'sov_5y3',n:'第三個五年計畫',branch:'ind',tier:'l',x:4,y:2,req:['sov_stakh'],avail:CND.tension(15),ai:10,d:'把資源轉向國防工業,修正前兩期計畫的失衡。',fx:[['build','mil',3],['unspirit','sov_overind']]},
  {id:'sov_baku',n:'巴庫油田',branch:'ind',tier:'m',x:3,y:1,req:['sov_5y2'],ai:9,d:'擴大高加索的石油開採與煉製。',fx:[['spirit','sov_baku']]},
  {id:'sov_ural',n:'烏拉爾工業區',branch:'ind',tier:'m',x:3,y:3,req:['sov_5y3'],ai:15,d:'在烏拉爾山區建立第二個工業基地。',fx:[['fn','烏拉爾山以東 軍工廠 +2',N=>fraBuildIn(N,sovEast(N,56),'mil',2)]]},
  {id:'sov_sibrail',n:'西伯利亞鐵路複線',branch:'ind',tier:'m',x:3,y:4,req:['sov_ural'],ai:21,d:'鐵路複線化,把西伯利亞的資源送往西方。',fx:[['fn','西伯利亞 民用工廠 +1、軍工廠 +1',N=>{const L=sovEast(N,68);fraBuildIn(N,L,'civ',1);fraBuildIn(N,L,'mil',1)}]]},
  {id:'sov_evac',n:'工業東遷',branch:'ind',tier:'m',x:5,y:3,req:['sov_5y3'],avail:S_WAR_GER,ai:18,d:'把前線附近的工廠整廠拆遷到烏拉爾以東。',
    fx:[['tech','disp'],['fn','離敵軍 300 公里內的工廠(最多 20 座,軍工優先)搬到烏拉爾以東;搬遷的軍工廠停工 60 天(顧問「搬遷停工時間縮短」可縮短)',sovRelocate]]},
  {id:'sov_persia',n:'波斯走廊',branch:'ind',tier:'m',x:5,y:4,avail:CND.all(S_WAR_GER,CND.any(CND.allied('ENG'),{f:()=>atWar('ENG','GER'),t:'英國與德國交戰中'})),ai:22,d:'經伊朗接收英美的援助物資。',fx:[['spirit','sov_persia']]},
  // 軍事:先選主力
  {id:'sov_army',n:'陸軍優先',branch:'mil',tier:'s',x:7,y:0,excl:['sov_navy','sov_air'],ai:5,d:'資源優先投入陸軍的步兵與裝甲。',fx:[['spirit','sov_army_first'],['main','army']]},
  {id:'sov_navy',n:'海軍優先',branch:'mil',tier:'s',x:8.5,y:0,excl:['sov_army','sov_air'],hist:false,d:'建設遠洋艦隊。',fx:[['spirit','sov_navy_first'],['main','navy']]},
  {id:'sov_air',n:'空軍優先',branch:'mil',tier:'s',x:9.5,y:0,excl:['sov_army','sov_navy'],hist:false,d:'重建紅軍空軍。',fx:[['spirit','sov_air_first'],['main','air']]},
  {id:'sov_mech',n:'機械化軍團',branch:'mil',line:'army',tier:'m',x:7,y:1,reqAny:S_MAINS,ai:6,d:'組建機械化軍團。',fx:[['tech','mot1'],['stock','mot',200],['fn','精神「縱深作戰理論」:裝甲師攻擊 +10% ×(1 − 大清洗等級)',N=>{addSpirit(N,'sov_deepop');const s=N.spirits.find(x=>x.id==='sov_deepop');if(s)SPIRITS.sov_deepop.sync(N,s)}]]},
  {id:'sov_t34',n:'T-34 計畫',branch:'mil',line:'army',tier:'l',x:6,y:2,req:['sov_mech'],avail:CND.tension(25),ai:13,d:'研製中型戰車 T-34。',fx:[['tech','arm2'],['rboost','arm',.5],['spirit','sov_t34']]},
  {id:'sov_fwd',n:'前沿部署',branch:'mil',line:'army',tier:'m',x:7,y:2,req:['sov_mech'],excl:['sov_deep'],ai:7,d:'把兵力推到新的邊界上,沿著對德國(與波蘭)的邊界修築莫洛托夫防線。',
    fx:[['fort',['GER','POL'],1],['div',4],['fn','巴巴羅薩發生時,邊境部隊的組織度 −50%(事件「邊境的潰敗」)',N=>{N.fwd=1}]]},
  {id:'sov_deep',n:'縱深防禦',branch:'mil',line:'army',tier:'m',x:8,y:2,req:['sov_mech'],excl:['sov_fwd'],hist:false,d:'不在邊境決戰,以縱深換取時間。',
    fx:[['tech','ms4'],['fn','遭到突襲時的懲罰減半;不會發生「邊境的潰敗」',N=>{N.deepDef=1}]]},
  {id:'sov_wprep',n:'冬季戰備',branch:'mil',line:'army',tier:'m',x:7,y:3,reqAny:['sov_fwd','sov_deep'],ai:14,d:'配發禦寒裝備。',fx:[['spirit','sov_winter']]},
  {id:'sov_bigfleet',n:'大艦隊計畫',branch:'mil',line:'navy',tier:'l',x:8.5,y:1,reqAny:S_MAINS,ai:24,d:'建造戰艦與巡洋艦。',fx:[['build','dock',2],['ships',{cl:2}],['spirit','sov_bigfleet']]},
  {id:'sov_il2',n:'伊爾-2 攻擊機',branch:'mil',line:'air',tier:'m',x:9.5,y:1,reqAny:S_MAINS,ai:25,d:'量產伊爾-2 攻擊機。',fx:[['stock','cas',150],['tech','cas2'],['spirit','sov_il2']]},
  // 外交
  {id:'sov_spain',n:'援助西班牙共和國',branch:'dip',tier:'s',x:11,y:0,avail:SCW_ON,ai:3.5,d:'向西班牙共和國提供武器與顧問。',fx:[['ws',.05],['rboost','arm',.5],['fn','內戰期間西班牙共和政府獲得 2 座軍工廠的援助(蘇聯軍工廠 −1);「西班牙黃金」:政治點數 +75',N=>{scwAid(N,2);FX.pp(N,75)}]]},
  {id:'sov_molotov',n:'莫洛托夫外交',branch:'dip',tier:'m',x:12,y:1,excl:['sov_cs'],avail:CND.gone('AUS'),ai:11,d:'與德國談判,用條約換取時間與勢力範圍。',
    fx:[['pp',100],['fn','德國提出互不侵犯條約時,蘇聯會自動簽署,不會再詢問',N=>{N.molotov=1}]]},
  {id:'sov_sphere',n:'勢力範圍',branch:'dip',tier:'m',x:12,y:2,req:['sov_molotov'],avail:S_PACT,ai:12,d:'依照秘密議定書,取得東歐的勢力範圍。',
    fx:[['event','winter','事件:冬季戰爭(列寧格勒安全)'],['event','baltic','事件:兼併波羅的海三國(法國首都失守,或德國與英法開戰滿 180 天後)'],['event','bess','事件:比薩拉比亞(同上)']]},
  {id:'sov_siberia',n:'西伯利亞援軍',branch:'dip',tier:'m',x:13,y:2,avail:S_SIB,ai:26,d:'日本不再威脅東方,遠東的部隊調往西線。',fx:[['fn','步兵師 +6(部署在莫斯科;莫斯科失守時改在遷都後的首都,首都也失守時改在不和敵軍接壤、價值最高的本國省份)',N=>sovDivAt(N,6,'莫斯科')]]},
  {id:'sov_cs',n:'集體安全',branch:'dip',tier:'m',x:10.5,y:1,excl:['sov_molotov'],hist:false,d:'與英法共同對抗德國的擴張。',
    fx:[['fn','德國併吞奧地利以後,正式加入英法所在的陣營(已經併吞就立刻加入);不再與德國簽訂互不侵犯條約',N=>{N.altCS=1;N.csWait=1;csDay(N);if(N.csWait)log('蘇聯公開主張集體安全。英法還在觀望,要等德國併吞奧地利,才會正式結盟。','')}]]},
  // ---- 戰前準備(1939~41)----
  {id:'sov_draft',n:'普遍兵役法',branch:'mil',tier:'m',x:8,y:3,avail:S_EUWAR,ai:13,d:'1939 年 9 月 1 日:降低徵兵年齡、延長服役期。',fx:[['spirit','sov_draft']]},
  {id:'sov_lesson',n:'冬季戰爭的教訓',branch:'pol',tier:'s',x:1.5,y:2,avail:S_FINWAR,ai:13.5,d:'檢討對芬蘭作戰的慘重損失:指揮混亂、訓練不足、裝備不適合冬季。',fx:[['pp',50],['spirit','sov_lesson']]},
  {id:'sov_onecmd',n:'鐵木辛哥改革',branch:'pol',tier:'m',x:1,y:3,req:['sov_lesson'],excl:['sov_commissar'],ai:14.2,d:'1940 年 8 月:恢復將官軍銜,取消政治委員的雙重指揮。',fx:[['spirit','sov_onecmd']]},
  {id:'sov_commissar',n:'加強政治委員',branch:'pol',tier:'m',x:2,y:3,req:['sov_lesson'],excl:['sov_onecmd'],hist:false,d:'讓政治委員與指揮官共同簽署命令(史實上 1941 年 7 月開戰後才恢復)。',fx:[['spirit','sov_commissar']]},
  {id:'sov_labor',n:'戰時工作日法',branch:'ind',tier:'m',x:4,y:3,req:['sov_5y3'],avail:S_EUWAR,ai:15.5,d:'1940 年 6 月 26 日:八小時工作日、七天工作週,曠工判刑。',fx:[['spirit','sov_labor']]},
  {id:'sov_trade',n:'蘇德商業協定',branch:'dip',tier:'m',x:12,y:3,req:['sov_sphere'],avail:{f:()=>alive('GER')&&!everWar('SOV','GER'),t:'德國存在,而且沒有和德國打過仗'},ai:12.5,d:'1940 年 2 月:以石油與鉻換取德國的機床與技術。德國也因此拿到戰爭需要的原料。',
    fx:[['spirit','sov_trade'],['fn','德國獲得精神「蘇聯原料」(石油 +4、鉻 +2,與蘇聯開戰時失效)',()=>{if(alive('GER'))addSpirit(N_('GER'),'ger_sovtrade')}]]},
  {id:'sov_czech',n:'保衛捷克與波蘭',branch:'dip',tier:'s',x:10.5,y:2,req:['sov_cs'],hist:false,d:'保證捷克斯洛伐克與波蘭的獨立。',fx:[['guar','CZE'],['guar','POL']]},
];

// ---------- 決議 ----------
Object.assign(DECISIONS,{
  sov_stakh:{n:'生產競賽',d:'發動斯達漢諾夫式的生產競賽:90 天內軍工產出 +10%;定額一再提高,工人不滿,穩定度立刻 −3%。',cat:'eco',cost:30,cd:180,
    fx:[['spirit','sov_stakh',90],['stab',-.03]],ai:N=>N.war.some(e=>N_(e)&&N_(e).major)&&(N.stab||0)>=.4&&(N.pp||0)>60},
  sov_militia:{n:'人民民兵',d:'把工人與市民編成民兵師,投入防禦:人力 +10 萬,並組建 2 個步兵師(扣一般步兵師的裝備與人力;不夠時未滿編)。',cat:'war',cost:40,cd:90,
    fx:[['mp',100],['fn','步兵師 +2(扣裝備與人力)',N=>decDiv(N,2)],['stab',-.02]],ai:N=>N.war.some(e=>N_(e)&&N_(e).major)&&N.mp<mpNow(N)*4},
});

// ---------- 事件 ----------
// 勢力範圍:由國策觸發;兼併波羅的海與比薩拉比亞要等法國戰敗,或德國與英法開戰滿 180 天
const sovWestReady=()=>{const F=N_('FRA');return !alive('FRA')||(F&&surrenderInfo(F).capLost)||Math.max(dw('GER','ENG'),dw('GER','FRA'))>=180};
// 敵軍佔領距離莫斯科 300 公里內的省份
const sovMoscowThreat=()=>{if(!atWar('SOV','GER')||S.day%5)return false;const m=provByCity('莫斯科');if(m<0)return false;
  for(let i=0;i<NL;i++){const c=S.prov[i].c;if(c!=='SOV'&&atWar('SOV',c)&&km(i,m)<300)return true}return false};
Object.assign(EVX,{
  winter:{early:[1939,11,30],byFocus:true,lapse:()=>!alive('FIN')||!alive('SOV')||atWar('SOV','FIN')},
  winterpeace:{trig:()=>{const k=dw('SOV','FIN');if(k<0)return false;const Fi=N_('FIN');return k>=90||(Fi&&Fi.vpLost/Math.max(1,Fi.vpOwn)>=.2)},lapse:()=>!alive('FIN')||!alive('SOV')},
  baltic:{early:[1940,6,1],byFocus:true,trig:sovWestReady,lapse:()=>!alive('SOV')},
  bess:{early:[1940,6,15],byFocus:true,trig:sovWestReady,lapse:()=>!alive('SOV')||!alive('ROM')},
  sov_border:{trig:()=>!!S.fired.barbarossa&&S.firedD&&S.firedD.barbarossa>0&&atWar('GER','SOV'),lapse:()=>!alive('SOV')},
  sov_moscow:{trig:sovMoscowThreat,lapse:()=>!alive('SOV')},
});
EXP_EVENTS.push(
  {id:'sov_border',cond:()=>alive('SOV'),run(){const U=N_('SOV');if(!U.fwd)return;let n=0;
    for(const u of S.units){if(u.tag!=='SOV'||u.sea)continue;if(NB[u.p].some(q=>q<NL&&atWar('SOV',S.prov[q].c))){u.org*=.5;n++}}
    if(n)notifyT('SOV','邊境的潰敗','德軍突然發動進攻,部署在新邊界上的紅軍來不及展開,'+n+' 個師的組織度大減。')}},
  {id:'sov_moscow',cond:()=>alive('SOV'),run(){const U=N_('SOV');
    ask('SOV','莫斯科危急','德軍已經逼近莫斯科。要怎麼做?\n・史達林留守莫斯科:戰爭支持度 +10%;60 天內全軍防禦 +10%(精神「莫斯科保衛戰」)。首都不變,莫斯科失守照常算首都失守。\n・遷都古比雪夫:首都改成古比雪夫(還在我方手上時);穩定度 −5%。原首都莫斯科被佔一樣會算進投降進度。',[
      ['史達林留守莫斯科',()=>{FX.ws(U,.1);addSpirit(U,'sov_moscow',60);log('史達林宣布留在莫斯科,全軍死守首都。','big')}],
      ['遷都古比雪夫',()=>{const k=provByCity('古比雪夫');if(k>=0&&S.prov[k].c==='SOV'){U.capital=k;S.dirtyMap=true}FX.stab(U,-.05);log('政府撤往古比雪夫。','big')}]],0)}},
);

// ================= 中後期國策(設計稿:docs/蘇聯中後期國策大綱.md) =================
Object.assign(SPIRITS,{
  sl_kuib:{n:'遷都古比雪夫',d:'政府機關與外交使團遷往古比雪夫,莫斯科失守也能繼續指揮戰爭。',m:{capHalf:1,allDef:-.03}},
  sl_ranks:{n:'軍銜與肩章',d:'恢復帝俄時代的肩章與軍官傳統。',m:{qual:.05}},
  sl_mob:{n:'全民動員',d:'婦女與老人也投入生產與後勤。',m:{mpm:.15,consumer:.05}},
  sl_pvo:{n:'國土防空軍',d:'獨立的國土防空軍專守首都與主要工業區,1941 年的莫斯科防空擋下了大部分空襲。',m:{pvoAir:.3}},
  sl_tankograd:{n:'坦克城',d:'車里雅賓斯克的工廠日夜生產坦克。',m:{armCost:-.1}},
  sl_scorch:{n:'焦土政策',d:'撤退時炸毀工廠、鐵路與倉庫,不留給敵人。',m:{scorch:1}},
  sl_tankarmy:{n:'坦克集團軍',d:'坦克集中編成坦克集團軍,在突破點形成壓倒性兵力。',m:{armMass:.15,armCost:.05}},
  sl_vva:{n:'空軍集團軍',d:'航空兵集中編成空軍集團軍,配合方面軍作戰。',m:{cas:.2}},
  sl_trucks:{n:'租借卡車',d:'美國的史蒂倍克卡車讓紅軍的補給線可以拉得更長。',m:{supStep:1}},
  sl_railtr:{n:'鐵道兵',d:'鐵道兵跟著部隊前進,快速修復鐵路並改回寬軌。',m:{hubFast:.5,hubFull:.1667}},
  sl_okb:{n:'特別設計局',d:'被捕的工程師在內務部的設計局裡工作。',m:{res:.1,stab:-.03}},
  sl_art:{n:'炮兵突破軍',d:'集中大量火砲,在突破點上壓倒敵軍。',m:{allAtk:.05,heavyCost:.05}},
  sl_urban:{n:'城市防禦戰術',d:'「每一棟房子都是要塞。」',m:{cityDef:.25}},
  sl_gulag:{n:'勞改營生產',d:'古拉格的囚犯投入礦場與工廠。',m:{milOut:.05,stab:-.05}},
  sl_uranus:{n:'天王星行動',d:'從兩翼突破,合圍敵軍。',m:{flank:.3}},
  sl_deep:{n:'縱深梯次進攻',d:'第二梯隊接替第一梯隊,攻勢不中斷。',m:{atkOrgLoss:-.2}},
  sl_bagration:{n:'巴格拉季昂行動',d:'夏季大攻勢,配合欺敵作戰,一舉擊潰敵軍的中央集團。',m:{atkSummer:.2}},
  sl_winter:{n:'冬季攻勢',d:'紅軍善於在冬季發動攻勢。',m:{winter:.5}},
  sl_repar:{n:'戰爭賠償',d:'拆走佔領區的工廠與物資,當作戰爭賠償。',m:{},txt:'(一次性效果,國策完成時已執行)'},
  sl_liber:{n:'解放者',d:'以解放者的身分進入東歐,爭取當地人民的支持。',m:{occRes:-.3,occOut:-.15}},
  sl_marsh:{n:'朱可夫與科涅夫',d:'大本營代表統籌方面軍群;史達林刻意讓兩位元帥競爭,誰先打進柏林。',m:{gMarAtk:.1,gCapAtk:.1}},
});
const SL_DANGER=CND.any(CND.homeDanger(),L_ENEMY_CTRL('莫斯科','列寧格勒','史達林格勒'));
const SL_LONG=CND.any(CND.stalemate(),CND.all(L_YEAR(1942),S_WAR_GER,CND.controls('莫斯科')));
const SL_BACK={adv:1,on:()=>'過去半年收復的本國領土比失去的多',off:()=>'過去半年沒有再收復本國領土',f:N=>{const w=warTrend(N);return !!w&&w.lost<0},t:'過去 180 天收復的本國勝利點多於失去的'};
const SL_GOOD=CND.any(CND.warGood(),CND.all(L_YEAR(1943),S_WAR_GER,SL_BACK));
const SL_AUG=CND.all(L_YEAR(1944),CND.any({f:()=>atWar('USA','JAP'),t:'日本和美國交戰中'},CND.atWarWith('JAP')));
// 八月風暴:還沒和日本開戰時,廢除日蘇中立條約並宣戰
function sovAugust(N){if(!alive('JAP')||atWar(N.tag,'JAP'))return;S.nap=(S.nap||[]).filter(x=>!(x.a===N.tag&&x.b==='JAP'||x.a==='JAP'&&x.b===N.tag));log('蘇聯廢除日蘇中立條約,對日本宣戰。','big');declareWar(N.tag,'JAP',{force:true})}
{const base=FOCUS2.SOV;FOCUS2.SOV=()=>base().concat(lateTree({y0:7,
  entry:{id:'sl_front',n:'一切為了前線',branch:'pol',tier:'s',avail:CND.any(CND.all(CND.focus('sov_patrie','偉大的衛國戰爭'),L_WAR('GER',365)),L_YEAR(1942),CND.homeDanger()),/* 本土危急也能進入:德軍入侵的第一年最需要「寸土不讓」 */d:'「一切為了前線,一切為了勝利!」之後依戰況開放三條路線。',fx:[['pp',25]]},
  shared:[
    {id:'sl_kuib',n:'遷都古比雪夫',branch:'pol',tier:'m',avail:L_OWN('古比雪夫'),d:'政府機關遷往古比雪夫,史達林留守莫斯科。',fx:[['spirit','sl_kuib']]},
    {id:'sl_ranks',n:'恢復軍銜與肩章',branch:'mil',tier:'m',d:'恢復軍官的肩章與傳統。',fx:[['spirit','sl_ranks'],['ws',.05],['pp',-50]]},
    {id:'sl_partisan',n:'游擊運動中央司令部',branch:'pol',tier:'m',avail:CND.focus('sov_partisan','游擊運動'),d:'統一指揮敵後的游擊隊。',fx:[['fn','被佔領的蘇聯領土抵抗 +20%',N=>FX.resist(N.tag,.2)]]},
  ],
  routes:[
    {n:'寸土不讓',cond:SL_DANGER,items:[
      {id:'sl_cityfort',n:'城市要塞',branch:'mil',tier:'m',d:'動員市民在城市周圍挖掘反坦克壕。',fx:[['lfort',['莫斯科','列寧格勒','史達林格勒'],2]]},
      {id:'sl_evac2',n:'第二次工業東遷',branch:'ind',tier:'m',d:'再一次把前線附近的工廠拆遷到烏拉爾以東。',fx:[['fn','離敵軍 300 公里內的工廠(最多 20 座,軍工優先)搬到烏拉爾以東;搬遷的軍工廠停工 60 天(顧問「搬遷停工時間縮短」可縮短)',N=>sovRelocate(N)]]},
      {id:'sl_mob',n:'全民動員',branch:'pol',tier:'m',d:'婦女與老人也投入生產與後勤。',fx:[['spirit','sl_mob']]},
      {id:'sl_pvo',n:'國土防空軍',branch:'mil',line:'air',tier:'m',d:'成立獨立的國土防空軍。',fx:[['spirit','sl_pvo']]},
      {id:'sl_tankograd',n:'坦克城',branch:'ind',line:'army',tier:'l',d:'車里雅賓斯克的拖拉機廠改產坦克。',fx:[['spirit','sl_tankograd']]},
      {id:'sl_scorch',n:'焦土政策',branch:'pol',tier:'m',d:'撤退時不留給敵人任何東西。',fx:[['spirit','sl_scorch'],['stab',-.05]]},
      {id:'sl_reserve',n:'預備方面軍',branch:'mil',line:'army',tier:'m',d:'在後方組建新的預備方面軍。',fx:[['ldiv','inf','預備方面軍','莫斯科']]},
      {id:'sl_gko',n:'國防委員會',branch:'pol',tier:'s',d:'國防委員會集中黨、政、軍的一切權力。',fx:[['pp',100],['stab',.05]]},
    ]},
    {n:'消耗戰',cond:SL_LONG,items:[
      {id:'sl_tankarmy',n:'坦克集團軍',branch:'mil',line:'army',tier:'l',avail:CND.focus('sov_mech','機械化軍團'),d:'坦克集中編成坦克集團軍。',fx:[['spirit','sl_tankarmy']]},
      {id:'sl_vva',n:'空軍集團軍',branch:'mil',line:'air',tier:'m',d:'航空兵集中編成空軍集團軍。',fx:[['spirit','sl_vva']]},
      {id:'sl_trucks',n:'租借卡車',branch:'ind',tier:'m',avail:CND.all(CND.focus('sov_persia','波斯走廊'),{f:N=>['ENG','USA'].some(t=>alive(t)&&allied(N.tag,t)),t:'和英國或美國同陣營'}),d:'經波斯走廊運來的美國卡車。',fx:[['spirit','sl_trucks']]},
      {id:'sl_railtr',n:'鐵道兵',branch:'mil',line:'army',tier:'m',d:'鐵道兵跟著部隊前進修復鐵路。',fx:[['spirit','sl_railtr']]},
      {id:'sl_okb',n:'特別設計局',branch:'ind',tier:'m',d:'內務部的特別設計局。',fx:[['spirit','sl_okb']]},
      {id:'sl_art',n:'炮兵突破軍',branch:'mil',line:'army',tier:'m',d:'編成炮兵突破軍。',fx:[['spirit','sl_art']]},
      {id:'sl_urban',n:'城市防禦戰術',branch:'mil',line:'army',tier:'m',d:'史達林格勒巷戰的經驗。',fx:[['spirit','sl_urban']]},
      {id:'sl_gulag',n:'勞改營生產',branch:'ind',tier:'m',d:'古拉格的囚犯投入礦場與工廠。',fx:[['spirit','sl_gulag']]},
    ]},
    {n:'大反攻',cond:SL_GOOD,items:[
      {id:'sl_uranus',n:'天王星行動',branch:'mil',line:'army',tier:'l',d:'從兩翼突破,合圍敵軍。',fx:[['spirit','sl_uranus']]},
      {id:'sl_deep',n:'縱深梯次進攻',branch:'mil',line:'army',tier:'m',avail:CND.focus('sov_mech','機械化軍團')/* 原本要「坦克集團軍」:那一項在「消耗戰」路線,戰況好或德國已投降時不開放,會走到沒得選 */,d:'第二梯隊接替第一梯隊,攻勢不中斷。',fx:[['spirit','sl_deep']]},
      {id:'sl_bagration',n:'巴格拉季昂行動',branch:'mil',line:'army',tier:'l',d:'夏季大攻勢。',fx:[['spirit','sl_bagration']]},
      {id:'sl_guards',n:'近衛坦克軍',branch:'mil',line:'army',tier:'m',d:'戰功卓著的坦克軍授予「近衛」稱號。',fx:[['ldiv','arm','近衛坦克軍']]},
      {id:'sl_winter',n:'冬季攻勢',branch:'mil',line:'army',tier:'m',d:'在冬季發動攻勢。',fx:[['spirit','sl_winter']]},
      {id:'sl_repar',n:'戰爭賠償',branch:'pol',tier:'m',excl:['sl_liber'],avail:{f:N=>occForeignFac(N.tag)>=10,t:'佔領的外國省份共有 10 座以上工廠',v:N=>`${occForeignFac(N.tag)} 座`},d:'拆走佔領區的工廠,整廠運回蘇聯。',fx:[['fn','佔領的外國省份每省拆走 1/3 工廠(捨去),其中一半在蘇聯本土重建;被拆的省份抵抗 +30%',N=>{const r=warRepar(N);if(N.tag===S.player)log(`戰爭賠償:從 ${r.prov} 個佔領省份拆走民用工廠 ${r.got.civ}、軍用工廠 ${r.got.mil} 座,在本土重建民用 ${r.put.civ}、軍用 ${r.put.mil} 座。`,'good')}],['spirit','sl_repar']]},
      {id:'sl_liber',n:'解放者',branch:'pol',tier:'m',excl:['sl_repar'],hist:false,d:'以解放者的身分進入東歐。',fx:[['spirit','sl_liber']]},
      {id:'sl_august',n:'八月風暴',branch:'mil',line:'army',tier:'l',avail:SL_AUG,d:'遠東方面軍進攻滿洲。',fx:[['fn','還沒和日本開戰時:廢除日蘇中立條約,對日本宣戰',N=>sovAugust(N)],['ldiv','mech','遠東方面軍','海參崴']]},
      {id:'sl_marsh',n:'朱可夫與科涅夫',branch:'mil',line:'army',tier:'m',d:'大本營代表直接指揮方面軍群。',fx:[['spirit','sl_marsh']]},
    ]},
  ]}))}
