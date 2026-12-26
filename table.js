'use strict';
/* 開飯：把做好的菜端上桌，請居民和朋友一起吃。吃過的菜，就學得會。
   誰端菜誰當主人：台詞先排好順序，朋友的畫面跟著他一句一句往下走。 */
const Feast={on:0,o:null,d:[],in:[],host:null,ask_:null,
  TOP:{table:[.92,.36,.52,.17],tea:[.60,.30,.42,.12],feast:[1.02,.5,.95,.3]},               // 桌面多高、往後多少、可以擺多寬多深
  is:o=>o.k=='furn'&&has(Feast.TOP,o.id),
  dishes:()=>Me().bag.filter(q=>IT[q.id]&&IT[q.id].k=='dish'),
  can(o){return this.is(o)&&!this.on&&this.dishes().length>0},
  near(o){return[...Party.g.values()].filter(a=>a.pl==Party.here()&&!a.zz&&hyp(a.x-o.x,a.y-o.y)<8)},
  seats(o){const w=(o.bw||1.5)/2,big=o.id=='feast';return[[-w-.62,-.12,'s',0],[w+.62,-.12,'s',1],[-w*.52,-1.12,'f',0],[w*.52,-1.12,'f',1],[-w-.2,.72,'s',0],[w+.2,.72,'s',1],...(big?[[0,-1.3,'f',0],[-w-1.0,-.75,'s',0],[w+1.0,-.75,'s',1]]:[])]},
  max(o){return o.id=='feast'?5:3},
  /* ---------- 端什麼、找誰 ---------- */
  open(o){const b=UI.sheet('開飯'),aw=Party.away,F=this.near(o),D={},G=[],mx=this.max(o);b.append(el('p','sec','端什麼上桌？'));const g=el('div','grid'),L=[...new Set(this.dishes().map(q=>q.id))];b.append(g);
    const ask=el('p','sec','找誰來？'),h=el('div','grid'),msg=el('p','fmsg'),go=el('button','btn m','開飯囉');if(!aw)b.append(ask,h);b.append(msg,go);
    const ppl=()=>1+F.length+G.length,por=()=>Object.values(D).reduce((a,n)=>a+n,0),re=()=>{[...g.children].forEach(c=>{const n=D[c.id_]||0;c.classList.toggle('s',n>0);c.lastChild.textContent=n?`端 ${n}`:'';c.lastChild.hidden=!n});[...h.children].forEach(c=>c.classList.toggle('s',G.includes(c.id_)));const p=por(),q=ppl();msg.textContent=!p?'選一道菜吧。點兩下就端兩份。':p<q?`${q} 個人，還差 ${q-p} 份`:F.length?`${F.map(a=>a.n).join('、')}也一起吃`:q==1?'一個人，也要坐下來好好吃。':`${q} 個人，${p} 份菜`;go.disabled=!p||p<q};
    for(const id of L){const n=Bag.n(id),c=UI.cell(id,n);c.id_=id;c.append(el('small','',''));c.onclick=()=>{const k=D[id]||0;if(k>=n||(!k&&Object.keys(D).length>=4))delete D[id];else D[id]=k+1;Snd.fx('pick');re()};g.append(c)}
    if(!aw)for(const r of Res.on){if(!S.flags['met_'+r.id]||!Res.here(r))continue;const ate=S.day.ate&&S.day.ate[r.id],no=r.asleep?'睡了':ate?'吃過了':r.ghost?'在忙':'';const c=el('button','cell'+(no?' un2':''));c.append(ic(r.id+'_f',62),el('small','',no||''));c.lastChild.hidden=!no;c.setAttribute('aria-label',r.R.n);c.id_=r.id;c.onclick=()=>{if(no){Snd.fx('no');UI.toast(`${r.R.n}${no=='睡了'?'已經睡了':no=='在忙'?'還在顧攤子':'今天吃過了，明天再請'}`,'e_zzz');return}const k=G.indexOf(r.id);if(k>=0)G.splice(k,1);else if(G.length+F.length<mx)G.push(r.id);else{Snd.fx('no');UI.toast('坐不下了','n_stool');return}Snd.fx('pick');re()};h.append(c)}
    go.onclick=()=>this.go(o,Object.entries(D),G,F.slice(0,mx));re()},
  /* ---------- 上桌 ---------- */
  async go(o,D,G,F){$('sheet').hidden=true;Mode.set('cut');P.stop();for(const[id,n]of D)Bag.take(id,n);Save.now();
    /* 自己吃的時候，偶爾會有人剛好路過 */
    const lone=!G.length&&!F.length&&!Party.away&&Clock.h>=11&&S.flags.met_cat&&!(S.day.ate&&S.day.ate.cat)&&!Res.by.cat.asleep&&Math.random()<.6;Snd.fx('bell');await sleep(250);
    const S0=this.seats(o),sf=F.map((a,i)=>i+1),sr=G.map((r,i)=>F.length+1+i),R=G.map(i=>Res.by[i]),L=this.script(R,D);this.cast={i:0,L};this.came=new Set();
    const pk={a:'fd',o:[o.id,+o.x.toFixed(2),+o.y.toFixed(2),+(o.bw||1.5).toFixed(2)],D,G:G.map((r,i)=>[r,sr[i]]),L};if(Party.link)F.forEach((a,i)=>Party.post(a.pi,{t:'kk',b:Object.assign({},pk,{s:sf[i]})}));
    await UI.wipe(()=>{this.set(o,D);this.sit(P,o,S0[0]);R.forEach((r,i)=>this.bring(r,o,S0[sr[i]]));this.look(o)});
    try{const n=D.map(([i])=>IT[i].n).join('、');if(!R.length){UI.toast(n,IT[D[0][0]].f,2400);UI.dlg(null);this.bite();await sleep(1500)}
      await this.play(L);
      if(lone){Snd.fx('knockd');await sleep(700);const c=Res.by.cat;await UI.wipe(()=>this.bring(c,o,S0[1]));R.push(c);await this.say(c,'……剛好路過。');const y=await UI.choose('',['一起吃吧','要不要坐一下？']);await this.say(c,y?'坐一下。……就一下。':'……你自己說的。','y');UI.dlg(null);this.bite();await sleep(800);await this.play(this.script([c],D,1))}
      if(F.length&&!R.length){for(let i=0;i<2;i++){this.bite();await sleep(1700)}}}catch(e){if(e!=='bye')console.error(e)}
    if(Party.link)for(const a of F)Party.post(a.pi,{t:'kk',b:{a:'fe'}});await this.end(o,D,R,F)},
  look(o){const port=GL.V.W<GL.V.H;Cam.lock={x:o.x,y:o.y-.4+(port?1.5:.6)};Cam.zoom=port?1.18:1.2;if(GL.V.ind)Cam.snap()},
  set(o,D){this.on=1;this.o=o;this.d=D.map(([id,n])=>({id,n,eat:0}))},
  sit(a,o,q){let x=o.x+q[0],y=o.y+q[1];[x,y]=GL.V.ind?Room.collide(x,y,.22):collide(x,y,.24);a.x=x;a.y=y;a.dir=q[2];a.flip=!q[3];a.vx=a.vy=0;a.path=null},
  bring(r,o,q){if(!q||this.in.includes(r))return;r.stop();this.in.push(r);r.bk={x:r.x,y:r.y};r.nap=false;r.hidden=false;r.ghost=0;r.lift=0;r.hold=1;r.feast=1;if(GL.V.ind)r.inside=true;this.sit(r,o,q)},
  /* ---------- 台詞：誰、哪一類、第幾句 ---------- */
  best(id,D){const Q=DINE[id];for(const[d]of D){const k=d.slice(2);if(has(Q.fav,k))return[k,2]}for(const[d]of D){const k=d.slice(2);if(DISH[k]&&k!='odd'&&Q.like.includes(DISH[k].m))return[k,1]}return[D[0][0].slice(2),D[0][0]=='d:odd'?-1:0]},
  ODD:['這個……是什麼。','我吃得出來，你很努力。','我先說，這個不是難吃。是……很有想法。'],
  script(R,D,late){const L=[],n=A=>Math.floor(Math.random()*A.length);if(!R.length)return L;if(!late)L.push([R[0].id,'arr',n(DINE[R[0].id].arr)]);for(const r of R){const[k,v]=this.best(r.id,D),Q=DINE[r.id];r.got=v;L.push(v==2?[r.id,'fav',k]:v==1?[r.id,'love',n(Q.love)]:v<0?[r.id,'odd',n(this.ODD)]:[r.id,'ok',n(Q.ok)])}
    /* 坐在同一桌的兩個人，會自己聊起來 */
    const sn=S.flags.tt=S.flags.tt||{},P2=[];for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++){const k=[R[i].id,R[j].id].sort().join('-');if(TABLE[k])P2.push(k)}P2.sort((a,b)=>(sn[a]||0)-(sn[b]||0));const k=P2[0];if(k&&(!sn[k]||Date.now()-sn[k]>5*864e5)){sn[k]=Date.now();TABLE[k].forEach((q,i)=>L.push([q[0],'tab',k,i]))}
    const e=pick(R);L.push([e.id,'end',n(DINE[e.id].end)]);return L},
  text(q){const[r,k,i,j]=q,Q=has(DINE,r)&&DINE[r];if(!Q)return'';const t=k=='tab'?has(TABLE,i)&&TABLE[i][num(j)|0]&&TABLE[i][num(j)|0][1]:k=='odd'?this.ODD[num(i)|0]:k=='fav'?has(Q.fav,i)&&Q.fav[i]:['arr','love','ok','end'].includes(k)?Q[k][num(i)|0]:'';return t||''},
  async say(r,t,m=''){UI.dlg(r);await UI.say(t.replace(/\{me\}/g,S.name),m)},
  /* 一句的表情和動作，兩邊畫面都一樣 */
  act(q){const r=Res.by[q[0]];if(!r)return;const k=q[1];if(k=='arr'||k=='love'||k=='fav')r.jump(.4);if(k=='fav'){r.emote('heart',2);Fx.hearts(r,4)}else if(k=='love')r.emote('spark',2);else if(k=='odd')r.emote('sweat',2);else if(k=='ok')r.emote('note',2);else if(k=='tab'){const o=this.in.find(z=>z!==r&&String(q[2]).split('-').includes(z.id));if(o)r.lookAt(o)}},
  async play(L){for(let i=0;i<L.length;i++){const q=L[i],r=Res.by[q[0]],t=this.text(q);if(!r||!t)continue;const p=i&&L[i-1][1];if(p=='arr'||q[1]=='end'||(q[1]=='tab'&&p!='tab')){UI.dlg(null);if(q[1]!='tab')this.bite();if(Party.link)this.tell({a:'fb'});await sleep(q[1]=='tab'?450:850)}if(Party.link)this.tell({a:'fs',q});this.act(q);await this.say(r,t,['love','fav','arr','end'].includes(q[1])?'y':'')}UI.dlg(null)},
  tell(b){for(const i of this.came||[])Party.post(i,{t:'kk',b})},
  /* 大家吃一口：菜少一點、開心 */
  bite(){Snd.fx('eat');for(const d of this.d)d.eat=Math.min(1,d.eat+.42);[P,...this.in].forEach((a,i)=>setTimeout(()=>{if(a.jump)a.jump(.22);a.emote(pick(['heart','note','spark']),1.4)},i*140))},
  async end(o,D,R,F){const got=[],m=Me(),back=F.filter(a=>!this.came.has(a.pi));if(R.length){S.day.ate=S.day.ate||{};for(const r of R){S.day.ate[r.id]=1;const[k,v]=this.best(r.id,D);if(v==2){const s=Res.s(r.id);s.fav=[...new Set([...(s.fav||[]),k])]}Res.love(r.id,r.got==2?5:r.got==1?4:r.got<0?1:3);const g=pick(DINE[r.id].gift);if(has(IT,g)&&Bag.add(g))got.push(g)}}
    m.tot.feast=(m.tot.feast||0)+1;Tasks.hit('feast');P.pep=90;Tum.add(60);for(const[id]of D)Cook.learn(id.slice(2),1);if(back.length){Bag.add(D[0][0],back.length)}
    await UI.wipe(()=>this.leave());Mode.set('walk');UI.hud();const N=[...F.filter(a=>this.came.has(a.pi)).map(a=>a.n),...R.map(r=>r.R.n)];
    if(N.length){Snd.fx('get');Farm.card(null,N.length>1||F.length?`跟${N.join('、')}一起吃了飯`:`${N[0]}吃得很飽`,(got.length?`桌上留了一點東西：${got.map(g=>IT[g].n).join('、')}。`:'盤子都空了。')+(back.length?`${back.map(a=>a.n).join('、')}的那一份，先收起來了。`:''),[...D.map(([i])=>IT[i].f),...got.map(g=>IT[g].f)].slice(0,6),7)}else UI.toast(back.length?`${back.map(a=>a.n).join('、')}的那一份，先收起來了`:pick(['吃飽了。一個人，也有好好吃飯。','碗洗好了。今天辛苦了。']),IT[D[0][0]].f,3200);Save.now()},
  leave(){this.on=0;this.d=[];for(const r of this.in){r.hold=0;r.feast=0;const b=r.bk||{};if(r.inside){r.inside=false;r.x=b.x;r.y=b.y}r.lift=0;if(Party.away){r.hidden=true;if(r.lq)Party.resSet(r.lq)}else Res.place(r,true)}this.in=[];this.host=null;Cam.lock=null;Cam.zoom=1;if(GL.V.ind)Cam.snap()},
  /* ---------- 朋友請客 ---------- */
  got(d,f){const a=Party.g.get(f);if(!a)return;
    if(d.a=='fd'){const D=(Array.isArray(d.D)?d.D:[]).filter(q=>Array.isArray(q)&&has(IT,q[0])&&IT[q[0]].k=='dish').slice(0,4).map(q=>[q[0],clamp(num(q[1])|0,1,30)]);if(!D.length||!Array.isArray(d.o)||a.pl!=Party.here()||this.on||Cook.on)return;const k=$('knock');if(!k.hidden)return;this.ask_={d,f,D};Snd.fx('bell');navigator.vibrate&&navigator.vibrate(40);k.p='fd';k.hidden=false;k.textContent='';k.append(ic(IT[D[0][0]].f,84));const t=el('div'),r=el('div','row'),y=el('button','btn m','開動'),n=el('button','btn o','先不要'),end=()=>{k.hidden=true;k.p=null;clearTimeout(this.kt);Party.knock()};t.append(el('b','',`${a.n}煮了${D.map(([i])=>IT[i].n).join('、')}`),el('small','','坐下來一起吃'));y.onclick=()=>{const q=this.ask_;end();this.ask_=null;if(q&&Party.g.has(f))this.join(q)};n.onclick=()=>{Snd.fx('tick');this.ask_=null;end()};r.append(y,n);t.append(r);k.append(t);this.kt=setTimeout(()=>{if(k.p=='fd')n.onclick()},30000);return}
    if(d.a=='fj'){if(this.on&&this.host==null){this.came.add(f);a.emote('heart',1.8)}return}
    if(d.a=='fe'){if(this.ask_&&this.ask_.f===f){this.ask_=null;const k=$('knock');if(k.p=='fd'){k.hidden=true;k.p=null;Party.knock()}}if(this.host===f)this.done(a);return}
    if(this.host!==f||!this.on)return;if(d.a=='fb'){UI.dlg(null);this.bite()}else if(d.a=='fs'&&Array.isArray(d.q)){const q=d.q,r=has(Res.by,q[0])&&Res.by[q[0]],t=this.text(q);if(!r||!t||!this.in.includes(r))return;this.act(q);UI.dlg(r);UI.say(t,['love','fav','arr','end'].includes(q[1])?'y':'').catch(()=>0)}},
  async join({d,f,D}){if(!(Mode.is('walk')||Mode.is('sit'))||this.on)return;if(Mode.is('sit'))stand();Mode.set('cut');P.stop();const id=String(d.o[0]),x=num(d.o[1]),y=num(d.o[2]),o=(GL.V.ind?Room.items:Obj).find(o=>o.id==id&&hyp(o.x-x,o.y-y)<.4)||{id:has(this.TOP,id)?id:'table',x,y,bw:clamp(num(d.o[3]),.8,3),k:'furn'};Party.post(f,{t:'kk',b:{a:'fj'}});this.meal={D,n:Party.g.get(f).n};
    await UI.wipe(()=>{this.set(o,D);this.host=f;const S0=this.seats(o);this.sit(P,o,S0[clamp(num(d.s)|0,1,S0.length-1)]);for(const q of Array.isArray(d.G)?d.G:[])if(Array.isArray(q)&&has(Res.by,q[0]))this.bring(Res.by[q[0]],o,S0[clamp(num(q[1])|0,1,S0.length-1)]);this.look(o)});this.bite()},
  async done(a){const q=this.meal;this.meal=null;this.host=null;UI.dlg(null);UI.say_=null;const m=Me();m.tot.feast=(m.tot.feast||0)+1;Tasks.hit('feast');P.pep=90;Tum.add(60);await UI.wipe(()=>this.leave());Mode.set('walk');UI.hud();if(q){Snd.fx('get');Farm.card(null,`${q.n}請你吃飯`,'碗是空的，心是滿的。',q.D.map(([i])=>IT[i].f),6);for(const[id]of q.D)Cook.learn(id.slice(2),1)}Save.now()},
  /* 主人斷線了，就自己收桌子 */
  step(dt){if(this.host!=null&&this.on&&!Party.g.has(this.host)){this.host=null;UI.dlg(null);this.leave();Mode.set('walk')}
    if(Party.role)for(const a of Party.g.values())if(a.ck&&T-a.ct<9&&a.pl==Party.here()&&Math.random()<dt*2.4)Fx.add({f:'dot',x:a.x+rand(-.5,.5),y:a.y-.1,z:1.9,vz:.6,h:.26,grow:.4,life:1.4,a:.45});for(const r of this.in)if(r.inside){r.vx=r.vy=0;r.step(dt)}if(this.on&&this.d.length&&Math.random()<dt*3.2){const[z,,w]=this.TOP[this.o.id];Fx.add({f:'dot',x:this.o.x+rand(-w,w)*.8,y:this.o.y+.06,z:z+.35,vz:.5,h:.22,grow:.35,life:1.3,a:.35})}},
  draw(){if(GL.V.ind)for(const r of this.in)r.draw(T);if(!this.on)return;const o=this.o,[z,,w,dp]=this.TOP[o.id],n=this.d.length;if(!GL.V.ind){GL.light({x:o.x,y:o.y+.5,z:1.1,r:4.6,c:[1,.80,.50],k:1});GL.light({x:o.x,y:o.y-.8,z:1.4,r:3.4,c:[1,.78,.48],k:.7})}this.d.forEach((d,i)=>{const u=n==1?0:(i/(n-1)-.5)*2,k=n>2&&i%2?-1:1;GL.item({f:fr(IT[d.id].f),x:o.x+u*w,y:o.y+.02,z:z+(k<0?dp:0),h:(n>2?.46:.56)*(1-d.eat*.12),by:o.y+.05+(k<0?-.01:.01),ax:.5})})}};
