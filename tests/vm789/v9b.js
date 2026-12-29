// 真的按「宣戰」按鈕、看國策卡片文字
require('./lib')((G,ev)=>{const ok=(n,c,x)=>console.log((c?'過 ':'錯 ')+n+' '+(x||''));
 G.load();ev(`(()=>{const g=provByCity('格拉茨');for(const f in S.fac)S.fac[f].m=S.fac[f].m.filter(x=>x!=='ITA');N_('ITA').fac=null;N_('ITA').war=[];for(const X of Object.values(S.nations))X.war=X.war.filter(e=>e!=='ITA');let k=0;for(const u of S.units)if(u.tag==='ENG'&&!u.sea&&k<34){u.p=g;u.path=[];k++}rebuildIndex();N_('CZE').ws=.1;
  __ui.ask(m=>{window.AY=m;return Promise.resolve(false)});UI.dipSel='ITA';N_('ENG').ws=.8;N_('ENG').justDone={tgt:'ITA',until:S.day+99}})()`);
 ev(`__ui.paneClick({target:{closest:()=>({dataset:{act:'war'},tagName:'BUTTON'})},preventDefault(){}})`);
 const m=ev('window.AY||""');ok('按宣戰看得到提醒',/34 個師在捷克斯洛伐克境內\(格拉茨\)/.test(m),'\n'+m);
 console.log(ev(`N_('ENG').ai+' '+S.nations.ENG.war`));
});
