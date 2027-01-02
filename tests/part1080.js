// 0.108.0:潛艇挑損失最少的敵國沿海(H=… APP=… node tests/part1080.js)
const {open}=require(process.env.H||'./sim/h.js');(async()=>{const{b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load/.test(m.text()))er.push(m.text())});
console.log(await p.evaluate(()=>{const R=[],ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x===undefined?0:x));window.ask=()=>{};window.showEvent=()=>{};newGame('SWI',{exp:true});UI.started=true;rebuildIndex();declareWar('USA','JAP',{force:true,silent:true});
 const N=N_('USA');S.fleets=S.fleets.filter(f=>f.tag!=='USA'&&f.tag!=='JAP');const f=addFleet('USA',N.homeZone,{dd:0,cl:0,bb:0,cv:0,ss:100},'');const tz=new Set();S.prov.forEach((q,i)=>{if(q.c==='JAP')for(const z of P[i].s)tz.add(z)});
 const jc=z=>SEA(z).p.some(p=>S.prov[p].c==='JAP');let BAD=new Set();navBmbDay=(t,z)=>t==='USA'&&BAD.has(z)?DMG:0;let DMG=fleetHP(f)*.11/30;const pick=()=>subPick(N,f,tz,z=>!subAirBad(f,z));
 const a=pick();ok('沒有敵機:去最近的日本沿海',a>=0&&jc(a),SEA(a).name);BAD=new Set([a]);const c=pick();ok('最近的那片有敵機:改去別片日本沿海',c!==a&&jc(c),SEA(c).name);
 f.z=a;ok('已經在那裡、30 天會沉 11 艘:換地方',pick()!==a);DMG=fleetHP(f)*.005/30;ok('少沉不到一艘:不換',pick()===a);DMG=fleetHP(f)*.11/30;BAD=new Set([...tz]);ok('到處都一樣危險:不換',pick()===a);
 window.CAPT='oldsubz';ok('開關有效',!subPickOn());window.CAPT=undefined;DMG=fleetHP(f)*.3/30;ok('全部都太危險:回母港',pick()===-1);f.path=[];aiNavy(N);ok('真的掉頭回家',f.path.length>0&&f.path[f.path.length-1]===N.homeZone,f.path.length);
 return R.join('\n')}));console.log('errs',JSON.stringify(er));await b.close()})().catch(e=>{console.log('錯 '+e.message.slice(0,500));process.exit(1)})
