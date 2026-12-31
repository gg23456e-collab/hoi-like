// jsdom 載入整個遊戲(有真的 DOM,可以按按鈕);用法 require('./ui').open(app)
const fs=require('fs'),path=require('path');const {JSDOM,VirtualConsole}=require('jsdom');
module.exports.open=function(app,seed=7){const errs=[];const vc=new VirtualConsole();vc.on('jsdomError',e=>errs.push(String(e.detail&&e.detail.stack||e.message).slice(0,400)));vc.on('error',(...a)=>errs.push(a.map(x=>x&&x.stack||String(x)).join(' ').slice(0,400)));
 let html=fs.readFileSync(path.join(app,'index.html'),'utf8');const srcs=[...html.matchAll(/<script[^>]*src="([^"]+)"[^>]*><\/script>/g)].map(m=>m[1].split('?')[0]);html=html.replace(/<script[^>]*src="[^"]+"[^>]*><\/script>/g,'').replace(/<link[^>]*>/g,'');
 const inl=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].length;
 const d=new JSDOM(html,{url:'http://app.local/',runScripts:'outside-only',pretendToBeVisual:false,virtualConsole:vc});const w=d.window;
 const ctx2d=()=>new Proxy(function(){},{get:(t,k)=>k==='measureText'?()=>({width:10}):k==='createLinearGradient'||k==='createPattern'||k==='createRadialGradient'?()=>({addColorStop(){}}):k==='getImageData'?()=>({data:new Uint8ClampedArray(4)}):k==='canvas'?{}:typeof k==='string'?()=>{}:undefined,set:()=>true});
 w.HTMLCanvasElement.prototype.getContext=()=>ctx2d();w.Path2D=class{moveTo(){}lineTo(){}closePath(){}addPath(){}arc(){}rect(){}};w.ResizeObserver=class{observe(){}disconnect(){}};w.requestAnimationFrame=()=>0;w.matchMedia=()=>({matches:false,addEventListener(){}});
 w.fetch=u=>{const f=path.join(app,String(u).split('?')[0].replace('http://app.local/',''));return Promise.resolve({ok:true,json:()=>Promise.resolve(JSON.parse(fs.readFileSync(f,'utf8'))),text:()=>Promise.resolve(fs.readFileSync(f,'utf8'))})};
 w.eval(`(function(s){let a=s>>>0;window.__reseed=x=>{a=x>>>0};Math.random=function(){a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}})(${seed})`);
 const vm=require('vm'),cx=d.getInternalVMContext();w.PAGE_V=(/PAGE_V='([^']+)'/.exec(html)||[])[1];for(const s of srcs)new vm.Script(fs.readFileSync(path.join(app,s),'utf8'),{filename:s}).runInContext(cx);
 return{w,d,errs,inl,ev:c=>new vm.Script(c).runInContext(cx)}};
