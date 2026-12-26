/* 0.49:國策第一行結論、可以選的清單、提醒小圖示、拒絕和談「除非讓地」 */
const {open}=require(process.env.H||'./sim/h.js');
(async()=>{const {b,p}=await open(692);await p.setViewportSize({width:1280,height:900});const R=await p.evaluate(()=>{const out=[],ok=(n,c,x)=>out.push((c?'PASS ':'FAIL ')+n+(x!=null?' | '+x:''));
  newGame('GER',{exp:true});UI.started=true;document.getElementById('start').hidden=true;computeSupply();rebuildIndex();computeAir();window.ask=()=>Promise.resolve(0);window.showEvent=()=>{};
  const N=N_('GER'),tab=t=>document.querySelector(`[data-tab="${t}"]`).click();
  /* 國策:八國每張卡片的結論要和真的能不能選一致 */
  let bad=[],long=[],n=0;const ex=[];const PG=S.player;
  for(const t of ['GER','CHI','JAP','SOV','ENG','USA','FRA','ITA']){S.player=t;const M=N_(t);M.focus=M.focus||{cur:null,prog:0,done:[]};tab('overview');
    for(const cur of [0,1]){if(cur){const a=focusList(t).find(f=>focusAvail(M,f));M.focus.cur=a[0]}
    document.querySelector('[data-act="focus"]').click();
    for(const pg of ['early','late','post']){const tb=document.querySelector(`[data-ftab="${pg}"]`);if(!tb)continue;tb.click();
      for(const c of document.querySelectorAll('#fg [data-f]')){n++;const f=focusById(t,c.dataset.f),g=c.querySelector('.fgist').textContent,av=focusAvail(M,f);
        if(M.focus.cur===f[0]?!g.startsWith('進行中'):av?!(cur?g.startsWith('可以選'):g==='現在可以選'):/可以選/.test(g)||!/還差|🔒|已完成/.test(g))bad.push(t+f[1]+':'+g);if(g.length>60)long.push(g);if(n%60===0)ex.push(f[1]+' → '+g)}}
    const li=[...document.querySelectorAll('[data-fgo]')].map(x=>x.dataset.fgo).sort().join(),re=focusList(t).filter(f=>focusAvail(M,f)).map(f=>f[0]).sort().join();if(li!==re)bad.push(t+' 清單不同');
    document.querySelector('#tree [data-close]').click()}M.focus.cur=null}
  ok(`${n} 張卡片的結論和實際一致`,!bad.length,bad.slice(0,5).join(';'));ok('結論都不超過 60 字',!long.length,long.slice(0,3).join(' / '));out.push(ex.slice(0,14).join('\n'));
  S.player=PG;tab('overview');document.querySelector('[data-act="focus"]').click();
  /* 點清單跳到別頁的卡片 */
  const g0=document.querySelector('[data-fgo]');document.querySelector('[data-ftab="late"]').click();document.querySelector(`[data-fgo="${g0.dataset.fgo}"]`).click();const c0=document.getElementById('f_'+g0.dataset.fgo);ok('點清單會換頁並跳到卡片',!!c0&&!!c0.style.outline&&N.focus.cur==null);
  document.querySelector('#tree [data-close]').click();
  /* 提醒 */
  UI.todoMin=false;UI.dirty=true;tab('army');const T=()=>[...document.querySelectorAll('#todo [data-tdx]')].map(x=>x.dataset.tdx);const id=[...document.querySelectorAll('#todo .tdw')].find(x=>/研究槽/.test(x.textContent)).querySelector('[data-tdx]').dataset.tdx;N.todoSn={[id]:{u:S.day+30,t:'x'}};tab('air');ok('關掉後不見',!T().includes(id)&&!document.querySelector('#todo .tdi'));
  S.day+=30;tab('army');const ic=document.querySelector('#todo .tdi');if(!ic)out.push(JSON.stringify([id,N.todoSn,N.todoIc,document.getElementById('todo').innerText,document.getElementById('todo').hidden]));ok('期限到了只留小圖示',ic&&!T().includes(id),ic&&ic.title);
  const D=serialize();applySaveText(D);ok('讀檔後還是小圖示',!!N_('GER').todoIc[id]);S.day-=30;
  /* 和談 */
  newGame('CHI',{exp:true});computeSupply();rebuildIndex();const st=S.warStart;declareWar('JAP','CHI',{force:true});let o=null;window.showEvent=(a,b,c,opts)=>{o=opts};
  pnOffer('JAP','CHI','restore');const o3=o&&o.find(x=>x[0].includes('除非你們願意讓地'));ok('有「除非你們願意讓地」的選項',!!o3,o&&o.map(x=>x[0]).join('/'));o3[1]();ok('記住了',pnOnlyOn('JAP','CHI'));
  const jp=[...Array(NL).keys()].filter(i=>S.prov[i].o==='JAP'&&PV[i]>0),cn=[...Array(NL).keys()].filter(i=>S.prov[i].o==='CHI'&&PV[i]>0).sort((a,b)=>PV[a]-PV[b]);
  const bl=()=>pnBlocks('JAP','CHI');S.prov[cn[cn.length-1]].c='JAP';ok('日本留下佔到的地:不算讓地',!pnCedes('JAP','CHI',bl(),'keep'));ok('各自歸還:不算讓地',!pnCedes('JAP','CHI',bl(),'restore'));
  const big=jp.sort((a,b)=>PV[b]-PV[a]).slice(0,3);for(const i of big)S.prov[i].c='CHI';ok('中國留下日本的地、得多於失:算讓地',pnCedes('JAP','CHI',bl(),'keep'));
  /* 每週提議:沒讓地就不會來 */
  const B=pnBase;let cnt=0;const of=pnOffer;window.pnBase=(x,y)=>[['測試',x==='JAP'?200:0]];pnOffer=()=>{cnt++};
  for(const i of big)S.prov[i].c='JAP';pnS().no={};pnWeekly();const a0=cnt;pnOnlySet('JAP','CHI',false);pnS().no={};pnWeekly();ok('說過之後不來,取消後會來',a0===0&&cnt===1,a0+' '+cnt);
  pnOnlySet('JAP','CHI',true);for(const i of big)S.prov[i].c='CHI';pnS().no={};cnt=0;pnWeekly();out.push('願意讓地時來了 '+cnt+' 次');pnBase=B;pnOffer=of;
  UI.started=true;S.player='CHI';UI.dipSel='JAP';tab('dip');const bt=document.querySelector('[data-act="pnonly"]');ok('外交頁可以取消',!!bt);bt&&bt.click();ok('取消了',!pnOnlyOn('JAP','CHI'));
  return out});console.log(R.join('\n'));console.log('errs',JSON.stringify(p._errs));await b.close()})();
