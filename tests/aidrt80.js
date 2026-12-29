// 援助先海路再陸路
const {open}=require(process.env.H);(async()=>{const{b,p}=await open(80);const R=await p.evaluate(()=>{const o=[];const ok=(n,c,x)=>o.push((c?'過 ':'錯 ')+n+(c?'':' '+JSON.stringify(x)));window.ask=()=>{};newGame('ENG',{exp:true});UI.started=true;computeSupply();rebuildIndex();computeAir();
 const Z=()=>{_AR={d:-1,s:null,m:null}};S.fac.T={n:'測試',leader:'ENG',m:['ENG','CZE']};
 const f0=N_('ENG').fac,fk=f0||'AL';if(!S.fac[fk])S.fac[fk]={n:'同盟國',leader:'ENG',m:['ENG']};const jn=t=>{if(!S.fac[fk].m.includes(t))S.fac[fk].m.push(t);N_(t).fac=fk};N_('ENG').fac=fk;if(!S.fac[fk].m.includes('ENG'))S.fac[fk].m.push('ENG');delete S.fac.T;
 jn('CZE');Z();const r1=aidRoute('ENG','CZE');ok('捷克被圍在內陸:不通',!r1.days,r1);o.push(r1.why);
 jn('ROM');Z();const r2=aidRoute('ENG','CZE');ok('羅馬尼亞是盟友:先海路再陸路',r2.days>34&&r2.via!=null&&P[r2.via].s.length>0,r2);o.push(r2.days+' 天,經 '+(r2.via!=null&&pname(r2.via)+' '+S.prov[r2.via].c));
 const r3=aidRoute('CZE','ENG');ok('反方向也通',r3.days>0&&r3.via!=null,r3);const r4=aidRoute('ENG','FRA');ok('雙方有港口:照舊',r4.days&&r4.via==null,r4);
 S.warStart=S.warStart||{};declareWar('GER','ROM',{force:true});Z();window.CAPT='oldaidrt';ok('關閉後照舊',!aidRoute('ENG','CZE').days);window.CAPT='';return o.join('\n')});console.log(R);console.log(JSON.stringify((p._errs||[]).slice(0,3)));await b.close()})()
