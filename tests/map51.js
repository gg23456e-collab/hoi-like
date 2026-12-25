/* 0.51:手動命令一直有效;1936 年的省份歸屬;舊存檔維持原歸屬 */
const {open}=require(process.env.H||'./sim/h.js');
(async()=>{const {b,p}=await open(692);console.log(await p.evaluate(()=>{window.showEvent=()=>{};const o=[],ok=(n,c,x)=>o.push((c?'PASS ':'FAIL ')+n+(x!=null?' | '+x:''));const c=n=>{for(let i=0;i<NL;i++)if(pname(i)===n)return i};
 const ng=t=>{newGame(t,{exp:true});rebuildIndex();computeSupply();computeAir();return N_(t)};
 let N=ng('ENG');const w=(n,t)=>ok(n+' 屬 '+t,S.prov[c(n)]&&S.prov[c(n)].c===t&&S.prov[c(n)].o===t,S.prov[c(n)]&&S.prov[c(n)].c);
 for(const[n,t]of[['伊茲密爾','TUR'],['埃爾祖魯姆','TUR'],['特拉布宗','TUR'],['迪亞巴克爾','TUR'],['哈卡里','TUR'],['馬拉什','TUR'],['阿倫施泰因','GER'],['安曼','ENG'],['亞丁','ENG'],['沙那','YEM'],['聖約翰斯','ENG'],['布干維爾','AST']])w(n,t);
 ok('葉門、希臘、沙烏地都有首都',['YEM','GRE','SAU','IRQ','TUR'].every(t=>N_(t)&&N_(t).capital!=null&&S.prov[N_(t).capital].c===t),['YEM','GRE','SAU'].map(t=>pname(N_(t).capital)).join('、'));
 const G={};for(const u of S.units)if(!u.sea&&!friendly(u.tag,u.p))G[u.tag]=1;ok('開局沒有部隊站在別國土地上',!Object.keys(G).length,Object.keys(G).join());
 /* 舊存檔 */const j=JSON.parse(JSON.stringify(S));delete j.ownV;for(const[i]of MAP_OWN)j.prov[i].o=j.prov[i].c=P[i].tag0;ok('舊存檔維持原歸屬',applySaveText(JSON.stringify(j))!==false&&P[155].tag==='SOV'&&P[976].name===P[976].name0);ng('ENG');ok('重新開局恢復修正',P[155].tag==='TUR');
 /* 手動 */N=ng('FRA');declareWar('GER','FRA',{force:true});rebuildIndex();const A=N.armies.slice().sort((a,b)=>armyUnits(N,b).length-armyUnits(N,a).length)[0];A.front={tgt:'GER'};A.obj=null;const u=armyUnits(N,A)[0],d=c('里昂');UI_.units=[u];const r=orderUnits([u],d);markManual([u]);for(let i=0;i<40&&u.path.length;i++)step();const at=u.p;N.autoDef=false;A.obj=c('薩爾布呂肯');for(let i=0;i<8;i++)step();ok('換目標後手動的師不被拉走',r.ok===1&&at===d&&u.man&&u.p===d,pname(u.p)+' man '+u.man);
 UI_.tab='army';UI_.started=true;renderPane(true);const x=document.querySelector(`#pane [data-act="unmana"][data-k="${A.id}"]`);if(x)x.click();ok('集團軍卡片可以全部交還',!!x&&!u.man);
 return o.join('\n')}).catch(e=>String(e).slice(0,700)));console.log('errs',JSON.stringify((p._errs||[]).slice(0,3)));await b.close()})()
