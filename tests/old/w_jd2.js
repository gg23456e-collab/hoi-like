const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.goto('http://localhost:8765/?'+Date.now());await p.waitForTimeout(2500);
console.log(await p.evaluate(()=>{newGame('SWI');UI.started=true;computeSupply();rebuildIndex();computeAir();N_('SWI').ai=true;const out=[];
 const rep=()=>{const fr=[];for(let i=0;i<NL;i++)if(friendly('JAP',i)&&NB[i].some(q=>atWar('JAP',S.prov[q].c)))fr.push(i);
  out.push(dstr(S.day)+' 前線:'+fr.map(i=>`${pname(i)}[${S.prov[i].c}]${S.units.filter(u=>u.tag==='JAP'&&u.p===i&&!u.sea).length}`).join(' '));
  // 日方/滿洲與中國接壤:所有 MAN/JAP 控制省份鄰近中國方省份
  const bord=[];for(let i=0;i<NL;i++){const c=S.prov[i].c;if(c!=='MAN'&&c!=='JAP')continue;if(NB[i].some(q=>q<NL&&['CHI','PRC','SHX','GXC','YUN','XSM'].includes(S.prov[q].c)))bord.push(pname(i)+'['+c+(friendly('JAP',i)?'':' 非友')+']')}
  out.push('  與中方接壤:'+bord.join(' '));
  const J=N_('JAP');out.push('  MAN:'+JSON.stringify({ally:allied('JAP','MAN'),war:N_('MAN').war,ov:N_('MAN').ov||N_('MAN').puppetOf||N_('MAN').master}))};
 while(S.day<dayOf(1937,8,1)){step();UI.evq=[]}rep();
 while(S.day<dayOf(1938,7,1)){step();UI.evq=[]}rep();
 return out.join('\n')}));await b.close()})();
