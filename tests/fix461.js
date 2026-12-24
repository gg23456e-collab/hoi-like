// 0.46.1 的修正:H=tests/sim/h.js APP=app node tests/fix461.js
const {open}=require(process.env.H);(async()=>{const {b,p}=await open(7);
const r=await p.evaluate(()=>{const out=[],ok=(c,t)=>out.push((c?'過 ':'錯 ')+t);window.ask=()=>{};window.showEvent=()=>{};
 const ng=t=>{newGame(t);UI.started=true;rebuildIndex();refreshAll();computeSupply();computeAir()};
 const war=(a,b)=>{const A=N_(a),B=N_(b);if(!A.war.includes(b))A.war.push(b);if(!B.war.includes(a))B.war.push(a);S.warStart[[a,b].sort().join('-')]=S.day};
 // 偷科技
 ng('ITA');const I=N_('ITA'),E=N_('ENG');for(const X of[I,E])if(X.fac)leaveFaction(X.tag);S.fac.T={n:'測',m:['ITA','ENG'],leader:'ENG'};I.fac=E.fac='T';E.war=[];E.pp=900;
 for(const X of Object.values(S.nations))if(X.major&&X.tag!=='ITA'&&X.tag!=='ENG')X.done=E.done.slice();I.done=E.done.concat(Object.keys(TECH).filter(x=>!E.done.includes(x)));I.cMil=999;
 spyOf(E).ops=[];spyOf(E).ag=3;aiSpy(E);ok(!spyOf(E).ops.some(o=>o.t==='ITA'),'電腦不偷盟友');window.CAPT='oldspy';spyOf(E).ops=[];aiSpy(E);ok(spyOf(E).ops.some(o=>o.t==='ITA'),'舊規則會偷(對照)');window.CAPT='';
 spyDay(E);ok(!spyOf(E).ops.length,'變成盟友後任務取消');E.ai=false;spyOf(E).ops=[{t:'ITA',k:'steal',d:60},{t:'ITA',k:'sabot',d:60}];spyDay(E);ok(spyOf(E).ops.length===1&&spyOf(E).ops[0].k==='steal','玩家:破壞取消、偷科技照自己的決定');E.ai=true;
 // 空降
 const us=S.units.filter(u=>u.tag==='ITA'&&!u.sea);UI.fleet=null;UI.units=us.slice(0,2);UI.para=true;UI.paraS=UI.units.slice();renderSel();ok(UI.para,'同一批師:空降模式還在');UI.units=us.slice(0,1);renderSel();ok(UI.para,'少選一個師:還在');UI.units=us.slice(2,3);renderSel();ok(!UI.para,'換選別的師:關掉');UI.units=us.slice(0,2);UI.para=true;UI.units=[];renderSel();ok(!UI.para,'取消選取:關掉');
 // 百分比
 ok(pct100([.515,.485]).join()==='52,48','持有權 '+pct100([.515,.485]).join('+'));ok([[1,1,1],[.2,.333,.467],[5]].every(v=>pct100(v).reduce((a,x)=>a+x,0)===100),'合計都是 100');
 // 傀儡名稱
 ng('CHI');const Q=N_('PRC');if(Q){Q.over='JAP';Q.pup='JAP';const n0=nm('PRC');Q._capN=S.day;Q.alive=false;ok(nm('PRC')===n0&&n0!=='中國共產黨','投降當天 '+n0+' → '+nm('PRC'));S.day++;ok(nm('PRC')!==n0,'隔天恢復原名 '+nm('PRC'));Q.alive=true;}
 // 制海權、前線
 ng('ITA');war('ITA','ENG');const z=S.fleets.find(f=>f.tag==='ENG').z;const t=seaCtlTxt('ITA',z);ok(/我方戰力 \d+、敵方 \d+\(敵艦在/.test(t),t);
 ng('ITA');war('ITA','FRA');const M=N_('ITA');const et=S.units.filter(u=>u.tag==='ITA'&&!u.sea);const af=S.prov.findIndex((q,i)=>i<NL&&q.c==='ITA'&&P[i].lat<20);const A={id:991,n:'測試軍',front:{tgt:'FRA'}};M.armies=[A];for(const u of et)u.army=null;for(const u of et.slice(0,3)){u.army=991;u.p=af}rebuildIndex();ok(armyUnits(M,A).length===3&&armyFar(M,A)===pname(af),'走不到前線:'+armyFar(M,A));A._hadF=false;
 return out.join('\n')});
console.log(r,'\nerrs',JSON.stringify(p._errs||[]).slice(0,400));await b.close()})().catch(e=>{console.log('ERR',e.message.slice(0,500));process.exit(1)});
