// 用法:SAVE=… node probe.js 天數 [FORCE=E,d0,d|a|t]  把玩家國交給電腦,印出每場打完的戰鬥和功勞的加總
const [,,days]=process.argv,F=(process.env.FORCE||'').split(',');require('../vm789/lib')((G,ev)=>{
 if(process.env.SAVE){G.load();if(process.env.PL)ev(`S.player='${process.env.PL}'`)}else ev(`newGame('${process.env.PL||'POL'}',{exp:true});UI.started=true;computeSupply();rebuildIndex();computeAir()`);
 ev(`__reseed(77);for(const N of Object.values(S.nations))N.ai=true;window.OUT=[];window.LG=[];window.autoPauseHit=()=>{};
 {const o=btFinish;btFinish=function(){for(const[E,t]of BT)if(t.seen!==S.day&&t.sn){const c=S.prov[E].c;OUT.push({E,p:pname(E),pv:PV[E],at:t.at,dt:t.dt,d0:t.d0,d1:t.seen,won:c===t.at||allied(t.at,c)||!(S.at[E]||[]).some(d=>!d.sea&&atWar(t.at,d.tag)),nA:t.maxA,nD:t.maxD,cr:t.cr,tx:typeof crTxt==='function'?crTxt(t,c===t.at||allied(t.at,c)||!(S.at[E]||[]).some(d=>!d.sea&&atWar(t.at,d.tag))):''})}return o.apply(this,arguments)}}
 {const o=log;log=function(m,k){if(/打不穿|裝甲師|飛機|掩護|敵機|自由市投降/.test(m))LG.push(dstr(S.day)+' '+m);return o.apply(this,arguments)}}1`);
 if(F[0])ev(`(()=>{const E=${F[0]},d0=${F[1]},k='${F[2]}',on=()=>S.day>=d0&&S.day<d0+400&&!window._off;
  if(k==='t'){const o=battles;battles=function(){if(on()){const b=BT.get(E);for(const u of S.units)if(u.att===E&&u.type==='arm'){u.att=null;u.path=[]}}return o.apply(this,arguments)}}
  else{const z=zoneMod,c=casOrg;const w=(f,t,p,n)=>{if(p!==E||!on())return f(t,p,n);const b=BT.get(E);const side=b?b[k==='d'?'dt':'at']:window._sd;if(!side)return f(t,p,n);const foe=b?b[k==='d'?'at':'dt']:window._sf;return crNoAir(side,foe,p,()=>f(t,p,n))};window._sd='${F[3]||''}';window._sf='${F[4]||''}';zoneMod=(t,p,n)=>w(z,t,p,n);casOrg=(t,p,n)=>w(c,t,p,n)}})()`);
 for(let i=0;i<+days;i++){if(process.env.SV&&i===+process.env.SV.split(',')[0])require('fs').writeFileSync(process.env.SV.split(',')[1],ev('serialize()'));ev('step();if(S.conf)S.conf=null;UI.evq=[];UI.evOpen=false')}
 console.log(ev('JSON.stringify({pl:S.player,end:dstr(S.day),bt:OUT,lg:LG})'))},9);
