// 0.46.1 的介面與提醒:H=tests/sim/h.js APP=app [SV=存檔.json] node tests/ux461.js
const {open}=require(process.env.H),fs=require('fs');(async()=>{const {b,p}=await open(7);
const r=await p.evaluate(async()=>{const out=[],ok=(c,t)=>out.push((c?'過 ':'錯 ')+t);const ev=[];window.ask=()=>{};window.showEvent=(...a)=>ev.push(a[2]);
 const ng=t=>{newGame(t,{exp:true});UI.started=true;rebuildIndex();refreshAll();computeSupply();computeAir();ev.length=0};
 const war=(a,b)=>{const A=N_(a),B=N_(b);if(!A.war.includes(b))A.war.push(b);if(!B.war.includes(a))B.war.push(a);S.warStart[[a,b].sort().join('-')]=S.day};
 // 提示在視窗之上
 const z=e=>+getComputedStyle(e).zIndex;ok(z(document.getElementById('toasts'))>z(document.getElementById('modal'))&&z(document.getElementById('toasts'))>z(document.getElementById('conf')),'提示在視窗之上');
 // 過時國策
 ng('CHI');const F=N_('CHI').focus;F.done.push('chi_guerrilla');F.cur=null;focusBypass(N_('CHI'));ok(!F.done.includes('chi_yangtze'),'日本還在:不收');
 S.caps=[{d:S.day,t:'JAP',main:'CHI',n:'日本',mn:'中'}];war('CHI','JAP');focusBypass(N_('CHI'));ok(!F.done.includes('chi_sov'),'還在交戰:不收');
 N_('CHI').war=[];N_('JAP').war=[];const open0=focusList('CHI').filter(f=>focusOpt(f).vs&&!F.done.includes(f[0])&&f[5].every(r=>Array.isArray(r)?r.some(x=>F.done.includes(x)):F.done.includes(r))).map(f=>f[0]);
 F.cur=open0[0];for(let i=0;i<4;i++)focusBypass(N_('CHI'));ok(F.cur===open0[0]&&!F.done.includes(open0[0]),'進行中的不收:'+open0[0]);ok(open0.slice(1).every(x=>F.done.includes(x)),'其餘收起 '+open0.length);ok(S.log.some(l=>/過時的國策自動收起/.test(l.msg)),(S.log.find(l=>/自動收起/.test(l.msg))||{}).msg);
 ok(focusList('CHI').filter(f=>f[6].length&&!f[6].every(x=>FOC_VS[x])/* 互斥的兩項都針對日本時會一起收起(0.48 守住南京之後) */).every(f=>!F.done.includes(f[0])),'有互斥的沒被收起');
 // 全部代號都存在
 {const all=new Set(['CHI','JAP','GER','ENG','FRA','SOV','USA','ITA'].flatMap(t=>FOCUS2[t]().map(f=>f.id)));all.add('is_bavaria')/* 斯特雷沙路線才有 */;const miss=Object.keys(FOC_VS).filter(x=>!all.has(x));ok(!miss.length,'國策代號都對 '+miss)}
 // 伸出援手只說一次
 S.aidBy={ETH:S.day};ok(/伸出援手/.test(chronAidLine('ETH'))&&chronAidLine('ETH')==='','伸出援手只說一次');
 // 暫停間隔
 ng('GER');UI.ap=Object.assign({},UI.ap,{res:true,ord:true,ally:true,world:true});S.speed=3;autoPauseHit('res','甲');const s1=S.speed;S.speed=3;S.day+=5;autoPauseHit('res','乙');const s2=S.speed;S.day+=30;autoPauseHit('res','丙');ok(!s1&&s2===3&&!S.speed,'研究 30 天內只停一次');
 S.speed=3;ordFail('一',null,'stall');const o1=S.speed;S.speed=3;ordFail('二',null,'stall');const o2=S.speed;S.speed=3;ordFail('三',null);ok(!o1&&o2===3&&!S.speed,'沒進展 7 天一次;其他命令失效照停');S.speed=0;
 // 重複投降
 const cap=()=>{N_('LUX').alive=true;war('LUX','FRA');S.prov.forEach((q,i)=>{if(P[i].tag==='LUX'){q.o='LUX';q.c='FRA'}});if(!allied('GER','LUX')){N_('GER').fac=N_('GER').fac||'AX';S.fac.AX=S.fac.AX||{n:'軸心',m:['GER'],leader:'GER'};S.fac.AX.m.push('LUX');N_('LUX').fac='AX'}capitulate('LUX')};
 cap();const e1=ev.length;S.day+=20;cap();ok(e1>=1&&ev.length===e1,`同國一年內再投降不跳窗 ${e1}/${ev.length}`);
 // 盟友援助合併
 ng('ENG');S.log=[];const G=(f,t,k,n)=>aidAlly(f,t,k,n);N_('ENG').fac=null;S.fac.T={n:'測',m:['ENG','FRA','USA'],leader:'ENG'};for(const t of['ENG','FRA','USA'])N_(t).fac='T';
 G('USA','FRA','inf',50);G('SOV','FRA','inf',30);G('FRA','USA','fac',2);G('USA','ENG','inf',9);ok(S.log.length===1&&/法國收到.*80/.test(S.log[0].msg)&&!/9/.test(S.log[0].msg),S.log.map(l=>l.msg).join(' // '));
 // 登陸確認
 ng('ENG');war('ENG','GER');const dst=S.prov.findIndex((q,i)=>i<NL&&q.c==='GER'&&P[i].s.length&&P[i].tag==='GER'&&seaRoute(provByCity('倫敦'),i,'ENG'));
 const us=S.units.filter(u=>u.tag==='ENG'&&!u.sea&&P[u.p].s.length&&!findPath('ENG',u.p,dst,u.type)).slice(0,3);S.fleets=S.fleets.filter(f=>f.tag!=='GER');for(const f of S.fleets)if(f.tag==='ENG')f.z=P[dst].s[0];rebuildIndex();
 const lp=dst>=0?landPlan(us,dst,null):null;out.push('  登陸 '+(dst>=0?pname(dst):'無')+' '+JSON.stringify(lp));
 if(lp){UI.units=us.slice();orderRegion(dst);ok(us.every(u=>!u.sea),'確認前不出發');const bt=[...document.querySelectorAll('[role=dialog] button')].find(x=>/取消/.test(x.textContent));bt.click();await new Promise(r=>setTimeout(r,50));ok(us.every(u=>!u.sea),'取消就不出發');
  UI.units=us.slice();orderRegion(dst);[...document.querySelectorAll('[role=dialog] button')].find(x=>/出發登陸/.test(x.textContent)).click();await new Promise(r=>setTimeout(r,50));ok(us.filter(u=>u.sea&&u.sea.inv).length===lp.n,'確認後出發')}else out.push('錯 沒有登陸可測');
 return out.join('\n')});console.log(r);
if(process.env.SV){await p.evaluate(async t=>{await saveImport('s7',t);await loadFrom('s7');computeSupply();rebuildIndex();computeAir()},fs.readFileSync(process.env.SV,'utf8'));
 console.log(await p.evaluate(()=>{const N=N_(S.player),g=()=>portGuardList(S.player).map(p=>pname(p)+(P[p].tag===S.player?'':'(佔)')+S.units.filter(u=>!u.sea&&u.tag===S.player&&u.p===p).length).join(' ');const a=g(),w=weakGarrison(N).map(x=>pname(x.p)+x.why).join('、');const n0=S.units.filter(u=>u.ogk==='port').length;playerPortGuard(N);return `留守名單 ${a}\n提醒 ${w}\n留守師 ${n0} → ${S.units.filter(u=>u.ogk==='port').length} 名單各 ${portGuardList(S.player).map(p=>pname(p)+S.units.filter(u=>u.og===p).length).join(' ')}`}))}
console.log('errs',JSON.stringify(p._errs||[]).slice(0,400));await b.close()})().catch(e=>{console.log('ERR',e.message.slice(0,600));process.exit(1)});
