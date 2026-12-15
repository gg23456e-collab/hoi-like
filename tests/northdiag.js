// 檢測:北線為什麼崩、包圍怎麼形成(只讀不改)
const fs=require('fs'),path=require('path');
const [,,OUT,SEED,Y]=process.argv;
const {load}=require('./headless');const G=load(+SEED,{app:process.env.APP});
function sim(Y,seed){
  __reseed(seed);
  newGame('SWI',{exp:true});UI.started=true;computeSupply();rebuildIndex();computeAir();N_('SWI').ai=true;
  window.ask=function(t,ti,tx,o,d){try{(o[d||0]||o[0])[1]()}catch(e){}};window.autosave=function(){};
  const CN=['CHI','PRC','SHX','GXC','YUN','XSM'];const ym=()=>{const d=dateOf(S.day);return d.y+'/'+d.m+'/'+d.d};
  const reg=i=>P[i].lat>=33.5?'N':P[i].lat>=27?'M':'S';
  const cnSide=c=>c==='CHI'||allied('CHI',c);
  const cnUnits=p=>(S.at[p]||[]).filter(u=>!u.sea&&CN.includes(u.tag)).length;
  const jUnits=p=>(S.at[p]||[]).filter(u=>!u.sea&&atWar('CHI',u.tag)).length;
  const CAP=[];const POCK=[];
  const _cp=window.capture;window.capture=function(p,tag){const c0=S.prov[p].c;const cn0=cnSide(c0);const def=cn0?cnUnits(p):0;
    const r=_cp.apply(this,arguments);
    if(cn0&&S.prov[p].c!==c0&&!cnSide(S.prov[p].c)&&p<NL){
      const nbCN=NB[p].filter(q=>q<NL&&cnSide(S.prov[q].c));
      const ev={d:ym(),p:pname(p),r:reg(p),c0,def,by:S.prov[p].c,adjCN:nbCN.length,adjCNunits:nbCN.reduce((s,q)=>s+cnUnits(q),0)};
      // 這次佔領讓哪些中方省份四周沒有中方鄰省(被包圍)
      const pk=[];for(const q of nbCN){const fr=NB[q].filter(x=>x<NL&&cnSide(S.prov[x].c));if(!fr.length){const n=cnUnits(q);pk.push([pname(q),n])}}
      if(pk.length){ev.pocket=pk;POCK.push(ev)}
      if(CAP.length<3000)CAP.push(ev)}
    return r};
  const mon=[];let lastM=-1;
  const snap=()=>{const o={d:ym(),R:{}};
    for(const R of ['N','M','S']){const x={cnProv:0,front:0,frontEmpty:0,rear:0,rearEmpty:0,cnU:0,jU:0,warlordU:0,chiInWarlord:0,frontU:0};
      for(let i=0;i<NL;i++){if(!CN.includes(P[i].tag)&&!(P[i].tag==='MAN'))continue;if(reg(i)!==R)continue;const c=S.prov[i].c;
        const ju=jUnits(i);x.jU+=ju;
        if(!cnSide(c))continue;x.cnProv++;const n=cnUnits(i);x.cnU+=n;
        for(const u of S.at[i]||[]){if(u.sea)continue;if(u.tag!=='CHI'&&CN.includes(u.tag))x.warlordU++;if(u.tag==='CHI'&&c!=='CHI')x.chiInWarlord++}
        const fr=NB[i].some(q=>q<NL&&atWar('CHI',S.prov[q].c));if(fr){x.front++;x.frontU+=n;if(!n)x.frontEmpty++}else{x.rear++;if(!n)x.rearEmpty++}}
      o.R[R]=x}
    const C=N_('CHI');o.chiN=S.units.filter(u=>u.tag==='CHI'&&!u.sea).length;
    o.jap={};for(const u of S.units){if(u.sea||!atWar('CHI',u.tag))continue;const k=(u.tag==='JAP'?'J':u.tag)+':'+reg(u.p)+(CN.includes(P[u.p].tag)?'':'x');o.jap[k]=(o.jap[k]||0)+1}
    o.wl={};for(const t of CN.slice(1)){const N=N_(t);if(N&&N.alive){const si=surrenderInfo(N);o.wl[t]={u:S.units.filter(u=>u.tag===t).length,provs:N.provs,tot:Math.round(si.total),thr:Math.round(si.thr),war:atWar(t,'JAP')}}}
    return o};
  const dl=dayOf(Y,1,1);
  while(S.day<dl){step();UI.evq=[];const dd=dateOf(S.day);const mk=dd.y*12+dd.m;if(mk!==lastM){lastM=mk;mon.push(snap())}const C=N_('CHI');if(!C||!C.alive)break}
  return{mon,CAP,POCK}}
const t0=Date.now();let r;try{r=G.run(`(${sim})(${Y},${SEED})`)}catch(e){r={error:String(e&&e.stack||e).slice(0,800)}}
r.sec=Math.round((Date.now()-t0)/1000);fs.writeFileSync(path.join(OUT,'n_'+SEED+'.json'),JSON.stringify(r));
