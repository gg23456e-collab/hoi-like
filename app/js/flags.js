// 國旗(SVG,30x20 視框;複雜國徽簡化)
'use strict';
const FLAG_CACHE = {};
function flagSVG(tag){
  if(FLAG_CACHE[tag])return FLAG_CACHE[tag];
  const h3=(a,b,c)=>`<rect width="30" height="7" fill="${a}"/><rect y="6.66" width="30" height="7" fill="${b}"/><rect y="13.33" width="30" height="6.7" fill="${c}"/>`;
  const v3=(a,b,c)=>`<rect width="10" height="20" fill="${a}"/><rect x="10" width="10" height="20" fill="${b}"/><rect x="20" width="10" height="20" fill="${c}"/>`;
  const nordic=(bg,c1,c2)=>`<rect width="30" height="20" fill="${bg}"/><rect x="8" width="5" height="20" fill="${c1}"/><rect y="7.5" width="30" height="5" fill="${c1}"/>`+(c2?`<rect x="9.5" width="2" height="20" fill="${c2}"/><rect y="9" width="30" height="2" fill="${c2}"/>`:'');
  const star=(cx,cy,r,f)=>{let p='';for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.4:r;p+=(i?'L':'M')+(cx+Math.cos(a)*rr).toFixed(2)+','+(cy+Math.sin(a)*rr).toFixed(2)}return`<path d="${p}Z" fill="${f}"/>`};
  const UJ=`<svg width="15" height="10" viewBox="0 0 30 20"><rect width="30" height="20" fill="#012169"/><path d="M0,0L30,20M30,0L0,20" stroke="#fff" stroke-width="4"/><path d="M0,0L30,20M30,0L0,20" stroke="#c8102e" stroke-width="1.4"/><path d="M15,0V20M0,10H30" stroke="#fff" stroke-width="6"/><path d="M15,0V20M0,10H30" stroke="#c8102e" stroke-width="3.4"/></svg>`;
  const ROC=`<rect width="30" height="20" fill="#fe0000"/><rect width="15" height="10" fill="#000095"/>`+[...Array(12)].map((_,i)=>{const a=i*Math.PI/6;return`<path d="M${7.5+Math.cos(a-.13)*2.2},${5+Math.sin(a-.13)*2.2} L${7.5+Math.cos(a)*3.8},${5+Math.sin(a)*3.8} L${7.5+Math.cos(a+.13)*2.2},${5+Math.sin(a+.13)*2.2}Z" fill="#fff"/>`}).join('')+`<circle cx="7.5" cy="5" r="2.1" fill="#fff" stroke="#000095" stroke-width=".35"/>`;
  const F={
    GER:h3('#111','#fff','#d22'),
    ENG:`<rect width="30" height="20" fill="#012169"/><path d="M0,0L30,20M30,0L0,20" stroke="#fff" stroke-width="4"/><path d="M0,0L30,20M30,0L0,20" stroke="#c8102e" stroke-width="1.4"/><path d="M15,0V20M0,10H30" stroke="#fff" stroke-width="6"/><path d="M15,0V20M0,10H30" stroke="#c8102e" stroke-width="3.4"/>`,
    FRA:v3('#0055a4','#fff','#ef4135'),
    ITA:v3('#009246','#fff','#ce2b37')+`<rect x="12.5" y="6.5" width="5" height="6" rx="1" fill="#c8102e" stroke="#1d4fa0" stroke-width=".6"/><rect x="14.4" y="7.2" width="1.2" height="4.6" fill="#fff"/><rect x="13.1" y="8.9" width="3.8" height="1.2" fill="#fff"/>`,
    SOV:`<rect width="30" height="20" fill="#cc0000"/>`+star(5.5,3.6,1.6,'#ffd700')+`<path d="M3.6,9.6 A3,3 0 1 0 8.6,6.4" stroke="#ffd700" stroke-width="1" fill="none"/><path d="M4,6.2 L8,10" stroke="#ffd700" stroke-width="1.1"/><path d="M3.3,6.9 L4.7,5.5" stroke="#ffd700" stroke-width="1.6"/>`,
    POL:`<rect width="30" height="10" fill="#fff"/><rect y="10" width="30" height="10" fill="#dc143c"/>`,
    SPA:h3('#c60b1e','#ffc400','#6a2c91'),
    NSP:h3('#c60b1e','#ffc400','#c60b1e'),
    POR:`<rect width="12" height="20" fill="#046a38"/><rect x="12" width="18" height="20" fill="#da291c"/><circle cx="12" cy="10" r="3.6" fill="none" stroke="#ffe900" stroke-width="1"/><rect x="10.7" y="8.3" width="2.6" height="3.4" fill="#fff" stroke="#da291c" stroke-width=".5"/>`,
    AUS:h3('#ed2939','#fff','#ed2939'),
    CZE:`<rect width="30" height="10" fill="#fff"/><rect y="10" width="30" height="10" fill="#d7141a"/><path d="M0,0L15,10L0,20Z" fill="#11457e"/>`,
    HUN:h3('#ce2939','#fff','#477050'),
    ROM:v3('#002b7f','#fcd116','#ce1126'),
    YUG:h3('#2b49a1','#fff','#d52b1e'),
    BUL:h3('#fff','#00966e','#d62612'),
    GRE:`<rect width="30" height="20" fill="#0d5eaf"/>`+[1,3,5,7].map(i=>`<rect y="${i*20/9}" width="30" height="${20/9}" fill="#fff"/>`).join('')+`<rect width="11.1" height="11.1" fill="#0d5eaf"/><rect x="4.44" width="2.22" height="11.1" fill="#fff"/><rect y="4.44" width="11.1" height="2.22" fill="#fff"/>`,
    TUR:`<rect width="30" height="20" fill="#e30a17"/><circle cx="11" cy="10" r="5" fill="#fff"/><circle cx="12.3" cy="10" r="4" fill="#e30a17"/>`+star(17.5,10,2.4,'#fff'),
    ALB:`<rect width="30" height="20" fill="#e41e20"/><path d="M15,4 L18,7 L21,6 L19,10 L21,14 L17,12.5 L15,16 L13,12.5 L9,14 L11,10 L9,6 L12,7Z" fill="#111"/>`,
    SWE:nordic('#006aa7','#fecc00'),
    NOR:nordic('#ba0c2f','#fff','#00205b'),
    DEN:nordic('#c8102e','#fff'),
    FIN:nordic('#fff','#003580'),
    ICE:nordic('#02529c','#fff','#dc1e35'),
    EST:h3('#0072ce','#000','#fff'),
    LAT:`<rect width="30" height="20" fill="#9e3039"/><rect y="8" width="30" height="4" fill="#fff"/>`,
    LIT:h3('#fdb913','#006a44','#c1272d'),
    NET:h3('#ae1c28','#fff','#21468b'),
    BEL:v3('#000','#fdda24','#ef3340'),
    LUX:h3('#ed2939','#fff','#00a1de'),
    SWI:`<rect width="30" height="20" fill="#da291c"/><rect x="13" y="4" width="4" height="12" fill="#fff"/><rect x="9" y="8" width="12" height="4" fill="#fff"/>`,
    IRE:v3('#169b62','#fff','#ff883e'),
    DAN:`<rect width="30" height="20" fill="#d0103a"/><path d="M8,6.5V9.5M6.5,8H9.5M8,11.5V14.5M6.5,13H9.5" stroke="#fff" stroke-width="1"/><path d="M6,3.5 L7,2.5 L8,3.5 L9,2.5 L10,3.5 V5 H6Z" fill="#f5c400"/>`,
    IRN:h3('#239f40','#fff','#da0000')+`<circle cx="15" cy="10" r="2" fill="#d4a017"/>`,
    IRQ:h3('#000','#fff','#007a3d')+`<path d="M0,0 L7,6.67 L7,13.33 L0,20Z" fill="#ce1126"/>`+star(3,8.2,1,'#fff')+star(3,11.8,1,'#fff'),
    SAU:`<rect width="30" height="20" fill="#006c35"/><path d="M8,7.5 Q11,6 13,7.5 T18,7.5 T23,7" stroke="#fff" stroke-width=".9" fill="none"/><path d="M8,13 H22 M21,12 L23,13 L21,14" stroke="#fff" stroke-width=".9" fill="none"/>`,
    YEM:`<rect width="30" height="20" fill="#ce1126"/><path d="M7,13 Q15,8 23,7" stroke="#fff" stroke-width="1.2" fill="none"/>`+star(9,6,1.2,'#fff')+star(15,5,1.2,'#fff')+star(21,15,1.2,'#fff'),
    AFG:v3('#000','#d32011','#007a36')+`<circle cx="15" cy="10" r="3" fill="none" stroke="#fff" stroke-width=".8"/>`,
    JAP:`<rect width="30" height="20" fill="#fff"/><circle cx="15" cy="10" r="6" fill="#bc002d"/>`,
    USA:[...Array(13)].map((_,i)=>`<rect y="${i*20/13}" width="30" height="${20/13+.05}" fill="${i%2?'#fff':'#b22234'}"/>`).join('')+`<rect width="12" height="${20*7/13}" fill="#3c3b6e"/>`+[...Array(30)].map((_,i)=>`<circle cx="${1.2+(i%6)*1.9}" cy="${1.1+Math.floor(i/6)*2.05}" r=".45" fill="#fff"/>`).join(''),
    CHI:ROC,SHX:ROC,GXC:ROC,YUN:ROC,XSM:ROC,
    SIK:ROC+`<rect x="0" y="0" width="15" height="10" fill="none" stroke="#f5c400" stroke-width=".8"/>`,
    PRC:`<rect width="30" height="20" fill="#c8102e"/>`+star(15,10,4.5,'#ffd700')+`<circle cx="15" cy="10" r="1.6" fill="#c8102e"/>`,
    MAN:`<rect width="30" height="20" fill="#f5c400"/><rect width="10" height="2" fill="#c8102e"/><rect y="2" width="10" height="2" fill="#1e40a0"/><rect y="4" width="10" height="2" fill="#fff"/><rect y="6" width="10" height="2" fill="#111"/>`,
    TIB:`<rect width="30" height="20" fill="#1c3f94"/>`+[0,1,2,3,4,5].map(i=>{const a=Math.PI*(1+i/6),b=Math.PI*(1+(i+.5)/6);return`<path d="M15,13 L${15+Math.cos(a)*30},${13+Math.sin(a)*30} L${15+Math.cos(b)*30},${13+Math.sin(b)*30}Z" fill="#c8102e"/>`}).join('')+`<circle cx="15" cy="9" r="2.6" fill="#f5c400"/><path d="M0,20 L15,12 L30,20Z" fill="#fff"/><rect y="0" width="30" height="20" fill="none" stroke="#f5c400" stroke-width="1"/>`,
    MON:`<rect width="30" height="20" fill="#c4272f"/><circle cx="8" cy="7" r="1.6" fill="#f9cf02"/><rect x="6" y="9.4" width="4" height="1" fill="#f9cf02"/><rect x="6" y="11" width="4" height="4" fill="none" stroke="#f9cf02" stroke-width=".8"/><rect x="6" y="15.6" width="4" height="1" fill="#f9cf02"/>`,
    NEP:`<rect width="30" height="20" fill="#2c3e5a"/><path d="M4,1 L22,10 L9,10 L22,19 L4,19Z" fill="#dc143c" stroke="#003893" stroke-width="1.2"/><circle cx="8.5" cy="7" r="1.5" fill="#fff"/><circle cx="8.5" cy="15" r="1.8" fill="#fff"/>`,
    RAJ:`<rect width="30" height="20" fill="#c8102e"/>`+UJ+star(22,10,3.2,'#f5c400')+`<circle cx="22" cy="10" r="4.2" fill="none" stroke="#7aa0d8" stroke-width=".8"/>`,
    CAN:`<rect width="30" height="20" fill="#c8102e"/>`+UJ+`<path d="M20,7 H25 V11 Q22.5,14.5 20,11Z" fill="#f4e2b0" stroke="#6a8a3a" stroke-width=".6"/>`,
    AST:`<rect width="30" height="20" fill="#00247d"/>`+UJ+star(7.5,15.5,2.4,'#fff')+star(22,4,1.1,'#fff')+star(19,9,1.1,'#fff')+star(25,8,1.1,'#fff')+star(22,16,1.1,'#fff'),
    NZL:`<rect width="30" height="20" fill="#00247d"/>`+UJ+star(22,4,1.3,'#cc142b')+star(19,9,1.3,'#cc142b')+star(25,8,1.2,'#cc142b')+star(22,16,1.4,'#cc142b'),
    SAF:h3('#e66a1a','#fff','#00247d'),
    SIA:`<rect width="30" height="20" fill="#a51931"/><rect y="3.33" width="30" height="13.33" fill="#f4f5f8"/><rect y="6.67" width="30" height="6.67" fill="#2d2a4a"/>`,
    PHI:`<rect width="30" height="10" fill="#0038a8"/><rect y="10" width="30" height="10" fill="#ce1126"/><path d="M0,0 L14,10 L0,20Z" fill="#fff"/><circle cx="4.6" cy="10" r="1.6" fill="#fcd116"/>`,
    ETH:h3('#078930','#fcdd09','#da121a'),
    LIB:[...Array(11)].map((_,i)=>`<rect y="${i*20/11}" width="30" height="${20/11+.05}" fill="${i%2?'#fff':'#bf0a30'}"/>`).join('')+`<rect width="9" height="${20*5/11}" fill="#002868"/>`+star(4.5,4.5,2.2,'#fff'),
    MEX:v3('#006847','#fff','#ce1126')+`<circle cx="15" cy="10" r="2.4" fill="#8a5a2a"/>`,
    GUA:v3('#4997d0','#fff','#4997d0'),
    HON:h3('#0073cf','#fff','#0073cf')+[[15,10],[11,8.5],[19,8.5],[11,11.5],[19,11.5]].map(([x,y])=>star(x,y,.9,'#0073cf')).join(''),
    ELS:h3('#0f47af','#fff','#0f47af'),
    NIC:h3('#0067c6','#fff','#0067c6')+`<path d="M13,12 L15,8.5 L17,12Z" fill="none" stroke="#0067c6" stroke-width=".6"/>`,
    COS:`<rect width="30" height="20" fill="#002b7f"/><rect y="3.33" width="30" height="13.33" fill="#fff"/><rect y="6.67" width="30" height="6.67" fill="#ce1126"/>`,
    PAN:`<rect width="30" height="20" fill="#fff"/><rect x="15" width="15" height="10" fill="#da121a"/><rect y="10" width="15" height="10" fill="#072357"/>`+star(7.5,5,2,'#072357')+star(22.5,15,2,'#da121a'),
    CUB:[0,1,2,3,4].map(i=>`<rect y="${i*4}" width="30" height="4" fill="${i%2?'#fff':'#002a8f'}"/>`).join('')+`<path d="M0,0 L13,10 L0,20Z" fill="#cf142b"/>`+star(4.5,10,2.4,'#fff'),
    HAI:`<rect width="30" height="10" fill="#00209f"/><rect y="10" width="30" height="10" fill="#d21034"/>`,
    DOM:`<rect width="30" height="20" fill="#fff"/><rect width="13" height="8" fill="#002d62"/><rect x="17" width="13" height="8" fill="#ce1126"/><rect y="12" width="13" height="8" fill="#ce1126"/><rect x="17" y="12" width="13" height="8" fill="#002d62"/>`,
    COL:`<rect width="30" height="10" fill="#fcd116"/><rect y="10" width="30" height="5" fill="#003893"/><rect y="15" width="30" height="5" fill="#ce1126"/>`,
    VEN:h3('#ffcc00','#00247d','#cf142b')+[0,1,2,3,4,5,6].map(i=>{const a=Math.PI*(1.15+i*.7/6);return star(15+Math.cos(a)*4.5,12.5+Math.sin(a)*4.5,.7,'#fff')}).join(''),
    ECU:`<rect width="30" height="10" fill="#ffdd00"/><rect y="10" width="30" height="5" fill="#034ea2"/><rect y="15" width="30" height="5" fill="#ed1c24"/><circle cx="15" cy="10" r="2.4" fill="#7a5a2a"/>`,
    PER:v3('#d91023','#fff','#d91023'),
    BOL:h3('#d52b1e','#f9e300','#007934'),
    PAR:h3('#d52b1e','#fff','#0038a8')+`<circle cx="15" cy="10" r="1.8" fill="none" stroke="#333" stroke-width=".5"/>`,
    URU:[...Array(9)].map((_,i)=>`<rect y="${i*20/9}" width="30" height="${20/9+.05}" fill="${i%2?'#0038a8':'#fff'}"/>`).join('')+`<rect width="11" height="${20*5/9}" fill="#fff"/><circle cx="5.5" cy="5.5" r="2.6" fill="#fcd116"/>`,
    BRA:`<rect width="30" height="20" fill="#009c3b"/><path d="M15,2 L28,10 L15,18 L2,10Z" fill="#ffdf00"/><circle cx="15" cy="10" r="4.2" fill="#002776"/><path d="M11,9.2 Q15,8 19,10.6" stroke="#fff" stroke-width=".8" fill="none"/>`,
    ARG:h3('#74acdf','#fff','#74acdf')+`<circle cx="15" cy="10" r="2" fill="#f6b40e"/>`,
    CHL:`<rect width="30" height="10" fill="#fff"/><rect y="10" width="30" height="10" fill="#d52b1e"/><rect width="10" height="10" fill="#0039a6"/>`+star(5,5,2.4,'#fff'),
    VIC:v3('#0055a4','#fff','#ef4135')+`<path d="M15,4 V16 M12.5,6 L15,4 L17.5,6" stroke="#c9a227" stroke-width="1.1" fill="none"/>`,
  };
  const s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 20" preserveAspectRatio="none">${F[tag]||'<rect width="30" height="20" fill="#888"/>'}</svg>`;
  FLAG_CACHE[tag]=s;return s;
}
function flagHTML(tag,cls){return `<span class="flag ${cls||''}">${flagSVG(tag)}</span>`}
// 給 canvas 用的圖片
const FLAG_IMG = {};
function flagImg(tag){if(!FLAG_IMG[tag]){const i=new Image();i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(flagSVG(tag));FLAG_IMG[tag]=i}return FLAG_IMG[tag]}
