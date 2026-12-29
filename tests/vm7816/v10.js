require('../vm789/lib')((G,ev)=>{const ok=(n,c,x)=>console.log((c?'過 ':'錯 ')+n+(x===undefined?'':' '+(typeof x==='string'?x:JSON.stringify(x))));
 const setup=`(()=>{const E=['東京','大阪','福岡','名古屋','廣島','高知','金澤'].map(provByCity);const pot=[];for(let i=0;i<NL;i++)if(P[i].tag==='JAP'){S.prov[i].o='JAP';S.prov[i].c=E.includes(i)?'ENG':'JAP';delete S.prov[i].hs;pot.push(i)}
  S.ctb.JAP={};const parts=['CHI','GXC','YUN','XSM','PRC','USA','PHI','ENG','RAJ','CAN','AST','NZL','SAF','ITA','HUN'];for(const p of parts)S.ctb.JAP[p]=[1,0,0,0,0,0];for(const N of Object.values(S.nations))N.ai=true;
  refreshAll();const c=window.CF=confBuild('JAP',parts,pot);const pt={CHI:642,GXC:20,YUN:20,XSM:13,PRC:21,USA:101,PHI:2,ENG:129,RAJ:6,CAN:5,AST:12,NZL:7,SAF:12,ITA:8,HUN:2};c.pts=pt;c.pts0={...pt};confRun(c);
  return JSON.stringify([c.lots.filter(L=>L.win).map(L=>L.n+':'+L.win+L.price),c.pts.CHI,N_('JAP').ideo,N_('JAP').leader])})()`;
 G.load();let r=ev(setup);ok('1 中國標走台灣和朝鮮',/台北地區:CHI/.test(r)&&/京城地區:CHI/.test(r),r);ok('3 日本跟著佔首都的英國變民主',JSON.parse(r)[2]==='dem');
 G.load();ev('confGovAI=()=>{}');r=ev(setup);ok('3 沒有扶植傀儡:中立的日本也跟著英國變民主',JSON.parse(r)[2]==='dem'&&JSON.parse(r)[3]==='臨時政府'&&ev(`N_('JAP').over`)===null,r.slice(-30));ev(`S.day+=370;confMonthly()`);ok('3 滿一年改名',ev(`N_('JAP').leader`)==='日本政府');
 G.load();ev(`window.CAPT='oldsea1,oldreg'`);r=ev(setup);ok('關掉開關回到原本',!/台北地區:CHI/.test(r)&&JSON.parse(r)[2]==='fas'&&JSON.parse(r)[1]===540,r);ev('window.CAPT=null');
 // 3 宗主國投降:羅馬尼亞(義大利扶植)
 G.load();ev(`(()=>{const I=N_('ITA');if(!atWar('ENG','ITA')){I.war.push('ENG');N_('ENG').war.push('ITA')}S.nations.ENG.ai=true;const b=N_('ROM');window.b0=[b.ideo,b.leader,nm('ROM')];capitulate('ITA','ENG');if(S.conf)S.conf=null})()`);
 r=ev(`JSON.stringify([b0,N_('ROM').over,N_('ROM').ideo,N_('ROM').leader,nm('ROM')])`);ok('3 宗主國投降後恢復原本政體',JSON.parse(r)[4]==='羅馬尼亞'&&!/臨時/.test(JSON.parse(r)[3]),r);
 // 4
 G.load();ev(`(()=>{const B=N_('BUL');for(const f in S.fac)S.fac[f].m=S.fac[f].m.filter(x=>x!=='BUL');B.fac=null;B.over=null;delete B.pup;B.ideo='fas';B.war=[];const J=N_('JAP');for(const X of [B,J]){X.war.push('ITA');N_('ITA').war.push(X.tag)}S.fac.AX={n:'軸心國',leader:'JAP',m:['JAP']};J.fac='AX';B.exitD=S.day})()`);
 ok('4 停戰當天不能再加入',ev(`aiAcceptInvite('BUL','AX')`)===false,ev(`inviteWhy('BUL','AX')`));ev(`joinFaction('BUL','AX')`);ok('4 直接加入也擋下',ev(`N_('BUL').fac`)===null);
 ev('S.day+=180');ok('4 滿 180 天可以',ev(`aiAcceptInvite('BUL','AX')`)===true);
});
