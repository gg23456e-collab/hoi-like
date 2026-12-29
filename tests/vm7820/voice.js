// 不滿扣掉一半世界緊張度:SAVE=<英國第二次 1945/12/31 匯出檔> node tests/vm7820/voice.js
require('./lib')((G,ev,w)=>{G.load();let ok=0,no=0;const T=(n,c,x)=>{c?ok++:no++;console.log(c?'過':'沒過',n,x==null?'':x)};
 ev(`window.tx=t=>SPIRITS.voice.txtF(N_(t));window.AK=[];window.ask=ask=function(t,ti,tx,o,d){AK.push([ti,tx])}`);
 const n=t=>ev(`JSON.stringify([N_('${t}').ws,N_('${t}').ideo,S.wt,vcMon(N_('${t}'))])`);
 for(const t of ['ENG','TUR','POR','SOV']){const [ws,id,wt,m]=JSON.parse(n(t)),e=(ws-.5*wt*(id==='dem'?.005:.002)-.5)*20;T('每月變化 '+t,Math.abs(m-e)<1e-9,`戰爭支持 ${(ws*100).toFixed(0)}% 每月 ${m.toFixed(1)}`)}
 console.log(' ',ev(`tx('ENG')`));T('說明有寫扣一半',/帶來的一半 \d+%,剩 \d+%/.test(ev(`tx('ENG')`)));
 const z=ev(`(()=>{const o=S.wt;S.wt=0;const r=tx('ENG');S.wt=o;return r})()`);T('緊張度 0 時不提',!/扣掉/.test(z),z);
 // 一個月真的照這個數字走
 ev(`N_('ENG').unr=40;N_('ENG').vcd=S.day`);const [u0,mo]=JSON.parse(ev(`JSON.stringify([N_('ENG').unr,vcMon(N_('ENG'))])`));ev(`while(dateOf(S.day).d!==1)S.day++;Object.values(S.nations).forEach(N=>N.vcd=S.day);voiceDay()`);T('一個月後',Math.abs(ev(`N_('ENG').unr`)-u0-mo)<1e-9,ev(`N_('ENG').unr`));
 ev('window.CAPT="oldvcwt"');T('開關 oldvcwt',!/扣掉/.test(ev(`tx('ENG')`))&&Math.abs(ev(`vcMon(N_('ENG'))-((N_('ENG').ws||0)-.5)*20`))<1e-9);ev('window.CAPT=undefined');
 console.log('過',ok,'沒過',no)});
