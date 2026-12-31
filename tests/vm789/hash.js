// 用法:APP=… node hash.js new|save|play 天數
const [,,mode,days]=process.argv;require('./lib')((G,ev)=>{
 if(mode==='new')ev(`__reseed(101);newGame('SWI');for(const N of Object.values(S.nations))N.ai=true;UI.started=true`);
 else{G.load();ev(`__reseed(77)`);if(mode==='save')ev(`S.player='SWI';for(const N of Object.values(S.nations))N.ai=true`);else ev(`N_('ENG').ai=false`)}
 ev(`window.PH=[];window.autoPauseHit=(k,m)=>PH.push(k);UI.evq=[];1`);const E=[];const t=Date.now();
 for(let i=0;i<+days;i++){try{ev('step();if(S.conf)S.conf=null;UI.evq=[];UI.evOpen=false')}catch(e){E.push(String(e.stack).slice(0,200));if(E.length>3)break}}
 console.log(mode,process.env.APP||'new',ev(`(()=>{let h=0;const f=s=>{for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0};for(const u of S.units)f(u.id+u.tag+u.p+'/'+u.str.toFixed(4)+u.org.toFixed(4));for(const q of S.prov)f((q.o||'')+(q.c||'')+q.civ+q.mil);for(const x of S.fleets)f(x.tag+x.z+JSON.stringify(x.ships));for(const N of Object.values(S.nations))f(N.tag+(N.stab||0).toFixed(5)+(N.pp||0).toFixed(3)+N.ideo+N.fac+N.war);return h+' '+dstr(S.day)+' units '+S.units.length})()`),Math.round((Date.now()-t)/1000)+'s','暫停',ev('PH.length'),'錯誤',E)},9);
