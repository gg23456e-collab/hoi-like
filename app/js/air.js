// 空域、空軍部署與任務
'use strict';
const AIR_T={
  ftr:{n:'戰鬥機',m:'爭奪制空權、攔截敵機'},
  cas:{n:'近接支援機',m:'支援空域內的地面戰鬥'},
  bmb:{n:'轟炸機',m:'轟炸空域內的敵方工廠'},
  nav:{n:'海軍轟炸機',m:'攻擊空域外海的敵方艦隊'},
  trp:{n:'運輸機',m:'空降作戰(需要「傘兵」科技)'},
};
const AIR_KEYS=Object.keys(AIR_T);
let AZ=[],PAZ=null,SAZ=null;
// ---------- 空域 ----------
function buildAirZones(){
  const cell=p=>{const eu=p.lon>-12&&p.lon<45&&p.lat>34&&p.lat<72;const cw=eu?7:13,ch=eu?5:9;return(eu?'e':'w')+Math.floor((p.lon+180)/cw)+'_'+Math.floor((p.lat+90)/ch)};
  const key=[];for(let i=0;i<NL;i++)key[i]=cell(P[i]);
  // 同格內再依連通性分開(避免一個空域橫跨海峽兩端過遠)
  const id=new Int32Array(NL).fill(-1);let n=0;const groups=[];
  for(let i=0;i<NL;i++){if(id[i]>=0)continue;const g=[i];id[i]=n;for(let k=0;k<g.length;k++)for(const q of NB[g[k]])if(q<NL&&id[q]<0&&key[q]===key[i]){id[q]=n;g.push(q)}groups.push(g);n++}
  // 太小的區塊併入相鄰較大的空域
  for(let gi=0;gi<groups.length;gi++){const g=groups[gi];if(g.length>2||!g.length)continue;
    let best=-1,bs=0;for(const p of g)for(const q of NB[p]){if(q>=NL)continue;const o=id[q];if(o!==gi&&groups[o].length>bs){bs=groups[o].length;best=o}}
    if(best>=0){for(const p of g){id[p]=best;groups[best].push(p)}groups[gi]=[]}}
  const remap=new Map();AZ=[];PAZ=new Int16Array(NL);
  for(let gi=0;gi<groups.length;gi++){const g=groups[gi];if(!g.length)continue;remap.set(gi,AZ.length);
    let lon=0,lat=0;for(const p of g){lon+=P[p].lon;lat+=P[p].lat}lon/=g.length;lat/=g.length;
    let c=g[0],cd=1e9;for(const p of g){const d=(P[p].lon-lon)**2+(P[p].lat-lat)**2;if(d<cd){cd=d;c=p}}
    let big=g[0];for(const p of g)if(PV[p]>PV[big])big=p;
    const nm0=(P[big].c[0]&&P[big].c[0][0])||P[big].name;
    AZ.push({id:AZ.length,p:g,c,name:nm0+'空域',seas:[]})}
  for(let i=0;i<NL;i++)PAZ[i]=remap.get(id[i]);
  // 海域歸屬:沿岸省份最多的空域
  SAZ=new Int16Array(Z.length).fill(-1);
  for(const s of Z){const cnt={};for(const p of (s.p||[]))cnt[PAZ[p]]=(cnt[PAZ[p]]||0)+1;
    let b=-1,bc=0;for(const[k,v]of Object.entries(cnt))if(v>bc){bc=v;b=+k}
    if(b<0){// 外海:找 900 公里內最近的空域
      let bd=900;for(const z of AZ){const d=kmLL(s.lat,s.lon,P[z.c].lat,P[z.c].lon);if(d<bd){bd=d;b=z.id}}}
    SAZ[s.id-NL]=b;if(b>=0)AZ[b].seas.push(s.id)}
  // 鄰接空域(供航程計算)
  for(const z of AZ){const s=new Set(),rim=new Set();for(const p of z.p)for(const q of NB[p])if(q<NL&&PAZ[q]!==z.id){s.add(PAZ[q]);rim.add(q)}z.nb=[...s];z.rim=[...rim]/* 緊鄰這個空域的省份 */}
}
function kmLL(la1,lo1,la2,lo2){const r=Math.PI/180;const dl=(la2-la1)*r,dn=(lo2-lo1)*r;const h=Math.sin(dl/2)**2+Math.cos(la1*r)*Math.cos(la2*r)*Math.sin(dn/2)**2;return 12742*Math.asin(Math.min(1,Math.sqrt(h)))}
function zoneKm(a,b){return km(AZ[a].c,AZ[b].c)}
// 可部署的空域:有己方或盟友控制的省份(機場);己方或盟友控制的省份緊鄰這個空域(原本只量兩個空域中心的距離,北平–新京 1073 公里,站在邊界上也派不進去。CAPT=oldair 恢復);或距離機場空域 1000 公里內
// 效能:空域距離是否在 1000 公里內的結果快取起來(地圖固定,結果不變);不建立暫存陣列。檢查順序與上限(前 400 個)和原本相同
let AZ_NEAR=null;
function azNear(a,b){const n=AZ.length;if(!AZ_NEAR||AZ_NEAR.n!==n){AZ_NEAR=new Uint8Array(n*n);AZ_NEAR.n=n}const i=a*n+b;let v=AZ_NEAR[i];if(!v){v=AZ_NEAR[i]=zoneKm(a,b)<=1000?1:2}return v===1}
function airReach(tag){const base=new Set();for(const z of AZ)if(z.p.some(p=>friendly(tag,p)))base.add(z.id);
  const adj=!(typeof window!=='undefined'&&window.CAPT==='oldair');
  const r=new Set(base);for(const z of AZ){if(r.has(z.id))continue;if(adj&&z.rim.some(p=>friendly(tag,p))){r.add(z.id);continue}let c=0,hit=false;
    for(const b of z.nb){if(c++>=400)break;if(base.has(b)&&azNear(z.id,b)){hit=true;break}}
    if(!hit&&c<400)for(const b of base){if(c++>=400)break;if(azNear(z.id,b)){hit=true;break}}
    if(hit)r.add(z.id)}
  return r}
function wingOf(N,z){N.wing=N.wing||{};return N.wing[z]||(N.wing[z]={ftr:0,cas:0,bmb:0,nav:0,trp:0})}
function deployed(N,k){let s=0;for(const w of Object.values(N.wing||{}))s+=w[k]||0;return s}
/* 送裝備時註明:庫存包含已派到空域的飛機,送太多會從空域抽走 */
function aidDutyTxt(N,k){if(!AIR_KEYS.includes(k))return'';const d=Math.round(deployed(N,k));if(d<=0)return'';const f=Math.max(0,Math.floor((N.stock[k]||0)-d));return `(庫存有 ${d} 架正在值勤,送超過 ${f} 架會從空域抽走)`}
function clipWings(N){if(!N.wing)return;for(const k of AIR_KEYS){const d=deployed(N,k),st=Math.floor(N.stock[k]||0);if(d>st&&d>0){const f=st/d;for(const w of Object.values(N.wing))w[k]=Math.floor((w[k]||0)*f)}}
  for(const[z,w]of Object.entries(N.wing))if(!AIR_KEYS.some(k=>w[k]>0))delete N.wing[z]}
// ---------- 制空權 ----------
function airQ(N){return mods(N).air}
function supAt(tag,z){if(z==null||z<0)return .5;const r=S.zair&&S.zair[z];if(!r)return .5;let own=0,en=0;
  for(const t in r.F){if(allied(tag,t))own+=r.F[t];else if(atWar(tag,t))en+=r.F[t]}
  if(own+en<1)return .5;return (own+1)/(own+en+2)}
/* 顯示用:無條件捨去。49.6% 不能顯示成 50%(空降門檻 50%、海上補給 65%) */function supPct(tag,z){return Math.floor(supAt(tag,z)*100+1e-6)}
function supProv(tag,p){return supAt(tag,PAZ[p])}
// 地面戰鬥的空軍修正:制空權 + 近接支援
// 國策的空域條件:中美空軍混合團(usMix:空域裡有美國戰鬥機)、馬基 C.202(medAir:地中海與北非空域)
// 針對目標的轟炸加成:B-29(日本本土空域)、重慶轟炸(敵國首都所在空域)
function bombVs(N,B,z){const m=mods(N);let v=0;if(m.bombJap&&B.tag==='JAP'&&homeZone('JAP',z))v+=m.bombJap;if(m.bombCap&&B.capital!=null&&PAZ[B.capital]===z)v+=m.bombCap;return v}
function zoneFtr(N,z){if(!S.exp)return 1;const m=mods(N);let r=1;
  if(m.usMix&&N.tag!=='USA'){const U=N_('USA');if(U&&U.alive&&!atWar(N.tag,'USA')&&U.wing&&U.wing[z]&&U.wing[z].ftr>0)r+=m.usMix}
  if(m.medAir&&medZone(z))r+=m.medAir;return r}
function medZone(z){const A=AZ[z];if(!A)return false;if(A._med==null)A._med=(A.seas||[]).some(s=>MED_SEAS.has(s))||A.p.some(p=>PT[p]==='desert'&&P[p].lat>22&&P[p].lat<38&&P[p].lon>-18&&P[p].lon<36)?1:0;return !!A._med}
// 新版:地形影響空軍效果(制空權與近接支援;所有國家相同)
const AIR_TERR={forest:.75,hills:.75,marsh:.75,urban:.75,mountain:.5,jungle:.5};const airTerr=p=>S.exp?(AIR_TERR[PT[p]]||1):1;
// 新版:近接支援每天直接打掉敵方組織度(最多 2%;制空、防空、季風、同空域戰鬥數都會影響)
function casOrg(tag,p,nb){if(!S.exp)return 0;const z=PAZ[p];const sup=supAt(tag,z);let cas=0;const r=S.zair&&S.zair[z];if(r)for(const t in r.C)if(allied(tag,t))cas+=r.C[t];if(!cas)return 0;
  const aa=S.prov[p].c!==tag&&!allied(tag,S.prov[p].c)?(S.prov[p].aa||0):0;const mon=weather(p)==='monsoon'?.5:1;
  return Math.min(.02,.08*cas*sup/((nb||1)*220+220))*(1-.1*aa)*mon*airTerr(p)}
function zoneMod(tag,p,nb){const z=PAZ[p];const sup=supAt(tag,z);let cas=0;const r=S.zair&&S.zair[z];
  if(r)for(const t in r.C)if(allied(tag,t))cas+=r.C[t];
  const aa=S.prov[p].c!==tag&&!allied(tag,S.prov[p].c)?(S.prov[p].aa||0):0;
  const cb=Math.min(S.exp?.15:.25,cas*sup/((nb||1)*220+220))*(1-.1*aa);/* 新版:近接支援加成上限 15%(另外直接打組織度,見 casOrg) */
  const mon=weather(p)==='monsoon'?.5:1;
  const r0=S.exp?1+(.30*sup-.15+cb)*mon*airTerr(p)/* 新版:制空權 ±15%,地形打折 */:.92+(.16*sup-.08+cb)*mon+.08;return S.exp&&wntAirNear(tag,p)?1+(r0-1)/2:r0}
// 守望萊茵:冬季(12~2 月)德軍(有這個精神的國家)戰線上,制空權對雙方的影響都減半(壞天氣,飛機飛不起來)
function wntAirNear(tag,p){const mo=dateOf(S.day).m;if(!(mo===12||mo<=2))return false;
  if(S._wntD!==S.day){S._wntD=S.day;S._wnt=Object.values(S.nations).filter(n=>n.alive&&mods(n).wntAir).map(n=>n.tag)}if(!S._wnt.length)return false;
  for(const h of S._wnt){if(h===tag||atWar(h,tag)){if(S.prov[p].c===h||NB[p].some(q=>S.prov[q].c===h))return true}}return false}
// 舊介面相容:以對方首都所在空域估計
function airMod(tag,other){const O=N_(other);return O?zoneMod(tag,O.capital,1):1}
function computeAir(){S.air={};for(const N of Object.values(S.nations)){if(!N.alive)continue;S.air[N.tag]=(N.stock.ftr||0)*airQ(N)}
  if(!S.zair)airDay(true)}
/* 0.99 海軍轟炸機的防空損失(所有國家相同):防空值 × .03,每片海每天最多 0.7%(原本每支艦隊各算一次、最多 2%)。CAPT=oldnvl 恢復 */
const NV_AA=.007,nvOld=()=>!S.exp||window.CAPT==='oldnvl',fleetAA=g=>g.ships.cv*6+g.ships.bb*2+g.ships.cl+g.ships.dd*.5,nvAA=(n,aa)=>Math.min(n*NV_AA,aa*.03);
/* 派 n 架海軍轟炸機去空域 z,每天划不划算:打掉的船(打沉的算造價,打傷的算修理費)減去損失的飛機(防空和敵方戰鬥機),單位是造價。大於 0 才值得去 */
function navWorth(N,z,n){const sup=supAt(N.tag,z),m=mods(N),k=n*m.navb*sup*.012,pc=EQ.nav.cost;let v=0,hit=false;
  for(const s of AZ[z].seas){const en=S.fleets.filter(f=>f.z===s&&atWar(N.tag,f.tag));if(!en.length)continue;hit=true;let aa=0;const d=k/en.length*(MED_SEAS.has(s)?1+(m.medTorp||0):1);
    for(const g of en){const hp=fleetHP(g);if(!(hp>0))continue;const cn=mods(N_(g.tag)).coastNav||0;let ic=0;for(const q of SHIP_KEYS)ic+=g.ships[q]*SHIPS[q].cost;aa+=fleetAA(g);v+=Math.min(hp,cn&&homeZone(g.tag,z)?d*(1-cn):d)*ic/hp*(SHP.SINK+(1-SHP.SINK)*SHP.COST)}
    v-=nvAA(n,aa)*pc}
  if(!hit)return 0;let e=0,o=0;for(const X of Object.values(S.nations)){const w=X.alive&&X.wing&&X.wing[z];if(!w||!(w.ftr>0))continue;const q=w.ftr*airQ(X);if(atWar(N.tag,X.tag))e+=q;else if(allied(N.tag,X.tag))o+=q}
  return v-(e>0?n*.009*e/(e+o)*pc:0)}
function airDay(noLoss){S.zair={};const NS=Object.values(S.nations).filter(n=>n.alive&&n.wing);
  const loss=[];
  for(const N of NS)for(const[z,w]of Object.entries(N.wing)){const r=S.zair[z]||(S.zair[z]={F:{},C:{},T:[]});
    const homeR=has(N,S.exp?'gci':'radar')&&AZ[z]&&AZ[z].p.some(p=>S.prov[p].c===N.tag)?1.2:1;
    r.F[N.tag]=(w.ftr||0)*airQ(N)*homeR*fuelMult(N)*p2HomeAir(N,+z)*zoneFtr(N,+z);r.T.push(N.tag)}
  for(const N of NS)for(const[z,w]of Object.entries(N.wing)){const r=S.zair[z];const sup=supAt(N.tag,+z);
    r.C[N.tag]=(w.cas||0)*(mods(N).cas+(S.exp&&mods(N).casChina&&inChinaAir(z)?mods(N).casChina:0))*(.35+.65*sup)}
  if(noLoss)return;
  // 空戰損失
  for(const[z,r]of Object.entries(S.zair)){if(r.T.length<2)continue;
    for(const t of r.T){const N=N_(t);let en=0,own=0;for(const u of r.T){if(atWar(t,u))en+=r.F[u];else if(allied(t,u))own+=r.F[u]}if(en<=0)continue;
      const w=N.wing[z];const share=(own+en)>0?en/(own+en):0;
      const lf=Math.min((w.ftr||0)*.012,en*.0011/Math.max(.5,airQ(N)));
      const kil=r.T.filter(u=>atWar(t,u)&&r.F[u]>0).map(u=>[u,r.F[u]/en]);/* 戰爭貢獻:擊落按敵方戰鬥機戰力分 */
      loss.push([N,z,'ftr',lf,kil]);
      for(const k of['cas','bmb','nav','trp'])if(w[k])loss.push([N,z,k,w[k]*Math.min(.012,share*.009),kil])}}
  // 任務:戰略轟炸、海軍轟炸
  for(const N of NS){const bq=mods(N).bomb;
    for(const[zs,w]of Object.entries(N.wing)){const z=+zs;const A=AZ[z];if(!A)continue;const sup=supAt(N.tag,z);
      if(w.bmb>0&&N.war.length){const fac={};let aa=0,tot=0;
        for(const p of A.p){const q=S.prov[p];if(!atWar(N.tag,q.c))continue;const f=q.civ+q.mil+q.dock;if(!f)continue;fac[q.c]=(fac[q.c]||0)+f;tot+=f;aa+=q.aa||0}
        if(tot>0){for(const[t,f]of Object.entries(fac)){const B=N_(t);const all=Math.max(1,B.cCiv+B.cMil+B.cDock);
            const bv=S.exp?bombVs(N,B,z):0;B.bombDmg=Math.min(.35,B.bombDmg+Math.min(.006,w.bmb*(bq+bv)*sup/(aa*120+500)*.008*(f/all))*(has(B,'disp')?.7:1)*(has(B,'nf1')?.8:1)*(1-(mods(B).bombRed||0)))}
          let bi=0;if(S.exp)for(const t in fac){const v=mods(N_(t)).bmbInt||0;if(v>bi&&homeZone(t,z))bi=v}/* 日本「本土防空」:攔截來襲轟炸機 */
          loss.push([N,zs,'bmb',w.bmb*(.0006*aa+.0005)*(1+bi)*(S.exp?Math.max(.2,1+(mods(N).bmbLoss||0)):1)/* 區域轟炸、第八航空軍 */])}}
      if(w.nav>0&&N.war.length){for(const s of A.seas){const en=S.fleets.filter(f=>f.z===s&&atWar(N.tag,f.tag));if(!en.length)continue;const a0=new Map(en.map(g=>[g,fleetAA(g)]));
          const dmg=w.nav*mods(N).navb*sup*.012/en.length*(S.exp&&MED_SEAS.has(s)?1+(mods(N).medTorp||0):1);/* 國策「魚雷轟炸」 */for(const g of en){const s0=N.tag===S.player?{...g.ships}:null;const cn=S.exp?(mods(N_(g.tag)).coastNav||0):0;applyNavDmg(g,cn&&homeZone(g.tag,z)?dmg*(1-cn):dmg,N.tag);/* 義大利「本土防空」:本國沿岸艦隊 */
            if(nvOld())loss.push([N,zs,'nav',Math.min(w.nav*.02,a0.get(g)*.03),null,1]);if(s0)nvHit(s,s0,g)}
          /* 0.99:防空損失每片海只算一次(不管敵方分成幾支艦隊),每天最多 NV_AA */if(!nvOld())loss.push([N,zs,'nav',nvAA(w.nav,[...a0.values()].reduce((a,b)=>a+b,0)),null,1])}}
      if(w.cas>0&&N.war.length){// 近接支援只在有戰鬥時承受防空損失
        let aa=0,bt=0;for(const b of (S.battles||[]))if(PAZ[b.E]===z&&(allied(N.tag,b.at)||allied(N.tag,b.dt))){bt++;aa+=S.prov[b.E].aa||0}
        if(bt)loss.push([N,zs,'cas',w.cas*(.0012+.0005*aa/bt)])}}}
  for(const[N,z,k,l,kil,fl]of loss){if(!(l>0))continue;const w=N.wing[z];if(!w)continue;const v=Math.min(w[k],l);if(k==='nav'&&N.tag===S.player)nvLoss(v,fl);if(kil)for(const[u,f]of kil)ctbAdd(N.tag,u,CTB_AIR,v*f);w[k]-=v;if(w[k]<1)w[k]=0;N.stock[k]=Math.max(0,N.stock[k]-v);if(N.rcv)aidUse(N,k,v);N.stat.lostAir=(N.stat.lostAir||0)+v}
  {const w={};for(const f of S.fleets)if(!SHIP_KEYS.some(k=>f.ships[k]>0)&&f.tag===S.player)(w[f.z]=w[f.z]||[]).push(f);for(const z in w)log(wipeSmall(w[z],+z,true)||`我方${w[z].length>1?w[z].length+' 支艦隊':'一支艦隊'}在${SEA(+z).name}遭敵機擊沉,全軍覆沒!${wipeTxt(w[z])}`,'bad')}
  S.fleets=S.fleets.filter(f=>SHIP_KEYS.some(k=>f.ships[k]>0));
}
/* 玩家的海軍轟炸機:每月一則,寫出炸了哪裡的艦隊、擊沉什麼、損失多少和原因(只記錄,不影響結算) */
const nvR=()=>S.nvb=S.nvb||{z:{},s:{},a:0,f:0};
function nvHit(z,s0,g){const R=nvR();R.z[z]=(R.z[z]||0)+1;for(const k of SHIP_KEYS){const d=(s0[k]||0)-(g.ships[k]||0);if(d>0)R.s[k]=(R.s[k]||0)+d}}
function nvLoss(v,fl){const R=nvR();if(fl)R.a+=v;else R.f+=v}
function nvMonth(){const R=S.nvb;if(!R||dateOf(S.day).d!==1)return;delete S.nvb;const zs=Object.entries(R.z).sort((a,b)=>b[1]-a[1]).map(x=>SEA(+x[0]).name),a=Math.round(R.a),f=Math.round(R.f);if(!zs.length&&a+f<5)return;
  const sk=SHIP_KEYS.filter(k=>R.s[k]).map(k=>`${SHIPS[k].n} ${R.s[k]} 艘`).join('、'),ls=[a&&`敵艦防空 ${a} 架`,f&&`敵方戰鬥機 ${f} 架`].filter(Boolean).join('、');
  log(`海軍轟炸機上個月${zs.length?`攻擊${zs.slice(0,3).join('、')}${zs.length>3?` 等 ${zs.length} 片海域`:''}的敵艦,${sk?`擊沉${sk}`:'沒有擊沉敵艦'}`:'沒有找到敵艦'}。損失:${ls||'沒有'}。`,'','mil')}
// ---------- 空降 ----------
/* 0.44.2:運輸機要載得動才能跳。每師要 PARA_TR 架,損失 PARA_LOSS 架,其餘 PARA_BUSY 天後才能再出動;同一個師 PARA_REST 天內不能再跳。
   原本每師只用掉 8 架、沒有載運量:376 架一次空降 39 個師,跳完馬上又能再跳,可以一路跳過整條戰線。N.paraOut=[{z:空域,n:架數,d:回來的日子}] */
const PARA_TR=60,PARA_LOSS=8,PARA_BUSY=10,PARA_REST=30;
function paraFree(N,z){const w=N.wing&&N.wing[z];let bz=0,ba=0;for(const o of N.paraOut||[])if(o.d>S.day){ba+=o.n;if(o.z===+z)bz+=o.n}return Math.max(0,Math.floor(Math.min((w?w.trp:0)-bz,(N.stock.trp||0)-ba)))}
function paraBack(N){const L=(N.paraOut||[]).filter(o=>o.d>S.day);return L.length?Math.min(...L.map(o=>o.d))-S.day:0}
function paraShort(N,z,n){const b=paraBack(N);return `${AZ[z].name}能出動的運輸機不夠:一個師要 ${PARA_TR} 架,現在有 ${n} 架${b?`(有些剛飛過,最快 ${b} 天後能再出動)`:''}。`}
function paraCheck(u,dest){const N=N_(u.tag);
  if(!has(N,'para1'))return '需要先研究「傘兵」科技。';
  if(u.type!=='inf')return '只有步兵師可以空降。';
  if(u.sea||u.att!=null)return '部隊正在行動中。';
  if(dest>=NL)return '只能空降到陸地省份。';
  const rng=has(N_(u.tag),'para2')?1000:700;if(km(u.p,dest)>rng)return `距離超過 ${rng} 公里,運輸機航程不足。`;
  if(!canEnter(u.tag,dest))return enterWhy(u.tag,dest)||`需要先對${nm(S.prov[dest].c)}宣戰。`;
  const z=PAZ[dest];{const n=paraFree(N,z);if(n<PARA_TR)return paraShort(N,z,n)}
  if(supAt(u.tag,z)<.5)return `${AZ[z].name}的制空權不足 50%(目前 ${supPct(u.tag,z)}%)。`;
  if(u.org<.7)return '部隊組織度不足。';
  if(u.paraD!=null&&S.day-u.paraD<PARA_REST)return `這個師剛空降過,要休整 ${PARA_REST} 天(還要 ${PARA_REST-(S.day-u.paraD)} 天)。`;
  return null}
// 空降預估(下令前的滑鼠提示與下令後的通知共用;和抵達時的判定同一套算法):派得出幾個師、戰力夠不夠
function paraPlan(us,r){const tag=us[0].tag,N=N_(tag),tr0=paraFree(N,PAZ[r]);let trp=tr0,err='';const ok=[];for(const u of us){const e=paraCheck(u,r)||(trp<PARA_TR?`運輸機只載得動 ${ok.length} 個師(一個師要 ${PARA_TR} 架)。`:null);if(e){err=err||e;continue}ok.push(u);trp-=PARA_TR}
  const v=ok.length?invPow(tag,ok,r):null;return{ok,err,trp:tr0,v,x:v&&v.nD?v.ap/Math.max(1,v.dp*.8):null}}
function paraTxt(v){const x=v.ap/Math.max(1,v.dp*.8);return `空降戰力 ${Math.round(v.ap)}(空降時攻擊力打折),守軍 ${v.nD} 師、防禦 ${Math.round(v.dp)}。空降戰力要超過守軍的 0.8 倍才能成功,目前約為需要的 ${x.toFixed(2)} 倍${x<1?'(不夠:失敗會兵力減半、組織度歸零)':x<1.3?'(勉強,守軍增援就會失敗)':''}。`}
function orderPara(u,dest){const e=paraCheck(u,dest);if(e)return e;const N=N_(u.tag);const w=N.wing[PAZ[dest]];
  const lost=Math.min(w.trp,PARA_LOSS);w.trp-=lost;N.stock.trp=Math.max(0,N.stock.trp-lost);
  N.paraOut=(N.paraOut||[]).filter(o=>o.d>S.day);N.paraOut.push({z:PAZ[dest],n:PARA_TR-PARA_LOSS,d:S.day+PARA_BUSY});u.paraD=S.day;
  u.sea={dst:dest,days:2,inv:atWar(u.tag,S.prov[dest].c),danger:false,from:u.p,route:[],para:true};u.path=[];u.att=null;mvNote(u,'pa');if(typeof evcOut==='function')evcOut(u);return true}
// ---------- 自動部署(AI 與玩家的自動模式) ----------
const HM_IDLE=.25;
/* 每個前線空域的戰鬥機上限:敵機(轟炸機、支援機算一半)的 FT_K 倍,最少 FT_MIN 架再加上戰鬥規模 × FT_V;多的先去支援盟軍有敵機的前線,再剩的留在後方。所有國家和玩家的自動部署相同;CAPT=oldftr 恢復 */
/* 支援盟軍前線的戰鬥機最多占全國的 FT_AL(1940 年英國把 500 架送去法國,本土沒剩多少);其餘留在後方。CAPT=oldal 恢復 */
const FT_K=3,FT_MIN=50,FT_V=5,FT_AL=.3;
/* 盟國土地上的前線:我軍占我方部隊不到 FT_MAIN 時算支援盟軍(1940 年英國只有幾個師在法國,原本整個法國都算自己的前線,飛機全派過去);占到就算自己的前線。看該空域和交戰地點旁邊的我方部隊。CAPT=oldmain 恢復 */
const FT_MAIN=1/3;
function airMain(tag,z){const Q=new Set(AZ[z].p);for(const b of S.battles||[])if((b.at===tag||b.dt===tag)&&PAZ[b.E]===+z){Q.add(b.E);for(const x of NB[b.E])if(x<NL)Q.add(x)}let me=0,all=0;for(const p of Q)for(const u of S.at[p]||[]){if(u.sea||!allied(tag,u.tag))continue;all++;if(u.tag===tag)me++}return!all||me/all>=FT_MAIN-1e-9}
/* 戰況紀錄(每天):每國在每個空域的平均勝算 v(取對數,正的表示我方占優)與規模 n。約看最近一週,不會每天跳動。d:我方正在防守的比例 */
const FW_K=.2,FW_EVEN=1.3,FW_WIN=2;
function airBatDay(){if(!S.exp||window.CAPT==='oldfw')return;const D={};for(const b of S.battles||[]){const n=(b.nAall||0)+(b.nDall||0);if(!(n>0)||!(b.r>0))continue;const l=Math.log(Math.max(.1,Math.min(10,b.r))),z=PAZ[b.E];for(const[t,v,d]of[[b.at,l,0],[b.dt,-l,1]]){if(!t)continue;const X=D[t]=D[t]||{},o=X[z]=X[z]||{n:0,v:0,d:0};o.n+=n;o.v+=v*n;o.d+=d*n}}
  for(const N of Object.values(S.nations)){const X=D[N.tag];if(!X&&!N.abt)continue;if(!N.alive){delete N.abt;continue}const A=N.abt=N.abt||{};for(const z in X||{})if(!A[z])A[z]={n:0,v:X[z].v/X[z].n,d:X[z].d/X[z].n};
    for(const z in A){const o=A[z],x=X&&X[z];o.n=o.n*(1-FW_K)+(x?x.n*FW_K:0);if(x){o.v+=(x.v/x.n-o.v)*FW_K;o.d+=(x.d/x.n-o.d)*FW_K}else if(o.n<.2)delete A[z]}if(!Object.keys(A).length)delete N.abt}}
/* 戰況倍數:勢均力敵或快守不住 ×1.5、穩贏 ×0.7;進攻已經沒希望的不加 */
function airBatF(N,z){const o=N.abt&&N.abt[z];if(!o)return 1;const v=Math.exp(o.v);return v>=FW_WIN?.7:v>=FW_EVEN?1:v>=1/FW_EVEN||o.d>=.5?1.5:1}
/* 首都或本國大城市(勝利點 10 以上)離敵軍 2 格以內的空域 */
function airCoreZ(tag){const r=new Set(),N=N_(tag);for(let i=0;i<NL;i++){if(S.prov[i].c!==tag||!(i===N.capital||PV[i]>=10&&P[i].tag===tag))continue;if(hostileAdj(tag,i)||NB[i].some(x=>x<NL&&(atWar(tag,S.prov[x].c)||hostileAdj(tag,x))))r.add(PAZ[i])}return r}
function aiAir(N){if(!AIR_KEYS.some(k=>(N.stock[k]||0)>=1)){N.wing={};return}
  const tag=N.tag;const reach=airReach(tag);
  const front={},home={},ind={},naval={};const why={};const indP=[];const enSeen=new Set(),tzSeen=new Set();
  // 前線空域的權重:實際交戰(按參戰師數)為主,其次是緊鄰的敵軍師數;只和盟軍相鄰、沒有自己部隊參與的空域權重很低
  for(let p=0;p<NL;p++){const q=S.prov[p];const z=PAZ[p];
    if(q.c===tag){const f=q.civ+q.mil+q.dock;if(f)home[z]=(home[z]||0)+f;if(p===N.capital)home[z]=(home[z]||0)+3}
    if(N.war.length&&friendly(tag,p)){let en=0,adj=false;for(const x of NB[p])if(x<NL&&atWar(tag,S.prov[x].c)){adj=true;if(!enSeen.has(x)){enSeen.add(x);for(const u of S.at[x]||[])if(!u.sea&&atWar(tag,u.tag))en++}}
      if(adj){const own=q.c===tag;const w=why[z]||(why[z]={en:0,bat:0,div:0,own:false});w.en+=en;if(own)w.own=true;front[z]=(front[z]||0)+(own?.3:.05)+en*.4;
        /* 準備進攻的那一邊也算前線:敵方省份在另一個空域、飛得到、我方有部隊在旁邊時,飛機才會先去爭制空權(原本要等開打才算)。所有國家和玩家的自動部署相同;CAPT=oldtz 恢復 */
        if(own&&S.exp&&window.CAPT!=='oldtz'&&(S.at[p]||[]).some(u=>u.tag===tag&&!u.sea))for(const x of NB[p]){if(x>=NL||tzSeen.has(x)||PAZ[x]===z||!reach.has(PAZ[x])||!atWar(tag,S.prov[x].c))continue;tzSeen.add(x);const zx=PAZ[x];let e2=0;for(const u of S.at[x]||[])if(!u.sea&&atWar(tag,u.tag))e2++;const w2=why[zx]||(why[zx]={en:0,bat:0,div:0,own:false});w2.own=true;w2.tz=1;w2.en+=e2;front[zx]=(front[zx]||0)+.3+e2*.4}}}
    if(N.war.length&&atWar(tag,q.c)&&reach.has(z)&&supAt(tag,z)>=.4){const f=q.civ+q.mil+q.dock;if(f)indP.push([p,z,f])}}
  // 戰略轟炸目標:工廠數 ÷ (1 + 離我方主要前線的距離/500 公里),超過 1500 公里不炸;優先炸主戰場附近的工業(原本只看工廠數,會挑遠方沒有防空的城市)
  {const FP=[],FA=[];for(let p=0;p<NL;p++)if(friendly(tag,p)&&NB[p].some(x=>x<NL&&atWar(tag,S.prov[x].c))){FA.push(p);if((S.at[p]||[]).filter(u=>u.tag===tag&&!u.sea).length>=2)FP.push(p)}if(!FP.length)FP.push(...FA);/* 主要前線:我方至少 2 個師駐在的前線省份(避免殖民地零星前線把遠方目標算成「靠近前線」) */const step=Math.max(1,Math.ceil(FP.length/60));const fps=FP.filter((_,i)=>i%step===0);
    const iz={};for(const[p,z,f]of indP){let d=fps.length?1e9:2000;for(const x of fps){const k=km(p,x);if(k<d)d=k}if(d>1500)continue;/* 離主要前線 1500 公里以上不轟炸,轟炸機改去支援前線 */ind[z]=(ind[z]||0)+f/(1+d/500);const o=iz[z]||(iz[z]={fac:0,km:1e9,tp:-1,tf:0});o.fac+=f;o.km=Math.min(o.km,d);if(f>o.tf){o.tf=f;o.tp=p}}
    for(const z in iz){const w=why[z]||(why[z]={en:0,bat:0,div:0,own:false});w.bmb={fac:iz[z].fac,km:Math.round(iz[z].km),sup:supPct(tag,+z),tp:iz[z].tp}}}
  for(const b of (S.battles||[]))if(b.at===tag||b.dt===tag){const z=PAZ[b.E];const d=(b.nAall||0)+(b.nDall||0);front[z]=(front[z]||0)+2+d*.6;const w=why[z]||(why[z]={en:0,bat:0,div:0,own:false});w.bat++;w.div+=d}
  if(S.exp&&window.CAPT!=='oldfw'&&N.war.length){const cz=airCoreZ(tag);for(const z in front){const w=why[z],f=airBatF(N,z),k=cz.has(+z)?1.5:1;if(f*k===1)continue;front[z]*=f*k;if(w){w.fb=f;w.core=k>1}}}
  const alF={};/* 只有盟軍在守的前線 */for(const z in front){const w=why[z];if(front[z]>=1&&w&&!w.own&&w.bat&&S.exp&&window.CAPT!=='oldmain'&&window.CAPT!=='oldftr'&&!airMain(tag,z)){w.sup=1;alF[z]=front[z];continue}/* 只影響戰鬥機;支援機、轟炸機照舊跟著部隊 */if(front[z]<1||w&&!w.own&&!w.bat){if(front[z]>=1)alF[z]=front[z];delete front[z]}}
  for(const[z,v]of Object.entries(home)){const w=why[z]||(why[z]={en:0,bat:0,div:0,own:true});const cap=PAZ[N.capital]===+z;w.home=1;w.fac=Math.round(v-(cap?3:0));w.cap=cap}
  N.airWhy=why;const nvJ=S.exp&&window.CAPT!=='oldnvj'&&!nvOld();
  if(N.war.length)for(const f of S.fleets){if(!atWar(tag,f.tag))continue;const z=SAZ[f.z-NL];if(z>=0&&reach.has(z)&&(nvJ||window.CAPT==='oldnvz'||supAt(tag,z)>=.4))naval[z]=(naval[z]||0)+navStr(f)}
  /* 0.99:自己算划不划算(取代 0.97 的制空權 40%),划算的空域依好處分配。電腦和玩家的自動部署相同;CAPT=oldnvj 恢復 */if(nvJ){const n=(N.stock.nav||0)/Math.max(1,Math.min(3,Object.keys(naval).length));for(const z in naval){const v=n>=1?navWorth(N,+z,n):0;if(v>0)naval[z]=v;else delete naval[z]}}
  /* 玩家手動調整過的空域鎖定:自動部署不改動那裡的飛機,也不把那些飛機算進可分配的數量 */
  /* 設成 0 架的空域沒有飛機紀錄(clipWings 會刪掉),一樣算鎖定 */const LK={};for(const z in (N.airLock||{}))LK[z]=N.wing&&N.wing[z]||{ftr:0,cas:0,bmb:0,nav:0,trp:0};
  const filt=o=>{const r={};for(const[k,v]of Object.entries(o))if(reach.has(+k)&&v>0&&!LK[k])r[k]=v;return r};
  const top=(o,n)=>Object.entries(filt(o)).sort((a,b)=>b[1]-a[1]).slice(0,n);
  const W={};const put=(z,k,v)=>{v=Math.floor(v);if(v<=0)return;W[z]=W[z]||{ftr:0,cas:0,bmb:0,nav:0,trp:0};W[z][k]+=v};
  const spread=(list,k,amt)=>{const tw=list.reduce((a,x)=>a+x[1],0);if(!tw)return false;for(const[z,v]of list)put(z,k,amt*v/tw);return true};
  const st=k=>{let n=N.stock[k]||0;for(const z in LK)n-=LK[z][k]||0;return Math.max(0,Math.floor(n))};
  const fr=top(front,6),hm=top(home,3);
  /* 戰鬥機:前線空域再依敵方在那裡的飛機加權;沒有敵機的空域只要少量就有制空權,不必放滿 */
  const frS=fr.some(([z])=>why[z]&&why[z].sup)?top(Object.fromEntries(Object.entries(front).filter(([z])=>!(why[z]&&why[z].sup))),6):fr;
  const frF=(()=>{const ea={};let te=0;for(const[z]of frS){let e=0;for(const t of N.war){const X=N_(t);const W2=X&&X.wing&&X.wing[z];if(W2)e+=(W2.ftr||0)+.5*((W2.cas||0)+(W2.bmb||0))}ea[z]=e;te+=e}return te>0?frS.map(([z,v])=>[z,v*(.3+2*ea[z]/te)]):frS})();
  /* 後方:有敵機的空域照舊,沒有敵機的只留四分之一,省下的送前線。原本固定 28% 留在後方(羅馬 289 架、敵機 0)。所有國家和玩家的自動部署相同;CAPT=oldhm 恢復 */
  const hmE=S.exp&&window.CAPT!=='oldhm'?hm.map(([z,v])=>{let e=0;for(const t of N.war){const X=N_(t),w=X&&X.wing&&X.wing[z];if(w)e+=(w.ftr||0)+(w.cas||0)+(w.bmb||0)}return[z,e>=1?v:v*HM_IDLE]}):hm;
  if(S.exp&&window.CAPT!=='oldftr'&&N.war.length){const sm=L=>L.reduce((a,x)=>a+x[1],0),tot=st('ftr'),wg=(t,z)=>{const X=N_(t);return X&&X.wing&&X.wing[z]};
    const ea=z=>N.war.reduce((s,t)=>{const w=wg(t,z);return s+(w?(w.ftr||0)+.5*((w.cas||0)+(w.bmb||0)):0)},0);
    const hs=!hm.length?0:frF.length?.28*sm(hmE)/sm(hm):.28;let left=tot*(1-hs),back=tot*hs;
    /* 自己的前線:照權重分,每處到上限為止 */const got={};let open=frF.map(([z,v])=>[z,v,Math.max(FT_MIN+FT_V*(front[z]||0),FT_K*ea(z))]);
    while(left>=1&&open.length){const tw=sm(open);if(!(tw>0))break;let used=0;for(const o of open){const x=Math.min(left*o[1]/tw,o[2]-(got[o[0]]||0));got[o[0]]=(got[o[0]]||0)+x;used+=x}left-=used;const n=open.length;open=open.filter(o=>o[2]-got[o[0]]>=1);if(open.length===n&&used<1)break}
    for(const z in got)put(z,'ftr',got[z]);
    /* 盟軍的前線:補到盟軍戰鬥機加我國的達到上限 */if(left>=1){const nd=Object.entries(filt(alF)).map(([z])=>{let al=0;for(const X of Object.values(S.nations))if(X.alive&&X.tag!==tag&&allied(tag,X.tag)){const w=X.wing&&X.wing[z];if(w)al+=w.ftr||0}const e=ea(z);let bd=0;if(e>=1&&window.CAPT!=='oldfw')for(const b of S.battles||[])if(PAZ[b.E]===+z&&(allied(tag,b.at)||allied(tag,b.dt)))bd+=(b.nAall||0)+(b.nDall||0);return[z,Math.max(0,Math.max(FT_K*e,bd?FT_MIN+FT_V*bd:0)-al)]}).filter(x=>x[1]>=1).sort((a,b)=>b[1]-a[1]).slice(0,4),tw=sm(nd);if(tw>0){const f=Math.min(1,(window.CAPT==='oldal'?left:Math.min(left,FT_AL*(N.stock.ftr||0)))/tw);for(const[z,v]of nd)put(z,'ftr',v*f);left-=tw*f}}
    back+=Math.max(0,left);if(!spread(hmE,'ftr',back)&&!spread(frF,'ftr',back))spread(hm,'ftr',back)}
  else if(N.war.length&&fr.length){const sm=L=>L.reduce((a,x)=>a+x[1],0),hs=hm.length?.28*sm(hmE)/sm(hm):0;spread(frF,'ftr',st('ftr')*(1-hs));if(hs>0)spread(hmE,'ftr',st('ftr')*hs)}else spread(hm,'ftr',st('ftr'));
  if(!(fr.length&&spread(fr,'cas',st('cas'))))spread(hm,'cas',st('cas'));
  const it=top(ind,3);if(!(it.length&&spread(it,'bmb',st('bmb'))))if(!(fr.length&&spread(fr,'bmb',st('bmb'))))spread(hm,'bmb',st('bmb'));
  const nv=top(naval,3);if(!(nv.length&&spread(nv,'nav',st('nav'))))spread(hm,'nav',st('nav'));
  if(fr.length)put(fr[0][0],'trp',st('trp'));else if(hm.length)put(hm[0][0],'trp',st('trp'));
  for(const z in LK)W[z]=LK[z];
  N.wing=W}
/* 鎖定的前線空域飛機快打光:自動部署不會補,提醒玩家。條件:我國鎖定、我國有 5 個以上的師在那裡和敵軍相鄰、敵方戰鬥機 100 架以上、我國不到敵方的一成、別的空域還有 100 架以上可以調 */
function lockLow(N){if(!N.airAuto||!N.airLock||!N.war.length)return[];const Z=Object.keys(N.airLock).filter(z=>N.airLock[z]);if(!Z.length)return[];const tot=Object.values(N.wing||{}).reduce((s,w)=>s+(w.ftr||0),0);
  const L=[];for(const z of Z){const my=(N.wing[z]&&N.wing[z].ftr)||0;if(tot-my<100)continue;let en=0;for(const X of Object.values(S.nations))if(X.alive&&atWar(N.tag,X.tag))en+=(X.wing&&X.wing[z]&&X.wing[z].ftr)||0;if(en<100||my>=en*.1)continue;
    let n=0;for(const u of S.units)if(u.tag===N.tag&&!u.sea&&PAZ[u.p]===+z&&NB[u.p].some(q=>q<NL&&atWar(N.tag,S.prov[q].c)))n++;if(n>=5)L.push({z:+z,my:Math.floor(my),en:Math.floor(en),n})}return L.sort((a,b)=>b.en-a.en)}
/* 空軍頁的一句建議(所有國家相同):戰鬥機最值得放的一個空域。只列我軍正和敵軍接觸、敵方有制空優勢的空域;
   算出要幾架才能把敵方的優勢壓到三分之一以下,再比「壓低的優勢 × 我軍師數 ÷ 架數」。沒有就回傳 null。數字用空域公式,不含地形與天氣 */
function airEdge(own,en,cO,cE){const s=(own+1)/(own+en+2),c=(x,q)=>Math.min(.15,x*(.35+.65*q)*q/440);return(1+.3*(1-s)-.15+c(cE,1-s))/(1+.3*s-.15+c(cO,s))-1}
const AIR_STEP=[20,30,50,80,100,150,200,300,400,500,700,1000,1500,2000];
function airTip(N){if(!S.exp||!N.war.length||!S.zair)return null;const tag=N.tag,q=airQ(N)*fuelMult(N),dv={};
  for(const u of S.units){if(u.tag!==tag||u.sea)continue;if(u.att!=null||NB[u.p].some(x=>x<NL&&hostileUnits(tag,x).length)){const z=PAZ[u.p];dv[z]=(dv[z]||0)+1}}
  const have=Math.floor(N.stock.ftr||0),reach=airReach(tag);let best=null;
  for(const zs in dv){const z=+zs,r=S.zair[z];if(!r||!reach.has(z))continue;let own=0,en=0,cO=0,cE=0;
    for(const t in r.F){if(allied(tag,t))own+=r.F[t];else if(atWar(tag,t))en+=r.F[t]}if(en<5)continue;const s=(own+1)/(own+en+2);
    for(const t in r.C){if(allied(tag,t))cO+=r.C[t]/(.35+.65*s);else if(atWar(tag,t))cE+=r.C[t]/(.35+.65*(1-s))}
    const a0=airEdge(own,en,cO,cE);if(a0<.05)continue;const k=Math.max(.1,q*zoneFtr(N,z));
    const n=AIR_STEP.find(x=>airEdge(own+x*k,en,cO,cE)<=a0/3);if(!n)continue;const a1=airEdge(own+n*k,en,cO,cE);
    const mine=((N.wing&&N.wing[z]&&N.wing[z].ftr)||0),loss=30*Math.min((mine+n)*.012,en*.0011/Math.max(.5,airQ(N))),v=(a0-a1)*dv[z]/n;
    if(!best||v>best.v)best={z,v,n,a0,a1,loss,en,div:dv[z],mine}}
  if(!best)return null;const mult=(1-N.raid)*(1-N.bombDmg)*stabMult(N)*mobMult(N);best.fac=Math.max(1,Math.ceil(best.loss/(30*Math.max(.1,mult)/eqCost(N,'ftr'))));best.have=have;return best}
