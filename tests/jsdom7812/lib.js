const fs=require('fs');let n=0,bad=0;const ok=(b,t)=>{n++;if(!b)bad++;console.log(b?'  過':'  ✗ 沒過',t)};
module.exports=fn=>{const G=require('./open').open(process.env.APP||require('path').join(__dirname,'../../app'));const {w,ev}=G;const E=[];process.on('unhandledRejection',e=>E.push(String(e&&e.stack||e).slice(0,300)));
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 G.load=()=>{const o=JSON.parse(fs.readFileSync(process.env.SAVE,'utf8'));w.__sv=JSON.stringify(o.data||o);return ev('applySaveText(__sv);UI_.started=true;UI_.evq=[];UI_.evOpen=false;document.getElementById("modal").hidden=true;S.speed=0;S.player+dstr(S.day)')};
 setTimeout(async()=>{try{await fn(G,ev,w,ok,wait)}catch(e){bad++;console.log('ERR',e.stack)}const er=[...G.errs,...E];if(er.length){bad++;console.log('程式錯誤',er.slice(0,4))}console.log(`${n-bad}/${n}`);process.exit(bad?1:0)},2500)};
