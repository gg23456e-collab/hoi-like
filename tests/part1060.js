// 0.106.0:推薦入盟(H=… APP=… node tests/part1060.js)
const {open}=require(process.env.H||'./sim/h.js');(async()=>{const{b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load/.test(m.text()))er.push(m.text())});
console.log(await p.evaluate(async()=>{const R=[],ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x===undefined?0:x));window.showEvent=()=>{};window.autoPauseHit=()=>{};const A=[];let pick=0;window.ask=function(t,ti,tx,o,d){A.push([t,ti,tx]);try{(o[t===S.player?pick:d||0]||o[0])[1]()}catch(e){}};
 const base=()=>{newGame('FRA',{exp:true});UI.started=true;UI.evq=[];const k=N_('ENG').fac;if(N_('FRA').fac!==k)joinFaction('FRA',k,true);N_('FRA').pp=100;N_('ENG').pp=200;rebuildIndex();refreshAll();return k};
 let fk=base(),F=N_('FRA');ok('沒有共同敵人:英國不答應,寫原因',recWhy(F,'GRE')!=='',recWhy(F,'GRE'));
 const w0=(a,b)=>{N_(a).war.push(b);N_(b).war.push(a)};w0('FRA','ITA');w0('GRE','ITA');ok('法國和希臘有共同敵人(英國沒有):可以',!recWhy(F,'GRE')&&!atWar('ENG','ITA'),recWhy(F,'GRE'));
 N_('ENG').pp=5;ok('盟主付不起:寫原因',recWhy(F,'GRE').includes('政治點數不夠'),recWhy(F,'GRE'));N_('ENG').pp=200;F.pp=5;ok('自己付不起',recWhy(F,'GRE').includes('政治點數不足'));F.pp=100;
 UI.dipSel='GRE';const h=recHTML(F,N_('GRE'));ok('按鈕',h.includes('data-act="recm"')&&h.includes('英國會答應')&&!/undefined|NaN/.test(h+recAskTxt(F,'GRE')),recAskTxt(F,'GRE'));
 const e0=N_('ENG').pp;ok('推薦成功',recDo(F,'GRE')&&N_('GRE').fac===fk&&F.pp===90&&N_('ENG').pp===e0-25,[F.pp,N_('ENG').pp]);ok('希臘加入後英國沒有被拉進去打義大利',!atWar('ENG','ITA'));leaveFaction('GRE');ok('半年內不能再推薦',recWhy(F,'GRE').includes('180 天內推薦過'),recWhy(F,'GRE'));
 ok('盟主沒有推薦按鈕',recHTML(N_('ENG'),N_('GRE'))==='');
 // 盟主是玩家
 fk=base();S.player='ENG';N_('ENG').ai=false;N_('FRA').ai=true;w0('FRA','ITA');w0('GRE','ITA');pick=1;A.length=0;recAI(N_('FRA'));const a=A.find(x=>x[0]==='ENG');ok('電腦法國推薦:跳視窗給英國玩家',!!a&&a[1].includes('推薦希臘')&&!/undefined|NaN/.test(a[2]),a);ok('不邀請:沒有加入、不花英國點數',!N_('GRE').fac&&N_('ENG').pp===200);
 A.length=0;S.day+=30;N_('FRA').rec={};recAI(N_('FRA'));ok('60 天內不再跳',!A.length);S.day+=40;pick=0;recAI(N_('FRA'));ok('邀請:加入',N_('GRE').fac===fk,N_('ENG').pp);
 fk=base();S.player='BRA';N_('FRA').ai=true;w0('FRA','ITA');w0('GRE','ITA');window.CAPT='norec';for(let i=0;i<11;i++){S.day++;recDay()}ok('開關有效',!N_('GRE').fac);window.CAPT=undefined;for(let i=0;i<11;i++){S.day++;recDay()}ok('電腦成員推薦、電腦盟主答應',N_('GRE').fac===fk,S.recN);
 return R.join('\n')}));console.log('errs',JSON.stringify(er));await b.close()})().catch(e=>{console.log('錯 '+e.message.slice(0,500));process.exit(1)})
