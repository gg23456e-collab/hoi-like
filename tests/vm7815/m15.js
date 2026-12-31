// 和平來信 18 句:數量、不重複、真的寄得出來(英國,沒有戰爭;元首訪問、學術交流、保證、盟友各寄到用完)
require('./lib')((G,ev)=>{let n=0,bad=0;const ok=(b,t)=>{n++;if(!b)bad++;console.log(b?'  過':'  ✗ 沒過',t)};
 const N=JSON.parse(ev('JSON.stringify(Object.fromEntries(Object.entries(WL).map(([k,v])=>[k,v.length])))'));console.log(JSON.stringify(N));
 ok(N.study===10&&N.guar===8&&N.visit===7&&N.calm===6,'四類的句數');ok(ev('new Set(Object.values(WL).flat()).size')===Object.values(N).reduce((a,x)=>a+x,0),'全部不重複,共 '+Object.values(N).reduce((a,x)=>a+x,0));
 for(const k of['study','guar','visit','calm']){const o=JSON.parse(ev(`(()=>{window.__reseed(9);newGame('ENG',{exp:true});UI.started=true;const W=wlS(),o=[];wlS().u={};const l0=S.log.length;for(;;){const x=wlPick(W,'${k}');if(!x)break;W.u[x]=1;o.push(x)}return JSON.stringify(o)})()`));ok(o.length===N[k]&&new Set(o).size===o.length&&!/undefined/.test(o),k+' 一局可以收到 '+o.length+' 封不同的')}
 /* 真的寄:學術交流的對象 */
 const s=JSON.parse(ev(`(()=>{newGame('ENG',{exp:true});UI.started=true;UI.evq=[];UI.evOpen=false;UI.pauseList=[];UI.ap={};rebuildIndex();refreshAll();const L=[];S.day=1200;for(const n of Object.values(S.nations)){n.war=[];n.guar=[]}const M=N_('ENG');addSpirit(M,'d8_study',9999);M.xch={t:'SWE',d:S.day-60};for(const k of Object.keys(WL))if(k!=='study')for(const x of WL[k])wlS().u[x]=1;for(let i=0;i<12*360;i+=10){S.day+=10;UI.evOpen=false;UI.evq=[];if(!hasSpirit(M,'d8_study'))addSpirit(M,'d8_study',9999);const a=S.log.length;wlSend();const m=mailBox();if(m.length>L.length)L.push(m[m.length-1].x)}return JSON.stringify(L)})()`));
 console.log('    寄到 '+s.length+' 封學術交流的信,例如:'+s.slice(-2).join(' / '));ok(s.length===10&&new Set(s).size===10,'實際寄出,10 封都不同');
 console.log(`${n-bad}/${n}`)},5)
