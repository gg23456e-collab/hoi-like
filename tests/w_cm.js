const {chromium}=require('playwright');const END=process.argv[2]||'1940-7';
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('http://localhost:8765/?'+Date.now());await p.waitForTimeout(2500);
console.log(await p.evaluate((END)=>{newGame('SWI');UI.started=true;computeSupply();rebuildIndex();computeAir();N_('SWI').ai=true;const out=[];
 const fl=t=>{const us=S.units.filter(u=>u.tag===t&&u.fl);const a={};const c={};for(const u of us)for(const k in u.fl){a[k]=(a[k]||0)+u.fl[k];c[k]=(c[k]||0)+1}return Object.keys(a).map(k=>k+':'+(a[k]/c[k]).toFixed(2)).join(' ')};
 const st=t=>{const u=S.units.find(u=>u.tag===t&&u.type==='inf');if(!u)return'';const s=unitStats(u);return `軟${s.soft|0} 硬${s.hard|0} 防${s.dfn|0} 突${s.brk|0} 甲${s.armor} 穿${s.pierce}`};
 out.push('開局 '+['GER','FRA','JAP','CHI','SOV','ENG'].map(t=>`${t}[fill0 ${fill0(N_(t)).toFixed(2)} ${st(t)}]`).join(' '));
 const [ey,em]=END.split('-').map(Number);const smp=[];
 while(S.day<dayOf(ey,em,1)){step();UI.evq=[];const d=dateOf(S.day);
   if(d.d===15&&d.m%6===0){out.push(dstr(S.day)+' 填充 '+['GER','FRA','JAP','CHI'].map(t=>t+'{'+fl(t)+'}').join(' '));
     const bs=(S.battles||[]).filter(b=>b.c).slice(0,4).map(b=>`${b.at}→${pname(b.E)}(${b.dt}) ${b.nA}v${b.nD} r${b.r.toFixed(2)} fa${b.c.fa|0}/def${b.c.db|0} fd${b.c.fd|0}/brk${b.c.ab|0}${b.c.arA?' 攻甲':''}${b.c.arD?' 守甲':''}`);out.push('  '+bs.join(' | '))}}
 const C=N_('CHI');out.push(`CHI ${alive('CHI')?Math.round(C.vpLost/C.vpOwn*100)+'%':'亡'} 投降:${S.log.filter(l=>/中華民國投降/.test(l.msg)).length} FRA:${alive('FRA')?'存':'亡'} ${S.log.filter(l=>/法國.*投降|投降.*法國/.test(l.msg)).map(l=>dstr(l.d)).join(',')} POL:${alive('POL')?'存':'亡'}`);
 return out.join('\n')},END));console.log('ERR',errs.slice(0,5).join('\n'));await b.close()})();
