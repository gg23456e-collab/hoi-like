const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:2200,height:1519}});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+__dirname+'/prev.html');await p.waitForFunction(()=>document.title==='done');
await p.screenshot({path:'prev.png'});
const clips=[[600,300,900,700,'prev_w.png'],[1100,250,900,700,'prev_e.png'],[300,900,1100,620,'prev_s.png']];
for(const [x,y,w,h,f] of clips) await p.screenshot({path:f,clip:{x,y,width:w,height:h}});
await b.close()})();
