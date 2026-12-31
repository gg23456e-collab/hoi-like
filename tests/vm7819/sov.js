// 玩家當蘇聯
require('../vm789/lib.js')((G,ev)=>{G.load();ev(`S.player='SOV';N_('FIN').ai=true;N_('SOV').ai=false;window.showEvent=(t,h,x,o,e)=>{LAST={t,h,x,o,e}};window.LAST=null;window.autoPauseHit=()=>{};S.day=dayOf(1939,10,12);delete S.evReq.winter;step();1`);
console.log(ev(`LAST.h+'|'+LAST.x+'|'+LAST.o.map(o=>o[0])+'|'+LAST.e.html.replace(/<[^>]+>/g," ").replace(/ +/g," ")+LAST.e.confirm`));
ev('LAST.o[1][1]();LAST=null;for(let i=0;i<24&&!LAST;i++)step()');console.log(ev(`dstr(S.day)+LAST.h+'|'+LAST.x+'|'+LAST.o.map(o=>o[0])`));
const n=ev(`ftSign(['貝柴摩'].map(x=>P.findIndex(p=>p.name===x)),['雷博利','波羅索澤羅','凱斯滕加','阿拉庫爾季'].map(x=>P.findIndex(p=>p.name===x)),2);S.evReq.winter=S.day;LAST=null;for(let i=0;i<40;i++)step();JSON.stringify([dstr(S.day),atWar('SOV','FIN'),S.fired.winter,LAST&&LAST.h,S.ft,S.log.slice(-400).filter(l=>/芬蘭/.test(l.msg)).map(l=>l.msg).slice(-5)])`);console.log(n);
console.log(ev(`JSON.stringify(S.units.filter(u=>(u.tag==='FIN'||u.tag==='SOV')&&!u.sea&&!canEnter(u.tag,u.p)).length)`));
// 不談 → 冬季戰爭照舊
G.load();ev(`S.player='SOV';N_('FIN').ai=true;N_('SOV').ai=false;S.day=dayOf(1939,10,12);LAST=null;step();LAST.o[2][1]();LAST=null;S.day=dayOf(1939,11,29);step();step()`);console.log('不談後',ev('LAST&&LAST.h+LAST.x'));
},7)
