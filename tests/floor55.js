// 兵不夠守時,主攻集結、集中攻勢不能把別處抽到守備需求以下(H=… APP=… node tests/floor55.js)
// 分兵計畫 dpPlan 只有守備夠分時才會算:那次分兵沒有算 dpPlan = 兵不夠守
const {open}=require(process.env.H||'./sim/h.js');(async()=>{const{b,p}=await open(1188);const er=[];p.on('pageerror',e=>er.push(e.message));
const R=await p.evaluate(()=>{window.ask=()=>{};window.showEvent=()=>{};newGame('SWI',{exp:true});UI.started=true;rebuildIndex();refreshAll();computeSupply();computeAir();
 const pl=new Set(),o=window.dpPlan,mf=window.mainFocus;let cur=null,L=[];window.dpPlan=function(N){pl.add(N.tag);return o.apply(this,arguments)};
 const run=c=>{window.CAPT=c;let short=0,cut=0;window.mainFocus=function(N){cur=N;N._chk=!pl.has(N.tag);pl.delete(N.tag);return mf.apply(this,arguments)};
  for(let i=0;i<100;i++){for(const N of Object.values(S.nations))delete N._chk;step();for(const N of Object.values(S.nations))if(N._chk){short++;if((N._mfFrom||[]).length||(N._spFrom||[]).length)cut++}}return[short,cut]};
 if(!atWar('JAP','CHI'))declareWar('JAP','CHI',{force:true});declareWar('GER','POL',{force:true});declareWar('GER','FRA',{force:true});const s=serialize();const a=run('');applySaveText(s);const b=run('oldfloor');window.CAPT='';
 return[(a[0]>20?'過 ':'錯 ')+'有遇到兵不夠守的分兵 '+a[0],(a[1]===0?'過 ':'錯 ')+'兵不夠守時沒有抽兵 '+a[1],(b[1]>0?'過 ':'錯 ')+'舊規則會抽 '+b]});
console.log(R.join('\n'));if(er.length)console.log('ERR',er.slice(0,3));await b.close()})().catch(e=>{console.log('ERR',e.message.slice(0,400));process.exit(1)})
