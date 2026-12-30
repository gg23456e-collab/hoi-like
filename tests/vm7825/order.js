// 用法:SAVE=… node order.js  下令進攻,比對「約幾天後開打」和真的開打那天;印出幾句提示
require('../vm789/lib')((G,ev)=>{console.log(G.load());
 console.log(ev(`(()=>{const me=S.player,N=N_(me),T=[];for(let i=0;i<NL;i++)if(atWar(me,S.prov[i].c))T.push(i);const out=[],used=new Set();window.TT=[];
  const M=S.units.filter(u=>u.tag===me&&!u.sea&&u.att==null&&u.org>.7&&!u.cv);
  for(const u of M){if(TT.length>=14)break;if(used.has(u.p))continue;const c=T.map(r=>[r,km(u.p,r)]).filter(x=>x[1]<900).sort((a,b)=>a[1]-b[1]);const pick=c[Math.floor(rh('t',u.id)*Math.min(12,c.length))];if(!pick)continue;const r=pick[0];
   const n=(S.at[r]||[]).filter(x=>!x.sea&&atWar(me,x.tag)).length;const hov=crOrderTxt([u],r,undefined,true);const o=orderUnits([u],r);if(!o.ok||u.sea)continue;u.man=true;u.manAtk=r;used.add(u.p);
   const p=u.path.slice(),mid=p.slice(0,-1).some(q=>hostileAt(me,q));TT.push({id:u.id,r,n,mid,e:crEta(u,r),full:crWalk(u,p,-1),d0:S.day,hops:p.length});out.push(pname(u.p)+'→'+pname(r)+' '+p.length+'省 | '+hov+' | 下令後:'+crOrderTxt([u],r))}return out.join('\\n')})()`));
 for(let i=0;i<+(process.argv[2]||18);i++){ev(`step();if(S.conf)S.conf=null;UI.evq=[];UI.evOpen=false;for(const t of TT){const u=S.units.find(x=>x.id===t.id);if(t.got==null&&t.cap==null){if(S.battles.some(b=>b.E===t.r&&(b.from.includes(u&&u.p))&&u&&u.att===t.r))t.got=S.day-t.d0;else if(u&&u.p===t.r)t.cap=S.day-t.d0}}1`)}
 console.log(ev(`TT.map(t=>[pname(t.r),'守軍'+t.n,t.hops+'省',t.mid?'途中有敵':'','預估開打'+t.e,'佔領'+t.full,'實際開打'+t.got,'實際佔領'+t.cap].join(' ')).join('\\n')`))},9);
