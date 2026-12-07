// 將歷史國界轉成遊戲用的省份/海域地圖(topojson + 省份資料)
import fs from 'fs';
import {geoConicConformal} from 'd3-geo';
import {topology} from 'topojson-server';
import {presimplify, simplify} from 'topojson-simplify';
import {quantize} from 'topojson-client';
import {CITIES} from './cities.mjs';

const LON0=-26,LON1=62,LAT0=13,LAT1=72;
const W=2200;
const g38=JSON.parse(fs.readFileSync('world_1938.geojson'));
const g30=JSON.parse(fs.readFileSync('world_1930.geojson'));

const NAME2TAG={'Luxembourg':'LUX','Switzerland':'SWI','Spain':'SPA','United Kingdom':'ENG','Qatar':'ENG','Trucial Oman':'ENG','Muscat and Oman':'ENG','Oman (British Raj)':'ENG','Estonia':'EST','Latvia':'LAT','Lithuania':'LIT','Ireland':'IRE','Belgium':'BEL','France':'FRA','Albania':'ALB','Portugal':'POR','Turkey':'TUR','Iran':'IRN','Afghanistan':'AFG','Tunisia':'FRA','Algeria (France)':'FRA','Morocco (France)':'FRA','Netherlands':'NET','Libya':'ITA','Israel':'ENG','Mandatory Palestine (GB)':'ENG','Egypt':'ENG','Sudan':'ENG','Eritrea (Italy)':'ITA','Norway':'NOR','Bulgaria':'BUL','Romania':'ROM','Yemen (UK)':'ENG','Yemen':'YEM','Saudi Arabia':'SAU','Hejaz':'SAU','Hail':'SAU',"Emirate of Bin Shal'an":'SAU','French West Africa':'FRA','French Equatorial Africa':'FRA','Spanish Sahara':'SPA','Rio De Oro':'SPA','Spanish Morocco':'SPA','Czechoslovakia':'CZE','Hungary':'HUN','Germany':'GER','Poland':'POL','Sweden':'SWE','Finland':'FIN','Denmark':'DEN','India':'ENG','Yugoslavia':'YUG','Italy':'ITA','British Raj':'ENG','USSR':'SOV','Armenia':'SOV','Syria (France)':'FRA','Mesopotamia (GB)':'IRQ','Greece':'GRE','Andorra':'SPA','Ethiopia':'ITA','Eritrea':'ITA','Iceland':'ICE'};
const OVER30={'Austria':'AUS','Danzig':'DAN','Iceland':'ICE','Dodecanese Islands':'ITA'};

function polys(g){return g.type==='Polygon'?[g.coordinates]:g.type==='MultiPolygon'?g.coordinates:[]}
function bbox(g){let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const p of polys(g))for(const r of p)for(const q of r){a=Math.min(a,q[0]);b=Math.max(b,q[0]);c=Math.min(c,q[1]);d=Math.max(d,q[1])}return[a,b,c,d]}

const feats=[];
for(const f of g38.features){const n=f.properties.NAME;let t=NAME2TAG[n];
  if(!t&&n==null&&f.geometry){const[b0,b1,b2,b3]=bbox(f.geometry);if(b0>36&&b1<48&&b2>25&&b3<33)t='SAU'}
  if(t)feats.push([t,f.geometry])}
for(const f of g30.features){const t=OVER30[f.properties.NAME];if(t)feats.push([t,f.geometry])}
// 但澤之外,1930 圖的東普魯士屬德國(1938 圖已含),不需處理

const box={type:'Polygon',coordinates:[[...Array.from({length:45},(_,i)=>[LON0+(LON1-LON0)*i/44,LAT0]),...Array.from({length:45},(_,i)=>[LON1,LAT0+(LAT1-LAT0)*i/44]),...Array.from({length:45},(_,i)=>[LON1-(LON1-LON0)*i/44,LAT1]),...Array.from({length:45},(_,i)=>[LON0,LAT1-(LAT1-LAT0)*i/44])]]};
const proj=geoConicConformal().parallels([33,62]).rotate([-18,0]);
proj.fitWidth(W,{type:"MultiPoint",coordinates:box.coordinates[0]});
let minx=1e9,maxx=-1e9,miny=1e9,maxy=-1e9;
for(const q of box.coordinates[0]){const[x,y]=proj(q);minx=Math.min(minx,x);maxx=Math.max(maxx,x);miny=Math.min(miny,y);maxy=Math.max(maxy,y)}
// 也取上下邊緣中點(圓弧)
for(let i=0;i<=100;i++){for(const lat of[LAT0,LAT1]){const[x,y]=proj([LON0+(LON1-LON0)*i/100,lat]);miny=Math.min(miny,y);maxy=Math.max(maxy,y)}}
const tr=proj.translate();proj.translate([tr[0]-minx,tr[1]-miny]);
const H=Math.ceil(maxy-miny);
console.log('raster',W,H);

const N=W*H;
const TAGS=[...new Set(feats.map(f=>f[0]))].sort();
const tagIdx=Object.fromEntries(TAGS.map((t,i)=>[t,i+1]));
const land=new Int16Array(N); // 0=海 ; -1=範圍外 ; >0 國家
const inside=new Uint8Array(N);const LON=new Float32Array(N),LAT=new Float32Array(N);
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const ll=proj.invert([x+.5,y+.5]);const i=y*W+x;if(ll){LON[i]=ll[0];LAT[i]=ll[1];if(ll[0]>=LON0&&ll[0]<=LON1&&ll[1]>=LAT0&&ll[1]<=LAT1)inside[i]=1}}

function clampRing(r){return r.map(([a,b])=>proj([Math.max(-40,Math.min(80,a)),Math.max(0,Math.min(84,b))]))}
function fillPoly(rings,val){let y0=1e9,y1=-1e9;for(const r of rings)for(const p of r){y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}
  y0=Math.max(0,Math.floor(y0));y1=Math.min(H-1,Math.ceil(y1));
  for(let y=y0;y<=y1;y++){const sy=y+.5,xs=[];
    for(const r of rings)for(let i=0,j=r.length-1;i<r.length;j=i++){const[ax,ay]=r[j],[bx,by]=r[i];if((ay>sy)!==(by>sy))xs.push(ax+(sy-ay)/(by-ay)*(bx-ax))}
    xs.sort((a,b)=>a-b);
    for(let k=0;k+1<xs.length;k+=2){const a=Math.max(0,Math.ceil(xs[k]-.5)),b=Math.min(W-1,Math.floor(xs[k+1]-.5));for(let x=a;x<=b;x++)land[y*W+x]=val}}}
for(const[t,g]of feats)for(const p of polys(g)){if(t==='DEN'&&p[0][0][0]<-10)continue;fillPoly(p.map(clampRing),tagIdx[t])}
for(let i=0;i<N;i++)if(!inside[i])land[i]=-1;

// 連通元件工具
function components(pred){const comp=new Int32Array(N).fill(-1);const list=[];const st=new Int32Array(N);
  for(let i=0;i<N;i++){if(comp[i]>=0||!pred(i))continue;const id=list.length;let sp=0,px=[];st[sp++]=i;comp[i]=id;
    while(sp){const c=st[--sp];px.push(c);const x=c%W,y=(c/W)|0;
      const nb=[x>0?c-1:-1,x<W-1?c+1:-1,y>0?c-W:-1,y<H-1?c+W:-1];
      for(const n of nb)if(n>=0&&comp[n]<0&&pred(n)&&sameGroup(i,n)){comp[n]=id;st[sp++]=n}}
    list.push(px)}return{comp,list}}
let sameGroup=(a,b)=>land[a]===land[b];

// 清理小碎塊
for(let pass=0;pass<2;pass++){
  sameGroup=(a,b)=>land[a]===land[b];
  const {list}=components(i=>land[i]>0);
  for(const px of list){if(px.length>=70)continue;const cnt={};let sea=0;
    for(const c of px){const x=c%W,y=(c/W)|0;for(const n of[x>0?c-1:-1,x<W-1?c+1:-1,y>0?c-W:-1,y<H-1?c+W:-1]){if(n<0)continue;const v=land[n];if(v>0&&v!==land[px[0]])cnt[v]=(cnt[v]||0)+1;else if(v===0)sea++}}
    const best=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0];
    const v=best?+best[0]:0;for(const c of px)land[c]=v}
  // 內陸湖 -> 填成陸地
  sameGroup=()=>true;
  const sc=components(i=>land[i]===0);
  for(const px of sc.list){let edge=false;for(const c of px){const x=c%W,y=(c/W)|0;if(x===0||y===0||x===W-1||y===H-1){edge=true;break}
      for(const n of[c-1,c+1,c-W,c+W])if(land[n]===-1){edge=true;break}if(edge)break}
    const keepPts=[[34,43],[36.5,46],[50.5,42],[38,20],[28,40.75],[33,27]];
    let keep=edge&&px.length>2000;
    if(!keep){const set=new Set(px);for(const[lo,la]of keepPts){const[qx,qy]=proj([lo,la]);if(set.has(Math.floor(qy)*W+Math.floor(qx))){keep=true;break}}}
    if(keep)continue;
    // 用最常見的鄰國填
    const cnt={};for(const c of px)for(const n of[c-1,c+1,c-W,c+W])if(land[n]>0)cnt[land[n]]=(cnt[land[n]]||0)+1;
    const best=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0];if(best)for(const c of px)land[c]=+best[0]}
}

// 權重
function landW(lon,lat){
  if(lat<32.5&&lon<34&&!(lon>29.5&&lat>22))return .055;
  if(lon>=34&&lon<57&&lat<31)return .09;
  if(lon>=53&&lat<34.5)return .2;
  if(lat>65)return .3;
  if(lat>61.5&&lon>28)return .35;
  if(lon>48)return .32;
  if(lon>40&&lat>58)return .5;
  if(lon>=36&&lat<38)return .55;
  if(lat>62)return .55;
  return 1}
function seaW(lon,lat){
  if(lon<-9.5||lat>63)return .22;
  if(lon<-5&&lat<43)return .35;
  return 1}

const R=new Int32Array(N).fill(-1); // 最終區域 id
const regions=[]; // {type,tag,px}
function partition(px,k,isLand,tag,cityPts){
  if(k<=1){const id=regions.length;regions.push({type:isLand?'land':'sea',tag,px});for(const c of px)R[c]=id;return}
  // 子取樣
  const sx=[],sy=[],sw=[];const step=px.length>40000?3:px.length>8000?2:1;
  for(let i=0;i<px.length;i+=step*step===1?1:step){const c=px[i];const w=isLand?landW(LON[c],LAT[c]):seaW(LON[c],LAT[c]);sx.push(c%W);sy.push((c/W)|0);sw.push(w)}
  const cx=[],cy=[];
  for(const p of cityPts){if(cx.length>=k)break;cx.push(p[0]);cy.push(p[1])}
  let seedRand=12345;const rnd=()=>{seedRand=(seedRand*1103515245+12345)&0x7fffffff;return seedRand/0x7fffffff};
  while(cx.length<k){// 最遠點
    let bi=0,bd=-1;for(let t=0;t<400;t++){const i=(rnd()*sx.length)|0;let d=1e18;for(let j=0;j<cx.length;j++){const dx=sx[i]-cx[j],dy=sy[i]-cy[j];d=Math.min(d,dx*dx+dy*dy)}d*=sw[i];if(d>bd){bd=d;bi=i}}
    cx.push(sx[bi]);cy.push(sy[bi])}
  const fixed=Math.min(cityPts.length,k);
  for(let it=0;it<14;it++){const ax=new Float64Array(k),ay=new Float64Array(k),aw=new Float64Array(k);
    for(let i=0;i<sx.length;i++){let b=0,bd=1e18;for(let j=0;j<k;j++){const dx=sx[i]-cx[j],dy=sy[i]-cy[j],d=dx*dx+dy*dy;if(d<bd){bd=d;b=j}}ax[b]+=sx[i]*sw[i];ay[b]+=sy[i]*sw[i];aw[b]+=sw[i]}
    for(let j=0;j<k;j++)if(aw[j]>0){const nx=ax[j]/aw[j],ny=ay[j]/aw[j];const f=j<fixed?.35:1;cx[j]+=(nx-cx[j])*f;cy[j]+=(ny-cy[j])*f}}
  const base=regions.length;
  for(let j=0;j<k;j++)regions.push({type:isLand?'land':'sea',tag,px:[]});
  for(const c of px){const x=c%W,y=(c/W)|0;let b=0,bd=1e18;for(let j=0;j<k;j++){const dx=x-cx[j],dy=y-cy[j],d=dx*dx+dy*dy;if(d<bd){bd=d;b=j}}R[c]=base+b;regions[base+b].px.push(c)}
}

const cityPix=[];
for(const[tag,list]of Object.entries(CITIES))for(const[n,lon,lat,vp]of list){const[x,y]=proj([lon,lat]);const xi=Math.floor(x),yi=Math.floor(y);if(xi<0||yi<0||xi>=W||yi>=H)continue;cityPix.push({tag,n,x:xi,y:yi,vp,c:yi*W+xi})}

sameGroup=(a,b)=>land[a]===land[b];
const LC=components(i=>land[i]>0);
let totW=0;for(const px of LC.list)for(const c of px)totW+=landW(LON[c],LAT[c]);
const UNIT=totW/360;
for(const px of LC.list){const tag=TAGS[land[px[0]]-1];let w=0;for(const c of px)w+=landW(LON[c],LAT[c]);
  let k=Math.max(1,Math.round(w/UNIT));if(px.length<200)k=1;
  const set=new Set(px);const cps=cityPix.filter(p=>set.has(p.c)).sort((a,b)=>b.vp-a.vp).map(p=>[p.x,p.y]);
  // 去掉太近的城市種子
  const cs=[];for(const p of cps){if(cs.every(q=>(q[0]-p[0])**2+(q[1]-p[1])**2>(Math.sqrt(px.length/k)*.55)**2))cs.push(p)}
  partition(px,k,true,tag,cs)}
const nLandRaw=regions.length;
sameGroup=()=>true;
const SC=components(i=>land[i]===0);
let totS=0;for(const px of SC.list)for(const c of px)totS+=seaW(LON[c],LAT[c]);
const UNITS=totS/58;
for(const px of SC.list){if(px.length<40){continue}let w=0;for(const c of px)w+=seaW(LON[c],LAT[c]);partition(px,Math.max(1,Math.round(w/UNITS)),false,null,[])}
// 太小的海塊歸入相鄰海域或陸地
for(let i=0;i<N;i++)if(land[i]===0&&R[i]<0){for(const n of[i-1,i+1,i-W,i+W])if(n>=0&&n<N&&R[n]>=0&&regions[R[n]].type==='sea'){R[i]=R[n];break}}

// 修正非連通區塊:保留最大塊,其他併入鄰居
function fixFragments(){for(let id=0;id<regions.length;id++){const rg=regions[id];if(!rg.px.length)continue;
  const set=new Set(rg.px);const seen=new Set();const parts=[];
  for(const s of rg.px){if(seen.has(s))continue;const st=[s];seen.add(s);const part=[];while(st.length){const c=st.pop();part.push(c);const x=c%W;for(const n of[x>0?c-1:-1,x<W-1?c+1:-1,c-W,c+W])if(n>=0&&n<N&&set.has(n)&&!seen.has(n)){seen.add(n);st.push(n)}}parts.push(part)}
  if(parts.length<2)continue;parts.sort((a,b)=>b.length-a.length);
  for(let p=1;p<parts.length;p++){const part=parts[p];const cnt={};for(const c of part)for(const n of[c-1,c+1,c-W,c+W]){if(n<0||n>=N)continue;const r=R[n];if(r>=0&&r!==id&&regions[r].type===rg.type&&regions[r].tag===rg.tag)cnt[r]=(cnt[r]||0)+1}
    const best=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0];
    if(best){const t=+best[0];for(const c of part){R[c]=t;regions[t].px.push(c)}const ps=new Set(part);rg.px=rg.px.filter(c=>!ps.has(c))}
    else if(part.length>=60){const nid=regions.length;regions.push({type:rg.type,tag:rg.tag,px:part});for(const c of part)R[c]=nid;const ps=new Set(part);rg.px=rg.px.filter(c=>!ps.has(c))}
  }}}
fixFragments();
// 太小的陸地省份併入同國鄰居
for(let id=0;id<regions.length;id++){const rg=regions[id];if(rg.type!=='land'||!rg.px.length||rg.px.length>=90)continue;
  const cnt={};for(const c of rg.px)for(const n of[c-1,c+1,c-W,c+W]){if(n<0||n>=N)continue;const r=R[n];if(r>=0&&r!==id&&regions[r].type==='land'&&regions[r].tag===rg.tag)cnt[r]=(cnt[r]||0)+1}
  const best=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0];if(best){const t=+best[0];for(const c of rg.px){R[c]=t;regions[t].px.push(c)}rg.px=[]}}

// 重新編號:陸地在前
const order=regions.map((r,i)=>i).filter(i=>regions[i].px.length).sort((a,b)=>(regions[a].type==='land'?0:1)-(regions[b].type==='land'?0:1)||a-b);
const remap=new Int32Array(regions.length).fill(-1);order.forEach((o,i)=>remap[o]=i);
for(let i=0;i<N;i++)R[i]=R[i]>=0?remap[R[i]]:-1;
const REG=order.map(o=>regions[o]);
const NL=REG.filter(r=>r.type==='land').length;
console.log('land provinces',NL,'sea zones',REG.length-NL);

// 鄰接
const adj=REG.map(()=>new Map());
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,a=R[i];if(a<0)continue;
  if(x<W-1){const b=R[i+1];if(b>=0&&b!==a){adj[a].set(b,(adj[a].get(b)||0)+1);adj[b].set(a,(adj[b].get(a)||0)+1)}}
  if(y<H-1){const b=R[i+W];if(b>=0&&b!==a){adj[a].set(b,(adj[a].get(b)||0)+1);adj[b].set(a,(adj[b].get(a)||0)+1)}}}
// 海峽:近距離跨海的陸地省份
const straits=new Map();
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,a=R[i];if(a<0||a>=NL)continue;
  if(!((x>0&&R[i-1]>=NL)||(x<W-1&&R[i+1]>=NL)||(y>0&&R[i-W]>=NL)||(y<H-1&&R[i+W]>=NL)))continue;
  for(let dy=-6;dy<=6;dy+=2)for(let dx=-6;dx<=6;dx+=2){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=W||yy>=H)continue;const b=R[yy*W+xx];if(b<0||b>=NL||b===a||adj[a].has(b))continue;
    // 確認中間有海
    let sea=false;for(let t=1;t<6;t++){const q=R[Math.round(y+dy*t/6)*W+Math.round(x+dx*t/6)];if(q>=NL){sea=true;break}}if(!sea)continue;
    const k=a<b?a+','+b:b+','+a;const d=dx*dx+dy*dy;if(!straits.has(k)||straits.get(k)>d)straits.set(k,d)}}
for(const k of[...straits.keys()]){const[a,b]=k.split(',').map(Number);const isGB=r=>REG[r].tag==='ENG'&&LON[REG[r].px[0]]<2.5&&LAT[REG[r].px[0]]>49.5;if(isGB(a)!==isGB(b))straits.delete(k)}
console.log('straits',straits.size);
// 手動海上通道
const seaAt=(lo,la)=>{const[x0,y0]=proj([lo,la]);let best=-1,bd=1e9;for(let dy=-25;dy<=25;dy++)for(let dx=-25;dx<=25;dx++){const x=Math.floor(x0)+dx,y=Math.floor(y0)+dy;if(x<0||y<0||x>=W||y>=H)continue;const r=R[y*W+x];if(r>=NL&&dx*dx+dy*dy<bd){bd=dx*dx+dy*dy;best=r}}return best};
const seaLinks=[[[29.3,41.4],[28.6,40.8]],[[26.2,40.0],[27.3,40.6]],[[36.4,45.0],[36.8,45.7]],[[32.4,31.6],[32.6,29.3]]];
for(const[p,q]of seaLinks){const a=seaAt(...p),b=seaAt(...q);if(a>=0&&b>=0&&a!==b){adj[a].set(b,9);adj[b].set(a,9);console.log('sealink',a,b)}else console.log('sealink fail',p,q,a,b)}

// 環線追蹤
const VW=W+1;
function trace(id){const rg=REG[id];const out=new Map();let cnt=0;
  const add=(a,b)=>{let l=out.get(a);if(!l){l=[];out.set(a,l)}l.push(b);cnt++};
  for(const c of rg.px){const x=c%W,y=(c/W)|0;
    const up=y>0?R[c-W]:-2,dn=y<H-1?R[c+W]:-2,lf=x>0?R[c-1]:-2,rt=x<W-1?R[c+1]:-2;
    if(up!==id)add(y*VW+x,y*VW+x+1);
    if(rt!==id)add(y*VW+x+1,(y+1)*VW+x+1);
    if(dn!==id)add((y+1)*VW+x+1,(y+1)*VW+x);
    if(lf!==id)add((y+1)*VW+x,y*VW+x)}
  const rings=[];
  while(out.size){const[s]=out.keys();let cur=s,prev=null;const ring=[];
    for(let guard=0;guard<10000000;guard++){ring.push(cur);const l=out.get(cur);if(!l)break;let nx;
      if(l.length===1){nx=l[0];out.delete(cur)}
      else{// 優先右轉
        const px=prev==null?null:[prev%VW,(prev/VW)|0],cx=[cur%VW,(cur/VW)|0];let bi=0;
        if(px){const din=[cx[0]-px[0],cx[1]-px[1]];let bs=-9;l.forEach((n,k)=>{const d=[n%VW-cx[0],((n/VW)|0)-cx[1]];const cr=din[0]*d[1]-din[1]*d[0];const s=cr>0?2:cr===0?1:0;if(s>bs){bs=s;bi=k}})}
        nx=l.splice(bi,1)[0]}
      prev=cur;cur=nx;if(cur===s){const l2=out.get(s);if(!l2||!l2.length){out.delete(s);break}}}
    if(ring.length>=4)rings.push(ring.map(v=>[v%VW,(v/VW)|0]))}
  // 外環/洞
  const area=r=>{let a=0;for(let i=0,j=r.length-1;i<r.length;j=i++)a+=(r[j][0]*r[i][1]-r[i][0]*r[j][1]);return a/2};
  const outer=[],holes=[];for(const r of rings){r.push(r[0]);(area(r)>0?outer:holes).push(r)}
  const pip=(p,r)=>{let ins=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const[ax,ay]=r[j],[bx,by]=r[i];if((ay>p[1])!==(by>p[1])&&p[0]<ax+(p[1]-ay)/(by-ay)*(bx-ax))ins=!ins}return ins};
  const polysOut=outer.map(o=>[o]);
  for(const h of holes){const p=[h[0][0]+.5,h[0][1]+.5];const t=polysOut.find(po=>pip([h[0][0]+.01,h[0][1]+.01],po[0]));if(t)t.push(h);}
  return{type:'MultiPolygon',coordinates:polysOut}}
const geoms={};
const features=REG.map((r,id)=>({type:'Feature',id,properties:{},geometry:trace(id)}));
let topo=topology({r:{type:'FeatureCollection',features}});
topo=presimplify(topo);topo=simplify(topo,1.4);
topo=quantize(topo,1e4);

// 屬性
const terrainOf=(lon,lat)=>{
  const inBox=(a,b,c,d)=>lon>=a&&lon<=b&&lat>=c&&lat<=d;
  if((lat<32.3&&lon<34&&!inBox(29.5,33,22,31.6))||(lon>=34&&lon<57&&lat<31.5&&!inBox(43,49,29.5,33.5))||(lon>=54&&lat<35)||(lon>50&&lat<46&&lat>36&&lon<62&&!inBox(48,55,36,39)))return'desert';
  if(inBox(5.5,16.5,45.6,47.9)||inBox(-1.8,3,42,43.2)||inBox(38,49,41.2,43.8)||inBox(15.5,22.5,41,44.6)||inBox(5,16,59.5,68.5)||inBox(36,45.5,37.2,41)||inBox(45,55,28,36.5)||inBox(-8,8,30.8,35.6)||inBox(22.5,26,45.2,47.6)||inBox(13,15.5,41.5,43.5)||inBox(19.5,24,48,49.6)||inBox(56,60.5,53,61))return'mountain';
  if(inBox(23.5,31.5,51,53.3))return'marsh';
  if(lat>57&&lon>12||inBox(26,40,53,58)||inBox(8,14,49,51.5))return'forest';
  if(inBox(25,45,30,38)&&lat<36)return'hills';
  if(inBox(-9,0,37,43)||inBox(26,36,37,41)||inBox(19,23,39.5,42)||inBox(9,17,37.5,41.5))return'hills';
  return'plains'};
const cityByReg={};for(const c of cityPix){const r=R[c.c];if(r<0||r>=NL)continue;(cityByReg[r]=cityByReg[r]||[]).push(c)}
const out={W,H,nLand:NL,tags:TAGS,prov:[],sea:[],straits:[...straits.keys()].map(k=>k.split(',').map(Number))};
const SEAN=[["北海",3,56],["波羅的海",18,56.5],["波的尼亞灣",20,63],["芬蘭灣",26,59.8],["挪威海",3,66],["巴倫支海",38,71],["白海",38,65.5],["英吉利海峽",-2,50],["比斯開灣",-4,45],["凱爾特海",-8,50.5],["愛爾蘭海",-5,53.7],["北大西洋",-20,58],["大西洋",-18,45],["加那利海域",-18,30],["西非外海",-20,20],["西地中海",3,39],["第勒尼安海",12,40],["亞得里亞海",15.5,43],["愛奧尼亞海",18.5,37.5],["愛琴海",25,38.5],["東地中海",31,34],["利比亞海",19,33.5],["黑海",33,43],["亞速海",36.5,46],["裏海",50.5,42],["紅海",38,20],["波斯灣",51,27],["阿曼灣",58,24.5],["阿拉伯海",60,17],["亞丁灣",47,13],["斯卡格拉克海峽",9.5,57.8],["阿爾沃蘭海",-3,36],["利古里亞海",9,43.5],["馬爾馬拉海",28,40.7]];
for(let id=0;id<REG.length;id++){const rg=REG[id];let sx=0,sy=0;for(const c of rg.px){sx+=c%W;sy+=(c/W)|0}sx/=rg.px.length;sy/=rg.px.length;
  let best=rg.px[0],bd=1e18;for(const c of rg.px){const d=(c%W-sx)**2+(((c/W)|0)-sy)**2;if(d<bd){bd=d;best=c}}
  const cx=best%W,cy=(best/W)|0;const[lon,lat]=proj.invert([cx+.5,cy+.5]);
  const nb=[...adj[id].entries()].filter(([b,l])=>l>=2).map(([b])=>b);
  if(rg.type==='land'){const cities=(cityByReg[id]||[]).sort((a,b)=>b.vp-a.vp);
    out.prov.push({id,tag:rg.tag,x:cx,y:cy,lon:+lon.toFixed(2),lat:+lat.toFixed(2),a:rg.px.length,n:nb.filter(b=>b<NL),s:nb.filter(b=>b>=NL),t:terrainOf(lon,lat),c:cities.map(c=>[c.n,c.vp,c.x,c.y])})}
  else{let bn=SEAN[0],bdd=1e18;for(const s of SEAN){const[x,y]=proj([s[1],s[2]]);const d=(x-cx)**2+(y-cy)**2;if(d<bdd){bdd=d;bn=s}}
    out.sea.push({id,x:cx,y:cy,a:rg.px.length,n:nb.filter(b=>b>=NL),p:nb.filter(b=>b<NL),name:bn[0],lon:+lon.toFixed(1),lat:+lat.toFixed(1)})}}
// 省份命名
const allC=cityPix;
for(const p of out.prov){if(p.c.length){p.name=p.c[0][0];continue}
  let b=null,bd=1e18;for(const c of allC){if(c.tag!==p.tag)continue;const d=(c.x-p.x)**2+(c.y-p.y)**2;if(d<bd){bd=d;b=c}}
  if(!b){p.name=null;continue}
  const dx=p.x-b.x,dy=p.y-b.y;const dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'以東':'以西'):(dy>0?'以南':'以北');p.name=b.n+dir}
const used={};for(const p of out.prov){if(!p.name)continue;used[p.name]=(used[p.name]||0)+1;if(used[p.name]>1)p.name+=used[p.name]}
// 海域重名 -> 加方位
const byName={};for(const s of out.sea)(byName[s.name]=byName[s.name]||[]).push(s);
for(const[n,l]of Object.entries(byName)){if(l.length<2)continue;const mx=l.reduce((a,s)=>a+s.x,0)/l.length,my=l.reduce((a,s)=>a+s.y,0)/l.length;
  const lab=l.map(s=>{const dx=s.x-mx,dy=s.y-my;return Math.abs(dx)>Math.abs(dy)?(dx>0?'東':'西'):(dy>0?'南':'北')});
  const seen={};l.forEach((s,i)=>{seen[lab[i]]=(seen[lab[i]]||0)+1;s.name=n+'('+lab[i]+(seen[lab[i]]>1?seen[lab[i]]:'')+')'})}
fs.mkdirSync('../app/data',{recursive:true});
fs.writeFileSync('../app/data/topo.json',JSON.stringify(topo));
fs.writeFileSync('../app/data/map.json',JSON.stringify(out));
console.log('sizes',fs.statSync('../app/data/topo.json').size,fs.statSync('../app/data/map.json').size);
// 預覽用的 id 圖
const buf=Buffer.alloc(N*4);for(let i=0;i<N;i++){const r=R[i];let col=[20,20,20];if(r>=0&&r<NL){const t=TAGS.indexOf(REG[r].tag);col=[(t*67+r*13)%200+40,(t*131+r*7)%200+40,(t*29+r*23)%200+40]}else if(r>=NL)col=[30,60,110+(r*37)%80];buf[i*4]=col[0];buf[i*4+1]=col[1];buf[i*4+2]=col[2];buf[i*4+3]=255}
fs.writeFileSync('preview.raw',buf);fs.writeFileSync('preview.json',JSON.stringify({W,H}));
