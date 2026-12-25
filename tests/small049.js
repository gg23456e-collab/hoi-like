// 0.49 六件小修正(H=… APP=… node tests/small049.js)
const {open}=require(process.env.H);(async()=>{const {b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message));
const r=await p.evaluate(()=>{const R=[];const ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x));window.showEvent=()=>{};window.ask=()=>{};
 const init=(me,y,m,d)=>{newGame(me,{exp:true});UI.started=true;UI.evOpen=false;UI.evq=[];UI.pauseList=[];rebuildIndex();refreshAll();S.day=dayOf(y,m,d)};
 const pane=()=>{UI.tab='overview';UI.dirty=true;try{(window.renderPane||(()=>{const t=document.querySelector('[data-tab=overview]');t&&t.click()}))(true)}catch(e){}return document.body.innerText};
 // 1 國策互斥
 init('CHI',1938,1,1);const N=N_('CHI');const fk='chi_kmtccp',fa='chi_anticom';N.focus.done=[];N.focus.cur=fk;N.focus.prog=3;pane();document.querySelector('[data-act=focus]').click();const el=()=>(document.getElementById('f_'+fa)||{}).textContent||'';ok('進行中:寫取消就能改選',/取消它就可以改選/.test(el())&&!/永久鎖定/.test(el()),el().slice(-60));
 N.focus.cur=null;N.focus.done=[fk];document.querySelector('[data-act=focus]').click();ok('完成後:才寫永久鎖定',/永久鎖定/.test(el()),el().slice(-40));
 // 2 共同敵人
 init('CHI',1940,1,1);declareWar('CHI','JAP',{force:true});declareWar('GER','SOV',{force:true});if(!atWar('CHI','GER'))declareWar('CHI','GER',{force:true});refreshAll();let h=pane();
 ok('總覽寫出共同敵人',/蘇聯\(德國\)/.test(h),(h.match(/有共同敵人.{0,120}/s)||[''])[0]);
 // 3 地方軍
 init('CHI',1937,10,1);const C=N_('CHI');C.decUnl=['chi_invite'];S.day=Math.ceil(S.day/5)*5;const T='GXC';const ann=annexOK('CHI',T);C.stab=.1;N_(T).stab=.9;warlordTell();const a0=S.log.length;C.stab=1;N_(T).stab=.1;N_(T).vpLost=50;N_(T).vpOwn=60;S.day+=5;const e=warlordEval(C,N_(T));warlordTell();const m=S.log.find(l=>/現在會接受/.test(l.msg));ok('桂系變成會接受:提醒',!!m===(ann&&e.ok)&&!!m,[ann,e.s,m&&m.msg]);const k=S.log.filter(l=>/現在會接受/.test(l.msg)).length;S.day+=5;warlordTell();ok('不重複提醒',S.log.filter(l=>/現在會接受/.test(l.msg)).length===k,k);
 C.decUnl=[];S._wl={};S.day+=5;warlordTell();ok('還沒解鎖:不提',S.log.filter(l=>/現在會接受/.test(l.msg)).length===k,k);
 // 4 再次投降
 init('SWE',1940,5,20);declareWar('GER','LUX',{force:true});const cap=()=>{const l=N_('LUX');l.alive=true;if(!l.war.includes('GER'))declareWar('GER','LUX',{force:true});const n=S.log.length;for(let i=0;i<NL;i++)if(P[i].tag==='LUX'){S.prov[i].o='LUX';S.prov[i].c='GER'}capitulate('LUX');return S.log.filter(x=>/盧森堡.*投降了/.test(x.msg)).map(x=>[x.kind,x.msg.slice(0,14)])};const c1=cap();S.conf=null;S.day+=40;const c2=cap();ok('第二次投降是一般的一行',c2.some(x=>/再次投降/.test(x[1])&&x[0]!=='big'),[c1,c2]);
 // 5 最低請求量、被入侵
 ok('最低請求量約 1 個師',aidIC('inf',49)<AID_ASK_IC&&AID_ASK_IC<=AID_DIV_IC/2,[aidIC('inf',49),AID_ASK_IC]);init('CHI',1937,10,1);declareWar('JAP','CHI',{force:true});refreshAll();ok('中國本土和敵軍接壤:不借工廠',!aidHomeSafe(N_('CHI')),0);
 return R});console.log(r.join('\n'));console.log('errs',JSON.stringify(er));await b.close()})().catch(e=>{console.log('ERR',(e.stack||e.message).slice(0,900));process.exit(1)})
