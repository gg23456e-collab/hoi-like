// 0.78.26 四件事:SAVE=<中華民國 1939/12/31 存檔> node tests/vm7826/four.js   (node vm,看不出版面)
const fs0=require('fs'),rf=fs0.readFileSync;fs0.readFileSync=(f,o)=>{const x=rf(f,o);return /ui\.js$/.test(f)?x.replace('\nboot();','\nwindow.__raid=raidHelpHTML;\nboot();'):x};/* 露出生產頁的說明 */
require('../vm789/lib')((G,ev)=>{let ok=0,no=0;const T=(n,c)=>{c?ok++:no++;console.log(c?'✓':'✗',n)},J=c=>JSON.parse(ev(`JSON.stringify(${c})`)),pi=n=>ev(`P.findIndex((p,k)=>k<NL&&pname(k)==='${n}')`);
 const load=()=>{G.load();ev('window.TEV=[];showEvent=window.showEvent=(t,ti,x,o)=>{TEV.push({t,ti,x,n:o.map(y=>y[0])})};window.TAP=[];window.autoPauseHit=(k,m)=>{TAP.push([k,m])};1')};
 // 1 五個地方軍 × 接受、婉拒(山西已經併入,借用讀檔前的狀態:把它復活)
 for(const t of['SHX','GXC','YUN','XSM','PRC'])for(const y of[1,0]){load();if(t==='SHX')ev(`{const T=N_('SHX');T.alive=true;T.ai=true;T.war=['JAP'];T.leader='閻錫山';S.prov[${pi('太原')}].c=S.prov[${pi('太原')}].o='SHX';let k=0;for(const u of S.units)if(u.tag==='CHI'&&k<5){u.tag='SHX';k++}refreshAll()}1`);
  const b=J(`[N_('CHI').provs,S.units.filter(u=>u.tag==='CHI').length,S.units.filter(u=>u.tag==='${t}').length,N_('CHI').stab,N_('${t}').provs,N_('CHI').war,N_('${t}').war]`);
  ev(`{const o=warlordEval;warlordEval=(C,T)=>({...o(C,T),ok:${!!y}});inviteWarlord(N_('CHI'),'${t}');warlordEval=o}1`);const E=J('TEV'),W=E.find(e=>/的回覆/.test(e.ti)),a=J(`[S.units.filter(u=>u.tag==='CHI').length,N_('CHI').stab,alive('${t}')]`);
  if(y||t==='SHX')console.log(W?W.x:JSON.stringify(E));const q=ev(`WL_SAY['${t}'][${y?0:1}]`);
  T(`${t} ${y?'接受':'婉拒'}:視窗、戰報都有那句話,結果相符`,W&&W.x.includes(q)&&ev(`S.log.some(l=>l.msg.includes('${q}'))`)&&(y?!a[2]&&a[0]===b[1]+b[2]&&W.x.includes(`${b[2]} 個師`)&&a[1]<b[3]&&W.x.includes(`降到 ${Math.round(a[1]*100)}%`):a[2]&&a[0]===b[1]&&/主要原因/.test(W.x)))}
 load();ev("S.player='XSM';N_('XSM').ai=false;N_('CHI').ai=true;inviteWarlord(N_('CHI'),'XSM');1");T('玩家是地方軍時照舊由玩家選',J('TEV')[0].n.join()==='接受併入,婉拒');
 load();ev("S.player='SWI';inviteWarlord(N_('CHI'),'XSM');1");T('兩邊都是電腦:沒有視窗',J('TEV').length===0);
 // 2 通道暫停
 load();const X=(l)=>ev(`corridorInfo=()=>${l};1`),day=d=>ev(`S.day+=${d};corridorCheck('CHI');TAP.length`);const x=(n,r,nD=3)=>`[{c:${pi('保定')},main:${pi('石家莊')>=0?pi('石家莊'):pi('保定')},n:${n},r:${r},nD:${nD}}]`;ev("N_('CHI')._cor={};1");
 X(x(8,1.2));T('第一次暫停',day(0)===1);T('30 天內不說',day(10)===1);const lg=()=>ev("S.lossLog.filter(l=>/和後方相連/.test(l.msg)).reduce((a,l)=>a+(l.n||1),0)");let g=lg();for(let i=0;i<20;i++)day(1);T('滿 30 天、情況一樣:只寫戰報',ev('TAP.length')===1&&lg()===g+1);
 X(x(13,1.2));for(let i=0;i<30;i++)day(1);T('8 師變 13 師:再暫停,寫出原因',ev('TAP.length')===2&&/從 8 個變成 13 個/.test(ev('TAP[1][1]')));
 X(x(13,'Infinity',0));for(let i=0;i<30;i++)day(1);T('守軍沒了:再暫停',ev('TAP.length')===3);console.log('  ',ev('TAP[2][1]'));ev("N_('CHI')._cor=JSON.parse(JSON.stringify(N_('CHI')._cor));1");for(let i=0;i<31;i++)day(1);T('存檔後無限大不會壞、不再暫停',ev('TAP.length')===3);
 X('[]');for(let i=0;i<30;i++)day(1);X(x(8,1.2));day(1);T('危險消失 30 天後再出現:當作新的,暫停',ev('TAP.length')===4);
 load();ev(`N_('CHI')._cor={[${pi('保定')}]:S.day-5};1`);X(x(8,1.2));T('舊存檔 5 天前說過:不暫停,換成新格式',day(0)===0&&ev(`N_('CHI')._cor[${pi('保定')}].n`)===8);ev(`N_('CHI')._cor={[${pi('保定')}]:S.day-60};1`);T('舊存檔 60 天前說過:當作新的',day(0)===1);
 // 3 敵方海路補給
 load();const F=n=>J(`seaFedTxt(S.prov[${pi(n)}].c,${pi(n)})`);console.log('溫州',F('溫州'));T('溫州:正常,從海路來,東海、台灣海峽',/^正常,從海路來\(/.test(F('溫州')[0])&&/東海/.test(F('溫州')[0])&&/台灣海峽/.test(F('溫州')[0]));
 const all=J(`(()=>{const o={};for(let i=0;i<NL;i++)if(atWar('CHI',S.prov[i].c)){const x=seaFedTxt(S.prov[i].c,i);(o[x?x[0]:'-']=o[x?x[0]:'-']||[]).push(pname(i))}return o})()`);for(const k in all)console.log('  ',k,all[k].length,all[k].slice(0,12).join('、'));
 T('和首都陸路相通的不寫',J(`seaFedTxt('JAP',N_('JAP').capital)`)===null);
 const Zs=J(`P[${pi('溫州')}].s`);const q0=v=>v/ev("surfStr({tag:'CHI',z:0,ships:{bb:100,cv:0,cl:0,dd:0,ss:0}})")*100;const fl=(z,k)=>ev(`S.fleets.push({id:99${z},tag:'CHI',z:${z},ships:{bb:${k},cv:0,cl:0,dd:0,ss:0},path:[],hp:1});S.day+=1;1`);console.log('海域',J(`P[${pi('溫州')}].s.map(z=>SEA(z).name+' '+JSON.stringify(seaControl('JAP',z)))`));
 const S1=(l,q)=>{load();for(const[z,k]of l)fl(Zs[z],k);console.log('  ',q,F('溫州'),J(`P[${pi('溫州')}].s.map(z=>seaZoneSt('JAP',z,new Map()))`))};
 S1([[0,q0(150)]],'東海有對手');S1([[1,q0(500)]],'台灣海峽有對手');S1([[1,q0(1000)]],'台灣海峽封住');
 S1([[0,400],[1,400]],'兩片都封');ev("computeSupply();1");T('兩片都封住:真的變成口袋,改由原本那行說明',ev(`pktAge('JAP',${pi('溫州')})`)>=0&&F('溫州')===null);
 // 4 通商破壞
 load();const H=()=>ev("__raid(N_('CHI'))");if(ev("typeof __raid==='function'")){console.log(H());const r0=ev("N_('CHI').raid");ev("computeRaid();1");T('公式沒變',Math.abs(ev("N_('CHI').raid")-r0)<1e-9);
  const pred=ev("N_('CHI').raid*RAID_T.asw1");ev("N_('CHI').done.push('asw1');computeRaid();1");T('聲納與反潛的預估和真的研究完一樣',Math.abs(ev("N_('CHI').raid")-pred)<1e-9);console.log(H());
  ev("N_('CHI').done.pop();removeSpirit(N_('CHI'),'d8_convoy','');N_('CHI')._m=null;computeRaid();1");console.log('沒有護航動員',ev("N_('CHI').raid"),H());T('沒有護航動員時回到 25%',Math.abs(ev("N_('CHI').raid")-.25)<1e-9);
  ev("addSpirit(N_('CHI'),'d8_convoy',180);N_('CHI')._m=null;computeRaid();1");T('執行後是寫的 21%',Math.round(ev("N_('CHI').raid")*100)===21&&Math.abs(ev("N_('CHI').raid")-r0)<1e-9);
  ev("N_('CHI').done=N_('CHI').done.filter(x=>x!=='dd1');1");console.log('沒有驅逐艦 I',H());ev("N_('CHI').raid=0;1");T('沒有破交時不寫',H()==='')}else T('raidHelpHTML 沒有露出',false);
 console.log(ok,'過',no,'失敗')},7);
