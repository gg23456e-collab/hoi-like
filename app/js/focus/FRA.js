// 法國新版國策(實驗模式)。設計稿:docs/國策設計稿-法國.md。數值暫定。
'use strict';
// ---------- 國家精神 ----------
Object.assign(SPIRITS,{
  fra_unstable:{n:'政局動盪',d:'內閣頻繁更替,政府難以推動長期政策。',m:{stab:-.05,ppg:-.1}},
  fra_40h:{n:'每週四十小時',d:'馬提尼翁協議縮短了工時,工業產能下降。',m:{cons:-.1,milOut:-.05}},
  fra_army_first:{n:'陸軍優先',d:'資源優先投入陸軍與要塞。',m:{res_inf:.1,fortDef:.1}},
  fra_navy_first:{n:'海軍優先',d:'維持強大的艦隊,確保與殖民地的聯繫。',m:{res_nav:.1,shipOut:.1}},
  fra_air_first:{n:'空軍優先',d:'重建落後的空軍。',m:{res_air:.15,air:.05}},
  fra_steel:{n:'洛林鋼鐵',d:'擴大洛林鐵礦與鋼廠的產量。',m:{add_steel:6}},
  fra_colres:{n:'殖民地資源',d:'開發殖民地的橡膠與礦產。',m:{add_rubber:3,add_tungsten:2}},
  fra_armament:{n:'軍備部',d:'由專責部會統籌軍需生產。',m:{prodCap:.05}},
  fra_staff:{n:'英法參謀會談',d:'英法兩軍事先協調作戰計畫。',m:{allAtk:.05},end:N=>!(alive('ENG')&&alive('FRA')&&allied('ENG','FRA')),endTxt:'英法不再同陣營'},
  fra_saar:{n:'薩爾攻勢',d:'趁德軍主力在東線,向薩爾地區發動攻勢。',m:{allAtk:.15}},
  fra_gold:{n:'外匯支付',d:'向美國購買武器要付現金與黃金,能投入建造的資金變少。',m:{consumer:.12}},
  fra_rail:{n:'鐵路調度',d:'稠密的鐵路網讓預備隊能迅速趕到被突破的地段。',m:{homeMove:.2}},
  fra_natx:{n:'國營兵工廠',d:'國營兵工廠統一管理,產線效率更高。',m:{prodCap:.05}},
  fra_4ypx:{n:'重整軍備',d:'大規模訂購重裝備,單價下降。',m:{heavyCost:-.05}},
  fra_austx:{n:'財政紀律',d:'壓縮民間消費,把資金留給工業。',m:{consumer:-.05}},
  fra_richx:{n:'黎塞留級戰艦',d:'新一代快速戰艦。',m:{nav:.05}},
  fra_medx:{n:'地中海艦隊',d:'加強後的地中海艦隊。',m:{medNav:.05}},
  fra_med:{n:'地中海主場',d:'土倫與比塞大的基地讓法國艦隊在地中海有地利。',m:{medNav:.15}},
  fra_verdun:{n:'凡爾登精神',d:'「他們不得通過。」守住每一寸國土,失去的也要奪回來。',m:{fortDef:.1,retake:.1}},
  fra_empire:{n:'帝國的抵抗',d:'政府撤到北非,依託殖民地繼續作戰。',m:{will:.3,stab:-.1}},
});
START_SPIRITS.FRA=['fra_weary','fra_unstable'];

// ---------- 條件與小工具 ----------
const F_WAR_GER=CND.atWarWith('GER');
const fraNAfrica=N=>{const L=[];for(let i=0;i<NL;i++)if(S.prov[i].c===N.tag&&S.prov[i].o===N.tag&&P[i].tag==='FRA'&&P[i].lat>30&&P[i].lat<37.5&&P[i].lon>-10&&P[i].lon<12)L.push(i);return L};
function fraBuildIn(N,L,k,n){L=L.slice().sort((a,b)=>PV[b]-PV[a]);if(!L.length){FX.build(N,k,n);return}let j=0;for(let c=0;c<n;c++){const q=S.prov[L[j++%L.length]];if(q.civ+q.mil+q.dock>=q.sl)q.sl++;q[k]++}refreshAll()}
// 工業分散:離敵軍 300 公里內的工廠(最多 4 座,軍工優先)搬到離敵軍最遠的本土省份;搬遷的軍工廠停工 60 天(與中國「工廠內遷」同一套做法)
function fraRelocate(N){const en=[];for(let i=0;i<NL;i++)if(atWar(N.tag,S.prov[i].c))en.push(i);
  const dmin=i=>{let d=1e9;for(const e of en){const x=km(i,e);if(x<d)d=x}return d};
  const own=[];for(let i=0;i<NL;i++){const q=S.prov[i];if(q.c===N.tag&&q.o===N.tag&&P[i].tag===N.tag&&!colonial(N.tag,i))own.push([i,dmin(i)])}
  const src=own.filter(x=>x[1]<300&&(S.prov[x[0]].mil+S.prov[x[0]].civ)).sort((a,b)=>a[1]-b[1]);const dst=own.filter(x=>x[1]>=600).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
  if(!src.length||!dst.length){if(N.tag===S.player)log('工業分散:前線附近沒有需要搬遷的工廠,或沒有安全的後方。','warn');return}
  let left=(mods(N).relocN||0)+4,mil=0,civ=0,j=0;for(const k of ['mil','civ'])for(const[i]of src){const q=S.prov[i];while(q[k]>0&&left>0){q[k]--;const t=S.prov[dst[j++%dst.length]];if(t.civ+t.mil+t.dock>=t.sl)t.sl++;t[k]++;left--;if(k==='mil')mil++;else civ++}}
  refreshAll();const rd=Math.round(60*(1-(mods(N).relocFast||0)));if(mil)addSpirit(N,'chi_reloc',rd,+(mil/Math.max(1,N.cMil)).toFixed(3));
  if(N.tag===S.player)log(`工業分散:${mil} 座軍工廠、${civ} 座民用工廠搬到後方${mil?`,搬遷的軍工廠停工 ${rd} 天${rd<60?'(顧問縮短,原本 60 天)':''}`:''}。`,'good')}
// 在北非部署部隊(阿爾及爾優先)
function fraDivAfrica(N,n,paid){const a=provByCity('阿爾及爾');const L=fraNAfrica(N);const p=(a>=0&&S.prov[a].c===N.tag)?a:L[0];if(paid){decDiv(N,n,p==null?undefined:p);return}if(p==null){FX.div(N,n);return}n=confFit(N,n);for(let i=0;i<n;i++)addUnit(N.tag,'inf',p,1,.8);rebuildIndex()}/* paid:決議組建,扣裝備與人力 */
// 德軍、法軍在法德邊境的兵力
function fraBorderPow(tag,foe){let p=0;for(let i=0;i<NL;i++){const c=S.prov[i].c;if(c!==tag&&!allied(tag,c))continue;if(!NB[i].some(x=>x<NL&&S.prov[x].c===foe))continue;for(const u of S.at[i]||[])if(u.tag===tag)p+=unitPow(u,i,false)}return p}
const F_SAAR={f:N=>atWar(N.tag,'GER')&&fraBorderPow('GER','FRA')<fraBorderPow(N.tag,'GER')*.5,t:'與德國交戰中,且德國在法德邊境的兵力少於法國的一半'};
const F_CZE_GONE={f:()=>!alive('CZE')||(()=>{const p=provByCity('布拉格');return p>=0&&S.prov[p].c==='GER'})()||S.day>=dayOf(1939,4,1),t:'德國佔領捷克,或 1939 年 4 月起',v:()=>{const x=dateOf(S.day);return `目前 ${x.y} 年 ${x.m} 月`.slice(3)}};
const F_ANSCH={f:()=>!alive('AUS')||S.wt>=25,t:'德奧合併,或世界緊張度 25% 以上',v:()=>`世界緊張度 ${Math.floor(S.wt)}%`};

// ---------- 國策 ----------
const FLH=(id,d)=>['spiritLv',id,d];
const F_MAINS=['fra_army','fra_navy','fra_air'];
FOCUS2.FRA=()=>[
  // 政治
  {id:'fra_front',n:'人民陣線政府',branch:'pol',tier:'s',x:0.5,y:0,ai:1,d:'左翼聯合政府上台,布魯姆出任總理。',fx:[FLH('fra_unstable',-.5),['pp',50],['event','blum','事件:布魯姆出任總理']]},
  {id:'fra_matignon',n:'馬提尼翁協議',branch:'pol',tier:'m',x:0,y:1,req:['fra_front'],excl:['fra_austerity'],ai:3,d:'政府、資方與工會達成協議:加薪、帶薪休假、每週四十小時。',
    fx:[['stab',.1],['spirit','fra_40h']]},
  {id:'fra_austerity',n:'財政緊縮',branch:'pol',tier:'m',x:1,y:1,req:['fra_front'],excl:['fra_matignon'],hist:false,d:'優先平衡預算、穩定法郎,把資金留給工業。',fx:[['stab',-.05],['build','civ',2],['spirit','fra_austx']]},
  {id:'fra_daladier',n:'達拉第法令',branch:'pol',tier:'m',x:0.5,y:2,reqAny:['fra_matignon','fra_austerity'],avail:F_ANSCH,ai:7,d:'政府以行政命令推動重整軍備,放寬工時限制。',
    fx:[['unspirit','fra_40h'],FLH('fra_unstable',-.5),['event','dala','事件:達拉第出任總理']]},
  {id:'fra_defense',n:'國防與安全',branch:'pol',tier:'m',x:0.5,y:3,req:['fra_daladier'],ai:12,d:'凝聚國內對國防的共識。',fx:[['ws',.1],['spirit','fra_verdun']]},
  {id:'fra_patrie',n:'祖國在危急中',branch:'pol',tier:'l',x:0.5,y:4,req:['fra_defense'],avail:F_WAR_GER,ai:16,d:'號召全國保衛祖國。',fx:[FLH('fra_weary',-.5),['ws',.1]]},
  {id:'fra_resist',n:'帝國的抵抗',branch:'pol',tier:'m',x:2,y:3,avail:{f:()=>!!S.fired.fraFight,t:'停戰事件中選擇「遷往阿爾及爾,繼續作戰」'},ai:20,d:'以北非與殖民地為基地繼續作戰。',
    fx:[['mp',300],['fn','步兵師 +4(部署在阿爾及爾;失守時放在其他還在手上的北非省份,北非全部失守時改在首都)',N=>fraDivAfrica(N,4)],['decision','fra_colconsc','解鎖決議「殖民地徵兵」']]},
  {id:'fra_free',n:'自由法國',branch:'pol',tier:'s',x:2,y:4,req:['fra_resist'],avail:CND.allied('ENG'),ai:21,d:'與盟國並肩作戰,直到解放本土。',
    fx:[['ws',.15],['pp',100],['fn','「殖民地徵兵」冷卻減半(120 → 60 天;正在冷卻的剩餘天數也減半)',N=>{N.fraFastConsc=1;const c=N.decCd&&N.decCd.fra_colconsc;if(c&&c>S.day)N.decCd.fra_colconsc=S.day+Math.ceil((c-S.day)/2)}]]},
  // 工業
  {id:'fra_nat',n:'軍工國有化',branch:'ind',tier:'m',x:4,y:0,ai:2,d:'把主要的兵工廠收歸國有。',fx:[['build','mil',1],['pp',50],['spirit','fra_natx']]},
  {id:'fra_4yp',n:'四年重整軍備計畫',branch:'ind',tier:'l',x:3,y:1,req:['fra_nat'],avail:CND.tension(15),ai:5,d:'撥出鉅額預算擴充軍備。',fx:[['build','mil',3],['spirit','fra_4ypx']]},
  {id:'fra_colind',n:'殖民地工業',branch:'ind',tier:'m',x:4,y:1,req:['fra_nat'],ai:9,d:'在北非建立工業。',fx:[['fn','北非 民用工廠 +2',N=>fraBuildIn(N,fraNAfrica(N),'civ',2)]]},
  {id:'fra_steel',n:'洛林鋼鐵',branch:'ind',tier:'m',x:5,y:1,req:['fra_nat'],ai:8,d:'擴大洛林的鐵礦與鋼廠。',fx:[['spirit','fra_steel']]},
  {id:'fra_usplanes',n:'向美國採購飛機',branch:'ind',tier:'m',x:2.5,y:2,req:['fra_4yp'],avail:CND.all(CND.alive('USA'),CND.tension(30)),ai:11,d:'向美國訂購戰鬥機,彌補國內產能的不足。',fx:[['decision','fra_cash','解鎖決議「現購自運」:美國解除中立法後,可以重複向美國購買戰鬥機']]},
  {id:'fra_armmin',n:'軍備部',branch:'ind',tier:'m',x:3.5,y:2,req:['fra_4yp'],avail:F_WAR_GER,ai:14,d:'成立軍備部,統籌戰時生產。',fx:[['build','mil',3],['spirit','fra_armament']]},
  {id:'fra_disperse',n:'工業分散',branch:'ind',tier:'m',x:3.5,y:3,req:['fra_armmin'],ai:17,d:'把前線附近的工廠搬到南部。',
    fx:[['tech','disp'],['fn','離敵軍 300 公里內的工廠(最多 4 座,軍工優先)搬到後方;搬遷的軍工廠停工 60 天(顧問「搬遷停工時間縮短」可縮短)',fraRelocate]]},
  {id:'fra_colres',n:'殖民地資源',branch:'ind',tier:'m',x:4.5,y:2,req:['fra_colind'],ai:15,d:'開發印度支那的橡膠與非洲的礦產。',fx:[['spirit','fra_colres']]},
  // 軍事:先選主力
  {id:'fra_army',n:'陸軍優先',branch:'mil',tier:'s',x:7,y:0,excl:['fra_navy','fra_air'],ai:4,d:'資源優先投入陸軍與要塞。',fx:[['spirit','fra_army_first'],['main','army']]},
  {id:'fra_navy',n:'海軍優先',branch:'mil',tier:'s',x:8.5,y:0,excl:['fra_army','fra_air'],hist:false,d:'維持強大的艦隊。',fx:[['spirit','fra_navy_first'],['main','navy']]},
  {id:'fra_air',n:'空軍優先',branch:'mil',tier:'s',x:9.5,y:0,excl:['fra_army','fra_navy'],hist:false,d:'重建落後的空軍。',fx:[['spirit','fra_air_first'],['main','air']]},
  {id:'fra_maginot',n:'延伸馬奇諾防線',branch:'mil',line:'army',tier:'m',x:6.5,y:1,reqAny:F_MAINS,excl:['fra_mech'],ai:6,d:'把防線延伸到比利時邊境。',
    fx:[['fort',['GER','BEL','LUX'],1],['tech','dfn1'],['decision','fra_line','解鎖決議「加固防線」:自己選一段邊境加蓋要塞']]},
  {id:'fra_mech',n:'機械化預備軍',branch:'mil',line:'army',tier:'m',x:7.5,y:1,reqAny:F_MAINS,excl:['fra_maginot'],hist:false,d:'建立機動的預備兵力,隨時堵住突破口。',
    fx:[['tech','mot1'],['stock','mot',150],['rboost','arm',.5],['spirit','fra_rail']]},
  {id:'fra_dcr',n:'裝甲預備師',branch:'mil',line:'army',tier:'m',x:7,y:2,reqAny:['fra_maginot','fra_mech'],ai:10,d:'組建裝甲預備師。',fx:[['tech','arm1b'],['stock','tank',100]]},
  {id:'fra_colmob',n:'殖民地動員',branch:'mil',line:'army',tier:'m',x:7,y:3,req:['fra_dcr'],avail:CND.atWar(),ai:13,d:'動員殖民地的兵力。',fx:[['mp',200],['div',2],['decision','fra_colconsc','提早解鎖決議「殖民地徵兵」']]},
  {id:'fra_rich',n:'黎塞留級戰艦',branch:'mil',line:'navy',tier:'l',x:8.5,y:1,reqAny:F_MAINS,ai:18,d:'建造新一代的快速戰艦。',fx:[['ships',{bb:1}],['tech','bb2'],['spirit','fra_richx']]},
  {id:'fra_medfleet',n:'地中海艦隊',branch:'mil',line:'navy',tier:'m',x:8.5,y:2,req:['fra_rich'],ai:22,d:'加強地中海的艦隊,壓制義大利海軍。',fx:[['ships',{cl:2,dd:4},[43.1,5.9,'土倫(地中海)']],['spirit','fra_med'],['spirit','fra_medx']]},
  {id:'fra_dewo',n:'新型戰鬥機',branch:'mil',line:'air',tier:'m',x:9.5,y:1,reqAny:F_MAINS,ai:19,d:'量產新型戰鬥機。',fx:[['stock','ftr',100],['rboost','air',.5]]},
  // 外交
  {id:'fra_little',n:'小協約國',branch:'dip',tier:'m',x:11,y:0,ai:2.5,d:'與東歐的小國維持同盟。',fx:[['guar','CZE'],['pp',50]]},
  {id:'fra_sov',n:'法蘇互助條約',branch:'dip',tier:'s',x:11,y:1,req:['fra_little'],avail:CND.alive('SOV'),ai:6.5,d:'與蘇聯簽訂互助條約,牽制德國。歷史上兩國沒有簽訂軍事協定。',fx:[['pp',100],['fn','世界緊張度 −2%',()=>{S.wt=Math.max(0,S.wt-2)}],['fn','不含保證獨立或參戰義務',()=>{}]]},
  {id:'fra_nonint',n:'不干涉西班牙',branch:'dip',tier:'s',x:12,y:0,avail:{f:()=>!!S.scw&&atWar('NSP','SPA'),t:'西班牙內戰進行中'},ai:3.5,d:'左翼支持者要求援助西班牙共和政府,英國與國內右派反對介入。',fx:[['fn','事件:不干涉,或秘密援助共和政府',N=>fraSpain(N)]]},
  {id:'fra_staff',n:'英法參謀會談',branch:'dip',tier:'m',x:13,y:0,avail:CND.tension(25),ai:9.5,d:'與英國協調作戰計畫。',
    fx:[['ws',.1],['fn','法國與英國都獲得精神「英法參謀會談」(攻擊 +5%,英法不再同陣營時移除)',N=>{addSpirit(N,'fra_staff');const E=N_('ENG');if(E&&E.alive&&allied('ENG',N.tag))addSpirit(E,'fra_staff')}]]},
  {id:'fra_poland',n:'保證波蘭',branch:'dip',tier:'s',x:12,y:1,avail:F_CZE_GONE,bypass:{f:N=>N.guar.includes('POL')||allied(N.tag,'POL')||!alive('POL')||!!N_('POL').over,t:'已經保證波蘭,或波蘭已不存在、已成為別國的附屬國'},ai:10.5,d:'保證波蘭的獨立。',fx:[['guar','POL']]},
  {id:'fra_bureau',n:'第二局',branch:'dip',tier:'s',x:13,y:1,req:['fra_staff'],ai:15.5,d:'加強情報工作。',fx:[['fn','特工 +1',N=>FX.spy(N)],['tech','crypto'],['fn','阿登情報:德國在比利時、盧森堡邊境集結(達德國陸軍三成以上)時收到情報',N=>{N.fraArd=1}]]},
  {id:'fra_saar',n:'薩爾攻勢',branch:'dip',tier:'m',x:12,y:2,avail:F_SAAR,hist:false,d:'趁德軍主力在東線,向薩爾地區發動攻勢。',fx:[['spirit','fra_saar',30]]},
];

// 西班牙內戰的兩難(布魯姆政府)
function fraSpain(N){ask(N.tag,'西班牙內戰','西班牙共和政府請求法國援助。左翼支持者要求出手,英國與國內右派則反對介入。\n・不干涉:穩定度 +5%。\n・秘密援助共和政府:共和政府獲得 2 座軍工廠的援助(法國軍工廠 −1);法國穩定度 −3%、戰爭支持 +5%。',
  [['不干涉',()=>{FX.stab(N,.05);log('法國宣布不干涉西班牙內戰。','')}],
   ['秘密援助共和政府',()=>{scwAid(N,2);FX.stab(N,-.03);FX.ws(N,.05);log('法國秘密援助西班牙共和政府。','big')}]],0)}
// 阿登情報:每 7 天檢查德國在比利時、盧森堡邊境的兵力(看實際部署,玩家操作的德國也一樣)
function fraArdTick(){const F=N_('FRA'),G=N_('GER');if(!F||!F.alive||!F.fraArd||!G||!G.alive||(F._ardT||0)>S.day)return;/* 德國已經打進低地國家,或法國已經流亡:情報沒有意義了 */if(['BEL','LUX','NET'].some(t=>atWar('GER',t))||(typeof homeExile==='function'&&homeExile(F)))return;
  const nb=new Set(['BEL','LUX','NET']);let tot=0,bd=0,best=-1,bn=0;const at={};
  for(const u of S.units){if(u.tag!=='GER'||u.sea)continue;tot++;if(NB[u.p].some(x=>x<NL&&nb.has(S.prov[x].c))){bd++;at[u.p]=(at[u.p]||0)+1;if(at[u.p]>bn){bn=at[u.p];best=u.p}}}
  if(tot<10||bd<tot*.3)return;F._ardT=S.day+180;
  if(F.tag===S.player){const msg=`第二局情報:德軍 ${bd} 個師(全軍 ${Math.round(bd/tot*100)}%)集結在比利時、盧森堡邊境,主力可能繞過馬奇諾防線,經阿登或低地國家進攻。`;logI(msg,'warn');if(typeof window!=='undefined'&&window.autoPauseHit)window.autoPauseHit('inv',msg,false,best)}}

// ---------- 決議 ----------
function fraLineSpots(N,t){const nb=t==='BEL'?['BEL','LUX']:[t];const ps=[];for(let i=0;i<NL;i++)if(!colonial(N.tag,i)&&NB[i].some(x=>x<NL&&nb.includes(S.prov[x].c)))ps.push(i);return decFortSpots(N,ps)}/* 只算本土(不含殖民地) */
Object.assign(DECISIONS,{
  fra_line:{n:t=>`加固防線:${t==='BEL'?'比利時、盧森堡':nm(t)}邊境`,d:'本土(不含殖民地)這段邊境每個還沒滿 3 級的省份各排一項要塞工程(排在建造佇列最前面,可以自己往後調;建造速度 +50% 直到完工;要塞本身仍要花建造量)。價格:每省 10 點政治點數。上一批工程完工前不能再執行。',cat:'war',cost:10,cd:90,
    costN:(N,t)=>10*Math.max(1,fraLineSpots(N,t).length),
    noT:'我國目前沒有和德國、比利時、義大利、西班牙接壤。',targets:N=>['GER','BEL','ITA','SPA'].filter(t=>alive(t)&&neighborTags(N).includes(t)),
    tok:(N,t)=>decFortBusy(N,'fra_line')?'上一批防線工程還沒完工':fraLineSpots(N,t).length?true:'這段邊境的要塞都已經是 3 級(上限)或已在建造中,執行不會有效果',
    fx:t=>[['fn',`與${t==='BEL'?'比利時、盧森堡':nm(t)}接壤的省份各排一項要塞工程(排在建造佇列最前面,可以自己往後調;建造速度 +50%)`,N=>decQueueForts(N,fraLineSpots(N,t),'fra_line',.5)]],ai:(N,t)=>t==='GER'&&(N.pp||0)>120},
  fra_cash:{n:'現購自運',d:'付現金、自己運送,向美國購買戰鬥機:戰鬥機 +80;代價是 180 天內民生消費占比 +12%(約少 3~4 座可用於建造的民用工廠,代表付出去的外匯與黃金)。',cat:'eco',cost:30,cd:90,
    avail:{f:N=>{const U=N_('USA');if(!U||!U.alive||atWar(N.tag,'USA')||hasSpirit(U,'usa_neutral'))return false;const d=(U.focus&&U.focus.done)||[];return d.includes('u_cash')||d.includes('u_inter')||U.war.length>0},t:'美國開放軍售(美國完成「現購自運」或「介入主義」,或美國已參戰),且沒有中立法'},
    fx:[['stock','ftr',80],['spirit','fra_gold',180]],ai:N=>N.war.length>0&&(N.pp||0)>60},
  fra_colconsc:{n:'殖民地徵兵',d:'在北非與其他殖民地徵兵:人力 +10 萬,並在北非組建 1 個步兵師(扣一般步兵師的裝備與人力;不夠時未滿編)。',cat:'war',cost:40,cd:120,cdN:N=>N.fraFastConsc?60:120,
    fx:[['mp',100],['fn','步兵師 +1(部署在阿爾及爾;失守時放在其他還在手上的北非省份,北非全部失守時改在首都;扣裝備與人力)',N=>fraDivAfrica(N,1,true)]],ai:N=>N.mp<mpNow(N)*4},
});

// ---------- 事件 ----------
// 停戰:與大國交戰、首都失守、投降進度達到門檻的 60%
function fraArmisticeReady(){const F=N_('FRA');if(!F||!F.alive||!F.war.some(e=>N_(e)&&N_(e).major))return false;const si=surrenderInfo(F);return si.capLost&&si.total>=si.thr*.6}
/* 電腦法國要不要請求停戰:用各國共用的和談分數(peace.js pnBase:離投降多近、盟友還在不在打、兵力比、僵持、戰爭支持),對佔著首都的大國(沒有就對兵力最多的交戰大國),滿 PN.OK 才停戰;不滿就在本土繼續打,每 30 天再看一次。玩家照舊自己選。CAPT=oldarm 恢復成一到條件就停戰 */
const FRA_ARM_D=30;
function fraPeaceScore(){const F=N_('FRA'),E=F.war.filter(e=>alive(e)&&N_(e).major),c=S.prov[F.capital]&&S.prov[F.capital].c,C={},y=E.includes(c)?c:E.slice().sort((a,b)=>pnForce(b,'FRA',C)-pnForce(a,'FRA',C)||(a<b?-1:1))[0];if(!y)return null;const rows=pnBase('FRA',y);return{y,rows,tot:pnSum(rows)}}
function fraAskPeace(){const F=N_('FRA');if(!F.ai||typeof pnBase!=='function'||typeof window!=='undefined'&&window.CAPT==='oldarm')return true;const A=S.fraArm;if(A&&S.day-A.d<FRA_ARM_D)return false;const s=fraPeaceScore();if(!s||s.tot>=PN.OK)return true;
  if(!A){const m='首都失守,法國政府決定不請求停戰,退到南方繼續作戰。';log(m,'big');if(S.player&&(atWar(S.player,'FRA')||allied(S.player,'FRA'))&&typeof chron==='function')chron(m,'dip')}
  S.fraArm={d:S.day,n:(A?A.n:0)+1,s:s.tot,r:(A&&A.r||[]).concat([[S.day,s.tot]])};return false}
Object.assign(EVX,{
  blum:{byFocus:true,lapse:()=>!alive('FRA')},
  dala:{byFocus:true,lapse:()=>!alive('FRA')},
  armistice:{trig:()=>fraArmisticeReady()&&fraAskPeace(),lapse:()=>!alive('FRA')},
});
EXP_EVENTS.push(
  {id:'armistice',cond:()=>alive('FRA'),run(){const F=N_('FRA');const si=surrenderInfo(F);
    ask('FRA','停戰',`首都失守,軍隊節節敗退(投降進度 ${Math.round(si.total)} / ${Math.round(si.thr)})。政府內部主張停戰的聲音越來越大。要怎麼做?\n・遷往阿爾及爾:戰爭繼續,本土仍被佔領。得到「帝國的抵抗」:投降門檻從 ${Math.round(si.thr)} 提高到 ${Math.round(si.thr+30)},穩定度 −10%。阿爾及爾還在我方手上時,首都才會搬過去;搬了之後,巴黎失守仍算在投降進度裡。\n・請求停戰:法國立刻投降,由戰勝國召開和會決定法國的命運。這局遊戲到此結束。`,[
      ['遷往阿爾及爾,繼續作戰',()=>{S.fired.fraFight=true;const a=provByCity('阿爾及爾');if(a>=0&&S.prov[a].c==='FRA'){F.capital=a;S.dirtyMap=true}
        addSpirit(F,'fra_empire');log('法國政府遷往阿爾及爾,依託殖民地繼續作戰。','big')}],
      ['請求停戰',()=>{log('法國政府請求停戰。','big');capitulate('FRA')}]],1/* 電腦法國照舊請求停戰;玩家看到的第一個(醒目)按鈕是繼續作戰 */)}},
);

// ================= 中後期國策(設計稿:docs/法國中後期國策大綱.md) =================
Object.assign(SPIRITS,{
  fl_reserve:{n:'預備役總動員',d:'動員所有預備役。',m:{mpm:.1,stab:-.03}},
  fl_block:{n:'封鎖德國',d:'英法海軍封鎖德國的海上貿易。',m:{},eco:{tags:['GER'],v:.3},txt:'和法國交戰時,德國進口占用的民用工廠 +30%(多國同類效果取最大值)'},
  fl_rhine:{n:'萊茵攻勢',d:'向萊茵河發動攻勢,目標是德國本土。',m:{atkGerCore:.15}},
  fl_b1:{n:'B1 bis 重戰車',d:'裝甲厚重的重戰車,守得住但跑不快、很耗油。',m:{armDef:.15,armMove:-.1,armCost:.05}},
  fl_d520:{n:'D.520 戰鬥機',d:'法國最好的戰鬥機;問題一直是數量,這次全力量產。',m:{ftrCost:-.15}},
  fl_med:{n:'地中海攻勢',d:'法國艦隊在地中海轉守為攻。',m:{medNav:.1}},
  fl_lowc:{n:'解放低地國家',d:'與當地的抵抗組織合作收復失地。',m:{retake:.1}},
  fl_rhineland:{n:'萊茵蘭佔領行政',d:'在萊茵蘭建立軍政府。',m:{},occA:{tags:['GER'],out:.25,res:.2},txt:'佔領的德國本土省份:產出 +25%,抵抗 +20%'},
  fl_gen:{n:'朱安與戴高樂',d:'戴高樂主張集中使用裝甲;朱安率北非山地部隊從山區突破。',m:{gArmAtk:.1,gHill:.1}},
  fl_staff:{n:'英法聯合參謀部',d:'英法統一作戰計畫,並肩作戰時互相支援。',m:{orgAllyEng:.15}},
  fl_mil:{n:'軍工總動員',d:'工廠全面轉向軍需。',m:{milOut:.05,stab:-.03}},
  fl_colres:{n:'殖民地資源 II',d:'擴大殖民地的橡膠與礦產開發。',m:{add_rubber:3,add_tungsten:2}},
  fl_rail:{n:'鐵路調度 II',d:'更完善的鐵路調度。',m:{homeMove:.2}},
  fl_air:{n:'空軍重建計畫',d:'加速生產新型飛機。',m:{airOut:.1}},
  fl_weygand:{n:'魏剛刺蝟陣地',d:'以村莊與森林為據點,全方位防禦。',m:{allDef:.1}},
  fl_bordeaux:{n:'政府遷往波爾多',d:'政府遷往波爾多,巴黎失守也能繼續指揮戰爭。',m:{capHalf:1}},
  fl_arm:{n:'全民武裝',d:'動員民眾,工廠的人手變少(每次動員都疊加)。',m:{milOut:-.05}},
  fl_homeair:{n:'本土防空',d:'戰鬥機留在本土,1940 年大批戰鬥機停在後方沒上前線。',m:{homeAir:.25,awayAir:-.1}},
  fl_pass:{n:'他們不得通過',d:'「他們不得通過!」',m:{will:.2,ws:.1}},
});
// 長期封鎖:和德國交戰滿 1 年,雙方都沒有佔領對方的核心省份
const FL_NOOCC={f:N=>{if(N.vpLost>0)return false;for(let i=0;i<NL;i++)if(P[i].tag==='GER'&&S.prov[i].c===N.tag)return false;return true},t:'雙方都沒有佔領對方的核心省份',off:()=>'有一方佔領了對方的核心省份'};
{const base=FOCUS2.FRA;FOCUS2.FRA=()=>base().concat(lateTree({y0:6,
  entry:{id:'fl_total',n:'全面戰爭',branch:'pol',tier:'s',avail:CND.any(CND.all(CND.any(L_WAR('GER',365),L_YEAR(1942),CND.homeDanger()),CND.any(L_OWN('巴黎'),L_OWN('波爾多'))),{f:()=>!!S.fired.fraFight,t:'政府已遷往阿爾及爾繼續作戰'}),/* 流亡政府也能進入中後期 *//* 本土危急也能進入:開戰第一年最需要防守路線;巴黎失守時政府還在波爾多也算 */d:'法國投入全面戰爭。之後依戰況開放三條路線。',fx:[['pp',25]]},
  shared:[
    {id:'fl_afr',n:'非洲軍團',branch:'mil',line:'army',tier:'m',d:'北非的殖民地部隊編成精銳的師。',fx:[['ldiv','inf','非洲軍團','阿爾及爾']]},
    {id:'fl_reserve',n:'預備役總動員',branch:'pol',tier:'m',d:'動員所有預備役。',fx:[['spirit','fl_reserve']]},
    {id:'fl_block',n:'封鎖德國',branch:'dip',tier:'m',d:'英法海軍封鎖德國的海上貿易。',fx:[['spirit','fl_block']]},
  ],
  routes:[
    {n:'萊茵攻勢',cond:CND.any(CND.warGood(),L_OWN('薩爾布呂肯')),items:[
      {id:'fl_rhine',n:'萊茵攻勢',branch:'mil',line:'army',tier:'l',d:'向萊茵河發動攻勢。',fx:[['spirit','fl_rhine',180]]},
      {id:'fl_dg',n:'戴高樂裝甲師',branch:'mil',line:'army',tier:'m',avail:CND.focus('fra_dcr','裝甲預備師'),d:'戴高樂指揮的第 4 裝甲預備師。',fx:[['ldiv','arm','戴高樂裝甲師']]},
      {id:'fl_b1',n:'B1 bis 重戰車',branch:'ind',line:'army',tier:'m',d:'量產 B1 bis 重戰車。',fx:[['spirit','fl_b1']]},
      {id:'fl_d520',n:'D.520 戰鬥機',branch:'mil',line:'air',tier:'m',d:'量產 D.520 戰鬥機。',fx:[['spirit','fl_d520']]},
      {id:'fl_med',n:'地中海攻勢',branch:'mil',line:'navy',tier:'m',d:'法國艦隊在地中海轉守為攻。',fx:[['spirit','fl_med']]},
      {id:'fl_lowc',n:'解放低地國家',branch:'mil',line:'army',tier:'m',d:'解放比利時與荷蘭。',fx:[['spirit','fl_lowc']]},
      {id:'fl_rhineland',n:'萊茵蘭佔領行政',branch:'pol',tier:'m',d:'在萊茵蘭建立軍政府。',fx:[['spirit','fl_rhineland']]},
      {id:'fl_gen',n:'朱安與戴高樂',branch:'mil',line:'army',tier:'m',d:'新一代將領取代舊將。',fx:[['spirit','fl_gen']]},
    ]},
    {n:'長期封鎖',cond:CND.any(CND.stalemate(),CND.all(L_WAR('GER',365),FL_NOOCC)),items:[
      {id:'fl_naind',n:'北非工業 II',branch:'ind',tier:'m',d:'擴大北非的工業。',fx:[['fn','北非 民用工廠 +2',N=>fraBuildIn(N,fraNAfrica(N),'civ',2)]]},
      {id:'fl_staff',n:'英法聯合參謀部',branch:'mil',tier:'m',avail:CND.allied('ENG'),d:'英法統一作戰計畫。',fx:[['spirit','fl_staff']]},
      {id:'fl_mil',n:'軍工總動員',branch:'ind',tier:'m',d:'工廠全面轉向軍需。',fx:[['spirit','fl_mil']]},
      {id:'fl_bureau',n:'第二局擴編',branch:'dip',tier:'s',d:'擴編情報機關。',fx:[['fn','特工 +1',N=>FX.spy(N)]]},
      {id:'fl_colres',n:'殖民地資源 II',branch:'ind',tier:'m',d:'擴大殖民地的資源開發。',fx:[['spirit','fl_colres']]},
      {id:'fl_north',n:'北方防線',branch:'mil',line:'army',tier:'m',d:'加強北部與東部的防線。',fx:[['lfort',['里爾','梅斯','史特拉斯堡'],1]]},
      {id:'fl_rail',n:'鐵路調度 II',branch:'ind',tier:'m',d:'更完善的鐵路調度。',fx:[['spirit','fl_rail']]},
      {id:'fl_air',n:'空軍重建計畫',branch:'ind',line:'air',tier:'m',d:'加速生產新型飛機。',fx:[['spirit','fl_air']]},
    ]},
    {n:'保衛巴黎',cond:CND.any(CND.homeDanger(),L_ENEMY_CTRL('里爾','梅斯')),items:[
      {id:'fl_paris',n:'巴黎防衛',branch:'mil',line:'army',tier:'m',d:'在巴黎與漢斯周圍構築工事。',fx:[['lfort',['巴黎','漢斯'],2]]},
      {id:'fl_weygand',n:'魏剛刺蝟陣地',branch:'mil',line:'army',tier:'l',d:'以村莊與森林為據點,全方位防禦。',fx:[['spirit','fl_weygand']]},
      {id:'fl_bordeaux',n:'政府遷往波爾多',branch:'pol',tier:'m',avail:L_OWN('波爾多'),d:'政府遷往波爾多。',fx:[['spirit','fl_bordeaux']]},
      {id:'fl_brittany',n:'布列塔尼堡壘',branch:'mil',line:'army',tier:'m',d:'在布列塔尼構築最後的據點。',fx:[['lfort',['布雷斯特','雷恩'],2]]},
      {id:'fl_arm',n:'全民武裝',branch:'pol',tier:'s',d:'動員民眾保衛祖國。',fx:[['decision','fl_arm','解鎖決議「全民武裝」(到總覽的「決議」區塊使用):在本土組建步兵師,照常扣裝備與人力;每次使用軍工產出 −5%']]},
      {id:'fl_homeair',n:'本土防空',branch:'mil',line:'air',tier:'s',d:'戰鬥機留守本土,前線的空中掩護變少。',fx:[['spirit','fl_homeair']]},
      {id:'fl_south',n:'工業分散 II',branch:'ind',tier:'m',d:'再把前線附近的工廠搬到南部。',fx:[['fn','離敵軍 300 公里內的工廠搬到南部;搬遷的軍工廠停工 60 天',N=>fraRelocate(N)]]},
      {id:'fl_pass',n:'他們不得通過',branch:'pol',tier:'l',d:'「他們不得通過!」',fx:[['spirit','fl_pass']]},
    ]},
  ]}))}
DECISIONS.fl_arm={n:'全民武裝',d:'在本土組建 2 個步兵師(照常扣步兵師的裝備與人力)。每次使用,軍工產出 −5%(疊加)。',cat:'war',cost:25,cd:90,
  fx:[['fn','本土組建 2 個步兵師(扣裝備與人力);軍工產出 −5%(疊加)',N=>lateMobDiv(N,'fl_arm','全民武裝')]],ai:N=>homeDanger(N)};
