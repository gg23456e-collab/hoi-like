// 旁邊的盟友一起算:自己打不贏、一起打得贏就一起進攻;玩家的師不動;留守的師不動
const {open}=require(process.env.H);(async()=>{const{b,p}=await open(91);const R=await p.evaluate(()=>{const o=[];const ok=(n,c,x)=>o.push((c?'過 ':'錯 ')+n+(c?'':' '+JSON.stringify(x)));window.ask=()=>{};
 const setup=(pl,cap)=>{window.CAPT=cap||'';newGame(pl,{exp:true});UI.started=true;rebuildIndex();
  const e=provByCity('普利茅斯'),nb=NB[e].filter(x=>x<NL),fk=N_('ENG').fac||'AL';if(!S.fac[fk])S.fac[fk]={n:'同盟國',leader:'ENG',m:['ENG']};for(const t of['ENG','USA','CAN']){if(!S.fac[fk].m.includes(t))S.fac[fk].m.push(t);N_(t).fac=fk}
  for(const t of['ENG','USA','CAN'])declareWar('ITA',t,{force:true,silent:true});S.units=S.units.filter(u=>u.tag!=='ITA'&&!nb.includes(u.p)&&u.p!==e);S.prov[e].c='ITA';rebuildIndex();
  const put=(t,q,n)=>{const m=S.units.find(u=>u.tag===t&&u.type==='inf');for(let i=0;i<n;i++){const u=JSON.parse(JSON.stringify(m||S.units.find(u=>u.type==='inf')));u.id=Math.max(...S.units.map(z=>z.id))+1;u.tag=t;u.p=q;u.str=1;u.org=1;u.path=[];u.att=null;u.sea=null;delete u.hg;delete u._stg;u.g=null;u.army=null;S.units.push(u)}};
  put('ITA',e,6);put('ENG',nb[0],5);put('USA',nb[0],5);put('CAN',nb[nb.length-1],5);rebuildIndex();computeSupply();computeAir();for(const t of['ENG','USA','CAN','ITA'])N_(t).ai=t!==pl;return{e,nb}};
 const J=[];const go=(pl,cap,lead)=>{const{e}=setup(pl,cap);J.length=0;window.BSLOG=(t,x,g,r)=>{if(x===e)J.push([t,g.map(u=>u.tag),+r.toFixed(2)])};const an=awNeed;/* 門檻固定,只看「一起算」 */awNeed=()=>NEED;try{aiArmy(N_(lead||'ENG'))}finally{awNeed=an}const at={};for(const u of S.units)if(u.path.length===1&&u.path[0]===e)at[u.tag]=(at[u.tag]||0)+1;return at};
 let NEED=1;/* 先量單獨和一起的勝算 */const f=(pl,l)=>{const{e,nb}=setup(pl);const d=defEstPow('ENG',e,new Set())*zoneMod('ITA',e,1);const us=S.units.filter(u=>nb.includes(u.p)&&(l||['ENG']).includes(u.tag));return capPow(us.map(u=>[u,unitPow(u,e,true)*zoneMod('ENG',e,1)]),1e9)/d};
 const a=f('SWI'),c=f('SWI',['ENG','USA','CAN']);ok('一起比單獨強很多',c>a*1.8,[a,c]);NEED=a*1.25;
 const r=go('SWI');ok('一起進攻',r.ENG>0&&(r.USA>0||r.CAN>0),[r,NEED,J]);ok('小國跟著大國打',r.CAN>0,[r,J]);ok('勝算有過門檻',J.length&&J[0][2]>=NEED*.99,[J,NEED]);
 const q=go('SWI','nobeside');ok('關掉時不打',!q.ENG&&!q.USA,q);
 const u=go('USA');ok('玩家的師不動',!u.USA,u);
 const m=go('SWI','','CAN');ok('小國不會自己帶頭',!m.CAN,m);
 NEED=99;const z=go('SWI');ok('一起也打不贏就不打',!z.ENG&&!z.USA,z);
 return o});console.log(R.join('\n'));await b.close()})().catch(e=>{console.log('ERR',(e.stack||e.message).slice(0,600));process.exit(1)})
