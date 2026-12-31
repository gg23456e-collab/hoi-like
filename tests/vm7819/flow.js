const T=require('../vm789/lib.js');
T((G,ev,w)=>{const dump=()=>{G.load();ev(`window.showEvent=(t,h,x,o,e)=>{UI.evOpen=true;LAST={t,h,x,o,e}};window.LAST=null;window.PH=[];window.autoPauseHit=(k,m)=>PH.push(k+':'+m);S.day=dayOf(1939,10,12);delete S.evReq.winter;1`)};
dump();console.log('pnKit',ev('typeof window.pnKit'));ev('step()');
console.log(ev(`JSON.stringify([dstr(S.day),S.ft,LAST&&LAST.h,LAST&&LAST.x,LAST&&LAST.o.map(o=>o[0])])`));console.log(ev('LAST.e.html.replace(/<[^>]+>/g," ").replace(/ +/g," ")'));
console.log(ev('LAST.e.confirm'));
// 組合表
console.log(ev(`(()=>{const o=[];const n=x=>x.map(ftId);for(const r of[1,2,3])for(const[g,w]of[[['凱基薩爾米','貝柴摩'],['雷博利','波羅索澤羅']],[['凱基薩爾米'],[]],[['凱基薩爾米'],['雷博利']],[['貝柴摩'],[]],[['維堡'],[]],[['維堡','凱基薩爾米','貝柴摩'],['雷博利']],[['維堡','索爾塔瓦拉'],[]],[['約恩蘇','薩拉','庫薩莫','蘇奧穆薩爾米'],[]]])o.push(r+' '+g+' / '+w+' = '+pnSum(ftRows('SOV',n(g),n(w),r))+' bad:'+ftBad(n(g),n(w)));return o.join('\\n')})()`));
console.log('FIN AI',ev(`(()=>{S.player='SOV';const n=x=>x.map(ftId),o=[];for(const[g,w]of[[['凱基薩爾米','貝柴摩'],['雷博利','波羅索澤羅']],[['凱基薩爾米'],['雷博利','波羅索澤羅','奧洛涅茨','凱斯滕加','阿拉庫爾季']],[['貝柴摩'],['雷博利','波羅索澤羅','凱斯滕加','阿拉庫爾季']]])o.push(g+'/'+w+'='+JSON.stringify(ftRows('FIN',n(g),n(w),1))+pnSum(ftRows('FIN',n(g),n(w),1))+ftBad(n(g),n(w)));S.player='FIN';return o.join('\\n')})()`));
// 簽
const st=`JSON.stringify({d:dstr(S.day),stab:N_('FIN').stab.toFixed(3),ws:N_('FIN').ws.toFixed(3),fin:S.prov.filter(q=>q.c==='FIN').length,ft:S.ft,w:S.fired.winter,war:N_('FIN').war,plan:N_('SOV').plan,un:Object.entries(S.units.filter(u=>u.tag==='FIN').reduce((a,u)=>(a[pname(u.p)]=(a[pname(u.p)]||0)+1,a),{})).map(x=>x.join('')).join(','),bad:S.units.filter(u=>(u.tag==='FIN'||u.tag==='SOV')&&!u.sea&&!canEnter(u.tag,u.p)).length,grv:(S.grv.SOV||[]).filter(g=>g.v==='FIN').length,grvF:(S.grv.FIN||[]).length,prec:precN('SOV'),precF:precN('FIN'),tak:[N_('SOV').takB,N_('FIN').takB],last:LAST&&LAST.h})`;
console.log('前',ev(st));ev('UI.evOpen=false;LAST.o[0][1]()');console.log('簽',ev(st),ev('LAST.x'));
ev('UI.evOpen=false;for(let i=0;i<60;i++)step()');console.log('60天',ev(st),ev('JSON.stringify(PH.slice(-4))'),ev('ftBack().toFixed(2)'),ev("dstr(S.ft.rd)+' roll '+rh('ftalk','back').toFixed(3)"));
// 拖
dump();ev('step()');ev('LAST.o[1][1]();LAST=null');console.log('拖',ev(st));ev('for(let i=0;i<30&&!LAST;i++)step()');console.log(ev(st),ev('LAST.x+LAST.o.map(o=>o[0])'));
ev('LAST.o[LAST.o.length-1][1]();LAST=null;S.evReq.winter=S.day;for(let i=0;i<35;i++)step()');console.log('拒',ev(st));
// 存檔中途
dump();ev('step()');ev('window.__s=JSON.stringify(S);LAST=null;applySaveText(__s);step()');console.log('讀檔重開',ev('LAST&&LAST.h'),ev('JSON.stringify(S.ft)'));
// 反悔
dump();ev('step();LAST.o[0][1]();LAST=null');ev(`S.day=dayOf(1940,5,1);S.fired.fakefr=1;window.rh0=rh;S.ft.rd=S.day+31;const _r=rh;rh=(...k)=>k[0]==='ftalk'?.05:_r(...k);1`);
ev('for(let i=0;i<3;i++)step()');console.log('集結',ev(st),ev('PH.slice(-1)[0]'));const n0=ev(`S.units.filter(u=>u.tag==='SOV'&&NB[u.p].some(q=>q<NL&&S.prov[q].c==='FIN')).length`);ev('for(let i=0;i<31&&!LAST;i++)step()');console.log('邊境師',n0,ev(`S.units.filter(u=>u.tag==='SOV'&&NB[u.p].some(q=>q<NL&&S.prov[q].c==='FIN')).length`));
console.log(ev(st),ev('LAST&&LAST.x+LAST.o.map(o=>o[0])+LAST.e.html.replace(/<[^>]+>/g," ").replace(/ +/g," ").slice(0,500)'));ev('LAST.o[1][1]()');console.log('拒絕第二次',ev(st),ev('S.fired.winterpeace'));
},7)
