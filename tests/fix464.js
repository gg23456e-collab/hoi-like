// 0.46.4 的修正:H=tests/sim/h.js APP=app node tests/fix464.js
const {open}=require(process.env.H);(async()=>{const {b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message.slice(0,200)));
console.log(await p.evaluate(async()=>{const out=[],ok=(c,t)=>out.push((c?'過 ':'錯 ')+t);window.ask=(t,h,x,o,d)=>{if(N_(t)&&N_(t).ai)(o[d||0]||o[0])[1]()};/* 電腦照預設回答,玩家的視窗不回答 */const ev=[];window.showEvent=(a,t,x)=>ev.push(t+':'+x);
 const ng=t=>{newGame(t,{exp:true});UI.started=true;UI.evq=[];UI.evOpen=false;rebuildIndex();refreshAll();computeSupply();computeAir();ev.length=0};const ch=()=>(S.chron||[]).map(c=>c.msg).join(' / ');
 // 空域鎖定
 ng('SOV');const N=N_('SOV');N.stock.ftr=500;aiAir(N);const n=z=>Math.floor((N.wing[z]||{}).ftr||0),z=Object.keys(N.wing).sort((a,b)=>n(b)-n(a))[0],n0=n(z);wingOf(N,z).ftr=0;(N.airLock={})[z]=true;clipWings(N);aiAir(N);ok(n0>0&&n(z)===0,`鎖定 0 架:${n0} → ${n(z)}`);ok(deployed(N,'ftr')>0,'其他空域照常分配');
 delete N.airLock[z];aiAir(N);ok(n(z)>0,'解除鎖定後恢復');wingOf(N,z).ftr=100;N.airLock[z]=true;clipWings(N);aiAir(N);ok(n(z)===100,'鎖定 100 架:維持 100');
 // 從甲空域抽出,再派出全部閒置到乙空域(實際按按鈕)
 {delete N.airLock[z];aiAir(N);const zs=Object.keys(N.wing).filter(q=>n(q)>0).sort((a,b)=>n(b)-n(a)),A=zs[0],B=zs[1]||Object.keys(AZ).find(q=>q!==A&&airReach('SOV').has(+q));const pane=document.getElementById('pane');const go=(q,v)=>{UI.az=+q;const x=document.createElement('button');Object.assign(x.dataset,{act:'wing',k:'ftr',v});pane.append(x);x.click();x.remove()};
  const b0=n(B),f0=Math.floor(N.stock.ftr)-deployed(N,'ftr'),a0=n(A);go(A,-2);go(B,2);ok(n(A)===0&&n(B)===b0+a0+f0,`抽出 ${a0} 再派出全部閒置:${b0} → ${n(B)}`)}
 // 慕尼黑、開戰原因、布拉格
 ng('SOV');N_('SOV').guar.push('CZE');N_('ENG').guar.push('CZE');EVX.munich.run();ok(ev.length===1&&/英國對捷克斯洛伐克的保證隨之失效/.test(ev[0])&&/蘇聯仍維持保證/.test(ev[0]),'視窗:'+ev.join('|').replace(/\n+/g,' '));
 chronDaily();declareWar('GER','CZE');ok(atWar('SOV','GER')&&/我國履行對捷克斯洛伐克的保證,與德國進入戰爭/.test(ch())&&!/隨盟國/.test(ch()),ch());
 const pr=N_('CZE').cap0;chronDaily();ok(!/電台停了/.test(ch()),'布拉格還在:不寫');S.prov[pr].c='GER';const e0=ev.length;chronDaily();chronDaily();ok((ch().match(/布拉格的電台停了。/g)||[]).length===1&&ev.length===e0,'布拉格失守:寫一次,沒有視窗');
 ng('SOV');EVX.munich.run();ok(!ev.length,'沒保證:沒有視窗');chronDaily();S.prov[N_('CZE').cap0].c='GER';chronDaily();ok(!/電台/.test(ch()),'沒保證:不寫');
 // 其他開戰原因照舊
 ng('GER');N_('ENG').guar.push('POL');declareWar('GER','POL');ok(/英國履行對波蘭的保證,與我國進入戰爭/.test(ch()),ch());
 ng('FRA');joinFaction('ENG','AL');joinFaction('FRA','AL');S.chron=[];declareWar('GER','ENG');ok(/隨盟國參戰/.test(ch()),ch());
 return out.join('\n')}));console.log('errs',JSON.stringify(er));await b.close()})().catch(e=>{console.log('ERR',e.message.slice(0,700));process.exit(1)});
