/* 0.49:空集團軍撤銷番號、操作說明分頁與搜尋、兩則少見的新聞 */
const {open}=require(process.env.H||'./sim/h.js');
(async()=>{const {b,p}=await open(692);await p.setViewportSize({width:1280,height:900});const R=await p.evaluate(()=>{const out=[],ok=(n,c,x)=>out.push((c?'PASS ':'FAIL ')+n+(x!=null?' | '+x:''));
  const ng=t=>{newGame(t,{exp:true});UI.started=true;document.getElementById('start').hidden=true;computeSupply();rebuildIndex();computeAir();window.ask=()=>Promise.resolve(0);window.showEvent=()=>{};return N_(t)};
  /* 空集團軍 */
  let N=ng('GER');organize(N);for(const X of N.armies){X.gen=null;X.mar=null}const us=S.units.filter(u=>u.tag==='GER'&&!u.sea).slice(0,6);
  const mk=(k,L)=>{const A=newArmy(N,L);if(k!=null)A.keep=k;A.gen=(freeGens(N,false)[0]||freeGens(N)[0]).id;return A};
  const A=mk(3,us.slice(0,1)),B=mk(true,us.slice(1,2)),G=mk(null,us.slice(2,3)),K=mk(2,us.slice(3,4)),L=mk(0,us.slice(4,6)),g=A.gen;G.gpool=true;
  organize(N);ok('有師的都在',[A,B,G,K,L].every(x=>N.armies.includes(x)));
  const kill=u=>{u.dead=true;S.units.splice(S.units.indexOf(u),1)};[0,1,2,4].forEach(i=>kill(us[i]));us[3].a0=K.id;us[3].army=null;us[3].gar=true;organize(N);
  ok('留守 3 的空集團軍撤銷',!N.armies.includes(A));ok('舊存檔 keep:true 的撤銷',!N.armies.includes(B));ok('守備池保留',N.armies.includes(G));ok('師在外駐守的保留',N.armies.includes(K));ok('還有師的保留',N.armies.includes(L));
  ok('將領回到名單',freeGens(N).some(x=>x.id===g)||N.armies.some(x=>x.gen===g));const l=S.log.filter(x=>/撤銷番號/.test(x.msg));ok('戰報寫明',l.length===2&&l.some(x=>x.msg.includes(S.gens[g].n)),l.map(x=>x.msg).join(' / '));
  /* 操作說明 */
  document.getElementById('helpb').click();const q=document.getElementById('helpq'),c=()=>document.getElementById('helpc');const n=document.querySelectorAll('[data-ht]').length;ok('主題數',n===helpTopics(true).length,n);
  let bad=0;for(let i=0;i<n;i++){document.querySelector(`[data-ht="${i}"]`).click();if(!c().querySelector('h3')||c().querySelectorAll('h3').length!==1||c().querySelector('h3').textContent!==document.querySelector('[data-ht][aria-selected=true]').textContent)bad++}ok('每個主題都打得開',!bad);
  const se=v=>{q.value=v;q.dispatchEvent(new Event('input'))};se('補給');ok('搜尋「補給」',c().querySelectorAll('mark').length>=4&&[...c().querySelectorAll('li')].every(x=>x.textContent.includes('補給')),c().querySelectorAll('mark').length);
  se('<b>');ok('找不到時有說明',/沒有找到/.test(c().textContent)&&!c().querySelector('b'));se('');document.querySelector('#help [data-close]').click();ok('可以關閉',document.getElementById('modal').hidden);
  /* 新聞 */
  const has=t=>S.log.some(x=>x.msg.startsWith(t));
  ng('CHI');spanishCivilWar();S.day=dayOf(1938,6,1);capitulate('NSP','SPA');ok('國民軍已消滅',!alive('NSP')&&alive('SPA')&&S.scwDone===false,[S.scwDone,alive('NSP')].join());
  eggDay();ok('時間沒到不出現',!has('馬德里電台'));S.day=dayOf(1939,4,1);eggDay();ok('4/1 出現',has('馬德里電台'));
  ng('CHI');spanishCivilWar();S.day=dayOf(1939,4,1);eggDay();ok('國民軍還在:不出現',!has('馬德里電台'));ng('CHI');S.day=dayOf(1939,4,1);eggDay();ok('沒打內戰:不出現',!has('馬德里電台'));
  const par=()=>{ng('CHI');S.day=dayOf(1939,9,3);declareWar('GER','FRA',{force:true})};par();S.day+=364;eggDay();ok('未滿一年不出現',!has('巴黎:'));S.day+=1;eggDay();eggDay();ok('滿一年出現一次',S.log.filter(x=>x.msg.startsWith('巴黎:')).length===1);
  par();const pp=eggP('巴黎');capture(pp,'GER');capture(pp,'FRA');S.day+=365;eggDay();ok('失守過:不出現',S.prov[pp].c==='FRA'&&!has('巴黎:'),S.prov[pp].c);
  return out});console.log(R.join('\n'));
  if(process.env.O){await p.evaluate(()=>{UI.evOpen=false;UI.helpT=2;document.getElementById('helpb').click()});await p.waitForTimeout(300);await p.screenshot({path:process.env.O+'/help2.png'});await p.fill('#helpq','補給');await p.waitForTimeout(100);await p.screenshot({path:process.env.O+'/help3.png'});await p.keyboard.press('Space')}
  console.log('errs',JSON.stringify(p._errs));await b.close()})();
