// 全世界地圖:將 1938 歷史國界轉成遊戲省份/海域(米勒投影,左右可環繞)
import fs from 'fs';
import {topology} from 'topojson-server';
import {presimplify, simplify} from 'topojson-simplify';
import {quantize} from 'topojson-client';
import {CITIES} from './cities.mjs';
import {CITIES_W} from './cities_world.mjs';

const SEAM=-169;            // 地圖接縫經度(白令海峽)
const LAT0=-56,LAT1=78;
const W=5600;
const D2R=Math.PI/180;
const millerY=lat=>1.25*Math.log(Math.tan(Math.PI/4+0.4*lat*D2R));
const YT=millerY(LAT1),YB=millerY(LAT0);
const SC=W/(2*Math.PI);
const H=Math.ceil((YT-YB)*SC);
const lonX=lon=>((((lon-SEAM)%360)+360)%360)/360*W;
const proj=([lon,lat])=>[lonX(lon),(YT-millerY(Math.max(-85,Math.min(85,lat))))*SC];
const invert=([x,y])=>{const lon=SEAM+x/W*360;const my=YT-y/SC;const lat=(2.5*Math.atan(Math.exp(0.8*my))-0.625*Math.PI)/D2R;return[lon>180?lon-360:lon,lat]};
console.log('raster',W,H);

const g38=JSON.parse(fs.readFileSync('world_1938.geojson'));
const g30=JSON.parse(fs.readFileSync('world_1930.geojson'));
const M={'Afghanistan':'AFG','Albania':'ALB','Algeria (France)':'FRA','American Samoa':'USA','Andorra':'SPA','Angola (Portugal)':'POR','Anguilla':'ENG','Antigua and Barbuda':'ENG','Argentina':'ARG','Armenia':'SOV','Australia':'AST','Bahamas':'ENG','Barbados':'ENG','Belgian Congo':'BEL','Belgium':'BEL','Belize':'ENG','Bhutan':'RAJ','Bolivia':'BOL','Botswana':'ENG','Brazil':'BRA','British Raj':'RAJ','British Somaliland':'ENG','Brunei':'ENG','Bulgaria':'BUL','Burundi':'BEL','Cambodia':'FRA','Canada':'CAN','Ceylon':'ENG','Chile':'CHL','Chinese warlords':'CHI','Cochin China':'FRA','Colombia':'COL','Congo (France)':'FRA','Costa Rica':'COS','Cuba':'CUB','Czechoslovakia':'CZE','Denmark':'DEN','Dominica':'ENG','Dominican Republic':'DOM','Dominion of Newfoundland':'CAN','Dutch East Indies':'NET','Ecuador':'ECU','Egypt':'ENG','El Salvador':'ELS',"Emirate of Bin Shal'an":'SAU','Empire of Japan':'JAP','Eritrea (Italy)':'ITA','Estonia':'EST','Ethiopia (Italy)':'ETH','Fiji':'ENG','Finland':'FIN','France':'FRA','French Cameroons':'FRA','French Equatorial Africa':'FRA','French Guiana':'FRA','French Indo-China':'FRA','French Somaliland':'FRA','French West Africa':'FRA','Gambia, The':'ENG','Germany':'GER','Gilbert and Ellice Islands':'ENG','Gold Coast':'ENG','Greece':'GRE','Grenada':'ENG','Guadeloupe':'FRA','Guam':'USA','Guatemala':'GUA','Guinea-Bissau':'POR','Guyana':'ENG','Hail':'SAU','Haiti':'HAI','Hejaz':'SAU','Honduras':'HON','Hong Kong':'ENG','Hungary':'HUN','India':'RAJ','Iran':'IRN','Ireland':'IRE','Israel':'ENG','Italian Somaliland':'ITA','Italy':'ITA','Jamaica':'ENG','Kenya':'ENG','Laos':'FRA','Latvia':'LAT','Lesotho':'ENG','Liberia':'LIB','Libya':'ITA','Lithuania':'LIT','Luxembourg':'LUX','Madagascar (France)':'FRA','Malawi':'ENG','Malaysia':'ENG','Mandatory Palestine (GB)':'ENG','Martinique':'FRA','Mesopotamia (GB)':'IRQ','Mexico':'MEX','Mongolia':'MON','Montserrat':'ENG','Morocco (France)':'FRA','Mozambique (Portugal)':'POR','Muscat and Oman':'ENG','Nepal':'NEP','Netherlands':'NET','Netherlands Antilles':'NET','New Caledonia':'FRA','New Hebrides':'FRA','New Zealand':'NZL','Nicaragua':'NIC','Nigeria':'ENG','Niue':'NZL','Northern Rhodesia':'ENG','Norway':'NOR','Oman (British Raj)':'ENG','Panama':'PAN','Paraguay':'PAR','Peru':'PER','Philippines':'PHI','Poland':'POL','Portugal':'POR','Puerto Rico':'USA','Qatar':'ENG','Rapa Nui':'CHL','Rio De Oro':'SPA','Romania':'ROM','Rwanda (Belgium)':'BEL','Saipan':'JAP','Samoa':'NZL','Saudi Arabia':'SAU','Siam':'SIA','Sierra Leone':'ENG','Southern Rhodesia':'ENG','Spain':'SPA','Spanish Guinea':'SPA','Spanish Morocco':'SPA','Spanish Sahara':'SPA','Sudan':'ENG','Suriname':'NET','Swaziland':'ENG','Sweden':'SWE','Switzerland':'SWI','Syria (France)':'FRA','Tanzania, United Republic of':'ENG','Tibet':'TIB','Togo':'FRA','Tonga':'ENG','Trinidad':'ENG','Trucial Oman':'ENG','Tunisia':'FRA','Turkey':'TUR','Turks and Caicos Islands':'ENG','USSR':'SOV','Uganda':'ENG','Union of South Africa':'SAF','United Kingdom':'ENG','United States':'USA','United States Virgin Islands':'USA','Uruguay':'URU','Venezuela':'VEN','Walbis Bay':'SAF','Wallis and Futuna Islands':'FRA','Xinjiang':'SIK','Yemen':'YEM','Yemen (UK)':'ENG','Yugoslavia':'YUG'};
const OVER30={'Austria':'AUS','Danzig':'DAN','Iceland':'ICE','Dodecanese Islands':'ITA','Chinese Warlords':'CHI','Manchuria':'MAN','Empire of Japan':'JAP','Papua New Guinea':'AST','Far Eastern SSR':'SOV'};

function polys(g){return g.type==='Polygon'?[g.coordinates]:g.type==='MultiPolygon'?g.coordinates:[]}
function bbox(g){let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const p of polys(g))for(const r of p)for(const q of r){a=Math.min(a,q[0]);b=Math.max(b,q[0]);c=Math.min(c,q[1]);d=Math.max(d,q[1])}return[a,b,c,d]}
const feats=[];
for(const f of g38.features){if(!f.geometry)continue;const n=f.properties.NAME;let t=M[n];
  if(!t&&n==null){const[b0,b1,b2,b3]=bbox(f.geometry);
    if(b0>36&&b1<48&&b2>25&&b3<33)t='SAU';
    else if(b0>150&&b1<163&&b3<-2)t='ENG';
    else if(b0>130&&b1<172&&b2>4&&b3<20)t='JAP'}
  if(t)feats.push([t,f.geometry])}
for(const f of g30.features){const t=OVER30[f.properties.NAME];if(t&&f.geometry)feats.push([t,f.geometry])}

const N=W*H;
const TAGS0=[...new Set(feats.map(f=>f[0]))].sort();
const tagIdx=Object.fromEntries(TAGS0.map((t,i)=>[t,i+1]));
const land=new Int16Array(N);
const LON=new Float32Array(N),LAT=new Float32Array(N);
for(let y=0;y<H;y++){const lat=invert([0,y+.5])[1];for(let x=0;x<W;x++){const i=y*W+x;LAT[i]=lat;let lon=SEAM+(x+.5)/W*360;if(lon>180)lon-=360;LON[i]=lon}}
const wx=x=>((x%W)+W)%W;
function projRing(r){const out=[];let px=null;for(const q of r){let[x,y]=proj(q);if(px!=null){while(x-px>W/2)x-=W;while(px-x>W/2)x+=W}out.push([x,y]);px=x}return out}
function fillPoly(rings,val){let y0=1e9,y1=-1e9;for(const r of rings)for(const p of r){y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}
  y0=Math.max(0,Math.floor(y0));y1=Math.min(H-1,Math.ceil(y1));
  for(let y=y0;y<=y1;y++){const sy=y+.5,xs=[];
    for(const r of rings)for(let i=0,j=r.length-1;i<r.length;j=i++){const[ax,ay]=r[j],[bx,by]=r[i];if((ay>sy)!==(by>sy))xs.push(ax+(sy-ay)/(by-ay)*(bx-ax))}
    xs.sort((a,b)=>a-b);
    for(let k=0;k+1<xs.length;k+=2){const a=Math.ceil(xs[k]-.5),b=Math.floor(xs[k+1]-.5);if(b-a>W)continue;for(let x=a;x<=b;x++)land[y*W+wx(x)]=val}}}
for(const[t,g]of feats)for(const p of polys(g)){
  // 環內各點以第一點為基準展開;洞也以外環第一點對齊
  const rings=p.map(projRing);const x0=rings[0][0][0];
  for(const r of rings){const d=r[0][0]-x0;if(Math.abs(d)>W/2){const s=d>0?-W:W;for(const q of r)q[0]+=s}}
  fillPoly(rings,tagIdx[t])}

const nb4=c=>{const x=c%W,y=(c/W)|0;return[x>0?c-1:c+W-1,x<W-1?c+1:c-W+1,y>0?c-W:-1,y<H-1?c+W:-1]};
function components(pred,same){const comp=new Int32Array(N).fill(-1);const list=[];const st=new Int32Array(N);
  for(let i=0;i<N;i++){if(comp[i]>=0||!pred(i))continue;const id=list.length;let sp=0;const px=[];st[sp++]=i;comp[i]=id;
    while(sp){const c=st[--sp];px.push(c);for(const n of nb4(c))if(n>=0&&comp[n]<0&&pred(n)&&same(i,n)){comp[n]=id;st[sp++]=n}}
    list.push(px)}return{comp,list}}

// 有城市的小島保留
const KEEPC=new Set();{const all=[...Object.values(CITIES).flat(),...Object.values(CITIES_W).flat()];for(const[n,lon,lat]of all){if(lat<LAT0||lat>LAT1)continue;const[x,y]=proj([lon,lat]);for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){const yy=Math.floor(y)+dy;if(yy>=0&&yy<H)KEEPC.add(yy*W+wx(Math.floor(x)+dx))}}}
// 清理碎塊、填內陸湖
const keepPts=[[34,43],[36.5,46],[50.5,42],[38,20],[28,40.75],[33,27],[51,27]];
for(let pass=0;pass<2;pass++){
  const {list}=components(i=>land[i]>0,(a,b)=>land[a]===land[b]);
  for(const px of list){if(px.length>=50)continue;if(px.some(c=>KEEPC.has(c)))continue;const cnt={};
    for(const c of px)for(const n of nb4(c)){if(n<0)continue;const v=land[n];if(v>0&&v!==land[px[0]])cnt[v]=(cnt[v]||0)+1}
    const best=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0];const v=best?+best[0]:0;for(const c of px)land[c]=v}
  const sc=components(i=>land[i]===0,()=>true);
  for(const px of sc.list){let keep=px.length>60000;
    if(!keep){const set=new Set(px);for(const[lo,la]of keepPts){const[qx,qy]=proj([lo,la]);if(set.has(Math.floor(qy)*W+Math.floor(qx))){keep=true;break}}}
    if(keep)continue;
    const cnt={};for(const c of px)for(const n of nb4(c))if(n>=0&&land[n]>0)cnt[land[n]]=(cnt[land[n]]||0)+1;
    const best=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0];if(best)for(const c of px)land[c]=+best[0]}
}

const inB=(lon,lat,a,b,c,d)=>lon>=a&&lon<=b&&lat>=c&&lat<=d;
// 省份密度權重
function landW(lon,lat){
  if(inB(lon,lat,-11,42,35,71.5)){ // 歐洲
    if(lat>65)return .4; if(lat>61.5&&lon>28)return .45; if(lon>40&&lat>58)return .6; return 1.45}
  if(inB(lon,lat,-18,60,12,35.5)){ // 北非、中東
    if(lat<32.5&&lon<34&&!(lon>29.5&&lat>22))return .05;
    if(lon>=34&&lon<57&&lat<31)return .08; if(lon>=53)return .18; if(lon>=36&&lat<38)return .6; return 1.2}
  if(inB(lon,lat,42,62,35,71.5))return lat>62?.3:.5;   // 俄國東部、高加索
  if(lat>66)return .03;
  if(inB(lon,lat,120,146,30,46))return .85;               // 日本、朝鮮
  if(inB(lon,lat,128,146,46,52))return .25;
  if(inB(lon,lat,118,135,38,54))return .38;              // 滿洲
  if(inB(lon,lat,100,123,20,41))return .55;              // 中國本部
  if(inB(lon,lat,97,123,18,46))return .3;
  if(inB(lon,lat,62,100,35,55)||inB(lon,lat,85,120,40,55))return .07; // 中亞、蒙古、新疆
  if(inB(lon,lat,78,100,27,37))return .05;               // 西藏
  if(lon>58&&lat>50)return .055;                         // 西伯利亞
  if(inB(lon,lat,60,97,6,37))return .34;                 // 印度
  if(inB(lon,lat,92,130,-11,24))return .3;               // 東南亞、荷屬東印度
  if(inB(lon,lat,130,180,-12,10))return .14;
  if(inB(lon,lat,165,180,-48,-34))return .25;            // 紐西蘭
  if(inB(lon,lat,112,155,-45,-10)){                      // 澳洲
    if(lon>146||lat<-33.5||(lon<118&&lat<-30))return .14; return .035}
  if(inB(lon,lat,35,44,4,15))return .2;
  if(inB(lon,lat,-20,55,-36,12)){                        // 非洲
    if(lat<-22&&lon>16)return .16; return .075}
  if(inB(lon,lat,-130,-60,24,50)){                       // 美國本土
    if(lon>-100)return .42; return .2}
  if(inB(lon,lat,-141,-52,50,72))return lat>58?.03:.09;  // 加拿大
  if(inB(lon,lat,-170,-130,50,72))return .04;            // 阿拉斯加
  if(lon>-60&&lat>58)return .015;                        // 格陵蘭
  if(inB(lon,lat,-120,-58,6,33))return .2;               // 墨西哥、中美、加勒比
  if(inB(lon,lat,-82,-34,-56,13)){                       // 南美
    if(inB(lon,lat,-60,-34,-35,-15)||inB(lon,lat,-72,-55,-38,-30))return .15; return .085}
  return .15}
function seaW(lon,lat){
  if(inB(lon,lat,-6,42,30,47))return 1;                  // 地中海、黑海
  if(inB(lon,lat,-12,32,48,66))return 1;                 // 北海、波羅的海
  if(inB(lon,lat,-30,-6,30,66))return .3;
  if(lat>66||lat<-42)return .03;
  if(inB(lon,lat,32,60,10,31))return .5;                 // 紅海、波斯灣
  if(inB(lon,lat,98,150,-12,46))return .3;               // 東亞、東南亞海域
  if(inB(lon,lat,-100,-58,8,32))return .25;              // 加勒比、墨西哥灣
  if(inB(lon,lat,-82,-60,30,46))return .2;
  if(inB(lon,lat,130,180,-25,25)||inB(lon,lat,-180,-150,-25,25))return .1;
  if(inB(lon,lat,40,100,-15,25))return .1;
  return .05}
const TERR={jungle:[[-80,-44,-15,8],[8,31,-6,6],[95,155,-9,8],[97,110,9,22],[-92,-76,7,18]],
  desert:[[-17,34,15,32.3],[34,57,15,31.5],[54,70,25,35],[50,62,36,46],[75,112,36,45],[115,142,-31,-20],[12,25,-28,-18],[-72,-68,-28,-18],[-118,-108,30,37],[68,74,24,29]],
  mountain:[[5.5,16.5,45.6,47.9],[-1.8,3,42,43.2],[38,49,41.2,43.8],[15.5,22.5,41,44.6],[5,16,59.5,68.5],[36,45.5,37.2,41],[45,55,28,36.5],[-8,8,30.8,35.6],[22.5,26,45.2,47.6],[13,15.5,41.5,43.5],[19.5,24,48,49.6],[56,60.5,53,61],[72,100,27,37],[67,75,34,39],[-80,-64,-40,8],[-124,-105,36,55],[-120,-108,55,62],[86,98,46,52],[95,105,22,32],[136,140,35,37],[127,130,38,42],[36,40,6,14],[140,146,-7,-5]],
  marsh:[[23.5,31.5,51,53.3],[63,85,57,64],[-93,-80,50,57]],
  forest:[[12,180,57,66],[26,40,53,58],[8,14,49,51.5],[-135,-55,47,60],[-125,-115,40,50],[126,135,43,52],[-95,-80,30,36],[-80,-65,42,47],[28,40,-14,-5]]};
const terrainOf=(lon,lat)=>{for(const k of['jungle','desert','mountain','marsh','forest'])for(const[a,b,c,d]of TERR[k])if(inB(lon,lat,a,b,c,d))return k;
  if(inB(lon,lat,25,45,30,38)&&lat<36)return'hills';
  if(inB(lon,lat,-9,0,37,43)||inB(lon,lat,26,36,37,41)||inB(lon,lat,19,23,39.5,42)||inB(lon,lat,9,17,37.5,41.5)||inB(lon,lat,103,120,22,30))return'hills';
  if(lat>66)return'forest';
  return'plains'};

const R=new Int32Array(N).fill(-1);
const regions=[];
const dX=(a,b)=>{let d=a-b;if(d>W/2)d-=W;else if(d<-W/2)d+=W;return d};
function partition(px,k,isLand,tag,cityPts){
  // 以元件第一點為基準展開 x,避免跨接縫
  const bx=px[0]%W;const ux=c=>bx+dX(c%W,bx);
  if(k<=1){const id=regions.length;regions.push({type:isLand?'land':'sea',tag,px});for(const c of px)R[c]=id;return}
  const sx=[],sy=[],sw=[];const step=px.length>200000?4:px.length>40000?3:px.length>8000?2:1;
  for(let i=0;i<px.length;i+=step){const c=px[i];const w=isLand?landW(LON[c],LAT[c]):seaW(LON[c],LAT[c]);sx.push(ux(c));sy.push((c/W)|0);sw.push(w)}
  const cx=[],cy=[];
  for(const p of cityPts){if(cx.length>=k)break;cx.push(bx+dX(p[0],bx));cy.push(p[1])}
  let seed=12345;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff};
  while(cx.length<k){let bi=0,bd=-1;for(let t=0;t<300;t++){const i=(rnd()*sx.length)|0;let d=1e18;for(let j=0;j<cx.length;j++){const dx=sx[i]-cx[j],dy=sy[i]-cy[j];d=Math.min(d,dx*dx+dy*dy)}d*=sw[i];if(d>bd){bd=d;bi=i}}cx.push(sx[bi]);cy.push(sy[bi])}
  const fixed=Math.min(cityPts.length,k);
  for(let it=0;it<12;it++){const ax=new Float64Array(k),ay=new Float64Array(k),aw=new Float64Array(k);
    for(let i=0;i<sx.length;i++){let b=0,bd=1e18;for(let j=0;j<k;j++){const dx=sx[i]-cx[j],dy=sy[i]-cy[j],d=dx*dx+dy*dy;if(d<bd){bd=d;b=j}}ax[b]+=sx[i]*sw[i];ay[b]+=sy[i]*sw[i];aw[b]+=sw[i]}
    for(let j=0;j<k;j++)if(aw[j]>0){const nx=ax[j]/aw[j],ny=ay[j]/aw[j];const f=j<fixed?.35:1;cx[j]+=(nx-cx[j])*f;cy[j]+=(ny-cy[j])*f}}
  const base=regions.length;for(let j=0;j<k;j++)regions.push({type:isLand?'land':'sea',tag,px:[]});
  for(const c of px){const x=ux(c),y=(c/W)|0;let b=0,bd=1e18;for(let j=0;j<k;j++){const dx=x-cx[j],dy=y-cy[j],d=dx*dx+dy*dy;if(d<bd){bd=d;b=j}}R[c]=base+b;regions[base+b].px.push(c)}
}

const ALLC={};for(const[t,l]of Object.entries(CITIES))ALLC[t]=[...l];
for(const[t,l]of Object.entries(CITIES_W)){const tt=t.replace(/2$/,'');if(t.endsWith('2'))ALLC[tt]=[...(ALLC[tt]||[]),...l];else ALLC[tt]=[...l,...(ALLC[tt]||[])]}
// 首都順序:原歐洲清單者保持
for(const t of['SOV','AFG'])if(CITIES_W[t]&&CITIES[t]){ALLC[t]=t==='SOV'?[...CITIES.SOV,...CITIES_W.SOV]:[...CITIES_W.AFG,...CITIES.AFG]}
const cityPix=[];
for(const[tag,list]of Object.entries(ALLC))for(const[n,lon,lat,vp]of list){if(lat<LAT0||lat>LAT1)continue;const[x,y]=proj([lon,lat]);const xi=Math.floor(x)%W,yi=Math.floor(y);if(yi<0||yi>=H)continue;cityPix.push({tag,n,x:xi,y:yi,vp,c:yi*W+xi})}

const LC=components(i=>land[i]>0,(a,b)=>land[a]===land[b]);
let euW=0,totW=0;for(const px of LC.list)for(const c of px){const w=landW(LON[c],LAT[c]);totW+=w;if(inB(LON[c],LAT[c],-10,40,36,70))euW+=w}
const UNIT=euW/470;
console.log('land target',Math.round(totW/UNIT));
for(const px of LC.list){const tag=TAGS0[land[px[0]]-1];let w=0;for(const c of px)w+=landW(LON[c],LAT[c]);
  let k=Math.max(1,Math.round(w/UNIT));if(px.length<160)k=1;if(px.length<30&&!px.some(c=>KEEPC.has(c))){for(const c of px)land[c]=0;continue}
  const set=new Set(px);const cps=cityPix.filter(p=>set.has(p.c)).sort((a,b)=>b.vp-a.vp).map(p=>[p.x,p.y]);
  const cs=[];const md=(Math.sqrt(px.length/k)*.55)**2;for(const p of cps){if(cs.every(q=>dX(q[0],p[0])**2+(q[1]-p[1])**2>md))cs.push(p)}
  partition(px,k,true,tag,cs)}
const SCc=components(i=>land[i]===0,()=>true);
let totS=0;for(const px of SCc.list)for(const c of px)totS+=seaW(LON[c],LAT[c]);
const UNITS=totS/210;
for(const px of SCc.list){if(px.length<40)continue;let w=0;for(const c of px)w+=seaW(LON[c],LAT[c]);partition(px,Math.max(1,Math.round(w/UNITS)),false,null,[])}
for(let i=0;i<N;i++)if(land[i]===0&&R[i]<0){for(const n of nb4(i))if(n>=0&&R[n]>=0&&regions[R[n]].type==='sea'){R[i]=R[n];break}}
for(let i=0;i<N;i++)if(land[i]===0&&R[i]<0){for(const n of nb4(i))if(n>=0&&R[n]>=0){R[i]=R[n];break}}

function fixFragments(){for(let id=0;id<regions.length;id++){const rg=regions[id];if(!rg.px.length)continue;
  const set=new Set(rg.px);const seen=new Set();const parts=[];
  for(const s of rg.px){if(seen.has(s))continue;const st=[s];seen.add(s);const part=[];while(st.length){const c=st.pop();part.push(c);for(const n of nb4(c))if(n>=0&&set.has(n)&&!seen.has(n)){seen.add(n);st.push(n)}}parts.push(part)}
  if(parts.length<2)continue;parts.sort((a,b)=>b.length-a.length);
  for(let p=1;p<parts.length;p++){const part=parts[p];const cnt={};for(const c of part)for(const n of nb4(c)){if(n<0)continue;const r=R[n];if(r>=0&&r!==id&&regions[r].type===rg.type&&regions[r].tag===rg.tag)cnt[r]=(cnt[r]||0)+1}
    const best=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0];
    if(best){const t=+best[0];for(const c of part){R[c]=t;regions[t].px.push(c)}const ps=new Set(part);rg.px=rg.px.filter(c=>!ps.has(c))}
    else if(part.length>=50){const nid=regions.length;regions.push({type:rg.type,tag:rg.tag,px:part});for(const c of part)R[c]=nid;const ps=new Set(part);rg.px=rg.px.filter(c=>!ps.has(c))}
  }}}
fixFragments();
for(let id=0;id<regions.length;id++){const rg=regions[id];if(rg.type!=='land'||!rg.px.length||rg.px.length>=70)continue;
  const cnt={};for(const c of rg.px)for(const n of nb4(c)){if(n<0)continue;const r=R[n];if(r>=0&&r!==id&&regions[r].type==='land'&&regions[r].tag===rg.tag)cnt[r]=(cnt[r]||0)+1}
  const best=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0];if(best){const t=+best[0];for(const c of rg.px){R[c]=t;regions[t].px.push(c)}rg.px=[]}}

// 強制拆分:城市太近被併成一省的地區,依指定城市重新切分(只動該省,其他省份不變)
const SPLITS=[{at:[116.4,39.9],tag:'CHI',cities:[['北平',116.4,39.9,10],['天津',117.2,39.1,6],['保定',115.5,38.85,1],['唐山',118.18,39.63,1]]}];
const EXTRA_CITIES=[];
for(const sp of SPLITS){const[x0,y0]=proj(sp.at);const c0=Math.floor(y0)*W+(Math.floor(x0)%W);const id=R[c0];if(id<0||regions[id].type!=='land'){console.log('split fail',sp.at);continue}
  const rg=regions[id];const pts=sp.cities.map(c=>{const[x,y]=proj([c[1],c[2]]);return[x,y]});const bx=rg.px[0]%W;const ux=c=>bx+dX(c%W,bx);
  const ids=pts.map((p,k)=>k===0?id:(regions.push({type:'land',tag:rg.tag,px:[]}),regions.length-1));const all=rg.px;rg.px=[];
  for(const c of all){const x=ux(c),y=(c/W)|0;let b=0,bd=1e18;pts.forEach((p,k)=>{const d=(x-(bx+dX(p[0],bx)))**2+(y-p[1])**2;if(d<bd){bd=d;b=k}});R[c]=ids[b];regions[ids[b]].px.push(c)}
  console.log('split',sp.cities.map((c,k)=>c[0]+':'+regions[ids[k]].px.length).join(' '));
  for(const c of sp.cities)EXTRA_CITIES.push([sp.tag,...c])}
const order=regions.map((r,i)=>i).filter(i=>regions[i].px.length).sort((a,b)=>(regions[a].type==='land'?0:1)-(regions[b].type==='land'?0:1)||a-b);
const remap=new Int32Array(regions.length).fill(-1);order.forEach((o,i)=>remap[o]=i);
for(let i=0;i<N;i++)R[i]=R[i]>=0?remap[R[i]]:-1;
const REG=order.map(o=>regions[o]);
const NL=REG.filter(r=>r.type==='land').length;
console.log('land provinces',NL,'sea zones',REG.length-NL);

const adj=REG.map(()=>new Map());
const link=(a,b)=>{adj[a].set(b,(adj[a].get(b)||0)+1);adj[b].set(a,(adj[b].get(a)||0)+1)};
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,a=R[i];if(a<0)continue;
  const r=x<W-1?R[i+1]:R[i-W+1];if(r>=0&&r!==a)link(a,r);
  if(y<H-1){const b=R[i+W];if(b>=0&&b!==a)link(a,b)}}
const straits=new Map();
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,a=R[i];if(a<0||a>=NL)continue;
  if(!nb4(i).some(n=>n>=0&&R[n]>=NL))continue;
  for(let dy=-7;dy<=7;dy+=2)for(let dx=-7;dx<=7;dx+=2){const yy=y+dy;if(yy<0||yy>=H)continue;const b=R[yy*W+wx(x+dx)];if(b<0||b>=NL||b===a||adj[a].has(b))continue;
    let sea=false;for(let t=1;t<7;t++){const q=R[Math.round(y+dy*t/7)*W+wx(Math.round(x+dx*t/7))];if(q>=NL){sea=true;break}}if(!sea)continue;
    const k=a<b?a+','+b:b+','+a;const d=dx*dx+dy*dy;if(!straits.has(k)||straits.get(k)>d)straits.set(k,d)}}
const isGB=r=>{const c=REG[r].px[0];return REG[r].tag==='ENG'&&LON[c]<2.5&&LON[c]>-11&&LAT[c]>49.5&&LAT[c]<61};
for(const k of[...straits.keys()]){const[a,b]=k.split(',').map(Number);if(isGB(a)!==isGB(b))straits.delete(k)}
console.log('straits',straits.size);
const seaAt=(lo,la)=>{const[x0,y0]=proj([lo,la]);let best=-1,bd=1e9;for(let dy=-25;dy<=25;dy++)for(let dx=-25;dx<=25;dx++){const x=wx(Math.floor(x0)+dx),y=Math.floor(y0)+dy;if(y<0||y>=H)continue;const r=R[y*W+x];if(r>=NL&&dx*dx+dy*dy<bd){bd=dx*dx+dy*dy;best=r}}return best};
const seaLinks=[[[29.3,41.4],[28.6,40.8]],[[26.2,40.0],[27.3,40.6]],[[36.4,45.0],[36.8,45.7]],[[32.4,31.6],[32.6,29.3]],[[-79.9,9.6],[-79.5,8.7]]];
const canals=[];
for(const[p,q]of seaLinks){const a=seaAt(...p),b=seaAt(...q);if(a>=0&&b>=0&&a!==b){if(!adj[a].has(b)){adj[a].set(b,9);adj[b].set(a,9)}canals.push([a,b]);console.log('sealink',a,b)}else console.log('sealink fail',p,q,a,b)}

const VW=W+1;
function trace(id){const rg=REG[id];const out=new Map();
  const add=(a,b)=>{let l=out.get(a);if(!l){l=[];out.set(a,l)}l.push(b)};
  const same=(c)=>c===id;
  for(const c of rg.px){const x=c%W,y=(c/W)|0;
    const up=y>0?R[c-W]:-2,dn=y<H-1?R[c+W]:-2,lf=x>0?R[c-1]:-2,rt=x<W-1?R[c+1]:-2;
    if(!same(up))add(y*VW+x,y*VW+x+1);
    if(!same(rt))add(y*VW+x+1,(y+1)*VW+x+1);
    if(!same(dn))add((y+1)*VW+x+1,(y+1)*VW+x);
    if(!same(lf))add((y+1)*VW+x,y*VW+x)}
  const rings=[];
  while(out.size){const[s]=out.keys();let cur=s,prev=null;const ring=[];
    for(let guard=0;guard<10000000;guard++){ring.push(cur);const l=out.get(cur);if(!l)break;let nx;
      if(l.length===1){nx=l[0];out.delete(cur)}
      else{const px=prev==null?null:[prev%VW,(prev/VW)|0],cx=[cur%VW,(cur/VW)|0];let bi=0;
        if(px){const din=[cx[0]-px[0],cx[1]-px[1]];let bs=-9;l.forEach((n,k)=>{const d=[n%VW-cx[0],((n/VW)|0)-cx[1]];const cr=din[0]*d[1]-din[1]*d[0];const s=cr>0?2:cr===0?1:0;if(s>bs){bs=s;bi=k}})}
        nx=l.splice(bi,1)[0]}
      prev=cur;cur=nx;if(cur===s){const l2=out.get(s);if(!l2||!l2.length){out.delete(s);break}}}
    if(ring.length>=4)rings.push(ring.map(v=>[v%VW,(v/VW)|0]))}
  const area=r=>{let a=0;for(let i=0,j=r.length-1;i<r.length;j=i++)a+=(r[j][0]*r[i][1]-r[i][0]*r[j][1]);return a/2};
  const outer=[],holes=[];for(const r of rings){r.push(r[0]);(area(r)>0?outer:holes).push(r)}
  const pip=(p,r)=>{let ins=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const[ax,ay]=r[j],[bx,by]=r[i];if((ay>p[1])!==(by>p[1])&&p[0]<ax+(p[1]-ay)/(by-ay)*(bx-ax))ins=!ins}return ins};
  const polysOut=outer.map(o=>[o]);
  for(const h of holes){const t=polysOut.find(po=>pip([h[0][0]+.01,h[0][1]+.01],po[0]));if(t)t.push(h)}
  return{type:'MultiPolygon',coordinates:polysOut}}
const features=REG.map((r,id)=>({type:'Feature',id,properties:{},geometry:trace(id)}));
let topo=topology({r:{type:'FeatureCollection',features}});
topo=presimplify(topo);topo=simplify(topo,1.6);
topo=quantize(topo,2e4);

// 中國派系:依省份中心重新歸屬
const CHN=[['PRC',[[106.8,110.4,35.6,38.6]]],['SHX',[[110.4,114.5,34.6,40.7]]],['GXC',[[104.5,112.2,21.3,26.4]]],['YUN',[[97.5,105.5,21,29.2]]],['XSM',[[89,107,32.5,41.5]]]];
for(const[tag,n,lon,lat,vp]of EXTRA_CITIES){if(cityPix.some(c=>c.n===n))continue;const[x,y]=proj([lon,lat]);const xi=Math.floor(x)%W,yi=Math.floor(y);cityPix.push({tag,n,x:xi,y:yi,vp,c:yi*W+xi})}
const cityByReg={};for(const c of cityPix){let r=R[c.c];
  if(r<0||r>=NL||REG[r].tag!==c.tag){let best=-1,bd=1e9;for(let dy=-9;dy<=9;dy++)for(let dx=-9;dx<=9;dx++){const yy=c.y+dy;if(yy<0||yy>=H)continue;const q=R[yy*W+wx(c.x+dx)];if(q<0||q>=NL)continue;const d=dx*dx+dy*dy+(REG[q].tag===c.tag?0:400);if(d<bd){bd=d;best=q}}if(best>=0)r=best}
  if(r<0||r>=NL)continue;(cityByReg[r]=cityByReg[r]||[]).push(c)}
const out={W,H,seam:SEAM,lat0:LAT0,lat1:LAT1,wrap:1,nLand:NL,tags:[],prov:[],sea:[],straits:[...straits.keys()].map(k=>k.split(',').map(Number)),canals,caps:{}};
const SEAN=[["北海",3,56],["波羅的海",18,56.5],["波的尼亞灣",20,63],["芬蘭灣",26,59.8],["挪威海",3,66],["巴倫支海",38,71],["白海",38,65.5],["英吉利海峽",-2,50],["比斯開灣",-4,45],["凱爾特海",-8,50.5],["愛爾蘭海",-5,53.7],["北大西洋",-25,55],["大西洋",-20,42],["加那利海域",-18,30],["西非外海",-20,17],["西地中海",3,39],["第勒尼安海",12,40],["亞得里亞海",15.5,43],["愛奧尼亞海",18.5,37.5],["愛琴海",25,38.5],["東地中海",31,34],["利比亞海",19,33.5],["黑海",33,43],["亞速海",36.5,46],["裏海",50.5,42],["紅海",38,20],["波斯灣",51,27],["阿曼灣",58,24.5],["阿拉伯海",63,15],["亞丁灣",47,13],["斯卡格拉克海峽",9.5,57.8],["阿爾沃蘭海",-3,36],["利古里亞海",9,43.5],["馬爾馬拉海",28,40.7],
 ["喀拉海",70,74],["拉普捷夫海",125,76],["東西伯利亞海",160,73],["楚科奇海",-172,70],["白令海",-178,58],["阿拉斯加灣",-145,56],["東北太平洋",-140,40],["加州外海",-125,32],["夏威夷海域",-157,21],["中太平洋",-170,8],["鄂霍次克海",148,54],["日本海",135,40],["黃海",123,35.5],["渤海",120,38.7],["東海",125,29],["台灣海峽",119.5,24],["南海",114,15],["暹羅灣",101.5,10],["爪哇海",111,-5],["蘇拉威西海",122,3],["班達海",127,-5.5],["阿拉弗拉海",135,-9.5],["珊瑚海",153,-15],["俾斯麥海",148,-4],["所羅門海",155,-8],["菲律賓海",132,18],["北太平洋",165,35],["小笠原海域",142,27],["馬里亞納海域",146,15],["加羅林海域",150,7],["馬紹爾海域",168,9],["塔斯曼海",160,-38],["南太平洋",-150,-30],["東南太平洋",-95,-30],["南大洋",60,-48],["印度洋",75,-20],["孟加拉灣",88,15],["安達曼海",96,10],["馬六甲海峽",100,3],["莫三比克海峽",41,-18],["東非外海",48,-3],["幾內亞灣",3,2],["南大西洋",-15,-25],["巴西外海",-33,-10],["阿根廷海",-58,-45],["加勒比海",-75,15],["墨西哥灣",-90,25],["美東外海",-70,37],["百慕達海域",-62,30],["拉布拉多海",-55,57],["哈德遜灣",-85,60],["格陵蘭海",-5,74],["丹麥海峽",-28,66],["西北大西洋",-45,45],["中大西洋",-35,28],["秘魯外海",-82,-12],["巴拿馬灣",-82,5],["大澳灣",130,-36],["東印度洋",100,-15],["澳洲西北海域",115,-17],["帝汶海",125,-11],["馬斯克林海域",57,-20],["聖勞倫斯灣",-62,48],["巴芬灣",-65,72],["波弗特海",-140,72],["加利福尼亞灣",-111,27],["好望角海域",18,-38],["赤道大西洋",-25,0],["澳洲南方海域",140,-45],["南美西南海域",-85,-48],["東太平洋",-110,10],["西南印度洋",40,-38],["中南太平洋",-130,-10],["紐西蘭以東",-175,-35],["智利外海",-78,-30],["斐濟海域",175,-18],["阿留申海域",-175,50],["千島海域",155,45]];
for(let id=0;id<REG.length;id++){const rg=REG[id];const bx=rg.px[0]%W;let sx=0,sy=0;for(const c of rg.px){sx+=bx+dX(c%W,bx);sy+=(c/W)|0}sx/=rg.px.length;sy/=rg.px.length;
  let best=rg.px[0],bd=1e18;for(const c of rg.px){const d=dX(c%W,wx(Math.round(sx)))**2+(((c/W)|0)-sy)**2;if(d<bd){bd=d;best=c}}
  const cx=best%W,cy=(best/W)|0;const[lon,lat]=invert([cx+.5,cy+.5]);
  const nb=[...adj[id].entries()].filter(([b,l])=>l>=2).map(([b])=>b);
  if(rg.type==='land'){const cities=(cityByReg[id]||[]).sort((a,b)=>b.vp-a.vp);let tag=rg.tag;
    if(tag==='CHI')for(const[t,boxes]of CHN)if(boxes.some(b=>inB(lon,lat,...b))){tag=t;break}
    if(tag==='CHI'&&cities.some(c=>c.tag!=='CHI'&&CHN.some(q=>q[0]===c.tag)))tag=cities.find(c=>c.tag!=='CHI').tag;
    out.prov.push({id,tag,x:cx,y:cy,lon:+lon.toFixed(2),lat:+lat.toFixed(2),a:rg.px.length,n:nb.filter(b=>b<NL),s:nb.filter(b=>b>=NL),t:terrainOf(lon,lat),c:cities.map(c=>[c.n,c.vp,c.x,c.y])})}
  else{let bn=SEAN[0],bdd=1e18;for(const s of SEAN){const[x,y]=proj([s[1],s[2]]);const d=dX(x,cx)**2+(y-cy)**2;if(d<bdd){bdd=d;bn=s}}
    out.sea.push({id,x:cx,y:cy,a:rg.px.length,n:nb.filter(b=>b>=NL),p:nb.filter(b=>b<NL),name:bn[0],lon:+lon.toFixed(1),lat:+lat.toFixed(1)})}}
for(const[a,b]of canals){const A=out.sea[a-NL],B=out.sea[b-NL];if(!A.n.includes(b))A.n.push(b);if(!B.n.includes(a))B.n.push(a)}
out.tags=[...new Set(out.prov.map(p=>p.tag))].sort();
// 首都:清單第一個城市所在省份
for(const t of out.tags){const l=ALLC[t];if(!l)continue;for(const c of l){const p=out.prov.find(p=>p.tag===t&&p.c.some(q=>q[0]===c[0]));if(p){out.caps[t]=p.id;break}}}
for(const t of out.tags)if(out.caps[t]==null){const l=out.prov.filter(p=>p.tag===t).sort((a,b)=>b.a-a.a);out.caps[t]=l[0].id}
for(const p of out.prov){if(p.c.length){p.name=p.c[0][0];continue}
  let b=null,bd=1e18;for(const c of cityPix){if(c.tag!==p.tag&&!(p.tag!=='CHI'&&false))continue;const d=dX(c.x,p.x)**2+(c.y-p.y)**2;if(d<bd){bd=d;b=c}}
  if(!b){for(const c of cityPix){const d=dX(c.x,p.x)**2+(c.y-p.y)**2;if(d<bd){bd=d;b=c}}}
  if(!b){p.name=null;continue}
  const dx=dX(p.x,b.x),dy=p.y-b.y;const dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'以東':'以西'):(dy>0?'以南':'以北');p.name=b.n+dir}
const used={};for(const p of out.prov){if(!p.name)continue;used[p.name]=(used[p.name]||0)+1;if(used[p.name]>1)p.name+=used[p.name]}
const byName={};for(const s of out.sea)(byName[s.name]=byName[s.name]||[]).push(s);
for(const[n,l]of Object.entries(byName)){if(l.length<2)continue;const bx=l[0].x;const mx=l.reduce((a,s)=>a+dX(s.x,bx),0)/l.length+bx,my=l.reduce((a,s)=>a+s.y,0)/l.length;
  const lab=l.map(s=>{const dx=dX(s.x,mx),dy=s.y-my;return Math.abs(dx)>Math.abs(dy)?(dx>0?'東':'西'):(dy>0?'南':'北')});
  const seen={};l.forEach((s,i)=>{seen[lab[i]]=(seen[lab[i]]||0)+1;s.name=n+'('+lab[i]+(seen[lab[i]]>1?seen[lab[i]]:'')+')'})}
const cnt={};for(const p of out.prov)cnt[p.tag]=(cnt[p.tag]||0)+1;console.log(JSON.stringify(cnt));

fs.writeFileSync('/tmp/claude-0/s/480329591072/scratchpad/re_topo.json',JSON.stringify(topo));
fs.writeFileSync('/tmp/claude-0/s/480329591072/scratchpad/re_map.json',JSON.stringify(out));
console.log('sizes',fs.statSync('/tmp/claude-0/s/480329591072/scratchpad/re_topo.json').size,fs.statSync('/tmp/claude-0/s/480329591072/scratchpad/re_map.json').size);
// 預覽
const S2=4,PW=Math.floor(W/S2),PH=Math.floor(H/S2);const buf=Buffer.alloc(PW*PH*3);
const ptag=out.prov.map(p=>p.tag);
for(let y=0;y<PH;y++)for(let x=0;x<PW;x++){const r=R[(y*S2)*W+x*S2];let col=[20,20,20];if(r>=0&&r<NL){const t=out.tags.indexOf(ptag[r]);col=[(t*67+r*13)%200+40,(t*131+r*7)%200+40,(t*29+r*23)%200+40]}else if(r>=NL)col=[30,60,110+(r*37)%80];const o=(y*PW+x)*3;buf[o]=col[0];buf[o+1]=col[1];buf[o+2]=col[2]}
fs.writeFileSync('preview2.ppm',Buffer.concat([Buffer.from(`P6 ${PW} ${PH} 255\n`),buf]));
