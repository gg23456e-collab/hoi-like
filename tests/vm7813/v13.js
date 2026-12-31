// 0.78.13 七項:SAVE=<英國第二次 1945/12/31 匯出檔> node tests/vm7813/v13.js(也可以用 APP= 指向別版對照)
require('./lib')((G,ev,w)=>{G.load();let ok=0,no=0;const T=(n,c,x)=>{c?ok++:no++;console.log(c?'過':'沒過',n,x==null?'':x)};
 ev(`window.LG=[];{const o=log;log=function(m){LG.push(dstr(S.day)+' '+m);return o.apply(this,arguments)}}window.PH=[];window.autoPauseHit=(k,m)=>PH.push(k+' '+dtS(m));window.LT=[];window.ltrShow=(t,h,x,q)=>LT.push([h,x,!!q]);window.AK=[];window.ask=ask=function(t,ti,tx,o,d){AK.push([ti,tx])};`);
 const s=ev('rdtHTML()');T('3 調停進度',/調停進度/.test(s),s.replace(/<[^>]+>/g,' '));
 const b0=ev('JSON.stringify([S.units.length,S.wt,S.pn,N_("SOV").war])');ev('rdtNear(S.rdt.med[0])');T('3 只讀不改',b0===ev('JSON.stringify([S.units.length,S.wt,S.pn,N_("SOV").war])'));
 // 6:重放使者(把紀錄和條約拿掉)
 ev(`delete S.env['ENG-YUG'];S.envD=null;S.nap=S.nap.filter(x=>!([x.a,x.b].includes('ENG')&&[x.a,x.b].includes('YUG')));S.day=Math.ceil(S.day/7)*7;envWeek()`);T('6 南斯拉夫的使者',ev('AK.some(a=>a[1].includes("附屬國"))'),ev('AK.length&&AK[0][1]'));
 ev(`AK=[];delete S.env['ENG-POL'];S.envD=null;S.nap=S.nap.filter(x=>!([x.a,x.b].includes('ENG')&&[x.a,x.b].includes('POL')))`);console.log('  波蘭:',ev(`String(envWas('POL','ENG-POL'))`));
 ev(`coup0(N_('AUS'))`);T('7 政變原因',ev('LG[LG.length-1].includes("最大的原因")'),ev('LG[LG.length-1]'));
 // 9:走到 1 月 15 日
 ev(`PH=[];S.day=dayOf(1946,1,15);awayDay(N_('ENG'))`);T('9 每年再列',ev('PH.some(x=>x.includes("巴達維亞"))'),ev('PH.join("|")'));ev(`PH=[];awayDay(N_('ENG'))`);T('9 同一年不重複',ev('PH.length')===0);
 ev(`N_('ENG').bw={k:'school',a:null,b:null,f:30,left:0,d:S.day};bwDone(N_('ENG'))`);T('10 信跳出來',ev('LT.length')===1&&!ev('LT[0][2]'),ev('JSON.stringify(LT)'));T('10 信箱同一封',ev('mailBox()[mailBox().length-1].h===LT[0][0]&&LT[0][1].startsWith(mailBox()[mailBox().length-1].x)'));
 ev(`LG=[];N_('ENG').pmk={d:S.day-365,sh:461,air:4400};peaceMk(N_('ENG'))`);T('11 艦艇飛機',ev('LG.length')===1,ev('LG.join()'));ev(`LG=[];N_('ENG').pmk={d:S.day-365,sh:500,air:6000};peaceMk(N_('ENG'))`);T('11 沒什麼增加就不說',ev('LG.length')===0);
 // 12:別的局看過的後挑;同一局重讀結果相同
 const pk=()=>ev(`(()=>{const q=S.qt;S.qt={u:{},n:0};const r=[];for(let i=0;i<4;i++)r.push(qtPick('sa',QT.seeA));S.qt=q;return JSON.stringify(r)})()`);const a1=pk(),a2=pk();T('12 同一局重來一樣',a1===a2);ev('S.seed=S.seed+1');const a3=JSON.parse(pk());T('12 換一局先給沒看過的',a3.every(x=>!JSON.parse(a1).includes(x)));ev('S.seed=S.seed+1');console.log('  第三局',JSON.parse(pk()).length);
 ev('window.CAPT="oldmed"');T('開關 oldmed',!/調停進度/.test(ev('rdtHTML()')));ev('window.CAPT=undefined');
 console.log('過',ok,'沒過',no)});
