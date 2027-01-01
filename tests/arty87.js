// 0.87:火砲到了幾門,砲兵營就發揮幾成戰力
const {open}=require(process.env.H);let bad=0;const ok=(c,m)=>{console.log((c?'對 ':'錯 ')+m);if(!c)bad++};const near=(a,b,e=.01)=>Math.abs(a-b)<e;
(async()=>{const{b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message));const r=await p.evaluate(()=>{const o={};window.ask=()=>{};window.CAPT=undefined;newGame('POL',{exp:true});UI.started=true;UI.evq=[];rebuildIndex();refreshAll();computeSupply();computeAir();
 const N=N_('POL'),U=S.units.filter(u=>u.tag==='POL'&&u.type==='inf'&&inSupply(u)),u=U[0],E=u.p;const pw=a=>unitPow(u,E,a);const a1=pw(true),d1=pw(false);o.full=ayTxt(u);
 u.ga=0;o.a0=pw(true)/a1;o.d0=pw(false)/d1;o.t0=ayTxt(u);u.ga=.5;o.a5=pw(true)/a1;window.CAPT='ayfree';o.free=pw(true)/a1;window.CAPT='oldarty';o.old=pw(true)/a1;window.CAPT=undefined;
 u.ga=0;N.stock.art=100;const s0=N.stock.art;ayTick();o.g1=u.ga;o.used=s0-N.stock.art;for(let i=0;i<12;i++)ayTick();o.g2=ayG(u);o.usedAll=s0-N.stock.art;
 /* 補充兵力時沒有火砲 */u.str=.5;delete u.ga;ayMix(u,6,6,0);o.mix=u.ga;ayMix(u,6,6,6);o.mix2=u.ga;
 /* 損失不改變比例 */u.ga=.5;u.str=.4;o.loss=u.ga;
 /* 解散只退回手上的 */u.str=1;u.ga=.5;o.dis=disbandGain([u]).eq.art;delete u.ga;
 /* 訓練:沒有火砲照樣開始 */N.train=[];N.stock.art=3;N.stock.inf=9999;N.mp=999;N.train.push({t:'inf',days:1});const n0=S.units.length;const o2=window.aiUnderstrength;for(let i=0;i<3&&S.units.length<=n0;i++)step();const nu=S.units.find(x=>x.tag==='POL'&&x.id===Math.max(...S.units.filter(y=>y.tag==='POL').map(y=>y.id)));o.newGa=[S.units.length>n0,ayG(nu)];
 /* 換到新一代時不會憑空多出火砲 */
 /* 存檔讀檔 */u.ga=.42;const js=JSON.stringify(S);o.save=JSON.parse(js).units.find(x=>x.id===u.id).ga;
 /* 電腦:缺火砲時多做,步兵裝備比例不變 */const G=N_('SOV');for(const x of S.units)if(x.tag==='SOV')x.ga=.3;G.stock.art=0;const w={inf:.4,art:.15,tank:.14,ftr:.2,bmb:.06};const w0=JSON.parse(JSON.stringify(w));G._ayL={d:S.day-30,s:0,p:G._pAr||0};ayWant(G,w,30);o.w=[w.art>w0.art,w.inf===w0.inf,near2(Object.values(w).reduce((a,b)=>a+b,0),Object.values(w0).reduce((a,b)=>a+b,0)),w.art/(w.art+w.tank+w.ftr+w.bmb)];
 /* 自己也缺的產線不動 */const go=(war,f,tk,c)=>{const W0=G.war,sf=G.stock.ftr,E=N_('GER'),ef=E.stock.ftr;G.war=war?['GER']:[];G.stock.ftr=f;E.stock.ftr=1000;G._tkS=tk;window.CAPT=c;const v={...w0};G._ayT=.9;G._ayL={d:S.day,s:0,p:0};ayWant(G,v,30);window.CAPT=undefined;G.war=W0;G.stock.ftr=sf;E.stock.ftr=ef;G._tkS=0;return v};
 const q1=go(1,500,1),q2=go(1,2000,0),q3=go(0,0,1),q4=go(1,500,0),q5=go(1,500,1,'oldayw');o.keep=[q1.ftr===.2&&q1.tank===.14&&near2(q1.bmb,.03)&&near2(q1.art,.18),q2.ftr<.2&&q2.tank<.14,q3.ftr<.2&&q3.tank<.14,q4.ftr===.2&&q4.tank<.14,q5.ftr<.2&&q5.tank<.14];
 for(const x of S.units)if(x.tag==='SOV')delete x.ga;G.stock.art=5000;const w2={...w0};G._ayT=0;G._ayL={d:S.day-30,s:5000,p:G._pAr||0};ayWant(G,w2,30);o.same=JSON.stringify(w2)===JSON.stringify(w0);
 UI.units=[u];UI.dirty=true;renderSel();o.sel=document.body.innerText.includes('火砲 ');return o;function near2(a,b){return Math.abs(a-b)<1e-9}});
 ok(r.full==='','到齊:不顯示');ok(near(r.a0,.7),'沒有火砲:進攻 '+r.a0.toFixed(3));ok(near(r.d0,.944),'沒有火砲:防守 '+r.d0.toFixed(3));ok(/火砲 0\/12,進攻 −30%,防守 −6%/.test(r.t0),r.t0);ok(near(r.a5,.85),'一半:'+r.a5.toFixed(3));ok(near(r.free,1)&&near(r.old,1),'測試開關');
 ok(near(r.g1,.1)&&near(r.used,1.2),'每天補一成 '+r.g1+' '+r.used);ok(r.g2===1&&near(r.usedAll,12,.1),'補到齊,用掉 '+r.usedAll.toFixed(2));ok(near(r.mix,.5)&&near(r.mix2,.75),'補充兵力時照拿到的算 '+r.mix+' '+r.mix2);ok(r.loss===.5,'損失兵力比例不變');ok(near(r.dis,6),'解散退回 '+r.dis);ok(r.newGa[0]&&r.newGa[1]<.6,'新師照樣成軍,火砲 '+r.newGa[1]);ok(r.save===.42,'存檔保留');ok(r.w[0]&&r.w[1]&&r.w[2]&&r.w[3]<=.51,'電腦多做火砲,步兵裝備不變 '+r.w[3].toFixed(2));ok(r.keep[0],'戰鬥機、戰車都缺:只動其他產線');ok(r.keep[1],'都不缺:照調');ok(r.keep[2],'和平時照調');ok(r.keep[3],'只缺戰鬥機:戰車照調');ok(r.keep[4],'測試開關:回到全部都能調');ok(r.same,'不缺:不變');ok(r.sel,'選取時看得到');ok(!er.length,'沒有錯誤 '+er.slice(0,2));
 await b.close();process.exit(bad?1:0)})().catch(e=>{console.log('錯 '+e.message.slice(0,500));process.exit(1)});
