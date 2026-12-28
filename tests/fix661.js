// 0.66.1:英國局 2 的顯示修正
const {open}=require(process.env.H);(async()=>{const{b,p}=await open(661);
 const R=await p.evaluate(async()=>{const o=[];const ok=(n,c,x)=>o.push((c?'過 ':'錯 ')+n+(c?'':' '+JSON.stringify(x)));window.__autoYes=false;const wait=ms=>new Promise(r=>setTimeout(r,ms));
  newGame('ENG',{exp:true});UI.started=true;computeSupply();rebuildIndex();const N=N_('ENG');const tab=async k=>{UI.sideOpen=true;document.querySelector(`[data-tab="${k}"]`).click();await wait(60);return document.body.innerText};
  const msgs=()=>S.log.map(l=>l.msg).join('\n');
  // 取消海運
  const us=S.units.filter(u=>u.tag==='ENG'&&u.p===provByCity('倫敦')).slice(0,2);const go=()=>{for(const u of us)orderSea(u,provByCity('亞歷山大港'),'pl','測試')};
  go();ok('出發',us.length>0&&us.every(u=>u.sea),us.length);S.log=[];
  const btn=(a,x)=>{const e=document.createElement('button');e.dataset.act=a;for(const k in x||{})e.dataset[k]=x[k];(document.querySelector('#pane')||document.body).appendChild(e);e.click();e.remove()};
  UI.units=us.slice();btn('stop');await wait(30);ok('按停止:寫進戰報',us.every(u=>!u.sea)&&msgs().includes(`取消海運:${us.length} 個師沒有出發,留在倫敦(原本要前往${pname(provByCity('亞歷山大港'))})。`),msgs());
  S.log=[];go();UI.units=[];btn('seacx');await wait(30);ok('取消今天的海運:寫進戰報',msgs().includes('取消海運:'),msgs());
  go();for(const u of us)u.sea.d0=S.day-1;S.log=[];btn('seacx');ok('已出港:不能取消也不寫',us.every(u=>u.sea)&&!msgs().includes('取消海運'),msgs());for(const u of us)u.sea=null;
  // 要塞說明
  const T=[];for(const k in FOCUS2)for(const f of FOCUS2[k]())for(const e of f.fx||[]){const s=e[0]==='fn'?(typeof e[1]==='string'?e[1]:''):e[0]==='fort'||e[0]==='lfort'?EFX[e[0]].t(...e.slice(1)):'';if(/要塞工程/.test(s))T.push(s)}
  ok('國策要塞說明都有寫',T.length>4&&T.every(x=>x.includes('最前面')&&x.includes('往後調')),T.filter(x=>!x.includes('往後調')));
  // 建造佇列
  N.cons=[];const ps=S.prov.map((q,i)=>i).filter(i=>i<NL&&S.prov[i].c==='ENG'&&P[i].tag==='ENG').slice(0,9);for(const q of ps)N.cons.push({b:'fort',p:q,prog:0,f:0});
  const civ=consCiv(N);await tab('build').catch(()=>{});renderPane(true);await wait(50);const sum=N.cons.reduce((a,c)=>a+c.f,0);ok('佇列馬上分配工廠',Math.abs(sum-Math.min(90,civ))<1e-6&&N.cons[0].f===Math.min(10,civ),[sum,civ,N.cons.map(c=>c.f)]);
  const l=N.cons.pop();l.f=0;N.cons.unshift(l);renderPane(true);ok('改順序馬上更新',N.cons[0].f===Math.min(10,civ),N.cons.map(c=>c.f));const f1=N.cons.map(c=>c.f);step();ok('和每天結算相同',JSON.stringify(N.cons.slice(0,9).map(c=>c.f))===JSON.stringify(f1),[f1,N.cons.map(c=>c.f)]);
  // 艦隊清單
  const war=(a,c)=>{if(!atWar(a,c)){N_(a).war.push(c);N_(c).war.push(a)}};war('ENG','GER');const fl=S.fleets.filter(f=>f.tag==='ENG');const last=fl[fl.length-1];const g=S.fleets.find(f=>f.tag==='GER');
  g.z=last.z;const mk=o=>Object.assign(Object.fromEntries(SHIP_KEYS.map(k=>[k,0])),o);g.ships=mk({ss:900});S.navB=S.navB||{};S.navB[last.z]={d:S.day,seen:S.day,tags:['ENG','GER'],pw:['GER'],loss:{}};
  const order=()=>[...document.querySelectorAll('[data-act="selfleet"]')].map(e=>+e.dataset.k);await tab('navy');renderPane(true);await wait(50);const L=order(),n=fl.length,warn=L.slice(0,L.length-n);
  ok('清單順序固定',JSON.stringify(L.slice(-n))===JSON.stringify(fl.map(f=>f.id)),L);ok('警告有直接選取的按鈕',warn.includes(last.id),warn);
  for(const f of S.fleets)f._dw=null;S.log=[];fleetDangerCheck('ENG');ok('全是潛艇:註明',msgs().includes('全部是潛艇(900 艘)'),msgs().slice(0,300));
  g.ships=mk({ss:500,bb:200});for(const f of S.fleets)f._dw=null;S.log=[];fleetDangerCheck('ENG');ok('混合:列出船種',/,有[^。]*200/.test(msgs())&&!msgs().includes('全部是潛艇'),msgs().slice(0,300));
  // 值勤中的飛機
  N.stock.ftr=882;N.wing={82:{ftr:640,cas:0,bmb:0,nav:0,trp:0}};ok('值勤說明',aidDutyTxt(N,'ftr')==='(庫存有 640 架正在值勤,送超過 242 架會從空域抽走)',aidDutyTxt(N,'ftr'));ok('不是飛機不寫',aidDutyTxt(N,'inf')==='');
  N.stock.ftr=782;clipWings(N);ok('說明屬實:送 100 架不動空域',N.wing[82].ftr===640,N.wing);N.stock.ftr=600;clipWings(N);ok('說明屬實:送太多會抽走',N.wing[82].ftr===600,N.wing);
  // 國策保證
  N.guar=[];S.log=[];const m0=mailBox().length;FX.guar(N,'POL');ok('國策保證:收到回電',msgs().includes('波蘭來電:')&&mailBox().length===m0+1,msgs());FX.guar(N,'POL');ok('已保證過:不重複',mailBox().length===m0+1);FX.guar(N_('FRA'),'CZE');ok('別國保證:不寄給我',mailBox().length===m0+1);
  FX.guar(N,'CZE');FX.guar(N,'YUG');ok('一次保證兩國:兩封都在信箱',mailBox().length===m0+3);
  return o.join('\n')});console.log(R);console.log(JSON.stringify((p._errs||[]).slice(0,3)));await b.close()})()
