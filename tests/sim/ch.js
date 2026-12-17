const fs=require('fs');const dir=process.argv[2]||'.';
const R=fs.readdirSync(dir).filter(f=>/^r_\d+\.out$/.test(f)).map(f=>{try{const o=JSON.parse(fs.readFileSync(dir+'/'+f,'utf8').trim().split('\n').pop());o.seed=+f.match(/\d+/)[0];return o}catch(e){return null}}).filter(Boolean).sort((a,b)=>a.seed-b.seed);
const dd=d=>{const x=new Date(Date.UTC(1936,0,1)+d*864e5);return x.getUTCFullYear()+'/'+(x.getUTCMonth()+1)};
const cat={};const rows=[];
for(const r of R){const e=r.cend;const cq=r.city&&r.city['重慶'];let k;
 if(e&&e.why==='cap')k='E 中國投降';else if(e&&e.why==='japcap')k='F 日本投降';else if(e&&e.why==='coup')k='C 政變被迫和談';else if(e&&e.why==='peace')k='B 和談(非政變)';
 else if(cq&&r.cqWar)k='D 重慶淪陷仍抵抗';else k='A 打到 1944 重慶未失';
 cat[k]=(cat[k]||0)+1;const wc=(r.coups||[]).filter(c=>c.war);
 rows.push(`${r.seed}\t${k}\t結束 ${e?e.d+' vp'+e.vp:'-'}\t重慶 ${cq||'-'}${cq?(r.cqWar?'(戰時)':'(非戰時)'):''}\t戰時政變 ${wc.map(c=>dd(c.d)+' 支持'+c.ws+' 穩'+c.st+' vp'+c.vp).join('; ')||'-'}\t全部政變 ${(r.coups||[]).length}`)}
console.log(rows.join('\n'));console.log(cat);
console.log('戰時政變局數',R.filter(r=>(r.coups||[]).some(c=>c.war)).length,'/',R.length,' 重慶戰時淪陷',R.filter(r=>r.cqWar).length);
