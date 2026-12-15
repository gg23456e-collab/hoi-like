// 檢測:裝甲集中規則(test-armconc-1215)每國每月開始幾次、集中的裝甲有沒有打到目標;巴黎何時淪陷
const fs=require('fs');const [,,OUT,SEED,Y]=process.argv;
const {load}=require('./headless');const G=load(+SEED,{app:process.env.APP});if(process.env.CAPT)G.CAPT=process.env.CAPT;
function sim(Y,seed){__reseed(seed);
  newGame('SWI',{exp:true});UI.started=true;computeSupply();rebuildIndex();computeAir();N_('SWI').ai=true;
  window.ask=function(t,ti,tx,o,d){try{(o[d||0]||o[0])[1]()}catch(e){}};window.autosave=function(){};
  const ym=()=>{const d=dateOf(S.day);return d.y+'/'+(d.m<10?'0':'')+d.m};
  const C={};window.CCLOG=function(tag,k,e,n,r){const m=ym();const o=(C[tag]=C[tag]||{start:0,hit:0,units:0,mon:{}});o[k]++;if(k==='start')o.units+=n;o.mon[m]=o.mon[m]||[0,0];o.mon[m][k==='start'?0:1]++};
  const city={};const W=['巴黎','莫斯科','列寧格勒','史達林格勒','重慶','華沙','倫敦'];const cp={};for(const c of W){const p=provByCity(c);if(p!=null)cp[c]=[p,S.prov[p].c]}
  const cap={};
  const dl=dayOf(Y,1,1);while(S.day<dl){step();UI.evq=[];for(const c in cp)if(!city[c]&&S.prov[cp[c][0]].c!==cp[c][1])city[c]=ym();
    for(const N of Object.values(S.nations))if(!N.alive&&!cap[N.tag]&&N.tag.length===3)cap[N.tag]=ym()}
  return {C,city,cap}}
const t0=Date.now();const r=G.run(`(${sim})(${+Y},${+SEED})`);r.sec=Math.round((Date.now()-t0)/1000);fs.writeFileSync(OUT,JSON.stringify(r));
