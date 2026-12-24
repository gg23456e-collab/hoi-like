// 盧溝橋「就地解決」之後:三個國策、每年一次的衝突、總動員條件。可給一個參數存國策樹截圖
const {open}=require(process.env.H);(async()=>{const {b,p,errs}=await open(7);
const r=await p.evaluate(async()=>{const R=[];const ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+(x!==undefined?' '+JSON.stringify(x):''));let Q=[];window.showEvent=(t,ti,tx,o)=>Q.push([t,ti,tx,o]);
 newGame('JAP',{exp:true});UI.started=true;const el=document.getElementById('start');if(el)el.style.display='none';rebuildIndex();refreshAll();computeSupply();computeAir();
 const J=N_('JAP'),K=N_('CHI'),F=id=>FOCUS2.JAP().find(f=>f.id===id),av=id=>F(id).avail.f(J);
 const done=id=>{J.focus.done.push(id);for(const e of F(id).fx)EFX[e[0]].run(J,...e.slice(1))};
 ok('還沒發生盧溝橋時不能點',!av('jap_nonexp'));
 S.day=dayOf(1937,7,10);const m=EVENTS.find(e=>e.id==='marco');S.fired.marco=true;S.firedD=S.firedD||{};S.firedD.marco=S.day;Q=[];m.run();Q[0][3][1][1]();
 ok('就地解決後可以點不擴大方針',av('jap_nonexp')&&!atWar('JAP','CHI'));
 ok('總動員和平時不能點',!av('jap_mob')&&!av('jap_senji'));J.war.push('SOV');N_('SOV').war.push('JAP');ok('和蘇聯交戰就能點總動員、戰時體制',av('jap_mob')&&av('jap_senji'));
 const D0=S.day;S.day=D0+400;Q=[];jCalmDay();ok('和大國交戰時不發生衝突',!Q.length);J.war=[];N_('SOV').war=[];
 S.day=D0+364;jCalmDay();ok('滿一年之前不發生',!Q.length);S.day=D0+365;jCalmDay();ok('滿一年發生,有兩個選擇',Q.length===1&&Q[0][3].length===2,Q[0]&&Q[0][2]);
 J.pp=100;J.stab=.6;Q[0][3][1][1]();ok('第 1 次壓下來 −50、−3%',J.pp===50&&Math.abs(J.stab-.57)<1e-6,[J.pp,J.stab]);jCalmDay();ok('同一天不重複',Q.length===1);
 S.day+=365;Q=[];J.pp=10;jCalmDay();const s0=J.stab;Q[0][3][1][1]();ok('點數不夠改成穩定度 −8%,點數不扣',J.pp===10&&Math.abs(s0-J.stab-.08)<1e-6,Q[0][2]);
 const pp0=J.pp,w0=J.ws;done('jap_nonexp');ok('不擴大方針 +50、戰爭支持 −5%',J.pp===pp0+50&&J.ws<w0,[J.pp-pp0,J.ws-w0]);
 S.day+=365;Q=[];J.pp=100;jCalmDay();Q[0][3][1][1]();ok('第 3 次花費減半 −50',J.pp===50,J.pp);S.day+=400;Q=[];jCalmDay();ok('最多 3 次',!Q.length);
 S.jcN=0;const c0=J.cCiv,k0=K.cCiv;const civ=t=>S.prov.reduce((a,q)=>a+(q.c===t?q.civ:0),0);const a0=civ('JAP'),b0=civ('CHI');J.justDone={tgt:'CHI',until:S.day+99};done('jap_chitrade');ok('日中通商:日本 +2、中國 +1、放棄藉口',civ('JAP')-a0===2&&civ('CHI')-b0===1&&!J.justDone,[civ('JAP')-a0,civ('CHI')-b0]);
 S.day+=400;jCalmDay();ok('通商後不再發生',!Q.length);done('jap_manshu2');ok('專心經營滿洲:有精神',hasSpirit(J,'jap_manshu2'));
 const s1=J.stab;declareWar('JAP','CHI');ok('之後對中國宣戰穩定度 −10%',Math.abs(s1-J.stab-.1)<.021,[s1,J.stab]);ok('開戰後不能再點',!av('jap_nonexp'));
 return R});console.log(r.join('\n'));
if(process.argv[2]){await p.evaluate(()=>{newGame('JAP',{exp:true});rebuildIndex();refreshAll();UI.started=true;document.getElementById('start').hidden=true;document.querySelectorAll('[data-tab]')[0].click()});await p.waitForTimeout(200);await p.evaluate(()=>document.querySelector('[data-act="focus"]').click());await p.waitForTimeout(200);const T=await p.$$('[data-ftab]');console.log(await p.evaluate(()=>[...document.querySelectorAll('[data-ftab]')].map(e=>e.dataset.ftab+':'+e.textContent).join(' ')));for(const e of T)if(/外交/.test(await e.textContent())){await e.click();break}await p.evaluate(()=>{const e=[...document.querySelectorAll('*')].filter(e=>!e.children.length&&/日中通商/.test(e.textContent)).pop();if(e)e.scrollIntoView({block:'center',inline:'center'})});await p.waitForTimeout(500);await p.screenshot({path:process.argv[2]})}
console.log('errs',JSON.stringify(errs||[]));await b.close()})().catch(e=>{console.log('ERR',e.message.slice(0,600));process.exit(1)});
