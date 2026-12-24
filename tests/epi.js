// 尾聲:觸發條件、標題分支、來信、部隊回家、存讀檔。用法:H=<repo>/tests/sim/h.js APP=<repo>/app node tests/epi.js
// 給 SV=<匯出的存檔.json> 時改測真實存檔:強制停戰後看號外(OUT=圖檔),再讓部隊回家跑 PD 天
const {open}=require(process.env.H||'./sim/h.js');const fs=require('fs');(async()=>{const{b,p}=await open(1);p.setDefaultTimeout(0);const er=[];p.on('pageerror',e=>er.push(e.message.slice(0,200)));p.on('console',m=>{if(m.type()==='error')er.push(m.text().slice(0,300))});
if(process.env.SV){const PD=+process.env.PD||60;console.log(await p.evaluate(async txt=>{await saveImport('s7',txt);await loadFrom('s7');UI.started=true;rebuildIndex();refreshAll();computeSupply();computeAir();const o=[S.player+' '+dstr(S.day)+' 戰爭 '+N_(S.player).war.join(',')];
   for(const N of Object.values(S.nations))for(const e of N.war.slice())if(N.alive&&alive(e))makePeace(N.tag,e);for(const N of Object.values(S.nations))N.war=[];S.conf=null;
   window._ev=[];const os=window.showEvent;window.showEvent=function(t,ti,x,op,ext){_ev.push(ti);if(ti==='戰爭結束了'||/來信$/.test(ti))return os.apply(this,arguments);try{op[op.length-1][1]()}catch(e){}};
   const clr=()=>{if(!S.epi||!S.epi.P.length){UI.evq=[];UI.evOpen=false;document.getElementById('modal').hidden=true}};clr();step();clr();if(!S.epi.P.length){step()}
   const P0=S.epi.P[0];o.push(JSON.stringify(P0),JSON.stringify(S.epi.q));return o.join('\n')},fs.readFileSync(process.env.SV,'utf8')));
 if(process.env.OUT)await p.screenshot({path:process.env.OUT});
 console.log(await p.evaluate(async PD=>{const o=[];UI.evq=[];UI.evOpen=false;document.getElementById('modal').hidden=true;window._ap=window.autoPauseHit;const A=epiAway();o.push('要回國 '+A.go.length+' 留下 '+A.keep.length);const r=epiHome();o.push(JSON.stringify(r));const t0=Date.now();
   for(let i=0;i<PD;i++){step();UI.evq=[];UI.evOpen=false;UI.pauseList=null;if(i===10){const s=serialize();applySaveText(s);computeSupply();rebuildIndex();computeAir()}if(i%15===14||!S.epi.home&&!window._dn){if(!S.epi.home)window._dn=1;const L=S.units.filter(u=>u.tag===S.player&&u.eh);o.push(`第 ${i+1} 天:還沒到家 ${L.length}(海上 ${L.filter(u=>u.sea).length})、復員中 ${!!S.epi.home}、海外 ${epiAway().go.length}`)}}
   o.push('海外的師 '+epiAway().go.slice(0,12).map(u=>pname(u.p)+(u.path.length?'→'+pname(u.path[u.path.length-1]):'')+'['+(u.mv||[]).slice(-1).map(mvText)+']').join(' ; '));
   o.push('每天 '+((Date.now()-t0)/PD).toFixed(0)+' ms');const on={};for(const u of S.units)if(!u.sea&&P[u.p].tag===S.player)on[u.p]=(on[u.p]||0)+1;o.push('超過補給上限的本土省份 '+Object.keys(on).filter(i=>on[i]>provCap(+i)).map(i=>pname(+i)+on[i]+'/'+provCap(+i)).join(' '));
   o.push((S.chron||[]).slice(-6).map(c=>dstr(c.d)+' '+c.msg).join('\n'));o.push(S.log.filter(l=>/復員/.test(l.msg)).slice(0,4).map(l=>dstr(l.d)+l.msg).join('\n'));o.push('視窗 '+_ev.join('、'));return o.join('\n')},PD));
}else console.log(await p.evaluate(()=>{const out=[];const ok=(c,t)=>out.push((c?'過 ':'錯 ')+t);window._sh=[];
 const run=(me,f)=>{newGame(me,{exp:true});UI.started=true;UI.evq=[];UI.evOpen=false;UI.pauseList=null;rebuildIndex();refreshAll();computeSupply();computeAir();window.epiShow=p=>_sh.push(p);_sh.length=0;for(const N of Object.values(S.nations))N.war=[];S.warStart={};chron('開局');epiScan();
  const H={day:n=>{S.day+=n;epiScan()},war:(a,c)=>{N_(a).war.push(c);N_(c).war.push(a);S.warStart[[a,c].sort().join('-')]=S.day},peace:(a,c)=>{N_(a).war=N_(a).war.filter(x=>x!==c);N_(c).war=N_(c).war.filter(x=>x!==a)}};f(H);return _sh[0]};
 let r;
 r=run('ENG',H=>{H.war('ENG','GER');H.day(1);H.day(200);H.peace('ENG','GER');H.day(1)});ok(!r&&S.epi.s==null,'打不到一年不出');
 r=run('ENG',H=>{H.war('ENG','POL');H.day(1);H.day(800);H.peace('ENG','POL');H.day(1)});ok(!r,'只和小國打不出');
 r=run('ENG',H=>{H.war('ENG','GER');H.war('GER','SOV');for(let i=0;i<500;i++)H.day(1);H.peace('ENG','GER');H.day(1);ok(!_sh.length,'別的大國還在打,先等');H.peace('GER','SOV');H.day(1)});ok(r&&r.h==='那段日子,只有我們','獨自作戰 '+(r&&r.h));
 r=run('CHI',H=>{H.war('CHI','JAP');H.day(1);S.fac=S.fac;H.day(2950);H.peace('CHI','JAP');H.day(1)});ok(r&&r.h==='八年了,我們回家','長期戰爭 '+(r&&r.h+r.s));
 r=run('ITA',H=>{N_('ITA').guar=['AUS'];H.war('ITA','GER');H.day(1);N_('AUS').alive=false;H.day(600);N_('AUS').alive=true;H.peace('ITA','GER');H.day(1)});ok(r&&/答應過/.test(r.h),'承諾 '+(r&&r.h+r.s));
 r=run('FRA',H=>{H.war('FRA','GER');H.day(1);chronX().flip[epiCap()]=2;H.day(600);H.peace('FRA','GER');H.day(1)});ok(r&&/巴黎,我們回來了/.test(r.h),'首都 '+(r&&r.h));
 r=run('SOV',H=>{H.war('SOV','GER');H.day(1);chronX().hold={d:400,p:ltrP('列寧格勒'),a:'第 3 集團軍'};H.day(600);H.peace('SOV','GER');H.day(1)});ok(r&&/守住了/.test(r.h),'堅守 '+(r&&r.h+r.s));
 r=run('JAP',H=>{H.war('JAP','CHI');H.day(1);S.prov[epiCap()].c='USA';H.day(600);H.peace('JAP','CHI');H.day(1)});ok(r&&/槍聲停了/.test(r.h),'首都沒收復 '+(r&&r.h+r.s));
 r=run('ENG',H=>{H.war('ENG','GER');H.day(1);H.day(400);H.peace('ENG','GER');H.day(1);H.war('ENG','ITA');H.day(1);H.day(400);H.peace('ENG','ITA');H.day(1)});ok(_sh.length===2,'第二場大戰再出一次 '+_sh.length);
 for(const t of['CHI','ENG','USA','SOV','FRA','GER','JAP','ITA','POL']){run(t,H=>{const e=t==='GER'?'ENG':'GER';H.war(t,e);H.day(1);H.day(500);H.peace(t,e);H.day(1)});ok(S.epi.q.length===3,t+' '+S.epi.q.map(q=>q.w+':'+q.x).join(' / '))}
 {const n=()=>S.chron.filter(c=>c.k==='mail').length;UI.evOpen=false;UI.evq=[];S.day+=29;epiMail();ok(n()===0,'29 天不寄');S.day+=1;epiMail();ok(n()===1,'30 天寄第一封');UI.evOpen=false;UI.evq=[];N_('POL').war=['GER'];S.day+=30;epiMail();ok(n()===1&&!S.epi.q.length,'又開大戰就不寄')}
 return out.join('\n')}));
console.log('errs',JSON.stringify([...new Set(er)]));await b.close();process.exit(0)})().catch(e=>{console.log('ERR',e.message.slice(0,400));process.exit(1)})
