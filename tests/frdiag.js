// 檢測:法國戰線為什麼僵持(只讀不改)。需要 app_frd(ai.js 插了 FRLOG/SALLOG 記錄點)
const fs=require('fs');
const [,,OUT,SEED,Y]=process.argv;
const {load}=require('./headless');const G=load(+SEED,{app:process.env.APP});
function sim(Y,seed,CAPT){
  __reseed(seed);if(CAPT)window.CAPT=CAPT;
  newGame('SWI',{exp:true});UI.started=true;computeSupply();rebuildIndex();computeAir();N_('SWI').ai=true;
  window.ask=function(t,ti,tx,o,d){try{(o[d||0]||o[0])[1]()}catch(e){}};window.autosave=function(){};
  const W=new Set(['FRA','BEL','NET','LUX']);const inW=i=>i<NL&&W.has(P[i].tag);
  const ax=t=>t==='GER'||allied('GER',t);const al=t=>t&&atWar('GER',t);
  const ym=()=>{const d=dateOf(S.day);return d.y+'/'+(d.m<10?'0':'')+d.m};
  const M={};const cur=()=>{const k=ym();return M[k]=M[k]||{log:{},weak:[],ok:[],sentDiv:0,bat:0,batA:0,batAall:0,batD:0,batDall:0,batR:[],batW:0,cap:[],capLost:[],sal:{},snap:[]}};
  window.FRLOG=function(tag,k,e,a,b,c){if(tag!=='GER'||!inW(e)||!al(S.prov[e].c))return;const m=cur();m.log[k]=(m.log[k]||0)+1;
    if(k==='weak')m.weak.push(+a.toFixed(2));if(k==='ok')m.ok.push(+a.toFixed(2));if(k==='sent')m.sentDiv+=a};
  window.SALLOG=function(tag,p,q){if(!inW(p))return;if(!(tag==='GER'||tag==='FRA'||tag==='ENG'))return;const m=cur();const k=tag+' '+pname(p)+'+'+pname(q);m.sal[k]=(m.sal[k]||0)+1};
  const _cp=window.capture;window.capture=function(p,tag){const c0=S.prov[p].c;const r=_cp.apply(this,arguments);const c1=S.prov[p].c;
    if(inW(p)&&c1!==c0){if(ax(c1)&&al(c0))cur().cap.push(pname(p)+' '+dateOf(S.day).d);else if(al(c1)&&ax(c0))cur().capLost.push(pname(p))}return r};
  const snap=()=>{const fr=[];let gAdj=0,gElig=0,gIdle=0,gNoSup=0,gOrg=0,gStr=0;const seenG=new Set();
    for(let i=0;i<NL;i++){if(!inW(i)||!al(S.prov[i].c))continue;const gN=NB[i].filter(q=>q<NL&&ax(S.prov[q].c));if(!gN.length)continue;
      const ds=(S.at[i]||[]).filter(u=>!u.sea&&al(u.tag));const wsum=ds.reduce((s,u)=>s+UT(u).w,0);const cap=(WIDTH[PT[i]]||8)*13;
      let ga=0;for(const q of gN)for(const u of S.at[q]||[]){if(u.sea||!ax(u.tag))continue;ga++;if(seenG.has(u))continue;seenG.add(u);gAdj++;gOrg+=u.org;gStr+=u.str;
        const idle=!u.path.length&&u.att==null;if(idle)gIdle++;if(idle&&u.org>.55&&u.str>.45)gElig++;if(!inSupply(u))gNoSup++}
      fr.push([pname(i),PT[i],S.prov[i].fort||0,ds.length,+(wsum/cap).toFixed(2),ga,+enemyFrontPow('GER',i).toFixed(0)])}
    const G=N_('GER');return{d:S.day,fr,gAdj,gElig,gIdle,gNoSup,gOrg:+(gOrg/Math.max(1,gAdj)).toFixed(2),gStr:+(gStr/Math.max(1,gAdj)).toFixed(2),
      gTot:S.units.filter(u=>u.tag==='GER'&&!u.sea).length,fTot:S.units.filter(u=>u.tag==='FRA'&&!u.sea).length,
      alW:S.units.filter(u=>!u.sea&&al(u.tag)&&inW(u.p)).length,rs:G&&G._rs,H:G&&G._H,war:atWar('GER','FRA'),paris:S.prov[provByCity('巴黎')].c}};
  const dl=dayOf(Y,1,1);let last=-1;
  while(S.day<dl){step();UI.evq=[];const m=cur();
    for(const b of S.battles||[]){if(!inW(b.E)||!ax(b.at))continue;m.bat++;m.batA+=b.nA;m.batAall+=b.nAall;m.batD+=b.nD;m.batDall+=b.nDall;m.batW+=b.wA;if(m.batR.length<400)m.batR.push(+b.r.toFixed(2))}
    const dd=dateOf(S.day);if((dd.d===1||dd.d===15)&&S.day!==last){last=S.day;if(atWar('GER','FRA')||dd.d===1)m.snap.push(snap())}
    const F=N_('FRA');if(!F||!F.alive){cur().end='FRA gone';break}}
  return{M}}
const r=G.run('('+sim.toString()+')('+(+Y)+','+(+SEED)+','+JSON.stringify(process.env.CAPT||'')+')');
fs.writeFileSync(OUT,JSON.stringify(r));
