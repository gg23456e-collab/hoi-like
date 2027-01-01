// 中華民國新版國策(實驗模式)。設計稿:docs/國策設計稿-中華民國.md。數值暫定。
'use strict';
// ---------- 國家精神 ----------
Object.assign(SPIRITS,{
  chi_tutelage:{n:'訓政',d:'國民黨以黨領政,集中權力推動建設。',m:{ppg:.2,stab:.05}},
  chi_unitedfront:{n:'國共合作',d:'國共兩黨暫時放下內戰,共同抗日。',m:{will:.1}},
  chi_survival:{n:'中華民族存亡之際',d:'全國上下決心抗戰到底。',m:{will:.3}},
  chi_chongqing:{n:'戰時首都重慶',d:'政府遷往四川,依託大後方長期抗戰。',m:{will:.1,stab:.05}},
  chi_nanjing:{n:'首都還在',d:'政府沒有離開南京。',m:{will:.1,stab:.1},
    end:N=>!chiHoldNJ(N),endTxt:'南京失守,穩定度另外 −10%',onEnd:N=>FX.stab(N,-.1)},
  chi_army_first:{n:'陸軍優先',d:'有限的資源集中在陸軍。',m:{res_inf:.1,trainSpd:.1}},
  chi_air_first:{n:'空軍優先',d:'以空軍彌補陸軍裝備的不足。',m:{res_air:.15,air:.05}},
  chi_fort_first:{n:'江防與要塞',d:'沿長江與海岸構築工事,以陣地消耗敵軍。',m:{cons:.1,fortDef:.1}},
  chi_guerrilla:{n:'游擊戰',d:'在敵後襲擾,伺機收復失地。',m:{retake:.05}},
  chi_yumen:{n:'玉門油田',d:'西北的油田開始出油。',m:{add_oil:5}},
  chi_burma:{n:'滇緬公路',d:'經由緬甸運入的援華物資。',m:{lend:3},
    end:N=>{const p=provByCity('仰光');return p>=0&&atWar(N.tag,S.prov[p].c)},endTxt:'仰光被敵方控制(滇緬公路中斷)'},
  chi_relief:{n:'賑濟災民',d:'中央統籌救濟戰亂與水旱災的難民。',m:{stab:.05,consumer:.03}},
  chi_hump:{n:'駝峰航線',d:'越過喜馬拉雅山的空運補給線。',m:{lend:2}},
  chi_sov_aid:{n:'蘇聯援助',d:'蘇聯提供的飛機、火砲與顧問。這是貸款,中國用鎢、錫、茶葉、羊毛償還。',m:{lend:3,add_tungsten:-6},
    end:()=>atWar('SOV','GER')||atWar('SOV','JAP')||allied('SOV','JAP'),endTxt:'蘇聯與德國或日本交戰,或與日本同陣營(援助停止)'},
  chi_us_aid:{n:'美國援助',d:'美國的貸款與物資。桐油、華錫、鎢砂借款,中國用自己的物產償還。',m:{lend:3,add_tungsten:-6}},
  chi_lendlease:{n:'租借法案',d:'美國以租借方式大量提供物資。租借本身不用還,但先前借款的鎢砂還在繼續運出。',m:{lend:5,add_tungsten:-6}},
  chi_reloc:{n:'工廠搬遷中',d:'內遷的工廠還在重新安裝機器。',m:{milOut:-1}},
  chi_integ:{n:'地方軍整合期',d:'剛併入的工廠與部隊還在整合,產能逐步恢復。',m:{milOut:-.5}},
  chi_encircle:{n:'圍剿',d:'集中兵力圍剿共軍。',m:{allAtk:.1}},
  chi_volair:{n:'志願航空隊',d:'外國志願飛行員保衛中國的城市與補給線。',m:{homeAir:.15}},
  chi_exped:{n:'遠征軍',d:'遠征軍在緬甸的山地與叢林裡作戰。',m:{mtnAtk:.1}},
  jap_condemn:{n:'國際譴責',d:'國際聯盟的會員國譴責侵略中國的行為,各國商人不願與它交易。每級:進口占用的民用工廠 +5%(最多 2 級)。',m:{impCost:.05}},
});

// ---------- 條件 ----------
const C_XIAN_U={f:()=>!!S.fired.xianUnite,t:'西安事變中選擇「停止內戰、聯合抗日」'};
const C_XIAN_F={f:()=>!!S.fired.xianFight,t:'西安事變中選擇「繼續剿共」'};
const C_WAR_JAP=CND.atWarWith('JAP');
/* 主要的敵人:和日本交戰時是日本,否則是交戰中的大國(先對中國宣戰的優先) */
const chiFoe=N=>atWar(N.tag,'JAP')?'JAP':N.war.filter(t=>N_(t)&&N_(t).alive&&N_(t).major).sort((a,b)=>{const f=t=>(S.warBy||{})[[t,N.tag].sort().join('-')]===t?1:0;return f(b)-f(a)})[0]||null;
const cWarDays=(a,b)=>{const st=S.warStart[[a,b].sort().join('-')];return atWar(a,b)&&st!=null?S.day-st:-1};
const cEnemyCtrl=(N,city)=>{const p=provByCity(city);return p>=0&&atWar(N.tag,S.prov[p].c)};
const C_CQ={f:N=>cEnemyCtrl(N,'南京')||cWarDays(N.tag,'JAP')>=180,t:'南京失守,或與日本交戰滿 180 天',v:N=>cWarDays(N.tag,'JAP')<0?'尚未與日本交戰':`與日本交戰 ${cWarDays(N.tag,'JAP')} 天`};
const chiHoldNJ=N=>{const p=provByCity('南京');return p>=0&&(S.prov[p].c===N.tag||allied(N.tag,S.prov[p].c))};
const C_NANJING={f:N=>{const p=provByCity('南京');return cWarDays(N.tag,'JAP')>=365&&p>=0&&S.prov[p].c===N.tag&&S.prov[p].capD==null},t:'與日本交戰滿 365 天,而且南京從來沒有失守',
  v:N=>{const p=provByCity('南京'),d=cWarDays(N.tag,'JAP');return (p>=0&&S.prov[p].capD==null&&S.prov[p].c===N.tag?'南京還在我方手上':'南京曾經失守')+(d<0?',尚未與日本交戰':`,與日本交戰 ${d} 天`)}};
const C_GER_OK={f:()=>alive('GER')&&!(N_('GER').focus&&N_('GER').focus.done.includes('ger_japan'))&&!S.fired.anticomOK,t:'德國存在,且沒有走「親日路線」'};
const C_AID={f:N=>['chi_sov_aid','chi_us_aid','chi_lendlease'].some(id=>hasSpirit(N,id)),t:'有蘇聯或美國的援助'};
// 抗日盟友:同陣營,或雙方都在和日本交戰(中國留在自己的陣營時,仍算並肩作戰)
const chiPartner=(N,t)=>alive(t)&&(allied(N.tag,t)||atWar(N.tag,'JAP')&&atWar(t,'JAP'));
const C_HUMP={f:N=>chiPartner(N,'USA'),t:'與美國同陣營或一起對日作戰'};
const C_EXPED={f:N=>chiPartner(N,'ENG')&&atWar('JAP','ENG'),t:'日本與英國交戰中,且與英國同陣營或一起對日作戰'};
const C_INTEG={f:N=>(N.integrated||0)>=2,t:'已整編 2 個以上的地方軍'};
// 沿海與大後方:先選的一個不受限制;另一個要等很後面的條件
const chiCoastProv=N=>{const L=[];for(let i=0;i<NL;i++)if(P[i].tag==='CHI'&&P[i].s.length)L.push(i);return L};
const C_INLAND={f:N=>{if(!(N.focus&&N.focus.done.includes('chi_coast')))return true;const lost=chiCoastProv(N).filter(i=>S.prov[i].c!==N.tag&&!allied(N.tag,S.prov[i].c)).length;return lost>=3||cWarDays(N.tag,'JAP')>=365},
  t:'若已選「沿海工業區」:沿海失去 3 個省份以上,或與日本交戰滿 365 天'};
// 先選了大後方:沿海安全了才在沿海建設。以前是「沒有與日本交戰,且沿海 500 公里內沒有敵軍」,日本佔著朝鮮滿洲,開戰後永遠達不到
const C_COAST={f:N=>{if(!(N.focus&&N.focus.done.includes('chi_inland')))return true;if(chiCoastProv(N).some(i=>S.prov[i].c!==N.tag&&!allied(N.tag,S.prov[i].c)))return false;return !atWar(N.tag,'JAP')||cWarDays(N.tag,'JAP')>=180},
  t:'若已選「大後方建設」:沿海省份全部在我方控制下(沒有失去,或已收復),且沒有與日本交戰或已交戰滿 180 天'};

// ---------- 特殊效果 ----------
// 在指定的省份清單裡建工廠(依勝利點排序,工廠格不夠時擴充)
function chiBuildIn(N,L,k,n){L=L.filter(i=>S.prov[i].c===N.tag&&S.prov[i].o===N.tag).sort((a,b)=>PV[b]-PV[a]);if(!L.length)return 0;let left=n,j=0;
  while(left>0&&j<n*4){const q=S.prov[L[j%L.length]];if(q.civ+q.mil+q.dock>=q.sl)q.sl++;q[k]++;left--;j++}refreshAll();return n-left}
// 大後方:四川、雲南、貴州一帶
const chiInlandProv=N=>{const L=[];for(let i=0;i<NL;i++)if(S.prov[i].c===N.tag&&S.prov[i].o===N.tag&&P[i].lon>=97&&P[i].lon<=110&&P[i].lat>=21&&P[i].lat<=33)L.push(i);return L};
// 工廠內遷:距離敵軍 300 公里內的工廠(最多 6 座,軍工優先)搬到大後方;搬遷的軍工廠 60 天停工
function chiRelocate(N){const en=[];for(let i=0;i<NL;i++)if(atWar(N.tag,S.prov[i].c))en.push(i);
  const dmin=i=>{let d=1e9;for(const e of en){const x=km(i,e);if(x<d)d=x}return d};
  const src=[];for(let i=0;i<NL;i++){const q=S.prov[i];if(q.c!==N.tag||q.o!==N.tag||!(q.mil+q.civ))continue;const d=dmin(i);if(d<300)src.push([i,d])}
  src.sort((a,b)=>a[1]-b[1]);const dst=chiInlandProv(N).filter(i=>!src.some(s=>s[0]===i)).sort((a,b)=>PV[b]-PV[a]);
  if(!dst.length||!src.length){if(N.tag===S.player)log('工廠內遷:前線附近沒有需要搬遷的工廠,或大後方已不在控制之下。','warn');return}
  let left=(mods(N).relocN||0)+6,mil=0,civ=0,j=0;for(const k of ['mil','civ'])for(const[i]of src){const q=S.prov[i];while(q[k]>0&&left>0){q[k]--;const t=S.prov[dst[j++%dst.length]];if(t.civ+t.mil+t.dock>=t.sl)t.sl++;t[k]++;left--;if(k==='mil')mil++;else civ++}}
  if(typeof hmMoved==='function')hmMoved(N,mil,civ,dst[0]);refreshAll();const rd=Math.round(60*(1-(mods(N).relocFast||0)));if(mil)addSpirit(N,'chi_reloc',rd,+(mil/Math.max(1,N.cMil)).toFixed(3));
  if(N.tag===S.player)log(`工廠內遷:${mil} 座軍工廠、${civ} 座民用工廠搬到大後方${mil?`,搬遷的軍工廠停工 ${rd} 天${rd<60?'(顧問縮短,原本 60 天)':''}`:''}。`,'good')}
// 遷都重慶
function chiMoveCapital(N){const p=provByCity('重慶');if(p>=0&&S.prov[p].c===N.tag&&N.capital!==p){N.capMvF=N.capital;N.capMvD=S.day;N.capital=p;N.capMv=(N.capMv||0)+1;S.dirtyMap=true;if(N.tag===S.player)log('國民政府遷都重慶。','big')}}
// 沿江、沿海要塞
// 史實的長江防線:吳福線、錫澄線(上海—南京,2 級)、馬當要塞(安慶)、武漢外圍(各 1 級);排工程,建造速度 +100%
const CHI_RIVER=[['上海',2],['南京',2],['安慶',1],['武漢',1]];
function chiRiverForts(N){const ps=[];for(const[c,lv]of CHI_RIVER){const p=provByCity(c);if(p<0||S.prov[p].c!==N.tag)continue;for(let k=0;k<lv;k++)ps.push(p)}
  let n=0;for(let k=0;k<2;k++){const L=[...new Set(ps.filter((p,j)=>ps.indexOf(p)!==j||k===0))];n+=decQueueForts(N,L,'focus',1,true).length}
  if(N.tag===S.player)log(n?`長江要塞線:已排入 ${n} 項要塞工程(上海、南京各 2 級,安慶、武漢各 1 級),排在建造佇列最前面(可以自己往後調),建造速度 +100%。`:'長江要塞線:這些省份的要塞已經是 3 級或已在建造中。',n?'good':'warn')}

// 黃河決堤:鄭州附近 2 格
function chiFloodProv(){const z=provByCity('鄭州');if(z<0)return[];const d=new Map([[z,0]]),q=[z];
  while(q.length){const p=q.shift();if(d.get(p)>=2)continue;for(const x of NB[p])if(x<NL&&!d.has(x)){d.set(x,d.get(p)+1);q.push(x)}}return[...d.keys()]}
function chiFloodThreat(N){return chiFloodProv().some(p=>atWar(N.tag,S.prov[p].c)||(S.at[p]||[]).some(u=>atWar(N.tag,u.tag)))}
function chiFlood(N){let hit=0,civ=0;for(const p of chiFloodProv()){const q=S.prov[p];q.flood=S.day+120;
    for(const u of S.at[p]||[])if(!u.sea&&atWar(N.tag,u.tag)){u.org*=.4;hit++}if(q.c===N.tag&&q.civ>0){q.civ--;civ++}}
  FX.stab(N,-.1);refreshAll();S.dirtyMap=true;
  log(`黃河決堤:${nm(N.tag)}炸開鄭州附近的黃河堤防,洪水淹沒大片土地。${hit} 個敵軍師的組織度大減;120 天內這一帶的部隊移動緩慢;${civ} 座民用工廠被沖毀。`,'big')}
// 向國際聯盟申訴:英、法、美各自表態
function chiLeagueAI(t,foe='JAP'){const T=N_(t);if(allied(t,foe))return 1;if(t==='USA')return hasSpirit(T,'usa_neutral')?1:0;return T.war.some(x=>x==='GER'||x==='ITA')?1:0}
function chiLeague(N){const foe=chiFoe(N);if(!foe)return;const fn=nm(foe);for(const t of['ENG','FRA','USA']){if(t===foe||!alive(t)||atWar(t,foe))continue;
  ask(t,'國際聯盟:中國的申訴',`${nm(N.tag)}向國際聯盟控訴${fn}的侵略。要怎麼表態?\n・譴責${fn}:${fn}「國際譴責」+1 級(進口占用的民用工廠 +5%,365 天,最多 2 級);你的戰爭支持 +3%,但商界反對得罪重要的貿易夥伴,穩定度 −2%;中國戰爭支持 +5%。\n・保持沉默:沒有任何變化。`,[
    [`譴責${fn}`,()=>{const J=N_(foe),T=N_(t),C=N_(N.tag);if(!J||!J.alive)return;const s=J.spirits&&J.spirits.find(x=>x.id==='jap_condemn');
      addSpirit(J,'jap_condemn',365,Math.min(2,(s?s.lv:0)+1));if(s)s.until=S.day+365;FX.ws(T,.03);FX.stab(T,-.02);if(C&&C.alive)FX.ws(C,.05);
      log(`${nm(t)}在國際聯盟譴責${fn}的侵略。`,'big')}],
    ['保持沉默',()=>{if(t===S.player||N.tag===S.player)log(`${nm(t)}對中國的申訴保持沉默。`,'')}]],chiLeagueAI(t,foe),N.tag)}}
// 中國遠征軍:部署在昆明,昆明不在手上就放在離昆明最近的省份
function chiExped(N,n){const k=provByCity('昆明');let p=k>=0&&S.prov[k].c===N.tag?k:-1;
  if(p<0&&k>=0){let b=1e9;for(let i=0;i<NL;i++)if(S.prov[i].c===N.tag&&P[i].tag===N.tag){const d=km(i,k);if(d<b){b=d;p=i}}}
  if(p<0){FX.div(N,n);return}n=confFit(N,n);for(let i=0;i<n;i++)addUnit(N.tag,'inf',p,1,.8);rebuildIndex()}

// ---------- 援華運輸路線:對日戰爭期間,援助要有路才運得進來,超過上限的部分不會送達(玩家和電腦相同) ----------
// 西北公路:蘇聯的援助,最多 9(1937–39 年電腦局實際就是 9,不受影響;第一次試過 6,重慶 4 局全失守)。海外(美國等):滇緬公路 6;駝峰航線(0.49 起可以和滇緬公路同時使用)第 1 年 3、第 2 年 6、第 3 年起 9;中印公路 +3。
// 公路的國家精神仍各自帶來外援(經這條路買進的物資),和其他海外援助一起受上限限制。CAPT=oldcroute 恢復沒有上限的舊規則
const CR_NW=9,CR_BURMA=6,CR_HUMP=[3,6,9],CR_LEDO=3;
/* 駝峰航線開通第幾年(0 起算)。開通日記在 S.humpD;舊存檔已經開通的,從讀檔後第一次計算那天算起 */
function chiHumpY(){if(S.humpD==null)S.humpD=S.day;return Math.min(CR_HUMP.length-1,Math.floor((S.day-S.humpD)/365))}
function chiRouteOn(N){return !!(S.exp&&N&&N.tag==='CHI'&&N.alive&&alive('JAP')&&atWar('CHI','JAP')&&!(typeof window!=='undefined'&&window.CAPT==='oldcroute'))}
function chiRoute(N){if(!chiRouteOn(N))return null;const U=N_('USA'),V=N_('SOV');let nw=S.sovAid||0,sea=0;const g=N.lend>0&&U&&U.alive?(mods(U).lendGive||0):0;sea=Math.max(0,Math.round((N.lend-nw)*(1+g)));
  const m=Math.round(mods(N).lend||0),sv=hasSpirit(N,'chi_sov_aid')?3:0;nw+=sv;sea+=m-sv;
  if(S.aidQ)for(const a of S.aidQ)if(a.k==='fac'&&a.t==='CHI'&&a.on){if(a.f==='SOV')nw+=a.n;else sea+=a.n}
  sea=Math.max(0,sea);const burma=hasSpirit(N,'chi_burma'),hump=hasSpirit(N,'chi_hump')||!!(U&&U.alive&&U.focus&&U.focus.done.includes('ul_hump')),hy=hump?chiHumpY():0,ledo=hasSpirit(N,'cl_ledo');
  const nc=V&&V.alive&&!atWar('CHI','SOV')?CR_NW:0,sc=(burma?CR_BURMA:0)+(hump?CR_HUMP[hy]:0)+(ledo?CR_LEDO:0),names=[burma&&'滇緬公路',hump&&'駝峰航線',ledo&&'中印公路'].filter(Boolean);
  return{nw,nc,sea,sc,names,hump:hump?{y:hy+1,cap:CR_HUMP[hy],next:hy+1<CR_HUMP.length?{cap:CR_HUMP[hy+1],d:S.humpD+365*(hy+1)}:null}:null,tot:Math.min(nw,nc)+Math.min(sea,sc),lost:Math.max(0,nw-nc)+Math.max(0,sea-sc)}}
// 某國的援助還能多運進幾座(沒有路線限制時回傳無限大)
function chiRouteRoom(N,from){const r=chiRoute(N);return !r?Infinity:from==='SOV'?Math.max(0,r.nc-r.nw):Math.max(0,r.sc-r.sea)}
function chiRouteText(N){const r=chiRoute(N);if(!r||!(r.nw+r.sea+r.sc>0))return'';const L=[`西北公路(蘇聯):送達 ${Math.min(r.nw,r.nc)} / 上限 ${r.nc}`,`${r.names.length?r.names.join('+'):'海外路線'}(美國等):${r.sc?`送達 ${Math.min(r.sea,r.sc)} / 上限 ${r.sc}`:r.sea?'沒有路線':'尚未開通'}`];const h=r.hump;return L.join(';')+(r.lost?`。有 ${r.lost} 座運不進來`:'')+(h?`。駝峰航線開通第 ${h.y} 年${h.next?'':'以上'},上限 ${h.cap}${h.next?(x=>`,${x.y}/${x.m}/${x.d} 起增加到 ${h.next.cap}`)(dateOf(h.next.d)):''}`:'')}
// ---------- 整編地方軍(設計決定第 2 條) ----------
// 電腦軍閥是否接受:國民政府穩定、戰況不差較願意;自己快撐不住較願意;共產黨與非共產黨之間幾乎不接受
/* 只用在說明文字:和對方交戰的敵軍,是不是已經在對方控制的省份隔壁(不影響意願分數) */
const wlNear=T=>{for(let i=0;i<NL;i++)if(S.prov[i].c===T.tag&&hostileAdj(T.tag,i))return true;return false};
function warlordEval(C,T){let s=.35+((C.stab||0)-.5)+((T.stab!=null?.5-T.stab:0))*.5;const why=[];
  if(C.focus&&C.focus.done.includes('chi_council'))s+=.1;/* 國策「國民參政會」 */
  if((C.stab||0)<.5)why.push(`我方穩定度偏低(${Math.round((C.stab||0)*100)}%)`);
  if(T.stab!=null&&T.stab>.5)why.push(`對方內部穩定(${Math.round(T.stab*100)}%)`);
  if((T.ideo==='com')!==(C.ideo==='com')){s-=.6;why.push('意識形態對立')}
  const tl=T.vpLost/Math.max(1,T.vpOwn);if(tl>=.3)s+=.3;else if(T.war.length&&tl>0)s+=.15;else why.push(wlNear(T)?'敵軍已經到對方旁邊,但對方還沒有丟掉城市':'對方沒有受到戰火威脅');
  if(S.exp&&C.war.length){const si=surrenderInfo(C);if(si.total/si.thr>.6){s-=.2;why.push('我方戰況危急')}}
  const dv=t=>S.units.filter(u=>u.tag===t).length;if(dv(C.tag)>=3*Math.max(1,dv(T.tag)))s+=.1;else why.push('我方師團不到對方的 3 倍');
  if(typeof bondOf==='function'){const b=bondOf(T.tag).v;s+=b/100;if(b<0)why.push('一起打過的仗讓對方吃了虧')}/* 一起打過的仗(bond.js) */
  if(T.tag==='PRC'&&typeof yanEval==='function'){const y=yanEval();if((T.ideo==='com')!==(C.ideo==='com'))s+=y[0];s+=y[1];if(y[2])why.push(y[2])}/* 戰後談一次(yan.js) */
  return{s,ok:s>=.5,why}}
function warlordScore(C,T){return warlordEval(C,T).s}
/* 地方軍的意願從「不會接受」變成「會接受」時提醒玩家(同一個地方軍 WL_GAP 天內只提醒一次);還沒解鎖「邀請加入國民政府」時不提 */
const WL_GAP=90;
function warlordTell(){const C=N_('CHI');if(S.player!=='CHI'||!S.exp||!C||!C.alive||S.day%5||!decUnlocked(C,'chi_invite'))return;const M=S._wl=S._wl||{},L=[];
  for(const t of['SHX','GXC','YUN','XSM','PRC']){if(!alive(t)||atWar('CHI',t)||!annexOK('CHI',t))continue;const ok=warlordEval(C,N_(t)).ok,r=M[t]||(M[t]={ok:0,d:-999});if(ok&&!r.ok&&S.day-r.d>=WL_GAP){r.d=S.day;L.push(t)}r.ok=ok?1:0}
  if(!L.length)return;const m=`${L.map(nm).join('、')}現在會接受「邀請加入國民政府」了。可以到「決議」發出邀請;情況改變後,意願也可能再變回來。`;log(m,'good');if(typeof apWorld==='function')apWorld(m)}
/* 地方軍對「加入國民政府」的回覆:[接受, 婉拒](遊戲寫的,不是史料原文) */
const WL_SAY={SHX:['太原的倉庫,鑰匙有兩把。一把先給你,另一把我找一找。','算盤打過了,今年不合算。明年再打一次。'],
  GXC:['番號可以改。開飯的時間,還是照廣西的。','路可以一起走,隊伍我們自己帶。'],
  YUN:['鐵路的時刻表一起送上。火車要是晚了,那是它本來就會晚。','昆明太遠了。請帖走到的時候,菜已經涼了。'],
  XSM:['馬交給你們。名字請不要改,牠們只聽原來的。','草原上沒有圍牆,我們也不打算現在蓋。'],
  PRC:['行李很少,書比較多。搬進去以前,先借一張桌子開會。','仗一起打,窯洞還是我們自己住。','上次說的還算數。茶可以再喝一杯。','您上次問的時候,窯洞還有空房。現在住滿了。','您上次問的時候,窯洞還有空房。現在住滿了。','茶是剛泡的,您先喝。那件事,等您喝完我們再不答應一次。'/* 第二次、第三次、第四次、第五次以後的婉拒 */]};
/* 玩家是國民政府、對方由電腦決定:視窗寫出對方的話和實際結果(數字取併入前後的差,不另外算) */
/* 第幾次婉拒:S.wlNo[t] = 之前婉拒過幾次(0.84.1 以前的存檔只知道有沒有婉拒過) */
/* 聯合政府守滿一年以後,延安換一句話(和「茶是剛泡的」輪流) */const WL_HELD='窯洞的鑰匙,您也有一把。開會我們過去,睡覺還是回來睡。';
function wlNo(t){if(t==='PRC'&&S.yan&&S.yan.k==='held'){const n=S.yan.no=(S.yan.no||0)+1;wlNo0(t);return n%2?WL_HELD:WL_SAY.PRC[WL_SAY.PRC.length-1]}return wlNo0(t)}
function wlNo0(t){const M=S.wlNo=S.wlNo||{},n=M[t]!=null?M[t]:S.ltr&&S.ltr.m&&S.ltr.m['annex:'+t]?1:0;M[t]=n+1;return WL_SAY[t][Math.min(1+n,WL_SAY[t].length-1)]}
function wlReply(C,t,ev){const T=N_(t),n=nm(t),q=`${T.leader||n}回覆:「${ev.ok?WL_SAY[t][0]:wlNo(t)}」`,cnt=()=>{const o={p:0,civ:0,mil:0,dock:0,u:0};for(let i=0;i<NL;i++){const x=S.prov[i];if(x.c===C.tag){o.p++;o.civ+=x.civ;o.mil+=x.mil;o.dock+=x.dock}}for(const u of S.units)if(u.tag===C.tag&&!u.dead)o.u++;return o};
  const out=(ti,h,L)=>{log(`${h}${q}`,ev.ok?'good':'warn','dip');if(typeof showEvent==='function')showEvent(null,ti,`${h}\n\n${q}\n\n${L.map(x=>'・'+x).join('\n')}`,[['了解',()=>{}]])};
  if(!ev.ok){ltrMark('annex',t);const cd=(C.decCd||{})['chi_invite:'+t]-S.day,dd=DECISIONS.chi_invite.cd;out(`${n}的回覆`,`${n}婉拒了國民政府的邀請。`,[`主要原因:${ev.why.join('、')||'整體條件不足'}。`,'領土、部隊、工廠都沒有變化。',`${cd>0?cd:dd} 天後可以再邀請;原因沒有改變的話,再次邀請也會被婉拒。`]);return}
  const a=cnt(),s0=C.stab||0;integrateWarlord(C,t);if(T.alive)return;const b=cnt(),pc=x=>Math.round(x*100),f=[['民用',b.civ-a.civ],['軍工',b.mil-a.mil],['船塢',b.dock-a.dock]].filter(x=>x[1]>0).map(x=>`${x[0]} ${x[1]} 座`).join('、');
  out(`${n}的回覆`,`${n}接受了邀請,併入國民政府。`,[`${b.p-a.p} 個省份、${b.u-a.u} 個師歸中央${f?`,工廠也是(${f})`:''}。`,`穩定度從 ${pc(s0)}% 降到 ${pc(C.stab)}%。`,'「派系林立」加重 20%,180 天內慢慢消退;這段時間全軍的組織度會低一點。',...(b.mil>a.mil?['併入的軍工廠先有一半產能,180 天後完全恢復。']:[])])}
function inviteWarlord(C,t){const T=N_(t);if(!T||!T.alive)return;const ev=warlordEval(C,T),ok=ev.ok;
  if(C.tag===S.player&&T.ai&&WL_SAY[t]){wlReply(C,t,ev);return}
  ask(t,'國民政府的邀請',`${nm(C.tag)}邀請你併入國民政府:領土、部隊與工廠都將歸中央指揮。要接受嗎?\n\n・接受併入:你的國家不再存在,這局遊戲到此結束。\n・婉拒:沒有任何變化。`,
    [['接受併入',()=>integrateWarlord(C,t)],['婉拒',()=>{if(C.tag===S.player)ltrMark('annex',t);if(C.tag===S.player||t===S.player)log(`${nm(t)}婉拒了國民政府的邀請。`+(C.tag===S.player&&ev.why.length?`主要原因:${ev.why.join('、')}。條件沒有改變前,再次邀請也會被婉拒。`:''),'warn')}]],ok?0:1,C.tag)}
// 併入:只併入未被佔領的地盤(被佔領的省份歸屬改變,控制權不變);穩定度一次下降 5~10%;
// 「派系林立」暫時加重 20%(180 天消退);併入的軍工廠 180 天內從 50% 恢復到 100%
function integrateWarlord(C,t){const T=N_(t);if(!T||!T.alive)return;if(!annexOK(C.tag,t)){/* 等待回覆期間我國停戰了 */if(C.tag===S.player||t===S.player)log(`${nm(t)}還在和我國沒有交戰的國家作戰,不能併入。`,'warn');return}refreshAll();const size=T.provs/Math.max(1,C.provs),gm=T.cMil;
  annex(C.tag,t,`${nm(t)}併入國民政府。`);refreshAll();
  if(S.exp)for(const g of gensOf(t)){g.tag=C.tag;if(C.tag===S.player)log(`${g.n}加入國民政府的將領名冊。`,'good')}/* 測試版:地方軍的將領併入 */
  FX.stab(C,-Math.min(.1,.05+.05*Math.min(1,size*4)));bumpSpirit(C,'chi_faction',.2,180);
  if(gm>0)bumpSpirit(C,'chi_integ',+(gm/Math.max(1,C.cMil)).toFixed(3),180);
  C.integrated=(C.integrated||0)+1;log(`${nm(t)}併入國民政府(領土、部隊、工廠歸中央;部隊磨合與工廠整合需要 180 天)。`,'big')}

// ---------- 國策 ----------
const LH=(id,d)=>['spiritLv',id,d];
FOCUS2.CHI=()=>[
  // 政治
  {id:'chi_newlife',n:'新生活運動',branch:'pol',tier:'s',x:0,y:0,ai:1,d:'提倡禮義廉恥,整頓社會風氣。',fx:[['stab',.05],['pp',50]]},
  {id:'chi_tutelage',n:'訓政體制',branch:'pol',tier:'m',x:0,y:1,req:['chi_newlife'],ai:5,d:'以黨領政,集中權力推動國家建設。',fx:[['spirit','chi_tutelage']]},
  {id:'chi_warlords',n:'整編地方軍',branch:'dip',tier:'m',x:0,y:2,req:['chi_tutelage'],ai:12,d:'邀請各地軍系接受中央的指揮。',
    fx:[['decision','chi_invite','解鎖決議「邀請○○加入國民政府」(山西、桂系、雲南、西北三馬、中共各一):對方以事件決定是否接受']]},
  {id:'chi_unify',n:'軍政統一',branch:'dip',tier:'l',x:0,y:3,req:['chi_warlords'],avail:C_INTEG,ai:25,d:'軍令、政令統一於中央。',fx:[LH('chi_faction',-.3),['stab',.05]]},
  {id:'chi_kmtccp',n:'第二次國共合作',branch:'pol',tier:'m',x:1,y:0,avail:C_XIAN_U,excl:['chi_anticom'],bypass:CND.gone('PRC'),ai:11,d:'停止內戰,國共兩黨共同抗日。',
    fx:[['spirit','chi_unitedfront'],['event','kmt_ccp','事件:中共決定是否加入統一戰線']]},
  {id:'chi_anticom',n:'攘外必先安內',branch:'pol',tier:'m',x:2,y:0,avail:C_XIAN_F,excl:['chi_kmtccp'],bypass:CND.gone('PRC'),hist:false,d:'先消滅共軍,再全力對外。',
    fx:[['claim','PRC'],['decision','chi_encircle','解鎖決議「圍剿」:對中共宣戰,90 天內攻擊 +10%']]},
  {id:'chi_survival',n:'抗戰建國綱領',branch:'pol',tier:'l',x:1.5,y:1,reqAny:['chi_kmtccp','chi_anticom'],avail:CND.warMajor(),ai:8,d:'臨時全國代表大會通過《抗戰建國綱領》:全國動員、充實兵員、發展戰時經濟(「抗戰到底」的意志由事件「廬山談話」給予)。',
    fx:[['ws',.15],['fn','人力 +2 個月的徵兵量',N=>{N.mp+=mpNow(N)*2}],['decision','chi_conscript','解鎖決議「徵召壯丁」'],['decision','chi_flood','解鎖決議「黃河決堤」(只能一次):鄭州附近敵軍組織度 −60%,當地 120 天移動緩慢;代價是穩定度 −10%、當地民用工廠被沖毀']]},
  {id:'chi_council',n:'國民參政會',branch:'pol',tier:'m',x:1.5,y:2,req:['chi_survival'],ai:21,d:'各黨派參與國政,凝聚共識。地方軍也比較願意相信中央。',fx:[['stab',.08],['fn','地方軍接受「邀請加入國民政府」的意願 +10%',()=>{}]]},
  {id:'chi_cq',n:'戰時首都重慶',branch:'pol',tier:'m',x:2,y:3,avail:C_CQ,excl:['chi_nanjing'],ai:17,d:'政府遷往四川,長期抗戰。',
    fx:[['fn','遷都重慶(重慶仍在我方控制時)',chiMoveCapital],['spirit','chi_chongqing']]},
  {id:'chi_nanjing',n:'守住南京之後',branch:'pol',tier:'m',x:1,y:3,avail:C_NANJING,excl:['chi_cq'],hist:false,d:'一年過去了,城門上的旗沒有換過。政府決定不走。',
    fx:[['ws',.1],['fn',EFX.spirit.t('chi_nanjing'),N=>{if(chiHoldNJ(N))addSpirit(N,'chi_nanjing');else if(N.tag===S.player)log('國策進行時南京失守了,沒有獲得精神「首都還在」。','warn')}]]},
  {id:'chi_cairo',n:'開羅會議',branch:'pol',tier:'s',x:2,y:4,reqAny:['chi_cq','chi_nanjing'],avail:{f:N=>chiPartner(N,'ENG')||chiPartner(N,'USA'),t:'與英國或美國同陣營,或一起對日作戰'},ai:29,d:'與盟國領袖共商戰後安排。',fx:[['ws',.1],['stab',.1],['pp',100]]},
  // 工業
  {id:'chi_nrc',n:'資源委員會',branch:'ind',tier:'m',x:4,y:0,ai:3,d:'統籌重工業與礦產的開發。',fx:[['build','civ',2],LH('chi_heavy',-.25)]},
  {id:'chi_steel',n:'中央鋼鐵廠',branch:'ind',tier:'m',x:3,y:1,req:['chi_nrc'],ai:8,d:'建立自己的鋼鐵工業。',fx:[['tech','steel1'],LH('chi_heavy',-.25)]},
  {id:'chi_arsenal',n:'兵工署擴建',branch:'ind',tier:'m',x:5,y:1,req:['chi_nrc'],ai:7,d:'擴建各地兵工廠。',fx:[['build','mil',2],LH('chi_heavy',-.25)]},
  {id:'chi_coast',n:'沿海工業區',branch:'ind',tier:'l',x:3,y:2,reqAny:['chi_steel','chi_arsenal'],avail:C_COAST,hist:false,d:'在交通便利的沿海地區集中建設,見效快,但離日本很近。',
    fx:[['fn','沿海省份 民用工廠 +3、軍工廠 +2',N=>{const L=chiCoastProv(N);chiBuildIn(N,L,'civ',3);chiBuildIn(N,L,'mil',2)}]]},
  {id:'chi_inland',n:'大後方建設',branch:'ind',tier:'l',x:5,y:2,reqAny:['chi_steel','chi_arsenal'],avail:C_INLAND,ai:10,d:'在四川、雲南、貴州建設工業,遠離戰火。',
    fx:[['fn','四川、雲南、貴州一帶 民用工廠 +2、軍工廠 +1',N=>{const L=chiInlandProv(N);chiBuildIn(N,L,'civ',2);chiBuildIn(N,L,'mil',1)}],LH('chi_heavy',-.25)]},
  {id:'chi_yumen',n:'玉門油田',branch:'ind',tier:'m',x:4,y:3,req:['chi_inland'],ai:18,d:'開發西北的油田。',fx:[['spirit','chi_yumen']]},
  {id:'chi_reloc',n:'工廠內遷',branch:'ind',tier:'m',x:5,y:3,req:['chi_inland'],avail:CND.warMajor(),ai:14,d:'把沿海與前線的工廠拆遷到大後方。',
    fx:[['fn','距離敵軍 300 公里內的工廠(最多 6 座,軍工優先)搬到大後方;搬遷的軍工廠停工 60 天(顧問「搬遷停工時間縮短」可縮短)',chiRelocate]]},
  {id:'chi_burma',n:'滇緬公路',branch:'ind',tier:'m',x:6,y:3,req:['chi_inland'],avail:CND.any(CND.warMajor(),CND.tension(40)),ai:19,d:'修築經緬甸通往海外的運輸線。',fx:[['spirit','chi_burma']]},
  {id:'chi_hump',n:'駝峰航線',branch:'ind',tier:'s',x:6,y:4,req:['chi_burma'],avail:C_HUMP,ai:28,d:'以空運越過喜馬拉雅山。',fx:[['spirit','chi_hump']]},
  // 軍事:先選主力
  {id:'chi_army',n:'陸軍優先',branch:'mil',tier:'s',x:7,y:0,excl:['chi_air','chi_fort'],ai:4,d:'有限的資源集中在陸軍。',fx:[['spirit','chi_army_first'],['main','army']]},
  {id:'chi_air',n:'空軍優先',branch:'mil',tier:'s',x:8,y:0,excl:['chi_army','chi_fort'],hist:false,d:'以空軍彌補陸軍裝備的不足。',fx:[['spirit','chi_air_first'],['main','air']]},
  {id:'chi_fort',n:'江防與要塞',branch:'mil',tier:'s',x:9,y:0,excl:['chi_army','chi_air'],hist:false,d:'沿長江與海岸構築工事。',fx:[['spirit','chi_fort_first'],['main','fort']]},
  {id:'chi_gerdiv',n:'德式師整編',branch:'mil',line:'army',tier:'m',x:7,y:1,reqAny:['chi_army','chi_air','chi_fort'],ai:6,d:'按德國顧問的建議整編中央軍。',
    fx:[['fn','步兵師 +3(有德國軍事顧問團時 +5)',N=>FX.div(N,hasSpirit(N,'ger_advisors')?5:3)],LH('chi_faction',-.2)]},
  {id:'chi_reorg',n:'整軍計畫',branch:'mil',line:'army',tier:'m',x:7,y:2,req:['chi_gerdiv'],ai:9,d:'統一編制、訓練與補給。',fx:[['div',4],LH('chi_faction',-.2)]},
  {id:'chi_guerrilla',n:'游擊戰',branch:'mil',line:'army',tier:'m',x:7,y:3,req:['chi_reorg'],avail:CND.warMajor(),ai:20,d:'在敵後建立根據地。',
    fx:[['fn','被佔領的中國領土抵抗 +30%',N=>FX.resist(N.tag,.3)],['spirit','chi_guerrilla']]},
  {id:'chi_exped',n:'中國遠征軍',branch:'mil',line:'army',tier:'m',x:8,y:3,req:['chi_reorg'],avail:C_EXPED,ai:27,d:'出兵緬甸,與盟軍並肩作戰。',fx:[['fn','步兵師 +3(部署在昆明,昆明不在手上時放在離昆明最近的省份)',N=>chiExped(N,3)],['spirit','chi_exped',365],['tech','mtn1']]},
  {id:'chi_aviation',n:'中央航校',branch:'mil',line:'air',tier:'m',x:8,y:1,reqAny:['chi_army','chi_air','chi_fort'],ai:23,d:'培養自己的飛行員。',fx:[['stock','ftr',80],['rboost','air',.5]]},
  {id:'chi_volair',n:'志願航空隊',branch:'mil',line:'air',tier:'s',x:8,y:2,req:['chi_aviation'],avail:C_AID,ai:24,d:'外國志願飛行員來華參戰,保衛中國的城市與補給線。',fx:[['stock','ftr',100],['spirit','chi_volair']]},
  {id:'chi_yangtze',n:'長江要塞線',branch:'mil',line:'fort',tier:'m',x:9,y:1,reqAny:['chi_army','chi_air','chi_fort'],ai:30,d:'沿長江與海岸構築要塞。',
    fx:[['fn','上海、南京各排 2 級要塞工程(吳福線、錫澄線),安慶(馬當要塞)、武漢各排 1 級;排在建造佇列最前面(可以自己往後調),建造速度 +100%,要塞本身仍要花建造量',chiRiverForts]]},
  // 外交
  {id:'chi_german',n:'中德合作',branch:'dip',tier:'m',x:10,y:0,ai:2,d:'以鎢砂交換德國的軍火與顧問。(德國的「親華路線」給的是同一個「德國軍事顧問團」精神,兩邊都完成不會疊加)',
    fx:[['tech','art2'],['fn','德國沒有走「親日路線」、也還沒和日本簽防共協定時,獲得精神「德國軍事顧問團」(之後德日簽約會撤走)',N=>{if(C_GER_OK.f(N))addSpirit(N,'ger_advisors')}]]},
  {id:'chi_sov',n:'爭取蘇聯軍援',branch:'dip',tier:'s',x:11,y:0,avail:C_WAR_JAP,ai:9.5,d:'派員赴莫斯科,爭取蘇聯的顧問、志願航空隊與貸款武器。這和事件「中蘇互不侵犯條約」(蘇聯決定是否援助)是兩件事,效果可以疊加。',fx:[['spirit','chi_sov_aid'],['stock','ftr',100]]},
  {id:'chi_league',n:'向國際聯盟申訴',branch:'dip',tier:'s',x:11,y:1,avail:CND.warMajor(),ai:16,d:'向國際聯盟控訴侵略(主要的敵人,和日本交戰時是日本)。國際聯盟沒有軍隊,能做的只有譴責;但譴責的國家越多,對方買資源越難。',fx:[['pp',50],['fn','事件:英國、法國、美國各自決定要不要譴責侵略國',chiLeague]]},
  {id:'chi_usaid',n:'爭取美援',branch:'dip',tier:'m',x:12,y:0,avail:CND.all(CND.warMajor(365),{f:()=>!alive('USA')||!hasSpirit(N_('USA'),'usa_neutral'),t:'美國沒有中立法限制(美國完成「現購自運」或「介入主義」後解除)'}),ai:22,d:'爭取美國的貸款與物資。',fx:[['spirit','chi_us_aid']]},
  {id:'chi_lend',n:'租借法案',branch:'dip',tier:'s',x:12,y:1,req:['chi_usaid'],avail:{f:()=>atWar('USA','JAP'),t:'美國與日本交戰中'},ai:26,d:'美國對日參戰後擴大援助(取代「美國援助」)。',fx:[['unspirit','chi_us_aid'],['spirit','chi_lendlease'],['fn','整軍 +1 項:減輕「訓練與火力不足」(中央訓練團、租借法案、兵工廠標準化,順序不限)',N=>{N._m=null}]]},
];

// ---------- 決議 ----------
Object.assign(DECISIONS,{
  chi_invite:{n:t=>`邀請${nm(t)}加入國民政府`,note:(t,N)=>{const T=N_(t);if(!T)return'';const e=warlordEval(N,T),b=typeof bondTxt==='function'?bondTxt(t):'',p=Math.round(e.s*100),q=`${p<0?'−':''}${Math.abs(!e.ok&&p>=50?49:p)} 分,要 50 分`;return(e.ok?`目前的意願:會接受(${q})`:`目前的意願:不會接受(${q};${e.why.join('、')||'整體條件不足'})`)+(b?'。'+b:'')},
    d:'對方以事件決定是否接受;下方顯示對方目前的意願與原因(穩定度、戰況、兵力比、一起打過的仗都會影響)。接受:領土、部隊、工廠併入;穩定度一次下降 5~10%;「派系林立」暫時加重 20%,180 天消退;併入的軍工廠 180 天內從 50% 恢復到 100%。\n對方正在和某國作戰、而我國沒有和那國交戰時(例如我國已經和日本停戰,對方還在抗日),不能邀請。\n和「盟友」的差別:加入統一戰線的地方軍是你的盟友,會自動一起對日作戰,但部隊由電腦指揮、工廠也不歸你;併入後領土、部隊、工廠都由你直接指揮,代價是穩定度與派系懲罰。',
    cat:'pol',cost:50,cd:180,noT:'沒有可以邀請的地方軍系(都已併入、滅亡,正在和我國交戰、正在和我國沒有交戰的國家作戰,或還在戰後談好的互不侵犯期間)。',targets:N=>['SHX','GXC','YUN','XSM','PRC'].filter(t=>alive(t)&&!atWar(N.tag,t)&&annexOK(N.tag,t)&&!(t==='PRC'&&S.yan&&S.yan.k==='split'&&hasNap(N.tag,t))),
    fx:t=>[['fn',`事件:${nm(t)}決定是否接受`,N=>inviteWarlord(N,t)]],ai:(N,t)=>t!=='PRC'&&warlordScore(N,N_(t))>=.5},
  chi_relief:{n:'賑濟委員會',d:'戰亂與水旱災造成大量難民,由中央設立賑濟委員會統籌救濟,安定後方。180 天內穩定度目標值 +5%,但民生消費占比 +3%(救濟要花錢,可用於建造的民用工廠變少);期間再執行只會重設期限,不會疊加。穩定度越高,地方軍系越願意接受中央的邀請。',
    cat:'pol',cost:35,cd:180,open:true,vis:{f:N=>N.tag==='CHI',t:'中華民國'},avail:{f:N=>(N.stab||0)<.8,t:'穩定度低於 80%'},
    fx:[['spirit','chi_relief',180]],ai:N=>window.CAPT!=='nocalm'&&(N.stab||0)<.5&&(N.pp||0)>135},
  chi_encircle:{n:'圍剿',d:'對中共宣戰,集中兵力圍剿。',cat:'war',cost:50,once:true,
    vis:CND.alive('PRC'),avail:CND.all(CND.alive('PRC'),CND.not(CND.atWarWith('PRC'))),
    fx:[['fn','對中共宣戰',N=>declareWar(N.tag,'PRC')],['spirit','chi_encircle',90]]},
  chi_flood:{n:'黃河決堤',d:'炸開鄭州附近的黃河堤防,以洪水阻擋日軍。鄭州附近 2 格內的敵軍組織度 −60%;這些省份 120 天內所有部隊(包括我方)移動速度 −60%;穩定度 −10%,這些省份的民用工廠各 −1。',
    cat:'war',cost:50,once:true,avail:{f:N=>chiFloodThreat(N),t:'鄭州附近 2 格內有敵軍或敵方領土'},
    fx:[['fn','洪水淹沒鄭州一帶',chiFlood]],ai:N=>(N.stab||0)>=.5&&chiFloodThreat(N)},
  chi_conscript:{n:'徵召壯丁',d:'擴大徵兵,補充前線兵力。',cat:'war',cost:30,cd:180,
    fx:[['fn','人力 +3 個月的徵兵量',N=>{N.mp+=mpNow(N)*3}],['stab',-.03]],ai:N=>N.mp<mpNow(N)*2},
});

// ---------- 事件 ----------
Object.assign(EVX,{
  // 西安事變:改成中華民國的選擇
  xian:{early:[1936,12,12],run(){
    const form=()=>{if(!S.fac.CN)S.fac.CN={n:'中國統一戰線',leader:'CHI',m:[],c:'#5a7fc0'};const go=t=>{if(alive(t)&&!N_(t).fac)joinFaction(t,'CN')};go('CHI');
      for(const t of['SHX','GXC','YUN','XSM'])if(alive(t)&&!N_(t).fac)ask(t,'西安事變','國民政府號召各地軍系組成統一戰線、一致抗日。要加入嗎?',[['加入統一戰線',()=>go(t)],['保持獨立',()=>{}]],0)};
    ask('CHI','西安事變','張學良、楊虎城在西安扣押蔣中正,要求停止剿共、一致抗日。要怎麼回應?',[
      ['停止內戰、聯合抗日',()=>{S.fired.xianUnite=true;form();log('西安事變和平落幕:國民政府停止剿共,號召組成抗日統一戰線。','big')}],
      ['繼續剿共',()=>{S.fired.xianFight=true;form();log('西安事變後,國民政府決定繼續剿共。','big')}]],0)}},
  kmt_ccp:{byFocus:true,lapse:()=>!alive('PRC')||!alive('CHI')},
  // 廬山談話:史實 1937/7/17,盧溝橋事變後 10 天,蔣中正宣布「最後關頭」、全面抗戰
  lushan:{early:[1937,1,1],trig:()=>{const st=S.warStart&&S.warStart['CHI-JAP'];return alive('CHI')&&atWar('CHI','JAP')&&st!=null&&S.day-st>=10},lapse:()=>!alive('CHI')||!alive('JAP')},
  // 中蘇互不侵犯條約:史實 1937/8/21,開戰約 40 天後。蘇聯接著以貸款提供武器、派遣志願航空隊
  sinosov:{early:[1937,1,1],trig:()=>{const st=S.warStart&&S.warStart['CHI-JAP'];return alive('CHI')&&alive('SOV')&&atWar('CHI','JAP')&&!atWar('SOV','JAP')&&st!=null&&S.day-st>=40},lapse:()=>!alive('CHI')||!alive('SOV')},
  sinosov_end:{early:[1937,1,1],trig:()=>!!S.sovAid&&sovAidOver(),lapse:()=>false},
  nanjing:{early:[1937,1,1],trig:()=>{const C=N_('CHI');return C&&C.alive&&cEnemyCtrl(C,'南京')},lapse:()=>!alive('CHI')},
});
EXP_EVENTS.push(
  /* 中共已經在別的陣營(例如玩家先加入共產國際):接受時離開原陣營再加入(0.78.24;原本只寫戰報,沒有真的加入)。沒有加入成功就不寫戰報。視窗寫出兩個選擇的後果 */
  {id:'kmt_ccp',cond:()=>alive('PRC')&&alive('CHI')&&!atWar('CHI','PRC'),run(){const P0=N_('PRC'),F=S.fac.CN,f0=P0.fac&&P0.fac!=='CN'&&S.fac[P0.fac]?S.fac[P0.fac]:null,war=alive('JAP')&&atWar('CHI','JAP')&&!atWar('PRC','JAP'),cs=()=>!!(N_('PRC').focus&&N_('PRC').focus.cur==='n_com');/* 正在做「靠攏蘇聯」:照常做完、拿到援助,但不再把我國拉進共產國際 */
    let tx='國民政府提議國共合作、共同抗日。要加入統一戰線嗎?';
    if(F&&P0.fac!=='CN'){const ms=F.m.filter(t=>t!=='PRC'&&alive(t)).map(nm),x=f0?exitPreview('PRC'):null;
      tx+=`\n\n後果:\n・加入統一戰線:${f0?`離開${f0.n},`:''}和${ms.join('、')}成為同一個陣營,軍隊可以進出彼此的土地、一起防守。${f0?`不再是${f0.m.filter(t=>t!=='PRC'&&alive(t)).map(nm).join('、')}的盟友。`:''}${war?'我國同時對日本宣戰。':''}${x&&x.n?`留在原盟友領土上的 ${x.n} 個師要撤離${x.lost?`,其中 ${x.lost} 個師沒有路回來,會被俘`:''}。`:''}${cs()?'進行中的國策「靠攏蘇聯」照常做完,仍會得到 2 座軍工廠的援助,但不會再加入蘇聯的陣營。':''}\n・拒絕:${f0?`留在${f0.n}`:'維持現狀'}。國軍和我國的部隊不能進出彼此的土地。這個提議只有這一次。`}
    ask('PRC','第二次國共合作',tx,[['加入統一戰線',()=>{if(S.fac.CN&&N_('PRC').fac!=='CN')joinFaction('PRC','CN');if(N_('PRC').fac==='CN'&&cs())N_('PRC').cnStay=1;if(alive('JAP')&&atWar('CHI','JAP')&&!atWar('PRC','JAP'))declareWar('PRC','JAP',{silent:true});if(N_('PRC').fac==='CN')log('中共加入抗日統一戰線。','big')}],['拒絕',()=>{}]],0,'CHI')}},
  {id:'lushan',cond:()=>alive('CHI'),run(){const C=N_('CHI');addSpirit(C,'chi_survival');
    notifyT('CHI','廬山談話','蔣中正在廬山發表談話:「地無分南北,人無分老幼,無論何人,皆有守土抗戰之責任。」中華民國獲得精神「中華民族存亡之際」(抗戰意志 +30:投降門檻 +30)。')}},
  {id:'sinosov',cond:()=>alive('CHI')&&alive('SOV'),run(){
    ask('SOV','中蘇互不侵犯條約','中華民國提議簽訂互不侵犯條約,並請求蘇聯提供武器援助對抗日本。要援助中國嗎?(中國獲得 6 座軍工廠的援助,蘇聯軍工廠 −3(援助方付出援助量的一半);另一次撥出 100 架戰鬥機,之後每 30 天再送 '+SOV_AIR_M+' 架;蘇日簽訂中立條約、蘇聯參戰或中國停止抗戰時結束)',[
      ['援助中國',()=>{const C=N_('CHI'),V=N_('SOV');if(!C||!C.alive)return;S.sovAid=SOV_AID_F;S.sovAidC=aidCost(SOV_AID_F);C.lend+=SOV_AID_F;V.lend-=S.sovAidC;S.sovAirD=S.day;/* 援助方扣一半(所有國家同一規則) */const f=Math.min(100,V.stock.ftr||0);V.stock.ftr-=f;C.stock.ftr+=f;
        (['CHI','SOV'].includes(S.player)?notify:(t,x)=>notifyT('CHI',t,x)/* 和玩家無關:寫進日誌,不跳全螢幕視窗 */)('中蘇互不侵犯條約',`中蘇簽訂互不侵犯條約。蘇聯以貸款提供武器:中國獲得 ${SOV_AID_F} 座軍工廠的援助(蘇聯軍工廠 −${S.sovAidC})${f?`,以及 ${f} 架戰鬥機(蘇聯志願航空隊)`:''}。援助期間,蘇聯每 30 天再送 ${SOV_AIR_M} 架戰鬥機。`)}],
      ['拒絕',()=>{log('蘇聯拒絕援助中國。','')}]],0,'CHI')}},
  {id:'sinosov_end',cond:()=>!!S.sovAid,run(){const C=N_('CHI'),V=N_('SOV');const k=S.sovAid,kc=S.sovAidC!=null?S.sovAidC:k;S.sovAid=0;S.sovAidC=null;if(C)C.lend-=k;if(V)V.lend+=kc;
    if(C&&C.alive)notifyT('CHI','蘇聯援助結束',`蘇聯停止援助中國(${hasNap('JAP','SOV')?'蘇日簽訂中立條約':N_('SOV')&&N_('SOV').alive&&N_('SOV').war.length?'蘇聯自己參戰':'中國已停止抗戰'}),中國失去 ${k} 座軍工廠的援助。`);
    /* 來信(只有文字):簽了中立條約、或蘇聯自己參戰,兩種寫法;我國停止抗戰而結束的不寄 */if(S.player==='CHI'&&C&&C.alive&&V&&V.alive&&typeof ltrQ==='function'&&ltrOn()){const w=`${ltrYm(S.day)},蘇聯停止援助我國。`,nap=hasNap('JAP','SOV');
      if(nap)ltrQ('sov_aid_nap','SOV','sovaid','蘇聯大使送來最後一張貨單。他說,原因會另外寄來。',w+'同一時期,蘇聯和日本簽了中立條約。',{pri:3,ttl:90});
      else if(V.war.length)ltrQ('sov_aid_war','SOV','sovaid','莫斯科來電:「這批槍,現在我們自己也要用了。請替我們留著那些空箱子。」',w+'蘇聯自己也在打仗。',{pri:3,ttl:90})}}},
  {id:'nanjing',cond:()=>alive('CHI'),run(){const C=N_('CHI');const w=mods(C).will||0;
    if(w>=.3){FX.ws(C,.05);notifyT('CHI','南京失守','首都南京淪陷。舉國悲憤,抗戰意志反而更加堅定(戰爭支持 +5%)。')}
    else{FX.stab(C,-.1);notifyT('CHI','南京失守','首都南京淪陷,政府威信重挫(穩定度 −10%)。')}}},
);

// 蘇聯援助中國
const SOV_AID_F=6;
/* 蘇聯志願航空隊:援助期間每 30 天再送 SOV_AIR_M 架戰鬥機,從蘇聯自己的庫存拿,不夠就少給;援助停止就跟著停。CAPT=nosovair 關閉 */
const SOV_AIR_M=5;
function sovAirTick(){if(!S.exp||!S.sovAid||window.CAPT==='nosovair'||sovAidOver())return;if(S.sovAirD==null){S.sovAirD=S.day;return}if(S.day-S.sovAirD<30)return;S.sovAirD=S.day;
  const C=N_('CHI'),V=N_('SOV'),f=Math.min(SOV_AIR_M,Math.floor(V.stock.ftr||0));if(f<1)return;V.stock.ftr-=f;C.stock.ftr=(C.stock.ftr||0)+f;S.sovAirN=(S.sovAirN||0)+f;clipWings(V);
  if(S.player==='CHI')eqFlow(C,'re','ftr',f);if(S.player==='CHI'||S.player==='SOV')logAgg('sovair','','mil',A=>{A.k=(A.k||0)+f},A=>`蘇聯送來 ${A.k} 架戰鬥機給中華民國(志願航空隊,累計 ${S.sovAirN} 架)。`)}
function sovAidOver(){const C=N_('CHI'),V=N_('SOV');return !C||!C.alive||!V||!V.alive||!atWar('CHI','JAP')||hasNap('JAP','SOV')||V.war.some(t=>N_(t)&&N_(t).major)}

// ================= 中後期國策(設計稿:docs/中國中後期國策大綱.md) =================
Object.assign(SPIRITS,{
  cl_grain:{n:'田賦徵實',d:'田賦改收實物糧食,支應軍糧。',m:{consumer:-.05,stab:-.03}},
  cl_train:{n:'中央訓練團',d:'在重慶輪訓軍官與幹部。',m:{trainSpd:.1}},
  cl_stil:{n:'史迪威指揮',d:'史迪威指揮駐印軍與遠征軍,美式訓練提升攻擊力;但和蔣中正的指揮權之爭讓政局緊張。',m:{gAtk:.1,stab:-.05}},cl_stilout:{n:'撤換史迪威',d:'蔣中正堅持撤換史迪威,保住了統帥權。',m:{stab:.05}},
  cl_draft:{n:'新兵役法',d:'修訂兵役法,擴大徵兵。',m:{mpm:.1,stab:-.03}},
  cl_std:{n:'兵工廠標準化',d:'統一槍砲的規格。',m:{milOut:.05}},
  cl_sichuan:{n:'天府之國',d:'四川的糧食與人力支撐抗戰。',m:{stab:.05,consumer:-.03}},
  cl_ledo:{n:'中印公路',d:'從印度經緬北通往雲南的公路。',m:{lend:3},
    end:N=>{const p=provByCity('密支那');return p>=0&&atWar(N.tag,S.prov[p].c)},endTxt:'密支那被敵方控制(中印公路中斷)'},
  cl_furnace:{n:'天爐戰法',d:'誘敵深入,三面合圍。',m:{allDef:.1}},
  cl_youth:{n:'十萬青年十萬軍',d:'知識青年投筆從戎,大學裡的研究人員變少。',m:{res:-.05}},
  cl_scorch:{n:'堅壁清野',d:'撤退時不留給敵人任何東西。',m:{scorch:1}},
  cl_hengyang:{n:'衡陽保衛戰',d:'死守城市,拖住日軍;衡陽被包圍後仍守了 47 天。',m:{nosupDef:.5}},
  cl_mil:{n:'國民兵團',d:'動員民眾,工廠的人手變少(每次動員都疊加)。',m:{milOut:-.05}},
  cl_shelter:{n:'防空洞與疏散',d:'城市挖掘防空洞,工廠分散。',m:{bombRed:.25}},
  cl_14af:{n:'第十四航空隊',d:'陳納德的第十四航空隊,主要攻擊日軍的補給線、航運和前線部隊。',m:{casChina:.25}},
  cl_last:{n:'最後關頭',d:'「最後關頭一到,我們只有犧牲到底,抗戰到底。」',m:{will:.2,ws:.1}},
  cl_burma:{n:'滇西緬北反攻',d:'在高山峻嶺中反攻。',m:{mtnAtk:.1}},
  cl_cacw:{n:'中美空軍混合團',d:'中美飛行員混編作戰,要和美軍一起飛才有用。',m:{usMix:.2}},
  cl_trucks:{n:'美援卡車',d:'美國的卡車讓補給線可以拉得更長。',m:{supStep:1}},
  cl_ghq:{n:'陸軍總司令部',d:'何應欽在昆明統一指揮反攻部隊。',m:{orgSW:.2}},
  cl_retake:{n:'收復失地',d:'游擊隊配合正規軍收復失地。',m:{retake:.1}},
  cl_repair:{n:'交通部搶修隊',d:'搶修收復地區的公路與鐵路。',m:{hubOwn:.7}},
  cl_counter:{n:'大反攻',d:'全面反攻,收復失地。',m:{retake:.2}},
});
const CL_USA={f:N=>chiPartner(N,'USA'),t:'和美國同陣營,或一起對日作戰'};
{const base=FOCUS2.CHI;FOCUS2.CHI=()=>base().concat(lateTree({y0:6,
  entry:{id:'cl_war',n:'持久抗戰',branch:'pol',tier:'s',avail:CND.any(L_WAR('JAP',1095),CND.focus('chi_cq','戰時首都重慶'),CND.focus('chi_nanjing','守住南京之後'),L_YEAR(1942)),d:'「以空間換取時間。」之後依戰況開放三條路線。',fx:[['pp',25]]},
  shared:[
    {id:'cl_grain',n:'田賦徵實',branch:'ind',tier:'m',d:'田賦改收實物糧食。',fx:[['spirit','cl_grain']]},
    {id:'cl_train',n:'中央訓練團',branch:'mil',tier:'m',d:'在重慶輪訓軍官與幹部。',fx:[['spirit','cl_train'],['fn','整軍 +1 項:減輕「訓練與火力不足」(中央訓練團、租借法案、兵工廠標準化,順序不限)',N=>{N._m=null}]]},
    {id:'cl_std',n:'兵工廠標準化',branch:'ind',tier:'m',avail:CND.focus('chi_arsenal','兵工署擴建'),d:'統一槍砲的規格。',fx:[['spirit','cl_std'],['fn','整軍 +1 項:減輕「訓練與火力不足」(中央訓練團、租借法案、兵工廠標準化,順序不限)',N=>{N._m=null}]]},
    {id:'cl_theater',n:'中國戰區',branch:'dip',tier:'m',avail:CL_USA,d:'盟軍成立中國戰區,蔣中正任最高統帥,美國派史迪威任參謀長。',fx:[['event','chi_stil','180 天後觸發「史迪威事件」:讓史迪威指揮(有將領的集團軍進攻 +10%,穩定度 −5%),或撤換史迪威(穩定度 +5%)']]},
  ],
  routes:[
    {n:'持久戰',cond:CND.any(CND.stalemate(),CND.all(L_WAR('JAP',1095),CND.controls('重慶'))),items:[
      {id:'cl_guerrilla',n:'敵後游擊區',branch:'mil',line:'army',tier:'l',avail:CND.focus('chi_guerrilla','游擊戰'),d:'擴大敵後的游擊根據地。',fx:[['fn','被佔領的中國領土抵抗 +25%',N=>FX.resist(N.tag,.25)]]},
      {id:'cl_draft',n:'新兵役法',branch:'pol',tier:'m',d:'修訂兵役法,擴大徵兵。',fx:[['spirit','cl_draft']]},
      {id:'cl_swfort',n:'西南要塞',branch:'mil',line:'fort',tier:'m',d:'在西南的大城市周圍構築工事。',fx:[['lfort',['重慶','昆明','貴陽'],2]]},
      {id:'cl_sichuan',n:'天府之國',branch:'pol',tier:'m',avail:CND.controls('成都'),d:'四川的糧食與人力支撐抗戰。',fx:[['spirit','cl_sichuan']]},
      {id:'cl_ledo',n:'中印公路',branch:'ind',tier:'l',avail:CND.all(L_YEAR(1943),{f:N=>chiPartner(N,'USA')||chiPartner(N,'ENG'),t:'和美國或英國同陣營,或一起對日作戰'},CND.controls('密支那')),d:'從印度雷多經緬北修路到雲南。',fx:[['spirit','cl_ledo']]},
      {id:'cl_furnace',n:'天爐戰法',branch:'mil',line:'army',tier:'m',avail:CND.controls('長沙'),d:'薛岳在長沙誘敵深入、三面合圍。',fx:[['spirit','cl_furnace']]},
      {id:'cl_youth',n:'知識青年從軍',branch:'pol',tier:'m',avail:L_YEAR(1943),d:'「一寸山河一寸血,十萬青年十萬軍。」',fx:[['ldiv','hinf','青年軍'],['spirit','cl_youth']]},
    ]},
    {n:'抗戰到底',cond:CND.any(CND.homeDanger(),L_ENEMY_CTRL('長沙','桂林')),items:[
      {id:'cl_reloc2',n:'第二次工廠內遷',branch:'ind',tier:'m',avail:CND.focus('chi_reloc','工廠內遷'),d:'再把前線附近的工廠搬到大後方。',fx:[['fn','離敵軍 300 公里內的工廠(最多 8 座,軍工優先)搬到大後方;搬遷的軍工廠停工 60 天',N=>chiRelocate(N)]]},
      {id:'cl_scorch',n:'堅壁清野',branch:'pol',tier:'m',d:'撤退時不留給敵人任何東西。',fx:[['spirit','cl_scorch'],['stab',-.05]]},
      {id:'cl_hengyang',n:'衡陽保衛戰',branch:'mil',line:'fort',tier:'m',avail:CND.all(L_ENEMY_CTRL('長沙'),CND.controls('桂林')),/* 衡陽和長沙在同一個省份:改看戰局,長沙失守、桂林還在(史實 1944 年 6~8 月) */d:'死守城市,拖住日軍。',fx:[['spirit','cl_hengyang']]},
      {id:'cl_local',n:'地方團隊整編',branch:'mil',line:'army',tier:'m',d:'把地方保安團隊整編成正規師。',fx:[['ldiv','inf','地方團隊']]},
      {id:'cl_mil',n:'國民兵團',branch:'pol',tier:'s',d:'動員民眾保衛家鄉。',fx:[['decision','cl_mil','解鎖決議「國民兵團」(到總覽的「決議」區塊使用):組建步兵師,照常扣裝備與人力;每次使用軍工產出 −5%']]},
      {id:'cl_shelter',n:'防空洞與疏散',branch:'ind',tier:'m',d:'城市挖掘防空洞,工廠分散。',fx:[['spirit','cl_shelter']]},
      {id:'cl_14af',n:'第十四航空隊',branch:'mil',line:'air',tier:'m',avail:CND.all(CND.focus('chi_volair','志願航空隊'),CL_USA),d:'陳納德的第十四航空隊。',fx:[['spirit','cl_14af']]},
      {id:'cl_last',n:'最後關頭',branch:'pol',tier:'l',d:'「最後關頭一到,我們只有犧牲到底。」',fx:[['spirit','cl_last']]},
    ]},
    {n:'反攻',cond:CND.any(CND.warGood(),CND.all(L_YEAR(1944),{f:()=>atWar('USA','JAP'),t:'日本和美國交戰中',off:()=>'日本和美國沒有在交戰'})),items:[
      {id:'cl_xy',n:'X/Y 部隊',branch:'mil',line:'army',tier:'l',avail:CND.all(CND.focus('chi_exped','中國遠征軍'),CL_USA),d:'美式裝備與訓練的駐印軍與遠征軍。',fx:[['ldiv','hinf','駐印軍','昆明']]},
      {id:'cl_burma',n:'滇西緬北反攻',branch:'mil',line:'army',tier:'m',avail:CND.focus('chi_exped','中國遠征軍'),d:'在高山峻嶺中反攻。',fx:[['spirit','cl_burma']]},
      {id:'cl_cacw',n:'中美空軍混合團',branch:'mil',line:'air',tier:'m',avail:CL_USA,d:'中美飛行員混編作戰。',fx:[['spirit','cl_cacw']]},
      {id:'cl_trucks',n:'美援卡車',branch:'ind',tier:'m',avail:CL_USA,d:'美國的卡車經中印公路運來。',fx:[['spirit','cl_trucks']]},
      {id:'cl_ghq',n:'陸軍總司令部',branch:'mil',line:'army',tier:'m',d:'在昆明成立陸軍總司令部。',fx:[['spirit','cl_ghq']]},
      {id:'cl_retake',n:'收復失地',branch:'mil',line:'army',tier:'m',avail:CND.focus('chi_guerrilla','游擊戰'),d:'游擊隊配合正規軍收復失地。',fx:[['spirit','cl_retake']]},
      {id:'cl_repair',n:'交通部搶修隊',branch:'ind',tier:'m',d:'搶修收復地區的公路與鐵路。',fx:[['spirit','cl_repair']]},
      {id:'cl_counter',n:'大反攻',branch:'mil',line:'army',tier:'l',d:'全面反攻。',fx:[['spirit','cl_counter',180],['fn','三項整軍都完成後:攻擊、防禦不再受「訓練與火力不足」影響',N=>{N._m=null}]]},
    ]},
  ]}))}
DECISIONS.cl_mil={n:'國民兵團',d:'組建 2 個步兵師(照常扣步兵師的裝備與人力)。每次使用,軍工產出 −5%(疊加)。',cat:'war',cost:25,cd:90,
  fx:[['fn','組建 2 個步兵師(扣裝備與人力);軍工產出 −5%(疊加)',N=>lateMobDiv(N,'cl_mil','國民兵團')]],ai:N=>homeDanger(N)};

// 史迪威事件:完成國策「中國戰區」180 天後
EXP_EVENTS.push({id:'chi_stil',x:{byFocus:true,trig:()=>S.evReq&&S.day-S.evReq.chi_stil>=180,lapse:()=>!alive('CHI')},cond:()=>alive('CHI'),run(){const C=N_('CHI');
  ask('CHI','史迪威事件','史迪威要求指揮全部中國軍隊,並把美援分給共軍;他和蔣中正的衝突已經公開。\n・讓史迪威指揮駐印軍與遠征軍:精神「史迪威指揮」(有將領的集團軍進攻 +10%,穩定度 −5%)。\n・撤換史迪威:精神「撤換史迪威」(穩定度 +5%)。',
    [['讓史迪威指揮',()=>{addSpirit(C,'cl_stil');log('史迪威出任中國駐印軍與遠征軍指揮。','big')}],['撤換史迪威',()=>{addSpirit(C,'cl_stilout');/* 已經調到中國的史迪威回美國(之後也不會再調來) */const g=Object.values(S.gens||{}).find(x=>x.n==='約瑟夫·史迪威'&&x.tag==='CHI');if(g&&N_('USA')){p2Handover(C,g,'召回美國');g.tag='USA'}log('蔣中正要求撤換史迪威,美國召回史迪威。','big')}]],1)}});
