/* 0.51:美國和平時期的準備(三個決議、兩個事件) */
const {open}=require(process.env.H||'./sim/h.js');
(async()=>{const {b,p}=await open(692);const R=await p.evaluate(()=>{const out=[],ok=(n,c,x)=>out.push((c?'PASS ':'FAIL ')+n+(x!=null?' | '+x:''));let ev=[];window.showEvent=(t,h,x,o)=>ev.push([h,x,o]);
  const ng=t=>{newGame(t,{exp:true});rebuildIndex();computeSupply();computeAir();const N=N_('USA');N.pp=300;ev=[];return N};
  let N=ng('USA');const ids=()=>decList(N).filter(x=>decCheck(N,x.id,x.t).ok).map(x=>decName(x.D,x.t));
  ok('開局就有的決議',['海軍撥款','互惠貿易協定:巴西','互惠貿易協定:委內瑞拉','太平洋島嶼防務:關島'].every(x=>ids().includes(x)),ids().join('、'));
  ok('執行海軍撥款',execDecision(N,'u_navapp')===true&&N.pp===250&&Math.abs((mods(N).shipOut||0)-.1)<1e-9,mods(N).shipOut);ok('冷卻 180 天',!decCheck(N,'u_navapp').ok,decCheck(N,'u_navapp').why);
  const B=N_('BRA'),s0=B.stab,b0=resProd(B).rubber,u0=resProd(N).rubber;ok('簽巴西',execDecision(N,'u_rta','BRA')===true);ok('橡膠由巴西供應',Math.abs(resProd(N).rubber-u0-2)<1e-6&&Math.abs(b0-resProd(B).rubber-2)<1e-6,`美 ${u0}→${resProd(N).rubber} 巴西 ${b0}→${resProd(B).rubber}`);ok('巴西穩定度 +3%',Math.abs(B.stab-s0-.03)<1e-6||B.stab===1);
  ok('同時只能一份',!decCheck(N,'u_rta','VEN').ok,decCheck(N,'u_rta','VEN').why);S.day+=180;ok('期滿:供應停止,可以再簽',resProd(N).rubber===u0&&decCheck(N,'u_rta','VEN').ok);N.pp=300;
  const c0=N.cons.length;ok('關島防務',execDecision(N,'u_isles','關島')===true&&N.cons.length===c0+1&&N.cons[0].b==='fort'&&N.cons[0].p===provByCity('關島'));ok('每個島一次',!decCheck(N,'u_isles','關島').ok&&decCheck(N,'u_isles','珍珠港').ok);
  UI_.started=true;UI_.tab='overview';UI_.fold={決議:false};renderPane(true);const t=document.getElementById('pane').textContent;ok('總覽看得到、沒有 undefined',t.includes('海軍撥款')&&t.includes('太平洋島嶼防務')&&!/undefined|NaN/.test(t));
  const E=id=>EXP_EVENTS.find(e=>e.id===id),pick=i=>ev[0][2][i][1]();
  N=ng('USA');E('usa_recess').run();ok('衰退:玩家要選',ev.length===1&&ev[0][2].length===2);let p0=N.pp,st=N.stab;pick(0);ok('平衡預算',N.pp===p0+100&&hasSpirit(N,'usa_budget'));
  N=ng('USA');st=N.stab;E('usa_recess').run();const c1=mods(N).cons;pick(1);ok('擴大支出',Math.abs(st-N.stab-.05)<1e-6&&mods(N).cons>c1,c1+'→'+mods(N).cons);
  ok('中日沒開戰:沒有班乃號',!E('usa_panay').cond());declareWar('JAP','CHI',{force:true});ok('中日交戰:有班乃號',E('usa_panay').cond());E('usa_panay').run();ev=ev.slice(-1);const w=N.ws,j=N_('JAP').ws;pick(1);ok('強硬抗議',Math.abs(N.ws-w-.05)<1e-6&&N.spirits.find(x=>x.id==='usa_iso').lv===.8&&N_('JAP').ws>=j,N.spirits.find(x=>x.id==='usa_iso').lv);
  declareWar('JAP','USA',{force:true});ok('和大國開戰後不再出現',!decList(N).some(x=>/^u_(navapp|rta|isles)$/.test(x.id)));
  N=ng('GER');E('usa_recess').run();ok('電腦:擴大支出,不跳視窗',hasSpirit(N,'usa_spend')&&!ev.length);ok('別國沒有這些決議',!decList(N_('GER')).some(x=>/^u_(navapp|rta|isles)$/.test(x.id)));
  return out});
  console.log(R.join('\n'));console.log('errs',JSON.stringify((p._errs||[]).slice(0,3)));await b.close()})();
