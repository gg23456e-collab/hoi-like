// 戰報表格、海戰撤退按鈕、郵戳
require('./lib')(async(G,ev,w,ok,wait)=>{const d=w.document,$=s=>d.querySelector(s);console.log(G.load());
 console.log('1 戰報表格');ev('__ui.showReport()');const row=[...d.querySelectorAll('#rep table.rep tbody tr')].map(r=>r.children[0].textContent.trim());console.log('   ',row.join(' / '));
 ok(row.some(x=>/俄羅斯親德政府.*原本是蘇聯,1943\/9 投降/.test(x)),'蘇聯那一列寫出原本的國名');ok(row.some(x=>x==='英國'),'沒改名的國家不變');ok(/包含改名以前/.test($('#rep').textContent),'表格下面有說明');
 ev('document.getElementById("modal").hidden=true;UI_.evOpen=false');
 console.log('2 海戰撤退');
 const z=ev(`(()=>{for(let z=NL;z<NL+400;z++){try{if(SEA(z)&&SEA(z).name==='安達曼海')return z}catch(e){}}return -1})()`);
 const prep=`S.fleets=S.fleets.filter(f=>f.z!==${z});for(const f of S.fleets)f.path=[];{const mk=(t,s)=>{const f=JSON.parse(JSON.stringify(S.fleets.find(x=>x.tag===t)));f.id=S.nid++;f.z=${z};f.path=[];f.prog=0;delete f.join;delete f.jw;delete f._lost;for(const k of SHIP_KEYS){f.ships[k]=s[k]||0;f.dmg[k]=0}S.fleets.push(f);return f};window.__f=mk('ENG',{dd:9,cl:6,bb:2,cv:1});mk('JAP',{dd:94,cl:36,bb:10,cv:6})}S.navB={};S.navP={};UI_.pauseList=null;UI_.pauseWhy=null`;
 const day=()=>ev(`__ui.setSpeed(1);window.step();__ui.setSpeed(0)`);
 const left=()=>ev(`(()=>{const f=S.fleets.find(x=>x.id===__f.id);return f?SHIP_KEYS.reduce((a,k)=>a+f.ships[k],0)+' '+SEA(f.z).name:'全滅'})()`);
 G.load();ev(prep);let i=0;ev('UI_.ap.navb=true');day();console.log('    沒撤:');const pb=()=>$('#pausebadge').textContent;console.log('   ',pb().slice(0,120));
 const o=[left()];for(i=0;i<8;i++){day();o.push(left())}console.log('   ',o.join(' → '));
 G.load();ev(prep);day();const b=$('#pausebadge [data-nvp]');ok(!!b,'暫停列有「撤退」按鈕:'+(b&&b.title));
 if(b){b.click();await wait(20);const c=[...d.querySelectorAll('[data-yn="1"]')].pop();const box=c&&c.closest('[role=dialog]');console.log('   ',box&&box.textContent);ok(c&&c.textContent==='撤退','按了先確認');c.click();await wait(50);
  ok(ev('__f.path.length||S.fleets.find(x=>x.id===__f.id).path.length')>0,'艦隊有航線了');ok(!$('#pausebadge [data-nvp]'),'下令以後按鈕消失');
  const p=[left()];for(i=0;i<8;i++){day();p.push(left())}console.log('    有撤:',p.join(' → '));ok(!/全滅/.test(p.pop()),'艦隊活下來')}
 console.log('  視窗開著時');G.load();ev(prep);ev(`UI_.evOpen=true;document.getElementById('modal').hidden=false;UI_.evq=[]`);ev('S.speed=1;window.step()');const q=ev(`JSON.stringify(UI_.evq.map(x=>[x.title,x.opts.map(o=>o[0])]))`);console.log('   ',q);ok(/撤退到/.test(q),'排進視窗的海戰通知也有撤退');
 ev(`UI_.evq=UI_.evq.filter(x=>x.opts.length===2&&/撤退到/.test(x.opts[1][0]));UI_.evOpen=false;const q0=UI_.evq.shift();showEvent(q0.tag,q0.title,q0.text,q0.opts)`);const m=[...d.querySelectorAll('#modal [data-i]')].find(x=>/撤退到/.test(x.textContent));m.click();ok(ev('S.fleets.find(x=>x.id===__f.id).path.length')>0,'視窗裡的撤退也會下令');
 console.log('  我方較強時沒有按鈕');G.load();ev(prep);ev(`for(const f of S.fleets)if(f.tag==='JAP'&&f.z===${z}){for(const k of SHIP_KEYS)f.ships[k]=0;f.ships.dd=9}`);day();console.log('   ',pb().slice(0,80));ok(!$('#pausebadge [data-nvp]'),'沒有撤退按鈕');
 console.log('4 郵戳');G.load();
 const st=(own,x)=>ev(`(()=>{const N=N_('SOV');N.over=null;N.pup=null;N.fac=null;S.caps=S.caps.filter(c=>c.t!=='SOV');for(let i=0;i<NL;i++)if(P[i].tag==='SOV')S.prov[i].c=${own};mailAdd('SOV',nm('SOV')+'來信','測試','x');return mailBox().at(-1).c||'(只有日期)'})()`);
 ok(st(`'SOV'`)==='新西伯利亞','首都還在:'+st(`'SOV'`));const m2=st(`pname(i)==='新西伯利亞'?'GER':['古比雪夫','巴庫','鄂木斯克'].includes(pname(i))?'SOV':'GER'`);ok(m2!=='新西伯利亞'&&m2!=='(只有日期)','首都被德國佔走:改蓋 '+m2);ok(st(`'GER'`)==='(只有日期)','一座城都沒有:只蓋日期');
 G.load();const s=ev(`mailBox().filter(q=>q.t==='SOV').map(q=>/title="([^"]*)"/.exec(postHTML(q))[1]).join(' / ')`);console.log('   ',s);ok(!/親德/.test(s),'投降以前的信,郵票寫蘇聯');
})
