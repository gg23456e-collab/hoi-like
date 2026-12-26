// 0.55.1 小修正(H=… APP=… node tests/fix551.js)
const {open}=require(process.env.H||'./sim/h.js');(async()=>{const{b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message));
const R=await p.evaluate(async()=>{const R=[],ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x===undefined?0:x));const {UI,showSaves}=window.__ui,$=id=>document.getElementById(id),wait=ms=>new Promise(r=>setTimeout(r,ms));
 window.__ui.startGame('ENG');await wait(300);while(UI.evOpen){const x=$('modal').querySelector('[data-i]');if(!x)break;x.click()}
 const m=$('modal'),noop=()=>{};
 {UI.evq=[];showEvent('CZE','捷克來信','郵局今天開門了。',[['收下',()=>{}]]);const r=$('saveb').getBoundingClientRect(),top=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);ok('重現:視窗蓋住上方的存檔按鈕',top!==$('saveb'),top&&(top.id||top.className));
  const s=m.querySelector('[data-evsave]');ok('來信視窗有存檔按鈕',!!s);s.click();await wait(300);ok('打開存檔視窗',!!m.querySelector('[data-sv]'));m.querySelector('[data-sv]').click();await wait(600);ok('存檔成功',/ENG|英國/.test(m.querySelector('#rep')?m.querySelector('#rep').innerText:'')&&!!m.querySelector('[data-ld]'));
  m.querySelector('[data-close]').click();await wait(50);ok('關掉後回到那封信',/郵局今天開門了/.test(m.innerText)&&UI.evOpen&&!m.hidden);m.querySelector('[data-i]').click();ok('收下後視窗關閉',m.hidden&&!UI.evOpen)}
 {showEvent(null,'選擇','要不要?',[['要',()=>{}],['不要',()=>{}]]);ok('要選擇的視窗沒有存檔按鈕',!m.querySelector('[data-evsave]'));m.querySelector('[data-i]').click();
  showEvent(null,'通知','甲',[['了解',()=>{}]]);showEvent(null,'選擇','乙',[['要',()=>{}],['不要',()=>{}]]);m.querySelector('[data-evsave]').click();await wait(200);ok('後面排著要選擇的:不能存',!m.querySelector('[data-sv]')&&/甲/.test(m.innerText));while(UI.evOpen)m.querySelector('[data-i]').click()}
 {showEvent(null,'通知','甲',[['了解',()=>{}]]);m.querySelector('[data-evsave]').click();await wait(300);window.__autoYes=true;m.querySelector('[data-ld]').click();await wait(800);ok('從這裡載入:舊視窗不帶過來',m.hidden&&!UI.evOpen&&UI.evq.length===0&&!UI.evBack);window.__autoYes=false}
 {showSaves();await wait(300);m.querySelector('[data-close]').click();ok('平常的存檔視窗照舊',m.hidden&&!UI.evOpen)}
 /* 戰爭藉口 */
 {const E=N_('ENG'),I=N_('ITA');E.justDone={tgt:'ITA',until:S.day+300};E.just={tgt:'ITA',days:9};N_('FRA').justDone={tgt:'JAP',until:S.day+300};declareWar('ITA','ENG');ok('對方先宣戰:戰爭藉口清掉',atWar('ENG','ITA')&&!E.justDone&&!E.just);ok('對別國的不動',N_('FRA').justDone&&N_('FRA').justDone.tgt==='JAP')}
 /* 協助殲滅 */
 {computeSupply();rebuildIndex();S.units=S.units.filter(u=>!['ITA','ENG','FRA'].includes(u.tag));if(!atWar('FRA','ITA'))declareWar('FRA','ITA');S.units=S.units.filter(u=>!['ITA','ENG','FRA'].includes(u.tag));const i=[...Array(NL).keys()].find(i=>S.prov[i].c==='SPA'&&!P[i].s.length&&NB[i].length>=3&&NB[i].every(q=>q<NL&&S.prov[q].c==='SPA'&&!P[q].s.length));S.prov[i].c='ITA';for(const q of NB[i])S.prov[q].c='FRA';const u=addUnit('ITA','inf',i,1,1);addUnit('FRA','inf',NB[i][0],1,1);addUnit('ENG','inf',NB[i][1],1,1);rebuildIndex();S.sup=S.sup||{};const k0=N_('FRA').stat.killDiv;let n=0;while(S.units.includes(u)&&n++<30)retreat(u,'FRA');ok('最後一擊算法國,在旁邊圍的英國算協助',!S.units.includes(u)&&N_('FRA').stat.killDiv===k0+1&&N_('ENG').stat.asKill===1&&!N_('FRA').stat.asKill,[N_('FRA').stat.killDiv,N_('ENG').stat.asKill]);
  document.getElementById('reportb').click();await wait(100);ok('戰報寫出協助殲滅',/協助殲滅\s*1/.test(m.innerText));const c=m.querySelector('[data-close]');if(c)c.click()}
 return R});
for(const x of R)console.log(x);const bad=R.filter(x=>x.startsWith('錯')).length;if(bad||er.length)console.log('錯誤',JSON.stringify(er),'失敗',bad);await b.close();process.exit(bad||er.length?1:0)})().catch(e=>{console.log('ERR',e.message);process.exit(1)})
