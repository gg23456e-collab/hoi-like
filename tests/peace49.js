// 0.49 和談:統一戰線的地方勢力自己表態;視窗文字寫國名、總數、代價
const {open}=require(process.env.H||'./sim/h.js');
(async()=>{const {b,p}=await open(1);const out=await p.evaluate(()=>{const R=[],ok=(c,m)=>R.push((c?'PASS ':'FAIL ')+m),se=window.showEvent;let got='';
 const start=(cut,weak)=>{newGame('CHI',{exp:true});UI.started=true;computeSupply();rebuildIndex();computeAir();window.ask=()=>{};window.showEvent=(a,t,x,o,v)=>{got=x+(v&&v.html||'')+(v&&v.confirm||'')};
  S.fac.CN={n:'中國統一戰線',leader:'CHI',m:[],c:'#5a7fc0'};for(const t of['CHI','SHX','GXC','YUN'])joinFaction(t,'CN');for(const t of['CHI','SHX','GXC','YUN'])if(!atWar('JAP',t))declareWar('JAP',t,{force:true});
  const take=(t,n)=>{let k=0;for(let i=0;i<NL&&k<n;i++)if(P[i].tag===t&&S.prov[i].c===t&&i!==N_(t).capital){S.prov[i].c='JAP';k++}return k};take('CHI',4);if(cut)take('YUN',cut);refreshAll()};
 const own=()=>S.prov.filter((q,i)=>i<NL&&P[i].tag==='YUN'&&q.o==='JAP').length;
 // 沒割到地:跟著停戰
 start(0);ok(pnVotes('CHI','JAP',pnBlocks('JAP','CHI'),'keep').length===0,'沒割到地不必表態');pnDo('JAP','CHI','keep');ok(!atWar('CHI','JAP')&&!atWar('YUN','JAP')&&N_('YUN').fac==='CN','沒割到地的跟著停戰,留在統一戰線');
 // 割到地,反對
 start(1);let bl=pnBlocks('JAP','CHI'),v=pnVotes('CHI','JAP',bl,'keep')[0];ok(v&&v.m==='YUN'&&!v.ok&&v.n===1,'剛開戰的雲南反對割地:'+(v&&v.tot));
 pnOffer('JAP','CHI','keep');ok(/反對:條約包含雲南 1 省/.test(got)&&/雲南反對:會退出統一戰線/.test(got),'視窗與確認文字寫出雲南反對');ok(/日本留下 4 省/.test(got)&&/共 4 省/.test(got),'條件與清單只算真的會割讓的 4 省');ok(!/對方/.test(got),'視窗沒有「對方」:'+(got.match(/.{12}對方.{8}/)||[''])[0]);ok(/其他代價/.test(got)&&/就越願意談/.test(got)&&/可能只肯各自歸還/.test(got),'寫出其他代價,以及使者的條件為什麼會變');
 ok(!pnBase('JAP','CHI').some(r=>/對方/.test(r[0])),'分數表寫國名');
 pnDo('JAP','CHI','keep');ok(!atWar('CHI','JAP')&&atWar('YUN','JAP')&&!N_('YUN').fac&&own()===0,'反對的退出戰線繼續打,地沒割');ok(!atWar('GXC','JAP')&&!atWar('CHI','YUN'),'桂系跟著停戰;國民政府和雲南沒有交戰');
 // 割到地,接受(僵持很久、接近投降)
 start(1);const k=[ 'YUN','JAP'].sort().join('-');S.warStart[k]=S.day-900;const si0=window.surrenderInfo;window.surrenderInfo=n=>n.tag==='YUN'?Object.assign({},si0(n),{total:90,thr:100}):si0(n);
 v=pnVotes('CHI','JAP',pnBlocks('JAP','CHI'),'keep')[0];ok(v&&v.ok,'快撐不住的雲南接受:'+(v&&v.tot));if(v&&v.ok){pnDo('JAP','CHI','keep');ok(!atWar('YUN','JAP')&&own()===1&&N_('YUN').fac==='CN','接受的跟著簽字,地割讓')}window.surrenderInfo=si0;
 // 各自歸還:不必表態
 start(1);ok(pnVotes('CHI','JAP',pnBlocks('JAP','CHI'),'restore').length===0,'各自歸還不必表態');pnDo('JAP','CHI','restore');ok(!atWar('YUN','JAP')&&own()===0,'歸還後一起停戰');
 // 盟友投降會暫停提醒
 start(0);let ap=[];window.autoPauseHit=(a,m)=>ap.push(a+m);capitulate('SHX','JAP');ok(ap.some(x=>/^ally.*山西/.test(x)),'統一戰線的山西投降會通知並暫停:'+ap.join('|').slice(0,80));window.showEvent=se;return R.join('\n')});
 console.log(out);console.log('errs',JSON.stringify(p._errs||[]));await b.close()})();
