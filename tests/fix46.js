// 0.46 的六個修正。用法:H=<repo>/tests/sim/h.js APP=<repo>/app node tests/fix46.js
const {open}=require(process.env.H||'./sim/h.js');(async()=>{const{b,p}=await open(1);p.setDefaultTimeout(0);const er=[];p.on('pageerror',e=>er.push(e.message.slice(0,200)));p.on('console',m=>{if(m.type()==='error')er.push(m.text().slice(0,200))});
console.log(await p.evaluate(()=>{const out=[],ok=(c,t)=>out.push((c?'過 ':'錯 ')+t);window.showEvent=(t,ti,x,o)=>{try{o&&o[o.length-1][1]()}catch(e){}};window.confOpen=()=>{S._co=(S.battles||[]).map(b=>pname(b.E));};
 const ng=me=>{newGame(me,{exp:true});UI.started=true;rebuildIndex();refreshAll();computeSupply();computeAir();step()};const war=(a,c)=>{N_(a).war.push(c);N_(c).war.push(a);S.warStart[[a,c].sort().join('-')]=S.day},last=n=>S.chron.slice(-n).map(c=>c.msg).join(' | ');
 // 1、2 日本投降(由美國打下)
 ng('USA');S.nations.JAP.focus.done.push('jap_tojo');step();const L0=N_('JAP').leader;war('USA','JAP');const tk=ltrP('東京');for(let i=0;i<NL;i++)if(S.prov[i].o==='JAP'&&i%3)S.prov[i].c='USA';S.prov[tk].c='USA';S.battles=[{E:tk,at:'USA',ds:S.units.filter(u=>u.tag==='JAP'&&!u.sea).slice(0,2)}];refreshAll();
 capitulate('JAP');ok(!(S.battles||[]).some(b=>b.E===tk),'投降當下戰鬥清單清掉');if(S.conf){const c=S.conf;S.conf=null;try{confApply(c)}catch(e){out.push('confApply '+e.message)}}
 for(let i=0;i<5;i++)step();ok(N_('JAP').leader!=='東條英機',`投降前 ${L0} → 投降後 ${N_('JAP').leader}(${N_('JAP').alive?'還在':'不在'})`);
 // 4 編年史
 ng('CHI');war('CHI','ITA');const ro=ltrP('羅馬'),mi=ltrP('米蘭');S.prov[ro].c=S.prov[mi].c='CHI';step();N_('CHI').war=[];N_('ITA').war=N_('ITA').war.filter(t=>t!=='CHI');S.prov[ro].c='ITA';step();ok(/羅馬交還義大利/.test(last(4))&&!/羅馬被/.test(last(6)),'停戰歸還 '+last(1));
 war('CHI','ITA');capture(mi,'ITA');step();ok(/米蘭被義大利奪回/.test(last(4)),'打下來的照舊 '+last(1));
 const bp=ltrP('北平');war('CHI','JAP');capture(bp,'JAP');step();ok(/北平失守/.test(last(4)),'本國失守照舊 '+last(1));
 // 5 併入
 ng('CHI');joinFaction('GXC',N_('CHI').fac||(S.fac.CU={n:'中國統一戰線',m:['CHI'],leader:'CHI'},N_('CHI').fac='CU'));const n0=S.log.length,ap=[];const oa=window.autoPauseHit;window.autoPauseHit=(k,m)=>ap.push(k+m);annex('CHI','GXC');window.autoPauseHit=oa;ok(!ap.some(m=>/退出了/.test(m))&&!S.log.slice(0,8).some(l=>/退出了/.test(l.msg)),'我國併入盟友不寫退出 '+ap.join('/')+S.log[0].msg);
 // 6
 ng('ENG');{const u=S.units.filter(x=>x.tag==='ENG').slice(0,5);for(const x of u)x.sea={dst:x.p,days:9,route:[]};const n=S.units.filter(x=>x.tag==='ENG').length;const h=[...document.querySelectorAll('*')].length;document.getElementById('reportb').click();const t=document.getElementById('rep').textContent;const m=t.match(/師團 [^·]*?(\d+)(?=勝利點| ·|$|\s|殲)/);out.push('師團 '+n+' / 報告 '+(t.match(/師團 .{0,14}/)||[''])[0])}
 // 領袖不往回退、費米、巴伐利亞攻勢
 ng('FRA');war('FRA','GER');S.day+=800;S.warStart['FRA-GER']=S.day-200;const F=N_('FRA');p2LeaderCheck(F);const a=F.leader;F.war=[];N_('GER').war=[];p2LeaderCheck(F);ok(a==='雷諾'&&F.leader==='雷諾','法國停戰後 '+a+' → '+F.leader);
 ng('ITA');S.day=dayOf(1941,8,1);const fe=PEOPLE2.ITA.adv.find(x=>x.id==='ITA_fermi'),I=N_('ITA');const G=N_('GER');for(const X of[I,G]){if(X.fac)leaveFaction(X.tag);}S.fac.T={n:'測',m:['ITA','GER'],leader:'ITA'};I.fac=G.fac='T';ok(fe.out.c(I),'和德國同陣營照舊離開');G.over='FRA';ok(!fe.out.c(I),'德國是傀儡時不離開');G.over=null;
 {I.focus.done.push('ita_stresa');const S0=PEOPLE2&&typeof CND!=='undefined';leaveFaction('GER');const c=CND.atWarWith('GER');ok(!c.f(I),'沒和德國交戰時條件不成立');war('ITA','GER');ok(c.f(I),'交戰時成立')}
 return out.join('\n')}));console.log('errs',JSON.stringify([...new Set(er)]));await b.close();process.exit(0)})().catch(e=>{console.log('ERR',e.message.slice(0,500));process.exit(1)})
