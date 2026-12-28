// 0.65.2:海戰戰報註明沒有和我國交戰的國家
const {open}=require(process.env.H);(async()=>{const{b,p}=await open(652);const R=await p.evaluate(()=>{const o=[];const ok=(n,c,x)=>o.push((c?'過 ':'錯 ')+n+(c?'':' '+JSON.stringify(x)));
  newGame('ENG',{exp:true});UI.started=true;computeSupply();rebuildIndex();const z=S.fleets.find(f=>f.tag==='ENG').z;if(!allied('ENG','FRA'))joinFaction('FRA',N_('ENG').fac);
  const war=(a,b)=>{if(!atWar(a,b)){N_(a).war.push(b);N_(b).war.push(a)}};war('ENG','GER');war('FRA','GER');war('FRA','SOV');
  const run=(tags,pw)=>{S.navB={[z]:{d:S.day-2,seen:S.day-1,tags,pw,loss:{GER:{ss:3},SOV:{ss:2}}}};S.log=[];navalNews();return S.log.map(l=>l.msg).join('')};
  const a=run(['FRA','ENG','GER','SOV'],['GER']);ok('有沒交戰的國家:註明',a.includes('我國沒有和蘇聯交戰。')&&!a.includes('德國交戰'),a);
  const c=run(['ENG','GER'],['GER']);ok('都在交戰:不寫',c.length>0&&!c.includes('我國沒有和'),c);const d=run(['FRA','SOV'],[]);ok('我國沒參戰:照舊',d.includes('我國艦隊未參戰')&&!d.includes('我國沒有和'),d);
  const e=run(['ENG','FRA','GER','SOV'],['GER','SOV']);ok('打完才停戰:不寫',!e.includes('我國沒有和'),e);return o.join('\n')});console.log(R);console.log(JSON.stringify((p._errs||[]).slice(0,3)));await b.close()})()
