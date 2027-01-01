// 0.95.1 讀檔後的補給:靠制空權維持的海上補給線,存檔再讀檔不能斷
const {open}=require(process.env.H);let bad=0;const ok=(c,m,x)=>{console.log((c?'對 ':'錯 ')+m+' '+JSON.stringify(x??''));if(!c)bad++};
(async()=>{const{b,p}=await open(951);const er=[];p.on('pageerror',e=>er.push(e.message));const r=await p.evaluate(()=>{const o={};window.ask=()=>{};window.showEvent=()=>{};
 newGame('CHI',{exp:true});UI.started=true;UI.evq=[];const C=N_('CHI'),J=N_('JAP'),hi=provByCity('廣島');C.war=['JAP'];J.war=['CHI'];
 const nb=[hi,...NB[hi].filter(q=>q<NL&&P[q].tag==='JAP').slice(0,1)];for(const q of nb)S.prov[q].c='CHI';
 /* 日本艦隊封住附近的海,我方只有制空權 */const Z=new Set();for(const q of nb)for(const z of P[q].s)Z.add(z);for(const i of [provByCity('上海'),provByCity('福岡')])if(i>=0){S.prov[i].c='CHI';for(const z of P[i].s)Z.add(z)}for(const z of[...Z])for(const y of seaNb(z,'CHI'))Z.add(y);
 const f0=S.fleets.find(f=>f.tag==='JAP');S.fleets=S.fleets.filter(f=>f.tag!=='JAP');let id=9e6;for(const z of Z)S.fleets.push({...JSON.parse(JSON.stringify(f0)),id:id++,z,tag:'JAP'});
 const us=S.units.filter(u=>u.tag==='CHI').slice(0,5);for(const u of us){u.p=hi;u.path=[]}for(const u of S.units)if(u.tag==='JAP'&&nb.includes(u.p))u.p=J.capital;
 const on=()=>us.map(u=>S.units.find(x=>x.id===u.id)).filter(u=>inSupply(u)).length,calc=()=>{rebuildIndex();refreshAll();computeSupply()};
 J.wing={};C.wing={};S.zair=null;computeAir();calc();o.none=on();for(const a of AZ)C.wing[a.id]={ftr:5000,cas:0,bmb:0};airDay(true);calc();o.air=on();
 const day=S.day,s=serialize(),t=typeof s==='string'?s:JSON.stringify(s);o.nozair=!('zair'in JSON.parse(t));o.load=applySaveText(t);o.after=on();o.day=S.day===day;o.sup=supAt('CHI',PAZ[hi]);return o});
 ok(r.none===0,'沒有制空權時,敵艦切斷補給',r.none);ok(r.air===5,'有制空權時補給維持',r.air);ok(r.nozair,'存檔不含制空權(讀檔重算)',r.nozair);ok(r.load===true&&r.after===5,'讀檔後補給照舊',[r.load,r.after]);ok(r.sup>.65,'讀檔後制空權照舊',r.sup);ok(!er.length,'沒有錯誤',er.slice(0,2));
 await b.close();process.exit(bad?1:0)})().catch(e=>{console.log('錯 '+e.message.slice(0,600));process.exit(1)});
