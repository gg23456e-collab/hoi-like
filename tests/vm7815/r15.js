// 研究完成的自動暫停、元旦戰報的天數(捷克斯洛伐克,新開局;不用存檔)
require('./lib')((G,ev,w)=>{let n=0,bad=0;const ok=(b,t)=>{n++;if(!b)bad++;console.log(b?'  過':'  ✗ 沒過',t)};
 ev(`window.PZ=[];
  /* 走一天:記下這天完成的研究,和有沒有因為研究暫停 */
  window.day1=()=>{const N=N_(S.player),d0=N.done.length;S.speed=3;UI.pauseList=[];step();if(S.conf)S.conf=null;UI.evq=[];UI.evOpen=false;const p=UI.pauseList.some(x=>x.k==='res')&&S.speed===0;return{d:N.done.length-d0,p,s:dstr(S.day)}};
  window.fill=k=>{const N=N_(S.player);let g=0;k=Math.min(k,mods(N).slots);while(N.res.length<k&&g++<9){const c=TECHS.filter(t=>techAvail(N,t.id)).sort((a,b)=>a.y-b.y)[0];if(!c)break;startRes_(N,c.id)}};
  window.startRes_=(N,id)=>N.res.push({id,prog:0});
  window.near=(i,left)=>{const N=N_(S.player),r=N.res[i];r.prog=techCost(N,r.id)-mods(N).res*(left-.5)*Math.max(.2,1+(mods(N)['res_'+TECH[r.id].l]||0))};/* 再 left 天完成 */
  window.ng=()=>{__reseed(5);newGame('CZE',{exp:true});UI.started=true;UI.ap={res:true};UI.evq=[];rebuildIndex();refreshAll();computeSupply();computeAir();N_('CZE').slots=3;N_('CZE')._m=null;S.apD={};fill(9)};0`);
 const run=k=>{const o=[];for(let i=0;i<k;i++)o.push(JSON.parse(ev('JSON.stringify(day1())')));return o};const P=o=>o.filter(x=>x.p).length,D=o=>o.reduce((a,x)=>a+x.d,0);
 console.log('1 暫停');let o;
 ev('ng();near(0,2)');ok(ev('N_("CZE").res.length')===3,'三個槽都排滿');o=run(3);ok(D(o)===1&&P(o)===1,'第一次完成:停');
 ev('fill(9);near(0,3)');o=run(5);ok(D(o)===1&&P(o)===1,'補上後 30 天內再完成:照停');
 ev('near(0,3)');o=run(5);ok(D(o)===1&&P(o)===0,'空槽沒補,30 天內再完成:不停');
 ev('near(0,30)');o=run(33);ok(D(o)===1&&P(o)===1,'一直沒補,滿 30 天後的完成:停一次');
 ev('ng();near(0,2);near(1,2);near(2,2)');o=run(3);ok(D(o)===3&&P(o)===1,'同一天完成三項:只停一次');
 ev('fill(2);near(0,3)');o=run(4);ok(D(o)===1&&P(o)===0,'三個空槽只補兩個:還算沒補');
 console.log('2 多出來的槽');
 ev('ng();near(0,2)');run(3);ev('fill(9)');run(2);ev('FX.slot(N_("CZE"));near(0,3)');o=run(4);ok(D(o)===1&&P(o)===1,'補滿以後國策多給一個槽:下一次完成照停');
 ev('near(0,3)');o=run(4);ok(D(o)===1&&P(o)===0,'多出來的槽一直沒用:不重複停');
 ev(`ng();{const N=N_('CZE');const T=TECH.res2;for(const r of T.r)if(!has(N,r))N.done.push(r);N._m=null;N.res[0]={id:'res2',prog:0};near(0,2)}`);const s0=ev('mods(N_("CZE")).slots');o=run(3);ok(P(o)===1&&ev('mods(N_("CZE")).slots')===s0+1,'res2 完成:停一次,槽 +1');
 ev('fill(9);near(0,3)');o=run(4);ok(ev('N_("CZE").res.length')===s0&&P(o)===1,'新槽也補滿後再完成:停');
 console.log('3 國策直接完成、沒有科技可研究、舊存檔');
 ev('ng();near(0,2)');run(3);ev('fill(9)');run(1);ev(`window.F1=N_('CZE').res[1].id;S.speed=3;UI.pauseList=[];FX.tech(N_('CZE'),F1)`);ok(ev('S.speed===0&&UI.pauseList.some(x=>x.k==="res")'),'補滿後由國策完成:停');
 ev('near(0,1)');o=run(1);ok(P(o)===0,'接著當天、隔天再完成:不重複停');
 /* 可研究的只剩一項:兩個槽想補也補不了 */
 ev(`ng();{const N=N_('CZE');const keep=N.res[0].id;for(const t of TECHS)if(t.id!==keep&&!N.done.includes(t.id))N.done.push(t.id);N.res=[N.res[0]];S.apD={res:S.day-3};N._m=null}`);
 ok(ev('Object.keys(TECH).filter(id=>techAvail(N_("CZE"),id)).length')===0,'沒有別的可以研究');run(1);ok(ev('S.apD.res==null'),'補不了的空槽不算沒補');
 ev('near(0,1)');o=run(1);ok(D(o)===1&&P(o)===0,'最後一項完成、已經沒有科技:不停(和原本相同)');
 ev('ng();near(0,3);S.apD={res:S.day-10}');o=run(4);ok(P(o)===1,'舊存檔留著上次暫停的日子,槽是滿的:照停');
 ev('ng();UI.ap.res=false;near(0,2)');o=run(3);ok(D(o)===1&&P(o)===0,'取消勾選:不停');
 console.log('4 元旦戰報');
 ev(`ng();S.day=dayOf(1938,10,5)-1;{const N=N_('CZE');for(const t of TECHS)if(t.g&&t.g!=='C'){} N.done=N.done.filter(i=>!TECH[i].g);if(!N.done.includes('ms1'))N.done.push('ms1');N._m=null;N.res=[{id:'ms2',prog:0},{id:TECHS.find(t=>t.y===1941).id,prog:0}]}S.log=[]`);
 const c=JSON.parse(ev(`JSON.stringify(N_('CZE').res.map(r=>[TECH[r.id].n,techCost(N_('CZE'),r.id)]))`)),pre=ev(`(()=>{const N=N_('CZE');return dstr(S.day+Math.ceil(techCost(N,'ms2')/(mods(N).res*Math.max(.2,1+(mods(N).res_doc||0)))))})()`);
 let fin=null,ny=null;for(let i=0;i<260&&!fin;i++){const x=run(1)[0];ny=ny||ev(`(S.log.find(l=>/新的一年:超前/.test(l.msg))||{}).msg`);if(ev(`N_('CZE').done.includes('ms2')`))fin=x}
 console.log('    開始 1938/10/5,1938 年看到的預定完成日 '+pre+',實際 '+(fin&&fin.s)+(fin&&fin.p?'(有暫停)':'(沒有暫停)'));console.log('   ',ny);
 const c1=JSON.parse(ev(`JSON.stringify([techCost(N_('CZE'),'ms2'),techCost(N_('CZE'),N_('CZE').res[0]?N_('CZE').res[0].id:'ms2')])`));
 ok(ny&&ny.includes(`人海戰術(所需研究量 ${c[0][1]} → ${c1[0]}`),`人海戰術 ${c[0][1]} → ${c1[0]}`);ok(ny&&ny.includes(`${c[1][0]}(所需研究量 ${c[1][1]} → ${c1[1]}`),`${c[1][0]}(1941)${c[1][1]} → ${c1[1]}`);ok(!!fin,'跨年後提早完成');
 console.log(`${n-bad}/${n}`)},5)
