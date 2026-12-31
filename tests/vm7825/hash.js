// 用法:[APP=舊版 app] [SAVE=…] node hash.js new|play 天數   印出雜湊和存檔大小;新舊版要相同
// new:瑞士旁觀的新局(現行規則 exp:true,種子 101);play:讀存檔,玩家國不變、全部交給電腦打
const [,,mode,days]=process.argv;require('../vm789/lib')((G,ev)=>{
 if(mode==='new')ev(`__reseed(101);newGame('SWI',{exp:true});UI.started=true;computeSupply();rebuildIndex();computeAir()`);else{G.load();ev('__reseed(77)')}
 ev(`for(const N of Object.values(S.nations))N.ai=true;window.autoPauseHit=()=>{};1`);const E=[];
 for(let i=0;i<+days;i++)try{ev('step();if(S.conf)S.conf=null;UI.evq=[];UI.evOpen=false')}catch(e){E.push(String(e.stack).slice(0,200));if(E.length>3)break}
 console.log(mode,(process.env.SAVE||'').split('/').pop(),process.env.APP||'new',ev(`(()=>{let h=0;const f=s=>{for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0};for(const u of S.units)f(u.id+u.tag+u.p+'/'+u.str.toFixed(4)+u.org.toFixed(4)+u.path);for(const q of S.prov)f((q.o||'')+(q.c||'')+q.civ+q.mil);for(const x of S.fleets)f(x.tag+x.z+JSON.stringify(x.ships));for(const N of Object.values(S.nations))f(N.tag+(N.stab||0).toFixed(5)+(N.pp||0).toFixed(3)+N.ideo+N.fac+N.war);return h+' '+S.player+dstr(S.day)+' units '+S.units.length+' nid '+S.nid+' save '+serialize().length})()`),'錯誤',E.length,E[0]||'')},9);
