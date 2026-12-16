// 西線第三輪檢測(只讀不改):每場仗怎麼打完(縱深、預備隊、攻方組織度)、打下一省後多快打下一省、新暴露的省份多快被填滿、
// 戰線寬度與比荷盧參戰時間、法國投降進度、人力裝備、同盟國反攻、電腦決策頻率。到法國投降或指定年份
const fs=require('fs');const [,,OUT,SEED,Y]=process.argv;
const {load}=require('./headless');const G=load(+SEED,{app:process.env.APP});
function sim(Y,seed){__reseed(seed);
  newGame('SWI',{exp:true});UI.started=true;computeSupply();rebuildIndex();computeAir();N_('SWI').ai=true;
  window.ask=function(t,ti,tx,o,d){try{(o[d||0]||o[0])[1]()}catch(e){}};window.autosave=function(){};
  const WS=new Set(['FRA','BEL','NET','LUX']);const inW=i=>i<NL&&WS.has(P[i].tag)&&!colonial(P[i].tag,i);
  const gerSide=t=>t==='GER'||allied('GER',t);const enemy=t=>t&&atWar('GER',t);
  const ym=()=>{const d=dateOf(S.day);return d.y+'/'+(d.m<10?'0':'')+d.m};
  const sw=(us,p)=>us.reduce((s,u)=>s+UT(u).w,0)/((WIDTH[PT[p]]||8)*13);
  const wars={};const B=[];const act={};const caps=[];const watch=[];const lastBat=new Map();const M={};
  const mo=()=>{const k=ym();return M[k]||(M[k]={starts:0,alliedBat:0,gerDefDiv:0,gerTick:0,orders:0})};
  let gT=0;const _t=window.aiTick;window.aiTick=aiTick=function(N){if(N.tag==='GER')mo().gerTick++;return _t.apply(this,arguments)};
  const snaps=[];const CK={};const SENT=[];
  window.FRLOG=function(tag,k,e,a,b){if(tag!=='GER'||!inW(e)||!enemy(S.prov[e].c))return;const ds=(S.at[e]||[]).filter(d=>!d.sea&&enemy(d.tag));const w=sw(ds,e);const bk=w<.01?'empty':w<1?'thin':w<2?'mid':'deep';
    const m=ym()>='1940/05'?'main':'phoney';const K=m+'|'+bk;const c=CK[K]||(CK[K]={n:0,k:{},rat:[],adj:[],fort:[]});c.n++;c.k[k]=(c.k[k]||0)+1;c.fort.push(S.prov[e].fort||0);
    if(k==='weak')c.rat.push(+a.toFixed(2));
    if(k==='nous'||k==='weak'){let tot=0,att=0,mv=0,lo=0,ls=0,ok=0,hg=0,rf=0;for(const q of NB[e]){if(q>=NL||!gerSide(S.prov[q].c))continue;for(const u of S.at[q]||[]){if(u.sea||u.tag!=='GER')continue;tot++;if(u.hg!=null)hg++;else if(u.att!=null)att++;else if(u.path.length)mv++;else if(u.org<=.55)lo++;else if(u.str<=.45)ls++;else ok++}}
      c.adj.push([tot,att,mv,lo,ls,ok,hg])}
    if(k==='sent')SENT.push([S.day,e])};
  const snap=()=>{const o={d:ym()};
    const aF=[],gF=new Set();for(let i=0;i<NL;i++)if(inW(i)&&enemy(S.prov[i].c)&&NB[i].some(q=>q<NL&&gerSide(S.prov[q].c))){aF.push(i);for(const q of NB[i])if(q<NL&&gerSide(S.prov[q].c))gF.add(q)}
    o.aF=aF.length;o.gF=gF.size;
    let st=[],full=0,ovc=0;for(const e of aF){const ds=(S.at[e]||[]).filter(d=>!d.sea&&enemy(d.tag));st.push(+sw(ds,e).toFixed(2));if(ds.length>=provCap(e))ovc++}
    st.sort((a,b)=>a-b);o.stackMed=st.length?st[st.length>>1]:0;o.stackMax=st.length?st[st.length-1]:0;o.atCap=ovc;
    let gN=0;for(const p of gF)for(const u of S.at[p]||[])if(!u.sea&&u.tag==='GER')gN++;o.gerFrontDiv=gN;
    let aN=0;for(let i=0;i<NL;i++)if(inW(i))for(const u of S.at[i]||[])if(!u.sea&&enemy(u.tag))aN++;o.alDiv=aN;
    const F=N_('FRA');if(F&&F.alive){const si=surrenderInfo(F);o.fraSur=+(si.total/si.thr).toFixed(2);o.fraMp=Math.round(F.mp||0);o.fraInf=Math.round((F.stock&&F.stock.inf)||0);
      const fu=S.units.filter(u=>u.tag==='FRA'&&!u.sea&&inW(u.p));o.fraStr=+(fu.reduce((s,u)=>s+u.str,0)/Math.max(1,fu.length)).toFixed(2);o.fraOrg=+(fu.reduce((s,u)=>s+u.org,0)/Math.max(1,fu.length)).toFixed(2)}
    const E=N_('ENG');if(E&&E.alive){o.engMp=Math.round(E.mp||0)}
    const Gn=N_('GER');o.gerMp=Math.round(Gn.mp||0);o.gerInf=Math.round((Gn.stock&&Gn.stock.inf)||0);o.gerDiv=S.units.filter(u=>u.tag==='GER'&&!u.sea).length;
    return o};
  const dl=dayOf(Y,1,1);let last=-1;
  while(S.day<dl){step();UI.evq=[];const m=mo();
    for(const t of ['POL','FRA','BEL','NET','LUX','ENG','DEN','NOR','SOV','YUG','GRE'])if(wars[t]==null&&atWar('GER',t))wars[t]=ym();
    const now=new Set();
    for(const b of S.battles||[]){
      // 同盟國在西線附近發動的進攻
      if(enemy(b.at)&&gerSide(b.dt)&&(inW(b.E)||NB[b.E].some(q=>inW(q)))){m.alliedBat++;m.gerDefDiv+=b.nDall}
      if(b.at!=='GER'||!inW(b.E))continue;now.add(b.E);
      for(const u of b.us||[])lastBat.set(u.id,S.day);
      const Dall=(S.at[b.E]||[]).filter(d=>!d.sea&&enemy(d.tag));
      let a=act[b.E];if(!a){m.starts++;a=act[b.E]={E:b.E,s:S.day,m:ym(),r0:b.r,dirs:b.dirs,w0:+sw(Dall,b.E).toFixed(2),n0:Dall.length,ids:new Set(Dall.map(d=>d.id)),arr:0,
          aOrg0:(b.us||[]).reduce((s,u)=>s+u.org,0)/Math.max(1,(b.us||[]).length),nA0:b.nAall,rs:[],dOrg0:Dall.reduce((s,d)=>s+d.org,0),from:new Set(b.from)}}
      for(const d of Dall)if(!a.ids.has(d.id)){a.ids.add(d.id);a.arr++}
      a.rs.push(b.r);a.A=(b.us||[]).map(u=>u.id);a.aOrg=(b.us||[]).reduce((s,u)=>s+u.org,0)/Math.max(1,(b.us||[]).length);a.wLeft=+sw(Dall,b.E).toFixed(2);a.dOrgNow=Dall.reduce((s,d)=>s+d.org,0);a.last=S.day;for(const f of b.from)a.from.add(f)}
    for(const E in act)if(!now.has(+E)){const a=act[E];delete act[E];const won=gerSide(S.prov[E].c);const st=N_('GER')._stop||{};
      const why=won?'won':(st[E]!=null&&S.day-st[E]<=2)?'stop':(a.aOrg<.15?'exhaust':'other');
      const rs=a.rs.slice().sort((x,y)=>x-y);
      B.push({E:+E,m:a.m,d:S.day-a.s,r0:+a.r0.toFixed(2),rMed:+rs[rs.length>>1].toFixed(2),dirs:a.dirs,w0:a.w0,n0:a.n0,arr:a.arr,uniq:a.ids.size,wLeft:a.wLeft,aOrg0:+a.aOrg0.toFixed(2),aOrg:+a.aOrg.toFixed(2),nA0:a.nA0,why,dOrg0:+a.dOrg0.toFixed(1),dOrgEnd:+a.dOrgNow.toFixed(1)});
      if(won){const nbE=NB[+E].filter(q=>inW(q)&&enemy(S.prov[q].c));
        const c={E:+E,day:S.day,m:ym(),A:a.A,nb:nbE.length,st0:nbE.map(q=>+sw((S.at[q]||[]).filter(d=>!d.sea&&enemy(d.tag)),q).toFixed(2)),nextFrom:null,nextAny:null,uN:{}};caps.push(c);watch.push({c,nb:nbE,t:[4,8,16,30],s:{}})}}
    // 打下後:從這一省(或周邊)再發動進攻要多久
    for(const c of caps){if(S.day-c.day>120)continue;
      if(c.nextFrom==null&&(S.battles||[]).some(b=>b.at==='GER'&&b.from.includes(c.E)))c.nextFrom=S.day-c.day;
      for(const id of c.A||[])if(c.uN[id]==null&&lastBat.get(id)>c.day+1)c.uN[id]=S.day-c.day;
      if(c.nextAny==null&&(S.battles||[]).some(b=>b.at==='GER'&&b.E!==c.E&&(NB[c.E].includes(b.E))))c.nextAny=S.day-c.day}
    for(const w of watch){const dd=S.day-w.c.day;if(w.t.includes(dd))w.s[dd]=w.nb.map(q=>enemy(S.prov[q].c)?+sw((S.at[q]||[]).filter(d=>!d.sea&&enemy(d.tag)),q).toFixed(2):'x')}
    const dd=dateOf(S.day);if((dd.d===1||dd.d===15)&&S.day!==last){last=S.day;if(atWar('GER','FRA'))snaps.push(snap())}
    const F=N_('FRA');if(!F||!F.alive)break}
  // 打下一省的部隊多久後又進入下一場仗
  const sentHit=SENT.filter(([d,e])=>B.some(b=>b.E===e&&0)).length;return{CK,SENT,B,caps,watch:watch.map(w=>({E:w.c.E,s:w.s})),wars,M,snaps,end:ym()}}
const t0=Date.now();const r=G.run(`(${sim})(${+Y},${+SEED})`);r.sec=Math.round((Date.now()-t0)/1000);fs.writeFileSync(OUT,JSON.stringify(r));
