// 歸還土地(0.48)。用法:H=.../tests/sim/h.js APP=.../app node tests/retland.js [截圖路徑]
const {open}=require(process.env.H);(async()=>{const {b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message.slice(0,200)));
console.log(await p.evaluate(()=>{const R=[],ok=(c,t)=>R.push((c?'過 ':'錯 ')+t);window.ask=()=>{};window.showEvent=()=>{};
 const ng=t=>{newGame(t,{exp:true});UI.started=true;const s=document.getElementById('start');if(s)s.hidden=true;rebuildIndex();refreshAll();computeSupply();computeAir()};
 const core=t=>[...Array(NL).keys()].filter(i=>P[i].tag===t&&S.prov[i].o===t);
 ng('GER');ok(!retList('GER','POL').length,'沒有拿過就沒有可還的');const L=core('POL').slice(0,14);for(const i of L){S.prov[i].o='GER';S.prov[i].c='GER'}S.prov[L[0]].o='POL';refreshAll();
 ok(retList('GER','POL').length===14,'佔領中和已吞併的都列出');
 const u=S.units.filter(u=>u.tag==='GER'&&!u.sea).slice(0,3);for(const x of u)x.p=L[1];rebuildIndex();S.wt=40;const f0=N_('POL').cMil+N_('POL').cCiv,i0=S.fac.AX&&S.fac.AX.leader==='GER'?inviteScore('POL','AX').s:null;
 let r=retLand('GER','POL',L.slice(0,4));ok(r.ok&&r.n===4&&S.wt===38,'還 4 省,緊張度 −2');ok(L.slice(0,4).every(i=>S.prov[i].o==='POL'&&S.prov[i].c==='POL'),'擁有者和控制者都還給波蘭');
 ok(u.every(x=>S.prov[x.p].c==='GER')&&r.mv===3,'3 個師撤到 '+[...new Set(u.map(x=>pname(x.p)))].join('、'));
 if(i0!=null){const s=inviteScore('POL','AX');ok(s.parts.some(x=>/歸還過/.test(x[0])&&x[1]===10)&&s.s>=i0+9-1,'加入意願 '+i0+' → '+s.s)}
 ok(!retLand('GER','POL',L.slice(0,4)).ok,'還過的不能重複還');for(const i of core('CZE').slice(0,3))S.prov[i].o=S.prov[i].c='GER';
 for(const i of core('AUS')){S.prov[i].o=S.prov[i].c='GER'}for(const i of core('POL').slice(4))S.prov[i].o=S.prov[i].c='GER';const all=retList('GER','POL');S.wt=40;r=retLand('GER','POL',all);ok(all.length>10&&S.wt===35,`一次還 ${all.length} 省,緊張度最多 −5`);
 S.prov[L[0]].o=S.prov[L[0]].c='GER';declareWar('GER','POL',{force:true});ok(/正在和我國交戰/.test(retWhy('GER','POL')),retWhy('GER','POL'));
 ng('GER');const a=S.fac.AX&&S.fac.AX.m.find(x=>x!=='GER')||null;const nb=core('NET')[0];S.prov[nb].o=S.prov[nb].c='GER';S.fac[N_('GER').fac].m.push('ITA');N_('ITA').fac=N_('GER').fac;N_('ITA').war=['NET'];N_('NET').war=['ITA'];ok(/和我國盟友義大利交戰/.test(retWhy('GER','NET')),retWhy('GER','NET'));
 /* 法國只剩維琪 */ng('GER');const pa=provByCity('巴黎'),V=core('FRA').filter(i=>i!==pa);makeNation('VIC');for(const i of V.slice(0,5)){S.prov[i].o=S.prov[i].c='VIC'}for(const i of [...V.slice(5),pa]){S.prov[i].o=S.prov[i].c='GER'}ok(!retList('GER','VIC').length,'法國還在:不還給維琪');N_('FRA').alive=false;ok(retList('GER','VIC').includes(pa)&&!retList('GER','FRA').length,'只剩維琪:巴黎還給維琪');
 /* 附屬國不降緊張度;同陣營部隊留在原地 */ng('GER');const c=core('AUS').slice(0,3);for(const i of c)S.prov[i].o=S.prov[i].c='GER';N_('AUS').over='GER';S.wt=40;retLand('GER','AUS',c);ok(S.wt===40,'還給附屬國,緊張度不變');
 ng('ENG');const d=core('FRA').find(i=>PV[i]>0);S.prov[d].o=S.prov[d].c='ENG';const e=S.units.find(u=>u.tag==='ENG'&&!u.sea);e.p=d;rebuildIndex();const q=retLand('ENG','FRA',[d]);ok(q.ok&&q.mv===0&&e.p===d,'對方是盟友:部隊留在原地');
 ok(!retList('ENG','GER').length,'第三國的省份不列');
 ng('GER');for(const i of core('POL').slice(0,9))S.prov[i].o=S.prov[i].c='GER';refreshAll();UI.dipSel='POL';for(let i=0;i<3;i++)step();return R.join('\n')}));
await p.evaluate(()=>{document.querySelector('[data-tab="dip"]').click()});await p.waitForTimeout(200);await p.evaluate(()=>{UI.dipSel='POL';document.querySelector('[data-act="retland"]').click()});await p.waitForTimeout(200);
/* 0.96.1 起已經擁有的省預設不勾:先全選 */await p.click('[data-rall="1"]');await p.click('[data-rp]');if(process.argv[2])await p.screenshot({path:process.argv[2]});
console.log(await p.evaluate(()=>{const t=document.getElementById('retsum').textContent;return(/歸還 8 \/ 9 省/.test(t)&&/−4/.test(t)?'過 ':'錯 ')+t.replace(/\n/g,' ')}));await p.click('[data-rgo]');
console.log(await p.evaluate(()=>(retList('GER','POL').length===1&&!UI.evOpen?'過 ':'錯 ')+'按下歸還,剩 1 省'));
console.log('errs',JSON.stringify(er));await b.close()})().catch(e=>{console.log('ERR',e.message.slice(0,900));process.exit(1)});
