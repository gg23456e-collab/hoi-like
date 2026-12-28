// 德國中後期國策(實驗模式;預設開啟)。大綱:docs/德國中後期國策大綱.md。數值暫定。
// 入口「戰爭的第二階段」之後依戰況開放三條路線:攻勢(攻勢有利)、消耗戰(陷入僵局)、困境(本土危急)
'use strict';
// ---------- 國家精神 ----------
Object.assign(SPIRITS,{
  ger_blau:{n:'藍色方案',d:'南方集團軍群全力奪取高加索油田,北線轉為守勢。',m:{allAtk:.1,allDef:-.05}},
  ger_cauc:{n:'高加索油田',d:'佔領的油田恢復生產(依佔領的巴庫、格羅茲尼、克拉斯諾達爾數量)。',m:{add_oil:30}},
  ger_sealion_prep:{n:'渡海準備',d:'登陸艇與運輸船集結完畢,隨時可以渡過英吉利海峽。',m:{invAtk:.25,convoy:-.5}},
  ger_collab:{n:'合作政權',d:'在佔領區扶植地方行政機構,降低統治成本。',m:{occRes:-.4,occOut:-.15}},
  ger_direct:{n:'直接統治',d:'佔領區由德國軍政機關直接管理,資源全部運回德國。',m:{occOut:.25,occRes:.5}},
  ger_std:{n:'生產標準化',d:'集中生產少數定型的武器,產線效率更高,但轉產新型號要從頭磨合。',m:{prodCap:.15,lineReset:.67}},
  ger_wallwork:{n:'壁壘工程',d:'大批工人與建材投入海岸防線。',m:{cons:-.2}},
  ger_wolf:{n:'狼群戰術',d:'潛艇集體行動,集中攻擊護航船團。',m:{subW:.25}},
  ger_labor:{n:'佔領區勞動徵用',d:'從佔領區徵調勞動力投入德國的工廠。',m:{milOut:.1,occRes:.5,stab:-.05}},
  ger_hold:{n:'死守令',d:'前線部隊不得後退。',m:{allDef:.15,holdFast:1}},
  ger_elastic:{n:'彈性防禦',d:'以空間換取時間,保存兵力再伺機反擊。',m:{retreatEase:1,retake:.2}},
  ger_volks:{n:'國民突擊隊',d:'工廠的勞動力被抽調組成民兵。',m:{milOut:-.05}},
  ger_disperse:{n:'工業疏散',d:'工廠分散到地下與鄉間,轟炸的效果大減。',m:{bombRed:.4}},
  ger_dispersing:{n:'疏散進行中',d:'工廠搬遷期間產量下降。',m:{milOut:-.15}},
  ger_nero:{n:'焦土命令',d:'撤退時破壞所有工業設施,不留給敵人。',m:{scorch:1,stab:-.1}},
  ger_keep:{n:'保留工業',d:'不破壞本國的工業設施,為戰後保留家園。',m:{stab:.05}},
});

// ---------- 條件 ----------
const G2_P2=CND.warMajor(365);
const G2_Y43={f:()=>dateOf(S.day).y>=1943,t:'1943 年以後',v:()=>`${dateOf(S.day).y} 年`};
// 佔領的外國(核心省份被德國控制的國家數)與佔領省份數
function g2Occ(N){const tags=new Set();let n=0;for(let i=0;i<NL;i++){const q=S.prov[i];if(q.c!==N.tag)continue;const k=P[i].tag;if(k===N.tag||!N_(k)||allied(N.tag,k))continue;tags.add(k);n++}return{tags:tags.size,n}}
const G2_OCC2={f:N=>g2Occ(N).tags>=2,t:'佔領 2 個以上國家的領土'};
const G2_OCC10={f:N=>g2Occ(N).n>=10,t:'佔領 10 個以上的外國省份'};
const G2_BOMB={f:N=>(N.bombDmg||0)>=.03||homeDanger(N),t:'遭受戰略轟炸(工業損失 3% 以上)或本土危急'};
/* 構築海岸防線的候選:還沒設防的己方沿海省份。60 天內偵察到敵軍準備登陸的地點(與附近 300 公里)排最前面,其餘照離倫敦的距離 */
function gerWallCands(N){const L=provByCity('倫敦');const W=S.landWarn&&S.landWarn[N.tag];const wp=W&&S.day-W.d<=60?W.p:null;const c=[];for(let i=0;i<NL;i++){const q=S.prov[i];if(q.c===N.tag&&P[i].s.length&&q.wall!==N.tag)c.push(i)}
  const key=i=>(wp!=null&&km(i,wp)<=300?km(i,wp)-1e6:0)+(L>=0?km(i,L):-PV[i]);return c.sort((a,b)=>key(a)-key(b))}
const G2_WEST={f:N=>atWar(N.tag,'ENG')||atWar(N.tag,'USA'),t:'與英國或美國交戰中'};
const G2_OILC=['巴庫','格羅茲尼','克拉斯諾達爾'];

// ---------- 國策(版面與其他七國相同:lateTree) ----------
{const base=FOCUS2.GER;FOCUS2.GER=()=>base().concat(lateTree({y0:8,
  entry:{id:'ger_phase2',n:'戰爭的第二階段',branch:'pol',tier:'s',reqAny:['ger_totalwar','ger_speer'],avail:CND.any(G2_P2,L_YEAR(1942)),d:'閃電戰的時代過去了,德國必須為長期戰爭重新規劃。之後依戰況開放三條路線:攻勢有利時走「攻勢」,陷入僵局時走「消耗戰」,本土危急時走「困境」。',
    fx:[['pp',50]]},
  shared:[
    {id:'gl_hj',n:'希特勒青年團徵召',branch:'pol',tier:'m',d:'徵召希特勒青年團的少年入伍。',fx:[['spirit','gl_hj']]},
    {id:'gl_gauge',n:'鐵路軌距改造',branch:'ind',tier:'m',d:'把佔領區的鐵路改成德國的標準軌距。',fx:[['spirit','gl_gauge']]},
    {id:'gl_panther',n:'豹式戰車',branch:'mil',line:'army',tier:'l',d:'對抗 T-34 的新型中型戰車。',fx:[['spirit','gl_panther']]},
  ],
  routes:[
    {n:'攻勢',cond:CND.warGood(),items:[
      {id:'ger_blau',n:'藍色方案',branch:'mil',tier:'l',avail:CND.atWarWith('SOV'),d:'奪取高加索的油田,讓蘇聯失去燃料,也解決德國自己的石油短缺。',
    fx:[['spirit','ger_blau',365],['fn','佔領巴庫、格羅茲尼、克拉斯諾達爾後,每佔一個就取得「高加索油田」的三分之一(滿額石油 +30);蘇聯會收到德軍目標的情報',N=>{N.g2blau=true;const V=N_('SOV');if(V&&!V.ai)log('情報:德軍的夏季攻勢目標是高加索油田(巴庫、格羅茲尼)。','warn')}]]},
      {id:'ger_afrika',n:'非洲軍',branch:'mil',tier:'m',avail:CND.all(CND.atWarWith('ENG'),CND.controls('的黎波里')),d:'派遣精銳部隊支援北非的義大利軍,目標是蘇伊士運河。',
    fx:[['decision','ger_afrika','解鎖決議「派遣非洲軍」:最多 6 個閒置的師經地中海運往的黎波里(英國艦隊可以攔截)']]},
      {id:'ger_sealion2',n:'海獅作戰',branch:'mil',tier:'l',avail:CND.all(CND.atWarWith('ENG'),FRA_OUT),d:'集結全部登陸船隻,渡海進攻英國本土。',
    fx:[['decision','ger_sealion_go','解鎖決議「渡海準備」:90 天內登陸攻擊 +25%、運兵船團損失減半;開始時英國會收到警告']]},
      {id:'ger_neworder',n:'新秩序',branch:'pol',tier:'s',avail:G2_OCC2,d:'決定如何治理佔領的歐洲。下一步二選一:合作政權或直接統治。',fx:[['pp',25]]},
      {id:'ger_collab',n:'合作政權',branch:'pol',tier:'m',avail:CND.focus('ger_neworder','新秩序'),excl:['ger_direct'],hist:false,d:'透過地方的合作政府治理佔領區。',fx:[['spirit','ger_collab']]},
      {id:'ger_direct',n:'直接統治',branch:'pol',tier:'m',avail:CND.focus('ger_neworder','新秩序'),excl:['ger_collab'],d:'由德國直接管理佔領區。',fx:[['spirit','ger_direct']]},
      {id:'gl_crete',n:'克里特空降',branch:'mil',line:'army',tier:'m',d:'第 7 空降師與空降突擊團。',fx:[['ldiv','inf','第 7 空降師'],['spirit','gl_crete']]},
      {id:'gl_ss',n:'武裝親衛隊裝甲軍',branch:'mil',line:'army',tier:'l',d:'精銳的裝甲部隊。',fx:[['fn',LATE_DIV_TXT('arm','武裝親衛隊裝甲軍')+'(走「國防軍自主」時番號改為「大德意志師」)',N=>lateDivs(N,'arm',N.focus&&N.focus.done.includes('ger_wehr')?'大德意志師':'武裝親衛隊裝甲軍')]]},
      {id:'gl_arctic',n:'北極航線攔截',branch:'mil',line:'navy',tier:'m',d:'從挪威出擊,攔截前往摩爾曼斯克的船團。',fx:[['spirit','gl_arctic']]},
    ]},
    {n:'消耗戰',cond:CND.stalemate(),items:[
      {id:'ger_std',n:'生產標準化',branch:'ind',tier:'l',d:'減少武器型號,集中量產定型的裝備。',fx:[['spirit','ger_std']]},
      {id:'ger_atlwall',n:'大西洋壁壘',branch:'ind',tier:'m',avail:G2_WEST,d:'沿著大西洋與北海海岸構築永久防線。',
    fx:[['decision','ger_wall','解鎖決議「構築海岸防線」:選離英國最近、還沒設防的 5 個己方沿海省份,在該處登陸的敵軍攻擊 −20%,並各排一項加速的要塞工程']]},
      {id:'ger_wolf',n:'狼群戰術',branch:'mil',tier:'m',avail:CND.any(CND.focus('ger_u','潛艇戰'),CND.focus('ger_atl','大西洋之戰')),d:'潛艇以群體行動,集中攻擊護航船團。',fx:[['spirit','ger_wolf']]},
      {id:'ger_wonder',n:'奇蹟武器',branch:'ind',tier:'l',avail:G2_Y43,d:'把希望寄託在噴射機與火箭等新式武器上。',
    fx:[['rboost','air',.6],['decision','ger_vweapon','解鎖決議「V 武器攻擊」:打擊英國的工業與穩定度,但會提高英國的戰爭支持']]},
      {id:'ger_labor',n:'佔領區勞動徵用',branch:'ind',tier:'m',avail:G2_OCC10,d:'從佔領區徵調勞動力投入德國的工廠。',fx:[['spirit','ger_labor']]},
      {id:'gl_fstaff',n:'戰鬥機參謀部',branch:'ind',line:'air',tier:'m',d:'集中資源生產戰鬥機。',fx:[['spirit','gl_fstaff']]},
      {id:'gl_ostwall',n:'東方壁壘',branch:'mil',line:'army',tier:'m',d:'在東線後方構築防線。',fx:[['fn','跟蘇聯接壤、勝利點最高的 4 個自己的省份各排 1 級要塞工程(排在建造佇列最前面,可以自己往後調;建造速度 +100%)',N=>focusFortsAt(N,glOstwall(N),1,'東方壁壘')]]},
      {id:'gl_buna',n:'布納橡膠',branch:'ind',tier:'m',d:'擴建合成橡膠工廠。',fx:[['spirit','gl_buna']]},
    ]},
    {n:'困境',cond:CND.homeDanger(),items:[
      {id:'ger_hold',n:'死守令',branch:'mil',tier:'m',excl:['ger_elastic'],d:'命令前線部隊寸土不讓。',fx:[['spirit','ger_hold']]},
      {id:'ger_elastic',n:'彈性防禦',branch:'mil',tier:'m',excl:['ger_hold'],hist:false,d:'允許指揮官主動後撤,保存兵力伺機反擊。',fx:[['spirit','ger_elastic']]},
      {id:'ger_volks',n:'國民突擊隊',branch:'pol',tier:'s',d:'動員所有還能拿起武器的人。',
    fx:[['decision','ger_volks','解鎖決議「動員國民突擊隊」(到總覽的「決議」區塊使用):組建步兵師,照常扣裝備與人力;每次使用軍工產出 −5%']]},
      {id:'ger_disperse',n:'工業疏散',branch:'ind',tier:'m',avail:G2_BOMB,d:'把工廠分散到地下與鄉間。',
    fx:[['spirit','ger_disperse'],['spirit','ger_dispersing',60]]},
      {id:'ger_nero',n:'焦土命令',branch:'pol',tier:'m',excl:['ger_keep'],d:'撤退時破壞所有工業設施。',fx:[['spirit','ger_nero']]},
      {id:'ger_keep',n:'保留工業',branch:'pol',tier:'m',excl:['ger_nero'],hist:false,d:'拒絕破壞本國的工業設施。',fx:[['spirit','ger_keep']]},
      {id:'ger_july',n:'七月密謀',branch:'pol',tier:'l',avail:{f:N=>(N.stab||0)<.4,t:'穩定度低於 40%'},hist:false,d:'軍中的反對派計畫推翻政權,與西方國家單獨停戰。',
    fx:[['fn','政變本身一定成功(停戰提案一定送出,但對方可以拒絕):新政府向英國、美國提出單獨停戰,條件是德國撤出西歐與北歐的佔領區(德蘇戰爭繼續)。英美可以拒絕;電腦控制的英美只有在自己本土危急時才接受,否則要求無條件投降,這時德國獲得精神「沒有退路」(戰爭支持 +5%,一年)。對方回覆後會跳出通知',N=>g2July(N)]]},
      {id:'gl_reichair',n:'帝國防空',branch:'mil',line:'air',tier:'m',d:'戰鬥機與高射砲調回本土保護工業,前線因此缺砲。',fx:[['spirit','gl_reichair']]},
      {id:'gl_reserve',n:'本土預備軍',branch:'mil',line:'army',tier:'m',d:'補充軍編成新的師。',fx:[['ldiv','inf','本土預備軍','柏林']]},
      {id:'gl_rhine',n:'守望萊茵',branch:'mil',line:'army',tier:'l',d:'集中最後的預備隊發動反攻。',fx:[['spirit','gl_rhine'],['ws',-.05]]},
    ]},
  ]}))}
// 東方壁壘:跟蘇聯接壤、勝利點最高的 4 個自己的省份
function glOstwall(N){const ps=[];for(let i=0;i<NL;i++)if(S.prov[i].c===N.tag&&NB[i].some(q=>q<NL&&S.prov[q].c==='SOV'))ps.push(i);return ps.sort((a,b)=>PV[b]-PV[a]).slice(0,4)}
Object.assign(SPIRITS,{
  gl_hj:{n:'希特勒青年團徵召',d:'少年也被徵召入伍,學校與研究機構缺人。',m:{mpm:.1,res:-.05}},
  gl_gauge:{n:'鐵路軌距改造',d:'蘇聯的寬軌鐵路改成德國的標準軌距。',m:{hubFullSov:.375}},
  gl_panther:{n:'豹式戰車',d:'性能優秀但結構複雜、難以量產的新型戰車。',m:{armAtk:.15,armCost:.2}},
  gl_crete:{n:'空降部隊',d:'空降部隊的集結與降落更有效率。',m:{paraOrg:1}},
  gl_arctic:{n:'北極航線攔截',d:'潛艇與飛機攔截北極船團。',m:{raidMul:.15}},
  gl_fstaff:{n:'戰鬥機參謀部',d:'集中資源生產戰鬥機。',m:{airOut:.15}},
  gl_buna:{n:'布納橡膠',d:'合成橡膠工廠擴建。',m:{add_rubber:6}},
  gl_reichair:{n:'帝國防空',d:'戰鬥機與上萬門 88 砲集中保衛本土,前線因此缺砲。',m:{homeAir:.1,bombRed:.25,artCost:.1}},
  gl_rhine:{n:'守望萊茵',d:'選在壞天氣發動反攻,讓敵方的飛機飛不起來。',m:{atkWinter:.15,wntAir:1}},
});

// 七月密謀
function g2July(N){FX.lead(N,'臨時政府','堅持到底');log('七月密謀:政變成功,德國成立臨時政府,向英國、美國提出單獨停戰。','big');
  const W=['FRA','BEL','NET','LUX','DEN','NOR','ENG'];
  lateArmistice(N,{to:['ENG','USA'],title:'德國的停戰提議',why:'德國臨時政府提議單獨停戰:德軍撤出西歐與北歐的佔領區,雙方停止作戰。德國與蘇聯的戰爭會繼續。',inReg:i=>W.includes(P[i].tag),keep:['SOV']})}

// 每月:藍色方案的油田
function g2Monthly(){const N=N_('GER');if(!N||!N.alive||!N.g2blau)return;let n=0;for(const c of G2_OILC){const p=provByCity(c);if(p>=0&&(S.prov[p].c==='GER'||allied('GER',S.prov[p].c)))n++}
  const s=(N.spirits||[]).find(x=>x.id==='ger_cauc');if(n){if(!s)addSpirit(N,'ger_cauc',0,n/3);else if(s.lv!==n/3){s.lv=n/3;N._m=null}}else if(hasSpirit(N,'ger_cauc'))removeSpirit(N,'ger_cauc','油田失守')}

// ---------- 決議 ----------
Object.assign(DECISIONS,{
  ger_afrika:{n:'派遣非洲軍',d:'把最多 6 個閒置、在沿海省份的師經地中海運往的黎波里。',cat:'war',cost:25,once:true,
    avail:CND.all(CND.controls('的黎波里'),CND.atWarWith('ENG')),
    fx:[['fn','最多 6 個閒置的師經海路前往的黎波里',N=>{const t=provByCity('的黎波里');if(t<0)return;let n=0;
      for(const u of S.units){if(n>=6)break;if(u.tag!==N.tag||u.sea||u.path.length||u.att!=null||u.hg!=null||!P[u.p].s.length||hostileAdj(N.tag,u.p))continue;if(orderSea(u,t,'dec','非洲軍')===true)n++}
      if(N.tag===S.player)log(n?`${n} 個師啟程前往的黎波里。`:'沒有可以派往北非的閒置沿海部隊。',n?'good':'warn')}]],ai:()=>true},
  ger_sealion_go:{n:'渡海準備',d:'集結登陸艇與運輸船,90 天內渡海登陸的攻擊 +25%、運兵船團的損失減半。英國會收到警告。',cat:'war',cost:50,once:true,
    avail:CND.all(CND.atWarWith('ENG'),CND.alive('ENG')),
    fx:[['spirit','ger_sealion_prep',90],['fn','英國收到德軍集結的情報',N=>{if(S.player==='ENG'||allied(S.player,'ENG'))log('情報:德軍正在海峽沿岸集結登陸艇,渡海進攻可能迫在眉睫!','warn')}]],ai:()=>true},
  ger_wall:{n:'構築海岸防線',coast:true,d:'選還沒設防的 5 個己方沿海省份(60 天內偵察到敵軍準備登陸的地點附近優先,其次離英國最近):立刻設置障礙,在該處登陸的敵軍攻擊 −20%;並各排一項要塞工程(排在建造佇列最前面,可以自己往後調;建造速度 +50% 直到完工)。',cat:'war',cost:50,cd:120,
    avail:CND.all(G2_WEST,{f:N=>gerWallCands(N).length>0,t:'還有沒設防的己方沿海省份'}),
    fx:[['fn','5 個沿海省份設置障礙(登陸攻擊 −20%),各排一項要塞工程(排在建造佇列最前面,可以自己往後調;建造速度 +50%)',N=>{const ps=gerWallCands(N).slice(0,5);for(const i of ps)S.prov[i].wall=N.tag;decQueueForts(N,ps,'ger_wall',.5);
      if(N.tag===S.player)log(ps.length?`海岸障礙已設置:${ps.map(pname).join('、')}。`:'沒有可以構築防線的沿海省份。',ps.length?'good':'warn')}]],
    ai:N=>(N.pp||0)>80},
  ger_vweapon:{n:'V 武器攻擊',d:'以火箭打擊英國:英國的工業損失 +4%、穩定度 −2%,但戰爭支持 +2%(攻擊反而讓英國人更團結)。',cat:'war',cost:30,cd:30,
    avail:CND.all(CND.atWarWith('ENG'),CND.alive('ENG')),
    fx:[['fn','打擊英國的城市',N=>{const E=N_('ENG');if(!E)return;E.bombDmg=Math.min(.35,(E.bombDmg||0)+.04);FX.stab(E,-.02);FX.ws(E,.02);if(S.player==='ENG'||N.tag===S.player){/* 只是訊息:依日期輪流寫英國本土勝利點最高的幾座城市,不用亂數 */const cs=[];for(let i=0;i<NL;i++)if(P[i].tag==='ENG'&&S.prov[i].c==='ENG'&&!colonial('ENG',i)&&PV[i]>0)cs.push(i);cs.sort((a,b)=>PV[b]-PV[a]);const c=cs.length?cs.slice(0,5)[Math.floor(S.day/30)%Math.min(5,cs.length)]:-1;
      log(`V 武器擊中了${c>=0?pname(c):'英國的城市'}:英國工業 −4%(轟炸造成的減產累計 ${Math.round(E.bombDmg*100)}%,每月恢復一半)、穩定度 −2%、戰爭支持 +2%。`,'warn')}}]],
    ai:N=>(N.pp||0)>60},
  ger_volks:{n:'動員國民突擊隊',d:'組建 2 個步兵師(照常扣步兵師的裝備與人力)。每次使用,軍工產出 −5%(疊加)。',cat:'war',cost:25,cd:90,
    fx:[['fn','組建 2 個步兵師(扣裝備與人力);軍工產出 −5%(疊加)',N=>lateMobDiv(N,'ger_volks','國民突擊隊')]],ai:N=>homeDanger(N)},
});
