// 0.64.2:沒有軸心國不能選軸心國策、借工廠按鈕先變灰、歡迎視窗 Esc
const {open}=require(process.env.H);(async()=>{const{b,p}=await open(642);const R=await p.evaluate(async()=>{const o=[];const ok=(n,c,x)=>o.push((c?'過 ':'錯 ')+n+(c?'':' '+JSON.stringify(x)));const w=t=>new Promise(r=>setTimeout(r,t||30));const esc=()=>document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
  newGame('GER',{exp:true});UI.started=true;computeSupply();rebuildIndex();computeAir();const N=N_('GER'),C=N_('CHI'),f=focusById('GER','ger_axis');N.focus.done.push('ger_rhine');
  ok('德國在軸心國:可以選',!!focusAvail(N,f));const AX=S.fac.AX;AX.m=['ITA'];ok('退出後不能選',!focusAvail(N,f));delete S.fac.AX;ok('軸心國不在了:不能選',!focusAvail(N,f));S.fac.AX=AX;AX.m=['GER'];
  const pane=()=>{UI.dipSel='CHI';for(const t of document.querySelectorAll('[data-tab]'))if(t.dataset.tab.startsWith('dip')){t.click();break}UI.dipSel='CHI';renderPane(true);return document.querySelector('[data-act="aidfac"]')};
  declareWar('JAP','CHI',{silent:true});S.fac.EA&&0;let B=pane();ok('有借工廠的按鈕',!!B);const y=aidFacWhy(N,C);ok('路線不通:有原因',/運不進去/.test(y),y);ok('按鈕變灰、寫出原因',B&&B.disabled&&B.closest('.row').textContent.includes('現在不能借'),B&&B.closest('.row').textContent);ok('直接借也被擋',!aidLend(N,C,1,3).ok);
  addSpirit(C,'chi_burma');ok('滇緬公路通了:可以借',aidFacWhy(N,C)===''&&!pane().disabled,aidFacWhy(N,C));const r=aidLend(N,C,99,3);ok('不超過路線上限',r.ok&&r.n<=6,r);
  window.__autoYes=false;UI.evq=[];UI.evOpen=false;document.getElementById('modal').hidden=true;let n=0;showEvent(null,'測試','x',[['教學',()=>{n=1}],['直接開始',()=>{n=2},'esc']]);await w();esc();await w();ok('Esc 等於直接開始',n===2&&document.getElementById('modal').hidden,n);
  n=0;showEvent(null,'要選的','x',[['甲',()=>{n=1}],['乙',()=>{n=2}]]);await w();esc();await w();ok('要做選擇的視窗,Esc 不會關',n===0&&!document.getElementById('modal').hidden);
  return o.join('\n')});console.log(R+'\n'+JSON.stringify((p._errs||[]).slice(0,2)));await b.close()})()
