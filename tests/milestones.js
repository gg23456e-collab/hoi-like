// 史實里程碑表打分:node tests/milestones.js <tests/hist.js 的輸出資料夾>
// 20 項里程碑,原本由另一個 Claude 工作階段寫在暫存資料夾(ms.js,2026-12-13),這裡照原樣收進 repo(含它當天改過的華沙、倫敦兩項)。
// 沒有資料的項目(回傳 null)不計入該局分母。最後附上中國結局分類。
const fs=require('fs');const dir=process.argv[2]||'.';
const R=fs.readdirSync(dir).filter(f=>/^r_\d+\.out$/.test(f)).map(f=>{try{const o=JSON.parse(fs.readFileSync(dir+'/'+f,'utf8').trim().split('\n').pop());o.seed=+f.match(/\d+/)[0];return o.error?null:o}catch(e){return null}}).filter(Boolean).sort((a,b)=>a.seed-b.seed);
const ym=s=>{if(!s)return null;const[y,m]=s.split(/[/:]/).map(Number);return y*12+m-1};const Y=(y,m)=>y*12+m-1;
const inR=(s,a,b)=>{const v=ym(s);return v!=null&&v>=a&&v<=b};const never=s=>!s;
const M=[
 ['德國進攻波蘭 1939/8~10',r=>inR(r.war['GER-POL'],Y(1939,8),Y(1939,10))],
 ['波蘭被打敗 1939 年底前',r=>r.city&&('華沙'in r.city||r._hasPL)?inR(r.city['華沙'],0,Y(1939,12)):(r.v>=2?inR(r.city['華沙'],0,Y(1939,12)):null)],
 ['巴黎淪陷 1940/4~10',r=>inR(r.city['巴黎'],Y(1940,4),Y(1940,10))],
 ['法國投降 1940 年底前',r=>inR(r.cap.FRA,0,Y(1940,12))],
 ['倫敦沒淪陷',r=>r.v>=2?never(r.city['倫敦']):null],
 ['德蘇開戰 1941/4~9',r=>inR(r.war['GER-SOV'],Y(1941,4),Y(1941,9))],
 ['莫斯科沒淪陷',r=>never(r.city['莫斯科'])],
 ['列寧格勒沒淪陷',r=>never(r.city['列寧格勒'])],
 ['史達林格勒沒淪陷',r=>never(r.city['史達林格勒'])],
 ['蘇聯沒投降',r=>never(r.cap.SOV)],
 ['美國對德參戰 1941/9~1942/3',r=>inR(r.war['GER-USA'],Y(1941,9),Y(1942,3))],
 ['中日開戰 1937/6~9',r=>r.war['JAP-CHI']?inR(r.war['JAP-CHI'],Y(1937,6),Y(1937,9)):null],
 ['上海淪陷 1937/8~1938/2',r=>inR(r.city['上海'],Y(1937,8),Y(1938,2))],
 ['南京淪陷 1937/10~1938/4',r=>inR(r.city['南京'],Y(1937,10),Y(1938,4))],
 ['武漢淪陷 1938/6~1939/3',r=>inR(r.city['武漢'],Y(1938,6),Y(1939,3))],
 ['廣州淪陷 1938/6~1939/6',r=>inR(r.city['廣州'],Y(1938,6),Y(1939,6))],
 ['重慶沒淪陷',r=>never(r.city['重慶'])],
 ['中國 1941 年底仍抗戰',r=>r.cend===undefined&&!r._cw?null:(!r.cend||ym(r.cend.d)>=Y(1941,12))],
 ['日美開戰 1941/9~1942/3',r=>inR(r.war['JAP-USA'],Y(1941,9),Y(1942,3))],
 ['德日義到 1944 仍在打',r=>never(r.cap.GER)&&never(r.cap.JAP)&&never(r.cap.ITA)],
];
let tot=0,cnt=0;const per=[];
for(const [n,f] of M){let ok=0,k=0;for(const r of R){const v=f(r);if(v===null||v===undefined)continue;k++;if(v)ok++}per.push(`${n.padEnd(22,'　')} ${k?ok+'/'+k:'(沒有資料)'}`)}
for(const r of R){let ok=0,k=0;for(const[,f]of M){const v=f(r);if(v===null||v===undefined)continue;k++;if(v)ok++}tot+=ok/k;cnt++;r._sc=ok+'/'+k}
console.log(per.join('\n'));console.log('每局:',R.map(r=>r.seed+':'+r._sc).join(' '));console.log('平均符合',(tot/cnt*100).toFixed(1)+'%','('+cnt+' 局)');
// 中國結局
const E={A:'打到結束年,重慶沒丟',B:'和談停戰',D:'重慶淪陷,中國仍在抵抗',E:'中國投降',F:'日本投降'};const ce={};
for(const r of R){let k;const c=r.cend;if(c&&c.why==='cap')k='E';else if(c&&c.why==='japcap')k='F';else if(c)k='B';else if(r.city['重慶'])k='D';else k='A';(ce[k]=ce[k]||[]).push(r.seed+(c?'@'+c.d:''))}
console.log('\n中國結局:');for(const k of Object.keys(E))console.log(`  ${k} ${E[k]}: ${(ce[k]||[]).length}${ce[k]?'  ('+ce[k].join(' ')+')':''}`);
const cq=R.map(r=>r.city['重慶']).filter(Boolean);console.log(`重慶淪陷 ${cq.length}/${R.length} 局`+(cq.length?`,最早 ${cq.map(s=>s.split(':')[0]).sort((a,b)=>ym(a)-ym(b))[0]}`:''));
