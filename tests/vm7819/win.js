// jsdom:真的按按鈕(看不出版面)。SAVE=芬蘭 1939/11 存檔
const open=require(process.env.JD||'/tmp/jd/open.js').open;const fs=require('fs');const G=open(process.env.APP||require('path').join(__dirname,'../../app'),7);const{w,ev}=G;
const wait=()=>new Promise(r=>setTimeout(r,20));
setTimeout(async()=>{try{const o=JSON.parse(fs.readFileSync(process.env.SAVE,'utf8'));w.__sv=JSON.stringify(o.data||o);const $=s=>w.document.querySelector(s),$$=s=>[...w.document.querySelectorAll(s)];let ok=0,no=0;const T=(n,c)=>{c?ok++:no++;console.log(c?'✓':'✗',n)};
const start=()=>{ev(`applySaveText(__sv);UI.started=true;S.speed=3;S.day=dayOf(1939,10,12);delete S.evReq.winter;N_('FIN').vcd=S.day;1`);ev('step()')};
start();const m=$('#modal');T('視窗開了',/莫斯科的邀請/.test(m.textContent)&&!m.hidden);T('不能存檔(要做選擇)',!m.querySelector('[data-evsave]'));
T('有地圖',!!m.querySelector('canvas.pncv'));T('預設勾蘇聯要的',$$('#modal [data-ftc]').filter(c=>c.checked).length===4);T('簽字可按',!m.querySelector('[data-i="0"]').disabled);
{const a=w.document.activeElement;T('按 Enter 不會直接簽',!(a&&a.dataset&&a.dataset.i!=null))}
const box=n=>$$('#modal label').find(l=>l.textContent.trim().startsWith(n)).querySelector('input');const tick=(n,v)=>{const c=box(n);c.checked=v;c.dispatchEvent(new w.Event('change',{bubbles:true}))};
tick('貝柴摩',false);T('取消貝柴摩:不會簽',m.querySelector('[data-i="0"]').disabled&&/還差/.test(m.textContent));console.log('  ',m.querySelector('[data-z="r"]').textContent.slice(-60));
tick('貝柴摩',true);T('改回:會簽',!m.querySelector('[data-i="0"]').disabled);m.querySelector('[data-pnv="0"]').click();
m.querySelector('[data-i="0"]').click();await wait();let dg=$$('[role=dialog]').pop();T('確認視窗寫條約內容',/我國讓出:凱基薩爾米、貝柴摩/.test(dg.textContent));T('確認按鈕是簽字',/簽字/.test(dg.querySelector('[data-yn="1"]').textContent));
dg.querySelector('[data-yn="0"]').click();await wait();T('再想想:還在談',ev('S.ft.ask')===true&&!m.hidden);
m.querySelector('[data-i="0"]').click();await wait();$$('[role=dialog]').pop().querySelector('[data-yn="1"]').click();await wait();T('簽成',ev('S.ft.end')==='deal'&&/簽字以後/.test(m.textContent));m.querySelector('[data-i="0"]').click();
start();T('同一局第二次載入也會開',/莫斯科的邀請/.test(m.textContent)&&!m.hidden);
w.__s2=ev('JSON.stringify(S)');$$('#modal [data-i]')[1].click();T('拖延',ev('S.ft.st')==='stall');ev('applySaveText(__s2);step()');T('談到一半的存檔:讀回來會重開視窗',/莫斯科的邀請/.test(m.textContent)&&!m.hidden);$$('#modal [data-i]').pop().click();T('不談了',ev('S.ft.end')==='no');
ev(`applySaveText(__sv);S.player='SOV';N_('FIN').ai=true;N_('SOV').ai=false;N_('SOV').vcd=S.day;S.day=dayOf(1939,10,12);delete S.evReq.winter;step()`);for(let i=0;i<8&&!/和芬蘭談國界/.test(m.textContent)&&!m.hidden;i++)$$('#modal [data-i]').pop().click();T('蘇聯視窗',/和芬蘭談國界/.test(m.textContent));T('沒勾不能簽',m.querySelector('[data-i="0"]').disabled);
console.log(ok,'過',no,'失敗',G.errs.slice(0,3))}catch(e){console.log('ERR',e.stack)}process.exit()},2500);
