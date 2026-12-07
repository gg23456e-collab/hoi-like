// 診斷:(1)日本推不動的局 (2)大包圍怎麼發生
const {chromium}=require('playwright');const NR=+process.argv[2]||3;
(async()=>{const b=await chromium.launch();
for(let r=0;r<NR;r++){const p=await b.newPage();await p.goto('http://localhost:8765/?'+Date.now());await p.waitForTimeout(2500);
console.log(await p.evaluate(()=>{window.DIAG=true;newGame('SWI');UI.started=true;computeSupply();rebuildIndex();computeAir();N_('SWI').ai=true;
 const C=N_('CHI'),CN=new Set(['CHI','PRC','SHX','GXC','YUN','XSM']);const out=[];const snaps={};
 const region=i=>{const q=P[i];return q.lat>34?'華北':q.lon>116?'華東':q.lat>28?'華中':'華南'};
 while(S.day<dayOf(1940,1,1)){step();UI.evq=[];const d=dateOf(S.day);
   if(d.d===1){const k=d.y*100+d.m;const cu=S.units.filter(u=>CN.has(u.tag)&&!u.sea);const by={};for(const u of cu){const g=region(u.p);by[g]=(by[g]||0)+1}
     const jp={};for(const u of S.units)if(u.tag==='JAP'&&!u.sea&&CN.has(P[u.p].tag)){const g=region(u.p);jp[g]=(jp[g]||0)+1}
     snaps[k]=`中軍${JSON.stringify(by)} 日軍${JSON.stringify(jp)} 省${C.provs}`}}
 const ws=S.warStart['CHI-JAP'];out.push(`開戰 ${ws!=null?dstr(ws):'未開戰'} | 1937末失守? 1939末 ${alive('CHI')?Math.round(C.vpLost/C.vpOwn*100)+'%':'亡'} | 投降 ${S.log.filter(l=>/中華民國投降/.test(l.msg)).map(l=>dstr(l.d)).join(',')||'無'}`);
 out.push('日登陸: '+(S.invLog||[]).filter(x=>x.startsWith('JAP')).slice(0,6).join(' ; '));
 // 殲滅:依月份分組
 const dl=(S.deathLog||[]).filter(x=>CN.has(x[1]));const bym={};for(const x of dl){const d=dateOf(x[0]);const k=d.y*100+d.m;(bym[k]=bym[k]||[]).push(x)}
 const big=Object.entries(bym).filter(([k,v])=>v.length>=15).sort((a,b)=>b[1].length-a[1].length).slice(0,2);
 for(const[k,v]of big){const pc={};for(const x of v){const n=pname(x[2]);pc[n]=(pc[n]||0)+1}
   const ps=[...new Set(v.map(x=>x[2]))];const ring=new Set();for(const p of ps)for(const q of NB[p])if(q<NL&&!ps.includes(q))ring.add(pname(q)+'/'+S.prov[q].c);
   out.push(`大殲滅 ${Math.floor(k/100)}-${k%100}: ${v.length}師 地點${JSON.stringify(pc)} 周邊(現控制者):${[...ring].slice(0,12).join(',')}`);
   const pk=Math.floor(k/100)*100+(k%100)-1;out.push(`   前一月狀態: ${snaps[pk]||snaps[k]||''}`)}
 for(const k of[193708,193710,193801,193806,193812])if(snaps[k])out.push(`${Math.floor(k/100)}-${k%100} ${snaps[k]}`);
 return out.join('\n')}));await p.close()}
await b.close()})();
