// 但澤 1939/11/30 圍城:每天的功勞加總,和失守時的戰報
require('../vm789/lib')((G,ev)=>{console.log(G.load(),ev('JSON.stringify([...BT.values()].map(t=>[pname(t.E),t.d0,!!t.sn,!!t.cr]))'));ev('window.LG=[];{const o=log;log=function(m){LG.push(dstr(S.day)+" "+m);return o.apply(this,arguments)}}window.autoPauseHit=(k,m)=>LG.push("[暫停] "+m);1');
 for(let i=0;i<9;i++){ev('step();if(S.conf)S.conf=null;UI.evq=[];UI.evOpen=false');console.log(ev('(()=>{const p=S.units.filter(u=>u.tag==="DAN").length,t=BT.get(N_("DAN").capital);return dstr(S.day)+" "+p+"師 "+(t?JSON.stringify(t.cr)+crTxt(t,true):"沒有戰鬥")})()'))}
 console.log(ev('LG.filter(x=>/但澤/.test(x)).join("\\n")'))},9)
