// 不開伺服器:用 Playwright 攔截請求,直接讀 app 目錄的檔案
const fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const ROOT=process.env.APP||path.join(__dirname,'..','..','app');
const TYPES={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.png':'image/png','.svg':'image/svg+xml'};
async function open(seed,opt={}){const b=await chromium.launch();const p=await b.newPage({viewport:opt.vp||{width:1400,height:900}});
  p.on('pageerror',e=>{(p._errs=p._errs||[]).push(String(e))});p.on('console',m=>{if(m.type()==='error')(p._errs=p._errs||[]).push(m.text())});
  await p.route('http://app.local/**',r=>{const u=new URL(r.request().url());let f=path.join(ROOT,decodeURIComponent(u.pathname));if(u.pathname==='/')f=path.join(ROOT,'index.html');
    if(!fs.existsSync(f))return r.fulfill({status:404,body:''});r.fulfill({status:200,contentType:TYPES[path.extname(f)]||'application/octet-stream',body:fs.readFileSync(f)})});
  await p.addInitScript(s=>{let a=s>>>0;window.__reseed=x=>{a=x>>>0};Math.random=function(){a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}},seed||1);
  await p.goto('http://app.local/'+(opt.q||''));await p.waitForFunction(()=>typeof newGame==='function'&&typeof renderPane==='function'&&P&&P.length);return{b,p}}
module.exports={open};
