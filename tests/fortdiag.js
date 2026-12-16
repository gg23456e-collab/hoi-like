// 要塞分布檢測(只讀不改):每半年記錄各國本土省份的要塞等級分布、與交戰國接壤的省份要塞等級,以及幾段指定邊境
const fs=require('fs');const [,,OUT,SEED,Y]=process.argv;
const {load}=require('./headless');const G=load(+SEED,{app:process.env.APP});
function sim(Y,seed){__reseed(seed);
  newGame('SWI',{exp:true});UI.started=true;computeSupply();rebuildIndex();computeAir();N_('SWI').ai=true;
  window.ask=function(t,ti,tx,o,d){try{(o[d||0]||o[0])[1]()}catch(e){}};window.autosave=function(){};
  const ym=()=>{const d=dateOf(S.day);return d.y+'/'+(d.m<10?'0':'')+d.m};
  const TAGS=['GER','FRA','ENG','SOV','ITA','JAP','CHI','USA','POL','CZE','FIN','BEL','NET','ROM','GRE','YUG','TUR','SWI'];
  const homeOf=(t,i)=>P[i].tag===t&&!colonial(t,i);
  const pairs=[['FRA','GER'],['GER','FRA'],['SOV','GER'],['GER','SOV'],['CHI','JAP'],['ENG','GER'],['ITA','FRA'],['FIN','SOV'],['POL','GER']];
  const snaps=[];const builds={};
  const _b=window.log;
  const snap=()=>{const o={d:ym(),c:{},war:{},pair:{},named:{}};
    for(const t of TAGS){const N=N_(t);if(!N)continue;const h=[0,0,0,0];let n=0;for(let i=0;i<NL;i++)if(homeOf(t,i)&&S.prov[i].c===t){h[S.prov[i].fort||0]++;n++}
      o.c[t]={n,h,fd:+((mods(N).fortDef||0)).toFixed(2),alive:!!N.alive};
      const w=[0,0,0,0];for(let i=0;i<NL;i++)if(S.prov[i].c===t&&NB[i].some(q=>q<NL&&atWar(t,S.prov[q].c)))w[S.prov[i].fort||0]++;o.war[t]=w}
    for(const[a,b]of pairs){const w=[0,0,0,0];for(let i=0;i<NL;i++)if(S.prov[i].c===a&&NB[i].some(q=>q<NL&&S.prov[q].c===b))w[S.prov[i].fort||0]++;o.pair[a+'>'+b]=w}
    for(const c of ['巴黎','莫斯科','列寧格勒','史達林格勒','重慶','新加坡','倫敦','柏林','羅馬','東京','華沙','布拉格','赫爾辛基']){const p=provByCity(c);if(p>=0)o.named[c]=[S.prov[p].c,S.prov[p].fort||0]}
    snaps.push(o)};
  let lastK=-1;snap();
  while(S.day<dayOf(Y,1,1)){step();UI.evq=[];const d=dateOf(S.day);const k=d.y*12+d.m;
    if((d.m===1||d.m===7)&&k!==lastK){lastK=k;snap()}}
  snap();
  return {seed,snaps}}
const r=G.run(`(${sim})(${+Y},${+SEED})`);
fs.writeFileSync(OUT+'/s'+SEED+'.json',JSON.stringify(r));console.log('done',SEED);
