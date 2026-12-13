// 無瀏覽器執行遊戲:用 Node 的 vm 載入 app/js,模擬只需要遊戲邏輯,畫面相關的物件用空殼代替。
// 用法:const {load}=require('./headless');const G=load(seed,{app});G.newGame(...)
const fs=require('fs'),path=require('path'),vm=require('vm');
function stubEl(){const f=function(){return stub};const stub=new Proxy(f,{get:(t,k)=>{if(k===Symbol.toPrimitive)return()=>'';if(k==='style'||k==='dataset'||k==='classList')return stub;if(k==='getContext')return()=>stub;if(k==='length')return 0;if(k==='children'||k==='childNodes')return[];return stub},set:()=>true,apply:()=>stub,construct:()=>stub});return stub}
function load(seed,opt={}){
  const app=opt.app||path.join(__dirname,'..','app');
  const ctx={console,setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},Promise,
    requestAnimationFrame:()=>0,cancelAnimationFrame(){},performance:{now:()=>Date.now()}};
  ctx.window=ctx;ctx.self=ctx;ctx.globalThis=ctx;
  const el=stubEl();
  ctx.document={getElementById:()=>el,createElement:()=>el,querySelector:()=>el,querySelectorAll:()=>[],addEventListener(){},body:el,documentElement:el,head:el};
  ctx.localStorage={getItem:()=>null,setItem(){},removeItem(){}};
  ctx.Path2D=function(){return el};ctx.ResizeObserver=function(){return{observe(){}}};ctx.Image=function(){return el};
  ctx.addEventListener=()=>{};ctx.removeEventListener=()=>{};ctx.location={search:'',hash:'',href:''};ctx.navigator={userAgent:'node'};
  ctx.indexedDB=undefined;ctx.innerWidth=1280;ctx.innerHeight=800;ctx.devicePixelRatio=1;
  ctx.fetch=()=>Promise.reject(new Error('no fetch in headless'));
  ctx.alert=()=>{};ctx.confirm=()=>true;
  vm.createContext(ctx);
  // 固定亂數(mulberry32),與 tests/run.js 相同
  vm.runInContext(`(function(s){let a=s>>>0;window.__reseed=x=>{a=x>>>0};Math.random=function(){a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}})(${seed|0})`,ctx);
  const html=fs.readFileSync(path.join(app,'index.html'),'utf8');
  const srcs=[...html.matchAll(/<script[^>]*src="([^"]+)"/g)].map(m=>m[1]);
  for(const s of srcs){vm.runInContext(fs.readFileSync(path.join(app,s),'utf8'),ctx,{filename:s})}
  ctx.__MAP=JSON.parse(fs.readFileSync(path.join(app,'data','map.json'),'utf8'));
  vm.runInContext('initMap(__MAP)',ctx);
  ctx.run=code=>vm.runInContext(code,ctx);
  return ctx}
module.exports={load};
