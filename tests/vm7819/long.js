const how=process.argv[2],seed=process.argv[3],end=process.argv[4],fs=require('fs');
const out=(...a)=>fs.appendFileSync(`/tmp/run_${how}_${seed}.txt`,a.join(' ')+'\n');
require('../vm789/lib.js')((G,ev)=>{G.load();const t=Date.now();
ev(`__reseed(${seed});S.seed=${seed};window.QQ=[];window.showEvent=(t,h,x,o,e)=>{QQ.push([h,o])};window.PP=[];window.autoPauseHit=(k,m)=>{if(/蘇軍/.test(m))PP.push(dstr(S.day)+m)};S.day=dayOf(1939,10,12);delete S.evReq.winter;1`);
for(let i=0;ev('dstr(S.day)')!==end&&i<400;i++){ev(`N_('FIN').ai=true;step();N_('FIN').ai=false;ftDay();if(S.ft.end&&S.evReq.winter==null)S.evReq.winter=S.day;if(S.conf)S.conf=null`);
  while(ev('QQ.length')){const h=ev('QQ[0][0]');let k=0;if(/莫斯科的邀請/.test(h))k=how==='sign'?0:how==='stall'?1:2;else if(/又來電/.test(h))k=1;if(/莫斯科|談判|冬季/.test(h))out(ev('dstr(S.day)'),h,'→',ev(`QQ[0][1][${k}][0]`));ev(`{const x=QQ.shift();try{x[1][${k}][1]()}catch(e){}}`)}
  const p=ev('PP.shift()');if(p)out(p);
  if(i%30===29)out(ev(`dstr(S.day)+' 省 '+S.prov.filter(q=>q.c==='FIN').length+' 師 '+S.units.filter(u=>u.tag==='FIN').length+' 交戰 '+N_('FIN').war+' 穩 '+N_('FIN').stab.toFixed(2)+(S.ft.dl?' p '+ftBack().toFixed(2)+' 要塞'+ftFort().toFixed(1)+' 倍'+ftRatio().toFixed(1):'')`))}
out('完',ev(`dstr(S.day)+' alive '+alive('FIN')+' '+S.prov.filter(q=>q.c==='FIN').length`),Math.round((Date.now()-t)/1000)+'s')},7)
