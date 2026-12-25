'use strict';
/* 拔大蘿蔔：四顆蘿蔔種成一個方塊，澆過水、都熟了，就會擠成一顆超大的。
   一個人拔不動。居民會一個一個跑過來排隊，朋友在旁邊的話也算一份力。 */
Object.assign(IT,{ygiant1:{id:'ygiant1',k:'furn',n:'超大蘿蔔',f:'g_giant1',h:2.3,w:1.3,d:.7,out:1,p:0,say:'比你還高。葉子每天早上會自己站好。'},ygiant2:{id:'ygiant2',k:'furn',n:'翹腳蘿蔔',f:'g_giant2',h:2.3,w:1.3,d:.7,out:1,p:0,say:'它的腳翹著，看起來很忙，其實沒有事。'}});
const PSAY=['拔不動……','還是拔不動','它動了一下！','快了，快了','就差一點！'],PCOME={bear:'……我來。',cat:'……讓開一點。你這樣拔不起來。',magpie:'等我等我等我！我也要！',pangolin:'我、我抓最後面就好。',deer:'輕輕的，它會痛。',monkey:'先說好，賣掉要分我一點！',buffalo:'拔蘿蔔啊。這個我會。……我示範。',spoonbill:'起錨。',dog:'年紀大了，腰還行。'};
const Pull={on:0,k:0,v:0,L:[],
  /* ---------- 田裡有沒有擠成一顆的 ---------- */
  find(){const f=S.farm;if(!f||!f.ok)return;f.big=(f.big||[]).filter(b=>this.cells(b.i).every(i=>f.c[i]&&f.c[i].g));for(let r=FRW-f.r;r<FRW-1;r++)for(let c=0;c<FC-1;c++){const i=r*FC+c,L=this.cells(i).map(j=>f.c[j]);if(!L.every(q=>q&&q.k=='radi'&&!q.g&&q.v&&Farm.stage(q)==3))continue;for(const q of L)q.g=1;f.big.push({i,kg:+(8+Math.pow(Math.random(),1.6)*16).toFixed(1),t:Math.random()<.34?2:1});const[x,y]=this.at(i);Fx.puff(x,y,12,[.55,.40,.28]);if(!GL.V.ind&&hyp(P.x-x,P.y-y)<14)Snd.fx('fan');if(Mode.is('farm')||Mode.is('walk'))UI.toast('四顆蘿蔔擠成一顆超大的了','v_radi',3600);Save.soon()}},
  cells:i=>[i,i+1,i+FC,i+FC+1],
  at:i=>[FX0+CW*(i%FC+1),FY0+CH*((i/FC|0)+1.8)],
  of(i){return((S.farm||{}).big||[]).find(b=>this.cells(b.i).includes(i))},
  /* 露出來多少：一開始只看得到葉子和肩膀，越拔越高 */
  crop(f,k){if(k>=1)return f;const d=(f.v1-f.v0)*k;return Object.assign({},f,{v1:f.v0+d,h:f.h*k,ay:0})},
  draw(b,E){if(this.on&&this.b===b&&this.pop)return;const me=this.on&&this.b===b,k0=b.t==1?.62:.50,k=k0+(me?.30*this.k:0),f=fr('g_giant'+b.t),[x,y]=this.at(b.i),j=me?Math.sin(T*46)*.03*this.v:0,h=b.t==1?3.7:3.1;GL.item({f:this.crop(f,k),x:x+j,y,h:h*k,sway:.05,ph:x,rot:me?this.side*-.10*this.v:Math.sin(T*1.3+x)*.012,sh:1,shA:.8,by:y+.001});for(const[u,w,t]of[[0,3.6,.92],[-.42,1.9,1],[.46,1.7,1.04]])GL.item({f:FR.disc,x:x+u,y:y+.06,z:-.12,h:.40,sx:w,ax:.5,by:y+.004,tint:[.40*t,.275*t,.19*t]});if(!me&&Math.random()<E.dt*.3)Fx.add({f:'e_spark',x:x+rand(-.8,.8),y:y+.05,z:rand(.4,1.5),h:.3,life:.9,lit:1,fin:.3,fo:.5})},
  /* ---------- 開始 ---------- */
  ask(i){const b=this.of(i);if(!b)return;Snd.fx('tap');this.b=b;this.on=0;Farm.say('好大一顆，一個人拔不動','大家來拔',()=>Party.away?this.call(b.i):this.start(b))},
  /* 誰會來幫忙：醒著的先來，不夠的話，睡著的也會來 */
  crew(){const L=Res.on.filter(r=>S.flags['met_'+r.id]&&Res.here(r)&&!r.inside&&!r.ghost&&Talk.r!==r),a=L.filter(r=>!r.asleep&&!r.nap),z=L.filter(r=>r.asleep||r.nap),sh=q=>q.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]);return[...sh(a),...sh(z)].slice(0,4)},
  start(b){if(this.on||Party.away)return;Farm.end();const[x,y]=this.at(b.i);Object.assign(this,{on:1,b,k:0,v:0,n:0,up:0,pop:0,x,y,side:x<FX0+FC*CW/2?1:-1,L:[],wait:0,crew_:this.crew()});Mode.set('pull');this.box(true);P.stop();P.x=x+this.side*3;P.y=y+.1;this.line();Party.all({t:'pull',on:1,i:b.i,s:this.side});this.tell()},
  /* 排隊的位置：你在最前面，後面一個抱一個 */
  line(){const X=n=>this.x+this.side*(1.25+n*.82);P.tx_=X(0);let n=1;for(const m of this.L){if(m.r){m.tx=X(n);n++}else if(m.a){m.n=n;n++}}},
  box(on){const e=$('pull');e.hidden=!on;if(!on){Cam.lock=null;Cam.zoom=1;return}const V=GL.V;Cam.zoom=V.W<V.H?1.12:1.3;Cam.lock={x:this.x+this.side*1.6,y:this.y-1.1};this.word(PSAY[0])},
  word(t){$('pull').querySelector('p').textContent=t},
  tell(p){Party.all(Object.assign({t:'pl',k:+this.k.toFixed(2),v:+this.v.toFixed(2),L:this.L.filter(m=>m.a).map(m=>[m.a.pi,m.n])},p||{}))},
  /* 每拉一下 */
  tug(from){if(!this.on||this.pop||this.wait>0)return;if(Party.away){this.v=1;Snd.fx('dig');if(Party.link)Party.link.send({t:'tug'},Party.host);return}
    this.v=1;this.n++;this.up++;Snd.fx('dig');navigator.vibrate&&navigator.vibrate(12);Fx.puff(this.x+rand(-.5,.5),this.y,3,[.55,.40,.28]);if(!from)P.sq=.12;const need=6,ph=this.L.filter(m=>m.r).length,tot=this.crew_.length,last=ph>=tot;this.k=Math.min(1,(ph+Math.min(1,this.up/need))/(tot+1));
    if(this.up>=need){if(last){this.done();return}this.up=0;const r=this.crew_[ph];this.come(r)}this.tell()},
  come(r){const z=r.asleep||r.nap;this.wait=1.1;this.word(PCOME[r.id]?`${RES[r.id].n}：「${z?'……呼……（睡著走過來了）':PCOME[r.id]}」`:PSAY[1]);Snd.fx('pop');r.stop();r.keep=null;const m={r,z,x0:r.x};this.L.push(m);r.hold=1;r.hidden=false;r.asleep=false;r.nap=false;r.lift=0;r.alpha=1;r.x=this.x+this.side*(GL.V.W/GL.V.U/2+2.4);r.y=this.y+.1+this.L.length*.012;r.emote(z?'zzz':'bang',1.4);this.line();P.emote('note',1);setTimeout(()=>{if(this.on&&!this.pop)this.word(PSAY[Math.min(PSAY.length-1,this.L.filter(m=>m.r).length+0)])},1700)},
  /* ---------- 拔起來 ---------- */
  done(){this.pop=.001;this.k=1;this.word('');$('pull').hidden=true;Snd.fx('fan');setTimeout(()=>Snd.fx('boom'),620);navigator.vibrate&&navigator.vibrate([30,40,90]);const f=S.farm;for(const i of this.cells(this.b.i))f.c[i]=null;f.big=f.big.filter(b=>b!==this.b);f.tot+=4;f.got.radi=(f.got.radi||0)+4;f.gi=(f.gi||0)+1;f.best=Math.max(f.best||0,this.b.kg);Tasks.hit('farm',4);Fx.puff(this.x,this.y,26,[.55,.40,.28]);Fx.leaves(this.x,this.y,2,12);this.vz=7.4;this.z=.6;P.jump(1);for(const m of this.L)if(m.r)m.r.jump(1);this.tell({pop:1,b:[this.b.i,this.b.t]});Save.soon();setTimeout(()=>this.what(),1900)},
  what(){const b=this.b,kg=b.kg,best=kg>=S.farm.best&&S.farm.gi>1,pay=Math.round(kg*62/10)*10;P.emote('heart',2);for(const m of this.L)if(m.r)m.r.emote(m.z?'zzz':pick(['heart','spark','note']),2.4);
    UI.ask(`拔起來了！${kg} 公斤。${b.t==2?'它的腳還翹著。':''}${best?'是目前最大的一顆。':''}`,['做成蘿蔔糕，大家一起吃',`賣給吉桑（${pay.toLocaleString()} 貝幣）`,'擺在院子裡'],c=>{UI.dlg(null);if(c==0){for(let i=0;i<14;i++)Fx.add({f:IT.radish.f,x:this.x+rand(-2,2),y:this.y+rand(-.2,.4),z:rand(2,4),vz:-.6,g:2.2,h:.5,life:1.2,fo:.7});for(const m of this.L)if(m.r)Res.love(m.r.id,4);Bag.add('radish',4);Snd.fx('get');UI.toast('大家都吃得很飽。你也帶了 4 塊回家',IT.radish.f,3600);Party.all({t:'cake'})}else if(c==1){coin(pay);Snd.fx('cash');UI.toast(`吉桑扛著走了：「${kg} 公斤！我請人合照要收錢！」`,'i_coin',3600)}else{const id='ygiant'+b.t;S.store[id]=(S.store[id]||0)+1;Snd.fx('get');UI.toast(`「${IT[id].n}」放進收納櫃了，用「布置」擺出來`,IT[id].f,3600)}this.end()})},
  end(){if(!this.on)return;this.on=0;this.pop=0;this.box(false);P.rot=0;for(const m of this.L)if(m.r){m.r.rot=0;m.r.hold=0;Res.place(m.r,false);if(m.z)m.r.emote('zzz',2)}this.L=[];this.b=null;Party.all({t:'pull',on:0});if(Mode.is('pull')||Mode.is('talk')||Mode.is('ask'))Mode.set('walk');P.stop();if(!free(P.x,P.y,.28)){P.y+=.6}UI.hud();UI.tasks();Save.soon()},
  /* ---------- 朋友這邊 ---------- */
  call(i){if(Party.link)Party.link.send({t:'pgo',i},Party.host);Farm.say(`喊了一聲。等${Party.hname}一起來`)},
  guest(d){                                                                                   // 收到島主那邊的進度
    if(d.t=='pull'){if(d.on){const b=this.of(num(d.i)|0);if(!b||GL.V.ind||hyp(P.x-this.at(b.i)[0],P.y-this.at(b.i)[1])>9||!(Mode.is('walk')||Mode.is('farm')||Mode.is('sit'))){if(!d.re)UI.toast(`${Party.hname}在田裡拔一顆超大的蘿蔔！過去幫忙`,'v_radi',4200);this.far=1;return}if(Mode.is('farm'))Farm.end();if(P.sit)stand();const[x,y]=this.at(b.i);Object.assign(this,{on:1,b,k:0,v:0,pop:0,x,y,side:d.s<0?-1:1,L:[],wait:0});Mode.set('pull');this.box(true);P.stop();if(Party.link)Party.link.send({t:'pin'},Party.host)}else{this.far=0;if(this.on){this.on=0;this.pop=0;this.b=null;P.rot=0;this.box(false);if(Mode.is('pull'))Mode.set('walk');UI.hud()}}return}
    if(!this.on)return;this.k=clamp(num(d.k),0,1);if(d.v>.9){this.v=1;Fx.puff(this.x+rand(-.5,.5),this.y,3,[.55,.40,.28])}const me=Array.isArray(d.L)&&d.L.find(q=>Array.isArray(q)&&q[0]===Party.i);if(me)P.tx_=this.x+this.side*(1.25+clamp(num(me[1]),1,8)*.82);this.word(this.k>.8?PSAY[4]:this.k>.5?PSAY[2]:PSAY[1]);
    if(d.pop&&!this.pop){this.pop=.001;this.k=1;this.vz=7.4;this.z=.6;$('pull').hidden=true;Snd.fx('fan');Fx.puff(this.x,this.y,26,[.55,.40,.28]);Fx.leaves(this.x,this.y,2,12);P.jump(1);setTimeout(()=>P.emote('heart',2),1200)}},
  host(d,s,a){                                                                                // 朋友說的話
    if(d.t=='pgo'){const b=this.of(num(d.i)|0);if(!b||this.on)return;UI.toast(`${s.q.n}想跟你一起拔大蘿蔔`,'v_radi',3600);if(Mode.is('farm')&&!Farm.drag&&hyp(P.x-this.at(b.i)[0],P.y-this.at(b.i)[1])<9)this.start(b)}
    else if(d.t=='pin'&&this.on&&!this.pop){if(!this.L.some(m=>m.a===a)){this.L.push({a});this.line();this.tell()}}
    else if(d.t=='tug'&&this.on){const now=Date.now();if(now-(s.tg||0)<70)return;s.tg=now;this.tug(a)}},
  /* ---------- 每一格 ---------- */
  step(dt){if(!this.on){this.t=(this.t||0)-dt;if(this.t<=0){this.t=2;if(!Party.away&&S&&S.flags.intro==2)this.find()}return}
    this.v*=Math.exp(-dt*7);this.wait=Math.max(0,this.wait-dt);if(!Party.away&&!this.pop)this.k=Math.max(this.k-dt*.012,0);
    const lean=this.pop?0:.10+.16*this.v,mv=(o,tx,ty)=>{const dx=tx-o.x,dy=ty-o.y,d=hyp(dx,dy);if(d>.05){const s=Math.min(d/dt,Math.max(2.4,d*3.2));o.vx=dx/d*s;o.vy=dy/d*s;o.x+=o.vx*dt;o.y+=o.vy*dt;o.ph+=dt*(4.6+s*1.75);o.mv=1;o.dir='s';o.flip=dx>0;o.vx=o.vy=0;return 0}o.mv=0;o.dir='s';o.flip=this.side<0;return 1};
    if(P.tx_!=null){const h=mv(P,P.tx_,this.y+.1);P.rot=h?this.side*lean:0;if(this.pop)P.rot=0}
    for(const m of this.L)if(m.r){const h=mv(m.r,m.tx,this.y+.1);m.r.rot=h?this.side*lean*1.1:0}
    if(this.pop){this.pop+=dt;this.vz-=9.5*dt;this.z+=this.vz*dt;if(this.z<1.55&&this.vz<0){if(this.vz<-3){Snd.fx('drop');for(const m of this.L)if(m.r)m.r.sq=.3;P.sq=.3;Cam.z*=1.02}this.vz=0;this.z=1.55}}},
  /* 拔起來以後，大家把它舉在頭上 */
  over(){if(!this.on||!this.pop||!this.b)return;const n=Math.max(1,this.L.filter(m=>m.r).length),x=this.x+this.side*(1.25+n*.41);const e=Math.min(1,this.pop*1.1),X=lerp(this.x,x,e*e*(3-2*e));GL.item({f:fr('g_giant'+this.b.t),x:X,y:this.y+.14,z:Math.max(0,this.z)+.45,h:this.b.t==1?3.5:2.8,rot:this.pop<.9?Math.sin(this.pop*9)*.22*(1-this.pop):Math.sin(T*2)*.025,by:this.y+.2,sh:0})},
  init(){const e=$('pull'),b=e.querySelector('button');b.addEventListener('pointerdown',v=>{v.preventDefault();v.stopPropagation();Snd.start();this.tug()});addEventListener('keydown',v=>{if(this.on&&Mode.is('pull')&&(v.key==' '||v.key=='Enter'||v.key=='e')){v.preventDefault();if(!v.repeat)this.tug()}})}};
