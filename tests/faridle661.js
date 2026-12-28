// 0.66.1:海外閒置不算看守邊境的師
const {open}=require(process.env.H);(async()=>{const{b,p}=await open(661);
 const R=await p.evaluate(()=>{const o=[];const ok=(n,c,x)=>o.push((c?'過 ':'錯 ')+n+(c?'':' '+JSON.stringify(x)));
  const setup=(city,keep)=>{newGame('ENG',{exp:true});UI.started=true;computeSupply();const N=N_('ENG');if(!allied('ENG','FRA'))joinFaction('FRA',N.fac);N.war=['ETH'];N_('ETH').war=[...new Set([...N_('ETH').war,'ENG'])];/* 非洲有交戰前線,法國境內的師就是「海外」 */const at=provByCity(city);const us=S.units.filter(u=>u.tag==='ENG').slice(0,20);const af=us.splice(0,3);const kh=provByCity('喀土穆')>=0?provByCity('喀土穆'):S.prov.findIndex((q,i)=>i<NL&&q.c==='ENG'&&NB[i].some(x=>x<NL&&S.prov[x].c==='ETH'));for(const u of af){u.p=kh;u.path=[];u.sea=null}window._n=us.length;
    for(const u of us){u.p=at;u.path=[];u.sea=null}if(!keep)S.units=S.units.filter(u=>u.tag!=='GER');rebuildIndex();
    N.armies=[{id:901,n:'第1集團軍',c:'#888',front:null},{id:902,n:'第2集團軍',c:'#999',front:null}];for(const u of af)u.army=902;for(const u of us)u.army=901;autoDefense(N);return(N._farIdle||[]).filter(x=>x.none).reduce((a,x)=>a+x.n,0)};
  const a=setup('里爾',true),c=setup('里爾',false),d=setup('波爾多',true);ok('對面有德軍:不算閒置',a===0,a);ok('對面沒有軍隊:照舊算閒置',c===window._n,c);ok('離邊境很遠:照舊算閒置',d===window._n,d);return o.join('\n')});console.log(R);console.log(JSON.stringify((p._errs||[]).slice(0,3)));await b.close()})()
