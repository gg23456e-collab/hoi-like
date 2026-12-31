// [APP=<舊版 app>] [SAVE=<存檔>] node tests/vm7827/long.js <玩家國> <種子> <到哪一年>   全部交給電腦,列出每月最重要的事、國內來信、各國來信數、援助提醒
const [,,tag,seed,yr]=process.argv;require('../vm789/lib')((G,ev)=>{
 if(process.env.SAVE){G.load();ev(`__reseed(${seed})`)}else ev(`__reseed(${seed});newGame('${tag}',{exp:true});UI.started=true;computeSupply();rebuildIndex();computeAir()`);
 ev(`for(const N of Object.values(S.nations))N.ai=true;window.__ap=[];window.autoPauseHit=(k,m)=>{if(/援助進不來/.test(m))__ap.push(dstr(S.day)+m)};window.__T=[];1`);const E=[];let lm='';
 while(ev('dateOf(S.day).y')<+yr&&ev('N_(S.player).alive&&!N_(S.player).capSI')){try{ev('step();if(S.conf)S.conf=null;UI.evq=[];UI.evOpen=false;UI.pauseList=[]')}catch(e){E.push(String(e.stack).slice(0,200));if(E.length>3)break}
  if(ev('dateOf(S.day).d')===1){const m=ev('S.mTop?S.mTop.y+"/"+S.mTop.m+" "+S.mTop.msg:""');console.log(m)}}
 console.log('結束',ev('dstr(S.day)'),'錯誤',E.length,E[0]||'');console.log(ev(`(S.chron||[]).filter(l=>/^國內來信/.test(l.msg)).map(l=>dstr(l.d)+' '+l.msg).join('\\n')`));console.log('各國來信',ev(`(S.chron||[]).filter(l=>/來信:/.test(l.msg)).length`));console.log(ev(`S.log.filter(l=>/入口|援助進不來/.test(l.msg)).map(l=>dstr(l.d)+l.msg).join('\\n')`));console.log(ev('__ap.join("\\n")'))},9);
