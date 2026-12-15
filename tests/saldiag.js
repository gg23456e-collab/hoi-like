// 檢測:新的「兩省突出部」規則在哪裡、為哪個國家觸發(只讀不改)
const fs=require('fs');
const [,,OUT,SEED,Y,MODE]=process.argv;
const {load}=require('./headless');const G=load(+SEED,{app:process.env.APP});
function sim(Y,seed,mode){
  __reseed(seed);if(mode)window.CAPT=mode;
  newGame('SWI',{exp:true});UI.started=true;computeSupply();rebuildIndex();computeAir();N_('SWI').ai=true;
  window.ask=function(t,ti,tx,o,d){try{(o[d||0]||o[0])[1]()}catch(e){}};window.autosave=function(){};
  const ym=()=>{const d=dateOf(S.day);return d.y+'/'+d.m};
  const CNT={};const PAIR={};
  window.SALLOG=function(tag,p,q){CNT[tag]=(CNT[tag]||0)+1;if(tag==='SOV'||tag==='GER'||tag==='CHI'||tag==='FRA'){const k=tag+' '+pname(p)+'+'+pname(q)+' '+ym().slice(0,4);PAIR[k]=(PAIR[k]||0)+1}};
  const mon=[];let lastM=-1;const city=n=>{const p=provByCity(n);return p>=0?S.prov[p].c:'?'};
  const dl=dayOf(Y,1,1);
  while(S.day<dl){step();UI.evq=[];const dd=dateOf(S.day);const mk=dd.y*12+dd.m;
    if(mk!==lastM){lastM=mk;const o={d:ym()};for(const t of ['SOV','GER','CHI','JAP','FRA']){const N=N_(t);if(!N||!N.alive){o[t]='dead';continue}
      o[t]={u:S.units.filter(u=>u.tag===t&&!u.sea).length,lost:N.stat.lostDiv,kill:N.stat.killDiv}}
      o.c={莫斯科:city('莫斯科'),列寧格勒:city('列寧格勒'),史達林格勒:city('史達林格勒'),基輔:city('基輔')};mon.push(o)}}
  return{CNT,PAIR,mon}}
const r=G.run('('+sim.toString()+')('+(+Y)+','+(+SEED)+','+JSON.stringify(MODE||'')+')');
fs.writeFileSync(OUT,JSON.stringify(r));
