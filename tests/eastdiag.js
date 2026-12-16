// 東線檢測(只讀不改),1941/1 起每月:
//  A 進攻門檻:電腦每次判斷每個目標的 兵力/所需(所需含 1.25 倍),分段計數;估算門檻 1.1、1.0 能多過幾個。東線、西線,德方、蘇方、其他
//  B 蘇聯:總師數、前線/歐洲後方/遠東、前線兵力與組織度、裝備人力、失去的師、包圍(斷補)、大清洗、邊境潰敗
//  C 德方在東線:師數、兵力組織度、斷補
//  D 戰線:蘇方接觸省數、空的省數;每月雙方打下的省份數;雙方新開的仗
//  E 城市:列寧格勒、莫斯科、史達林格勒、基輔周圍 1、2 步的雙方師數
const fs=require('fs');const [,,OUT,SEED,Y]=process.argv;
const {load}=require('./headless');const G=load(+SEED,{app:process.env.APP});if(process.env.CAPT)G.CAPT=process.env.CAPT;
function sim(Y,seed){__reseed(seed);
  newGame('SWI',{exp:true});UI.started=true;computeSupply();rebuildIndex();computeAir();N_('SWI').ai=true;
  window.ask=function(t,ti,tx,o,d){try{(o[d||0]||o[0])[1]()}catch(e){}};window.autosave=function(){};
  const thOf=i=>{const q=P[i],t=q.tag,la=q.lat,lo=q.lon;if(la>=42&&la<=56&&lo>=-6&&lo<=10)return 'west';if(lo>=14&&lo<=62&&(la>=46||(t==='SOV'&&la>=38&&lo>=30)))return 'east';return null};
  const TH=[];for(let i=0;i<NL;i++)TH[i]=thOf(i);
  const ym=()=>{const d=dateOf(S.day);return d.y+'/'+(d.m<10?'0':'')+d.m};
  const sovSide=t=>t==='SOV'||allied('SOV',t);const axSide=t=>atWar('SOV',t);
  const side=tag=>tag==='GER'?'GER':tag==='SOV'?'SOV':(alive('SOV')&&axSide(tag))?'AXo':(alive('SOV')&&sovSide(tag))?'ALo':'oth';
  const M={};const mo=()=>{const k=ym();return M[k]||(M[k]={A:{},ticks:{},cap:{},newB:{},bDays:{}})};
  const bkt=r=>r>=1?'ok':r>=.88?'p88':r>=.8?'p80':r>=.6?'p60':r>=.4?'p40':'lt40';
  window.FRLOG=function(tag,k,e,a,b,c){const th=e<NL?TH[e]:null;if(!th)return;const sd=side(tag);if(sd==='oth')return;const m=mo();const key=th+'|'+sd;const x=m.A[key]=m.A[key]||{ok:0,p88:0,p80:0,p60:0,p40:0,lt40:0,stall:0,nous:0,noint:0,used:0,pile:0,fort:[0,0,0,0]};
    if(k==='ok'||k==='weak'){if(c){x.stall++;return}const r=a;x[bkt(r)]++;if(r<1&&r>=.8)x.fort[S.prov[e].fort||0]++}else if(k in x)x[k]++};
  const _t=window.aiTick;window.aiTick=aiTick=function(N){const sd=side(N.tag);if(sd==='GER'||sd==='SOV'){const m=mo();m.ticks[sd]=(m.ticks[sd]||0)+1}return _t.apply(this,arguments)};
  const _au=window.addUnit;window.addUnit=function(tag){const u=_au.apply(this,arguments);if(S.day>0&&(tag==='SOV'||tag==='GER')){const m=mo();m.born=m.born||{};m.born[tag]=(m.born[tag]||0)+1}return u};
  window.SALLOG=function(tag){if(tag==='SOV'||tag==='GER'){const m=mo();m.sal=m.sal||{};m.sal[tag]=(m.sal[tag]||0)+1}};
  let prevB=new Set();let prevO=S.prov.map(q=>q.c);
  const day=()=>{const m=mo();const cur=new Set();for(const b of S.battles||[]){if(TH[b.E]!=='east'&&TH[b.E]!=='west')continue;const k=b.E+'|'+b.at;cur.add(k);const sd=TH[b.E]+'|'+side(b.at);m.bDays[sd]=(m.bDays[sd]||0)+1;if(!prevB.has(k))m.newB[sd]=(m.newB[sd]||0)+1}prevB=cur;
    for(let i=0;i<NL;i++){const c=S.prov[i].c;if(c!==prevO[i]){if(TH[i]){const k=TH[i]+'|'+side(c);m.cap[k]=(m.cap[k]||0)+1}prevO[i]=c}}};
  const CITY=['列寧格勒','莫斯科','史達林格勒','基輔'].map(n=>[n,provByCity(n)]).filter(x=>x[1]>=0);
  const near=(p,h)=>{const s=new Set([p]);let f=[p];for(let k=0;k<h;k++){const g=[];for(const x of f)for(const q of NB[x])if(q<NL&&!s.has(q)){s.add(q);g.push(q)}f=g}return s};
  const NR=CITY.map(([n,p])=>[n,p,near(p,1),near(p,2)]);
  const snaps=[];
  const snap=()=>{const o={d:ym()};const U=N_('SOV');o.sovAlive=!!(U&&U.alive);if(!o.sovAlive){snaps.push(o);return}
    const war=U.war.length>0&&alive('GER')&&atWar('SOV','GER');o.war=war;
    const su=S.units.filter(u=>u.tag==='SOV'&&!u.sea);const fr=[],rearE=[],far=[];
    for(const u of su){const isF=NB[u.p].some(q=>q<NL&&atWar('SOV',S.prov[q].c));if(isF&&TH[u.p]==='east')fr.push(u);else if(P[u.p].lon>62)far.push(u);else rearE.push(u)}
    const av=(l,k)=>l.length?+(l.reduce((s,u)=>s+(u[k]||0),0)/l.length).toFixed(2):0;
    o.sov={n:su.length,fr:fr.length,rear:rearE.length,far:far.length,frStr:av(fr,'str'),frOrg:av(fr,'org'),arm:su.filter(u=>u.type==='arm').length,armFr:fr.filter(u=>u.type==='arm').length,
      oos:su.filter(u=>!inSupply(u)).length,mp:Math.round(U.mp||0),inf:Math.round((U.stock&&U.stock.inf)||0),art:Math.round((U.stock&&U.stock.art)||0),armSt:Math.round((U.stock&&U.stock.arm)||0),
      mil:U.cMil||0,lost:U.stat.lostDiv,kill:U.stat.killDiv,trq:(U.train||[]).length,purge:!!U.spirits.find(x=>x.id==='purge'),unpurge:!!U.unpurge,fwd:!!U.fwd,lend:U.lend||0,
      sur:(()=>{try{const s=surrenderInfo(U);return +(s.total/s.thr).toFixed(2)}catch(e){return null}})()};
    const gu=S.units.filter(u=>!u.sea&&axSide(u.tag)&&TH[u.p]==='east');const gg=gu.filter(u=>u.tag==='GER');
    const gfr=gu.filter(u=>NB[u.p].some(q=>q<NL&&sovSide(S.prov[q].c)&&atWar(u.tag,S.prov[q].c)));
    o.ax={n:gu.length,ger:gg.length,fr:gfr.length,gerFr:gfr.filter(u=>u.tag==='GER').length,str:av(gg,'str'),org:av(gg,'org'),oos:gu.filter(u=>!inSupply(u)).length,arm:gg.filter(u=>u.type==='arm').length,
      gerInf:Math.round((N_('GER').stock&&N_('GER').stock.inf)||0),gerMp:Math.round(N_('GER').mp||0)};
    let cp=0,emp=0;const wd=[];for(let i=0;i<NL;i++){if(TH[i]!=='east'||!sovSide(S.prov[i].c))continue;if(!NB[i].some(q=>q<NL&&axSide(S.prov[q].c)))continue;cp++;const ds=(S.at[i]||[]).filter(u=>!u.sea&&sovSide(u.tag));if(!ds.length)emp++;wd.push(ds.reduce((s,u)=>s+UT(u).w,0)/((WIDTH[PT[i]]||8)*13))}
    wd.sort((a,b)=>a-b);o.line={cp,emp,wMed:wd.length?+wd[wd.length>>1].toFixed(2):0};
    o.city={};for(const[n,p,n1,n2]of NR){const c=(S2,f)=>{let k=0;for(const x of S2)for(const u of S.at[x]||[])if(!u.sea&&f(u.tag))k++;return k};
      o.city[n]=[S.prov[p].c,c(n1,sovSide),c(n2,sovSide),c(n1,axSide),c(n2,axSide),S.prov[p].fort||0]}
    snaps.push(o)};
  const sd0=dayOf(+(process.env.ED0||1941),1,1);let lastM=-1;
  while(S.day<dayOf(Y,1,1)){step();UI.evq=[];if(S.day>=sd0){day();const m=dateOf(S.day).m;if(m!==lastM){lastM=m;snap()}}}
  return {seed,M,snaps,city:{}}}
const r=G.run(`(${sim.toString().replace('process.env.ED0||1941',process.env.ED0||1941)})(${+Y},${+SEED})`);
fs.writeFileSync(OUT+'/s'+SEED+'.json',JSON.stringify(r));console.log('done',SEED);
