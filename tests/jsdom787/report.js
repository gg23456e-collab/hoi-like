// 冒煙測試:戰報國名、和會私下談、求援開頭、封底存檔(APP=... node smoke.js 存檔)
const fs=require('fs');const U=require('./open');const E=[];process.on('unhandledRejection',e=>E.push('UR '+(e&&e.stack)));
const G=U.open(process.env.APP||__dirname+'/../../app');const {w,ev}=G,$=s=>w.document.querySelector(s),click=el=>el.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
const ok=(n,c,x)=>console.log((c?'過 ':'錯 ')+n+(x===undefined?'':' '+JSON.stringify(x)));
setTimeout(()=>{try{
 ok('開得起來',ev('typeof NL!=="undefined"&&NL>1000'));
 const load=f=>{w.__sv=JSON.stringify(JSON.parse(fs.readFileSync(f,'utf8')).data);ok('讀檔',ev('applySaveText(__sv)&&(UI.started=true)'),ev('S.player+" "+dstr(S.day)'))};
 load(process.argv[2]);
 // 1 戰報
 ev('showReport()');const leg=[...w.document.querySelectorAll('#rep .row span')].map(x=>x.textContent.trim()).filter(x=>/^德國/.test(x));ok('圖例',leg.some(x=>/德國\(1943\/10 起:德國親英政府\)/.test(x)),leg.slice(0,2));
 const end=[...w.document.querySelectorAll('#repsvg text')].map(x=>x.textContent);ok('線尾標本名',end.includes('德國')&&!end.some(x=>/政府/.test(x)),end.slice(-8));
 const tip=x=>{$('#repsvg').getBoundingClientRect=()=>({left:0,width:1080,top:0,height:300});$('#rephit').onmousemove({clientX:x});return $('#reptip').textContent};const a=tip(100),b=tip(1008);ok('提示框照日期',!/親英政府/.test(a)&&/德國親英政府/.test(b),[a.slice(0,40),b]);
 ok('現況表仍用現在的名字',/德國親英政府/.test($('#rep table').textContent));
 // 封底
 ev('showMail(1,1)');const card=[...w.document.querySelectorAll('[data-cov]')].find(x=>/教室的椅子/.test(x.closest('div[style*="flow-root"]').textContent));click(card);ok('選封底後顯示',/教室的椅子/.test(($('#memcov')||{}).textContent||''));
 w.__s2=ev('serialize()');ok('存檔裡有封底記號',/"cov":1/.test(w.__s2));ev('applySaveText(__s2)');ok('讀回來還是同一封',/教室的椅子/.test(ev('(mailBox().find(q=>q.cov)||{}).x||""')));
 ev('UI.memY=null;showMemoir(0)');const cb=$('[data-my="cov"]');ok('讀檔後回憶錄有封底',!!cb);
 console.log('errs',JSON.stringify([...G.errs,...E].slice(0,4)))}catch(e){console.log('ERR',e.stack)}process.exit()},4000);
