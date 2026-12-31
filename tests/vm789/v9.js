// 0.78.9 冒煙測試
require('./lib')((G,ev)=>{const ok=(n,c,x)=>console.log((c?'過 ':'錯 ')+n+(x===undefined?'':' '+(typeof x==='string'?x:JSON.stringify(x))));
 const L=()=>{G.load();ev(`window.PH=[];window.autoPauseHit=(k,m,o,p)=>PH.push([S.day,k,dtS(String(m))]);S.log=[];1`)};
 const logs=()=>ev(`JSON.stringify(S.log.map(l=>l.msg))`);
 // 6
 L();const now=ev(`focusOpt(focusList('ENG').find(f=>f[0]==='e_ultra')).now(N_('ENG'))`);ok('6 德國是附屬國時說明',/用不到/.test(now),now);
 ev(`N_('GER').over=null;N_('GER').pup=null;for(const f in S.fac)S.fac[f].m=S.fac[f].m.filter(x=>x!=='GER');N_('GER').fac=null`);ok('6 德國還是獨立國家時不寫',ev(`focusOpt(focusList('ENG').find(f=>f[0]==='e_ultra')).now(N_('ENG'))`)==='');
 // 7
 const net=(war)=>{L();ev(`(()=>{const N=N_('NET');N.over='GER';N.pup='GER';N.pupFoe=[];N.war=[];N_('GER').over=null;N_('GER').pup=null;for(const f in S.fac)S.fac[f].m=S.fac[f].m.filter(x=>x!=='GER'&&x!=='NET');N_('GER').fac=null;N.fac=null;
   for(const t of ${war})if(!atWar(t,'GER')){N_(t).war.push('GER');N_('GER').war.push(t)}const home=[];for(let i=0;i<NL;i++)if(P[i].tag==='NET'&&!colonial('NET',i)){S.prov[i].c='FRA';home.push(i)}
   window.R=confFreeDo('NET',{home,lib:'FRA',ov:'GER',pts:{FRA:1}})})()`);return ev('R')+' | '+logs()};
 let r=net(`['ENG','FRA']`);ok('7 解放它的國家也在打德國:不再寫還沒交戰',/繼續和德國作戰/.test(r)&&!/還沒有和/.test(r),r.slice(0,90));
 r=net(`['ENG']`);ok('7 真的還沒參戰時照樣說明',/還沒有和德國交戰/.test(r)&&!/繼續和/.test(r),r.slice(0,160));
 L();const dw=x=>ev(`N_('ENG').bmbX=${x};pStory('ENG_dowding','o',N_('ENG'))`);ok('7 道丁',/守住了/.test(dw(.05))&&/一直沒有來/.test(dw(0)),dw(0));
 // 8
 L();const lt=ev(`(()=>{const M=N_('ENG'),L=S.ltr;L.q=[];L.ws=dayOf(1939,8,30);L.done={};L.seen={};L.sw=null;M.war=[];S.day=dayOf(1942,8,15);ltrDaily2();return JSON.stringify(L.q.map(q=>[q.id,q.w]))})()`.replace('ltrDaily2',ev(`typeof ltrDay==='function'?'ltrDay':typeof ltrDaily==='function'?'ltrDaily':'ltrTick'`)));ok('8 附註',/1939年8月開始的戰爭,在1942年8月結束/.test(lt),lt);
 // 5 停戰視窗:英國佔著布加勒斯特,義大利還在打
 L();ev(`(()=>{const b=window.B=provByCity('布加勒斯特');const RO=N_('ROM');RO.over=null;RO.pup=null;RO.fac=null;for(const f in S.fac)S.fac[f].m=S.fac[f].m.filter(x=>x!=='ROM');RO.war=['ENG','ITA'];for(const t of ['ENG','ITA'])if(!N_(t).war.includes('ROM'))N_(t).war.push('ROM');S.prov[b].o='ROM';S.prov[b].c='ENG';for(const u of S.units)if(u.p===b&&!u.sea)u.p=N_('ROM').provs?RO.capital:u.p;refreshAll()})()`);
 const op=ev(`pnOpenT('ENG','ROM',pnBlocks('ENG','ROM'),'back',null,null)`),gh=ev(`pnGainHTML('ENG','ROM',pnBlocks('ENG','ROM'),'back',null)`);ok('5 交還布加勒斯特',/布加勒斯特旁邊就有.*義大利/.test(op)&&/交還的地/.test(gh),op);
 ok('5 留下不還時不寫',ev(`pnOpenT('ENG','ROM',pnBlocks('ENG','ROM'),'keep',null,null)`)==='');
 // 12
 L();const st=ev(`(()=>{const g=provByCity('格拉茨');const E=N_('ENG');for(const f in S.fac)S.fac[f].m=S.fac[f].m.filter(x=>x!=='ITA');N_('ITA').fac=null;let k=0;for(const u of S.units)if(u.tag==='ENG'&&!u.sea&&k<34){u.p=g;u.path=[];k++}rebuildIndex();return JSON.stringify([warStuck('ENG',['ITA'],[]),warStuck('ENG',['ITA'],['CZE'])])})()`);ok('12 34 師停在捷克',/\["CZE",34,/.test(st)&&!/CZE/.test(st.split(']]],')[1]||st.split(']]')[1]||''),st);
 ev(`window.AY=null;askYes=(m)=>{AY=m;return Promise.resolve(false)};UI.dipSel='ITA';N_('ENG').ws=.8`);
 // 16
 L();ev(`(()=>{const N=N_('ENG');N.ai=false;const p=provByCity('帕拉馬里波');const u=S.units.find(u=>u.tag==='ENG'&&!u.sea&&S.prov[u.p].c==='ENG');u.p=p;u.path=[];rebuildIndex();N.war=['ROM'];awayDay(N);N.war=[];awayDay(N);awayDay(N)})()`);const ph=JSON.parse(ev('JSON.stringify(PH)'));ok('16 停戰後列一次、帕拉馬里波在裡面',ph.length===1&&/帕拉馬里波\(荷蘭\) 1 師/.test(ph[0][2]),ph.map(x=>x[2]));
 // 15
 L();ev(`joinNote(false,1,S.fleets[0].z);joinNote(false,1,S.fleets[1].z);joinNote(true,2,S.fleets[0].z);S.day++;joinNote(true,3,S.fleets[2].z)`);r=JSON.parse(logs());ok('15 合併成一行',r.length===1,r);
 // 14
 L();ev(`(()=>{if(!atWar('ENG','ROM')){N_('ENG').war.push('ROM');N_('ROM').war.push('ENG')}S.navB={};S.navP=null})()`);const z=ev(`S.fleets.find(f=>f.tag==='ENG'&&f.ships.dd>5).z`);
 const meet=()=>{ev(`S.fleets=S.fleets.filter(f=>f.tag!=='ROM');S.fleets.push({id:++S.nid,tag:'ROM',z:${z},ships:{dd:1,cl:0,bb:0,cv:0,ss:0},dmg:{dd:0,cl:0,bb:0,cv:0,ss:0},path:[],prog:0});navalDay();S.day++;S.fleets=S.fleets.filter(f=>f.tag!=='ROM');S.navB={}`)};
 for(let i=0;i<5;i++)meet();ok('14 五次接觸只暫停一次',JSON.parse(ev(`JSON.stringify(PH.filter(x=>x[1]==='navs'))`)).length===1,ev(`S.log.filter(l=>/爆發海戰/.test(l.msg)).length`)+' 行戰報');ev('S.day+=31');meet();ok('14 過 30 天會再暫停',JSON.parse(ev(`JSON.stringify(PH.filter(x=>x[1]==='navs'))`)).length===2);
 // 13 改道
 L();r=ev(`(()=>{const a=provByCity('巴黎'),u=S.units.find(u=>u.tag==='ENG'&&!u.sea),c=provByCity('法蘭克福'),b=provByCity('漢堡');u.p=a;u.att=null;u.man=true;u.mDst=null;u.rd=null;u.evD=null;u.prog=0;for(const x of [a,b])0;const pa=findPath('ENG',a,b,u.type);if(!pa)return 'nopath';u.path=pa.slice();const nx=pa[0];S.prov[nx].c='SWI';rebuildIndex();refreshAll();const o=pa.slice();const ok1=reRoute(u,nx);return JSON.stringify({ok1,old:o.map(pname),neu:u.path.map(pname)})})()`);ok('13 改走別的路',/"ok1":true/.test(r),r);ok('13 戰報',/改道/.test(logs()),logs().slice(0,120));
 r=ev(`(()=>{const u=S.units.find(u=>u.tag==='FRA'&&!u.sea&&u.path.length===0);u.path=[NB[u.p].find(q=>q<NL)];return reRoute(u,u.path[0])})()`);ok('13 電腦的部隊不改道',r===false);
});
