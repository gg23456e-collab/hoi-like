// 援軍進入被圍攻的省份:組織度 × min(1, 2 ÷ 前一天戰力比)(玩家和電腦相同)
const {open}=require(process.env.H);(async()=>{const{b,p}=await open(5);const er=[];p.on('pageerror',e=>er.push(e.message));const R=await p.evaluate(()=>{const o=[];const ok=(n,c,x)=>o.push((c?'過 ':'錯 ')+n+(c?'':' '+JSON.stringify(x)));window.ask=()=>{};
 newGame('POL',{exp:true});UI.started=true;computeSupply();rebuildIndex();refreshAll();computeAir();for(const N of Object.values(S.nations))N.war=[];const W=(a,c)=>{N_(a).war.push(c);N_(c).war.push(a)};W('GER','POL');
 const E=provByCity('華沙'),q=NB[E].find(x=>x<NL&&S.prov[x].c==='POL');S.units=S.units.filter(u=>u.tag!=='POL'&&u.tag!=='GER');addUnit('POL','inf',q,1,1);const u=S.units[S.units.length-1];
 const go=r=>{S.battles=r?[{E,at:'GER',dt:'POL',r}]:[];u.p=q;u.org=1;u.str=1;u.att=null;u.path=[E];u.prog=99;rebuildIndex();moveUnits();return u.p===E?+u.org.toFixed(3):-1};
 ok('沒有被圍攻:不變',go(0)===1);ok('2 倍以內:不變',go(2)===1&&go(1.2)===1&&go(.5)===1);
 ok('5 倍剩 40%',go(5)===.4,go(5));ok('10 倍 20%、20 倍 10%',go(10)===.2&&go(20)===.1);
 N_('POL').ai=true;ok('電腦相同',go(5)===.4);N_('POL').ai=false;window.CAPT='oldrelay';ok('可以關掉',go(5)===1);window.CAPT=null;
 S.battles=[{E,at:'GER',dt:'POL',r:5}];ok('攻方自己不算',siegeK('GER',E)===1);ok('別的省份不算',siegeK('POL',q)===1);ok('說明文字',/5\.0 倍優勢.*組織度只剩約 40%/.test(siegeTxt('POL',E)),siegeTxt('POL',E));
 /* 海運抵達 */const g=NB.findIndex((x,i)=>i<NL&&P[i].tag==='POL'&&P[i].s.length);if(g>=0){S.battles=[{E:g,at:'GER',dt:'POL',r:4}];u.p=q;u.org=1;u.path=[];rebuildIndex();u.sea={dst:g,from:q,days:0,left:0,d0:S.day-9,route:[],arr:S.day};let n=0;while(u.sea&&n++<5){S.day++;seaMoves()}ok('海運抵達也算',u.p===g&&Math.abs(u.org-.5)<.02,[u.p,g,u.org])}
 return o});for(const x of R)console.log(x);if(er.length)console.log('錯',er.slice(0,3));await b.close();process.exit(er.length||R.some(x=>x.startsWith('錯'))?1:0)})().catch(e=>{console.log('ERR',e.message.slice(0,600));process.exit(1)});
