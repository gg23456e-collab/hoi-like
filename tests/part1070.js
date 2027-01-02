// 0.107.0:盟軍跟玩家一起進攻(H=… APP=… node tests/part1070.js)
const {open}=require(process.env.H||'./sim/h.js');(async()=>{const{b,p}=await open(91);const er=[];p.on('pageerror',e=>er.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load/.test(m.text()))er.push(m.text())});
console.log(await p.evaluate(()=>{const R=[],ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x===undefined?0:x));window.ask=()=>{};window.showEvent=()=>{};window.autoPauseHit=()=>{};
 const setup=(it,pn,an)=>{newGame('CAN',{exp:true});UI.started=true;UI.evq=[];rebuildIndex();const e=provByCity('普利茅斯'),nb=NB[e].filter(x=>x<NL),fk=N_('ENG').fac||'AL';if(!S.fac[fk])S.fac[fk]={n:'同盟國',leader:'ENG',m:['ENG']};for(const t of['ENG','USA','CAN']){if(!S.fac[fk].m.includes(t))S.fac[fk].m.push(t);N_(t).fac=fk}
  for(const t of['ENG','USA','CAN'])declareWar('ITA',t,{force:true,silent:true});S.units=S.units.filter(u=>u.tag!=='ITA'&&!nb.includes(u.p)&&u.p!==e);S.prov[e].c='ITA';S.prov[e].fort=0;rebuildIndex();
  const put=(t,q,n)=>{const m=S.units.find(u=>u.type==='inf'&&!u.sea);for(let i=0;i<n;i++){const u=JSON.parse(JSON.stringify(m));Object.assign(u,{id:Math.max(...S.units.map(z=>z.id))+1,tag:t,tp:'inf',p:q,str:1,org:1,path:[],att:null,sea:null,g:null,army:null,entr:0});delete u.hg;delete u._stg;delete u.gar;delete u.vol;S.units.push(u)}};
  put('ITA',e,it);put('CAN',nb[0],pn);put('USA',nb[0],an);put('ENG',nb[nb.length-1],an);for(const t of['ENG','USA'])N_(t).ai=true;N_('CAN').ai=false;rebuildIndex();computeSupply();computeAir();return{e,me:S.units.filter(u=>u.tag==='CAN'&&nb.includes(u.p))}};
 const al=e=>S.units.filter(u=>u.tag!=='CAN'&&u.tag!=='ITA'&&(u.att===e||u.path[0]===e));
 let{e,me}=setup(3,3,6);let t=pjTxt(me,e),q=pjPlan(me,e);ok('打得贏:寫幾個師會一起打',q.go.length>0&&/個師會一起打/.test(t)&&!/undefined|NaN/.test(t),t);ok('還沒下令:盟軍不動',(pjDay(),al(e).length===0));
 orderUnits(me,e);const n=pjPlan(me,e).go.length;step();ok('下令後同一天跟上',al(e).length>=n&&me.some(u=>u.att===e||u.p===e||u.path[0]===e),[n,al(e).length]);ok('有戰報',S.log.some(l=>/跟著我軍一起進攻/.test(l.m||l.t||JSON.stringify(l))));
 for(const u of me){u.att=null;u.path=[]}for(const b of S.battles)b.r=.5;pjDay();ok('玩家停手:盟軍也停',!S.units.some(u=>u.pj!=null));
 ({e,me}=setup(14,2,2));t=pjTxt(me,e);ok('打不贏:寫戰力比和門檻',/現在不會一起打:合起來戰力比約/.test(t),t);orderUnits(me,e);pjDay();ok('打不贏:不跟',al(e).length===0);
 ({e,me}=setup(3,3,6));for(const u of S.units)if(u.tag==='USA'||u.tag==='ENG')u.org=.3;t=pjTxt(me,e);ok('在恢復:寫原因',/正在恢復/.test(t),t);
 ({e,me}=setup(3,3,6));for(const a of['ENG','USA']){N_(a).war=[];N_('ITA').war=N_('ITA').war.filter(x=>x!==a)}t=pjTxt(me,e);ok('沒有交戰:寫原因',/沒有和義大利交戰/.test(t),t);
 ({e,me}=setup(3,3,6));window.CAPT='nopj';ok('開關有效',pjTxt(me,e)==='');window.CAPT=undefined;ok('沒有盟軍就不寫',(S.units=S.units.filter(u=>u.tag!=='USA'&&u.tag!=='ENG'),rebuildIndex(),pjTxt(me,e)===''));
 return R.join('\n')}));console.log('errs',JSON.stringify(er));await b.close()})().catch(e=>{console.log('錯 '+e.message.slice(0,500));process.exit(1)})
