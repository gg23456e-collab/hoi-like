// 停止國策/研究的確認視窗:按鈕寫明結果
const {open}=require(process.env.H);(async()=>{const{b,p}=await open(641);const R=await p.evaluate(async()=>{const o=[];const ok=(n,c,x)=>o.push((c?'過 ':'錯 ')+n+(c?'':' '+JSON.stringify(x)));const w=()=>new Promise(r=>setTimeout(r,30));
  window.__autoYes=false;newGame('GER',{exp:true});UI.started=true;computeSupply();rebuildIndex();const N=N_('GER'),f=focusList('GER').find(f=>focusAvail(N,f));
  const dlg=()=>[...document.querySelectorAll('[role=dialog]')].find(d=>d.querySelector('[data-yn]'));const btn=()=>[...dlg().querySelectorAll('[data-yn]')].map(x=>x.textContent);
  startFocus(N,f[0]);let B=null;for(const t of document.querySelectorAll('[data-tab]')){t.click();B=document.querySelector('[data-act="focusx"]');if(B)break}ok('總覽按鈕寫「停止」',B&&B.textContent==='停止',B&&B.textContent);
  B.click();await w();ok('國策視窗按鈕',btn().join()==='繼續這項國策,停止',btn());dlg().querySelector('[data-yn="0"]').click();await w();ok('繼續:國策還在',N.focus.cur===f[0]);
  B=document.querySelector('[data-act="focusx"]');B.click();await w();dlg().parentElement.click();ok('點視窗外的提示',/按 Esc 等於「繼續這項國策」/.test(dlg().textContent),dlg().textContent);dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));await w();ok('Esc 等於繼續',N.focus.cur===f[0]);
  document.querySelector('[data-act="focusx"]').click();await w();dlg().querySelector('[data-yn="1"]').click();await w();ok('停止:國策停下',!N.focus.cur);
  startFocus(N,f[0]);document.querySelector('[data-act="focus"]').click();await w();const c=[...document.querySelectorAll('[data-f]')].find(x=>x.dataset.f===f[0]);c.click();await w();ok('國策樹同樣的按鈕',dlg()&&btn().join()==='繼續這項國策,停止',dlg()&&btn());if(dlg())dlg().querySelector('[data-yn="0"]').click();await w();
  for(const x of document.querySelectorAll('[data-tab]')){x.click();if(document.querySelector('[data-act="tree"]'))break}document.querySelector('[data-act="tree"]').click();await w();
  const T=k=>[...document.querySelectorAll('[data-t]')].find(x=>x.dataset.t===k);for(const k of Object.keys(TECH)){if(N.res.length)break;const x=T(k);if(x)x.click()}await w();const r=N.res[0]&&N.res[0].id;T(r).click();await w();ok('研究視窗按鈕',dlg()&&btn().join()==='繼續研究,停止',dlg()&&btn());if(dlg())dlg().querySelector('[data-yn="1"]').click();await w();ok('停止:研究停下',!N.res.some(x=>x.id===r));
  return o.join('\n')});console.log(R+'\n'+JSON.stringify((p._errs||[]).slice(0,2)));await b.close()})()
