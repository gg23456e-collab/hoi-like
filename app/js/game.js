// 遊戲核心:狀態、模擬、戰鬥、生產、外交
'use strict';
let MAP, NL, P, Z, NB, PV, PT, S;
const DAY0 = Date.UTC(1936,0,1);
const PURGE_END = Math.round((Date.UTC(1942,5,1)-Date.UTC(1936,0,1))/864e5);
const rnd = ()=>Math.random();
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
function dateOf(d){const t=new Date(DAY0+d*864e5);return{y:t.getUTCFullYear(),m:t.getUTCMonth()+1,d:t.getUTCDate()}}
function dstr(d){const t=dateOf(d);return`${t.y}年${t.m}月${t.d}日`}
function dayOf(y,m,d){return Math.round((Date.UTC(y,m-1,d)-DAY0)/864e5)}
function nm(tag){return NATION_DEF[tag]?NATION_DEF[tag][0]:tag}
function SEA(id){return Z[id-NL]}

function initMap(m){
  MAP=m;NL=m.nLand;P=m.prov;Z=m.sea;
  // 1936 年的歷史邊界修正:熱河(1933 年併入滿洲國)與興安東部屬於滿洲國
  for(const p of P)if(p.tag==='CHI'&&(p.c&&p.c.length?['承德','赤峰'].includes(p.c[0][0]):false||['多倫以東','錫林郭勒以東'].includes(p.name)))p.tag='MAN';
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
function newGame(player){
  S={v:5,day:0,player,speed:0,nations:{},prov:[],units:[],fleets:[],fac:JSON.parse(JSON.stringify(FACTIONS0)),wt:8,nid:1,fired:{},log:[],over:false,warStart:{},peaceT:{}};
  const owned={};P.forEach(p=>{(owned[p.tag]=owned[p.tag]||[]).push(p.id)});
  S.prov=P.map(p=>({o:p.tag,c:p.tag,civ:0,mil:0,dock:0,sl:TERRAIN[PT[p.id]].slots+Math.floor(PV[p.id]/4)}));
  for(const[tag,d]of Object.entries(NATION_DEF)){
    if(!owned[tag])continue;
    const N={tag,alive:true,ideo:d[2],leader:d[3],major:!!d[15],mp:d[7],mpm:d[8],slots:d[14],
      stock:{inf:d[9]>10?400:120,art:30,tank:d[10]?80:0,ftr:d[11],bmb:d[12],cas:AIR0[tag]?AIR0[tag][0]:0,nav:AIR0[tag]?AIR0[tag][1]:0,trp:0,mot:0},airAuto:true,wing:{},
      lines:[],ships:[],cons:[],train:[],res:[],done:[],war:[],guar:[],just:null,justDone:null,ai:tag!==player,lend:0,raid:0,bombDmg:0,stat:{lostDiv:0,killDiv:0}};
    let cap=MAP.caps[tag];if(cap==null||P[cap].tag!==tag)cap=owned[tag].sort((a,b)=>PV[b]-PV[a])[0];N.capital=cap;N.over=OVERLORD[tag]||null;
    const st=new Set([...START_TECH._all,...(N.major?START_TECH._major:[]),...(START_TECH[tag]||[])]);N.done=[...st];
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
  const FORTS=[['FRA',['GER'],2],['GER',['FRA'],2],['CZE',['GER','AUS'],2],['FIN',['SOV'],2],['BEL',['GER'],1],['SOV',['POL','ROM','LAT','EST'],1],['ITA',['FRA','YUG'],1],['GRE',['BUL'],2],['SWI',['GER','ITA','FRA'],2]];
  S.prov.forEach((q,i)=>{q.fort=0;for(const[t,nb,l]of FORTS)if(q.o===t&&NB[i].some(x=>nb.includes(S.prov[x].o))&&(t!=='FIN'||P[i].lat<62.5))q.fort=Math.max(q.fort,l)});
  for(const f of Object.values(S.fac))f.m=f.m.filter(t=>S.nations[t]);
  for(const N of Object.values(S.nations)){N.fac=null;for(const[k,f]of Object.entries(S.fac))if(f.m.includes(N.tag))N.fac=k}
  // 部隊配置
  for(const N of Object.values(S.nations)){const d=NATION_DEF[N.tag];
    const pl=owned[N.tag];
    const w=pl.map(p=>{let b=0;for(const q of NB[p])if(P[q].tag!==N.tag)b+=S.nations[P[q].tag]&&S.nations[P[q].tag].major?3:1.2;return (PV[p]*.4+b+.3)*(colonial(N.tag,p)?.35:1)});
    const tw=w.reduce((a,b)=>a+b,0);
    const place=(n,type)=>{for(let k=0;k<n;k++){let r=rnd()*tw,i=0;while(r>w[i]&&i<w.length-1){r-=w[i];i++}addUnit(N.tag,type,pl[i])}};
    place(d[9],'inf');place(d[10],'arm');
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
  if(S.nations.ITA&&S.nations.ETH){S.nations.ITA.war.push('ETH');S.nations.ETH.war.push('ITA');S.warStart['ETH-ITA']=0}
  initGenerals();for(const N of Object.values(S.nations)){N.pp=50;N.adv=[];N.tpl=defaultTpls();N.trade=[];N.focus={cur:null,prog:0,done:[]};initMorale(N);organize(N)}
  refreshAll();resTick();initFill();
  log(`${dstr(0)}:你開始以${nm(player)}進行遊戲。`,'big');
}
function makeNation(tag){if(S.nations[tag]){S.nations[tag].alive=true;return S.nations[tag]}const d=NATION_DEF[tag];
  const N={tag,alive:true,ideo:d[2],leader:d[3],major:!!d[15],mp:d[7],mpm:d[8],slots:d[14],stock:{inf:100,art:10,tank:0,ftr:0,bmb:0,cas:0,nav:0,trp:0,mot:0},airAuto:true,wing:{},
    lines:[],ships:[],cons:[],train:[],res:[],done:[...START_TECH._all],war:[],guar:[],just:null,justDone:null,ai:true,lend:0,raid:0,bombDmg:0,stat:{lostDiv:0,killDiv:0},fac:null,over:null,capital:0,cMil:0};
  S.nations[tag]=N;return N}
function addUnit(tag,type,p,str=1,org=1,tp){const u={id:S.nid++,tag,type,tp:tp||type,p,str,org,path:[],prog:0,att:null,entr:0,sea:null};S.units.push(u);return u}
function addFleet(tag,z,ships,mis){const f={id:S.nid++,tag,z,ships:{...ships},dmg:{dd:0,cl:0,bb:0,cv:0,ss:0},path:[],prog:0,mis:mis||'patrol'};S.fleets.push(f);return f}

// ---------- 關係 ----------
function N_(t){return S.nations[t]}
function alive(t){const n=S.nations[t];return n&&n.alive}
function atWar(a,b){const n=S.nations[a];return !!n&&n.war.includes(b)}
function allied(a,b){if(a===b)return true;const A=S.nations[a],B=S.nations[b];return !!(A&&B&&A.fac&&A.fac===B.fac)}
function friendly(tag,p){const c=S.prov[p].c;return c===tag||allied(tag,c)}
function canEnter(tag,p){const c=S.prov[p].c;return c===tag||allied(tag,c)||atWar(tag,c)}
function hostileAt(tag,p){const l=S.at[p];if(!l)return false;for(const u of l)if(atWar(tag,u.tag)&&!u.sea)return true;return false}
function hostileUnits(tag,p){return (S.at[p]||[]).filter(u=>!u.sea&&atWar(tag,u.tag))}
function rebuildIndex(){S.at={};for(const u of S.units){if(u.sea)continue;(S.at[u.p]=S.at[u.p]||[]).push(u)}}

// ---------- 科技修正 ----------
function has(N,id){return N.done.includes(id)}
function mods(N){if(N._m&&N._mv===N.done.length)return N._m;N._m=null;const h=id=>has(N,id)?1:0;
  const m={infAD:1+.1*(h('inf1')+h('inf2')+h('inf3')+h('inf4'))+.05*h('sup1'),armAD:1+.2*h('arm2')+.2*h('arm3')+.25*h('arm4')+.1*(h('arm1b')+h('arm2b'))+.15*h('arm3b'),
    artG:1+.08*(h('art2')+h('art3')+h('art4')),allAtk:1+.1*h('mob3')+.05*h('mob4'),allDef:1+.1*h('dfn1')+.1*h('dfn2')+.15*h('dfn3')+.1*h('dfn4'),armAtk:1+.1*h('mob1')+.15*h('mob2')+.15*h('mob4'),
    org:1+.1*h('mob2')+.1*h('dfn2'),prodCap:.5+.1*(h('ind1')+h('ind2')+h('ind3')+h('ind4')+h('ind5')),cons:1+.15*(h('con1')+h('con2')+h('con3')+h('con4')),
    res:1+.1*h('res1'),slots:Math.min(6,N.slots+h('res2')+h('res3')),air:1+.25*h('ftr2')+.4*h('ftr3')+.1*h('radar')+.1*(h('gci')+h('nf1')+h('ad1'))+.15*(h('ftr2b')+h('ad2')),bomb:1+.3*h('bmb2')+.4*h('bmb3')+.4*h('jetb')+.2*h('sb1')+.25*h('sb2'),cas:1+.3*h('cas2')+.3*h('cas3')+.2*h('cs1')+.25*h('cs2'),navb:1+.3*h('navb2')+.3*h('navb3')+.1*h('cv2')+.2*h('cvd1')+.25*h('cvd2'),nav:1+.2*h('nav2')+.15*h('radar')+.1*(h('bb2')+h('dd2')+h('cv2')+h('cv3')+h('fd1')+h('fd2')),sub:1+.4*h('ss2')+.3*h('ss3')+.2*h('trd1')+.25*h('trd2')};
  peopleMods(N,m);
  N._m=m;N._mv=N.done.length;return m}
function techCost(N,id){const t=TECH[id];const y=dateOf(S.day).y;const ahead=Math.max(0,t.y-y);return Math.round(90*(1+.5*ahead)*(N.major?1:1.1)*(N.rboost&&N.rboost[t.l]||1))}
const TECH_DONE={land1(N){S.prov.forEach((q,i)=>{if(q.o===N.tag&&P[i].tag===N.tag)q.sl++})}};
function techAvail(N,id){const t=TECH[id];return !has(N,id)&&t.r.every(r=>has(N,r))&&!N.res.some(r=>r.id===id)}

// ---------- 工業 ----------
function refreshAll(){
  for(const N of Object.values(S.nations)){N.cMil=0;N.cCiv=0;N.cDock=0;N.vp=0;N.vpOwn=0;N.vpLost=0;N.provs=0}
  S.prov.forEach((q,i)=>{const C=S.nations[q.c],O=S.nations[q.o];
    if(C){const f=(q.c===q.o?1:.3)*occMult(i);C.cMil+=q.mil*f;C.cCiv+=q.civ*f;C.cDock+=q.dock*f;C.vp+=PV[i];C.provs++}
    const K=S.nations[P[i].tag];if(K&&K.alive){K.vpOwn+=PV[i];if(q.c!==P[i].tag&&!allied(P[i].tag,q.c))K.vpLost+=PV[i]}});
  for(const N of Object.values(S.nations)){N.cMil=Math.floor(N.cMil);N.cCiv=Math.floor(N.cCiv);N.cDock=Math.floor(N.cDock)}
  S.dirtyMap=true;
}
function lineFactories(N){return N.lines.reduce((a,l)=>a+l.f,0)}
function availMil(N){return N.cMil+N.lend}
// 裝備缺口:所有師團補滿兵力還差多少裝備
function eqDeficit(N){const d={inf:0,art:0,tank:0,mot:0};for(const u of S.units){if(u.tag!==N.tag)continue;const e=UT(u).eq;const m=Math.max(0,1-u.str);if(e.inf)d.inf+=e.inf*m;for(const k of['art','tank','mot'])if(e[k])d[k]+=e[k]*(u.fl&&u.fl[k]!=null?1-u.fl[k]:m)}return d}
// 援助裝備:從庫存送出步兵裝備與火砲
function sendEquip(from,to,share){const A=N_(from),B=N_(to);if(!A||!B||!B.alive)return null;const sent={};
  for(const k of['inf','art']){const n=Math.floor((A.stock[k]||0)*share);if(n<=0)continue;const pg=poolGen(A,k);A.stock[k]-=n;addStock(B,k,n,pg);sent[k]=n}
  if(!Object.keys(sent).length)return null;B.aidIn=B.aidIn||{};B.aidIn[from]=(B.aidIn[from]||0)+(sent.inf||0);
  const txt=`${sent.inf?'步兵裝備 '+sent.inf:''}${sent.inf&&sent.art?'、':''}${sent.art?'火砲 '+sent.art:''}`;
  if(to===S.player)log(`${nm(from)}援助我國${txt}。`,'good');else if(from===S.player)log(`已援助${nm(to)}${txt}。`,'');
  return sent}
function autoLines(N){const m=availMil(N);const w={inf:.38,mot:has(N,'mot1')?.05:0,art:has(N,'art1')?.15:0,tank:has(N,'arm1')?.14:0,ftr:has(N,'ftr1')?.2:0,bmb:has(N,'bmb1')?.06:0,cas:has(N,'cas1')?.07:0,nav:has(N,'navb1')&&N.cDock>0?.05:0,trp:has(N,'para1')&&N.stock.trp<150?.015:0};
  if(N.war.length){w.inf+=.1}
  if(N.ai){const def=eqDeficit(N);
    if(def.inf>N.stock.inf*2&&def.inf>200){const sev=Math.min(1,def.inf/(N.stock.inf+800));w.inf+=.6*sev;for(const k of['ftr','bmb','cas','nav','tank','mot','trp'])if(w[k])w[k]*=1-.7*sev}
    if(def.art>N.stock.art*2&&def.art>40&&w.art)w.art+=.1;
    if(N.stock.inf>2500)w.inf=.08;if(N.stock.art>400)w.art=.03;if(N.stock.tank>900)w.tank*=.4;if(N.stock.inf>2500&&w.tank)w.tank+=.1}
  const tw=Object.values(w).reduce((a,b)=>a+b,0);let used=0;const keys=Object.keys(w).filter(k=>w[k]>0);
  const want={};keys.forEach(k=>{want[k]=Math.floor(m*w[k]/tw);used+=want[k]});let left=m-used;while(left-->0)want[keys[left%keys.length]]++;
  for(const k of keys){let l=N.lines.find(x=>x.eq===k);if(!l){l={eq:k,f:0,eff:.15};N.lines.push(l)}l.f=want[k]}
  N.lines=N.lines.filter(l=>l.f>0||!N.ai)}
function dayProduction(N){const m=mods(N);let avail=availMil(N);let tot=lineFactories(N);
  if(tot>avail&&tot>0){const k=avail/tot;let s=0;for(const l of N.lines){l.f=Math.floor(l.f*k);s+=l.f}}
  const mult=(1-N.raid)*(1-N.bombDmg)*stabMult(N);
  for(const l of N.lines){if(!l.f)continue;const ic=l.f*l.eff*mult*lineResMult(N,l.eq);addStock(N,l.eq,ic/EQ[l.eq].cost);l.eff=Math.min(m.prodCap,l.eff+.004)}
  // 造船
  let docks=N.cDock;
  for(const s of N.ships){if(docks<=0)break;const d=Math.min(docks,s.d||5);docks-=d;s.prog+=d*mult*dockResMult(N);
    if(s.prog>=SHIPS[s.t].cost){s.prog-=SHIPS[s.t].cost;launchShip(N,s.t);if(!s.rep){s.done=true}}}
  N.ships=N.ships.filter(s=>!s.done);
  // 建造
  let civ=Math.floor((N.cCiv*.88-(N.tradeCiv||0)+(N.exportCiv||0))*stabMult(N));
  for(const c of N.cons){if(civ<=0)break;const f=Math.min(10,civ);civ-=f;c.f=f;c.prog+=f*m.cons*.11;
    if(c.prog>=BUILD[c.b].cost){const q=S.prov[c.p];if(c.b==='fort'){if(q.c===N.tag){q.fort=Math.min(3,(q.fort||0)+1);if(N.tag===S.player)log(`要塞已在${pname(c.p)}完工(等級 ${q.fort})。`,'good')}c.done=true}else if(c.b==='aa'){if(q.c===N.tag){q.aa=Math.min(5,(q.aa||0)+1);if(N.tag===S.player)log(`防空砲已在${pname(c.p)}完工(等級 ${q.aa})。`,'good')}c.done=true}else if(q.c===N.tag&&q.civ+q.mil+q.dock<q.sl){q[c.b]++;c.done=true;if(N.tag===S.player)log(`${BUILD[c.b].n}已在${pname(c.p)}完工。`,'good');}else c.done=true;refreshAll()}}
  N.cons=N.cons.filter(c=>!c.done);
  // 訓練
  for(const t of N.train){
    if(!t.paid){const tp=tplStats(N,t.t);if(N.mp>=tp.mp&&canPay(N,tp,1)){N.mp-=tp.mp;N.stock.inf=Math.max(0,N.stock.inf-(tp.eq.inf||0));t.eg={inf:poolGen(N,'inf'),art:poolGen(N,'art'),tank:poolGen(N,'tank')};t.fl=payFill(N,tp);t.paid=true}else continue}
    t.days--;if(t.days<=0){const p=deployProv(N);if(p>=0){const nu=addUnit(N.tag,tplStats(N,t.t).cat,p,1,.7,t.t);nu.fl=t.fl||{};nu.eg=t.eg||genOf(N);if(N.tag===S.player)log(`新的${tplStats(N,t.t).n}已在${pname(p)}完成部署。`,'good')}t.done=true}}
  N.train=N.train.filter(t=>!t.done);
  // 研究
  for(const r of N.res){r.prog+=m.res;if(r.prog>=techCost(N,r.id)){N.done.push(r.id);r.done=true;if(TECH_DONE[r.id])TECH_DONE[r.id](N);if(N.rboost&&N.rboost[TECH[r.id].l]){delete N.rboost[TECH[r.id].l];if(N.tag===S.player)log('國策的研究加成已用掉。','')}if(N.tag===S.player)log(`研究完成:${TECH[r.id].n}`,'good');if(r.id==='res2'&&N.tag===S.player)log('研究槽 +1','good')}}
  N.res=N.res.filter(r=>!r.done);
}
// 裝備:步兵裝備與坦克必須足夠才能訓練/補員;火砲、卡車為選配,缺了就是「裝備滿編率」不足
const OPT_EQ={art:1,mot:1};
// 裝備滿編率:師團裡步兵裝備以外的裝備(火砲、坦克、卡車)各自有一個 0~1 的滿編率
function fillKeys(tp){return Object.keys(tp.eq).filter(k=>k!=='inf')}
function fill0(N){return Math.min(1,.25+((N.cCiv||0)+(N.cMil||0))/60)}// 開局滿編率:依工業規模
function initFill(){for(const N of Object.values(S.nations)){N.eqg=genOf(N);N.capt=N.capt||{}}for(const u of S.units){const N=N_(u.tag);if(!N)continue;const f=fill0(N);u.fl={};for(const k of fillKeys(UT(u)))u.fl[k]=k==='tank'?1:f;u.eg=genOf(N)}}
// 裝備庫存的平均世代:新生產的用目前科技,援助與繳獲的用對方的世代
function poolGen(N,k){return N.eqg&&N.eqg[k]!=null?N.eqg[k]:newGen(N,k)}
function addStock(N,k,x,g){if(x<=0)return;const s=Math.max(0,N.stock[k]||0);if(k==='inf'||k==='art'||k==='tank'){N.eqg=N.eqg||{};const pg=poolGen(N,k);N.eqg[k]=(pg*s+(g==null?newGen(N,k):g)*x)/(s+x)}N.stock[k]=s+x}
// 單位補充裝備時,裝備世代往庫存平均值靠攏
function takeGen(u,N,k,have,add){if(add<=0||!(k==='inf'||k==='art'||k==='tank'))return;u.eg=u.eg||genOf(N);const cur=u.eg[k]??poolGen(N,k);u.eg[k]=(cur*Math.max(0,have)+poolGen(N,k)*add)/(Math.max(0,have)+add)}
// 繳獲:戰鬥中佔上風的一方取得敵方損失裝備的一部分
const CAPT=.12;function capture_eq(by,u,ls){const B=N_(by),N=N_(u.tag);if(!B||!N||ls<=0)return;const tp=UT(u);for(const k of['inf','art']){const e=tp.eq[k];if(!e)continue;const x=e*ls*CAPT*(k==='inf'?1:(u.fl&&u.fl[k]!=null?u.fl[k]:1));if(x<=0)continue;addStock(B,k,x,u.eg&&u.eg[k]||poolGen(N,k));B.capt=B.capt||{};B.capt[k]=(B.capt[k]||0)+x}}
function payFill(N,tp){const fl={};for(const[k,v]of Object.entries(tp.eq)){if(k==='inf')continue;const got=Math.min(v,N.stock[k]||0);N.stock[k]=(N.stock[k]||0)-got;fl[k]=v>0?got/v:1}return fl}
function refill(u,N,tp){if(!u.fl)u.fl={};for(const k of fillKeys(tp)){if(u.fl[k]==null)u.fl[k]=0;if(u.fl[k]>=1)continue;const need=Math.min(.03,1-u.fl[k]),amt=tp.eq[k]*need,got=Math.min(amt,N.stock[k]||0);if(got<=0)continue;N.stock[k]-=got;takeGen(u,N,k,u.fl[k],got/tp.eq[k]);u.fl[k]+=got/tp.eq[k]}
  // 換裝:庫存有較新世代的裝備時,每次汰換 2%
  for(const k of['inf','art','tank']){const e=tp.eq[k];if(!e||!u.eg)continue;const pg=poolGen(N,k);if((u.eg[k]||1)>=pg-.02||(N.stock[k]||0)<e*3)continue;N.stock[k]-=e*.02;u.eg[k]=u.eg[k]*.98+pg*.02}
  for(const k in u.fl)if(!tp.eq[k])delete u.fl[k]}
function canPay(N,tp,f){for(const[k,v]of Object.entries(tp.eq))if(!OPT_EQ[k]&&N.stock[k]<v*f)return false;return true}
function pay(N,tp,f){for(const[k,v]of Object.entries(tp.eq))N.stock[k]=Math.max(0,N.stock[k]-v*f)}
function deployProv(N){const q=S.prov[N.capital];if(q&&q.c===N.tag)return N.capital;let b=-1,bv=-1;S.prov.forEach((x,i)=>{if(x.c===N.tag&&x.o===N.tag&&PV[i]>bv&&!hostileAdj(N.tag,i)){bv=PV[i];b=i}});if(b<0)S.prov.forEach((x,i)=>{if(x.c===N.tag&&PV[i]>bv){bv=PV[i];b=i}});return b}
function hostileAdj(tag,p){for(const q of NB[p])if(atWar(tag,S.prov[q].c))return true;return false}
function launchShip(N,t){let z=N.homeZone;if(z==null)return;
  const sub=t==='ss';let f=S.fleets.find(f=>f.tag===N.tag&&f.z===z&&!f.path.length&&(sub?isSubFleet(f):!isSubFleet(f)));
  if(!f)f=addFleet(N.tag,z,{dd:0,cl:0,bb:0,cv:0,ss:0},'patrol');f.ships[t]++;
  if(N.tag===S.player)log(`新的${SHIPS[t].n}已下水,加入${SEA(z).name}的艦隊。`,'good')}
function isSubFleet(f){return f.ships.ss>0&&!f.ships.dd&&!f.ships.cl&&!f.ships.bb&&!f.ships.cv}
function pname(p){return P[p].name||('省份 '+p)}

// ---------- 部隊 ----------
function travelDays(a,b,type,spd){const d=dist(a,b);return Math.max(1,d/(spd||TPL[type].spd)*TERRAIN[PT[b]].move)}
// Dijkstra 路徑
function findPath(tag,from,to,type,safe){if(from===to)return[];const n=NL;const D=new Float64Array(n).fill(Infinity),prev=new Int32Array(n).fill(-1);D[from]=0;
  const heap=[[0,from]];const push=(x)=>{heap.push(x);let i=heap.length-1;while(i>0){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}};
  const pop=()=>{const t=heap[0],l=heap.pop();if(heap.length){heap[0]=l;let i=0;for(;;){const a=2*i+1,b=a+1;let m=i;if(a<heap.length&&heap[a][0]<heap[m][0])m=a;if(b<heap.length&&heap[b][0]<heap[m][0])m=b;if(m===i)break;[heap[m],heap[i]]=[heap[i],heap[m]];i=m}}return t};
  while(heap.length){const[d,x]=pop();if(d>D[x])continue;if(x===to)break;
    for(const y of NB[x]){if(!canEnter(tag,y))continue;if(safe&&y!==to&&!friendly(tag,y))continue;const nd=d+travelDays(x,y,type)+(atWar(tag,S.prov[y].c)&&y!==to?3:0);if(nd<D[y]){D[y]=nd;prev[y]=x;push([nd,y])}}}
  if(prev[to]<0)return null;const path=[];for(let x=to;x!==from;x=prev[x])path.push(x);return path.reverse()}
function bfsHops(tag,srcs,passFn){const d=new Int16Array(NL).fill(-1);const q=[];for(const s of srcs){d[s]=0;q.push(s)}
  for(let i=0;i<q.length;i++){const x=q[i];for(const y of NB[x]){if(d[y]>=0||!passFn(y))continue;d[y]=d[x]+1;q.push(y)}}return d}
// 海路:回傳經過的海域
function seaRoute(from,to){const A=P[from].s,B=new Set(P[to].s);if(!A.length||!B.size)return null;
  const prev=new Map();const q=[];for(const z of A){prev.set(z,-1);q.push(z)}
  for(let i=0;i<q.length;i++){const z=q[i];if(B.has(z)){const r=[];for(let x=z;x!==-1;x=prev.get(x))r.push(x);return r.reverse()}
    for(const y of SEA(z).n)if(!prev.has(y)){prev.set(y,z);q.push(y)}}return null}
function navStr(f){const m=mods(N_(f.tag)||{done:[]});let s=0;for(const k of SHIP_KEYS)s+=f.ships[k]*SHIPS[k].pow;return s*m.nav}
function surfStr(f){const m=mods(N_(f.tag)||{done:[]});let s=0;for(const k of SHIP_KEYS)if(k!=='ss')s+=f.ships[k]*SHIPS[k].pow;return s*m.nav}
function seaControl(tag,z){let mine=0,en=0;for(const f of S.fleets){const w=f.z===z?1:SEA(z).n.includes(f.z)?.4:0;if(!w)continue;const s=surfStr(f)*w;if(allied(tag,f.tag))mine+=s;else if(atWar(tag,f.tag))en+=s}return{mine,en}}
function orderUnits(units,dest){let ok=0,fail='';
  for(const u of units){if(u.sea)continue;
    if(u.p===dest){u.path=[];u.att=null;ok++;continue}
    const path=findPath(u.tag,u.p,dest,u.type);
    if(path){u.path=path;u.att=null;u.prog=0;ok++;continue}
    const r=orderSea(u,dest);if(r===true)ok++;else fail=r}
  return{ok,fail}}
function landContact(tag,x){for(let i=0;i<NL;i++){if(S.prov[i].c!==x)continue;for(const q of NB[i])if(q<NL&&friendly(tag,q))return true}return false}
function orderSea(u,dest){
  if(!P[u.p].s.length)return '這支部隊不在沿海省份,無法經海路前往。';
  if(!P[dest].s.length)return '目標無法經陸路到達,也不是沿海省份。';
  if(!canEnter(u.tag,dest))return `需要先對${nm(S.prov[dest].c)}宣戰。`;
  const route=seaRoute(u.p,dest);if(!route)return '找不到可行的海路。';
  const inv=atWar(u.tag,S.prov[dest].c);
  if(inv&&!has(N_(u.tag),'lnd1')&&landContact(u.tag,S.prov[dest].c))return `與${nm(S.prov[dest].c)}已有陸地戰線,另外登陸開闢第二戰場需要「兩棲登陸艇」科技。`;
  if(inv){const last=route[route.length-1];const sc=seaControl(u.tag,last);if(sc.mine<=0||sc.mine<sc.en)return `登陸需要在${SEA(last).name}握有制海權(派艦隊過去)。`}
  let danger=false;for(const z of route){const sc=seaControl(u.tag,z);if(sc.en>sc.mine)danger=true}
  const lnd=has(N_(u.tag),'lnd1'),prep=inv?(lnd?25:40):0,days=Math.round(3+route.length*1.4+(inv?3:0))+prep;
  u.sea={dst:dest,days,prep,inv,danger,from:u.p,route};u.path=[];u.att=null;
  if(inv)invThreat(u,dest,days);
  return true}
// 登陸情報:準備登陸期間,守方會得知目標與大約兵力
function invThreat(u,dest,days){S.thr=S.thr||{};const x=S.prov[dest].c,until=S.day+days,ap=unitPow(u,dest,true)*(has(N_(u.tag),'lnd1')?.75:.5);
  let t=S.thr[dest];if(!t||t.by!==u.tag||t.until<S.day){t=S.thr[dest]={by:u.tag,x,until,ap:0,n:0,logged:false,err:.7+rnd()*.6}}t.ap+=ap;t.n++;t.until=Math.max(t.until,until);
  if(!t.logged){t.logged=true;const d=days;
    if(u.tag===S.player)log(`登陸部隊開始在港口集結準備,約 ${d} 天後登陸${pname(dest)}。敵方可能會察覺並增援。`,'');
    else if(x===S.player||allied(S.player,x))log(`情報:偵察發現${nm(u.tag)}正在港口集結船隻,準備登陸${pname(dest)}(約 ${d} 天後)!`,'warn')}}

const CHN_SET=new Set(['CHI','PRC','SHX','GXC','YUN','XSM']);
// 戰力倍率:兵力、組織、補給、天候、將領、訓練(QUAL)等。地形/工事另外計算(見 defMod)
function unitMult(u,E,attack){const N=N_(u.tag),m=mods(N);let v=u.str*(.55+.45*u.org);
  if(u.type!=='inf'&&attack)v*=m.armAtk*TERRAIN[PT[E]].arm;
  v*=attack?m.allAtk:m.allDef;
  if(!attack&&P[E].tag===u.tag&&u.tag==='SOV')v*=1.15;
  if(!inSupply(u))v*=.55;else v*=1-supPen(u.tag,u.p,attack);// 補給距離
  v*=.5+.5*srate(u.tag,u.p);// 支援率
  if(!u.sea&&!attack)v*=stackMult(u.tag,u.p);// 堆疊懲罰(防守;進攻已受戰鬥寬度限制)
  if(attack&&u.sea&&u.sea.beach)v*=has(N,'lnd1')?.75:.5;// 灘頭戰:登陸部隊的戰力懲罰
  if((PT[E]==='mountain'||PT[E]==='hills')&&has(N,'mtn1'))v*=1.15;
  if(attack&&isWinter(E,u.tag)&&!genIgnoresWinter(u))v*=.6;
  if(attack)v*=wxAtk(E);if(u.type==='arm')v*=fuelMult(N);
  v*=genMod(u,E,attack);
  if(attack&&intelOn(u.tag,S.prov[E].c))v*=1.1;
  if(attack&&S.blitz&&S.blitz[u.tag]>S.day)v*=u.type==='arm'?1.5:1.3;
  if(S.surprise&&S.surprise[u.tag]>S.day)v*=.75;
  if(u.tag==='SOV'&&S.day<PURGE_END)v*=N.unpurge?(attack?.85:.93):(attack?.7:.85);
  return v*(QUAL[u.tag]||1)}
// 堆疊懲罰:一省同陣營部隊超過 2 倍戰鬥寬度時,每多一個師(寬 13)全省部隊防守戰力 −2%(最低 −50%),組織度恢復也變慢
function stackLim(p){return (WIDTH[PT[p]]||8)*2*13}
function stackW(tag,p){let w=0;for(const x of S.at[p]||[])if(!x.sea&&(x.tag===tag||allied(tag,x.tag)))w+=UT(x).w;return w}
function stackMult(tag,p){if(S._stkD!==S.day){S._stkD=S.day;S._stk=new Map()}const k=tag+'|'+p;let v=S._stk.get(k);
  if(v==null){const ex=(stackW(tag,p)-stackLim(p))/13;v=ex>0?Math.max(.5,1-.02*ex):1;S._stk.set(k,v)}return v}
// 防守方的地形、塹壕、要塞:讓進攻方的攻擊打折
function defMod(E,entr){return TERRAIN[PT[E]].def*(1+.25*(entr||0))*(1+.22*(S.prov[E].fort||0))}
// 單一數值的估計戰力(AI 評估、威脅估計用);實際戰鬥用 clash()
function unitPow(u,E,attack){const t=unitStats(u),v=unitMult(u,E,attack),f=t.soft*.85+t.hard*.15;
  return attack?v*(f+.5*t.brk)/6.5:v*(.5*f+t.dfn)/6.5*defMod(E,u.entr)}
// 戰鬥結算(鋼四式):攻擊次數 = 軟攻×(1−硬度)+硬攻×硬度;
// 被「防禦」(守方)或「突破」(攻方)擋下的攻擊傷害只有 1/4;裝甲高於對方穿甲時受到的傷害減半
const DMG_BLK=.1,DMG_HIT=.4;
function sideStats(us,E,attack,mul){let s=0,h=0,db=0,ar=0,pi=0,hd=0,w=0,en=0;const arl=[];
  for(const u of us){const t=unitStats(u),m=unitMult(u,E,attack)*(mul||1),uw=UT(u).w;s+=t.soft*m;h+=t.hard*m;db+=(attack?t.brk:t.dfn)*m;ar+=t.armor*uw;pi+=t.pierce*uw;arl.push([t.armor,uw]);hd+=t.hardness*uw;w+=uw;en+=(u.entr||0)*uw}
  w=Math.max(1,w);return{s,h,db,ar:ar/w,pi:pi/w,hd:hd/w,en:en/w,n:us.length,arl,w}}
// 裝甲未被擊穿的部隊比例(依寬度)
function armShare(x,pi){let s=0;for(const[a,w]of x.arl)if(a>pi)s+=w;return s/x.w}
function clash(A,D,E,amA,amD){const a=sideStats(A,E,true,amA),d=sideStats(D,E,false,amD);const dm=defMod(E,d.en);
  const fa=(a.s*(1-d.hd)+a.h*d.hd)/dm,fd=a.n?d.s*(1-a.hd)+d.h*a.hd:0;
  let dD=DMG_BLK*Math.min(fa,d.db)+DMG_HIT*Math.max(0,fa-d.db),dA=DMG_BLK*Math.min(fd,a.db)+DMG_HIT*Math.max(0,fd-a.db);
  const arA=armShare(a,d.pi),arD=armShare(d,a.pi);dA*=1-.5*arA;dD*=1-.5*arD;
  const pA=dA/Math.max(1,a.n),pD=dD/Math.max(1,d.n);
  return{a,d,fa,fd,dD,dA,pA,pD,dm,arA,arD,r:pD/Math.max(.01,pA)}}
function isWinter(p,tag){const m=dateOf(S.day).m;if(!(m===12||m<=2)||P[p].lat<=48||P[p].lon<=23)return false;if(tag==='FIN')return false;if(tag==='SOV')return S.prov[p].o==='FIN';return true}
function inSupply(u){const s=S.sup&&S.sup[u.tag];return !s||s[u.p]>0}

// ---------- 每日推進 ----------
function step(){
  if(S.over)return;
  S.day++;
  const dt=dateOf(S.day);
  rebuildIndex();
  moveUnits();
  rebuildIndex();
  battles();
  seaMoves();
  rebuildIndex();
  const NS=Object.values(S.nations).filter(n=>n.alive);
  // 空軍
  computeAir();
  airDay();
  for(let i=0;i<NS.length;i++){const N=NS[i];if((S.day+i)%10===0&&(N.ai||N.airAuto!==false))aiAir(N)}
  // 艦隊
  navalDay();
  if(S.day%2===0)computeSupply();
  for(const u of S.units){const m=mods(N_(u.tag));
    if(u.att==null&&!u.sea){const rec=(u.path.length?.025:.05)*m.org*genOrg(u)*wsOrg(N_(u.tag))*(weather(u.p)==='heat'?.8:1)*(inSupply(u)?1:.2)*(.4+.6*srate(u.tag,u.p))*stackMult(u.tag,u.p)*(isWinter(u.p,u.tag)?.5:1);u.org=Math.min(1,u.org+rec);if(!u.path.length)u.entr=Math.min(1,u.entr+.02)}
    if(!inSupply(u)&&!u.sea)u.str=Math.max(.1,u.str-.006);
    // 補充
    if(u.str<1&&!u.sea&&inSupply(u)){const N=N_(u.tag),tp=UT(u);const need=Math.min(.03,1-u.str);
      if(N.mp>=tp.mp*need&&N.stock.inf>=(tp.eq.inf||0)*need){N.mp-=tp.mp*need;N.stock.inf-=(tp.eq.inf||0)*need;takeGen(u,N,'inf',u.str,need);u.str+=need}}
    if(!u.sea&&inSupply(u)&&S.day%3===0){const tp=UT(u);refill(u,N_(u.tag),tp)}}
  if(S.day%5===0)resTick();
  for(let i=0;i<NS.length;i++){const N=NS[i];ppDay(N);moraleDay(N);if((S.day+i)%15===0)organize(N);if((S.day+i)%30===0&&(N.ai||N.tradeAuto!==false))aiTrade(N)}
  if(S.player&&alive(S.player)&&S.day%2===0)plansTick(N_(S.player));
  for(let i=0;i<NS.length;i++){const N=NS[i];focusDay(N);if(N.ai&&(S.day+i)%5===0)aiFocus(N)}
  if(S.day%10===0)volTick();
  for(let i=0;i<NS.length;i++){const N=NS[i];spyDay(N);if(N.ai&&(S.day+i)%20===0)aiSpy(N)}
  if(S.day%5===0)occTick();
  for(const N of NS){dayProduction(N);if(N.just){N.just.days--;if(N.just.days<=0){N.justDone={tgt:N.just.tgt,until:S.day+365};if(N.tag===S.player)log(`對${nm(N.just.tgt)}的戰爭藉口已完成,可以宣戰了。`,'good');N.just=null}}}
  if(dt.d===1){histTick();for(const N of NS){N.mp+=Math.round(N.mpm*(1+(mods(N).mpm||0))*wsMP(N));N.bombDmg*=.5}S.wt=Math.max(0,S.wt-.2);computeRaid()}
  // AI
  for(let i=0;i<NS.length;i++){const N=NS[i];if(N.ai&&(S.day+i)%4===0)aiTick(N)}
  runEvents();
  if(S.day%30===0)autosave();
  if(S.day>=dayOf(1948,1,1)&&!S.over){gameOver('時間到了:1948 年 1 月 1 日。');}
}
function moveUnits(){
  for(const u of S.units){if(u.sea||u.att!=null||!u.path.length)continue;
    const nx=u.path[0];
    if(!NB[u.p].includes(nx)){u.path=[];continue}
    if(hostileAt(u.tag,nx)){u.att=nx;u.prog=0;continue}
    if(!canEnter(u.tag,nx)){u.path=[];if(u.tag===S.player)log('部隊無法進入非交戰國的領土,移動已取消。','warn');continue}
    u.prog+=(inSupply(u)?1:.6)*(supProv(u.tag,u.p)<.3?.75:1)*wxMove(nx);u.entr=0;
    const qn=S.prov[nx];let tm=1;if(atWar(u.tag,qn.c)){tm=1.5;
      // 孤軍深入敵國本土:民兵與游擊抵抗,推進緩慢
      if(P[nx].tag===qn.c&&(S.at[u.p]||[]).filter(x=>allied(x.tag,u.tag)).length<=2)tm=4}
    if(u.prog>=travelDays(u.p,nx,u.type,UT(u).spd)*tm){u.p=nx;u.prog=0;u.path.shift();capture(nx,u.tag)}}
}
function capture(p,tag){const q=S.prov[p];if(q.c===tag)return;if(!atWar(tag,q.c))return;
  const old=q.c;q.c=(alive(q.o)&&allied(tag,q.o))?q.o:tag;q.capT=S.day;
  // 被佔領省份的建造工程取消
  const ON=N_(old);if(ON)ON.cons=ON.cons.filter(c=>c.p!==p);
  refreshAll();
  if(p===N_(old)?.capital){if(tag===S.player||old===S.player||allied(S.player,tag)||allied(S.player,old))log(`${nm(tag)}攻佔了${nm(old)}的首都${pname(p)}!`,'big');relocateCapital(old)}
  checkCapitulation(old);if(q.o!==old)checkCapitulation(q.o)}
// 遷都:大國首都失守後遷往後方
const CAP2={CHI:['重慶','成都','昆明'],SOV:['古比雪夫','斯維爾德洛夫斯克','新西伯利亞'],USA:['丹佛']};
function relocateCapital(t){const N=N_(t);if(!N||!N.alive||!CAP2[t])return;const own=[];S.prov.forEach((q,i)=>{if(q.c===t&&P[i].tag===t)own.push(i)});
  if(own.length<6)return;
  let c=-1;for(const n of CAP2[t]||[]){const p=provByCity(n);if(p>=0&&S.prov[p].c===t){c=p;break}}
  if(c<0){const d=bfsHops(t,S.prov.map((q,i)=>i).filter(i=>atWar(t,S.prov[i].c)),()=>true);own.sort((a,b)=>(PV[b]+Math.min(8,d[b]))-(PV[a]+Math.min(8,d[a])));c=own[0]}
  if(c===N.capital)return;N.capital=c;if(t===S.player||allied(S.player,t))log(`${nm(t)}遷都至${pname(c)}。`,'big')}
const WIDTH={plains:10,desert:10,forest:8,hills:8,urban:8,mountain:6,marsh:6,jungle:6};
// 預估進攻勝算(與實際戰鬥同一套算法,含寬度與空軍/艦砲)
function fitW(us,E,att,cap){const l=us.map(u=>[u,unitPow(u,E,att)]).sort((x,y)=>y[1]-x[1]);const r=[];let w=0;for(const[u]of l){const uw=UT(u).w;if(r.length&&w+uw>cap)continue;r.push(u);w+=uw}return r}
// 勝算 = 我方撐得住的天數 ÷ 擊潰守軍需要的天數。守軍要全部(含預備隊)組織度歸零才會撤退,
// 所以疲憊的守軍(組織度低)容易打,滿編的深厚堆疊很難打
function attackOdds(tag,us,E,Dx){const D=Dx||(S.at[E]||[]).filter(d=>!d.sea&&atWar(tag,d.tag));if(!D.length)return 9;const wd=WIDTH[PT[E]]||8,dirs=new Set(us.map(u=>u.sea?-1:u.p)).size;
  const A=fitW(us,E,true,Math.round(wd*Math.min(2,1+.5*(dirs-1)))*13),Df=fitW(D,E,false,wd*13);
  const c=clash(A,Df,E,zoneMod(tag,E,1)*shoreMod(tag,E),zoneMod(S.prov[E].c,E,1));
  let oA=0;for(const u of A)oA+=u.org;oA/=Math.max(1,A.length);let oD=0;for(const d of D)oD+=Math.max(0,d.org-.03);
  const tA=Math.max(.02,oA-.08)/Math.max(1e-4,c.pA),tD=oD/Math.max(1e-4,c.pD*Df.length+.5*c.pD*(D.length-Df.length));
  return tA/Math.max(.01,tD)}
const CLASH_K=.006;// 每點傷害造成的組織度損失
function battles(){S.battles=[];
  const groups=new Map();const zb=new Map();for(const u of S.units){if(u.att==null)continue;
    if(u.sea&&u.sea.beach){if(u.org<.08){beachFail(u);continue}}
    else if(u.org<.08||!NB[u.p].includes(u.att)){u.att=null;u.path=[];continue}if(!groups.has(u.att))groups.set(u.att,[]);groups.get(u.att).push(u)}
  for(const E of groups.keys())zb.set(PAZ[E],(zb.get(PAZ[E])||0)+1);
  for(let[E,A]of groups){let D=(S.at[E]||[]).filter(d=>!d.sea&&A.some(a=>atWar(a.tag,d.tag)));
    if(!D.length){const bl=[];for(const a of A){if(a.sea&&a.sea.beach){bl.push(a);continue}a.att=null;if(a.path[0]!==E)a.path=[E]}if(bl.length)beachLand(bl,E);continue}
    const at=A[0].tag,dt=D[0].tag;
    // 戰鬥寬度:地形決定每場戰鬥能投入的師團數,多方向進攻可增加寬度
    const wd=WIDTH[PT[E]]||8;const dirs=new Set(A.map(a=>a.sea?-1:a.p)).size;
    const wA=Math.round(wd*Math.min(2,1+.5*(dirs-1))),wD=wd;
    const fit=(arr,cap)=>{const r=[];let used=0;for(const x of arr){const w=UT(x[0]).w;if(r.length&&used+w>cap)continue;r.push(x);used+=w}return r};
    const pa=fit(A.map(a=>[a,unitPow(a,E,true)]).sort((x,y)=>y[1]-x[1]),wA*13),pd=fit(D.map(d=>[d,unitPow(d,E,false)]).sort((x,y)=>y[1]-x[1]),wD*13);
    A=pa.map(x=>x[0]);const Dall=D;D=pd.map(x=>x[0]);
    const nbz=zb.get(PAZ[E])||1;const amA=zoneMod(at,E,nbz),amD=zoneMod(dt,E,nbz),nv=shoreMod(at,E);
    const c=clash(A,D,E,amA*nv,amD);const r=c.r;
    const hit=(u,p)=>{const k=(.8+rnd()*.4)*p*CLASH_K;const o=u.str;u.org=Math.max(0,u.org-Math.min(.3,k));u.str=Math.max(.05,u.str-Math.min(.06,k*.12));
      const ls=o-u.str;capture_eq(u===D[0]||D.includes(u)?(r>1?at:null):(r<1?dt:null),u,ls);
      if(u.fl){for(const e in u.fl)u.fl[e]=Math.max(0,u.fl[e]-ls)}};
    for(const d of D)hit(d,c.pD);for(const a of A)hit(a,c.pA);
    // 預備隊也承受部分壓力(避免無限堆疊)
    if(Dall.length>D.length){const k=.5*c.pD*CLASH_K;for(const d of Dall)if(!D.includes(d))d.org=Math.max(0,d.org-Math.min(.15,k))}
    const bz=A.find(a=>a.sea);S.battles.push({E,from:A.map(a=>a.sea?-1:a.p),bz:bz?bz.sea.route[bz.sea.route.length-1]:null,r,at,dt,amA,amD,nv,nA:A.length,nD:D.length,beach:!!bz,c:{fa:c.fa,fd:c.fd,db:c.d.db,ab:c.a.db,dm:c.dm,arA:c.arA,arD:c.arD,hA:c.a.hd,hD:c.d.hd,pA:c.pA,pD:c.pD}});genXP(A);genXP(D);
    for(const d of Dall)if(d.org<=.03)retreat(d,A[0].tag);
    for(const a of A)if(a.org<.08){if(a.sea&&a.sea.beach)beachFail(a);else{a.att=null;a.path=[]}}}
}
function retreat(d,by){const opts=NB[d.p].filter(q=>friendly(d.tag,q)&&!hostileAt(d.tag,q)&&S.prov[q].c!==undefined);
  if(opts.length){const sd=S.sdist&&S.sdist[d.tag];
    // 撤往遠離敵軍、連得回後方的省份;條件相近時選部隊較少的(避免全部擠進同一省形成口袋)
    const sc=q=>{let h=0;for(const x of NB[q])if(x<NL&&atWar(d.tag,S.prov[x].c))h++;const s=sd?(sd[q]>=0?sd[q]:15):0;return h*3+s*.5+(S.at[q]||[]).length*.08};
    opts.sort((a,b)=>sc(a)-sc(b));const q=opts[0];
    S.at[d.p]=(S.at[d.p]||[]).filter(x=>x!==d);d.p=q;(S.at[q]=S.at[q]||[]).push(d);d.path=[];d.att=null;d.entr=0;d.org=0}
  else{if(window.DIAG)(S.deathLog=S.deathLog||[]).push([S.day,d.tag,d.p,by]);capture_eq(by,d,d.str*3);d.dead=true;S.units=S.units.filter(x=>x!==d);S.at[d.p]=(S.at[d.p]||[]).filter(x=>x!==d);N_(d.tag).stat.lostDiv++;if(N_(by))N_(by).stat.killDiv++;
    if(d.tag===S.player)log(`一個${UT(d).n}在${pname(d.p)}被包圍殲滅!`,'bad');else if(by===S.player)log(`我軍在${pname(d.p)}殲滅了${nm(d.tag)}的一個${TPL[d.type].n}。`,'good')}}
function seaMoves(){const arr=new Map(),ready=new Map();
  for(const u of S.units){if(!u.sea||u.sea.beach)continue;u.sea.days--;
    if(u.sea.prep>0){u.sea.prep--;if(u.sea.prep===0){const k=u.tag+'|'+u.sea.dst;if(!ready.has(k))ready.set(k,[]);ready.get(k).push(u)}continue}
    if(u.sea.days>0)continue;const k=u.tag+'|'+u.sea.dst;if(!arr.has(k))arr.set(k,[]);arr.get(k).push(u)}
  // 準備完成:AI 依目前守軍重新評估,守備太強就取消登陸
  for(const us of ready.values()){const tag=us[0].tag,dst=us[0].sea.dst;const N=N_(tag);if(!N||!N.ai)continue;
    const all=S.units.filter(u=>u.sea&&u.tag===tag&&u.sea.dst===dst);let ap=0,dp=0;const lnd=has(N,'lnd1');for(const u of all)ap+=unitPow(u,dst,true)*(lnd?.75:.5)*shoreMod(tag,dst);
    for(const d of hostileUnits(tag,dst))dp+=unitPow(d,dst,false);
    if(ap<dp*.9){for(const u of all)u.sea=null;N._invT=S.day+30;if(S.thr&&S.thr[dst])delete S.thr[dst];if(window.DIAG)(S.invLog=S.invLog||[]).push(`${tag}取消${pname(dst)}`);
      const x=S.prov[dst].c;if(x===S.player||allied(S.player,x))log(`情報:${nm(tag)}見${pname(dst)}守備嚴密,取消了登陸計畫。`,'good')}}
  // 同一天抵達同一省份的部隊一起登陸(合計攻擊力對抗守軍)
  for(const us of arr.values()){const tag=us[0].tag,dst=us[0].sea.dst,inv=us[0].sea.inv,para=us[0].sea.para;
    for(const u of us)if(u.sea.danger){u.str*=.75;if(u.tag===S.player)log('運輸船隊在途中遭到敵方艦隊攻擊,部隊受損。','bad')}
    const sv={};for(const u of us){sv[u.id]=u.sea;u.sea=null}
    if(!canEnter(tag,dst))continue;
    const D=hostileUnits(tag,dst);const lnd=has(N_(tag),'lnd1');
    if(D.length&&inv){for(const u of us){u.sea=Object.assign(sv[u.id],{beach:true,days:0,prep:0});u.att=dst;u.path=[]}
      if(window.DIAG)(S.invLog=S.invLog||[]).push(`${tag}灘頭戰${pname(dst)}`);
      const x=S.prov[dst].c;if(tag===S.player)log(`部隊在${pname(dst)}外海展開灘頭戰!`,'warn');else if(x===S.player||allied(S.player,x))log(`${nm(tag)}的部隊在${pname(dst)}強行登陸,灘頭戰開始!`,'warn');continue}
    else if(D.length){for(const u of us){u.str*=.5;u.org=0}continue}
    else{for(const u of us){u.p=dst;if(inv)u.org*=lnd?.85:.7}capture(dst,tag);if(inv&&tag===S.player)log(`部隊${para?'空降':'登陸'}${pname(dst)}。`,'good')}}}
// 灘頭戰:守軍被擊退後登陸部隊上岸;登陸部隊組織崩潰則撤回出發港口
function beachLand(us,E){const tag=us[0].tag;if(!atWar(tag,S.prov[E].c)&&!friendly(tag,E)){for(const u of us){u.sea=null;u.att=null}return}for(const u of us){u.sea=null;u.att=null;u.p=E;u.path=[]}capture(E,tag);
  if(window.DIAG)(S.invLog=S.invLog||[]).push(`${tag}登陸${pname(E)}成功`);
  const x=S.prov[E].c;if(tag===S.player)log(`灘頭戰勝利,部隊已在${pname(E)}上岸!`,'good');else if(x===S.player||allied(S.player,x))log(`${nm(tag)}的部隊突破灘頭,已在${pname(E)}上岸。`,'bad')}
function beachFail(u){const E=u.att;u.sea=null;u.att=null;u.path=[];u.org=0;
  if(window.DIAG)(S.invLog=S.invLog||[]).push(`${u.tag}灘頭戰${pname(E)}失敗`);
  if(u.tag===S.player)log(`灘頭戰失利,部隊撤回${pname(u.p)}。`,'bad')}
// 補給:補給來源為首都、勝利點城市(≥3)與港口(有造船廠的沿海省份);新佔領的城市與港口要 90 天後才能作為補給來源
// 距最近來源 3 格以內不受影響,之後每格 −3%(攻擊最多 −20%,防守最多 −10%);超過 10 格或被切斷則斷補
const SUP_FREE=3,SUP_STEP=.03,SUP_ATK=.2,SUP_DEF=.1,SUP_DELAY=90;
function supSource(tag,i){const q=S.prov[i];if(!(q.c===tag||allied(tag,q.c)))return false;
  const C=N_(q.c);if(C&&C.capital===i&&q.o===q.c)return true;
  if(!(PV[i]>=3||(P[i].s.length&&q.dock>0)))return false;
  return q.o===q.c||allied(q.o,q.c)||S.day-(q.capT||0)>=SUP_DELAY}
function computeSupply(){S.sup={};S.sdist={};for(const N of Object.values(S.nations)){if(!N.alive)continue;const tag=N.tag;
  const hubs=[];for(let i=0;i<NL;i++)if(supSource(tag,i))hubs.push(i);
  const d=bfsHops(tag,hubs,y=>friendly(tag,y));const s=new Uint8Array(NL);for(let i=0;i<NL;i++)s[i]=d[i]>=0&&d[i]<=10?1:0;
  S.sup[tag]=s;S.sdist[tag]=d}
  if(typeof PAZ!=='undefined'&&PAZ)computeSupport()}
// ---------- 支援率(補給容量) ----------
// 每個空域依省份的基礎建設(城市/勝利點、工廠、港口、首都)提供補給容量,單位是「可支援的師數」;
// 同一陣營在該空域的師團越多,支援率越低。卡車科技提高容量;敵方握有制空權時,補給線遭轟炸,容量最多 −40%。
// 後方相鄰空域的剩餘容量有一半可以支援過來;握有制海權時,控制的沿海省份另有海運補給。
// 支援率影響戰力(最低 ×0.5)與組織度恢復。
const SR={base:1.5,vp:1,fac:.4,port:4,cap:6,occ:.6,occNew:.3,truck:.2,air:.4,sea:3,spill:.5};
function provCap(i){const q=S.prov[i];let c=SR.base+SR.vp*PV[i]+SR.fac*(q.civ+q.mil);if(P[i].s.length&&q.dock>0)c+=SR.port;const C=N_(q.c);if(C&&C.capital===i)c+=SR.cap;
  if(q.o!==q.c&&!allied(q.o,q.c))c*=S.day-(q.capT||0)>=SUP_DELAY?SR.occ:SR.occNew;return c}
function logiMult(N){return 1+(has(N,'mot1')?SR.truck:0)+(has(N,'mech1')?SR.truck*.5:0)}
function airInterdict(tag,z){const s=supAt(tag,z);return 1-SR.air*Math.max(0,(.5-s)*2)}
let AZN=null;function azAdj(){if(AZN)return AZN;AZN=AZ.map(()=>new Set());for(let i=0;i<NL;i++)for(const q of NB[i])if(q<NL&&PAZ[q]!==PAZ[i])AZN[PAZ[i]].add(PAZ[q]);return AZN}
function computeSupport(){S.srate={};S.scap={};const capZ=new Map(),demZ=new Map(),seaZ=new Map();const adj=azAdj();
  for(let i=0;i<NL;i++){const z=PAZ[i],c=S.prov[i].c;if(!capZ.has(z))capZ.set(z,{});const o=capZ.get(z);o[c]=(o[c]||0)+provCap(i)}
  for(const u of S.units){if(u.sea)continue;const z=PAZ[u.p];if(!demZ.has(z))demZ.set(z,{});const o=demZ.get(z);o[u.tag]=(o[u.tag]||0)+UT(u).w/13}
  const side=(tag,o)=>{let s=0;for(const c in o)if(c===tag||allied(tag,c))s+=o[c];return s};
  // 海運補給:握有制海權時,我方控制的沿海省份 +SR.sea
  const seaOK=new Map();const seaCap=(tag,z)=>{let s=0;for(const i of AZ[z].p){const c=S.prov[i].c;if(!(c===tag||allied(tag,c))||!P[i].s.length)continue;const sz=P[i].s[0];const k=tag+'|'+sz;
      if(!seaOK.has(k)){const sc=seaControl(tag,sz);seaOK.set(k,sc.mine>0&&sc.mine>=sc.en)}if(seaOK.get(k))s+=SR.sea}return s};
  const base=(tag,z)=>side(tag,capZ.get(z)||{})*logiMult(N_(tag))*airInterdict(tag,z);
  for(const[z,dm]of demZ){for(const tag in dm){const N=N_(tag);if(!N)continue;const dem=side(tag,dm);
      let cap=base(tag,z)+(N.fleets!==0?seaCap(tag,z):0);
      // 相鄰空域的剩餘容量,一半可支援過來
      for(const y of adj[z]){const sur=base(tag,y)-side(tag,demZ.get(y)||{});if(sur>0)cap+=sur*SR.spill}
      (S.srate[tag]=S.srate[tag]||{})[z]=dem>0?Math.min(1,cap/dem):1;(S.scap[tag]=S.scap[tag]||{})[z]=[cap,dem]}}}
function srate(tag,p){const s=S.srate&&S.srate[tag];if(!s)return 1;const v=s[PAZ[p]];return v==null?1:v}
function supDist(tag,p){const d=S.sdist&&S.sdist[tag];return d?d[p]:0}
function supPen(tag,p,attack){const d=supDist(tag,p);if(d<0)return 0;return Math.min(attack?SUP_ATK:SUP_DEF,Math.max(0,d-SUP_FREE)*SUP_STEP)}
function computeRaid(){for(const N of Object.values(S.nations)){if(!N.alive)continue;let ss=0;const zones=new Set();S.prov.forEach((q,i)=>{if(q.c===N.tag)for(const z of P[i].s)zones.add(z)});
  for(const f of S.fleets)if(zones.has(f.z)&&atWar(N.tag,f.tag))ss+=f.ships.ss*mods(N_(f.tag)).sub;
  let dd=0;for(const f of S.fleets)if(allied(N.tag,f.tag))dd+=f.ships.dd+f.ships.cl*.5;
  N.raid=Math.min(.25,ss/(dd*2+40)*.25)*(has(N,'asw1')?.75:1)*(has(N,'convoy')?.75:1)}}
function navalDay(){
  for(const f of S.fleets){if(!f.path.length)continue;f.prog+=1;if(f.prog>=(isSubFleet(f)?1.6:1.3)){f.z=f.path.shift();f.prog=0}}
  const byZ=new Map();for(const f of S.fleets){if(!byZ.has(f.z))byZ.set(f.z,[]);byZ.get(f.z).push(f)}
  for(const[z,fl]of byZ){if(fl.length<2)continue;
    for(const f of fl){const en=fl.filter(g=>atWar(f.tag,g.tag));if(!en.length)continue;
      if(!S._navLog||S._navLog[z]!==Math.floor(S.day/20)){S._navLog=S._navLog||{};S._navLog[z]=Math.floor(S.day/20);if(fl.some(x=>x.tag===S.player||allied(S.player,x.tag)))log(`${SEA(z).name}爆發海戰!`,'warn')}
      const fire=navStr(f)*.07*(.7+rnd()*.6);const hpT=en.reduce((a,g)=>a+fleetHP(g),0)||1;
      for(const g of en){const share=fire*fleetHP(g)/hpT;applyNavDmg(g,share,f.tag)}}}
  const before=S.fleets.length;
  S.fleets=S.fleets.filter(f=>SHIP_KEYS.some(k=>f.ships[k]>0));
  if(S.fleets.length!==before)S.dirtyMap=true;
  for(const f of S.fleets){if(P.length&&SEA(f.z).p.some(p=>S.prov[p].c===f.tag))for(const k of SHIP_KEYS)f.dmg[k]*=.97}
}
function fleetHP(f){let s=0;for(const k of SHIP_KEYS)s+=f.ships[k]*SHIPS[k].hp;return s}
function applyNavDmg(g,dmg,by){const tot=fleetHP(g)||1;for(const k of SHIP_KEYS){if(!g.ships[k])continue;g.dmg[k]+=dmg*g.ships[k]*SHIPS[k].hp/tot;
  while(g.ships[k]>0&&g.dmg[k]>=SHIPS[k].hp){g.dmg[k]-=SHIPS[k].hp;g.ships[k]--;if(g.tag===S.player&&(k==='bb'||k==='cv'))log(`我方一艘${SHIPS[k].n}在${SEA(g.z).name}被擊沉!`,'bad');else if(by===S.player&&(k==='bb'||k==='cv'))log(`擊沉${nm(g.tag)}一艘${SHIPS[k].n}!`,'good')}}}
function orderFleet(f,z){if(f.z===z){f.path=[];return true}const prev=new Map([[f.z,-1]]);const q=[f.z];
  for(let i=0;i<q.length;i++){const x=q[i];if(x===z)break;for(const y of SEA(x).n)if(!prev.has(y)){prev.set(y,x);q.push(y)}}
  if(!prev.has(z))return false;const r=[];for(let x=z;x!==f.z;x=prev.get(x))r.push(x);f.path=r.reverse();f.prog=0;return true}

// ---------- 外交 ----------
function factionOf(t){const n=N_(t);return n&&n.fac?S.fac[n.fac]:null}
function declareWar(a,b,opt={}){const A=N_(a),B=N_(b);if(!A||!B||!A.alive||!B.alive||a===b||atWar(a,b)||allied(a,b))return;
  const pair=(x,y)=>{if(atWar(x,y)||allied(x,y)||!alive(x)||!alive(y))return;N_(x).war.push(y);N_(y).war.push(x);S.warStart[[x,y].sort().join('-')]=S.day};
  pair(a,b);S.wt=Math.min(100,S.wt+(B.major?12:5));syncSubjects();
  // 奇襲:主要國家對大國或鄰國發動戰爭時,開戰初期進攻力提升;蘇聯遭奇襲時防禦下降
  {S.blitz=S.blitz||{};if(a==='GER'&&(b==='POL'||b==='SOV'))S.blitz.GER=Math.max(S.blitz.GER||0,S.day+(b==='SOV'?150:60));
  }
  if(b==='SOV'&&a==='GER'){S.surprise=S.surprise||{};S.surprise.SOV=S.day+180}
  log(`${nm(a)}向${nm(b)}宣戰!`,(a===S.player||b===S.player||allied(S.player,a)||allied(S.player,b))?'big':'');
  if(opt.silent)return;
  // 防守方陣營與保證國
  const callers=new Set();const fb=factionOf(b);if(fb)fb.m.forEach(t=>callers.add(t));
  for(const N of Object.values(S.nations))if(N.alive&&N.guar.includes(b))callers.add(N.tag);
  for(const t of callers){if(t===b||t===a||allied(t,a))continue;if(!atWar(t,a)){pair(t,a);log(`${nm(t)}履行承諾,向${nm(a)}宣戰。`)}}
  // 攻方盟友是否加入
  if(opt.call){const fa=factionOf(a);if(fa)for(const t of fa.m)if(t!==a)for(const e of[b,...callers])if(!atWar(t,e)&&!allied(t,e))pair(t,e)}
  syncSubjects();
  for(const N of Object.values(S.nations))if(N.alive&&N.ai)autoLines(N);
}
// 附庸國跟隨宗主國的戰爭
function syncSubjects(){for(let k=0;k<2;k++)for(const X of Object.values(S.nations)){if(!X.alive||!X.over)continue;const O=S.nations[X.over];if(!O||!O.alive){X.over=null;continue}
  for(const e of O.war)if(!atWar(X.tag,e)&&!allied(X.tag,e)&&alive(e)&&e!==X.tag){X.war.push(e);N_(e).war.push(X.tag)}}}
function makePeace(a,b){const A=N_(a),B=N_(b);A.war=A.war.filter(x=>x!==b);B.war=B.war.filter(x=>x!==a);
  // 佔領區歸佔領者
  S.prov.forEach((q,i)=>{if((q.o===a&&q.c===b)||(q.o===b&&q.c===a))q.o=q.c});
  for(const u of S.units){if((u.tag===a||u.tag===b)&&!friendly(u.tag,u.p)){const p=deployProv(N_(u.tag));if(p>=0)u.p=p}u.path=[];if(u.att!=null&&!atWar(u.tag,S.prov[u.att].c))u.att=null}
  S.peaceT[[a,b].sort().join('-')]=S.day;
  refreshAll();log(`${nm(a)}與${nm(b)}簽訂和約。`,(a===S.player||b===S.player)?'big':'')}
function warScore(t,other){// 正值代表 t 佔優
  const T=N_(t),O=N_(other);let tl=0,ol=0;S.prov.forEach((q,i)=>{if(q.o===t&&q.c===other)tl+=PV[i];if(q.o===other&&q.c===t)ol+=PV[i]});
  return ol/Math.max(1,O.vpOwn)-tl/Math.max(1,T.vpOwn)}
function aiAcceptPeace(ai,other){const s=warScore(ai,other);const k=[ai,other].sort().join('-');const len=S.day-(S.warStart[k]||0);
  if(S.prov[N_(ai).capital].c!==ai)return true;return s<-.3||(len>365&&s<-.1)}
function joinFaction(t,fk){const N=N_(t);if(N.fac)leaveFaction(t);S.fac[fk].m.push(t);N.fac=fk;
  // 加入盟友的戰爭
  for(const m of S.fac[fk].m)for(const e of N_(m).war)if(!atWar(t,e)&&!allied(t,e)){N.war.push(e);N_(e).war.push(t)}
  log(`${nm(t)}加入了${S.fac[fk].n}。`,(t===S.player||allied(S.player,t))?'big':'')}
function leaveFaction(t){const N=N_(t);if(!N.fac)return;const f=S.fac[N.fac];f.m=f.m.filter(x=>x!==t);if(f.leader===t&&f.m.length)f.leader=f.m.sort((a,b)=>N_(b).cMil-N_(a).cMil)[0];if(!f.m.length)delete S.fac[N.fac];N.fac=null}
function aiAcceptInvite(t,fk){const N=N_(t),f=S.fac[fk];if(!f||N.fac||N.war.some(e=>f.m.includes(e)))return false;const L=N_(f.leader);
  if(N.ideo===L.ideo)return true;
  // 共同敵人
  if(N.war.some(e=>f.m.some(m=>atWar(m,e))))return true;
  // 受威脅
  const threat=Object.values(S.nations).some(X=>X.alive&&X.major&&X.ideo!==N.ideo&&X.war.length&&!f.m.includes(X.tag)&&borders(t,X.tag));
  if(threat&&S.wt>40&&L.ideo!=='com'&&N.ideo!=='com')return true;
  return S.wt>70&&N.ideo==='dem'&&L.ideo==='dem'}
function borders(a,b){for(let i=0;i<NL;i++){if(S.prov[i].c!==a)continue;for(const q of NB[i])if(S.prov[q].c===b)return true}return false}
function checkCapitulation(t){const N=N_(t);if(!N||!N.alive)return;refreshAll();
  const capLost=S.prov[N.capital].c!==t&&!allied(t,S.prov[N.capital].c);const ratio=N.vpLost/Math.max(1,N.vpOwn);
  const big=t==='SOV'||t==='CHI';const sb=N.stab!=null&&N.stab<.5&&t!=='CHI'?(.5-N.stab)*.3:0;
  // 中國:首都失守後遷都內陸繼續抗戰,只有幾乎全境淪陷才投降
  if(t==='CHI'){if(ratio>=.96||N.provs===0)capitulate(t);return}
  if((capLost&&ratio>=(t==='CHI'?.9:big?.72:t==='FRA'?.25:.5)-sb)||ratio>=(t==='CHI'?.96:big?.9:.8)-sb||N.provs===0)capitulate(t)}
function capitulate(t){const N=N_(t);if(!N.alive)return;returnVolunteers(t);const owned0=[];S.prov.forEach((q,i)=>{if(q.o===t)owned0.push(i)});
  const tally={};S.prov.forEach((q,i)=>{if(q.o===t&&q.c!==t)tally[q.c]=(tally[q.c]||0)+PV[i]});
  let main=Object.entries(tally).filter(([k])=>alive(k)&&k!==t).sort((a,b)=>b[1]-a[1])[0];main=main?main[0]:N.war[0];
  if(!main){return}
  // 海外殖民地:維琪法國或交給盟友
  let colTo=null;
  if(t==='FRA'&&(factionOf(main)===S.fac.AX||main==='GER'||main==='ITA')){makeNation('VIC');colTo='VIC';
    S.prov.forEach((q,i)=>{if(q.o==='FRA'&&q.c==='FRA'&&!colonial('FRA',i)&&P[i].lat<46.6&&P[i].lon>-1){q.o='VIC';q.c='VIC'}});
    const V=N_('VIC');const vp=S.prov.map((q,i)=>i).filter(i=>S.prov[i].o==='VIC').sort((a,b)=>PV[b]-PV[a]);if(vp.length)V.capital=vp[0]}
  else{const f=factionOf(t);if(f){const al=f.m.filter(m=>m!==t&&alive(m)).sort((a,b)=>N_(b).cMil-N_(a).cMil);if(al.length)colTo=al[0]}}
  if(colTo)S.prov.forEach((q,i)=>{if(q.o===t&&q.c===t&&colonial(t,i)){q.o=colTo;q.c=colTo}});
  for(const u of S.units)if(u.tag===t&&colTo&&S.prov[u.p].c===colTo&&colTo!=='VIC'){u.tag=colTo;u.path=[];u.att=null}
  S.prov.forEach((q,i)=>{if(q.o===t){if(q.c===t)q.c=main;q.o=allied(t,q.c)&&q.c!==t?q.c:q.c}else if(q.c===t){q.c=alive(q.o)?q.o:main}});
  S.units=S.units.filter(u=>u.tag!==t);S.fleets=S.fleets.filter(f=>f.tag!==t);
  for(const e of N.war){const E=N_(e);if(E)E.war=E.war.filter(x=>x!==t)}N.war=[];
  leaveFaction(t);N.alive=false;
  for(const X of Object.values(S.nations))X.guar=X.guar.filter(g=>g!==t);
  S.wt=Math.min(100,S.wt+(N.major?10:3));
  refreshAll();
  log(`${nm(t)}投降了!領土由${nm(main)}等佔領國接管。`,'big');
  (S.caps=S.caps||[]).push({d:S.day,t,main});
  for(const X of Object.values(S.nations))if(X.over===t)X.over=null;
  if(t==='FRA'&&alive('VIC'))log('法國政府遷往維琪,與德國簽訂停戰協定;海外殖民地由維琪法國管理。','big');
  if(t!==S.player&&main!==t)try{peaceConference(t,main,owned0)}catch(e){console.error(e)}
  if(t===S.player)gameOver(`${nm(t)}已經投降。`);
  else if(S.player&&N_(S.player).alive&&N_(S.player).war.length===0&&tally[S.player])log('目前沒有任何戰爭,你贏得了這一階段的勝利!','big')}
function annex(a,b,why){const B=N_(b);if(!B||!B.alive)return;
  S.prov.forEach(q=>{if(q.o===b)q.o=a;if(q.c===b)q.c=a});
  for(const u of S.units)if(u.tag===b){u.tag=a;u.path=[];u.att=null}
  for(const f of S.fleets)if(f.tag===b)f.tag=a;
  for(const e of B.war){const E=N_(e);if(E)E.war=E.war.filter(x=>x!==b)}
  N_(a).stock.inf+=B.stock.inf;leaveFaction(b);B.alive=false;B.war=[];
  for(const X of Object.values(S.nations))X.guar=X.guar.filter(g=>g!==b);
  refreshAll();log(why||`${nm(a)}吞併了${nm(b)}。`,'big')}
function cede(list,to){for(const p of list){const q=S.prov[p];const was=q.o;q.o=to;q.c=to;for(const u of S.units)if(u.p===p&&u.tag!==to){const p2=deployProv(N_(u.tag));if(p2>=0)u.p=p2}}refreshAll()}
function gameOver(msg){S.over=true;S.speed=0;if(typeof showGameOver==='function')showGameOver(msg)}

// ---------- 紀錄 ----------
function log(msg,kind){S.log.unshift({d:S.day,msg,kind:kind||''});if(S.log.length>200)S.log.length=200;if(typeof onLog==='function')onLog(msg,kind)}

// ---------- 存檔 ----------
function serialize(){const o={...S};delete o.at;delete o.sup;delete o.air;delete o.zair;delete o.battles;delete o._navLog;
  o.nations={};for(const[k,N]of Object.entries(S.nations)){const n={...N};delete n._m;delete n._mv;o.nations[k]=n}return JSON.stringify(o)}
function autosave(){try{localStorage.setItem('wf1936-save5',serialize())}catch(e){}}
function loadSave(){try{const s=localStorage.getItem('wf1936-save5');if(!s)return false;const o=JSON.parse(s);if(o.v!==5)return false;S=o;S.speed=0;if(S.scwDone)NATION_DEF.NSP[0]='西班牙';refreshAll();computeSupply();rebuildIndex();computeAir();return true}catch(e){return false}}
function hasSave(){try{return !!localStorage.getItem('wf1936-save5')}catch(e){return false}}
