// 0.95 戰後談一次
const {open}=require(process.env.H);let bad=0;const ok=(c,m,x)=>{console.log((c?'對 ':'錯 ')+m+' '+JSON.stringify(x??''));if(!c)bad++};
(async()=>{const{b,p}=await open(95);const er=[];p.on('pageerror',e=>er.push(e.message));const r=await p.evaluate(()=>{const o={};let W=[];window.showEvent=(t,ti,tx,op)=>W.push({t,ti,tx,op});
 const ini=(me,good)=>{window.CAPT=undefined;newGame(me,{exp:true});UI.started=true;UI.evq=[];rebuildIndex();refreshAll();computeSupply();computeAir();W=[];S.fac.CN={n:'中國統一戰線',leader:'CHI',m:[],c:'#5a7fc0'};for(const t of['CHI','PRC','SHX']){if(N_(t).fac)leaveFaction(t,true);joinFaction(t,'CN')}
  S.day=3000;S.warStart['CHI-JAP']=600;S.caps=[{d:2980,t:'JAP',main:'USA',n:'日本',mn:'美國'}];S.ctb={JAP:{PRC:[0,0,good?700:100,0,0,0],CHI:[0,0,1,0,0,0]}};S.yan=null;S.bond={}};
 const pick=s=>{const w=W.find(w=>w.ti==='借一張桌子');const x=w.op.find(y=>y[0]===s);W=[];x[1]()};
 ini('CHI',1);S.day=3005;yanDay();o.early=W.length;S.day=3010;yanDay();o.win=W[0];o.opts=W[0].op.map(x=>x[0]);yanDay();S.day=3015;yanDay();o.once=W.length;
 const s0=warlordEval(N_('CHI'),N_('PRC')).s;pick('聯合政府');o.coal=[S.yan.k,hasSpirit(N_('CHI'),'yan_coal'),hasSpirit(N_('PRC'),'yan_coal'),allied('CHI','PRC'),W[0]&&W[0].tx];o.line=yanLine('CHI');o.cap=yanCap(N_('PRC'));
 const n0=N_('PRC').train.length;S.units.find(u=>u.tag==='PRC').dead=true;o.cap2=yanCap(N_('PRC'));S.units.find(u=>u.tag==='PRC').dead=false;
 /* 山西併入不算增兵 */const c0=S.yan.cap.CHI,sh=yanDiv('SHX');annex('CHI','SHX','測試');yanDay();o.merge=[S.yan.k,S.yan.cap.CHI-c0,sh];
 /* 訓練超過上限會提醒一次 */N_('CHI').train.push({t:Object.keys(N_('CHI').tpl)[0],days:90,paid:false});const L=[],lg=log;log=t=>L.push(t);yanDay();S.day++;yanDay();log=lg;o.warn=L;N_('CHI').train.pop();
 S.day=S.yan.d+365;yanDay();o.held=[S.yan.k,hasSpirit(N_('CHI'),'yan_coal'),hasSpirit(N_('PRC'),'yan_held'),+(warlordEval(N_('CHI'),N_('PRC')).s-s0).toFixed(2)];
 ini('CHI',1);S.day=3010;const s1=warlordEval(N_('CHI'),N_('PRC')).s;yanDay();pick('聯合政府');const u=S.units.find(u=>u.tag==='CHI');for(let i=0;i<2;i++)S.units.push({...u,id:8e6+i});yanDay();o.brk=[S.yan.k,W.at(-1).tx,hasSpirit(N_('CHI'),'yan_coal'),+(warlordEval(N_('CHI'),N_('PRC')).s-s1).toFixed(2),allied('CHI','PRC')];
 ini('CHI',0);S.day=3010;yanDay();o.low=[W[0].op.map(x=>x[0]),W[0].tx];pick('各過各的');o.split=[S.yan.k,allied('CHI','PRC'),hasNap('CHI','PRC'),DECISIONS.chi_invite.targets(N_('CHI')).includes('PRC'),W[0].tx];S.day+=1826;o.after=DECISIONS.chi_invite.targets(N_('CHI')).includes('PRC');
 ini('CHI',0);S.day=3010;const s2=warlordEval(N_('CHI'),N_('PRC'));yanDay();pick('不談');const e2=warlordEval(N_('CHI'),N_('PRC'));o.none=[S.yan.k,+(e2.s-s2.s).toFixed(2),e2.why.includes('戰後沒有談'),W[0].tx];
 ini('PRC',1);S.day=3010;yanDay();o.prc=W[0].tx;pick('聯合政府');o.prc2=W[0].tx;
 ini('SWI',1);S.day=3010;yanDay();o.ai=[S.yan.k,W.length];ini('SWI',0);S.day=3010;yanDay();o.ai2=[S.yan.k,allied('CHI','PRC'),W.length];
 ini('CHI',1);window.CAPT='oldyan';S.day=3010;yanDay();o.off=[W.length,S.yan];
 ini('CHI',1);N_('CHI').war=['JAP'];N_('JAP').war=['CHI'];S.day=3010;yanDay();o.war=W.length;N_('CHI').war=[];N_('JAP').war=[];yanDay();pick('聯合政府');const sv=JSON.stringify(S);applySaveText(sv);o.save=S.yan.k;for(let i=0;i<8;i++)step();o.k=S.yan.k;return o});
 console.log('--- 國民政府(會答應)\n'+r.win.tx+'\n--- 國民政府(不會答應)\n'+r.low[1]+'\n--- 延安\n'+r.prc+'\n--- 回覆\n'+[r.coal[4],r.brk[1],r.split[4],r.none[3],r.prc2].join('\n==\n'));
 ok(r.early===0&&r.once===1,'滿 30 天才談、只問一次',[r.early,r.once]);ok(r.opts.join()==='聯合政府,各過各的,不談','三個選擇',r.opts);ok(r.coal[0]==='coal'&&r.coal[1]&&r.coal[2]&&r.coal[3],'聯合政府',r.coal.slice(0,4));ok(/上限/.test(r.line),'精神寫出師數',r.line);
 ok(r.cap===true&&r.cap2===false,'電腦到上限不再訓練',[r.cap,r.cap2]);ok(r.merge[0]==='coal'&&r.merge[1]===r.merge[2],'地方軍併入不算增兵',r.merge);ok(r.warn.length===1&&/取消訓練/.test(r.warn[0]),'提醒一次',r.warn);ok(r.held[0]==='held'&&!r.held[1]&&r.held[2]&&r.held[3]>=.2,'守滿一年',r.held);
 ok(r.brk[0]==='brkC'&&/數錯了/.test(r.brk[1])&&r.brk[2]&&r.brk[3]===-.1&&r.brk[4],'違約',[r.brk[0],r.brk[2],r.brk[3],r.brk[4]]);ok(r.low[0].join()==='各過各的,不談'&&/現在不會答應/.test(r.low[1]),'談不成就不列',r.low[0]);ok(r.split[0]==='split'&&!r.split[1]&&r.split[2]&&!r.split[3]&&r.after,'各過各的',[...r.split.slice(0,4),r.after]);
 ok(r.none[0]==='none'&&r.none[1]===-.1&&r.none[2],'不談',r.none.slice(0,3));ok(r.ai[0]==='coal'&&r.ai[1]===0&&r.ai2[0]==='none'&&r.ai2[1],'電腦對電腦',[r.ai,r.ai2]);ok(r.off[0]===0&&!r.off[1],'關閉',r.off);ok(r.war===0,'還在打就不談',r.war);ok(r.save==='coal'&&r.k==='coal','存讀檔後繼續',[r.save,r.k]);ok(!er.length,'沒有錯誤',er.slice(0,2));
 await b.close();process.exit(bad?1:0)})().catch(e=>{console.log('錯 '+e.message.slice(0,600));process.exit(1)});
