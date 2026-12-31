// 結局畫面、亡國後的按鈕(SAVES = 放 a.json、b.json、c.json 的資料夾:投降前一天、時間卡住、1944/1/1)
require('./lib')(async(G,ev,w,ok,wait)=>{const d=w.document,$=s=>d.querySelector(s),$$=s=>[...d.querySelectorAll(s)];const click=el=>el.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
 const modal=()=>{const m=$('#modal');return m.hidden?'':m.textContent};const opt=t=>$$('#modal .btns button').find(b=>b.textContent===t);const play=()=>click($('#spd [data-s="2"]'));
 const flush=()=>{let n=0;while(!$('#modal').hidden&&!/遊戲結束|政府垮台/.test(modal())&&n++<20){const b=$('#modal .btns button');if(!b)break;click(b)}};
 const cyc=name=>{ok(/遊戲結束/.test(modal())&&!!opt('繼續玩'),name+':有「繼續玩」');
  for(const b of['看結算','翻閱回憶錄','挑一封信當封底']){const x=opt(b);if(!x){console.log('    (沒有',b+')');continue}click(x);ok(!/遊戲結束/.test(modal()),'  打開'+b);click($('#modal [data-close]'));ok(/遊戲結束/.test(modal())&&!!opt('繼續玩'),'  關掉'+b+'後回到結局畫面')}
  const cv=opt('挑一封信當封底');if(cv){click(cv);click($('#modal [data-cov]'));ok(!!$('#memcov'),'  挑好封底');click($('#modal [data-close]'));ok(!!opt('繼續玩'),'  看完封底回到結局畫面')}
  click(opt('關閉'));ok(!modal(),'  關閉後留在地圖');play();ok(!!opt('繼續玩'),'  按播放叫得回來')};
 w.Element.prototype.scrollTo=()=>{};ev('autosave=()=>{}');/* jsdom 沒有這兩樣 */
 const raw=(a,k)=>{const b=d.createElement('button');b.dataset.act=a;b.dataset.k=k||'inf';$('#pane').appendChild(b);click(b);return b};

 console.log('1 投降前一天',G.load('a.json'));ev('S.speed=0;step()');await wait(20);flush();console.log('    ',modal().slice(0,420));cyc('投降當天');
 click(opt('關閉'));w.__s2=ev('serialize()');ev('applySaveText(__s2);UI_.evq=[];UI_.evOpen=false;0');ok(ev('S.over')===true,'  存檔再讀檔,仍是結束');play();ok(!!opt('繼續玩'),'  讀檔後按播放叫得回來');
 click(opt('繼續玩'));ok(ev('!S.over&&S.cont===1'),'  按了繼續玩');play();ok(ev('S.speed')===2,'  時間會走');const d0=ev('S.day');ev('step();step()');ok(ev('S.day')===d0+2&&!ev('S.over'),'  走了兩天沒有再結束');

 console.log('2 卡住的舊存檔',G.load('b.json'),ev('JSON.stringify([S.over,S.ov,N_(S.player).alive])'));play();cyc('舊存檔');click(opt('繼續玩'));play();ok(ev('S.speed')===2,'  時間會走');ev('S.speed=0');

 console.log('3 亡國後的按鈕',G.load('c.json'));ok(ev('N_("CZE").just')===null,'讀檔時清掉做不完的藉口');
 for(const t of['overview','prod','build','res','army','air','navy','dip']){ev(`UI_.dipSel='GER';UI_.tab='${t}';renderPane(true)`);const L=$$('#pane button[data-act],#pane input,#pane select,#pane textarea'),on=L.filter(b=>!b.disabled),nm=X=>[...new Set(X.map(b=>b.dataset.act||b.id||Object.keys(b.dataset)[0]||b.type))].join(' ')||'無';
  console.log(`  ${t}: 可按 ${nm(on)};鎖住 ${nm(L.filter(b=>b.disabled))}`);ok(!!$('#pane .gonebar'),t+' 有說明')}
 console.log('    ',$('#pane .gonebar').textContent);
 const x=$$('#pane button[data-act="justify"]')[0];ok(x&&x.disabled&&/不能再下命令/.test(x.title),'製造戰爭藉口鎖住:'+(x&&x.title));const h0=ev('JSON.stringify([N_("CZE"),S.fac])');
 for(const a of['justify','war','join','leave','mkfac','guar','research','hire','dec','train','build','addline','focusx','spyrec','imp','occpol','tradeauto','autodeft','peace','aideq','bw','vol','invite','retland']){raw(a);const y=$('[data-yn="0"]');if(y){ok(false,a+' 跳出確認');click(y)}}
 ok(ev('JSON.stringify([N_("CZE"),S.fac])')===h0,'硬按 24 種命令,國家資料都沒有變');await wait(20);console.log('     提示:',$('#toasts').textContent.slice(0,120));
 raw('focus');ok(!!$('#modal .gonebar'),'國策樹有說明');const f0=ev('JSON.stringify(N_("CZE").focus)');for(const b of $$('#modal [data-f]'))click(b);ok(ev('JSON.stringify(N_("CZE").focus)')===f0&&!$('[data-yn]'),'國策點了不會開始');click($('#modal [data-close]'));
 raw('tree');const r0=ev('JSON.stringify(N_("CZE").res)');for(const b of $$('#modal [data-t]'))click(b);ok(!!$('#modal .gonebar')&&ev('JSON.stringify(N_("CZE").res)')===r0,'科技樹點了不會開始');click($('#modal [data-close]'));

 console.log('4 還活著的國家不受影響');ev('S.player="ENG";UI_.tab="dip";UI_.dipSel="SWI";renderPane(true)');ok(!$('#pane .gonebar'),'沒有說明列');const j=$$('#pane button[data-act="justify"]');ok(j.length&&j.every(b=>!b.disabled),'藉口按鈕照常');
});
