// 土耳其海峽:中立時交戰國不能進出黑海(H=… APP=… node tests/part1040.js)
const {open}=require(process.env.H||'./sim/h.js');(async()=>{const{b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load/.test(m.text()))er.push(m.text())});
console.log(await p.evaluate(()=>{const R=[],ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x===undefined?0:x));window.showEvent=()=>{};window.ask=(t,ti,tx,o,d)=>{try{(o[d||0]||o[0])[1]()}catch(e){}};window.autoPauseHit=()=>{};
 const start=t=>{newGame(t,{exp:true});UI.started=true;UI.evq=[];rebuildIndex();refreshAll();computeSupply();computeAir();for(const N of Object.values(S.nations))N.war=[]};
 start('ROM');const T=straitInfo().find(T=>T.n==='土耳其海峽'),K=provByCity('康斯坦察'),A=provByCity('雅典'),go=t=>!!seaRoute(K,A,t),pr=(a,b)=>{N_(a).war.push(b);N_(b).war.push(a)};
 ok('海峽和兩個省都找得到',!!T&&T.ps.length===2,T&&T.ps.map(pname));ok('和平時可以通過',go('ROM'));
 pr('ROM','BUL');ok('打仗而土耳其中立:不能通過',!go('ROM'));ok('沒打仗的國家照舊',go('GRE')&&go('ITA'));ok('土耳其自己照舊',go('TUR'));ok('說明寫清楚',/中立國/.test(straitTxt('ROM'))&&!/undefined/.test(straitTxt('ROM')),straitTxt('ROM'));
 ok('黑海裡面照常走',!!seaRoute(K,provByCity('塞瓦斯托波爾'),'ROM'));
 pr('TUR','GER');ok('土耳其參戰:不是敵人就能過',go('ROM'));ok('土耳其的敵人不能過',!go('GER'));
 start('ROM');pr('ROM','BUL');for(const p of T.ps)S.prov[p].c='GRE';ok('岸邊被別國佔領:照一般規則',go('ROM'));
 start('ROM');pr('ROM','BUL');joinFaction?.('ROM',N_('TUR').fac||null);{const f=S.fac;f.zz={n:'測試',leader:'TUR',m:['TUR','ROM']};N_('TUR').fac='zz';N_('ROM').fac='zz'}ok('同陣營可以通過',go('ROM'));
 start('ROM');ok('援助路線不受影響',(pr('ROM','BUL'),aidRoute('ENG','ROM').days>0));{const r=straitRisk('GRE',seaRoute(A,K,'GRE'));ok('和平時下令會先提醒',/還是中立/.test(r),r)}
 window.CAPT='oldtur';ok('關掉規則就能通過',go('ROM'));window.CAPT=undefined;
 return R.join('\n')}));console.log('errs',JSON.stringify(er));await b.close()})().catch(e=>{console.log('錯 '+e.message.slice(0,500));process.exit(1)})
