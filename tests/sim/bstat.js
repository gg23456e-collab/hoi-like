// 彙整戰鬥過程量測(rec.js 以 BSTAT=1 跑出的結果):node bstat.js <資料夾> [第二個資料夾:對照]
const fs=require('fs');
const load=dir=>fs.readdirSync(dir).filter(f=>/^r_\d+\.out$/.test(f)).map(f=>{try{return JSON.parse(fs.readFileSync(dir+'/'+f,'utf8').trim().split('\n').pop())}catch(e){return null}}).filter(r=>r&&r.bs);
const q=(a,p)=>{if(!a.length)return null;const s=a.slice().sort((x,y)=>x-y);return s[Math.min(s.length-1,Math.floor(p*(s.length-1)+.5))]};
const pct=(a,b)=>b?Math.round(100*a/b)+'%':'-';const f2=x=>x==null?'-':x.toFixed(2);
const TN={plains:'平原',forest:'森林',hills:'丘陵',mountain:'山地',marsh:'沼澤',desert:'沙漠',jungle:'叢林',urban:'城市'};
const MAJ=['GER','SOV','ENG','FRA','JAP','CHN','USA','ITA'];
function rep(dir){const R=load(dir);console.log(`\n=== ${dir}(${R.length} 局) ===`);if(!R.length)return;
  // 只算 2 天以上的戰鬥(1 天的多半是守軍已撤走或攻方馬上停)
  const B=[].concat(...R.map(r=>r.bs.b)).filter(x=>x[2]>=2);const n1=[].concat(...R.map(r=>r.bs.b)).length;
  console.log(`\n一、各地形進攻(${B.length} 場 2 天以上的戰鬥;另有 ${n1-B.length} 場 1 天內結束)`);
  console.log('地形\t場數\t攻方勝\t天數中位/P90\t開打戰力比中位\t守方總倍率中位/P90\t陣地倍率中位/P90');
  const by={};for(const x of B)(by[x[0]]=by[x[0]]||[]).push(x);
  for(const t of Object.keys(by).sort((a,b)=>by[b].length-by[a].length)){const a=by[t];
    console.log(`${TN[t]||t}\t${a.length}\t${pct(a.filter(x=>x[3]).length,a.length)}\t${q(a.map(x=>x[2]),.5)}/${q(a.map(x=>x[2]),.9)}\t${f2(q(a.map(x=>x[4]),.5))}\t${f2(q(a.map(x=>x[5]),.5))}/${f2(q(a.map(x=>x[5]),.9))}\t${f2(q(a.map(x=>x[6]),.5))}/${f2(q(a.map(x=>x[6]),.9))}`)}
  const fo=B.filter(x=>x[8]>0),mf=B.filter(x=>(x[0]==='mountain'||x[0]==='hills')&&x[8]>0);
  console.log(`有要塞:${fo.length} 場,攻方勝 ${pct(fo.filter(x=>x[3]).length,fo.length)};山地/丘陵+要塞:${mf.length} 場,攻方勝 ${pct(mf.filter(x=>x[3]).length,mf.length)}`);
  console.log('\n二、要多少優勢才打得下(依開打時戰力比)');console.log('戰力比\t場數\t攻方勝\t天數中位');
  for(const[a,b]of[[0,.5],[.5,.9],[.9,1.2],[1.2,2],[2,4],[4,1e9]]){const s=B.filter(x=>x[4]>=a&&x[4]<b);console.log(`${a}–${b>1e8?'':b}\t${s.length}\t${pct(s.filter(x=>x[3]).length,s.length)}\t${q(s.map(x=>x[2]),.5)??'-'}`)}
  console.log('\n三、倍率分布(全部戰鬥)');
  for(const[i,nm]of[[5,'守方總倍率'],[6,'守方陣地倍率'],[7,'攻方總倍率']]){const a=B.map(x=>x[i]);console.log(`${nm}:中位 ${f2(q(a,.5))}、P90 ${f2(q(a,.9))}、最高 10% 的平均 ${f2((s=>s.reduce((u,v)=>u+v,0)/Math.max(1,s.length))(a.slice().sort((x,y)=>y-x).slice(0,Math.ceil(a.length/10))))}`)}
  console.log('\n四、每月新開戰場數(各局平均,依攻方,按年)');const yrs=[1937,1938,1939,1940,1941,1942,1943];console.log('國家\t'+yrs.join('\t'));
  for(const t of MAJ){const row=yrs.map(y=>{let s=0;for(const r of R)for(let m=1;m<=12;m++)s+=(r.bs.mon[y+'/'+m]||{})[t]||0;return (s/R.length/12).toFixed(1)});if(row.some(v=>v!=='0.0'))console.log(t+'\t'+row.join('\t'))}
  console.log('\n五、前線投入比例(交戰期間每 5 天抽樣的平均)');console.log('國家\t陸軍師\t在前線\t交戰中/前線\t寬度內上場/前線\t後方閒置');
  for(const t of MAJ){let o={n:0,tot:0,fr:0,inb:0,inw:0,rear:0};for(const r of R){const e=r.bs.eng[t==='CHN'?'CHI':t];if(e)for(const k in o)o[k]+=e[k]}if(!o.n)continue;
    console.log(`${t}\t${Math.round(o.tot/o.n)}\t${pct(o.fr,o.tot)}\t${pct(o.inb,o.fr)}\t${pct(o.inw,o.fr)}\t${pct(o.rear,o.tot)}`)}
  console.log('\n六、前線省份連續沒有戰鬥的天數(≥30 天的段落數,各局平均)');console.log('國家\t30–89\t90–179\t180–364\t365+');
  for(const t of MAJ){const a=[].concat(...R.map(r=>r.bs.q.filter(x=>x[0]===t)));if(!a.length)continue;const c=(lo,hi)=>(a.filter(x=>x[1]>=lo&&x[1]<hi).length/R.length).toFixed(1);console.log(`${t}\t${c(30,90)}\t${c(90,180)}\t${c(180,365)}\t${c(365,1e9)}`)}
  console.log('\n七、師團被殲滅原因(各局平均)');const dc={};for(const r of R)for(const t in r.bs.dc)for(const k in r.bs.dc[t])dc[k]=(dc[k]||0)+r.bs.dc[t][k];
  const tot=Object.values(dc).reduce((a,b)=>a+b,0);for(const k of Object.keys(dc).sort((a,b)=>dc[b]-dc[a]))console.log(`${k}\t${(dc[k]/R.length).toFixed(1)}\t${pct(dc[k],tot)}`);
  const esc={};for(const r of R)for(const t in r.bs.esc||{}){esc[0]=(esc[0]||0)+r.bs.esc[t][0];esc[1]=(esc[1]||0)+r.bs.esc[t][1]}console.log(`(對照:突圍成功 ${((esc[0]||0)/R.length).toFixed(1)}、海上撤退 ${((esc[1]||0)/R.length).toFixed(1)} 個師/局)`)}
for(const d of process.argv.slice(2))rep(d);
