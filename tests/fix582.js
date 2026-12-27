// 0.58.2:部隊回家的目的地、閒置提醒、走不到的邊境、復國提醒、使者台詞、提醒按鈕、顧問團
const {open}=require(process.env.H);(async()=>{const{b,p}=await open(582);const R=await p.evaluate(()=>{const o=[];const ok=(n,c,x)=>o.push((c?'過 ':'錯 ')+n+(c?'':' '+JSON.stringify(x)));
  const id=n=>{for(let i=0;i<NL;i++)if(pname(i)===n)return i},day=()=>{const d=S.day;while(S.day===d)step()};
  const start=t=>{newGame(t,{exp:true});UI.started=true;computeSupply();rebuildIndex();computeAir();window.ask=()=>{};window.showEvent=()=>{}};
  start('JAP');const N=N_('JAP');N.autoDef=true;
  // 在保加利亞放 40 個師,編成兩個集團軍;保加利亞當作盟友
  const F=S.fac[N.fac]||(S.fac.TT={n:'測試陣營',m:['JAP']},N.fac='TT',S.fac.TT);F.m.push('BUL');N_('BUL').fac=N.fac;const sf=id('索菲亞'),us=[];
  for(let k=0;k<40;k++)us.push(addUnit('JAP','inf',sf,1,1)||S.units[S.units.length-1]);rebuildIndex();
  const A1=newArmy(N,us.slice(0,20)),A2=newArmy(N,us.slice(20));for(const u of us.slice(0,20))u.army=A1.id;for(const u of us.slice(20))u.army=A2.id;
  const sofia=()=>(N._farIdle||[]).filter(x=>x.none&&LDc(x.q)===LDc(sf)).reduce((s,x)=>s+x.n,0),LDc=i=>friendComp('JAP')[i];
  S.day++;rebuildIndex();autoDefense(N);const n0=sofia();ok('閒置的師原本會算進去',n0>=30,n0);
  const r=epiHome();ok('可以回家',r.ok&&r.n>=40,r);autoDefense(N);ok('正在回國的不算閒置',sofia()===0,sofia());
  for(let k=0;k<12;k++)epiHomeDay();const D={};for(const u of us)if(u.ehT!=null)D[pname(u.ehT)]=(D[pname(u.ehT)]||0)+1;const ks=Object.keys(D);
  ok('目的地都是大城市',ks.length>=3&&ks.every(n=>PV[id(n)]>=5),D);ok('東京最多',ks.every(n=>D[n]<=(D['東京']||0)),D);ok('不去北方小島',!D['豐原']&&!D['幌筵島'],D);
  // 走不到的和平邊境
  start('JAP');{const N=N_('JAP');N.autoDef=true;const tk=id('東京'),L=[];for(let k=0;k<9;k++){const u=addUnit('JAP','inf',tk,1,1)||S.units[S.units.length-1];L.push(u)}const A=newArmy(N,L);for(const u of L)u.army=A.id;rebuildIndex();
    A.front={tgt:'SOV',border:true};A._hadF=true;S.log.length=0;armyPlanTick(N,A);ok('走不到的邊境改當預備隊',!A.front&&A.reserve===true,A.front);ok('不發警告',!S.log.some(l=>/沒有能走到/.test(l.msg)));
    A.front={tgt:'SOV',border:true};A.manFront=true;A._hadF=true;armyPlanTick(N,A);ok('手動指定的照舊提醒',!!A.front&&S.log.some(l=>/沒有能走到|走不到/.test(l.msg)))}
  // 復國提醒
  start('JAP');{const ps=[];for(let i=0;i<NL;i++)if(P[i].tag==='NET')ps.push(i);const cap=MAP.caps.NET,eu=ps.filter(i=>!colonial('NET',i)),col=ps.filter(i=>colonial('NET',i));
    const n=N_('NET');for(const u of S.units.slice())if(u.tag==='NET')u.dead=true;S.units=S.units.filter(u=>!u.dead);n.alive=false;for(const i of col){S.prov[i].o=S.prov[i].c='JAP'}for(const i of eu)S.prov[i].o=S.prov[i].c='BEL';rebuildIndex();S.log.length=0;
    const say=()=>S.log.filter(l=>/荷蘭已經復國/.test(l.msg)).length;
    reviveNation('NET',eu,null,null,null);rvDay();ok('復國當天先不提',say()===0);S.day++;rvDay();const m=(S.log.find(l=>/荷蘭已經復國/.test(l.msg))||{}).msg;ok('隔天提醒,寫出地方',m&&m.includes(pname(retList('JAP','NET')[0]))&&m.includes(`等 ${col.length} 省`)===col.length>4,m);o.push('訊息 '+m);
    S.day++;rvDay();ok('只提醒一次',say()===1);
    S.rvN={NET:S.day-1};N_('NET').war.push('JAP');N_('JAP').war.push('NET');rvDay();ok('交戰中先等',say()===1&&S.rvN.NET!=null);N_('NET').war=[];N_('JAP').war=[];
    for(const i of col)S.prov[i].o=S.prov[i].c='NET';rvDay();ok('手上沒有就不提',say()===1&&S.rvN.NET==null)}
  // 使者台詞
  start('JAP');{let bad=0,n=0;const bl=[];for(let d=0;d<30;d++){S.evL={};S.day=1200+d*3;const T=['ROM','BUL','HUN','GER'].map(t=>evSay(t,'JAP',bl,'keep').say);n++;if(new Set(T).size!==T.length)bad++}ok('四國同一天來,台詞都不同',bad===0,[bad,n]);
    S.evL={};let e=0;for(let k=0;k<60;k++){try{if(!evSay(['ROM','BUL'][k%2],'JAP',bl,'keep').say)e++}catch(x){e++}}ok('句子用完照樣有台詞',e===0,e)}
  // 顧問團
  start('CHI');{const a=p2AdvById('CHI','CHI_falk');const G=N_('GER');joinFaction('JAP',G.fac);ok('德日同陣營:召回',a.out.c(N_('CHI')),[G.fac,N_('JAP').fac]);G.over='JAP';ok('德國是附屬國:不召回',!a.out.c(N_('CHI')));G.over=null}
  return o});for(const x of R)console.log(x);
const R2=await p.evaluate(()=>{const o=[];const src=JSON.stringify([...document.styleSheets].flatMap(s=>{try{return[...s.cssRules].map(r=>r.cssText)}catch(e){return[]}}).filter(t=>/data-idk/.test(t)));o.push((/nowrap/.test(src)?'過 ':'錯 ')+'按鈕樣式');
  const T=document.createElement('div');T.id='todoX';const td=document.getElementById('todo');td.hidden=false;td.innerHTML='<span class="tdw"><button class="sm tdx">×</button><button class="sm">8 個師閒置在後方(沒有指派前線,或前線在海外、還沒渡海):清津 3 師、福岡 1 師 等(點擊查看)</button><button class="sm" data-idk="1">是我留的</button></span>';const h=td.querySelector('[data-idk]').getBoundingClientRect(),w=td.getBoundingClientRect();o.push((h.width>45&&w.width<=261?'過 ':'錯 ')+'「是我留的」一行 '+Math.round(h.width)+' '+Math.round(w.width));return o});
for(const x of R2)console.log(x);await b.close();process.exit([...R,...R2].some(x=>x.startsWith('錯'))?1:0)})().catch(e=>{console.log('ERR',e.message.slice(0,700));process.exit(1)});
