// 德國中後期國策(實驗模式)。大綱:docs/德國中後期國策大綱.md。數值暫定。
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
const G2_WEST={f:N=>atWar(N.tag,'ENG')||atWar(N.tag,'USA'),t:'與英國或美國交戰中'};
const G2_OILC=['巴庫','格羅茲尼','克拉斯諾達爾'];

// ---------- 國策 ----------
// 測試開關:預設關閉。網址加上 ?g2=1(或測試程式設 window.CAPT='g2')才會出現在國策樹裡
const G2_ON=typeof window!=='undefined'&&(/[?&]g2=1\b/.test((window.location&&window.location.search)||'')||window.CAPT==='g2');
if(G2_ON){const base=FOCUS2.GER;FOCUS2.GER=()=>base().concat([
  {id:'ger_phase2',n:'戰爭的第二階段',branch:'pol',tier:'s',x:5,y:7,reqAny:['ger_totalwar','ger_speer'],avail:G2_P2,ai:41,d:'閃電戰的時代過去了,德國必須為長期戰爭重新規劃。之後依戰況開放三條路線:攻勢有利時走攻勢,陷入僵局時走消耗戰,本土危急時走困境。',
    fx:[['pp',50]]},
  // 攻勢
  {id:'ger_blau',n:'藍色方案',branch:'mil',tier:'l',x:0,y:8,req:['ger_phase2'],avail:CND.all(CND.warGood(),CND.atWarWith('SOV')),ai:42,d:'奪取高加索的油田,讓蘇聯失去燃料,也解決德國自己的石油短缺。',
    fx:[['spirit','ger_blau',365],['fn','佔領巴庫、格羅茲尼、克拉斯諾達爾後,每佔一個就取得「高加索油田」的三分之一(滿額石油 +30);蘇聯會收到德軍目標的情報',N=>{N.g2blau=true;const V=N_('SOV');if(V&&!V.ai)log('情報:德軍的夏季攻勢目標是高加索油田(巴庫、格羅茲尼)。','warn')}]]},
  {id:'ger_afrika',n:'非洲軍',branch:'mil',tier:'m',x:1,y:8,req:['ger_phase2'],avail:CND.all(CND.warGood(),CND.atWarWith('ENG'),CND.controls('的黎波里')),ai:43,d:'派遣精銳部隊支援北非的義大利軍,目標是蘇伊士運河。',
    fx:[['decision','ger_afrika','解鎖決議「派遣非洲軍」:最多 6 個閒置的師經地中海運往的黎波里(英國艦隊可以攔截)']]},
  {id:'ger_sealion2',n:'海獅作戰',branch:'mil',tier:'l',x:2,y:8,req:['ger_phase2'],avail:CND.all(CND.warGood(),CND.atWarWith('ENG'),FRA_OUT),ai:44,d:'集結全部登陸船隻,渡海進攻英國本土。',
    fx:[['decision','ger_sealion_go','解鎖決議「渡海準備」:90 天內登陸攻擊 +25%、運兵船團損失減半;開始時英國會收到警告']]},
  {id:'ger_neworder',n:'新秩序',branch:'pol',tier:'s',x:1,y:9,req:['ger_phase2'],avail:CND.all(CND.warGood(),G2_OCC2),ai:45,d:'決定如何治理佔領的歐洲。下一步二選一:合作政權或直接統治。',fx:[['pp',25]]},
  {id:'ger_collab',n:'合作政權',branch:'pol',tier:'m',x:0.5,y:10,req:['ger_neworder'],excl:['ger_direct'],hist:false,d:'透過地方的合作政府治理佔領區。',fx:[['spirit','ger_collab']]},
  {id:'ger_direct',n:'直接統治',branch:'pol',tier:'m',x:1.5,y:10,req:['ger_neworder'],excl:['ger_collab'],ai:46,d:'由德國直接管理佔領區。',fx:[['spirit','ger_direct']]},
  // 消耗戰
  {id:'ger_std',n:'生產標準化',branch:'ind',tier:'l',x:4,y:8,req:['ger_phase2'],avail:CND.stalemate(),ai:42,d:'減少武器型號,集中量產定型的裝備。',fx:[['spirit','ger_std']]},
  {id:'ger_atlwall',n:'大西洋壁壘',branch:'ind',tier:'m',x:5,y:8,req:['ger_phase2'],avail:CND.all(CND.stalemate(),G2_WEST),ai:43,d:'沿著大西洋與北海海岸構築永久防線。',
    fx:[['decision','ger_wall','解鎖決議「構築海岸防線」:選離英國最近、還沒設防的 5 個己方沿海省份,在該處登陸的敵軍攻擊 −20%,並各排一項加速的要塞工程']]},
  {id:'ger_wolf',n:'狼群戰術',branch:'mil',tier:'m',x:6,y:8,req:['ger_phase2'],reqAny:['ger_u','ger_atl'],avail:CND.stalemate(),ai:44,d:'潛艇以群體行動,集中攻擊護航船團。',fx:[['spirit','ger_wolf']]},
  {id:'ger_wonder',n:'奇蹟武器',branch:'ind',tier:'l',x:4.5,y:9,req:['ger_phase2'],avail:CND.all(G2_Y43,CND.any(CND.stalemate(),CND.homeDanger())),ai:47,d:'把希望寄託在噴射機與火箭等新式武器上。',
    fx:[['rboost','air',.6],['decision','ger_vweapon','解鎖決議「V 武器攻擊」:打擊英國的工業與穩定度,但會提高英國的戰爭支持']]},
  {id:'ger_labor',n:'佔領區勞動徵用',branch:'ind',tier:'m',x:5.5,y:9,req:['ger_phase2'],avail:CND.all(CND.stalemate(),G2_OCC10),ai:48,d:'從佔領區徵調勞動力投入德國的工廠。',fx:[['spirit','ger_labor']]},
  // 困境
  {id:'ger_hold',n:'死守令',branch:'mil',tier:'m',x:8,y:8,req:['ger_phase2'],excl:['ger_elastic'],avail:CND.homeDanger(),ai:42,d:'命令前線部隊寸土不讓。',fx:[['spirit','ger_hold']]},
  {id:'ger_elastic',n:'彈性防禦',branch:'mil',tier:'m',x:9,y:8,req:['ger_phase2'],excl:['ger_hold'],avail:CND.homeDanger(),hist:false,d:'允許指揮官主動後撤,保存兵力伺機反擊。',fx:[['spirit','ger_elastic']]},
  {id:'ger_volks',n:'國民突擊隊',branch:'pol',tier:'s',x:10,y:8,req:['ger_phase2'],avail:CND.homeDanger(),ai:43,d:'動員所有還能拿起武器的人。',
    fx:[['decision','ger_volks','解鎖決議「動員國民突擊隊」:在本國每個還控制的城市(勝利點 3 以上,最多 12 個)產生一個民兵師(兵力與組織度只有一半),軍工產出 −5%']]},
  {id:'ger_disperse',n:'工業疏散',branch:'ind',tier:'m',x:11,y:8,req:['ger_phase2'],avail:G2_BOMB,ai:44,d:'把工廠分散到地下與鄉間。',
    fx:[['spirit','ger_disperse'],['spirit','ger_dispersing',60]]},
  {id:'ger_nero',n:'焦土命令',branch:'pol',tier:'m',x:8.5,y:9,req:['ger_phase2'],excl:['ger_keep'],avail:CND.homeDanger(),ai:45,d:'撤退時破壞所有工業設施。',fx:[['spirit','ger_nero']]},
  {id:'ger_keep',n:'保留工業',branch:'pol',tier:'m',x:9.5,y:9,req:['ger_phase2'],excl:['ger_nero'],avail:CND.homeDanger(),hist:false,d:'拒絕破壞本國的工業設施。',fx:[['spirit','ger_keep']]},
  {id:'ger_july',n:'七月密謀',branch:'pol',tier:'l',x:10.5,y:9,req:['ger_phase2'],avail:CND.all(CND.homeDanger(),{f:N=>(N.stab||0)<.4,t:'穩定度低於 40%'}),hist:false,d:'軍中的反對派計畫推翻政權,與西方國家單獨停戰。',
    fx:[['fn','完成時觸發政變(成功率 60%)。成功:新政府向英國、美國提出單獨停戰,條件是德國撤出西歐與北歐的佔領區;電腦控制的英美在德國失去的勝利點還不到 30% 時接受(德國已經快崩潰時拒絕)。失敗:穩定度 −15%、政治點數 −100',N=>g2July(N)]]},
])}

// 七月密謀
function g2July(N){if(Math.random()>=.6){FX.stab(N,-.15);N.pp=Math.max(0,(N.pp||0)-100);log('七月密謀失敗:政變被鎮壓,參與的軍官遭到整肅。','big');return}
  FX.lead(N,'臨時政府','堅持到底');log('七月密謀成功:德國成立臨時政府,向英國、美國提出單獨停戰。','big');
  const W=['FRA','BEL','NET','LUX','DEN','NOR','ENG'];
  const ask1=t=>{const T=N_(t);if(!T||!T.alive||!atWar(N.tag,t))return;
    const acc=()=>{// 德國撤出西歐與北歐的佔領區
      const by={};for(let i=0;i<NL;i++){const q=S.prov[i];if(q.c!==N.tag)continue;const k=P[i].tag;if(W.includes(k))(by[k]=by[k]||[]).push(i)}
      for(const[k,ps]of Object.entries(by)){if(alive(k)){for(const i of ps)S.prov[i].c=k}else reviveNation(k,ps,null,'dem',N_('ENG')&&N_('ENG').fac)}
      for(const X of [...N.war])if(X!=='SOV'&&(X===t||(N_(X)&&N_(X).fac&&N_(X).fac===T.fac&&X!=='SOV')))makePeace(N.tag,X);
      refreshAll();log(`${nm(t)}接受了德國臨時政府的單獨停戰,德軍撤出西歐與北歐。`,'big')};
    const why=`德國臨時政府提議單獨停戰:德軍撤出西歐與北歐的佔領區,雙方停止作戰。德國與蘇聯的戰爭會繼續。`;
    if(!T.ai)ask(t,'德國的停戰提議',why,[['接受',acc],['拒絕(要求無條件投降)',()=>log(`${nm(t)}拒絕了德國的停戰提議。`,'big')]],0,N.tag);
    else if(N.vpOwn>0&&N.vpLost/N.vpOwn<.3)acc();else log(`${nm(t)}拒絕了德國的停戰提議,要求無條件投降。`,'big')};
  ask1('ENG');ask1('USA')}

// 每月:藍色方案的油田
function g2Monthly(){const N=N_('GER');if(!N||!N.alive||!N.g2blau)return;let n=0;for(const c of G2_OILC){const p=provByCity(c);if(p>=0&&(S.prov[p].c==='GER'||allied('GER',S.prov[p].c)))n++}
  const s=(N.spirits||[]).find(x=>x.id==='ger_cauc');if(n){if(!s)addSpirit(N,'ger_cauc',0,n/3);else if(s.lv!==n/3){s.lv=n/3;N._m=null}}else if(hasSpirit(N,'ger_cauc'))removeSpirit(N,'ger_cauc','油田失守')}

// ---------- 決議 ----------
Object.assign(DECISIONS,{
  ger_afrika:{n:'派遣非洲軍',d:'把最多 6 個閒置、在沿海省份的師經地中海運往的黎波里。',cat:'war',cost:25,once:true,
    avail:CND.all(CND.controls('的黎波里'),CND.atWarWith('ENG')),
    fx:[['fn','最多 6 個閒置的師經海路前往的黎波里',N=>{const t=provByCity('的黎波里');if(t<0)return;let n=0;
      for(const u of S.units){if(n>=6)break;if(u.tag!==N.tag||u.sea||u.path.length||u.att!=null||u.hg!=null||!P[u.p].s.length||hostileAdj(N.tag,u.p))continue;if(orderSea(u,t)===true)n++}
      if(N.tag===S.player)log(n?`${n} 個師啟程前往的黎波里。`:'沒有可以派往北非的閒置沿海部隊。',n?'good':'warn')}]],ai:()=>true},
  ger_sealion_go:{n:'渡海準備',d:'集結登陸艇與運輸船,90 天內渡海登陸的攻擊 +25%、運兵船團的損失減半。英國會收到警告。',cat:'war',cost:50,once:true,
    avail:CND.all(CND.atWarWith('ENG'),CND.alive('ENG')),
    fx:[['spirit','ger_sealion_prep',90],['fn','英國收到德軍集結的情報',N=>{if(S.player==='ENG'||allied(S.player,'ENG'))log('情報:德軍正在海峽沿岸集結登陸艇,渡海進攻可能迫在眉睫!','warn')}]],ai:()=>true},
  ger_wall:{n:'構築海岸防線',d:'選離英國最近、還沒設防的 5 個己方沿海省份:立刻設置障礙,在該處登陸的敵軍攻擊 −20%;並各排一項要塞工程(排在建造佇列最前面,建造速度 +50% 直到完工)。',cat:'war',cost:50,cd:120,
    avail:G2_WEST,
    fx:[['fn','5 個沿海省份設置障礙(登陸攻擊 −20%),各排一項要塞工程(建造速度 +50%)',N=>{const L=provByCity('倫敦');const c=[];for(let i=0;i<NL;i++){const q=S.prov[i];if(q.c===N.tag&&P[i].s.length&&q.wall!==N.tag)c.push(i)}
      c.sort((a,b)=>L>=0?km(a,L)-km(b,L):PV[b]-PV[a]);const ps=c.slice(0,5);for(const i of ps)S.prov[i].wall=N.tag;decQueueForts(N,ps,'ger_wall',.5);
      if(N.tag===S.player)log(ps.length?`海岸障礙已設置:${ps.map(pname).join('、')}。`:'沒有可以構築防線的沿海省份。',ps.length?'good':'warn')}]],
    ai:N=>(N.pp||0)>80},
  ger_vweapon:{n:'V 武器攻擊',d:'以火箭打擊英國:英國的工業損失 +4%、穩定度 −2%,但戰爭支持 +2%(攻擊反而讓英國人更團結)。',cat:'war',cost:30,cd:30,
    avail:CND.all(CND.atWarWith('ENG'),CND.alive('ENG')),
    fx:[['fn','打擊英國的城市',N=>{const E=N_('ENG');if(!E)return;E.bombDmg=Math.min(.35,(E.bombDmg||0)+.04);FX.stab(E,-.02);FX.ws(E,.02);if(S.player==='ENG'||N.tag===S.player)log('V 武器擊中了英國的城市。','warn')}]],
    ai:N=>(N.pp||0)>60},
  ger_volks:{n:'動員國民突擊隊',d:'在本國每個還控制的城市(勝利點 3 以上,最多 12 個)產生一個民兵師,兵力與組織度只有一半;工廠勞動力被抽走,軍工產出 −5%。',cat:'war',cost:25,once:true,
    avail:CND.homeDanger(),
    fx:[['fn','產生民兵師',N=>{const ps=[];for(let i=0;i<NL;i++)if(P[i].tag===N.tag&&S.prov[i].c===N.tag&&PV[i]>=3)ps.push(i);ps.sort((a,b)=>PV[b]-PV[a]);
      for(const p of ps.slice(0,12))addUnit(N.tag,'inf',p,.5,.5);if(N.tag===S.player)log(`國民突擊隊:${Math.min(12,ps.length)} 個民兵師成軍。`,'good')}],['spirit','ger_volks']],ai:()=>true},
});
