/* 自動防禦與集團軍調動時的城市最低守軍(0.48.2,所有國家相同):交戰中、AC_KM 公里內有敵軍佔的省份時,自己控制的城市勝利點 10 以上至少留 4 師、5~9 留 2 師。
   只限制自動調動,玩家親自下令不受限。原本突圍會帶走整省的師,重新分配前線時也沒有下限(例如華盛頓被撤空)。CAPT=oldac 恢復 */
const AC_KM=500;let _acD=null,_acC={},_acS=null;
/* 旁邊就有敵軍的城市(勝利點 1 以上;0.49,所有國家相同):至少留「守得住的師數」(和電腦分兵的「守」同一個算法 dpHold),最多約一個戰場寬度(平原 8、城市 6)。完全被包圍時照原本的下限,才突圍得出去。CAPT=oldac2 恢復 */
function acHold(tag,p){if(window.CAPT==='oldac2'||PV[p]<1||!hostileAdj(tag,p)||!NB[p].some(q=>q<NL&&friendly(tag,q)&&!hostileAt(tag,q)))return 0;let v=0,n=0;for(const u of S.at[p]||[])if(u.tag===tag&&!u.sea){v+=unitPow(u,p,false);n++}if(!n)return 0;return Math.min(Math.max(2,Math.round((WIDTH[PT[p]]||8)*.8)),dpHold(N_(tag),p,null,v/n))}
function acMin(tag,p){if(!S.exp||window.CAPT==='oldac'||S.prov[p].c!==tag)return 0;if(_acD!==S.day||_acS!==S){_acD=S.day;_acS=S;_acC={}}const k=tag+p;if(_acC[k]!=null)return _acC[k];const hd=acHold(tag,p);if(PV[p]<5)return _acC[k]=hd;let near=false;for(let i=0;i<NL&&!near;i++)if(atWar(tag,S.prov[i].c)&&km(i,p)<=AC_KM)near=true;return _acC[k]=Math.max(hd,near?(PV[p]>=10?4:2):0)}
const acStay=(tag,p)=>(S.at[p]||[]).filter(u=>u.tag===tag&&!u.sea&&!u.path.length&&u.att==null).length;
const acFree=(tag,u)=>{const k=acMin(tag,u.p);return !k||acStay(tag,u.p)>k};
// 師團設計器(營級編制)與集團軍作戰計畫
'use strict';
// 營:atk 攻擊、def 防禦、w 戰鬥寬度、mp 人力(千)、eq 裝備、ap 穿甲、sup 為支援連
const BAT={
  inf:{n:'步兵營',atk:1.4,def:3.4,w:2,mp:1.8,eq:{inf:19},ap:0,ge:'inf'},
  mtn:{n:'山地步兵營',atk:1.3,def:3.2,w:2,mp:1.8,eq:{inf:22},ap:0,tech:'mtn1',ge:'inf',exp:1,d:'在山地、丘陵進攻時,守方的地形加成大幅降低(山地 ×1.6 對它只算 ×1.1、丘陵 ×1.3 只算 ×1.05);其他地形比步兵營稍弱'},
  art:{n:'砲兵營',atk:3,def:1,w:3,mp:1,eq:{inf:5,art:12},ap:1,tech:'art1',ge:'art',d:'新版規則:持續轟擊,戰鬥中每天削掉守軍塹壕(全師平均每 1 個砲兵營每天 −2%,最多 −6%)'},
  arm:{n:'戰車營',atk:7.4,def:2.4,w:2,mp:2,eq:{inf:4,tank:15},ap:4,tech:'arm1',armor:1,ge:'tank',
    xp:{n:'輕坦營',atk:7.4,def:2.4,arml:5,spd:36,d:'便宜、速度快;裝甲薄,敵方穿甲 5 以上就打得穿'}},
  marm:{n:'中坦營',atk:11,def:3.6,w:2,mp:2,eq:{inf:4,mtank:15},ap:5,tech:'arm2',armor:1,ge:'mtank',arml:6,spd:34,exp:1,d:'主力突破,攻守與速度均衡;敵方穿甲 6 以上打得穿'},
  harm:{n:'重坦營',atk:13.5,def:6,w:2,mp:2.2,eq:{inf:4,htank:15},ap:7,tech:'arm3',armor:1,ge:'htank',arml:9,spd:26,exp:1,d:'攻堅用,裝甲厚(敵方穿甲 9 以上才打得穿);很貴、很慢,不擅長追擊'},
  at:{n:'反戰車營',atk:1,def:1.8,w:1,mp:.8,eq:{inf:4,art:8},ap:6,tech:'at1',ge:'art'},
  eng:{n:'工兵連',atk:.3,def:1,w:0,mp:.5,eq:{inf:8},ap:0,sup:1,d:'防禦 +8%,構築工事加快;新版規則:進攻有要塞的省份時,要塞對這個師的效果減半(破障、爆破碉堡)'},
  rec:{n:'偵察連',atk:.6,def:.4,w:0,mp:.3,eq:{inf:6},ap:0,sup:1,d:'攻擊 +5%'},
  mot:{n:'摩托化步兵營',atk:1.5,def:3.2,w:2,mp:1.8,eq:{inf:19,mot:6},ap:0,tech:'mot1',motor:1,ge:'inf'},
  mech:{n:'機械化步兵營',atk:2,def:4,w:2,mp:1.8,eq:{inf:16,mot:4,tank:3},ap:1,tech:'mech1',motor:1,armor:.5,ge:'inf'},
  td:{n:'戰車殲擊營',atk:1.6,def:2.6,w:2,mp:.8,eq:{inf:4,tank:6,art:4},ap:8,tech:'td1',motor:1,ge:'art',xp:{eq:{inf:4,mtank:6,art:4},ge:'mtank'}},
  sg:{n:'突擊砲營',atk:4,def:2.6,w:2,mp:1,eq:{inf:4,tank:6,art:6},ap:3,tech:'sg1',motor:1,armor:.6,ge:'art',xp:{eq:{inf:4,mtank:6,art:6},ge:'mtank'}},
};
// 新版規則的營數據(xp 覆蓋;exp:1 的營只有新版規則才有)
function batOf(k){const B=BAT[k];if(!B)return null;if(typeof S!=='undefined'&&S&&S.exp)return B.xp?Object.assign({},B,B.xp):B;return B.exp?null:B}
const BAT_KEYS=Object.keys(BAT);
const MAX_LINE=10,MAX_SUP=2;
function defaultTpls(){return{inf:{n:'步兵師',b:{inf:5,art:1}},arm:{n:'裝甲師',b:{arm:4,inf:1,art:1}}}}
function tplOf(N,id){N.tpl=N.tpl||defaultTpls();return N.tpl[id]||N.tpl.inf||defaultTpls().inf}
function calcTpl(T,N){const b=T.b;let atk=0,def=0,w=0,mp=0,ap=0,line=0,armor=0,motor=0,mtnN=0,aa=0,ad=0;const eq={};const at2=N?(has(N,'at2')?2:0)+(has(N,'at3')?3:0):0,iat=N&&has(N,'iat')?2:0,mc2=N&&has(N,'mech2')?1.15:1;/* 新版:反戰車砲 III、步兵反戰車武器、機械化步兵 II */
  const gw={a:{},d:{}};let alw=0,als=0,spw=0,sps=0;/* 代數權重、裝甲等級(按裝甲量加權)、裝甲營速度 */
  for(const[k,n]of Object.entries(b)){if(!n)continue;const B=batOf(k);if(!B)continue;const bm=k==='mech'?mc2:1;atk+=B.atk*n*bm;def+=B.def*n*bm;w+=B.w*n;mp+=B.mp*n;ap=Math.max(ap,B.ap+((k==='at'||k==='td')?at2:k==='inf'?iat:0));if(!B.sup)line+=n;if(B.eq.art){const q=B.eq.tank||B.eq.mtank||B.eq.htank?.5:1;aa+=B.atk*n*bm*q;ad+=B.def*n*bm*q}if(k==='mtn')mtnN+=n;if(B.armor)armor+=n*(B.armor===1?1:B.armor);if(B.motor||B.armor)motor+=n;for(const[e,v]of Object.entries(B.eq))eq[e]=(eq[e]||0)+v*n;
    /* 代數權重按裝備價值,攻防同一個權重:換新裝備時整個師攻防等比例變強 */for(const k in B.eq){const gk=typeof GEN_EQ!=='undefined'&&GEN_EQ[k]?k:'_';const v=B.eq[k]*n*(gk==='_'?(EQ[k]?EQ[k].cost:1):genCost(k,1));gw.a[gk]=(gw.a[gk]||0)+v;gw.d[gk]=(gw.d[gk]||0)+v}
    if(B.armor){const aw=n*(B.armor===1?1:B.armor);alw+=aw;als+=aw*(B.arml||6)}if(B.armor===1){spw+=n;sps+=n*(B.spd||34)}}
  aa=atk>0?+(aa/atk).toFixed(4):0;ad=def>0?+(ad/def).toFixed(4):0;/* 用火砲的營占全師攻、防的比例(arty.js) */
  if(b.eng){def*=1.08}if(b.rec){atk*=1+.05*(N&&has(N,'armcar')?2:1)}
  const af=line?armor/line:0,mf=line?motor/line:0;const aspd=spw?Math.round(sps/spw):34;
  return{n:T.n,aa,ad,atk:+atk.toFixed(1),def:+def.toFixed(1),w:Math.max(1,w),mp:+mp.toFixed(1),eq,ap,hard:+(af*.75).toFixed(2),cat:af>=.4?'arm':'inf',spd:af>=1/3?aspd:mf>=.75?30:22,days:Math.round(25+3*line+4*armor),line,af,
    gw:(typeof S!=='undefined'&&S&&S.exp)?gw:null,arml:alw?+(als/alw).toFixed(1):6,mtnF:line?+(mtnN/line).toFixed(2):0,eng:b.eng?1:0,art:b.art||0}}
// 效能:範本的編成(T.b)不會原地修改(編輯與 AI 都換成新物件),先用物件本身比對,避免每次都轉成字串
function tplStats(N,id){const T=tplOf(N,id);const a=(has(N,'at2')?1:0)+(has(N,'at3')?2:0)+(has(N,'iat')?4:0)+(has(N,'mech2')?8:0),c=has(N,'armcar');if(T._s&&T._bRef===T.b&&T._a===a&&T._c===c)return T._s;
  const v=JSON.stringify(T.b)+a+(c?1:0)+(S&&S.exp?'x2':'');if(!T._s||T._v!==v){T._s=calcTpl(T,N);T._v=v}
  Object.defineProperty(T,'_bRef',{value:T.b,writable:true,configurable:true,enumerable:false});T._a=a;T._c=c;return T._s}
// 單位目前的範本數據
function UT(u){const N=N_(u.tag);if(!N)return TPL[u.type];if(u.tp==null||!(N.tpl&&N.tpl[u.tp]))u.tp=u.type;return tplStats(N,u.tp)}
function tplInUse(N,id){return S.units.some(u=>u.tag===N.tag&&(u.tp===id||u.cv&&u.cv.t===id))||N.train.some(t=>t.t===id)}
function tplCanUse(N,T){for(const k of Object.keys(T.b))if(T.b[k]&&(!batOf(k)||BAT[k].tech&&!has(N,BAT[k].tech)))return false;return true}
// ---------- 作戰計畫 ----------
// A.front={tgt:國家代碼或 null(所有交戰國)};A.obj=進攻目標省份(null 為只防守)
// 和平時期的邊境布防:A.front={tgt,border:true},沿著與 tgt 接壤的省份平均布防;開戰後自動轉為一般前線
function borderNations(N){const s=new Set();for(let i=0;i<NL;i++){if(S.prov[i].c!==N.tag)continue;for(const q of NB[i]){if(q>=NL)continue;const c=S.prov[q].c;if(c&&c!==N.tag&&alive(c)&&!allied(N.tag,c))s.add(c)}}
  return [...s].sort((x,y)=>(N_(y).cMil+N_(y).cCiv)-(N_(x).cMil+N_(x).cCiv))}
// 陸地分塊:陸路相連的省份同一塊(地圖不變,只算一次)
let LANDID=null;function landId(){if(LANDID)return LANDID;LANDID=new Int32Array(NL).fill(-1);let c=0;for(let i=0;i<NL;i++){if(LANDID[i]>=0)continue;const q=[i];LANDID[i]=c;
  for(let k=0;k<q.length;k++)for(const y of NB[q[k]])if(y<NL&&LANDID[y]<0){LANDID[y]=c;q.push(y)}c++}return LANDID}
// 經我國或盟友的領土陸路走得到的區塊(中立國擋路:法國本土走不到北非、敘利亞、印度支那);每天每國算一次
let _FC={d:-1,s:null};function friendComp(tag){if(_FC.d!==S.day||_FC.s!==S)_FC={d:S.day,s:S};if(_FC[tag])return _FC[tag];const C=new Int32Array(NL).fill(-1);let c=0;
  for(let i=0;i<NL;i++){if(C[i]>=0||!friendly(tag,i))continue;const q=[i];C[i]=c;for(let k=0;k<q.length;k++)for(const y of NB[q[k]])if(y<NL&&C[y]<0&&friendly(tag,y)){C[y]=c;q.push(y)}c++}return _FC[tag]=C}
// 集團軍部隊所在的區塊(在船上、在敵境的不算)
/* 集團軍前線所在的陸塊(己方/盟友連在一起的領土):不在這些陸塊上的師,要海運才能到前線(例如英國本土的集團軍指派對德前線) */
function frontComps(N,A){const k=S.day+'|'+(A.front?A.front.tgt:'');if(A._fcK===k&&A._fc)return A._fc;const tag=N.tag,t=A.front&&A.front.tgt,L=friendComp(tag),s=new Set();
  for(let i=0;i<NL;i++){if(L[i]<0||s.has(L[i]))continue;for(const q of NB[i]){if(q>=NL)continue;const c=S.prov[q].c;if(atWar(tag,c)&&(!t||c===t||(N_(c)&&N_(c).over===t))){s.add(L[i]);break}}}
  Object.defineProperty(A,'_fc',{value:s,writable:true,configurable:true,enumerable:false});Object.defineProperty(A,'_fcK',{value:k,writable:true,configurable:true,enumerable:false});return s}
function overseasFromFront(N,A,u){if(!A||!A.front||A.front.border||u.sea)return false;const fc=frontComps(N,A);if(!fc.size)return false;const c=friendComp(N.tag)[u.p];return !(c>=0&&fc.has(c))}
function armyLands(N,A){const L=friendComp(N.tag),c={};for(const u of armyUnits(N,A))if(!u.sea&&L[u.p]>=0)c[L[u.p]]=(c[L[u.p]]||0)+1;const k=Object.keys(c).sort((a,b)=>c[b]-c[a])[0];/* 只取大多數部隊所在的那一區 */return new Set(k==null?[]:[+k])}
/* 和首都同一塊陸地上、盟友控制的省份(附庸國的不算) */function allyFrontProv(N,i,LD){const c=S.prov[i].c;return c!==N.tag&&OVERLORD[c]!==N.tag&&N.capital!=null&&LD[i]===LD[N.capital]}
function ownFrontOnly(N,A){const f=A.front;return !!(N.tag===S.player&&f&&f.tgt&&!f.border&&!A.manFront&&A.obj==null&&!A._held&&(N.defPref||{})[f.tgt]!=='pri')}
/* 前線還在、只是這個集團軍走不到(例如師都在非洲,前線在德國)時,寫出部隊在哪;前線真的沒了回傳 '' */function armyFar(N,A){const t=A.front&&A.front.tgt;let on=false;for(let i=0;i<NL&&!on;i++)if(friendly(N.tag,i)&&NB[i].some(q=>q<NL&&atWar(N.tag,S.prov[q].c)&&(!t||S.prov[q].c===t)))on=true;if(!on)return '';const c={};for(const u of armyUnits(N,A))if(!u.sea)c[u.p]=(c[u.p]||0)+1;const L=Object.keys(c).sort((a,b)=>c[b]-c[a]);return L.length?L.slice(0,2).map(p=>pname(+p)).join('、')+(L.length>2?' 等地':''):''}
function planFront(N,A){const tag=N.tag;const tgt=A.front&&A.front.tgt;const bd=A.front&&A.front.border;const isEn=c=>bd?c===tgt:atWar(tag,c)&&(!tgt||c===tgt);
  /* 只取集團軍走得到的陸地上的前線省份:本土的集團軍不會被分到北非、查德的邊境,殖民地的部隊也不會被算成本土前線的兵力 */
  const Ls=armyLands(N,A),L=friendComp(tag);
  /* 自動防禦分配的前線只守自己(和附庸)的省份:對方也和我國接壤時,不沿著盟友的省份一路守過去(例如美國在拿坡里,義大利的師卻走去法蘭克福)。設為「優先」、玩家手動指定的前線、有進攻目標時不受限 */
  const ownF=ownFrontOnly(N,A);
  const mz=typeof mzLock==='function'&&A.obj==null&&!A.manFront?mzLock(N,A):null;/* 元帥負責的戰區 */
  /* 玩家說「不要了」的省份:自動防禦的前線不派兵;整條前線都標了才照舊 */const autoF=tag===S.player&&N.autoDef&&A.obj==null&&!A.manFront,sk=[];
  const F=[];for(let i=0;i<NL;i++){if(!friendly(tag,i)||mz&&!mzFr(i,mz,isEn))continue;if(autoF&&skipDef(tag,i)){sk.push(i);continue}if(ownF&&allyFrontProv(N,i,L))continue;/* 邊境布防(還沒開戰)只守自己的省份:不會被派到盟友和對方接壤的前線(例如還沒參戰的義大利被派到德法邊境) */if(bd&&S.prov[i].c!==tag)continue;if(Ls.size&&!Ls.has(L[i]))continue;if(NB[i].some(q=>q<NL&&isEn(S.prov[q].c)&&(bd||canStrike(tag,i,q))))F.push(i)}if(!F.length&&sk.length)return sk.filter(i=>NB[i].some(q=>q<NL&&isEn(S.prov[q].c)&&(bd||canStrike(tag,i,q)))&&(!Ls.size||Ls.has(L[i])));return F}/* 交戰前線不含「沒有參戰的盟友」的省份:從那裡不能進攻,敵軍也不會打那裡(例如沒對蘇聯參戰的羅馬尼亞) */
/* 玩家的集團軍命令失效(前線或目標已清除、或目標不在前線上):寫進紀錄,並觸發「命令失效」自動暫停(可在自動暫停選單關掉) */
/* 自動暫停的間隔:days 天內第一次回傳 true */function apOnce(k,days){const M=S.apD=S.apD||{};if(M[k]!=null&&S.day-M[k]<days)return false;M[k]=S.day;return true}
function ordFail(msg,p,k){log(msg,'warn');/* k:同一類的提醒 7 天內只暫停一次(好幾個集團軍一起卡住時不會連停) */if(k&&typeof UI!=='undefined'&&UI.ap&&UI.ap.ord&&!apOnce(k,7))return;if(typeof window!=='undefined'&&window.autoPauseHit)window.autoPauseHit('ord',msg,false,p)}
/* 我軍剛攻下的省份:HELD_D 天內,不管哪個集團軍都不因為「有被包圍的危險」或只剩一條退路而撤兵;退路已經斷了的照常處理(0.50) */
const HELD_D=20;function justTook(tag,p){const q=S.prov[p];return q.capD!=null&&S.day-q.capD<HELD_D&&(q.capBy!=null?q.capBy===tag:q.c===tag)&&friendly(tag,p)}
/* 往目標推進的下一步:部隊隔壁(能出擊)的敵方省份裡,離目標最近的;同樣近時選守軍少的 */
function armyNext(N,A){if(A.obj==null)return null;const tag=N.tag,hp=bfsHops(tag,[A.obj],y=>y<NL);let b=null,nb=1e9;for(const u of armyUnits(N,A)){if(u.sea)continue;for(const q of NB[u.p])if(q<NL&&hp[q]>=0&&atWar(tag,S.prov[q].c)&&canStrike(tag,u.p,q)){const v=hp[q]*1000+hostileUnits(tag,q).length;if(v<nb){nb=v;b={p:q,d:hp[q]}}}}return b}
function armyPlanTick(N,A){if(A.preObj!=null&&A.obj==null&&atWar(N.tag,S.prov[A.preObj].c)){/* 玩家預先設定的開戰後目標 */A.obj=A.preObj;A.preObj=null;if(A.front&&A.front.border)A.front={tgt:S.prov[A.obj].c};if(N.tag===S.player)log(`${A.n}依預先計畫,開始進攻${pname(A.obj)}。`,'big')}else if(A.preObj!=null&&(friendly(N.tag,A.preObj)||!alive(S.prov[A.preObj].c)))A.preObj=null;const tag=N.tag;/* 世界狀態改變(投降、和會、換陣營、目標換國控制)後的命令檢查:固守或沒有部隊的集團軍也要檢查 */
  if(A.front&&A.front.border){const t=A.front.tgt;if(!alive(t)||allied(tag,t)){if(tag===S.player)log(`${A.n}的邊境布防已取消(${nm(t)}${alive(t)?'已成為盟友':'已不存在'})。`,'warn');A.front=null;return}
    if(atWar(tag,t)){A.front={tgt:t};if(tag===S.player)log(`與${nm(t)}開戰,${A.n}的邊境布防轉為作戰前線。`,'warn')}}
  else if(A.front&&A.front.tgt&&!(alive(A.front.tgt)&&atWar(tag,A.front.tgt))){if(tag===S.player)ordFail(`${A.n}的對${nm(A.front.tgt)}前線已失效(${alive(A.front.tgt)?'已不在交戰':'已不存在'}),改為全部前線。`);A.front={tgt:null}}
  if(A.obj!=null&&friendly(tag,A.obj)){/* 同一場仗只記在一個集團軍名下(和省份卡「上次在此的戰鬥」相同):別的集團軍打下的,寫明是誰打下的 */const lb=tag===S.player&&(S.btLog||[]).slice().reverse().find(r=>r.E===A.obj&&r.at===tag&&r.won&&S.day-r.d1<=10),kpK=tag===S.player&&A.objK&&A.objK.e===A.obj?A.objK.n:0;const by=lb&&lb.cmd&&lb.cmd!==A.n&&!lb.cmd.endsWith('的'+A.n)?lb.cmd:null;if(tag===S.player)log(kpK?`${pname(A.obj)}${by?`已由${by}`:`已被${A.n}`}攻下。${A.n}留 ${kpK} 個師守住這座城,直到你解除;其他師請設下一個進攻目標,或交給自動防禦。`:by?`${A.n}的目標${pname(A.obj)}已由${by}攻下。接下來 20 天,這一省不會因為「有被包圍的危險」自動撤兵;請設下一個進攻目標,或改為固守。`:`${A.n}已攻下目標${pname(A.obj)}。接下來 20 天,這一省不會因為「有被包圍的危險」自動撤兵;請設下一個進攻目標,或改為固守。`,'good');A._held={p:A.obj,d:S.day};kpWon(N,A);A.obj=null}
  if(A._held&&(S.day-A._held.d>=20||!friendly(tag,A._held.p)))A._held=null;/* 剛攻下的目標保護 20 天(丟了就結束) */
  // 目標已不屬於交戰國(對方投降、改由第三國控制等):清除,不留下看似還在執行的舊目標
  if(A.obj!=null&&!atWar(tag,S.prov[A.obj].c)){if(tag===S.player)ordFail(`${A.n}的進攻目標${pname(A.obj)}已不屬於交戰國(現由${nm(S.prov[A.obj].c)}控制),目標已清除,部隊交還自動調度。`,A.obj);A.obj=null}
  // 目標仍是敵方,但換成另一國控制,和集團軍的前線不符(例如前線對英國、目標巴黎被美國佔領):提醒一次,讓玩家決定切換前線或清除目標
  if(A.obj!=null&&A.front&&A.front.tgt&&!A.front.border&&S.prov[A.obj].c!==A.front.tgt){const k=A.obj+':'+S.prov[A.obj].c;if(A._misK!==k){A._misK=k;if(tag===S.player)ordFail(`${A.n}的進攻目標${pname(A.obj)}現在由${nm(S.prov[A.obj].c)}控制,不在本集團軍的對${nm(A.front.tgt)}前線上。請切換前線或清除目標。`,A.obj)}}else A._misK=null;
  if(A.hold||!A.front&&A.obj==null)return;/* 固守:保留編制與將領,不執行前線與進攻計畫 */const us=armyUnits(N,A).filter(u=>!u.sea);if(!us.length)return;
  // 進攻目標 20 天沒有更接近(離目標的省份數沒有減少),而且目標旁已沒有我方省份:清除目標並通知,部隊交還自動調度
  if(A.obj!=null){const hp=bfsHops(tag,[A.obj],y=>y<NL);let dmin=1e9;for(const u of us)if(hp[u.p]>=0&&hp[u.p]<dmin)dmin=hp[u.p];
    /* 增援還在路上(有師正往更接近目標的地方移動 100 公里以上)時不算停滯:剛設目標、部隊從遠處集結的這段時間不會被清除 */const comingN=us.filter(u=>u.path.length&&km(u.path[u.path.length-1],A.obj)<km(u.p,A.obj)-100).length;
    if(A._objK!==A.obj||dmin<A._objB||comingN>=2){if(A._objK!==A.obj||dmin<A._objB)A._objB=dmin;A._objK=A.obj;A._objD=S.day}
    else if(S.day-A._objD>=20&&!NB[A.obj].some(q=>q<NL&&friendly(tag,q))){/* 玩家的目標不清除,只提醒一次(換目標或有進展後重新計算);電腦照舊 */if(tag===S.player&&dmin<1e9&&window.CAPT!=='oldobj'){if(A._objW!==A.obj+'|'+A._objD){A._objW=A.obj+'|'+A._objD;const x=armyNext(N,A);
      ordFail(`${A.n}已經 20 天沒有更接近進攻目標${pname(A.obj)}(中間還隔著 ${dmin-1} 個省份)。目標保留,集團軍會繼續找機會推進${x&&x.p!==A.obj?`,下一步是${pname(x.p)}`:''};打不動的原因寫在集團軍卡片上。`,A.obj,'stall')}}else{if(tag===S.player){/* 建議的下一步:部隊隔壁的敵方省份裡,離原目標最近的(同樣近時選守軍少的) */let nx=-1,nb=1e9;for(const u of us)for(const q of NB[u.p])if(q<NL&&q!==A.obj&&hp[q]>=0&&atWar(tag,S.prov[q].c)){const v=hp[q]*1000+hostileUnits(tag,q).length;if(v<nb){nb=v;nx=q}}
      ordFail(`${A.n}的進攻目標${pname(A.obj)}已 20 天沒有更接近(目標深在敵後,中間隔著 ${dmin} 個省份),目標已清除,部隊交還自動調度。${nx>=0?`要往那裡推進,可以先以相鄰的${pname(nx)}為目標。`:''}`,A.obj,'stall')}A.obj=null;A._objK=null}}}
  // 玩家手動下令的師(u.man):集團軍不再調動,直到玩家按「交還集團軍」(手動進攻另有「進攻結束後自動交還」的選項)。原本集團軍的前線或目標一換就會收回,自動防禦每次重新分配都會把師拉走
  // 久攻不下:同一省連續失敗 3 次(中間沒有攻下),停止自動進攻這一省;是進攻目標本身就取消目標,部隊轉為防守。玩家重新設定目標會重置
  A._fail=A._fail||{};A._give=A._give||{};
  const failed=(e,r)=>{A._fail[e]=(A._fail[e]||0)+1;if(A._fail[e]<3||A._give[e]!=null)return;A._give[e]=S.day;
    const isObj=A.obj===e;if(isObj){A.obj=null;A._objK=null}
    if(tag===S.player)log(`${A.n}已經連續 ${A._fail[e]} 次攻不下${pname(e)}(最後戰力比 ${r.toFixed(2)}),${isObj?'已取消這個進攻目標,部隊轉為防守':'之後不再自動進攻這一省,改找其他方向'}。要再打的話,請重新設定進攻目標。`,'warn')};
  for(const k in A._fail)if(friendly(tag,+k)||!atWar(tag,S.prov[+k].c)){delete A._fail[k];delete A._give[k]}/* 攻下或不再交戰:重新計算 */
  // 攻勢受挫:集團軍自己發動(非手動)的進攻,戰力比低於 0.35、或打滿 20 天仍低於 0.7 就停止(見 battleStalled),免得把組織度耗光才退下來;20 天內不再打同一省
  {const br={},bs={};for(const b of S.battles||[])if(b.at===tag){br[b.E]=b.r;bs[b.E]=battleStalled(b)}const hit=new Set();
    for(const u of us)if(u.att!=null&&!u.man&&bs[u.att]){hit.add(u.att);u.att=null;u.path=[]}
    A._stop=A._stop||{};A._stopR=A._stopR||{};for(const e of hit){A._stop[e]=S.day;A._stopR[e]=+br[e].toFixed(2);failed(e,br[e]);if(tag===S.player&&A._give[e]!==S.day)log(`${A.n}在${pname(e)}的進攻受挫(戰力比 ${br[e].toFixed(2)}${br[e]>=STOP_R?`,已打了 ${STOP_LONG_D} 天以上仍低於 ${STOP_LONG_R}`:''}),已停止進攻、原地休整;20 天內不再進攻這個省份。`,'warn')}}
  // 進攻結束卻沒有攻下(部隊組織度耗盡退出、被擊退):20 天內不再打同一省,免得休整完又用同樣的兵力重打
  {A._atk=A._atk||{};const br={};for(const b of S.battles||[])if(b.at===tag)br[b.E]=b.r;
    for(const k of Object.keys(A._atk)){const e=+k;if(br[e]!=null)A._atk[k].r=br[e];if(friendly(tag,e)||!atWar(tag,S.prov[e].c)){delete A._atk[k];continue}
      if(us.some(u=>u.att===e||u.path[0]===e))continue;const r=A._atk[k].r;delete A._atk[k];
      /* 守軍打退了,但裡面還有沒和我國交戰的盟友駐軍:進不去,不算進攻失敗,也不用休整 */if(r!=null&&window.CAPT!=='oldgst'&&guestBlock(tag,e)&&!hostileUnits(tag,e).length){A._gst=A._gst||{};if(tag===S.player&&!(S.day-A._gst[e]<20))log(`${A.n}打退了${pname(e)}的守軍,但是進不去。${enterWhy(tag,e)}`,'warn','mil');A._gst[e]=S.day;continue}
      if(r==null)continue;/* 還沒開打就取消(例如目標換了):不算受挫 */
      A._stop=A._stop||{};A._stopR=A._stopR||{};A._stop[e]=S.day;A._stopR[e]=+r.toFixed(2);failed(e,r);if(tag===S.player&&A._give[e]!==S.day)log(`${A.n}對${pname(e)}的進攻沒有攻下(最後戰力比 ${r.toFixed(2)}),部隊已退出休整;20 天內不再進攻這個省份。`,'warn')}}
  let F=planFront(N,A);
  /* 指定的敵國在這塊陸地上已經沒有前線,但還走得到別的交戰國:轉過去,不停在原地(CAPT=oldfrsw 關閉) */if(!F.length&&tag===S.player&&A._hadF&&A.obj==null&&!A.hold&&A.front&&A.front.tgt&&!A.front.border&&window.CAPT!=='oldfrsw'){const t0=A.front.tgt,f0=A.front;A.front={tgt:null};F=planFront(N,A);if(F.length){const c={};for(const i of F)for(const q of NB[i])if(q<NL&&atWar(tag,S.prov[q].c))c[S.prov[q].c]=(c[S.prov[q].c]||0)+1;const t1=Object.keys(c).sort((a,b)=>c[b]-c[a]||(a<b?-1:1))[0];A.front={tgt:t1};F=planFront(N,A);log(`${A.n}對${nm(t0)}的前線已經結束,轉往對${nm(t1)}的前線。要去別的地方,請在陸軍頁重新指派。`,'warn')}else A.front=f0}
  /* 前線消失(例如盟國投降、部隊被撤回本土):提醒玩家一次,不要讓集團軍無聲無息地停在原地 */if(!F.length){/* 自動防禦分配的和平邊境,部隊移動後隔著海走不到:改當預備隊,不發警告(0.58.2) */if(A.front&&A.front.border&&!A.manFront&&N.autoDef){A.front=null;A.reserve=true;A._hadF=false;return}if(tag===S.player&&A._hadF&&A.front){A._hadF=false;const far=armyFar(N,A);log(`${A.n}${far?`在${far},那邊的陸地上已經沒有走得到的敵人;${A.front.tgt?'對'+nm(A.front.tgt)+'的':''}前線要渡海才到得了`:`的${A.front.tgt?'對'+nm(A.front.tgt):''}前線已經沒有能走到的地方(可能是盟國投降、部隊被撤回本土)`},${us.length} 個師在原地待命。請重新指派前線、設定登陸,或交給自動防禦。`,'warn')}return}A._hadF=true;
  const tgt=A.front&&A.front.tgt;const bd=A.front&&A.front.border;const isEn=c=>bd?c===tgt:atWar(tag,c)&&(!tgt||c===tgt);
  {const ref=A.obj!=null?A.obj:A._held?A._held.p:null;/* 剛攻下的目標:20 天內兵力照樣集中在那一段前線,不馬上攤回整條前線 */if(ref!=null){F.sort((a,b)=>km(a,ref)-km(b,ref));/* 有進攻目標:兵力集中在目標方向的一段前線(離目標比最近的前線省份多 300 公里以內,至少 3 省),其他段落交給其他集團軍;原本取最近的 1/4 師數個省份,整條長前線時會散到近千公里外 */const k0=km(F[0],ref)+(window.CAPT==='oldplan'?300:200);F=F.filter((p,i)=>i<3||km(p,ref)<=k0)}}
  const idle=u=>!u.path.length&&u.att==null;
  // 分配:按威脅分配到前線省份
  // 威脅取約一週的平均(指數平滑),避免敵軍短暫調動就讓部隊來回跑
  // 有進攻目標時集中兵力:先選出這次要打的敵方省份(離目標最近、20 天內沒受挫),它旁邊的我方省份分配 3 倍兵力,不再平均分散
  /* 只打「朝目標方向」的省份:離目標不比我方最接近目標的前線省份遠。目標本身剛受挫在休整時,不會改打反方向的省份(例如目標馬賽卻去打杜林) */
  let foc=null;if(A.obj!=null){let e0=-1,d0=1e9;const base=Math.min(...F.map(p=>km(p,A.obj)))+50;for(const p of F)for(const q of NB[p]){if(q>=NL||!isEn(S.prov[q].c)||(A._stop&&A._stop[q]!=null&&S.day-A._stop[q]<20)||A._give[q]!=null)continue;const d=km(q,A.obj);if(d>base)continue;if(d<d0){d0=d;e0=q}}
    if(e0>=0)foc=new Set(F.filter(p=>NB[p].includes(e0)))}
  Object.defineProperty(A,'_focP',{value:foc?[...foc]:null,writable:true,configurable:true,enumerable:false});/* 精銳輪換用(plansTick) */
  const sm=A.thr||(A.thr={});const thr={};let tt=0;for(const p of F){let t=1;for(const q of NB[p])if(q<NL&&isEn(S.prov[q].c))t+=(bd?foreignPowerAt(tgt,q):enemyPowerAt(tag,q))/12;
    t=sm[p]==null?t:sm[p]*.85+t*.15;sm[p]=t;thr[p]=foc&&foc.has(p)?t*3:t;tt+=thr[p]}
  for(const k in sm)if(!F.includes(+k))delete sm[k];
  const have={};for(const p of F)have[p]=0;for(const u of us){const d=u.path.length?u.path[u.path.length-1]:u.p;if(d in have)have[d]++}
  const want={};for(const p of F)want[p]=us.length*thr[p]/tt;
  /* 有進攻目標:要打的省份旁邊至少分到全軍 60%(原本只是威脅 ×3,前線一長,旁邊只剩 1/3 兵力,戰力比一直不夠、整個月都不進攻) */if(foc&&window.CAPT!=='oldplan'){let fs=0,os=0;for(const p of F)if(foc.has(p))fs+=want[p];else os+=want[p];const tg=us.length*.6;if(fs>0&&fs<tg&&os>0){const kf=tg/fs,ko=(us.length-tg)/os;for(const p of F)want[p]*=foc.has(p)?kf:ko}}
  // 測試版:每省不超過補給上限(扣掉其他集團軍與盟軍已在或正前往該省的師),多出來的分到其他省份
  if(S.exp){const oth={};for(const p of F)oth[p]=0;for(const u of S.units){if(u.sea||u.army===A.id&&u.tag===tag)continue;if(u.tag!==tag&&!withus(tag,u.tag))continue;if(u.tag!==tag&&(u.str<.3||u.org<.2))continue;/* 盟軍殘兵(兵力 30% 或組織度 20% 以下)不算佔位,免得要塞被殘兵佔住、我軍不進去 */const d=u.path.length?u.path[u.path.length-1]:u.p;if(d in oth)oth[d]++}
    /* 和電腦相同的規則:只剩 1 個友軍鄰省的前線省份(包圍圈快合攏)只留約一個戰場寬度,完全被包圍的不再送兵 */
    const enN=p=>NB[p].some(q=>q<NL&&(atWar(tag,S.prov[q].c)||hostileAt(tag,q)))/* 旁邊有交戰中的敵方:只有一條通道但旁邊沒有敵人(和平時期、鄰國中立)不算瓶頸 */,fnb=p=>NB[p].filter(q=>q<NL&&friendly(tag,q)&&!hostileAt(tag,q)).length,keepN=p=>Math.max(2,Math.round((WIDTH[PT[p]]||8)*.8));
    /* 海上灘頭(和電腦相同):別國領土上的沿海據點(登陸場),有港口、有補給、我方或盟友有水面艦隊時不算口袋或瓶頸;在本國或盟國原有領土上被包圍照一般口袋處理。CAPT=oldbh 恢復 */const navyS=S.exp&&window.CAPT!=='oldbh'&&S.fleets.some(f=>(f.tag===tag||allied(tag,f.tag))&&(f.ships.bb+f.ships.cl+f.ships.dd+f.ships.cv)>0);const fnbB=p=>{const n=fnb(p);return n<=1&&navyS&&P[p].s.length>0&&!(P[p].tag===tag||allied(tag,P[p].tag))&&S.sup&&S.sup[tag]&&S.sup[tag][p]>0?99:n};
    /* 有被包圍危險的省份(和警告同一個判斷)也只留約一個戰場寬度 */if(window.CAPT!=='nopull'){A._risk={};A._riskD=A._riskD||{};for(const p of F){const n=fnb(p);if(n>=2){const R=encRisk(tag,p);if(R&&R.risky)A._riskD[p]=S.day}if(A._riskD[p]!=null&&S.day-A._riskD[p]<20)A._risk[p]=1}for(const k in A._riskD)if(S.day-A._riskD[k]>=20)delete A._riskD[k]}/* 危險判斷會隨守軍多寡變動:標記後 20 天內維持,避免撤了又送回來 */
    /* 突出部不撤兵:有進攻目標時,正在往目標進攻的方向(下一個要打的省份旁邊)只有完全被包圍才限制,「有危險」或只剩一條通道都照常集中兵力;包圍警告照樣提醒玩家 */const AX=new Set([...(A.obj!=null&&foc?foc:[]),...(A._held?[A._held.p]:[]),...F.filter(p=>justTook(tag,p))]);
    const cp=p=>{const n=fnbB(p);return Math.max(0,Math.min(provCap(p)-oth[p],n===0?0:!(AX&&AX.has(p))&&(n===1&&enN(p)||A._risk&&A._risk[p])?keepN(p):1e9))};for(let it=0;it<4;it++){let ex=0,tw=0;for(const p of F){const c=cp(p);if(want[p]>c){ex+=want[p]-c;want[p]=c}else tw+=thr[p]}if(ex<.5||tw<=0)break;for(const p of F)if(want[p]<cp(p))want[p]+=ex*thr[p]/tw}}
  let moved=0;const Fs=new Set(F);
  /* 撤出與突圍(和電腦相同的規則):瓶頸或有被包圍危險的省份,超過約一個戰場寬度的師撤出;完全被包圍的省份往己方主力方向突圍 */
  if(S.exp&&window.CAPT!=='nopull'){const enN=p=>NB[p].some(q=>q<NL&&(atWar(tag,S.prov[q].c)||hostileAt(tag,q)))/* 旁邊有交戰中的敵方:只有一條通道但旁邊沒有敵人(和平時期、鄰國中立)不算瓶頸 */,fnb=p=>NB[p].filter(q=>q<NL&&friendly(tag,q)&&!hostileAt(tag,q)).length,keepN=p=>Math.max(2,Math.round((WIDTH[PT[p]]||8)*.8));const navyS=S.exp&&window.CAPT!=='oldbh'&&S.fleets.some(f=>(f.tag===tag||allied(tag,f.tag))&&(f.ships.bb+f.ships.cl+f.ships.dd+f.ships.cv)>0);const fnbB=p=>{const n=fnb(p);return n<=1&&navyS&&P[p].s.length>0&&!(P[p].tag===tag||allied(tag,P[p].tag))&&S.sup&&S.sup[tag]&&S.sup[tag][p]>0?99:n};/* 海上灘頭不算口袋或瓶頸(同上) */
    const free=u=>idle(u)&&!u.man&&!u.gar&&acFree(tag,u);A._pullL=A._pullL||{};const say=(p,t)=>{if(tag!==S.player||S.day-(A._pullL[p]??-99)<10)return;A._pullL[p]=S.day;log(t,'warn')};
    const AX2=new Set([...(A.obj!=null&&foc?foc:[]),...(A._held?[A._held.p]:[]),...F.filter(p=>justTook(tag,p))]);const pocket=F.filter(p=>fnbB(p)===0),bad=F.filter(p=>{if(AX2&&AX2.has(p))return false;const n=fnbB(p);return n===1&&enN(p)||(n>=2&&A._risk&&A._risk[p])});
    for(const p of bad){/* 已經下令撤走的不算留守:原本同一省有好幾個集團軍時,各自用還沒走的總數計算,會一起撤光 */const all=(S.at[p]||[]).filter(u=>u.tag===tag&&!u.sea&&!(u.path.length&&u.att==null&&u.evD!=null&&u.evD===u.path[u.path.length-1]&&u.evD!==p));let out=all.length-keepN(p);if(out<=0)continue;
      const mine=all.filter(u=>u.army===A.id&&free(u)).sort((a,b)=>a.org*a.str-b.org*b.str);if(!mine.length)continue;
      const exits=NB[p].filter(q=>q<NL&&friendly(tag,q)&&!hostileAt(tag,q));if(!exits.length)continue;
      /* 撤往的省份要安全:友軍鄰省 2 個以上、敵方鄰省不到一半、最近 20 天沒被判定危險(否則兩個危險省份之間來回撤) */
      const eN=q=>NB[q].filter(x=>x<NL&&atWar(tag,S.prov[x].c)).length,safe=q=>{const l=NB[q].filter(x=>x<NL).length;return fnb(q)>=2&&eN(q)<l*.5&&!(A._riskD&&A._riskD[q]!=null)&&!(N._pk&&N._pk[q]!=null&&S.day-N._pk[q]<20)};
      const PD=window.CAPT==='oldplan'?1e9:300;/* 只撤到附近(300 公里內):原本會從利摩日撤到薩爾布呂肯、從克萊蒙費朗撤到米蘭,攻勢兵力被拉到大半個戰場外 */let dest=-1,bs=-1e9;for(const q of F){if(q===p||pocket.includes(q)||bad.includes(q)||want[q]-have[q]<1||!safe(q)||km(p,q)>PD)continue;const sc=(want[q]-have[q])-km(p,q)/400;if(sc>bs){bs=sc;dest=q}}
      if(dest<0){/* 前線沒有安全的空位:往後方走,到離敵軍至少 2 步、最近的友軍省份 */const dE=bfsHops(tag,(()=>{const a=[];for(let i=0;i<NL;i++)if(atWar(tag,S.prov[i].c))a.push(i);return a})(),()=>true);const dP=bfsHops(tag,[p],y=>friendly(tag,y)&&!hostileAt(tag,y));
        const cp0=N.capital,kc=cp0!=null?km(p,cp0):1e9;let bd=1e9;for(let i=0;i<NL;i++){if(dP[i]<=0||dE[i]<2||!friendly(tag,i)||fnb(i)<2)continue;if(cp0!=null&&km(i,cp0)>kc+200)continue;if(km(p,i)>PD+100)continue;/* 往首都(大後方)方向撤,不撤進半島、死巷 */const sc=dP[i]*3-Math.min(dE[i],4);if(sc<bd){bd=sc;dest=i}}}
      if(dest<0)continue;
      let n=0;for(const u of mine){if(out<=0)break;const path=findPath(tag,u.p,dest,u.type,true);if(!path||!path.length)continue;u.path=path;u.rd=null;u.reT=S.day;u.evD=dest;mvNote(u,'pull',A.n+'有被包圍的危險');have[p]--;if(dest in have)have[dest]++;out--;n++;moved++}
      if(n&&tag===S.player&&!(S.day-(A._pullL[p]??-99)<10)){A._pullL[p]=S.day;/* 同一天同一省各集團軍的撤出合併成一則(plansTick 最後一起寫) */const B=(window._pullBuf=window._pullBuf||{})[p]=window._pullBuf[p]||{n:0,left:0,ar:[],dest:new Set(),one:exits.length===1};B.n+=n;B.left=Math.max(0,all.length-n);/* all 已經扣掉其他集團軍撤走的師 */B.ar.push(`${A.n} ${n}`);B.dest.add(pname(dest))}}
    if(pocket.length){const main=F.filter(p=>!pocket.includes(p)&&!bad.includes(p));const dM=main.length?bfsHops(tag,main,()=>true):null;
      for(const p of pocket){const here=(S.at[p]||[]).filter(u=>u.tag===tag&&u.army===A.id&&free(u)&&u.org>.3);{/* 突圍也留下城市的最低守軍 */const k=acMin(tag,p);if(k){const st=acStay(tag,p);here.sort((a,b)=>b.org*b.str-a.org*a.str);here.length=Math.max(0,Math.min(here.length,st-k))}}if(!here.length)continue;
        const ex=NB[p].filter(q=>q<NL&&atWar(tag,S.prov[q].c)&&canStrike(tag,p,q));if(!ex.length)continue;
        const q=brkPick(tag,p,ex,dM);if(q===-2){say(p,`${A.n}:${pname(p)}已被包圍,突圍也接不上己方或盟友的土地,部隊留下來固守。`);continue}if(q<0){say(p,`${A.n}:${pname(p)}已被包圍,四周的敵方省份都離己方防線更遠,不往敵後突圍,部隊原地固守。`);continue}
        const{ap,dp}=brkOdds(tag,q,here);
        if(ap>dp*.8){for(const u of here){u.path=[q];u.rd=null;mvNote(u,'bo',A.n)}/* 每次突圍都通知,不受「同一省 10 天只說一次」限制(原本剛說過原地固守,之後改成突圍就沒有訊息) */if(dp>0)predNote(tag,q,ap/dp,'brk');if(tag===S.player)log(`${A.n}:${pname(p)}已被包圍,${here.length} 個師自動向${pname(q)}突圍${dp>0?`(估計戰力比 ${(ap/dp).toFixed(2)};突圍不看集團軍的進攻門檻)`:'(那裡目前沒有守軍)'}。`,'warn','mil')}
        else if(tag===S.player){/* 原地固守:同一省 90 天只說一次(原本每 10 天重複,例如摩加迪休的 1 個師講了兩個月) */A._holdL=A._holdL||{};if(!(S.day-(A._holdL[p]??-999)<90)){A._holdL[p]=S.day;say(p,`${A.n}:${pname(p)}已被包圍,突圍勝算不足(估計戰力比 ${(ap/Math.max(1,dp)).toFixed(2)}),部隊原地固守。`)}}}}}
  /* 正在前往前線的師,目的地已被敵軍奪回:改派到現在的前線(原本會照舊路線走到旁邊直接進攻) */if(window.CAPT!=='oldrdd')for(const u of us){if(u.man||u.att!=null||u.rd!==A.id||!u.path.length||u._rdP!==u.path)continue;const d=u.path[u.path.length-1];if(friendly(tag,d))continue;u.path=[];u.rd=null;if(d in have)have[d]--}
  // 已在前線上的師:原地多出 1 師以上、目的地缺 1 師以上才調動,且調動後 10 天內不再調(不在前線上的師照常補位)
  /* 補前線先派休息夠的師(0.100.1);還很累的(組織度低於 RL_OUT)留在後面恢復,除非要去的那一省沒有我軍。CAPT=oldtire 恢復 */const tire=window.CAPT!=='oldtire',usQ=tire?us.filter(u=>u.org>=RL_IN).concat(us.filter(u=>u.org<RL_IN).sort((a,b)=>b.org-a.org)):us;
  for(const u of usQ){if(u.man||!idle(u)||moved>12||!acFree(tag,u))continue;const on=Fs.has(u.p);if(on&&(have[u.p]<=want[u.p]+1||(u.reT!=null&&S.day-u.reT<10)))continue;
    let best=-1,bs=-1e9;for(const p of F){const sc=(want[p]-have[p])-km(u.p,p)/600;if(sc>bs){bs=sc;best=p}}
    if(best<0||best===u.p||(on&&want[best]-have[best]<1)||(S.exp&&want[best]-have[best]<.5))continue;/* 前線全滿時留在後方當預備隊 */if(tire&&!on&&u.org<RL_OUT&&have[best]>=1)continue;
    const path=findPath(tag,u.p,best,u.type,true);if(path&&path.length){u.path=path;u.rd=A.id;{const ad=A.obj==null&&!A.manFront&&!!A._fBy;mvNote(u,ad?'ad':'fr',A.obj!=null?`${A.n}:目標${pname(A.obj)}`:ad?A._fBy:(A.n+(A.front&&A.front.tgt?':'+nm(A.front.tgt)+(A.front.border?'邊境':'方向'):'')))}Object.defineProperty(u,'_rdP',{value:path,writable:true,configurable:true,enumerable:false});u.reT=S.day;if(on)have[u.p]--;have[best]++;moved++}}
  /* 介面用:前線省份都滿了(補給上限)而留在後方待命的師數 */A._rear=us.filter(u=>idle(u)&&!Fs.has(u.p)).length;
  if(A.obj==null){A._why=null;return}
  // 進攻:選最接近目標的敵方省份,集中所有相鄰的部隊
  const T=new Set();for(const p of F)for(const q of NB[p])if(q<NL&&isEn(S.prov[q].c))T.add(q);
  const used=new Set();
  const keep=armyKeep(N,A);const left={};if(keep)for(const u of us)if(idle(u))left[u.p]=(left[u.p]||0)+1;/* 每個省份至少留守 keep 個師不參加進攻 */
  let launched=false,best=null,ob=null,kpN=0;/* kpN:因為每省留守而沒有參加的師 *//* ob:指定目標自己沒有打的原因(介面用) */const aR=A.atkR||1;/* 進攻門檻:預估戰力比達到這個值才進攻(玩家可設定,預設 1.0) */
  const base2=Math.min(...F.map(p=>km(p,A.obj)))+50;
  for(const e of [...T].filter(e=>!(A._stop&&A._stop[e]!=null&&S.day-A._stop[e]<20)&&A._give[e]==null&&km(e,A.obj)<=base2).sort((a,b)=>km(a,A.obj)-km(b,A.obj)).slice(0,5)){
    const us2=[];for(const q of NB[e]){if(q>=NL||!canStrike(tag,q,e))continue;/* 站在沒有參戰的盟友省份上不能從那裡進攻(和電腦同一條規則),不算進這次進攻 */for(const u of (S.at[q]||[]))if(u.army===A.id&&u.tag===tag&&!u.man&&idle(u)&&!used.has(u)&&u.org>.55&&u.str>.4){if(keep&&(left[q]||0)<=keep){kpN++;continue}us2.push(u);if(keep)left[q]--}}
    if(!us2.length){if(e===A.obj)ob={e,n:0};continue}const D=(S.at[e]||[]).filter(d=>!d.sea&&atWar(tag,d.tag));const cap=(WIDTH[PT[e]]||8)*13;
    // 借兵:前線省份常被其他集團軍的師佔滿補給上限,它們不會參加這次進攻。自己的兵力不夠時,借用相鄰省份裡「沒有進攻目標」的本國集團軍的閒置師
    // (組織度、兵力門檻相同;每個省份至少留 1 個師,或那個集團軍自己設的留守數)
    const lend=[];{const AM={};for(const B of N.armies||[])AM[B.id]=B;
      for(const q of NB[e]){if(q>=NL||!canStrike(tag,q,e))continue;const st=(S.at[q]||[]).filter(u=>u.tag===tag&&!u.sea&&idle(u)&&!used.has(u)&&!us2.includes(u));
        for(const u of st){const B=AM[u.army];if(!B||B===A||B.obj!=null||B.hold||u.man||u.org<=.55||u.str<=.4)continue;const kp=Math.max(1,armyKeep(N,B));
          if(st.filter(x=>!lend.includes(x)).length<=kp)break;lend.push(u)}}}
    // 戰力比也算進:已經在打這一省的我方師,以及這個集團軍裡下一步就抵達旁邊省份的師(組織度足夠),避免援軍陸續到時一個一個不敢打
    const help=S.units.filter(u=>u.tag===tag&&!u.sea&&!us2.includes(u)&&(u.att===e||(u.path.length===1&&u.path[0]===e&&NB[u.p].includes(e)&&canStrike(tag,u.p,e))));/* 還在路上、走到旁邊省份的師不算:它們這一波不會一起進攻,算進去會高估(例如預估 1.05、開打 0.63) */
    // 和實際戰鬥同一套寬度:從幾個方向進攻決定可上場的師數(1 個方向 1 倍、2 個方向 1.5 倍、3 個以上 2 倍);正在走進目標省份的敵軍也算進守方
    const inc=[];for(const q of NB[e])for(const d of S.at[q]||[])if(!d.sea&&atWar(tag,d.tag)&&d.path.length===1&&d.path[0]===e)inc.push(d);
    const odds=xs=>{const all=xs.concat(help);const dirs=Math.max(1,new Set(all.filter(u=>NB[u.p].includes(e)).map(u=>u.p)).size);const wA=Math.round((WIDTH[PT[e]]||8)*flankMult(N.tag,dirs,e))*13;return widthPow(all,e,true,wA)*zoneMod(tag,e,1)*depthEst(all,wA,e)/* 縱深壓力 */};
    /* 旁邊省份沒在進攻、組織度 30% 以上的敵軍也算進守方(只補到戰場寬度):它們一兩天內就能增援,不算會高估(例如預估 0.92、隔天增援到 13 師後只剩 0.37)。和自動收復同一套算法 */const nr=[];for(const q of NB[e]){if(q>=NL)continue;for(const d of S.at[q]||[])if(!d.sea&&atWar(tag,d.tag)&&!inc.includes(d)&&d.att==null&&d.org>.3)nr.push(d)}const DD=D.concat(inc,nr);
    const ds=withDefOrg(DD,etaTo(us2,e),()=>widthPow(DD,e,false,cap));/* 守軍走到時已恢復的組織度 */const dz=ds*zoneMod(S.prov[e].c,e,1);let ap=odds(us2),bor=0;
    if(lend.length&&DD.length&&!(ap>dz*aR)){const ap2=odds(us2.concat(lend));if(ap2>dz*aR){ap=ap2;bor=lend.length;us2.push(...lend);/* 借來的師記下借用的集團軍:戰功算在發動進攻的集團軍(只影響紀錄與顯示) */for(const u of lend)u.lent={a:A.id,e}}}
    if(!DD.length||ap>dz*aR){/* 空省份也要算旁邊會趕來增援的敵軍(否則會出現 1 對 6、勝算 0.30) */for(const u of us2){u.path=[e];u.rd=null;used.add(u);mvNote(u,'at',A.n+(u.lent&&u.lent.a===A.id&&u.army!==A.id?'(借調)':''))}launched=true;
      if(bor&&tag===S.player){A._borL=A._borL||{};if(!(S.day-(A._borL[e]??-99)<10)){A._borL[e]=S.day;log(`${A.n}進攻${pname(e)}:另借用旁邊沒有進攻目標的集團軍 ${bor} 個師一起進攻(戰力比 ${(ap/Math.max(.1,dz)).toFixed(2)});打完會回到原本的集團軍。`)}}A._atk=A._atk||{};if(!A._atk[e])A._atk[e]={d:S.day};if(DD.length)predNote(tag,e,ap/Math.max(.1,dz))}else{if(keep)for(const u of us2)left[u.p]=(left[u.p]||0)+1;const r=ap/Math.max(.1,dz);if(e===A.obj)ob={e,r,thr:aR,n:us2.length,nD:D.length,nr:nr.length+inc.length};if(!best||r>best.r){
      // 介面用:這一省為什麼打不動。我方:相鄰可用、相鄰但組織度或兵力不足、還在路上、留守、超出戰場寬度;敵方:要塞、工事、地形、空中優勢
      const adj=us.filter(u=>NB[u.p].includes(e)&&!u.man&&u.att==null&&!u.path.length);const lo=adj.filter(u=>!(u.org>.55&&u.str>.4)).length;
      const road=us.filter(u=>u.path.length&&u.att==null&&NB[u.path[u.path.length-1]].includes(e)).length;const kept=keep?adj.filter(u=>u.org>.55&&u.str>.4).length-us2.length:0;
      const all=us2.concat(help);const dirs=Math.max(1,new Set(all.filter(u=>NB[u.p].includes(e)).map(u=>u.p)).size);const wA=Math.round((WIDTH[PT[e]]||8)*flankMult(N.tag,dirs,e))*13;
      let w=0,fit=0;for(const u of all.slice().sort((x,y)=>unitPow(y,e,true)-unitPow(x,e,true))){const uw=UT(u).w;if(w&&w+uw>wA)continue;w+=uw;fit++}
      const Ds=D.length?D:inc;const entr=Ds.length?Ds.reduce((a2,d)=>a2+(d.entr||0),0)/Ds.length:0;const am=zoneMod(tag,e,1)/Math.max(.1,zoneMod(S.prov[e].c,e,1));
      best={e,r,thr:aR,n:us2.length,lo,road,kept:Math.max(0,kept),wide:Math.max(0,all.length-fit),dirs,fort:S.prov[e].fort||0,entr,tdef:(TERRAIN[PT[e]]||{}).def||1,tn:(TERRAIN[PT[e]]||{}).n||'',air:am,nD:D.length,nr:nr.length+inc.length}}}}
  /* 介面用:這次沒有發動進攻的原因(勝算最高的目標、戰力比、可用師數) */A._why=launched||us.some(u=>u.att!=null)?null:{best,d:S.day,n:us.length,obj:ob,kept:kpN,keep};
  // 僵局提醒:連續 60 天都在等待、沒有發動進攻時通知一次(之後每 120 天提醒一次)
  /* 換了進攻目標或前線:等待天數重新計算(原本只有發動進攻才歸零,換目標後還顯示舊目標的等待天數) */{const wk=A.obj+'|'+(A.front?A.front.tgt:'');if(A._wk!==wk){A._wk=wk;A._w0=null;A._wN=null;A._wK=null}}
  if(!A._why){A._w0=null;A._wN=null;A._wK=null}else{if(A._w0==null)A._w0=S.day;const wd=S.day-A._w0;
    if(tag===S.player&&wd>=60&&(A._wN==null||S.day-A._wN>=120)){A._wN=S.day;const b=best;
      /* 最有把握的目標和最大的不利因素都沒變:不再重複跳日誌,天數看集團軍卡片 */const h0=b&&b.e!=null?atkHandicap(tag,b.e):null,wK=(b&&b.e!=null?b.e:'')+'|'+(h0?h0[0]:'');const same=A._wK===wK;A._wK=wK;if(!same)log(`${A.n}已經 ${wd} 天沒有發動進攻${b&&b.e!=null?`:最有把握的是${pname(b.e)},戰力比 ${b.r.toFixed(2)}(需要 ${aR.toFixed(1)} 以上,${aR/Math.max(.05,b.r)>=2?`戰力要提高到現在的約 ${(aR/Math.max(.05,b.r)).toFixed(1)} 倍`:`還差約 ${Math.max(1,Math.round((aR/Math.max(.05,b.r)-1)*100))}% 的戰力`}${(()=>{const h=atkHandicap(tag,b.e);return h?`;最大的不利因素是${h[0]}`:''})()})`:''}。集團軍卡片上列有缺什麼和建議;也可以換一個較弱的目標,或補裝甲、火砲、空軍支援${b&&b.e!=null&&aR>.8&&b.r>=.8?`;願意冒險的話,把集團軍卡片下方的「進攻門檻」調到 0.8 就會發動(戰力較弱硬攻,傷亡會比較大)`:aR>.8?'。集團軍卡片下方的「進攻門檻」可以調整多有把握才進攻':''}。`,'warn','mil')}}}
// 下令時的預估戰力比:戰報用來和開打時、結束時的實際值對照,查估算誤差
function predNote(tag,E,r,src){S.pred=S.pred||{};S.pred[tag+'|'+E]={r:+r.toFixed(2),d:S.day,nD:(S.at[E]||[]).filter(u=>!u.sea&&atWar(tag,u.tag)).length};atkLogPred(tag,E,r,src||'army')}
function foreignPowerAt(t,p){let s=0;for(const u of S.at[p]||[])if(!u.sea&&u.tag===t)s+=unitPow(u,p,true);return s}
// 下令前的勝算預估:和 battles() 同一套算法(戰場寬度、多方向加成、空優),但不改變任何狀態。
// 已經在進攻同一省份的我方與盟軍師團也算進去;還在路上的師團假設抵達時狀態不變
function attackPreview(tag,us,E){const land=us.filter(u=>!u.sea&&u.tag===tag);if(!land.length||E>=NL)return null;
  const D=(S.at[E]||[]).filter(d=>!d.sea&&atWar(tag,d.tag));if(!D.length)return null;
  const ex=S.units.filter(u=>(u.att===E||u.path.includes(E))&&!u.sea&&!land.includes(u)&&(u.tag===tag||withus(tag,u.tag)));const A=land.concat(ex);
  const near=land.filter(u=>NB[u.p].includes(E)).length;
  const dirs=Math.max(1,new Set(A.filter(u=>NB[u.p].includes(E)).map(u=>u.p)).size);
  const wd=WIDTH[PT[E]]||8;const wA=Math.round(wd*flankMult(tag,dirs,E)),wD=wd;
  const fit=(arr,cap)=>{const r=[];let used=0;for(const x of arr){const w=UT(x[0]).w;if(r.length&&used+w>cap)continue;r.push(x);used+=w}return r};
  const pa=fit(A.map(a=>[a,unitPow(a,E,true)]).sort((x,y)=>y[1]-x[1]),wA*13),pd=fit(D.map(d=>[d,unitPow(d,E,false)]).sort((x,y)=>y[1]-x[1]),wD*13);
  let ap=0,dp=0;for(const x of pa)ap+=x[1];for(const x of pd)dp+=x[1];ap*=zoneMod(tag,E,1);dp*=zoneMod(D[0].tag,E,1);
  // 只算現在就在相鄰省份的師(立刻開打的情況;其餘部隊要走過去,會陸續加入,而且行軍會消耗組織度)
  let rNow=null;{const An=A.filter(u=>NB[u.p].includes(E));if(An.length&&An.length<A.length){const pn=fit(An.map(a=>[a,unitPow(a,E,true)]).sort((x,y)=>y[1]-x[1]),wA*13);let a2=0;for(const x of pn)a2+=x[1];rNow=a2*zoneMod(tag,E,1)/Math.max(.1,dp)}}
  // 附近可能來增援的敵軍(敵方控制、和目標相鄰的省份裡的師)
  let reinf=0;for(const q of NB[E])if(q<NL&&atWar(tag,S.prov[q].c))for(const d of S.at[q]||[])if(!d.sea&&atWar(tag,d.tag))reinf++;
  const T=TERRAIN[PT[E]]||{};const entr=D.reduce((a,d)=>a+(d.entr||0),0)/D.length;
  /* 和自動收復同一套算法,算進旁邊可以增援的敵軍(只補到戰場寬度)的戰力比 */let r2=null;if(reinf&&typeof retakeOdds==='function'){const o0=retakeOdds(tag,E,A),o1=retakeOdds(tag,E,A,{near:true});if(o1.dp>0)r2=ap/Math.max(.1,dp)*o0.dp/o1.dp}
  return {r:ap/Math.max(.1,dp),r2,nA:pa.length,nAll:A.length,nD:pd.length,nDall:D.length,fort:S.prov[E].fort||0,near,far:land.length-near,dirs,ex:ex.length,rNow,reinf,tn:T.n,tdef:T.def||1,tarm:T.arm||1,entr}}
function previewTxt(v){if(!v)return '';const r=v.r;const verdict=r>=1.5?'有利':r>=1?'略有利':r>=.6?'不利':r>=.35?'很可能失敗':'幾乎不可能成功';
  const L=[`預估戰力比 ${r.toFixed(2)}(${verdict})`];
  L.push(`可上場 ${v.nA} / ${v.nAll} 師${v.nAll>v.nA?'(超出戰場寬度的師團當預備,不會一起上場)':''};守軍 ${v.nDall} 師${v.nDall>v.nD?`(上場 ${v.nD})`:''}`);
  if(v.far)L.push(`其中 ${v.far} 師還不在相鄰省份,要先走過去,會陸續加入`);
  if(v.ex)L.push(`已計入正在進攻或前往這裡的另外 ${v.ex} 師(假設同時抵達)`);
  if(v.dirs>1)L.push(`從 ${v.dirs} 個方向進攻,寬度加大`);
  if(v.rNow!=null)L.push(`只算現在相鄰的師立刻開打:戰力比 ${v.rNow.toFixed(2)}(其餘部隊陸續抵達,行軍會消耗組織度)`);
  if(v.fort)L.push(`目標有要塞 ${v.fort} 級,守軍防禦 +${v.fort*22}%,守軍組織度損失 −${Math.round(v.fort*FORT_ORG*100)}%(碉堡保護,比較難耗垮)`);
  if(v.tdef!==1||v.tarm!==1)L.push(`地形:${v.tn}${v.tdef!==1?`,守方防禦 ×${v.tdef}`:''}${v.tarm!==1?`,裝甲攻擊 ×${v.tarm}`:''}(已算進戰力比)`);
  if(v.entr>.2)L.push(`守軍已構築工事,防禦約 +${Math.round(v.entr*25)}%(已算進戰力比)`);
  if(v.nDall>v.nD)L.push(`守方有 ${v.nDall-v.nD} 師預備隊,會輪替上場`);
  if(v.reinf)L.push(`附近還有 ${v.reinf} 個敵軍師,開打後可能增援(未算進上面的戰力比${v.r2!=null?`;算進去約 ${v.r2.toFixed(2)}${v.r2<1?',偏低':''}`:''})`);
  if(r<.6)L.push('建議:集中更多部隊、從多個方向進攻,或先取得制空權');
  return L.join('\n')}
function widthPow(us,e,att,cap){const l=us.map(u=>[u,unitPow(u,e,att)]).sort((x,y)=>y[1]-x[1]);let w=0,s=0;for(const[u,v]of l){const uw=UT(u).w;if(w&&w+uw>cap)continue;w+=uw;s+=v}return s}
/* 精銳輪換(只用在玩家的集團軍):有進攻目標的集團軍,要進攻的那段前線被補給上限擋住、自己的師只能在後方待命時,
   把那段前線上我國其他集團軍裡比較弱的師(每寬度的攻擊力低 25% 以上、沒在作戰、10 天內沒調動過)和待命的強師對調:強師上前線,弱師退到旁邊的後方省份。
   例如第9集團軍(重步兵與傘兵)在羅馬待命三個月,前線位置全被第2集團軍的普通步兵佔著。CAPT=noswap 不用 */
function eliteSwap(N){if(!S.exp||window.CAPT==='noswap')return;const tag=N.tag;let sw=0;const done=[];
  for(const A of N.armies||[]){if(A.obj==null||A.hold||!A._focP||!A._focP.length||!(A._rear>0))continue;const E=A.obj;const q=u=>unitPow(u,E,true)/Math.max(1,UT(u).w||1);
    const free=u=>!u.sea&&!u.man&&!u.gar&&u.hg==null&&u.og==null&&!u.path.length&&u.att==null&&u.org>.5&&u.str>.6;
    const rear=armyUnits(N,A).filter(u=>free(u)&&!A._focP.includes(u.p)).map(u=>[u,q(u)]).sort((a,b)=>b[1]-a[1]);if(!rear.length)continue;let n=0;
    for(const p of A._focP){const occ=(S.at[p]||[]).filter(u=>!u.sea&&(u.tag===tag||withus(tag,u.tag))).length+S.units.filter(u=>u.tag===tag&&!u.sea&&u.path.length&&u.path[u.path.length-1]===p).length;if(occ<provCap(p))continue;
      const weak=(S.at[p]||[]).filter(u=>u.tag===tag&&u.army!==A.id&&free(u)&&(u.reT==null||S.day-u.reT>=10)).map(u=>[u,q(u)]).sort((a,b)=>a[1]-b[1]);
      while(rear.length&&weak.length&&sw<8){const [e,qe]=rear[0],[o,qo]=weak[0];if(qe<qo*1.25)break;
        const back=NB[p].filter(x=>x<NL&&friendly(tag,x)&&!hostileAt(tag,x)&&!NB[x].some(y=>y<NL&&atWar(tag,S.prov[y].c))&&(S.at[x]||[]).filter(u=>!u.sea).length<provCap(x)).sort((a,b)=>km(a,e.p)-km(b,e.p))[0];const dO=back!=null?back:e.p;
        const pe=findPath(tag,e.p,p,e.type,true),po=findPath(tag,o.p,dO,o.type,true);rear.shift();weak.shift();if(!pe||!pe.length||!po||!po.length)continue;
        const oA=(N.armies||[]).find(B=>B.id===o.army);e.path=pe;e.rd=null;e.reT=S.day;mvNote(e,'sw',`${A.n}:換下${oA?oA.n:''}較弱的師,上${pname(p)}`);o.path=po;o.rd=null;o.reT=S.day;mvNote(o,'sw',`讓位給${A.n}的${UT(e).n||'師'}`);sw++;n++}}
    if(n)done.push(`${A.n} ${n} 個師`)}
  if(done.length&&tag===S.player)logAgg('swap','','mil',X=>{for(const d of done)aggAdd(X,d.replace(/ \d+ 個師$/,''),+d.match(/(\d+) 個師$/)[1])},X=>`本月精銳輪換:${aggList(X,' 個師')}換到進攻目標前的前線(前線補給上限已滿,和其他集團軍較弱的師對調)。`)}
function plansTick(N){window._pullBuf={};spoTick(N);
  /* 對手已投降或不再交戰的前線(不是邊境布防):清掉,不要讓卡片一直寫「對南斯拉夫前線」;持續自動防禦開著時交給它重新分配 */
  for(const A of N.armies||[]){const t=A.front&&A.front.tgt;if(!t||A.front.border||atWar(N.tag,t))continue;const X=N_(t);const why=!X||!X.alive||X.capSI?(X&&X.anx&&!X.alive?'已併入'+nm(X.anx):'已投降'):'已不再交戰';A.front=null;A.manFront=false;if(N.tag===S.player)log(`${A.n}的對${nm(t)}前線已結束(${nm(t)}${why})。${N.autoDef?'持續自動防禦會重新分配它的前線。':'請重新指派前線,或交給自動防禦。'}`,'warn','mil');if(N.autoDef)N._adNow=true}
  kpTick(N);cityKeep(N);for(const A of N.armies||[])armyPlanTick(N,A);eliteSwap(N);
  for(const[p,B]of Object.entries(window._pullBuf)){const d=[...B.dest].join('、');const one=(B.ar.length===1?`${B.ar[0].replace(/ \d+$/,'')}:${pname(+p)}有被包圍的危險,撤出 ${B.n} 個師到${d},留 ${B.left} 個師守住${B.one?'通道':'這一省'}。`:`${pname(+p)}有被包圍的危險:${B.ar.length} 個集團軍共撤出 ${B.n} 個師(${B.ar.join('、')})到${d},留 ${B.left} 個師守住${B.one?'通道':'這一省'}。`);/* 每月合併成一行:本月次數與總數,加上最近一次的細節 */logAgg('pull','warn','mil',A=>{A.dv=(A.dv||0)+B.n;A.last=one},A=>A.n>1?`本月因有被包圍的危險自動撤兵 ${A.n} 次,共撤出 ${A.dv} 個師。最近一次:${A.last}`:A.last)}window._pullBuf=null}
