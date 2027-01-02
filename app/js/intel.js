// 間諜與情報、佔領區與抵抗運動
'use strict';
// ---------- 佔領與抵抗 ----------
const OCC_POL={soft:{n:'寬容',d:'抵抗增長 ×0.6,工廠產出 60%;有守軍時抵抗降到 25%(原主國停戰或滅亡後 10%)',g:.6,out:.6},std:{n:'標準',d:'抵抗增長 ×1,工廠產出 80%;有守軍時抵抗降到 40%(原主國停戰或滅亡後 15%)',g:1,out:.8},hard:{n:'高壓',d:'抵抗增長 ×1.6,工廠產出 100%,穩定度 −5%;有守軍時抵抗降到 55%(原主國停戰或滅亡後 25%)',g:1.6,out:1}};
const OCC_SAME={SPA:'NSP',NSP:'SPA',FRA:'VIC',VIC:'FRA'};
function resArr(){if(!S.resist||S.resist.length!==NL)S.resist=new Array(NL).fill(0);return S.resist}
// 外國本土被佔領(含已併吞)的省份
function occupiedForeign(i){const q=S.prov[i],core=P[i].tag;if(!NATION_DEF[core]||core===q.c)return false;if(allied(core,q.c))return false;const C=N_(q.c);if(C&&C.over===core)return false;if(colonial(core,i)&&!alive(core))return false;if(CHN_SET.has(core)&&CHN_SET.has(q.c)||core==='MAN'&&cnHome(q.c,core)&&!(typeof window!=='undefined'&&window.CAPT==='oldne'))return false;if(core==='AUS'&&q.c==='GER')return false;if(OCC_SAME[core]===q.c)return false;return true}
// 只對某些地區有效的佔領政策(國家精神的 occA:{tags,out,res}):萊茵蘭、巴爾幹、以戰養戰
function occArea(C,i,k){if(!C||!C.spirits)return 0;let v=0;for(const s of C.spirits){const D=SPIRITS[s.id];const A=D&&D.occA;if(A&&A.tags.includes(P[i].tag))v+=A[k]||0}return v}
// 戰爭賠償:佔領的外國省份,每省拆走 1/3 工廠(捨去),一半在本國重建,被拆的省份抵抗 +0.3
function occForeignFac(tag){let n=0;for(let i=0;i<NL;i++)if(S.prov[i].c===tag&&occupiedForeign(i))n+=(S.prov[i].civ||0)+(S.prov[i].mil||0);return n}
function warRepar(N){const R=resArr();let got={civ:0,mil:0},prov=0;
  for(let i=0;i<NL;i++){const q=S.prov[i];if(q.c!==N.tag||!occupiedForeign(i))continue;let hit=0;
    for(const k of['civ','mil']){const x=Math.floor((q[k]||0)/3);if(x>0){q[k]-=x;got[k]+=x;hit=1}}if(hit){prov++;R[i]=Math.min(1,R[i]+.3)}}
  const home=[];for(let i=0;i<NL;i++)if(P[i].tag===N.tag&&S.prov[i].c===N.tag)home.push(i);home.sort((a,b)=>(S.prov[b].civ+S.prov[b].mil)-(S.prov[a].civ+S.prov[a].mil));
  let j=0;const put={civ:Math.floor(got.civ/2),mil:Math.floor(got.mil/2)};for(const k of['civ','mil'])for(let n=0;n<put[k]&&home.length;n++){S.prov[home[j%home.length]][k]++;j++}
  if(typeof refreshAll==='function')refreshAll();return{prov,got,put}}
function occMult(i){if(i>=NL||!S.resist)return 1;if(!occupiedForeign(i))return 1;const C=N_(S.prov[i].c);const pol=OCC_POL[(C&&C.occPol)||'std'];return pol.out*(1+(C&&S.exp?mods(C).occOut||0:0)+(C&&S.exp?occArea(C,i,'out'):0))*(1-.7*(S.resist[i]||0))}
function garrisonAt(tag,i){let g=0;for(const u of (S.at[i]||[]))if(u.tag===tag&&!u.sea)g+=u.str;return g}
// 新版:游擊隊切斷補給。抵抗 ≥60%、佔領國(含盟軍)守軍兵力合計不到 0.7 的佔領省份,補給線過不去,省內城市也不能當補給中心(所有國家相同)
// 0.7 = 一個師被游擊隊襲擊時兵力最低降到七成,仍然算守住
const RES_CUT=.6,RES_GAR=.7,OCC_GUARD_R=.5,OCC_GUARD_MAX=.35;
function resGar(i){const c=S.prov[i].c;let g=0;for(const u of (S.at[i]||[]))if(!u.sea&&(u.tag===c||allied(c,u.tag)))g+=u.str;return g}
function resCut(i){return !!(S.exp&&S.resist&&i<NL&&(S.resist[i]||0)>=RES_CUT&&occupiedForeign(i)&&resGar(i)<RES_GAR)}
// 抵抗下降(0.44,所有國家相同):守軍兵力合計夠(1.4;勝利點 10 以上的城市 2.1)時,抵抗每 5 天朝底線降 1 個百分點;低於底線時照原規則上升,到底線為止。
// 底線看佔領政策與原主國是否還在和佔領國作戰;佔領國每失去 10% 勝利點,底線 +5 點,最多 +25。CAPT='oldocc' 恢復舊規則(只升不降)
const RES_FLOOR={soft:[.25,.1],std:[.4,.15],hard:[.55,.25]},RES_DROP=.01,OCC_KEEP_R=.4;
function resOn(){return !!S.exp&&!(typeof window!=='undefined'&&window.CAPT==='oldocc')}
/* 讓抵抗下降需要的守軍兵力:一般 1.4(2 個滿編師),勝利點 10 以上的城市 2.1(3 個滿編師) */
function occNeed(i){return resOn()?RES_GAR*(PV[i]>=10?3:2):RES_GAR}
function resFloor(i){const q=S.prov[i],core=P[i].tag,C=N_(q.c);const f=RES_FLOOR[(C&&C.occPol)||'std']||RES_FLOOR.std;const w=alive(core)&&atWar(core,q.c);return Math.min(1,cpxFloor(core)+f[w?0:1]+Math.min(.25,.5*Math.max(0,(C&&C.vpLost||0)/Math.max(1,C&&C.vpOwn||1))))}
// 需要守備的佔領省份:後方(不接戰線)、抵抗 ≥50%(在 60% 切斷之前先派);抵抗高、勝利點高的優先
/* 隔著海的佔領地、原主國已經不存在(例如義屬東非):守軍一直留著。原本抵抗一降下來就調回本土,之後抵抗再升高,本土的師卻派不過去(所有國家相同;CAPT=oldogs 恢復) */
function occStay(tag,i){return !(typeof window!=='undefined'&&window.CAPT==='oldogs')&&!alive(P[i].tag)&&colonial(tag,i)}
/* 已經有守軍的省份待到抵抗降到 40% 才調走(新規則) */function occGuardList(tag){const R=S.resist||[];const L=[];const held=new Set();if(resOn())for(const u of S.units)if(u.tag===tag&&u.og!=null&&!u.ogk)held.add(u.og);for(let i=0;i<NL;i++){if(S.prov[i].c!==tag||((R[i]||0)<OCC_GUARD_R&&!(held.has(i)&&((R[i]||0)>OCC_KEEP_R+.001||occStay(tag,i))))||!occupiedForeign(i)||hostileAdj(tag,i)||skipDef(tag,i))continue;L.push(i)}return L.sort((a,b)=>(R[b]-R[a])||(PV[b]-PV[a]))}
// 派佔領區守軍(電腦與玩家的自動防禦共用):每省派到兵力合計達 occNeed 以上,優先派兵力低、距離近的步兵師;守軍總數最多 cap 個。回傳新派出的 [師, 省份]
// 守軍標記 u.og = 省份;電腦另外設 u.hg(不參與前線分配),玩家設 u.gar(駐守)
/* 0.97:抵抗降到門檻以下以後,那裡沒有別的我國部隊就先留著(原本馬上解除,守軍走了抵抗又升回來)。所有國家相同;CAPT=oldogk 恢復 */
function ogStay(u,tag){const p=u.og;return resOn()&&!(typeof window!=='undefined'&&window.CAPT==='oldogk')&&u.p===p&&!u.sea&&S.prov[p].c===tag&&occupiedForeign(p)&&!hostileAdj(tag,p)&&!S.units.some(x=>x!==u&&x.tag===tag&&x.p===p&&!x.sea&&!x.path.length&&x.att==null&&x.og!==p)}
function occGuardAssign(tag,pool,cap,player){if(!S.exp)return[];const L=occGuardList(tag);const need=new Set(L);const mark=(u,p)=>{u.og=p;u.ogk=null;if(player){u.gar=p!=null;if(p!=null){gqOld(u);u.army=null}}else u.hg=p};
  const stay={};let n=0;for(const u of S.units){if(u.tag!==tag||u.og==null||u.ogk)continue;/* 留守港口與首都的師由 playerPortGuard、playerCapGuard 管 */if(!need.has(u.og)||S.prov[u.og].c!==tag){if(ogStay(u,tag)&&!stay[u.og]){stay[u.og]=u;n++}else mark(u,null)}else n++}
  /* 抵抗已經降下來、只是先留著的守軍:超過上限,或別的地方更需要時,先從抵抗最低的調走 */{const K=Object.keys(stay).sort((a,b)=>(S.resist[a]||0)-(S.resist[b]||0));let want=0;if(K.length)for(const p of L){let g=0;for(const u of S.units)if(u.tag===tag&&!u.sea&&(u.og===p||u.p===p&&!u.path.length&&u.att==null))g+=u.str;if(g<occNeed(p))want+=Math.ceil((occNeed(p)-g)/.7)}while(K.length&&n+want>cap){mark(stay[K.shift()],null);n--}}
  /* 超過守備上限:從抵抗最低的佔領區開始,把守軍調回(只有電腦;玩家的自動防禦不收回已經派出的師) */if(!player&&typeof guardOn==='function'&&guardOn()&&n>cap)for(let k=L.length-1;k>=0&&n>cap;k--)for(const u of S.units)if(n>cap&&u.tag===tag&&u.og===L[k]&&!u.ogk){mark(u,null);n--}
  const got=[];const used=new Set();
  for(const p of L){if(n>=cap)break;let g=0;for(const u of S.units)if(u.tag===tag&&!u.sea&&(u.og===p||u.p===p&&!u.path.length&&u.att==null))g+=u.str;
    while(g<occNeed(p)&&n<cap){const c=pool.filter(u=>!used.has(u)&&u.og==null&&u.type==='inf'&&!u.sea&&u.att==null&&!u.path.length&&(player||!cgLock(u)||u.p===p)).sort((a,b)=>(km(a.p,p)/400+a.str*2)-(km(b.p,p)/400+b.str*2))[0];if(!c)break;used.add(c);
      const path=c.p===p?[]:findPath(tag,c.p,p,c.type,true);if(!path)continue;mark(c,p);c.path=path;mvNote(c,'og');g+=c.str;n++;got.push([c,p])}}
  for(const u of S.units)if(u.tag===tag&&u.og!=null&&!u.ogk&&u.p!==u.og&&!u.path.length&&u.att==null&&!u.sea&&!u.man){const path=findPath(tag,u.p,u.og,u.type,true);if(path){u.path=path;mvNote(u,'og')}}
  return got}
// 玩家提醒:自己的佔領區抵抗快到切斷門檻、或已經切斷補給(同一省 60 天提醒一次)
function occCutNotify(tag){const N=N_(tag);if(!N||!S.exp||!S.resist)return;N._ocw=N._ocw||{};const warn=[],cut=[];
  for(let i=0;i<NL;i++){if(S.prov[i].c!==tag||!occupiedForeign(i))continue;const r=S.resist[i]||0;if(r<OCC_GUARD_R)continue;const g=resGar(i);if(g>=RES_GAR)continue;
    const k=(r>=RES_CUT?'c':'w')+i;if(N._ocw[k]!=null&&S.day-N._ocw[k]<60)continue;N._ocw[k]=S.day;(r>=RES_CUT?cut:warn).push(i)}
  const ls=a=>a.slice(0,4).map(pname).join('、')+(a.length>4?` 等 ${a.length} 省`:'');
  if(warn.length)logAgg('resw','warn','mil',A=>{A.pl=A.pl||[];for(const p of warn)if(!A.pl.includes(p))A.pl.push(p)},A=>`佔領區抵抗升高(本月累計 ${A.pl.length} 省):${ls(A.pl)}的抵抗已超過 50%。到 60% 時,沒有守軍(兵力合計 0.7 以上)的省份會被游擊隊切斷補給線。${N.autoDef&&N.autoOcc!==false?(A.no=N._ogM&&S.day-N._ogM.d<=15&&A.pl.some(p=>N._ogM.l.includes(p)))?'「自動派守備」已開啟,但目前沒有師可以派(師都在前線或邊境布防),請自己選幾個師過去駐守。':'「自動派守備」會嘗試補上守軍。':'可以派部隊駐守,或在陸軍頁開啟「自動派守備到佔領區」。'}`);
  if(warn.length&&N.autoDef&&N.autoOcc!==false&&N._ogM&&S.day-N._ogM.d<=15){const no=warn.filter(p=>N._ogM.l.includes(p));if(no.length&&typeof window!=='undefined'&&window.autoPauseHit)window.autoPauseHit('guer',`${ls(no)}的抵抗已超過 50%,沒有守軍,自動派守備也找不到可以派的師。到 60% 會被游擊隊切斷補給,請自己選幾個師過去駐守。`,false,no[0])}
  if(cut.length){let msg;const first=logAgg('cut','bad','mil',A=>{A.pl=A.pl||[];for(const p of cut)if(!A.pl.includes(p))A.pl.push(p)},A=>{/* 只列現在真的被切斷的省份:原本列本月累計,已經恢復的還掛在上面(例如開羅有 6 個師仍被列出) */const now=A.pl.filter(p=>S.prov[p].c===tag&&resCut(p)),back=A.pl.length-now.length;return msg=`游擊隊切斷補給(目前 ${now.length} 省${back?`;本月另有 ${back} 省已恢復`:''}):${ls(now)}的抵抗超過 60%,又沒有足夠守軍,補給線無法通過,省內城市也不能當補給中心。派部隊到省內(兵力合計 0.7 個師以上;集團軍的師、盟軍都算,不一定要按「駐守」)就能恢復。`});/* 每月最多一次;同一省 180 天內不為它再暫停(原本狀況沒變也每隔一陣子停一次) */const CP=N_(tag)._cutP=N_(tag)._cutP||{},nw=cut.filter(p=>!(CP[p]!=null&&S.day-CP[p]<180));if(first&&nw.length)for(const p of cut)CP[p]=S.day;if(first&&nw.length&&typeof window!=='undefined'&&window.autoPauseHit)window.autoPauseHit('guer',msg,false,cut[0])}}
/* 起義復國(0.48.3,所有國家相同):佔領國的敵軍(陸軍)要在 300 公里內,起義才等得到援軍;原本附近沒有友軍也會起義,幾週就被打敗,而且一局只有一次。CAPT=oldup 恢復 */
const UP_KM=300;function upHelp(occ,hot){return window.CAPT==='oldup'||S.units.some(u=>!u.sea&&u.p<NL&&atWar(occ,u.tag)&&hot.some(i=>km(i,u.p)<=UP_KM))}
/* 起義的省份裡還有佔領軍(或它的盟友)時,起義不成功,那一省留在佔領國手上,要打下來(0.59.2,所有國家相同)。原本會整個交給復國的國家,兩軍留在同一座城裡卻不交戰。CAPT=oldupg 恢復 */
function upFree(occ,ps){return window.CAPT==='oldupg'?ps:ps.filter(i=>!S.units.some(u=>u.p===i&&!u.sea&&!u.dead&&(u.tag===occ||allied(occ,u.tag))))}
function occTick(){const R=resArr();const up={};
  for(let i=0;i<NL;i++){if(!occupiedForeign(i)){R[i]*=.8;if(R[i]<.01)R[i]=0;continue}
    const q=S.prov[i],core=P[i].tag,C=N_(q.c);if(!C)continue;const pol=OCC_POL[C.occPol||'std'];
    const g=garrisonAt(q.c,i);const front=hostileAdj(q.c,i)?.5:1;
    /* 流亡政府在打仗時抵抗最強;本國已經講和(殘存國、附庸)時最弱 */const exile=alive(core)?(atWar(core,q.c)?1.2:.5):1;
    /* 佔領時間:前 6 個月 ×0.5,之後逐漸增強,滿 18 個月 ×2 */const mo=q.capD==null?10:(S.day-q.capD)/30;const tm=mo<6?.5:Math.min(2,.5+(mo-6)/12*1.5);
    /* 佔領國在輸:失去的勝利點比例 ×2,上限 ×2 */const lose=1+2*Math.min(.5,Math.max(0,(C.vpLost||0)/Math.max(1,C.vpOwn||1)));
    /* 和會劃走或託管的地:有條約與行政機關,比軍事佔領穩定 */const trt=(q.adm||q.trt)?.6:1;
    const r0=R[i],fl=resOn()&&resGar(i)>=occNeed(i)?resFloor(i):null;if(fl!=null&&r0>fl){R[i]=Math.max(fl,r0-RES_DROP)}else R[i]=Math.min(fl!=null?fl:1,R[i]+(.0065*cpxGrow(core)*smxGrow(core,q.c))*(typeof afGrow==='function'?afGrow(q.c,core):1)*pol.g*exile*front*tm*lose*trt/(1+1.4*g)*(PV[i]>=3?1.2:1)*(S.exp?Math.max(.2,1+(mods(N_(q.c)).occRes||0)+occArea(N_(q.c),i,'res'))*(q.occK||1):1)*(S.charter&&atWar(q.c,'USA')?1.25:1)*(S.exp?soeMul(core,q.c):1));/* 測試版:人物的佔領區抵抗修正;大西洋憲章:和美國交戰的佔領國 +25% */
    if(R[i]>.6)for(const u of (S.at[i]||[]))if(u.tag===q.c&&!u.sea&&u.str>.7)u.str=Math.max(.7,u.str-.001*(R[i]-.5)*10);/* 襲擊駐軍:最多每 5 天 −0.5%,兵力最低到七成 */
    if(R[i]>.85&&g<.5&&!alive(core))(up[core]=up[core]||[]).push(i)}
  for(const N of Object.values(S.nations))if(N.alive&&N.occPol==='hard'&&S.day%30===0&&S.prov.some((q,i)=>i<NL&&q.c===N.tag&&occupiedForeign(i)))N.stab=Math.max(0,(N.stab||0)-.05);
  // 起義
  for(const[core,ps]of Object.entries(up)){if(rh('up',S.day,core)>.08)continue;const by={};for(const i of ps){const c=S.prov[i].c;(by[c]=by[c]||[]).push(i)}
    const [occ,list]=Object.entries(by).sort((a,b)=>b[1].length-a[1].length)[0];
    if(alive(core)){if(!atWar(core,occ))continue;const p=upFree(occ,list)[0];if(p==null)continue;S.prov[p].c=core;R[p]=.4;addUnit(core,'inf',p,.5,.5);
      if(core===S.player||occ===S.player)logI(`${pname(p)}爆發起義,${nm(core)}的游擊隊奪回了這個省份!`,core===S.player?'good':'bad')}
    else{const cores=[];S.prov.forEach((q,i)=>{if(i<NL&&P[i].tag===core)cores.push(i)});const hot=cores.filter(i=>R[i]>.8&&S.prov[i].c===occ);S.revived=S.revived||{};
      if(S.revived[core]||!alive(occ)||!N_(occ).war.length||N_(occ).vpLost<N_(occ).vpOwn*.25||hot.length<Math.max(2,cores.length*.6)||!upHelp(occ,hot))continue;const free=upFree(occ,hot),keep=hot.filter(i=>!free.includes(i));if(!free.length)continue;S.revived[core]=1;
      reviveNation(core,free,null,null,null);const X=N_(core);X.ideo=N_(occ).ideo==='com'?'dem':N_(occ).ideo==='dem'?'neu':'dem';X.leader='抵抗運動';
      for(const i of free){R[i]=.2;addUnit(core,'inf',i,.7,.7)}
      if(alive(occ)){const E=N_(occ);if(E.war.length)for(const e of E.war)if(alive(e)&&!atWar(core,e)){/* 敵人的敵人 */}
        declareWar(core,occ)}
      logI(`${nm(core)}的抵抗運動起義成功,宣布復國並向${nm(occ)}開戰!${keep.length?`${keep.slice(0,3).map(pname).join('、')}有佔領軍駐守,還在${nm(occ)}手上。`:''}`,'big')}}
  if(S.exp&&S.player&&S.day%10===0)occCutNotify(S.player);
  refreshAll()}
// ---------- 間諜 ----------
const SPY_COST=50,SPY_MAX=4,CI_COST=75;
const SPY_OPS={
  intel:{n:'收集情報',d:'一年內進攻該國控制的省份時攻擊 +10%,並可在外交頁看到對方的動員率、減產和裝備狀況',days:30,base:.85},
  sabot:{n:'破壞工業',d:'摧毀目標 1 座軍工廠或民用工廠',days:75,base:.55,hostile:1},
  resist:{n:'支援抵抗運動',d:'該國佔領區的抵抗程度 +25%',days:40,base:.7,hostile:1},
  steal:{n:'竊取科技',d:'獲得一項對方已完成、你還沒有而且用得上的科技(前置科技已完成;沒有造船廠也沒有艦隊時不偷海軍科技;陸軍學說只能偷自己學說路線的,還沒選路線時不能偷)',days:60,base:.5},
  coup:{n:'策動政變',d:'目標穩定度低於 40% 時,扶植與你意識形態相同的政府。小國會加入你的陣營;大國只會退出戰爭、離開原陣營,成為中立',days:90,base:.45,hostile:1},
};
function spyOf(N){N.spy=N.spy||{ag:0,ops:[],ci:0};return N.spy}
function spyFree(N){const s=spyOf(N);return s.ag-s.ops.length}
function recruitSpy(N){const s=spyOf(N);if(s.ag>=SPY_MAX)return `最多只能有 ${SPY_MAX} 名特工。`;if((N.pp||0)<SPY_COST)return `需要 ${SPY_COST} 政治點數。`;N.pp-=SPY_COST;s.ag++;return true}
function upgradeCI(N){const s=spyOf(N);if(s.ci>=3)return '反情報已達最高等級。';if((N.pp||0)<CI_COST)return `需要 ${CI_COST} 政治點數。`;N.pp-=CI_COST;s.ci++;return true}
/* 科技被偷後可以抗議(0.55):SPY_PROT 天內,對方不再偷我國的科技。交戰中沒有外交管道,不能抗議。CAPT=oldprot 關閉 */
const SPY_PROT=365;const spyProt=(a,t)=>!!S.prot&&S.day<(S.prot[a+'>'+t]||0)&&!atWar(a,t);
function spyProtest(a,t){(S.prot=S.prot||{})[a+'>'+t]=S.day+SPY_PROT;const s=N_(a).spy;if(s)s.ops=s.ops.filter(o=>!(o.k==='steal'&&o.t===t))}
function spyAsk(a,tech){const me=S.player;if(window.CAPT==='oldprot'||atWar(a,me)||(S.protA=S.protA||{})[a]!=null&&S.day-S.protA[a]<SPY_PROT)return;S.protA[a]=S.day;
  ask(me,'科技被偷',`${nm(a)}竊取了我們的「${TECH[tech].n}」技術。我們沒有損失,研究也不受影響。\n\n・提出抗議:一年內,${nm(a)}不再偷我國的科技\n・裝作不知道:什麼都不做,這一年也不再為${nm(a)}偷科技跳出這個視窗`,[
    ['提出抗議',()=>{spyProtest(a,me);log(`我國向${nm(a)}提出抗議。大使說他毫不知情,並保證不會再發生。`,'','dip')}],
    ['裝作不知道',()=>{log(`我國沒有向${nm(a)}提起這件事。`,'','intel')}]],0)}
function opAllowed(N,t,k){const O=SPY_OPS[k];if(!O||!alive(t)||t===N.tag)return '目標無效。';if(O.hostile&&allied(N.tag,t))return '不能對盟國進行破壞行動。';
  if(k==='coup'&&(N_(t).stab||0)>=.4)return `${nm(t)}的穩定度太高(需低於 40%)。`;if(k==='coup'&&N_(t).major&&!atWar(N.tag,t))return '只能對交戰中的大國策動政變。';
  if(k==='resist'&&!S.prov.some((q,i)=>i<NL&&q.c===t&&occupiedForeign(i)))return `${nm(t)}沒有佔領區。`;
  if(k==='steal'&&spyProt(N.tag,t))return `${nm(t)}抗議過,一年內不能再偷它的科技。`;
  if(k==='steal'&&!stealable(N,N_(t)).length)return `${nm(t)}沒有你用得上的科技(前置科技要先完成;沒有造船廠也沒有艦隊時不偷海軍科技)。`;
  if(spyOf(N).ops.some(o=>o.t===t&&o.k===k))return '已經有特工在執行這項任務。';if(spyFree(N)<1)return '沒有空閒的特工,先招募一名。';return true}
function startOp(N,t,k){const r=opAllowed(N,t,k);if(r!==true)return r;spyOf(N).ops.push({t,k,d:SPY_OPS[k].days});return true}
/* 一國的裝備狀況:庫存和全軍編制需要量相比。見底=補不滿現有的師,或庫存不到編制的 2%;吃緊=不到 10%。只用來顯示 */
function eqState(t){const N=N_(t),tot={},gap={};for(const u of S.units){if(u.tag!==t)continue;const e=UT(u).eq;for(const k in e){if(OPT_EQ[k])continue;tot[k]=(tot[k]||0)+e[k];if(u.str<1)gap[k]=(gap[k]||0)+e[k]*(1-u.str)}}
  const out=[],low=[];for(const k in tot){if(tot[k]<1)continue;const st=N.stock[k]||0;if(st<(gap[k]||0)||st<tot[k]*.02)out.push(k);else if(st<tot[k]*.1)low.push(k)}return{out,low}}
function eqStateTxt(t){const s=eqState(t),L=a=>a.map(k=>EQ[k]?EQ[k].n:k).join('、');return '裝備:'+(s.out.length?`見底(${L(s.out)})`:'')+(s.out.length&&s.low.length?'、':'')+(s.low.length?`吃緊(${L(s.low)})`:'')+(s.out.length||s.low.length?'':'充足')}
function intelOn(a,b){const N=N_(a);return !!(N&&N.intel&&N.intel[b]>S.day)}
/* 電腦不偷盟友、宗主國和自己傀儡的科技;破壞、政變等敵對任務,對方變成盟友就取消(玩家也一樣)。CAPT=oldspy 恢復 */const spyPal=(a,b)=>allied(a,b)||(N_(a)||{}).over===b||(N_(b)||{}).over===a;
function spyDay(N){const s=N.spy;if(!s||!s.ops.length)return;if(window.CAPT!=='oldspy')s.ops=s.ops.filter(o=>!(SPY_OPS[o.k]&&(SPY_OPS[o.k].hostile||N.ai&&o.k==='steal')&&spyPal(N.tag,o.t)));for(const o of s.ops)o.d--;
  const done=s.ops.filter(o=>o.d<=0);s.ops=s.ops.filter(o=>o.d>0);
  for(const o of done){const T=N_(o.t);if(!T||!T.alive)continue;const O=SPY_OPS[o.k];
    const ch=Math.max(.1,O.base-.12*((T.spy&&T.spy.ci)||0)+(o.k==='coup'?(.4-(T.stab||0)):0)+(o.k==='intel'&&N.ultra===o.t?.2:0));/* 超級機密:對德國的情報行動成功率 +20% */const me=N.tag===S.player,them=o.t===S.player;
    if(rh('spy',N.tag,o.t,o.k,S.day)>ch){s.ag=Math.max(0,s.ag-1);if(me)logI(`特工任務「${O.n}」(${nm(o.t)})失敗,特工被捕。`,'bad');if(me&&o.k==='steal')spyTea(o.t);if(them){const w=nm(N.tag);logAgg('ci','good','intel',A=>aggAdd(A,w),A=>`本月反情報單位破獲了 ${A.n} 次間諜行動(${aggList(A)})。`)}continue}
    if(o.k==='intel'){N.intel=N.intel||{};N.intel[o.t]=S.day+365;if(me)logI(`已取得${nm(o.t)}的軍事情報:一年內進攻其省份攻擊 +10%。${eqStateTxt(o.t)}(外交頁可以查看動員率和裝備,一年內隨時更新)。`,'good')}
    else if(o.k==='sabot'){let n=1;const ps=S.prov.map((q,i)=>i).filter(i=>S.prov[i].c===o.t&&S.prov[i].mil+S.prov[i].civ>0).sort((a,b)=>(S.prov[b].mil+S.prov[b].civ)-(S.prov[a].mil+S.prov[a].civ));
      for(const i of ps){const q=S.prov[i];while(n>0&&(q.mil>0||q.civ>0)){if(q.mil>0)q.mil--;else q.civ--;n--}if(n<=0)break}refreshAll();
      if(me)logI(`破壞行動成功:${nm(o.t)}損失 1 座工廠。`,'good');if(them)logI(`${nm(N.tag)}的特工炸毀了我們 1 座工廠!`,'bad')}
    else if(o.k==='resist'){const R=resArr();S.prov.forEach((q,i)=>{if(i<NL&&q.c===o.t&&occupiedForeign(i))R[i]=Math.min(1,R[i]+.25)});if(me)logI(`${nm(o.t)}佔領區的抵抗運動獲得了我們的武器與資金。`,'good');if(them){const w=nm(N.tag);logAgg('inc','bad','intel',A=>aggAdd(A,w),A=>`本月敵方特工在我們的佔領區煽動抵抗 ${A.n} 次(${aggList(A)})。`)}}
    else if(o.k==='steal'){const c=stealable(N,T).sort((a,b)=>TECH[a].y-TECH[b].y);if(c.length){N.done.push(c[0]);N.res=N.res.filter(r=>r.id!==c[0]);N._m=null;if(me)logI(`特工從${nm(o.t)}竊取了「${TECH[c[0]].n}」的技術。`,'good');if(them){const sp=spyOf(T);sp.stolen=(sp.stolen||0)+1;logI(`${nm(N.tag)}竊取了我們的「${TECH[c[0]].n}」技術。我們沒有損失:科技還在,研究也不受影響;只是對方省下了研究時間,裝備可能更快追上我們。反情報等級 ${sp.ci}/3,提高等級(總覽的情報機構)可以降低敵方間諜的成功率。`,'bad');spyAsk(N.tag,c[0])}}}
    else if(o.k==='coup'){if((T.stab||0)>=.5)continue;if(T.war.includes(N.tag))makePeace(N.tag,o.t,true);leaveFaction(o.t);T.ideo=N.ideo;T.leader='臨時政府';T.ltr=null;T.stab=.45;T.over=null;
      /* 大國:新政府求和、退出所有戰爭,成為中立(不加入任何陣營);小國:加入策動國的陣營(所有國家同一規則) */
      if(T.major){for(const e of T.war.slice())makePeace(o.t,e,true);refreshAll();logI(`${nm(o.t)}發生政變!新政府退出戰爭、離開原陣營,成為中立國。`,'big')}
      else{if(N.fac&&S.fac[N.fac])joinFaction(o.t,N.fac);for(const e of T.war.slice()){if(allied(o.t,e))makePeace(o.t,e)}refreshAll();
      logI(`${nm(o.t)}發生政變!新政府倒向${nm(N.tag)}。`,'big')}}}}
// 竊取科技的候選:對方已完成、我方沒有、前置已完成;沒有造船廠也沒有艦隊時不偷海軍科技(所有國家相同)
function stealable(N,T){const navOK=S.fleets.some(f=>f.tag===N.tag)||S.prov.some(q=>q.c===N.tag&&q.dock>0);return T.done.filter(x=>TECH[x]&&!has(N,x)&&TECH[x].r.every(r=>has(N,r))&&(navOK||TECH[x].l!=='nav')&&!(TECH[x].g&&docOf(N)!==TECH[x].g))/* 陸軍學說:只能偷自己路線的;還沒選路線時不能偷(偷竊不能替你決定路線) */}
function aiSpy(N){if(!N.major)return;const s=spyOf(N);const want=N.war.length?2:1;
  if(s.ag<want&&(N.pp||0)>SPY_COST+120)recruitSpy(N);if(s.ci<1&&N.war.length&&(N.pp||0)>CI_COST+150)upgradeCI(N);
  if(spyFree(N)<1)return;const ens=N.war.filter(alive).sort((a,b)=>N_(b).cMil-N_(a).cMil);
  if(ens.length){const t=ens[0];for(const k of['intel','steal','resist','sabot'])if(opAllowed(N,t,k)===true){startOp(N,t,k);return}}
  else{const tg=Object.values(S.nations).filter(X=>X.alive&&X.major&&X.ideo!==N.ideo&&(window.CAPT==='oldspy'||!spyPal(N.tag,X.tag))&&!spyProt(N.tag,X.tag)&&stealable(N,X).length).sort((a,b)=>b.cMil-a.cMil)[0];if(tg&&opAllowed(N,tg.tag,'steal')===true)startOp(N,tg.tag,'steal')}}
// ---------- 戰爭統計 ----------
const HIST_TAGS=['GER','ENG','FRA','SOV','USA','JAP','ITA','CHI'];
function histTick(){S.hist=S.hist||[];const v={};for(const t of HIST_TAGS){const N=N_(t);if(!N||!N.alive){v[t]=null;continue}
  v[t]=[N.cMil,S.units.filter(u=>u.tag===t).length,N.vp,N.stock.ftr+N.stock.cas+N.stock.bmb+N.stock.nav+N.stock.trp]}
  S.hist.push({d:S.day,v});/* 結算用:玩家國家第一次記錄時的數據(舊存檔從載入後第一個月起算) */if(S.player&&!S.pl0&&N_(S.player)){const N=N_(S.player);S.pl0={t:S.player,d:S.day,vp:N.vp,mil:N.cMil,div:S.units.filter(u=>u.tag===S.player).length,pv:N.provs}}}
