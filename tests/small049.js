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
 // 5 請求援助:最低量、受過援助的、被入侵時的開場白
 const askT=(owe,ev,inf)=>{init('CHI',1945,3,1);declareWar('JAP','CHI',{force:true});const C=N_('CHI'),V=N_('SOV');if(!atWar('SOV','JAP'))declareWar('SOV','JAP',{force:true});refreshAll();S.aidGv=owe?{'SOV>CHI':1}:{};S.aidCd={};S.aidAskPl=null;C.stock.inf=99999;const W=[];window.showEvent=(t,ti,tx)=>W.push(ti+'|'+tx);return{C,V,W}};
 ok('最低請求量約 1 個師;49 支步槍介於兩者',aidIC('inf',49)<AID_ASK_IC&&aidIC('inf',49)>=AID_ASK_OWE,[aidIC('inf',49),AID_ASK_IC,AID_ASK_OWE]);
 {const T=askT(false);ok('沒援助過:不算欠人情',!aidOwe('SOV','CHI'));aidMark('SOV','CHI');ok('送過裝備:記住',aidOwe('SOV','CHI'));S.aidGv={};T.C.spirits=T.C.spirits||[];S.sovAid=3;aidDay();S.sovAid=0;ok('援華國策停止後仍記得',aidOwe('SOV','CHI'),S.aidGv);ok('美國沒援助過:不算',!aidOwe('USA','CHI'))}
 {const seen=(owe,sh)=>{const T=askT(owe);const{V,W}=T;V.stock.inf=0;const on=window.eqNeed,oN=window.aidNeedy,oW=window.aidWeak;/* 只缺 sh 支步槍 */window.eqNeed=N=>{const r=on(N);if(N.tag==='SOV'){for(const k in r.d)r.d[k]=0;r.d.inf=sh}else if(N.tag==='CHI')for(const k in r.d)r.d[k]=0;return r};window.aidNeedy=N=>N.tag==='SOV';window.aidWeak=()=>false;const oK=window.eqKeep;window.eqKeep=(N,k)=>N.tag==='SOV'?(k==='inf'?sh:0):0;const oR=window.aidRoute;window.aidRoute=()=>({days:20,land:true});try{aiAid(V)}finally{window.eqNeed=on;window.aidNeedy=oN;window.aidWeak=oW;window.eqKeep=oK;window.aidRoute=oR}return W[0]||null};
  const a=seen(true,49),b=seen(false,49),c=seen(false,400);ok('蘇聯援助過我國:49 支也會來要',!!a&&/曾經援助過我國/.test(a)&&/49/.test(a),a);ok('沒援助過:49 支不來',!b,b);ok('沒援助過:400 支照樣來',!!c&&!/曾經援助/.test(c),c&&c.slice(0,60));ok('本土接敵:先說知道我們也在打仗',/我們知道貴國也在打仗/.test(a||''))}
 return R});console.log(r.join('\n'));console.log('errs',JSON.stringify(er));await b.close()})().catch(e=>{console.log('ERR',(e.stack||e.message).slice(0,900));process.exit(1)})
