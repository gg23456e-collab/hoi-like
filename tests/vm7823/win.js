// jsdom:真的按按鈕(看不出版面)。JD=<裝了 jsdom 的資料夾裡的 open.js> SAVE=<芬蘭 1939/11 存檔> node win.js;玩家改成但澤
const open=require(process.env.JD||'/tmp/jt/open.js').open,fs=require('fs');const G=open(process.env.APP||require('path').join(__dirname,'../../app'),7),{w,ev}=G;
setTimeout(async()=>{try{const o=JSON.parse(fs.readFileSync(process.env.SAVE,'utf8'));w.__sv=JSON.stringify(o.data||o);const $$=s=>[...w.document.querySelectorAll(s)],m=w.document.querySelector('#modal');let ok=0,no=0;const T=(n,c)=>{c?ok++:no++;console.log(c?'✓':'✗',n)},wait=()=>new Promise(r=>setTimeout(r,20));
const btn=t=>$$('#modal button').find(b=>b.textContent.trim().startsWith(t)),txt=()=>m.textContent;
const start=()=>{ev(`applySaveText(__sv);UI.started=true;UI.evq=[];UI.evOpen=false;S.player='DAN';N_('FIN').ai=true;N_('DAN').ai=false;S.speed=3;S.dz={g:S.day-40};1`);ev('dzDay()')};
start();T('視窗開了',/德國來要但澤/.test(txt())&&!m.hidden);T('寫了後果',/接受併入:.*這一局到這裡結束/.test(txt())&&/拒絕:德國立刻向我國宣戰/.test(txt()));T('不能存檔(要做選擇)',!m.querySelector('[data-evsave]'));
{const a=w.document.activeElement;T('按 Enter 不會直接接受',!(a&&a.dataset&&a.dataset.i!=null))}
btn('接受併入').click();await wait();let d=$$('[role=dialog]').pop();T('再確認一次',/確定要接受嗎/.test(d.textContent));d.querySelector('[data-yn="0"]').click();await wait();T('再想想:還在選',ev('S.dz.ask')===true&&ev("alive('DAN')")&&/德國來要但澤/.test(txt()));
/* 後面排著一則通知:信不能被蓋掉 */ev(`showEvent(null,'排隊的通知','測試',[['了解',()=>{}]])`);
btn('接受併入').click();await wait();$$('[role=dialog]').pop().querySelector('[data-yn="1"]').click();await wait();T('併入了',!ev("alive('DAN')")&&ev('S.over')===true);
T('先看到排隊的通知',/排隊的通知/.test(txt()));btn('了解').click();T('再看到麵包店的信',/今天麵包照常出爐/.test(txt())&&!m.hidden);console.log('   信:',txt().replace(/\s+/g,' ').slice(0,160));
btn('收下').click();T('最後是結局',/但澤併入德國/.test(txt())&&!m.hidden);console.log('   結局:',txt().replace(/\s+/g,' '));
T('可以挑一封信當封底',!!btn('挑一封信'));btn('關閉').click();w.document.querySelector('#spd [data-s="3"]').click();T('按播放回到結局',/但澤併入德國/.test(txt())&&!m.hidden);btn('繼續玩').click();T('可以接著看',!ev('S.over'));ev('for(let i=0;i<3;i++)step()');T('不會再來要',ev('S.dz.end')==='yes'&&(m.hidden||!/德國來要但澤/.test(txt())));
start();w.__s2=ev('JSON.stringify(S)');btn('拒絕').click();T('拒絕:開戰、加入同盟國',ev("atWar('GER','DAN')")&&ev("N_('DAN').fac")==='AL');ev('UI.evq=[];UI.evOpen=false;UI.pauseList=null;S.ltr&&(S.ltr.last=0);S.day+=5;S.prov[N_("DAN").capital].fort=3;UI.ap.mail=true;dzDay()');T('拒絕 5 天後:麵包店的信',/麵包店今天多烤了一爐/.test(txt())&&!m.hidden);console.log('   信:',txt().replace(/\s+/g,' ').slice(0,140));ev('S.day+=3;UI.evq=[];UI.evOpen=false;dzDay()');T('只寄一次',ev('mailBox().filter(q=>/多烤了一爐/.test(q.x)).length')===1);ev('UI.evq=[];UI.evOpen=false;applySaveText(__s2);dzDay()');T('回答前的存檔讀回來會重開',/德國來要但澤/.test(txt())&&!m.hidden);
console.log(ok,'過',no,'失敗',G.errs.slice(0,3))}catch(e){console.log('ERR',e.stack)}process.exit()},2500);
