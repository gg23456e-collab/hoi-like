// 國家首領、顧問、將領與元帥、集團軍
'use strict';
// ---------- 首領 ----------
// 特質效果鍵:allAtk allDef org prodCap cons res air nav ppg(政治點數每日) mpm(每月人力倍率)
const LEADER_TRAIT={
  '元首原則':{d:'所有師團攻擊 +5%,建造速度 +10%',m:{allAtk:.05,cons:.1}},
  '領袖':{d:'每月人力 +10%,政治點數 +0.2/日',m:{mpm:.1,ppg:.2}},
  '鋼鐵意志':{d:'所有師團防禦 +10%,每月人力 +10%',m:{allDef:.1,mpm:.1}},
  '穩健保守':{d:'建造速度 +5%',m:{cons:.05}},
  '綏靖政策':{d:'建造速度 +10%,所有師團攻擊 −5%',m:{cons:.1,allAtk:-.05}},
  '堅持到底':{d:'所有師團防禦 +10%,政治點數 +0.5/日',m:{allDef:.1,ppg:.5}},
  '第三共和':{d:'研究速度 +5%',m:{res:.05}},
  '重整軍備':{d:'生產效率上限 +5%,建造速度 +5%',m:{prodCap:.05,cons:.05}},
  '新政':{d:'建造速度 +15%,生產效率上限 +5%',m:{cons:.15,prodCap:.05}},
  '現人神':{d:'組織恢復 +10%,海軍 +5%',m:{org:.1,nav:.05}},
  '委員長':{d:'所有師團防禦 +5%,每月人力 +15%',m:{allDef:.05,mpm:.15}},
  '國父':{d:'研究速度 +10%,建造速度 +5%',m:{res:.1,cons:.05}},
  '游擊戰略':{d:'所有師團防禦 +10%,組織恢復 +10%',m:{allDef:.1,org:.1}},
  '地方軍閥':{d:'每月人力 +10%',m:{mpm:.1}},
  '民族英雄':{d:'所有師團防禦 +10%',m:{allDef:.1}},
  '軍部內閣':{d:'所有師團攻擊 +5%,每月人力 +5%',m:{allAtk:.05,mpm:.05}},
};
const LEADERS={GER:'元首原則',ITA:'領袖',SOV:'鋼鐵意志',ENG:'穩健保守',FRA:'第三共和',USA:'新政',JAP:'現人神',CHI:'委員長',TUR:'國父',PRC:'游擊戰略',GXC:'地方軍閥',SHX:'地方軍閥',YUN:'地方軍閥',XSM:'地方軍閥',FIN:'民族英雄',POL:'民族英雄'};
function leaderTrait(N){if(S&&S.exp&&LTRAIT2[N.ltr])return LTRAIT2[N.ltr];const k=N.ltr!==undefined?N.ltr:LEADERS[N.tag];return k?LEADER_TRAIT[k]:null}
function setLeader(t,name,trait,msg){const N=N_(t);if(!N||!N.alive)return;N.leader=name;N.ltr=trait;N._m=null;if(msg&&(t===S.player||allied(S.player,t)))log(msg,'big','ppl');else if(msg)log(msg,HIST_TAGS.includes(t)?'lead':'','ppl');if(msg&&t!==S.player&&HIST_TAGS.includes(t)&&typeof apWorld==='function')apWorld(msg)}
// ---------- 顧問 ----------
const ADV_ROLE={pol:'政治顧問',ind:'工業部長',res:'科學顧問',army:'參謀總長',air:'空軍司令',nav:'海軍司令'};
const ADV_TRAIT={
  pol:{d:'政治點數 +0.4/日',m:{ppg:.4}},
  ind:{d:'建造速度 +10%',m:{cons:.1}},
  ind2:{d:'生產效率上限 +6%',m:{prodCap:.06}},
  res:{d:'研究速度 +10%',m:{res:.1}},
  army:{d:'所有師團攻擊 +5%',m:{allAtk:.05}},
  army2:{d:'所有師團防禦 +6%',m:{allDef:.06}},
  army3:{d:'組織恢復 +15%',m:{org:.15}},
  air:{d:'空軍品質 +10%',m:{air:.1}},
  nav:{d:'艦艇火力 +10%',m:{nav:.1}},
};
const ADVISORS={
  GER:[['約瑟夫·戈培爾','pol','pol'],['弗里茨·托特','ind','ind'],['亞爾馬·沙赫特','ind','ind2'],['維爾納·海森堡','res','res'],['法蘭茲·哈爾德','army','army'],['威廉·凱特爾','army','army2'],['埃哈德·米爾希','air','air'],['埃里希·雷德爾','nav','nav']],
  ENG:[['安東尼·艾登','pol','pol'],['比弗布魯克勳爵','ind','ind2'],['亨利·蒂澤德','res','res'],['艾倫·布魯克','army','army2'],['休·道丁','air','air'],['達德利·龐德','nav','nav']],
  FRA:[['喬治·曼德爾','pol','pol'],['拉烏爾·多特里','ind','ind2'],['約里奧-居禮','res','res'],['阿方斯·喬治','army','army2'],['約瑟夫·維耶曼','air','air'],['弗朗索瓦·達爾朗','nav','nav']],
  ITA:[['加萊亞佐·齊亞諾','pol','pol'],['阿爾貝托·皮雷利','ind','ind'],['恩里科·費米','res','res'],['彼得羅·巴多格里奧','army','army2'],['伊塔洛·巴爾博','air','air'],['多梅尼科·卡瓦尼亞里','nav','nav']],
  SOV:[['維亞切斯拉夫·莫洛托夫','pol','pol'],['尼古拉·沃茲涅先斯基','ind','ind2'],['伊格爾·庫爾恰托夫','res','res'],['鮑里斯·沙波什尼科夫','army','army'],['亞歷山大·諾維科夫','air','air'],['尼古拉·庫茲涅佐夫','nav','nav']],
  USA:[['科德爾·赫爾','pol','pol'],['威廉·努森','ind','ind2'],['萬尼瓦爾·布希','res','res'],['喬治·馬歇爾','army','army'],['亨利·阿諾德','air','air'],['歐內斯特·金','nav','nav']],
  JAP:[['近衛文麿','pol','pol'],['岸信介','ind','ind2'],['八木秀次','res','res'],['杉山元','army','army'],['山本五十六','nav','nav'],['大西瀧治郎','air','air']],
  CHI:[['宋子文','pol','pol'],['翁文灝','ind','ind'],['竺可楨','res','res'],['何應欽','army','army2'],['周至柔','air','air'],['陳紹寬','nav','nav']],
};
const GENERIC_ADV=[['pol','pol'],['ind','ind'],['res','res'],['army','army2'],['air','air'],['nav','nav']];
function advList(t){if(ADVISORS[t])return ADVISORS[t].map((a,i)=>({id:t+'_a'+i,n:a[0],role:a[1],tr:a[2]}));
  return GENERIC_ADV.map((a,i)=>({id:t+'_g'+i,n:ADV_ROLE[a[0]],role:a[0],tr:a[1],generic:true}))}
const ADV_COST=150;
function advHired(N){if(p2On(N))return p2Hired(N);return(N.adv||[]).map(id=>advList(N.tag).find(a=>a.id===id)).filter(Boolean)}
function hireAdv(N,id){if(p2On(N))return p2Hire(N,id);const a=advList(N.tag).find(x=>x.id===id);if(!a)return '找不到這位顧問。';
  if((N.pp||0)<ADV_COST)return `政治點數不足(需要 ${ADV_COST})。`;
  N.adv=(N.adv||[]).filter(x=>{const b=advList(N.tag).find(y=>y.id===x);return b&&b.role!==a.role});
  N.adv.push(id);N.pp-=ADV_COST;N._m=null;return true}
// 首領與顧問的修正加總(由 mods 呼叫)
function peopleMods(N,m){const add=o=>{for(const[k,v]of Object.entries(o))m[k]=(m[k]||0)+v};
  m.ppg=0;m.mpm=0;if(p2On(N)){p2Mods(N,m);return}const lt=leaderTrait(N);if(lt)add(lt.m);
  for(const a of advHired(N))add(ADV_TRAIT[a.tr].m)}
function ppRate(N){return(N.major?1:.6)+(mods(N).ppg||0)-guarUpkeep(N)}
function ppDay(N){N.pp=Math.max(Math.min(0,N.pp||0),Math.min(999,(N.pp||0)+ppRate(N)))}
// ---------- 將領 ----------
const GTRAIT={
  armor:{n:'裝甲專家',d:'裝甲師攻擊 +15%'},
  def:{n:'防守大師',d:'防禦 +15%'},
  off:{n:'攻勢指揮',d:'攻擊 +10%'},
  winter:{n:'冬季作戰',d:'不受嚴冬影響'},
  jungle:{n:'叢林與山地',d:'叢林、山地、丘陵作戰 +15%'},
  desert:{n:'沙漠作戰',d:'沙漠作戰 +20%'},
  urban:{n:'巷戰專家',d:'城市作戰 +20%'},
  logi:{n:'後勤專家',d:'組織恢復 +20%'},
  inf:{n:'步兵專家',d:'步兵師攻擊、防禦 +8%'},
  fort:{n:'攻堅專家',d:'攻擊要塞省份 +15%'},
};
/* 特長的顯示名稱:「沙漠之狐」只有隆美爾 */
const gtN=(g,t)=>t==='desert'&&g&&g.n==='埃爾溫·隆美爾'?'沙漠之狐':GTRAIT[t].n;
// [姓名, 元帥?, 能力 1–5, 特長...]
const GENERALS={
  GER:[['格爾德·馮·倫德施泰特',1,4,'def'],['費多爾·馮·博克',1,4,'off'],['埃里希·馮·曼施坦因',1,5,'off','fort'],['威廉·里特·馮·勒布',1,3,'fort'],['海因茨·古德里安',0,5,'armor'],['埃爾溫·隆美爾',0,5,'armor','desert'],['瓦爾特·莫德爾',0,4,'def','winter'],['埃瓦爾德·馮·克萊斯特',0,4,'armor'],['赫爾曼·霍特',0,4,'armor'],['京特·馮·克魯格',0,3,'inf']],
  ENG:[['阿奇博爾德·韋維爾',1,3,'desert'],['哈羅德·亞歷山大',1,4,'def'],['伯納德·蒙哥馬利',0,4,'def','desert'],['克勞德·奧欽列克',0,3,'desert'],['威廉·斯利姆',0,4,'jungle','logi'],['約翰·戈特',0,2,'inf'],['邁爾斯·登普西',0,3,'off']],
  FRA:[['莫里斯·甘末林',1,2,'def'],['馬克西姆·魏剛',1,3,'def'],['夏爾·戴高樂',0,4,'armor'],['亨利·吉羅',0,3,'inf'],['讓·德拉特·德塔西尼',0,4,'off'],['阿方斯·朱安',0,4,'jungle'],['加斯東·比約特',0,2,'def']],
  SOV:[['格奧爾基·朱可夫',1,5,'off','winter'],['亞歷山大·華西列夫斯基',1,4,'logi'],['伊萬·科涅夫',1,4,'off'],['謝苗·鐵木辛哥',1,3,'def'],['謝苗·布瓊尼',1,1],['康斯坦丁·羅科索夫斯基',0,5,'off','winter'],['瓦西里·崔可夫',0,4,'urban','def'],['帕維爾·羅特米斯特羅夫',0,3,'armor'],['尼古拉·瓦圖京',0,4,'armor'],['安德烈·葉廖緬科',0,3,'def']],
  ITA:[['彼得羅·巴多格里奧',1,2,'inf'],['魯道夫·格拉齊亞尼',1,2,'desert'],['烏戈·卡瓦萊羅',0,2],['喬瓦尼·梅塞',0,4,'def'],['埃托雷·巴斯蒂科',0,3,'desert'],['馬里奧·羅阿塔',0,3,'jungle']],
  USA:[['道格拉斯·麥克阿瑟',1,4,'jungle'],['德懷特·艾森豪',1,4,'logi'],['喬治·巴頓',0,5,'armor','off'],['奧馬爾·布萊德雷',0,4,'inf'],['馬克·克拉克',0,3,'fort'],['約瑟夫·史迪威',0,3,'jungle']],
  JAP:[['寺內壽一',1,3,'jungle'],['畑俊六',1,3,'inf'],['山下奉文',0,5,'jungle','off'],['岡村寧次',0,4,'inf'],['本間雅晴',0,3,'jungle'],['今村均',0,4,'logi'],['牟田口廉也',0,1,'off']],
  CHI:[['蔣中正',1,3,'def'],['陳誠',0,3,'inf'],['薛岳',0,4,'def'],['孫立人',0,4,'jungle'],['張自忠',0,4,'def'],['衛立煌',0,3,'jungle'],['杜聿明',0,3,'armor'],['湯恩伯',0,2,'inf']],
  PRC:[['朱德',1,4,'logi'],['彭德懷',0,4,'off'],['林彪',0,5,'off'],['劉伯承',0,4,'jungle']],
  GXC:[['李宗仁',1,4,'def'],['白崇禧',0,5,'off','jungle']],
  SHX:[['閻錫山',1,2,'def'],['傅作義',0,4,'def']],
  YUN:[['龍雲',1,2,'jungle'],['盧漢',0,3,'jungle']],
  XSM:[['馬步芳',1,2,'desert'],['馬鴻逵',0,2,'desert']],
  POL:[['愛德華·雷茲-希米格維',1,2,'def'],['瓦迪斯瓦夫·安德斯',0,4,'off'],['塔德烏什·庫特熱巴',0,3,'inf']],
  FIN:[['卡爾·古斯塔夫·曼納海姆',1,5,'winter','def'],['阿克塞爾·艾瑞克·海因里希斯',0,4,'winter']],
  SPA:[['何塞·米亞哈',1,2,'urban'],['維森特·羅霍',0,3,'def']],
  ROM:[['揚·安東內斯庫',1,3,'off'],['彼得·杜米特雷斯庫',0,3,'inf']],
  HUN:[['古斯塔夫·雅尼',0,2,'inf']],
  TUR:[['費夫齊·恰克馬克',1,3,'def']],
  GRE:[['亞歷山德羅斯·帕帕戈斯',1,3,'jungle','def']],
  YUG:[['杜尚·西莫維奇',0,2]],
  CAN:[['哈里·克里勒',0,3,'inf']],AST:[['托馬斯·布萊梅',0,3,'jungle']],NZL:[['伯納德·弗雷伯格',0,4,'def']],RAJ:[['克勞德·奧欽列克',0,3,'desert']],
  SAF:[['揚·史末資',1,3,'desert']],MAN:[['張景惠',0,1]],
};
const ARMY_MAX=24,MAR_MAX=5;
function initGenerals(){S.gens={};let n=0;
  for(const N of Object.values(S.nations)){const L=GENERALS[N.tag]||[];
    for(const g of L){const id='g'+(n++);S.gens[id]={id,tag:N.tag,n:g[0],mar:!!g[1],sk:g[2],tr:g.slice(3),xp:0}}}}
function gensOf(t){return Object.values(S.gens||{}).filter(g=>g.tag===t)}
/* 自動產生的將領用該國真實將領的姓名(只有名字,能力照舊、沒有專屬故事);名單用完或沒有名單的國家才用「某國將軍(編號)」 */
const GEN_POOL={
  GER:'瓦爾特·馮·賴歇瑙|西格蒙德·李斯特|赫爾曼·巴爾克|埃哈德·勞斯|弗里茨·拜爾萊因|格奧爾格·馮·屈希勒爾|馬克西米利安·馮·魏克斯|愛德華·迪特爾|漢斯·胡貝|哈索·馮·曼陀菲爾|奧托·馮·克諾貝爾斯多夫|埃里希·赫普納|瓦爾特·馮·布勞希奇',
  ENG:'理查·奧康納|布萊恩·霍羅克斯|奧利弗·利斯|理查·麥克里里|亨利·威爾遜|尼爾·里奇|菲利普·尼姆|肯尼斯·安德森|約翰·克羅克|菲利普·克里斯蒂森|蒙塔古·史托福|傑佛瑞·布魯克斯|諾埃爾·歐文',
  FRA:'夏爾·亨齊格|安德烈·科拉普|勒內·奧爾里|約瑟夫·德·蒙薩貝爾|馬里-皮埃爾·柯尼希|菲利普·勒克萊爾|安德烈·普雷特拉|羅貝爾·圖雄|埃德加·德·拉米納|喬治·卡特魯|奧貝爾·弗雷爾|勒內·普里烏|讓·圖澤·杜維吉耶',
  SOV:'列昂尼德·戈沃羅夫|羅季翁·馬利諾夫斯基|費奧多爾·托爾布欣|伊萬·巴格拉米揚|伊萬·切爾尼亞霍夫斯基|米哈伊爾·卡圖科夫|帕維爾·雷巴爾科|帕維爾·巴托夫|馬爾基安·波波夫|德米特里·列柳申科|安德烈·格列奇科|瓦西里·索科洛夫斯基|伊萬·彼得羅夫',
  ITA:'伊塔洛·加里博爾迪|馬里奧·貝爾蒂|卡洛·傑洛索|維托里奧·安布羅西奧|朱塞佩·卡斯泰拉諾|恩里科·弗拉蒂尼|塔代奧·奧蘭多|弗朗切斯科·津加萊斯|朱塞佩·德·斯特凡尼斯|古列爾莫·納西|彼得羅·加澤拉|亞歷山德羅·皮爾齊奧·比羅利|埃齊奧·羅西|阿爾弗雷多·古佐尼',
  USA:'科特尼·霍奇斯|雅各布·德弗斯|亞歷山大·帕奇|威廉·辛普森|盧西安·特拉斯科特|羅伯特·艾克爾伯格|勞頓·柯林斯|倫納德·傑羅|特洛伊·米德爾頓|馬修·李奇威|馬克斯韋爾·泰勒|韋德·海斯利普|曼頓·艾迪',
  JAP:'板垣征四郎|阿南惟幾|飯田祥二郎|木村兵太郎|武藤章|牛島滿|河邊正三|橫山勇|百武晴吉|安達二十三|田中靜壹|藤江惠輔|後宮淳',
  CHI:'顧祝同|胡宗南|余漢謀|蔣鼎文|張發奎|羅卓英|王耀武|孫連仲|廖耀湘|鄭洞國|方先覺|李玉堂|關麟徵|霍揆彰',
  PRC:'賀龍|徐向前|聶榮臻|陳毅|粟裕|左權|羅榮桓|葉挺',
  GXC:'黃紹竑|李品仙|廖磊|夏威|韋雲淞',
  SHX:'楊愛源|孫楚|王靖國|趙承綬|陳長捷',
  YUN:'孫渡|張沖|安恩溥|曾澤生',
  XSM:'馬鴻賓|馬步青',
  MAN:'于芷山|吉興|張海鵬',
  POL:'斯坦尼斯瓦夫·馬切克|斯坦尼斯瓦夫·索薩博夫斯基|弗朗西斯澤克·克萊貝格|卡齊米日·索斯恩科夫斯基|朱利烏什·羅梅爾',
  FIN:'保羅·塔爾韋拉|亞爾馬·西拉斯沃|魯本·拉古斯|雨果·奧斯特曼',
  SPA:'恩里克·利斯特|胡安·莫德斯托|西普里亞諾·梅拉',
  NSP:'何塞·恩里克·巴雷拉|胡安·亞圭|菲德爾·達維拉|拉斐爾·加西亞·巴利尼奧',
  ROM:'康斯坦丁·康斯坦丁內斯庫|約安·拉科維策|格奧爾基·阿夫拉梅斯庫',
  HUN:'費倫茨·松鮑特海伊|蓋佐·洛考托什|貝拉·米克洛什',
  YUG:'米蘭·內迪奇|丹尼洛·卡拉法托維奇',
  GRE:'喬治奧斯·措拉科格魯|康斯坦丁諾斯·文蒂里斯|斯拉西沃洛斯·察卡洛托斯',
  TUR:'阿西姆·居恩迪茲|法赫雷丁·阿爾塔伊|卡澤姆·奧爾拜|薩利赫·奧穆爾塔克',
  CAN:'安德魯·麥克諾頓|蓋伊·西蒙茲|查爾斯·福爾克斯',
  AST:'萊斯利·莫斯黑德|斯坦利·薩維奇|戈登·貝內特|悉尼·羅厄爾',
  NZL:'霍華德·基彭伯格|哈羅德·巴羅克勞',
  SAF:'丹·皮納爾|喬治·布林克',
  RAJ:'弗蘭克·梅瑟維|法蘭西斯·圖克|傑弗里·斯孔斯',
  NET:'亨利·溫克爾曼',
  NOR:'卡爾·古斯塔夫·弗萊舍',
  CZE:'揚·瑟羅維|盧德維克·斯沃博達|路德維克·克雷伊奇',
  BUL:'尼古拉·米霍夫'
};
function genPoolName(t){const used=new Set(Object.values(S.gens||{}).map(g=>g.n));return(GEN_POOL[t]||'').split('|').find(n=>n&&!used.has(n))||null}
/* 舊存檔:把「義大利將軍(2)」換成姓名(每次讀檔後第一天檢查一次) */
let _genFix=null;function fixGenNames(){if(_genFix===S)return;_genFix=S;for(const g of Object.values(S.gens||{}))if(g.generic&&/(將軍|元帥)\(\d+\)$/.test(g.n)){const n=genPoolName(g.tag);if(n)g.n=n}}
{const o=window.step;if(o)window.step=function(){try{if(S&&S.gens)fixGenNames()}catch(e){}return o.apply(this,arguments)}}
function genericGen(t,mar){const L=gensOf(t);const id='g'+Object.keys(S.gens).length+'_'+t;const k=L.filter(g=>g.generic).length+1;
  const g={id,tag:t,n:genPoolName(t)||`${nm(t)}${mar?'元帥':'將軍'}(${k})`,mar:!!mar,sk:mar?2:1,tr:[],xp:0,generic:true};S.gens[id]=g;return g}
function armyOfU(u){if(u.army==null)return null;const N=N_(u.tag);return N&&N.armies?N.armies.find(a=>a.id===u.army)||null:null}
// 有條件的將領加成(中後期國策的精神;所有國家同一套鍵,條件寫在精神說明裡)
const CHINA_AREA=new Set(['CHI','GXC','SHX','YUN','XSM','SIK','TIB','PRC','CCP','MEN','MAN']);
function genCond(u,E,attack,g){const m=mods(N_(u.tag));let b=0;const own=P[E]&&P[E].tag;
  if(attack&&m.gMarAtk&&g.mar)b+=m.gMarAtk;/* 元帥指揮的進攻 */
  if(attack&&m.gCapAtk){const c=S.prov[E].c,C=N_(c);if(C&&(C.capital===E||C.cap0===E))b+=m.gCapAtk}/* 進攻敵國首都 */
  if(attack&&m.gAirAtk&&typeof supAt==='function'&&PAZ&&supAt(u.tag,PAZ[E])>=.6)b+=m.gAirAtk;/* 制空權 60% 以上 */
  if(attack&&m.gArmAtk&&u.type==='arm')b+=m.gArmAtk;/* 裝甲師進攻 */
  if(m.gHill&&(PT[E]==='mountain'||PT[E]==='hills'))b+=m.gHill;/* 山地、丘陵 */
  if(m.gAlly||m.gGer){const near=t=>(S.at[E]||[]).concat(...NB[E].filter(q=>q<NL).map(q=>S.at[q]||[])).some(x=>!x.sea&&x.tag!==u.tag&&t(x.tag));
    if(m.gAlly&&near(t=>allied(u.tag,t)))b+=m.gAlly;if(m.gGer&&near(t=>t==='GER'))b+=m.gGer}/* 戰場或相鄰省份有盟軍/德軍 */
  if(m.gSouth&&own&&!CHINA_AREA.has(own)&&own!=='SOV'&&own!=='MON')b+=m.gSouth;/* 中國、滿洲、蘇聯、蒙古以外 */
  if(!attack&&m.gManDef&&own==='MAN')b+=m.gManDef;/* 滿洲國領土上防守(負值) */
  if(attack&&m.gAtk)b+=m.gAtk;/* 進攻(不分地點) */
  return b}
// 將領對單一師團的戰力修正
function genMod(u,E,attack){const A=armyOfU(u);if(!A)return 1;let v=1;
  const g=A.gen&&S.gens[A.gen];
  if(g){v*=1+.03*g.sk+(S.exp?mods(N_(u.tag)).genBonus||0:0)+(S.exp?genCond(u,E,attack,g):0);const t=g.tr;/* genBonus:國策的將領指揮加成,不受 5 星上限;genCond:有條件的將領加成(中後期國策) */
    if(t.includes('off')&&attack)v*=1.1;if(t.includes('def')&&!attack)v*=1.15;
    if(t.includes('armor')&&attack&&u.type==='arm')v*=1.15;if(t.includes('inf')&&u.type==='inf')v*=1.08;
    const tr=PT[E];if(t.includes('jungle')&&(tr==='jungle'||tr==='mountain'||tr==='hills'))v*=1.15;
    if(t.includes('desert')&&tr==='desert')v*=1.2;if(t.includes('urban')&&tr==='urban')v*=1.2;
    if(t.includes('fort')&&attack&&S.prov[E].fort)v*=1.15}
  const M=A.mar&&S.gens[A.mar];if(M)v*=1+.02*M.sk;
  return v*p2GenPow(u,E,attack)}
function genIgnoresWinter(u){const A=armyOfU(u);const g=A&&A.gen&&S.gens[A.gen];return !!(g&&g.tr.includes('winter'))}
function genOrg(u){const A=armyOfU(u);const g=A&&A.gen&&S.gens[A.gen];return (g&&g.tr.includes('logi')?1.2:1)*p2GenOrg(u)}
function genXP(groups){const seen=new Set();for(const u of groups){const A=armyOfU(u);if(!A||!A.gen||seen.has(A.gen))continue;seen.add(A.gen);const g=S.gens[A.gen];if(!g)continue;g.xp+=1;
    if(g.sk<5&&g.xp>=140*g.sk){g.xp=0;g.sk++;if(g.tag===S.player)log(`${g.n}累積了實戰經驗,能力提升到 ${g.sk} 級。`,'good')}}}
// ---------- 集團軍 ----------
function newArmy(N,units,name){N.armies=N.armies||[];S.aid=(S.aid||0)+1;N.aid=(N.aid||0)+1;const A={id:S.aid,n:name||`第${N.aid}集團軍`,gen:null,mar:null,mode:'auto',front:null,obj:null};N.armies.push(A);for(const u of units)u.army=A.id;return A}
/* 進攻時每省留守幾個師:玩家沒有設定過的預設 1(原本是 0,一進攻後面就空了);電腦照舊不留。舊存檔可能有 keep:true(手動編成),當成沒設定 */
const KEEP_DEF=1;function armyKeep(N,A){return typeof A.keep==='number'?A.keep:N.ai?0:KEEP_DEF}
function armyUnits(N,A){return S.units.filter(u=>u.tag===N.tag&&u.army===A.id)}
function freeGens(N,mar){const used=new Set();for(const A of N.armies||[]){if(A.gen)used.add(A.gen);if(A.mar)used.add(A.mar)}return gensOf(N.tag).filter(g=>!used.has(g.id)&&(!S.exp||p2GenUsable(g))&&(mar===undefined||g.mar===mar))}
// 整編:把沒有編制的師團編入附近的集團軍,為沒有將領的集團軍指派將領
/* 不把陸路走不到的師編進同一個集團軍(例如馬賽和阿爾及爾不到 1500 公里,但中間隔著海) */
function sameReach(tag,a,b){if(a.sea||b.sea||typeof friendComp!=='function')return true;const C=friendComp(tag);return C[a.p]<0||C[b.p]<0||C[a.p]===C[b.p]}
function organize(N){N.armies=N.armies||[];const mine=S.units.filter(u=>u.tag===N.tag);
  for(const u of mine)if(u.gar)u.army=null;const live=new Set(mine.map(u=>u.army));/* 原本屬於這個集團軍、現在駐守在外的師還在,番號就保留 */if(!N.ai)for(const u of mine)if(u.gar&&u.a0!=null)live.add(u.a0);
  N.armies=N.armies.filter(A=>{if(live.has(A.id)||A.gpool/* 守備池的師都派出去時,番號與將領仍保留 */)return true;
    if(N.tag===S.player&&typeof log==='function'){const g=[A.gen,A.mar&&!N.armies.some(B=>B!==A&&B.mar===A.mar)?A.mar:null].map(x=>x&&S.gens[x]).filter(Boolean).map(x=>x.n);if(g.length)log(`${A.n}已經沒有師,撤銷番號,${g.join('、')}回到將領名單。`,'','mil')}return false});
  const ids=new Set(N.armies.map(a=>a.id));
  const loose=mine.filter(u=>!u.gar&&(u.army==null||!ids.has(u.army)));/* 駐守的師團不編入集團軍 */
  /* 守備池(玩家設定):守備類的新師(只有步兵營、4 營以下)優先編進守備池;其他師不編進守備池 */const GP=N.armies.filter(A=>A.gpool);const gpT=u=>{const t=N.tpl&&N.tpl[u.tp],b=t&&t.b;if(!b)return false;const ks=Object.keys(b);return ks.length===1&&ks[0]==='inf'&&b.inf<=4};
  for(const u of loose){let best=null,bd=1e9;
    if(GP.length&&gpT(u)){const G=GP.filter(A=>armyUnits(N,A).length<ARMY_MAX).sort((a,b)=>armyUnits(N,a).length-armyUnits(N,b).length)[0];if(G){u.army=G.id;if(N.tag===S.player&&typeof logAgg==='function')logAgg('org','','mil',X=>aggAdd(X,G.n),X=>`本月新編入集團軍的師(新練好或卸下守備任務):${aggList(X)}(守備類的師優先編進守備池)。`);continue}}
    for(const A of N.armies){if(A.hold||A.gpool)continue;/* 固守的集團軍不收新兵;守備池只收守備類的師 */const us=armyUnits(N,A);if(us.length>=ARMY_MAX)continue;const c=us[0];if(!c){best=A;bd=0;break}const d=km(c.sea?c.sea.from:c.p,u.sea?u.sea.from:u.p);if(d<bd&&d<1500&&sameReach(N.tag,c,u)){bd=d;best=A}}
    if(!best)best=newArmy(N,[]);u.army=best.id;if(N.tag===S.player&&typeof logAgg==='function'){const A=best;logAgg('org','','mil',X=>aggAdd(X,A.n),X=>`本月新編入集團軍的師(新練好或卸下守備任務):${aggList(X)}${GP.length?'(守備類的師優先編進守備池)':'(想留給自動派守備的師,可以把一個集團軍設為守備池)'}。`)}}
  // 將領:先把最好的將領給最大的集團軍
  const arms=N.armies.slice().sort((a,b)=>armyUnits(N,b).length-armyUnits(N,a).length);
  for(const A of arms){if(A.gen&&S.gens[A.gen]&&(!S.exp||p2GenUsable(S.gens[A.gen])))continue;const f=freeGens(N).sort((a,b)=>b.sk-a.sk);let g=f.find(x=>!x.mar)||f[0];if(!g)g=genericGen(N.tag,false);A.gen=g.id}
  // 元帥:每 MAR_MAX 個集團軍一位(只有集團軍數 ≥ 2 時)
  // 測試版:每位元帥可統領的集團軍數可以不同(例如艾森豪 7 個)
  if(N.armies.length>=2){const mars=gensOf(N.tag).filter(g=>g.mar&&!N.armies.some(A=>A.gen===g.id)&&(!S.exp||p2GenUsable(g))).sort((a,b)=>b.sk-a.sk);
    if(!N.ai&&typeof mzKeep==='function')mzKeep(N,mars,arms);else{let i=0;for(const M of mars){const cap=S.exp&&p2G(M)&&p2G(M).marMax||MAR_MAX;for(let k=0;k<cap&&i<arms.length;k++)arms[i++].mar=M.id}for(;i<arms.length;i++)arms[i].mar=null}}
  else for(const A of N.armies)if(A.mar&&S.exp&&!p2GenUsable(S.gens[A.mar]))A.mar=null}
// ---------- AI 顧問 ----------
function aiPeople(N){if(p2On(N))return p2AI(N);if((N.pp||0)<ADV_COST)return;const have=new Set(advHired(N).map(a=>a.role));
  const order=N.war.length?['army','ind','air','res','nav','pol']:['ind','res','army','air','pol','nav'];
  for(const r of order){if(have.has(r))continue;if(r==='nav'&&!N.cDock)continue;const c=advList(N.tag).filter(a=>a.role===r);if(c.length){hireAdv(N,c[0].id);return}}}
// ---------- 首領更替事件 ----------
const PEOPLE_EVENTS=[
 {id:'chamb',d:[1937,5,28],cond:()=>!S.exp&&alive('ENG'),run(){setLeader('ENG','張伯倫','綏靖政策','張伯倫接任英國首相,推行綏靖政策。')}},
 {id:'blum',d:[1936,6,4],cond:()=>!S.exp&&alive('FRA')&&N_('FRA').ideo==='dem',run(){setLeader('FRA','布魯姆','第三共和','布魯姆的人民陣線政府在法國上台。')}},
 {id:'dala',d:[1938,4,10],cond:()=>!S.exp&&alive('FRA')&&N_('FRA').ideo==='dem',run(){setLeader('FRA','達拉第','重整軍備','達拉第出任法國總理,開始重整軍備。')}},
 {id:'church',d:[1940,5,10],cond:()=>!S.exp&&alive('ENG')&&N_('ENG').war.length>0,run(){setLeader('ENG','邱吉爾','堅持到底','邱吉爾出任英國首相:「我們絕不投降。」')}},
 {id:'reyn',d:[1940,3,21],cond:()=>!S.exp&&alive('FRA')&&N_('FRA').war.length>0,run(){setLeader('FRA','雷諾','重整軍備','雷諾接任法國總理。')}},
 {id:'embargo',d:[1941,7,26],cond:()=>alive('JAP')&&alive('USA')&&!allied('USA','JAP')&&!atWar('USA','JAP')/* 已經開戰就沒有禁運可言 */&&N_('JAP').war.length>0,run(){S.embargo=S.embargo||{};const by=[];for(const t of['USA','ENG','NET'])if(alive(t)&&!allied(t,'JAP')){(S.embargo[t]=S.embargo[t]||[]).push('JAP');if(!atWar(t,'JAP'))by.push(nm(t))}resTick();log(`${by.length>1?by.slice(0,-1).join('、')+'與'+by[by.length-1]:by[0]}宣布對日本實施石油禁運!`,(S.player==='JAP'||S.player==='USA')?'big':'warn')}},
 {id:'tojo',d:[1941,10,18],cond:()=>!S.exp&&alive('JAP'),run(){setLeader('JAP','東條英機','軍部內閣','東條英機出任日本首相,軍部全面掌權。')}},
];
