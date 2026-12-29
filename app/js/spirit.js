// 國家精神:持續生效的修正,來源為開局、國策、事件、決議。只在實驗模式(S.exp)使用。
'use strict';
// m 的鍵與 mods() 相同,數值為加減量(例如 allAtk:-.3 = 攻擊 −30%)。新增的鍵:
//   ws / stab      戰爭支持、穩定度的目標值加減
//   qual           部隊素質(戰力乘數)加減
//   milOut         軍工產出加減
//   heavyCost      火砲、戰車、飛機的生產成本加減
//   res_ind 等     各類研究速度加減(ind 工業、inf 步兵、arm 裝甲、air 空軍、nav 海軍、doc 學說)
//   orgMax         組織度上限加減
//   flank          多方向夾擊加成的倍率加減
//   winter         嚴冬懲罰減輕的比例(.5 = 懲罰減半)
//   focusSpd       國策完成速度加減
//   noDeclare      不能主動宣戰
//   will           抗戰意志(提高投降門檻,見 game.js surrenderInfo)
//   trainSpd       師團訓練速度
//   fortDef        要塞的防禦加成倍率
// end:自動移除的條件(每天檢查);數值都是暫定,之後統一調整
const SPIRITS={
  calm:{n:'安撫民心',d:'政府花費資源安定民心。',m:{stab:.05}},
  // 戰時通用決議的暫時精神
  dec_prod:{n:'緊急生產',d:'工廠延長班次、暫停民生訂單。',m:{milOut:.15}},
  dec_train:{n:'加速訓練',d:'縮短新兵訓練課程。',m:{trainSpd:.25}},
  dec_req:{n:'戰略物資徵用',d:'徵收民間庫存與廢鐵,擴大國內開採。',m:{add_steel:6}},
  dec_req_oil:{n:'徵用:石油',d:'徵收民間燃料庫存。',m:{add_oil:3}},
  dec_req_rubber:{n:'徵用:橡膠',d:'回收民間橡膠製品。',m:{add_rubber:3}},
  dec_req_tungsten:{n:'徵用:鎢',d:'擴大鎢礦開採。',m:{add_tungsten:3}},
  dec_req_chromium:{n:'徵用:鉻',d:'擴大鉻礦開採。',m:{add_chromium:3}},
  purge:{n:'大清洗',d:'軍官團遭到整肅,紅軍指揮體系殘破。新的指揮官要從實戰裡長出來:在陸上和大國真的打起來,每天算 1 天;1939 年起沒有和大國交戰時,每 3 天算 1 天。滿 365 天就完全恢復。',dF:N=>window.CAPT==='oldpgday'?'':`${SPIRITS.purge.d}(目前 ${Math.floor(purgeDays(N))} 天)`,m:{allAtk:-.3,allDef:-.15,stab:-.08},
    sync:(N,s)=>purgeDay(N,s),end:N=>purgeDays(N)>=PURGE_N,endTxt:'新一代指揮官已經培養出來'},
  junta:{n:'軍政府',d:'軍事委員會用命令治理國家。報紙每天都說局勢穩定。',m:{stab:-.1}},
  winter_exp:{n:'寒地作戰經驗',d:'熟悉嚴寒氣候下的作戰與後勤。',m:{winter:.5}},
  fra_weary:{n:'戰間期的厭戰',d:'一戰的創傷讓民眾和軍隊都不願再戰。',m:{ws:-.1,qual:-.08},
    end:N=>N.war.length>0&&N.vpLost>0,endTxt:'本土遭到入侵'},
  chi_heavy:{n:'落後的重工業',d:'缺乏鋼鐵與機械工業,重裝備仰賴進口。',m:{milOut:-.15,heavyCost:.3,res_ind:-.15,qual:-.15}},
  raj_vol:{n:'志願募兵',d:'殖民政府由英國直接統治,沒有徵兵制,印度軍全靠志願入伍,能動員的人遠少於人口。',m:{},txt:'動員門檻 ×0.3;本土有省份被敵軍佔領時改為 ×0.5'},
  chi_raw:{n:'訓練與火力不足',d:'大部分部隊是倉促徵集的步兵,缺乏火砲、軍官與訓練,單一個師的戰力遠不如列強的師(中國各勢力都有,只有中華民國能靠整軍改善)。',m:{allAtk:-.15,allDef:-.15}},
  chi_faction:{n:'派系林立的軍隊',d:'中央軍與各地方軍系各自為政,協同作戰困難。',m:{orgMax:-.15,org:-.15,flank:-.5}},
  usa_iso:{n:'孤立主義',d:'民意強烈反對捲入歐亞的戰爭。',m:{ws:-.1,noDeclare:1},
    end:N=>N.war.some(e=>N_(e)&&N_(e).major),endTxt:'遭到大國攻擊或與大國交戰'},
  eng_appease:{n:'綏靖政策',d:'政府傾向以讓步換取和平。每個村子都有一塊紀念碑,上面的名字還很新。',m:{ws:-.08},
    end:N=>N.war.some(e=>N_(e)&&N_(e).major),endTxt:'與大國交戰'},
  jap_rivalry:{n:'陸海軍對立',d:'陸軍與海軍爭奪資源,戰略各行其是。',m:{res:-.1,ppg:-.2}},
  blitz_off:{n:'閃擊攻勢',d:'集中裝甲與空軍,在開戰初期迅速突破敵軍防線:裝甲師進攻 +60%,步兵不受影響(擁有「閃擊戰」精神的國家,對陸地接壤、陸軍 10 個師以上的國家宣戰時取得;再次取得時刷新天數,不疊加)。',m:{armAtk:.6}},/* 2026/12 校準:改成只加裝甲師(原本全軍攻擊 +20%、裝甲 +40%;CAPT='oldblitz' 可切回) */
  surprised:{n:'遭到突襲',d:'在尚未動員時遭到攻擊,指揮與部署一片混亂。',m:{allDef:-.15,allAtk:-.15,org:-.2}},
  jap_navsup:{n:'日本海軍支援',d:'海軍艦砲與陸戰隊支援上海一帶的登陸部隊(第二次上海事變登陸時取得)。',m:{},txt:'上海 300 公里內的沿海省份:日軍攻擊 +20%、防禦 +20%、戰鬥中的組織度損失 −25%'},
  ita_unready:{n:'準備不足',d:'軍隊的裝備與訓練跟不上野心。',m:{prodCap:-.05,org:-.1}},
};
// 開局精神(取代原本寫死在程式裡的國家特例)
const START_SPIRITS={SOV:['purge','winter_exp'],FIN:['winter_exp'],FRA:['fra_weary'],CHI:['chi_heavy','chi_faction','chi_raw'],PRC:['chi_raw'],SHX:['chi_raw'],GXC:['chi_raw'],YUN:['chi_raw'],XSM:['chi_raw'],USA:['usa_iso'],ENG:['eng_appease'],JAP:['jap_rivalry'],ITA:['ita_unready'],RAJ:['raj_vol']};
const SPIRIT_KEYS={allAtk:'攻擊',armAtk:'裝甲攻擊',allDef:'防禦',infAD:'步兵攻防',armAD:'裝甲攻防',org:'組織恢復',prodCap:'生產效率上限',cons:'建造速度',res:'研究速度',air:'空軍品質',nav:'艦艇火力',
  ppg:'政治點數(每日)',mpm:'每月人力',ws:'戰爭支持(目標值)',stab:'穩定度(目標值)',qual:'部隊素質',milOut:'軍工產出',heavyCost:'重裝備生產成本',artCost:'火砲生產成本',res_ind:'工業研究',res_inf:'步兵研究',res_arm:'裝甲研究',
  res_air:'空軍研究',res_nav:'海軍研究',res_doc:'學說研究',impCost:'進口占用的民用工廠',resPen:'缺資源懲罰減輕',consumer:'民生消費占比',shipOut:'造艦速度',add_oil:'石油產量',add_steel:'鋼鐵產量',add_rubber:'橡膠產量',add_tungsten:'鎢產量',add_chromium:'鉻產量',orgMax:'組織度上限',flank:'夾擊加成',winter:'嚴冬懲罰減輕',focusSpd:'國策速度',noDeclare:'不能主動宣戰',will:'抗戰意志',lend:'外援(軍工廠)',retake:'收復本國領土時攻擊',trainSpd:'訓練速度',fortDef:'要塞防禦',invAtk:'登陸攻擊',convoy:'運兵船團損失',occRes:'佔領區抵抗成長',occOut:'佔領區產出',genBonus:'將領指揮加成(等同 +1 星,不受 5 星上限)',homeMove:'本國核心領土內移動速度',cas:'近接空中支援效果',raidMul:'潛艇的通商破壞',medNav:'地中海內艦隊的海上威脅',navb:'海軍轟炸機對艦攻擊',medTorp:'地中海內海軍轟炸機對艦傷害',mtnAtk:'山地與丘陵攻擊',desertMove:'北非沙漠移動速度',homeAir:'本國上空戰鬥機戰力',raidDef:'受到的通商破壞',ocCap:'遠洋運力'};
// 不是百分比加減的特殊效果:直接寫成一句話
const SPIRIT_TXT={gMarAtk:x=>`元帥指揮的集團軍進攻 +${Math.round(x*100)}%`,gCapAtk:x=>`有將領的集團軍進攻敵國首都 +${Math.round(x*100)}%`,gAirAtk:x=>`我方制空權 60% 以上的空域,有將領的集團軍進攻 +${Math.round(x*100)}%`,
  gArmAtk:x=>`有將領的集團軍裡,裝甲師進攻 +${Math.round(x*100)}%`,gHill:x=>`有將領的集團軍在山地、丘陵作戰 +${Math.round(x*100)}%`,gAlly:x=>`戰場或相鄰省份有盟軍師團時,有將領的集團軍攻防 +${Math.round(x*100)}%`,
  gGer:x=>`戰場或相鄰省份有德軍時,有將領的集團軍攻防 +${Math.round(x*100)}%`,gSouth:x=>`在中國、滿洲、蘇聯、蒙古以外作戰(緬甸、馬來亞、荷屬東印度、菲律賓、太平洋),有將領的集團軍 +${Math.round(x*100)}%`,
  gManDef:x=>`在滿洲國領土上防守 ${x<0?'−':'+'}${Math.round(Math.abs(x)*100)}%(關東軍精銳被抽調南下)`,gAtk:x=>`有將領的集團軍進攻 +${Math.round(x*100)}%`,will:x=>`抗戰意志 ${x>=0?'+':'−'}${Math.round(Math.abs(x)*100)}(投降門檻 ${x>=0?'+':'−'}${Math.round(Math.abs(x)*100)} 點)`,raidDef:x=>`受到的通商破壞 −${Math.round(x*100)}%`,lineReset:x=>`新生產線起始效率 −${Math.round(x*100)}%`,subW:x=>`潛艇對敵方海運與制海權的威脅 +${Math.round(x/.5*100)}%`/* 內部權重 0.5 → 0.5+x */,holdFast:()=>'不得後退:第一次被擊退時原地死守(兵力 −15%),也不能突圍',retreatEase:()=>'撤退的兵力損失減半,撤退後保留 25% 組織度',bmbLoss:x=>`轟炸機被防空砲擊落的損失 ${x<0?'−':'+'}${Math.round(Math.abs(x)*100)}%`,bombJap:x=>`轟炸日本本土空域時效果 +${Math.round(x*100)}%`,bombCap:x=>`轟炸敵國首都所在空域時效果 +${Math.round(x*100)}%`,orgSW:x=>`在雲南、廣西境內的部隊組織恢復 +${Math.round(x*100)}%`,orgDesert:x=>`在沙漠省份的部隊組織恢復 +${Math.round(x*100)}%`,orgAllyEng:x=>`同一省或相鄰省份有英軍時,組織恢復 +${Math.round(x*100)}%`,atkOrgLoss:x=>`進攻時的組織度損失 −${Math.round(-x*100)}%`,nosupDef:x=>`防守時缺乏補給的戰力懲罰 −${Math.round(x*100)}%`,hillDefHome:x=>`在本國的山地與丘陵防守 +${Math.round(x*100)}%`,invDef:x=>`防守敵方登陸 +${Math.round(x*100)}%`,cityDef:x=>`在城市(勝利點 3 以上的省份)防守 +${Math.round(x*100)}%`,ftrCost:x=>`戰鬥機生產成本 ${x<0?'−':'+'}${Math.round(Math.abs(x)*100)}%`,usMix:x=>`空域裡有美國戰鬥機時,戰鬥機戰力 +${Math.round(x*100)}%`,medAir:x=>`地中海與北非空域的戰鬥機戰力 +${Math.round(x*100)}%`,armMove:x=>`裝甲師移動速度 ${x<0?'−':'+'}${Math.round(Math.abs(x)*100)}%`,armAbroad:x=>`裝甲師在本國以外的領土移動 +${Math.round(x*100)}%`,armDef:x=>`裝甲師防守 +${Math.round(x*100)}%`,armMass:x=>`同一場進攻有 3 個以上裝甲師時,這些裝甲師攻擊 +${Math.round(x*100)}%`,atkGerCore:x=>`進攻德國本土省份 +${Math.round(x*100)}%`,atkChina:x=>`在中國境內(滿洲國以外)進攻 +${Math.round(x*100)}%`,atkWinter:x=>`冬季(12 月到 2 月)進攻 +${Math.round(x*100)}%`,atkSummer:x=>`夏季(6 月到 8 月)進攻 +${Math.round(x*100)}%`,wntAir:()=>`冬季在本國戰線上,制空權對雙方的影響減半`,pvoAir:x=>`首都空域和本國工廠最多的 3 個空域:戰鬥機戰力 +${Math.round(x*100)}%`,awayAir:x=>`本國以外空域的戰鬥機戰力 ${x<0?'−':'+'}${Math.round(Math.abs(x)*100)}%`,coastNav:x=>`本國沿岸海域的艦隊受敵方海軍轟炸機傷害 −${Math.round(x*100)}%`,bmbInt:x=>`轟炸本國空域的敵方轟炸機損失 +${Math.round(x*100)}%`,casChina:x=>`中國境內空域(滿洲國以外)的近接空中支援 +${Math.round(x*100)}%`,bombRed:x=>`戰略轟炸造成的工業損失 −${Math.round(x*100)}%`,scorch:()=>'本國核心省份失守時,工廠全部被破壞'};
// 數值越大越不利的鍵
const SPIRIT_BAD={heavyCost:1,noDeclare:1,impCost:1,consumer:1,convoy:1,occRes:1,lineReset:1};

function hasSpirit(N,id){return !!(N.spirits&&N.spirits.some(s=>s.id===id))}
// days:期限(省略為永久);lv:強度倍數(例如整編軍閥加重「派系林立」)
function addSpirit(N,id,days,lv){if(!SPIRITS[id])return;N.spirits=N.spirits||[];const s=N.spirits.find(x=>x.id===id);
  if(s){if(lv!=null)s.lv=lv;if(days)s.until=Math.max(s.until||0,S.day+days)}else N.spirits.push({id,until:days?S.day+days:0,lv:lv==null?1:lv});
  N._m=null;if(N.tag===S.player&&!s)log(`獲得國家精神:${SPIRITS[id].n}`,'')/* 已經有的精神只刷新天數或強度,不重複通知 */}
function removeSpirit(N,id,why){if(!hasSpirit(N,id))return;N.spirits=N.spirits.filter(s=>s.id!==id);N._m=null;
  if(N.tag===S.player)log(`國家精神「${SPIRITS[id].n}」已移除${why?'('+why+')':''}。`,'good')}
function setSpiritLv(N,id,lv){const s=N.spirits&&N.spirits.find(x=>x.id===id);if(!s)return;s.lv=Math.max(0,lv);N._m=null;if(s.lv<=0)removeSpirit(N,id)}
// 中華民國整軍:中央訓練團、租借法案、兵工廠標準化,順序不限,完成幾項就減輕「訓練與火力不足」幾級;三項都完成後,「大反攻」消除最後的攻擊減成
// 只有中華民國(CHI)能整軍,中共與地方勢力維持 −15%;玩家與電腦相同。CAPT='oldref' 恢復固定 −15%
const REF_FOC=[['cl_train','中央訓練團'],['chi_lend','租借法案'],['cl_std','兵工廠標準化']],REF_LV=[[-.3,-.15],[-.22,-.1],[-.14,-.05],[-.05,0]];
function refOn(N){return !!(N&&N.tag==='CHI'&&S.exp&&window.CAPT!=='oldref')}
function refInfo(N){const d=(N.focus&&N.focus.done)||[],n=REF_FOC.filter(x=>d.includes(x[0])).length,c=n===3&&d.includes('cl_counter');const v=c?[0,0]:REF_LV[n];return{n,c,atk:v[0],def:v[1],left:REF_FOC.filter(x=>!d.includes(x[0])).map(x=>x[1])}}
const refNum=v=>`攻擊 ${v[0]?'−'+Math.round(-v[0]*100)+'%':'不減'}、防禦 ${v[1]?'−'+Math.round(-v[1]*100)+'%':'不減'}`;
function refTxt(N){const r=refInfo(N);if(r.c)return'整軍完成,已經發動大反攻:攻擊、防禦都不再減少';
  return`整軍進度 ${r.n}/3。`+(r.n<3?`再完成 1 項:${refNum(REF_LV[r.n+1])}(還沒完成:${r.left.join('、')}${r.left.includes('租借法案')?';租借法案要等美國與日本交戰':''})`:'完成「大反攻」後,攻擊、防禦都不再減少')}
// 併入 mods():加總各精神的修正
// 精神實際生效的數值(含大清洗消退、閃擊攻勢新舊規則);spiritMods 與修正值明細共用
function spiritEff(N,s){const D=SPIRITS[s.id];let lv=spiritLvEff(s),dm=D.m;if(s.id==='blitz_off'&&window.CAPT==='oldblitz')dm={allAtk:.2,armAtk:.4};if(s.id==='purge'&&window.CAPT!=='oldpurge')lv*=purgeFade(N);if(s.id==='chi_raw'&&refOn(N)){const r=refInfo(N);dm={allAtk:r.atk,allDef:r.def}}return{dm,lv}}
function spiritMods(N,m){if(!N.spirits)return;for(const s of N.spirits){if(!SPIRITS[s.id])continue;const{dm,lv}=spiritEff(N,s);for(const[k,v]of Object.entries(dm))m[k]=(m[k]||0)+v*lv}}
// 大清洗消退:累積 PURGE_N 天經驗就完全恢復。只有當天在陸上和大國真的有戰鬥才算 1 天;1939 年起沒有和大國交戰時每 3 天算 1 天。CAPT=oldpgday 恢復「開戰滿一年」
const PURGE_N=365,PURGE_Y=1096/* 1939/1/1 */,PURGE_REST=1/3;
function landFightMajor(N){for(const b of S.battles||[]){const us=(b.us||[]).some(u=>u.tag===N.tag),ds=(b.ds||[]).some(u=>u.tag===N.tag);if(!us&&!ds)continue;const f=us?b.dt:b.at;if(N_(f)&&N_(f).major&&atWar(N.tag,f))return true}return false}
function purgeDays(N){const s=(N.spirits||[]).find(x=>x.id==='purge');return !s?PURGE_N:window.CAPT==='oldpgday'||s.xp==null/* 舊存檔 */?warDaysWithMajor(N):s.xp}
function purgeDay(N,s){if(window.CAPT==='oldpgday')return;if(s.xp==null)s.xp=warDaysWithMajor(N);const a=landFightMajor(N)?1:S.day>=PURGE_Y&&!N.war.some(e=>N_(e)&&N_(e).major)?PURGE_REST:0;if(a){s.xp=+(s.xp+a).toFixed(3);N._m=null}}
function purgeFade(N){return Math.max(0,1-purgeDays(N)/PURGE_N)}
// 實際強度 = 基本強度 + 暫時加重(隨時間線性消退)
function spiritLvEff(s){let lv=s.lv==null?1:s.lv;for(const b of s.tmp||[])lv+=b.a*Math.max(0,1-(S.day-b.t0)/b.d);return +lv.toFixed(3)}
// 暫時加重:amt 在 days 天內逐步消退到 0(例如整編軍閥讓「派系林立」暫時加重)。精神不存在時以基本強度 0 建立。
function bumpSpirit(N,id,amt,days){if(!SPIRITS[id])return;N.spirits=N.spirits||[];let s=N.spirits.find(x=>x.id===id);if(!s){s={id,until:0,lv:0};N.spirits.push(s)}
  (s.tmp=s.tmp||[]).push({a:amt,t0:S.day,d:days});N._m=null}
// 每天:期限到或條件達成就移除
function spiritDay(N){if(!N.spirits||!N.spirits.length)return;for(const s of N.spirits.slice()){const D=SPIRITS[s.id];
  if(s.tmp){s.tmp=s.tmp.filter(b=>S.day-b.t0<b.d);N._m=null;if(!s.tmp.length){delete s.tmp;if(s.lv===0){removeSpirit(N,s.id,'整合完成');continue}}}
  if(s.until&&S.day>=s.until){removeSpirit(N,s.id,'期限已到');if(D&&D.then)addSpirit(N,D.then[0],D.then[1])}/* then:[精神, 天數] 期滿後接著出現的精神(例如梅福券到期) */else if(D&&D.end&&D.end(N)){removeSpirit(N,s.id,D.endTxt);if(D.onEnd)D.onEnd(N)/* 因條件消失時的後果 */}else if(D&&D.sync)D.sync(N,s)/* sync:每天依其他狀態調整等級 */}}
function initSpirits(){for(const N of Object.values(S.nations)){N.spirits=[];N.cap0=N.capital;N._lw0=0;for(const id of START_SPIRITS[N.tag]||[])if(!(id==='chi_raw'&&window.CAPT==='oldchiq')&&!(id==='raj_vol'&&window.CAPT==='oldraj'))N.spirits.push({id,until:0,lv:1});N._m=null}}
// 與大國交戰的天數(取最長的一場)
function warDaysWithMajor(N){let d=0;for(const e of N.war){const E=N_(e);if(!E||!E.major)continue;const st=S.warStart[[e,N.tag].sort().join('-')];if(st!=null)d=Math.max(d,S.day-st)}return d}
// 效果說明文字
function spiritEffectText(id,lv){const D=SPIRITS[id];if(!D)return '';if(D.txt)return D.txt;return Object.entries(D.m).map(([k,v])=>{const x=v*(lv||1);
  if(SPIRIT_TXT[k])return SPIRIT_TXT[k](x);if(k==='noDeclare')return SPIRIT_KEYS[k];if(k==='winter'||k==='resPen')return x<0?`缺資源懲罰加重 ${Math.round(-x*100)}%`:`${SPIRIT_KEYS[k]} ${Math.round(x*100)}%`;if(k.startsWith('add_')||k==='lend')return `${SPIRIT_KEYS[k]} ${x<0?'':'+'}${+x.toFixed(1)}`;
  if(k==='ppg')return `${SPIRIT_KEYS[k]} ${x>0?'+':''}${x.toFixed(1)}`;
  return `${SPIRIT_KEYS[k]||k} ${x>0?'+':''}${Math.round(x*100)}%`}).join(',')}
function spiritIsBad(k,v){return SPIRIT_BAD[k]?v>0:v<0}
