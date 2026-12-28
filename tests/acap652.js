// 0.65.2:盟友首都被包圍的提醒
const {open}=require(process.env.H);(async()=>{const{b,p}=await open(653);const R=await p.evaluate(()=>{const o=[];const ok=(n,c,x)=>o.push((c?'過 ':'錯 ')+n+(c?'':' '+JSON.stringify(x)));
  newGame('ENG',{exp:true});UI.started=true;computeSupply();rebuildIndex();joinFaction('CZE',N_('ENG').fac);const war=(a,b)=>{if(!atWar(a,b)){N_(a).war.push(b);N_(b).war.push(a)}};war('ENG','GER');war('CZE','GER');
  const hits=[];window.autoPauseHit=(k,m)=>hits.push([k,m]);const L=()=>{const r=S.log.map(l=>l.msg).filter(m=>/首都/.test(m));S.log=[];return r};S.log=[];const c=N_('CZE').capital;
  acapCheck('ENG');ok('沒有被圍:不說',!L().length&&!hits.length,hits);const old=NB[c].filter(y=>y<NL).map(y=>[y,S.prov[y].c]);for(const[y]of old)S.prov[y].c='GER';rebuildIndex();computeSupply();
  acapCheck('ENG');let l=L();ok('被圍:說一次並暫停',l.length===1&&l[0].includes('布拉格')&&hits.length===1&&hits[0][0]==='enc',l);o.push('  '+l[0]);S.day++;acapCheck('ENG');ok('隔天不重複',!L().length&&hits.length===1);
  for(const[y,x]of old)S.prov[y].c=x;acapCheck('ENG');l=L();ok('解圍:寫一行、不暫停',l.length===1&&l[0].includes('解除')&&hits.length===1,l);for(const[y]of old)S.prov[y].c='GER';acapCheck('ENG');ok('30 天內又被圍:不重複',!L().length);S.day+=31;acapCheck('ENG');ok('30 天後再被圍:再說',L().length===1);
  S.prov[c].c='GER';acapCheck('ENG');ok('首都丟了:不說解圍',!L().length);
  const bad=Object.values(S.nations).filter(N=>N.alive&&N.tag!=='CZE'&&N.capital!=null&&acapCut(N.tag)).map(N=>N.tag);ok('開局其他國家都不算被圍',!bad.length,bad);const t0=performance.now();for(let i=0;i<20;i++)for(const N of Object.values(S.nations))if(N.alive)acapCut(N.tag);o.push('  全部國家一次 '+((performance.now()-t0)/20).toFixed(1)+' ms');return o.join('\n')});console.log(R);console.log(JSON.stringify((p._errs||[]).slice(0,3)));await b.close()})()
