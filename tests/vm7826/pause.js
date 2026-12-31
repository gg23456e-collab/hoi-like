// 通道警告暫停幾次、寫幾次:[APP=舊版 app] SAVE=… node tests/vm7826/pause.js 天數
require('../vm789/lib')((G,ev)=>{G.load();ev(`__reseed(77);for(const N of Object.values(S.nations))N.ai=true;window.CNT={p:[],l:0};{const o=logLoss;logLoss=function(m){if(/和後方相連/.test(m))CNT.l++;return o.apply(this,arguments)}};window.autoPauseHit=(k,m)=>{if(/和後方相連/.test(m))CNT.p.push(dstr(S.day)+' '+m.slice(0,60)+(m.split('撤回來。')[1]||''))};1`);
 for(let i=0;i<+process.argv[2];i++)ev('step();if(S.conf)S.conf=null;UI.evq=[];UI.evOpen=false');console.log(process.env.APP||'new',ev('JSON.stringify(CNT,null,1)'))},9);
