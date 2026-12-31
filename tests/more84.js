// 0.84:盟友又遭到新的國家進攻時,電腦先看打不打得過,才決定要不要多打一國
const {open}=require(process.env.H);let bad=0;const ok=(c,m)=>{console.log((c?'對 ':'錯 ')+m);if(!c)bad++};
(async()=>{const{b,p}=await open(7);const r=await p.evaluate(()=>{const o={};const st=()=>{newGame('SWI',{exp:true});UI.started=true;window.ask=()=>{};window.CAPT=undefined;rebuildIndex();computeSupply();computeAir()};
  const cut=(t,n)=>{let k=0;S.units=S.units.filter(u=>u.tag!==t||k++<n);rebuildIndex()};
 const grow=(t,n)=>{const m=S.units.filter(u=>u.tag===t&&!u.sea);for(let i=0;i<n;i++)S.units.push({...m[i%m.length],id:S.nid++});rebuildIndex()};const prep=(ws)=>{st();for(const t of['ENG','FRA'])N_(t).ws=ws;joinFaction('POL','AL');declareWar('GER','POL',{force:true});return[atWar('ENG','GER'),atWar('FRA','GER')]};
 o.first=prep(.9);grow('SOV',300);declareWar('SOV','POL',{force:true});o.weak=[atWar('ENG','SOV'),atWar('FRA','SOV')];o.wait=(S.wjoin||[]).filter(x=>x.es.includes('SOV')).map(x=>x.t+x.m);
 S.day+=30;allyCallDay();o.d30=atWar('ENG','SOV');cut('SOV',3);cut('GER',3);S.day+=30;allyCallDay();o.d60=atWar('ENG','SOV');
 prep(.9);cut('SOV',3);cut('GER',3);declareWar('SOV','POL',{force:true});o.strong=atWar('ENG','SOV');
 prep(.9);grow('SOV',300);window.CAPT='oldmore';declareWar('SOV','POL',{force:true});o.old=atWar('ENG','SOV');
 prep(.9);joinFaction('ITA','AX');grow('ITA',300);declareWar('ITA','POL',{force:true});o.same=atWar('ENG','ITA');
 prep(.9);grow('SOV',300);declareWar('SOV','ENG',{force:true});o.self=atWar('ENG','SOV');
 return o});
 ok(r.first.every(Boolean),'盟友第一次被進攻:一定參戰');ok(!r.weak.some(Boolean),'打不過:不多打一國');ok(r.wait.length>=2,'打不過的先觀望 '+r.wait);ok(!r.d30,'30 天後還是打不過:繼續觀望');ok(r.d60,'之後打得過:加入');ok(r.strong,'一開始就打得過:馬上加入');ok(r.old,'CAPT=oldmore 照舊');ok(r.same,'新敵人是現有敵人的盟友:照舊參戰');ok(r.self,'自己被進攻:一定應戰');
 await b.close();process.exit(bad?1:0)})().catch(e=>{console.log('錯 '+e.message);process.exit(1)});
