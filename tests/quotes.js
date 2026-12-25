// 0.48.3:將軍的一句話、和談使者的話、上次的條件。第一個參數:截圖路徑(可省略)
const {open}=require(process.env.H);(async()=>{const {b,p,errs}=await open(7);
const r=await p.evaluate(()=>{const R=[];const ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+(x!==undefined?' '+JSON.stringify(x):''));const se=window.showEvent;window.showEvent=()=>{};window.ask=()=>{};const pv=provByCity;
 const init=t=>{newGame(t,{exp:true});UI.started=true;rebuildIndex();refreshAll();computeSupply();computeAir()};
 // 每位將領都要真的存在
 init('GER');const all=new Set();for(const t in GENERALS)for(const g of GENERALS[t])all.add(g[0]);const miss=Object.keys(GQ).map(k=>k.split(':')[1]).filter(n=>!all.has(n)&&!Object.values(S.gens).some(g=>g.n===n));ok('專屬句的將領都在名單裡',!miss.length,miss);
 const setup=(tag,name,city,o={})=>{init(tag);const N=N_(tag),p=pv(city),old=S.prov[p].c;const g=Object.values(S.gens).find(x=>x.n===name)||Object.assign(Object.values(S.gens).find(x=>x.tag===tag),{n:name});g.tag=tag;const us=S.units.filter(u=>u.tag===tag&&!u.sea).slice(0,4);N.armies=[{id:900,n:'測試集團軍',gen:g.id}];for(const u of us){u.army=900;u.p=p;u.str=o.loss?.5:1}S.prov[p].c=tag;rebuildIndex();BT.clear();if(!o.empty)BT.set(p,{at:tag,d0:S.day-(o.d||8),a:new Map(us.map(u=>[u.id,1])),d:new Map()});if(o.mon){const d=dateOf(S.day);S.day=dayOf(1941,o.mon,10);if(!o.empty)BT.get(p).d0=S.day-(o.d||8)}return()=>gqSay(p,tag,old)};
 const T=(n,f,re)=>{const x=f();ok(n,x?re.test(x):false,x)};
 let f=setup('GER','埃爾溫·隆美爾','史達林格勒',{mon:7});T('隆美爾平常',f,/史達林格勒到了。補給車/);delete S.gqD;/* 同一座城 180 天內不重複(0.49):清掉才測得到第二句 */T('專屬句一局一次,之後用共用句',f,/隆美爾:「(史達林格勒已經在|鐘樓)/);
 T('隆美爾損失很大',setup('GER','埃爾溫·隆美爾','史達林格勒',{loss:1,mon:7}),/不要寫進報告/);T('朱可夫冬天',setup('SOV','格奧爾基·朱可夫','柏林',{mon:1}),/等春天/);
 T('羅科索夫斯基打下首都',setup('SOV','康斯坦丁·羅科索夫斯基','柏林',{mon:7}),/最年輕/);T('格拉齊亞尼進空城',setup('ITA','魯道夫·格拉齊亞尼','倫敦',{empty:1}),/再偵察一次/);T('孫立人在國外',setup('CHI','孫立人','東京',{mon:7}),/離家這麼遠/);
 T('史迪威沒調到中國',setup('USA','約瑟夫·史迪威','東京',{mon:7}),/鞋子/);T('李宗仁收復本國',setup('CHI','李宗仁','上海',{mon:7}),/老百姓回來/);{const n=setup('JAP','山下奉文','南京',{mon:7})();ok('日本打下南京不放句子',n===null,n)}{const n=setup('GER','埃爾溫·隆美爾','丹佛',{mon:7});ok('小城不說話',PV[pv('丹佛')]>=10||n()===null)}
 T('沒有專屬句的將領用共用句',setup('GER','赫爾曼·霍特','巴黎',{mon:7}),/霍特:「(這裡是巴黎|他們走得很急)/);
 // 使者
 init('GER');declareWar('GER','USA');const U=N_('USA');const say=(k,adv)=>{S.day+=adv;return evSay('USA','GER',pnBlocks('USA','GER'),k)};S.prov[pv('紐約')].c='GER';S.prov[pv('紐約')].capD=S.day-300;
 const a=say('restore',1);ok('第一次沒有上次的條件',!/上次的條件/.test(a.prev),a);const b2=say('restore',91);ok('第二次附上次的條件',/^上次的條件\(.*各自歸還\(我國歸還 1 省\)\n這次的條件/.test(b2.prev)&&EV.second.includes(b2.say),b2);
 S.prov[pv('芝加哥')].c='GER';S.prov[pv('芝加哥')].capD=S.day+5;const c=say('restore',91);ok('丟了芝加哥',/芝加哥/.test(c.say)&&/歸還 1 省[\s\S]*歸還 2 省/.test(c.prev),c);
 U.capMvF=U.capital;U.capital=pv('丹佛');U.capMvD=S.day+3;const d=say('restore',91);ok('剛遷都',/丹佛/.test(d.say),d);const e=say('keep',91);ok('條件變寬',EV.wide.includes(e.say)&&/各自歸還[\s\S]*照現在的戰線\(我國留下 2 省/.test(e.prev),e);
 const seen=[a,b2,c,d,e].map(x=>x.say);for(let i=0;i<10;i++)seen.push(say('keep',91).say);ok('說完一輪之前不重複(12 次)',new Set(seen.slice(0,12)).size===12);ok('沒有留下空格代碼',!seen.some(s=>/[{}]/.test(s)));
 window.showEvent=se;return R});
await p.evaluate(()=>{newGame('GER',{exp:true});UI.started=true;const s=document.querySelector('#start');if(s)s.style.display='none';rebuildIndex();const makePuppetT=()=>{N_('HUN').over='GER';OVERLORD.HUN='GER';for(const[a,b]of[['HUN','USA'],['USA','HUN']])if(!N_(a).war.includes(b))N_(a).war.push(b);S.prov[provByCity('底特律')].c='HUN'};declareWar('GER','USA');const f=c=>{for(const q of[provByCity(c),...NB[provByCity(c)]])if(q<NL&&S.prov[q].c==='USA'){S.prov[q].c='GER';S.prov[q].capD=S.day}};f('紐約');refreshAll();computeSupply();computeAir();makePuppetT();evSay('USA','GER',pnBlocks('USA','GER'),'restore');S.day+=91;f('芝加哥');refreshAll();pnOffer('USA','GER','keep')});
await p.waitForTimeout(800);if(process.argv[2])await p.screenshot({path:process.argv[2]});
// 視窗操作:Enter 不會停戰;接受要再確認;盟友的地分開寫
const st=()=>p.evaluate(()=>({war:atWar('GER','USA'),open:!document.getElementById('modal').hidden,txt:document.getElementById('modal').textContent}));
const ck=(n,c,x)=>r.push((c?'過 ':'錯 ')+n+(x?' '+JSON.stringify(x):''));
const s0=await st();ck('列出美國怎麼想',/美國怎麼想\(滿 50 分/.test(s0.txt)&&/合計/.test(s0.txt));ck('盟友分開寫',/其中我國 \d+ 省、匈牙利 \d+ 省/.test(s0.txt),(s0.txt.match(/其中[^)]*/)||[])[0]);
await p.keyboard.press('Enter');await p.waitForTimeout(200);ck('按 Enter 不會停戰',(await st()).war&&(await st()).open);
await p.evaluate(()=>{window.__autoYes=false});await p.click('#modal [data-i="0"]');await p.waitForTimeout(200);const cf=await p.evaluate(()=>{const e=document.querySelector('[data-yn="0"]');return e&&e.closest('[role=dialog]').textContent});ck('接受前再確認',/立刻和美國停戰/.test(cf||'')&&/匈牙利留下/.test(cf||''),cf);
await p.click('[data-yn="0"]');await p.waitForTimeout(200);ck('再想想 → 還在打,視窗還在',(await st()).war&&(await st()).open);
await p.click('#modal [data-i="0"]');await p.waitForTimeout(200);await p.click('[data-yn="1"]');await p.waitForTimeout(300);ck('確認 → 停戰',!(await st()).war);
console.log(r.join('\n'));console.log('errs',JSON.stringify(errs||[]));await b.close()})().catch(e=>{console.log('ERR',e.message.slice(0,700));process.exit(1)});
