// 用資源還債:最多交到產量歸零
const {open}=require(process.env.H);(async()=>{const{b,p}=await open(72);const R=await p.evaluate(()=>{const o=[];const ok=(n,c,x)=>o.push((c?'過 ':'錯 ')+n+(c?'':' '+JSON.stringify(x)));newGame('CHI',{exp:true});UI.started=true;const N=N_('CHI');
  const id=Object.keys(SPIRITS).filter(k=>SPIRITS[k].m&&SPIRITS[k].m.add_tungsten<0);ok('找到用鎢還的貸款',id.length>=2,id);const base=resProd(N).tungsten;ok('一開始有鎢',base>6,base);
  addSpirit(N,id[0]);ok('有鎢時照樣交滿',Math.abs(resProd(N).tungsten-(base+SPIRITS[id[0]].m.add_tungsten))<.01,[base,resProd(N).tungsten]);
  addSpirit(N,id[1]);const L=[];for(let i=0;i<NL;i++)if(S.prov[i].c==='CHI'&&PR[i].tungsten){L.push(i);S.prov[i].c='JAP'}ok('鎢礦全丟:產量 0,不是負的',resProd(N).tungsten===0,resProd(N).tungsten);
  ok('貸款還在',hasSpirit(N,id[0])&&mods(N).lend>0);window.CAPT='oldpay';ok('關閉後照舊是負的',resProd(N).tungsten<0,resProd(N).tungsten);window.CAPT='';
  resTick();ok('不缺鎢時滿足不會是 0',N.rr.tungsten===1||N.rd.tungsten>0,[N.rr.tungsten,N.rd.tungsten]);
  for(const X of Object.values(S.nations))if(X.alive){const r=resProd(X);for(const k of RES_KEYS)if(r[k]<0)ok('有國家產量是負的',false,[X.tag,k,r[k]])}return o.join('\n')});console.log(R);console.log(JSON.stringify((p._errs||[]).slice(0,3)));await b.close()})()
