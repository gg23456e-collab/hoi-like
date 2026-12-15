// 檢測:德國裝甲師在哪、有沒有參戰、集中的話能不能過進攻門檻(只讀不改)。需要 app_frd
const fs=require('fs');
const [,,OUT,SEED,Y]=process.argv;
const {load}=require('./headless');const G=load(+SEED,{app:process.env.APP});
function sim(Y,seed){
  __reseed(seed);
  newGame('SWI',{exp:true});UI.started=true;computeSupply();rebuildIndex();computeAir();N_('SWI').ai=true;
  window.ask=function(t,ti,tx,o,d){try{(o[d||0]||o[0])[1]()}catch(e){}};window.autosave=function(){};
  const W=new Set(['FRA','BEL','NET','LUX']);const inW=i=>i<NL&&W.has(P[i].tag);
  const ax=t=>t==='GER'||allied('GER',t);const al=t=>t&&atWar('GER',t);
  const ym=()=>{const d=dateOf(S.day);return d.y+'/'+(d.m<10?'0':'')+d.m+'/'+d.d};
  const SENT={arm:0,all:0,armAvail:0,n:0};
  window.FRLOG=function(tag,k,e,a,b,c,d){if(tag!=='GER'||k!=='sent'||!inW(e)||!al(S.prov[e].c))return;SENT.n++;SENT.all+=a;SENT.arm+=c||0;SENT.armAvail+=d||0};
  const BAT={n:0,arm:0,armAll:0};
  const snaps=[];
  const snap=()=>{
    const tg=[];for(let i=0;i<NL;i++)if(inW(i)&&al(S.prov[i].c)&&NB[i].some(q=>q<NL&&S.prov[q].c==='GER'))tg.push(i);
    const gfr=new Set();for(const e of tg)for(const q of NB[e])if(q<NL&&S.prov[q].c==='GER')gfr.add(q);
    const hop=gfr.size?bfsHops('GER',[...gfr],y=>friendly('GER',y)):null;
    const enAdj=p=>NB[p].some(q=>q<NL&&atWar('GER',S.prov[q].c));
    const arm=S.units.filter(u=>u.tag==='GER'&&!u.sea&&u.type==='arm');
    const cat={wFront:0,wNear:0,otherFront:0,rear:0,abroad:0};const st={idle:0,move:0,att:0,hg:0,gar:0};let org=0,str=0;
    for(const u of arm){const wf=NB[u.p].some(q=>inW(q)&&al(S.prov[q].c));
      if(wf)cat.wFront++;else if(hop&&hop[u.p]>=0&&hop[u.p]<=3)cat.wNear++;else if(enAdj(u.p))cat.otherFront++;else if(P[u.p].tag==='GER')cat.rear++;else cat.abroad++;
      if(u.att!=null)st.att++;else if(u.path.length)st.move++;else st.idle++;if(u.hg!=null)st.hg++;if(u.gar)st.gar++;org+=u.org;str+=u.str}
    // 假設:集中的話
    let passNow=0,passConc=0,passArmOnly=0,best=0,bestNow=0;const rows=[];
    for(const e of tg){const adj=NB[e].filter(q=>q<NL&&friendly('GER',q)&&canStrike('GER',q,e));if(!adj.length)continue;
      const dirs=Math.min(adj.length,3);const capW=Math.round((WIDTH[PT[e]]||8)*Math.min(2,1+.5*(dirs-1)))*13;const zm=zoneMod('GER',e,1);
      const need=enemyFrontPow('GER',e)*zoneMod(S.prov[e].c,e,1)*1.25;if(need<=0)continue;
      const el=u=>u.tag==='GER'&&!u.sea&&u.org>.55&&u.str>.45;
      const now=[];for(const q of adj)for(const u of S.at[q]||[])if(el(u)&&!u.path.length&&u.att==null)now.push([u,unitPow(u,e,true)*zm]);
      const capN=Math.round((WIDTH[PT[e]]||8)*Math.min(2,1+.5*(new Set(now.map(x=>x[0].p)).size-1)))*13;
      const apNow=now.length?capPow(now.slice(),capN):0;
      const near=new Set(adj);const pool=now.slice();for(const u of arm)if(el(u)&&!adj.includes(u.p)&&hop&&hop[u.p]>=0&&hop[u.p]<=3)pool.push([u,unitPow(u,e,true)*zm]);
      // 遠一點的裝甲,假設走過來時組織度一樣
      const apC=capPow(pool.slice(),capW);
      const armP=arm.filter(el).map(u=>[u,unitPow(u,e,true)*zm]);const apA=capPow(armP.slice(),capW);
      const rN=apNow/need,rC=apC/need,rA=apA/need;if(rN>1)passNow++;if(rC>1)passConc++;if(rA>1)passArmOnly++;best=Math.max(best,rC);bestNow=Math.max(bestNow,rN);
      rows.push([pname(e),PT[e],S.prov[e].fort||0,+rN.toFixed(2),+rC.toFixed(2),+rA.toFixed(2)])}
    const maj={};for(const t of ['GER','SOV','FRA','ENG','ITA','JAP','USA']){const a=S.units.filter(u=>u.tag===t&&!u.sea&&u.type==='arm');const fr=a.filter(u=>enAdj2(t,u.p)).length;
      maj[t]=[a.length,S.units.filter(u=>u.tag===t&&!u.sea).length,fr]}
    function enAdj2(t,p){return NB[p].some(q=>q<NL&&atWar(t,S.prov[q].c))}
    return{d:ym(),war:atWar('GER','FRA'),paris:S.prov[provByCity('巴黎')].c,nArm:arm.length,cat,st,org:+(org/Math.max(1,arm.length)).toFixed(2),str:+(str/Math.max(1,arm.length)).toFixed(2),
      tg:tg.length,passNow,passConc,passArmOnly,best:+best.toFixed(2),bestNow:+bestNow.toFixed(2),rows:rows.sort((a,b)=>b[4]-a[4]).slice(0,5),maj,
      sent:{...SENT},bat:{...BAT}}};
  const dl=dayOf(Y,1,1);let last=-1;
  while(S.day<dl){step();UI.evq=[];
    for(const b of S.battles||[]){if(!inW(b.E)||b.at!=='GER')continue;BAT.n++;BAT.arm+=(b.us||[]).filter(u=>u.type==='arm').length}
    const dd=dateOf(S.day);if((dd.d===1||dd.d===15)&&S.day!==last){last=S.day;if(atWar('GER','FRA')||dd.d===1)snaps.push(snap())}
    const F=N_('FRA');if(!F||!F.alive)break}
  return{snaps}}
const r=G.run('('+sim.toString()+')('+(+Y)+','+(+SEED)+')');
fs.writeFileSync(OUT,JSON.stringify(r));
