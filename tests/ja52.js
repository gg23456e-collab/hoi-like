// 聯合進攻(0.52):一國打不贏、兩國合起來打得贏的省份,電腦一起集結、一起進攻
const {open}=require(process.env.H);
(async()=>{const{b,p}=await open(1);await p.waitForFunction(()=>document.getElementById('verb').textContent!=='v?');
const r=await p.evaluate(()=>{const o=[];const ok=(n,c,x)=>o.push((c?'ok   ':'FAIL ')+n+(x!==undefined?' '+x:''));
 const e0=()=>[...Array(NL).keys()].find(i=>pname(i)==='弗萊堡');
 const setup=(n,opt={})=>{window.CAPT=opt.capt;newGame(opt.player||'CHI',{exp:true});const e=e0(),q=provByCity('史特拉斯堡');
  for(const t of['FRA','ENG'])if(!S.fac.AL.m.includes(t))S.fac.AL.m.push(t);for(const t of['FRA','ENG']){N_(t).fac='AL';if(!atWar(t,'GER')){N_(t).war.push('GER');N_('GER').war.push(t)}}
  const pick=(t,k,at)=>{const us=S.units.filter(u=>u.tag===t&&!u.sea&&u.type==='inf').slice(0,k);for(const u of us){u.p=at;u.path=[];u.att=null;u.org=1;u.str=1;u.hg=null}return us};
  for(const u of S.units)if(u.tag==='GER'){u.p=provByCity('柏林');u.path=[];u.att=null}
  S.prov[e].c='GER';S.prov[e].fort=0;const F=pick('FRA',12,q),E=pick('ENG',12,q),G=pick('GER',n,e);rebuildIndex();computeSupply();computeAir();S.day=Math.ceil(S.day/5)*5;S.joint=[];S.jaCD={};
  DP_CAN.clear();for(const t of['FRA','ENG'])DP_SUR.set(t,{S,d:S.day,left:opt.left??8,at:new Set(),hold:{[q]:1},bad:new Set(),n:50});return{e,q,F,E,G}};
 let hit=null;for(let n=1;n<=12&&!hit;n++){const X=setup(n);jointDay();const j=(S.joint||[]).find(j=>j.e===X.e);if(j)hit={n,...X,j}}
 ok('兩國合起來打得贏時會集結',!!hit,hit&&hit.j.ts+' '+hit.j.n+' 師,守軍 '+hit.n);if(!hit)return o;
 const m={};for(const u of S.units)if(u._ja===hit.e)m[u.tag]=(m[u.tag]||0)+1;
 ok('每國最多出一半',Object.values(m).every(x=>x<=4),JSON.stringify(m));
 ok('集結中的師不會被調走',S.units.filter(u=>u._ja!=null).every(u=>cgLock(u)));
 {const c={};for(const u of S.units)if(u._ja===hit.e)c[pname(u._jaP)]=(c[pname(u._jaP)]||0)+1;ok('分到各個方向集結',Object.keys(c).length>1,JSON.stringify(c))}
 S.day++;jointDay();ok('還沒到齊不會先動手',!S.units.some(u=>u._jaE===hit.e&&u.path[0]===hit.e));
 for(const u of S.units)if(u._ja===hit.e){u.p=u._jaP;u.path=[]}rebuildIndex();S.day++;jointDay();const go=S.units.filter(u=>u._jaE===hit.e&&u.path[0]===hit.e);ok('到齊後同時進攻',go.length===hit.j.n&&new Set(go.map(u=>u.tag)).size===2,go.length);
 ok('發動後計畫結束、標記清掉',!S.joint.some(j=>j.e===hit.e)&&!S.units.some(u=>u._ja===hit.e));
 S.day=Math.ceil((S.day+1)/5)*5;for(const t of['FRA','ENG'])DP_SUR.get(t).d=S.day;jointDay();ok('20 天內不再選同一省',!S.joint.some(j=>j.e===hit.e));
 {const X=setup(hit.n,{capt:'oldja'});jointDay();ok('關閉後不會發動',!(S.joint||[]).length)}
 {const X=setup(hit.n,{player:'ENG'});jointDay();ok('玩家的部隊不調動',!S.units.some(u=>u.tag==='ENG'&&u._ja!=null)&&!(S.joint||[]).length)}
 {const X=setup(hit.n,{left:0});jointDay();ok('沒有多的師就不出兵',!(S.joint||[]).length)}
 {const X=setup(hit.n);jointDay();const nf=()=>S.units.filter(u=>u.tag==='FRA'&&u._ja!=null).length;const a=nf();DP_SUR.get('FRA').left=-1;S.day++;jointDay();const c=nf();S.day++;jointDay();ok('前線缺 1 個師只收回 1 個',c===a-1&&nf()===c,a+'→'+c+'→'+nf());DP_SUR.get('FRA').left=-50;S.day++;jointDay();ok('前線缺很多就全部收回',!nf())}
 {const X=setup(hit.n);jointDay();const us=S.units.filter(u=>u._ja!=null);for(const u of us){u.p=u._jaP;u.path=[]}rebuildIndex();for(const t of['FRA','ENG'])aiArmy(N_(t));ok('集結中的師不會自己先打',us.length>0&&!us.some(u=>u._ja!=null&&(u.att!=null||u.path[0]===X.e)))}
 {const X=setup(hit.n);jointDay();for(const u of S.units)if(u._ja!=null)u.org=.3;S.day+=30;for(const t of['FRA','ENG'])DP_SUR.get(t).d=S.day;jointDay();ok('30 天湊不齊就解散',!S.units.some(u=>u._ja===X.e)&&!S.joint.some(j=>j.e===X.e))}
 window.CAPT=undefined;return o});
console.log(r.join('\n'));console.log('errs',JSON.stringify(p._errs||[]));const f=r.filter(x=>x.startsWith('FAIL')).length;console.log(`${r.length-f} 過 ${f} 失敗`);await b.close();process.exit(f?1:0)})();
