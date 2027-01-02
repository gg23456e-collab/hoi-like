// 0.105.1:被俘盟軍回家的信(H=… APP=… node tests/part1051.js)
const {open}=require(process.env.H||'./sim/h.js');(async()=>{const{b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load/.test(m.text()))er.push(m.text())});
console.log(await p.evaluate(()=>{const R=[],ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x===undefined?0:x));window.showEvent=()=>{};window.autoPauseHit=()=>{};window.ask=function(t,ti,tx,o,d){try{(o[d||0]||o[0])[1]()}catch(e){}};
 newGame('ROM',{exp:true});UI.started=true;UI.evq=[];rebuildIndex();computeSupply();const q=()=>ltrS().q.find(x=>x.id==='pow_home');
 declareWar('GER','ROM');declareWar('GER','ENG');declareWar('GER','RAJ');{const k=N_('ENG').fac;for(const t of['ROM','RAJ'])if(N_(t).fac!==k)joinFaction(t,k,true)}
 const C=N_('ROM').capital,G=S.units.filter(u=>u.tag==='RAJ'&&!u.sea),E=S.units.filter(u=>u.tag==='ENG'&&!u.sea);G.slice(0,3).forEach(u=>{u.p=C;u.path=[]});E.slice(0,1).forEach(u=>{u.p=C;u.path=[]});
 for(let i=0;i<NL;i++)if(S.prov[i].o==='ROM'&&NB[C].includes(i))S.prov[i].c='GER';rebuildIndex();ok('印度和英國是盟友',withus('RAJ','ROM')&&withus('ENG','ROM'));
 const sv=JSON.stringify(S);capitulate('ROM');ok('真的投降一次:記下被俘和抓走他們的國家',S.pow&&S.pow.m.RAJ&&S.pow.m.RAJ.n>0&&S.pow.m.RAJ.by==='GER',S.pow);applySaveText(sv);UI.evq=[];
 const out=evacAllies('ROM');pwMark('ROM','GER',{RAJ:{lost:8},ENG:{lost:4},CAN:{lost:0}});ok('投降時算得出各國去處',out.RAJ&&out.RAJ.land+out.RAJ.sea+out.RAJ.lost===3,out);ok('記下被俘',S.pow.m.RAJ.n===8&&!S.pow.m.CAN,S.pow);
 pwDay();ok('還在打仗:不寄',!q());N_('ROM').war=[];for(const X of Object.values(S.nations))X.war=X.war.filter(t=>t!=='ROM');S.day+=40;pwDay();S.day+=31;pwDay();ok('抓走他們的國家還在和印度打:不寄',!q());
 for(const X of Object.values(S.nations))X.war=[];pwDay();ok('剛停戰:先等 30 天',!q());S.day+=30;pwDay();const a=q();ok('由被俘最多的印度寄',a&&a.t==='RAJ'&&a.x.includes('8 個師')&&a.x.includes('上船回印度')&&a.x.includes('用貴國的話'),a);ok('寫總數',a.w.includes('12 個師'),a.w);
 ltrS().q=[];S.day+=90;pwDay();ok('一局只有一次',!q());S.player='USA';ok('同語言換一句',!pwTxt('ENG',4).includes('貴國的話')&&pwTxt('ENG',4).includes('走得太急'),pwTxt('ENG',4));S.player='YUG';ok('同一塊陸地坐火車',pwTxt('GRE',2).includes('上了火車,回希臘'),pwTxt('GRE',2));
 S.player='ROM';pwMark('FRA','GER',{ENG:{lost:3}});ok('別國投降不記',S.pow.m.ENG.n===4);return R.join('\n')}));console.log('errs',JSON.stringify(er));await b.close()})().catch(e=>{console.log('錯 '+e.message.slice(0,500));process.exit(1)})
