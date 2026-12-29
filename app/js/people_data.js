// 人物系統(測試版)各國資料。設計稿:docs/人物設計稿-*.md。數值暫定。
// 顧問欄位:id role n cost m(在職修正) mf(N)+mft(依情況的修正與說明) fd(國策天數) sp(減輕/加重精神) x(專屬能力說明) once(聘用時一次)
//   in:{c,t,f} 登場條件;out:{c,t,f,notice,at,msg,delay,save} 離開;back:{c,t,f} 可再聘用;ai:電腦的優先順序(小的先選,沒有就不選)
'use strict';
// ---------- 條件輔助 ----------
const pdF=(t,id)=>p2Focus(N_(t),id);
const pdFD=(t,id)=>{const N=N_(t);const v=N&&N.focus&&N.focus.doneD&&N.focus.doneD[id];return v==null?null:v};
const pdEV=id=>!!(S.firedD&&S.firedD[id]>=0);
// 法國接受停戰(停戰事件發生、而且沒有選「遷往阿爾及爾,繼續作戰」)
const pdArm=()=>pdEV('armistice')&&!S.fired.fraFight;
const pdWar=(a,b)=>{if(!atWar(a,b))return -1;const st=S.warStart[[a,b].sort().join('-')];return st==null?0:S.day-st};
const pdVP=t=>{const N=N_(t);return N?N.vpLost/Math.max(1,N.vpOwn):0};
const pdLd=(t,n)=>{const N=N_(t);const v=N&&N.p2&&N.p2.ld&&N.p2.ld[n];return v==null?null:v};
const pdCity=(nmx,t)=>{const p=provByCity(nmx);return p>=0&&(S.prov[p].c===t||allied(t,S.prov[p].c))};
const pdDead=t=>!alive(t);
const pdChurchill=()=>N_('ENG')&&N_('ENG').leader==='邱吉爾';
const pdAxisWar=t=>['GER','ITA','JAP'].some(x=>atWar(t,x));

// ---------- 領袖特質 ----------
Object.assign(LTRAIT2,{
  '元首的直覺':{d:'所有國策天數 −5%',fd:{all:-.05}},
  '穩健保守':{d:'建造速度 +5%',m:{cons:.05}},
  '財政紀律':{d:'民生消費占比 −2%',m:{consumer:-.02}},
  '堅持到底':{d:'戰爭支持目標值 +5%',m:{ws:.05}},
  '看守內閣':{d:'穩定度目標值 +2%',m:{stab:.02}},
  '人民陣線':{d:'穩定度目標值 +3%',m:{stab:.03}},
  '重整軍備':{d:'建造速度 +5%',m:{cons:.05}},
  '繼續作戰':{d:'戰爭支持目標值 +5%',m:{ws:.05}},
  '國民革命':{d:'穩定度目標值 +5%',m:{stab:.05}},
  '軍部大臣現役武官制':{d:'政治點數 +0.2/日',m:{ppg:.2}},
  '不以國民政府為對手':{nf:N=>(S.warStart||{})[['CHI',N.tag].sort().join('-')]!=null?'不以國民政府為對手':'眾望所歸',d:'與中國交戰時,戰爭支持目標值 +5%',mf:N=>atWar(N.tag,'CHI')?{ws:.05}:null},
  '天皇親政':{d:'穩定度目標值 +3%',m:{stab:.03}},
  '軍部內閣':{d:'每月人力 +5%',m:{mpm:.05}},
  '領袖':{d:'政治點數 +0.2/日',m:{ppg:.2}},
  '停戰政府':{d:'穩定度目標值 +5%',m:{stab:.05}},
  '鋼鐵意志':{d:'每月人力 +5%',m:{mpm:.05}},
  '委員長':{d:'每月人力 +5%',m:{mpm:.05}},
  '爐邊談話':{d:'穩定度目標值 +3%',m:{stab:.03}},
});

// ---------- 德國 ----------
PEOPLE2.GER={
  leaders:[{n:'希特勒',tr:'元首的直覺'}],
  adv:[
    {id:'GER_goebbels',role:'pol',n:'戈培爾',cost:150,m:{ws:.05},fd:{branch:{pol:-.15}},ai:1},
    {id:'GER_ribbentrop',role:'pol',n:'里賓特洛甫',cost:150,m:{stab:-.02},fd:{branch:{dip:-.15}},in:{c:()=>p2Date(1938),t:'1938 年起'}},
    {id:'GER_himmler',role:'pol',n:'希姆萊',cost:200,m:{occRes:-.25,stab:.03,qual:-.02},in:{c:N=>p2Focus(N,'ger_ss'),t:'完成「黨衛軍擴張」',f:'ger_ss'},
      out:{c:N=>p2Focus(N,'ger_wehr'),t:'完成「國防軍自主」,被解職',f:'ger_wehr'}},
    {id:'GER_schacht',role:'ind',n:'沙赫特',cost:150,m:{impCost:-.2,consumer:-.03},out:{c:N=>p2Focus(N,'ger_4yp'),t:'完成「四年計畫」,辭職',f:'ger_4yp'},ai:1},
    {id:'GER_goering',role:'ind',n:'戈林',cost:150,m:{ppg:-.1},fd:{branch:{ind:-.15}},in:{c:N=>p2Focus(N,'ger_4yp'),t:'完成「四年計畫」',f:'ger_4yp'},ai:2},
    {id:'GER_todt',role:'ind',n:'托特',cost:150,m:{cons:.1},out:{c:N=>p2Focus(N,'ger_speer'),t:'完成「軍備部改組」,由施佩爾接手',f:'ger_speer'}},
    {id:'GER_speer',role:'ind',n:'施佩爾',cost:200,m:{milOut:.1,prodCap:.05},in:{c:N=>p2Focus(N,'ger_speer'),t:'完成「軍備部改組」',f:'ger_speer'},ai:0},
    {id:'GER_heisenberg',role:'res',n:'海森堡',cost:150,m:{res:.08},ai:1},
    {id:'GER_braun',role:'res',n:'布勞恩',cost:150,m:{res_air:.15},in:{c:()=>p2Date(1937),t:'1937 年起(佩內明德研究所)'}},
    {id:'GER_porsche',role:'res',n:'波爾舍',cost:150,m:{res_arm:.15,armCost:.05},in:{c:N=>p2Focus(N,'ger_panzer'),t:'完成「裝甲兵團」',f:'ger_panzer'}},
    {id:'GER_beck',role:'army',n:'貝克',cost:150,m:{org:.1},out:{c:N=>p2Focus(N,'ger_sudeten'),t:'完成「蘇台德問題」,抗議冒進的戰爭計畫而辭職',f:'ger_sudeten'},ai:1},
    {id:'GER_halder',role:'army',n:'哈爾德',cost:150,m:{allAtk:.05},in:{c:N=>p2Date(1938)||!!p2St(N).gone.GER_beck,t:'1938 年起,或貝克離開後'},ai:2},
    {id:'GER_keitel',role:'army',n:'凱特爾',cost:100,m:{mpm:.05,dismiss:.5},in:{c:()=>p2Date(1938),t:'1938 年起'}},
    {id:'GER_milch',role:'air',n:'米爾希',cost:150,m:{res_air:.1},ai:1},
    {id:'GER_udet',role:'air',n:'烏德特',cost:150,m:{air:.08,res_air:-.05},out:{c:N=>warDaysWithMajor(N)>=700,at:N=>warDaysWithMajor(N)>=730,notice:1,t:'與大國交戰滿兩年,離開'}},
    {id:'GER_raeder',role:'nav',n:'雷德爾',cost:150,m:{nav:.05},fd:{focus:{ger_z:-.25}},out:{c:N=>p2Focus(N,'ger_atl'),t:'完成「大西洋之戰」,由鄧尼茲接手',f:'ger_atl'},ai:1},
    {id:'GER_doenitz',role:'nav',n:'鄧尼茲',cost:150,m:{sub:.15},fd:{focus:{ger_u:-.25}},in:{c:N=>p2Focus(N,'ger_u'),t:'完成「潛艇戰」',f:'ger_u'},ai:2},
  ],
  newGens:[['弗里德里希·保盧斯',0,3,'logi']],
};
Object.assign(GSP,{
  'GER:埃里希·馮·曼施坦因':{sp:'包圍敵軍時攻擊 +15%',bad:'與元首爭執:德國失去 20% 勝利點後,每次撤退 15% 機率被撤職 180 天',out:'撤職為暫時',
    pow:(u,E,att)=>att&&p2Encircling(u.tag,E)?1.15:1,dis:{p:.15,days:180,c:N=>pdVP(N.tag)>=.2}},
  'GER:格爾德·馮·倫德施泰特':{sp:'撤退後 10 天,組織恢復加倍(撤退時組織損失減半)',bad:'撤退時 10% 機率被撤職 90 天',out:'撤職為暫時',rtb:2,dis:{p:.1,days:90}},
  'GER:海因茨·古德里安':{sp:'裝甲師攻下省份後 7 天,組織恢復 +25%',bad:'撤退時 20% 機率被撤職 90 天',out:'撤職為暫時',
    orgR:u=>u.type==='arm'&&u.brk>S.day?1.25:1,dis:{p:.2,days:90}},
  'GER:埃爾溫·隆美爾':{sp:'攻擊 +10%',bad:'衝得太快:組織恢復 −10%(補給消耗大)',pow:(u,E,att)=>att?1.1:1,orgR:()=>.9},
  'GER:瓦爾特·莫德爾':{sp:'部隊被包圍時防禦 +20%',pow:(u,E,att)=>!att&&p2Encircled(u,E)?1.2:1},
  'GER:弗里德里希·保盧斯':{bad:'部隊全數在包圍中被殲滅時,被俘機率 50%(一般將領 20%)',out:'被俘為永久',cap:{p:.5,why:'被俘'}},
});

// ---------- 中華民國 ----------
PEOPLE2.CHI={
  leaders:[{n:'蔣中正',tr:'委員長'}],
  adv:[
    {id:'CHI_soong',role:'pol',n:'宋子文',cost:150,m:{lend:1},fd:{focus:{chi_usaid:-.25,chi_lend:-.25}},ai:1},
    {id:'CHI_wang',role:'pol',n:'汪精衛',cost:100,m:{ppg:.3,ws:-.05},out:{c:()=>!pdCity('南京','CHI')&&pdF('JAP','jap_wang'),t:'南京失守,且日本完成「扶植汪政權」,叛逃'}},
    {id:'CHI_chenlf',role:'pol',n:'陳立夫',cost:150,m:{stab:.05},mf:N=>p2Focus(N,'chi_kmtccp')?{stab:-.03}:null,mft:'國共合作期間:穩定度 −3%(與中共摩擦)'},
    {id:'CHI_weng',role:'ind',n:'翁文灝',cost:150,fd:{branch:{ind:-.15}},sp:{chi_heavy:-.1},ai:2},
    {id:'CHI_kung',role:'ind',n:'孔祥熙',cost:100,m:{cons:.1,ppg:-.1}},
    {id:'CHI_lu',role:'ind',n:'盧作孚',cost:150,m:{relocN:4,relocFast:.5},x:'宜昌大撤退',in:{c:N=>atWar(N.tag,'JAP'),t:'與日本交戰中'},ai:1},
    {id:'CHI_chu',role:'res',n:'竺可楨',cost:150,m:{res:.08}},
    {id:'CHI_yu',role:'res',n:'俞大維',cost:150,m:{res_inf:.15},ai:1},
    {id:'CHI_ho',role:'army',n:'何應欽',cost:150,m:{trainSpd:.1},ai:3},
    {id:'CHI_falk',role:'army',n:'法肯豪森(德國顧問團)',cost:150,m:{qual:.05},fd:{focus:{chi_gerdiv:-.25}},in:{c:N=>p2Focus(N,'chi_german'),t:'完成「中德合作」',f:'chi_german'},
      out:{c:()=>!N_('GER').over/* 德國已是別國的附屬國時,不是柏林自己的決定 */&&((pdF('GER','ger_japan')&&atWar('CHI','JAP'))||allied('GER','JAP')),notice:1,t:'德國完成「親日路線」且中日交戰中,或德日同陣營,被召回(德國是別國的附屬國時不算)'},ai:1},
    {id:'CHI_bai',role:'army',n:'白崇禧',cost:150,m:{allAtk:.05},fd:{focus:{chi_guerrilla:-.25}},in:{c:()=>!alive('GXC')||allied('CHI','GXC'),t:'桂系加入統一戰線或被整編'},ai:2},
    {id:'CHI_chou',role:'air',n:'周至柔',cost:150,m:{res_air:.1},ai:2},
    {id:'CHI_chennault',role:'air',n:'陳納德',cost:150,m:{air:.1},in:{c:N=>p2Focus(N,'chi_volair')||pdF('USA','u_tigers'),t:'完成「志願航空隊」,或美國完成「飛虎隊」',f:'chi_volair'},ai:1},
    {id:'CHI_chensk',role:'nav',n:'陳紹寬',cost:100,m:{fortDef:.1},fd:{focus:{chi_yangtze:-.25}},x:'江防與沉船封江'},
  ],
};
Object.assign(GSP,{
  'CHI:蔣中正':{sp:'首都所在省份防禦 +15%',bad:'越級指揮:所轄集團軍組織恢復 −10%',pow:(u,E,att)=>!att&&E===N_(u.tag).capital?1.15:1,orgR:()=>.9},
  'CHI:薛岳':{sp:'天爐戰法:剛擊退敵軍進攻(30 天內)的省份,從那裡出擊時攻擊 +15%',pow:(u,E,att)=>att&&S.defWin&&S.defWin[u.p]>S.day-30?1.15:1},
  'CHI:孫立人':{sp:'在本國以外作戰時攻擊 +10%',pow:(u,E,att)=>att&&p2Abroad(u,E)?1.1:1},
  'CHI:張自忠':{sp:'防禦 +5%',bad:'身先士卒:部隊全數被殲滅時,殉國機率 50%',out:'殉國為永久',pow:(u,E,att)=>att?1:1.05,cap:{p:.5,why:'殉國'}},
  'CHI:湯恩伯':{bad:'軍紀不佳:組織恢復 −10%(補給消耗大)',orgR:()=>.9},
  '*:李宗仁':{sp:'包圍敵軍時攻擊 +15%(台兒莊)',pow:(u,E,att)=>att&&p2Encircling(u.tag,E)?1.15:1},
  '*:約瑟夫·史迪威':{sp:'在中國、緬甸作戰時攻擊 +10%;調往中國後,所轄集團軍組織恢復 +10%',bad:'調往中國後與委員長不和:指揮部隊時每 30 天政治點數 −10',
    pow:(u,E,att)=>att&&['CHI','BUR','MAN','SHX','GXC','YUN','XSM','PRC'].includes(P[E].tag)?1.1:1,orgR:u=>u.tag==='CHI'?1.1:1,
    ppf:g=>g.tag==='CHI'?[10,30]:null,
    rules:[{act:'move',to:'CHI',sk:4,tr:['jungle','logi'],c:(N,g)=>g.tag==='USA'&&pdF('CHI','chi_exped')&&atWar('USA','JAP')&&!(N_('CHI')&&hasSpirit(N_('CHI'),'cl_stilout')),t:()=>N_('CHI')&&hasSpirit(N_('CHI'),'cl_stil')?'正式接掌中國遠征軍(史迪威事件中已同意由他指揮)':'調往中國,指揮中國遠征軍',f:'chi_exped'}]},
});

// ---------- 日本 ----------
PEOPLE2.JAP={
  leaders:[{n:'岡田啟介',tr:'財政紀律'},
    {n:'廣田弘毅',tr:'軍部大臣現役武官制',c:()=>p2Date(1936,3,9),msg:'二二六事件後,岡田內閣總辭,廣田弘毅出任日本首相。'},
    {n:'近衛文麿',tr:'不以國民政府為對手',c:N=>(p2Date(1937)||p2Focus(N,'jap_tosei'))&&!p2Focus(N,'jap_kodo'),msg:'近衛文麿出任日本首相。'},
    {n:'真崎甚三郎',tr:'天皇親政',c:N=>p2Focus(N,'jap_kodo'),msg:'皇道派的真崎甚三郎組閣。'},
    {n:'東條英機',tr:'軍部內閣',c:N=>p2Focus(N,'jap_tojo'),msg:'東條英機出任日本首相,組成軍部內閣。'}],
  adv:[
    {id:'JAP_kido',role:'pol',n:'木戶幸一',cost:150,m:{stab:.05},ai:1},
    {id:'JAP_matsuoka',role:'pol',n:'松岡洋右',cost:150,m:{tension:.5},fd:{branch:{dip:-.15},focus:{jap_tri:-.25}},in:{c:N=>p2Date(1940)||p2Focus(N,'jap_anticom'),t:'1940 年起,或完成「防共協定」',f:'jap_anticom'},
      out:{c:N=>{const d=pdFD('JAP','jap_nap');return d!=null&&S.day>=d+120},notice:1,t:'完成「日蘇中立條約」後 150 天下台',f:'jap_nap',delay:150}},
    {id:'JAP_kishi',role:'ind',n:'岸信介',cost:150,m:{prodCap:.04},fd:{branch:{ind:-.15}},ai:1},
    {id:'JAP_aikawa',role:'ind',n:'鮎川義介',cost:150,m:{add_steel:2},fd:{focus:{jap_manshu:-.25}}},
    {id:'JAP_yagi',role:'res',n:'八木秀次',cost:150,m:{res:.08}},
    {id:'JAP_horikoshi',role:'res',n:'堀越二郎',cost:150,m:{res_air:.15},fd:{focus:{jap_zero:-.25}},ai:1},
    {id:'JAP_ishiwara',role:'army',n:'石原莞爾',cost:150,m:{org:.1},fd:{focus:{jap_north:-.25}},mf:N=>atWar(N.tag,'CHI')?{ws:-.05}:null,mft:'反對擴大對華戰爭:與中國交戰時戰爭支持 −5%',
      out:{c:N=>pdWar(N.tag,'CHI')>=60,at:N=>pdWar(N.tag,'CHI')>=90,notice:1,t:'與中國交戰滿 90 天,被調離'},ai:1},
    {id:'JAP_sugiyama',role:'army',n:'杉山元',cost:150,m:{allAtk:.05},ai:2},
    {id:'JAP_umezu',role:'army',n:'梅津美治郎',cost:150,m:{allDef:.06},fd:{focus:{jap_kanto:-.25}}},
    {id:'JAP_yamamoto',role:'nav',n:'山本五十六',cost:150,m:{nav:.05},x:'珍珠港奇襲:美國艦隊的損失加重',mf:N=>atWar(N.tag,'USA')?null:{ws:-.05},mft:'反對對美開戰:與美國開戰前,戰爭支持 −5%',ai:1},
    {id:'JAP_nagano',role:'nav',n:'永野修身',cost:150,m:{shipOut:.05},fd:{focus:{jap_ships:-.25}}},
    {id:'JAP_yonai',role:'nav',n:'米內光政',cost:150,m:{stab:.03},fd:{focus:{jap_tri:.5}},out:{c:N=>p2Focus(N,'jap_tri'),t:'完成「三國同盟」,辭職',f:'jap_tri'}},
    {id:'JAP_onishi',role:'air',n:'大西瀧治郎',cost:150,m:{air:.1},ai:1},
    {id:'JAP_genda',role:'air',n:'源田實',cost:150,fd:{focus:{jap_kido:-.25}},once:{t:'海軍轟炸機 +100',run:N=>FX.stock(N,'nav',100)},in:{c:N=>p2Focus(N,'jap_navair'),t:'完成「海軍航空隊」',f:'jap_navair'}},
  ],
  newGens:[['栗林忠道',0,4,'def']],
};
Object.assign(GSP,{
  'JAP:山下奉文':{sp:'馬來之虎:在叢林進攻時,攻擊再 +15%',bad:'與東條不和:完成「東條內閣」後被調往滿洲 180 天',out:'調離為暫時',
    pow:(u,E,att)=>att&&PT[E]==='jungle'?1.15:1,rules:[{act:'away',days:180,f:'jap_tojo',c:N=>p2Focus(N,'jap_tojo'),t:'與東條不和,被調往滿洲'}]},
  'JAP:今村均':{sp:'寬厚的軍政:所指揮部隊攻下的省份,抵抗成長 −20%',occ:.8},
  'JAP:牟田口廉也':{sp:'攻擊 +10%',bad:'冒進:組織恢復 −25%(補給消耗大)、攻方損失 +20%',pow:(u,E,att)=>att?1.1:1,orgR:()=>.75,loss:1.2},
  'JAP:寺內壽一':{sp:'南方軍:在本國以外作戰時,組織恢復 +5%(補給消耗小)',orgR:u=>P[u.p].tag!=='JAP'?1.05:1},
  'JAP:栗林忠道':{sp:'坑道戰:島嶼防禦 +25%',hide:1,pow:(u,E,att)=>!att&&p2Island(E)?1.25:1,
    rules:[{act:'show',c:N=>pdWar(N.tag,'USA')>=730,t:'與美國交戰滿兩年'}]},
});

// ---------- 法國 ----------
PEOPLE2.FRA={
  leaders:[{n:'賴伐爾',tr:'財政紀律'},
    {n:'薩羅',tr:'看守內閣',c:()=>p2Date(1936,1,24),msg:'賴伐爾內閣總辭,薩羅出任法國總理,帶領看守內閣到大選。'},
    {n:'布魯姆',tr:'人民陣線',c:N=>p2Focus(N,'fra_front'),msg:'人民陣線組閣,布魯姆出任法國總理。'},
    {n:'達拉第',tr:'重整軍備',c:N=>p2Focus(N,'fra_daladier')||p2Date(1938),msg:'達拉第出任法國總理,推動重整軍備。'},
    {n:'雷諾',tr:'繼續作戰',c:N=>pdWar(N.tag,'GER')>=180||!!S.fired.fraFight,msg:'雷諾出任法國總理,主張繼續作戰。'}],
  adv:[
    {id:'FRA_mandel',role:'pol',n:'曼德爾',cost:150,m:{ws:.05},out:{c:()=>pdArm(),t:'「停戰」時被維琪政府逮捕'},ai:1},
    {id:'FRA_laval',role:'pol',n:'賴伐爾',cost:150,m:{ws:-.05},fd:{branch:{dip:-.15}},in:{c:()=>p2Date(1936,1,24),t:'1936 年 1 月 24 日卸任總理後'},out:{c:()=>pdArm(),t:'「停戰」時轉投維琪'}},
    {id:'FRA_dautry',role:'ind',n:'多特里',cost:150,m:{milOut:.1},in:{c:N=>p2Focus(N,'fra_armmin'),t:'完成「軍備部」',f:'fra_armmin'},ai:1},
    {id:'FRA_rueff',role:'ind',n:'呂夫',cost:150,m:{consumer:-.03},once:{t:'穩定度 +2.5%(抵銷「財政緊縮」一半的穩定度懲罰)',run:N=>FX.stab(N,.025)},in:{c:N=>p2Focus(N,'fra_austerity'),t:'完成「財政緊縮」',f:'fra_austerity'}},
    {id:'FRA_joliot',role:'res',n:'約里奧-居禮',cost:150,m:{res:.08},ai:1},
    {id:'FRA_ponte',role:'res',n:'蓬特',cost:150,m:{res_air:.1},x:'早期雷達'},
    {id:'FRA_gamelin',role:'army',n:'甘末林',cost:100,m:{allDef:.08,allAtk:-.05},fd:{focus:{fra_maginot:-.25}},out:{c:N=>pdVP(N.tag)>=.1,t:'法國失去 10% 勝利點,被撤換'},ai:1},
    {id:'FRA_georges',role:'army',n:'喬治',cost:150,m:{allDef:.06},ai:2},
    {id:'FRA_vuillemin',role:'air',n:'維耶曼',cost:150,m:{air:.08},ai:1},
    {id:'FRA_cot',role:'air',n:'科特',cost:150,m:{res_air:.1,stab:-.02},fd:{focus:{fra_usplanes:-.25}},in:{c:N=>p2Focus(N,'fra_front'),t:'完成「人民陣線政府」',f:'fra_front'}},
    {id:'FRA_darlan',role:'nav',n:'達爾朗',cost:150,m:{nav:.05},fd:{focus:{fra_rich:-.25}},out:{c:()=>pdArm(),t:'「停戰」時轉投維琪'},ai:1},
    {id:'FRA_gensoul',role:'nav',n:'讓蘇爾',cost:100,fd:{focus:{fra_medfleet:-.25}},ai:2},
  ],
  delGens:['莫里斯·甘末林'],
};
PEOPLE2.VIC={leaders:[{n:'貝當',tr:'國民革命'}],adv:[]};
Object.assign(GSP,{
  'FRA:馬克西姆·魏剛':{sp:'刺蝟防線:法國失去 10% 勝利點後,防禦 +10%',out:'「停戰」時轉投維琪',pow:(u,E,att)=>!att&&pdVP(u.tag)>=.1?1.1:1,
    rules:[{act:'gone',c:()=>pdArm(),at:()=>S.firedD.armistice,t:'停戰時轉投維琪'}]},
  'FRA:夏爾·戴高樂':{sp:'裝甲師反擊:攻擊 30 天內被敵軍奪走的我方省份時,攻擊 +15%',out:'不會離開(停戰後仍繼續作戰)',
    pow:(u,E,att)=>att&&u.type==='arm'&&S.prov[E].capD>S.day-30&&S.prov[E].lost===u.tag?1.15:1},
  'FRA:讓·德拉特·德塔西尼':{sp:'收復本國省份時攻擊 +15%',pow:(u,E,att)=>att&&S.prov[E].o===u.tag?1.15:1},
  'FRA:阿方斯·朱安':{sp:'山地作戰再 +10%',pow:(u,E)=>PT[E]==='mountain'?1.1:1},
  'FRA:亨利·吉羅':{bad:'部隊全數被殲滅時被俘機率 50%;被俘 180 天後逃回',out:'被俘為暫時(180 天後回來)',cap:{p:.5,why:'被俘',back:180}},
});

// ---------- 義大利 ----------
PEOPLE2.ITA={
  leaders:[{n:'墨索里尼',tr:'領袖'},{n:'巴多格里奧',tr:'停戰政府',c:()=>!!S.fired.itaDepose,msg:'墨索里尼被罷黜,巴多格里奧組成停戰政府。'}],
  adv:[
    {id:'ITA_ciano',role:'pol',n:'齊亞諾',cost:150,fd:{branch:{dip:-.15},focus:{ita_steel:.25}},x:'',out:{c:()=>pdEV('ita_council'),t:'「大議會表決」事件(敵軍登陸本土、投降進度過半)時離開'},ai:1},
    {id:'ITA_grandi',role:'pol',n:'格蘭迪',cost:150,m:{stab:.03},out:{c:()=>pdEV('ita_council'),t:'「大議會表決」事件(敵軍登陸本土、投降進度過半)時離開(他提出了罷黜案)'}},
    {id:'ITA_starace',role:'pol',n:'斯塔拉切',cost:100,m:{ws:.05,qual:-.02},out:{c:N=>p2Focus(N,'ita_nonbel'),t:'完成「非交戰國」,被撤換',f:'ita_nonbel'}},
    {id:'ITA_pirelli',role:'ind',n:'皮雷利',cost:150,m:{cons:.05,add_rubber:2},ai:1},
    {id:'ITA_agnelli',role:'ind',n:'阿涅利',cost:150,m:{milOut:.05},fd:{focus:{ita_fiat:-.25}}},
    {id:'ITA_fermi',role:'res',n:'費米',cost:150,m:{res:.1},out:{c:N=>S.day>=dayOf(1938,11,17)&&(p2Focus(N,'ita_steel')||allied(N.tag,'GER')&&!N_('GER').over/* 別國扶植的德國政府不算 */),notice:1,t:'1938 年 11 月種族法之後,已完成「鋼鐵條約」或與德國同陣營(別國扶植的德國政府不算)時,移民美國',f:'ita_steel',delay:30},ai:1},
    {id:'ITA_crocco',role:'res',n:'克羅科',cost:150,m:{res_air:.1},ai:2},
    {id:'ITA_badoglio',role:'army',n:'巴多格里奧',cost:150,m:{allDef:.06},fd:{focus:{ita_badoglio:-.25}},
      out:{c:N=>pdWar(N.tag,'GRE')>=60&&!pdCity('雅典','ITA'),at:N=>pdWar(N.tag,'GRE')>=90&&!pdCity('雅典','ITA'),notice:1,t:'與希臘交戰滿 90 天仍未攻下雅典,辭職'},ai:1},
    {id:'ITA_cavallero',role:'army',n:'卡瓦萊羅',cost:100,m:{allAtk:.05,dismiss:.5},in:{c:N=>!!p2St(N).gone.ITA_badoglio,t:'巴多格里奧離開後'},ai:2},
    {id:'ITA_balbo',role:'air',n:'巴爾博',cost:150,m:{air:.08},out:{c:()=>p2Date(1937,12,2),at:()=>p2Date(1938),notice:1,t:'1938 年起被外放利比亞,改任將軍'},ai:1},
    {id:'ITA_valle',role:'air',n:'瓦萊',cost:150,fd:{focus:{ita_sm79:-.25}},ai:2},
    {id:'ITA_cavagnari',role:'nav',n:'卡瓦尼亞里',cost:150,m:{nav:.05},fd:{focus:{ita_littorio:-.25}},ai:1},
    {id:'ITA_borghese',role:'nav',n:'博爾蓋塞',cost:150,m:{sub:.1},fd:{focus:{ita_mas:-.25}},in:{c:N=>p2Focus(N,'ita_mas'),t:'完成「MAS 突擊艇隊」',f:'ita_mas'}},
  ],
  delGens:['彼得羅·巴多格里奧','烏戈·卡瓦萊羅'],
  newGens:[['阿梅迪奧·迪薩伏依-奧斯塔',1,3,'jungle'],['伊塔洛·巴爾博',0,3,'desert']],
};
Object.assign(GSP,{
  'ITA:喬瓦尼·梅塞':{sp:'撤退後 10 天,組織恢復加倍(撤退時組織損失減半)',rtb:2},
  'ITA:魯道夫·格拉齊亞尼':{bad:'謹慎:進攻時攻擊 −10%',pow:(u,E,att)=>att?.9:1},
  'ITA:阿梅迪奧·迪薩伏依-奧斯塔':{sp:'在本國以外防守時防禦 +15%(阿姆巴阿拉吉)',hide:1,pow:(u,E,att)=>!att&&P[E].tag!=='ITA'?1.15:1,
    rules:[{act:'show',c:N=>p2Focus(N,'ita_aoi'),t:'完成「東非總督府」',f:'ita_aoi'}]},
  'ITA:伊塔洛·巴爾博':{sp:'空地協同:所在空域有我方飛機時攻擊 +10%',hide:1,pow:(u,E,att)=>att&&p2AirHere(u.tag,E)?1.1:1,
    rules:[{act:'show',c:()=>p2Date(1938),t:'1938 年起被外放利比亞'}]},
  'ITA:埃托雷·巴斯蒂科':{sp:'沙漠作戰時組織恢復 +8%(補給消耗小)',orgR:u=>PT[u.p]==='desert'?1.08:1},
});

// ---------- 蘇聯 ----------
PEOPLE2.SOV={
  leaders:[{n:'史達林',tr:'鋼鐵意志'}],
  polTitle:'政治(外交或內務,擇一)',
  adv:[
    {id:'SOV_litvinov',role:'pol',n:'李維諾夫',cost:150,fd:{branch:{dip:-.1},focus:{sov_cs:-.25}},out:{c:N=>p2Focus(N,'sov_molotov'),t:'完成「莫洛托夫外交」,被撤換',f:'sov_molotov'},ai:1},
    {id:'SOV_molotov',role:'pol',n:'莫洛托夫',cost:150,fd:{branch:{dip:-.15},focus:{sov_sphere:-.25}},in:{c:N=>p2Date(1939)||p2Focus(N,'sov_molotov'),t:'1939 年起,或完成「莫洛托夫外交」',f:'sov_molotov'},ai:0},
    {id:'SOV_zhdanov',role:'pol',n:'日丹諾夫',cost:150,m:{stab:.03},x:'列寧格勒所在省份防禦 +15%'},
    {id:'SOV_yezhov',role:'pol',sub:'內務',n:'葉若夫',cost:100,m:{stab:.05},sp:{purge:.1},out:{c:N=>p2Focus(N,'sov_beria')||p2Focus(N,'sov_halt'),t:'完成「貝利亞接掌內務部」或「停止清洗」,被撤換',f:['sov_beria','sov_halt']}},
    {id:'SOV_beria',role:'pol',sub:'內務',n:'貝利亞',cost:150,m:{cons:.1,stab:-.02},x:'勞改營',in:{c:N=>p2Focus(N,'sov_beria'),t:'完成「貝利亞接掌內務部」',f:'sov_beria'}},
    {id:'SOV_voznesensky',role:'ind',n:'沃茲涅先斯基',cost:150,fd:{branch:{ind:-.15}},ai:1},
    {id:'SOV_kaganovich',role:'ind',n:'卡岡諾維奇',cost:150,m:{cons:.05},fd:{focus:{sov_sibrail:-.25}}},
    {id:'SOV_malyshev',role:'ind',n:'馬雷舍夫',cost:150,m:{milOut:.05,relocFast:.5},x:'坦克城',in:{c:N=>atWar(N.tag,'GER'),t:'與德國交戰中'},ai:0},
    {id:'SOV_kurchatov',role:'res',n:'庫爾恰托夫',cost:150,m:{res:.08}},
    {id:'SOV_koshkin',role:'res',n:'科什金',cost:150,m:{res_arm:.15},fd:{focus:{sov_t34:-.25}},ai:1},
    {id:'SOV_shaposhnikov',role:'army',n:'沙波什尼科夫',cost:150,m:{allDef:.06},fd:{focus:{sov_deep:-.25}},ai:1},
    {id:'SOV_meretskov',role:'army',n:'梅列茨科夫',cost:150,m:{allAtk:.05},in:{c:()=>p2Date(1940),t:'1940 年起'}},
    {id:'SOV_smushkevich',role:'air',n:'斯穆什克維奇',cost:150,m:{res_air:.1},
      out:{c:N=>atWar(N.tag,'GER')&&!(N_('GER')&&N_('GER').over)&&!p2Focus(N,'sov_halt'),t:'巴巴羅薩初期空軍損失慘重,被捕(事先完成「停止清洗」就不會發生)',
        msg:'德軍入侵後,紅軍航空兵在地面上損失慘重。清洗仍在進行,前空軍司令斯穆什克維奇被內務部逮捕。',keep:'sov_halt'},ai:1},
    {id:'SOV_novikov',role:'air',n:'諾維科夫',cost:150,m:{air:.08},in:{c:N=>atWar(N.tag,'GER'),t:'與德國交戰中'},ai:0},
    {id:'SOV_kuznetsov',role:'nav',n:'庫茲涅佐夫',cost:150,m:{nav:.05},fd:{focus:{sov_bigfleet:-.25}},in:{c:()=>p2Date(1939),t:'1939 年起'}},
  ],
  newGens:[['米哈伊爾·圖哈切夫斯基',1,5,'off'],['瓦西里·布柳赫爾',1,3,'def']],
};
Object.assign(GSP,{
  'SOV:米哈伊爾·圖哈切夫斯基':{sp:'大縱深作戰:機械化與裝甲部隊攻擊 +10%',out:'完成「葉若夫主義」時被清洗',pow:(u,E,att)=>att&&(u.type==='arm'||u.type==='mot')?1.1:1,
    rules:[{act:'gone',f:'sov_yezhov',keep:'sov_halt',c:N=>p2Focus(N,'sov_yezhov'),t:'在大清洗中被處決'}]},
  'SOV:瓦西里·布柳赫爾':{sp:'遠東(烏拉爾以東)防禦 +10%',out:'完成「葉若夫主義」後 180 天被清洗;改選「停止清洗」就不會發生',pow:(u,E,att)=>!att&&P[E].lon>60?1.1:1,
    rules:[{act:'gone',f:'sov_yezhov',delay:180,save:'完成「停止清洗」可保住',keep:'sov_halt',c:N=>{const d=pdFD('SOV','sov_yezhov');return d!=null&&S.day>=d+180&&!p2Focus(N,'sov_halt')},t:'在大清洗中被捕,死於獄中'}]},
  'SOV:格奧爾基·朱可夫':{sp:'首都 300 公里內防禦 +15%',set:{mar:false,sk:4},pow:(u,E,att)=>!att&&p2NearCap(u.tag,E,300)?1.15:1,
    rules:[{act:'mar',sk:5,c:N=>!!S.fired.nomonSov||pdWar(N.tag,'GER')>=180,t:'諾門罕事件獲勝,或與德國交戰滿 180 天'}]},
  'SOV:康斯坦丁·羅科索夫斯基':{sp:'包圍敵軍時攻擊 +10%',out:'完成「葉若夫主義」時入獄;完成「平反軍官」後獲釋,之後不會再離開',pow:(u,E,att)=>att&&p2Encircling(u.tag,E)?1.1:1,
    rules:[{act:'gone',f:'sov_yezhov',keep:'sov_halt',c:N=>p2Focus(N,'sov_yezhov'),t:'被捕入獄(完成「平反軍官」可獲釋)'},
      {act:'back',f:'sov_rehab',c:(N,g)=>!!g.gone&&p2Focus(N,'sov_rehab'),t:'平反出獄'}]},
  'SOV:謝苗·布瓊尼':{sp:'騎兵出身:平原上的步兵師攻擊 +10%',bad:'騎兵思維:裝甲師攻擊 −10%',
    pow:(u,E,att)=>!att?1:u.type==='inf'&&PT[E]==='plains'?1.1:u.type==='arm'?.9:1},
});

// ---------- 英國 ----------
PEOPLE2.ENG={
  leaders:[{n:'鮑德溫',tr:'穩健保守'},
    {n:'張伯倫',tr:'財政紀律',c:N=>p2Date(1937,5,28)&&!p2Focus(N,'e_early'),msg:'鮑德溫退休,張伯倫出任英國首相。'},
    {n:'邱吉爾',tr:'堅持到底',c:N=>p2Focus(N,'e_early')||!!S.fired.eng_churchill&&pdEV('eng_churchill'),msg:'邱吉爾出任英國首相。'}],
  adv:[
    {id:'ENG_eden',role:'pol',n:'艾登',cost:150,fd:{branch:{pol:-.1},focus:{e_czech:-.25,e_guar:-.25}},
      out:{c:N=>p2Focus(N,'e_appease')&&p2Date(1938,1,2)&&!pdChurchill(),at:()=>p2Date(1938,2,1),notice:1,t:'走綏靖路線,1938/2 起不滿綏靖而辭職',f:'e_appease',delay:'1938/2'},
      back:{c:()=>pdChurchill(),t:'邱吉爾上台'},ai:1},
    {id:'ENG_halifax',role:'pol',n:'哈利法克斯',cost:150,m:{stab:.03},mf:N=>N.war.length?null:{ws:-.03},mft:'主和:和平時期戰爭支持 −3%',
      in:{c:N=>N.leader==='張伯倫'||pdLd('ENG','張伯倫')!=null,t:'張伯倫上台'},
      out:{c:()=>{const d=pdLd('ENG','邱吉爾');return d!=null&&S.day>=d+150},at:()=>{const d=pdLd('ENG','邱吉爾');return d!=null&&S.day>=d+180},notice:1,t:'邱吉爾上台 180 天後轉任駐美大使'},ai:2},
    {id:'ENG_swinton',role:'ind',n:'斯溫頓',cost:150,m:{cons:.05},fd:{focus:{e_shadow:-.25,e_ind:-.25}},ai:1},
    {id:'ENG_beaverbrook',role:'ind',n:'比弗布魯克',cost:200,m:{airOut:.15,nonAirOut:-.03},in:{c:()=>pdChurchill(),t:'邱吉爾上台'},ai:0},
    {id:'ENG_tizard',role:'res',n:'蒂澤德',cost:150,m:{res_air:.1},fd:{focus:{e_radar:-.25,e_tizard:-.25}},out:{c:()=>pdChurchill(),notice:1,t:'邱吉爾上台,與林德曼不合而辭職'},ai:1},
    {id:'ENG_lindemann',role:'res',n:'林德曼',cost:150,m:{res:.06},in:{c:()=>pdChurchill(),t:'邱吉爾上台'},ai:2},
    {id:'ENG_ironside',role:'army',n:'艾恩賽德',cost:100,m:{allDef:.06},
      out:{c:()=>pdDead('FRA')||pdArm()||(()=>{const F=N_('FRA');if(!F||!F.war.length)return false;const si=surrenderInfo(F);return si.total>=si.thr/2})(),
        at:()=>pdDead('FRA')||pdArm(),notice:1,t:'法國投降時撤換(預告:法國投降進度過半)'},ai:1},
    {id:'ENG_brooke',role:'army',n:'布魯克',cost:150,m:{allAtk:.05},fd:{line:{army:-.15}},in:{c:()=>pdDead('FRA')||pdArm()||p2Date(1941),t:'法國投降後,或 1941 年起'},ai:2},
    {id:'ENG_dowding',role:'air',n:'道丁',cost:150,m:{homeAir:.1},fd:{focus:{e_fighter:-.25}},out:{c:N=>pdWar(N.tag,'GER')>=335&&p2Date(1940,10,1),at:N=>pdWar(N.tag,'GER')>=365&&p2Date(1940,11,1),notice:1,t:'英德交戰滿 1 年、而且不列顛空戰結束(1940/11)後退休'},ai:1},
    {id:'ENG_harris',role:'air',n:'哈里斯',cost:150,m:{bomb:.15,cas:-.1},fd:{focus:{e_bomber:-.25}},in:{c:N=>p2Focus(N,'e_bomber'),t:'完成「轟炸機司令部」',f:'e_bomber'},ai:2},
    {id:'ENG_pound',role:'nav',n:'龐德',cost:150,m:{convoy:-.1},fd:{focus:{e_asw:-.2,e_convoy:-.2}},ai:1},
    {id:'ENG_cunningham',role:'nav',n:'坎寧安',cost:150,m:{medNav:.1}},
  ],
};
Object.assign(GSP,{
  'ENG:阿奇博爾德·韋維爾':{sp:'羅盤作戰:兵力較少時進攻,攻擊 +10%',bad:'戰敗撤退時 20% 機率被撤職 90 天',out:'撤職為暫時',
    pow:(u,E,att)=>att&&p2Fewer(u,E)?1.1:1,dis:{p:.2,days:90}},
  'ENG:哈羅德·亞歷山大':{sp:'與盟軍在同一場戰鬥時,攻防 +10%',pow:(u,E,att)=>p2WithAlly(u,E,att)?1.1:1},
  'ENG:伯納德·蒙哥馬利':{sp:'準備充分:發動進攻時組織度 95% 以上,攻擊 +15%',bad:'謹慎:推進速度 −10%',pow:(u,E,att)=>att&&u.org>=.95?1.15:1,spd:()=>.9},
  'ENG:克勞德·奧欽列克':{sp:'防守時組織恢復 +20%',bad:'戰敗撤退時 20% 機率被撤職 90 天',out:'撤職為暫時',orgR:u=>u.att==null?1.2:1,dis:{p:.2,days:90}},
  'ENG:威廉·斯利姆':{sp:'空投補給:缺補給的懲罰減半',nosup:.5},
  'ENG:約翰·戈特':{sp:'敦克爾克:撤退無路時,25% 機率從海上撤出(兵力 −40%)',dunk:.25},
});

// ---------- 美國 ----------
PEOPLE2.USA={
  leaders:[{n:'羅斯福',tr:'爐邊談話'},
    /* 大選選出的總統(原本選了威爾基,隔天又變回羅斯福) */...['威爾基','杜魯門','杜威'].map(n=>({n,tr:null,c:N=>N.prez===n}))],
  adv:[
    {id:'USA_hull',role:'pol',n:'赫爾',cost:150,fd:{branch:{dip:-.1},focus:{u_goodn:-.25}},ai:1},
    {id:'USA_hopkins',role:'pol',n:'霍普金斯',cost:150,m:{lendGive:.15},fd:{focus:{u_lend:-.25}},in:{c:N=>p2Focus(N,'u_cash')||p2Date(1940),t:'完成「現購自運」,或 1940 年起',f:'u_cash'},ai:0},
    {id:'USA_ickes',role:'ind',n:'伊克斯',cost:150,m:{cons:.08},fd:{focus:{u_deal:-.25,u_tva:-.25}},ai:2},
    {id:'USA_knudsen',role:'ind',n:'努森',cost:150,m:{milOut:.1},in:{c:()=>p2Date(1940),t:'1940 年起'},out:{c:N=>p2Focus(N,'u_wpb'),t:'完成「戰時生產局」,改任陸軍,由尼爾森接手',f:'u_wpb'},ai:1},
    {id:'USA_nelson',role:'ind',n:'尼爾森',cost:150,m:{effGrow:.1},fd:{focus:{u_liberty:-.2,u_rubber:-.2}},in:{c:N=>p2Focus(N,'u_wpb'),t:'完成「戰時生產局」',f:'u_wpb'},ai:0},
    {id:'USA_compton',role:'res',n:'康普頓',cost:100,m:{res:.05},ai:2},
    {id:'USA_bush',role:'res',n:'布希',cost:150,m:{res:.08},fd:{focus:{u_osrd:-.25}},in:{c:()=>p2Date(1940),t:'1940 年起'},ai:1},
    {id:'USA_craig',role:'army',n:'克雷格',cost:100,m:{allDef:.05},out:{c:()=>p2Date(1939,8,2),at:()=>p2Date(1939,9,1),notice:1,t:'1939/9 退休'},ai:1},
    {id:'USA_marshall',role:'army',n:'馬歇爾',cost:150,m:{trainSpd:.1},fd:{focus:{u_armyx:-.25,u_draft:-.25}},in:{c:()=>p2Date(1939,9,1),t:'1939/9 起'},ai:2},
    {id:'USA_andrews',role:'air',n:'安德魯斯',cost:150,m:{bomb:.1},fd:{focus:{u_b17:-.25}},ai:2},
    {id:'USA_arnold',role:'air',n:'阿諾德',cost:150,m:{res_air:.1},fd:{focus:{u_aac:-.25}},in:{c:()=>p2Date(1938,9,1),t:'1938/9 起'},ai:1},
    {id:'USA_leahy',role:'nav',n:'李海',cost:150,m:{shipOut:.05},fd:{focus:{u_vinson:-.25}},out:{c:()=>p2Date(1939,7,2),at:()=>p2Date(1939,8,1),notice:1,t:'1939/8 退休'},ai:1},
    {id:'USA_stark',role:'nav',n:'史塔克',cost:150,m:{nav:.03},fd:{focus:{u_twoocean:-.25}},in:{c:()=>p2Date(1939,8,1),t:'1939/8 起'},
      out:{c:N=>atWar(N.tag,'JAP'),notice:1,t:'對日開戰 30 天後撤換(太平洋開戰初期的海軍失利由他負責)'},ai:2},
    {id:'USA_king',role:'nav',n:'金',cost:150,m:{nav:.05},fd:{focus:{u_essex:-.2}},in:{c:N=>pdAxisWar(N.tag),t:'與軸心國開戰'},ai:3},
  ],
};
Object.assign(GSP,{
  'USA:道格拉斯·麥克阿瑟':{sp:'跳島:兩棲登陸的戰鬥攻擊 +15%',bad:'政治野心:指揮部隊時每 30 天政治點數 −5',amph:.15,pp:[5,30]},
  'USA:德懷特·艾森豪':{sp:'盟軍最高統帥:當元帥時可統領 7 個集團軍(一般是 5 個)',marMax:7},
  'USA:喬治·巴頓':{sp:'裝甲師推進速度 +15%',bad:'冒進:攻方損失 +15%',spd:u=>u.type==='arm'?1.15:1,loss:1.15},
  'USA:奧馬爾·布萊德雷':{sp:'步兵師組織恢復 +15%',orgR:u=>u.type==='inf'?1.15:1},
});
