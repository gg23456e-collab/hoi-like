// 遊戲核心:狀態、模擬、戰鬥、生產、外交
'use strict';
let MAP, NL, P, Z, NB, PV, PT, S;
const DAY0 = Date.UTC(1936,0,1);
const PURGE_END = Math.round((Date.UTC(1942,5,1)-Date.UTC(1936,0,1))/864e5);
const rnd = ()=>Math.random();
// 依情境決定的隨機數:同一局(同一個 S.seed)裡,同樣的情境(例如「某天、某個師、某場戰鬥」)永遠得到同樣的數字,
// 不受其他地方多抽或少抽隨機數影響。改了某個系統,其他系統的隨機結果不會跟著錯開(方便比較不同版本)
function rh(...k){let s=(S&&S.seed||0)+'|'+k.join('|'),h1=0xdeadbeef,h2=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677)}
  h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);
  return((2097151&h2)*4294967296+(h1>>>0))/9007199254740992}
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
// 效能:記住最近一次換算的日子(每天會被呼叫上萬次);每次仍回傳新物件
let DATE_C=null;
function dateOf(d){let c=DATE_C;if(!c||c.k!==d){const t=new Date(DAY0+d*864e5);c=DATE_C={k:d,y:t.getUTCFullYear(),m:t.getUTCMonth()+1,d:t.getUTCDate()}}return{y:c.y,m:c.m,d:c.d}}
function dstr(d){const t=dateOf(d);return`${t.y}年${t.m}月${t.d}日`}
function dayOf(y,m,d){return Math.round((Date.UTC(y,m-1,d)-DAY0)/864e5)}
/* 和會扶植的傀儡政府換名字(例如「波蘭親德政府」):N.pup = 扶植它的國家;脫離宗主國後自動恢復原名。開局就有的附屬國不改名,所有國家相同 */
const PUP_AB={GER:'德',JAP:'日',ITA:'義',ENG:'英',FRA:'法',USA:'美',SOV:'蘇',CHI:'中'},PUP_N={PRC:'延安',SHX:'山西',GXC:'廣西',XSM:'西北',CHI:'中國',SOV:'俄羅斯'};
const nm0=tag=>NATION_DEF[tag]?NATION_DEF[tag][0]:tag;
const pupName=(t,o)=>`${PUP_N[t]||nm0(t)}親${PUP_AB[o]||nm0(o)}政府`;
function nm(tag){if(!NATION_DEF[tag])return tag;const N=typeof S!=='undefined'&&S&&S.nations&&S.nations[tag];return N&&N.pup&&N.pup===N.over&&(N.alive||N._capN===S.day||S.conf&&S.conf.t===tag/* 投降當天與和會期間沿用投降前的名字 */)?pupName(tag,N.pup):NATION_DEF[tag][0]}
function SEA(id){return Z[id-NL]}

/* 1936 年的歷史歸屬修正(0.51)。原始地圖有些地方照 1920 年的邊界畫:伊茲密爾屬希臘、東土耳其屬蘇聯和法國。[省份, 歸屬, 新名稱]
   mapOwn(1) 套用,mapOwn(0) 還原:舊存檔維持開局時的歸屬(S.ownV) */
const MAP_OWN=[[50,'TUR'],[155,'TUR'],[181,'TUR'],[302,'TUR'],[966,'TUR'],[971,'TUR'],[972,'TUR','阿德亞曼'],[973,'TUR','哈卡里'],[976,'TUR','馬拉什'],
  [504,'GER'],[989,'ENG','安曼'],[1153,'ENG'],[1122,'YEM'],[603,'ENG'],[327,'ENG'],[1253,'AST'],
  [248,'TUR'],[591,'SOV'],[829,'CHI']];
function mapOwn(v){for(const[i,t,n]of MAP_OWN){const p=P[i];p.tag=v?t:p.tag0;p.name=v&&n||p.name0}}
function initMap(m){
  MAP=m;NL=m.nLand;P=m.prov;Z=m.sea;
  // 1936 年的歷史邊界修正:熱河(1933 年併入滿洲國)與興安東部屬於滿洲國
  for(const p of P)if(p.tag==='CHI'&&(p.c&&p.c.length?['承德','赤峰'].includes(p.c[0][0]):false||['開魯','烏珠穆沁'].includes(p.name)))p.tag='MAN';
  for(const p of P){p.tag0=p.tag;p.name0=p.name}mapOwn(1);
  NB=P.map(p=>new Set(p.n));
  for(const[a,b]of m.straits){NB[a].add(b);NB[b].add(a)}
  NB=NB.map(s=>[...s]);
  PV=P.map(p=>1+p.c.reduce((a,c)=>a+c[1],0));
  PT=P.map((p,i)=>p.c.some(c=>c[1]>=10)?'urban':p.t);
  buildAirZones();buildResources();
}
function provByCity(name){for(const p of P)if(p.c.some(c=>c[0]===name))return p.id;return -1}
// 距離(公里,換算成舊版地圖像素 ×3.25)
const KM=new Map();
function km(a,b){const A=P[a],B=P[b];const r=Math.PI/180;const dl=(B.lat-A.lat)*r,dn=(B.lon-A.lon)*r;const h=Math.sin(dl/2)**2+Math.cos(A.lat*r)*Math.cos(B.lat*r)*Math.sin(dn/2)**2;return 12742*Math.asin(Math.min(1,Math.sqrt(h)))}
function dist(a,b){return km(a,b)/3.25}
function wrapDX(dx){const W=MAP.W;if(dx>W/2)dx-=W;else if(dx<-W/2)dx+=W;return dx}
function colonial(tag,p){const q=P[p];
  if(tag==='ENG')return !(q.lon<2&&q.lon>-11&&q.lat>49.8&&q.lat<61);
  if(tag==='FRA')return !(q.lon>-5.5&&q.lon<10&&q.lat>41.2&&q.lat<51.5);
  if(tag==='ITA')return q.lat<36.6||q.lon>19.5;
  if(tag==='SPA')return q.lat<36||q.lon<-10;
  if(tag==='POR')return q.lat<36.8||q.lon<-10;
  if(tag==='NET'||tag==='BEL')return q.lat<49;
  if(tag==='DEN')return q.lon<7;
  if(tag==='USA')return q.lon<-125||q.lat<24.5||q.lon>-60;
  if(tag==='JAP')return q.lon<129.4||q.lat<30.5;
  return false}

// ---------- 新遊戲 ----------
function newGame(player,opt){if(typeof BT!=="undefined")BT.clear();mapOwn(1);
  S={v:5,ownV:1,mapV:typeof MAP_V!=='undefined'?MAP_V:3,seed:(Math.random()*4294967296)>>>0,exp:!!(opt&&opt.exp),day:0,player,speed:0,nations:{},prov:[],units:[],fleets:[],fac:JSON.parse(JSON.stringify(FACTIONS0)),wt:8,nid:1,fired:{},log:[],over:false,warStart:{},peaceT:{}};applyTechReq();
  const owned={};P.forEach(p=>{(owned[p.tag]=owned[p.tag]||[]).push(p.id)});
  S.prov=P.map(p=>({o:p.tag,c:p.tag,civ:0,mil:0,dock:0,sl:TERRAIN[PT[p.id]].slots+Math.floor(PV[p.id]/4)}));
  for(const[tag,d]of Object.entries(NATION_DEF)){
    if(!owned[tag])continue;
    const N={tag,alive:true,ideo:d[2],leader:d[3],major:!!d[15],mp:d[7],mpm:(typeof window!=='undefined'&&window.CAPT==='oldmpm'&&MPM_OLD[tag])||d[8],slots:d[14],
      stock:{inf:d[9]>10?400:120,art:30,tank:d[10]?80:0,ftr:d[11],bmb:d[12],cas:AIR0[tag]?AIR0[tag][0]:0,nav:AIR0[tag]?AIR0[tag][1]:0,trp:0,mot:0,mtank:0,htank:0},airAuto:true,wing:{},
      lines:[],ships:[],cons:[],train:[],res:[],done:[],war:[],guar:[],just:null,justDone:null,ai:tag!==player,lend:0,raid:0,bombDmg:0,stat:{lostDiv:0,killDiv:0}};
    let cap=MAP.caps[tag];if(cap==null||P[cap].tag!==tag)cap=owned[tag].sort((a,b)=>PV[b]-PV[a])[0];N.capital=cap;N.over=OVERLORD[tag]||null;
    const STT=startTechSet();const st=new Set([...STT._all,...(N.major?STT._major:[]),...(STT[tag]||[])]);N.done=[...st];
    S.nations[tag]=N;
    // 工廠分配
    const pl=owned[tag];
    const dist3=(n,list,wf)=>{if(!n||!list.length)return[];const w=list.map(wf);const tw=w.reduce((a,b)=>a+b,0)||1;const raw=w.map(x=>x/tw*n);const res=raw.map(Math.floor);let left=n-res.reduce((a,b)=>a+b,0);const ord=raw.map((r,i)=>[r-res[i],i]).sort((a,b)=>b[0]-a[0]);for(let k=0;k<left;k++)res[ord[k%ord.length][1]]++;return res};
    const wf=p=>(PV[p]+.6)*(colonial(tag,p)?.12:1);
    dist3(d[4],pl,wf).forEach((v,i)=>S.prov[pl[i]].mil+=v);
    dist3(d[5],pl,wf).forEach((v,i)=>S.prov[pl[i]].civ+=v);
    const coast=pl.filter(p=>P[p].s.length);
    dist3(d[6],coast,wf).forEach((v,i)=>S.prov[coast[i]].dock+=v);
    for(const p of pl){const q=S.prov[p];q.sl=Math.max(q.sl,q.civ+q.mil+q.dock+1)}
    // 生產線
    N.cMil=d[4];
    autoLines(N);
  }
  // 初始要塞
  /* 馬奇諾防線(法德邊境)是當時最堅固的防線,新規則下為 3 級;CAPT=oldmag 恢復 2 級 */const FORTS=[['FRA',['GER'],S.exp&&!(typeof window!=='undefined'&&window.CAPT==='oldmag')?3:2],['GER',['FRA'],2],['CZE',['GER','AUS'],2],['FIN',['SOV'],2],['BEL',['GER'],1],['SOV',['POL','ROM','LAT','EST'],1],['ITA',['FRA','YUG'],1],['GRE',['BUL'],2],['SWI',['GER','ITA','FRA'],2]];
  S.prov.forEach((q,i)=>{q.fort=0;for(const[t,nb,l]of FORTS)if(q.o===t&&NB[i].some(x=>nb.includes(S.prov[x].o))&&(t!=='FIN'||P[i].lat<62.5))q.fort=Math.max(q.fort,l)});
  for(const f of Object.values(S.fac))f.m=f.m.filter(t=>S.nations[t]);
  for(const N of Object.values(S.nations)){N.fac=null;for(const[k,f]of Object.entries(S.fac))if(f.m.includes(N.tag))N.fac=k}
  // 部隊配置
  for(const N of Object.values(S.nations)){const d=NATION_DEF[N.tag];
    const pl=owned[N.tag];
    const w=pl.map(p=>{let b=0;for(const q of NB[p])if(P[q].tag!==N.tag)b+=S.nations[P[q].tag]&&S.nations[P[q].tag].major?3:1.2;return (PV[p]*.4+b+.3)*(colonial(N.tag,p)?.35:1)});
    const tw=w.reduce((a,b)=>a+b,0);
    const place=(n,type)=>{for(let k=0;k<n;k++){let r=rh('pl',N.tag,type,k)*tw,i=0;while(r>w[i]&&i<w.length-1){r-=w[i];i++}addUnit(N.tag,type,pl[i])}};
    place(d[9],'inf');place(d[10],'arm');
    if(S.exp)genStart(N);/* 裝備代數:開局庫存與部隊的代數 */
    // 1936 年:日本中國駐屯軍與關東軍前進部隊,駐紮在熱河(承德)一帶
    if(N.tag==='JAP'){const c=provByCity('承德');if(c>=0&&S.prov[c].o==='MAN'){const us=S.units.filter(u=>u.tag==='JAP'&&u.type==='inf').slice(0,3);for(const u of us)u.p=c}}
    // 艦隊
    const sh=d[13];if(sh.some(x=>x>0)){
      let bases=FLEET_BASES[N.tag];if(!bases){const c=pl.filter(p=>P[p].s.length).sort((a,b)=>PV[b]-PV[a])[0];bases=c!=null?[[null,1,c]]:[]}
      let first=true;
      bases=bases.map(([c,f,pp])=>[c,f,pp!=null?pp:provByCity(c)]).filter(b=>b[2]>=0&&P[b[2]].s.length);
      if(!bases.length){const c=pl.filter(p=>P[p].s.length).sort((a,b)=>PV[b]-PV[a])[0];if(c!=null)bases=[[null,1,c]]}
      const fs=bases.reduce((a,b)=>a+b[1],0)||1;bases=bases.map(b=>[b[0],b[1]/fs,b[2]]);
      for(const[city,frac,p]of bases){const z=P[p].s[0];
        const ships={};SHIP_KEYS.forEach((k,i)=>ships[k]=k==='ss'?0:Math.round(sh[i]*frac));
        if(SHIP_KEYS.some(k=>ships[k]))addFleet(N.tag,z,ships,'patrol');
        if(first){N.homeZone=z;const ss={dd:0,cl:0,bb:0,cv:0,ss:sh[4]};if(sh[4])addFleet(N.tag,z,ss,'patrol');first=false}}
    }
    if(N.homeZone==null){const c=pl.find(p=>P[p].s.length);if(c!=null)N.homeZone=P[c].s[0]}
  }
  for(const N of Object.values(S.nations))if(N.over&&!S.nations[N.over])N.over=null;
  if(S.exp&&S.nations.ITA&&S.nations.ETH)ethDeploy();
  if(S.nations.ITA&&S.nations.ETH){S.nations.ITA.war.push('ETH');S.nations.ETH.war.push('ITA');S.warStart['ETH-ITA']=0;(S.warBy=S.warBy||{})['ETH-ITA']='ITA'}S.aggrD=0;/* 從哪一天開始記 S.aggr */
  initGenerals();if(S.exp)initPeople2();for(const N of Object.values(S.nations)){N.pp=50;N.adv=[];N.tpl=defaultTpls();N.trade=[];N.focus={cur:null,prog:0,done:[]};initMorale(N);organize(N)}
  if(S.exp)initSpirits();
  refreshAll();resTick();
  log(`你開始以${nm(player)}進行遊戲。`,'big');
}
function makeNation(tag){if(S.nations[tag]){S.nations[tag].alive=true;return S.nations[tag]}const d=NATION_DEF[tag];
  const N={tag,alive:true,ideo:d[2],leader:d[3],major:!!d[15],mp:d[7],mpm:(typeof window!=='undefined'&&window.CAPT==='oldmpm'&&MPM_OLD[tag])||d[8],slots:d[14],stock:{inf:100,art:10,tank:0,ftr:0,bmb:0,cas:0,nav:0,trp:0,mot:0,mtank:0,htank:0},airAuto:true,wing:{},
    lines:[],ships:[],cons:[],train:[],res:[],done:[...startTechSet()._all],war:[],guar:[],just:null,justDone:null,ai:true,lend:0,raid:0,bombDmg:0,stat:{lostDiv:0,killDiv:0},fac:null,over:null,capital:0,cMil:0};
  S.nations[tag]=N;return N}
/* 1936 年 1 月的衣索比亞戰場(0.44):雙方開局兵力照史實固定。衣軍主力在北方擋住從厄利垂亞南下的義軍,南方只有少數部隊;義軍主力在阿斯馬拉,摩加迪休是次要方向。
   原本義軍在東非的師數是隨機的(1~6),衣軍首都只有 1 個師,義軍從阿斯馬拉一步就到首都,1/10 就結束 */
const ETH_DEP={ETH:[['馬卡萊',4],['德塞',4],['阿迪斯阿貝巴',3],['哈勒爾',1],['季馬',1]],ITA:[['摩加迪休',1],['阿斯馬拉',4]]};
function ethDeploy(){const pid=n=>P.findIndex((x,i)=>i<NL&&pname(i)===n);
  for(const t of['ETH','ITA']){const D=ETH_DEP[t].map(([n,k])=>[pid(n),k]).filter(d=>d[0]>=0);const us=S.units.filter(u=>u.tag===t&&u.type==='inf'&&(t==='ETH'||P[u.p].lat<16&&P[u.p].lon>32));let k=0;
    for(const[p,n]of D)for(let j=0;j<n;j++){if(us[k])us[k].p=p;else addUnit(t,'inf',p);k++}
    for(;k<us.length;k++)us[k].p=t==='ITA'?S.nations.ITA.capital:S.nations.ETH.capital}}
function addUnit(tag,type,p,str=1,org=1,tp){const u={id:S.nid++,tag,type,tp:tp||type,p,str,org,path:[],prog:0,att:null,entr:0,sea:null};S.units.push(u);return u}
function addFleet(tag,z,ships,mis){const f={id:S.nid++,tag,z,ships:{...ships},dmg:{dd:0,cl:0,bb:0,cv:0,ss:0},path:[],prog:0,mis:mis||'patrol'};S.fleets.push(f);return f}

// ---------- 關係 ----------
function N_(t){return S.nations[t]}
function alive(t){const n=S.nations[t];return n&&n.alive}
function atWar(a,b){const n=S.nations[a];return !!n&&n.war.includes(b)}
function allied(a,b){if(a===b)return true;const A=S.nations[a],B=S.nations[b];return !!(A&&B&&A.fac&&A.fac===B.fac)}
/* 測試開關可以一次關好幾條:CAPT='a,b' */const capOff=k=>typeof window!=='undefined'&&!!window.CAPT&&String(window.CAPT).split(',').includes(k);
function friendly(tag,p){const c=S.prov[p].c;return c===tag||withus(tag,c)}
// 新版:斷補給的部隊不能進入敵方控制的省份(不能推進、佔領或進攻);例外:目標省份緊鄰我方有補給的省份(往自己的防線突圍)。所有國家相同
function noSupBlock(u,nx){if(!S.exp||u.sea||(typeof window!=='undefined'&&window.CAPT==='nosupadv'))return false;if(!atWar(u.tag,S.prov[nx].c)&&!hostileAt(u.tag,nx))return false;if(inSupply(u))return false;
  const s=S.sup&&S.sup[u.tag];if(!s)return false;for(const q of NB[nx])if(q<NL&&q!==u.p&&friendly(u.tag,q)&&s[q]>0)return false;return true}
/* 交戰國的省份裡有它的盟友駐軍,而我國和這些盟友沒有交戰:駐軍合計 2 個師以上就擋住,要先對駐軍國宣戰才能進去(0.47,所有國家相同;CAPT=oldguest 恢復) */
const GUEST_MIN=2;function guestBlock(tag,p){if(!S.exp||window.CAPT==='oldguest')return null;const l=S.at&&S.at[p];if(!l||l.length<GUEST_MIN)return null;const c=S.prov[p].c;let n=0;const by={};for(const u of l){const t=u.tag;if(u.dead||t===c||t===tag||atWar(tag,t)||allied(tag,t)||!allied(t,c))continue;n++;by[t]=(by[t]||0)+1}
  return n>=GUEST_MIN?{n,ts:Object.keys(by).sort((a,b)=>by[b]-by[a])}:null}
function canEnter(tag,p){const c=S.prov[p].c;return c===tag||withus(tag,c)||atWar(tag,c)&&!guestBlock(tag,p)}
/* 不能進入的原因 */function enterWhy(tag,p){const c=S.prov[p].c,g=atWar(tag,c)&&guestBlock(tag,p);return g?`${pname(p)}有${nm(c)}的盟友${g.ts.map(nm).join('、')}駐軍(${g.n} 個師),我國和${g.ts.length>1?'它們':nm(g.ts[0])}沒有交戰,不能直接進去。要先對${g.ts.length>1?'它們':nm(g.ts[0])}宣戰,或等駐軍離開。`:''}
function hostileAt(tag,p){const l=S.at[p];if(!l)return false;for(const u of l)if(atWar(tag,u.tag)&&!u.sea)return true;return false}
function hostileUnits(tag,p){return (S.at[p]||[]).filter(u=>!u.sea&&atWar(tag,u.tag))}
function rebuildIndex(){S.at={};for(const u of S.units){if(u.sea)continue;(S.at[u.p]=S.at[u.p]||[]).push(u)}}

// ---------- 科技修正 ----------
function has(N,id){return N.done.includes(id)}
function mods(N){if(N._m&&N._mv===N.done.length)return N._m;N._m=null;const h=id=>has(N,id)?1:0;
  /* 新版規則:步兵武器、火砲、坦克改成裝備代數(看部隊實際拿的裝備),不再是研究完全軍加成;火箭砲維持全軍攻擊 +8% */
  const gx=S&&S.exp;
  const m={infAD:gx?1+.05*h('sup1'):1+.1*(h('inf1')+h('inf2')+h('inf3')+h('inf4'))+.05*h('sup1'),armAD:gx?1:1+.2*h('arm2')+.2*h('arm3')+.25*h('arm4')+.1*(h('arm1b')+h('arm2b'))+.15*h('arm3b'),
    allAtk:1+.08*((gx?0:h('art2')+h('art3'))+h('art4'))+.1*h('mob3')+.05*h('mob4'),allDef:1+.1*h('dfn1')+.1*h('dfn2')+.15*h('dfn3')+.1*h('dfn4'),armAtk:1+.1*h('mob1')+.15*h('mob2')+.15*h('mob4'),
    org:1+.1*h('mob2')+.1*h('dfn2'),prodCap:.5+.1*(h('ind1')+h('ind2')+h('ind3')+h('ind4')+h('ind5')),cons:1+.15*(h('con1')+h('con2')+h('con3')+h('con4')),
    res:1+.1*h('res1'),slots:Math.min(6,N.slots+h('res2')+h('res3')),air:1+.25*h('ftr2')+.4*h('ftr3')+.1*h('radar')+.1*(h('gci')+h('nf1')+h('ad1'))+.15*(h('ftr2b')+h('ad2')),bomb:1+.3*h('bmb2')+.4*h('bmb3')+.4*h('jetb')+.2*h('sb1')+.25*h('sb2'),cas:1+.3*h('cas2')+.3*h('cas3')+.2*h('cs1')+.25*h('cs2'),navb:1+.3*h('navb2')+.3*h('navb3')+.1*h('cv2')+.2*h('cvd1')+.25*h('cvd2'),nav:1+.2*h('nav2')+.15*h('radar')+.1*(h('bb2')+h('dd2')+h('cv2')+h('cv3')+h('fd1')+h('fd2')),sub:1+.4*h('ss2')+.3*h('ss3')+.2*h('trd1')+.25*h('trd2')};
  /* 新版科技樹(techx.js):同一批 key,換成新科技的數字 */
  if(gx)Object.assign(m,{infAD:1+.05*(h('sup1')+h('sup2')),armAD:1,
    allAtk:1+.08*h('art4')+.05*(h('mob2')+h('staff')+h('radio')+h('fp3')+h('fp6')+h('ms1')+h('ms6'))+.1*(h('mob3')+h('fp5')+h('ms5')),
    allDef:1+.1*(h('dfn1')+h('mob4')+h('fp6')+h('ms6'))+.15*(h('flexd')+h('fp2')+h('fp4')+h('ms4')),
    armAtk:1+.15*(h('mob1')+h('mob2')+h('mob4')),org:1+.1*(h('staff')+h('mob2')+h('fp3')),res:1+.1*(h('res1')+h('sci'))+(N.resB||0),/* 國策:研究速度 */
    air:1+.25*h('ftr2')+.15*h('ftr2b')+.4*h('ftr3')+.1*(h('nf1')+h('ad1')+h('airad'))+.15*h('ad2'),
    navb:1+.3*(h('navb2')+h('navb3'))+.1*(h('cv2')+h('airad'))+.2*h('cvd1')+.25*h('cvd2'),
    nav:1+.05*(h('dd2')+h('dd3')+h('cl2')+h('cl3')+h('ca1')+h('ca2')+h('bb3')+h('refit'))+.1*(h('bb2')+h('cv2')+h('cv3')+h('radar')+h('fd1')+h('fd2')),
    infAtk:.1*h('ms2'),artDivAtk:.1*h('fp1'),reinf:.25*h('ms2')+.15*h('std'),reinfMp:.15*h('penic'),supFloor:h('depot')?.7:.6,noSupPen:h('rrep'),lnd2:h('lnd2')});
  peopleMods(N,m);if(typeof spiritMods==='function')spiritMods(N,m);
  if(gx){const ad=(k,v)=>{if(v)m[k]=(m[k]||0)+v};ad('supStep',h('radio')+h('truck')+h('rail'));ad('mpm',.1*h('ms1')+.05*h('women'));ad('milOut',.03*h('women'));
    ad('consumer',-.05*h('ration'));ad('bombRed',.15*h('civd'));ad('winter',.5*h('mtn1'));ad('atkOrgLoss',-.15*h('ms3'))}
  N._m=m;N._mv=N.done.length;return m}
function techCost(N,id,y0/* 用哪一年算,預設今年 */){const t=TECH[id];const y=y0||dateOf(S.day).y;const ahead=Math.max(0,t.y-y);return Math.round(90*(1+(S.exp&&!(typeof window!=='undefined'&&window.T_OFF&&T_OFF.ahead)?1:.5)*ahead)*/* 新版:每提前一年 +100% */(N.major?1:1.1)*(N.rboost&&N.rboost[t.l]||1))}
const TECH_DONE={land1(N){S.prov.forEach((q,i)=>{if(q.o===N.tag&&P[i].tag===N.tag)q.sl++})}};
// 測試版的科技前置(整理過:每條路線只有開頭沒有前置;學說之後另做)。開新局或讀檔時依 S.exp 套用,舊版不變。
const TECH_REQ_EXP={art1:['inf1'],bmb1:['ftr1'],cas1:['ftr1'],navb1:['bmb1'],para1:['bmb1'],bb1:['cl1'],ss1:['dd1'],cv1:['bb1','navb1'],bb2:['bb1','nav2'],
  lnd1:['dd1'],con1:['ind1'],res1:['ind1'],aa1:['art1']};
const TECH_REQ0=Object.fromEntries(TECHS.map(t=>[t.id,t.r.slice()]));
function applyTechReq(){if(typeof useTechSet==='function'){useTechSet(!!(S&&S.exp));/* 讀舊存檔:研究中的科技不在這套科技樹就拿掉 */if(S&&S.nations)for(const N of Object.values(S.nations))if(N.res)N.res=N.res.filter(r=>TECH[r.id]);if(S&&S.exp)return}/* 新版規則用新科技樹(techx.js) */for(const t of TECHS)t.r=(S&&S.exp&&TECH_REQ_EXP[t.id]||TECH_REQ0[t.id]).slice()}
/* 研究完成的自動暫停:30 天內只停一次,但槽都補上(或沒有可研究的科技)就重新算,下一次完成照常暫停 */
function resRefill(N){if(S.apD&&S.apD.res!=null&&(N.res.length>=mods(N).slots||!Object.keys(TECH).some(id=>techAvail(N,id))))delete S.apD.res}
function techAvail(N,id){const t=TECH[id];return !!t&&!has(N,id)&&t.r.every(r=>has(N,r))&&!N.res.some(r=>r.id===id)&&!(t.g&&docBlocked(N,id))/* 陸軍學說三選一 */}

// ---------- 工業 ----------
/* 還在打內戰的國民軍。舊存檔沒有記錄起兵時的土地,用「原屬西班牙、但擁有者不是共和政府」的省份代替 */
function cwNation(){const N=S.scw&&S.nations.NSP;if(!N||!N.alive)return null;if(!N.homeP){N.homeP=[];S.prov.forEach((q,i)=>{if(P[i].tag==='SPA'&&q.o!=='SPA')N.homeP.push(i)})}return N.homeP.length?N:null}
/* 國民軍守住起兵時土地的比例(按勝利點) */
function cwHold(){const N=cwNation();if(!N)return 0;let a=0,b=0;for(const i of N.homeP){a+=PV[i];const c=S.prov[i].c;if(c==='NSP'||allied('NSP',c))b+=PV[i]}return a?b/a:0}
function refreshAll(){
  for(const N of Object.values(S.nations)){N.cMil=0;N.cCiv=0;N.cDock=0;N.vp=0;N.vpOwn=0;N.vpLost=0;N.hOwn=0;N.hLost=0;N.provs=0}const CW=cwNation();
  S.prov.forEach((q,i)=>{const C=S.nations[q.c],O=S.nations[q.o];
    if(C){const f=(q.c===q.o?1:.3)*occMult(i);C.cMil+=q.mil*f;C.cCiv+=q.civ*f;C.cDock+=q.dock*f;C.vp+=PV[i];C.provs++}
    const K=S.nations[P[i].tag];if(K&&K.alive){K.vpOwn+=PV[i];const ls=q.c!==P[i].tag&&!allied(P[i].tag,q.c);if(ls)K.vpLost+=PV[i];/* 本土(不含殖民地):本土危急用 */if(!colonial(P[i].tag,i)){K.hOwn+=PV[i];if(ls)K.hLost+=PV[i]}}
    /* 內戰分出來的政權:起兵時的土地就是它的本土(地圖上仍標成原國家,原本失去勝利點永遠算 0%) */if(CW&&CW.homeP.includes(i)){CW.hOwn+=PV[i];if(q.c!==CW.tag&&!allied(CW.tag,q.c))CW.hLost+=PV[i]}});
  for(const N of Object.values(S.nations)){N.cMil=Math.floor(N.cMil);N.cCiv=Math.floor(N.cCiv);N.cDock=Math.floor(N.cDock)}
  S.dirtyMap=true;
}
function lineFactories(N){return N.lines.reduce((a,l)=>a+l.f,0)}
// 玩家勾選「新工廠自動補進生產線」:閒置的軍工廠依現有生產線的比例補進去,不改動已排好的部分;沒有任何生產線時才用自動分配
// 自動補進:只補「新增的」軍工廠(新建、國策給的、收復或搬遷回來的);玩家自己空出來的留給玩家。all=true(剛勾選時)補全部閒置
// 照「原本的產線比例」(N.lineW:失去工廠前的分配)補,降到 0 的產線也會補回來;玩家手動調整或按自動分配後,以新的分配為準
function fillIdleLines(N,all){const av=availMil(N),used=lineFactories(N),idle=av-used;const prev=N._avSeen;N._avSeen=av;if(idle<=0)return 0;
  const n=all||prev==null?idle:Math.min(idle,Math.max(0,av-prev));if(n<=0)return 0;
  const W=N.lineW||Object.fromEntries(N.lines.filter(l=>l.f>0).map(l=>[lineKey(l),l.f]));const keys=Object.keys(W).filter(k=>W[k]>0);
  if(!keys.length){autoLines(N);return idle}
  for(const k of keys)if(!lineByKey(N,k))N.lines.push(lineFromKey(N,k));
  const L=keys.map(k=>lineByKey(N,k)),tw=keys.reduce((a,k)=>a+W[k],0),tot=used+n;
  for(let j=0;j<n;j++){let best=null,bd=-1e9;for(let i=0;i<L.length;i++){const d=W[keys[i]]/tw*tot-L[i].f;if(d>bd){bd=d;best=L[i]}}best.f++}return n}
// 造船廠自動補進(和軍工廠同一規則):只補新增的造船廠,先補到現有造艦項目(每項最多 10 座),都滿了再照最後一項的艦種開新項目;沒有任何造艦項目時留給玩家
function fillIdleDocks(N,all){const prev=N._dkSeen;N._dkSeen=N.cDock;const used=N.ships.reduce((a,s)=>a+Math.min(10,s.d||5),0);const free=N.cDock-used;if(free<=0||!N.ships.length)return 0;
  let n=all||prev==null?free:Math.min(free,Math.max(0,N.cDock-prev));if(n<=0)return 0;const g=n;
  for(const s of N.ships){if(n<=0)break;const add=Math.min(10-Math.min(10,s.d||5),n);if(add>0){s.d=Math.min(10,s.d||5)+add;n-=add}}
  const t=N.ships[N.ships.length-1].t;while(n>0){const d=Math.min(10,n);N.ships.push({t,prog:0,d,rep:true});n-=d}return g}
// 外援(租借):事件、國策直接加的 N.lend,加上國家精神給的(測試版,例如滇緬公路,路線斷了就消失)
function lendOf(N){const U=S.exp&&N.tag!=='USA'&&N.lend>0&&N_('USA');const g=U&&U.alive?(mods(U).lendGive||0):0;/* 美國的租借加成(霍普金斯) */const cr=typeof chiRoute==='function'?chiRoute(N):null;/* 中國:受運輸路線限制 */const inA=cr?cr.tot:Math.round(N.lend*(1+g))+(S.exp?Math.round(mods(N).lend||0):0);/* 外來援助 */return inA-(typeof ecoLend==='function'?Math.min(Math.max(0,inA),ecoLend(N)):0)/* 敵國封鎖海上援助:最多扣到 0 */-lendOutOf(N)+(typeof aidFacNet==='function'?aidFacNet(N)-(cr?aidFacIn(N):0)/* 已算進路線上限 */:0)+(typeof tribNet==='function'?tribNet(N):0)}
// 援助的代價(所有國家同一規則):援助方扣援助量的一半,向下取整,最少 1 座
function aidCost(v){return Math.max(1,Math.floor(v/2))}
// 援助出去的軍工廠(受援國還在時才扣)
function lendOutOf(N){let s=0;for(const t in N.lendOut||{})if(alive(t))s+=N.lendOut[t];return s}
function availMil(N){return N.cMil+lendOf(N)}
// 可用於建造的民用工廠數(扣除貿易、消費品,受穩定度影響)
function consCiv(N){const x=N.cCiv*(.88-(mods(N).consumer||0))-(N.tradeCiv||0)+(N.exportCiv||0),v=smxCiv(N,x,Math.floor(x*stabMult(N)));return N.bw&&typeof bwUse==='function'?v-bwUse(N,v):v/* 大工程占用的工廠 */}
// 沒有分配到建造項目的民用工廠(每個項目最多 10 座)
function idleCiv(N){let c=consCiv(N);for(const x of N.cons){if(c<=0)break;c-=Math.min(10,c)}return Math.max(0,c)}
/* 對手的坦克多不多:正在交戰的敵國裝甲師總數 ÷ 自己的裝甲師數,最多 1(電腦決定坦克工廠用,所有國家相同) */
function tankFoe(N){let me=0,foe=0;for(const u of S.units)if(u.type==='arm'){if(u.tag===N.tag)me++;else if(N.war.includes(u.tag))foe++}return Math.min(1,foe/Math.max(1,me))}
function autoLines(N){const m=availMil(N);const w={inf:.38,mot:has(N,'mot1')?.05:0,art:has(N,'art1')?.15:0,tank:has(N,'arm1')?.14:0,ftr:has(N,'ftr1')?.2:0,bmb:has(N,'bmb1')?.06:0,cas:has(N,'cas1')?.07:0,nav:has(N,'navb1')&&N.cDock>0?.05:0,trp:has(N,'para1')&&N.stock.trp<150?.015:0};
  const infDyn=S.exp&&N.ai&&!(typeof window!=='undefined'&&window.CAPT==='oldinfw');
  if(N.war.length&&!infDyn){w.inf+=.1}
  /* 新版:交戰敵國的戰鬥機比自己多時,戰鬥機產線比例提高(最多兩倍;所有國家同一條規則) */
  if(S.exp&&N.ai&&w.ftr&&N.war.length){let en=0;for(const t of N.war){const E=N_(t);if(E&&E.alive)en+=E.stock.ftr||0}const own=Math.max(50,N.stock.ftr||0);if(en>own)w.ftr*=1+Math.min(1,en/own-1)}
  if(N.ai){// 庫存門檻依軍隊規模:每個師約 30 件步兵裝備、4 門火砲的儲備
    const nd=S.units.filter(u=>u.tag===N.tag&&!u.sea).length,ti=Math.max(2500,nd*30),ta=Math.max(400,nd*4);
    const si=S.exp?genAiStock(N,'inf'):N.stock.inf,sa=S.exp?genAiStock(N,'art'):N.stock.art;/* 新版:部隊沒換上最新一代時只算新一代庫存 */
    if(si>ti)w.inf=.08;else if(S.exp&&N.stock.inf>ti)w.inf=.2;/* 新版:總庫存夠用、只是想換新一代時,用約一半的產能慢慢換裝 */
    if(sa>ta)w.art=.03;else if(S.exp&&N.stock.art>ta)w.art=.08;if(S.exp&&typeof tankFull==='function'&&tkOn()?tankFull(N):N.stock.tank>900)w.tank*=.4;/* 新版:看新裝甲師要用的型號夠不夠(gen.js tankFull),不看輕坦堆了多少 */if((si>ti||S.exp&&N.stock.inf>ti)&&w.tank)w.tank+=.1}
  /* 0.87:卡車看需要(電腦,所有國家相同):庫存 ≥ 現有部隊的缺額 + 全軍滿編用量的一半(至少 300)時,不再多做;有部隊用卡車時仍留 1 座工廠。CAPT=oldmot 恢復 */
  if(S.exp&&N.ai&&w.mot&&window.CAPT!=='oldmot'){let full=0,gap=0;for(const u of S.units)if(u.tag===N.tag&&!u.sea){const e=UT(u).eq.mot;if(e){full+=e;gap+=e*(1-u.str)}}if((N.stock.mot||0)>=gap+Math.max(300,full*.5))w.mot=0}
  // 補充優先:戰時部隊平均兵力不足、步兵裝備庫存又補不滿缺額時,生產線往步兵裝備集中(兵力 85% 以下開始,50% 以下全力)
  if(N.war.length){const us=S.units.filter(u=>u.tag===N.tag&&!u.sea);if(us.length){const gap=us.reduce((a,u)=>a+(1-u.str),0),avg=1-gap/us.length;
    const sev=Math.max(0,Math.min(1,(.85-avg)/.35));if(sev>0&&N.stock.inf<gap*100){w.inf+=1.2*sev;for(const k in w)if(k!=='inf')w[k]*=k==='art'?1-.4*sev:1-.85*sev}}}
  /* 步兵裝備依需求(電腦,所有國家相同;取代原本固定的「戰時 +0.1」):每 20 天以上量一次過去實際用掉的步兵裝備(補損失、練新師)。
     需求 = 每日用量 × 60 天 + 現有部隊的缺額 + 動員上限還能練的師所需裝備的 1/3(分攤到 180 天);可用 = 庫存 + 目前產量 × 60 天。
     需求大於可用時,把步兵裝備的工廠數調高到補得上缺口,最多占軍工廠的 75%;每次只往新目標走一半,其他既有產線至少留 1 座(不會被關掉重開)。CAPT=oldinfw 恢復 */
  if(infDyn){const st=N.stock.inf||0,pc=N._pInf||0,L=N._infL;
    if(!L||S.day-L.d>=20){N._infL={d:S.day,s:st,p:pc};const t0=N._infT||0;let tn=0,t1=0;N._infS=0;
      if(L&&N.war.length){const dd=S.day-L.d,use=Math.max(0,(L.s+(pc-L.p)-st)/dd),prod=(pc-L.p)/dd;
        let gap=0;for(const u of S.units)if(u.tag===N.tag&&!u.sea){const e=UT(u).eq.inf;if(e)gap+=e*(1-u.str)}
        const tp=tplStats(N,'inf');let room=0;if(typeof mobInfo==='function'){const mi=mobInfo(N);room=Math.max(0,Math.floor((mi.thr*mi.pop-mi.sol)/Math.max(1,tp.mp||1)))}
        const need=use*60+gap+room*((tp.eq&&tp.eq.inf)||0)/3,short=need-st-prod*60;N._infS=short>0?1:0;/* 步兵裝備不夠用(坦克工廠看這個決定要不要擴編) */
        if(m>0){let fI=0;for(const l of N.lines)if(l.eq==='inf')fI+=l.f;const perF=fI>0&&prod>0?prod/fI:.5/eqCost(N,'inf');
          if(short>0)tn=Math.min(.75,(fI+short/60/perF)/m);/* 坦克工廠要留給步兵裝備的下限,只算現有部隊(不算新練的師):庫存要撐得過 180 天的消耗;庫存連缺額都補不滿時,缺的在 60 天內補 */t1=Math.max(0,Math.min(.75,(use+Math.max((gap-st)/180,(gap-st)/60))/perF/m))}}
      N._infN=((N._infN||0)+t1)/2;N._infT=(t0+tn)/2/* 平滑:每次只往新目標走一半,避免產線大起大落 */}
    const tg=N._infT||0;if(tg>0){const oth=Object.keys(w).reduce((a,k)=>a+(k==='inf'?0:w[k]),0);const wi=tg/(1-tg)*oth;if(wi>w.inf)w.inf=wi}}
  /* 坦克也依需要(電腦,所有國家相同):算法和步兵裝備相同,每 20 天以上量一次。需求 = 實際用量 × 60 天 + 現役裝甲師的缺額的 1/3(分攤到 180 天);步兵裝備夠用時,再加上還能練的新裝甲師所需坦克的 1/3,
     各型號分開算,一種多出來的不能抵另一種;可用 = 庫存 + 目前產量 × 60 天。每次只往新目標走一半。
     步兵裝備也缺時,只在兩者原本合計的工廠裡分(其他產線不動):先給步兵裝備留現有部隊的份(庫存要撐得過 180 天的消耗,撐不過就先保留補得上的工廠),再給坦克補現有裝甲師的份,剩下的留給步兵裝備;坦克不會比原本的比例少;步兵裝備不缺時可以從所有產線調,兩者合計最多占 75%。CAPT=oldtkw 恢復。
     最後看對手:比原本多出來的部分 × (交戰敵國的裝甲師總數 ÷ 自己的裝甲師數,最多 1);對手沒有坦克就照原本的產線。 */
  if(infDyn&&w.tank&&window.CAPT!=='oldtkw'&&typeof tkOn==='function'&&tkOn()&&N._tkU){
    if(N._tkTd==null||S.day-N._tkTd>=20){N._tkTd=S.day;let tn=0;N._tkS=0;/* 戰車不夠用(補火砲時看這個,arty.js) */if(N.war.length&&m>0){const T=tankTpl(N),g=tankGap(N),U=N._tkU,room=N._infS?0:tankRoom(N)/* 步兵裝備不夠時不為新裝甲師加開 */;let short=0,pr=0,f=0;
        for(const k in TANK_EQ){const p=U.p[k]||0;pr+=p;for(const l of N.lines)if(l.eq===k)f+=l.f;short+=Math.max(0,(U.u[k]||0)*60+(g[k]+(T[k]||0)*room)/3-(N.stock[k]||0)-p*60)}
        if(short>0){N._tkS=1;const mn=Object.keys(T).sort((a,b)=>T[b]-T[a])[0]||'tank',perF=f>0&&pr>0?pr/f:.5/eqCost(N,mn);tn=Math.min(.75,(f+short/60/perF)/m)}}
      N._tkT=((N._tkT||0)+tn)/2;N._tkK=tankFoe(N)}
    const tw0=Object.values(w).reduce((a,b)=>a+b,0),t0=w.tank/tw0,i0=w.inf/tw0,tt=t0+Math.max(0,(N._tkT||0)-t0)*(N._tkK??1),it=N._infT||0;
    if(tt>t0){if(it>.05){const pool=i0+t0,t=Math.max(t0,Math.min(tt,pool-(N._infN||0)));w.tank=t*tw0;w.inf=(pool-t)*tw0}
      else{const nf=N._infN||0,t=Math.min(tt,Math.max(t0,.75-Math.max(i0,nf)));if(t>t0){w.tank=t/(1-t)*(tw0-w.tank);/* 步兵裝備也不能被坦克擠到低於下限 */const o=Object.keys(w).reduce((a,k)=>a+(k==='inf'?0:w[k]),0),wi=nf/(1-nf)*o;if(nf<1&&wi>w.inf)w.inf=wi}}}}
  ayWant(N,w,m);
  const tw=Object.values(w).reduce((a,b)=>a+b,0);let used=0;const keys=Object.keys(w).filter(k=>w[k]>0);
  const want={};keys.forEach(k=>{want[k]=Math.floor(m*w[k]/tw);used+=want[k]});let left=m-used;while(left-->0)want[keys[left%keys.length]]++;
  // 現役部隊或訓練中的師要用到的裝備,至少留 1 座工廠(例如補充優先把戰車線縮成 0,裝甲師就再也補不到戰車)
  {const nd=new Set();for(const u of S.units)if(u.tag===N.tag&&!u.sea)for(const k in UT(u).eq)nd.add(k);if(infDyn&&N._infT>0)for(const l of N.lines)if(l.f>0)nd.add(l.eq);/* 步兵裝備調高時,既有產線至少留 1 座工廠,不會被關掉(重開的產線效率從 15% 起算) */for(const t of N.train)for(const k in tplStats(N,t.t).eq||{})nd.add(k);
    for(const k of keys)if(nd.has(k)&&!want[k]){let big=null;for(const j of keys)if(want[j]>1&&(!big||want[j]>want[big]))big=j;if(!big)break;want[big]--;want[k]=1}}
  if(S.exp){autoLinesGen(N,want);return}
  for(const k of keys){let l=N.lines.find(x=>x.eq===k);if(!l){l={eq:k,f:0,eff:.15*(1-(mods(N).lineReset||0))};N.lines.push(l)}l.f=want[k]}
  N.lines=N.lines.filter(l=>l.f>0||!N.ai);N.lineW=null}
// 裝備生產成本(重裝備受國家精神 heavyCost 影響)
const HEAVY_EQ={art:1,tank:1,mtank:1,htank:1,ftr:1,bmb:1,cas:1,nav:1,trp:1};const TANK_EQ={tank:1,mtank:1,htank:1};
function eqCost(N,eq,m,g){m=m||mods(N);return (isGenEq(eq)?genCost(eq,g!=null?g:genDef(N,eq)):EQ[eq].cost)*(HEAVY_EQ[eq]?Math.max(.3,1+(m.heavyCost||0)):1)*(TANK_EQ[eq]?1+(m.armCost||0):1)*(eq==='art'?Math.max(.3,1+(m.artCost||0)):1)*(eq==='ftr'?Math.max(.3,1+(m.ftrCost||0)):1)}
function dayProduction(N){const m=mods(N);let avail=availMil(N);let tot=lineFactories(N);
  // 工廠不夠(失地、搬遷):按比例縮減,餘數給小數部分最大的產線,剛好扣掉缺的數量(以前每條都捨去,小產線會被縮成 0);記住縮減前的比例,工廠回來時照原比例補
  if(tot>avail&&tot>0){if(!N.lineW){N.lineW={};for(const l of N.lines)if(l.f>0)N.lineW[lineKey(l)]=l.f}
    // 一座一座扣:每次從「超過原本比例最多」的產線扣(只看小數餘數的話,一次少一座時總是扣到最大的產線)
    const W=N.lineW,tw=Object.values(W).reduce((a,b)=>a+b,0)||1;let sum=tot;
    while(sum>avail){let best=null,bd=-1e9;for(const l of N.lines){if(l.f<=0)continue;const d=l.f-(W[lineKey(l)]||0)/tw*avail;if(d>bd){bd=d;best=l}}if(!best)break;best.f--;sum--}}
  const mult=(1-N.raid)*(1-N.bombDmg)*stabMult(N)*mobMult(N);/* 動員率太高:工人被徵走 */
  for(const l of N.lines){if(!l.f)continue;const ic=l.f*l.eff*mult*lineResMult(N,l.eq)*(1+(m.milOut||0)+(AIR_EQ[l.eq]?(m.airOut||0):(m.nonAirOut||0)));{const g=ic/eqCost(N,l.eq,m,l.g);if(isGenEq(l.eq))genAdd(N,l.eq,g,l.g!=null?l.g:genDef(N,l.eq));else N.stock[l.eq]+=g;if(l.eq==='inf')N._pInf=(N._pInf||0)+g;if(l.eq==='art')N._pAr=(N._pAr||0)+g;if(TANK_EQ[l.eq]){const q=N._pTk=N._pTk||{};q[l.eq]=(q[l.eq]||0)+g}if(N.tag===S.player)eqFlow(N,'pr',l.eq,g)}l.eff=Math.min(m.prodCap,l.eff+.004*(1+(m.effGrow||0)))}
  if(typeof tankUseTick==='function')tankUseTick(N);
  // 造船
  // 造船廠變少(失地、轟炸):分配超過現有造船廠時,從排在後面的項目往前縮減(每項至少 1 座),畫面與實際一致
  // 造船廠回來時,照縮減前的數量補回(和軍工廠產線相同)
  {const tot0=N.ships.reduce((a,s)=>a+Math.min(10,s.d||5),0);let over=tot0-Math.max(N.cDock,N.ships.length);if(over>0){const chg=[];for(let i=N.ships.length-1;i>=0&&over>0;i--){const s=N.ships[i],d=Math.min(10,s.d||5),cut=Math.min(over,d-1);if(cut>0){if(s.d0==null)s.d0=d;s.d=d-cut;over-=cut;chg.unshift(`第 ${i+1} 項${SHIPS[s.t].n} ${d}→${s.d} 座`)}}
    if(N.tag===S.player)log(`造艦分配合計 ${tot0} 座,超過現有的 ${N.cDock} 座造船廠,已從最後一項往前縮減:${chg.slice(0,6).join('、')}${chg.length>6?` 等 ${chg.length} 項`:''}。造船廠增加時照原本的數量補回;想先保住哪一項,到造船廠清單按 ↑ 往前排。`,'warn')}
   else if(over<0)for(const s of N.ships){if(over>=0)break;if(s.d0!=null&&s.d<s.d0){const add=Math.min(-over,s.d0-s.d);s.d+=add;over+=add;if(s.d>=s.d0)s.d0=null}}}
  let docks=Math.max(0,N.cDock-(shpOn()?N.repD||0:0));/* 修船用掉的 */
  for(const s of N.ships){if(docks<=0)break;const d=Math.min(docks,s.d||5);docks-=d;s.prog+=d*mult*dockResMult(N)*(1+(m.shipOut||0));
    if(s.prog>=SHIPS[s.t].cost){
      // 沒有安全的本國海域時,完工的船留在港內,等到有安全海域才下水(這段期間這條船台不再累積進度)
      if(S.exp&&launchZone(N).danger){s.prog=SHIPS[s.t].cost;if(!s.hold&&N.tag===S.player)log(`新的${SHIPS[s.t].n}已完工,但附近海域都由較強的敵方艦隊控制,先留在港內,等有安全的海域再下水。`,'warn');s.hold=1;continue}
      if(s.hold&&N.tag===S.player)log(`留在港內的${SHIPS[s.t].n}可以下水了。`,'good');s.hold=0;
      s.prog-=SHIPS[s.t].cost;launchShip(N,s.t);if(!s.rep){s.done=true}else ydNext(N,s)}}
  {const n0=N.ships.length;N.ships=N.ships.filter(s=>!s.done);dockIdle(N,n0)}
  // 建造
  let civ=consCiv(N);for(const c of N.cons)c.f=0;
  /* 和談或移交後不再由我國控制(控制國沒有和我國交戰):停工並移出佇列,不說「失守」(所有國家相同;原本留在佇列,完工也只會作廢) */
  {const g=N.cons.filter(c=>{const q=S.prov[c.p],t=q.c;return t!==N.tag&&q.o!==N.tag&&!atWar(N.tag,t)});if(g.length){N.cons=N.cons.filter(c=>!g.includes(c));if(N.tag===S.player)for(const c of g)log(`${pname(c.p)}已交還${nm(S.prov[c.p].c)},正在建造的${BUILD[c.b].n}(完成 ${Math.floor(c.prog/BUILD[c.b].cost*100)}%)已停工,從建造佇列移除。`,'','eco')}}
  if(N.tag===S.player)for(const c of N.cons){const lost=S.prov[c.p].c!==N.tag;if(lost&&!c.ls){c.ls=1;log(`${pname(c.p)}已經失守,正在那裡建造的${BUILD[c.b].n}(完成 ${Math.floor(c.prog/BUILD[c.b].cost*100)}%)如果在收復前完工就會作廢。可以在建造佇列取消。`,'warn','eco')}else if(!lost&&c.ls)c.ls=0}
  for(const c of N.cons){if(civ<=0)break;const f=Math.min(10,civ);civ-=f;c.f=f;c.prog+=f*m.cons*.11*(1+(c.bst||0))*mobMult(N);
    if(c.prog>=BUILD[c.b].cost){
      /* 完工時原地已經蓋滿(例如國策送的工廠先佔了最後一格):帶著完成的進度改建在下一個可建的省份,不再作廢(所有國家相同)。CAPT=oldslot 恢復 */
      if(c.b!=='fort'&&c.b!=='aa'&&window.CAPT!=='oldslot'){const q0=S.prov[c.p];if(q0.c===N.tag&&q0.civ+q0.mil+q0.dock>=q0.sl){const me=N.tag===S.player;let p=consSpot(N,c.b,c.p,me?bfsHops(N.tag,[c.p],y=>friendly(N.tag,y)):null);if(p<0&&me)p=consSpot(N,c.b,c.p,null);
        if(p>=0){if(me)log(`${pname(c.p)}已經沒有空的建築格,快完工的${BUILD[c.b].n}改建在${pname(p)},進度保留。`,'','eco');if(c.rep&&c.want==null)c.want=c.p;c.p=p}else if(me)log(`${pname(c.p)}和其他地區都沒有空的建築格,${BUILD[c.b].n}無法完工。`,'bad','eco')}}
      const q=S.prov[c.p];if(c.b==='fort'){if(q.c===N.tag){q.fort=Math.min(3,(q.fort||0)+1);if(N.tag===S.player)log(`要塞已在${pname(c.p)}完工(等級 ${q.fort})。${pname(c.p)==='比爾馬'?'駱駝現在很安全。':''}`,'good')/* 彩蛋:紀念馬賽的要塞曾經蓋到撒哈拉 */}c.done=true}else if(c.b==='aa'){if(q.c===N.tag){q.aa=Math.min(5,(q.aa||0)+1);if(N.tag===S.player)log(`防空砲已在${pname(c.p)}完工(等級 ${q.aa})。`,'good')}c.done=true}else if(q.c===N.tag&&q.civ+q.mil+q.dock<q.sl){q[c.b]++;c.done=true;if(N.tag===S.player){if(c.b==='mil')noLine(N);if(c.b==='mil'||c.b==='civ')facNote(N,c.p);const bn=BUILD[c.b].n;logAgg('bld','good','eco',A=>{aggAdd(A,bn);(A.pl=A.pl||[]).includes(c.p)||A.pl.push(c.p)},A=>`本月完工:${aggList(A,' 座')}(${A.pl.slice(-4).map(pname).join('、')}${A.pl.length>4?' 等地':''})。`)}}else c.done=true;if(N.tag===S.player&&q.c!==N.tag)log(`${pname(c.p)}在敵方手上,在那裡完工的${BUILD[c.b].n}作廢。`,'bad','eco');refreshAll()}}
  N.cons=N.cons.flatMap(c=>{if(!c.done)return[c];if(!c.rep)return[];const me=N.tag===S.player;/* 玩家:原地蓋滿時只在相連的領土(隔著盟國也算)找下一個,不會跑到海外 */const p=consSpot(N,c.b,c.p,me?bfsHops(N.tag,[c.p],y=>friendly(N.tag,y)):null);if(p<0){if(me)log(`${BUILD[c.b].n}的重複建造已停止:${S.prov[c.p].c===N.tag?`${pname(c.p)}和相連的領土都沒有可以再建的地方`:`${pname(c.p)}已經失守,相連的領土也沒有可以建的地方`}。要建在其他地區,請點選省份後再排。`,'warn','eco');return[]}const o={b:c.b,p,prog:0,f:0,rep:true};if(me&&p!==c.p){o.want=c.p;log(`${BUILD[c.b].n}的重複建造:${pname(c.p)}${S.prov[c.p].c===N.tag?'已經蓋滿':'已經失守'},接著建在${pname(p)}。`,'','eco')}return[o]});
  // 訓練
  for(const t of N.train){
    if(!t.paid){const tp=tplStats(N,t.t);if(N.ai&&typeof aiUnderstrength==='function'){if(N._ushD!==S.day){N._ushD=S.day;N._ushV=aiUnderstrength(N)}if(N._ushV)continue}if(N.mp>=tp.mp&&canPay(N,tp,1)){N.mp-=tp.mp;{const a0=N.stock.art||0;t.g=pay(N,tp,1,'tr');const e=tp.eq.art;if(e&&ayOn()&&a0<e)t.ga=+(a0/e).toFixed(4)}t.paid=true;delete t.w0}else{if(t.w0==null)t.w0=S.day;continue}}/* w0:開始等待人力或裝備的日子(待辦提醒用) */
    t.days-=1+(mods(N).trainSpd||0);if(t.days<=0){const p=deployProv(N);if(p>=0){const nu=addUnit(N.tag,tplStats(N,t.t).cat,p,1,.7,t.t);if(t.g)nu.g=Object.assign({},t.g);if(t.ga!=null&&ayOn())aySet(nu,t.ga);if(N.tag===S.player){const tn=tplStats(N,t.t).n;logAgg('dep','good','eco',A=>{aggAdd(A,tn);A.p=p},A=>`本月新部署:${aggList(A,' 個')}(最近一批在${pname(A.p)}完成部署)。`)}}t.done=true}}
  {const again=N.train.filter(t=>t.done&&t.rep).map(t=>({t:t.t,days:tplStats(N,t.t).days,paid:false,rep:true}));/* 持續訓練:完成後自動再排同一個範本 */
  N.train=N.train.filter(t=>!t.done).concat(again)}
  // 研究
  /* 新年第一天:超前研究的懲罰按年份算,跨年後所需研究量變少,進度可能一下子就夠。先寫出原因,免得玩家以為是錯誤 */
  if(N.tag===S.player&&S.day>0){const t0=dateOf(S.day),t1=dateOf(S.day-1);if(t0.y!==t1.y){const L=[];for(const r of N.res){const T=TECH[r.id];if(!T||T.y<t0.y)continue;const c0=techCost(N,r.id,t1.y),c1=techCost(N,r.id);if(c1<c0)L.push(`${T.n||r.id}(所需研究量 ${c0} → ${c1},已累積 ${Math.floor(r.prog)})`)}
    if(L.length)log(`新的一年:超前研究的懲罰按年份計算,跨年後降低。${L.join('、')}。所以這幾項會比原本預計的早完成。`,'')}}
  for(const r of N.res){r.prog+=m.res*Math.max(.2,1+(m['res_'+TECH[r.id].l]||0));if(r.prog>=techCost(N,r.id)){const gm0=N.tag===S.player&&typeof genOn==='function'&&genOn()?GEN_KEYS.map(k=>genMax(N,k)):null;N.done.push(r.id);r.done=true;if(TECH_DONE[r.id])TECH_DONE[r.id](N);if(gm0)genLineNote(N,gm0);if(N.rboost&&N.rboost[TECH[r.id].l]){delete N.rboost[TECH[r.id].l];if(N.tag===S.player)log('國策的研究加成已用掉。','')}if(N.tag===S.player){log(`研究完成:${TECH[r.id].n}`,'good');if(typeof autoPauseHit==='function'&&Object.keys(TECH).some(id=>techAvail(N,id)))/* 已經沒有可研究的科技時不暫停 */autoPauseHit('res',`「${TECH[r.id].n}」研究完成,研究槽空出`)}if(r.id==='res2'&&N.tag===S.player)log('研究槽 +1','good')}}
  N.res=N.res.filter(r=>!r.done);
}
// 裝備:火砲為選配(有庫存才扣),其餘必須足夠
const OPT_EQ={art:1,mot:1};
function canPay(N,tp,f){for(const[k,v]of Object.entries(tp.eq))if(!OPT_EQ[k]&&(N.stock[k]||0)<v*f)return false;return true}
function pay(N,tp,f,kind){const gs={};for(const[k,v]of Object.entries(tp.eq)){const x=Math.min(N.stock[k],v*f);if(isGenEq(k)){const g=genTake(N,k,v*f);if(g!=null)gs[k]=g}else N.stock[k]=Math.max(0,N.stock[k]-v*f);if(N.rcv)aidUse(N,k,v*f);if(kind&&N.tag===S.player)eqFlow(N,kind,k,x)}return gs/* 拿到的各項裝備平均代數 */}
// 玩家的裝備流向:每 30 天一期,顯示上一期(生產/補充/訓練)
function eqFlow(N,kind,k,x){let F=N.eqF;if(!F||S.day-F.d0>=30){if(F)N.eqFL={d:S.day-F.d0,pr:F.pr,re:F.re,tr:F.tr};F=N.eqF={d0:S.day,pr:{},re:{},tr:{}}}F[kind][k]=(F[kind][k]||0)+x}
function deployProv(N){const q=S.prov[N.capital];if(q&&q.c===N.tag)return N.capital;let b=-1,bv=-1;S.prov.forEach((x,i)=>{if(x.c===N.tag&&x.o===N.tag&&PV[i]>bv&&!hostileAdj(N.tag,i)){bv=PV[i];b=i}});if(b<0)S.prov.forEach((x,i)=>{if(x.c===N.tag&&PV[i]>bv){bv=PV[i];b=i}});return b}
// 只能從自己的領土,或與目標交戰中的國家的領土發動進攻(不能借道沒有參戰的盟國,例如參戰前的義大利)
// 站在敵方控制的省份(例如剛被敵軍奪回、還沒撤走)時,也可以向相鄰的敵方省份進攻
/* 目標省份在我方陣營手上(只是有敵軍闖進來)時,可以從任何盟友的省份過去清除(所有國家相同;CAPT=oldcs 恢復) */
function canStrike(tag,from,to){const h=S.prov[from].c;return h===tag||atWar(tag,h)||atWar(h,S.prov[to].c)||window.CAPT!=='oldcs'&&S.exp&&friendly(tag,from)&&friendly(tag,to)}
function hostileAdj(tag,p){for(const q of NB[p])if(atWar(tag,S.prov[q].c))return true;return false}
// 新艦下水的海域:玩家可指定(必須鄰接本國控制的沿海省份),否則用母港。
// 測試版:預定海域的敵方艦隊比我方強時,改到最近、敵方不佔優的本國沿岸海域(所有國家同一規則)
function launchZones(N){const s=new Set();for(let i=0;i<NL;i++)if(S.prov[i].c===N.tag)for(const z of P[i].s)s.add(z);return s}
function launchZone(N){const Ls=launchZones(N);let z=N.rally!=null&&Ls.has(N.rally)?N.rally:N.homeZone;if(z==null)return{z:null};
  if(!S.exp)return{z};const bad=x=>{const c=seaControl(N.tag,x);return c.en>c.mine};if(!bad(z))return{z};
  const seen=new Set([z]);let fr=[z];while(fr.length){const nx=[];for(const a of fr)for(const b of SEA(a).n){if(b<NL||seen.has(b))continue;seen.add(b);if(Ls.has(b)&&!bad(b))return{z:b,moved:z};nx.push(b)}fr=nx}
  return{z,danger:true}}
function launchShip(N,t){const LZ=launchZone(N);let z=LZ.z;if(z==null)return;
  const sub=t==='ss';
  /* 玩家選項:新艦自動開往主力艦隊(戰力最大的水面艦隊)合併;潛艇不跟 */
  if(N.joinMain&&!sub){const mn=mainFleet(N);if(mn&&mn.z!==z){
    /* 已經有新艦在這裡等航線安全:併進同一支,不要一艘一支 */const wt=S.fleets.find(f=>f.tag===N.tag&&f.jw&&!f.join&&f.z===z&&!f.path.length);if(wt){wt.ships[t]++;const n=SHIP_KEYS.reduce((a,k)=>a+wt.ships[k],0);if(N.tag===S.player)logAgg('shipw','','eco',A=>{aggAdd(A,SHIPS[t].n);A.z=z;A.w=n},A=>`本月新艦下水:${aggList(A,' 艘')},在${SEA(A.z).name}等候(共 ${A.w} 艘);航線安全後會一起前往主力艦隊。`);return}
    const g=addFleet(N.tag,z,{dd:0,cl:0,bb:0,cv:0,ss:0},'patrol');g.ships[t]=1;g.join=mn.id;joinRoute(N,g);if(!g.join)g.jw=1;
    if(N.tag===S.player){if(g.join){const at=`${SEA(mn.z).name}${mn.path&&mn.path.length?`,正開往${SEA(mn.path[mn.path.length-1]).name}`:''}`;logAgg('shipj','good','eco',A=>{aggAdd(A,SHIPS[t].n);A.at=at},A=>`本月新艦下水:${aggList(A,' 艘')},自動前往加入主力艦隊(主力目前在${A.at})。`)}
      else joinNote(false,1,z)}return}}
  let f=S.fleets.find(f=>f.tag===N.tag&&f.z===z&&!f.path.length&&!f.join&&(sub?isSubFleet(f):!isSubFleet(f)));
  if(!f)f=addFleet(N.tag,z,{dd:0,cl:0,bb:0,cv:0,ss:0},'patrol');f.ships[t]++;
  if(N.tag===S.player){if(LZ.moved==null&&!LZ.danger)logAgg('ship','good','eco',A=>{aggAdd(A,SHIPS[t].n);A.z=z},A=>`本月新艦下水:${aggList(A,' 艘')}(最近一艘加入${SEA(A.z).name}的艦隊)。`);else log(`新的${SHIPS[t].n}已下水,加入${SEA(z).name}的艦隊。`+(LZ.moved!=null?`(${SEA(LZ.moved).name}有較強的敵方艦隊,改在這裡下水)`:`注意:這個海域的敵方艦隊比我方強,而且附近沒有安全的本國海域。`),'warn')}}
function mainFleet(N){let best=null,bs=0;for(const f of S.fleets)if(f.tag===N.tag&&!f.join&&!f.jw&&!isSubFleet(f)){/* jw=等航線安全的新艦,不算主力 */const v=navStr(f);if(v>bs){bs=v;best=f}}return best}
/* 新艦走不走得過這片海域(0.56;CAPT=oldjoin 恢復):我方只算真的在場的船(新艦自己+已經在那片海域的我方和盟友艦隊),隔壁的主力不算;
   敵方在隔壁的照制海權算四成 */
function joinOK(g,z){let mi=surfStr(g),en=0;for(const f of S.fleets){if(f===g)continue;if(f.z===z){if(allied(g.tag,f.tag))mi+=surfStr(f);else if(atWar(g.tag,f.tag))en+=surfStr(f)}else if(SEA(z).n.includes(f.z)&&atWar(g.tag,f.tag))en+=surfStr(f)*.4}return en<=mi}
const joinNew=()=>!!S.exp&&!(typeof window!=='undefined'&&window.CAPT==='oldjoin');
// 新艦開往主力艦隊:走最短的安全航線(含目的地);沒有安全的路就不出發,清掉 join
function joinRoute(N,g){const mn=S.fleets.find(x=>x.id===g.join);if(!mn){g.join=null;g.path=[];return}
  if(joinNew()){const z=mn.z,prev=new Map([[g.z,-1]]),q=[g.z];for(let i=0;i<q.length&&!prev.has(z);i++)for(const y of seaNb(q[i],g.tag))if(y>=NL&&!prev.has(y)&&joinOK(g,y)){prev.set(y,q[i]);q.push(y)}
    if(!prev.has(z)){g.join=null;g.path=[];return}const L=[];for(let x=z;x!==g.z;x=prev.get(x))L.push(x);L.reverse();/* 下一站沒變就保留已經走的進度 */if(L[0]!==(g.path||[])[0])g.prog=0;g.path=L;return}
  if(!orderFleet(g,mn.z)){g.join=null;return}
  if(S.exp&&g.path.some(x=>{const c=seaControl(N.tag,x);return c.en>c.mine})){g.path=[];g.join=null}}
/* 沒有安全的路:停下;所在的海域也有危險時,退回最近的安全海域等(g.jb=退往哪裡)。回傳說明 */
function joinBack(g){g.join=null;g.jw=1;g.path=[];delete g.jb;const n=SHIP_KEYS.reduce((a,s)=>a+g.ships[s],0),m=g.z;if(!joinOK(g,m)){const z=fleetSafeZone(g.tag,m,fleetHP(g),navStr(g));if(z!=null&&joinOK(g,z)&&orderFleetSafe(g,z,navStr(g)))g.jb=z}
  return`開往主力艦隊的 ${n} 艘新艦在${SEA(m).name}停下:前面的航線上有較強的敵方艦隊,也沒有安全的繞路。${g.jb!=null?`先退到${SEA(g.jb).name}等候,`:'先在這裡等候,'}安全後會自動再出發。`}
// 每天:到了主力艦隊所在海域就合併;主力移動了就重新導航
/* 航線危險而停下的新艦(jw):同海域的併成一支,每 5 天再試一次;玩家自己下令移動或關掉「自動開往主力艦隊」就不再管 */
/* 新艦等候與出發:每月合併成一行(原本每一批各寫一行,九天就有 26 行)。go:出發;否則停下等候 */
function joinNote(go,n,z){logAgg('shipgo',go?'good':'','eco',A=>{const k=go?'g':'s';A[k]=(A[k]||0)+n;const L=A[k+'z']=(A[k+'z']||[]).filter(x=>x!==z);L.unshift(z);L.length=Math.min(L.length,4)},
  A=>`本月新艦會合:${[A.g?`${A.g} 艘次出發加入主力艦隊(${A.gz.map(x=>SEA(x).name).join('、')})`:'',A.s?`${A.s} 艘次停下等候(${A.sz.map(x=>SEA(x).name).join('、')}):航線上有較強的敵方艦隊,也沒有安全的繞路,安全後會自動出發`:''].filter(Boolean).join(';')}。`)}
function joinWait(){const W=S.fleets.filter(g=>g.jw&&!g.join);if(!W.length)return;const at={};
  for(const g of W){const N=N_(g.tag);if(!N||!N.alive||!N.joinMain||g.path.length&&!(g.jb!=null&&g.path[g.path.length-1]===g.jb)||isSubFleet(g)){delete g.jw;delete g.jb;continue}
    if(g.path.length)continue;/* 正在退往安全海域 */delete g.jb;/* 等候的地方來了強敵:換地方等 */if(joinNew()&&!joinOK(g,g.z)&&S.day%5)joinBack(g);if(g.path.length)continue;
    const k=g.tag+g.z,b=at[k];if(b){for(const s of SHIP_KEYS){b.ships[s]+=g.ships[s];b.dmg[s]+=g.dmg[s];g.ships[s]=0;g.dmg[s]=0}g._merged=1;continue}at[k]=g}
  if(S.day%5)return;
  for(const k in at){const g=at[k],N=N_(g.tag),mn=mainFleet(N);if(!mn){delete g.jw;continue}g.join=mn.id;if(mn.z===g.z){delete g.jw;continue}joinRoute(N,g);
    if(g.join){delete g.jw;if(g.tag===S.player)joinNote(true,SHIP_KEYS.reduce((a,s)=>a+g.ships[s],0),g.z)}}}
function joinDay(){joinWait();for(const g of S.fleets){if(!g.join||g._merged)continue;const mn=S.fleets.find(x=>x.id===g.join&&SHIP_KEYS.some(k=>x.ships[k]>0));if(!mn){g.join=null;continue}
    if(g.z===mn.z){for(const k of SHIP_KEYS){mn.ships[k]+=g.ships[k];mn.dmg[k]+=g.dmg[k];g.ships[k]=0;g.dmg[k]=0}g.join=null;g._merged=1;continue}
    if(joinNew()){/* 每天重看前面的路 */if(!g.path.length||g.path[g.path.length-1]!==mn.z||g.path.some(x=>!joinOK(g,x))){joinRoute(N_(g.tag),g);if(!g.join){joinBack(g);if(g.tag===S.player)joinNote(false,SHIP_KEYS.reduce((a,s)=>a+g.ships[s],0),g.z)}}continue}
    if(!g.path.length||g.path[g.path.length-1]!==mn.z){joinRoute(N_(g.tag),g);if(!g.join)g.jw=1;if(!g.join&&g.tag===S.player)joinNote(false,SHIP_KEYS.reduce((a,s)=>a+g.ships[s],0),g.z)}}
  if(S.fleets.some(g=>g._merged)){S.fleets=S.fleets.filter(g=>!g._merged);S.dirtyMap=true}}
function isSubFleet(f){return f.ships.ss>0&&!f.ships.dd&&!f.ships.cl&&!f.ships.bb&&!f.ships.cv}
function pname(p){return P[p].name||('省份 '+p)}

// ---------- 部隊 ----------
function travelDays(a,b,type,spd){const d=dist(a,b);return Math.max(1,d/(spd||TPL[type].spd)*TERRAIN[PT[b]].move)}
// Dijkstra 路徑
function findPath(tag,from,to,type,safe,avoid){if(from===to)return[];if(!(to>=0&&to<NL)||!(from>=0&&from<NL))return null;/* 沒有目的地(例如瓶頸省份沒有出口):不找路,以免無窮迴圈 */const n=NL;const D=new Float64Array(n).fill(Infinity),prev=new Int32Array(n).fill(-1);D[from]=0;
  const heap=[[0,from]];const push=(x)=>{heap.push(x);let i=heap.length-1;while(i>0){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}};
  const pop=()=>{const t=heap[0],l=heap.pop();if(heap.length){heap[0]=l;let i=0;for(;;){const a=2*i+1,b=a+1;let m=i;if(a<heap.length&&heap[a][0]<heap[m][0])m=a;if(b<heap.length&&heap[b][0]<heap[m][0])m=b;if(m===i)break;[heap[m],heap[i]]=[heap[i],heap[m]];i=m}}return t};
  while(heap.length){const[d,x]=pop();if(d>D[x])continue;if(x===to)break;
    for(const y of NB[x]){if(!canEnter(tag,y))continue;if(safe&&y!==to&&!friendly(tag,y))continue;if(avoid&&(typeof avoid==='function'?avoid(y):hostileAt(tag,y)))continue;/* 繞路:避開有敵軍的省份 */const nd=d+travelDays(x,y,type)+(atWar(tag,S.prov[y].c)&&y!==to?3:0);if(nd<D[y]){D[y]=nd;prev[y]=x;push([nd,y])}}}
  if(prev[to]<0)return null;const path=[];for(let x=to;x!==from;x=prev[x])path.push(x);return path.reverse()}
function bfsHops(tag,srcs,passFn){const d=new Int16Array(NL).fill(-1);const q=[];for(const s of srcs){d[s]=0;q.push(s)}
  for(let i=0;i<q.length;i++){const x=q[i];for(const y of NB[x]){if(d[y]>=0||!passFn(y))continue;d[y]=d[x]+1;q.push(y)}}return d}
/* 突圍方向(所有國家相同):每個省份離「有補給的己方/盟友領土」幾步。被包圍的部隊只往比現在更接近己方的方向突圍,不往更深的敵後打 */
const _BRK={};function brkDist(tag){const k=tag+'|'+S.day;if(_BRK[tag]&&_BRK[tag].k===k)return _BRK[tag].d;const sup=S.sup&&S.sup[tag];const src=[];
  for(let i=0;i<NL;i++)if(friendly(tag,i)&&!hostileAt(tag,i)&&(!sup||sup[i]>0))src.push(i);const d=bfsHops(tag,src,y=>y<NL);_BRK[tag]={k,d};return d}
/* 突圍要有地方可去(0.82,所有國家相同):算每個省份離「包圍圈外面、有補給的己方或盟友土地」幾步(中立國的地不能走)。
   包圍圈 = 從 p 走己方和盟友土地到得了的範圍。圈外沒有接得上的土地,或整個國家(含首都)都在圈裡、突圍等於丟掉國家時回傳 null:留下來固守。
   原本剛被圍、還有補給的省份自己也算「有補給的己方土地」,於是往任何方向都能突圍(但澤 8 個師有 6 個跑去死路海爾半島)。CAPT=oldbrk2 恢復 */
const _BRO={};function brkOut(tag,p){const k=tag+'|'+S.day+'|'+S.seed,C=_BRO[tag]&&_BRO[tag].k===k?_BRO[tag]:(_BRO[tag]={k,m:{}});if(C.m[p]!==undefined)return C.m[p];
  const my=y=>y<NL&&friendly(tag,y)&&!hostileAt(tag,y),R=bfsHops(tag,[p],my),cap=N_(tag).capital,sup=S.sup&&S.sup[tag];const src=[];let own=false;
  for(let i=0;i<NL;i++){if(R[i]>=0||!my(i))continue;if(S.prov[i].c===tag)own=true;if((!sup||sup[i]>0)&&pktAge(tag,i)<0)src.push(i)}
  const out=!src.length||(cap!=null&&R[cap]>=0&&!own)?null:bfsHops(tag,src,y=>y<NL&&(friendly(tag,y)||atWar(tag,S.prov[y].c)));return C.m[p]=out&&out[p]>=0?out:null}
/* 從被包圍的省份 p 挑突圍方向:ex 是可以進攻的敵方鄰省,dM 是舊的「離主戰線幾步」(沒有時為 null)。回傳省份或 -1(四周都是更深的敵後) */
function brkPick(tag,p,ex,dM){if(window.CAPT==='oldbrk'){ex.sort((a,b)=>((dM&&dM[a]>=0?dM[a]:99)-(dM&&dM[b]>=0?dM[b]:99))||enemyPowerAt(tag,a)-enemyPowerAt(tag,b));return ex[0]}
  if(window.CAPT!=='oldbrk2'){const B=brkOut(tag,p);if(!B)return -2;const g=x=>B[x]>=0?B[x]:999,k=ex.filter(q=>g(q)<g(p));if(!k.length)return -1;k.sort((a,b)=>g(a)-g(b)||enemyPowerAt(tag,a)-enemyPowerAt(tag,b));return k[0]}
  const d=brkDist(tag),h=x=>d[x]>=0?d[x]:999;const c=h(p)>0&&h(p)<999?ex.filter(q=>h(q)<h(p)):ex.slice();if(!c.length)return -1;
  c.sort((a,b)=>h(a)-h(b)||((dM&&dM[a]>=0?dM[a]:99)-(dM&&dM[b]>=0?dM[b]:99))||enemyPowerAt(tag,a)-enemyPowerAt(tag,b));return c[0]}
// 海路:回傳經過的海域
// 海峽與運河:兩片海域之間的通道,旁邊的省份(任何一省)由交戰國控制時,這個國家的艦隊與運兵船不能通過。所有國家相同
// 丹麥海峽:德國在海峽布雷並有空軍掩護,英國水面艦隊與運兵船進不了波羅的海。蘇伊士運河、巴拿馬運河(0.47):由控制岸邊的國家決定誰能通過(CAPT=oldcanal 恢復成只有丹麥海峽)
const STRAITS=[{n:'丹麥海峽',a:'斯卡格拉克海峽',b:'波羅的海(西)',p:['哥本哈根','洛蘭島','基爾','馬爾默'],t:'進出波羅的海'},
  {n:'蘇伊士運河',a:'東地中海(東)',b:'紅海(北)',p:['開羅'],t:'在地中海和紅海之間通過',canal:1},
  {n:'巴拿馬運河',a:'加勒比海(西)',b:'巴拿馬灣(東)',p:['巴拿馬城'],t:'在大西洋和太平洋之間通過',canal:1,adm:{own:'PAN',by:'USA'}/* 運河區由美國管理:城還在巴拿馬手上時,美國的敵人也不能通過 */},
  {n:'土耳其海峽',a:'愛琴海(北)',b:'馬爾馬拉海',p:['伊斯坦堡','恰納卡萊'],t:'進出黑海',ntr:'TUR'}/* 1936 年蒙特勒公約:土耳其中立時,交戰國的軍艦不能通過(0.104.0;CAPT=oldtur 關閉) */];
let _strait=null;function straitInfo(){if(_strait)return _strait;const zi=n=>{const i=Z.findIndex(z=>z.name===n);return i<0?-1:i+NL};
  return _strait=STRAITS.map(T=>{const ps=[];for(let i=0;i<NL;i++)if(T.p.includes(pname(i)))ps.push(i);return {n:T.n,t:T.t,canal:T.canal,adm:T.adm,ntr:T.ntr,a:zi(T.a),b:zi(T.b),ps}}).filter(T=>T.a>=0&&T.b>=0)}
/* 這個國家現在不能通過的海峽與運河 */
function straitShut1(T,tag){return !(T.canal&&window.CAPT==='oldcanal')&&!(T.ntr&&window.CAPT==='oldtur')&&(T.ps.some(p=>atWar(tag,S.prov[p].c))||straitAdm(T,tag)||straitNtr(T,tag))}
/* 中立國守著的海峽:它沒有和任何國家交戰、還控制岸邊時,交戰國的艦隊和運兵船不能通過(同陣營除外)。它參戰後只擋它的敵人;岸邊被別國佔領後,照一般規則只擋控制國的敵人 */
function straitNtr(T,tag){const c=T.ntr,N=c&&N_(c),X=N_(tag);return !!(N&&N.alive&&X&&X.war.length&&!N.war.length&&c!==tag&&!allied(c,tag)&&T.ps.some(p=>S.prov[p].c===c))}
/* 代管的運河:管理國(美國)還在、和原主沒有交戰,原主也沒有變成別國的附屬國,而且城還由原主控制時,管理國的敵人不能通過。所有國家相同;CAPT=oldpan 關閉 */
function straitAdm(T,tag){const A=T.adm;if(!A||window.CAPT==='oldpan'||!alive(A.by)||!atWar(tag,A.by)||atWar(A.own,A.by))return false;const O=N_(A.own);if(O&&O.over&&O.over!==A.by)return false;return T.ps.some(p=>S.prov[p].c===A.own)}
function straitShut(tag){return tag&&S.exp?straitInfo().filter(T=>straitShut1(T,tag)):[]}
/* 北極海的海冰(0.48.3,所有國家相同):7~9 月以外,北極海中央的六片海域不能從外面開進去,航線要繞路。巴倫支海(摩爾曼斯克)受暖流影響全年可以走。
   已經在裡面的艦隊和船團可以出來。CAPT=oldice 關閉 */
const ICE_N=['喀拉海(西)','喀拉海(東)','拉普捷夫海','東西伯利亞海','楚科奇海(西)','楚科奇海(東)','波弗特海'],ICE_OPEN=[7,8,9];
let _ice=null;function iceSet(){if(!_ice){_ice=new Set();Z.forEach((z,i)=>{if(ICE_N.includes(z.name))_ice.add(i+NL)})}return _ice}
let _iceD=null,_iceV=false;function iceShut(){if(!S.exp||window.CAPT==='oldice')return false;if(_iceD!==S.day){_iceD=S.day;_iceV=!ICE_OPEN.includes(dateOf(S.day).m)}return _iceV}
/* 找不到海路時的說明:起點或終點只靠結冰的海域 */function iceTxt(A,B){return iceShut()&&(A.every(z=>iceSet().has(z))||B.every(z=>iceSet().has(z)))?'那裡的海面結冰,每年只有 7~9 月能通航。':''}
function seaNb(z,tag){const n=SEA(z).n;if(!tag||!S.exp)return n;let r=n;if(iceShut()){const I=iceSet();if(!I.has(z)&&n.some(y=>I.has(y)))r=r.filter(y=>!I.has(y))}for(const T of straitInfo())if((z===T.a||z===T.b)&&straitShut1(T,tag)){const o=z===T.a?T.b:T.a;r=r.filter(y=>y!==o)}return r}
/* 原本最短的航線會經過、現在卻走不通的海峽與運河(A、B 是海域清單) */
function straitOn(tag,A,B){const L=straitShut(tag);if(!L.length)return L;const g=new Set(B),prev=new Map(A.map(z=>[z,-1])),q=[...A];let e=-1;for(let i=0;i<q.length&&e<0;i++){if(g.has(q[i])){e=q[i];break}for(const y of SEA(q[i]).n)if(y>=NL&&!prev.has(y)){prev.set(y,q[i]);q.push(y)}}
  const on=new Set();for(let x=e;x!==-1&&prev.get(x)!==-1&&prev.has(x);x=prev.get(x))for(const T of L)if(x===T.a&&prev.get(x)===T.b||x===T.b&&prev.get(x)===T.a)on.add(T);return [...on]}
/* 航線會經過、現在還開著的海峽與運河:旁邊的國家和我國開戰就會關上。同一個海峽 180 天提醒一次 */
function straitRisk(tag,route){if(!S.exp||!route)return'';const N=N_(tag),W=N._stW=N._stW||{},out=[];for(const T of straitInfo()){if(straitShut1(T,tag)||!route.some((z,i)=>i&&(z===T.a&&route[i-1]===T.b||z===T.b&&route[i-1]===T.a)))continue;if(W[T.n]!=null&&S.day-W[T.n]<180)continue;
    const by=new Map();for(const p of T.ps){const c=S.prov[p].c;if(c!==tag&&!allied(tag,c)&&alive(c))by.set(c,[...(by.get(c)||[]),pname(p)])}if(T.adm&&T.adm.by!==tag&&!allied(tag,T.adm.by)&&alive(T.adm.by)&&!by.has(T.adm.by))by.set(T.adm.by,['管理權']);if(!by.size)continue;W[T.n]=S.day;
    out.push(`航線要經過${T.n}(${[...by].map(([c,l])=>`${l.join('、')}:${nm(c)}`).join(';')})。${by.size>1?'其中任何一國':'對方'}和我國開戰${T.ntr&&!N.war.length&&!N_(T.ntr)?.war.length?`,或我國開始打仗而${nm(T.ntr)}還是中立`:''},這裡就會關閉,艦隊和運兵船不能再${T.t}。`)}return out.join('')}
/* 一次列出所有擋路的省份(原本只寫第一個,拿下一個才看到下一個)。L 不寫時列出所有不能通過的海峽與運河 */
function straitTxt(tag,L=straitShut(tag)){return L.map(T=>{const by=new Map();let k=0;for(const p of T.ps){const c=S.prov[p].c;if(!atWar(tag,c))continue;k++;if(!by.has(c))by.set(c,[]);by.get(c).push(pname(p))}
  if(!k&&straitAdm(T,tag)){const b=nm(T.adm.by),me=tag===S.player?'我國':nm(tag);return `${T.n}由${b}管理,${me}正在和${b}交戰,不能通過。拿下${T.ps.map(pname).join('、')},或和${b}停戰後,艦隊和運兵船才能${T.t}。`}
  if(!k&&straitNtr(T,tag)){const b=nm(T.ntr),me=tag===S.player?'我國':nm(tag);return `${b}是中立國,${me}正在打仗:交戰國的艦隊和運兵船不能通過${T.n}。${b}參戰後只擋它的敵人;${me}停戰後也可以再${T.t}。貿易和援助不受影響。`}
  return `${T.n}被封鎖:${[...by].map(([c,l])=>`${l.join('、')}由交戰國${nm(c)}控制`).join(';')}。${k>1?'這些地方全部拿下':'拿下這裡'},或和控制國停戰後,艦隊和運兵船才能${T.t}。`}).join('')}
function seaRoute(from,to,tag){const A=P[from].s,B=new Set(P[to].s);if(!A.length||!B.size)return null;
  const prev=new Map();const q=[];for(const z of A){prev.set(z,-1);q.push(z)}
  for(let i=0;i<q.length;i++){const z=q[i];if(B.has(z)){const r=[];for(let x=z;x!==-1;x=prev.get(x))r.push(x);return r.reverse()}
    for(const y of seaNb(z,tag))if(!prev.has(y)){prev.set(y,z);q.push(y)}}return null}
// 每個海域到目標省份沿岸海域的距離(格數;0 = 目標沿岸海域本身)
function seaDistTo(to,tag){const d=new Map();const q=[];for(const z of P[to].s){d.set(z,0);q.push(z)}
  for(let i=0;i<q.length;i++){const z=q[i],v=d.get(z);for(const y of seaNb(z,tag))if(!d.has(y)){d.set(y,v+1);q.push(y)}}return d}
function navStr(f){const m=mods(N_(f.tag)||{done:[]});let s=0;for(const k of SHIP_KEYS)s+=f.ships[k]*SHIPS[k].pow*shipMul(f,k);return s*m.nav*p2MedNav(f)*fleetOil(N_(f.tag))}
function surfStr(f){const m=mods(N_(f.tag)||{done:[]});let s=0;for(const k of SHIP_KEYS)if(k!=='ss')s+=f.ships[k]*SHIPS[k].pow*shipMul(f,k);return s*m.nav*p2MedNav(f)*fleetOil(N_(f.tag))}
/* 制海權不足的原因:雙方戰力(相鄰海域的艦隊算四成)與敵艦在哪片海域 */function seaCtlTxt(tag,z){const c=seaControl(tag,z),at={};for(const f of S.fleets)if(atWar(tag,f.tag)&&(f.z===z||SEA(z).n.includes(f.z))&&surfStr(f)>0)at[f.z]=(at[f.z]||0)+surfStr(f)*(f.z===z?1:.4);
  const L=Object.keys(at).sort((a,b)=>at[b]-at[a]).slice(0,3).map(x=>SEA(+x).name);return `我方戰力 ${Math.round(c.mine)}、敵方 ${Math.round(c.en)}${L.length?`(敵艦在${L.join('、')})`:''}${c.mine<=0?',要先派水面艦隊過去':',要不低於敵方'};旁邊海域的艦隊算四成`}
function seaControl(tag,z){let mine=0,en=0;for(const f of S.fleets){const w=f.z===z?1:SEA(z).n.includes(f.z)?.4:0;if(!w)continue;const s=surfStr(f)*w;if(allied(tag,f.tag))mine+=s;else if(atWar(tag,f.tag))en+=s}return{mine,en}}
// 測試版:運輸船團的威脅。敵方水面艦隊全算、潛艇算一半(潛艇守不住灘頭,但專門獵殺運輸船);我方只算水面艦隊(護航)。
// 回傳最危險海域的敵我比(0 = 沒有危險;敵方比我方強時 >1;我方完全沒艦隊時為 Infinity)
function convoyOld(){return !S.exp||(typeof window!=='undefined'&&(window.CAPT==='oldconv'||window.CAPT==='noboth'))}
function seaThreat(tag,z){let mine=0,en=0;for(const f of S.fleets){const w=f.z===z?1:SEA(z).n.includes(f.z)?.4:0;if(!w)continue;
  if(allied(tag,f.tag))mine+=surfStr(f)*w*medW(f);else if(atWar(tag,f.tag)){const m=mods(N_(f.tag)||{done:[]});en+=(surfStr(f)+f.ships.ss*SHIPS.ss.pow*m.nav*p2MedNav(f)*(.5+(m.subW||0)))*w*medW(f)}}
  return en>mine?(mine>0?en/mine:Infinity):0}
// 地中海海域(義大利國策「地中海主場」「魚雷轟炸」);不含黑海、馬爾馬拉海、紅海
/* 地中海各海域(用名稱找編號:地圖加省份時海域編號會整體位移) */
const MED_SEA_NAMES=['第勒尼安海(北)','利古里亞海','亞得里亞海','愛奧尼亞海','西地中海(南)','阿爾沃蘭海','西地中海(北)','東地中海(東)','愛琴海(北)','愛琴海(南)','東地中海(西)','利比亞海(北)','第勒尼安海(西)','第勒尼安海(南)','利比亞海(東)','利比亞海(西)'];
let _MEDS=null;const MED_SEAS={has(z){if(!_MEDS){_MEDS=new Set();for(const s of Z)if(MED_SEA_NAMES.includes(s.name))_MEDS.add(s.id);if(_MEDS.size!==MED_SEA_NAMES.length&&typeof console!=='undefined')console.warn('地中海海域名稱找不到',_MEDS.size)}return _MEDS.has(z)}};
// 停在地中海、有主力艦或巡洋艦的艦隊(蛙人突襲、塔蘭托空襲)
const medFleetsOf=t=>S.fleets.filter(f=>f.tag===t&&MED_SEAS.has(f.z)&&(f.ships.bb||f.ships.cv||f.ships.ca||f.ships.cl));
function medW(f){return S.exp&&MED_SEAS.has(f.z)?1+(mods(N_(f.tag)||{done:[]}).medNav||0):1}
function seaEnemyAt(tag,z){let en=0;for(const f of S.fleets){if(!atWar(tag,f.tag))continue;const w=f.z===z?1:SEA(z).n.includes(f.z)?.4:0;if(!w)continue;const m=mods(N_(f.tag)||{done:[]});en+=(surfStr(f)+f.ships.ss*SHIPS.ss.pow*m.nav*p2MedNav(f)*(.5+(m.subW||0)))*w*medW(f)}return en}
/* 0.98:船隊在這片海域會損失幾成:敵方略強 25%,兩倍以上(或沒有護航)50%;敵方戰力不到 SEA_MIN(30,和海上補給同一條線)時照比例減少,1 艘驅逐艦擋不住整支船隊。所有國家相同;CAPT=oldcvsz 恢復 */
function seaHit(tag,z,r=seaThreat(tag,z)){if(!(r>0))return 0;const k=!S.exp||typeof window!=='undefined'&&window.CAPT==='oldcvsz'?1:Math.min(1,seaEnemyAt(tag,z)/SEA_MIN);return(.25+.25*Math.min(1,r-1))*k}
/* 登陸船團被迫折返:敵方 3 倍以上,而且戰力到 SEA_MIN */
function routeBack(tag,route){return(route||[]).some(z=>seaThreat(tag,z)>=3&&(!S.exp||typeof window!=='undefined'&&window.CAPT==='oldcvsz'||seaEnemyAt(tag,z)>=SEA_MIN))}
/* 航線上最危險的海域(損失依這一片計算);ls:不含國策加減的損失 */function routeWorst(tag,route){let r=0,z=null,ls=0;for(const x of route||[]){const v=seaThreat(tag,x);if(!(v>0))continue;const l=seaHit(tag,x,v);if(l>ls||l===ls&&v>r){r=v;z=x;ls=l}}return{r,z,ls}}
/* 這片海域和鄰近海域有我方潛艇:說明潛艇不能護航(規則不變) */function subNote(tag,z){if(z==null)return'';let n=0;for(const f of S.fleets)if(f.tag===tag&&(f.z===z||SEA(z).n.includes(f.z)))n+=f.ships.ss||0;return n>0?`;附近有我方 ${n} 艘潛艇,但潛艇不能護航,要派水面艦過去`:''}
/* 照現在的敵我艦隊,這條航線抵達時大約損失多少兵力(和 seaMoves 結算同一條算式);沒有威脅回傳 0 */
function routeLoss(tag,route){if(convoyOld())return 0;return routeWorst(tag,route).ls*Math.max(0,1+(mods(N_(tag)).convoy||0))}
/* 手上還有效的戰爭藉口,而且對象不是 t:只有一個位置,新的完成後舊的作廢。回傳舊的對象或 null */
function justOld(N,t){const j=N.justDone;return j&&j.tgt!==t&&S.day<j.until&&alive(j.tgt)&&!atWar(N.tag,j.tgt)?j.tgt:null}
/* 我國或盟友控制的省份,有沒有和 t 控制的省份相鄰 */
function landTouch(tag,t){for(let i=0;i<NL;i++){if(S.prov[i].c!==t)continue;for(const q of NB[i])if(q<NL&&S.prov[q].c!==t&&friendly(tag,q))return true}return false}
/* 宣戰前:我國停在盟友領土上、旁邊就是敵國的師,哪些在那個盟友參戰以前不能進攻。es:會變成敵人的國家;js:會馬上一起參戰(或已經在打)的盟友。回傳 [[盟友,師數,[省份]]] */
function warStuck(tag,es,js){const E=new Set(es),J=new Set(js),by={};for(const u of S.units){if(u.tag!==tag||u.sea)continue;const i=u.path.length&&u.path[u.path.length-1]<NL?u.path[u.path.length-1]:u.p,c=S.prov[i].c;if(c===tag||!allied(tag,c)||J.has(c)||N_(c).over===tag)continue;const nb=NB[i].filter(q=>q<NL&&E.has(S.prov[q].c));if(!nb.length||nb.every(q=>atWar(c,S.prov[q].c)))continue;const b=by[c]=by[c]||[0,{}];b[0]++;b[1][i]=(b[1][i]||0)+1}
  return Object.entries(by).map(([c,b])=>[c,b[0],Object.keys(b[1]).map(Number).sort((x,y)=>b[1][y]-b[1][x])]).sort((a,b)=>b[1]-a[1])}
/* 國策卡片的提醒:取得戰爭藉口或保證的國家和我們沒有接壤、會蓋掉手上的戰爭藉口。只是說明,不影響能不能選 */
function focusWarTxt(N,f){const o=focusOpt(f);let g=o.tg;if(!g)g=[...String(f[7]).matchAll(/FX\.(claim|guar)\(N,'(\w+)'/g)].map(m=>[m[1],m[2]]);const L=[];
  for(const[k,t]of g){if(!alive(t)||t===N.tag||allied(N.tag,t)||atWar(N.tag,t))continue;
    if(!landTouch(N.tag,t))L.push(k==='claim'?`我國和盟友都沒有和${nm(t)}接壤:開戰後要從海上登陸,或先打通陸路`:`我國和盟友都沒有和${nm(t)}接壤:它被攻擊時我國會參戰,但部隊不能直接走陸路過去`);
    if(k==='claim'){const x=justOld(N,t);if(x)L.push(`完成後,手上對${nm(x)}的戰爭藉口會作廢`)}}
  return L.join(';')}
/* 有補給、但和本國或盟國首都陸路不相連的省份:說明補給從哪裡來 */
function supFrom(tag,p){if(!(S.sup&&S.sup[tag]&&S.sup[tag][p]>0))return'';const caps=new Set();for(const N of Object.values(S.nations))if(N.alive&&N.capital!=null&&(N.tag===tag||allied(tag,N.tag)))caps.add(N.capital);
  const seen=new Set([p]),st=[p];let sea=false;while(st.length){const x=st.pop();if(caps.has(x))return'';if(P[x].s.length)sea=true;for(const y of NB[x])if(y<NL&&!seen.has(y)&&friendly(tag,y)){seen.add(y);st.push(y)}}
  const h=[...seen].filter(i=>PV[i]>=3&&S.sup[tag][i]>0&&hubStart(S.prov[i],i)>=0).sort((a,b)=>PV[b]-PV[a]).slice(0,2).map(pname);
  if(sea)return`和本國陸路不相連,靠海路${h.length?`或${h.join('、')}的補給中心`:''}`;return h.length?`和本國不相連,靠${h.join('、')}的補給中心維持`:''}
function routeWorstTxt(tag,route){const w=routeWorst(tag,route);if(w.z==null)return '目前沒有敵艦威脅';return `最危險的是${SEA(w.z).name}(${w.r===Infinity?'那裡和鄰近海域都沒有我方水面艦':`敵方約為我方的 ${w.r.toFixed(1)} 倍`}${seaFew(tag,w.z)}${subNote(tag,w.z)})`}
/* 敵艦不多時寫明:損失照戰力減少 */function seaFew(tag,z){const e=seaEnemyAt(tag,z);return e<SEA_MIN&&seaHit(tag,z)<(.25+.25*Math.min(1,seaThreat(tag,z)-1))?`;敵艦不多,戰力約 ${Math.max(1,Math.round(e))},損失比較小`:''}
/* 航線上現在沒有敵艦,但有海域沒有我方水面艦護航、而敵國有水面艦隊:下登陸令前先提醒 */function noEscTxt(tag,route){if(convoyOld()||!S.fleets.some(f=>atWar(tag,f.tag)&&surfStr(f)>0))return'';const L=[...new Set(route||[])].filter(z=>!(seaControl(tag,z).mine>0));if(!L.length)return'';return `航線上${L.slice(0,3).map(z=>SEA(z).name).join('、')}${L.length>3?` 等 ${L.length} 片海域`:''}沒有我方水面艦護航,敵艦途中過來就會攔截船團${subNote(tag,L[0])}。`}
/* 玩家的船團被攻擊時寫出在哪片海域、為什麼 *//* 登陸或空降失敗後撤回:出發的省份已經不在我方手上(或有敵軍)時,改到離目標最近、沒有敵軍的我方或盟友港口(所有國家相同;CAPT=oldinvh 恢復)。回傳戰報用的一句話 */
function invHome(us,dst){if(window.CAPT==='oldinvh')return'';const tag=us[0].tag,ok=q=>friendly(tag,q)&&!hostileUnits(tag,q).length,bad=us.filter(u=>!ok(u.p));if(!bad.length)return'';
  let b=-1,bd=1e9;for(let q=0;q<NL;q++){if(!P[q].s.length||!ok(q))continue;const d=km(q,dst);if(d<bd){bd=d;b=q}}if(b<0)return'';
  for(const u of bad){u.p=b;u.path=[];u.att=null;u.prog=0}return `${bad.length===us.length?'':`其中 ${bad.length} 個師的`}出發地已經不在我方手上,改撤到${pname(b)}。`}
function convoyHitTxt(route,r){const w=routeWorst(S.player,route);const n=w.z!=null?SEA(w.z).name:'途中';const t=w.z!=null?seaFew(S.player,w.z)+subNote(S.player,w.z):'';r=w.z!=null?w.r:r;return[n,(r===Infinity?'那裡和鄰近海域都沒有我方水面艦護航':`敵方約為護航的 ${r.toFixed(1)} 倍`)+t]}
function routeThreat(tag,route){let r=0;for(const z of route||[]){const v=seaThreat(tag,z);if(v>r)r=v}return r}
/* 內陸目的地的上岸港口:我方控制、沒有敵軍、有海路可到、從那裡有完全在我方控制區內的陸路到目的地;選「海運天數 + 陸路天數」最少的 */
function inlandPort(u,dest){let best=null;for(let q=0;q<NL;q++){if(!P[q].s.length||!friendly(u.tag,q)||hostileUnits(u.tag,q).length||km(q,dest)>1500)continue;const lp=findPath(u.tag,q,dest,u.type,true);if(!lp)continue;const R=seaRoute(u.p,q,u.tag);if(!R)continue;
  let ld=0,a=q;for(const b of lp){ld+=travelDays(a,b,u.type,UT(u).spd);a=b}const d=3+R.length*1.4+ld;if(!best||d<best.d)best={p:q,d}}return best}
/* 出發地在內陸、要搭船:先走到哪個我方港口上船最快(只走我方控制區;陸路天數 + 海運天數最少;目的地在內陸時用上岸港口估計) */
function embarkPort(u,dest){const D=P[dest].s.length?[dest]:[];if(!D.length)for(let q=0;q<NL;q++)if(P[q].s.length&&friendly(u.tag,q)&&!hostileUnits(u.tag,q).length&&km(q,dest)<=1500&&findPath(u.tag,q,dest,u.type,true))D.push(q);
  if(!D.length)return null;const C=[];for(let q=0;q<NL;q++)if(q!==u.p&&P[q].s.length&&friendly(u.tag,q)&&!hostileUnits(u.tag,q).length)C.push([km(u.p,q),q]);C.sort((a,b)=>a[0]-b[0]);
  let best=null,n=0;for(const[,q]of C){if(n>=12)break;const lp=findPath(u.tag,u.p,q,u.type,true);if(!lp)continue;n++;let R=null;for(const d of D){const r=seaRoute(q,d,u.tag);if(r&&(!R||r.length<R.length))R=r}if(!R)continue;
    let ld=0,a=u.p;for(const b of lp){ld+=travelDays(a,b,u.type,UT(u).spd);a=b}const d=ld+3+R.length*1.4;if(!best||d<best.d)best={p:q,d,path:lp}}return best}
/* 走到港口的師接著上船(u.ths={port,dst},每天檢查)。途中改了命令(目的地不再是那個港口)就取消 */
function embarkTick(){const G=new Map();for(const u of S.units){const h=u.ths;if(!h)continue;if(u.sea||u.tag!==S.player||(u.path.length?u.path[u.path.length-1]!==h.port:u.p!==h.port)){delete u.ths;continue}
    if(u.path.length||u.att!=null)continue;delete u.ths;if(!G.has(h.dst))G.set(h.dst,[]);G.get(h.dst).push(u)}
  for(const[d,us]of G){const r=friendly(S.player,d)?orderUnits(us,d):{ok:0,fail:`${pname(d)}已經不在我方手上。`,bad:us};if(r.bad.length)(S.embF=S.embF||[]).push({p:r.bad[0].p,dst:d,ids:r.bad.map(u=>u.id),why:r.fail,d:S.day});if(r.bad.length)log(`${r.bad.length} 個師走到${pname(r.bad[0].p)}準備上船前往${pname(d)},但現在無法出發:${r.fail}部隊留在港口待命。`,'warn','mil')}}
/* 走到港口卻上不了船、還留在那裡沒有新命令的師(提醒清單用);有了別的命令、離開港口就自動移除 */
function embStuck(){const L=S.embF||[];if(!L.length)return[];const by=new Map();for(const u of S.units)if(u.tag===S.player)by.set(u.id,u);const o=[];for(const x of L){const us=x.ids.map(i=>by.get(i)).filter(u=>u&&!u.sea&&u.p===x.p&&!u.path.length&&u.att==null&&!u.ths);if(us.length)o.push({p:x.p,dst:x.dst,why:x.why,us})}return o}
function embClean(){if(S.embF){S.embF=S.embF.filter(x=>x.ids.some(i=>S.units.some(u=>u.id===i&&u.tag===S.player&&!u.sea&&u.p===x.p&&!u.path.length&&u.att==null)));if(!S.embF.length)delete S.embF}}
/* 玩家的登陸選擇:敵方海岸,陸路走得到但要先打過別的敵佔省份,海路也到得了。回傳兩條路的天數;不適用時回傳 null */
function seaChoice(units,dest){if(!P[dest]||!P[dest].s.length||!atWar(S.player,S.prov[dest].c))return null;let n=0,ld=0,sd=0,z=null;const thru=new Set();
  for(const u of units){if(u.sea||u.tag!==S.player||!P[u.p].s.length||u.p===dest||NB[u.p].includes(dest))continue;const path=findPath(u.tag,u.p,dest,u.type);if(!path||!path.length)continue;const mid=path.filter(q=>q!==dest&&!friendly(u.tag,q));if(!mid.length)continue;const rt=seaRoute(u.p,dest,u.tag);if(!rt)continue;
    n++;mid.forEach(q=>thru.add(q));let d=0,a=u.p;for(const b of path){d+=travelDays(a,b,u.type,UT(u).spd);a=b}ld=Math.max(ld,d);sd=Math.max(sd,Math.round(6+rt.length*1.4));if(z==null){const L=rt[rt.length-1],c=seaControl(u.tag,L);if(c.mine<=0||c.mine<c.en)z=L}}
  return n?{n,ld:Math.round(ld),sd,thru:[...thru],noCtl:z}:null}
/* 玩家下令當下就檢查會不會在開打那天被取消(和 moveUnits、resolveCombat 同一條規則):第一個有敵軍的省份,從它前一省能不能進攻、組織度夠不夠。回傳原因,可以進攻時回傳 '' */
const ATK_ORG=.08;function atkBlock(u,path){let a=u.p;for(const b of path){if(hostileAt(u.tag,b)){
    if(!canStrike(u.tag,a,b))return `${pname(a)}屬於${nm(S.prov[a].c)},它和${nm(S.prov[b].c)}沒有交戰,不能從那裡進攻${pname(b)}。請改從自己的領土,或和${nm(S.prov[b].c)}交戰的盟國領土進攻。`;
    if(a===u.p&&u.org<ATK_ORG)return `部隊組織度低於 ${Math.round(ATK_ORG*100)}%,太累了無法進攻${pname(b)}。先原地休息,等組織度恢復再下令。`;return''}
  a=b}return''}
/* 正在被敵軍攻擊的省份 */
const btSet=tag=>{const s=new Set();for(const u of S.units)if(u.att!=null&&!u.sea&&atWar(tag,u.tag))s.add(u.att);return s};
/* 玩家的移動:路上(不含目的地)有正在挨打的我方省份時,改走不經過戰鬥的路;比原路慢 1.5 倍(+2 天)以上就照原路。回傳新路線或 null。CAPT=oldbz 恢復 */
function btDetour(u,path,B){if(u.tag!==S.player||!S.exp||typeof window!=='undefined'&&window.CAPT==='oldbz')return null;const dst=path[path.length-1];if(!friendly(u.tag,dst)||!path.some(q=>q!==dst&&B.has(q)))return null;
  const alt=findPath(u.tag,u.p,dst,u.type,true,y=>y!==dst&&(B.has(y)||hostileAt(u.tag,y)));if(!alt||!alt.length)return null;const cost=pa=>{let c=0,x=u.p;for(const y of pa){c+=travelDays(x,y,u.type,UT(u).spd);x=y}return c};return cost(alt)<=cost(path)*1.5+2?alt:null}
/* opt.sea:玩家選了「經海路登陸」,在沿海、又不和目標相鄰的師一律走海路 */
function orderUnits(units,dest,opt){let ok=0,fail='';const bad=[];units._emk=null;
  for(const u of units){if(u.sea)continue;if(u.cv){fail='正在改編的師不能移動。';bad.push(u);continue}delete u.ths;
    if(u.p===dest){u.path=[];u.att=null;ok++;continue}
    if(opt&&opt.sea&&u.tag===S.player&&!NB[u.p].includes(dest)){if(!P[u.p].s.length){fail=`要經海路登陸${pname(dest)},部隊得先到港口集合。`;bad.push(u);continue}const r=orderSea(u,dest,'pl');if(r===true)ok++;else{fail=r;bad.push(u)}continue}
    // 目的地是己方省份時,先找不經過敵佔省份的路線;沒有這種路線才走會穿過敵軍的路(並提示)
    let path=friendly(u.tag,dest)?findPath(u.tag,u.p,dest,u.type,true):null;
    let warnThru=false;if(!path){path=findPath(u.tag,u.p,dest,u.type);
      /* 進攻敵方省份:最短路線會先穿過別的敵區時,有完全在我方控制區內的路線、而且不超過原路的 1.5 倍(+2 天)就走安全的(和移動途中繞路同一標準)。CAPT=oldroute 恢復 */
      if(path&&!friendly(u.tag,dest)&&window.CAPT!=='oldroute'){const mid=path.find(q=>q!==dest&&!friendly(u.tag,q));if(mid!=null){const alt=findPath(u.tag,u.p,dest,u.type,true);const cost=pa=>{let c=0,x=u.p;for(const y of pa){c+=travelDays(x,y,u.type,UT(u).spd);x=y}return c};
        if(alt&&alt.length&&cost(alt)<=cost(path)*1.5+2){path=alt;const V=units._via=units._via||new Map();V.set(mid,(V.get(mid)||0)+1)}}}
      /* 會穿過敵區的提醒:確定走陸路才寫(原本先寫了,接著又自動改走海路,兩則矛盾) */if(path&&friendly(u.tag,dest)&&path.some(q=>q!==dest&&!friendly(u.tag,q))&&u.tag===S.player)warnThru=true}
    if(path&&u.tag===S.player){const alt=btDetour(u,path,units._bt=units._bt||btSet(u.tag));if(alt){path=alt;units._btN=(units._btN||0)+1}}
    /* 玩家的移動:目的地是我方省份、兩邊都靠海,而陸路要穿過不是我方的地方(敵區、中立國),或比海路慢一倍以上時,自動改走海運(例如塔蘭托到阿爾巴尼亞) */
    if(path&&u.tag===S.player&&friendly(u.tag,dest)&&P[u.p].s.length&&P[dest].s.length&&window.CAPT!=='oldmv'){const R=seaRoute(u.p,dest,u.tag);
      if(R){const sd=Math.round(3+R.length*1.4);let ld=0,a=u.p;for(const b of path){ld+=travelDays(a,b,u.type,UT(u).spd);a=b}const thru=path.some(q=>q!==dest&&!friendly(u.tag,q));
        if((thru||ld>sd*2&&!NB[u.p].includes(dest)/* 相鄰的省份一律走路 */)&&orderSea(u,dest,'pl','自動改走海路')===true){if(!thru&&u.sea.danger){/* 只是比較快、航線卻有敵艦威脅:還是走陸路 */u.sea=null;if(S._emb)delete S._emb[u.p+'>'+dest]}else{u.sea.auto=thru?'thru':'far';ok++;continue}}}}
    /* 出發地在內陸、陸路要穿過敵區或中立國,而走得到的港口有海路過去:改成先到港口上船(原本只有出發地靠海才會改走海路) */
    if(path&&u.tag===S.player&&S.exp&&friendly(u.tag,dest)&&!P[u.p].s.length&&path.some(q=>q!==dest&&!friendly(u.tag,q))){const ck=u.p+'|'+u.type,K=units._epc=units._epc||{};if(!(ck in K))K[ck]=embarkPort(u,dest);if(K[ck]){path=null;warnThru=false}}
    /* 斷補給不能進攻:下令時就擋下並說明(原本接受命令,過一兩天才取消) */if(path&&u.tag===S.player&&S.exp){let nq=null;for(const q of path){if(friendly(u.tag,q)&&!hostileAt(u.tag,q)){if(S.sup&&S.sup[u.tag]&&S.sup[u.tag][q]>0)break;continue}if(noSupBlock(u,q))nq=q;break}
      if(nq!=null){fail=`${pname(u.p)}的部隊斷了補給,不能進攻敵方控制的${pname(nq)}。先恢復補給,或往緊鄰我方有補給省份的方向突圍。`;bad.push(u);continue}}
    if(path&&u.tag===S.player&&S.exp&&atWar(u.tag,S.prov[dest].c)){const why=atkBlock(u,path);if(why){fail=why;bad.push(u);continue}}
    if(path){if(warnThru&&!units._warned){units._warned=1;log(`前往${pname(dest)}沒有完全在我方控制區內的路線,部隊會穿過敵佔省份(途中會發生戰鬥)。`,'warn')}u.path=path;u.rd=null;u.att=null;u.prog=0;if(u.tag===S.player)mvNote(u,'pl');else mvNote(u,'ev');ok++;continue}
    /* 目的地在沒有交戰的國家手上:直接說原因(原本會改試海運,只回報「不在沿海省份」) */
    if(u.tag===S.player&&!canEnter(u.tag,dest)){fail=enterWhy(u.tag,dest)||`${pname(dest)}由${nm(S.prov[dest].c)}控制,你和它沒有交戰,也不是同陣營,部隊不能進入。要打的話先到外交頁宣戰。`;bad.push(u);continue}
    /* 出發地在內陸:先走到最近的我方港口,到了自動上船。登陸敵方省份不自動安排(各師抵達港口的日子不同,會分批登陸),只告訴玩家先去哪個港口 */
    if(u.tag===S.player&&!P[u.p].s.length){const ck=u.p+'|'+u.type,K=units._epc=units._epc||{};if(!(ck in K))K[ck]=embarkPort(u,dest);const e=K[ck];
      if(!e){fail=`沒有陸路到${pname(dest)},附近也沒有走得到、又有海路過去的我方港口。`;bad.push(u);continue}
      if(!friendly(u.tag,dest)){fail=`要經海路登陸${pname(dest)},部隊得先到港口集合。最近的是${pname(e.p)},請先移動到那裡,到齊後再下令登陸。`;bad.push(u);continue}
      u.path=e.path.slice();u.rd=null;u.att=null;u.prog=0;u.ths={port:e.p,dst:dest};mvNote(u,'pl',`先到${pname(e.p)}上船,再前往${pname(dest)}`);ok++;const M=units._emk=units._emk||{};M[e.p]=(M[e.p]||0)+1;continue}
    /* 玩家的移動:內陸目的地(陸路到不了、也不靠海),例如季馬:海運到離目的地最近、走得到的我方港口,上岸再走陸路 */
    if(u.tag===S.player&&!P[dest].s.length&&friendly(u.tag,dest)&&P[u.p].s.length&&window.CAPT!=='oldmv'){const ck=u.p+'|'+u.type;units._ipc=units._ipc||{};if(!(ck in units._ipc))units._ipc[ck]=inlandPort(u,dest);const port=units._ipc[ck];if(port&&orderSea(u,port.p,'pl',`內陸目的地${pname(dest)}:先海運到${pname(port.p)}`)===true){u.sea.then=dest;ok++;units._inl=units._inl||{};units._inl[port.p]=(units._inl[port.p]||0)+1;continue}}
    const r=orderSea(u,dest,u.tag===S.player?'pl':'ev');if(r===true)ok++;else{fail=r;bad.push(u)}}
  /* 登陸作戰:同一天下令、登陸同一省份的師,等航程最長的那批,同一天一起上岸(原本各算各的航程,近的港口先到就單獨登陸,例如 1+9 師)。一般海運不等。電腦的登陸(aiInvade)放在 0.44 一起測 */
  units._wait=null;if(units[0]&&units[0].tag===S.player){const G=S.units.filter(u=>u.tag===S.player&&u.sea&&u.sea.inv&&!u.sea.para&&u.sea.dst===dest&&u.sea.d0===S.day);const m=Math.max(0,...G.map(u=>u.sea.days));
    if(G.some(u=>u.sea.days!==m)){for(const u of G)u.sea.days=m;units._wait={n:G.length,d:m,ports:new Set(G.map(u=>u.sea.from)).size}}}
  if(units._inl&&units[0]&&units[0].tag===S.player)for(const[p,n]of Object.entries(units._inl))log(`${pname(dest)}在內陸、陸路走不到:${n} 個師先海運到${pname(+p)},上岸後走陸路前往${pname(dest)}。`,'','mil');
  units._epc=null;return{ok,fail,bad}}
/* 調動來源紀錄(只記錄,不影響任何判斷):每個師留最近 3 筆「日期、來源、理由、目的地」,顯示在師的資訊裡。
   每個設定移動路線或海運的地方都要呼叫 mvNote;測試時開 window.MVCHECK,沒帶來源的調動會記在 window.__mvBad */
const MV_SRC={pl:'玩家下令',ad:'自動防禦',fr:'集團軍前線',at:'進攻',rt:'自動收復',og:'佔領區守備',pg:'港口留守',rg:'後方大城留守',cg:'首都留守',cs:'首都分散到本土城市',hg:'本土守備',gd:'守備',rf:'援軍',dr:'守軍換班',rc:'召回',dc:'疏散',af:'電腦分兵',ax:'裝甲集中',pt:'平時布防',iv:'登陸作戰',bo:'突圍',pull:'撤兵',rd:'途中打通',bt:'續攻',pa:'空降',sw:'精銳輪換',kp:'守城',ev:'事件',dec:'決議',sea:'海運'};
function mvDst(u){return u.sea?u.sea.dst:u.path.length?u.path[u.path.length-1]:null}
function mvNote(u,s,x){if(!u)return;const t=mvDst(u);if(t==null)return;const L=u.mv||(u.mv=[]);const l=L[L.length-1];if(l&&l.s===s&&l.t===t){l.d=S.day;if(x)l.x=x;return}
  const e={d:S.day,s,t};if(x)e.x=String(x).slice(0,24);L.push(e);if(L.length>3)L.shift()}
function mvText(e){const x=dateOf(e.d);return `${x.m}/${x.d} ${MV_SRC[e.s]||e.s}${e.x?':'+e.x:''} → ${pname(e.t)}`}
/* 測試用:目的地和最後一筆紀錄不同、又沒有當天的紀錄,就是有地方漏記來源 */
function mvAudit(){if(typeof window==='undefined'||!window.MVCHECK)return;const B=window.__mvBad=window.__mvBad||[];for(const u of S.units){const t=mvDst(u);if(t==null)continue;const l=u.mv&&u.mv[u.mv.length-1];if(l&&l.t===t)continue;if(u._mvA===t)continue;u._mvA=t;if(B.length<200)B.push({d:S.day,tag:u.tag,id:u.id,p:u.p,t,sea:!!u.sea,last:l||null})}}
/* 海上的部隊現在在航線的第幾片海域(依已航行的天數估計) */
function seaAt(s){const n=(s.route||[]).length,i0=s.i0||0,t0=s.t0||s.tot||s.days,f=Math.max(0,Math.min(1,1-s.days/Math.max(1,t0)));return Math.max(0,Math.min(n-1,i0+Math.floor(f*(n-i0))))}
/* 海上改目的地:從目前的海域重新找航線,改去我方或盟友的港口(包含返航)。不能改成登陸敵方省份:登陸要從港口準備。走過的海域留在航線裡,抵達時照樣結算敵艦的損失。
   天數 = 剩下的海域 × 1.4 + 2 天。成功回傳 true,否則回傳原因 */
function seaDivert(u,dest,src){const s=u.sea;if(!s)return '部隊不在海上。';if(s.para)return '空降中的部隊不能改目的地。';if(s.dst===dest)return `本來就要前往${pname(dest)}。`;
  if(!P[dest].s.length)return `${pname(dest)}不靠海,海上的部隊只能改去港口。`;
  if(atWar(u.tag,S.prov[dest].c))return `海上的部隊不能改去登陸敵方省份(${pname(dest)}),登陸要從港口出發。`;
  if(!friendly(u.tag,dest))return `海上的部隊只能改去我方或盟友控制的港口。`;const h=hostileUnits(u.tag,dest).length;if(h)return `${pname(dest)}現在有敵軍 ${h} 師,不能靠港。`;
  const r=s.route||[];if(!r.length)return '找不到可行的海路。';const i=seaAt(s),z0=r[i],goal=new Set(P[dest].s),prev=new Map([[z0,-1]]),q=[z0];let e=-1;
  for(let k=0;k<q.length;k++){const z=q[k];if(goal.has(z)){e=z;break}for(const y of seaNb(z,u.tag))if(!prev.has(y)){prev.set(y,z);q.push(y)}}
  if(e<0)return '找不到可行的海路。'+iceTxt([z0],P[dest].s)+straitTxt(u.tag,straitOn(u.tag,[z0],P[dest].s));
  const nr=[];for(let x=e;x!==-1;x=prev.get(x))nr.push(x);nr.reverse();const route=r.slice(0,i).concat(nr),days=Math.round(2+nr.length*1.4);
  /* tot 只用來畫地圖上的位置:讓船留在目前的海域 */const f0=(i+1)/(route.length+1);
  u.sea={dst:dest,days,inv:false,danger:!convoyOld()&&routeThreat(u.tag,route)>0,from:s.from,route,d0:s.d0,i0:i,t0:days,tot:days/(1-f0)};mvNote(u,src||'sea','海上改目的地');return true}
function orderSea(u,dest,src,why){
  if(!P[u.p].s.length)return '這支部隊不在沿海省份,無法經海路前往。';
  if(!P[dest].s.length)return '目標無法經陸路到達,也不是沿海省份。';
  if(!canEnter(u.tag,dest))return enterWhy(u.tag,dest)||`需要先對${nm(S.prov[dest].c)}宣戰。`;
  const route=seaRoute(u.p,dest,u.tag);if(!route)return '找不到可行的海路。'+iceTxt(P[u.p].s,P[dest].s)+straitTxt(u.tag,straitOn(u.tag,P[u.p].s,P[dest].s));
  /* 電腦不主動超過遠洋運力(玩家可以超過,代價是恢復變慢) */if(ocOn()&&N_(u.tag).ai&&oversea(u.tag,dest)&&!oversea(u.tag,u.p)&&ocRoom(u.tag)<=0)return '遠洋運力不足。';
  const inv=atWar(u.tag,S.prov[dest].c);
  if(inv){const last=route[route.length-1];const sc=seaControl(u.tag,last);if(sc.mine<=0||sc.mine<sc.en)return `登陸需要在${SEA(last).name}握有制海權:${seaCtlTxt(u.tag,last)}。`}
  let danger=false;if(convoyOld()){for(const z of route){const sc=seaControl(u.tag,z);if(sc.en>sc.mine)danger=true}}else danger=routeThreat(u.tag,route)>0;
  u.sea={dst:dest,days:Math.round(3+route.length*1.4+(inv?3:0)),inv,danger,from:u.p,route,d0:S.day};/* d0:下令的日子。同一天(例如暫停中)還沒出港,可以取消 */
  /* 玩家的海運(不是登陸):出發與抵達寫進日誌(同一天、同一起訖合併一行,在下一次 seaMoves 寫出) */if(u.tag===S.player&&!inv){const E=S._emb=S._emb||{};const k=u.p+'>'+dest;const e=E[k]=E[k]||{n:0,d:0};e.n++;e.d=Math.max(e.d,u.sea.days);e.rt=u.sea.route||[]}
  u.path=[];u.att=null;mvNote(u,src||'sea',why);if(typeof evcOut==='function')evcOut(u);return true}

const CHN_SET=new Set(['CHI','PRC','SHX','GXC','YUN','XSM']);
/* 0.97:中國各勢力之間,以及東北,對中國各勢力都是自己的本土(不是佔領區、不是海外,滿洲國也不派代表來要)。電腦相同;CAPT=oldne 恢復東北算佔領區 */
const cnHome=(me,t)=>CHN_SET.has(me)&&(CHN_SET.has(t)||t==='MAN');
// 日本海軍支援(第二次上海事變登陸時取得的精神):上海 300 公里內的沿海省份,日軍攻防 +20%、戰鬥組織度損失 −25%
let NAVSUP_P=null;
function navSup(u,E){if(!S.exp||u.tag!=='JAP'||!P[E].s.length)return false;const J=N_('JAP');if(!J||!hasSpirit(J,'jap_navsup'))return false;
  if(NAVSUP_P==null)NAVSUP_P=provByCity('上海');return NAVSUP_P>=0&&km(E,NAVSUP_P)<=300}
// 測試版:省份補給上限。一省最多補給「戰場寬度 × 2.5 + 勝利點的一半」個師(同一陣營合計,盟軍一起算);
// 超過時,這一省同陣營所有師的組織度恢復 × 上限/實際師數(最低 ×0.7),戰力不受影響:堆兵的好處是輪替,補給不足就輪替不起來。所有國家一樣
function provCap(p){return Math.floor((WIDTH[PT[p]]||8)*2.5)+Math.floor(PV[p]/2)+(typeof bwCap==='function'?bwCap(p):0)}
function sideCount(tag,p){let n=0;for(const u of S.at[p]||[])if(!u.sea&&(u.tag===tag||withus(tag,u.tag)))n++;return n}
function stackF(u){if(!S.exp||u.sea||(typeof window!=='undefined'&&window.CAPT==='nopen'))return 1;/* CAPT:測試用開關 */if(u._skD===S.day&&u._skP===u.p)return u._skF;const n=sideCount(u.tag,u.p),c=provCap(u.p);const f=n>c?Math.max(.7,c/n):1;u._skD=S.day;u._skP=u.p;u._skF=f;return f}
// 遠洋運力:離本國首都 5000 公里以上、陸路不相連、又不是本國(含開局附屬國)原有領土的師要靠遠洋船隊供應。
// 上限 = 造船廠 ×(0.3+0.05×對大國作戰的月數,最高 1.8)×(1+國策加成);宗主國與附屬國共用。超過不禁止,但海外部隊的組織度恢復與補充變慢(最低 ×0.5)。所有國家相同;CAPT=nooc 關閉
const OC_KM=5000,OC_BASE=.3,OC_STEP=.05,OC_MAX=1.8,OC_MIN=.5;
function ocOn(){return S.exp&&!(typeof window!=='undefined'&&window.CAPT==='nooc')}
function ocRoot(tag){const N=N_(tag),O=N&&N.over&&N_(N.over);return O&&O.alive?O.tag:tag}
let _OCH={d:-1};
function oversea(tag,p){const N=N_(tag);if(!N||N.capital==null||p==null||p>=NL)return false;const h=t=>OVERLORD[t]||t;if(h(P[p].tag)===h(tag)||km(p,N.capital)<=OC_KM)return false;const c0=MAP.caps[tag];if(c0!=null&&km(p,c0)<=OC_KM)return false;/* 遷都海外時,原首都附近仍算本國戰場 */
  if(_OCH.d!==S.day||_OCH.S!==S)_OCH={d:S.day,S};const H=_OCH[tag]||(_OCH[tag]=bfsHops(tag,[N.capital],y=>friendly(tag,y)));return H[p]<0}
function ocMonths(N){return Math.max(N.ocD||0,warDaysWithMajor(N))/30}
function ocCap(tag){const r=ocRoot(tag),R=N_(r);let d=0;for(const X of Object.values(S.nations))if(X.alive&&(X.tag===r||X.over===r))d+=X.cDock||0;
  return Math.floor(d*Math.min(OC_MAX,OC_BASE+OC_STEP*ocMonths(R))*(1+(mods(R).ocCap||0)))}
/* 已在海外的師,加上正在運過去的師 */
function ocCount(tag){const r=ocRoot(tag),G={};let n=0;for(const u of S.units){const g=G[u.tag]??(G[u.tag]=ocRoot(u.tag)===r);if(g&&oversea(u.tag,u.sea?u.sea.dst:u.p))n++}return n}
function ocRoom(tag){return ocOn()?ocCap(tag)-ocCount(tag):1e9}
let _OCF={d:-1};
function ocF(u){if(!ocOn()||u.sea||!oversea(u.tag,u.p))return 1;if(_OCF.d!==S.day||_OCF.S!==S)_OCF={d:S.day,S};const r=ocRoot(u.tag);
  return _OCF[r]??(_OCF[r]=(()=>{const n=ocCount(r),c=ocCap(r);return n>c?Math.max(OC_MIN,c/n):1})())}
// 坦克集團軍:同一場進攻有 3 個以上(同國)裝甲師時,這些裝甲師的攻擊 +armMass(只在戰鬥結算時算)
function armMass(pa){if(!S.exp)return;const by={};for(const x of pa)if(x[0].type==='arm')(by[x[0].tag]=by[x[0].tag]||[]).push(x);
  for(const t in by){const v=mods(N_(t)).armMass||0;if(v&&by[t].length>=3)for(const x of by[t])x[1]*=1+v}}
// 裝甲師移動:巡航戰車(armMove)、B1 重戰車(負值)、第三軍團(本國以外的領土 armAbroad)
function armMoveMult(u,nx){if(!S.exp||u.type!=='arm')return 1;const m=mods(N_(u.tag));let r=1+(m.armMove||0);if(m.armAbroad&&P[nx].tag!==u.tag)r+=m.armAbroad;return Math.max(.3,r)}
// 天險:找出 a、b 兩省之間的天險(沒有回傳 null)
let _BAR=null;function barrierAt(a,b){if(!_BAR){_BAR=new Map();const id=n=>{for(let i=0;i<NL;i++)if(P[i].name===n)return i;return -1};
    for(const d of (typeof BARRIER_DEF!=='undefined'?BARRIER_DEF:[])){const x=id(d.a),y=id(d.b);if(x<0||y<0||!NB[x].includes(y)){if(typeof console!=='undefined')console.warn('天險資料找不到相鄰省份',d.a,d.b);continue}_BAR.set(x*4096+y,d);_BAR.set(y*4096+x,d)}}
  return _BAR.get(a*4096+b)||null}
function barMult(from,E){if(!S.exp||from===E||(typeof window!=='undefined'&&window.CAPT==='nobar'))return 1;const d=barrierAt(from,E);return d?d.m:1}
const MTN_T={mountain:1.1,hills:1.05};/* 山地步兵營眼中的地形防禦倍率 */
var ENG_FORT=.5;function engFortOn(){return S.exp&&!(typeof window!=='undefined'&&window.CAPT==='oldeng')}
function unitPow(u,E,attack){const N=N_(u.tag),m=mods(N),t=UT(u);let v=(attack?t.atk:t.def)*u.str*(.55+.45*u.org)*(t.gw?genMult(u,t,attack):1);/* 裝備代數 */if(u.ga!=null)v*=ayMul(u,t,attack);/* 火砲沒到齊(arty.js) */
  if(u.type==='inf')v*=m.infAD*(attack&&m.infAtk?1+m.infAtk:1);else{v*=m.armAD;if(attack)v*=m.armAtk*TERRAIN[PT[E]].arm;else if(S.exp&&m.armDef&&u.type==='arm')v*=1+m.armDef/* B1 重戰車 */}
  v*=attack?m.allAtk*barMult(u.p,E):m.allDef;/* 天險 */if(attack&&m.artDivAtk&&t.eq&&t.eq.art)v*=1+m.artDivAtk*(window.CAPT==='ayfree'?1:ayG(u));/* 火力計畫 */
  if(attack&&u.type==='arm'&&S.exp&&S.prov[E].fort&&!(typeof window!=='undefined'&&window.CAPT==='oldfa'))v*=1-.1*S.prov[E].fort*(t.eng?.5:1);/* 裝甲打要塞:每級要塞攻擊 −10%,有工兵只扣一半 */
  if(attack&&t.eng&&engFortOn()&&S.prov[E].fort){const L=S.prov[E].fort;v*=(1+.22*L)/(1+.22*L*(1-ENG_FORT))}/* 工兵破要塞:要塞對有工兵的進攻師效果減半(以攻方倍率抵消) */
  if(!attack){v*=TERRAIN[PT[E]].def*(1+.25*u.entr)*(1+.22*(S.prov[E].fort||0)*(1+(m.fortDef||0)));if(P[E].tag===u.tag)v*=u.tag==='SOV'&&!S.exp?1.15:1;v*=p2ProvDef(u,E);if(S.exp)v*=czGate(u,E)}
  if(!inSupply(u)){const ns=p2NoSup(u);v*=!attack&&S.exp&&m.nosupDef?1-(1-ns)*(1-m.nosupDef):ns/* 衡陽保衛戰 */}else v*=supMult(u);
  if(!attack&&S.exp){if(m.hillDefHome&&P[E].tag===u.tag&&(PT[E]==='mountain'||PT[E]==='hills'))v*=1+m.hillDefHome;/* 古斯塔夫防線 */if(m.wildDef&&P[E].tag===u.tag&&cpxWild(E))v*=1+m.wildDef;/* 上山 */if(m.cityDef&&PV[E]>=3)v*=1+m.cityDef;/* 城市防禦戰術 */}
  if(attack&&m.retake&&S.prov[E].o===u.tag)v*=1+m.retake;/* 收復本國領土 */
  if(attack&&S.exp){if(m.atkGerCore&&P[E].tag==='GER')v*=1+m.atkGerCore;/* 萊茵攻勢 */if(m.atkChina&&CHINA_AIR.has(P[E].tag))v*=1+m.atkChina;/* 一號作戰 */
    if(m.atkWinter||m.atkSummer){const mo=dateOf(S.day).m;if(m.atkWinter&&(mo===12||mo<=2))v*=1+m.atkWinter;if(m.atkSummer&&mo>=6&&mo<=8)v*=1+m.atkSummer}}/* 守望萊茵、巴格拉季昂 */
  /* 山地步兵營:在山地、丘陵進攻時抵銷大部分守方地形加成(按山地營占戰鬥營的比例) */if(attack&&S.exp&&t.mtnF&&MTN_T[PT[E]])v*=1+t.mtnF*(TERRAIN[PT[E]].def/MTN_T[PT[E]]-1);
  if((PT[E]==='mountain'||PT[E]==='hills')&&has(N,'mtn1'))v*=1.15;if(attack&&m.mtnAtk&&(PT[E]==='mountain'||PT[E]==='hills'))v*=1+m.mtnAtk;/* 國策「山地專家」 */
  if(attack&&isWinter(E,u.tag)&&!genIgnoresWinter(u))v*=S.exp?1-.4*(1-Math.min(1,m.winter||0)):.6;
  if(attack)v*=wxAtk(E);if(u.type==='arm')v*=fuelMult(N);
  v*=genMod(u,E,attack);
  if(navSup(u,E))v*=1.2;
  if(u.elite)v*=1.15;/* 精銳師(例如武裝親衛隊) */
  if(attack&&intelOn(u.tag,S.prov[E].c))v*=1.1;
  if(!S.exp&&attack&&S.blitz&&S.blitz[u.tag]>S.day)v*=u.type==='arm'?1.5:1.3;
  if(!S.exp&&S.surprise&&S.surprise[u.tag]>S.day)v*=.75;
  if(!S.exp&&u.tag==='SOV'&&S.day<PURGE_END)v*=N.unpurge?(attack?.85:.93):(attack?.7:.85);
  // 實驗模式:大國的素質差異改由國家精神表現(qual)
  return v*(S.exp&&N.major?1:(QUAL[u.tag]||1))*(1+(m.qual||0))}
function isWinter(p,tag){const m=dateOf(S.day).m;if(!(m===12||m<=2)||P[p].lat<=48||P[p].lon<=23)return false;if(!S.exp){if(tag==='FIN')return false;if(tag==='SOV')return S.prov[p].o==='FIN'}return true}
/* 補給每 2 天重算一次:這兩天剛佔領、緊鄰有補給的我方省份,先當作有補給(所有國家相同;CAPT=oldsuplag 恢復) */
function supFresh(u,s){const q=S.prov[u.p];if(!S.exp||window.CAPT==='oldsuplag'||!q||q.capD==null||S.day-q.capD>1||!friendly(u.tag,u.p))return false;for(const y of NB[u.p])if(y<NL&&friendly(u.tag,y)&&s[y]>0&&s[y]<=10)return true;return false}
function inSupply(u){const s=S.sup&&S.sup[u.tag];return !s||s[u.p]>0||supFresh(u,s)}

/* 登陸或空降成功上岸時,組織度少掉的比例 */function landOrg(tag,para){const m=mods(N_(tag));return(has(N_(tag),'lnd1')?(m.lnd2?.08:.15):.3)*(para&&(m.paraOrg||0)?.5:1)}
// ---------- 每日推進 ----------
function step(){if(S.conf&&S.conf.wait)return;/* 和會進行中:暫停 */
  if(S.over)return;
  _mfQ=_mfQ||[];
  S.day++;
  const dt=dateOf(S.day);
  rebuildIndex();
  if(typeof cvHold==='function')cvHold();/* 改編中的師不動 */moveUnits();walkInNotify();
  rebuildIndex();
  battles();if(typeof aiStopBattles==='function')aiStopBattles();relieveTired();if(typeof relieveGuard==='function')relieveGuard();
  seaMoves();
  rebuildIndex();
  const NS=Object.values(S.nations).filter(n=>n.alive);
  // 空軍
  computeAir();
  airDay();nvMonth();airBatDay();
  for(let i=0;i<NS.length;i++){const N=NS[i];if((S.day+i)%10===0&&(N.ai||N.airAuto!==false))aiAir(N)}
  {const N=S.player&&N_(S.player);if(N&&N.alive)focusUnlockCheck(N);if(N&&N.alive&&dt.d!==1&&typeof routeTick==='function')routeTick(N)/* 路線因城市易手而開關;每月 1 日等戰況紀錄更新後再看 */;if(N&&N.alive&&S.exp&&typeof decCdNotify==='function')decCdNotify(N);if(N&&N.alive&&typeof mpNotify==='function')mpNotify(N);if(N&&N.alive&&N.autoDef&&(S.day%15===0||N._adNow)&&(N._adNow=false,true)&&typeof window!=='undefined'&&window.autoDefense){const k=()=>(N.armies||[]).map(A=>A.id+':'+(A.front?A.front.tgt+(A.front.border?'b':''):'-')).join(',');const k0=k();const r=window.autoDefense(N);if(window.farIdleNotify)window.farIdleNotify(N);/* 只在方向增減、本土被入侵,或某個方向的師數變動兩成以上(至少 5 師)時才寫一則;只是集團軍互換不寫 */if(r&&r.ok&&k()!==k0){const a=N._adRep,b=r.rep||{};const ks=new Set([...Object.keys(a||{}),...Object.keys(b)]);const big=!a||[...ks].some(t=>!a[t]||!b[t]||a[t][1]!==b[t][1]||Math.abs(a[t][0]-b[t][0])>=Math.max(5,a[t][0]*.2));if(big){N._adRep=b;log(r.msg,'','mil')}}}if(N&&N.alive)rvDay();if(N&&N.alive)awayDay(N);if(N&&N.alive&&N.autoDef&&N.autoRetake!==false&&N.war.length&&S.day%2===0)playerRetake(N);if(N&&N.alive&&S.exp&&N.autoDef&&N.autoOcc!==false&&(N.war.length||resOn())&&S.day%5===0)playerOccGuard(N);if(N&&N.alive&&S.exp&&N.autoDef&&S.day%5===0){playerCapGuard(N);playerPortGuard(N);playerRearGuard(N)}if(N&&N.alive){allyPinDay(N);homeLostTick(N);warNotices(N);surplusNote(N);if(typeof window!=='undefined'&&window.spoNag)window.spoNag(N)};if(N&&N.alive&&!N.manKeep){/* 手動進攻結束(攻下、停止或被擊退,師團停下且沒有在攻擊):自動交還集團軍(玩家可以關閉) */let back=0;const sty=[];for(const u of S.units)if(u.tag===N.tag&&u.man&&u.spA==null&&u.manAtk!=null&&!u.sea&&!u.path.length&&u.att==null){/* 0.97:打下的佔領區旁邊已經沒有敵軍,也沒有別的我國部隊:留一個師停在原地,不交還 */if(u.p===u.manAtk&&occupiedForeign(u.p)&&S.prov[u.p].c===N.tag&&!hostileAdj(N.tag,u.p)&&!S.units.some(x=>x!==u&&x.tag===N.tag&&x.p===u.p&&!x.sea&&!x.path.length&&x.att==null&&(x.gar||x.og===u.p||x.put||x.kp===u.p))){u.put=1;u.manK='put';u.manAtk=null;u.mDst=null;sty.push(u.p);continue}u.man=false;u.manK=null;u.manAtk=null;u.mDst=null;back++}for(const u of S.units)if(u.tag===N.tag&&u.mDst!=null&&!u.sea&&!u.path.length&&u.att==null){u.mDst=null;if(u.man&&u.manK==null){/* 未編組時下令的師抵達後:留在原地,直到它所屬集團軍的前線或目標改變 */const A=(N.armies||[]).find(a=>a.id===u.army);if(A)u.manK=(A.front?(A.front.tgt||'')+(A.front.border?'b':''):'-')+'|'+A.obj}}if(sty.length)log(`${sty.slice(0,4).map(pname).join('、')}${sty.length>4?` 等 ${sty.length} 省`:''}打下來以後沒有別的守軍,各留一個師停在原地。要調走的話,選取後按「交還集團軍」。`,'','mil');if(back)log(`手動進攻結束:${back} 個師交還集團軍指揮。`,'','mil')}if(N&&N.alive&&N.autoFac){fillIdleLines(N);fillIdleDocks(N)}if(N&&N.alive&&S.exp&&S.day%7===0&&typeof spareTick==='function')spareTick(N);/* 民用工廠閒置超過 30 天:暫停並彈窗提醒一次(同一段閒置只提醒一次;和頂部提示用同一個起算日) */if(N&&N.alive){const ic=idleCiv(N);if(ic>=3){if(N._icD==null)N._icD=S.day;if(S.day-N._icD>=30&&!N._icW){N._icW=1;const m=`有 ${Math.floor(ic)} 座民用工廠已閒置 ${S.day-N._icD} 天(建造佇列沒有項目可以分給它們)。可以到建造頁排工程,或勾選「自動排建造」。`;log(m,'warn','eco');if(typeof window!=='undefined'&&window.autoPauseHit)window.autoPauseHit('idle',m,true)}}else{N._icD=null;N._icW=0}}if(N&&N.alive&&N.autoCons&&S.day%5===0&&typeof window!=='undefined'&&window.autoConsFill)window.autoConsFill(N)}// 玩家勾選「持續自動防禦」
  // 艦隊
  navalDay();
  if(S.day%2===0){computeSupply();if(S.player&&S.exp!==undefined){const pl=S.player;const cut=[];for(const u of S.units){if(u.tag!==pl||u.sea)continue;const ins=inSupply(u);if(!ins&&u._ins!==false)cut.push(u);u._ins=ins}
    if(cut.length){const w=[...new Set(cut.map(u=>pname(u.p)))].slice(0,3).join('、');const msg=`${cut.length} 個師斷了補給(可能被包圍):${w}。${supCutTxt(pl,cut)}`;
      /* 不管自動暫停有沒有打開,都寫進戰報與重大戰損(兩個師以上;一個師的補給時有時無太常見,只跳自動暫停) */if(cut.length>=2)logLoss(msg,'warn');if(typeof window!=='undefined'&&window.autoPauseHit)window.autoPauseHit('enc',msg,false,cut[0].p)}
    {const h=[];for(const u of S.units){if(u.tag!==pl||u.sea)continue;const a=pktAge(pl,u.p),x=a>=PKT_HALF&&a<PKT_END;if(x&&!u._pkh)h.push(u);u._pkh=x?1:0}if(h.length)log(`${[...new Set(h.map(u=>pname(u.p)))].slice(0,3).join('、')}的 ${h.length} 個師被包圍滿 ${PKT_HALF} 天,組織恢復與補充減半;滿 ${PKT_END} 天會斷補給。`,'warn','mil')}
    pocketCheck(pl);regionPocketCheck(pl);corridorCheck(pl);acapCheck(pl);fleetDangerCheck(pl);usaEuropeNews(pl)}}
  for(const u of S.units){const m=mods(N_(u.tag));
    if(u.att==null&&!u.sea&&u._bt!==S.day){const rec=orgRec(u,m);u.org=Math.min(1+(m.orgMax||0),u.org+rec);/* 組織度上限(國家精神 orgMax) */if(!u.path.length)u.entr=Math.min(1,u.entr+.02)}
    if(!inSupply(u)&&!u.sea)u.str=Math.max(.1,u.str-.006);
    // 冬季非戰鬥損耗:在本土以外作戰(敵國領土或前線)的部隊,不熟悉嚴寒、缺冬裝、補給線長;缺補給加倍
    if(!u.sea&&P[u.p]&&P[u.p].tag!==u.tag&&weather(u.p)==='winter'&&(atWar(u.tag,P[u.p].tag)||hostileAdj(u.tag,u.p)))u.str=Math.max(.1,u.str-WINTER_ATT*(inSupply(u)?1:2)*Math.max(0,1-(mods(N_(u.tag)).winter||0)));/* 「嚴冬懲罰減輕」也減少冬季損耗 */
    // 補充
    if(u.str<1&&!u.sea&&inSupply(u)){const N=N_(u.tag),tp=UT(u),rm=mods(N);const need=Math.min(.03*(1+(rm.reinf||0))*ocF(u)*pktF(u),1-u.str),mpc=tp.mp*need*(1-(rm.reinfMp||0));/* 人海戰術、標準化零件、盤尼西林 */
      if(N.mp>=mpc&&canPay(N,tp,need)){N.mp-=mpc;const ha=u.str*(tp.eq.art||0),wa=need*(tp.eq.art||0),a0=N.stock.art||0;const gs=pay(N,tp,need,'re');if(u.type==='arm'&&S.exp){const W=N._tkW=N._tkW||{e:0,x:0};W.r=(W.r||0)+tkOf(tp.eq)*need}for(const k in gs)genMix(u,k,k==='art'?ha*ayG(u):u.str*tp.eq[k],k==='art'?Math.min(wa,a0):need*tp.eq[k],gs[k]);if(wa)ayMix(u,ha,wa,a0);u.str+=need;N.stat.mpLoss=(N.stat.mpLoss||0)+mpc/* 統計:補充用掉的人力 ≈ 傷亡 */}}}
  ayTick();if(typeof cvTick==='function')cvTick();if(typeof tankWearTick==='function')tankWearTick();
  if(S.day%5===0)resTick();
  if(S.exp){genSwapTick();if(S.day%10===0)for(const N of NS)genSync(N)}/* 裝備代數:換裝;庫存各代合計對齊 */
  for(let i=0;i<NS.length;i++){const N=NS[i];ppDay(N);moraleDay(N);if((S.day+i)%15===0)organize(N);if((S.day+i)%30===0&&(N.ai||N.tradeAuto!==false))aiTrade(N)}
  if(S.player&&alive(S.player)&&S.day%2===0)plansTick(N_(S.player));
  if(S.exp){for(let i=0;i<NS.length;i++){const N=NS[i];if(warDaysWithMajor(N)>0)N.ocD=ocMonths(N)*30+1;spiritDay(N);if(N.csWait)csDay(N);p2Day(N);if(!N.war.length||N._lwE&&!N.war.some(x=>N._lwE.includes(x)))N._lw0=N.stat.lostDiv;/* 停戰,或敵人全部換掉(例如義大利換邊):算新的戰爭 */N._lwE=N.war.slice();if(N.ai&&(S.day+i)%10===0)aiDecisions(N)}if(S.day%7===3)surrenderWeekly()}
  if(S.player&&alive(S.player))resRefill(N_(S.player));/* 要在國策和研究結算之前:兩者都可能讓研究槽空出 */
  for(let i=0;i<NS.length;i++){const N=NS[i];focusDay(N);if(N.ai&&(S.day+i)%5===0)aiFocus(N)}
  if(S.day%10===0)volTick();
  for(let i=0;i<NS.length;i++){const N=NS[i];spyDay(N);if(N.ai&&(S.day+i)%20===0)aiSpy(N)}
  if(S.day%5===0)occTick();
  ctbFront();
  if(typeof aidDay==='function'){aidDay();for(let i=0;i<NS.length;i++){const N=NS[i];if(N.ai&&(S.day+i)%30===7)aiAid(N)}}
  for(const N of NS){dayProduction(N);if(N.just){N.just.days--;if(N.just.days<=0){const jo=justOld(N,N.just.tgt);N.justDone={tgt:N.just.tgt,until:S.day+365};if(N.tag===S.player){log(`對${nm(N.just.tgt)}的戰爭藉口已完成,可以宣戰了。${jo?`原本對${nm(jo)}的戰爭藉口作廢。`:''}`,'good');/* 歸在預設開啟的「開戰」暫停類別(不受外交類別開關影響) */if(typeof window!=='undefined'&&window.autoPauseHit)window.autoPauseHit('war',`對${nm(N.just.tgt)}的戰爭藉口已完成,可以到外交頁宣戰(一年內有效)。`,false)}N.just=null}}}
  napDay();
  if(S.exp)capHintDay();
  if(S.exp&&window.CAPT!=='oldcaph')capHomeDay();
  if(S.exp&&typeof postDay==='function')postDay();
  if(typeof rbDay==='function')rbDay();
  if(typeof envWeek==='function')envWeek();
  if(typeof jCalmDay==='function')jCalmDay();
  if(S.exp&&S.day%7===0&&typeof fraArdTick==='function')fraArdTick();/* 法國「阿登情報」 */
  if(dt.d===1){histTick();if(typeof aidLendMonthly==='function')aidLendMonthly();if(typeof confMonthly==='function')confMonthly();if(typeof tribMonthly==='function')tribMonthly();if(S.exp&&typeof warStateTick==='function')warStateTick();if(S.exp&&typeof g2Monthly==='function')g2Monthly();if(S.exp&&typeof lateMonthly==='function')lateMonthly();if(S.player&&N_(S.player)&&typeof routeTick==='function')routeTick(N_(S.player),true);for(const N of NS){mpTick(N);N.mp+=mpMonthly(N);if(N.bombDmg>(N.bmbX||0))N.bmbX=N.bombDmg/* 被轟炸最重的時候(台詞用) */;N.bombDmg*=.5}S.wt=Math.max(0,S.wt-.2);computeRaid()}
  // AI
  for(let i=0;i<NS.length;i++){const N=NS[i];if(N.ai&&(S.day+i)%4===0)aiTick(N)}
  subjWarDay();allyCallDay();
  runEvents();moreFlush();
  sovAirTick();
  mvAudit();/* 測試用(MVCHECK):檢查調動有沒有漏記來源 */
  if(S.day%30===0)autosave();
  if(S.day>=dayOf(1948,1,1)&&!S.over&&!S.cont)gameOver(overTxt());
}
// 玩家勾選「持續自動防禦」+「自動收復本土」:和電腦同一套收復規則(retakeHome);不動手動下令的師、已設定進攻目標或固守的集團軍;20 天內進攻受挫的省份不再派
// 斷補給時說明怎麼救:最近一個有補給的我方省份,以及途中要經過幾個敵方省份
/* 靠海運的登陸場與佔領區斷補給時:找出打通哪一個海域就能恢復(和 supRegions、seaLane 同一套規則),寫出要搶哪個空域的制空權。ps = 那塊地的省份 */
function supLaneTxt(tag,ps){if(!seaSupOn()||!SAZ)return'';if(ps.some(i=>{const t=P[i].tag;return t&&(t===tag||allied(tag,t))}))return'';/* 本國或盟國原有的領土只看制海權 */
  const R=supRegions(tag);if(!R||!R.src)return'';const Z=new Set();for(const i of ps)for(const z of P[i].s)Z.add(z);if(!Z.size)return'';
  const cache=new Map(),hit=L=>[...Z].some(z=>L.has(z));if(hit(seaLane(tag,R.src,cache)))return'';
  const out=[];for(const[z,v]of[...cache]){if(v!==2)continue;const a=SAZ[z-NL];if(a==null||a<0)continue;const c=new Map(cache);c.set(z,1);if(hit(seaLane(tag,R.src,c)))out.push([z,a,seaControl(tag,z)])}
  if(!out.length)return'';out.sort((x,y)=>supAt(tag,y[1])-supAt(tag,x[1]));
  return `打通${out.length>1?'下面任何一個':'這個'}海域就會恢復補給:${out.slice(0,2).map(([z,a,c])=>`${SEA(z).name}(把${AZ[a].name}的制空權拉到 ${Math.round(SEA_AIR*100)}%,現在 ${supPct(tag,a)}%;或把艦隊戰力提高到 ${Math.ceil(c.en/2)} 以上,現在 ${Math.round(c.mine)})`).join('、')}。`}
/* 敵方補給的說明:tag 這塊地(含 p)和它的首都陸路不通、靠海路補給時,回傳靠哪幾片海域。和 supRegions、pktFind 同一套規則,只給文字用;陸路通、已經算口袋、不靠海、那裡沒有部隊時回傳 null。
   old=遠方的原有領土:只要有一片沿岸海域的敵艦不比它強就有補給;其餘要有連過來的航線 */
let _SF={d:-1};function seaFed(tag,p){if(!seaSupOn()||typeof SEA!=='function')return null;if(_SF.d!==S.day||_SF.s!==S)_SF={d:S.day,s:S,R:{}};const R=tag in _SF.R?_SF.R[tag]:_SF.R[tag]=supRegions(tag);if(!R||!R.comp)return null;
  const k=R.comp[p];if(k<0||R.hc[k]||R.pkt&&R.pkt[p]!=null)return null;const Z=new Set(),src=new Set(),ports=[];let old=false,inl=0;
  for(let i=0;i<NL;i++){const c=R.comp[i];if(c===k){const t=P[i].tag;if(t&&(t===tag||allied(tag,t)))old=true;if(P[i].s.length){ports.push(i);for(const z of P[i].s)Z.add(z)}else inl++}else if(c>=0&&R[i]&&!(R.pkt&&R.pkt[i]!=null))for(const z of P[i].s)src.add(z)}
  /* 沒有敵軍要補給的地方不寫 */if(!Z.size||!S.units.some(u=>!u.sea&&!u.dead&&R.comp[u.p]===k&&(u.tag===tag||allied(tag,u.tag))))return null;old=old&&!R.h6[k];const cache=new Map(),lane=old?null:seaLane(tag,src,cache);const st=z=>{if(!old)return seaZoneSt(tag,z,cache);const c=seaControl(tag,z);return c.en>c.mine?2:0};
  const open=[],shut=[];for(const z of Z){const v=st(z);if(old?v===0:lane.has(z))open.push([z,v]);else if(v===2)shut.push(z)}
  let air=0;if(!old&&SAZ)for(const[z]of open){const a=SAZ[z-NL];if(a!=null&&a>=0&&supAt(tag,a)>=SEA_AIR)air=Math.max(air,supAt(tag,a))}
  return{open,shut,ports:inl?ports:[],old,pk:!!R.h6[k],air}}
function seaFedTxt(tag,p){const F=seaFed(tag,p);if(!F)return null;const nz=z=>SEA(z).name,few=L=>L.slice(0,4).join('、')+(L.length>4?` 等 ${L.length} 片海域`:''),s=S.sup&&S.sup[tag]&&S.sup[tag][p],sh=F.shut.length?`${few(F.shut.map(nz))}已經被艦隊封住。`:'';
  if(!F.open.length)return s>0?null:['中斷,海路過不去',sh];if(!(s>0))return['沒有,離港口和補給中心太遠',''];
  const m=supMult({tag,p}),one=F.open.length===1;return[`${m<.995?`有,但離補給點遠(戰力 ×${m.toFixed(2)})`:'正常'},從海路來(${few(F.open.map(([z,v])=>nz(z)+(v===1?'・爭奪中':'')))})`,
    `${sh}要切斷得靠艦隊:在${one?'這片海域':'這些海域都'}要${F.old?'比對方強':'有對方 2 倍以上的戰力'}${F.air?`,也要先壓低對方的制空權(現在 ${Math.round(F.air*100)}%,要低於 ${Math.round(SEA_AIR*100)}%)`:''}${F.ports.length?`;或拿下這一帶的港口(${F.ports.slice(0,3).map(pname).join('、')}${F.ports.length>3?` 等 ${F.ports.length} 個`:''})`:''}。${F.pk?`切斷後第 ${PKT_HALF+1} 天起恢復減半,第 ${PKT_END+1} 天起斷補給。`:'切斷後就沒有補給。'}`]}
/* 從能補給的港口(src:旁邊的海域)到這些省份的沿岸要過幾片海、路上有哪些被切斷的海域:先比片數在不在上限內,再比被切斷的少。走不到回傳 null */
function supSeaPath(tag,src,ps){const Z=new Set();for(const i of ps)for(const z of P[i].s)Z.add(z);const cache=new Map(),cut=z=>seaZoneSt(tag,z,cache)===2;
  let fr=new Map();for(const z of src)fr.set(z,cut(z)?[z]:[]);const seen=new Set(fr.keys());let best=null;
  for(let d=0;d<30&&fr.size;d++){for(const[z,b]of fr)if(Z.has(z)&&(!best||d<=SEA_R&&b.length<best.cut.length))best={n:d,cut:b};if(best&&d>=SEA_R)break;
    const nf=new Map();for(const[z,b]of fr)for(const y of seaNb(z,tag)){if(d>=SEA_R&&seen.has(y))continue;const nb=cut(y)&&!b.includes(y)?[...b,y]:b,o=nf.get(y);if(!o||nb.length<o.length)nf.set(y,nb)}for(const y of nf.keys())seen.add(y);fr=nf}
  return best}
const supFarTxt=n=>`離最近能補給的港口 ${n} 片海域,上限是 ${SEA_R} 片`;
/* 登陸前先算:占領 r 之後有沒有補給(照現在的艦隊與制空權)。沒有交戰、或不靠海運時算有 */
function landSup(tag,r){if(!S.exp)return{ok:true};const q=S.prov[r],c0=q.c;let R;try{q.c=tag;R=supRegions(tag)}finally{q.c=c0}if(!R||R[r])return{ok:true};
  const t=P[r].tag;if(!R.src||t&&(t===tag||allied(tag,t)))return{ok:false,t:'沿海被較強的敵方艦隊控制'};const x=supSeaPath(tag,R.src,[r]);
  if(!x||x.n>SEA_R)return{ok:false,far:x?x.n:null,t:x?supFarTxt(x.n):'沒有航線能從我方港口過去'};return{ok:false,t:`航線被敵方艦隊切斷:${x.cut.map(z=>supSeaNum(tag,z)).join('、')}`}}
const landSupTxt=(tag,r)=>{const x=landSup(tag,r);return x.ok?'登陸後的補給:有。':`登陸後的補給:無(${x.t})。`};
/* 斷補給的原因:看斷補給的師最多的那塊陸地。沿海都被較強敵艦控制 → 海運中斷;沒有港口 → 陸路被切斷;其他情況照舊寫最近的補給 */
/* 打通任何一片海都還不夠時:距離太遠,或好幾片同時被封 */
function supFixTxt(tag,ps){if(!seaSupOn()||ps.some(i=>{const t=P[i].tag;return t&&(t===tag||allied(tag,t))}))return'';const R=supRegions(tag);if(!R||!R.src)return'';const x=supSeaPath(tag,R.src,ps);if(!x)return'';
  if(x.n>SEA_R)return `這裡${supFarTxt(x.n)}:就算打贏海戰也不會恢復。要先在 ${SEA_R} 片海域以內取得港口(攻下或讓盟國加入),或打通陸路。`;
  return x.cut.length>1?`航線上的${x.cut.map(z=>supSeaNum(tag,z)).join('、')}要全部打通,補給才會恢復:每一片都要艦隊到敵方的一半以上,或制空權到 ${Math.round(SEA_AIR*100)}%。`:''}
/* 陸塊的快取一天只算一次:當天才占領的省份不在裡面,原因會寫不出來(南安普敦空降)。寫原因時重新算一次,寫完放回原本的快取,不影響當天其他判斷 */
function supCutTxt(tag,cut){const o=_FC;_FC={d:-1,s:null};try{return supCutTxt0(tag,cut)}finally{_FC=o}}
/* 任何時候查這個省份為什麼沒有補給(省份面板、選取部隊、陸軍頁);有補給或不是我方控制時回傳 ''。同一天同一省只算一次 */
let _SW={d:-1};function supWhy(tag,p){const s=S.sup&&S.sup[tag];if(!s||s[p]>0||!friendly(tag,p))return'';if(_SW.d!==S.day||_SW.s!==S)_SW={d:S.day,s:S};const k=tag+p+'|'+S.prov[p].c;return _SW[k]!=null?_SW[k]:_SW[k]=(t=>/海運中斷/.test(t)?t+'補給每兩天重算一次。':t)(supCutTxt(tag,[{p}]))}
/* 一片海的敵我艦隊與制空,寫在海域名字後面 */
const supSeaNum=(tag,z)=>{const c=seaControl(tag,z),a=SAZ?SAZ[z-NL]:null;return `${SEA(z).name}(敵方艦隊 ${Math.round(c.en)},我方 ${Math.round(c.mine)}${a!=null&&a>=0?`;${AZ[a].name}制空 ${supPct(tag,a)}%`:''})`};
function supCutTxt0(tag,cut){const L=friendComp(tag),n={};for(const u of cut)if(L[u.p]>=0)n[L[u.p]]=(n[L[u.p]]||0)+1;const k=Object.keys(n).sort((a,b)=>n[b]-n[a])[0];const esc0=escapeTxt(tag,(cut.find(u=>L[u.p]===+k)||cut[0]).p);if(k==null)return esc0;
  const Z=new Set();let any=false;for(let i=0;i<NL;i++)if(L[i]===+k){if(S.sup[tag]&&S.sup[tag][i]>0)any=true;for(const z of P[i].s)Z.add(z)}
  if(any){const rc=cut.some(u=>(S._rcut||[]).includes(u.p));return rc?'原因:佔領區的抵抗太高,游擊隊切斷了補給,需要增派守軍。'+esc0:esc0}
  if(pktAge(tag,(cut.find(u=>L[u.p]===+k)||cut[0]).p)>=PKT_END)return `原因:被包圍滿 ${PKT_END} 天,口袋裡的存糧用完了。`+esc0;
  if(!Z.size)return '原因:陸路被敵軍切斷,這一帶也沒有港口。'+esc0;
  const kps=[];for(let i=0;i<NL;i++)if(L[i]===+k)kps.push(i);const LT=supLaneTxt(tag,kps)||supFixTxt(tag,kps);
  const bad=[...Z].map(z=>({z,...seaControl(tag,z)})).filter(x=>x.en>x.mine).sort((a,b)=>(b.en-b.mine)-(a.en-a.mine));
  if(bad.length)return `原因:海運中斷。這一帶靠港口補給,但${bad.length===Z.size?'沿海都':''}被較強的敵方艦隊控制:${bad.slice(0,2).map(x=>`${SEA(x.z).name}(敵方戰力 ${Math.round(x.en)},我方 ${Math.round(x.mine)})`).join('、')}${bad.length>2?' 等':''}。${LT||'艦隊奪回其中一片海域的優勢,或打通陸路,補給就會恢復。'}`;
  return '原因:海運中斷。這一帶靠港口補給,但從我方港口過來的航線被敵方艦隊切斷,或距離太遠(最多 3 個海域)。'+LT}
function escapeTxt(tag,p0){const sup=S.sup&&S.sup[tag];if(!sup)return'';const prev=new Map([[p0,-1]]);const Q=[p0];let hit=-1;
  while(Q.length&&hit<0){const p=Q.shift();for(const q of NB[p]){if(q>=NL||prev.has(q)||!canEnter(tag,q))continue;prev.set(q,p);if(sup[q]>0&&friendly(tag,q)&&!hostileAt(tag,q)){hit=q;break}Q.push(q)}}
  if(hit<0)return'附近找不到有補給的我方省份,只能靠海運或空投補給撐住。';const path=[];for(let q=hit;q!==p0&&q>=0;q=prev.get(q))path.unshift(q);
  const bad=path.filter(q=>!friendly(tag,q)||hostileAt(tag,q));
  return `最近有補給的我方省份是${pname(hit)}(${path.length} 個省份外)${bad.length?`,途中要先打下${bad.slice(0,3).map(pname).join('、')}`:',路上沒有敵軍,可以馬上撤過去'}。`}
// 快被包圍的警告:我方 4 師以上的省份,大部分相鄰省份是敵方、鄰近敵軍比守軍強,往後方的通道很少。同一省 30 天內只警告一次
// 被包圍的危險(警告與玩家集團軍撤退共用):敵方鄰省六成以上且兵力 1.2 倍以上,或往後方有補給的通道只剩一條且兵力不輸
function encRisk(tag,p){const sup=S.sup&&S.sup[tag];if(!sup)return null;const land=NB[p].filter(q=>q<NL);if(land.length<2)return null;
  const en=land.filter(q=>atWar(tag,S.prov[q].c)||hostileAt(tag,q));if(en.length<2)return null;
  const esc=land.filter(q=>friendly(tag,q)&&!hostileAt(tag,q)&&sup[q]>0);
  const E=[];for(const q of land)for(const u of S.at[q]||[])if(!u.sea&&atWar(tag,u.tag))E.push(u);if(!E.length)return null;
  const D=(S.at[p]||[]).filter(u=>!u.sea&&(u.tag===tag||withus(tag,u.tag)));const w=(WIDTH[PT[p]]||8)*13;
  const r=widthPow(E,p,true,w*1.5)/Math.max(1,widthPow(D,p,false,typeof window!=='undefined'&&window.CAPT==='oldplan'?w:w*1.5));/* 雙方都算 1.5 倍寬度(預備隊輪替上場):原本守方只算 1 倍,一省 40 個師也會被判定危險 */
  return{risky:(en.length/land.length>=.6&&r>=1.2)||(esc.length<=1&&r>=1&&en.length>=2),land,en,esc,D,r}}
/* 退路那一省自己也連不回本土或盟國首都(例如哥本哈根):是死路,警告要寫明。和大口袋警告用同一個標準。只改文字 */
function escDead(tag,p,q){const ok=x=>x<NL&&x!==p&&friendly(tag,x)&&!hostileAt(tag,x);const caps=new Set();for(const X of Object.values(S.nations))if(X.alive&&(X.tag===tag||allied(tag,X.tag))&&X.capital!=null&&X.capital>=0)caps.add(X.capital);
  const g=[q],seen=new Set(g);for(let i=0;i<g.length;i++){if(caps.has(g[i])||g.length>60)return'';for(const y of NB[g[i]])if(ok(y)&&!seen.has(y)){seen.add(y);g.push(y)}}
  return g.some(x=>P[x].s.length)?'sea':'none'}
function escRouteTxt(tag,p,esc){const L=esc.slice(0,2),D=L.map(q=>escDead(tag,p,q)),dead=L.filter((q,i)=>D[i]);return`退路只剩${L.map(pname).join('、')}`+(dead.length?`(${dead.length<L.length?dead.map(pname).join('、')+'是死路:':'是死路:'}從那裡沒有陸路回到本土或盟國的主要領土,${D.includes('sea')?'只能再靠港口海運':'也沒有港口'})`:'')}
/* 真的沒有地方可撤(旁邊的退路都是死路,自己和退路也都沒有能運兵回去的港口):不叫人撤,改寫做得到的事。只改文字 */
function encStay(tag,p,esc){const port=x=>P[x].s.length&&!seaEvacNo(tag,[x]);/* 被圍的就是首都時,退路那邊當然連不到首都;後面還有 4 省以上就算有地方去(例如華沙旁邊還有大片波蘭) */const cap=Object.values(S.nations).some(X=>X.alive&&X.capital===p),big=q=>{const g=[q],seen=new Set([p,q]);for(let i=0;i<g.length&&g.length<4;i++)for(const y of NB[g[i]])if(y<NL&&!seen.has(y)&&friendly(tag,y)&&!hostileAt(tag,y)){seen.add(y);g.push(y)}return g.length>=4};
  if(port(p)||esc.some(q=>{const d=escDead(tag,p,q);return!d||d==='sea'&&port(q)||cap&&big(q)}))return'';
  return`${esc.length?`撤過去一樣會被圍住,建議守在這裡,讓累的師輪流到${esc.slice(0,2).map(pname).join('、')}休整`:'撤不出去,建議守住,等援軍打通'}。真的守不住時,集中還能打的師,往敵軍較少的方向打開缺口。`}
function pocketCheck(tag){const N=N_(tag);if(!N||!N.war.length)return;const sup=S.sup&&S.sup[tag];if(!sup)return;N._pk=N._pk||{};const cnt={};
  for(const u of S.units)if(u.tag===tag&&!u.sea&&!u.dead)cnt[u.p]=(cnt[u.p]||0)+1;
  for(const k in cnt){const p=+k,n=cnt[p];if(n<4||!(sup[p]>0)||(N._pk[p]!=null&&S.day-N._pk[p]<30))continue;
    const R=encRisk(tag,p);const PS=N._pkS=N._pkS||{};if(!R||!R.risky){delete PS[p];continue}const{land,en,esc,D,r}=R;
    /* 和上次警告比:倍數沒有明顯上升(不到 1.25 倍)、通道沒有變少,只記紀錄不暫停 */const pv=PS[p];const calm=!!pv&&r<pv.r*1.25&&esc.length>=pv.e;PS[p]={r:calm?pv.r:r,e:calm?pv.e:esc.length};
    /* 最近 30 天在這一省守住過(攻方失敗):寫進警告,只記紀錄不暫停 */
    const held=(S.btLog||[]).filter(b=>b.E===p&&!b.won&&(b.dt===tag||allied(tag,b.dt))&&S.day-b.d1<=30).pop();
    N._pk[p]=S.day;const nA=D.filter(u=>u.tag!==tag).length;const stay=encStay(tag,p,esc);const mTxt=`${pname(p)}的 ${n} 個${nm(tag)}師有被包圍的危險:${land.length} 個相鄰省份有 ${en.length} 個是敵方,${esc.length?escRouteTxt(tag,p,esc):P[p].s.length?'陸上沒有退路,只靠港口海運':'已經沒有退路'}。${stay?stay:'建議趁補給線還在時撤出,或增援。'}`+(tag===S.player&&P[p].s.length&&esc.length<2?seaEvacNo(tag,[p]):'')+(()=>{if(tag!==S.player||stay)return'';const m=D.filter(u=>u.tag===tag&&u.man&&u.ck==null).length;return m?(m===n?'這些師都是你親自下令的,不會自動撤退,要撤請自己下令。':`其中 ${m} 個師是你親自下令的,不會自動撤退,要撤請自己下令。`):''})();const mDt=`鄰近敵軍約為守軍的 ${r.toFixed(1)} 倍${nA?`(同一省另有盟軍 ${nA} 師,我們調不動;倍數是連盟軍一起算)`:''}。`+(held?`(不過 ${S.day-held.d1} 天前這裡剛擋下${nm(held.at)} ${held.nA} 師的進攻,對方損失 ${held.la} 師、我方 ${held.ld} 師;倍數只看兵力,沒算這次戰果。)`:'');const msg=dtl(mTxt,mDt);
    if(held||calm)log(msg+(calm&&!held?'和上次警告相比局勢沒有明顯變化,不暫停。':''),'warn');else logLoss(msg,'bad');if(!held&&!calm&&typeof window!=='undefined'&&window.autoPauseHit)window.autoPauseHit('enc',msg,false,p);break}}
// 大口袋警告(登陸場、被切斷的整塊地區):把相連的我方與盟軍省份當成一塊,連不回自己或盟國首都的就算口袋;裡面我方 4 師以上、周圍有敵軍時警告
// 等級:1 注意(補給只靠一個港口,或周圍敵軍不比守軍弱)、2 危險(敵軍 1.5 倍以上,或只靠一個港口且敵軍不比守軍弱)、3 緊急(已經有部隊斷補給,或沒有港口)
// 等級上升時再警告;2 級以上寫進重大戰損並自動暫停,30 天後仍未解除再提醒一次;1 級只講一次。只是提醒,不影響電腦與戰鬥
function regionPocketCheck(tag){const N=N_(tag);if(!N||!N.war.length)return;const sup=S.sup&&S.sup[tag];
  const ok=x=>x<NL&&friendly(tag,x)&&!hostileAt(tag,x);const caps=new Set();for(const X of Object.values(S.nations))if(X.alive&&(X.tag===tag||allied(tag,X.tag))&&X.capital!=null&&X.capital>=0)caps.add(X.capital);
  const mine={};for(const u of S.units)if(u.tag===tag&&!u.sea&&!u.dead)mine[u.p]=(mine[u.p]||0)+1;const seen=new Set();const W=N._rpk=N._rpk||{};const live=new Set();
  const RT=new Set();/* 已確認連得回首都的省份:前面的群組找到首都就提早停止搜尋,沒搜完的省份也記在這裡,後面的群組碰到就算連得回(原本會被擋住,誤報成口袋) */
  for(const k in mine){const p0=+k;if(seen.has(p0)||!ok(p0))continue;const g=[p0];seen.add(p0);let rooted=caps.has(p0);
    for(let i=0;i<g.length&&!rooted;i++)for(const y of NB[g[i]])if(ok(y)){if(RT.has(y)){rooted=true;break}if(!seen.has(y)){seen.add(y);g.push(y);if(caps.has(y)||g.length>60)rooted=true}}
    if(rooted){for(const x of g)RT.add(x);continue}let n=0,main=p0;for(const x of g){n+=mine[x]||0;if((mine[x]||0)>(mine[main]||0))main=x}if(n<4)continue;
    const gs=new Set(g),E=new Set();for(const x of g)for(const y of NB[x])if(y<NL&&!gs.has(y))for(const u of S.at[y]||[])if(!u.sea&&atWar(tag,u.tag))E.add(u);if(!E.size)continue;
    let ep=0,dp=0;for(const u of E)ep+=unitPow(u,u.p,true);for(const x of g)for(const u of S.at[x]||[])if(!u.sea&&(u.tag===tag||withus(tag,u.tag)))dp+=unitPow(u,x,false);const r=ep/Math.max(1,dp);
    const ports=g.filter(x=>P[x].s.length);const cut=g.some(x=>mine[x]&&sup&&!(sup[x]>0));
    const lv=(cut||!ports.length)?3:(r>=1.5||(ports.length<=1&&r>=1))?2:(r>=1||ports.length<=1)?1:0;const key=Math.min(...g);live.add(key);
    const pv=W[key];if(!lv){delete W[key];continue}if(pv&&lv<pv.lv){W[key]={lv,d:S.day};continue}/* 情況好轉:記下較低等級,之後再惡化才會再警告 */if(pv&&lv===pv.lv&&(lv<2||S.day-pv.d<30))continue;/* 1 級只講一次;2 級以上 30 天後仍未解除再提醒 */W[key]={lv,d:S.day};
    const pn=ports.slice(0,3).map(pname).join('、');
    const msg=`${['','注意','危險','緊急'][lv]}:${pname(main)}一帶的 ${n} 個${nm(tag)}師(共 ${g.length} 個省份)連不回本土或盟國的主要領土,${ports.length?`補給全靠${pn}${ports.length>3?' 等':''}的港口`:'這一帶沒有港口,無法從海上補給'}。周圍敵軍${r<.1?'不到守軍的 0.1 倍':`約為守軍的 ${r.toFixed(1)} 倍`}。${pktTxt(tag,main)?pktTxt(tag,main)+'。':''}`
      +(ports.length===1?`如果${pn}失守,這 ${n} 個師會全部斷補給,斷補給時再被擊退就會被殲滅。`:'')+(tag===S.player?seaEvacNo(tag,ports):'')+(cut?'已經有部隊斷了補給。'+(tag===S.player?supLaneTxt(tag,g):''):'')
      +(ports.length?`要保住部隊:趁港口還在時從${pn}海運撤回,或增援、加強空軍與海軍支援。`:'只能嘗試突圍,或增援打通補給線。');
    if(lv>=2){logLoss(msg,'bad');if(typeof window!=='undefined'&&window.autoPauseHit)window.autoPauseHit('enc',msg,false,main)}else log(msg,'warn','mil')}
  for(const k in W)if(!live.has(+k))delete W[k]}
// 深入敵後的提前警告(只提醒玩家,不影響電腦與戰鬥):我方 6 師以上只靠「一個省份」和後方相連、那一帶沒有港口,而且通道旁邊的敵軍不比通道守軍弱。
// 上面的大口袋警告要等到已經連不回去才出現,這個在還連得到的時候就先講。同一條通道 30 天內只講一次
const COR_DIV=6;
function corridorInfo(tag){const N=N_(tag);const ok=x=>x<NL&&friendly(tag,x)&&!hostileAt(tag,x);const caps=[];for(const X of Object.values(S.nations))if(X.alive&&(X.tag===tag||allied(tag,X.tag))&&X.capital!=null&&X.capital>=0&&ok(X.capital))caps.push(X.capital);if(!caps.length)return[];
  const reach=c=>{const r=new Set(caps.filter(x=>x!==c)),q=[...r];for(let i=0;i<q.length;i++)for(const y of NB[q[i]])if(y!==c&&!r.has(y)&&ok(y)){r.add(y);q.push(y)}return r};
  const all=reach(-1),mine={};for(const u of S.units)if(u.tag===tag&&!u.sea&&!u.dead&&all.has(u.p))mine[u.p]=(mine[u.p]||0)+1;const out=[];
  for(const c of all){if(caps.includes(c)||NB[c].filter(y=>y<NL&&atWar(tag,S.prov[y].c)).length<2||NB[c].filter(y=>all.has(y)).length<2)continue;
    const r=reach(c),g=[];for(const x of all)if(x!==c&&!r.has(x))g.push(x);if(!g.length||g.some(x=>P[x].s.length))continue;let n=0,main=g[0];for(const x of g){n+=mine[x]||0;if((mine[x]||0)>(mine[main]||0))main=x}if(n<COR_DIV)continue;
    let ep=0,dp=0;for(const y of NB[c])if(y<NL)for(const u of S.at[y]||[])if(!u.sea&&atWar(tag,u.tag))ep+=unitPow(u,c,true);const D=(S.at[c]||[]).filter(u=>!u.sea&&(u.tag===tag||withus(tag,u.tag)));for(const u of D)dp+=unitPow(u,c,false);
    if(!ep||ep<dp)continue;out.push({c,n,main,g,nD:D.length,r:dp>0?ep/dp:Infinity})}
  return out.sort((a,b)=>b.n-a.n||b.r-a.r)}
/* 盟友的首都被敵軍切斷(連不回自己大部分的國土)或整個被圍住:寫進戰報並暫停一次,解圍時再寫一行。靠海、或和別的盟友首都相連的不算。
   S.acap[盟友]={d:哪天說的,on:還在包圍中};同一國 30 天內不重複。只有提醒,不影響戰局 */
function acapCut(t){const N=N_(t),c=N.capital;if(c==null||!S.prov[c]||!friendly(t,c))return null;const seen=new Set([c]),st=[c];let foe=false;
  let all=0;for(let i=0;i<NL;i++)if(P[i].tag===t&&S.prov[i].c===t&&!colonial(t,i))all++;let own=0;
  while(st.length){const x=st.pop();if(P[x].s.length)return null;if(P[x].tag===t&&S.prov[x].c===t&&!colonial(t,x))own++;
    for(const y of NB[x]){if(y>=NL||seen.has(y))continue;if(friendly(t,y)){for(const m of Object.values(S.nations))if(m.alive&&m.tag!==t&&m.capital===y&&S.prov[y].c===m.tag)return null;seen.add(y);st.push(y)}else if(atWar(t,S.prov[y].c))foe=true}}
  if(!foe||!(seen.size===1||own*2<all))return null;
  let n=0;for(const u of S.units)if(!u.sea&&seen.has(u.p)&&friendly(t,u.p)&&(u.tag===t||withus(t,u.tag)))n++;return{c,n,sup:!!(S.sup&&S.sup[t]&&S.sup[t][c]>0),rest:all>own}}
function acapCheck(pl){if(!S.exp||!pl||!N_(pl)||!N_(pl).war.length)return;const A=S.acap=S.acap||{};
  for(const N of Object.values(S.nations)){const t=N.tag;if(t===pl||!N.alive||!allied(pl,t)||!N.war.length){if(A[t])A[t].on=0;continue}const o=A[t],r=acapCut(t);
    if(!r){if(o&&o.on){o.on=0;if(N.capital!=null&&friendly(t,N.capital))log(`${pname(N.capital)}的包圍解除了,${nm(t)}的首都重新和外面連上。`,'good','mil')}continue}
    if(o&&(o.on||S.day-o.d<30))continue;A[t]={d:S.day,on:1};const s=surrenderInfo(N);
    const msg=`盟友${nm(t)}的首都${pname(r.c)}被敵軍包圍${r.rest?',和國內其他地方斷開':''}。${r.n?`圈裡有 ${r.n} 個師`:'圈裡沒有守軍'},${r.sup?'目前還有補給':'已經斷補給'}。${nm(t)}的投降進度是 ${Math.round(s.total)}/${Math.round(s.thr)}。`;
    log(msg,'warn','mil');if(typeof window!=='undefined'&&window.autoPauseHit)window.autoPauseHit('enc',msg,false,r.c)}}
/* N._cor[通道]={d 上次說的日子,s 最後一天還有危險,n、r 上次「暫停」時會被困的師和敵我比}。第一次暫停;之後同一條通道 30 天說一次,要比上次暫停時明顯更糟
   (師多一半以上,或敵我比多三成以上)才再暫停,否則只寫進戰報。危險消失滿 30 天後再出現,當作新的。沒有守軍時敵我比是無限大,存成 COR_MAX(存檔不能存無限大) */
const COR_GAP=30,COR_N=1.5,COR_R=1.3,COR_MAX=999;
function corridorCheck(tag){const N=N_(tag);if(!S.exp||!N||!N.war.length)return;const W=N._cor=N._cor||{};
  for(const x of corridorInfo(tag)){const r=Math.min(COR_MAX,x.r);let w=W[x.c];
    if(typeof w==='number')/* 舊存檔只記日子:30 天內說過的,用現在的情況當基準;更早的當作新的 */w=S.day-w<COR_GAP?W[x.c]={d:w,s:S.day,n:x.n,r}:null;
    if(w&&S.day-w.s>=COR_GAP)w=null;if(w){w.s=S.day;if(S.day-w.d<COR_GAP)continue}
    const up=w?[x.n>w.n*COR_N?`會被困的師從 ${w.n} 個變成 ${x.n} 個`:'',r>w.r*COR_R?(x.nD?`敵軍從守軍的 ${w.r.toFixed(1)} 倍變成 ${r.toFixed(1)} 倍`:'這個省份已經沒有守軍了'):''].filter(Boolean):[],stop=!w||up.length>0;
    W[x.c]=stop?{d:S.day,s:S.day,n:x.n,r}:{...w,d:S.day};const m=pname(x.c);
    const msg=`注意:${pname(x.main)}一帶的 ${x.n} 個${nm(tag)}師,只靠${m}這一個省份和後方相連。${m}${x.nD?`只有 ${x.nD} 個師防守,旁邊的敵軍約為守軍的 ${x.r.toFixed(1)} 倍`:'沒有守軍,旁邊就有敵軍'};一旦失守,這 ${x.n} 個師會整批被包圍、斷補給。可以增援${m},或趁現在把部隊撤回來。${up.length?`比上次暫停時更危險:${up.join(',')}。`:''}`;
    logLoss(msg,'bad');if(!stop)continue;if(typeof window!=='undefined'&&window.autoPauseHit)window.autoPauseHit('enc',msg,false,x.c);return}}
// 美軍第一次在歐洲登陸或抵達(英國本土也算)時,通知同陣營的玩家一次:參戰後先看到的多半是太平洋的戰報,歐洲的玩家要等很久才知道美軍來了
function usaEuropeNews(pl){if(!S.exp||S._usEu||pl==='USA'||!alive('USA')||!atWar('USA','GER')||!allied(pl,'USA'))return;
  const at={};for(const u of S.units){if(u.tag!=='USA'||u.sea)continue;const p=u.p;if(p>=NL||P[p].lon<-12||P[p].lon>45||P[p].lat<34)continue;at[p]=(at[p]||0)+1}
  const L=Object.entries(at).sort((a,b)=>b[1]-a[1]);if(!L.length)return;S._usEu=1;const n=L.reduce((a,x)=>a+x[1],0);
  log(`美軍抵達歐洲:首批 ${n} 個美國師已經在${L.slice(0,2).map(([p])=>`${pname(+p)}(${nm(S.prov[+p].c)})`).join('、')}${L.length>2?'等地':''}。美國開始在歐洲集結兵力。`,'big')}
// 停著的艦隊:同一海域或相鄰海域有比它強 1.5 倍以上的敵方艦隊時提醒(同一支艦隊 20 天內只提醒一次),並建議最近的安全海域
/* 這片海域的敵方艦隊(含潛艇、航艦)是不是達到我方(own+當地友軍)的 1.5 倍 */function seaStrong(tag,x,own){let en=0,mi=own;for(const g of S.fleets)if(g.z===x){if(atWar(tag,g.tag))en+=navStr(g);else if(allied(tag,g.tag))mi+=navStr(g)}return en>0&&en>=mi*1.5}
/* 撤退航線:避開有強敵的海域;找不到就回傳 false(艦隊不動) */function orderFleetSafe(f,z,own){const prev=new Map([[f.z,-1]]),q=[f.z];for(let i=0;i<q.length&&!prev.has(z);i++)for(const y of seaNb(q[i],f.tag))if(!prev.has(y)&&!seaStrong(f.tag,y,own)){prev.set(y,q[i]);q.push(y)}
  if(!prev.has(z))return false;const r=[];for(let x=z;x!==f.z;x=prev.get(x))r.push(x);f.path=r.reverse();f.prog=0;return true}
/* 離 z 最近、比較安全的海域(沒有則 null):目前沒有優勢敵艦、不緊鄰敵方海岸,優先靠近我方或盟國海岸 *//* 和危險警告同一套標準:敵方戰力含潛艇、航艦,達到(撤過去的艦隊+當地友軍)的 1.5 倍就不算安全。own=撤過去的艦隊戰力 */function fleetSafeZone(tag,z,hp,own=0){const eN=x=>seaStrong(tag,x,own);
      const bad=x=>{const c=seaControl(tag,x);return eN(x)||c.en>c.mine*.8||hp>0&&navBmbDay(tag,x)*30>=hp*.2};
      const coast=x=>{let en=false,fr=false;for(const b of SEA(x).n){if(b>=NL)continue;const c=S.prov[b].c;if(atWar(tag,c))en=true;else if(allied(tag,c))fr=true}return{en,fr}};
      const seen=new Set([z]);let fr=[z],alt=null,near=null;const calm=x=>!SEA(x).n.some(q=>q>=NL&&eN(q));for(let d=0;d<6&&fr.length;d++){const nx=[];for(const a of fr)for(const b of seaNb(a,tag)){if(b<NL||seen.has(b))continue;seen.add(b);if(eN(b))continue;/* 不穿過有強敵的海域 */nx.push(b);if(bad(b))continue;const c=coast(b);if(c.en)continue;if(!calm(b)){if(near==null&&c.fr)near=b;continue}if(c.fr)return b;if(alt==null)alt=b}fr=nx}return alt!=null?alt:near}
/* 建議的海域旁邊還有較強的敵艦(找不到更好的才會建議):照實寫出來 */const safeZoneTxt=(tag,z,own)=>SEA(z).n.some(q=>q>=NL&&seaStrong(tag,q,own))?`附近沒有真正安全的海域,只能先撤到${SEA(z).name}(旁邊還有較強的敵艦)。`:`最近比較安全的海域是${SEA(z).name}。`;
/* 敵方海軍轟炸機每天對這片海域造成的總傷害(和 air.js 的結算同一條公式;分攤給海域裡所有和它交戰的艦隊) */function navBmbDay(tag,z){let t=0;for(const N of Object.values(S.nations)){if(!N.alive||!N.wing||!atWar(tag,N.tag))continue;for(const k in N.wing){const w=N.wing[k];if(w.nav>0&&AZ[k]&&AZ[k].seas.includes(z))t+=w.nav*mods(N).navb*supAt(N.tag,+k)*.012*(MED_SEAS.has(z)?1+(mods(N).medTorp||0):1)}}return t}
/* 停在 z 的我方艦隊會不會被飛機炸光:照目前的敵機,30 天內會損失兩成以上才算。回傳 {hp,day:每天損失,days:約幾天全滅} */function fleetAirDanger(tag,z,fs){const d=navBmbDay(tag,z);if(d<=0)return null;const all=S.fleets.filter(f=>f.z===z&&allied(tag,f.tag));const hp=fs.reduce((a,f)=>a+fleetHP(f),0),day=d*fs.length/Math.max(1,all.length);return hp>0&&day*30>=hp*.2?{hp,day,days:Math.max(1,Math.ceil(hp/day))}:null}
/* 玩家的「撤回」按鈕:停在原地、自己或旁邊海域的敵方艦隊有 1.5 倍以上戰力(和上面的警告同一個判斷),而且附近有安全海域的艦隊。每片海域一筆 */
function fleetDangerList(tag){if(!S.exp||!N_(tag)||!N_(tag).war.length)return[];const by=new Map();for(const f of S.fleets)if(f.tag===tag&&!(f.path&&f.path.length)&&navStr(f)>0){if(!by.has(f.z))by.set(f.z,[]);by.get(f.z).push(f)}
  const out=[];for(const [z,fs] of by){let fr=0;for(const g of S.fleets)if(g.z===z&&allied(tag,g.tag))fr+=navStr(g);let w=null;for(const x of [z,...SEA(z).n]){if(x<NL)continue;let en=0;for(const g of S.fleets)if(g.z===x&&atWar(tag,g.tag))en+=navStr(g);if(en>=fr*1.5&&(!w||en>w.en))w={z:x,en}}
    const air=fleetAirDanger(tag,z,fs);if(!w&&!air)continue;const to=fleetSafeZone(tag,z,fs.reduce((a,f)=>a+fleetHP(f),0),fs.reduce((a,f)=>a+navStr(f),0));out.push({z,fs,to,ez:w?w.z:null,r:w?w.en/Math.max(1,fr):0,air})}/* 沒有安全海域時也列出(只提醒,沒有撤回按鈕);能撤的排前面 */return out.sort((a,b)=>(a.to==null)-(b.to==null))}
/* 這片海域敵方有哪些船;全部是潛艇就寫明 */
function foeShipsTxt(tag,z){const c={};let n=0;for(const g of S.fleets)if(g.z===z&&atWar(tag,g.tag))for(const k of SHIP_KEYS)if(g.ships[k]>0){c[k]=(c[k]||0)+g.ships[k];n+=g.ships[k]}
  return !n?'':c.ss===n?`,全部是潛艇(${n} 艘)`:`,有${SHIP_KEYS.filter(k=>c[k]).map(k=>`${SHIPS[k].n} ${c[k]}`).join('、')}`}
function fleetDangerCheck(tag){if(!S.exp)return;const N=N_(tag);if(!N||!N.war.length)return;
  for(const f of S.fleets){if(f.tag!==tag||(f.path&&f.path.length))continue;if(f._dw!=null&&S.day-f._dw<20)continue;if(navStr(f)<=0)continue;
    /* 和海戰本身一樣用全部艦艇的戰力(含潛艇、航艦);我方一律算這片海域我方與盟國的合計,不是單一艦隊 */
    let fr=0;for(const g of S.fleets)if(g.z===f.z&&allied(tag,g.tag))fr+=navStr(g);
    let worst=null;for(const z of [f.z,...SEA(f.z).n]){if(z<NL)continue;let en=0;for(const g of S.fleets){if(g.z===z&&atWar(tag,g.tag))en+=navStr(g)}
      if(en>=fr*1.5&&(!worst||en>worst.en))worst={z,en,r:en/Math.max(1,fr)}}
    if(!worst){const here=S.fleets.filter(g=>g.z===f.z&&g.tag===tag&&!(g.path&&g.path.length));const air=fleetAirDanger(tag,f.z,here);if(!air)continue;for(const g of here)g._dw=S.day;const to=fleetSafeZone(tag,f.z,air.hp,here.reduce((a,g)=>a+navStr(g),0));
      log(`敵方海軍轟炸機正在攻擊我方停在${SEA(f.z).name}的艦隊,照目前的規模約 ${air.days} 天會全部沉沒。${to!=null?safeZoneTxt(tag,to,here.reduce((a,g)=>a+navStr(g),0)):'附近沒有安全的海域,可以派戰鬥機到這個空域。'}`,'warn','mil');continue}
    /* 同一海域的我方艦隊一起報一次,戰力寫這片海域我方與盟國的合計(判斷危險時也是用合計) */
    const here=S.fleets.filter(g=>g.z===f.z&&g.tag===tag&&!(g.path&&g.path.length));for(const g of here)g._dw=S.day;
    const tot=fr;
    /* 建議的安全海域:目前沒有優勢敵艦,而且不緊鄰敵方控制的海岸(敵方港口旁邊的海域現在空著,不代表安全);優先選靠近我方或盟國海岸的 */
    const safe=fleetSafeZone(tag,f.z,here.reduce((a,g)=>a+fleetHP(g),0),here.reduce((a,g)=>a+navStr(g),0));
    log(`我方停在${SEA(f.z).name}的艦隊(${here.length>1?`${here.length} 支,`:''}合計戰力 ${Math.round(tot)})${worst.z===f.z?'所在海域':`旁邊的${SEA(worst.z).name}`}有較強的敵方艦隊(約 ${worst.r.toFixed(1)} 倍${foeShipsTxt(tag,worst.z)}),可能會被攻擊。${safe!=null?safeZoneTxt(tag,safe,here.reduce((a,g)=>a+navStr(g),0)):'附近沒有安全的海域。'}`,'warn','mil')}}
// 玩家勾選「持續自動防禦」+「自動派守備到佔領區」:和電腦同一套規則(occGuardAssign)。只用預備隊、不屬於集團軍的師、沒有指派前線的集團軍;不動駐守、手動下令的師
/* 玩家自動派守備可以調的師(預備隊、未編組的師、沒有前線或目標的集團軍、前線補給上限已滿而在後方待命的師;不動駐守、手動下令的師) */function occGuardPool(N){const tag=N.tag;const Ar={};for(const A of N.armies||[])Ar[A.id]=A;
  const pool=S.units.filter(u=>{if(u.tag!==tag||u.sea||u.hg!=null||u.gar||u.man)return false;const A=u.army!=null&&Ar[u.army];return !A||!mzLock(N,A)&&(A.reserve||!A.front&&A.obj==null&&!A.hold)});
  /* 和自動收復本土相同:有前線的集團軍裡,因為前線補給上限已滿而在後方待命的師(不在前線上、沒有任務),最多它的待命數;本來就閒著,調走不影響前線。CAPT=oldogp 不用 */
  if(!(typeof window!=='undefined'&&window.CAPT==='oldogp')){const set=new Set(pool);for(const A of N.armies||[]){if(!A.front||A.reserve||A.obj!=null||A.hold||A.manFront||!(A._rear>0)||mzLock(N,A))continue;const xs=armyUnits(N,A).filter(u=>!set.has(u)&&!u.sea&&u.hg==null&&!u.gar&&!u.man&&!u.path.length&&u.att==null&&!NB[u.p].some(q=>q<NL&&atWar(tag,S.prov[q].c))).slice(0,A._rear);for(const u of xs){pool.push(u);set.add(u)}}}
  return pool}
/* 缺守軍的佔領省份(需要守備、守軍不足、也沒有守軍正在前往) */function occGuardMissing(tag){if(!S.exp)return[];const L=occGuardList(tag);return L.filter(p=>resGar(p)<RES_GAR&&!S.units.some(u=>u.tag===tag&&u.og===p&&!u.dead))}
function playerOccGuard(N){const tag=N.tag;
  const pool=occGuardPool(N);
  const n=S.units.filter(u=>u.tag===tag&&!u.sea).length;/* 和電腦相同:守備合計(含港口與首都留守)最多全軍 25% */const gm=typeof guardOn==='function'&&guardOn()&&N.war.length?Math.max(0,Math.round(n*GUARD_MAX)-S.units.filter(u=>u.tag===tag&&!u.sea&&u.og!=null&&u.ogk).length):1e9;const got=occGuardAssign(tag,pool,Math.min(gm,Math.floor(n*OCC_GUARD_MAX)),true);
  const ms=occGuardMissing(tag);N._ogM=ms.length?{d:S.day,l:ms}:null;
  if(got.length){const by={};for(const[,p]of got)by[p]=(by[p]||0)+1;log(`自動派守備到佔領區:${got.length} 個師前往${Object.keys(by).slice(0,4).map(p=>pname(+p)).join('、')}${Object.keys(by).length>4?'等地':''}駐守(抵抗超過 50%,不守的話到 60% 會被游擊隊切斷補給)。`,'','mil')}}
/* 留守重要港口(玩家的自動防禦,預設開啟):交戰國有艦隊時,本土勝利點 4 以上的沿海城市先各留 1 個師,再補到 2 個;合計最多全軍 5%。調兵範圍和佔領區守備相同(u.og + u.ogk='port') */
const PORT_PV=4,PORT_N=2,PORT_MAX=.05;
/* 大城市(0.44.2):勝利點 10 以上的本土城市,2 個省份內有交戰國控制的省份時也各留 2 個師,內陸和前線上的都算(和電腦「前線大城市最少 2 師」相同),已在城裡的師優先;和港口共用 5% 上限,最靠近敵軍的先派。CAPT=oldpcg 關閉 */
const PCG_PV=10;
function bigCityNear(tag,i){if(PV[i]<PCG_PV||P[i].tag!==tag||S.prov[i].c!==tag||colonial(tag,i)||window.CAPT==='oldpcg')return 0;if(hostileAdj(tag,i))return 2;return NB[i].some(x=>x<NL&&hostileAdj(tag,x))?1:0}
function portGuardList(tag){const N=N_(tag);if(!S.exp||!N||N.autoPort===false||!N.war.length)return[];const fl=S.fleets.some(f=>atWar(tag,f.tag)&&navStr(f)>0);const L=[],bc={};
  for(let i=0;i<NL;i++){/* 佔領來的大城市(勝利點 10 以上):沿海或敵軍靠近時也留守 */if(P[i].tag!==tag){if(PV[i]>=PCG_PV&&S.prov[i].c===tag){const h=hostileAdj(tag,i)?2:NB[i].some(x=>x<NL&&hostileAdj(tag,x))?1:0;if(h){bc[i]=h;L.push(i)}else if(fl&&P[i].s.length)L.push(i)}continue}const b=bigCityNear(tag,i);if(b){bc[i]=b;L.push(i)}else if(fl&&P[i].tag===tag&&S.prov[i].c===tag&&PV[i]>=PORT_PV&&!colonial(tag,i)&&P[i].s.length&&!hostileAdj(tag,i))L.push(i)}return L.filter(i=>!skipDef(tag,i)).sort((a,b)=>(bc[b]||0)-(bc[a]||0)||PV[b]-PV[a])}
function playerPortGuard(N){const tag=N.tag,L=portGuardList(tag),IL=N.autoPort===false?[]:isleList(tag).filter(i=>!skipDef(tag,i)&&!L.includes(i)),need=new Set([...L,...IL]);let n=0,all=0;
  for(const u of S.units){if(u.tag!==tag)continue;if(!u.sea)all++;if(u.og==null||u.ogk!=='port')continue;if(need.has(u.og))n++;else{u.og=null;u.ogk=null;u.gar=false}}
  /* 打下的離島:最後一個師留下(ai.js isleList) */for(const p of IL){const H=(S.at[p]||[]).filter(u=>u.tag===tag&&!u.sea);if(!H.length||H.some(u=>u.og===p||u.gar||u.man))continue;
    const u=H.filter(u=>{if(u.og!=null||u.hg!=null||u.vol||u.str<.1)return false;const A=u.army!=null&&(N.armies||[]).find(A=>A.id===u.army);return !(A&&(A.obj!=null||A.hold||A.manFront))}).sort((a,b)=>a.org*a.str-b.org*b.str)[0];if(u){u.og=p;u.ogk='port';u.gar=true;gqOld(u);u.army=null;u.path=[];u.att=null}}
  if(!L.length)return;const cap=Math.ceil(all*PORT_MAX),pool=occGuardPool(N).filter(u=>u.type==='inf'&&u.og==null&&!u.path.length&&u.att==null&&u.str>=.3),used=new Set(),by={};
  const have=p=>S.units.filter(u=>!u.sea&&(u.og===p&&u.tag===tag||u.p===p&&!u.path.length&&u.att==null&&u.tag===tag/* 只算本國的師:盟軍隨時會調走 */&&u.str>=.3)).length;
  /* 前線上的大城市:只算已經指定駐守的師(前線的師隨時會移走),先把城裡現有的師留下來,不夠再從後方派 */
  const front=new Set(L.filter(p=>PV[p]>=PCG_PV&&hostileAdj(tag,p)&&(P[p].tag!==tag||bigCityNear(tag,p)===2))),own=p=>S.units.filter(u=>u.tag===tag&&!u.sea&&u.og===p).length;
  for(const p of front)for(const u of (S.at[p]||[]).filter(u=>{if(u.tag!==tag||u.sea||u.type!=='inf'||u.og!=null||u.hg!=null||u.man||u.gar||u.vol||u.path.length||u.att!=null||u.str<.3)return false;const A=u.army!=null&&(N.armies||[]).find(A=>A.id===u.army);return !(A&&(A.obj!=null||A.hold||A.manFront))}).sort((a,b)=>b.org*b.str-a.org*a.str)){if(n>=cap||own(p)>=PORT_N)break;used.add(u);u.og=p;u.ogk='port';u.gar=true;gqOld(u);u.army=null;n++;by[p]=(by[p]||0)+1}
  for(let k=1;k<=PORT_N;k++)for(const p of L){if(n>=cap)break;if((front.has(p)?own(p):have(p))>=k)continue;
    for(const u of pool.filter(u=>!used.has(u)&&(u.p===p||!need.has(u.p)||have(u.p)>PORT_N)).sort((a,b)=>km(a.p,p)-km(b.p,p)).slice(0,5)){const path=u.p===p?[]:findPath(tag,u.p,p,u.type,true);if(!path||u.p!==p&&!path.length)continue;
      used.add(u);u.og=p;u.ogk='port';u.gar=true;gqOld(u);u.army=null;u.path=path;mvNote(u,'pg');n++;by[p]=(by[p]||0)+1;break}}
  for(const u of S.units)if(u.tag===tag&&u.ogk==='port'&&u.og!=null&&u.p!==u.og&&!u.path.length&&u.att==null&&!u.sea&&!u.man){const path=findPath(tag,u.p,u.og,u.type,true);if(path)u.path=path}
  const ks=Object.keys(by);if(ks.length)log(`留守重要港口與大城市:${ks.slice(0,5).map(p=>`${pname(+p)} ${by[p]} 師`).join('、')}${ks.length>5?' 等':''}(合計最多全軍 5%,可以在陸軍頁關閉)。`,'','mil')}
/* 後方大城留守(0.59,玩家的自動防禦,和「留守重要港口與大城市」同一個勾選):和電腦的縱深守備同一套算法(ai.js aiHomeGuard):
   離前線 REAR_HOP 省內、勝利點 REAR_PV 以上的本土與和平併入的城市,合計最多全軍 REAR_MAX(先扣掉首都的份),每城至少 1 個師,勝利點高的多分。
   城裡已經有本國的師就算數;只調閒置的步兵師,不從前線抽。已經留守的城變成前線後守軍留下;緊鄰敵軍但城裡沒有人的空城也算,而且先派(ai.js rearEmpty)。港口留守、首都留守已經管到的城不重複。島國沒有縱深,不適用(電腦也一樣) */
const REAR_PV=3,REAR_HOP=5,REAR_MAX=.1;
function rearGuardList(tag){const N=N_(tag);if(!rearOn()||!N||N.autoPort===false||!N.war.length||isIsland(N))return[];
  const fr=[],held=new Set();for(let i=0;i<NL;i++)if(friendly(tag,i)&&hostileAdj(tag,i))fr.push(i);if(!fr.length)return[];let all=0;for(const u of S.units)if(u.tag===tag&&!u.sea){all++;if(u.ogk==='rear')held.add(u.og)}
  let b=Math.round(all*REAR_MAX);b=Math.max(0,b-Math.max(1,Math.min(2,b)));if(!b)return[];
  const D=bfsHops(tag,fr,y=>friendly(tag,y)),pt=new Set(portGuardList(tag));let L=[];
  for(let i=0;i<NL;i++)if(rearOwn(tag,i)&&PV[i]>=REAR_PV&&!skipDef(tag,i)&&i!==N.capital&&!pt.has(i)&&(held.has(i)||!hostileAdj(tag,i)&&D[i]>=1&&D[i]<=REAR_HOP||rearEmpty(tag,i)))L.push(i);
  const E=new Set(L.filter(i=>rearEmpty(tag,i)));L=L.sort((x,y)=>E.has(y)-E.has(x)||PV[y]-PV[x]||x-y).slice(0,b);if(!L.length)return[];
  const tv=L.reduce((a,i)=>a+PV[i],0),left=b-L.length,n={};let used=0;for(const i of L){n[i]=1+Math.floor(left*PV[i]/tv);used+=n[i]}for(const i of L){if(used>=b)break;n[i]++;used++}
  return L.map(i=>[i,n[i]])}
function playerRearGuard(N){const tag=N.tag,L=rearGuardList(tag),W=new Map(L),by={},free=u=>{u.og=null;u.ogk=null;u.gar=false};
  const G=S.units.filter(u=>u.tag===tag&&u.ogk==='rear'),c={};for(const u of G){c[u.og]=(c[u.og]||0)+1;if(!(c[u.og]<=(W.get(u.og)||0)))free(u)}
  if(!L.length)return;const here=p=>S.units.filter(u=>u.tag===tag&&!u.sea&&(u.og===p||u.p===p&&!u.path.length&&u.att==null)&&u.str>=.3).length,keep=new Map(W);for(const p of portGuardList(tag))keep.set(p,PORT_N);if(N.capital!=null)keep.set(N.capital,1);
  const pool=occGuardPool(N).filter(u=>u.type==='inf'&&u.og==null&&!u.path.length&&u.att==null&&u.str>=.3),used=new Set();
  const send=p=>{for(const u of pool.filter(u=>!used.has(u)&&(!keep.has(u.p)||here(u.p)>keep.get(u.p))).sort((a,b)=>km(a.p,p)-km(b.p,p)||a.id-b.id).slice(0,5)){const path=findPath(tag,u.p,p,u.type,true);if(!path||!path.length)continue;
      used.add(u);u.og=p;u.ogk='rear';u.gar=true;gqOld(u);u.army=null;u.path=path;mvNote(u,'rg');by[p]=(by[p]||0)+1;return true}return false};
  /* 先讓每座城都有人,再依需要補滿 */for(const[p]of L)if(here(p)<1)send(p);for(const[p,n]of L)while(here(p)<n&&send(p));
  for(const u of S.units)if(u.tag===tag&&u.ogk==='rear'&&u.p!==u.og&&!u.path.length&&u.att==null&&!u.sea&&!u.man){const path=findPath(tag,u.p,u.og,u.type,true);if(path)u.path=path}
  const ks=Object.keys(by).sort((a,b)=>PV[b]-PV[a]);if(ks.length)log(`後方大城留守:${ks.slice(0,6).map(p=>`${pname(+p)} ${by[p]} 師`).join('、')}${ks.length>6?' 等':''}。只調閒置的師,合計最多全軍 ${Math.round(REAR_MAX*100)}%,可以在陸軍頁關閉。`,'','mil')}
/* 首都留守(玩家的自動防禦,平時和戰時都有):首都沒有本國的師時派 1 個步兵師。先用閒置的師,沒有才從師最多、沒有任務的集團軍抽(不抽緊鄰敵軍的師);首都緊鄰敵軍時由前線負責,不另外派 */
function playerCapGuard(N){if(!S.exp)return;const tag=N.tag,c=N.capital,ok=c!=null&&S.prov[c]&&S.prov[c].c===tag&&!hostileAdj(tag,c);
  for(const u of S.units)if(u.tag===tag&&u.ogk==='cap'&&(!ok||u.og!==c)){u.og=null;u.ogk=null;u.gar=false}
  if(!ok)return;const my=S.units.filter(u=>u.tag===tag&&!u.sea);
  const g=my.find(u=>u.ogk==='cap');if(g){if(g.p!==c&&!g.path.length&&g.att==null&&!g.man){const path=findPath(tag,g.p,c,g.type,true);if(path){g.path=path;mvNote(g,'cg')}}return}
  if(my.length<5||my.some(u=>u.og===c||u.p===c&&!u.path.length&&u.att==null&&u.str>=.3))return;
  const free=u=>u.type==='inf'&&u.og==null&&!u.path.length&&u.att==null&&u.str>=.3&&!NB[u.p].some(q=>q<NL&&atWar(tag,S.prov[q].c));
  let from=null;const pick=L=>{for(const u of L.filter(free).sort((a,b)=>km(a.p,c)-km(b.p,c)).slice(0,5)){const path=findPath(tag,u.p,c,u.type,true);if(path&&path.length)return[u,path]}return null};
  let r=pick(occGuardPool(N));
  if(!r)for(const [A,us] of (N.armies||[]).filter(A=>A.obj==null&&!A.hold&&!A.manFront).map(A=>[A,armyUnits(N,A).filter(u=>!u.sea&&u.hg==null&&!u.gar&&!u.man)]).filter(x=>x[1].length>=2).sort((a,b)=>b[1].length-a[1].length)){r=pick(us);if(r){from=A;break}}
  if(!r)return;const u=r[0];u.og=c;u.ogk='cap';u.gar=true;gqOld(u);u.army=null;u.path=r[1];mvNote(u,'cg');
  log(`首都沒有守軍:自動防禦派 1 個步兵師到${pname(c)}駐守${from?`(從${from.n||'師最多的集團軍'}調出)`:''}。`,'','mil')}
/* 自動收復可以動用的師:avail = 緊鄰失地時可以進攻的,mine = 可以從後方調來的(playerRetake 和 rtWhy 共用) */
function rtPool(N){const tag=N.tag;const Ar={};for(const A of N.armies||[])Ar[A.id]=A;
  // 可用的部隊:不含駐守、手動下令、有進攻目標、固守或玩家手動指定前線的集團軍
  const avail=S.units.filter(u=>{if(u.tag!==tag||u.sea||u.hg!=null||u.gar||u.man)return false;const A=u.army!=null&&Ar[u.army];return !(A&&(A.obj!=null||A.hold||A.manFront))});/* 玩家手動指定前線的集團軍(例如比利時邊境布防)也不動用 */
  // 從後方調兵只用:預備隊、不屬於集團軍的師、沒有指派前線的集團軍(有前線的集團軍由它自己的計畫調度)
  const mine=avail.filter(u=>{const A=u.army!=null&&Ar[u.army];return !A||!mzLock(N,A)&&(A.reserve||!A.front)});
  /* 另外:有前線的集團軍裡,因為前線補給上限已滿而在後方待命的師(不在前線上、沒有任務),最多它的待命數;本來就閒著,調走不影響前線 */
  {const set=new Set(avail);for(const A of N.armies||[]){if(!A.front||A.reserve||!(A._rear>0)||mzLock(N,A))continue;const xs=armyUnits(N,A).filter(u=>set.has(u)&&!u.path.length&&u.att==null&&!NB[u.p].some(q=>q<NL&&atWar(tag,S.prov[q].c))).slice(0,A._rear);for(const u of xs)if(!mine.includes(u))mine.push(u)}}
  return{Ar,avail,mine}}
/* 自動收復沒有部隊可以派到 b 時,寫出我國的師各被什麼綁住(只顯示,不改誰能調)。near = 走得到而且可以調的師數;走不到的取消命令也不會自動回來,分成兩種寫:同一塊陸地、但中間是敵佔的省份(寫出要先打下哪裡),和隔著海的 */
/* 從我國的師到 b 的陸路,中間全是友方或敵佔的省份時:先少經過敵佔的省份,再挑守軍少的,最後才比距離。回傳 {f 第一個要打下的省份, k 要打下幾省(不含 b), n f 的守軍, at [[省份,師數]] f 旁邊我國的師, us 那些師, land 走得到的師數};沒有陸路或不用先打別處時回傳 null */
function rtLand(tag,b){const D=new Float64Array(NL).fill(Infinity),pv=new Int16Array(NL).fill(-1),nE=x=>(S.at[x]||[]).filter(u=>!u.sea&&atWar(tag,u.tag)).length,H=[[0,b]];D[b]=0;
  while(H.length){let j=0;for(let i=1;i<H.length;i++)if(H[i][0]<H[j][0])j=i;const[d,x]=H.splice(j,1)[0];if(d>D[x])continue;for(const y of NB[x]){if(y>=NL)continue;const en=atWar(tag,S.prov[y].c);if(!en&&!friendly(tag,y))continue;const c=d+1+(en?1e4+100*nE(y):0);if(c<D[y]){D[y]=c;pv[y]=x;H.push([c,y])}}}
  let s=null,land=0;for(const u of S.units){if(u.tag!==tag||u.sea||u.p>=NL||D[u.p]===Infinity)continue;land++;if(!s||D[u.p]<D[s.p])s=u}if(!s)return null;
  let f=-1,k=0;for(let x=s.p;x!==b&&x>=0;x=pv[x])if(atWar(tag,S.prov[x].c)){if(f<0)f=x;k++}if(f<0)return null;
  const c={},us=[];for(const x of NB[f])if(x<NL&&friendly(tag,x))for(const u of S.at[x]||[])if(u.tag===tag&&!u.sea){c[x]=(c[x]||0)+1;us.push(u)}
  return{f,k,n:nE(f),at:Object.entries(c).map(([x,n])=>[+x,n]).sort((x,y)=>y[1]-x[1]),us,land,s:s.p,D}}
function rtWhy(N,b){const tag=N.tag,{Ar,mine}=rtPool(N),M=new Set(mine),d=bfsHops(tag,[b],y=>y<NL&&friendly(tag,y));const G=()=>({n:0,obj:{},man:0,hold:0,mf:0,gar:0,fr:0,free:0}),A1=G(),A2=G();let near=0;
  for(const u of S.units){if(u.tag!==tag||u.sea)continue;const g=d[u.p]>0?A1:A2,A=u.army!=null&&Ar[u.army];g.n++;
    if(M.has(u)){g.free++;if(g===A1&&d[u.p]<=7)near++}else if(u.hg!=null||u.gar)g.gar++;else if(u.man)g.man++;else if(A&&A.obj!=null){/* 目標就是失地的集團軍本來就在收復,不必取消 */const mine0=S.prov[A.obj].o===tag&&atWar(tag,S.prov[A.obj].c),k=mine0?`${A.n}正要收復「${pname(A.obj)}」`:`${A.n}目標「${pname(A.obj)}」`;if(!mine0)g.can=1;g.obj[k]=(g.obj[k]||0)+1}else if(A&&A.hold)g.hold++;else if(A&&A.manFront)g.mf++;else g.fr++}
  const list=(g,nf)=>[...Object.entries(g.obj).sort((x,y)=>y[1]-x[1]).map(([k,n])=>`${k} ${n} 師`),...[[g.man,'手動指揮'],[g.hold,'固守'],[g.mf,'手動指定前線'],[g.gar,'駐守'],[g.fr,'守前線'],[nf?0:g.free,'空閒']].filter(x=>x[0]).map(([n,t])=>`${t} ${n} 師`)].join('、');
  const can=A1.can||A1.man||A1.hold||A1.mf,p=pname(b);
  const X=A2.n?rtLand(tag,b):null,nL=X?X.land-A1.n:0,nS=A2.n-nL;let t;/* 不是海、是沒參戰的國家擋在中間 */const g0=nS>0?bfsHops(tag,[b],y=>y<NL):null,sea=nS>0&&S.units.some(u=>u.tag===tag&&!u.sea&&g0[u.p]>=0&&!(d[u.p]>=0)&&!(X&&X.D[u.p]<Infinity))?'隔著海或沒參戰的國家':'隔著海';
  if(!A1.n&&X){const o=G();for(const u of X.us){const A=u.army!=null&&Ar[u.army];if(u.hg!=null||u.gar)o.gar++;else if(u.man)o.man++;else if(A&&A.obj!=null){const k=`${A.n}目標「${pname(A.obj)}」`;o.obj[k]=(o.obj[k]||0)+1}else if(A&&A.hold)o.hold++;else if(A&&A.manFront)o.mf++;else if(M.has(u))o.free++;else o.fr++}
    t=`到${p}的陸路被敵軍擋住,要先打下${pname(X.f)}(${X.n?`敵軍 ${X.n} 師`:'沒有守軍'})${X.k>1?`,中間一共隔著 ${X.k} 個敵佔的省份`:''}。${X.at.length?`旁邊有我國的 ${X.us.length} 個師:${X.at.slice(0,3).map(([x,n])=>`${pname(x)} ${n} 師`).join('、')}${X.at.length>3?' 等':''}(${list(o)})。`:`最近的師在${pname(X.s)}。`}要打請自己下令,或替集團軍設定進攻目標。`;
    if(nS>0)t+=`另外 ${nS} 個師${sea},要自己經海路調。`}
  else{t=!A1.n?`陸路走得到${p}的地方沒有我國的師`:A1.free?`空閒的 ${A1.free} 個師離${p}太遠(7 個省以內才會派)${A1.n>A1.free?`,其他走得到的師都有任務(${list(A1,1)})`:''}`:`沒有空閒的預備隊。陸路走得到${p}的 ${A1.n} 個師都有任務:${list(A1)}`;
    t+=can?'。要收復本土,請取消部分命令,或自己調兵。':'。要收復本土,請自己調兵。';
    if(nL>0)t+=`另外 ${nL} 個師和${p}之間隔著敵佔的省份,取消命令也不會自動過來。`;
    if(nS>0)t+=`另外 ${nS} 個師${sea}${nL>0?'':(e=>e?`(例如${e[0]} ${e[1]} 師)`:'')(Object.entries(A2.obj).sort((x,y)=>y[1]-x[1])[0])},取消命令也不會自動回來,要自己經海路調。`}
  return{near,t}}
function playerRetake(N){const tag=N.tag,{Ar,avail,mine}=rtPool(N);
  if(!avail.length){/* 一個能調的都沒有:寫出部隊在做什麼(原本什麼都不說) */const L=homeLostList(tag).sort((a,b)=>PV[b]-PV[a]||a-b),R=N._rtN=N._rtN||{};if(L.length&&!(R.all>S.day)&&!(R[L[0]]>S.day)){R.all=S.day+30;R[L[0]]=S.day+180;log(`沒有派兵收復${pname(L[0])}:${rtWhy(N,L[0]).t}`,'warn')}return}
  const RT=rtTrack(N);
  const stopped=e=>skipDef(tag,e)||(N.armies||[]).some(A=>A._stop&&A._stop[e]!=null&&S.day-A._stop[e]<20)||(RT[e]&&((RT[e].give!=null)||(RT[e].lastF!=null&&S.day-RT[e].lastF<20)));
  const before=new Map(mine.map(u=>[u,u.path.length]));const resp=retakeHome(N,mine,stopped,{stage:true,max:1});
  // 進攻:被佔省份旁邊待命的師(集結到的援軍,以及緊鄰的前線部隊)勝算夠才一起進攻;一次最多 3 處
  let nb=0;for(let b=0;b<NL&&nb<3;b++){const q=S.prov[b];if(q.o!==tag||!atWar(tag,q.c)||stopped(b))continue;if(avail.some(u=>u.att===b||(u.path.length&&u.path[u.path.length-1]===b)))continue;
    const us=[];for(const x of NB[b])if(x<NL&&friendly(tag,x))for(const u of S.at[x]||[])if(avail.includes(u)&&!u.path.length&&u.att==null&&u.org>.55&&u.str>.4)us.push(u);if(!us.length)continue;
    // 還有援軍在路上(3 步內)時先等,到齊再打
    if(avail.some(u=>u._rtB===b&&u.path.length&&u.path.length<=3&&S.day-(u._rtD||0)<40))continue;
    const O=retakeOdds(tag,b,us),cap=O.wA;const ap=O.ap,dp=O.dp;const D={length:O.nD};
    /* 這一省已經失敗或得而復失過:每多一次,需要的勝算 +50%(1.2 → 1.8 → 2.4),不再用剛好夠的兵力反覆送進去 */const nf=(RT[b]&&RT[b].f)||0,need=1.2*(1+.5*nf);
    if(D.length&&ap<=dp*need)continue;
    // 旁邊省份的敵軍開打後幾天內就會增援:算進去(只補到戰場寬度)勝算仍要 1.2 以上才打
    const O2=retakeOdds(tag,b,us,{near:true});if(O2.nNear&&ap<=O2.dp*need){N._rtN=N._rtN||{};if(!(N._rtN.all>S.day)&&!(N._rtN['n'+b]>S.day)){N._rtN.all=S.day+30;N._rtN['n'+b]=S.day+180;/* 和「沒有派兵」的其他提示共用間隔:只寫最優先的一處 */log(dtl(`沒有派兵收復${pname(b)}:旁邊有敵軍 ${O2.nNear} 師會來增援。算進去是${whyWeak(us,b,D.length+O2.nNear)}。`,`${D.length?`省內守軍 ${D.length} 師`:'省內目前沒有守軍'},把旁邊的敵軍算進去,勝算是 ${(ap/Math.max(.1,O2.dp)).toFixed(1)}(要 ${need.toFixed(1)} 以上才會打)。自動收復只調預備隊、未編組的師、沒有指派前線的集團軍,以及前線補給上限已滿而在後方待命的師;有進攻目標、手動指揮、駐守的師不算。`),'','mil')}continue}
    // 前線上的師:只派排得進戰場寬度的部分,其餘原地守住前線
    const go=[];let w=0;for(const u of us.sort((x,y)=>unitPow(y,b,true)-unitPow(x,b,true))){const uw=UT(u).w;if(go.length&&w+uw>cap)continue;go.push(u);w+=uw}
    nb++;/* 預估寫算進旁邊增援的勝算(實際開打後增援很快就到,只算省內守軍會固定高估) */const rAll=ap/Math.max(.1,O2.dp);if(D.length&&typeof predNote==='function')predNote(tag,b,rAll);for(const u of go){u.path=[b];u.rd=null;resp.add(u);mvNote(u,'rt','本土'+pname(b)+'被佔')}
    {const R=RT[b]=RT[b]||{f:0};R.on=S.day;R.r=D.length?rAll:null}
    const fromA={};for(const u of go){const k=u.army!=null&&Ar[u.army]?Ar[u.army].n:'未編組的師';fromA[k]=(fromA[k]||0)+1}
    log(dtl(`自動收復本土:${go.length} 個師進攻${pname(b)}(勝算 ${D.length||O2.nNear?rAll.toFixed(1):'無守軍'}${RT[b].f?`,第 ${RT[b].f+1} 次嘗試`:''})。`,`${O2.nNear?`勝算已算進旁邊可以增援的敵軍 ${O2.nNear} 師;只算省內守軍是 ${D.length?(ap/Math.max(.1,dp)).toFixed(1):'無守軍'}。`:''}參加的部隊:${Object.entries(fromA).map(([k,n])=>`${k} ${n} 師`).join('、')}。`))}
  /* 提示只寫最優先的一處,而且全部合計每 20 天最多一則(避免每個被佔省份各跳一則) */N._rtN=N._rtN||{};const once=(b,msg)=>{if(!(N._rtN.all>S.day)&&!(N._rtN[b]>S.day)){N._rtN.all=S.day+30;N._rtN[b]=S.day+180;log(msg,'warn')}};
  for(const b of (resp.none||[]).slice(0,1))once(b,dtl(`沒有派兵收復${pname(b)}:${(w=>w.near?'附近空閒的師還在休整或移動,或正守著首都、前線。要打請自己下令。':w.t)(rtWhy(N,b))}`,'自動收復只調預備隊、未編組的師、沒有指派前線的集團軍,以及前線補給上限已滿而在後方待命的師;有進攻目標、手動指揮、駐守的師不算。'));
  for(const[b,r,x]of (resp.weak||[]).slice(0,1))once(b,dtl(`沒有派兵收復${pname(b)}:敵軍太強。自動收復只調預備隊和沒任務的師,目前不夠;要打請自己下令。`,`約需目前可調兵力的 ${r.toFixed(1)} 倍。${x?`守軍 ${x.nD} 師${x.nNear?`,加上旁邊可以增援的 ${x.nNear} 師`:''};我方可調 ${x.n} 師(有進攻目標、手動指揮、駐守的師不算)。自己選部隊右鍵預估時,只算省內守軍、而且用你選的所有部隊,所以數字會不一樣。`:''}`));
  const sent=[...resp].filter(u=>!before.get(u)&&u.path.length&&friendly(tag,u.path[u.path.length-1]));
  if(sent.length){const b=sent[0]._rtB;const fromA={};for(const u of sent){const k=u.army!=null&&Ar[u.army]?Ar[u.army].n:'未編組的師';fromA[k]=(fromA[k]||0)+1}
    log(`自動收復本土:調 ${sent.length} 個師到${b!=null?pname(b):'失地'}旁集結,到齊後一起進攻。${DT_SEP}${Object.entries(fromA).map(([k,n])=>`${k} ${n} 師`).join('、')}。`)}}
/* 玩家造船廠閒置多久(N.dockD = 開始閒置的日子);造艦佇列因為造完而空掉時通知一次 */
function dockIdle(N,n0){if(N.tag!==S.player)return;const idle=N.cDock-N.ships.reduce((a,s)=>a+Math.min(10,s.d||5),0);if(!(N.cDock>0&&idle>0)){N.dockD=null;return}if(N.dockD==null)N.dockD=S.day;
  if(n0>0&&!N.ships.length)log(`造艦佇列空了,${N.cDock} 座造船廠停工。要繼續造艦,請到生產頁排入新的艦艇,或按「自動分配」。`,'warn','eco')}
// 走進下一省:每天的進度(marchRate)與需要天數的倍率(marchTm);moveUnits 和「進佔中」的天數顯示共用
function marchRate(u,nx){return armMoveMult(u,nx)*(typeof bwSpd==='function'?bwSpd(u,nx):1)*(inSupply(u)?1:.6)*(supProv(u.tag,u.p)<.3?.75:1)*wxMove(nx)*(S.prov[nx].flood>S.day?.4:1)/* 黃河決堤 */*(S.czB&&typeof czBrSpd==='function'?czBrSpd(u,nx):1)*p2GenSpd(u)*(S.exp&&P[nx].tag===u.tag&&P[u.p].tag===u.tag?1+(mods(N_(u.tag)).homeMove||0):1)*(S.exp&&PT[nx]==='desert'&&P[nx].lat>15&&P[nx].lat<38&&P[nx].lon>-18&&P[nx].lon<36?1+(mods(N_(u.tag)).desertMove||0):1)}/* 國策「內線機動」、「沙漠機動」(北非沙漠) */
function marchTm(u,nx){const qn=S.prov[nx];let tm=1;if(atWar(u.tag,qn.c)){tm=1.5;
      // 孤軍深入敵國本土:民兵與游擊抵抗,推進緩慢
      if(P[nx].tag===qn.c&&(S.at[u.p]||[]).filter(x=>allied(x.tag,u.tag)).length<=2)tm=4}
  return tm}
/* 我方正走進敵方控制、但沒有守軍的省份:{n 師數, left 最快還要幾天};沒有就回傳 null */
function walkIn(p,man){const me=S.player;if(!me||p>=NL||!atWar(me,S.prov[p].c)||hostileAt(me,p))return null;let n=0,left=1e9;
  for(const u of S.units){if(u.tag!==me||u.sea||u.att!=null||u.path[0]!==p||man&&!(u.man&&u.manAtk===p)||!NB[u.p].includes(p))continue;n++;const r=marchRate(u,p);if(r>0)left=Math.min(left,Math.max(1,Math.ceil((travelDays(u.p,p,u.type,UT(u).spd)*marchTm(u,p)-u.prog)/r)))}
  return n&&left<1e9?{n,left}:null}
/* 手動下令進攻、目標剛好沒有守軍時,部隊是走進去佔領,不會有戰鬥;寫進日誌,敵軍回防時也通知 */
function walkInNotify(){if(!S.player||!S.exp)return;const W=S._wk=S._wk||{};const ps=new Set();for(const u of S.units)if(u.tag===S.player&&u.man&&!u.sea&&u.manAtk!=null&&u.path[0]===u.manAtk)ps.add(u.manAtk);
  for(const p in W)if(!ps.has(+p))delete W[p];
  for(const p of ps){const w=walkIn(p,true);
    if(w){if(!W[p]&&w.left>=2){W[p]=1;log(`${pname(p)}目前沒有守軍:${w.n} 個師正在走進去佔領,最快還要約 ${w.left} 天。敵軍回防就會變成進攻。`,'','mil')}}
    else if(W[p]&&hostileAt(S.player,p)){delete W[p];const n=(S.at[p]||[]).filter(u=>!u.sea&&atWar(S.player,u.tag)).length;log(`敵軍 ${n} 師在我方抵達前回防${pname(p)},進佔變成進攻。`,'warn','mil')}}}
/* 援軍走進正在被圍攻的省份:攻方戰力越壓倒,進城時損失的組織度越多(玩家和電腦、所有國家相同)。
   組織度 × min(1, SIEGE_R ÷ 前一天的戰力比):2 倍以內不變,5 倍剩 40%,10 倍 20%,20 倍 10%。原本組織度完全不減,每天進來一個師就能一直撐住。陸路、海運都算。CAPT=oldrelay 恢復 */
const SIEGE_R=2;
function siegeK(tag,p){if(!S.exp||window.CAPT==='oldrelay')return 1;const b=(S.battles||[]).find(b=>b.E===p);if(!b||!(b.r>SIEGE_R)||!atWar(tag,b.at)||!friendly(tag,p))return 1;return SIEGE_R/b.r}
/* 玩家派兵前看的說明 */
function siegeTxt(tag,p){const k=siegeK(tag,p);return k<1?`${pname(p)}正在被圍攻(敵方 ${(SIEGE_R/k).toFixed(1)} 倍優勢):照現在的戰況,部隊進城後組織度只剩約 ${Math.max(1,Math.round(k*100))}%`:''}
function moveUnits(){
  for(const u of S.units){if(u.sea||u.att!=null||!u.path.length)continue;
    const nx=u.path[0];
    if(!NB[u.p].includes(nx)){u.path=[];continue}
    // 測試版:集團軍的「調動」(往前線省份補位)途中遇到敵軍,停下來回報,不自動變成進攻(例如前往的前線省份剛被敵軍佔領)。
    // 集團軍的進攻命令與玩家手動下的移動照舊會打。所有國家一樣
    /* 電腦的部隊只是路過(最終目的地不是這一省)時也一樣:路線是幾天前算的,途中被敵軍佔了就繞路或停下,不會 1 個師撞上 20 個師 */
    /* 記下這條路線第一次被看到時,終點是不是敵方省份:原本是去自己或盟友的省份增援,途中終點被敵軍佔了,也算路過,不算進攻命令 */
    if((N_(u.tag).ai||u.tag===S.player)&&u._pS!==u.path){Object.defineProperty(u,'_pS',{value:u.path,writable:true,configurable:true,enumerable:false});Object.defineProperty(u,'_pH',{value:hostileAt(u.tag,u.path[u.path.length-1]),writable:true,configurable:true,enumerable:false})}
    const pass=u.rd!=null&&u._rdP===u.path||N_(u.tag).ai&&(u.path[u.path.length-1]!==nx||!u._pH&&(typeof window==='undefined'||window.CAPT!=='olddst'))&&(typeof window==='undefined'||window.CAPT!=='oldpass');
    /* 玩家的手動「移動」(下令時目的地是我方):途中某一省或目的地被敵軍佔走,先找安全的繞路,找不到就停下回報,不會直接攻進去。手動「進攻」(目的地是敵區)不受影響。CAPT=oldman 恢復 */
    if(S.exp&&u.man&&u.manAtk==null&&u.tag===S.player&&hostileAt(u.tag,nx)&&(typeof window==='undefined'||window.CAPT!=='oldman')){const dst=u.path[u.path.length-1];const cost=(from,pa)=>{let c=0,x=from;for(const y of pa){c+=travelDays(x,y,u.type);x=y}return c};
      const alt=dst!==nx&&!hostileAt(u.tag,dst)?findPath(u.tag,u.p,dst,u.type,true,true):null;const en=(S.at[nx]||[]).filter(d=>!d.sea&&atWar(u.tag,d.tag)).length;const L=S._mvL=S._mvL||{};const k=nx+':'+dst+':'+S.day;const say=t=>{if(L[k])return;for(const x in L)if(!x.endsWith(':'+S.day))delete L[x];L[k]=1;log(t,'warn','mil')};
      if(alt&&alt.length&&alt[0]!==nx&&cost(u.p,alt)<=cost(u.p,u.path)*1.5+2){u.path=alt;u.mDst=dst;say(`前往${pname(dst)}的部隊改道:原路線上的${pname(nx)}已被敵軍佔領${en?`(敵軍 ${en} 師)`:''},改走安全的路線。`);continue}
      u.path=[];say(dst===nx?`前往${pname(dst)}的部隊已停下:目的地在下令後被敵軍佔領${en?`(敵軍 ${en} 師)`:''}。手動移動不會自動進攻,要打請另外下進攻命令。`:`前往${pname(dst)}的部隊已停下:路線上的${pname(nx)}已被敵軍佔領${en?`(敵軍 ${en} 師)`:''},沒有安全的繞路。手動移動不會自動進攻,要打請另外下令。`);continue}
    /* 手動移動途中,下一省正在挨打(不是目的地):找得到不太遠的路就繞開,每一省只試一次 */
    if(u.man&&u.manAtk==null&&u.tag===S.player&&u.path.length>1&&u._bz!==nx){Object.defineProperty(u,'_bz',{value:nx,writable:true,configurable:true,enumerable:false});if(!hostileAt(u.tag,nx)){const B=btSet(u.tag);if(B.has(nx)){const alt=btDetour(u,u.path,B);if(alt&&alt[0]!==nx){u.path=alt;log(`前往${pname(alt[alt.length-1])}的部隊改道:${pname(nx)}正在交戰,改走不經過戰鬥的路。`,'','mil');continue}}}}
    /* 自動撤兵(有被包圍的危險時撤往後方)途中,目的地或路線被敵軍佔走:和手動移動相同,先繞路,找不到就停下回報,不會直接攻進去。CAPT=oldev 恢復 */
    if(u.evD!=null&&(u.man||u.path[u.path.length-1]!==u.evD))delete u.evD;
    if(S.exp&&u.evD!=null&&u.tag===S.player&&hostileAt(u.tag,nx)&&(typeof window==='undefined'||window.CAPT!=='oldev')){const dst=u.evD;const cost=(from,pa)=>{let c=0,x=from;for(const y of pa){c+=travelDays(x,y,u.type);x=y}return c};
      const alt=dst!==nx&&!hostileAt(u.tag,dst)?findPath(u.tag,u.p,dst,u.type,true,true):null;const en=(S.at[nx]||[]).filter(d=>!d.sea&&atWar(u.tag,d.tag)).length;const L=S._mvL=S._mvL||{};const k='ev'+nx+':'+dst+':'+S.day;const say=t=>{if(L[k])return;for(const x in L)if(!x.endsWith(':'+S.day))delete L[x];L[k]=1;log(t,'warn','mil')};
      if(alt&&alt.length&&alt[0]!==nx&&cost(u.p,alt)<=cost(u.p,u.path)*1.5+2){u.path=alt;say(`撤往${pname(dst)}的部隊改道:原路線上的${pname(nx)}已被敵軍佔領${en?`(敵軍 ${en} 師)`:''},改走安全的路線。`);continue}
      u.path=[];delete u.evD;say(dst===nx?`撤往${pname(dst)}的部隊已停下:撤退的目的地在途中被敵軍佔領${en?`(敵軍 ${en} 師)`:''}。自動撤兵不會自動進攻,請另外指定撤退地點或下令進攻。`:`撤往${pname(dst)}的部隊已停下:路線上的${pname(nx)}已被敵軍佔領${en?`(敵軍 ${en} 師)`:''},沒有安全的繞路。自動撤兵不會自動進攻,請另外下令。`);continue}
    /* 其他不是進攻的移動(駐守的師走回崗位、上岸後改走陸路等,下令時目的地是我方):目的地或路線被敵軍佔走,同樣先繞路,找不到就停下回報(原本會 1 個師直接攻進去) */
    if(S.exp&&!pass&&!u.man&&u.tag===S.player&&u._pS===u.path&&!u._pH&&hostileAt(u.tag,nx)){const dst=u.path[u.path.length-1];const cost=pa=>{let c=0,x=u.p;for(const y of pa){c+=travelDays(x,y,u.type);x=y}return c};
      const alt=dst!==nx&&!hostileAt(u.tag,dst)?findPath(u.tag,u.p,dst,u.type,true,true):null;const en=(S.at[nx]||[]).filter(d=>!d.sea&&atWar(u.tag,d.tag)).length,et=en?`(敵軍 ${en} 師)`:'';const L=S._mvL=S._mvL||{};const k='og'+nx+':'+dst+':'+S.day;const say=t=>{if(L[k])return;for(const x in L)if(!x.endsWith(':'+S.day))delete L[x];L[k]=1;log(t,'warn','mil')};
      if(alt&&alt.length&&alt[0]!==nx&&cost(alt)<=cost(u.path)*1.5+2){u.path=alt;say(`前往${pname(dst)}的部隊改道:原路線上的${pname(nx)}已被敵軍佔領${et},改走安全的路線。`);continue}
      u.path=[];say(dst===nx?`前往${pname(dst)}的部隊已停下:目的地在途中被敵軍佔領${et}。這不是進攻命令,部隊不會自己打進去;要打請另外下進攻命令。`:`前往${pname(dst)}的部隊已停下:路線上的${pname(nx)}已被敵軍佔領${et},沒有安全的繞路。這不是進攻命令,部隊不會自己打進去;要打請另外下令。`);continue}
    if(pass&&!u.man&&S.exp&&(typeof window==='undefined'||window.CAPT!=='oldrd')&&hostileAt(u.tag,nx)){const A=u.rd!=null?(N_(u.tag).armies||[]).find(a=>a.id===u.rd):null;const An=A?A.n:'';
      // 1. 繞路:只走我方或盟友控制、沒有敵軍的省份,最多比原路慢 1.5 倍(+2 天)
      const dst=u.path[u.path.length-1];const cost=(from,pa)=>{let c=0,x=from;for(const y of pa){c+=travelDays(x,y,u.type);x=y}return c};
      const alt=dst!==nx&&!hostileAt(u.tag,dst)?findPath(u.tag,u.p,dst,u.type,true,true):null;
      if(alt&&alt.length&&alt[0]!==nx&&cost(u.p,alt)<=cost(u.p,u.path)*1.5+2){u.path=alt;Object.defineProperty(u,'_rdP',{value:alt,writable:true,configurable:true,enumerable:false});continue}
      // 2. 打通:在同一省份、正要走進這一省的師(不分集團軍)一起估計勝算(和自動收復同一套算法),戰力比 1.2 以上就順路進攻
      const grp=(S.at[u.p]||[]).filter(x=>x.tag===u.tag&&!x.sea&&(x.rd===u.rd||x.rd!=null&&!(typeof window!=='undefined'&&window.CAPT==='oldgrp'))/* 同一省、同樣被這一省擋住的師,不分集團軍一起估計(原本每個集團軍各自只算自己的 1 個師) */&&x.att==null&&x.path[0]===nx&&x.org>.55&&x.str>.4);if(!grp.includes(u)&&u.org>.55&&u.str>.4)grp.push(u);
      const O=grp.length&&canStrike(u.tag,u.p,nx)?retakeOdds(u.tag,nx,grp):null;const r=O?O.ap/Math.max(.1,O.dp):0;
      const say=(t,k2)=>{if(u.tag!==S.player||!A)return;/* 同一集團軍、同一種原因:擋住的省份沒變就 60 天只報一次,換了省份才再報 */const k=A.id+'|'+(k2||'');S._rdL=S._rdL||{};const L=S._rdL[k];if(!L||typeof L!=='object'||L.p!==nx||S.day-L.d>=60){S._rdL[k]={p:nx,d:S.day};log(t,k2?'':'warn')}};
      if(r>1.2){predNote(u.tag,nx,r,'route');for(const x of grp){x.path=[nx];x.rd=null;mvNote(x,'rd','戰力比 '+r.toFixed(2))}say(`${An}前往前線途中在${pname(nx)}遇到敵軍,沒有安全的繞路;${grp.length} 個師估計戰力比 ${r.toFixed(2)},順路進攻打通。`,'go');if(hostileAt(u.tag,nx)&&u.path[0]===nx){u.att=nx;u.prog=0}continue}
      // 3. 停下回報
      u.path=[];u.rd=null;
      const nE=(O?O.nD:(S.at[nx]||[]).filter(d=>!d.sea&&atWar(u.tag,d.tag)).length)+(O&&O.nNear||0);say(dtl(`${An}的調動在${pname(nx)}被擋住,部隊停下了:${!O&&grp.length?'那裡不能從這一省進攻':(grp.length?'':`敵軍 ${nE} 師,`)+whyWeak(grp,nx,nE)}。調動途中沒把握不會自己開打。`+(A&&A.obj!=null?`往進攻目標「${pname(A.obj)}」的進攻照常進行。`:`要打請設定進攻目標或手動下令。`),O?`沒有安全的繞路。敵軍 ${O.nD} 師${O.nNear?`,旁邊還有 ${O.nNear} 師可能增援`:''};勝算 ${r.toFixed(2)},要 1.2 以上才會順路打。敵軍減少後,集團軍下次調動時會重新估計。`:'沒有安全的繞路。'),'');continue}
    if(noSupBlock(u,nx)){u.path=[];u.rd=null;if(u.tag===S.player){S._nsL=S._nsL||{};const nk=u.p+'>'+nx;/* 同一省往同一個目標 10 天只說一次(原本每個師各說一次) */if(!(S._nsL[nk]>S.day)){S._nsL[nk]=S.day+10;log(`${pname(u.p)}的部隊斷了補給,不能推進到敵方控制的${pname(nx)}(沒有彈藥、糧食與油料無法進攻)。只能往我方控制的地區移動;目標省份緊鄰我方有補給的省份時可以往那裡突圍。`,'warn','mil')}}continue}
    if(hostileAt(u.tag,nx)){if(!canStrike(u.tag,u.p,nx)){if(reRoute(u,nx))continue;u.path=[];if(u.tag===S.player)log(`${pname(u.p)}屬於沒有參戰的${nm(S.prov[u.p].c)},不能從這裡發動進攻,移動已取消。`,'warn');continue}u.att=nx;u.prog=0;continue}
    if(!canEnter(u.tag,nx)){if(reRoute(u,nx))continue;const ew=enterWhy(u.tag,nx);u.path=[];if(u.tag===S.player)log(ew?ew+'移動已取消。':'部隊無法進入非交戰國的領土,移動已取消。','warn');continue}
    u.prog+=marchRate(u,nx);u.entr=0;
    const tm=marchTm(u,nx);
    if(u.prog>=travelDays(u.p,nx,u.type,UT(u).spd)*tm){u.org*=siegeK(u.tag,nx);u.p=nx;u.prog=0;u.entr=fortEntr(u.tag,nx);u.path.shift();if(!u.path.length)u.rd=null;const c0=S.prov[nx].c;capture(nx,u.tag);if(S.exp&&S.prov[nx].c!==c0)p2Captured(u,nx)}}
}
/* 我國部隊走到一半,下一省不能進去(那一國停戰了、或有沒交戰的國家駐軍):先找別的路,只走我方或盟友控制、沒有敵軍的省份,最多比原路多 RR_MAX 天;找不到才取消。
   只管玩家的部隊,電腦照舊(它每天會重新下令) */
const RR_MAX=30;
function reRoute(u,nx){if(!S.exp||u.tag!==S.player||N_(u.tag).ai||typeof window!=='undefined'&&window.CAPT==='oldrr')return false;const dst=u.path[u.path.length-1];if(dst===nx||!friendly(u.tag,dst)||hostileAt(u.tag,dst))return false;
  const cost=pa=>{let c=0,x=u.p;for(const y of pa){c+=travelDays(x,y,u.type);x=y}return c},alt=findPath(u.tag,u.p,dst,u.type,true,true);if(!alt||!alt.length||alt[0]===nx||cost(alt)>cost(u.path)+RR_MAX)return false;
  const k='rr'+nx+':'+dst+':'+S.day,L=S._mvL=S._mvL||{};if(!L[k]){for(const x in L)if(!x.endsWith(':'+S.day))delete L[x];L[k]=1;log(`前往${pname(dst)}的部隊改道:現在不能從${pname(u.p)}進入${pname(nx)}(${nm(S.prov[nx].c)}控制),改走別的路,約 ${Math.ceil(cost(alt))} 天。`,'warn','mil')}
  u.path=alt;u.prog=0;return true}
/* 進駐自己這一方的要塞省份(原擁有者或其盟國):要塞是預先築好的陣地,塹壕直接從 要塞等級×25% 開始(CAPT=oldfe 回到舊版) */
function fortEntr(tag,p){if(!S.exp||window.CAPT==='oldfe'||p==null||p>=NL)return 0;const f=S.prov[p].fort||0;if(!f)return 0;const o=P[p].tag;return(o===tag||allied(tag,o))?Math.min(1,.25*f):0}
/* 首都新聞:寫出一起進攻的國家(這場戰鬥中出過力、占攻方師數一成以上),先進城的寫在後面;城市歸屬不變 */
function capNews(p,tag,old){const bt=typeof BT!=='undefined'&&BT.get(p),c={};let n=0;if(bt&&(bt.at===tag||allied(bt.at,tag)))for(const u of S.units)if(bt.a.has(u.id)||u.att===p){c[u.tag]=(c[u.tag]||0)+1;n++}
  const L=Object.keys(c).filter(t=>c[t]>=n*.1&&(t===tag||allied(t,tag))).sort((a,b)=>c[b]-c[a]);if(!L.includes(tag))L.push(tag);const w=`${nm(old)}的首都${pname(p)}!`;if(L.length<2)return `${nm(tag)}攻佔了${w}`;
  return `${L.slice(0,3).map(nm).join('、')}${L.length>3?'等國':''}聯軍攻佔了${w}(參戰:${L.slice(0,4).map(t=>`${nm(t)}${c[t]?` ${c[t]} 師`:''}`).join('、')};由${nm(tag)}接管)`}
/* 打回本國土地(0.49,所有國家相同):和會或和談時割出去的本國土地,或原本的政府已經不在的同一國族(中國各方)、和平併入我國的國家的土地,打回來就恢復擁有權,不必等下一次和會。CAPT=oldown 關閉 */
function ownBack(p,tag){const q=S.prov[p],k=P[p].tag;if(!S.exp||window.CAPT==='oldown'||q.o===tag||S.scw&&(tag==='SPA'||tag==='NSP')||alive(q.o)&&!atWar(tag,q.o))return false;
  return k===tag||!alive(k)&&(CHN_SET.has(k)&&CHN_SET.has(tag)||!!(N_(k)&&N_(k).anx===tag))}
function capture(p,tag){const q=S.prov[p];if(q.c===tag)return;if(!atWar(tag,q.c))return;
  const old=q.c;q.c=(alive(q.o)&&withus(tag,q.o))?q.o:tag;if(q.c===tag&&ownBack(p,tag)){q.o=tag;if(P[p].tag!==tag)q.an=tag;delete q.hs}q.occK=null;q.capD=S.day;q.capBy=tag;{const W=N_(tag);if(W){(W._gain||(W._gain={}))[old]=S.day;if(P[p].tag===old&&old!==tag)(W.inv||(W.inv={}))[old]=S.day/* 打進過它的本土(戰後來訪的信用) */}}/* 戰線僵局判定:最後一次打下這個敵國省份的日子 */delete q.trt;delete q.adm;/* 暫管地被打下來,原本的暫管約定就作廢 */q.lost=old;if(typeof bondCity==='function')bondCity(p,tag,old);ctbCapture(p,old);
  // 國策「焦土」:本國核心省份失守時,工廠全部被破壞
  if(S.exp&&P[p].tag===old&&N_(old)&&mods(N_(old)).scorch&&(q.civ||q.mil)){q.civ=0;q.mil=0;if(old===S.player||tag===S.player)log(`${pname(p)}的工廠在撤退前被破壞(焦土命令)。`,'warn')}
  // 被佔領省份的建造工程取消
  const ON=N_(old);if(ON)ON.cons=ON.cons.filter(c=>c.p!==p);
  refreshAll();
  if(p!==N_(old)?.capital&&!(tag===S.player&&q.c!==tag))cityNews(p,tag,old);/* 玩家收復盟友省份另有訊息(下面) */
  // 玩家收復盟友的省份:寫出盟友拿回了什麼(幫盟友的效果看得見)
  if(tag===S.player&&q.c!==tag){const pt=[];if(q.mil)pt.push(`軍工廠 ${q.mil} 座`);if(q.civ)pt.push(`民用工廠 ${q.civ} 座`);
    if(typeof PR!=='undefined'&&PR[p])for(const k in PR[p])if(PR[p][k]>=.5)pt.push(`${RES[k]||k} ${Math.round(PR[p][k])}`);if(PV[p])pt.push(`勝利點 ${PV[p]}`);
    log(`我軍收復${pname(p)},交還${nm(q.c)}`+(pt.length?`:${nm(q.c)}拿回${pt.join('、')},${nm(old)}失去這些產能。`:'。'),pt.length&&(q.mil||q.civ||PV[p]>=5)?'good':'')}
  // 本土省份(勝利點 5 以下,重要城市另有通知)被佔領:暫停並可定位,免得事後才在戰報裡發現
  /* 本土小省份(勝利點 5 以下)收回時也寫日誌,和失守的通知對應(重要城市由 cityNews 通知) */if(tag===S.player&&homeLand0(tag,p)&&PV[p]<5&&atWar(tag,old)){const R=N_(tag)._rt&&N_(tag)._rt[p];log(`我軍收復本土省份${pname(p)}${R&&R.on!=null?'(自動收復)':''}。`,'good','mil')}
  if(old===S.player&&P[p].tag===old)N_(old)._adNow=true;/* 本土失地:持續自動防禦隔天重新分配 */if(old===S.player&&P[p].tag===old&&PV[p]<5&&typeof window!=='undefined'&&window.autoPauseHit){const hw=smallIsle(old,p)?'本國離島':'本土省份';log(`${hw}${pname(p)}被${nm(tag)}佔領。${crLost(p,tag)}${rtTxt(p)}${defPriNote(old,p,tag)}`,'bad');if(!homeExile(N_(old)))window.autoPauseHit('home',`${hw}${pname(p)}被${nm(tag)}佔領`,false,p)}
  if(p===N_(old)?.capital){if(tag===S.player||old===S.player||allied(S.player,tag)||allied(S.player,old))log(capNews(p,tag,old)+(old===S.player?crLost(p,tag):'')+rtTxt(p),'big');if(old===S.player&&typeof window!=='undefined'&&window.autoPauseHit)window.autoPauseHit('city',`首都${pname(p)}(勝利點 ${PV[p]})失守,被${nm(tag)}攻佔!${crLost(p,tag)}${rtTxt(p)}`,true,p);/* 打下首都當天就投降:和會以剛打下的這座首都為準(見 confBuild) */if(N_(old))N_(old).capFell={p,d:S.day};relocateCapital(old)}
  if(typeof gqSay==='function')gqSay(p,tag,old);/* 將軍打下名城的一句話 */
  if(S.rtP)delete S.rtP[p];
  checkCapitulation(old);if(q.o!==old)checkCapitulation(q.o)}
// 重要城市易手的通知:與玩家直接相關的勝利點 5 以上城市;盟友的勝利點 10 以上,附庸國或和我國接壤的盟友城市勝利點 5 以上
/* 攻下的地方原本是誰的:佔有它的國家和原本的國家不同時,兩個都寫(戰報和大事記共用) */
const cityWas=(p,old)=>P[p].tag&&old&&P[p].tag!==old?`原屬${nm(P[p].tag)},${nm(old)}佔領`:nm(old||P[p].tag);
function cityNews(p,tag,old){const pl=S.player;if(!pl||!P[p].c.length)return;
  const mine=tag===pl||old===pl,ally=!mine&&(allied(pl,tag)||allied(pl,old));
  // 盟友:勝利點 10 以上;首都一定通知;附庸國(例如滿洲國)或和我國接壤的盟友城市,勝利點 5 以上就通知
  const side=allied(pl,old)?old:tag,SN=N_(side);const near=ally&&(OVERLORD[side]===pl||NB[p].some(q=>q<NL&&S.prov[q].c===pl)||(SN&&SN.capital===p));
  if(!(mine&&PV[p]>=5)&&!(ally&&(PV[p]>=10||near&&PV[p]>=5||SN&&SN.capital===p)))return;
  const nowC=S.prov[p].c,own=S.prov[p].o,friendlyNow=nowC===pl||withus(pl,nowC);
  if(friendlyNow&&own===nowC&&own!==tag){const q=S.prov[p],pt=[];if(own===pl){if(q.mil)pt.push(`軍工廠 ${q.mil} 座`);if(q.civ)pt.push(`民用工廠 ${q.civ} 座`);if(PV[p])pt.push(`勝利點 ${PV[p]}`)}
    log(`${nm(tag)}的部隊收復了${pname(p)},交還${own===pl?'我國':nm(own)}${pt.length?`:拿回${pt.join('、')}`:''}。`,'good');return}
  if(friendlyNow&&own===pl&&nowC===pl&&typeof window!=='undefined'&&window.autoPauseHit)window.autoPauseHit('good',`我軍收復了${pname(p)}(勝利點 ${PV[p]})`,false,p);
  if(friendlyNow){/* 戰功:用這場仗的攻方部隊(和省份卡「上次在此的戰鬥」相同),沒有戰鬥紀錄時才看省內與正在進攻的師 */const bt0=typeof BT!=='undefined'&&BT.get(p);const ids=bt0&&bt0.at===tag&&bt0.a&&bt0.a.size?bt0.a:undefined;const cr=tag===pl&&typeof p2Credit==='function'?p2Credit(pl,p,ids):'';if(tag===pl&&typeof p2RecCity==='function')p2RecCity(pl,p,ids);const ca=cr&&window.CAPT!=='oldcr'?p2CreditA(pl,p,ids):null;const nt=ca&&ca.A.obj==null?'(集團軍沒有設定進攻目標,是旗下的師另外下令或移動途中接戰打下的)':'';log(own===pl&&nowC===pl?`${cr||'我軍'}收復了${pname(p)}${nt}!`:`${tag===pl?cr||'我軍':nm(tag)}攻佔了${pname(p)}(${cityWas(p,old)})${nt}。`,'good')}
  else if(own===nowC){/* 奪回我方佔領的城市:和本土城市失守一樣寫出經過 */const bt=typeof BT!=='undefined'&&BT.get(p);const how=old!==pl?'':seaHow(p,tag)||(bt&&bt.at===tag?btHowTxt(bt,tag):rtTxt(p)?'(守軍先前已經被打退,敵軍開進城)':'(城裡沒有我軍守備,敵軍直接開進城)');log(`${nm(own)}奪回了${pname(p)}${how}。${old===pl?crLost(p,tag):''}${rtTxt(p)}`,'bad');/* 我方佔領的城市被打回去:勝利點 10 以上和本土城市一樣跳視窗,5~9 只暫停並可定位 */if(old===pl&&typeof window!=='undefined'&&window.autoPauseHit)window.autoPauseHit('city',`我方佔領的${pname(p)}(勝利點 ${PV[p]})失守,由${nm(own)}奪回${how}。${crLost(p,tag)}${rtTxt(p)}`,PV[p]>=10,p)}
  else{/* 失守時寫出怎麼丟的:打了幾天、幾師對幾師,或城裡根本沒有守軍 */const bt=typeof BT!=='undefined'&&BT.get(p);const how=old!==pl?'':seaHow(p,tag)||(bt&&bt.at===tag?btHowTxt(bt,tag):rtTxt(p)?'(守軍先前已經被打退,敵軍開進城)':'(城裡沒有我軍守備,敵軍直接開進城)');log(`${pname(p)}${old===pl?'失守':`(${nm(old)})失守`},被${nm(tag)}攻佔${how}。${old===pl?crLost(p,tag):''}${rtTxt(p)}${old===pl&&P[p].tag===pl?defPriNote(pl,p,tag):''}`,'bad');if(old===pl&&typeof window!=='undefined'&&window.autoPauseHit)window.autoPauseHit('city',`${pname(p)}(勝利點 ${PV[p]})失守,被${nm(tag)}攻佔${how}。${crLost(p,tag)}${rtTxt(p)}`,true,p)}}
/* 本土省份失守時:玩家的自動防禦設了「優先」方向,而入侵的國家不是那個方向,提醒去檢查設定(同一個入侵國 90 天內只提醒一次;只提醒,不改設定) */
function defPriNote(pl,p,tag){const N=N_(pl);if(!N||!N.autoDef||!N.defPref)return '';const pri=Object.keys(N.defPref).filter(t=>N.defPref[t]==='pri'&&alive(t));if(!pri.length)return '';
  if(pri.includes(tag)||pri.includes(OVERLORD[tag]))return '';N._priW=N._priW||{};if(S.day-(N._priW[tag]??-999)<90)return '';N._priW[tag]=S.day;
  return `你設了優先:${pri.map(nm).join('、')},但目前入侵本土的是:${nm(tag)}。可以到陸軍頁的自動防禦設定調整方向。`}
/* 本土失地追蹤(玩家):失守當下只暫停一次,很容易漏看(蘇軍在柏林旁待了 7 個月)。仍未收復滿 14 天再提醒,之後每 30 天一次 */
/* 本土:原本的領土,加上和平併入的領土(q.an,例如中央政府併入的地方軍地盤) */function homeLand0(tag,i){return P[i].tag===tag||S.prov[i].an===tag}
/* 本國的小離島(例如科西嘉):整塊陸地不超過 3 省,而且首都不在上面 */
function smallIsle(tag,i){const L=landId(),c=N_(tag)&&N_(tag).cap0;if(c!=null&&L[c]===L[i])return false;let n=0;for(let k=0;k<NL;k++)if(L[k]===L[i]&&++n>3)return false;return true}
function homeLostList(tag){const out=[];for(let i=0;i<NL;i++)if(homeLand0(tag,i)&&S.prov[i].o===tag&&atWar(tag,S.prov[i].c))out.push(i);return out}
/* 流亡:首都已搬離失守的原首都,或本土八成以上被佔。這時本土失守相關的提醒只記在戰報、不暫停(CAPT=oldhp 回到舊版) */
function homeExile(N){if(window.CAPT==='oldhp'||!N)return false;const c0=N.cap0;if(c0!=null&&N.capital!==c0&&S.prov[c0]&&atWar(N.tag,S.prov[c0].c))return true;let h=0,l=0;for(let i=0;i<NL;i++)if(P[i].tag===N.tag){h++;if(S.prov[i].o===N.tag&&atWar(N.tag,S.prov[i].c))l++}return h>0&&l/h>=.8}
/* 盟友的貢獻(只顯示,不影響規則):牽制 = 和我國交戰的敵方陸軍師,旁邊的省份有盟友的部隊;單獨 = 那些師旁邊沒有我軍 */
function allyPin(pl){const r={n:0,solo:0,by:{},en:{}};for(const u of S.units){if(u.sea||!atWar(pl,u.tag))continue;const a=new Set();let me=false;for(const q of NB[u.p])if(q<NL)for(const x of S.at[q]||[]){if(x.sea)continue;if(x.tag===pl)me=true;else if(allied(pl,x.tag)&&atWar(x.tag,u.tag))a.add(x.tag)}
  if(!a.size)continue;r.n++;if(!me)r.solo++;r.en[u.tag]=(r.en[u.tag]||0)+1;for(const t of a)r.by[t]=(r.by[t]||0)+1}return r}
function allyPinTxt(pl,r){const top=(o,k)=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,k);const M=S.alM||{a:{},d:{}},na=Object.keys(M.a).length,nd=Object.keys(M.d).length;
  return `牽制 ${r.n} 個敵軍師(${top(r.en,3).map(([t,n])=>nm(t)+' '+n).join('、')})${r.solo?`,其中 ${r.solo} 個師旁邊沒有我軍,全靠盟友擋著`:''}。和敵軍接觸最多的盟友:${top(r.by,3).map(([t,n])=>`${nm(t)}(${n} 個師)`).join('、')}`+(na||nd?`。這個月盟友發動 ${na} 場進攻、抵抗 ${nd} 場進攻`:'')}
function allyPinDay(N){const pl=N.tag;if(!N.war.length){S.alM=null;return}const M=S.alM=S.alM||{a:{},d:{}};for(const b of S.battles||[]){const E=b.E;if(b.at!==pl&&allied(pl,b.at)&&atWar(pl,b.dt))M.a[E]=1;else if(b.dt!==pl&&allied(pl,b.dt)&&atWar(pl,b.at))M.d[E]=1}
  if(dateOf(S.day).d!==1)return;const r=allyPin(pl);if(r.n)log(`盟友戰況:${allyPinTxt(pl,r)}。`,'','mil');S.alM={a:{},d:{}}}
function homeLostTick(N){const L=homeLostList(N.tag);const D=S.hlD=S.hlD||{};const now=new Set(L);for(const k in D)if(!now.has(+k))delete D[k];for(const p of L)if(D[p]==null)D[p]=S.day;if(!L.length){delete S.hlSig;return}
  const old=Math.max(...L.map(p=>S.day-D[p]));if(!(old===14||old>14&&(old-14)%30===0))return;const en=L.reduce((s,p)=>s+(S.at[p]||[]).filter(d=>!d.sea&&atWar(N.tag,d.tag)).length,0);
  const m=`本國領土(含殖民地)仍有 ${L.length} 個省份被敵軍佔領:${L.slice(0,4).map(pname).join('、')}${L.length>4?' 等':''}。${!N.autoDef||N.autoRetake===false?'自動收復沒有開啟,請自己調兵,或到陸軍頁開啟。':(w=>w.near?'自動收復派不出夠強的部隊時不會自己打回來,請調兵或設定進攻目標。':w.t)(rtWhy(N,[...L].sort((x,y)=>PV[y]-PV[x]||x-y)[0]))}`+DT_SEP+`最久已 ${old} 天,省內敵軍 ${en} 師。`;
  const ex=homeExile(N);if(ex&&(old-14)%90!==0)return;/* 被佔的省份和上次提醒相同時只記在戰報、不暫停 */const sig=[...L].sort((x,y)=>x-y).join(',');const same=S.hlSig===sig;S.hlSig=sig;log(m+(same?'名單沒有變化,不暫停。':''),'bad');if(!ex&&!same&&typeof window!=='undefined'&&window.autoPauseHit)window.autoPauseHit('home',m,false,L[0])}
// 遷都:大國首都失守後遷往後方
const CAP2={CHI:['重慶','成都','昆明'],SOV:['古比雪夫','斯維爾德洛夫斯克','新西伯利亞'],USA:['丹佛']};
/* 最多遷 CAP_MV 次、只在本土遷(所有會遷都的國家相同);之後首都再被打下就算失守,不再搬。遷回原首都後重新計算。CAPT=oldreloc 恢復 */const CAP_MV=2;
function relocateCapital(t){const N=N_(t);if(!N||!N.alive||!CAP2[t])return;const lim=S.exp&&!(typeof window!=='undefined'&&window.CAPT==='oldreloc');if(lim&&(N.capMv||0)>=CAP_MV){if(t===S.player||allied(S.player,t)||atWar(S.player,t))log(`${nm(t)}已經遷都 ${CAP_MV} 次,不再遷都:${pname(N.capital)}仍是首都,算首都失守。`,'','mil');return}const own=[];S.prov.forEach((q,i)=>{if(q.c===t&&P[i].tag===t)own.push(i)});
  if(own.length<6)return;if(lim){const h=own.filter(i=>!colonial(t,i));if(!h.length)return;own.length=0;own.push(...h)}
  let c=-1;for(const n of CAP2[t]||[]){const p=provByCity(n);if(p>=0&&S.prov[p].c===t){c=p;break}}
  // 備用首都:優先選離敵軍 3 格以上的省份,再比勝利點(避免遷到緊貼前線的大城市,例如中國遷到上海)
  if(c<0){const d=bfsHops(t,S.prov.map((q,i)=>i).filter(i=>atWar(t,S.prov[i].c)),()=>true);const far=i=>d[i]<0||d[i]>=3;
    own.sort((a,b)=>(far(b)-far(a))||(PV[b]-PV[a])||((d[b]<0?99:d[b])-(d[a]<0?99:d[a])));c=own[0]}
  if(c===N.capital)return;N.capMvF=N.capital;N.capMvD=S.day;N.capital=c;N.capMv=(N.capMv||0)+1;if(t===S.player||allied(S.player,t))log(`${nm(t)}遷都至${pname(c)}。`,'big')}
/* 遷回原首都:戰時遷都的國家,原首都由自己控制、而且連續 CAP_HOME 天沒有戰爭時,首都遷回去。所有國家相同;CAPT=oldcaph 關閉 */
const CAP_HOME=30;
function capHomeDay(){for(const N of Object.values(S.nations)){if(!N.alive||N.cap0==null||N.capital===N.cap0){if(N.capHD!=null)delete N.capHD;continue}
  const q=S.prov[N.cap0];if(N.war.length||!q||q.o!==N.tag||q.c!==N.tag){if(N.capHD!=null)delete N.capHD;continue}
  if(N.capHD==null){N.capHD=S.day;continue}if(S.day-N.capHD<CAP_HOME)continue;
  const a=N.capital;delete N.capHD;delete N.capMv;N.capital=N.cap0;S.dirtyMap=true;const m=`${nm(N.tag)}把首都從${pname(a)}遷回${pname(N.capital)}。`;
  if(N.tag===S.player){log(m,'big');if(typeof chron==='function')chron(m,'dip')}else if(allied(S.player,N.tag)||N.major)log(m)}}
const WIDTH={plains:10,desert:10,forest:8,hills:8,urban:8,mountain:6,marsh:6,jungle:6};
// 每日組織度恢復量(選取部隊的「準備狀況」也用這個估算回滿天數)
// 預估用:守軍在我方走到時(eta 天後)的組織度。守軍沒有在打仗時會原地恢復,只看「現在」會高估勝算(例如守軍剛撤退、組織度 0.4)
// 測試開關:window.CAPT==='noorgfc' 時照舊只看現在
// 補給每 2 天才重算:剛打下的省份還沒算進對方的補給網,守軍會被當成斷補給(戰力減半)。旁邊省份有他們的補給時,當作有補給
function withDefOrg(D,eta,fn){if(typeof window!=='undefined'&&window.CAPT==='noorgfc')return fn();const keep=D.map(d=>d.org),sk=[];
  try{for(const d of D){const s=S.sup&&S.sup[d.tag];if(s&&!(s[d.p]>0)&&NB[d.p].some(q=>s[q]>0)){sk.push([s,d.p,s[d.p]]);s[d.p]=1}
      if(eta>0&&d.att==null&&!(S.battles||[]).some(b=>b.E===d.p&&b.dt===d.tag)){/* 只有守軍自己正在被攻擊時不會恢復(剛打下這一省的部隊會恢復) */const m=mods(N_(d.tag));d.org=Math.min(1+(m.orgMax||0),d.org+orgRec(d,m)*eta)}}
    return fn()}finally{D.forEach((d,i)=>d.org=keep[i]);for(const[s,p,v]of sk.reverse())s[p]=v}}
function etaTo(us,b){let t=0;for(const u of us){if(u.p===b)continue;const n=u.path.length&&u.path[u.path.length-1]===b?u.path:[b];let x=u.p,s=0;for(const y of n){s+=travelDays(x,y,u.type);x=y}t=Math.max(t,s-(u.prog||0))}return t}
// 只在某些地方有效的組織恢復:陸軍總司令部(雲南、廣西)、沙漠戰經驗(沙漠)、英法聯合參謀部(旁邊有英軍)
function orgArea(u,m){let v=0;if(m.orgSW&&(P[u.p].tag==='YUN'||P[u.p].tag==='GXC'))v+=m.orgSW;if(m.orgDesert&&PT[u.p]==='desert')v+=m.orgDesert;
  if(m.orgAllyEng&&u.tag!=='ENG'){const near=[u.p,...NB[u.p]];if(near.some(p=>(S.at[p]||[]).some(x=>x.tag==='ENG'&&!x.sea)))v+=m.orgAllyEng}return v}
function orgRec(u,m){m=m||mods(N_(u.tag));return (u.path.length?.025:.05)*(m.org+(S.exp?orgArea(u,m):0))*genOrg(u)*wsOrg(N_(u.tag))*(weather(u.p)==='heat'?.8:1)*(inSupply(u)?1:.2)*stackF(u)*ocF(u)*pktF(u)*(isWinter(u.p,u.tag)?(S.exp?1-.5*(1-Math.min(1,m.winter||0)):.5):1)}
// 戰鬥的有利/不利因素(戰鬥資訊與戰鬥摘要共用)
// 進攻某省最大的不利因素(戰報、僵局提醒用):地形、要塞、塹壕、制空權、天氣、嚴冬,取對攻方影響最大的一項
function atkHandicap(tag,p){const q=S.prov[p],T=TERRAIN[PT[p]],L=[];const D=(S.at[p]||[]).filter(u=>!u.sea&&atWar(tag,u.tag));
  if(T.def>1)L.push([`地形(${T.n},守方 ×${T.def})`,T.def]);if(q.fort)L.push([`要塞 ${q.fort} 級(守方 +${Math.round(q.fort*22)}%)`,1+q.fort*.22]);
  const en=D.length?D.reduce((s,u)=>s+u.entr,0)/D.length:0;if(en>.05)L.push([`塹壕(守方 +${Math.round(en*25)}%)`,1+en*.25]);
  const dt=D[0]?D[0].tag:q.c;try{const za=zoneMod(tag,p,1),zd=zoneMod(dt,p,1);if(zd/za>1.04)L.push([`敵方制空權(守方 +${Math.round((zd/za-1)*100)}%)`,zd/za])}catch(e){}
  if(wxAtk(p)<1)L.push([`天氣(攻方 ×${wxAtk(p)})`,1/wxAtk(p)]);if(isWinter(p,tag))L.push(['嚴冬(攻方 ×0.6)',1/.6]);
  L.sort((a,b)=>b[1]-a[1]);return L[0]||null}
function battleFactors(b,A,D){const p=b.E;const avg=(l,f)=>l.length?l.reduce((s,u)=>s+f(u),0)/l.length:0;
  const f=[];const q=S.prov[p];const T=TERRAIN[PT[p]];
  if(T.def!==1)f.push(`地形 ${T.n}:守方 ×${T.def}`);
  if(q.fort)f.push(`要塞 ${q.fort} 級:守方 +${Math.round(q.fort*22)}%,守軍組織度損失 −${Math.round(q.fort*FORT_ORG*100)}%`);
  const en=avg(D,u=>u.entr);if(en>.05)f.push(`塹壕:守方 +${Math.round(en*25)}%${b.bomb?`(攻方砲兵轟擊中,守軍工事每天 −${Math.round(b.bomb*100)}%)`:''}`);else if(b.bomb)f.push('守軍工事已被砲兵摧毀');
  if(b.dirs>1)f.push(`${b.dirs} 個方向夾擊:攻方寬度 ${b.wA}(守方 ${b.wD})`);
  if(b.nAall>b.nA)f.push(`攻方 ${b.nAall-b.nA} 師超出戰場寬度,沒有投入`);
  const za=Math.round((b.zA-1)*100),zd=Math.round((b.zD-1)*100);if(za||zd)f.push(`空軍:攻方 ${za>=0?'+':''}${za}%,守方 ${zd>=0?'+':''}${zd}%`);if(b.coA>=.001)f.push(`攻方近接支援:守軍組織度每天 −${(b.coA*100).toFixed(1)}%`);if(b.coD>=.001)f.push(`守方近接支援:攻方組織度每天 −${(b.coD*100).toFixed(1)}%`);
  const nsA=A.filter(u=>!inSupply(u)).length,nsD=D.filter(u=>!inSupply(u)).length;if(nsA)f.push(`攻方 ${nsA} 師缺補給(×0.55)`);if(nsD)f.push(`守方 ${nsD} 師缺補給(×0.55)`);
  {const sa=avg(A.filter(inSupply),supMult),sd=avg(D.filter(inSupply),supMult);if(sa&&sa<.995)f.push(`補給線延伸:攻方 ×${sa.toFixed(2)}`);if(sd&&sd<.995)f.push(`補給線延伸:守方 ×${sd.toFixed(2)}`)}
  {const sa=avg(A,stackF),sd=avg(D,stackF);if(sa&&sa<.995)f.push(`超出補給上限:攻方組織度恢復 ×${sa.toFixed(2)}`);if(sd&&sd<.995)f.push(`超出補給上限:守方組織度恢復 ×${sd.toFixed(2)}`)}
  if(wxAtk(p)<1)f.push(`天氣:攻方 ×${wxAtk(p)}`);if(A.some(u=>isWinter(p,u.tag)))f.push('嚴冬:攻方 ×0.6');
  if(A.some(u=>navSup(u,p)))f.push('日本海軍支援:攻方日軍 +20%,組織度損失 −25%');if(D.some(u=>navSup(u,p)))f.push('日本海軍支援:守方日軍 +20%,組織度損失 −25%');
  return f}
// ---------- 戰鬥追蹤:戰鬥結束時留下摘要(S.btLog) ----------
// 追蹤資料不存檔(含部隊參照);摘要是純資料,會存檔。只記錄玩家或盟友參與、持續 2 天以上的戰鬥
const BT=new Map();
function btRestore(){BT.clear();for(const t of S._bt||[]){BT.set(t.E,{...t,a:new Map(t.a),d:new Map(t.d),ta:t.ta?new Set(t.ta):undefined,td:t.td?new Set(t.td):undefined,fr:Array.isArray(t.fr)?new Map(t.fr):undefined/* 0.45.0 以前的存檔這欄是空的:當成沒有紀錄,戰鬥繼續時重新記 */})}delete S._bt}
// 夾擊寬度(所有國家相同):攻方每多一個進攻方向,戰場寬度 +35%,最多 1.75 倍(舊規則 +50%、最多 2 倍,CAPT='oldwidth' 可切回)
function flankMult(tag,dirs,E){const old=typeof window!=='undefined'&&window.CAPT==='oldwidth';const N=N_(tag);const f=Math.min(old?2:1.75,1+(old?.5:.35)*(dirs-1)*Math.max(0,1+((N&&mods(N).flank)||0)));
  /* 要塞是整圈的工事:多方向夾擊多出來的寬度,每級要塞少 25%(單方向進攻不受影響) */const fl=E!=null&&E>=0&&E<NL&&S.prov[E]?S.prov[E].fort||0:0;if(!fl||(typeof window!=='undefined'&&window.CAPT==='oldfw'))return f;return 1+(f-1)*Math.max(0,1-.25*fl)}
// 攻勢受挫(所有國家、玩家集團軍相同):戰力比低於 0.35 立即停止;或同一場進攻打滿 20 天、戰力比仍低於 0.7 也停止。CAPT=oldstop 只用 0.35
const STOP_R=.35,STOP_LONG_D=20,STOP_LONG_R=.7;
function battleAge(b){const t=BT.get(b.E);return t&&(t.cur||t.at)===b.at?S.day-(t.cd!=null?t.cd:t.d0):0}
function battleStalled(b){if(b.r<STOP_R)return true;return !(typeof window!=='undefined'&&window.CAPT==='oldstop')&&b.r<STOP_LONG_R&&battleAge(b)>=STOP_LONG_D}
/* 最近 BT_IN 天各補進幾個師:昨天不在這場戰鬥、今天在的(撤走又回來的也算)。[[日,攻方,守方]],純資料,會存檔 */
const BT_IN=7;
function btIn(t,b){const L=t.inn=t.inn||[],a=b.usA.map(u=>u.id),d=b.dsA.map(u=>u.id),p=t.pv;
  if(p&&p.d===S.day)return;if(p){const n=(x,y)=>{const s=new Set(y);return x.reduce((k,i)=>k+(s.has(i)?0:1),0)},x=n(a,p.a),y=n(d,p.b);if(x||y)L.push([S.day,x,y])}
  t.pv={d:S.day,a,b:d};while(L.length&&L[0][0]<=S.day-BT_IN)L.shift()}
function btInSum(p){const t=BT.get(p);let a=0,d=0;for(const x of t&&t.inn||[])if(x[0]>S.day-BT_IN){a+=x[1];d+=x[2]}return{a,d,n:t?Math.min(BT_IN,S.day-t.d0):0}}
function btTrack(b,A,D){let t=BT.get(b.E);
  /* 同一場進攻換成盟友當主攻(各國的師數每天在變):同一筆戰報接著記,不重來(原本整筆不見,例如義大利打下烏爾姆,最後一天主攻是法國)。玩家主攻過就算玩家的戰報;打滿 20 天的計算照舊從換主攻那天起算 */
  if(t&&(t.cur||t.at)!==b.at&&allied(t.cur||t.at,b.at)){t.cur=b.at;t.cd=S.day;if(b.at===S.player)t.at=b.at}
  if(!t||(t.cur||t.at)!==b.at){t={E:b.E,at:b.at,dt:b.dt,d0:S.day,a:new Map(),d:new Map(),maxA:0,maxD:0,r0:b.r,nD0:b.nDall,nA0:b.nAall};{const pl=S.player;if(pl&&(b.at===pl||b.dt===pl||allied(pl,b.at)||allied(pl,b.dt)))t.sn=btSnap(b,A,D)}BT.set(b.E,t);btStart(b)}
  btIn(t,b);
  if(t.sn){t.fr=t.fr||new Map();for(const u of A)t.fr.set(u.id,[u.p,S.prov[u.p].c])}/* 從哪一省進攻、當時誰控制(戰報判斷原因用) */
  for(const u of A)if(!t.a.has(u.id)){t.a.set(u.id,u.str);(t.ta=t.ta||new Set()).add(u.tag)}for(const u of D)if(!t.d.has(u.id)){if(S.day>t.d0)t.rd=S.day/* 最近一次有新的守軍加入 */;t.d.set(u.id,u.str);(t.td=t.td||new Set()).add(u.tag)}
  {const w=t.w=t.w||{};for(const u of A)w[u.tag]=(w[u.tag]||0)+u.str}/* 各國出力:實際接戰的師數 × 天數 */
  {const M=t.nm=t.nm||{};for(const u of[...A,...D])if(!M[u.tag])M[u.tag]=nm(u.tag);if(!M[t.at])M[t.at]=nm(t.at);if(!M[t.dt])M[t.dt]=nm(t.dt)}/* 戰報用交戰當時的國名(戰後變成附屬國會改名) */
  t.maxA=Math.max(t.maxA,b.nAall);t.maxW=Math.max(t.maxW||0,b.nA);t.maxD=Math.max(t.maxD,b.nDall);t.maxDw=Math.max(t.maxDw||0,D.length);if(S.player){const np=(S.at[b.E]||[]).filter(u=>!u.sea&&u.tag===S.player).length;t.maxDp=Math.max(t.maxDp||0,np)}t.r=b.r;t.seen=S.day;t.f=battleFactors(b,A,D);t.orgA=A.length?A.reduce((s,u)=>s+u.org,0)/A.length:0;t.nD=b.nDall;t.nA1=b.nAall}
// 戰鬥主因(只用來寫戰報,不影響戰鬥):開打時把戰力比拆成各項因素,正數=對攻方不利。o 是其他(單師戰力:裝備、編制、國家加成)
function btSnap(b,A,D){const p=b.E,av=(l,f)=>l.length?l.reduce((s,u)=>s+f(u),0)/l.length:1,L=x=>Math.log(Math.max(.02,x));const oA=av(A,u=>u.org),oD=av(D,u=>u.org),q=S.prov[p];
  const sA=av(A,u=>inSupply(u)?1:0),sD=av(D,u=>inSupply(u)?1:0);
  const c={n:L(b.nD/b.nA),org:L((.55+.45*oD)/(.55+.45*oA)),str:L(av(D,u=>u.str)/av(A,u=>u.str)),ter:L(TERRAIN[PT[p]].def),fort:L(1+.22*(q.fort||0)),dig:L(1+.25*av(D,u=>u.entr||0)),air:L(b.zD/b.zA),wx:-L(wxAtk(p))-(A.some(u=>isWinter(p,u.tag))?L(.6):0),sup:L((.5+.5*sD)/(.5+.5*sA))};
  let s=0;for(const k in c){c[k]=+c[k].toFixed(3);s+=c[k]}c.o=+(-L(b.r)-s).toFixed(3);
  return{c,nA:b.nA,nD:b.nD,dirs:b.dirs,oA:+oA.toFixed(2),oD:+oD.toFixed(2),strA:+av(A,u=>u.str).toFixed(2),strD:+av(D,u=>u.str).toFixed(2),za:+(b.zD/b.zA).toFixed(2),sa:+supAt(b.at,PAZ[p]).toFixed(2)/* 攻方在這個空域的制空權 */,t:TERRAIN[PT[p]].n,fort:q.fort||0,sA:+sA.toFixed(2),sD:+sD.toFixed(2),over:+Math.min(1,...A.map(u=>stackF(u))).toFixed(2)}}
function btCause(t,o){const s=t.sn;if(!s)return null;const more=n=>t.maxD>=n+2&&t.maxD>=n*1.3?`;交戰中守軍又增援到最多 ${t.maxD} 師`:'';/* 開打後守軍還在增加:也寫出來 */const pc=x=>Math.round(x*100)+'%',c=s.c,r0=t.r0,f2=x=>(+x).toFixed(2);
  if(!o.won){
    if(/殲滅/.test(o.why)||o.src)return o.why;
    // 1. 下令後情況變了
    if(o.rp!=null&&r0<o.rp*.75){const w=`勝算從 ${f2(o.rp)} 掉到 ${f2(r0)}`;
      if(o.pn!=null&&t.nD0>=o.pn+2&&t.nD0>=o.pn*1.25)return `下令後守軍從 ${o.pn} 師增加到 ${t.nD0} 師,${w}${more(t.nD0)}`;
      if(t.nA0<=t.maxA*.6)return `部隊沒有同時到,開打時只有 ${t.nA0} 師(後來最多 ${t.maxA} 師),${w}${more(t.nD0)}`}
    // 2. 打到一半守軍增援
    if(r0>=.8&&t.maxD>=t.nD0+2&&t.maxD>=t.nD0*1.3)return `交戰中守軍增援,從 ${t.nD0} 師增加到 ${t.maxD} 師`;
    // 3. 開打時勝算不差:撤走,或組織度先耗盡
    if(r0>=1){if(o.left)return '部隊打到一半被調走';return s.over<.95?`久攻不下,部隊超出補給上限,組織度恢復只有 ${pc(s.over)},無法輪替`:'久攻不下,進攻部隊的組織度先耗盡'}
    // 4. 一開始就打不贏:取影響最大的一項
    const K=Object.keys(c).sort((a,b)=>c[b]-c[a]),k=K[0];
    const T={n:t.maxA>s.nA&&t.nA0>s.nA?`戰場寬度只容得下 ${s.nA} 師,守軍上場 ${s.nD} 師,人再多也排不上去`:`兵力不足,上場 ${s.nA} 師對守軍 ${s.nD} 師`,org:`部隊太累,開打時組織度只有 ${pc(s.oA)}(守軍 ${pc(s.oD)})`,str:`部隊殘缺,開打時兵力只有 ${pc(s.strA)}(守軍 ${pc(s.strD)})`,ter:`地形不利(${s.t})`,fort:`對方有 ${s.fort} 級要塞`,dig:`守軍構築了工事(守方 +${Math.round((Math.exp(c.dig)-1)*100)}%)`,air:(()=>{const me=S.player&&(t.at===S.player||allied(S.player,t.at));return `${me?'敵方':'守方'}空軍佔優(守方戰力 +${Math.round((s.za-1)*100)}%,含近接支援${s.sa!=null?`;${me?'我方':'攻方'}開打時在這個空域的制空權 ${pc(s.sa)}`:''})`})(),wx:'天氣惡劣',sup:`補給不足,${pc(1-s.sA)}的進攻部隊斷了補給`,o:'單師戰力比守軍弱(裝備、編制、將領或國家加成)'};
    /* 去掉最大的一項還是打不贏(勝算不到 0.9),就把第二項也寫出來 */return T[k]+(r0*Math.exp(c[k])<.9&&c[K[1]]>=.08?`;其次:${T[K[1]]}`:'')}
  // 打贏:對攻方最有利的一項
  if(r0<.8&&t.maxA>=t.nA0*1.3)return `後續部隊到齊,從 ${t.nA0} 師增加到 ${t.maxA} 師`;
  const k=Object.keys(c).reduce((a,b)=>c[b]<c[a]?b:a);if(c[k]>-.05)return '雙方接近,守軍的組織度先耗盡';
  return{n:s.dirs>1?`${s.dirs} 個方向夾擊,上場 ${s.nA} 師對 ${s.nD} 師`:`兵力較多,上場 ${s.nA} 師對 ${s.nD} 師`,org:`守軍太累,組織度只剩 ${pc(s.oD)}`,str:`守軍殘缺,兵力只剩 ${pc(s.strD)}`,air:'攻方空軍佔優(制空權與近接支援)',sup:'守軍斷了補給',o:'單師戰力比守軍強(裝備、編制、將領或國家加成)'}[k]||'雙方接近,守軍的組織度先耗盡'}
// 開始交戰寫進日誌:我方進攻每天合併成一則;敵軍進攻我方的重要城市(勝利點 5 以上或首都)個別寫
function btStart(b){const pl=S.player;if(!pl)return;const q=S._bs=S._bs&&S._bs.d===S.day?S._bs:{d:S.day,a:[],dd:[]};
  if(b.at===pl)q.a.push(`${pname(b.E)}(${b.nAall} 對 ${b.nDall} 師,戰力比 ${b.r.toFixed(2)})`);
  else if(b.dt===pl&&(PV[b.E]>=5||N_(pl).capital===b.E))q.dd.push(`${nm(b.at)}開始進攻${pname(b.E)}:敵軍 ${b.nAall} 師對我方 ${b.nDall} 師,戰力比 ${b.r.toFixed(2)}。`);
  /* 首都被進攻:記下來給每月「最重要的事」用(戰報只留 300 則,會被擠掉) */if(b.dt===pl&&N_(pl).capital===b.E){const L=S.capAt=S.capAt||[];L.push([S.day,b.at,b.E]);if(L.length>60)L.shift()}}
function flushBtStart(){const q=S._bs;if(!q||q.d!==S.day)return;S._bs=null;
  if(q.a.length)log(`開始進攻 ${q.a.length} 處:${q.a.slice(0,5).join('、')}${q.a.length>5?` 等`:''}。`,'','mil');for(const m of q.dd.slice(0,3))log(m,'warn','mil')}
function btFinish(){for(const[E,t]of BT){if(t.seen===S.day)continue;BT.delete(E);
    {const c=S.prov[E].c;if(c===t.dt||withus(t.dt,c)){const held=(S.at[E]||[]).some(d=>!d.sea&&(d.tag===t.dt||withus(t.dt,d.tag)));if(held)(S.defWin=S.defWin||{})[E]=S.day}}/* 守住:薛岳的反擊 */
    atkLogEnd(E,t);/* 除錯紀錄(預設關閉) */
    const pl=S.player;if(!pl)continue;const mineA=t.at===pl||allied(pl,t.at),mineD=t.dt===pl||allied(pl,t.dt);if(!mineA&&!mineD)continue;
    const days=S.day-t.d0;if(days<2)continue;/* 雙方已經停戰:沒打完的進攻不寫戰報、不算勝敗 */if(!atWar(t.at,t.dt)&&N_(t.at)&&N_(t.at).alive&&N_(t.dt)&&N_(t.dt).alive&&S.peaceT[[t.at,t.dt].sort().join('-')]>=S.day-1)continue;/* 守方投降、戰爭已經結束:最後一刻真的打下來的照樣寫成功,跟著投降才交出來的不寫戰報 *//* 守方退出戰爭、換到我方陣營或成為附屬國時,同場有沒有別的敵軍都一樣:那一省不再是敵人的,就要真的打下來才算(0.59.2;原本有德軍一起守就寫成進攻成功) */if(!atWar(t.at,t.dt)&&!atWar(t.at,S.prov[E].c)&&!hostileAt(t.at,E)){const l=S.city&&S.city.L[E]&&S.city.L[E].slice().reverse().find(x=>x[0]>=t.d0&&(x[1]===t.at||allied(t.at,x[1])));if(!l||l[4]!=='f'||l[0]<t.seen)continue}
    const byId=new Map();for(const u of S.units)byId.set(u.id,u);
    // 攻方的師不在目標省份裡:陣亡代表在自己所在的省份被包圍殲滅,另外列出地點,不算成這場進攻的戰損
    const loss=(m,sep)=>{let l=0,k=0;const el={};for(const[id,s0]of m){const u=byId.get(id);if(!u){const w=S.deadAt&&S.deadAt[id];if(sep&&w&&w.p!==E){el[w.p]=(el[w.p]||0)+1;continue}l+=s0;k++}else l+=Math.max(0,s0-u.str)}return{l,k,el}};
    const la=loss(t.a,true),ld=loss(t.d);const c=S.prov[E].c;const left=!(S.at[E]||[]).some(d=>!d.sea&&atWar(t.at,d.tag));const won=c===t.at||withus(t.at,c)||left;
    const alive=[...t.a.keys()].map(id=>byId.get(id)).filter(Boolean);const orgA=alive.length?alive.reduce((s,u)=>s+u.org,0)/alive.length:0;
    let why;if(won)why=left&&!(c===t.at||allied(t.at,c))?'守方撤退':'攻下';else if(!alive.length)why=Object.keys(la.el).length?`攻方部隊在${Object.keys(la.el).map(k=>pname(+k)).join('、')}被包圍殲滅`:'攻方部隊全數被殲滅';else if(Object.keys(la.el).length&&Object.values(la.el).reduce((a,b)=>a+b,0)>=alive.length)why=`攻方大部分部隊在${Object.keys(la.el).map(k=>pname(+k)).join('、')}被包圍殲滅`;else if(orgA<.15||t.orgA<.15)why='攻方組織耗盡';
    else if(t.nD>t.nD0)why='守方增援後,攻方停止進攻';else why='攻方停止進攻或被調走';
    /* 出發的省份換了主人,不能再從那裡進攻(例如城市歸還給沒有參戰的國家):不是玩家把部隊調走 */
    let src=null;if(!won&&alive.length&&t.fr&&/停止進攻/.test(why)){const M={};let n=0;for(const u of alive){const f=t.fr.get(u.id);if(!f)continue;const c1=S.prov[f[0]].c;if(c1!==f[1]&&!canStrike(u.tag,f[0],E)){n++;M[f[0]]=(M[f[0]]||0)+1}}
      if(n>=alive.length*.5){const p=+Object.keys(M).sort((a,b)=>M[b]-M[a])[0];src=why=`${pname(p)}改由沒有參戰的${nm(S.prov[p].c)}控制,${n} 個師不能再從那裡進攻`}}
    /* 停頓時寫出攻方部隊的去向(例如戰力比 0.93→0.04 但雙方沒有損失:多半是部隊中途被調走,剩下的兵力才算出 0.04) */
    if(!won&&alive.length&&/停止進攻/.test(why)){const tired=alive.filter(u=>u.org<.3).length;const go={},hit={};let stay=0;const AM={};{const N=N_(t.at);for(const B of (N&&N.armies)||[])AM[B.id]=B}
      for(const u of alive){if(u.org<.3)continue;if(u.att!=null&&u.att!==E)hit[u.att]=(hit[u.att]||0)+1;else if(u.path.length)go[u.path[u.path.length-1]]=(go[u.path[u.path.length-1]]||0)+1;else stay++}
      const top=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([p,n])=>`${n} 師${pname(+p)}`).join('、');const P2=[];
      if(tired)P2.push(`${tired} 師組織度耗盡退出`);if(Object.keys(hit).length)P2.push(`改去進攻:${top(hit)}`);if(Object.keys(go).length)P2.push(`調往:${top(go)}`);if(stay)P2.push(`${stay} 師停在原地(戰力比不夠,不再進攻)`);
      if(P2.length)why+=`(${P2.join(';')})`}
    const pq=S.pred&&S.pred[t.at+'|'+E],pOk=pq&&pq.d>=t.d0-30&&pq.d<=t.d0+3;const left0=/^(攻方停止進攻|守方增援後)/.test(why)&&alive.filter(u=>u.org<.3).length<alive.length*.4;
    const rec={nm:t.nm||null,mA:mineA?1:0,cs:btCause(t,{won,why,src,rp:pOk?pq.r:null,pn:pOk&&pq.d<=t.d0?pq.nD:null,left:left0}),E,at:t.at,dt:t.dt,d0:t.d0,d1:S.day,nA:t.maxA,nW:t.maxW,nD:t.maxD,nDw:t.maxDw,nDp:t.maxDp,nA1:t.nA1,nD1:t.nD,r:+t.r.toFixed(2),r0:+t.r0.toFixed(2),rp:(()=>{const q=S.pred&&S.pred[t.at+'|'+E];return q&&q.d>=t.d0-30&&q.d<=t.d0+3?q.r:null})(),la:+la.l.toFixed(1),ka:la.k,ld:+ld.l.toFixed(1),kd:ld.k,ea:Object.keys(la.el).length?la.el:null,won,why,f:(t.f||[]).slice(0,4),top:won?null:(atkHandicap(t.at,E)||[null])[0],ta:t.ta&&t.ta.size>1?[t.at,...[...t.ta].filter(x=>x!==t.at)]:null,td:t.td&&t.td.size>1?[t.dt,...[...t.td].filter(x=>x!==t.dt)]:null,cmd:t.at===pl&&typeof p2Credit==='function'?p2Credit(pl,E,t.a)||null:null};{const x=typeof crTxt==='function'?crTxt(t,won):'';if(x)rec.cr=x}/* 坦克、空軍的功勞(credit.js) */
    if(t.at===pl&&typeof p2Rec==='function'){p2Rec(pl,E,'b',t.a);if(won)p2Rec(pl,E,'w',t.a)}S.btLog=S.btLog||[];S.btLog.push(rec);if(S.btLog.length>80)S.btLog.shift();if(typeof chronStand==='function')chronStand(rec);if(typeof crHeld==='function')crHeld(rec);
    if(mineA&&won&&t.at===pl&&days>=3)log(dtl(btHead(rec)+(c!==pl&&allied(pl,c)?`這一省由${nm(c)}控制。`:''),btLine(rec)),'good','mil');
    if(mineA&&!won&&t.at===pl&&days>=3)log(rec.cs?dtl(btHead(rec),btLine(rec)):btLine(rec),'','mil')}}
/* 守方師數的說明:省內守軍包含盟軍與排不進戰場寬度的預備隊,分開寫(玩家常以為「37 對 18」是全部上場) */
function btDefNote(nD,nDp,nDw,dt,td,own){const pl=S.player;const L=[];const inP=td?td.includes(pl):dt===pl;if(!inP&&own&&nD>0&&dt&&allied(pl,dt))L.push('守軍全是盟軍,沒有我國部隊');
  if(inP&&nDp!=null&&nDp<nD)L.push(`其中我國 ${nDp} 師、盟軍 ${nD-nDp} 師`);if(nDw&&nDw<nD)L.push(`戰場寬度只容得下 ${nDw} 師同時上場`);return L.length?`(${L.join(';')})`:''}
/* 從海上或空中打下的城市:寫出登陸的師數和守軍,不是「城裡沒有守備」 */let _seaCap=null;function seaHow(p,tag){const c=_seaCap;return c&&c.p===p&&c.tag===tag&&c.d===S.day?`(${nm(tag)} ${c.n} 個師${c.para?'空降':'從海上登陸'},${c.m?`擊退了城裡的 ${c.m} 個守軍師`:'城裡沒有守軍'})`:''}
/* 玩家的守軍組織度耗盡、被打退(0.58.1,只是文字,不影響任何判斷):原本戰報完全不寫,只看得到「有人去接班」,會以為城是被換班換空的。
   S.rtP[省份]={d0,d,n:{師:退到哪裡},w:已提醒};同一場仗(或停不到 RT_GAP 天又打)算在一起,省份易手就清掉。換班退下、被殲滅的不算。 */
const RT_GAP=5;
function rtRec(d,E){if(!S.player||d.tag!==S.player||d.dead||d.sea||d.p===E)return;const L=S.rtP=S.rtP||{},t=BT.get(E);for(const k in L)if(S.day-L[k].d>60&&!BT.has(+k))delete L[k];
  let q=L[E];if(!q||Math.max(q.d,q.d0)+RT_GAP<(t?t.d0:S.day))q=L[E]={d0:t?t.d0:S.day,d:S.day,n:{}};q.d=S.day;q.n[d.id]=d.p}
/* 現在不在當地的才算(退下又回來的不算) */
function rtOut(E){const q=S.rtP&&S.rtP[E];if(!q)return null;const here=(S.at[E]||[]).filter(u=>!u.sea&&u.tag===S.player),h=new Set(here.map(u=>u.id)),ids=Object.keys(q.n).filter(i=>!h.has(+i));if(!ids.length)return null;
  const c={};for(const i of ids)c[q.n[i]]=(c[q.n[i]]||0)+1;const ps=Object.keys(c).sort((a,b)=>c[b]-c[a]||a-b);return{q,n:ids.length,here:here.length,to:ps.slice(0,3).map(p=>pname(+p)).join('、')+(ps.length>3?' 等地':'')}}
function rtSay(E){const o=rtOut(E);if(!o||o.q.w||o.q.d!==S.day||o.n<2||o.n<=o.here)return;const c=S.prov[E].c;if(c!==S.player&&!allied(S.player,c))return;/* 已經丟掉:寫在失守通知裡 */o.q.w=1;
  log(`${pname(E)}的我軍撐不住了:${o.here?`${o.n+o.here} 個師裡有 ${o.n} 個`:`${o.n} 個師全部`}組織度耗盡,被打退到${o.to}。${o.here?`還在${PV[E]>=5?'城裡':'當地'}的有 ${o.here} 個師。`:`${PV[E]>=5?'城裡':'當地'}已經沒有我軍。`}`,'warn','mil')}
/* 失守通知後面加的一句;超過 RT_GAP 天前的不算這場仗 */
function rtTxt(E){const o=rtOut(E),t=BT.get(E);if(!o||S.day-o.q.d>RT_GAP&&!t)return'';return`這場仗有 ${o.n} 個師組織度耗盡,${o.n>1?'先後':''}退往${o.to}。`}
function btHowTxt(bt,tag){return `(${nm(tag)}最多 ${bt.maxA} 師進攻,守軍最多 ${bt.maxD} 師${btDefNote(bt.maxD,bt.maxDp,bt.maxDw,bt.dt,bt.td?[...bt.td]:null,bt.E!=null&&(P[bt.E].tag===S.player||S.prov[bt.E].o===S.player))},打了 ${S.day-bt.d0+1} 天)`}
/* 除錯紀錄(預設關閉,只在 window.ATKLOG 開著時記錄;不存檔、不顯示在介面、不影響任何判斷):每次進攻下令時的估計戰力比,與戰鬥結束時的結果。
   window.__atkPred[進攻國|省份] = 最近一次下令時的估計;window.__atkLog = 每場進攻一筆(tests/sim 的 ATKLOG=1 會一起輸出) */
function atkLogPred(tag,E,r,src,k){if(typeof window==='undefined'||!window.ATKLOG)return;(window.__atkPred=window.__atkPred||{})[tag+'|'+E]={r:+(+r).toFixed(2),d:S.day,src,k:k?+k.toFixed(2):1}}
function atkLogEnd(E,t){if(typeof window==='undefined'||!window.ATKLOG)return;const q=(window.__atkPred||{})[t.at+'|'+E];const est=q&&q.d>=t.d0-30&&q.d<=t.d0+3?q:null;
  const byId=new Map();for(const u of S.units)byId.set(u.id,u);const loss=m=>{let l=0,k=0;for(const[id,s0]of m){const u=byId.get(id);if(!u){l+=s0;k++}else l+=Math.max(0,s0-u.str)}return{l:+l.toFixed(1),k}};
  const c=S.prov[E].c,left=!(S.at[E]||[]).some(d=>!d.sea&&atWar(t.at,d.tag)),taken=c===t.at||withus(t.at,c);const alv=[...t.a.keys()].some(id=>byId.has(id));
  const la=loss(t.a),ld=loss(t.d);(window.__atkLog=window.__atkLog||[]).push({d0:t.d0,d1:S.day,days:S.day-t.d0,at:t.at,dt:t.dt,E,est:est?est.r:null,src:est?est.src:null,k:est?est.k:null,r0:t.r0!=null?+t.r0.toFixed(2):null,r1:t.r!=null?+t.r.toFixed(2):null,res:taken?'攻下':left?'守方撤退':!alv?'攻方被殲滅':'停止或被擊退',nA:t.maxA,nD:t.maxD,la:la.l,ka:la.k,ld:ld.l,kd:ld.k})}
/* 戰報標題:結果+主因一句話;詳細數字在 btLine(省份卡「上次在此的戰鬥」、陸軍頁「最近結束的戰鬥」可以展開) */
function btHead(r){const nm=btNm(r),x=dateOf(r.d1);return `${x.y}/${x.m} ${r.ta?r.ta.map(nm).join('+'):nm(r.at)}進攻${pname(r.E)}${r.won?(r.why==='守方撤退'?'成功(守軍撤退,尚未佔領)':'成功'):'失敗'}。${r.cs&&r.top?'開打時的主因':'主因'}:${r.cs||r.why}。${r.cr?r.cr+'。':''}`}
const btNm=r=>t=>r.nm&&r.nm[t]||(typeof cityNm==='function'?cityNm(t,r.d1):nm(t));/* 舊存檔的戰報沒有記國名:投降之前的紀錄用本名 */
function btLine(r){const nm=btNm(r),ds=d=>{const x=dateOf(d);return `${x.y}/${x.m}`};
  const side=(L,t)=>L?L.map(nm).join('+'):nm(t);
  return `${ds(r.d0)} ${pname(r.E)}:${side(r.ta,r.at)}${r.cmd?`(${r.cmd})`:''} ${r.ea||(r.nA1!=null&&r.nA1!==r.nA)?'最多 ':''}${r.nA} 師${r.nA1!=null&&r.nA1!==r.nA?`(最後一天 ${r.nA1} 師)`:''}進攻${r.nW&&r.nW<r.nA?`(戰場寬度只容得下 ${r.nW} 師同時上場)`:''} ${side(r.td,r.dt)} ${r.nD1!=null&&r.nD1!==r.nD?`最多 ${r.nD} 師(最後一天 ${r.nD1} 師)`:`${r.nD} 師`}${btDefNote(r.nD,r.nDp,r.nDw,r.dt,r.td,!r.mA&&r.E!=null&&(P[r.E].tag===S.player||S.prov[r.E].o===S.player))},${r.won?(r.why==='守方撤退'?'擊退守軍(尚未佔領)':'攻下'):'失敗'}(${r.d1-r.d0} 天)。戰力比:${r.rp!=null?`下令時預估 ${r.rp}、`:''}${r.r0!=null?`開打時 ${r.r0}、`:''}結束時 ${r.r}。兵力損失(折合師數,不是整師被殲滅):攻方 ${r.la} 師${r.ea?`(另有 ${Object.entries(r.ea).map(([p,n])=>`${n} 師在${pname(+p)}`).join('、')}被包圍殲滅,不計在這場戰鬥)`:''}、守方 ${r.ld} 師。${r.won?'':'停頓原因:'+r.why+'。'+(r.top?`結束時攻方最大的不利因素:${r.top}。`:'')}${r.f.length?'當時因素:'+r.f.join('、')+'。':''}`}
// 要塞實驗用(預設 0 = 不影響):FORT_ORG 每級減少守軍組織度損失的比例;FORT_W 每級減少攻方戰場寬度的比例
var BOMB_K=.02,BOMB_MAX=.06;function bombOn(){return S.exp&&!(typeof window!=='undefined'&&window.CAPT==='oldbomb')}/* 砲兵轟擊:每師 1 個砲兵營,守軍塹壕每天 −2%(和塹壕每天 +2% 的回復抵消);上限每天 −6% */
var FORT_ORG=.1,FORT_W=0;
// 測試版:縱深壓力。進攻方超出戰場寬度、組織度 30% 以上的預備隊,讓守軍每天多掉組織度:多出 1 倍寬度的預備隊 → 守軍組織度損失 ×(1+DEPTH_K÷地形行軍係數),最多算到 1 倍寬度(山地、森林等難走的地形,預備隊輪替上來比較慢,效果較小)。
// 攻方自己的損失不變(用人數換時間:兵力多的一方能持續施壓,但代價照付)。所有國家相同;CAPT='olddepth' 關閉
var DEPTH_K=1.65;function depthOn(){return S.exp&&!(typeof window!=='undefined'&&window.CAPT==='olddepth')}
function depthF(resW,capW,E){if(!depthOn()||capW<=0)return 1;return 1+DEPTH_K/((TERRAIN[PT[E]]||{}).move||1)*Math.min(1,Math.max(0,resW/capW))}
/* 估算用:一群要進攻的師,超出寬度的部分算預備隊。最多算超出寬度的 DEPTH_EST 倍:電腦一個目標最多派 1.3 倍寬度,只算真的會派出去的預備隊(所有國家、玩家的集團軍相同;CAPT=oldde 不算)。
   DEPTH_AI=true 是更早試過的版本(算滿 1 倍、派到 2 倍寬度):蘇聯 3 局有 2 局投降,太強,所以關著 */var DEPTH_AI=false,DEPTH_EST=.3;function depthEst(us,capW,E){if(!depthOn()||!DEPTH_AI&&window.CAPT==='oldde')return 1;let w=0;for(const u of us)if(u.org>.3)w+=UT(u).w;return depthF(DEPTH_AI?w-capW:Math.min(w-capW,capW*DEPTH_EST),capW,E)}/* 要塞每級讓守軍組織度損失 −10%(碉堡保護) */
/* 排不進戰場的守軍每天承受的壓力(相對前排,所有國家相同;0.50 由 50% 改為 25%,CAPT=oldrv 恢復) */
const RSV_K=.25;function rsvK(){return typeof window!=='undefined'&&window.CAPT==='oldrv'?.5:RSV_K}
/* 殘兵(0.53,所有國家相同,攻守都算):兵力低於 STR_ORG0 的師,戰鬥中組織度掉得更快;50% 是 1 倍、30% 是 2 倍、10% 以下是 3 倍。
   原本組織度損失和兵力無關、每天最多 30%:兵力只剩 9% 的師被 100 倍的敵軍打,一樣要 4 天才退。CAPT=oldstrorg 恢復 */
const STR_ORG0=.5,STR_ORGX=2;
function strOrg(u){return S.exp&&window.CAPT!=='oldstrorg'&&u.str<STR_ORG0?1+STR_ORGX*Math.min(1,(STR_ORG0-u.str)/.4):1}
function battles(){S.battles=[];
  const groups=new Map();const zb=new Map();const tired=new Map();for(const u of S.units){if(u.att==null)continue;if(u.org<ATK_ORG||!NB[u.p].includes(u.att)||!canStrike(u.tag,u.p,u.att)){if(u.tag===S.player&&u.org<ATK_ORG){const k=u.p+'|'+u.att;tired.set(k,(tired.get(k)||0)+1)}u.att=null;u.path=[];continue}if(!groups.has(u.att))groups.set(u.att,[]);groups.get(u.att).push(u)}
  for(const[k,n]of tired){const[a,b]=k.split('|').map(Number);log(`${pname(a)}的 ${n} 個師組織度低於 ${Math.round(ATK_ORG*100)}%,太累了無法進攻${pname(b)},命令已取消。先原地休息,等組織度恢復再下令。`,'warn','mil')}
  for(const E of groups.keys())zb.set(PAZ[E],(zb.get(PAZ[E])||0)+1);
  for(let[E,A]of groups){/* 互相交戰的兩方同時進攻同一省:不能算成同一隊。留下和這一省控制者交戰的一方(都交戰時留師數多的),另一方的命令取消 */if(A.some(a=>atWar(a.tag,A[0].tag))){const pc=S.prov[E].c,side=t=>A.filter(a=>a.tag===t||!atWar(a.tag,t)).length,T=[...new Set(A.map(a=>a.tag))].sort((x,y)=>(atWar(y,pc)?1:0)-(atWar(x,pc)?1:0)||side(y)-side(x))[0];for(const a of A)if(atWar(a.tag,T)){a.att=null;a.path=[]}A=A.filter(a=>!atWar(a.tag,T));groups.set(E,A)}
    let D=(S.at[E]||[]).filter(d=>!d.sea&&A.some(a=>atWar(a.tag,d.tag)));
    if(!D.length){for(const a of A){a.att=null;if(a.path[0]!==E){a.path=[E];mvNote(a,'bt')}}continue}
    const at=A[0].tag,dt=D[0].tag;
    // 戰鬥寬度:地形決定每場戰鬥能投入的師團數,多方向進攻可增加寬度
    const wd=WIDTH[PT[E]]||8;const dirs=new Set(A.map(a=>a.p)).size;
    const fl=S.prov[E].fort||0;const wA=Math.max(1,Math.round(wd*flankMult(at,dirs,E)*(1-FORT_W*fl))),wD=wd;
    const fit=(arr,cap)=>{const r=[];let used=0;for(const x of arr){const w=UT(x[0]).w;if(r.length&&used+w>cap)continue;r.push(x);used+=w}return r};
    const pa=fit(A.map(a=>[a,unitPow(a,E,true)]).sort((x,y)=>y[1]-x[1]),wA*13);armMass(pa);const pd=fit(D.map(d=>[d,unitPow(d,E,false)]).sort((x,y)=>y[1]-x[1]),wD*13);
    const apA=pa.reduce((s,x)=>s+UT(x[0]).ap,0)/Math.max(1,pa.length),apD=pd.reduce((s,x)=>s+UT(x[0]).ap,0)/Math.max(1,pd.length);
    A=pa.map(x=>x[0]);const Dall=D;D=pd.map(x=>x[0]);
    /* 砲兵持續轟擊:投入戰鬥的攻方師平均每師幾個砲兵營,每天削掉守軍的塹壕(省內所有守軍) */let bomb=0;if(bombOn()){let an=0;for(const a of A)an+=(UT(a).art||0)*(ayOn()&&window.CAPT!=='ayfree'?ayG(a):1);bomb=Math.min(BOMB_MAX,BOMB_K*an/Math.max(1,A.length));/* 要塞減少砲兵對塹壕的破壞:每級 −25%(CAPT=oldfb 回到舊版) */if(window.CAPT!=='oldfb')bomb*=Math.max(0,1-.25*fl)}
    let ap=0,dp=0;for(const x of pa)ap+=x[1];for(const x of pd)dp+=x[1];
    const nbz=zb.get(PAZ[E])||1;ap*=zoneMod(at,E,nbz);dp*=zoneMod(dt,E,nbz);
    const r=ap/Math.max(.1,dp);
    btTrack({E,usA:groups.get(E),dsA:Dall,r,at,dt,dirs,wA,wD,bomb,nA:A.length,nAall:groups.get(E).length,nD:D.length,nDall:Dall.length,zA:zoneMod(at,E,nbz),zD:zoneMod(dt,E,nbz)},A,D);
    if(typeof crDay==='function')crDay({E,at,dt,wA},groups.get(E),pa,pd,apA,nbz,fl);/* 只記錄坦克和空軍的功勞,不影響結算 */
    const s0=new Map();for(const x of pa)s0.set(x[0],x[0].str);for(const x of pd)s0.set(x[0],x[0].str);
    let dpF=1;if(depthOn()){let rw=0;for(const u of groups.get(E))if(!A.includes(u)&&u.org>.3)rw+=UT(u).w;dpF=depthF(rw,wA*13,E)}/* 縱深壓力 */
    for(const d of D){const k=dpF*(.8+rh('bd',S.day,E,d.id)*.4)*.055*Math.min(6,r)*(1-UT(d).hard*.4*(1-Math.min(1,apA/(UT(d).arml||6))));d.org=Math.max(0,d.org-Math.min(.3,k)*strOrg(d)*(navSup(d,E)?.75:1)*Math.max(.1,1-FORT_ORG*fl));d.str=Math.max(.05,d.str-Math.min(.06,k*.12))}
    for(const a of A){const k=p2GenLoss(a)*(.8+rh('ba',S.day,E,a.id)*.4)*.055*Math.min(6,1/r)*(1-UT(a).hard*.4*(1-Math.min(1,apD/(UT(a).arml||6))));a.org=Math.max(0,a.org-Math.min(.3,k)*strOrg(a)*(navSup(a,E)?.75:1)*(S.exp?Math.max(.2,1+(mods(N_(a.tag)).atkOrgLoss||0)):1)/* 縱深梯次進攻 */);a.str=Math.max(.05,a.str-Math.min(.06,k*.12))}
    const coA=casOrg(at,E,nbz),coD=casOrg(dt,E,nbz);if(coA)for(const d of D)d.org=Math.max(0,d.org-coA*strOrg(d));if(coD)for(const a of A)a.org=Math.max(0,a.org-coD*strOrg(a));/* 近接支援打組織度 */
    ctbBattle(E,pa,pd,s0);/* 戰爭貢獻 */
    // 預備隊也承受部分壓力(避免無限堆疊)
    if(Dall.length>D.length){const k=dpF*rsvK()*.055*Math.min(6,r)*Math.max(.1,1-FORT_ORG*fl);for(const d of Dall)if(!D.includes(d))d.org=Math.max(0,d.org-Math.min(.15,k)*strOrg(d))}
    S.battles.push({E,from:A.map(a=>a.p),r,at,dt,ap,dp,nA:A.length,nAall:groups.get(E).length,nD:D.length,nDall:Dall.length,us:A,ds:D,wA,wD,dirs,zA:zoneMod(at,E,nbz),zD:zoneMod(dt,E,nbz),coA,coD,bomb});if(bomb)for(const d of Dall)d.entr=Math.max(0,d.entr-bomb);genXP(A);genXP(D);
    // 正在被攻擊的防守部隊當天不恢復組織度(否則戰力比低於 1 時永遠不會崩潰)
    for(const d of Dall)d._bt=S.day;
    for(const d of Dall)if(d.org<=.03){const s=d.str;retreat(d,A[0].tag);rtRec(d,E);ctbHit(pa,d,d.dead?s:s-d.str,E)}
    // 測試版:守軍全部撤走時,打贏的部隊(組織度 30% 以上)直接跟進佔領,追擊消耗組織度 20%,不必再從原地走一趟(否則增援常常先到,打贏也拿不到地)
    if(S.exp&&!(S.at[E]||[]).some(d=>!d.sea&&A.some(a=>atWar(a.tag,d.tag))))advanceInto(E,groups.get(E));
    rtSay(E);
    /* 長途移動途中經過敵軍省份、戰力比低於 0.35(和攻勢受挫停止同一門檻):不硬打,取消移動並通知玩家 */
    if(r<.35){const cx={};for(const a of A)if(a.path.length>1&&a.path[a.path.length-1]!==E){if(a.tag===S.player){const dst=a.path[a.path.length-1];cx[dst]=(cx[dst]||0)+1}a.att=null;a.path=[]}
      for(const dst in cx)log(dtl(`前往${pname(+dst)}的 ${cx[dst]} 個師停下了:途中的${pname(E)}有敵軍 ${Dall.length} 師,硬打沒有勝算。`,`勝算只有 ${r.toFixed(2)},低於 0.35 就不硬打,移動已取消。`),'warn')}
    {const blk={};for(const a of A)if(a.org<.08){if(a.tag===S.player&&a.path.length>1){const dst=a.path[a.path.length-1];blk[dst]=(blk[dst]||0)+1}a.att=null;a.path=[]}
      // 長途移動途中被敵軍擋下、進攻失敗:告訴玩家命令沒有完成(待辦清單可以點擊定位到擋路的省份)
      for(const dst in blk){const n=blk[dst];log(`前往${pname(+dst)}的命令受阻:${pname(E)}由敵軍控制,途中進攻失敗,${n} 個師組織度耗盡、移動已取消。`,'warn');
        S.blk=(S.blk||[]).filter(b=>S.day-b.d<=20&&b.E!==E);S.blk.push({d:S.day,E,dst:+dst,n})}}}
  btFinish()}
// 一個師一天只撤退一次(撤退進另一個正在交戰的省份時,不會在同一回合又被逼著撤回來)
// 被包圍(斷了補給)的部隊 5 天內又要撤退,視為無路可退而被殲滅(避免在相鄰的被圍省份之間來回撤退、永遠不被消滅)
// 測試版:突圍。被包圍、沒有退路時,若兩格內有己方或盟軍的省份,可以嘗試穿過中間的敵方省份突圍。
// 中間的敵軍兵力越多(相對於口袋裡的己方兵力)越難;成功時兵力 −50%、組織度歸零,失敗則被殲滅
/* 這個省份也在包圍圈裡(和本土、盟國斷開或沒有補給)。所有國家相同;CAPT=oldbo 不檢查 */
function inPocket(tag,p){if(window.CAPT==='oldbo')return false;const s=S.sup&&S.sup[tag];return pktAge(tag,p)>=0||!!s&&!(s[p]>0)}
function breakout(d,by){if(mods(N_(d.tag)).holdFast)return false;/* 死守令:不突圍 */const own=(S.at[d.p]||[]).filter(u=>!u.sea&&u.tag===d.tag).reduce((s,u)=>s+u.str,0)||d.str;
  let best=null,bp=0;for(const q of NB[d.p]){if(q>=NL||!atWar(d.tag,S.prov[q].c))continue;
    const r=NB[q].find(x=>x<NL&&x!==d.p&&friendly(d.tag,x)&&!hostileAt(d.tag,x)&&!inPocket(d.tag,x)/* 目的地自己也被包圍的不算出路(原本兩個被圍的省份會互相突圍) */);if(r==null)continue;
    const en=(S.at[q]||[]).filter(u=>!u.sea&&atWar(d.tag,u.tag)).reduce((s,u)=>s+u.str,0);const pr=Math.max(0,.8-.25*en/Math.max(.5,own));
    if(pr>bp){bp=pr;best=[q,r]}}
  if(!best||rh('bo',d.id,S.day)>=bp)return false;
  const r=best[1];const rf0=d.p;S.at[d.p]=(S.at[d.p]||[]).filter(x=>x!==d);d.p=r;(S.at[r]=S.at[r]||[]).push(d);d.path=[];d.att=null;d.entr=fortEntr(d.tag,r);d.org=0;d.str=Math.max(.05,d.str*.5);p2Retreated(d,rf0,'突圍');
  (N_(d.tag).stat.brk=(N_(d.tag).stat.brk||0)+1);if(d.tag===S.player||by===S.player){/* 戰報:同一天、同一條路線合併成一則,寫出中間省份有多少部隊攔截 */const X=S.brkQ=S.brkQ||{},k=[rf0,best[0],r,d.tag].join(':');const g=(S.at[best[0]]||[]).filter(u=>!u.sea&&atWar(d.tag,u.tag)).length;const q=X[k]=X[k]||{f:rf0,m:best[0],r,t:d.tag,n:0,g};q.n++}return true}
/* 打下的省份歸這一仗出力最多的國家(實際接戰的師 × 天數;一樣多時歸先進城的),所有國家相同(0.47;CAPT=oldcap 恢復成先進城的)。回傳 {t 歸屬, w 各國出力} */
function capShare(E,first){const none={t:first,w:null};if(!S.exp||window.CAPT==='oldcap')return none;const bt=BT.get(E),old=S.prov[E].c;if(!bt||!bt.w||!(bt.at===first||allied(first,bt.at)||(bt.cur&&allied(first,bt.cur))))return none;
  let t=first,v=bt.w[first]||0;for(const x in bt.w)if(x!==first&&bt.w[x]>v+1e-6&&alive(x)&&allied(x,first)&&atWar(x,old)){v=bt.w[x];t=x}return {t,w:bt.w}}
function capShareTxt(w){const s=Object.values(w).reduce((a,b)=>a+b,0)||1;return Object.keys(w).filter(x=>w[x]/s>=.05).sort((a,b)=>w[b]-w[a]).slice(0,4).map(x=>`${nm(x)} ${Math.round(w[x]/s*100)}%`).join('、')}
function advanceInto(E,us){let cap=false;
  if(us.some(u=>u.tag===S.player&&!u.dead)&&atWar(S.player,S.prov[E].c)){const ew=enterWhy(S.player,E);if(ew)log(`${ew}我軍打贏了,但停在城外。`,'warn')}
  for(const u of us){if(u.dead||u.sea||u.p===E||u.org<.3||!NB[u.p].includes(E)||!canEnter(u.tag,E)||noSupBlock(u,E))continue;/* 斷補給不推進 */
    S.at[u.p]=(S.at[u.p]||[]).filter(x=>x!==u);u.p=E;(S.at[E]=S.at[E]||[]).push(u);u.att=null;u.prog=0;u.entr=fortEntr(u.tag,E);u.org=Math.max(0,u.org-.2);if(u.path[0]===E)u.path.shift();else u.path=[];
    const c0=S.prov[E].c,sh=capShare(E,u.tag);capture(E,sh.t);if(S.prov[E].c!==c0){cap=true;p2Captured(u,E);if(S.player&&sh.w&&sh.w[S.player]&&S.prov[E].c===sh.t&&Object.keys(sh.w).length>1&&(sh.t===S.player)!==(u.tag===S.player))log(`${pname(E)}由這一仗出力最多的${nm(sh.t)}接管(按接戰的師和天數算:${capShareTxt(sh.w)};${nm(u.tag)}的部隊先進城)。`,sh.t===S.player?'good':'')}}
  return cap}
function retreat(d,by){if(d.rtd===S.day)return;const again=d.rtd!=null&&S.day-d.rtd<5;d.rtd=S.day;const dm=S.exp?mods(N_(d.tag)):{};
  // 國策「死守令」:第一次被擊退時原地死守(兵力 −15%、組織度剩 10%),5 天內再被擊退才撤退(斷補給就被殲滅)
  if(dm.holdFast&&!again&&!d.sea){d.str=Math.max(.05,d.str*.85);d.org=Math.min(d.org,.1);d.att=null;d.path=[];return}
  // 5 天內第二次撤退:斷了補給就殲滅;有補給也不能撤進正在被攻擊的省份(避免在兩個被圍的省份之間來回撤退)
  let atk=null;if(again){atk=new Set();for(const u of S.units)if(u.att!=null&&atWar(d.tag,u.tag))atk.add(u.att)}
  /* 斷補給時被擊退:只能退到有補給的省份(口袋裡的省份不算退路);四周都沒有就被殲滅(先試突圍、海上撤退)。CAPT=oldoos 恢復成只看 5 天內第二次 */const oos=!inSupply(d),oSup=S.exp&&oos&&window.CAPT!=='oldoos'&&S.sup&&S.sup[d.tag];
  const opts=again&&oos?[]:NB[d.p].filter(q=>friendly(d.tag,q)&&!hostileAt(d.tag,q)&&S.prov[q].c!==undefined&&!(atk&&atk.has(q))&&!(oSup&&!(oSup[q]>0)));
  // 撤往遠離敵軍、有補給的省份;條件相近時選部隊較少的(避免全部擠進同一省被一次包圍);測試版另避開死巷
  if(opts.length){const sup=S.sup&&S.sup[d.tag];const sc=q=>{let h=0;for(const x of NB[q])if(x<NL&&atWar(d.tag,S.prov[x].c))h++;let v=h*3+(sup&&!sup[q]?5:0)+(S.at[q]||[]).length*.1;
      /* 測試版:不撤進死巷(半島、只剩一條路的省份),條件相近時往首都方向撤 */if(S.exp&&!(typeof window!=='undefined'&&window.CAPT==='oldret')){let ex=0;for(const x of NB[q])if(x<NL&&x!==d.p&&friendly(d.tag,x)&&!hostileAt(d.tag,x))ex++;v+=ex===0?8:ex===1?4:0;const C=N_(d.tag)&&N_(d.tag).capital;if(C!=null&&C>=0)v+=(km(q,C)-km(d.p,C))/1000;
        /* 口袋:往後看 3 步(只走我方、沒有敵軍、有補給的省份),走不到「旁邊沒有敵方省份」的後方,而且能走到的省份不超過 2 個,視為死路 +12(比旁邊有 3 個敵方省份還重)。CAPT='oldpocket' 關閉 */
        if(window.CAPT!=='oldpocket'){const ok=x=>x<NL&&x!==d.p&&friendly(d.tag,x)&&!hostileAt(d.tag,x)&&(!sup||sup[x]>0);const safe=x=>!NB[x].some(y=>y<NL&&atWar(d.tag,S.prov[y].c));
          const seen=new Set([q]);let fr=[q],safeHit=safe(q);for(let k=0;k<3&&!safeHit&&fr.length;k++){const nx=[];for(const x of fr)for(const y of NB[x])if(!seen.has(y)&&ok(y)){seen.add(y);nx.push(y);if(safe(y))safeHit=true}fr=nx}
          if(!safeHit&&seen.size<=2)v+=12}}
      return v};
    opts.sort((a,b)=>sc(a)-sc(b));const q=opts[0];
    // 測試版:撤退的代價(丟裝備、掉隊)。只算在撤退的這個師身上,按目前兵力比例扣
    if(S.exp){const enemyAdj=x=>NB[x].some(y=>y<NL&&atWar(d.tag,S.prov[y].c));let l=.08;if(opts.every(enemyAdj))l+=.07;if(again)l+=.1;if(dm.retreatEase)l*=.5;d.str=Math.max(.05,d.str*(1-l))}
    const rf0=d.p;S.at[d.p]=(S.at[d.p]||[]).filter(x=>x!==d);d.p=q;(S.at[q]=S.at[q]||[]).push(d);d.path=[];d.att=null;d.entr=fortEntr(d.tag,q);d.org=dm.retreatEase?.25:0;p2Retreated(d,rf0,undefined,by);
    /* 玩家的師團在沒有補給時被擊退:5 天內再被擊退就沒有退路(會被殲滅),先提醒 */if(d.tag===S.player&&!again&&!inSupply(d)){const W=S.rtwQ=S.rtwQ||{};W[q]=(W[q]||0)+1}}
  else if(p2Dunkirk(d)){}
  else if(S.exp&&breakout(d,by)){}
  else if(seaEvac(d)){}
  else{d.dead=true;if(d.vol)volLost(d);if(typeof hmLoss==='function')hmLoss(d);if(typeof farLoss==='function')farLoss(d,by);if(typeof bondLoss==='function')bondLoss(d);p2UnitDead(d);{const X=S.deadAt=S.deadAt||{};X[d.id]={p:d.p,d:S.day};for(const k in X)if(S.day-X[k].d>90)delete X[k]}/* 戰報用:記下在哪裡被殲滅 */S.units=S.units.filter(x=>x!==d);S.at[d.p]=(S.at[d.p]||[]).filter(x=>x!==d);N_(d.tag).stat.lostDiv++;{const DN=N_(d.tag);DN.stat.mpLoss=(DN.stat.mpLoss||0)+UT(d).mp*d.str/* 統計:被消滅時剩下的兵力 */}if(N_(by))N_(by).stat.killDiv++;/* 協助殲滅(只是統計):被殲滅時,部隊就在隔壁圍著的其他交戰國 */{const h=new Set();for(const q of NB[d.p])if(q<NL)for(const v of S.at[q]||[])if(!v.sea&&v.tag!==by&&atWar(v.tag,d.tag))h.add(v.tag);for(const t of h)N_(t).stat.asKill=(N_(t).stat.asKill||0)+1}
    if(d.tag===S.player||by===S.player){S.annQ=S.annQ||{};const k=(d.tag===S.player?'L':'K')+d.p+':'+d.tag;const q=S.annQ[k]=S.annQ[k]||{p:d.p,tag:d.tag,mine:d.tag===S.player,n:{}};if(by===S.player&&q.cr==null&&typeof p2Credit==='function')q.cr=p2Credit(by,d.p);if(by===S.player&&typeof p2Rec==='function')p2Rec(by,d.p,'k');const nn=d.tag===S.player?UT(d).n:TPL[d.type].n;q.n[nn]=(q.n[nn]||0)+1}}}
// 同一天、同一省的殲滅合併成一則戰報(列出師種與數量),避免洗版
function flushAnnih(){if(S.brkQ){for(const q of Object.values(S.brkQ)){const me=q.t===S.player,N=q.n>1?q.n+' 個師':'一個師';
    log(`${me?'我軍':nm(q.t)}的${/^\d/.test(N)?' ':''}${N}從${pname(q.f)}突圍,穿過${pname(q.m)}退到${pname(q.r)}(兵力折損一半)。${me?'':q.g?`${pname(q.m)}${q.g<=3?'只':''}有 ${q.g} 個師,沒能攔住。`:`${pname(q.m)}沒有部隊攔截。`}`,me?'warn':'','mil')}S.brkQ=null}
  if(S.sevQ){for(const[p,n]of Object.entries(S.sevQ))logLoss(`${n>1?n+' 個師':'一個師'}在${pname(+p)}被包圍,由艦隊從海上撤回本國(重裝備丟失,兵力剩一半)。`,'warn');S.sevQ=null}if(S.sevE){for(const[k,n]of Object.entries(S.sevE)){const[p,t]=k.split(':');log(`${nm(t)}的${n>1?' '+n+' 個師':'一個師'}在${pname(+p)}被擊退、無路可退,由艦隊從海上撤走(兵力剩一半左右)。`,'','mil')}S.sevE=null}if(S.rtwQ){for(const[p,n]of Object.entries(S.rtwQ))logLoss(`${n>1?n+' 個師':'一個師'}在沒有補給的情況下被擊退到${pname(+p)}。斷補給時再被擊退,只能退到有補給的相鄰省份,沒有就會被殲滅(5 天內第二次被擊退則一律沒有退路):可以趁現在撤往有補給的地方,或打通補給線。`,'warn');S.rtwQ=null}
  if(!S.annQ)return;for(const q of Object.values(S.annQ)){const tot=Object.values(q.n).reduce((a,b)=>a+b,0);const det=Object.entries(q.n).map(([k,v])=>v>1?`${k} ×${v}`:k).join('、');
    if(q.mine)logLoss(tot===1?`一個${det}在${pname(q.p)}被包圍殲滅!`:`${tot} 個師在${pname(q.p)}被包圍殲滅!(${det})`,'bad');
    else log(tot===1?`${q.cr||'我軍'}在${pname(q.p)}殲滅了${nm(q.tag)}的一個${det}。`:`${q.cr||'我軍'}在${pname(q.p)}殲滅了${nm(q.tag)}的 ${tot} 個師(${det})。`,'good')}S.annQ=null}
// 登陸的攻守戰力(抵達時結算和下令時預估共用):登陸戰力要超過守軍防禦的 0.8 倍才能成功
function invPow(tag,us,dst,D){D=D||hostileUnits(tag,dst);let ap=0;for(const u of us)ap+=unitPow(u,dst,true)*(has(N_(tag),'lnd1')?(mods(N_(tag)).lnd2?.9:.75):.5)*(S.exp?p2Amph(u):1);ap*=(1+(mods(N_(tag)).invAtk||0))*(S.prov[dst].wall&&S.prov[dst].wall===S.prov[dst].c?.8:1);/* 國策:登陸攻擊加成;大西洋壁壘 −20% */let dp=0;for(const d of D)dp+=unitPow(d,dst,false)*(S.exp?1+(mods(N_(d.tag)).invDef||0):1);/* 絕對國防圈:防守登陸 */return{ap,dp,nD:D.length}}
function seaMoves(){embClean();embarkTick();const arr=[];const once=new Set();const lg=(k,t,c)=>{if(once.has(k))return;once.add(k);if(c==='bad')logLoss(t);else log(t,c)};
  if(S._emb){for(const k in S._emb){const[a,b]=k.split('>').map(Number);const e=S._emb[k];const rt=e.rt||[],by={};for(const f of S.fleets)if(rt.includes(f.z)&&(f.tag===S.player||allied(S.player,f.tag))){const n=SHIP_KEYS.reduce((t,k)=>t+(f.ships[k]||0),0);if(n){const z=SEA(f.z);const key=z?z.name:'?';by[key]=(by[key]||0)+n}}
      const es=Object.keys(by).map(z=>`${z} ${by[z]} 艘`).join('、');
      log(`${e.n} 個師從${pname(a)}登船,經海路前往${pname(b)}(約 ${e.d} 天)。航線:${rt.map(z=>SEA(z).name).join(' → ')};${es?`目前有我方與盟軍艦艇的海域:${es}`:'目前都沒有我方艦隊'};${routeWorstTxt(S.player,rt)}。抵達時依航線各海域「當時」的敵我艦隊計算損失,途中把艦隊調走就沒有護航。`,'','mil')}delete S._emb}for(const u of S.units){if(!u.sea)continue;u.sea.days--;if(u.sea.days>0)continue;
  const cf=Math.max(0,1+(mods(N_(u.tag)).convoy||0));
  if(convoyOld()){if(u.sea.danger){u.str*=1-.25*cf;if(u.tag===S.player)lg('hit'+u.sea.dst,'運輸船隊在途中遭到敵方艦隊攻擊,部隊受損。','bad')}arr.push(u);continue}
  // 抵達時依航線上「現在」的敵我比結算:損失見 seaHit;三倍以上、戰力到 30 的敵艦會逼登陸船團折返(損失照算、組織度歸零)
  const r=u.sea.para?0:routeThreat(u.tag,u.sea.route);
  if(r>0){const ls=routeLoss(u.tag,u.sea.route);u.str=Math.max(.05,u.str*(1-ls));
    if(r>=3&&u.sea.inv&&routeBack(u.tag,u.sea.route)&&friendly(u.tag,u.p)){const dst=u.sea.dst,rt=u.sea.route||[];u.sea=null;u.org=0;if(u.tag===S.player&&!once.has('tb'+dst)&&typeof window!=='undefined'&&window.autoPauseHit)window.autoPauseHit('navb',`前往${pname(dst)}的登陸船團被敵艦隊攔截,被迫折返`);if(u.tag===S.player)lg('tb'+dst,`前往${pname(dst)}的登陸船團在${convoyHitTxt(rt,r)[0]}被優勢敵艦隊攔截(${convoyHitTxt(rt,r)[1]}),損失 ${Math.round(ls*100)}% 兵力後被迫折返。`,'bad');
      else if(atWar(S.player,u.tag)&&S.player&&(S.prov[dst].c===S.player||allied(S.player,S.prov[dst].c))){const fs=[...new Set(S.fleets.filter(f=>rt.includes(f.z)&&(f.tag===S.player||allied(S.player,f.tag))).map(f=>f.tag))];const by=fs.includes(S.player)?'我方艦隊':fs.length?`${fs.map(nm).join('、')}的艦隊`:'我方陣營的艦隊';lg('ic'+u.tag+dst,`${by}攔截了${nm(u.tag)}前往${pname(dst)}的登陸船團,敵軍被迫折返。`,'good')}continue}
    if(u.tag===S.player)lg('hit'+u.sea.dst+':'+u.sea.from,`前往${pname(u.sea.dst)}的運輸船隊在${convoyHitTxt(u.sea.route,r)[0]}遭到敵方艦隊攻擊(${convoyHitTxt(u.sea.route,r)[1]}),損失 ${Math.round(ls*100)}% 兵力。`,'bad')}
  arr.push(u)}
  // 同一天抵達同一省份的同一國部隊一起登陸(合計攻擊力),不再一個師一個師分別判定
  const thenQ=[];const grp=new Map();for(const u of arr){const k=u.tag+'|'+u.sea.dst;if(!grp.has(k))grp.set(k,[]);grp.get(k).push(u)}
  for(const us of grp.values()){const u0=us[0],dst=u0.sea.dst,tag=u0.tag;const inv=us.some(u=>u.sea.inv),para=us.some(u=>u.sea.para),keep=us.every(u=>u.sea.keepOrg);const from0=u0.sea.from;for(const u of us){if(u.sea.then!=null)thenQ.push([u,u.sea.then]);u.sea=null}
    /* 一般海運(不是登陸、空降)抵達時,目的地已被敵方控制或有敵軍:不自動登陸作戰,改在附近最近的我方港口上岸,沒有就回出發港(CAPT=oldsea 回到舊版) */
    if(!inv&&!para&&window.CAPT!=='oldsea'&&(!friendly(tag,dst)||hostileUnits(tag,dst).length)){const ok=q=>q<NL&&P[q].s&&P[q].s.length&&friendly(tag,q)&&!hostileUnits(tag,q).length;
      const zs=new Set(P[dst].s);let alt=-1,bd=1e9;for(let q=0;q<NL;q++){if(q===dst||!ok(q)||!P[q].s.some(z=>zs.has(z)))continue;const d=Math.hypot(P[q].x-P[dst].x,P[q].y-P[dst].y);if(d<bd){bd=d;alt=q}}
      if(alt<0&&from0!=null&&ok(from0))alt=from0;const en=hostileUnits(tag,dst).length;
      if(alt>=0){for(const u of us)u.p=alt;if(tag===S.player){const m=`${us.length} 個師前往${pname(dst)}的海運抵達時,目的地已${en?`有敵軍 ${en} 師`:'被敵方佔領'}。一般海運不會自動登陸作戰,改在${alt===from0?'出發港':''}${pname(alt)}上岸。要搶回${pname(dst)}請另外下令登陸或進攻。`;log(m,'warn','mil');if(typeof window!=='undefined'&&window.autoPauseHit)window.autoPauseHit('ord',m,false,alt)}continue}}
    if(!canEnter(tag,dst)){const ew=enterWhy(tag,dst),h=invHome(us,dst);if(ew&&tag===S.player)log(`${ew}登陸部隊已撤回。${h||''}`,'warn');continue}
    const D=hostileUnits(tag,dst);
    if(D.length){const{ap,dp}=invPow(tag,us,dst,D);
      const po=para&&(mods(N_(tag)).paraOrg||0)?.5:1;/* 國策:空降時組織度損失減半 */
      if(ap>dp*.8){for(const d of D)retreat(d,tag);for(const u of us){u.p=dst;if(!keep)u.org*=1-.5*po}_seaCap={p:dst,tag,n:us.length,m:D.length,para:!!para,d:S.day};capture(dst,tag);if(inv&&!para)bhMark(tag,dst);if(tag===S.player){log(`${para?'空降':'登陸'}${pname(dst)}成功!`,'good');if(typeof chronLand==='function')chronLand(dst,us.length,para)}}
      else{for(const u of us){u.str*=.5;u.org=0}const hm=invHome(us,dst);/* 守方是玩家:登陸被擊退也要通知,不然只看得到對方出發的訊息,地圖上卻沒有敵軍 */if(tag!==S.player&&S.player&&(S.prov[dst].c===S.player||D.some(d=>d.tag===S.player)))log(`${nm(tag)}軍 ${us.length} 個師在${pname(dst)}${para?'空降':'登陸'},被守軍擊退:${para?'空降':'登陸'}戰力 ${Math.round(ap)},守軍 ${D.length} 個師的防禦 ${Math.round(dp)}。對方兵力減半,撤回出發地。`,'good','mil');if(tag===S.player&&typeof window!=='undefined'&&window.autoPauseHit)window.autoPauseHit('navb',`${para?'空降':'登陸'}${pname(dst)}失敗,部隊撤回`,false,dst);if(tag===S.player)log(`${para?'空降':'登陸'}${pname(dst)}失敗,部隊撤回:${us.length} 個師的${para?'空降':'登陸'}戰力 ${Math.round(ap)}(${para?'空降':'登陸'}時攻擊力只算${has(N_(tag),'lnd1')?' 75%':'一半'}),守軍 ${D.length} 個師的防禦 ${Math.round(dp)};要超過守軍的 0.8 倍才能成功。部隊兵力減半、組織度歸零。${hm}`,'bad')}}
    else{const lo=landOrg(tag,para),sk=siegeK(tag,dst);for(const u of us){u.org*=sk;u.p=dst;if(inv&&!keep)u.org*=1-lo}_seaCap={p:dst,tag,n:us.length,m:D.length,para:!!para,d:S.day};capture(dst,tag);if(inv&&!para)bhMark(tag,dst);if(inv&&tag===S.player)log(`部隊${para?'空降':'登陸'}${pname(dst)}${S.prov[dst].c===tag?',佔領了這個省份':''}。`,'good');else if(tag===S.player&&!para)log(`${us.length} 個師經海路抵達${pname(dst)},已經上岸。`,'good','mil')}}
  /* 內陸目的地:海運到最近的港口後,上岸接著走陸路(只走我方控制區) */
  for(const[u,t]of thenQ){if(u.sea||u.p===t||!friendly(u.tag,u.p))continue;const pt=friendly(u.tag,t)?findPath(u.tag,u.p,t,u.type,true):null;if(pt&&pt.length){u.path=pt;u.rd=null;u.att=null;u.prog=0;mvNote(u,'pl','上岸後走陸路')}else if(u.tag===S.player)lg('thn'+t,`部隊在${pname(u.p)}上岸,但現在沒有完全在我方控制區內、通往${pname(t)}的陸路,留在港口待命。`,'warn')}}
// 補給:距離補給中心 10 格內有補給。S.sup[tag][i] = 距離 + 1(0 = 斷補給)
// 測試版:佔領的城市要逐步修復才成為補給中心(見 hubStart);有艦隊的國家,沿海省份可經海路補給(起算距離 3);離補給中心越遠戰力越低(見 supMult)
const SUP_HUB_DAYS=90;/* 舊規則,保留給 CAPT='oldhub' 對照 */
// 補給中心的修復:收復自己(或盟友)的城市 30 天恢復;佔領外國城市 90 天後才開始運作,起算距離 4 格,之後約每 67 天近 1 格,360 天完全修好(改軌、修橋;2026/12 由 60/45/240 放慢,日軍與中國一旦突破都停不下來)
const HUB_OLD=typeof window!=='undefined'&&window.CAPT==='oldhub2';/* CAPT='oldhub2' 恢復 60/240/45 天 */const HUB_OWN=30,HUB_FOR0=HUB_OLD?60:90,HUB_FOR1=HUB_OLD?240:360,HUB_STEP=HUB_OLD?45:67.5;
// 回傳這個城市當補給中心時的起算距離;-1 = 還不能當補給中心
function hubStart(q,idx){if(!S.exp||q.capD==null)return 0;const age=S.day-q.capD;
  if(typeof window!=='undefined'&&window.CAPT==='oldhub')return(q.o===q.c||allied(q.c,q.o)||age>=SUP_HUB_DAYS)?0:-1;
  const C=N_(q.c),m=C?mods(C):{},i=idx!=null?idx:S.prov.indexOf(q),core=i>=0?P[i].tag:null,own=(q.o===q.c||allied(q.c,q.o))&&(typeof window!=='undefined'&&window.CAPT==='oldown'||!core||core===q.c||allied(q.c,core)||CHN_SET.has(core)&&CHN_SET.has(q.c));/* 「自己的城市」看原本屬於誰(核心):和會割讓來的外國城市仍照佔領外國城市的速度修復 */
  /* 國策:補給中心開始運作的時間縮短。hubFast 全域(鐵道兵);hubOwn 只限收復本國或盟國城市(搶修隊);hubChi 只限中國境內(大陸鐵道網);hubPort 只限沿海城市(海蜂) */
  let cut=(m.hubFast||0)+(own?(m.hubOwn||0):0)+(!own&&core&&CHINA_AIR.has(core)?(m.hubChi||0):0)+(i>=0&&P[i].s&&P[i].s.length?(m.hubPort||0):0);const hf=1-Math.min(.9,cut);
  if(own)return age>=HUB_OWN*hf?0:-1;
  /* 完全修好的時間縮短:hubFull 全域(鐵道兵);hubFullSov 只限蘇聯領土(軌距改造) */const full=HUB_FOR1*(1-Math.min(.8,(m.hubFull||0)+(core==='SOV'?(m.hubFullSov||0):0)));
  if(age<HUB_FOR0*hf)return -1;if(age>=full)return 0;return Math.max(1,Math.ceil((full-age)/HUB_STEP))}
// 測試版:補給距離依地形計算,進入沙漠省份算 3 格、山地 4 格(大軍在荒漠高原走不遠;所有國家一樣)
const SUP_COST={desert:3,mountain:4};/* CAPT=oldmt:山地 2 格 */
/* 口袋補給期限(0.48.4,所有國家相同;CAPT=oldpkt 恢復成沒有期限):和本國、盟國首都所在的地區斷開,而且沒有海上航線連過來的地區。
   被圍前 PKT_HALF 天照常補給,之後組織恢復與補充兵力減半,滿 PKT_END 天斷補給。打通陸路或海路就重新計算。
   原本離本土 6 省內的口袋可以一直靠自己的城市補給。S.pkt[國家][省份] = 被圍的第一天 */
const PKT_HALF=30,PKT_END=60;function pktOn(){return S.exp&&window.CAPT!=='oldpkt'}
function pktAge(tag,p){const t=pktOn()&&S.pkt?S.pkt[tag]:null,d=t?t[p]:null;return d==null?-1:S.day-d}
function pktF(u){return !u.sea&&pktAge(u.tag,u.p)>=PKT_HALF?.5:1}
function pktTxt(tag,p){const a=pktAge(tag,p);return a<0?'':`被包圍第 ${a+1} 天:${a<PKT_HALF?`第 ${PKT_HALF+1} 天起恢復減半,第 ${PKT_END+1} 天起斷補給`:a<PKT_END?`組織恢復與補充減半,第 ${PKT_END+1} 天起斷補給`:'口袋裡的存糧用完,已斷補給'}`}
// 測試版:海外補給要看制海權。己方與盟軍控制的陸地依陸路連通分成幾塊;含有我國或盟國首都的那塊照常補給。
// 其他(例如義屬東非、英國的非洲殖民地、登陸後的灘頭)只有在某個沿岸海域「敵方艦隊不比我方強」時,城市才能當補給中心;
// 被敵方艦隊封鎖時失去補給中心,部隊會斷補給。所有國家同一規則。回傳 null 代表不套用
function supRegions(tag){if(!S.exp||window.CAPT==='nosupsea'||window.CAPT==='noboth'||!N_(tag).war.length)return null;/* 沒有交戰就不會被封鎖 */
  const comp=new Int32Array(NL).fill(-1);const okC=[],capC=[];const scC=new Map();const safe=z=>{let v=scC.get(z);if(v==null){const c=seaControl(tag,z);v=!(c.en>c.mine);scC.set(z,v)}return v};
  const caps=new Set();for(const N of Object.values(S.nations)){if(!N.alive||!(N.tag===tag||allied(tag,N.tag)))continue;
      // 首都失守(而且沒有遷都)時,改用這個國家還控制的最大本國城市當補給的根據地,否則整個國家都會被當成海外領土
      if(N.capital!=null&&friendly(tag,N.capital))caps.add(N.capital);else{let b=-1;for(let i=0;i<NL;i++)if(S.prov[i].c===N.tag&&P[i].tag===N.tag&&(b<0||PV[i]>PV[b]))b=i;if(b>=0)caps.add(b)}}
  let k=0;for(let i=0;i<NL;i++){if(comp[i]>=0||!friendly(tag,i))continue;let ok=false,hc=false;const st=[i];comp[i]=k;
    while(st.length){const x=st.pop();if(caps.has(x))hc=true;if(!ok&&(caps.has(x)||P[x].s.length&&P[x].s.some(safe)))ok=true;for(const y of NB[x]){if(y>=NL||comp[y]>=0||!friendly(tag,y))continue;comp[y]=k;st.push(y)}}
    capC[k]=hc;okC[k++]=ok}
  const home6=capC.slice();
  // 離本土(含本國或盟國首都的那幾塊;靠制海權補給的海外領土不算)陸路 6 個省份以內的孤立領土,視為被包圍的口袋而不是海外領土:照舊由口袋裡的城市補給
  // (只有真正遠離本土的海外領土,例如義屬東非,才要靠制海權)
  {const dist=new Int8Array(NL).fill(-1);let q=[];for(let i=0;i<NL;i++)if(comp[i]>=0&&capC[comp[i]]){dist[i]=0;q.push(i)}
    for(let d=1;d<=6&&q.length;d++){const nq=[];for(const x of q)for(const y of NB[x]){if(y>=NL||dist[y]>=0)continue;dist[y]=d;nq.push(y);if(comp[y]>=0){home6[comp[y]]=true;if(!okC[comp[y]])okC[comp[y]]=true}}q=nq}}
  const pk=pktOn()?pktFind(tag,comp,k,okC,capC,home6):null;if(pk)for(const c in pk)if(S.day-pk[c]>=PKT_END)okC[c]=false;
  const r=new Uint8Array(NL);
  if(seaSupOn()){/* 海上補給航線(見 seaLane):登陸場與佔領的外國領土(不含本國或盟國原有的領土與殖民地)要有從己方港口連過來的航線才有補給;航線遠、被爭奪時補給較差 */
    const core=new Uint8Array(k);for(let i=0;i<NL;i++){const c=comp[i];if(c>=0&&!core[c]){const t=P[i].tag;if(t&&(t===tag||allied(tag,t)))core[c]=1}}
    const dep=new Uint8Array(k);for(let c=0;c<k;c++)if(!home6[c]&&!core[c]){dep[c]=1;okC[c]=false}
    const cache=new Map();const src=new Set();const addSrc=c=>{for(let i=0;i<NL;i++)if(comp[i]===c&&P[i].s.length)for(const z of P[i].s)src.add(z)};
    for(let c=0;c<k;c++)if(okC[c])addSrc(c);
    let lane=seaLane(tag,src,cache);const regLv=new Uint8Array(k);
    for(let it=0;it<4;it++){let grew=false;for(let c=0;c<k;c++){if(!dep[c]||okC[c])continue;let m=99;for(let i=0;i<NL;i++)if(comp[i]===c)for(const z of P[i].s){const v=lane.get(z);if(v!=null&&v<m)m=v}
        if(m<99){okC[c]=true;regLv[c]=m;addSrc(c);grew=true}}if(!grew)break;lane=seaLane(tag,src,cache)}
    r.src=src;r.lv=new Uint8Array(NL);r.sea=new Uint8Array(NL);
    for(let i=0;i<NL;i++){const c=comp[i];if(c<0||!okC[c])continue;if(dep[c])r.lv[i]=regLv[c];if(P[i].s.length){let m=99;for(const z of P[i].s){const v=lane.get(z);if(v!=null&&v<m)m=v}if(m<=10)r.sea[i]=m}}}
  for(let i=0;i<NL;i++)r[i]=comp[i]>=0&&okC[comp[i]]?1:0;if(pk){r.pkt={};for(let i=0;i<NL;i++)if(comp[i]>=0&&pk[comp[i]]!=null)r.pkt[i]=pk[comp[i]]}r.comp=comp;r.hc=capC;r.h6=home6;/* 只給說明文字用(seaFed) */return r}
/* 哪幾塊是口袋、從哪天開始(回傳 {塊: 第一天}):離本土 6 省內、不含首都,而且沿海沒有從別塊連過來的航線。兩個口袋合併時用比較晚的那天 */
function pktFind(tag,comp,k,okC,capC,home6){const cand=[];for(let c=0;c<k;c++)if(home6[c]&&!capC[c])cand.push(c);if(!cand.length)return{};
  const Q=new Set(cand),Z={},src=new Set();for(let i=0;i<NL;i++){const c=comp[i];if(c<0||!P[i].s.length)continue;if(Q.has(c)){Z[c]=Z[c]||new Set();for(const z of P[i].s)Z[c].add(z)}else if(okC[c])for(const z of P[i].s)src.add(z)}
  const cache=new Map();for(let grew=true;grew;){grew=false;const L=seaLane(tag,src,cache);for(const c of [...Q])if(Z[c]&&[...Z[c]].some(z=>L.has(z))){Q.delete(c);for(const z of Z[c])src.add(z);grew=true}}
  const old=S.pkt&&S.pkt[tag]||{},o={};for(const c of Q)o[c]=-1;for(let i=0;i<NL;i++){const c=comp[i];if(c>=0&&o[c]!=null&&old[i]!=null&&old[i]>o[c])o[c]=old[i]}for(const c in o)if(o[c]<0)o[c]=S.day;return o}
// 海上補給(所有國家相同;CAPT=oldseasup 恢復舊規則「世界上任何地方有一艘水面艦就有海上補給」):
// 航線從己方或盟國的港口出發,最多 3 個海域;第 1 個海域不打折,之後每多 1 個海域補給距離 +1 格。
// 沿途海域:敵方水面艦隊(旁邊海域算四成)不比我方強照常通過;比我方強算「爭奪中」,補給距離 +2 格;超過我方 2 倍就切斷。敵方戰力 30 以下不算。
// 該海域上空制空權 65% 以上時放寬一級(切斷變爭奪中、爭奪中變正常)
const SEA_R=3,SEA_MIN=30,SEA_AIR=.65;
function seaSupOn(){return S.exp&&!(typeof window!=='undefined'&&window.CAPT==='oldseasup')}
function seaZoneSt(tag,z,cache){let v=cache.get(z);if(v!=null)return v;const c=seaControl(tag,z);v=c.en<SEA_MIN||c.en<=c.mine?0:c.en>c.mine*2?2:1;
  if(v>0&&typeof SAZ!=='undefined'&&SAZ){const a=SAZ[z-NL];if(a!=null&&a>=0&&supAt(tag,a)>=SEA_AIR)v--}cache.set(z,v);return v}
function seaLane(tag,srcZ,cache){const best=new Map();let fr=[];for(const z of srcZ){const s=seaZoneSt(tag,z,cache);if(s===2)continue;const c=3+2*s;if(!(best.get(z)<=c)){best.set(z,c);fr.push([z,c])}}
  for(let d=1;d<=SEA_R&&fr.length;d++){const nf=[];for(const[z,c]of fr)for(const y of seaNb(z,tag)){const s=seaZoneSt(tag,y,cache);if(s===2)continue;const cc=c+(d>1?1:0)+2*s;if(best.get(y)<=cc)continue;best.set(y,cc);nf.push([y,cc])}fr=nf}
  return best}
function computeSupply(){S.sup={};S.supPen={};const RS=S.exp&&S.resist&&typeof occupiedForeign==='function'?S.resist:null;/* 游擊隊切斷補給的省份(見 resCut) */const RCUT=RS&&typeof resCut==='function'&&window.CAPT!=='nocut'?new Uint8Array(NL):null;if(RCUT)for(let i=0;i<NL;i++)if(resCut(i))RCUT[i]=1;S._rcut=RCUT?[...RCUT.keys()].filter(i=>RCUT[i]):[];for(const N of Object.values(S.nations)){if(!N.alive)continue;const tag=N.tag;
  const navy=S.exp&&S.fleets.some(f=>(f.tag===tag||f.tag===N.over||allied(tag,f.tag))&&(f.ships.bb+f.ships.cl+f.ships.dd+f.ships.cv)>0);/* 附屬國可以靠宗主國的海軍補給沿海省份(例如菲律賓的離島) */
  const d=new Int16Array(NL).fill(-1);const pen=new Uint8Array(NL),seen=new Uint8Array(NL);const lv=[[]];const hubOK=supRegions(tag);if(hubOK&&hubOK.pkt&&Object.keys(hubOK.pkt).length)(S.pkt=S.pkt||{})[tag]=hubOK.pkt;else if(S.pkt)delete S.pkt[tag];const CUT=RCUT;
  S.prov.forEach((q,i)=>{if(!(q.c===tag||withus(tag,q.c)))return;
    if(CUT&&CUT[i])return;let h0=(PV[i]>=3||i===N_(q.c)?.capital)&&(!hubOK||hubOK[i])?hubStart(q,i):-1;if(h0>=0&&hubOK&&hubOK.lv&&hubOK.lv[i])h0=Math.max(h0,hubOK.lv[i]);/* 靠海運的登陸場:城市補給中心也受航線距離與爭奪影響 */
    if(h0>=0){(lv[h0]=lv[h0]||[]).push(i);if(RS){seen[i]=1;if(RS[i]>=.6&&occupiedForeign(i))pen[i]=1}}
    if(hubOK&&hubOK.sea){const sl=hubOK.sea[i];if(sl&&(h0<0||h0>sl)&&friendly(tag,i)&&hubOK[i])(lv[sl]=lv[sl]||[]).push(i)}
    else if((h0<0||h0>3)&&navy&&P[i].s.length&&friendly(tag,i)&&(!hubOK||hubOK[i])){(lv[3]=lv[3]||[]).push(i)}});
  for(let k=0;k<=10;k++){const cur=lv[k]||[];for(const i of cur){if(d[i]>=0&&d[i]<k)continue;if(d[i]<0)d[i]=k;if(d[i]!==k)continue;
      for(const y of NB[i]){if(y>=NL||d[y]>=0||!friendly(tag,y)||CUT&&CUT[y])continue;const kk=k+(S.exp?(PT[y]==='mountain'&&window.CAPT==='oldmt'?2:SUP_COST[PT[y]]||1):1);(lv[kk]=lv[kk]||[]).push(y);
        /* 補給破壞:路線經過抵抗 ≥0.6 的佔領省份,戰力計算時多算 1 格(不影響是否有補給) */if(RS&&!seen[y]){seen[y]=1;pen[y]=Math.min(9,pen[i]+(RS[y]>=.6&&occupiedForeign(y)?1:0))}}}}
  const s=new Uint8Array(NL);for(let i=0;i<NL;i++)s[i]=d[i]>=0&&d[i]<=10?d[i]+1:0;
  S.sup[tag]=s;S.supPen[tag]=pen}}
// 測試版:補給距離的戰力修正。離補給中心 3 格內不受影響,之後每格 −6%,最低 ×0.6(斷補給另外計算);補給路線經過抵抗 ≥60% 的佔領省份,每省多算 1 格(S.supPen)
function supMult(u){if(!S.exp)return 1;const s=S.sup&&S.sup[u.tag];if(!s||!s[u.p])return 1;const pn=!mods(N_(u.tag)).noSupPen&&S.supPen&&S.supPen[u.tag];/* 鐵道修復 */const d=s[u.p]-1+(pn?pn[u.p]:0)-(mods(N_(u.tag)).supStep||0)-(mods(N_(u.tag)).supStepChi&&CHINA_AIR.has(P[u.p].tag)?mods(N_(u.tag)).supStepChi:0);/* 國策:補給距離少算 N 格(以戰養戰:只在中國境內) */return Math.max(mods(N_(u.tag)).supFloor||.6,1-.06*Math.max(0,d-3))}/* 野戰補給站 */
const RAID_T={asw1:.75,convoy:.75,de1:.9};/* 科技:受到的通商破壞剩幾成(生產頁的說明也用這個) */
function computeRaid(){for(const N of Object.values(S.nations)){if(!N.alive)continue;let ss=0;const zones=new Set();S.prov.forEach((q,i)=>{if(q.c===N.tag)for(const z of P[i].s)zones.add(z)});
  for(const f of S.fleets)if(zones.has(f.z)&&atWar(N.tag,f.tag)){const fm=mods(N_(f.tag));ss+=f.ships.ss*fm.sub*(1+(S.exp?fm.raidMul||0:0))*(N.ultra===f.tag?.9:1)}/* 國策「通商破壞」;英國「超級機密」 */
  let dd=0;for(const f of S.fleets)if(allied(N.tag,f.tag))dd+=f.ships.dd+f.ships.cl*.5;
  N.raid=Math.min(.25,ss/(dd*2+40)*.25)*(has(N,'asw1')?RAID_T.asw1:1)*(has(N,'convoy')?RAID_T.convoy:1)*(has(N,'de1')?RAID_T.de1:1)*(S.exp?1-Math.min(.9,mods(N).raidDef||0):1)}}/* 國策「護航船團」 */
const NAVS_CD=30;
function navalDay(){
  const mv=[];for(const f of S.fleets){if(!f.path.length)continue;
    /* 航行途中海峽或運河被封鎖:改走別的航線,沒有就停在原地 */if(S.exp&&window.CAPT!=='oldcanal'&&f.path[0]!==f.z&&SEA(f.z).n.includes(f.path[0])&&!seaNb(f.z,f.tag).includes(f.path[0])){const to=f.path[f.path.length-1],why=straitTxt(f.tag,straitOn(f.tag,[f.z],[f.path[0]])),go=orderFleet(f,to);if(!go)f.path=[];if(f.tag===S.player)log(`${why}前往${SEA(to).name}的艦隊${go?`改走別的航線(${f.path.length} 片海域)`:`停在${SEA(f.z).name}`}。`,'warn');if(!go)continue}
    f.prog+=1;if(f.prog>=(isSubFleet(f)?1.6:1.3)){mv.push([f,f.z]);f.z=f.path.shift();f.prog=0}}
  /* 交錯而過的敵對艦隊(同一天互換位置)視為相遇:後者退回原海域,雙方在同一海域交戰(所有國家相同;CAPT=oldcross 恢復) */
  if(S.exp&&window.CAPT!=='oldcross'&&mv.length>1)for(const[f,a]of mv)for(const[g,b]of mv){if(g===f||f.z!==b||g.z!==a||a===b||!atWar(f.tag,g.tag))continue;if(isSubFleet(f)&&isSubFleet(g))continue;g.path.unshift(g.z);g.z=b}
  const fought=new Set();/* 當天交戰的艦隊:不修船 */const byZ=new Map();for(const f of S.fleets){if(!byZ.has(f.z))byZ.set(f.z,[]);byZ.get(f.z).push(f)}
  for(const[z,fl]of byZ){if(fl.length<2)continue;
    /* 只有潛艇的艦隊之間不交戰(潛艇彼此幾乎無法發現、攻擊;所有國家相同) */const subVs=(a,b)=>S.exp&&window.CAPT!=='oldss'&&isSubFleet(a)&&isSubFleet(b);
    for(const f of fl){const en=fl.filter(g=>atWar(f.tag,g.tag)&&!subVs(f,g));if(!en.length)continue;fought.add(f.id);for(const g of en)fought.add(g.id);
      S.navB=S.navB||{};if(!S.navB[z]){S.navB[z]={d:S.day,loss:{},tags:[],seen:S.day};/* 我國艦隊在場、而且有和我國交戰的艦隊時才算我方海戰(第三國之間的海戰只寫紀錄,不暫停) */if(fl.some(x=>x.tag===S.player)&&fl.some(x=>atWar(S.player,x.tag))){const pl=S.player;let mine=0,en2=0;for(const x of fl){if(x.tag===pl||allied(pl,x.tag))mine+=navStr(x);else if(atWar(pl,x.tag))en2+=navStr(x)}S.navB[z].p0=mine;/* 懸殊的小海戰(弱的一方不到 30,強的一方 3 倍以上):自動暫停另成一類。1 = 我方弱,2 = 我方強 */const sm=S.navB[z].sm=mine<30&&en2>=mine*3?1:en2<30&&mine>=en2*3?2:0;
          const msg=`${SEA(z).name}爆發海戰:我方戰力 ${Math.round(mine)}、敵方 ${Math.round(en2)}${en2>mine?`(敵方約為我方的 ${(en2/Math.max(1,mine)).toFixed(1)} 倍)`:''}。${en2>mine?'打不贏可以在海軍頁把艦隊調走,':''}海戰會持續到一方離開或全滅`;
          log(msg,'warn');/* 懸殊的小海戰:同一片海域 30 天內只暫停一次(原本對方每次離開再回來都重新暫停);戰報照寫 */const P0=S.navP=S.navP||{},rep=sm&&P0[z]&&P0[z].s===sm&&S.day-P0[z].d<NAVS_CD;if(sm&&!rep)P0[z]={d:S.day,s:sm};if(!rep&&typeof window!=='undefined'&&window.autoPauseHit)window.autoPauseHit(sm?'navs':'navb',msg,false,+z)}else if(fl.some(x=>allied(S.player,x.tag)))log(`盟軍在${SEA(z).name}與敵軍交戰(我國艦隊未參戰)。`,'');else if(fl.some(x=>x.tag===S.player)){const ts=[...new Set(fl.filter(x=>x.tag!==S.player).map(x=>nm(x.tag)))];log(`${SEA(z).name}有其他國家的海戰(${ts.join('、')}),我國艦隊沒有參與。`,'')}}const nb=S.navB[z];nb.seen=S.day;for(const x of fl)if(!nb.tags.includes(x.tag)&&fl.some(y=>atWar(x.tag,y.tag)))nb.tags.push(x.tag);if(S.player){const w=nb.pw=nb.pw||[];for(const x of fl)if(!w.includes(x.tag)&&atWar(S.player,x.tag))w.push(x.tag)}/* 只記真的在交戰的國家:同一海域停著的中立國艦隊不算 */
      const fire=navStr(f)*.07*(.7+rh('nv',S.day,f.id)*.6);const hpT=en.reduce((a,g)=>a+fleetHP(g),0)||1;
      for(const g of en){const share=fire*fleetHP(g)/hpT;applyNavDmg(g,share,f.tag)}}}
  // 我方艦隊在進行中的海戰損失過半:暫停一次(免得等海戰結束的總結出來,艦隊早就沒了)
  if(S.navB&&S.player)for(const z in S.navB){const nb=S.navB[z];if(!nb.p0||nb.half||nb.seen!==S.day)continue;let mine=0;for(const f of S.fleets)if(f.z===+z&&(f.tag===S.player||allied(S.player,f.tag)))mine+=navStr(f);
    if(mine<nb.p0*.5){nb.half=1;const msg=`${SEA(+z).name}的海戰:我方艦隊戰力已從 ${Math.round(nb.p0)} 掉到 ${Math.round(mine)}。可以在海軍頁把艦隊調走`;logLoss(msg,'bad');if(typeof window!=='undefined'&&window.autoPauseHit)window.autoPauseHit(nb.sm===1?'navs':'navb',msg,false,+z)}}
  joinDay();
  const before=S.fleets.length;
  {const w={};for(const f of S.fleets)if(!SHIP_KEYS.some(k=>f.ships[k]>0)&&f.tag===S.player)(w[f.z]=w[f.z]||[]).push(f);for(const z in w){const sm=wipeSmall(w[z],+z),m=sm||`我方${w[z].length>1?w[z].length+' 支艦隊':'一支艦隊'}在${SEA(+z).name}全軍覆沒!${wipeTxt(w[z])}`;logLoss(m,'bad');if(typeof window!=='undefined'&&window.autoPauseHit)window.autoPauseHit(sm||S.navB&&S.navB[z]&&S.navB[z].sm===1?'navs':'navb',m,false,+z)}}
  S.fleets=S.fleets.filter(f=>SHIP_KEYS.some(k=>f.ships[k]>0));
  navalNews();flushAnnih();flushBtStart();
  if(S.fleets.length!==before)S.dirtyMap=true;
  if(shpOn())shipRepair(fought);else for(const f of S.fleets){if(P.length&&SEA(f.z).p.some(p=>S.prov[p].c===f.tag))for(const k of SHIP_KEYS)f.dmg[k]*=.97}
}
// 海戰結束(該海域當天沒有交火)時,發出雙方損失的總結
function navalNews(){if(!S.navB)return;for(const z of Object.keys(S.navB)){const nb=S.navB[z];if(nb.seen===S.day)continue;delete S.navB[z];
  const pl=S.player;if(!pl||!nb.tags.some(t=>t===pl||allied(pl,t)))continue;
  const fr=t=>t===pl||allied(pl,t);const sum=f=>{const c={};for(const t of nb.tags)if(f(t))for(const[k,n]of Object.entries(nb.loss[t]||{}))c[k]=(c[k]||0)+n;return c};
  const txt=c=>{const s=SHIP_KEYS.filter(k=>c[k]).map(k=>`${SHIPS[k].n} ${c[k]}`).join('、');return s||'無'};
  const a=sum(fr),e=sum(t=>!fr(t));const va=SHIP_KEYS.reduce((s,k)=>s+(a[k]||0)*SHIPS[k].hp,0),ve=SHIP_KEYS.reduce((s,k)=>s+(e[k]||0)*SHIPS[k].hp,0);
  if(!va&&!ve)continue;
  // 玩家自己沒參戰時寫成「盟軍」並列出實際交戰國,避免誤認為自己的損失
  const own=nb.tags.includes(pl);const who=f=>nb.tags.filter(f).map(nm).join('、');const side=own?'我方':who(fr);
  let msg=`${SEA(+z).name}海戰結束(${S.day-nb.d+1} 天):${who(fr)} 對 ${who(t=>!fr(t))||'敵方'}${own?'':'(我國艦隊未參戰)'}。損失交換${ve>va*1.3?side+'佔優':va>ve*1.3?side+'吃虧':'互有損傷'}。${side}損失 ${txt(a)};敵方損失 ${txt(e)}。${(()=>{const c=seaControl(pl,+z),left=own&&!S.fleets.some(f=>f.tag===pl&&f.z===+z);return `戰後這片海域:${c.mine>c.en*1.2?'我方與盟軍控制':c.en>c.mine*1.2?'敵方控制':c.mine||c.en?'雙方相持':'沒有艦隊'}${left?'(我國艦隊已撤離)':''}。`})()}`;const nw=own?nb.tags.filter(t=>!fr(t)&&!(nb.pw||[]).includes(t)&&!atWar(pl,t)):[];/* 同一片海域、同一段時間的海戰合併成一則:盟友的敵人不一定是我國的敵人 */if(nw.length)msg+=`我國沒有和${nw.map(nm).join('、')}交戰。`;log(msg,own?(ve>va*1.3?'good':va>ve*1.3?'bad':'warn'):'');
  /* 海戰紀錄(總覽「戰報與紀錄」):保留最近 30 場,一般紀錄被擠掉後還查得到 */const NL2=S.navLog=S.navLog||[];NL2.push({d:S.day,msg,fr:nb.tags.filter(fr),en:nb.tags.filter(t=>!fr(t)),k:own?(ve>va*1.3?'good':va>ve*1.3?'bad':'warn'):''});if(NL2.length>30)NL2.shift()}}
/* 全軍覆沒的艦隊損失了哪些船;剛下水、正在前往主力艦隊途中的新艦另外註明 */
/* 分開寫:這場海戰的損失(f._lb,換一場就重算)和成軍以來的累計(f._lost);兩個一樣時只寫一次 */
/* 總共只有一兩艘船(成軍以來也只有這些)時不寫「全軍覆沒」,直接寫被擊沉的船;三艘以上回傳空字串 */
function wipeSmall(fs,z,air){const c={};let n=0;for(const f of fs)for(const[k,v]of Object.entries(f._lost||{})){c[k]=(c[k]||0)+v;n+=v}if(!n||n>2)return '';const nw=fs.every(f=>f.join||f.jw);
  return `${nw?'剛下水、正要去主力艦隊會合的':'我方'}${SHIP_KEYS.filter(k=>c[k]).map(k=>`${c[k]===1?'一':'兩'}艘${SHIPS[k].n}`).join('和')}在${SEA(z).name}${air?'遭敵機擊沉':'被擊沉'}。`}
function wipeTxt(fs){const c={},b={};let nw=0;for(const f of fs){for(const[k,n]of Object.entries(f._lost||{}))c[k]=(c[k]||0)+n;const nb=S.navB&&S.navB[f.z];if(nb&&f._lb&&f._lb.k===f.z+'|'+nb.d)for(const[k,n]of Object.entries(f._lb.c))b[k]=(b[k]||0)+n;if(f.join)nw++}
  const tx=o=>SHIP_KEYS.filter(k=>o[k]).map(k=>`${SHIPS[k].n} ${o[k]} 艘`).join('、');const tc=tx(c),tb=tx(b);const t=tb&&tb!==tc?`這場海戰損失 ${tb};成軍以來累計損失 ${tc}`:tb?`損失 ${tb}`:tc?`成軍以來累計損失 ${tc}`:'';
  return t?`(${t}${nw?(fs.length>1?`;其中 ${nw} 支是剛下水、正前往主力艦隊的新艦`:',剛下水、正前往主力艦隊途中'):''})`:''}
function fleetHP(f){let s=0;for(const k of SHIP_KEYS)s+=f.ships[k]*SHIPS[k].hp;return s}
/* 沉一艘 k 要用掉 h 的傷:先用同艦種的,不夠的從其他船身上照比例扣 */function dmgTake(g,k,h){const u=Math.min(h,g.dmg[k]);g.dmg[k]-=u;const r=h-u;if(!(r>1e-9))return;let o=0;for(const j of SHIP_KEYS)if(j!==k)o+=g.dmg[j];if(!(o>0))return;const m=Math.max(0,1-r/o);for(const j of SHIP_KEYS)if(j!==k)g.dmg[j]*=m}
  function applyNavDmg(g,dmg,by){/* 0.100:抽到打沉時,同艦種的傷不到一艘就用整支艦隊的傷補足(大船血多,自己的傷常常沒滿就修好了);傷害總量不變,只有一艘時照樣要打滿。所有國家、所有艦種相同;CAPT=oldbig 關閉 */const big=shpOn()&&window.CAPT!=='oldbig';const tot=fleetHP(g)||1;for(const k of SHIP_KEYS){if(!g.ships[k])continue;const x=dmg*g.ships[k]*SHIPS[k].hp/tot;g.dmg[k]+=x;/* 0.91:傷害一半打沉、一半留在船上 */let q=shpOn()?sinkQuota(g,k,x):1e9;
  while(g.ships[k]>0&&(q>0&&(g.dmg[k]>=SHIPS[k].hp||big&&SHIP_KEYS.reduce((a,j)=>a+g.dmg[j],0)>=SHIPS[k].hp)||g.dmg[k]>=g.ships[k]*SHIPS[k].hp)){q--;dmgTake(g,k,SHIPS[k].hp);g.ships[k]--;(g._lost=g._lost||{})[k]=(g._lost[k]||0)+1;/* 全軍覆沒時寫出損失了哪些船 */if(by)ctbAdd(g.tag,by,CTB_NAV,SHIPS[k].cost);{const nb=S.navB&&S.navB[g.z];if(nb){const L=nb.loss[g.tag]=nb.loss[g.tag]||{};L[k]=(L[k]||0)+1;const bk=g.z+'|'+nb.d;if(!g._lb||g._lb.k!==bk)g._lb={k:bk,c:{}};g._lb.c[k]=(g._lb.c[k]||0)+1}}if(g.tag===S.player&&(k==='bb'||k==='cv'))logLoss(`我方一艘${SHIPS[k].n}在${SEA(g.z).name}被擊沉!`,'bad');else if(by===S.player&&(k==='bb'||k==='cv'))log(`擊沉${nm(g.tag)}一艘${SHIPS[k].n}!`,'good')}}}
// 艦隊路線上的危險海域:敵方水面戰力大於「我方在該海域的戰力 + 這支艦隊」
function fleetDanger(f,path){const own=surfStr(f);const out=[];for(const z of path){if(z<NL)continue;const c=seaControl(f.tag,z);if(c.en>0&&c.en>c.mine+own)out.push({z,r:c.en/Math.max(1,own)})}return out}
// 避開危險海域的路線(找不到時回傳 null);目的地本身不避開
function fleetSafePath(f,z){const bad=y=>y!==z&&fleetDanger(f,[y]).length>0;const prev=new Map([[f.z,-1]]);const q=[f.z];
  for(let i=0;i<q.length;i++){const x=q[i];if(x===z)break;for(const y of seaNb(x,f.tag))if(!prev.has(y)&&y>=NL&&!bad(y)){prev.set(y,x);q.push(y)}}
  if(!prev.has(z))return null;const r=[];for(let x=z;x!==f.z;x=prev.get(x))r.push(x);return r.reverse()}
function orderFleet(f,z){if(f.z===z){f.path=[];return true}const prev=new Map([[f.z,-1]]);const q=[f.z];
  for(let i=0;i<q.length;i++){const x=q[i];if(x===z)break;for(const y of seaNb(x,f.tag))if(!prev.has(y)){prev.set(y,x);q.push(y)}}
  if(!prev.has(z))return false;const r=[];for(let x=z;x!==f.z;x=prev.get(x))r.push(x);f.path=r.reverse();f.prog=0;return true}

// ---------- 外交 ----------
function factionOf(t){const n=N_(t);return n&&n.fac?S.fac[n.fac]:null}
// 互不侵犯條約(實驗模式):S.nap=[{a,b,until}]
// 互不侵犯條約也涵蓋附庸(例如日蘇中立條約期間,滿洲國不會被軸心陣營拉進對蘇戰爭)
function napRoot(t){const o=OVERLORD[t];return o&&alive(o)&&alive(t)&&allied(t,o)?o:t}
function hasNap(a,b){if(!S.nap||!S.nap.length)return false;const f=(a,b)=>S.nap.some(x=>(x.a===a&&x.b===b||x.a===b&&x.b===a)&&S.day<x.until);return f(a,b)||f(napRoot(a),napRoot(b))}
/* 我國的互不侵犯條約:到期前 30 天提醒,到期當天再記一次 */
function napDay(){const me=S.player;if(!me||!S.nap)return;for(const x of S.nap){const o=x.a===me?x.b:x.b===me?x.a:null,n=x.until-S.day;if(!o||n!==30&&n!==0||!alive(o)||atWar(me,o))continue;
  const m=n?`我國與${nm(o)}的互不侵犯條約再 30 天到期(${dstr(x.until)})。到期後雙方可以互相宣戰。`:`我國與${nm(o)}的互不侵犯條約今天到期。`;log(m,'warn');if(n)apWorld(m)}}
/* 和會扶植傀儡要在投降時親自佔著對方「現在的」首都(confBuild 的 capBy)。敵國投降進度達門檻的 90%,而首都不在我國手上時提醒一次;遷都後再提醒一次 */
function capHintDay(){const me=S.player,M=me&&N_(me);if(!M||!M.alive||confSubj(me))return;
  for(const t of M.war){const N=N_(t);if(!N||!N.alive||t==='SPA'||t==='NSP'||t==='ETH'&&me==='ITA'||subjBound(N)||N.capital==null||N.capHint===N.capital)continue;
    if(t==='FRA'&&factionOf(me)===S.fac.AX)continue;/* 法國向軸心投降會成立維琪法國,沒有傀儡可扶植 */
    if(!(S.ctb&&S.ctb[t]&&S.ctb[t][me]&&S.ctb[t][me].some(v=>v>0)))continue;/* 沒有貢獻就不在和會桌上 */
    const c=S.prov[N.capital].c;if(c===me)continue;const si=surrenderInfo(N);if(si.total<si.thr*.9)continue;
    N.capHint=N.capital;const m=`${nm(t)}快要投降了。它的首都現在是${pname(N.capital)},${c===t?'還不在我國手上':`目前由${nm(c)}佔領`}。投降時首都不在我國手上,我國在和會就不能扶植傀儡政府。`;log(m,'warn');apWorld(m)}}
function addNap(a,b,days){S.nap=(S.nap||[]).filter(x=>!(x.a===a&&x.b===b||x.a===b&&x.b===a));S.nap.push({a,b,until:S.day+days})}
function warRelevant(t,e){const E=N_(e);if(!E)return false;if(E.major||(OVERLORD[e]&&N_(OVERLORD[e])&&N_(OVERLORD[e]).major))return true;
  const side=x=>{const h=OVERLORD[x]||x;return c=>c===h||OVERLORD[c]===h};const mine=side(t),theirs=side(e);
  for(let i=0;i<NL;i++){if(!theirs(S.prov[i].c))continue;for(const q of NB[i])if(q<NL&&mine(S.prov[q].c))return true}return false}
/* 盟友主動宣戰時要不要跟(0.52,所有國家相同)。被攻打的盟友、保證獨立、傀儡國照舊一定參戰,不走這裡。
   戰爭支持度到 AC_T0 馬上跟;本土和敵國(含附庸)接壤的門檻是 AC_TB。不到的先觀望,每 AC_DAYS 天重新決定一次,門檻每次降 AC_STEP,最低 AC_MIN。
   S.wjoin=[{t:觀望的國家,a:宣戰的盟友,es:[敵國],d:開始日}]。玩家自己選擇參戰或觀望。CAPT=oldcall 恢復自動全部參戰 */
const AC_T0=.5,AC_TB=.4,AC_STEP=.05,AC_MIN=.3,AC_DAYS=30,AC_REFUSE=.05;
const allyCallOn=()=>S.exp&&!(typeof window!=='undefined'&&window.CAPT==='oldcall');
const acFoes=(t,es)=>es.filter(e=>alive(e)&&warRelevant(t,e)&&!atWar(t,e)&&!allied(t,e)&&!hasNap(t,e));
function acBorder(t,es){const E=new Set(es);for(let i=0;i<NL;i++){if(S.prov[i].c!==t||S.prov[i].o!==t||colonial(t,i))continue;for(const q of NB[i])if(q<NL){const c=S.prov[q].c;if(E.has(c)||N_(c)&&E.has(N_(c).over))return true}}return false}
const acThr=(t,es,n)=>Math.max(AC_MIN,(acBorder(t,es)?AC_TB:AC_T0)-AC_STEP*(n||0));
/* 照目前的戰爭支持度估計:0=馬上參戰,正數=大約幾天後,null=暫時不會來 */
function acDays(t,es){const w=(N_(t).ws||0)+1e-9;for(let n=0;n<=(AC_T0-AC_MIN)/AC_STEP+1e-6;n++)if(w>=acThr(t,es,n))return n*AC_DAYS;return null}
/* 分組:傀儡國跟著宗主國走,不自己決定 */
function acPlan(a,es){const fa=factionOf(a),r={now:[],later:[],no:[]};if(!fa)return r;for(const t of fa.m){if(t===a||!alive(t))continue;const O=N_(t).over;if(O&&alive(O)&&O!==a)continue;/* 電腦保證過它:不跟著打 */if(gaOn()&&N_(t).ai&&O!==a&&es.length&&(N_(t).guar.includes(es[0])||N_(t).guarAly&&N_(t).guarAly[es[0]]!=null))continue;const f=acFoes(t,es);if(!f.length)continue;const d=O===a?0:acDays(t,f);if(d===0)r.now.push(t);else if(d)r.later.push([t,d]);else r.no.push(t)}r.later.sort((x,y)=>x[1]-y[1]);return r}
function acPair(t,es){const f=acFoes(t,es);guarBetray(t,f);for(const e of f){N_(t).war.push(e);N_(e).war.push(t);S.warStart[[t,e].sort().join('-')]=S.day}if(f.length){syncSubjects();for(const x of [t,...f])if(N_(x).ai)autoLines(N_(x))}return f}
function acTell(a,ts,es,late){if(!ts.length)return;const me=S.player,L=ts.slice().sort((x,y)=>N_(y).cMil-N_(x).cMil),E=es.filter(e=>ts.some(t=>atWar(t,e)));const nl=l=>l.slice(0,6).map(nm).join('、')+(l.length>6?`等 ${l.length} 國`:'');
  const m=late?`觀望中的${nl(L)}決定隨${nm(a)}參戰,與${nl(E)}進入戰爭。`:`${nl(L)}隨${nm(a)}參戰,與${nl(E)}進入戰爭。`;const mine=ts.includes(me)||E.includes(me);
  log(m,mine||me&&(allied(me,a)||E.some(e=>allied(me,e)))?'big':'');if((mine||a===me)&&typeof window!=='undefined'&&window.autoPauseHit)window.autoPauseHit('war',a===me&&!late?`${L.length} 個盟友跟著我國參戰:${nl(L)}。`:E.includes(me)?`${nl(L)}和${nm(a)}同陣營,跟著對我國開戰。這是自動發生的。`:m,true)}
function allyCall(a,es){const p=acPlan(a,es),me=S.player,js=[],W=S.wjoin=S.wjoin||[];const wait=t=>{if(!W.some(x=>x.t===t&&x.a===a))W.push({t,a,es:es.slice(),d:S.day})};
  const mine=me&&!N_(me).ai&&me!==a?[...p.now,...p.later.map(x=>x[0]),...p.no].includes(me):false;
  for(const t of p.now)if(!(mine&&t===me)&&acPair(t,es).length)js.push(t);
  const w=[...p.later.map(x=>x[0]),...p.no].filter(t=>!(mine&&t===me));w.forEach(wait);acTell(a,js,es);
  if(a===me&&w.length)log(`${w.length} 個盟友先觀望:${p.later.map(([t,d])=>`${nm(t)}(約 ${d} 天後)`).concat(p.no.map(t=>`${nm(t)}(戰爭支持度太低,暫時不會來)`)).join('、')}。`,'big');
  if(mine){const f=acFoes(me,es),gB=!!(gaOn()&&N_(me).guarAly&&N_(me).guarAly[es[0]]!=null),th=acThr(me,f,0),hi=!gB&&(N_(me).ws||0)>=th,E=f.map(nm).join('、');
    ask(me,'盟友宣戰',`同陣營的${nm(a)}主動對${nm(es[0])}宣戰。要一起對${E}參戰嗎?\n\n・觀望之後想加入,可以在外交頁對敵國選「加入盟友的戰爭」(準備 7 天)。\n・觀望期間如果被攻打,仍然會參戰。${gB?`\n・我國保證過${nm(es[0])}的獨立。進攻它的是盟友,所以保證自動結束,沒有懲罰;不參戰也不扣戰爭支持度。\n・參戰打它,算毀約:戰爭支持度 −${Math.round(GUAR_WS*100)}%、穩定度 −${Math.round(GUAR_STAB*100)}%。\n・想幫它:先退出陣營,再對${nm(a)}宣戰。`:''}${hi?`\n・我國戰爭支持度已達 ${Math.round(th*100)}%,民眾準備好了:選擇觀望,戰爭支持度 −${AC_REFUSE*100}%。`:''}`,[
      [gB?`參戰(戰爭支持度 −${Math.round(GUAR_WS*100)}%、穩定度 −${Math.round(GUAR_STAB*100)}%)`:'參戰',()=>{if(allied(me,a)&&acPair(me,es.filter(e=>atWar(a,e))).length)acTell(a,[me],es)}],
      [hi?`先觀望(戰爭支持度 −${AC_REFUSE*100}%)`:gB?'不參戰':'先觀望',()=>{if(hi)N_(me).ws=Math.max(0,N_(me).ws-AC_REFUSE);log(`我國沒有跟著${nm(a)}參戰。`,'')}]],0)}return !!mine}
/* 0.83:本土和「盟友正在打的敵國」接壤的盟友,也會被問要不要一起打(所有國家相同;CAPT=oldnb 恢復)。兩種時候問:剛加入陣營、盟友用 call:'nb' 宣戰(對希臘宣戰的事件)。
   只問本土接壤的,遠方的盟友不會被拖進去。電腦照同一套門檻(接壤 40%,不到就觀望);玩家跳視窗,不參戰沒有代價。
   S.nbq=[{t:要問的國家,e:只問這一國(沒有=全部)}],隔天的 allyCallDay 處理 */
const nbOn=()=>allyCallOn()&&window.CAPT!=='oldnb';
function nbAsk(t,e){if(!nbOn())return;const Q=S.nbq=S.nbq||[];if(!Q.some(x=>x.t===t&&x.e===e))Q.push(e?{t,e}:{t})}
/* 要問的對象:回傳 [{a:一起打的盟友, bs:接壤的敵國, es:連同它們正在和 a 交戰的盟友}] */
function nbPlan(t,only,fk){const N=N_(t),F=fk?S.fac[fk]:factionOf(t),r=[];if(!N||!N.alive||N.over&&alive(N.over)||!F)return r;const M=F.m.filter(m=>m!==t&&alive(m)).sort((x,y)=>N_(y).cMil-N_(x).cMil),done=new Set();
  const G=e=>gaOn()&&(N.guar.includes(e)||N.guarAly&&N.guarAly[e]!=null);
  for(const a of M){const bs=N_(a).war.filter(e=>!done.has(e)&&(!only||e===only)&&acFoes(t,[e]).length&&!(N.ai&&G(e))&&acBorder(t,[e]));if(!bs.length)continue;const es=acFoes(t,[...bs,...N_(a).war.filter(e=>!bs.includes(e)&&bs.some(k=>allied(k,e)))]);es.forEach(e=>done.add(e));r.push({a,bs,es})}return r}
/* 加入陣營的視窗用:先寫出加入後會被問到哪些國家 */
function nbNote(t,fk){if(!nbOn())return '';const b=[...new Set(nbPlan(t,null,fk).flatMap(x=>x.bs))];return b.length?`\n・${b.map(nm).join('、')}和${t===S.player?'我國':nm(t)}本土接壤,正在和陣營成員交戰:加入後會${t===S.player?'問我國要不要一起打,不參戰沒有代價':'自己決定要不要一起打'}。`:''}
function nbDay(){const Q=S.nbq;if(!Q||!Q.length)return;S.nbq=[];if(!nbOn())return;const me=S.player,W=S.wjoin=S.wjoin||[];
  for(const q of Q)for(const{a,bs,es}of nbPlan(q.t,q.e)){const t=q.t;if(t===me&&!N_(t).ai){const gB=bs.filter(b=>N_(t).guarAly&&N_(t).guarAly[b]!=null);if(q.e&&gB.length)continue;/* 保證過它:保證結束的通知已經說明怎麼做 */const more=es.filter(e=>!bs.includes(e));
      ask(t,'盟友的戰爭',`同陣營的${nm(a)}正在和${bs.map(nm).join('、')}作戰,${bs.length>1?'它們':'它'}和我國本土接壤。要一起參戰嗎?\n\n・參戰:立刻和${es.map(nm).join('、')}進入戰爭。${more.length?`${more.map(nm).join('、')}是對方的盟友,也會一起成為敵國。`:''}\n・不參戰:沒有代價。之後想加入,可以在外交頁對敵國選「加入盟友的戰爭」(準備 7 天)。${gB.length?`\n・我國保證過${gB.map(nm).join('、')}的獨立。參戰打它,算毀約:戰爭支持度 −${Math.round(GUAR_WS*100)}%、穩定度 −${Math.round(GUAR_STAB*100)}%。`:''}`,[
        ['不參戰',()=>log(`我國沒有加入${nm(a)}對${bs.map(nm).join('、')}的戰爭。`,'')],
        ['參戰',()=>{const l=es.filter(e=>alive(e)&&atWar(a,e));if(allied(t,a)&&acPair(t,l).length)acTell(a,[t],l)}]],0);continue}
    if(acDays(t,es)===0){if(acPair(t,es).length)acTell(a,[t],es)}else{const w=W.find(x=>x.t===t&&x.a===a);if(w)w.es=[...new Set([...w.es,...es])];else W.push({t,a,es:es.slice(),d:S.day})}}}
/* 每天檢查觀望中的盟友。戰爭已經結束、離開陣營、已經參戰:不再觀望 */
function allyCallDay(){nbDay();const W=S.wjoin;if(!W||!W.length)return;const by=new Map();S.wjoin=W.filter(x=>{if(!alive(x.t)||!alive(x.a)||!allied(x.t,x.a)||N_(x.t).over)return false;
    const live=N_(x.a).war.filter(e=>x.es.includes(e)||x.es.some(k=>allied(k,e)));const f=acFoes(x.t,live);if(!f.length)return live.length>0&&!live.some(e=>atWar(x.t,e));
    const k=S.day-x.d;if(k<=0||k%AC_DAYS)return true;if((N_(x.t).ws||0)+1e-9<acThr(x.t,f,k/AC_DAYS))return true;if(x.m&&f.some(e=>!moreOk(x.t,e)))return true;if(acPair(x.t,f).length){const g=by.get(x.a)||{t:[],e:new Set()};g.t.push(x.t);f.forEach(e=>g.e.add(e));by.set(x.a,g)}return false});
  for(const[a,g]of by)acTell(a,g.t,[...g.e],true)}
/* 盟友和保證的參戰規則(0.56,所有國家相同;CAPT=oldga 恢復):
   盟友或保證國第一次被進攻,一定參戰。已經在和它一起打仗(有共同的敵人)時,又有別國加入進攻:要不要多打一國自己決定,不打不算毀約、沒有代價。
   玩家跳出視窗;電腦的盟友看戰爭支持度(和盟友主動宣戰同一套門檻),還要打得過(moreOk);電腦只有保證、沒有結盟的,不自動多打一國。
   回傳 {now 一定參戰, opt 可以選擇的盟友, gu 可以選擇、只有保證的國家, es 其餘(已經在打、有互不侵犯條約等)} */
const gaOn=()=>!!S.exp&&!(typeof window!=='undefined'&&window.CAPT==='oldga');
/* 會開戰的事件:列出誰會跟著對 a 宣戰(規則同宣戰視窗)。只給文字,不改任何東西 */
function warWho(a,...ts){if(a!==S.player)return '';const L=ts.filter(t=>alive(t)&&!atWar(a,t)),now=new Set(),mb=new Set();for(const t of L){const p=callPlan(a,t);p.now.forEach(x=>now.add(x));p.opt.forEach(x=>mb.add(x))}for(const t of L){now.delete(t);mb.delete(t)}for(const x of now)mb.delete(x);const T=s=>[...s].map(nm).join('、');
  return L.length?`\n\n開戰的對象:${L.map(nm).join('、')}。\n${now.size?`會跟著對我國宣戰:${T(now)}。`:'沒有其他國家會因為陣營或保證跟著對我國宣戰。'}${mb.size?`\n可能之後才宣戰:${T(mb)}。`:''}`:''}
function callPlan(a,b){const r={now:[],opt:[],gu:[],es:[]},B=N_(b),fb=factionOf(b),al=new Set(fb?fb.m.filter(t=>warRelevant(t,a)):[]),all=new Set(al);for(const N of Object.values(S.nations))if(N.alive&&N.guar.includes(b))all.add(N.tag);
  const foes=B.war.filter(e=>e!==a&&alive(e));for(const t of all){if(t===a||t===b)continue;if(!alive(t)||allied(t,a)||hasNap(t,a)||atWar(t,a)){r.es.push(t);continue}const O=N_(t).over;
    /* 宗主國護著自己的附屬國、附屬國跟著宗主國:照舊一定參戰 */if(!gaOn()||B.over===t||O===b||!foes.some(e=>atWar(t,e)))r.now.push(t);else if(O&&alive(O))continue;/* 附屬國跟著宗主國決定 */else(al.has(t)?r.opt:r.gu).push(t)}
  return r}
/* 盟友進攻我國保證的國家(0.56,所有國家相同):保證自動結束,沒有懲罰(N.guarAly 記下)。之後跟著盟友打它,才算毀約:戰爭支持 −GUAR_WS、穩定度 −GUAR_STAB */
function guarAlly(a,b){const L=[];if(!gaOn())return L;for(const X of Object.values(S.nations)){if(!X.alive||X.tag===a||X.tag===b||!X.guar.includes(b)||!allied(X.tag,a))continue;X.guar=X.guar.filter(x=>x!==b);if(X.guarB)delete X.guarB[b];(X.guarAly=X.guarAly||{})[b]=S.day;L.push(X.tag);
    if(X.tag===S.player){log(`同陣營的${nm(a)}進攻我國保證過的${nm(b)}:我國不會和盟友開戰,這份保證自動結束,沒有懲罰。`,'warn')}}return L}
function guarBetray(t,foes){const N=N_(t),G=N&&N.guarAly;if(!G)return 0;let k=0;const f=factionOf(t);for(const e of foes)if(G[e]!=null){delete G[e];if(!f||!f.m.some(m=>m!==t&&atWar(m,e)))continue;/* 那場戰爭已經結束:不算 */k++;N.guarBrk=S.day;(N.guarBrkT=N.guarBrkT||{})[e]=S.day;N.ws=Math.max(0,(N.ws||0)-GUAR_WS);N.stab=Math.max(0,(N.stab||0)-GUAR_STAB);
    if(t===S.player)log(`我國跟著盟友進攻自己保證過的${nm(e)}:戰爭支持 −${Math.round(GUAR_WS*100)}%、穩定度 −${Math.round(GUAR_STAB*100)}%。`,'warn')}return k}
/* 電腦要不要多打一國,先看打不打得過(0.84,所有國家相同;CAPT=oldmore 恢復):正在和這些敵人作戰的所有國家(含自己)的師數,要不少於現有敵人加上新敵人的師數。
   新敵人是現有敵人的盟友:同一場戰爭,不用再衡量(例如已經在打德國時,義大利參戰)。自己被進攻不走這裡,一定應戰。打不過就繼續觀望,每 AC_DAYS 天再看一次 */
function moreOk(t,a){if(typeof window!=='undefined'&&window.CAPT==='oldmore')return true;const fo=N_(t).war.filter(e=>e!==a&&alive(e));if(!fo.length||fo.some(e=>allied(e,a)))return true;
  const E=new Set([...fo,a]),F=new Set([t]);for(const X of Object.values(S.nations))if(X.alive&&!E.has(X.tag)&&X.war.some(e=>E.has(e)))F.add(X.tag);
  let en=0,us=0;for(const u of S.units){if(E.has(u.tag))en++;else if(F.has(u.tag))us++}return us>=en}
/* 已經一起打仗的盟友,又遭到新的國家進攻 */
/* 問玩家「要不要再多打一國」:等當天的宣戰都處理完再問(義大利同一天先後向法國、英國宣戰時,問英國要不要對義大利宣戰沒有意義)。同一國同一天進攻好幾個盟友,合成一次問 */
let _mfQ=null;
function moreAsk(a,bs,al){const me=S.player;if(!me||!N_(me)||!N_(me).alive||N_(me).ai||!alive(a)||atWar(me,a)||allied(me,a))return;bs=bs.filter(b=>alive(b)&&atWar(a,b));if(!bs.length)return;const dv=x=>S.units.reduce((n,u)=>n+(u.tag===x?1:0),0),sea=x=>S.units.filter(u=>u.tag===x&&u.sea).length,E=[...new Set(bs.flatMap(b=>N_(b).war))].filter(e=>e!==a&&alive(e)&&atWar(me,e));
  ask(me,al?'盟友又遭到進攻':'受保證的國家又遭到進攻',`${al?twoWire(a,bs):''}${nm(a)}也向${bs.map(nm).join('、')}宣戰了。我國已經在和${E.slice(0,3).map(nm).join('、')}作戰,要不要再多打一個國家,由我國決定。\n\n・${nm(a)}有 ${dv(a)} 個師,我國有 ${dv(me)} 個師${sea(me)?`(其中 ${sea(me)} 個在海上)`:''}。\n・不參戰:不算毀約,沒有代價。之後想加入,可以到外交頁對${nm(a)}宣戰。\n・參戰:立刻和${nm(a)}進入戰爭。`,[
    ['不參戰',()=>log(`我國沒有對${nm(a)}宣戰,繼續原本的戰爭。`,'')],
    [`對${nm(a)}宣戰`,()=>{const b=bs.find(b=>alive(b)&&atWar(a,b));if(alive(a)&&b&&!atWar(me,a)&&!allied(me,a)&&acPair(me,[a]).length)acTell(b,[me],[a])}]],0)}
function moreFlush(){const Q=_mfQ;_mfQ=null;for(const x of Q||[])moreAsk(x.a,x.b,x.al)}
function moreFoe(a,b,p){const me=S.player,js=[],W=S.wjoin=S.wjoin||[],own=t=>t===me&&!N_(me).ai;
  for(const t of p.opt){if(own(t))continue;if((N_(t).ws||0)+1e-9>=acThr(t,[a],0)&&moreOk(t,a)){if(acPair(t,[a]).length)js.push(t)}else if(!W.some(x=>x.t===t&&x.a===b&&x.es.includes(a)))W.push({t,a:b,es:[a],d:S.day,m:1})}
  acTell(b,js,[a]);const no=p.gu.filter(t=>!own(t));if(no.length&&me&&(a===me||b===me||no.some(t=>allied(me,t))))log(`${no.slice(0,4).map(nm).join('、')}已經在為${nm(b)}作戰,這次沒有對${nm(a)}宣戰。`,'');
  if(me&&own(me)&&(p.opt.includes(me)||p.gu.includes(me))){const al=p.opt.includes(me);if(!_mfQ)moreAsk(a,[b],al);else{const x=_mfQ.find(x=>x.a===a);if(x){x.b.push(b);x.al=x.al||al}else _mfQ.push({a,b:[b],al})}}}
/* 已經開戰:手上或正在製造的、對同一國的戰爭藉口用不到了,清掉(所有國家相同) */function justEnd(x,y){const N=N_(x);if(N.justDone&&N.justDone.tgt===y)N.justDone=null;if(N.just&&N.just.tgt===y)N.just=null}
function declareWar(a,b,opt={}){const A=N_(a),B=N_(b);if(!A||!B||!A.alive||!B.alive||a===b||atWar(a,b)||allied(a,b))return;
  // 傀儡國跟著宗主國參戰(syncSubjects),不能自行宣戰
  if(A.over&&!opt.force){if(a===S.player)log('傀儡國不能自行宣戰。','warn');return}
  if(B.over===a&&!opt.force){if(a===S.player)log('不能對自己的傀儡國宣戰。','warn');return}
  if(S.exp&&mods(A).noDeclare&&!opt.force){if(a===S.player)log('國家精神限制:目前不能主動宣戰。','warn');return}
  // 互不侵犯條約:電腦不會主動破壞;玩家宣戰則條約失效
  if(hasNap(a,b)&&!opt.force){if(A.ai)return;S.nap=S.nap.filter(x=>!(x.a===a&&x.b===b||x.a===b&&x.b===a));log(`${nm(a)}撕毀與${nm(b)}的互不侵犯條約。`,'big')}
  const pair=(x,y)=>{if(atWar(x,y)||allied(x,y)||!alive(x)||!alive(y))return;N_(x).war.push(y);N_(y).war.push(x);S.warStart[[x,y].sort().join('-')]=S.day;justEnd(x,y);justEnd(y,x)};
  /* 對方已經在和我方陣營盟友交戰:這次宣戰算加入既有的戰爭,不拉其他盟友參戰(所有國家相同;例如義大利對英法宣戰時,日本不會被拖進去)。新開的戰爭照舊拉 */const joinEx=(()=>{const fa=factionOf(a);return !!(fa&&fa.m.some(t=>t!==a&&atWar(t,b)))})();
  /* 記下「先攻擊某國盟友或保證國」:S.aggr[攻擊國][盟友或保證國] = 日子(戰後國策「審判」用;已經和攻擊國交戰的不算) */
  if(S.exp)for(const X of Object.values(S.nations)){const x=X.tag;if(X.alive&&x!==a&&x!==b&&!atWar(x,a)&&!allied(x,a)&&(allied(x,b)||(X.guar||[]).includes(b)))((S.aggr=S.aggr||{})[a]=S.aggr[a]||{})[x]=S.day}
  if(S.exp&&a==='JAP'&&b==='CHI'&&typeof jFocusDone==='function'&&jFocusDone('jap_chitrade')&&typeof FX!=='undefined'){FX.stab(A,-.1);log('日本撕毀日中通商協定,穩定度 −10%。',S.player==='JAP'?'warn':'')}
  const cp=callPlan(a,b);guarBetray(a,[b]);const gEnd=guarAlly(a,b);
  pair(a,b);if(atWar(a,b))(S.warBy=S.warBy||{})[[a,b].sort().join('-')]=a;/* 記下誰先宣戰:援助「被侵略的一方」用 */S.wt=Math.min(100,S.wt+(B.major?12:5));syncSubjects();
  // 奇襲:主要國家對大國或鄰國發動戰爭時,開戰初期進攻力提升;蘇聯遭奇襲時防禦下降
  {S.blitz=S.blitz||{};if(a==='GER'&&(b==='POL'||b==='SOV'))S.blitz.GER=Math.max(S.blitz.GER||0,S.day+(b==='SOV'?150:60));
  }
  if(b==='SOV'&&a==='GER'){S.surprise=S.surprise||{};S.surprise.SOV=S.day+180}
  // 實驗模式:突襲是通用規則——被和平時期、戰爭支持不足 50%(尚未動員)的國家遭宣戰時,短期承受懲罰
  if(S.exp&&!B.war.filter(e=>e!==a).length&&(B.ws||0)<.5&&typeof addSpirit==='function'){addSpirit(B,'surprised',90,B.deepDef?.5:1)}
  // 實驗模式:閃擊攻勢——擁有可發動閃擊的國家精神(SPIRITS 裡標記 blitz,目前只有德國國策「機動戰的實踐」給的「閃擊戰」)的國家,
  // 對陸地接壤(只算自己與附庸國的領土)、陸軍 10 個師以上的國家宣戰時,取得 120 天的攻擊加成;已經有的話刷新天數(不疊加)
  if(S.exp&&typeof addSpirit==='function'&&(A.spirits||[]).some(s=>SPIRITS[s.id]&&SPIRITS[s.id].blitz)&&S.units.filter(u=>u.tag===b&&!u.sea).length>=10){
    const mine=c=>c===a||(N_(c)&&N_(c).over===a);let touch=false;for(let i=0;i<NL&&!touch;i++){if(S.prov[i].c!==b)continue;for(const q of NB[i])if(q<NL&&mine(S.prov[q].c)){touch=true;break}}
    if(touch){const ex=(A.spirits||[]).find(s=>s.id==='blitz_off');const had=ex&&ex.until>S.day+115;addSpirit(A,'blitz_off',120);if((a===S.player||b===S.player)&&!had)log(ex?`${nm(a)}的閃擊攻勢期限重新計算為 120 天(效果不疊加)。`:`${nm(a)}發動閃擊攻勢:120 天內裝甲師進攻 +60%,步兵不受影響。`,'warn')}}
  log(`${nm(a)}向${nm(b)}宣戰!`,(a===S.player||b===S.player||allied(S.player,a)||allied(S.player,b))?'big':'');if(a!==S.player&&b!==S.player&&(HIST_TAGS.includes(a)||HIST_TAGS.includes(b)))apWorld(`${nm(a)}向${nm(b)}宣戰。`);
  if(b===S.player&&typeof window!=='undefined'&&window.autoPauseHit&&window.autoPauseHit)window.autoPauseHit('war',`${nm(a)}向我國宣戰!`,true);else if(S.player&&a!==S.player&&allied(S.player,b)&&typeof window!=='undefined'&&window.autoPauseHit&&window.autoPauseHit)window.autoPauseHit('war',`${nm(a)}向盟國${nm(b)}宣戰。`,true);
  if(opt.silent)return;
  // 防守方陣營與保證國
  // 陣營的參戰義務只限有關係的戰爭:敵人是大國,或和自己(含附庸)陸地接壤;遠方的小國不自動參戰(所有國家相同,玩家想打可以自己宣戰)
  // 保證獨立是對特定國家的承諾,照舊一定參戰
  const fb=factionOf(b),callers=new Set(cp.now.concat(cp.es));
  const jn=[];/* 跟著向玩家宣戰的國家,合成一則暫停說明 */
  for(const t of callers){if(t===b||t===a||allied(t,a)||hasNap(t,a))continue;if(!atWar(t,a)){pair(t,a);if(!atWar(t,a))continue;/* 已經投降或滅亡的國家沒有真的參戰:不寫「履行承諾」,也不暫停 */if(a===S.player){const fc=fb&&fb.m.includes(t);jn.push(`${nm(t)}(${fc?`${nm(b)}的同陣營盟友`:`保證${nm(b)}的獨立`})`)}if(t===S.player){const F0=factionOf(t),no=F0&&N_(t).guar.includes(b)&&!(fb&&fb.m.includes(t))?F0.m.filter(m=>m!==t&&m!==S._gWith&&alive(m)&&!atWar(m,a)&&!callers.has(m)):[];S._gNo=no.length?`\n\n同陣營的${no.slice(0,3).map(nm).join('、')}${no.length>3?` 等 ${no.length} 國`:''}沒有一起參戰:陣營只保護被攻擊的成員,這次是我國自己的保證。`:''}log(`${nm(t)}履行承諾,向${nm(a)}宣戰。${t===S.player?S._gNo.trim():''}`,(t===S.player||a===S.player||allied(S.player,t)||allied(S.player,a))?'big':'');if(t===S.player&&typeof window!=='undefined'&&window.autoPauseHit&&window.autoPauseHit)window.autoPauseHit('war',S._gOwn?`${S._gOwn}${nm(a)}向${nm(b)}宣戰後,我國依照對${nm(b)}的承諾,已向${nm(a)}宣戰。${S._gWith?`${nm(S._gWith)}也一起參戰。`:''}${S._gNo||''}`:S._bkY&&S._bkY.includes(t)?`${nm(a)}沒有退讓。依照我國剛才撐腰的決定,我國和${nm(b)}一起對${nm(a)}作戰。${S._gNo||''}`:`我國履行對${nm(b)}的承諾(陣營或保證),已向${nm(a)}宣戰。這是自動發生的,不是可以選擇的事件。${S._gNo||''}`,true)}}delete S._gNo;
  if(jn.length&&typeof window!=='undefined'&&window.autoPauseHit)window.autoPauseHit('war',`我國向${nm(b)}宣戰後,${jn.join('、')}依承諾向我國宣戰。這是自動發生的。`,true);
  if(cp.opt.length||cp.gu.length)moreFoe(a,b,cp);
  // 攻方盟友是否加入
  let asked=false;if(opt.call==='nb'){const fa=factionOf(a);if(fa)for(const t of fa.m)if(t!==a&&!atWar(t,b))nbAsk(t,b)}else if(opt.call&&!joinEx&&allyCallOn())asked=allyCall(a,[b,...callers]);
  if(gEnd.includes(S.player)&&!asked)guarLost(b,`${nm(a)}進攻我國保證過的${nm(b)}。`,true,`${nm(a)}是我國的盟友,我國不會和盟友開戰。沒有懲罰;如果之後跟著盟友打${nm(b)},戰爭支持 −${Math.round(GUAR_WS*100)}%、穩定度 −${Math.round(GUAR_STAB*100)}%。想幫${nm(b)},要先退出陣營,再對${nm(a)}宣戰。`);
  if(opt.call&&opt.call!=='nb'&&!joinEx&&!allyCallOn()){const fa=factionOf(a);const pj=[],pe=[],pa=new Set();if(fa)for(const t of fa.m)if(t!==a)for(const e of[b,...callers])if(warRelevant(t,e)&&!atWar(t,e)&&!allied(t,e)&&!hasNap(t,e)&&alive(t)&&alive(e)){pair(t,e);log(`${nm(t)}隨${nm(a)}參戰,與${nm(e)}進入戰爭。`,(t===S.player||e===S.player||allied(S.player,t)||allied(S.player,e))?'big':'');if(a===S.player)pa.add(t);if(t===S.player)pj.push(nm(e));else if(e===S.player)pe.push(nm(t))}
    if(pa.size&&typeof window!=='undefined'&&window.autoPauseHit){const L=[...pa].sort((x,y)=>N_(y).cMil-N_(x).cMil);window.autoPauseHit('war',`${L.length} 個盟友跟著我國參戰:${L.slice(0,6).map(nm).join('、')}${L.length>6?' 等':''}。`,true)}
    if(pe.length&&typeof window!=='undefined'&&window.autoPauseHit)window.autoPauseHit('war',`${pe.join('、')}和${nm(a)}同陣營,跟著對我國開戰。這是自動發生的。`,true);
    if(pj.length&&typeof window!=='undefined'&&window.autoPauseHit)window.autoPauseHit('war',`同陣營的${nm(a)}宣戰,我國依陣營規則自動與${pj.join('、')}進入戰爭。這不是可以選擇的事件;只有和對方有互不侵犯條約,或對方是不與我國接壤的小國時,才不會被拉進去。`,true)}
  syncSubjects();
  for(const N of Object.values(S.nations))if(N.alive&&N.ai)autoLines(N);
}
// 附庸國跟隨宗主國的戰爭
// 重複建造:找下一個可建的省份(優先原地,其次依省份價值;要塞只建在邊境)
function consSpot(N,b,pref,land){const t=N.tag;const ok=q=>{const x=S.prov[q];if(b==='aa')return x.c===t&&(x.aa||0)+N.cons.filter(c=>c.p===q&&c.b==='aa'&&!c.done).length<5;if(b==='fort')return x.c===t&&(x.fort||0)+N.cons.filter(c=>c.p===q&&c.b==='fort'&&!c.done).length<3;return x.c===t&&x.o===t&&x.civ+x.mil+x.dock+N.cons.filter(c=>c.p===q&&!c.done&&c.b!=='fort'&&c.b!=='aa').length<x.sl&&(b!=='dock'||P[q].s.length)};
  if(pref!=null&&pref>=0&&ok(pref))return pref;
  /* 工廠、造船廠:安全優先(離威脅越遠越好,6 格以上視為一樣;沿海而威脅國有艦隊時少算 2 格,造船廠除外),同樣安全時選勝利點高的。工廠產出不分地點,蓋在大城市沒有好處 */
  const sf=(b==='civ'||b==='mil'||b==='dock')?consSafety(N):null;const sc=i=>sf?Math.min(6,sf.d[i]<0?6:sf.d[i])-(b!=='dock'&&sf.navy&&P[i].s.length?2:0)-(colonial(t,i)?10:0)/* 本土優先,殖民地最後 */:0;
  let best=-1,bs=-99;for(let i=0;i<NL;i++){if(!ok(i)||land&&land[i]<0)continue;if(b==='fort'?!NB[i].some(q=>!friendly(t,q)):hostileAdj(t,i))continue;const v=sc(i);if(best<0||v>bs||(v===bs&&PV[i]>PV[best])){best=i;bs=v}}return best}
// 建造地點的威脅:交戰中的國家,加上不同陣營的大國與它們的附庸(同一天只算一次);交戰中的敵人照實際距離,其他威脅多算 3 格
function consThreats(N){const T=new Set();for(const X of Object.values(S.nations)){if(!X.alive||X.tag===N.tag||allied(N.tag,X.tag)||X.over===N.tag)continue;
    const M=X.over&&N_(X.over)?N_(X.over):X;if(atWar(N.tag,X.tag)||(M.major&&!allied(N.tag,M.tag)&&!(N.fac&&M.fac===N.fac)))T.add(X.tag)}return T}
const CS_CACHE=new Map();/* 不放在國家物件上,免得存檔變大 */
function consSafety(N){const k=N.tag;const c=CS_CACHE.get(k);if(c&&c.day===S.day&&c.S===S)return c;const T=consThreats(N);const sw=[],so=[];for(let i=0;i<NL;i++){const c=S.prov[i].c;if(!T.has(c))continue;(atWar(N.tag,c)?sw:so).push(i)}
  /* 交戰中的敵人照實際距離;還沒開戰的潛在威脅多算 3 格(沒那麼急迫) */const dw=bfsHops(N.tag,sw,y=>y<NL),dn=bfsHops(N.tag,so,y=>y<NL);const d=new Int16Array(NL).fill(-1);
  for(let i=0;i<NL;i++){const a=dw[i],c=dn[i]<0?-1:dn[i]+3;d[i]=a<0?c:c<0?a:Math.min(a,c)}/* 只走陸路;海上威脅另外用沿海扣分 */const navy=S.fleets.some(f=>T.has(f.tag)&&(f.ships.bb+f.ships.cl+f.ships.dd+f.ships.cv)>0);const r={day:S.day,S,d,navy,T};CS_CACHE.set(k,r);return r}
/* 新傀儡(和會扶植):成立後 SUBJ_WAIT 天內重整政府,不參戰;滿了就加入宗主國正在打的所有戰爭。所有國家相同;開局就有的附屬國不受影響。
   原本要等世界上又有人宣戰才順便補上,可能拖好幾個月(義大利 1941/8 成為英國傀儡,1942/1 才對德參戰)。CAPT=oldsubw 恢復 */
const SUBJ_WAIT=30;function subjWaitOn(){return S.exp&&!(typeof window!=='undefined'&&window.CAPT==='oldsubw')}
function subjWait(X){return subjWaitOn()&&X.over&&X.overD!=null?Math.max(0,SUBJ_WAIT-(S.day-X.overD)):0}
function subjWarDay(){if(!subjWaitOn())return;for(const X of Object.values(S.nations)){if(!X.alive||!X.over||X.overD==null||X._sjw||subjWait(X)>0)continue;X._sjw=1;const O=N_(X.over);if(!O||!O.alive||!O.war.length)continue;
  const w0=new Set(X.war);syncSubjects();const nw=X.war.filter(e=>!w0.has(e));if(!nw.length)continue;const pl=S.player;for(const e of nw)S.warStart[[X.tag,e].sort().join('-')]=S.day;
  if(pl&&(X.over===pl||allied(pl,X.over)||nw.some(e=>e===pl||allied(pl,e)))){const m=`${nm(X.tag)}(${nm(X.over)}的傀儡國)重整完畢,跟著${nm(X.over)}參戰,與${nw.map(nm).join('、')}進入戰爭。`;log(m,nw.includes(pl)||X.over===pl?'big':'');if(nw.includes(pl)&&typeof window!=='undefined'&&window.autoPauseHit)window.autoPauseHit('war',m,true)}}}
function syncSubjects(){for(let k=0;k<2;k++)for(const X of Object.values(S.nations)){if(!X.alive||!X.over)continue;if(subjWait(X)>0)continue;const O=S.nations[X.over];if(!O||!O.alive){X.over=null;if(typeof subRestore==='function')subRestore(X);continue}
  for(const e of O.war)if(!atWar(X.tag,e)&&!allied(X.tag,e)&&alive(e)&&e!==X.tag){X.war.push(e);N_(e).war.push(X.tag)}}}
/* stay:先不搬走停在對方領土上的部隊(停戰提議用,等對方決定要不要加入我方陣營後再由 nearSweep 處理) */
function makePeace(a,b,neg,stay){if(neg&&typeof confNegStart==='function'&&confNegStart(a,b))return;const A=N_(a),B=N_(b);A.war=A.war.filter(x=>x!==b);B.war=B.war.filter(x=>x!==a);
  // 佔領區歸佔領者
  S.prov.forEach((q,i)=>{if((q.o===a&&q.c===b)||(q.o===b&&q.c===a))q.o=q.c});
  /* 只取消停戰雙方走不通的移動命令,其他部隊照走(原本任何兩國停戰,全世界部隊的移動命令都會被清空)。CAPT=oldpath 恢復 */const oldP=typeof window!=='undefined'&&window.CAPT==='oldpath';
  for(const u of S.units){const mine=u.tag===a||u.tag===b;if(mine&&!stay&&!friendly(u.tag,u.p)){const p=deployProv(N_(u.tag));if(p>=0)u.p=p;u.path=[]}if(u.att!=null&&!atWar(u.tag,S.prov[u.att].c)){u.att=null;u.path=[]}if(oldP||mine&&u.path.some(q=>!canEnter(u.tag,q)))u.path=[]}
  S.peaceT[[a,b].sort().join('-')]=S.day;
  /* 停戰後,自動防禦不再優先守那個方向 */for(const[x,y]of[[A,b],[B,a]])if(x.tag===S.player&&x.defPref&&x.defPref[y]==='pri'){delete x.defPref[y];log(`已和${nm(y)}停戰,自動防禦取消對${nm(y)}方向的「優先」。`,'','mil')}
  // 宗主國停戰,附庸國跟著停戰
  for(const X of Object.values(S.nations))if(X.alive&&(X.over===a&&atWar(X.tag,b)||X.over===b&&atWar(X.tag,a)))makePeace(X.tag,X.over===a?b:a,false,stay);
  refreshAll();log(`${nm(a)}與${nm(b)}簽訂和約。`,(a===S.player||b===S.player)?'big':'');if(a===S.player||b===S.player)mobPeaceNote(N_(S.player))}
/* 停戰後說明復員(只顯示) */
function mobPeaceNote(N){if(!S.exp||N.war.length||!mobPeaceOn())return;const m=mobInfo(N),pc=(MOB_PT0+MOB_PTW*Math.max(0,Math.min(1,N.ws||0)))*volMul(N)*(1+(mods(N).mobPeace||0));if(N._lw==null||m.thr<=pc+.005)return;
  log(`停戰後復員:平時的動員門檻是 ${Math.round(pc*100)}%。現有部隊的門檻暫時維持在 ${Math.round(m.thr*100)}%,補滿不受罰,但不能再擴軍。解散師團後,門檻會跟著降到平時的水準。`,'warn')}
function warScore(t,other){// 正值代表 t 佔優
  const T=N_(t),O=N_(other);let tl=0,ol=0;S.prov.forEach((q,i)=>{if(q.o===t&&q.c===other)tl+=PV[i];if(q.o===other&&q.c===t)ol+=PV[i]});
  return ol/Math.max(1,O.vpOwn)-tl/Math.max(1,T.vpOwn)}
/* 互相打不到的戰爭(0.44,所有國家相同):只能經過雙方自己的土地,以及正在和其中一方交戰的國家的土地;中間隔著沒參戰的國家,而且至少一方走不到海邊,就算打不到。
   交戰滿一年還打不到,電腦願意停戰(兩個電腦國家每週檢查、自動停戰)。例如日中停戰後,日本和內陸的雲南。CAPT=oldfar 關閉 */
const FAR_DAYS=365;
function warReach(a,b,land){/* land:只看陸地上碰不碰得到 */const ok=c=>c===a||c===b||!!N_(c)&&(atWar(c,a)||atWar(c,b));
  const walk=t=>{const seen=new Set(),fr=[];let sea=false;for(let i=0;i<NL;i++)if(S.prov[i].c===t){seen.add(i);fr.push(i)}
    while(fr.length){const x=fr.pop();if(P[x].s.length)sea=true;for(const y of NB[x])if(y<NL&&!seen.has(y)&&ok(S.prov[y].c)){if(S.prov[y].c===(t===a?b:a))return{hit:true};seen.add(y);fr.push(y)}}return{sea}};
  const A=walk(a);if(A.hit)return true;if(land)return false;return!!A.sea&&!!walk(b).sea}
/* 隔著海、一年沒有碰到對方的戰爭(0.55,所有國家相同):陸地上碰不到、戰線一年沒動、兩邊都沒有大國盟友在打同一場仗,就和「互相打不到」一樣願意停戰。CAPT=oldfs 關閉 */
function farBig(a,b){return Object.values(S.nations).some(M=>M.alive&&M.major&&M.tag!==a&&M.tag!==b&&(allied(M.tag,a)&&atWar(M.tag,b)||allied(M.tag,b)&&atWar(M.tag,a)))}
function farSea(a,b){return window.CAPT!=='oldfs'&&typeof pnStall==='function'&&!farBig(a,b)&&pnStall(a,b)>=FAR_DAYS&&!warReach(a,b,true)}
function farPeace(a,b){if(!S.exp||typeof window!=='undefined'&&window.CAPT==='oldfar')return false;const st=S.warStart[[a,b].sort().join('-')];return st!=null&&S.day-st>=FAR_DAYS&&(!warReach(a,b)||farSea(a,b))}
function farPeaceWeekly(){for(const N of Object.values(S.nations)){if(!N.alive||!N.ai||N.over)continue;for(const e of N.war.slice()){const X=N_(e);if(!(e>N.tag)||!X||!X.alive||!X.ai||X.over||!atWar(N.tag,e)||!farPeace(N.tag,e))continue;log(warReach(N.tag,e)?`${nm(N.tag)}和${nm(e)}隔著海,一年沒有碰到對方,雙方停戰。`:`${nm(N.tag)}和${nm(e)}中間隔著沒有參戰的國家,互相打不到,雙方停戰。`);S.farN=(S.farN||0)+1;makePeace(N.tag,e,true)}}}
/* 抗戰意志讓投降門檻加多少,和談門檻就加多少(0.44,所有國家相同;只算正的)。CAPT=oldpw 關閉 */
function peaceWill(t){return !S.exp||typeof window!=='undefined'&&window.CAPT==='oldpw'?0:Math.max(0,mods(N_(t)).will||0)}
function aiAcceptPeace(ai,other){if(farPeace(ai,other))return true;const s=warScore(ai,other);const k=[ai,other].sort().join('-');const len=S.day-(S.warStart[k]||0);
  /* 首都失守不再自動答應,只看戰況(0.44,所有國家相同);CAPT=oldpc 恢復 */if((!S.exp||typeof window!=='undefined'&&window.CAPT==='oldpc')&&S.prov[N_(ai).capital].c!==ai)return true;const w=peaceWill(ai);return s<-.3-w||(len>365&&s<-.1-w)}
// 電腦拒絕和談時告訴玩家卡在哪個條件(條件和 aiAcceptPeace 相同)
function peaceWhy(ai,other){const s=Math.round(warScore(ai,other)*100);const k=[ai,other].sort().join('-');const len=S.day-(S.warStart[k]||0);
  return `${nm(ai)}拒絕和談:他們認為自己還能打下去。從${nm(ai)}的角度看,戰況是 ${s>0?'+':''}${s}(外交頁顯示的是你這一方的角度,也就是 ${-s>0?'+':''}${-s});要 −${30+Math.round(peaceWill(ai)*100)} 以下,或交戰滿 365 天後 −${10+Math.round(peaceWill(ai)*100)} 以下才會接受(目前交戰 ${len} 天${peaceWill(ai)>0?`;門檻已加上抗戰意志 ${Math.round(peaceWill(ai)*100)}`:''});交戰滿一年而雙方互相打不到(中間隔著沒有參戰的國家,也不能走海路)時,也會接受。歷史事件提出的和約是另一套條件,不受這裡影響。`}
// 附屬國(N.over,開局取自 OVERLORD)只能加入宗主國所在的陣營;宗主國換陣營時,附屬國一起跟著換
// 自動暫停「外交與世界大事」:別國的宣戰(牽涉大國)、加入陣營、投降、大國換領導人;和我國直接有關的已經由「開戰」等類別處理
// 盟友投降或退出陣營:另成一類自動暫停(預設開啟、用視窗顯示),只列實際受影響的集團軍與部隊
function allyExitNote(t,why){const pl=S.player;if(!pl||t===pl||!alive(pl))return null;const N=N_(pl);const inT=i=>S.prov[i].o===t||S.prov[i].c===t;const L=[];
  for(const A of N.armies||[]){if(A.obj!=null&&inT(A.obj))L.push(`${A.n}的進攻目標${pname(A.obj)}在${nm(t)}境內,可能失效`);else if(A.front&&A.front.tgt&&A.front.border&&A.front.tgt===t)L.push(`${A.n}的${nm(t)}邊境布防將取消`)}
  const n=S.units.filter(u=>u.tag===pl&&!u.sea&&inT(u.p)).length;if(n)L.push(`我國有 ${n} 個師在${nm(t)}境內,會退回己方戰線、從海上撤回或被俘(戰報裡有結果)`);
  const aid=typeof chronAidLine==='function'?chronAidLine(t):'';return `${nm(t)}${why}。${aid}${L.length?'\n'+L.map(x=>'・'+x).join('\n'):''}`}
function apAlly(msg){if(msg&&typeof window!=='undefined'&&window.autoPauseHit)window.autoPauseHit('ally',msg,true)}
function apWorld(msg){if(typeof window!=='undefined'&&window.autoPauseHit)window.autoPauseHit('world',msg,false)}
/* 靠國策加入別人的陣營(0.48.3,所有國家相同):先問陣營領袖。電腦領袖照舊答應,只有「共產與法西斯」、正在交戰或曾經交戰時拒絕;玩家當領袖時跳出視窗決定。
   yes:加入之後要接著做的事(例如參加盟友的戰爭)。CAPT=oldjf 恢復直接加入 */
function joinAsk(t,fk,yes){const N=N_(t),f=S.fac[fk];if(!N||!f||N.fac===fk)return;const go=()=>{if(!N.alive||!S.fac[fk]||N.fac===fk||f.m.some(m=>atWar(m,t)))return;joinFaction(t,fk);if(yes)yes()};
  const L=N_(f.leader);if(!S.exp||window.CAPT==='oldjf'||!L||!L.alive||L.tag===t||N.over)return go();
  if(L.ai){const bad=f.m.some(m=>atWar(m,t))||N.ideo==='com'&&L.ideo==='fas'||N.ideo==='fas'&&L.ideo==='com'||foughtWith(t,f.leader);if(bad){log(`${nm(f.leader)}拒絕${nm(t)}加入${f.n}。`,t===S.player?'warn':'');return}return go()}
  const w=N.war.filter(e=>alive(e)&&N_(e).major),dv=S.units.filter(u=>u.tag===t).length;
  ask(f.leader,`${nm(t)}希望加入${f.n}`,`${nm(t)}要求加入我們的陣營。${nm(t)}有 ${dv} 個師${w.length?`,正在和${w.map(nm).join('、')}交戰`:',目前沒有和大國交戰'}。\n\n・同意:${nm(t)}成為盟友,之後任何一方遭到攻擊,其他成員都會參戰;已經在為它打仗時,要不要再多打一國由各國自己決定。不會自動加入它現在的戰爭。${nbNote(t,fk)}${yes?`\n・${nm(t)}加入後會立刻參加我們正在打的戰爭。`:''}\n・拒絕:${nm(t)}留在陣營外,不影響數值。之後仍可以在外交頁邀請。`,[['同意',go],['拒絕',()=>log(`我國拒絕${nm(t)}加入${f.n}。`,'')]],0)}
function joinFaction(t,fk,quiet){const N=N_(t);if(!N||!S.fac[fk]||N.fac===fk||exitLock(t))return;const ov=N.over;if(ov&&alive(ov)&&N_(ov).fac!==fk)return;
  const old=N.fac?S.fac[N.fac].m.slice():null;if(N.fac)leaveFaction(t,true);S.fac[fk].m.push(t);N.fac=fk;
  /* 傀儡國的外交跟著宗主國:宗主國加入陣營,傀儡國一起加入 */for(const X of Object.values(S.nations))if(X.alive&&X.over===t&&X.fac!==fk)joinFaction(X.tag,fk,true);
  // 防禦性同盟:加入陣營不會自動加入盟友進行中的戰爭(之後遭到攻擊時盟友才會參戰);要不要參戰由國策或事件決定。本土和敵國接壤的,隔天會問要不要一起打
  if(!N.over)nbAsk(t);
  if(!quiet){log(`${nm(t)}加入了${S.fac[fk].n}。`,(t===S.player||allied(S.player,t))?'big':'');if(t!==S.player)apWorld(`${nm(t)}加入了${S.fac[fk].n}。`)}
  for(const X of Object.values(S.nations))if(X.over===t&&X.alive&&X.fac!==fk)joinFaction(X.tag,fk,quiet);
  if(old)exitEvac(t,old);evictStranded()}
function leaveFaction(t,keep,noMsg/* 投降時另有通知,不重複 */,noEv/* 馬上要加入別的陣營:先不撤部隊,由 joinFaction 處理 */){const N=N_(t);if(!N.fac)return;const fk0=N.fac,old=S.fac[fk0].m.slice();
  const allyMsg=S.player&&t!==S.player&&!keep&&!noMsg&&N_(S.player).fac===fk0?allyExitNote(t,`退出了${S.fac[fk0].n}`):null;
  /* 宗主國退出陣營,傀儡國一起退出(之後宗主國加入哪個陣營,傀儡國也跟著) */for(const X of Object.values(S.nations))if(X.alive&&X.over===t&&X.fac===fk0)leaveFaction(X.tag,true);
  const f=S.fac[N.fac];f.m=f.m.filter(x=>x!==t);if(f.leader===t&&f.m.length)f.leader=f.m.sort((a,b)=>N_(b).cMil-N_(a).cMil)[0];if(!f.m.length)delete S.fac[N.fac];N.fac=null;if(!keep&&!noEv){if(!noMsg)exitEvac(t,old);evictStranded()}if(allyMsg)apAlly(allyMsg)}
// 停戰後停在中立國領土上的部隊,移到最近、還有補給空位的本國或盟國省份(所有國家相同;原本一律送回首都,例如義大利的美軍瞬間回到華盛頓)
function nearSweep(){const by={};for(const u of S.units){if(u.sea||!N_(u.tag)||canEnter(u.tag,u.p))continue;(by[u.tag+'|'+u.p]=by[u.tag+'|'+u.p]||[]).push(u)}
  sweepTo(by,(k,L)=>`停戰後,${k} 個師離開對方領土,撤到最近的我方或盟國省份:${L}。`)}
function sweepTo(by,txt){const cnt={};for(const u of S.units)if(!u.sea)cnt[u.p]=(cnt[u.p]||0)+1;
  const n={};for(const k in by){const us=by[k],tag=us[0].tag,p0=us[0].p;const L=[];for(let i=0;i<NL;i++)if(friendly(tag,i)&&!hostileUnits(tag,i).length)L.push([i,km(p0,i)]);L.sort((x,y)=>x[1]-y[1]);let j=0;
    for(const u of us){while(j<L.length&&(cnt[L[j][0]]||0)>=provCap(L[j][0]))j++;const p=j<L.length?L[j][0]:L.length?L[0][0]:deployProv(N_(tag));if(p<0)continue;cnt[p]=(cnt[p]||0)+1;u.p=p;u.path=[];u.att=null;u.prog=0;if(tag===S.player)n[p]=(n[p]||0)+1}}
  const ks=Object.keys(n).sort((a,b)=>n[b]-n[a]);if(ks.length)log(txt(ks.reduce((s,k)=>s+n[k],0),ks.slice(0,4).map(k=>`${pname(+k)} ${n[k]} 師`).join('、')+(ks.length>4?' 等':'')),'warn','mil');rebuildIndex()}
// 陣營改變後,停在「已經不是盟友、也沒有交戰」的領土上的部隊撤回本國(和約後的處理相同),所有國家一樣
/* 退出陣營時,留在前盟友領土上的部隊(0.56,所有國家相同,和盟友投降時的規則一樣;CAPT=oldexit 恢復成直接回國):
   沿著沒有敵軍的路走得回自己或盟友的省份就撤回(組織度歸零);不行、但在海邊或離海一步,附近海域不是敵方優勢,而且有航線回國:從海上撤回(兵力剩一半);都沒有就被俘。
   t 退出(附屬國一起)、old 原本的成員:t 的部隊在前盟友境內、前盟友的部隊在 t 境內都算 */
const exFam=t=>new Set(Object.values(S.nations).filter(X=>X.alive&&(X.tag===t||X.over===t)).map(X=>X.tag));
function exitWay(u,isEx,cnt){const ok=q=>S.prov[q].c===u.tag||withus(u.tag,S.prov[q].c)&&!isEx(u.tag,S.prov[q].c);const seen=new Set([u.p]);let fr=[u.p],near=null;
  while(fr.length){const nf=[];for(const x of fr)for(const q of NB[x]){if(q>=NL||seen.has(q))continue;seen.add(q);if(hostileAt(u.tag,q))continue;if(ok(q)){if(near==null)near=q;if((S.at[q]||[]).filter(v=>!v.sea).length+(cnt[q]||0)<provCap(q))return{k:'land',p:q};nf.push(q)}else if(isEx(u.tag,S.prov[q].c))nf.push(q)}fr=nf;if(near!=null&&seen.size>400)break}
  if(near!=null)return{k:'land',p:near};const home=deployProv(N_(u.tag));if(home<0||!ok(home))return null;
  return [u.p,...NB[u.p]].some(q=>q<NL&&(q===u.p||isEx(u.tag,S.prov[q].c))&&P[q].s.length&&P[q].s.some(z=>{const c=seaControl(u.tag,z);return c.en<=c.mine})&&seaEvacRoute(u.tag,q,home))?{k:'sea',p:home}:null}
function exitPlan(t,old){const fam=exFam(t),O=new Set(old),isEx=(x,c)=>O.has(x)&&O.has(c)&&fam.has(x)!==fam.has(c),cnt={},L=[];for(const u of S.units){if(u.sea||!N_(u.tag)||!N_(u.tag).alive)continue;const c=S.prov[u.p].c;if(!isEx(u.tag,c)||atWar(u.tag,c))continue;const w=exitWay(u,isEx,cnt);if(w&&w.k==='land')cnt[w.p]=(cnt[w.p]||0)+1;L.push([u,w])}return L}
/* 按「退出陣營」之前給玩家看的:{n,land,sea,lost,ps 會被俘的省份} */
function exitPreview(t){const f=factionOf(t),r={n:0,land:0,sea:0,lost:0,ps:[]};if(!f)return r;for(const[u,w]of exitPlan(t,f.m)){if(u.tag!==t)continue;r.n++;if(!w){r.lost++;if(!r.ps.includes(u.p))r.ps.push(u.p)}else r[w.k]++}return r}
function exitEvac(t,old){if(!S.exp||typeof window!=='undefined'&&window.CAPT==='oldexit')return;const L=exitPlan(t,old);if(!L.length)return;const out={},dead=new Set();for(const[u,w]of L){const r=out[u.tag]=out[u.tag]||{land:0,sea:0,lost:0};if(u.cv)cvCancel(N_(u.tag),u);u.path=[];u.att=null;u.prog=0;
    if(w){r[w.k]++;u.p=w.p;u.org=0;if(w.k==='sea')u.str*=.5}else{r.lost++;dead.add(u);const N=N_(u.tag);N.stat.capt=(N.stat.capt||0)+1}}
  if(dead.size)S.units=S.units.filter(u=>!dead.has(u));
  for(const k in out){const r=out[k];if(k!==S.player&&t!==S.player&&!allied(S.player,k))continue;log(`${nm(t)}退出陣營:${nm(k)}留在前盟友領土上的部隊${[r.land?`撤回己方 ${r.land} 師`:'',r.sea?`從海上撤回本國 ${r.sea} 師(兵力剩一半)`:'',r.lost?`被俘 ${r.lost} 師`:''].filter(Boolean).join('、')}。`,k===S.player?'big':'','mil')}
  rebuildIndex()}
function evictStranded(){const n={},by={};for(const u of S.units){if(u.sea||!N_(u.tag))continue;const c=S.prov[u.p].c;if(c===u.tag||withus(u.tag,c)||atWar(u.tag,c))continue;
    if(S.exp&&window.CAPT!=='oldevict'){(by[u.tag+'|'+u.p]=by[u.tag+'|'+u.p]||[]).push(u);continue}
    const p=deployProv(N_(u.tag));if(p<0)continue;u.p=p;u.path=[];u.att=null;u.prog=0;n[u.tag]=(n[u.tag]||0)+1}
  if(Object.keys(by).length){sweepTo(by,(k,L)=>`陣營或戰爭狀態改變,${k} 個師不能再留在當地,撤到最近的我方或盟國省份:${L}。`);return}
  if(Object.keys(n).length){rebuildIndex();if(n[S.player])log(`陣營改變:${n[S.player]} 個師團停在已不是盟友的領土上,已撤回${pname(deployProv(N_(S.player)))}。`,'warn')}}
// 加入意願(0.45,所有國家相同):和平中的國家不會只因為意識形態相同就加入陣營,要真的感到威脅。滿 INV_NEED 分才答應
const INV_NEED=65,INV_W={wt:.5,ideo:20,nb:15,ate:10,dem:30,guar:10,neu:-40,ret:10,aid:10,trial:-15,mercy:15,vis:5,old:5,sv:5};
/* 1930 年代公開宣布中立的國家(比利時 1936 年退出法比軍事同盟);自己被捲入戰爭後不再算 */const TRAD_NEUTRAL=new Set(['BEL','NET','LUX','NOR','DEN','SWE','SWI']);
/* 索取領土的決議 → 對象 */const DEMAND_DEC={ger_press_aus:'AUS',ger_sudeten:'CZE'};
function demandsOn(x,t){const X=N_(x);if(!X||!X.alive)return false;if(X.just&&X.just.tgt===t||X.justDone&&X.justDone.tgt===t&&X.justDone.until>=S.day)return true;
  return(X.decUnl||[]).some(d=>DEMAND_DEC[d]===t&&!(d==='ger_sudeten'&&S.fired.munichOK))}
let _homeNb=null;/* 開局時哪些國家互相接壤 */function homeNb(){if(_homeNb)return _homeNb;const M={};for(let i=0;i<NL;i++)for(const q of NB[i])if(q<NL&&P[i].tag&&P[q].tag&&P[i].tag!==P[q].tag)(M[P[i].tag]=M[P[i].tag]||new Set()).add(P[q].tag);return _homeNb=M}
/* x 併吞過 t 的鄰國:那個國家已經不存在,而且 x 擁有它的本土 */function ateNb(x,t){const H=homeNb()[t];if(!H)return null;for(let i=0;i<NL;i++){const a=P[i].tag;if(S.prov[i].o===x&&a!==x&&H.has(a)&&!alive(a))return a}return null}
function inviteScore(t,fk){const N=N_(t),f=S.fac[fk],L=N_(f.leader);const parts=[[`世界緊張度 ${Math.round(S.wt)}%`,S.wt*INV_W.wt]];
  if(N.ideo===L.ideo)parts.push([`和${nm(f.leader)}意識形態相同`,INV_W.ideo]);
  /* 威脅:不在這個陣營裡、意識形態不同的大國;接壤,或正在索取領土。有好幾個時取最嚴重的一個 */let best=null;
  for(const X of Object.values(S.nations)){if(!X.alive||!X.major||X.tag===t||f.m.includes(X.tag)||X.ideo===N.ideo)continue;const nb=borders(t,X.tag),dem=demandsOn(X.tag,t);if(!nb&&!dem)continue;const p=[];
    if(nb){p.push([`和${nm(X.tag)}接壤(意識形態不同的大國)`,INV_W.nb]);const e=ateNb(X.tag,t);if(e)p.push([`${nm(X.tag)}併吞了鄰國${NATION_DEF[e][0]}`,INV_W.ate])}
    if(dem)p.push([`${nm(X.tag)}正在索取領土或準備宣戰`,INV_W.dem]);const v=p.reduce((a,x)=>a+x[1],0);if(!best||v>best.v)best={v,p}}
  if(best)parts.push(...best.p);
  const g=f.m.filter(m=>N_(m).guar.includes(t)&&!guarDistrust(N_(m)));if(g.length)parts.push([`${g.slice(0,2).map(nm).join('、')}保證它的獨立`,INV_W.guar]);
  const rb=f.m.filter(m=>N_(m).retB&&N_(m).retB[t]!=null&&!(N_(m).af&&N_(m).af.b&&N_(m).af.b[t]));if(typeof afInv==='function')parts.push(...afInv(t,f));if(typeof bwInv==='function')parts.push(...bwInv(t,f));if(typeof rdtInv==='function')parts.push(...rdtInv(t,f));if(rb.length)parts.push([`${rb.slice(0,2).map(nm).join('、')}歸還過它的領土`,INV_W.ret]);
  const ab=f.m.filter(m=>N_(m).aidB&&N_(m).aidB[t]!=null);if(ab.length)parts.push([`${ab.slice(0,2).map(nm).join('、')}援助過它的重建`,INV_W.aid]);
  for(const [k,x,w] of [['trialB','公開審判過它',INV_W.trial],['mercyB','不再追究它的戰爭責任',INV_W.mercy],['visB','派人看過它的重建',INV_W.vis],['oldB','停戰後邀請過它來訪',INV_W.old]]){const l=f.m.filter(m=>N_(m)[k]&&N_(m)[k][t]!=null);if(l.length)parts.push([l.slice(0,2).map(nm).join('、')+x,w])}
  if(typeof d8Visit==='function'){const l=f.m.filter(m=>d8Visit(m,t));if(l.length)parts.push([`${l.slice(0,2).map(nm).join('、')}的國事訪問`,INV_W.sv])}
  if(typeof takInv==='function')parts.push(...takInv(t,f));if(typeof cpxInv==='function')parts.push(...cpxInv(t,f));if(typeof smxInv==='function')parts.push(...smxInv(t,f));
  if(TRAD_NEUTRAL.has(t)&&!N.war.length)parts.push(['傳統中立國',INV_W.neu]);
  const raw=parts.reduce((a,x)=>a+x[1],0);return{s:Math.floor(raw+1e-9),ok:raw>=INV_NEED-1e-9,parts}}
/* 保證獨立(0.45,所有國家相同):自己按的保證每天扣 GUAR_PP 政治點數(N.guarB 記下日期),國策和事件給的不扣。
   取消:戰爭支持 −GUAR_WS;對方正受到威脅(有國家在索取領土、製造戰爭藉口或準備進攻)時再扣穩定度 −GUAR_STAB;GUAR_BRK 天內其他受保證國的加入意願不算我國的保證 */
const GUAR_PP=.2,GUAR_WS=.05,GUAR_STAB=.05,GUAR_BRK=180;
const guarPaid=(N,t)=>!!(N.guarB&&N.guarB[t]!=null&&N.guar.includes(t));
function guarUpkeep(N){if(!N.guarB)return 0;let k=0;for(const t of N.guar)if(N.guarB[t]!=null&&alive(t)&&!allied(N.tag,t)&&!atWar(N.tag,t))k++;/* 已經同陣營或互相交戰的不算 */return k*GUAR_PP}
const guarDistrust=N=>N.guarBrk!=null&&S.day-N.guarBrk<GUAR_BRK;
function guarThreat(t){return Object.values(S.nations).some(X=>X.alive&&X.tag!==t&&!atWar(X.tag,t)&&(demandsOn(X.tag,t)||planTarget(X)===t))}
/* 不能主動宣戰的國家,也不能自己按「保證獨立」(0.50,所有國家相同):保證等於預先答應參戰,原本可以繞過宣戰限制。國策與事件給的保證不受影響 */
/* 同一條規則也管加入陣營:不能自己申請,也不能被邀請(國策與事件直接加入的不受影響) */
/* 單獨停戰而退出陣營:EXIT_CD 天內不能再加入任何陣營(原本還有共同敵人就會馬上被拉回去;成為附屬國時跟著宗主國,不受限)。所有國家相同;CAPT=oldexit4 關閉。回傳還有幾天 */
const EXIT_CD=180;function exitLock(t){const N=N_(t);return !S.exp||!N||N.exitD==null||N.over&&alive(N.over)||capOff('oldexit4')?0:Math.max(0,EXIT_CD-(S.day-N.exitD))}
const facLock=N=>!!(S.exp&&mods(N).noDeclare);
const noDecN=N=>{const L=(N.spirits||[]).filter(x=>SPIRITS[x.id]&&SPIRITS[x.id].m&&SPIRITS[x.id].m.noDeclare).map(x=>SPIRITS[x.id].n);return L.length?`「${L.join('、')}」`:'國家精神'};
/* 附屬國沒有獨立可以保證(0.67.1,所有國家相同):不能新增;保證之後才變成附屬國的自動失效,不算毀約。CAPT=oldguar 恢復 */
const guarSubj=t=>{const X=N_(t);return !!(S.exp&&X&&X.over&&alive(X.over)&&!(typeof window!=='undefined'&&window.CAPT==='oldguar'))};
function guarLapse(){for(const X of Object.values(S.nations)){if(!X.alive||!X.guar||!X.guar.length)continue;for(const t of X.guar.slice()){if(!guarSubj(t))continue;X.guar=X.guar.filter(x=>x!==t);if(X.guarB)delete X.guarB[t];if(X.tag===S.player)log(`${nm(t)}成為${nm(N_(t).over)}的附屬國,我國對它的獨立保證自動失效(不算毀約,沒有代價)。`,'warn')}}}
function guarWhy(N,t){return t&&guarSubj(t)?`${nm(t)}是${N_(t).over===N.tag?'我國':nm(N_(t).over)}的附屬國,沒有獨立可以保證`:facLock(N)?`${noDecN(N)}期間不能主動宣戰,也不能保證別國獨立(保證等於答應參戰)`:''}
function guarAdd(N,t){if(N.guar.includes(t))return;N.guar.push(t);(N.guarB=N.guarB||{})[t]=S.day}
function guarDrop(N,t){const thr=guarThreat(t);N.guar=N.guar.filter(x=>x!==t);if(N.guarB)delete N.guarB[t];(N.guarBrkT=N.guarBrkT||{})[t]=S.day;N.guarBrk=S.day;N.ws=Math.max(0,(N.ws||0)-GUAR_WS);if(thr)N.stab=Math.max(0,(N.stab||0)-GUAR_STAB);return thr}
/* 誰最可能進攻 t:只用公開的事(索取領土、製造藉口、接壤的不同意識形態大國、併吞過它的鄰國) */
function guarFoes(N,t){const T=N_(t),l=[];for(const X of Object.values(S.nations)){if(!X.alive||X.tag===t||X.tag===N.tag||X.over||allied(X.tag,t)||atWar(X.tag,t))continue;let v=0,w=[];if(demandsOn(X.tag,t)){v+=30;w.push('正在索取領土或準備宣戰')}
    if(X.major&&X.ideo!==T.ideo&&borders(t,X.tag)){v+=15;w.push('接壤的大國');if(ateNb(X.tag,t)){v+=10;w.push('併吞過它的鄰國')}}/* 只是接壤,沒有索取領土、也沒併吞過鄰國的,不算威脅 */if(v>15)l.push({t:X.tag,v,w:w.join('、')})}return l.sort((a,b)=>b.v-a.v).slice(0,2)}
function guarText(N,t){const T=N_(t),me=N.tag,nms=l=>l.slice(0,5).map(nm).join('、')+(l.length>5?` 等 ${l.length} 國`:''),dv=x=>S.units.reduce((a,u)=>a+(u.tag===x&&!u.sea?1:0),0);
  const fb=factionOf(t),w=new Set(fb?fb.m.filter(x=>x!==t&&alive(x)):[]);for(const X of Object.values(S.nations))if(X.alive&&X.tag!==me&&X.tag!==t&&X.guar.includes(t))w.add(X.tag);w.delete(me);
  const fa=factionOf(me),no=fa?fa.m.filter(x=>x!==me&&alive(x)&&!w.has(x)):[],fo=guarFoes(N,t),fal=fo.filter(x=>allied(x.t,me)).map(x=>x.t),nap=Object.values(S.nations).filter(X=>X.alive&&X.tag!==t&&hasNap(me,X.tag)&&!allied(X.tag,t)).map(X=>X.tag),wr=T.war.filter(alive);
  return `要保證${nm(t)}的獨立嗎?\n\n・${nm(t)}第一次被攻擊時,我國一定參戰,到時候不會再問一次。\n・我國已經在為它打仗時,又有別的國家加入進攻:要不要多打一國,到時候由我國決定。不打不算毀約,沒有代價。${coopOn()?`\n・和同一個敵國交戰期間,兩國的部隊可以進入對方領土、在那裡補給、一起守。${nm(t)}投降時還在它境內的師,可能撤不出來。`:''}${wr.length?`\n・它正在和${nms(wr)}交戰:保證只管以後的新戰爭,現在不會參戰。`:''}${nap.length?`\n・我國和${nms(nap)}有互不侵犯條約:它們進攻時,我國不會參戰。`:''}${fal.length?`\n・其中${nms(fal)}是我國的盟友,這份保證擋不住。`:''}${fa&&gaOn()?`\n・同陣營的盟友進攻它時:我國不會和盟友開戰,保證自動結束,沒有懲罰。跟著盟友打它才算毀約(戰爭支持 −${Math.round(GUAR_WS*100)}%、穩定度 −${Math.round(GUAR_STAB*100)}%)。想幫它,要先退出陣營。`:''}\n・會一起保護它的國家:${w.size?nms([...w]):'沒有'}${no.length?`\n・不會跟著參戰的盟友:${nms(no)}(陣營只保護被攻擊的成員)`:''}\n・目前最可能進攻它的國家:${fo.length?fo.map(x=>`${nm(x.t)}(${x.w},${dv(x.t)} 師)`).join('、')+`。我國 ${dv(me)} 師,${nm(t)} ${dv(t)} 師`:'看不出來'}\n・它如果被併入或割讓領土,保證可能直接失效。\n\n代價:維持期間每天 −${GUAR_PP} 政治點數。取消時戰爭支持 −${Math.round(GUAR_WS*100)}%;在它受到威脅時取消,穩定度再 −${Math.round(GUAR_STAB*100)}%。${fa?`\n好處:它加入我國陣營的意願 +${INV_W.guar}。`:''}`}
/* 保證成立當天的回電(遊戲寫的,不是史料原文) */
const GUAR_RE={CZE:'「我們把貴國的聲明唸給全國聽了。請務必記得。」',POL:'「聲明收到了。我們已經放進檔案櫃,和其他幾國的放在一起。」',AUS:'「謝謝。最近願意這樣說的國家不多。」',CHI:'「來電已經譯好,抄送各部隊。」'},GUAR_GEN=['「聲明收到。外交部今天晚一點才熄燈。」','「我們已經把貴國大使館的電話,抄在總理桌上。」','「謝謝。希望這份聲明永遠用不到。」'];
function guarReply(t,again){if(again)return'「這是貴國的第二份聲明。第一份,我們也還留著。」';return GUAR_RE[t]||GUAR_GEN[[...t].reduce((a,c)=>a+c.charCodeAt(0),0)%GUAR_GEN.length]}
/* 保證成立當天的回電:外交頁和國策共用 */
function guarMail(t,again){const x=guarReply(t,again);log(`${nm(t)}來電:${x}`,'');mailAdd(t,`${nm(t)}來電`,x);chron(`${nm(t)}來電:${x}`,'mail');if(typeof window!=='undefined'&&window.ltrShow)window.ltrShow(t,`${nm(t)}來電`,x)}
const invScoreText=r=>`加入意願 ${r.s} / ${INV_NEED}(${r.parts.map(([n,v])=>`${n} ${v<0?'−':'+'}${Math.abs(Math.round(v))}`).join(';')})`;
/* 以前和陣營成員打過仗就不加入。例外(0.47,所有國家相同;CAPT=oldjoin 恢復):那個成員後來投降了,或已經是別國的附屬國(例如戰敗後被扶植的德國),或已經倒戈過來,不算 */
function foughtWith(t,m){const d=S.warStart&&S.warStart[[m,t].sort().join('-')];if(d==null)return false;if(!S.exp||window.CAPT==='oldjoin')return true;return !(N_(m).over||(S.caps||[]).some(c=>c.t===m&&c.d>=d)||defected(m))}
/* 倒戈(0.48.4,所有國家相同):和現在陣營的領袖打過仗,後來卻加入同一陣營(例如 1943 年的義大利)。CAPT=olddef 恢復 */
function defected(m){const f=N_(m).fac&&S.fac[N_(m).fac];return !!f&&f.leader!==m&&window.CAPT!=='olddef'&&!!S.warStart&&S.warStart[[m,f.leader].sort().join('-')]!=null}
function aiAcceptInvite(t,fk,apply){const N=N_(t),f=S.fac[fk];if(!f||N.fac||N.war.some(e=>f.m.includes(e)))return false;if(facLock(N)||exitLock(t))return false;const L=N_(f.leader);
  // 共產與法西斯互不結盟;曾和陣營成員交戰過的國家不加入(例如政變後的蘇聯被拉進軸心國)
  if(N.ideo==='com'&&L.ideo==='fas'||N.ideo==='fas'&&L.ideo==='com')return false;
  if(f.m.some(m=>foughtWith(t,m)))return false;
  /* 電腦受邀:沒有共同敵人時看「加入意願」分數(0.45,所有國家相同)。apply=對方主動申請加入,意願不是問題,照舊只看意識形態與威脅。CAPT=oldinv 恢復 */const sc=!apply&&S.exp&&window.CAPT!=='oldinv';
  if(!sc&&N.ideo===L.ideo)return true;
  // 共同敵人(共產國家和非共產國家只並肩作戰、不結盟,例如英美與蘇聯;流亡政府不會加入共產國際)
  if(N.war.some(e=>f.m.some(m=>atWar(m,e)))&&(N.ideo==='com')===(L.ideo==='com'))return true;
  if(sc)return inviteScore(t,fk).ok;
  // 受威脅
  const threat=Object.values(S.nations).some(X=>X.alive&&X.major&&X.ideo!==N.ideo&&X.war.length&&!f.m.includes(X.tag)&&borders(t,X.tag));
  if(threat&&S.wt>40&&L.ideo!=='com'&&N.ideo!=='com')return true;
  return S.wt>70&&N.ideo==='dem'&&L.ideo==='dem'}
// 申請加入陣營不會被接受的原因(空字串 = 會被接受);外交頁用來顯示灰色按鈕與說明
// 邀請加入陣營(電腦與玩家相同):政治點數 25 + 對方的師數、世界緊張度 +2%;已經和我方有共同敵人的國家只要 25
const INVITE_PP=25;
function inviteCost(t,fk){const f=S.fac[fk];if(!S.exp||window.CAPT==='oldinv'||!f||N_(t).war.some(e=>f.m.some(m=>atWar(m,e))))return INVITE_PP;return INVITE_PP+S.units.filter(u=>u.tag===t).length}
// 對方不接受的原因(空字串 = 會接受)
function inviteWhy(t,fk,apply){const N=N_(t),f=S.fac[fk];if(!N||!f)return '陣營不存在';if(N.fac)return `${nm(t)}已經在${S.fac[N.fac].n}裡`;{const d=smxShut(t);if(d)return `${nm(t)}決定誰也不靠,還要 ${d} 天才會考慮加入陣營`}{const d=exitLock(t);if(d)return `${nm(t)}剛單獨停戰、退出陣營,還要 ${d} 天才能再加入陣營`}
  if(facLock(N))return `${noDecN(N)}期間不能主動宣戰,也不能加入陣營`;const ew=N.war.filter(e=>f.m.includes(e));if(ew.length)return `正在和陣營成員${ew.map(nm).join('、')}交戰`;const L=N_(f.leader);
  if(N.ideo==='com'&&L.ideo==='fas'||N.ideo==='fas'&&L.ideo==='com')return '共產與法西斯互不結盟';
  const fought=f.m.filter(m=>foughtWith(t,m));if(fought.length)return `曾經和${fought.map(nm).join('、')}交戰`;
  if(aiAcceptInvite(t,fk,apply))return '';
  if(N.war.some(e=>f.m.some(m=>atWar(m,e))))return '共產國家和非共產國家只會並肩作戰,不會因為共同的敵人加入對方的陣營';
  if(!apply&&S.exp&&window.CAPT!=='oldinv')return `還沒有感到足夠的威脅。${invScoreText(inviteScore(t,fk))}。和我方有共同的敵人時會直接答應`;
  return `意識形態不同(${IDEO[N.ideo]}／${IDEO[L.ideo]}),沒有共同的敵人,也不符合「受威脅」條件(與交戰中的不同意識形態大國接壤、世界緊張度 40% 以上,且雙方都不是共產主義)`}
function payInvite(N,t){N.pp=(N.pp||0)-inviteCost(t,N.fac);S.wt=Math.min(100,S.wt+2)}
function joinWhy(t,fk){const N=N_(t),f=S.fac[fk];if(!f)return '這個陣營已不存在。';if(N.fac)return `你已經在${S.fac[N.fac].n}裡,要先退出。`;{const d=smxShut(t);if(d)return `我國選了「這次誰也不靠」,還要 ${d} 天才能加入陣營。`}{const d=exitLock(t);if(d)return `我國剛單獨停戰、退出陣營,還要 ${d} 天才能再加入陣營。`}
  const ew=N.war.filter(e=>f.m.includes(e));if(ew.length)return `你正在和陣營成員${ew.map(nm).join('、')}交戰。`;if(facLock(N))return `${noDecN(N)}期間不能主動宣戰,也不能自己加入陣營。`;const w=inviteWhy(t,fk,true);if(!w)return '';
  return `${nm(f.leader)}(陣營領袖)不接受:${w}。`}
function borders(a,b){for(let i=0;i<NL;i++){if(S.prov[i].c!==a)continue;for(const q of NB[i])if(S.prov[q].c===b)return true}return false}
// 附庸國的戰爭由宗主國決定:宗主國還在打,附庸國不單獨投降(本土全部被佔領除外)
function subjBound(N){return!!(N.over&&alive(N.over)&&N_(N.over).war.length&&N.provs>0)}
function checkCapitulation(t){const N=N_(t);if(!N||!N.alive)return;refreshAll();capLoseTick(N);if(subjBound(N))return;
  if(S.exp){const si=surrenderInfo(N);if(N.provs===0||si.total>=si.thr)capitulate(t);return}
  const capLost=S.prov[N.capital].c!==t&&!allied(t,S.prov[N.capital].c);const ratio=N.vpLost/Math.max(1,N.vpOwn);
  const big=t==='SOV'||t==='CHI';const sb=N.stab!=null&&N.stab<.5&&t!=='CHI'?(.5-N.stab)*.3:0;
  // 中國:首都失守後遷都內陸繼續抗戰,只有幾乎全境淪陷才投降
  if(t==='CHI'){if(ratio>=.96||N.provs===0)capitulate(t);return}
  if((capLost&&ratio>=(t==='CHI'?.9:big?.72:t==='FRA'?.25:.5)-sb)||ratio>=(t==='CHI'?.96:big?.9:.8)-sb||N.provs===0)capitulate(t)}
// ---------- 投降進度與抗戰意志(測試版,所有國家同一套規則) ----------
// 進度 = 失去「本土」勝利點比例×90(殖民地不算,區分見 colonial;本土全丟 + 首都失守 = 110,所有國家相同;想流亡續戰要靠抗戰意志提高門檻) + 首都失守 20(30 天內升到 30) + 這場戰爭被殲滅的師團比例×30 + 穩定度低於 50% 時每少 1% 加 0.5(最多 25)
// 門檻 = 100 ×(1 + 抗戰意志);抗戰意志平常為 0,只來自國家精神(國策、事件給予)
const SURR_W={vp:90,cap:20,army:30,pol:25};
/* 首都失守越久,人民和政府越撐不住(所有國家相同,玩家也一樣):剛失守 20 分,30 天內每天平均增加,最多 30 分;收復就重新計算。
   N.capLD=首都失守的第一天,每週檢查與省份易手時更新。CAPT=oldcapl 恢復固定 20 分 */
const SURR_CAPX=10,SURR_CAPD=30;const capLoseDays=N=>N.capLD==null?0:Math.max(0,S.day-N.capLD);
const surrCap=N=>SURR_W.cap+(S.exp&&!(typeof window!=='undefined'&&window.CAPT==='oldcapl')?SURR_CAPX*Math.min(1,capLoseDays(N)/SURR_CAPD):0);
function capLoseTick(N){const L=p=>p!=null&&S.prov[p]&&S.prov[p].c!==N.tag&&!allied(N.tag,S.prov[p].c);if(N.war.length&&(L(N.capital)||L(N.cap0))){if(N.capLD==null)N.capLD=S.day}else if(N.capLD!=null)N.capLD=null}
function surrenderInfo(N){const vpA=N.vpLost/Math.max(1,N.vpOwn);/* 全國比例:只用來扣掉穩定度裡失地的部分 */const vp=N.hOwn>0?N.hLost/N.hOwn:vpA;
  const capOf=p=>p!=null&&S.prov[p]&&S.prov[p].c!==N.tag&&!allied(N.tag,S.prov[p].c);const capLost=capOf(N.capital)||capOf(N.cap0);
  const dead=Math.max(0,N.stat.lostDiv-(N._lw0||0)),cur=S.units.filter(u=>u.tag===N.tag).length,army=dead/Math.max(1,dead+cur);
  const st=Math.min(1,(N.stab!=null?N.stab:.5)+vpA*.5)/* 投降的政治項目不再算「失去勝利點」造成的穩定度下降:勝利點已經在上面的 vp 項目算過一次 */;
  const parts={vp:vp*SURR_W.vp,cap:capLost?surrCap(N)*(S.exp&&mods(N).capHalf?.5:1):0,/* 國策「帝國繼續作戰」等:首都項目減半 */army:army*SURR_W.army,pol:Math.min(SURR_W.pol,Math.max(0,.5-st)*50)};
  const will=mods(N).will||0;const total=parts.vp+parts.cap+parts.army+parts.pol;
  return{parts,total,thr:100*Math.max(.3,1+will),will,dead,army,vp,capLost,st}}
// 每週檢查交戰國(兵敗、穩定度下降也可能導致投降,不只是失去省份)
function surrenderWeekly(){for(const N of Object.values(S.nations))if(N.alive)capLoseTick(N);let any=false;for(const N of Object.values(S.nations))if(N.alive&&N.war.length){any=true;break}if(!any)return;refreshAll();farPeaceWeekly();if(typeof pnWeekly==='function')pnWeekly();
  for(const N of Object.values(S.nations)){if(!N.alive||!N.war.length||subjBound(N))continue;const si=surrenderInfo(N);if(N.provs===0||si.total>=si.thr)capitulate(N.tag)}}
/* 沒到門檻就不能四捨五入成「100/100」 */function siN(si){const th=Math.round(si.thr);return si.total>=si.thr?Math.max(th,Math.round(si.total)):Math.min(th-1,Math.round(si.total))}
/* 投降讓世界緊張度上升多少:大國 10;其他國家看大小 = 勝利點 ÷ 20,最多 3(原本不分大小都是 3,地方勢力投降和波蘭投降一樣多)。
   勝利點算本土,沒有本土資料的(例如戰時新成立的政權)算投降當下擁有的土地。所有國家相同;CAPT=oldcapwt 恢復 */
const CAPWT_VP=20,CAPWT_MAX=3;
function capWt(N,own){if(N.major)return 10;if(window.CAPT==='oldcapwt')return CAPWT_MAX;return Math.min(CAPWT_MAX,Math.max(N.vpOwn||0,(own||[]).reduce((a,i)=>a+PV[i],0))/CAPWT_VP)}
function capitulate(t){const N=N_(t);if(!N.alive)return;/* 衣索比亞向義大利投降 = 「衣索比亞戰爭結束」事件(整個併入義屬東非);原本會走和平會議,留下一個還有軍隊的殘國 */if(S.exp&&t==='ETH'&&alive('ITA')&&atWar('ITA','ETH')&&!S.fired.eth&&typeof EVX!=='undefined'&&EVX.eth){S.fired.eth=true;S.firedD.eth=S.day;EVX.eth.run();return}const wars0=N.war.slice();/* 結算用:投降當下的盟友與敵國(投降後陣營會改變) */if(t===S.player)S.capAl={d:S.day,al:Object.values(S.nations).filter(X=>X.alive&&X.tag!==t&&X.major&&allied(t,X.tag)).map(X=>X.tag),en:wars0.slice()};const useConf=typeof confStart==='function'&&window.CAPT!=='oldconf'&&t!=='SPA'&&t!=='NSP';if(S.exp&&typeof surrenderInfo==='function'){try{N.capSI=JSON.parse(JSON.stringify(surrenderInfo(N)));N.capSI.d=S.day}catch(e){}}/* 記下投降當下的進度,結束畫面與總覽照這個顯示 */returnVolunteers(t);const owned0=[];S.prov.forEach((q,i)=>{if(q.o===t)owned0.push(i)});
  const tally={};S.prov.forEach((q,i)=>{if(q.o===t&&q.c!==t)tally[q.c]=(tally[q.c]||0)+PV[i]});
  let main=Object.entries(tally).filter(([k])=>alive(k)&&k!==t).sort((a,b)=>b[1]-a[1])[0];main=main?main[0]:N.war[0];
  if(!main){return}
  const allyMsg=S.player&&t!==S.player&&(allied(S.player,t)||typeof coBell==='function'&&coBell(S.player,t))?allyExitNote(t,`向${nm(main)}投降,退出戰爭`):null;
  N.capFr=Object.values(S.nations).filter(X=>X.alive&&X.tag!==t&&allied(t,X.tag)).map(X=>X.tag);revMark(t);/* 投降當下的盟友:和會用 */
  {const c=evacAllies(t);if(typeof pwMark==='function')pwMark(t,main,c)}
  // 海外殖民地:維琪法國或交給盟友
  let colTo=null,colAl=[];
  if(t==='FRA'&&(factionOf(main)===S.fac.AX||main==='GER'||main==='ITA')){makeNation('VIC');colTo='VIC';
    S.prov.forEach((q,i)=>{if(q.o==='FRA'&&q.c==='FRA'&&!colonial('FRA',i)&&P[i].lat<46.6&&P[i].lon>-1){q.o='VIC';q.c='VIC'}});
    const V=N_('VIC');const vp=S.prov.map((q,i)=>i).filter(i=>S.prov[i].o==='VIC').sort((a,b)=>PV[b]-PV[a]);if(vp.length)V.capital=vp[0]}
  else{const f=factionOf(t);if(f){const nv={};/* 殖民地交給海軍最強的盟友(要靠海軍才守得住;原本看軍工,荷屬東印度會先給法國、再變成維琪法國的)。所有國家相同;CAPT=oldcol 恢復 */if(S.exp&&window.CAPT!=='oldcol')for(const x of S.fleets)nv[x.tag]=(nv[x.tag]||0)+surfStr(x);
      const al=f.m.filter(m=>m!==t&&alive(m)&&(window.CAPT==='oldsubcol'||N_(m).over!==t)/* 投降國自己的附屬國會跟著停戰,不能接手殖民地(原本滿洲國會拿到台灣、朝鮮) */).sort((a,b)=>(nv[b]||0)-(nv[a]||0)||N_(b).cMil-N_(a).cMil);if(al.length)colTo=al[0];colAl=al.filter(m=>wars0.some(e=>atWar(m,e)))}}
  /* 盟友只接手「守得住」的殖民地:正在和同一批敵人作戰,而且 COL_KM 公里內有自己的領土(荷屬東印度 → 英國);其他留給和會分配(原本利比亞會交給沒有參戰的日本)。所有國家相同;CAPT=oldcolc 恢復 */
  if(colTo&&colTo!=='VIC'&&useConf&&S.exp&&window.CAPT!=='oldcolc'){const COL_KM=2000,ps=colAl.map(m=>[m,S.prov.map((q,i)=>i).filter(i=>i<NL&&S.prov[i].c===m)]);const give=new Map();
    S.prov.forEach((q,i)=>{if(q.o!==t||q.c!==t||!colonial(t,i))return;const m=ps.find(([,L])=>L.some(x=>km(x,i)<=COL_KM));if(m)give.set(i,m[0])});
    for(const[i,m]of give){S.prov[i].o=m;S.prov[i].c=m}for(const u of S.units)if(u.tag===t&&!u.sea&&give.has(u.p)){u.tag=give.get(u.p);u.path=[];u.att=null}}
  else{if(colTo)S.prov.forEach((q,i)=>{if(q.o===t&&q.c===t&&colonial(t,i)){q.o=colTo;q.c=colTo}});
  for(const u of S.units)if(u.tag===t&&colTo&&S.prov[u.p].c===colTo&&colTo!=='VIC'){u.tag=colTo;u.path=[];u.att=null}}
  // 和會:戰敗國的本土與殖民地留給和會分配;其中別國的核心領土(原主還在)直接還給原主
  let pot=null;if(useConf){pot=[];S.prov.forEach((q,i)=>{if(q.o!==t)return;const X=confBackTo(t,i,main);if(X){q.o=X;q.c=X;delete q.hs;return}pot.push(i)})}
  if(t==='NSP'&&S.scw&&alive('SPA'))S.prov.forEach((q,i)=>{if(q.o===t&&P[i].tag==='SPA'&&!atWar('SPA',q.c===t?main:q.c)){q.o='SPA';q.c='SPA';delete q.hs}});
  S.prov.forEach((q,i)=>{if(q.o===t){if(useConf)return;if(q.c===t)q.c=main;q.o=allied(t,q.c)&&q.c!==t?q.c:q.c}else if(q.c===t){q.c=alive(q.o)?q.o:main}});
  if(typeof plCross==='function')plCross(t);if(typeof cpxFlag==='function')cpxFlag(t);S.units=S.units.filter(u=>u.tag!==t);S.fleets=S.fleets.filter(f=>f.tag!==t);
  /* 投降國的戰鬥當下就從清單拿掉(原本要到隔天,開和會時首都還顯示交戰中) */if(S.battles)S.battles=S.battles.filter(b=>b.at!==t&&!(b.ds&&b.ds.length&&b.ds.every(d=>d.tag===t)));
  for(const e of N.war){const E=N_(e);if(E)E.war=E.war.filter(x=>x!==t)}N.war=[];
  leaveFaction(t,false,true);N._capN=S.day;N.alive=false;
  for(const X of Object.values(S.nations))X.guar=X.guar.filter(g=>g!==t);
  S.wt=Math.min(100,S.wt+capWt(N,owned0));
  refreshAll();
  {const oc=[...new Set([N.capital!=null&&S.prov[N.capital]?S.prov[N.capital].c:null,main,...Object.keys(tally).sort((a,b)=>tally[b]-tally[a])])].filter(x=>x&&x!==t&&alive(x));/* 投降過的小國又投降:一般的一行,不列入大事 */const again=(S.caps||[]).some(c=>c.t===t);log(`${nm(t)}${again?'再次':''}投降了!領土由${oc.slice(0,3).map(nm).join('、')}${oc.length>3?'等佔領國':''}接管。`,again&&!N.major?'':'big')}/* 同一國一年內再次投降:只寫進戰報,不暫停也不跳視窗 */if((S.caps||[]).some(c=>c.t===t&&(S.day-c.d<365||!N.major&&!allyMsg))){if(allyMsg)log(allyMsg)}else if(allyMsg)apAlly(allyMsg);else if(t!==S.player)apWorld(`${nm(t)}投降了。`);
  (S.caps=S.caps||[]).push({d:S.day,t,main,n:nm(t),mn:nm(main)});/* 存當時的國名:之後可能改名成傀儡政府 */if(typeof aidCap==='function')aidCap(t);if(allyMsg&&typeof ltrFall==='function')ltrFall(t,wars0);
  // 宗主國投降:附庸國跟著停戰,恢復獨立
  for(const X of Object.values(S.nations))if(X.over===t){if(X.alive)for(const e of wars0)if(atWar(X.tag,e))makePeace(X.tag,e);X.over=null;if(typeof subRestore==='function')subRestore(X)}
  if(t==='FRA'&&alive('VIC'))log('法國政府遷往維琪,與德國簽訂停戰協定;海外殖民地由維琪法國管理。','big');
  if(useConf){try{confStart(t,wars0,pot,main)}catch(e){console.error(e);confFallback(t,pot,main)}}
  else if(t!==S.player&&main!==t)try{peaceConference(t,main,owned0)}catch(e){console.error(e)}
  if(t===S.player){goneClean();gameOver(`${nm(t)}已經投降。`)}
  else if(S.player&&N_(S.player).alive&&N_(S.player).war.length===0&&tally[S.player])log('目前沒有任何戰爭,你贏得了這一階段的勝利!','big')}
// 投降國境內的盟軍:旁邊有自己或盟友的省份就退過去;在沿海或離海岸一步以內、附近海域不是敵方優勢、而且有航線回到本國(海峽沒被封)就撤回本國(重裝備丟失,兵力剩一半),其餘被俘(所有國家相同)
// 測試版:海上撤退(所有國家相同)。沒有陸路可退、也突圍失敗時,如果在海邊,而且附近海域有我方或盟軍艦隊、敵方艦隊不比我方強,
// 就從海上撤回本國(同盟軍撤離的規則:重裝備丟失,兵力剩一半、組織度歸零)。歷史例子:敦克爾克、希臘、克里特、敖德薩
function seaEvacRoute(tag,from,to){const goal=new Set(P[to].s);if(!goal.size)return false;const q=P[from].s.slice(),seen=new Set(q);for(let i=0;i<q.length;i++){const z=q[i];if(goal.has(z))return true;for(const y of seaNb(z,tag))if(!seen.has(y)){seen.add(y);q.push(y)}}return false}
/* 警告用:這些港口都沒有航線回本國,被擊退時艦隊救不出來。回傳說明,救得出來時是空字串 */
function seaEvacNo(tag,ports){if(!S.exp||!ports.length||window.CAPT==='oldsea'||window.CAPT==='oldevac')return'';const p=deployProv(N_(tag));if(p<0||ports.some(x=>x===p||seaEvacRoute(tag,x,p)))return'';const L=P[p].s.length?straitOn(tag,P[ports[0]].s,P[p].s):[];
  return `目前沒有航線把部隊送回${pname(p)}${L.length?`(${L.map(T=>T.n).join('、')}被封鎖)`:''},被擊退時艦隊救不出來,會直接被殲滅。`}
function seaEvac(d){if(!S.exp||window.CAPT==='oldsea'||d.sea||!P[d.p].s.length)return false;
  if(!P[d.p].s.some(z=>{const c=seaControl(d.tag,z);return c.mine>0&&c.en<=c.mine}))return false;
  const N=N_(d.tag);const p=deployProv(N);if(p<0||p===d.p||hostileAt(d.tag,p))return false;
  /* 要有一條航線回到本國(和手動海運相同,例如丹麥海峽封閉時波羅的海的部隊撤不出去) */if(window.CAPT!=='oldevac'&&!seaEvacRoute(d.tag,d.p,p))return false;
  S.at[d.p]=(S.at[d.p]||[]).filter(x=>x!==d);const from=d.p;d.p=p;(S.at[p]=S.at[p]||[]).push(d);d.path=[];d.att=null;d.entr=0;d.org=0;d.str*=.5;N.stat.seaEv=(N.stat.seaEv||0)+1;
  if(d.tag===S.player){if(typeof evcSaved==='function'&&!inSupply({tag:d.tag,p:from}))evcSaved(d,from);S.sevQ=S.sevQ||{};S.sevQ[from]=(S.sevQ[from]||0)+1}else evacEnemyNote(d,from);return true}
/* 敵軍被包圍後從海上撤走(玩家旁邊的省份):寫進日誌,免得部隊憑空消失。同一天同一省合併成一則 */
function evacEnemyNote(d,from){const pl=S.player;if(!pl||!atWar(pl,d.tag)||!NB[from].some(q=>q<NL&&S.prov[q].c===pl))return;const k=from+':'+d.tag;(S.sevE=S.sevE||{})[k]=(S.sevE[k]||0)+1}
/* 0.50(所有國家相同;CAPT=oldevn 恢復成只有緊鄰的省份能退):有補給、而且沿著沒有敵軍的友方領土走得回自己或其他盟友省份的師,也退得回去。
   回傳 {k:'land',p} 走陸路退到 p(先選最近、補給上限還有空位的)、{k:'sea',p} 從海上撤回本國、null = 會被俘。cnt:已經退到各省的師數 */
function evacWay(u,t,cnt){const X=N_(u.tag),inT=i=>S.prov[i].o===t||S.prov[i].c===t,mine=q=>q<NL&&!inT(q)&&(S.prov[q].c===u.tag||(withus(u.tag,S.prov[q].c)&&S.prov[q].c!==t));
  const nb=NB[u.p].find(mine);if(nb!=null&&window.CAPT==='oldevn')return{k:'land',p:nb};
  if(nb!=null||window.CAPT!=='oldevn'&&inSupply(u)){const seen=new Set([u.p]);let fr=[u.p],near=null;
    while(fr.length){const nf=[];for(const x of fr)for(const q of NB[x]){if(q>=NL||seen.has(q))continue;seen.add(q);if(hostileAt(u.tag,q))continue;if(mine(q)){if(near==null)near=q;if((S.at[q]||[]).filter(v=>!v.sea).length+(cnt&&cnt[q]||0)<provCap(q))return{k:'land',p:q};if(nb==null||inSupply(u))nf.push(q)}else if(friendly(u.tag,q)&&inSupply(u))nf.push(q)}fr=nf;if(near!=null&&seen.size>400)break}
    if(near!=null)return{k:'land',p:near};if(nb!=null)return{k:'land',p:nb}}
  const okZone=(tag,z)=>{const c=seaControl(tag,z);return c.en<=c.mine};
  const home=deployProv(X);const coast=[u.p,...NB[u.p]].filter(q=>q<NL&&inT(q)&&P[q].s.length&&P[q].s.some(z=>okZone(u.tag,z))&&(window.CAPT==='oldevac'||home<0||seaEvacRoute(u.tag,q,home)));
  return coast.length&&home>=0&&!inT(home)?{k:'sea',p:home}:null}
/* 盟友投降進度過半(和電腦停止送兵的門檻相同)、而我國有師在它境內:回傳 [{t,r 進度,n 師數,x 照現在會被俘的師數,p 其中一省}] */
const ALY_RISK=.5;
function allyRisk(N){if(N._alr&&N._alr.d===S.day)return N._alr.v;const v=[];if(S.exp)for(const X of Object.values(S.nations)){if(!X.alive||X.tag===N.tag||!X.war.length||!allied(N.tag,X.tag))continue;const t=X.tag,us=S.units.filter(u=>u.tag===N.tag&&!u.sea&&(S.prov[u.p].o===t||S.prov[u.p].c===t));if(!us.length)continue;
    const si=surrenderInfo(X);if(!(si.total>=si.thr*ALY_RISK))continue;const bad=us.filter(u=>!evacWay(u,t));v.push({t,r:si.total/si.thr,n:us.length,x:bad.length,p:(bad[0]||us[0]).p})}
  N._alr={d:S.day,v};return v}
function allyRiskTxt(a){return `${nm(a.t)}的投降進度已達門檻的 ${Math.floor(a.r*100)}%,我國有 ${a.n} 個師在它境內${a.x?`;它如果現在投降,約 ${a.x} 個師會被俘`:',現在都退得回來'}`}
/* 玩家的每日檢查:盟友快投降時提醒一次(同一國 180 天);敵軍的口袋形成時通知一次(ENC_MIN 師以上、有一面是我國的省份) */
const ENC_MIN=5;
/* 庫存太多(只提醒玩家):扣掉各師還缺的,倉庫還有 SURP_MIN 以上,而且超過所有師滿編需求的 SURP_R,每種裝備提醒一次;降到一半以下再重新累積才會再提醒 */
const SURP_MIN=300,SURP_R=.25;
function surplusOf(N){const need={},gap={};for(const u of S.units)if(u.tag===N.tag){const e=UT(u).eq||{};for(const k in e){need[k]=(need[k]||0)+e[k];gap[k]=(gap[k]||0)+e[k]*Math.max(0,1-u.str)}}
  return AID_LAND_EQ.map(k=>({k,n:Math.floor((N.stock[k]||0)-(gap[k]||0)),need:Math.round(need[k]||0)}))}
/* 和平時艦艇、飛機還在照打仗的數量生產(只提醒玩家):停戰滿 PMK.D 天開始記數量,每滿一年看一次,多出 PMK.R 以上就說。CAPT=oldpmk 關閉 */
const PMK={D:30,R:.1,SH:20,AIR:200};
const pmkN=N=>({sh:S.fleets.reduce((a,f)=>f.tag===N.tag?a+Object.values(f.ships||{}).reduce((p,q)=>p+q,0):a,0),air:Math.round(AIR_KEYS.reduce((a,k)=>a+(N.stock[k]||0),0))});
function peaceMk(N){if(window.CAPT==='oldpmk')return;if(N.war.length){delete N.pmk;return}const d=postLastWar(N);if(d==null||S.day-d<PMK.D)return;const o=N.pmk;if(!o){N.pmk={d:S.day,...pmkN(N)};return}if(S.day-o.d<365)return;const c=pmkN(N),T=[];N.pmk={d:S.day,...c};
  if(c.sh-o.sh>=Math.max(PMK.SH,o.sh*PMK.R))T.push(['艦艇',`${o.sh} 艘變成 ${c.sh} 艘`,'造船廠']);if(c.air-o.air>=Math.max(PMK.AIR,o.air*PMK.R))T.push(['飛機',`${o.air.toLocaleString('en')} 架變成 ${c.air.toLocaleString('en')} 架`,'飛機生產線']);if(!T.length)return;
  log(`和平的這一年,我國的${T.map(x=>x[0]+'從 '+x[1]).join(',')}。${T.map(x=>x[2]).join('和')}還在照設定的數量做,不需要的話,可以到生產頁減少。`,'warn','eco')}
function surplusNote(N){if(!S.exp||S.day%10)return;peaceMk(N);const R=N.surpN=N.surpN||{};for(const x of surplusOf(N)){const lim=Math.max(SURP_MIN,x.need*SURP_R);if(x.n<lim){if(x.n<lim/2)delete R[x.k];continue}if(R[x.k]!=null)continue;R[x.k]=S.day;
    log(`倉庫裡多出 ${x.n} ${x.k==='inf'?'份':x.k==='art'?'門':'輛'}${EQ[x.k].n},${x.need?`現有的師全部補滿也用不到(全軍編制共 ${x.need})`:'目前沒有任何師使用'}。可以訓練用得到它的師,或把生產線的工廠調去做別的。`,'warn')}}
function warNotices(N){if(!S.exp||!N.war.length)return;const hit=(k,m,p)=>{log(m,k==='opp'?'good':'bad','mil');if(typeof window!=='undefined'&&window.autoPauseHit)window.autoPauseHit(k,m,false,p)};
  if(S.day%3===0){const R=S.alyR=S.alyR||{};for(const a of allyRisk(N)){if(!a.x||R[a.t]!=null&&S.day-R[a.t]<180)continue;R[a.t]=S.day;hit('ally',allyRiskTxt(a)+'。',a.p)}}
  if(!pktOn()||!S.pkt)return;const al=new Set();for(const e of N.war)if(alive(e))for(const p in S.pkt[e]||{})if(!friendly(N.tag,+p))al.add(+p);const E=S.encN=S.encN||{};for(const p in E)if(!al.has(+p)&&S.day-E[p]>30)delete E[p];
  const seen=new Set();for(const p0 of al){if(seen.has(p0))continue;const c=[p0];seen.add(p0);for(let i=0;i<c.length;i++)for(const q of NB[c[i]])if(al.has(q)&&!seen.has(q)){seen.add(q);c.push(q)}
    if(!c.some(p=>NB[p].some(q=>q<NL&&S.prov[q].c===N.tag)))continue;let n=0;for(const p of c)n+=(S.at[p]||[]).filter(u=>!u.sea&&atWar(N.tag,u.tag)).length;if(n<ENC_MIN)continue;
    const old=c.some(p=>E[p]!=null);for(const p of c)if(E[p]==null)E[p]=S.day;if(old)continue;const L=c.slice().sort((a,b)=>PV[b]-PV[a]);
    hit('opp',`包圍了 ${n} 個敵軍師:${L.slice(0,3).map(pname).join('、')}${c.length>3?` 等 ${c.length} 省`:''}。只要圍住,滿 ${PKT_HALF} 天後恢復減半,滿 ${PKT_END} 天斷補給。`,L[0])}}
function evacAllies(t){const inT=i=>S.prov[i].o===t||S.prov[i].c===t;const out={},cnt={},W=new Map();
  for(const u of S.units)if(u.tag!==t&&!u.sea&&inT(u.p)&&withus(u.tag,t)&&N_(u.tag)&&N_(u.tag).alive){const w=evacWay(u,t,cnt);W.set(u,w);if(w&&w.k==='land')cnt[w.p]=(cnt[w.p]||0)+1}/* 先全部判定再移動 */
  for(const u of S.units.slice()){if(u.tag===t||u.sea||!inT(u.p)||!withus(u.tag,t))continue;const X=N_(u.tag);if(!X||!X.alive)continue;const r=out[u.tag]=out[u.tag]||{land:0,sea:0,lost:0};
    const w=W.get(u);if(w&&w.k==='land'){u.p=w.p;u.org=0;u.path=[];u.att=null;r.land++;continue}
    if(w){u.p=w.p;u.str*=.5;u.org=0;u.path=[];u.att=null;r.sea++;continue}
    S.units.splice(S.units.indexOf(u),1);r.lost++;X.stat.capt=(X.stat.capt||0)+1}
  for(const[k,r]of Object.entries(out)){const me=k===S.player||allied(S.player,k);
    log(`${nm(t)}投降:${nm(k)}在當地的部隊${r.land?`退回己方戰線 ${r.land} 師、`:''}${r.sea?`從海上撤回本國 ${r.sea} 師(重裝備丟失,兵力剩一半)、`:''}被俘 ${r.lost} 師。`,me?'big':'')}
  rebuildIndex();return out}
// ---------- 每月人力:只有自己控制的本土(和和平吞併的地區)能徵兵 ----------
// 每個省份的人口權重 = 一半看勝利點、一半看省份數(遊戲沒有人口資料;大城市人多,但內陸省份也有人口)
// 被敵軍佔領的本土不能徵兵,投降後的佔領區也不行;和平吞併(德奧合併等)的地區照原本國家的人力算給吞併國
// 實際人力每月往目標值靠近三分之一(約 3 個月到位):難民西遷、已經在路上的新兵,也避免前線拉鋸時忽高忽低
let _mpW=null;
function mpW(){if(_mpW)return _mpW;const V={},C={};for(let i=0;i<NL;i++){const t=P[i].tag;if(!t)continue;V[t]=(V[t]||0)+PV[i];C[t]=(C[t]||0)+1}
  const w=new Float64Array(NL);for(let i=0;i<NL;i++){const t=P[i].tag;if(!t)continue;w[i]=.5*(V[t]?PV[i]/V[t]:1/C[t])+.5/C[t]}return _mpW={w,C}}
function mpTarget(N){if(typeof window!=='undefined'&&window.CAPT==='oldmp')return N.mpm;const{w,C}=mpW();const tag=N.tag;
  let own=0,add=0;for(let i=0;i<NL;i++){const q=S.prov[i];if(q.c!==tag)continue;const t=P[i].tag;
    if(t===tag)own+=w[i];else if(q.an===tag&&t&&!q.nd/* 併入但不徵兵(波希米亞和摩拉維亞保護國、斯洛伐克) */){const B=N_(t);if(B&&B.mpm)add+=B.mpm*w[i]}}
  return (C[tag]?N.mpm*own:N.mpm)+add}/* 沒有本土資料的國家(維琪等)照原數字 */
function mpTick(N){const t=mpTarget(N);N.mpE=N.mpE==null?t:N.mpE+(t-N.mpE)/3}
const mpNow=N=>N.mpE==null?N.mpm:N.mpE;
/* 本土為什麼少了人力(只給文字用,算法不變):還是我國的地、被別人控制 = 被佔;條約、和會劃出去的地 = 已經不是我國的(0.78.21,原本都寫「本土被佔」) */
function mpLostTxt(N,lost){if(!(lost>0))return'';const{w}=mpW();let c=0;for(let i=0;i<NL;i++){const q=S.prov[i];if(P[i].tag===N.tag&&q.c!==N.tag&&q.o!==N.tag)c+=w[i]}c=Math.min(lost,Math.round(c*100));const o=lost-c;
  return c<=0?`本土被佔約 ${o}%,被佔的地區不能徵兵`:o<=0?`已經劃給別國的土地約占本土 ${c}%,那裡不能再徵兵`:`本土被佔約 ${o}%,另有約 ${c}% 已經劃給別國,都不能徵兵`}
const mpMonthly=N=>Math.round(mpNow(N)*(1+(mods(N).mpm||0))*wsMP(N)*Math.max(0,1-.04*mobOver(N)));/* 超量動員:勞動力被抽走,每超過門檻 1 點人力增長 −4% */
// ---------- 動員率:徵兵把工人從工廠抽走(所有國家同一條規則,新版規則) ----------
// 動員率 = 陸軍現役兵力(編制人數 × 目前兵力比例,訓練中的師也算) ÷ 可動員人口(每月徵兵量 × 100,國策的徵兵加成也算)
// 門檻 = 20% + 戰爭支持 × 20%;超過門檻的代價見 mobPen
const MOB_POP=100,MOB_T0=.2,MOB_TW=.2,MOB_SLOPE=.5;
// 解散師團(玩家):人力與裝備按這個師目前的兵力退回。交戰中、斷補給、緊鄰敵軍、在海上或不在我方與盟友領土的師不能解散(不能用來逃避被殲滅)
function disbandWhy(u){if(u.sea)return '在海上';if(!friendly(u.tag,u.p))return '不在我方或盟友的領土';if(u.att!=null||(S.battles||[]).some(b=>b.E===u.p))return '交戰中';if(hostileUnits(u.tag,u.p).length||NB[u.p].some(q=>q<NL&&(atWar(u.tag,S.prov[q].c)||hostileUnits(u.tag,q).length)))return '緊鄰敵軍';if(!inSupply(u))return '沒有補給(被包圍)';return ''}
function disbandGain(us){let mp=0;const eq={};for(const u of us){const T=UT(u);mp+=(T.mp||0)*u.str;for(const k in T.eq)eq[k]=(eq[k]||0)+T.eq[k]*u.str*(k==='art'?ayG(u):1)}return{mp,eq}}
function disbandUnits(N,us){us=us.filter(u=>u.tag===N.tag&&!u.dead&&!disbandWhy(u));for(const u of us)if(u.cv)cvCancel(N,u);const G=disbandGain(us);for(const u of us){if(u.type==='arm'&&N._tkW)(N._tkW.x0=N._tkW.x0||{})[u.id]=1;const T=UT(u);for(const k in T.eq)genAdd(N,k,T.eq[k]*u.str*(k==='art'?ayG(u):1),isGenEq(k)&&genOn()?Math.max(0,Math.min(GEN_EQ[k].f.length-1,Math.floor(genU(u,k)+1e-6))):null)}
  N.mp+=G.mp;const X=new Set(us);for(const u of us){u.dead=true;S.at[u.p]=(S.at[u.p]||[]).filter(x=>x!==u)}S.units=S.units.filter(u=>!X.has(u));N._mobD=null;return{n:us.length,...G}}
function mobSoldiers(N){let s=0;for(const u of S.units)if(u.tag===N.tag/* 海運中的師也是現役(0.51) */)s+=(UT(u).mp||0)*u.str;for(const t of N.train||[])s+=(tplStats(N,t.t).mp||0);return s}
// 失地緩衝(所有國家相同):被敵軍佔領的本土,計算動員率時仍按一半算入可動員人口(難民西遷、當地早已徵召過的兵);每月人力增長照舊不算
function mobLost(N){if(!S.exp||mobOld())return 0;if(N._mlD===S.day)return N._mlV;N._mlD=S.day;const{w}=mpW();let x=0;for(let i=0;i<NL;i++){const q=S.prov[i];if(P[i].tag===N.tag&&q.o===N.tag&&q.c!==N.tag&&atWar(N.tag,q.c))x+=w[i]}return N._mlV=N.mpm*x*.5}
/* 停戰時的編制人數:現有部隊補滿、連同海上運輸中的部隊(停戰後的門檻用,已經練好的部隊補滿不受罰)。CAPT=oldlw 用原本的當天人數 */
function mobFull(N){if(typeof window!=='undefined'&&window.CAPT==='oldlw')return mobSoldiers(N);let s=0;for(const u of S.units)if(u.tag===N.tag)s+=UT(u).mp||0;for(const t of N.train||[])s+=(tplStats(N,t.t).mp||0);return s}
function mobPop(N){return (mpNow(N)+mobLost(N))*(1+(mods(N).mpm||0))*MOB_POP}
// 平時門檻(所有國家相同):沒有交戰時 = 15% + 戰爭支持 × 15%;交戰中 = 20% + 戰爭支持 × 20%。各國都是開戰前後才總動員
// 停戰後:既有部隊不受罰。門檻維持在停戰當時的動員率(最多到戰時門檻),部隊減少時跟著往下降,直到回到平時門檻;這段期間不能再往上擴軍
const MOB_PT0=.15,MOB_PTW=.15;
function mobPeaceOn(){return S.exp&&!mobOld()&&!(typeof window!=='undefined'&&window.CAPT==='oldthr')}
/* 志願募兵(開局精神 raj_vol,直接統治的殖民地):動員門檻 ×0.3;原有領土有省份被敵軍佔領時 ×0.5。精神在開局時給,舊存檔不受影響 */
const VOL_THR=.3,VOL_INV=.5;
function volMul(N){if(!S.exp||typeof hasSpirit!=='function'||!hasSpirit(N,'raj_vol'))return 1;if(N._volD!==S.day){N._volD=S.day;let inv=false;for(let i=0;i<NL&&!inv;i++)if(P[i].tag===N.tag&&atWar(N.tag,S.prov[i].c))inv=true;N._volM=inv?VOL_INV:VOL_THR}return N._volM}
function volTxt(N){const v=volMul(N);return v===1?'':`;志願募兵:門檻再 ×${v}(${v===VOL_INV?'本土有省份被敵軍佔領':`本土有省份被敵軍佔領時改為 ×${VOL_INV}`})`}
function mobThr(N){const w=Math.max(0,Math.min(1,N.ws||0)),vm=volMul(N),war=(MOB_T0+MOB_TW*w)*vm;if(!mobPeaceOn())return war;
  if(N.war.length){N._lw=S.day;N._lwR=null;return war}const pc=(MOB_PT0+MOB_PTW*w)*vm*(1+(mods(N).mobPeace||0));/* 國策「讓他們回家」:平時門檻 ×0.7 */if(N._lw==null)return pc;
  if(N._lwD!==S.day){N._lwD=S.day;const p=mobPop(N),r=p>0?mobFull(N)/p:0;N._lwR=Math.min(war,N._lwR==null?r:Math.min(N._lwR,r+.005));if(N._lwR<=pc)N._lw=null}
  return Math.max(pc,N._lwR||0)}
function mobThrTxt(N){const h=!N.war.length&&mods(N).mobPeace||0;return mobThrTxt0(N)+volTxt(N)+(h?`;國策「讓他們回家」:平時門檻再 ×${Math.round((1+h)*100)/100}`:'')}
function mobThrTxt0(N){if(!mobPeaceOn())return '門檻 = 20% + 戰爭支持 × 20%';
  if(N.war.length)return '戰時門檻 = 20% + 戰爭支持 × 20%(平時是 15% + 戰爭支持 × 15%)';
  if(N._lw!=null)return `停戰後復員中:平時門檻是 15% + 戰爭支持 × 15%,但戰時已經練好的部隊不受罰,門檻暫時維持在 ${Math.round(mobThr(N)*100)}%;部隊減少時門檻跟著往下降,回到平時門檻為止,這段期間不能再往上擴軍`;
  return '平時門檻 = 15% + 戰爭支持 × 15%;開戰後提高到 20% + 戰爭支持 × 20%'}
// 超量動員的代價(所有國家相同):超過門檻 x 個百分點,軍工產出與建造速度 −(x + 0.2x²)%,最多 −80%;穩定度目標 −x%;人力月增長 −4x%
function mobOld(){return typeof window!=='undefined'&&window.CAPT==='oldmob'}
function mobPen(r,thr){if(mobOld())return Math.max(0,(r-thr)*MOB_SLOPE);const x=Math.max(0,(r-thr)*100);return Math.min(.8,(x+.2*x*x)/100)}
function mobOver(N){if(!S.exp||mobOld())return 0;const m=mobInfo(N);return Math.max(0,(m.r-m.thr)*100)}
function mobInfo(N,extra){const pop=mobPop(N),sol=mobSoldiers(N)+(extra||0),r=pop>0?sol/pop:0,thr=mobThr(N),pen=mobPen(r,thr);return{sol,pop,r,thr,pen,mult:Math.max(0,1-pen)}}
function mobMult(N){if(!S.exp||(typeof window!=='undefined'&&(window.CAPT==='nomob'||window.CAPT==='oldtrain')))return 1;if(N._mobD===S.day)return N._mobM;N._mobD=S.day;return N._mobM=mobInfo(N).mult}
/* 和平併入的限制(0.44,所有國家相同):b 正在交戰的對象,a 也要在和它交戰,才能把 b 併進來;否則一併入戰爭就憑空消失,對方佔著的省份變成和平狀態下的佔領區(例如日中停戰後,仍在抗日的山西併入國民政府)。一起對同一個敵人作戰時不受限。CAPT=oldanx 關閉 */
function annexOK(a,b){return !S.exp||typeof window!=='undefined'&&window.CAPT==='oldanx'||N_(b).war.every(x=>!alive(x)||atWar(a,x))}
/* 滅亡當下的盟友與保證國:之後和談時會替它要求復國 */function revMark(t){N_(t).revBy=Object.values(S.nations).filter(X=>X.alive&&X.tag!==t&&(allied(t,X.tag)||(X.guar||[]).includes(t))).map(X=>X.tag);/* 為什麼會開口(使者視窗的說明用):ov 附屬國、al 同陣營、gu 保證過獨立 */const w=N_(t).revWhy={};for(const x of N_(t).revBy)w[x]=N_(t).over===x?'ov':allied(t,x)?'al':'gu'}
function annex(a,b,why){const B=N_(b);if(!B||!B.alive)return;revMark(b);
  S.prov.forEach(q=>{if(q.o===b){q.o=a;q.an=a/* 和平吞併:當地人口可以徵兵(投降後的佔領區不行) */}if(q.c===b)q.c=a});
  for(const u of S.units)if(u.tag===b){u.tag=a;u.path=[];u.att=null}
  for(const f of S.fleets)if(f.tag===b)f.tag=a;
  for(const e of B.war){const E=N_(e);if(E)E.war=E.war.filter(x=>x!==b)}
  N_(a).stock.inf+=B.stock.inf;{const nt=a!==S.player&&S.player&&b!==S.player&&allied(S.player,b)?allyExitNote(b,`併入了${nm(a)}`):null;leaveFaction(b,false,true);if(nt)apAlly(nt)}/* 併入不寫成「退出陣營」 */B.alive=false;B.anx=a;/* 併入誰(訊息用) */B.war=[];
  const myG=S.player&&S.player!==a&&N_(S.player)&&N_(S.player).guar.includes(b);
  for(const X of Object.values(S.nations))X.guar=X.guar.filter(g=>g!==b);
  if(b===S.player)goneClean();const am=why||`${nm(a)}吞併了${nm(b)}。`;refreshAll();log(am+(myG?`我國對${nm(b)}的保證隨之失效。`:''),'big');
  /* 併入時自動暫停(「外交與世界大事」);玩家保證過它的獨立時開視窗說明 */if(S.player&&S.player!==a&&S.player!==b)guarLost(b,am,myG,`${nm(b)}接受了${nm(a)}的要求,沒有發生戰爭,所以保證沒有讓我國參戰。`)}
function guarLost(t,msg,mine,why){if(typeof window==='undefined'||!window.autoPauseHit)return;window.autoPauseHit('world',mine?`${msg}\n\n我國曾保證${nm(t)}的獨立,這份保證已經失效。\n${why}`:msg,!!mine)}
/* 歸還土地(0.48):把我國擁有或佔領、原本屬於對方的省份還回去。還給原主;法國已不在、只剩維琪政府時還給維琪。
   省份上的工廠和資源一起交出;世界緊張度每省 −RET_WT、一次最多 −RET_WTX(還給自己的附屬國不算);對方加入我國陣營的意願 +INV_W.ret */
const RET_WT=.5,RET_WTX=5;
/* 已經滅亡的國家也可以歸還(0.48.4):要連原本的首都一起還,它就復國,加入我國的陣營(和和會流拍的復國相同) */
function retTo(tag){return alive(tag)?tag:tag==='FRA'&&alive('VIC')?'VIC':S.exp&&NATION_DEF[tag]&&MAP.caps[tag]!=null?tag:null}
function retDead(me){const C=N_(me).capital,L=[];for(const t in NATION_DEF){const i=MAP.caps[t];if(t===me||i==null||i===C||alive(t)||!P[i]||P[i].tag!==t)continue;const q=S.prov[i];if(q.c===me&&(q.o===me||q.o===t)&&retTo(t)===t)L.push(t)}return L}
function retList(me,t){const N=N_(me),L=[];for(let i=0;i<NL;i++){const q=S.prov[i];if(q.c===me&&(q.o===me||q.o===t)&&P[i].tag!==me&&retTo(P[i].tag)===t&&i!==N.capital)L.push(i)}return L.sort((a,b)=>PV[b]-PV[a])}
function retWhy(me,t){if(!alive(t)&&t!==me&&S.exp&&retDead(me).includes(t))return S.conf?'和平會議還沒結束':'';if(!alive(t)||t===me)return '對方已經不存在';if(atWar(me,t))return '正在和我國交戰';const a=N_(t).war.filter(x=>allied(me,x));if(a.length)return `正在和我國盟友${a.slice(0,2).map(nm).join('、')}交戰`;if(S.conf)return '和平會議還沒結束';return ''}
const retTension=(me,t,n)=>alive(t)&&N_(t).over===me?0:Math.min(RET_WTX,n*RET_WT);
/* 全部的戰爭都結束後,列出還在外國和海外領土的部隊,自動暫停一次(人少的地方排前面,最容易忘記)。只算陸地和本土不相連的地方;正在回來的不算 */
function awayList(N){const LD=landId(),h=N.capital!=null?LD[N.capital]:-1,F={},C={};let f=0,c=0;for(const u of S.units){if(u.tag!==N.tag||u.sea||u.path.length||LD[u.p]===h)continue;const q=S.prov[u.p];if(q.c===N.tag){if(P[u.p].tag===N.tag&&!colonial(N.tag,u.p))continue;C[u.p]=(C[u.p]||0)+1;c++}else{F[u.p]=(F[u.p]||0)+1;f++}}
  const o=X=>Object.entries(X).map(([p,n])=>[+p,n]).sort((a,b)=>a[1]-b[1]||a[0]-b[0]);return{f,c,F:o(F),C:o(C)}}
function awayDay(N){if(!S.exp||N.ai)return;if(N.war.length){N.awW=1;return}
  /* 和平時每年 1 月 15 日再列一次還在別國領土的部隊(離停戰或上次列出滿 180 天)。CAPT=oldaway 關閉 */const x=dateOf(S.day),yr=!N.awW&&x.m===1&&x.d===15&&window.CAPT!=='oldaway'&&(d=>d!=null&&S.day-d>=180)(postLastWar(N))&&(N.awD==null||S.day-N.awD>=180);
  if(!N.awW&&!yr||S.conf)return;delete N.awW;const L=awayList(N);if(yr){L.c=0;L.C=[]}if(!L.f&&!L.c)return;N.awD=S.day;
  const t=(X,k)=>X.slice(0,k).map(([p,n])=>`${pname(p)}(${nm(S.prov[p].c)}) ${n} 師`).join('、')+(X.length>k?` 等 ${X.length} 處`:''),t2=(X,k)=>X.slice(0,k).map(([p,n])=>`${pname(p)} ${n} 師`).join('、')+(X.length>k?` 等 ${X.length} 處`:'');
  const m=dtl(`${yr?`停戰以後,還有 ${L.f} 個師在別國。`:`戰爭結束了,還有 ${L.f+L.c} 個師在海外。`}${L.f?`${yr?'':'在別國領土:'}${t(L.F,6)}。`:''}${L.c?`在我國海外領土:${t2(L.C,4)}。`:''}`,`想接他們回來:點選部隊,移動到本土的港口省份,會自動走海路。${L.F.length>6?`在別國領土的完整名單:${t(L.F,99)}。`:''}`);
  log(m,'warn','mil');if(typeof window!=='undefined'&&window.autoPauseHit)window.autoPauseHit('opp',m,false,L.F.length?L.F[0][0]:L.C[0][0])}
/* 一個國家復國後,我國手上還有它原本的土地時提醒一次(0.58.2)。正在交戰、和會還沒結束時先等;超過 RV_MAX 天就不提 */
const RV_MAX=180;
function rvDay(){const M=S.rvN,me=S.player;if(!M||!me||!alive(me))return;for(const t of Object.keys(M)){if(!alive(t)||N_(t).over===me||S.day-M[t]>RV_MAX){delete M[t];continue}
  if(S.day<=M[t]||retWhy(me,t))continue;const L=retList(me,t);delete M[t];if(!L.length)continue;
  const ls=`${L.slice(0,4).map(pname).join('、')}${L.length>4?` 等 ${L.length} 省`:''}`;log(`${nm(t)}已經復國,我國手上還有它原本的土地:${ls}。想歸還的話,到外交頁點選${nm(t)},按「歸還土地」。`,'big')}}
function retLand(me,t,list){const w=retWhy(me,t);if(w)return{ok:false,why:w};const can=new Set(retList(me,t)),L=[...new Set(list)].filter(i=>can.has(i));if(!L.length)return{ok:false,why:'沒有選擇省份'};
  const dead=!alive(t);if(dead&&!L.includes(MAP.caps[t]))return{ok:false,why:`要連原本的首都${pname(MAP.caps[t])}一起歸還,${nm(t)}才能復國`};
  if(dead){for(const i of L){const q=S.prov[i];delete q.hs;delete q.adm}const f=N_(me).fac;reviveNation(t,L,null,null,f);if(S.rvN&&me===S.player)delete S.rvN[t];/* 自己挑過要還哪些,不再提醒 */log(`${nm(t)}復國${f?`,加入${S.fac[f].n}`:''}。`,'big')}
  const N=N_(me),T=N_(t),set=new Set(L);for(const i of L){const q=S.prov[i];q.o=t;q.c=t;delete q.adm;/* 已經還了,暫管的約定結束 */}
  N.cons=(N.cons||[]).filter(c=>!set.has(c.p));
  /* 部隊:對方是盟友(或附屬國)就留在原地,其他撤到最近的本國省份(有補給空位的優先) */const cnt={};for(const u of S.units)if(!u.sea)cnt[u.p]=(cnt[u.p]||0)+1;const to={},cache={};let mv=0;
  for(const u of S.units){if(u.sea||!set.has(u.p)||u.tag===t||friendly(u.tag,u.p)||atWar(u.tag,t))continue;const k=u.tag+'|'+u.p;
    const C=cache[k]=cache[k]||(()=>{const own=[],al=[];for(let i=0;i<NL;i++){if(hostileUnits(u.tag,i).length)continue;if(S.prov[i].c===u.tag)own.push(i);else if(friendly(u.tag,i))al.push(i)}return(own.length?own:al).map(i=>[i,km(u.p,i)]).sort((x,y)=>x[1]-y[1])})();
    if(!C.length)continue;const d=(C.find(x=>(cnt[x[0]]||0)<provCap(x[0]))||C[0])[0];cnt[u.p]--;cnt[d]=(cnt[d]||0)+1;u.p=d;u.path=[];u.att=null;u.prog=0;if(u.tag===me){mv++;to[d]=(to[d]||0)+1}}
  const dw=retTension(me,t,L.length);S.wt=Math.max(0,S.wt-dw);(N.retB=N.retB||{})[t]=S.day;
  S.dirtyMap=true;rebuildIndex();refreshAll();
  const ks=Object.keys(to).sort((a,b)=>to[b]-to[a]),m=`${nm(me)}把${L.slice(0,4).map(pname).join('、')}${L.length>4?` 等 ${L.length} 省`:''}歸還給${nm(t)}。`;
  if(me===S.player){log(m+(mv?`${mv} 個師撤到${ks.slice(0,3).map(k=>pname(+k)).join('、')}${ks.length>3?' 等地':''}。`:''),'big');if(typeof chron==='function')chron(m,'dip')}else log(m);
  return{ok:true,n:L.length,mv,dw}}
function cede(list,to){for(const p of list){const q=S.prov[p];const was=q.o;q.o=to;q.c=to;for(const u of S.units)if(u.p===p&&u.tag!==to){const p2=deployProv(N_(u.tag));if(p2>=0)u.p=p2}}refreshAll()}
const overTxt=()=>{const d=dateOf(S.day);return `時間到了:${d.y} 年 ${d.m} 月 ${d.d} 日。`};
/* 玩家的國家投降或被併入以後不再每天結算:做到一半的戰爭藉口永遠做不完,清掉(舊存檔讀檔時也清) */
function goneClean(){const N=S.player&&N_(S.player);if(N&&!N.alive){N.just=null;N.justDone=null}}
function gameOver(msg){S.over=true;S.speed=0;if(typeof showGameOver==='function')showGameOver(msg,{go:1})}

// ---------- 紀錄 ----------
// 紀錄分類:mil 軍事、dip 外交政治、eco 建設研究、intel 情報(情報系統明確標記,其餘依內容判斷)
const LOG_CATS=[['all','全部'],['loss','重大戰損'],['mil','軍事'],['dip','外交政治'],['eco','建設研究'],['intel','情報'],['ppl','人物']];
function logCat(msg){if(/研究|完工|下水|完成部署|國策完成|研究槽|顧問|累積了實戰經驗/.test(msg))return 'eco';
  if(/宣戰|和約|加入了|保證|投降|政變|條約|協定|藉口|陣營|內戰|援助|租借|獨立|傀儡|割讓|進駐|禁運|罷工|遷往維琪|退出|成立了|你開始以/.test(msg))return 'dip';return 'mil'}
/* 訊息分兩段:dtl(原因用白話寫的短句, 算式與數字)。log 存成 msg 與 dt,戰報顯示短句,按「詳細」才看到後半;通知與自動暫停只顯示短句 */
const DT_SEP='\u2063';
function dtl(a,b){return b?a+DT_SEP+b:a}
function dtS(m){m=String(m);const i=m.indexOf(DT_SEP);return i<0?m:m.slice(0,i)}
/* 我方師數不比對方少(或差不多)卻不打時,寫出差在哪裡:只寫師數會讓人看不懂 */
function whyWeak(us,E,nD){const n=us.length;if(!n)return '附近的師組織度或兵力不夠,不能進攻';if(n<nD*.9)return `敵軍 ${nD} 師,我方只有 ${n} 師`;
  const av=f=>us.reduce((s,u)=>s+f(u),0)/n,D=(S.at[E]||[]).filter(u=>!u.sea&&atWar(us[0].tag,u.tag)),L=x=>Math.log(Math.max(.02,x)),c=[];
  const o=av(u=>u.org),st=av(u=>u.str),sp=av(u=>inSupply(u)?1:0),dg=D.length?D.reduce((s,u)=>s+(u.entr||0),0)/D.length:0,ft=S.prov[E].fort||0,td=TERRAIN[PT[E]].def;
  c.push([-L(.55+.45*o),`組織度只有 ${Math.round(o*100)}%`],[-L(st),`兵力只剩 ${Math.round(st*100)}%`],[-L(.5+.5*sp),'部分部隊斷了補給'],[L(1+.22*ft),`對方有 ${ft} 級要塞`],[L(1+.25*dg),'守軍構築了工事'],[L(td),`地形對守方有利(${TERRAIN[PT[E]].n})`]);
  c.sort((a,b)=>b[0]-a[0]);return `我方 ${n} 師對敵軍 ${nD} 師,但${c[0][0]>=.1?c[0][1]:'裝備和單師戰力比較弱'},勝算不夠`}
function log(msg,kind,cat){let dt;{const i=typeof msg==='string'?msg.indexOf(DT_SEP):-1;if(i>=0){dt=msg.slice(i+1);msg=msg.slice(0,i)}}const c=cat||logCat(msg);
  // 同樣的文字 10 天內又出現:合併成一則(×次數,日期更新),不另起一則;重大事件照常
  if(kind!=='big'){const i=S.log.slice(0,30).findIndex(l=>l.msg===msg&&S.day-l.d<=10);if(i>=0){const o=S.log.splice(i,1)[0];o.n=(o.n||1)+1;o.d=S.day;if(dt)o.dt=dt;S.log.unshift(o);return}}
  S.log.unshift(dt?{d:S.day,msg,dt,kind:kind||'',c}:{d:S.day,msg,kind:kind||'',c});if(S.log.length>300)S.log.length=300;if(typeof onLog==='function')onLog(msg,kind,c,S._aggK||undefined)}
function logI(msg,kind){log(msg,kind,'intel')}
/* 例行訊息每月合併成一則:同一種訊息在同一個月只佔一行,有新的就原地更新文字、移到最上面(不另起一行、不另跳通知)。
   upd(A) 累計這次的內容,render(A) 產生整行文字;回傳 true 代表這是本月第一則 */
function logAgg(key,kind,cat,upd,render){const x=dateOf(S.day),mk=x.y*12+x.m;S.aggL=S.aggL||{};let A=S.aggL[key];if(!A||A.mk!==mk)A=S.aggL[key]={mk,it:{},n:0};
  upd(A);A.n++;const msg=render(A);const i=S.log.findIndex(l=>l.agg===key&&l.mk===mk);
  if(i>=0){const o=S.log.splice(i,1)[0];o.msg=msg;o.d=S.day;S.log.unshift(o);if(cat==='eco'&&kind==='good'&&typeof onLog==='function')onLog(msg,kind,cat,key+':'+mk);return false}
  S._aggK=key+':'+mk;log(msg,kind,cat);S._aggK=null;const o=S.log[0];if(o&&o.msg===msg){o.agg=key;o.mk=mk}return true}
function aggAdd(A,k,w){A.it[k]=(A.it[k]||0)+(w||1)}
function aggList(A,u){return Object.entries(A.it).map(([k,n])=>u?`${k} ${n}${u}`:n>1?`${k} ×${n}`:k).join('、')}
// 重大戰損與危險(斷補給、被殲滅、艦隊覆沒、主力艦被擊沉):照常寫進戰報,另外留在「重大戰損」清單(最多 100 條,不會被其他紀錄擠掉),不受自動暫停設定影響
function logLoss(msg,kind){log(msg,kind||'bad','mil');const dt=dtS(msg)!==msg?msg.slice(msg.indexOf(DT_SEP)+1):null;msg=dtS(msg);const L=S.lossLog=S.lossLog||[];if(L[0]&&L[0].msg===msg&&S.day-L[0].d<=10){L[0].d=S.day;L[0].n=(L[0].n||1)+1;if(dt)L[0].dt=dt}else L.unshift(dt?{d:S.day,msg,dt,kind:kind||'bad'}:{d:S.day,msg,kind:kind||'bad'});if(L.length>100)L.length=100}

// ---------- 存檔 ----------
function serialize(){const o={...S};delete o.at;delete o.sup;delete o.supPen;/* 讀檔時 computeSupply 會重算(原本佔存檔一半以上,全是 0) */delete o.air;delete o.zair;delete o.battles;delete o._navLog;
  /* 進行中戰鬥的追蹤(開打日、開打時戰力比、參戰的師)也存起來:讀檔後戰報不會從頭算、不會再報一次「開始進攻」 */
  o._bt=[...BT.values()].map(t=>({...t,a:[...t.a],d:[...t.d],ta:t.ta?[...t.ta]:null,td:t.td?[...t.td]:null,fr:t.fr?[...t.fr]:null}));
  o.nations={};for(const[k,N]of Object.entries(S.nations)){const n={...N};delete n._m;delete n._mv;o.nations[k]=n}return JSON.stringify(o)}
// 存檔格、自動存檔、載入:見 save.js
