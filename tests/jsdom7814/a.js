// 政治點數提醒、收復提醒、和會跳過前多問一次(SAVE = 英國 1945/12 存檔)
require('./lib')(async(G,ev,w,ok,wait)=>{const d=w.document,$=s=>d.querySelector(s);console.log(G.load());const click=el=>el.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
 console.log('1 政治點數');ev('__ui.renderTop();0'.replace('renderTodo_&&renderTodo_()','0'));ev('rebuildIndex();refreshAll();__ui.renderTop()');await wait(50);
 const b=()=>[...d.querySelectorAll('#todo [data-todo="dec"]')].find(x=>/政治點數/.test(x.textContent));
 let x=ev(`JSON.stringify(todoItems(N_('ENG')).find(x=>x[3]==='pp'))`);let R=JSON.parse(x);console.log('   ',R[1]);console.log(R[4].tip.split('\n').map(l=>'      '+l).join('\n'));
 ok(/現在能買:.+特工等 \d+ 項/.test(R[1]),'寫出幾項和特工');ok(!/undefined|NaN/.test(x),'沒有空白');
 ev('UI_.todoAll=true;__ui.renderTop()');const el=b();ok(!!el,'提醒清單有這一項');if(el){ok(el.title===R[4].tip,'滑鼠移上去有全部')}else console.log('    (提醒清單沒畫出這一項:'+($('#todo')||{}).textContent+')');
 const ids=JSON.parse(ev(`JSON.stringify((()=>{const N=N_('ENG'),o=[];for(const{id,t,D}of decList(N))if(decCheck(N,id,t).ok)o.push(decName(D,t||'').replace(/[::].*$/,''));return [...new Set(o)]})())`));ok(ids.every(n=>R[4].tip.includes(n)),'現在按得下去的決議都在('+ids.length+')');
 const none=ev(`(()=>{const N=N_('ENG'),D0=N.decCd;for(const{id,t}of decList(N))(N.decCd=N.decCd||{})[decKey(id,t)]=S.day+90;const s=N.spy;N.spy={ag:4,ops:[],ci:3};const st=p2St(N);for(const a of p2Adv('ENG'))st.gone[a.id]=1;const r=todoItems(N).find(x=>x[3]==='pp')[1];N.spy=s;return r})()`);console.log('   ',none);ok(/先存著/.test(none),'都不能買時不亂列');
 console.log('2 收復');G.load();const why=n=>ev(`rtWhy(N_('ENG'),ltrP('${n}')).t`),nr=n=>ev(`rtWhy(N_('ENG'),ltrP('${n}')).near`);
 for(const n of['開羅','亞庇','馬特魯港'])console.log('   ',n+':'+why(n));
 ok(/要先打下馬特魯港\(敵軍 2 師\)/.test(why('開羅'))&&/瓦迪哈勒法 3 師/.test(why('開羅')),'開羅:寫出要先打下馬特魯港');ok(/34 個師隔著海/.test(why('亞庇'))&&!/先打下/.test(why('亞庇')),'亞庇:真的隔著海');ok(nr('開羅')===0,'誰能調沒有變');
 console.log('3 和會');const conf=(p,dc)=>{G.load();ev(`{const pot=[];for(let i=0;i<NL;i++)if(S.prov[i].c==='ITA')pot.push(i);S.ctb=S.ctb||{};S.ctb.ITA={ENG:[100,20,60,0,0,0],USA:[500,100,300,0,0,0]};confStart('ITA',['ENG','USA'],pot,'USA')}`);click($('[data-cf="go"]'));ev(`S.conf.pts.ENG=${p};for(const L of S.conf.lots)S.conf.decl.ENG[L.id]=${dc}`)};
 const dlg=()=>[...d.querySelectorAll('[role=dialog]')].find(x=>x.querySelector('[data-yn]')),st=()=>ev('S.conf.stage+S.conf.round');
 conf(41,1);ev(`for(const L of S.conf.lots)S.conf.decl.ENG[L.id]=undefined`);console.log('   ',st());click($('[data-cf="skip"]'));await wait(20);let g=dlg();console.log(g?g.textContent.replace(/・/g,'\n      ・'):'    沒有視窗');ok(!!g&&st()==='bid0','先問,還在第 1 輪');
 if(g){click($('[data-cf="skip"]'));await wait(20);ok(st()==='bid0','再按一次也不會跳過');for(const y of d.querySelectorAll('[data-yn="0"]'))click(y);await wait(20);ok(st()==='bid0','回去出價');click($('[data-cf="skip"]'));await wait(20);click([...d.querySelectorAll('[data-yn="1"]')].pop());await wait(20);ok(st()!=='bid0','選不出價才到下一輪:'+st())}
 conf(1,1);ev(`for(const L of S.conf.lots)S.conf.decl.ENG[L.id]=undefined`);click($('[data-cf="skip"]'));await wait(20);ok(!dlg()&&st()!=='bid0','都標不起:不多問 '+st());
 conf(41,0);click($('[data-cf="skip"]'));await wait(20);ok(!dlg()&&st()!=='bid0','全部表態不要:不多問 '+st());
})
