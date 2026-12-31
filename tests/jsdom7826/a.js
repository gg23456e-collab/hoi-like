// 真的按按鈕:NODE_PATH=<jsdom> SAVES=<放 chi.json(中華民國 1939/12/31)的資料夾> node tests/jsdom7826/a.js
require('../jsdom7817/lib')(async(G,ev,w,ok,wait)=>{const $=s=>w.document.querySelector(s),click=e=>e.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
 w.Element.prototype.scrollTo=()=>{};w.Element.prototype.scrollIntoView=()=>{};ev('autosave=()=>{}');G.load('chi.json');ev("N_('CHI').pp=200;1");click($('[data-tab="prod"]'));let h=$('#pane').textContent;ok(/通商破壞讓產量和進口資源少 21%/.test(h)&&/聲納與反潛/.test(h),'生產頁寫出辦法');
 click($('[data-act="raidgo"][data-k="res"]'));ok($('#pane [data-act="research"][data-k="asw1"]'),'按「到研究」看得到聲納與反潛');
 ev("removeSpirit(N_('CHI'),'d8_convoy','');N_('CHI').decCd.d8_convoy=0;N_('CHI')._m=null;computeRaid();1");click($('[data-tab="prod"]'));click($('[data-act="raidgo"][data-k="dec"]'));ok($('#pane [data-act="dec"][data-k="d8_convoy"]:not([disabled])'),'按「到決議」看得到護航動員,可以按');
 const b=$('#pane [data-act="dec"][data-k="chi_invite"]');ok(b,'有「邀請加入」');const t=ev("UI_.decSel=UI_.decSel||{};UI_.decSel.chi_invite='XSM'");const s=$('[data-decsel="chi_invite"]');if(s){s.value='XSM';s.dispatchEvent(new w.Event('change',{bubbles:true}))}const c=$('#pane [data-act="dec"][data-k="chi_invite"][data-t="XSM"]');click(c);await wait(50);const y=w.document.querySelector('[data-yes],[data-pk="0"]');if(y)click(y);await wait(50);
 console.log($('#modal').textContent.slice(0,400));ok(!$('#modal').hidden&&/馬交給你們/.test($('#modal').textContent)&&!ev("alive('XSM')"),'真的邀請三馬:視窗寫出回話和結果');
 click($('#modal [data-i="0"]'));ok($('#modal').hidden||!/馬交給你們/.test($('#modal').textContent),'關得掉');
 ev(`UI_.prov=P.findIndex((p,k)=>k<NL&&pname(k)==='溫州');renderPinfo();1`);ok(/敵方補給正常,從海路來\(東海、台灣海峽\)/.test($('#pinfo').textContent),'省份面板:溫州');
});
