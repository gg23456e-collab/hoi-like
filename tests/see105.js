// 0.81.0:和會裡別國的點數只看得到大概,電腦也一樣(H=… APP=… node tests/see105.js)
const {open}=require(process.env.H||'./sim/h.js');(async()=>{const{b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message));p.on('console',m=>m.type()==='error'&&er.push(m.text()));
console.log(await p.evaluate(()=>{const R=[],ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x===undefined?0:x));window.ask=()=>{};window.showEvent=()=>{};
 newGame('GER',{exp:true});UI.started=true;UI.evq=[];rebuildIndex();refreshAll();computeSupply();computeAir();declareWar('GER','BEL',{force:true});for(let i=0;i<NL;i++)if(P[i].tag==='BEL')S.prov[i].c='GER';rebuildIndex();refreshAll();capitulate('BEL','GER');const c=S.conf;if(!UI.confOn)confOpen();
 c.parts=['GER','ITA','SOV'];Object.assign(c.pts,{GER:643,ITA:164,SOV:12});Object.assign(c.pts0,{GER:643,ITA:164,SOV:193});c.decl.ITA={};c.decl.SOV={};c.keep.ITA={};c.keep.SOV={};for(const L of c.lots)L.by=null;c.cashed={ITA:37};c.decl.GER={};c.stage='bid';confRender();
 const t=document.getElementById('conf').innerText;ok('自己的是確切數字',t.includes('643'));ok('別國寫大概',/約 150/.test(t)&&/不到 25/.test(t)&&/約 200/.test(t));ok('畫面沒有確切數字',!/\b(164|193)\b/.test(t)&&!/兌現 \+37/.test(t)&&/有兌現/.test(t));
 ok('電腦看別國也是大概',confSee(c,'SOV','ITA')===150&&confSee(c,'ITA','ITA')===164&&confSee(c,'ITA','GER')===650,[confSee(c,'SOV','ITA'),confSee(c,'ITA','GER')]);window.CAPT='oldsee';ok('關掉時是確切數字',confSee(c,'SOV','ITA')===164);window.CAPT=undefined;
 const b=confBidsAI(c,'ITA');ok('電腦出價不超過自己的點數',Object.values(b).reduce((s,x)=>s+x,0)<=164,b);
 return R.join('\n')}));if(er.length)console.log('ERR',er.slice(0,4));await b.close()})().catch(e=>{console.log('ERR',(e.stack||e.message).slice(0,900));process.exit(1)})
