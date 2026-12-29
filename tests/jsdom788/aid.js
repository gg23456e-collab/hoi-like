// 求援開頭:每句一局一次、照情況挑、用完就不寫。node tests/jsdom788/aid.js <存檔>
const fs=require('fs');const U=require('./open');const G=U.open(process.env.APP||__dirname+'/../../app');const {w,ev}=G;let bad=0;const ok=(n,c,x)=>{if(!c)bad++;console.log((c?'過 ':'錯 ')+n+(x===undefined?'':' '+JSON.stringify(x)))};
function main(){w.__sv=JSON.stringify(JSON.parse(fs.readFileSync(process.argv[2],'utf8')).data);ev('applySaveText(__sv);UI.started=true;UI.evq=[];UI.evOpen=true');
  ev(`for(const k of AID_LAND_EQ)N_('ITA').stock[k]=9e5;for(const u of S.units)if(u.tag==='ITA')u.str=1;
   window.ask1=(t,no)=>{const D=N_(t);UI.evq=[];S.aidCd={};S.aidAskPl=null;S.day+=1;for(const k of AID_LAND_EQ)D.stock[k]=0;for(const u of S.units)if(u.tag===t)u.str=.3;for(const X of Object.values(S.nations))if(X.tag!==t&&X.ai)S.aidCd[X.tag+'>ITA']=S.day;aiAid(D);const q=UI.evq.pop();if(!q)return null;if(no!=null)q.opts[no][1]();return q.text}`);
  const al=ev(`Object.values(S.nations).filter(X=>X.alive&&X.ai&&X.tag!=='ITA'&&X.war.length&&aidOK(X.tag,'ITA')&&aidRoute('ITA',X.tag).days&&S.units.some(u=>u.tag===X.tag)).map(X=>X.tag)`);const seen=[],T=[];
  for(let r=0;r<12;r++)for(const t of al){const x=w.ask1(t);if(!x)continue;T.push(x);const m=/^(「[^」]*」)\n\n/.exec(x);seen.push(m?m[1]:'')}
  const s=seen.filter(Boolean);ok('有跳出來',T.length>10,T.length);ok('第一封是固定那句',s[0]==='「我們知道貴國也在打仗。」');ok('沒有重複',new Set(s).size===s.length,s.length);ok('用完就不寫開頭,視窗照常',seen[seen.length-1]===''&&/請|希望得到/.test(T[T.length-1]));ok('沒有漏填的地方',!s.some(x=>/[{}]|undefined/.test(x)));console.log(s.join('\n'));
  ev('S.aidOpU=[]');const t=al[0];w.ask1(t,1);ok('拒絕有記下',ev(`S.aidNo['${t}']===S.day`));ev(`S.day+=180`);const a=w.ask1(t,0);ok('被拒絕過的開頭',/上次您說不方便|再寫這封信|抽屜|過了半年/.test(a),a&&a.slice(0,40));ok('答應後不再提拒絕',!ev(`S.aidNo['${t}']`));
  const sum=ev('Object.values(AID_OPN).flat().length');ok('46 句(含第一封)',sum+1===46,sum+1);ev(`window.__s2=JSON.stringify(S.aidOpU)`);ok('存進存檔',ev(`JSON.stringify(S).includes('"aidOpU"')`))}
setTimeout(()=>{try{main()}catch(e){bad++;console.log('ERR',e.stack)}console.log('errs',JSON.stringify(G.errs.slice(0,4)));process.exit(bad?1:0)},4000);
