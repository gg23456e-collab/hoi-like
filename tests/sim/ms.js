// 史實里程碑表打分:node ms.js <dir>
const fs=require('fs');const dir=process.argv[2]||'.';
const R=fs.readdirSync(dir).filter(f=>/^r_\d+\.out$/.test(f)).map(f=>{try{const o=JSON.parse(fs.readFileSync(dir+'/'+f,'utf8').trim().split('\n').pop());o.seed=+f.match(/\d+/)[0];return o}catch(e){return null}}).filter(Boolean).sort((a,b)=>a.seed-b.seed);
const ym=s=>{if(!s)return null;const[y,m]=s.split(/[/:]/).map(Number);return y*12+m-1};const Y=(y,m)=>y*12+m-1;
const inR=(s,a,b)=>{const v=ym(s);return v!=null&&v>=a&&v<=b};const never=s=>!s;
// v3:投降(含變成附庸)也算被打敗。dft(r,t)=最早的「投降或亡國」月份;cf=城市淪陷或所屬國先投降,取較早者
const first=(...a)=>{a=a.filter(Boolean);if(!a.length)return null;return a.sort((x,y)=>ym(x)-ym(y))[0]};
const dft=(r,t)=>first(r.capit&&r.capit[t],r.cap&&r.cap[t]);
const cf=(r,c,t)=>first(r.city&&r.city[c],r.v>=3?dft(r,t):null);
const M=[
 ['德國進攻波蘭 1939/8~10',r=>inR(r.war['GER-POL'],Y(1939,8),Y(1939,10))],
 ['波蘭被打敗 1939 年底前',r=>r.v>=2?inR(cf(r,'華沙','POL'),0,Y(1939,12)):null],
 ['巴黎淪陷 1940/4~10',r=>inR(cf(r,'巴黎','FRA'),Y(1940,4),Y(1940,10))],
 ['法國投降 1940 年底前',r=>inR(dft(r,'FRA'),0,Y(1940,12))],
 ['倫敦沒淪陷',r=>r.v>=2?never(r.city['倫敦']):null],
 ['德蘇開戰 1941/4~9',r=>inR(r.war['GER-SOV'],Y(1941,4),Y(1941,9))],
 ['莫斯科沒淪陷',r=>never(r.city['莫斯科'])],
 ['列寧格勒沒淪陷',r=>never(r.city['列寧格勒'])],
 ['史達林格勒沒淪陷',r=>never(r.city['史達林格勒'])],
 ['蘇聯沒投降',r=>never(dft(r,'SOV'))],
 ['美國對德參戰 1941/9~1942/3',r=>inR(r.war['GER-USA'],Y(1941,9),Y(1942,3))],
 ['中日開戰 1937/6~9',r=>r.war['JAP-CHI']?inR(r.war['JAP-CHI'],Y(1937,6),Y(1937,9)):null],
 ['上海淪陷 1937/8~1938/2',r=>inR(cf(r,'上海','CHI'),Y(1937,8),Y(1938,2))],
 ['南京淪陷 1937/10~1938/4',r=>inR(cf(r,'南京','CHI'),Y(1937,10),Y(1938,4))],
 ['武漢淪陷 1938/6~1939/3',r=>inR(cf(r,'武漢','CHI'),Y(1938,6),Y(1939,3))],
 ['廣州淪陷 1938/6~1939/6',r=>inR(cf(r,'廣州','CHI'),Y(1938,6),Y(1939,6))],
 ['重慶沒淪陷',r=>never(r.city['重慶'])],
 ['中國 1941 年底仍抗戰',r=>r.cend===undefined&&!r._cw?null:(!r.cend||ym(r.cend.d)>=Y(1941,12))],
 ['日美開戰 1941/9~1942/3',r=>inR(r.war['JAP-USA'],Y(1941,9),Y(1942,3))],
 ['德日義到 1944 仍在打',r=>never(dft(r,'GER'))&&never(dft(r,'JAP'))&&never(dft(r,'ITA'))],
];
let tot=0,cnt=0;const per=[];
for(const [n,f] of M){let ok=0,k=0;for(const r of R){const v=f(r);if(v===null||v===undefined)continue;k++;if(v)ok++}per.push(`${n.padEnd(22,'　')} ${k?ok+'/'+k:'(沒有資料)'}`)}
for(const r of R){let ok=0,k=0;for(const[,f]of M){const v=f(r);if(v===null||v===undefined)continue;k++;if(v)ok++}tot+=ok/k;cnt++;r._sc=ok+'/'+k}
console.log(per.join('\n'));console.log('每局:',R.map(r=>r.seed+':'+r._sc).join(' '));console.log('平均符合',(tot/cnt*100).toFixed(1)+'%');
