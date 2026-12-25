// 法國試玩回報的修正(0.49):舊紀錄的國名、投降後的戰報、慕尼黑說明、交戰雙方不算同一隊
const {open}=require(process.env.H);(async()=>{const {b,p}=await open(1);
const R=await p.evaluate(()=>{const R=[],ok=(n,c,v)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(v));
 const init=(t,y,m,d)=>{newGame(t,{exp:true});UI.started=true;S.day=dayOf(y,m,d);computeSupply();rebuildIndex();computeAir();window.ask=()=>{};window.showEvent=()=>{}};
 const find=n=>P.findIndex((q,k)=>k<NL&&pname(k)===n);
 // 1 國名
 init('FRA',1941,10,1);{const x=find('史特拉斯堡');cityInit();S.prov[x].c='GER';cityScan('f',x,'GER');const G=N_('GER');const a=cityLog(x).pop().s;S.day+=900;G.over='FRA';G.pup='FRA';const c=cityLog(x).pop().s;ok('改名後舊紀錄不變',a===c&&/被德國攻下/.test(c)&&nm('GER')!=='德國',[a,c,nm('GER')]);
  S.city.L[x][S.city.L[x].length-1].length=5;S.caps=[{t:'GER',d:S.day-1}];ok('舊存檔:投降前用本名',/被德國攻下/.test(cityLog(x).pop().s),cityLog(x).pop().s);
  S.prov[x].c='FRA';cityScan('f',x,'FRA');ok('附屬國時期記附屬國的名字',cityLog(x).pop().s.includes(nm('GER')),cityLog(x).pop().s)}
 // 2 三方
 const place=(t,p0,n)=>{const u=S.units.filter(u=>u.tag===t&&!u.sea&&u.type==='inf'&&!u._t).slice(0,n);for(const x of u){x._t=1;x.p=p0;x.path=[];x.att=null;x.org=1;x.str=1;x.hg=null}return u};
 init('FRA',1940,5,1);{declareWar('GER','FRA',{force:true});declareWar('GER','BEL',{force:true});if(!atWar('FRA','BEL'))declareWar('FRA','BEL',{force:true});refreshAll();const E=NB[find('史特拉斯堡')]?P.findIndex((q,k)=>k<NL&&q.tag==='BEL'&&NB[k].some(x=>x<NL&&S.prov[x].c==='GER')&&NB[k].some(x=>x<NL&&S.prov[x].c==='FRA')):-1;
  if(E<0)ok('找得到三方交界',false,E);else{for(const u of S.units)if(u.p===E)u.p=N_('BEL').capital===E?u.p:N_('BEL').capital;const g=NB[E].find(x=>x<NL&&S.prov[x].c==='GER'),f=NB[E].find(x=>x<NL&&S.prov[x].c==='FRA');const G=place('GER',g,5),F=place('FRA',f,3);place('BEL',E,4);for(const u of[...G,...F]){u.att=E;u.path=[E]}rebuildIndex();battles();const bt=S.battles.find(x=>x.E===E),T=[...new Set(bt.us.map(u=>u.tag))];ok('交戰雙方不算同一隊',T.length===1&&T[0]==='GER',T);ok('另一方的命令取消',F.every(u=>u.att==null),F.map(u=>u.att))}}
 // 3 投降後的戰報
 for(const real of[true,false]){init('FRA',1940,5,1);declareWar('FRA','GER',{force:true});refreshAll();const f=P.findIndex((q,k)=>k<NL&&S.prov[k].c==='FRA'&&NB[k].some(x=>x<NL&&S.prov[x].c==='GER')),E=NB[f].find(x=>x<NL&&S.prov[x].c==='GER');for(const u of S.units)if(u.p===E)u.p=N_('GER').capital;const F=place('FRA',f,5),G=place('GER',E,3);rebuildIndex();cityInit();for(const u of F)u.att=E;battles();S.day+=5;for(const u of F)u.att=E;battles();const t=BT.get(E);
  for(const u of G)u.p=N_('GER').capital;for(const u of F)u.att=null;rebuildIndex();if(real){S.prov[E].c='FRA';cityScan('f',E,'FRA')}
  const N=N_('GER');N.war=N.war.filter(x=>x!=='FRA');N_('FRA').war=N_('FRA').war.filter(x=>x!=='GER');N.over='FRA';N.pup='FRA';if(!real){S.prov[E].c='FRA';cityScan('c',E)}S.day++;const n0=(S.btLog||[]).length;btFinish();const r=(S.btLog||[]).slice(n0)[0];
  if(real)ok('真的打下來:照樣寫成功,用當時的國名',!!r&&r.won&&btLine(r).includes(' 德國 ')&&!/全是盟軍/.test(btLine(r)),r&&btLine(r).slice(0,130));else ok('投降後才交出來:不寫戰報',!r,r&&btHead(r))}
 // 4 慕尼黑
 init('FRA',1938,8,31);{const O=[];const oP=window.autoPauseHit;window.autoPauseHit=(k,t)=>O.push(t);if(!N_('FRA').guar.includes('CZE'))N_('FRA').guar.push('CZE');window.ask=(t,ti,tx,o)=>{if(ti==='慕尼黑會議')o[1][1]()};EVX.munich.run();const m=O.find(x=>/捷克/.test(x)&&/我國/.test(x));ok('慕尼黑拒絕:寫自己的決定',!!m&&/我國在慕尼黑會議拒絕/.test(m)&&!/自動發生/.test(m),m);ok('英國真的參戰,視窗也這樣寫',atWar('ENG','GER')&&/英國也一起參戰/.test(m)&&!/同陣營的英國/.test(m),atWar('ENG','GER'));ok('旗標清掉',S._gOwn===undefined&&S._gWith===undefined);window.autoPauseHit=oP}
 return R});
console.log(R.join('\n'));console.log('errs',JSON.stringify(p._errs||[]));await b.close()})()
