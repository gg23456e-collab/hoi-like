// 檢測:日本對重慶和談的時機與條件(只讀不改)
const fs=require('fs'),path=require('path');
const [,,OUT,SEED,Y]=process.argv;
const {load}=require('./headless');const G=load(+SEED,{app:process.env.APP});
function sim(Y,seed){
  __reseed(seed);
  newGame('SWI',{exp:true});UI.started=true;computeSupply();rebuildIndex();computeAir();N_('SWI').ai=true;
  window.ask=function(t,ti,tx,o,d){try{(o[d||0]||o[0])[1]()}catch(e){}};
  window.autosave=function(){};
  const ym=()=>{const d=dateOf(S.day);return d.y+'/'+d.m+'/'+d.d};
  const ev=[],mon=[];
  const cinfo=()=>{const C=N_('CHI');if(!C||!C.alive)return{dead:1};
    const ally=['USA','ENG'].map(t=>t+':'+(alive(t)&&atWar(t,'JAP')?1:0)).join(',');
    return{hLost:C.hLost,hOwn:C.hOwn,lostR:+(C.hOwn?C.hLost/C.hOwn:0).toFixed(3),ws:+(C.ws||0).toFixed(3),stab:+(C.stab||0).toFixed(3),
      refuse:hasSpirit(C,'cl_refuse')?1:0,ally,offerOK:jlChqOfferOK(C)?1:0,aiOK:jlChqAiOK(C)?1:0,south:jlChqProv().length,
      vpLost:C.vpLost,vpOwn:C.vpOwn,capSI:C.capSI?1:0,wsc:+warScore('CHI','JAP').toFixed(3),gen:aiAcceptPeace('CHI','JAP')?1:0,surr:Math.round(surrenderInfo(C).total),thr:Math.round(surrenderInfo(C).thr)}};
  const _t=window.jlChqTalk;window.jlChqTalk=function(N){const pre=cinfo();const r=_t.apply(this,arguments);
    const C=N_('CHI');ev.push({d:ym(),k:'offer',by:N.tag,pre,peace:!(C&&C.alive&&atWar(N.tag,'CHI')),refused:C&&hasSpirit(C,'cl_refuse')?1:0});return r};
  let lastF={},wj=null,jlong=null,lastM=-1;
  const JL=()=>{const J=N_('JAP');if(!J)return false;try{return CND.any(CND.stalemate(),CND.all(L_WAR('CHI',1095),{f:()=>alive('CHI')&&!(N_('CHI').capSI)})).f(J)}catch(e){return 'err'}};
  const stl=()=>{const J=N_('JAP');try{return CND.stalemate().f(J)?1:0}catch(e){return 'e'}};
  while(S.day<dayOf(Y,7,1)){step();UI.evq=[];
    const J=N_('JAP');if(J&&J.focus){const F=J.focus;if(F.cur&&lastF.cur!==F.cur){ev.push({d:ym(),k:'focusStart',id:F.cur});}lastF={cur:F.cur}}
    if(J&&J.focus&&J.focus.doneD&&J.focus.doneD.jl_chqpeace===S.day)ev.push({d:ym(),k:'chqpeaceDone',c:cinfo()});
    if(jlong==null&&JL()===true){jlong=ym();ev.push({d:ym(),k:'JL_LONG_true',stalemate:stl(),c:cinfo()})}
    if(wj==null&&alive('USA')&&atWar('USA','JAP')){wj=ym();ev.push({d:ym(),k:'USA-JAP war',c:cinfo()})}
    const dd=dateOf(S.day);const mk=dd.y*12+dd.m;if(mk!==lastM&&dd.y>=1938){lastM=mk;const J2=N_('JAP');
      const late=J2&&J2.focus?J2.focus.done.filter(x=>/^jl_/.test(x)):[];
      const d=J2&&J2.decCd?J2.decCd.jl_chqtalk:null;
      mon.push({d:dd.y+'/'+dd.m,c:cinfo(),stalemate:stl(),jlFocus:late.length,jlCur:J2&&J2.focus?J2.focus.cur:null,hasDec:J2&&J2.dec?Object.keys(J2.dec).length:null})}
  }
  return{ev,mon}}
const t0=Date.now();let r;try{r=G.run(`(${sim})(${Y},${SEED})`)}catch(e){r={error:String(e&&e.stack||e).slice(0,800)}}
r.sec=Math.round((Date.now()-t0)/1000);fs.writeFileSync(path.join(OUT,'p_'+SEED+'.json'),JSON.stringify(r));
