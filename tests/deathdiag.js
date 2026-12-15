// 檢測:中國師團怎麼被殲滅(只讀不改)。包住 retreat,記錄每次被擊退時的情況和結果
const fs=require('fs'),path=require('path');
const [,,OUT,SEED,Y]=process.argv;
const {load}=require('./headless');const G=load(+SEED,{app:process.env.APP});
function sim(Y,seed){
  __reseed(seed);
  newGame('SWI',{exp:true});UI.started=true;computeSupply();rebuildIndex();computeAir();N_('SWI').ai=true;
  window.ask=function(t,ti,tx,o,d){try{(o[d||0]||o[0])[1]()}catch(e){}};window.autosave=function(){};
  const CN=['CHI','PRC','SHX','GXC','YUN','XSM'];const yr=()=>dateOf(S.day).y;
  const R={};const add=(k)=>{const y=yr();(R[y]=R[y]||{})[k]=(R[y][k]||0)+1};
  const _rt=window.retreat;window.retreat=function(d,by){
    if(d.tag!=='CHI'||d.sea||d.rtd===S.day)return _rt.apply(this,arguments);
    const again=d.rtd!=null&&S.day-d.rtd<5,sup=inSupply(d);
    const fr=NB[d.p].filter(q=>q<NL&&friendly(d.tag,q));const free=fr.filter(q=>!hostileAt(d.tag,q));
    const id=d.id;const r=_rt.apply(this,arguments);const dead=!S.units.some(u=>u.id===id);
    add('retreat');if(again)add('again');if(!sup)add('nosup');
    if(dead){add('dead');add(fr.length===0?'dead_surrounded':free.length===0?'dead_neighborsHostile':again&&!sup?'dead_again_nosup':'dead_other');
      add('deadstr_'+(d.str<.3?'lo':d.str<.6?'mid':'hi'))}
    return r};
  const _bo=window.breakout;window.breakout=function(d){const r=_bo.apply(this,arguments);if(d.tag==='CHI')add(r?'breakout_ok':'breakout_fail');return r};
  const dl=dayOf(Y,1,1);while(S.day<dl){step();UI.evq=[];const C=N_('CHI');if(!C||!C.alive)break}
  return{R}}
const t0=Date.now();let r;try{r=G.run(`(${sim})(${Y},${SEED})`)}catch(e){r={error:String(e&&e.stack||e).slice(0,800)}}
r.sec=Math.round((Date.now()-t0)/1000);fs.writeFileSync(path.join(OUT,'d_'+SEED+'.json'),JSON.stringify(r));
