// 0.56 保證獨立、盟友、退出陣營(H=… APP=… node tests/ga56.js)
const {open}=require(process.env.H||'./sim/h.js');(async()=>{const{b,p}=await open(7);const er=[];p.on('pageerror',e=>er.push(e.message));
const R=await p.evaluate(()=>{const R=[],ok=(n,c,x)=>R.push((c?'過 ':'錯 ')+n+' '+JSON.stringify(x===undefined?0:x));let EV=[];window.showEvent=(t,h,x,o)=>EV.push({t,h,x,o});let AP=[];window.autoPauseHit=(k,m)=>AP.push(m);
 const mk=(me)=>{EV=[];AP=[];newGame(me||null,{exp:true});computeSupply();rebuildIndex();refreshAll();computeAir();S.nap=[];for(const N of Object.values(S.nations)){N.guar=[];N.guarB={};if(N.fac&&!N.over)leaveFaction(N.tag,true)}EV=[];AP=[];return N_(me||'GER')};
 const fac=(k,...m)=>{S.fac[k]={n:k,leader:m[0],m:[],c:'#888'};for(const t of m)joinFaction(t,k,true)};
 {mk('USA');N_('USA').guar=['POL'];N_('USA').spirits=[];N_('USA')._m=null;declareWar('GER','POL');ok('保證國第一次被進攻:一定參戰',atWar('USA','GER')&&!EV.length);
  const w=N_('USA').ws,s=N_('USA').stab;declareWar('SOV','POL');ok('已經在為它打仗、又有別國進攻:問玩家',!atWar('USA','SOV')&&EV.length===1&&/又遭到進攻/.test(EV[0].h),EV.map(e=>e.h+e.x));EV[0].o[0][1]();ok('不參戰:沒有代價',!atWar('USA','SOV')&&N_('USA').ws===w&&N_('USA').stab===s);EV[0].o[1][1]();ok('參戰:馬上開戰',atWar('USA','SOV'))}
 {mk('USA');N_('USA').guar=['POL'];declareWar('SOV','POL');ok('沒有在為它打仗:蘇聯進攻也一樣參戰',atWar('USA','SOV'))}
 {mk('JAP');N_('ENG').guar=['POL'];declareWar('GER','POL');declareWar('SOV','POL');ok('電腦保證國:只打第一個',atWar('ENG','GER')&&!atWar('ENG','SOV'))}
 {mk('JAP');fac('T1','ENG','FRA','POL');for(const t of['ENG','FRA'])N_(t).ws=.6;declareWar('GER','POL');N_('FRA').ws=.1;declareWar('SOV','POL');ok('電腦盟友:照戰爭支持度',atWar('ENG','GER')&&atWar('FRA','GER')&&atWar('ENG','SOV')&&!atWar('FRA','SOV')&&S.wjoin.some(x=>x.t==='FRA'&&x.a==='POL'));N_('FRA').ws=.6;S.day+=30;allyCallDay();ok('觀望的盟友之後加入',atWar('FRA','SOV'))}
 {mk('JAP');fac('T1','POL','JAP');declareWar('GER','POL');EV=[];declareWar('SOV','POL');ok('玩家是盟友:也由玩家決定',atWar('JAP','GER')&&!atWar('JAP','SOV')&&EV.length===1)}
 {mk('ENG');const cp=callPlan('GER','FRA');fac('T1','ENG','FRA');const c2=callPlan('GER','FRA');ok('盟友第一次被打:一定參戰',cp.now.length===0&&c2.now.includes('ENG'),[cp.now,c2.now])}
 /* 第 2 條 */
 {mk('USA');fac('T1','ENG','USA');const U=N_('USA');U.guar=['ITA'];U.ws=.8;U.stab=.6;declareWar('ENG','ITA',{call:true});ok('盟友進攻保證國:保證結束、不和盟友開戰',!U.guar.includes('ITA')&&!atWar('USA','ENG')&&!atWar('USA','ITA')&&EV.length===1,EV.map(e=>e.x));
  EV[0].o[1][1]();ok('不參戰:不扣',U.ws===.8&&U.stab===.6,EV[0].o.map(o=>o[0]));EV[0].o[0][1]();ok('參戰:算毀約 −5%、−5%',atWar('USA','ITA')&&Math.abs(U.ws-.75)<1e-9&&Math.abs(U.stab-.55)<1e-9)}
 {mk('USA');fac('T1','ENG','USA');const U=N_('USA');U.guar=['ITA'];U.ws=.8;U.stab=.6;U.spirits=[];U._m=null;declareWar('ENG','ITA');ok('盟友沒有找我們:也有說明',!U.guar.includes('ITA')&&AP.some(m=>/保證已經失效/.test(m)),AP);declareWar('USA','ITA');ok('之後自己加入,一樣算毀約',Math.abs(U.ws-.75)<1e-9)}
 {mk('USA');fac('T1','ENG','USA');const U=N_('USA');U.guar=['ITA'];U.ws=.8;U.spirits=[];U._m=null;declareWar('ENG','ITA');leaveFaction('USA');const w=U.ws;declareWar('USA','ENG');ok('退出陣營後可以幫它,不扣',atWar('USA','ENG')&&U.ws===w)}
 {mk('JAP');fac('T1','ENG','FRA');N_('FRA').guar=['ITA'];N_('FRA').ws=.9;declareWar('ENG','ITA',{call:true});ok('電腦保證過它:不跟著打',!atWar('FRA','ITA')&&!(S.wjoin||[]).some(x=>x.t==='FRA'))}
 /* 第 3 條 */
 const put=(t,p)=>{const u=addUnit(t,'inf',p,1,1);u.org=1;u.str=1;return u};
 {mk('ENG');fac('T1','ENG','FRA','SOV');for(const t of['GER','ITA','JAP'])S.fleets=S.fleets.filter(f=>f.tag!==t);S.units=S.units.filter(u=>u.tag!=='ENG');const br=[...Array(NL).keys()].filter(i=>S.prov[i].c==='FRA'&&P[i].tag==='FRA');const coast=br.find(i=>P[i].s.length&&seaEvacRoute('ENG',i,deployProv(N_('ENG'))));const inl=[...Array(NL).keys()].find(i=>S.prov[i].c==='SOV'&&!P[i].s.length&&NB[i].every(q=>q<NL&&!P[q].s.length)&&NB[i].every(q=>S.prov[q].c==='SOV'));
  const a=put('ENG',coast),c=put('ENG',inl);rebuildIndex();const v=exitPreview('ENG');leaveFaction('ENG');ok('沿海:從海上撤回,剩一半',S.prov[a.p].c==='ENG'&&a.str===.5&&a.org===0,[pname(coast),pname(a.p),a.str]);const ld=S.units.includes(c);ok('內陸:有路就走,沒路被俘',ld?S.prov[c.p].c==='ENG'&&c.str===1:v.lost===1,[pname(inl),ld?pname(c.p):'被俘']);ok('按下前的數字和結果相同',v.n===2&&v.sea>=1&&v.lost===(ld?0:1),v)}
 {mk('GER');fac('T1','GER','SWI');S.units=S.units.filter(u=>u.tag!=='GER');const i=[...Array(NL).keys()].find(i=>S.prov[i].c==='SWI');const u=put('GER',i);rebuildIndex();leaveFaction('GER');ok('旁邊有路:走回來,兵力不變',S.prov[u.p].c==='GER'&&u.str===1&&u.org===0,pname(u.p))}
 {mk('ENG');fac('T1','ENG','POL');S.units=S.units.filter(u=>u.tag!=='ENG');const i=[...Array(NL).keys()].find(i=>S.prov[i].c==='POL'&&!P[i].s.length&&NB[i].every(q=>q<NL&&!P[q].s.length&&S.prov[q].c==='POL'));const u=put('ENG',i);rebuildIndex();const v=exitPreview('ENG');leaveFaction('ENG');ok('沒有路也沒有海:被俘,先寫明',v.lost===1&&!S.units.includes(u),[v,S.log.slice(-1)[0]])}
 {const N=mk('ENG');fac('T1','ENG','FRA');const g=guarText(N,'POL');ok('保證視窗寫明三件事',/第一次被攻擊/.test(g)&&/由我國決定/.test(g)&&/同陣營的盟友進攻它時/.test(g))}
 return R});
for(const x of R)console.log(x);const bad=R.filter(x=>x.startsWith('錯')).length;if(bad||er.length)console.log('錯誤',JSON.stringify(er),'失敗',bad);await b.close();process.exit(bad||er.length?1:0)})().catch(e=>{console.log('ERR',e.message);process.exit(1)})
