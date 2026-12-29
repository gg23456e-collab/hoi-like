const fs=require('fs'),path=require('path');let n=0,bad=0;const ok=(b,t)=>{n++;if(!b)bad++;console.log(b?'  過':'  ✗ 沒過',t)};
// SAVES = 放存檔的資料夾;G.load('a.json') 載入其中一份
module.exports=fn=>{const G=require('./open').open(process.env.APP||path.join(__dirname,'../../app'));const {w,ev}=G;const E=[];process.on('unhandledRejection',e=>E.push(String(e&&e.stack||e).slice(0,300)));
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 G.load=f=>{const o=JSON.parse(fs.readFileSync(path.join(process.env.SAVES,f),'utf8'));w.__sv=JSON.stringify(o.data||o);return ev('applySaveText(__sv);UI_.started=true;UI_.evq=[];UI_.evOpen=false;document.getElementById("modal").hidden=true;if(S.speed)S.speed=0;S.player+dstr(S.day)')};
 setTimeout(async()=>{try{await fn(G,ev,w,ok,wait)}catch(e){bad++;console.log('ERR',e.stack)}const er=[...G.errs,...E];if(er.length){bad++;console.log('程式錯誤',er.slice(0,4))}console.log(`${n-bad}/${n}`);process.exit(bad?1:0)},2500)};
