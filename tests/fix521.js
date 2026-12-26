// 0.52.1 的 8 項修正(H=… APP=… [SV=英國存檔] [OUT=圖] node tests/fix521.js)
const {open}=require(process.env.H);const fs=require('fs');(async()=>{const {b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message));
const r=await p.evaluate(()=>{const R=[];const ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x===undefined?0:x));window.ask=()=>{};
 const start=me=>{newGame(me,{exp:true});UI.started=true;UI.evq=[];UI.evOpen=false;UI.pauseList=null;rebuildIndex();refreshAll();computeSupply();computeAir()};const modal=document.getElementById('modal');
 const clr=()=>{UI.evq=[];UI.evOpen=false;modal.hidden=true};
 /* 1 軍隊上限 */
 start('SWI');{const N=N_('POL');N.mp=1e5;for(const k in N.stock)N.stock[k]=1e6;const u0=S.units.filter(u=>u.tag==='POL');S.units=S.units.filter(u=>u.tag!=='POL'||u0.indexOf(u)<8);rebuildIndex();N.train=[];N.armyCap={n:10,until:S.day+999};
  for(let i=0;i<9;i++){for(const t of N.train)t.paid=true;aiTrain(N)}const n=S.units.filter(u=>u.tag==='POL').length;ok('上限算進訓練中的師',n===8&&N.train.length===2,[n,N.train.length])}
 /* 2 號外分場、4 信箱 */
 start('ENG');{window._sh=[];const es=window.epiShow;window.epiShow=x=>_sh.push(x);for(const N of Object.values(S.nations))N.war=[];S.warStart={};S.epi=null;S.caps=[];epiScan();const W=(a,c)=>{N_(a).war.push(c);N_(c).war.push(a)},F=(a,c)=>{N_(a).war=N_(a).war.filter(x=>x!==c);N_(c).war=N_(c).war.filter(x=>x!==a)},D=n=>{for(let i=0;i<n;i++){S.day++;epiScan()}};
  W('SOV','JAP');W('ENG','GER');D(301);F('ENG','GER');D(400);W('ENG','ITA');D(201);F('ENG','ITA');F('SOV','JAP');D(1);const x=_sh[0];ok('號外:兩場戰爭,和平不算',x&&/兩場戰爭,共 500 個日夜/.test(x.s),x&&x.s);
  _sh.length=0;W('ENG','GER');D(401);F('ENG','GER');D(1);ok('號外:一場照舊',_sh[0]&&/起,400 個日夜/.test(_sh[0].s),_sh[0]&&_sh[0].s);
  clr();S.day=S.epi.q[0].d;const n=mailBox().length;epiMail();ok('復員的信進信箱',mailBox().length===n+1&&/來信$/.test(mailBox()[n].h),mailBox()[n]);
  S.mail.pop();S.epi.mb=0;epiScan();ok('舊存檔補回信',mailBox().some(m=>/路燈|來信/.test(m.h+m.x)),mailBox().length);const n2=mailBox().length;S.epi.mb=0;epiScan();ok('不重複補',mailBox().length===n2,n2);window.epiShow=es;
  /* 5 回到號外 */clr();const P0=S.epi.P[0];window.epiShow(P0,true);const btn=t=>[...modal.querySelectorAll('button')].find(b=>b.textContent.includes(t));
  btn('翻閱回憶錄').click();const m1=!!document.getElementById('memo');btn('關閉').click();const b1=/號 外/.test(modal.textContent)&&!modal.hidden;btn('看結算').click();const m2=!!document.getElementById('rep');btn('關閉').click();const b2=/號 外/.test(modal.textContent)&&!modal.hidden;btn('繼續').click();ok('回憶錄與結算關掉後回到號外',m1&&b1&&m2&&b2&&modal.hidden,[m1,b1,m2,b2,modal.hidden]);
  window.showGameOver('測試');btn('翻閱回憶錄').click();const m3=!!document.getElementById('memo');btn('關閉').click();ok('平常打開的回憶錄照舊關掉',m3&&modal.hidden)}
 /* 3 繼續作戰的盟友 */
 start('ENG');{declareWar('GER','ENG');const f=N_('ENG').fac;const al=S.fac[f].m.find(x=>x!=='ENG'&&alive(x)&&N_(x).major)||'FRA';if(!allied('ENG',al)){S.fac[f].m.push(al);N_(al).fac=f}if(!atWar(al,'GER')){N_(al).war.push('GER');N_('GER').war.push(al)}
  const st=pnStay('ENG','GER');const h=pnGainHTML('ENG','GER',pnBlocks('ENG','GER'),'restore',{});ok('寫出繼續作戰的盟友',st.some(x=>x[0]===al)&&h.includes('繼續作戰的盟友')&&h.includes(nm(al)),pnStayT(st));ok('一起停戰不省略',!/等 \d+ 國/.test(h.split('一起停戰')[1]||''))}
 /* 6 換邊歸零 */
 start('SWI');{const I=N_('ITA');for(const N of Object.values(S.nations))N.war=[];const w=(a,c)=>{N_(a).war.push(c);N_(c).war.push(a);S.warStart[[a,c].sort().join('-')]=S.day},f=(a,c)=>{N_(a).war=N_(a).war.filter(x=>x!==c);N_(c).war=N_(c).war.filter(x=>x!==a)};step();w('ITA','ETH'in S.nations&&alive('ETH')?'ETH':'YUG');const e0=I.war[0];step();I.stat.lostDiv+=12;step();const a=surrenderInfo(I).dead;w('ITA','GRE');step();const a2=surrenderInfo(I).dead;f('ITA',e0);f('ITA','GRE');w('ITA','HUN');step();const c=surrenderInfo(I).dead;ok('敵人全部換掉才歸零',a>=12&&a2>=12&&c===0,[a,a2,c])}
 /* 7 海戰紀錄 */
 ok('海戰參戰國縮短',/等 4 國/.test(nvSide(['ENG','FRA','NOR','HOL']))&&!/等/.test(nvSide(['ENG','FRA'])));
 return R});console.log(r.join('\n'));
if(process.env.SV){const j=fs.readFileSync(process.env.SV,'utf8');console.log(await p.evaluate(j=>{const d=JSON.parse(j);applySaveText(JSON.stringify(d.data&&d.kind?d.data:d));UI.started=true;const n=mailBox().length;epiScan();return '存檔信箱 '+n+' → '+mailBox().length+' '+mailBox().slice(-3).map(m=>m.h).join('、')},j))}
if(er.length)console.log('ERR',er);await b.close()})().catch(e=>{console.log('ERR',e.message.slice(0,600));process.exit(1)});
