'use strict';
/* 一起釣魚：大家看到同一群魚、看得到彼此的釣竿，還有一個人拉不動的大魚。
   魚往哪裡游、誰先釣到，都由島主那邊決定。 */
const Pals={last:'',ft:0,
  on(){return!!Party.link&&(Party.role=='host'?Party.seat.size>0:Party.role=='guest'&&Party.st=='here')},
  tell(d){if(!this.on())return;if(Party.role=='host')Party.all(Object.assign({i:0},d));else Party.link.send(d,Party.host)},
  /* 釣竿動了：1 甩出去　2 輕輕點　3 沉下去　4 拉起來　5 舉起來給大家看　0 收竿 */
  rod(s,q,f){if(!this.on())return;const d={t:'rd',s};if(q)d.q=q;if(f)d.k=f.k;this.tell(d)},
  /* 這條魚我不釣了（或是釣走了） */
  let(f,c){if(Party.role=='guest')this.tell({t:'fe',k:f.k,c:c?1:0});else if(c)Big.hit(P)},
  /* ---------- 島主這邊 ---------- */
  host(d,s,a,p){const f=Fishes.a.find(f=>f.k===d.k);
    if(d.t=='rd'){const n=num(d.s)|0,q=this.q(n,d.q);if(n==1){if(!f||f.own||f.gone){Party.link.send({t:'fx',k:num(d.k)},p);return}Object.assign(f,{own:s.i+1,ot:0,gx:q[0],gy:q[1]})}this.set(a,n,q);Party.all({t:'rd',i:s.i,s:n,q},p)}
    else if(d.t=='fe'&&f&&f.own==s.i+1){if(d.c){Fishes.a.splice(Fishes.a.indexOf(f),1);Big.hit(a)}else{f.own=0;f.flee=1.4;f.a=rand(0,TAU)}}},
  q(n,q){q=Array.isArray(q)?q:[];return n==1?[clamp(num(q[0]),-3,75),clamp(num(q[1]),-3,68)]:n==5?[has(IT,q[0])?q[0]:'weed',clamp(num(q[1]),0,999)]:[]},
  /* 朋友正在釣的那一條：往他的浮標游過去 */
  led(f,dt){f.ot+=dt;if(f.haul)return;if(f.ot>45){f.own=0;return}if(f.ot<1.25)return;const dx=f.gx-f.x,dy=f.gy-f.y;let q=Math.atan2(dy,dx)-f.a;q=Math.atan2(Math.sin(q),Math.cos(q));f.a+=q*Math.min(1,dt*4);if(hyp(dx,dy)>(f.big?1.1:.34)){f.x+=Math.cos(f.a)*.85*dt;f.y+=Math.sin(f.a)*.85*dt}},
  cast(){if(++this.ft<3)return;this.ft=0;const L=Fishes.a.map(f=>[f.k,f.id,+f.x.toFixed(2),+f.y.toFixed(2),+f.a.toFixed(2),(f.flee>0?1:0)|(f.own||0)<<1]),j=JSON.stringify(L);if(j!=this.last){this.last=j;Party.all({t:'fs',L})}},
  left(i){for(const f of Fishes.a)if(f.own==i+1&&!f.haul)f.own=0;Haul.left(i)},
  /* ---------- 客人這邊 ---------- */
  guest(d){if(d.t=='fs'){if(Array.isArray(d.L))this.sync(d.L)}else if(d.t=='rd'){const a=Party.g.get(num(d.i)|0),n=num(d.s)|0;if(a)this.set(a,n,this.q(n,d.q))}else if(d.t=='fx'){if(Rod.st>0&&Rod.st<5&&Rod.tgt&&Rod.tgt.k===d.k){Rod.tgt.own=9;Rod.fish=null;Rod.tgt=null;Rod.st=0;this.rod(0);Mode.set('walk');Cam.zoom=1;UI.toast('有人先釣了','i_rod')}}},
  sync(L){const seen=new Set();for(const q of L.slice(0,40)){if(!Array.isArray(q)||!(has(FISH,q[1])||has(TRASH,q[1])||has(BIG,q[1])))continue;const k=num(q[0]),x=clamp(num(q[2]),-3,75),y=clamp(num(q[3]),-3,68);seen.add(k);let f=Fishes.a.find(f=>f.k===k);if(!f){f={k,id:q[1],z:Fishes.zone(x,y),x,y,a:num(q[4]),s:(FISH[q[1]]||{s:2}).s,big:has(BIG,q[1])?1:0,t:0,al:0,life:99};Fishes.a.push(f)}Object.assign(f,{tx:x,ty:y,ta:num(q[4]),flee:num(q[5])&1?.5:0,gone:0});if(Rod.st?Rod.tgt!==f&&Rod.fish!==f:1)f.own=num(q[5])>>1}for(const f of Fishes.a)if(!seen.has(f.k)&&f!==Rod.fish)f.gone=1},
  fish(dt){const k=1-Math.exp(-dt*5);for(let i=Fishes.a.length-1;i>=0;i--){const f=Fishes.a[i];f.t+=dt;f.al=f.gone?f.al-dt*2.4:Math.min(1,f.al+dt);if(f.al<=0&&f.gone){Fishes.a.splice(i,1);continue}if(f===Rod.fish||f.haul)continue;if(f.tx==null)continue;f.x+=(f.tx-f.x)*k;f.y+=(f.ty-f.y)*k;let q=f.ta-f.a;q=Math.atan2(Math.sin(q),Math.cos(q));f.a+=q*k}},
  /* ---------- 朋友的釣竿 ---------- */
  near:a=>a.pl==Party.here()&&hyp(a.x-P.x,a.y-P.y)<11,
  set(a,n,q){const nr=this.near(a),r=a.rod;if(n==1){a.rod={st:1,bite:0,b:{x:a.x,y:a.y,z:1.6,x1:q[0],y1:q[1],t:0,dip:0}};if(nr)Snd.fx('cast');return}
    if(n==5){a.rod=null;const I=IT[q[0]];a.held=I.f;a.heldH=holdH(I,q[1]);a.ht=T;a.pose='y';if(nr){Fx.spark(a.x,a.y,2.6,8);Snd.fx('get2')}Party.bub(a,q[1]?`${I.n}　${cmTxt(q[1])}`:I.n);return}
    if(!r)return;if(n==2){r.st=3;r.b.dip=.16;if(nr)Fx.ring(r.b.x,r.b.y,.45,.6)}else if(n==3){r.st=3;r.bite=1.2;a.emote('bang',.8)}else if(n==4){r.st=5;r.bite=0;Fx.splash(r.b.x,r.b.y,14,1.2);if(nr)Snd.fx('splash')}else if(!n)a.rod=null},
  step(a,dt){const r=a.rod;if(!r)return;const b=r.b;r.v=(r.v||0)*Math.exp(-dt*7);if(r.st==1){b.t+=dt*1.9;const k=Math.min(1,b.t);b.x=lerp(a.x,b.x1,k);b.y=lerp(a.y,b.y1,k);b.z=1.6*(1-k)+Math.sin(k*Math.PI)*1.5;if(k>=1){b.z=0;r.st=2;Fx.splash(b.x,b.y,6,.6);if(this.near(a))Snd.fx('plop')}}else if(r.st==3){if(r.bite>0){r.bite-=dt;b.z=-.22;if(Math.random()<dt*10)Fx.ring(b.x,b.y,.7,.7)}else{b.dip=Math.max(0,b.dip-dt*1.1);b.z=-b.dip}}
    if(a.mv>.6&&r.st!=6)a.rod=null}};
/* ---------- 大影子 ---------- */
/* 兩個人在同一個地方釣，釣到兩三條之後就會來。第一次特別快 */
const Big={heat:0,need:2,at:0,
  hit(a){if(Party.role!='host')return;const W=Fishes.who();if(!W.some(o=>o!==a&&hyp(o.x-a.x,o.y-a.y)<10))return;if(this.at||Haul.on||Fishes.a.some(f=>f.big))return;if(++this.heat>=this.need){this.at=T+rand(3,6);this.a=a}},
  step(){if(!this.at||T<this.at)return;this.at=0;if(Party.role!='host'||!Party.seat.size)return;const W=Fishes.who(),a=W.includes(this.a)?this.a:W[0];if(a&&this.come(a)){this.heat=0;this.need=3+(Math.random()*2|0)}else this.heat=Math.max(0,this.need-1)},
  list:z=>Object.keys(BIG).filter(i=>BIG[i].w.includes(z)&&BIG[i].m.includes(Clock.m)),
  come(a,id){let b=null;for(let i=0;i<260;i++){const g=rand(0,TAU),r=rand(2.6,i<160?5.4:7.5),x=a.x+Math.cos(g)*r,y=a.y+Math.sin(g)*r,z=Fishes.zone(x,y);if(!z||onDeck(x,y,.7)||hyp(x-39.4,(y-57.4)*1.4)<3.1)continue;let n=0;for(let k=0;k<8;k++){const u=x+Math.cos(k/8*TAU)*1.25,v=y+Math.sin(k/8*TAU)*.95;if(Fishes.zone(u,v)==z&&!onDeck(u,v,.3))n++}const L=this.list(z);if(!L.length)continue;const s=n*2-Math.abs(r-3.6);if(!b||s>b.s)b={s,x,y,z,L}}
    if(!b||b.s<8)return false;const d=Me().dex;id=id||pick(b.L.flatMap(i=>d[i]?[i]:[i,i,i]));Fishes.a.push({k:Fishes.k=Fishes.k%9e5+1,id,z:b.z,x:b.x,y:b.y,hx:b.x,hy:b.y,a:rand(0,TAU),s:5,big:1,t:0,al:0,life:110,own:0});Party.all({t:'bg',x:+b.x.toFixed(1),y:+b.y.toFixed(1)});this.see(b.x,b.y);return true},
  see(x,y){if(GL.V.ind||hyp(x-P.x,y-P.y)>15)return;Snd.fx('deep');UI.toast('有一個好大的影子……','e_bang',3600);if(Mode.is('walk'))P.emote('bang',1.6)},
  /* 在原地繞圈圈，等人來釣 */
  swim(f,dt){if(f.haul)return true;if(f.life<0){f.al-=dt*1.2;if(f.al<=0)Fishes.a.splice(Fishes.a.indexOf(f),1);return true}if(f.own)return true;f.flee=(f.flee||0)-dt;const g=f.t*.42,tx=f.hx+Math.cos(g)*.8,ty=f.hy+Math.sin(g)*.5,dx=tx-f.x,dy=ty-f.y,d=hyp(dx,dy);let q=Math.atan2(dy,dx)-f.a;q=Math.atan2(Math.sin(q),Math.cos(q));f.a+=q*Math.min(1,dt*2);const s=Math.min(d*1.4,f.flee>0?1.1:.5);f.x+=Math.cos(f.a)*s*dt;f.y+=Math.sin(f.a)*s*dt;return true}};
/* ---------- 一起拉 ---------- */
/* 圈圈縮到按鈕邊邊的時候一起按，就會「嘿咻」一大步。變紅的時候是牠在衝，先放手 */
const BP=.95,BW=.27;
const Haul={on:0,by:-1,L:[],id:'',k:0,p:.15,q:.15,go:0,tb:0,n:-1,sd:1,s:1,hit:{},mine:{},pop:0,ask:0,t0:0,
  me(){return this.L.includes(Party.i)},
  /* 上鉤了。先問島主這條還在不在 */
  hook(f){Rod.st=6;Rod.bite=0;Rod.v=0;Rod.b.z=-.1;P.emote('bang',1.2);Mode.set('haul');UI.act(null);if(!Pals.on()){this.alone(f);return}if(Party.role=='host')this.begin(0,f);else{Party.link.send({t:'hk',k:f.k},Party.host);this.wait=T+4}},
  /* 朋友剛好離開了 */
  alone(f){setTimeout(()=>{if(Rod.st!=6)return;Rod.end('太重了，一個人拉不動');f.flee=2},900)},
  /* ---------- 島主 ---------- */
  begin(i,f){if(this.on||!f||!f.big){if(i)this.fx(i);return}f.own=i+1;f.haul=1;this.f=f;const a=i?Party.g.get(i):P;if(!a)return;this.open({by:i,id:f.id,k:f.k,x:f.x,y:f.y,s:1+(Math.random()*9e4|0),L:[i],go:0,p:.15});this.end_=T+26;this.hn=-1;this.hits={};this.cast()},
  fx(i){for(const[p,s]of Party.seat)if(s.i==i)Party.link.send({t:'he',w:0},p)},
  cast(){Party.all({t:'hs',by:this.by,id:this.id,k:this.k,x:+this.x.toFixed(2),y:+this.y.toFixed(2),s:this.s,L:this.L,go:this.go,p:+this.p.toFixed(3),n:this.go?Math.max(0,Math.floor((T-this.tb)/BP)+1):0,q:this.go?+(this.tb+Math.max(0,Math.floor((T-this.tb)/BP)+1)*BP-T).toFixed(3):0})},
  join(i){if(!this.on||this.pop||this.L.includes(i)||this.L.length>=4)return;this.L.push(i);if(!this.go){this.go=1;this.tb=T+1.7;this.hn=0;this.n=-1}this.end_=T+60;this.cast();this.word()},
  host(d,s,a){if(d.t=='hk'){const f=Fishes.a.find(f=>f.k===d.k);if(!f||f.own!=s.i+1||this.on){this.fx(s.i);return}this.begin(s.i,f)}else if(d.t=='hj')this.join(s.i);else if(d.t=='hh'){const n=num(d.n)|0;this.got(s.i,n,d.o?1:0);Party.all({t:'hh',i:s.i,n,o:d.o?1:0},[...Party.seat].find(([,v])=>v===s)[0])}},
  /* 這一拍誰按到了。大家都到齊，或時間到了，就算一次 */
  got(i,n,o){if(!this.on||!this.go||n<this.hn||n>this.hn+2||!this.L.includes(i))return;(this.hits[n]=this.hits[n]||{})[i]=o;this.lamp(i,n,o)},
  beat(){while(this.go&&!this.pop){const n=this.hn,h=this.hits[n]||{},r=this.red(n),all=this.L.every(i=>i in h);if(!(all&&!r)&&T<this.tb+n*BP+BP*.75)return;const good=Object.values(h).filter(v=>v).length,bad=Object.keys(h).length-good;let g=0;if(r)g=bad?-.07*bad:.012;else g=good>=2?.118+.03*(good-2):good==1?.035:-.02;this.p=clamp(this.p+g,0,1);delete this.hits[n];this.hn++;Party.all({t:'hr',n,p:+this.p.toFixed(3),g:good,r:r?1:0,b:bad});this.res(n,good,r,bad);if(this.p>=1){this.win();return}if(this.p<=.001){this.lose('線鬆掉了，牠游走了');return}}},
  win(){const cm=cmOf(this.id),f=this.f,N=this.L.map(i=>i?(Party.g.get(i)||{n:''}).n:S.name);if(f)Fishes.a.splice(Fishes.a.indexOf(f),1);this.f=null;const d={w:1,cm,N};Party.all(Object.assign({t:'he'},d));this.land(d)},
  lose(m){const f=this.f;if(f){f.haul=0;f.own=0;f.flee=2;f.life=Math.min(f.life,40)}this.f=null;Party.all({t:'he',w:0,m});this.shut(m)},
  left(i){if(!this.on||this.pop||Party.role!='host'||!this.L.includes(i))return;if(i==this.by){this.lose('朋友的船先走了，大魚也游走了');return}this.L=this.L.filter(j=>j!=i);if(this.L.length<2){this.go=0;this.end_=T+22}this.cast();this.word()},
  /* ---------- 大家 ---------- */
  guest(d){if(d.t=='bg'){Big.see(num(d.x),num(d.y));return}if(d.t=='hs'){if(!has(BIG,d.id)||!Array.isArray(d.L))return;const L=d.L.slice(0,4).map(v=>num(v)|0);if(!this.on)this.open({by:num(d.by)|0,id:d.id,k:num(d.k),x:clamp(num(d.x),-3,75),y:clamp(num(d.y),-3,68),s:num(d.s)|0,L,go:0,p:num(d.p)});this.L=L;if(d.go&&!this.go){this.go=1;this.tb=T+num(d.q)-num(d.n)*BP;this.n=(num(d.n)|0)-1}else if(!d.go)this.go=0;this.word();return}
    if(!this.on){if(d.t=='he'&&!d.w&&Rod.st==6)Rod.end('牠游走了');return}if(d.t=='hh')this.lamp(num(d.i)|0,num(d.n)|0,d.o);else if(d.t=='hr'){this.p=clamp(num(d.p),0,1);this.seen=T;this.res(num(d.n)|0,num(d.g),d.r,num(d.b))}else if(d.t=='he'){if(d.w)this.land({cm:clamp(num(d.cm),1,999),N:(Array.isArray(d.N)?d.N:[]).slice(0,4).map(n=>Party.name(n))});else this.shut(typeof d.m=='string'?d.m.slice(0,30):'牠游走了')}},
  who(i){return i===Party.i?P:Party.g.get(i)},
  open(o){const a=this.who(o.by);Object.assign(this,o,{on:1,q:o.p,n:-1,tb:0,mine:{},pop:0,ask:0,lit:{},seen:T,t0:T,wait:0,f:Party.role=='host'?this.f:null});this.sd=a&&a.x<o.x?-1:1;for(const f of Fishes.a)if(f.k===o.k)f.haul=1;
    if(this.by===Party.i){Rod.st=6;Mode.set('haul');P.dir='s';P.flip=this.sd<0;this.box()}else{if(a&&a!==P){a.rod={st:6,bite:0,v:0,b:{x:o.x,y:o.y,z:-.1}};a.emote('bang',1.4)}if(a&&!GL.V.ind){const d=hyp(a.x-P.x,a.y-P.y);if(d<24)this.ask=1;Snd.fx('bite')}}},
  /* 畫面 */
  box(){const e=$('haul');e.hidden=false;e.classList.toggle('j',!!this.ask);const V=GL.V,t=this.who(this.by)||P;if(!this.ask){Cam.lock={x:(t.x+this.x)/2+this.sd*.5,y:(t.y+this.y)/2-(V.W<V.H?.1:.3)};Cam.zoom=1.22}const f=$('hfish');f.textContent='';f.append(ic(BIG[this.id].f||IT[this.id].f,54));this.lamps();this.word()},
  lamps(){const e=$('hlamp');e.textContent='';if(this.ask)return;for(const i of this.L){const a=this.who(i);if(!a)continue;const d=el('i');d.dataset.i=i;d.append(ic('wh_'+a.id+'_f',44));e.append(d)}},
  word(t){const e=$('haul');if(e.hidden)return;if(e.classList.contains('j')){$('hmsg').textContent=`${(this.who(this.by)||{}).n||'朋友'}拉不動，過去幫忙！`;$('hbtn').querySelector('span').textContent='幫忙';return}if(e.dataset.l!=this.L.join()){e.dataset.l=this.L.join();this.lamps()}$('hbtn').querySelector('span').textContent='拉！';$('hmsg').textContent=t||(this.go?'圈圈縮到按鈕的時候，一起拉':this.by===Party.i?'好重！一個人拉不動。等朋友過來':'')},
  lamp(i,n,o){const b=[...$('hlamp').children].find(d=>+d.dataset.i==i);if(b){b.className=o?'y':'n';clearTimeout(b.t);b.t=setTimeout(()=>{b.className=''},520)}const a=this.who(i);if(o&&a&&a.rod)a.rod.v=1},
  red(n){if(n<0)return false;const r=rngOf(this.s+7);let i=4+Math.floor(r()*3);for(let k=0;k<40;k++){if(n<i)return false;if(n<i+2)return true;i+=2+3+Math.floor(r()*3)}return false},
  /* 按下去 */
  tap(){if(!this.on||this.pop)return;if(this.ask){this.come();return}if(!this.me())return;const b=$('hbtn');if(!this.go){Snd.fx('knock');Rod.v=.6;b.classList.remove('b');void b.offsetWidth;b.classList.add('b');this.word('還是拉不動……');return}
    const n=Math.max(0,Math.round((T-this.tb)/BP));if(this.mine[n]||T<this.tb-BP*.6)return;this.mine[n]=1;const d=Math.abs(T-this.tb-n*BP),r=this.red(n),o=!r&&d<BW?1:0;if(r){Snd.fx('zip');Cam.z*=1.03;this.word('不要拉！線會斷')}else if(o){Snd.fx('yo');this.flash('y');if(Rod.st==6)Rod.v=1}else{Snd.fx('tap');this.flash('b');this.word(T<this.tb+n*BP?'太早了':'太晚了')}navigator.vibrate&&navigator.vibrate(o?14:30);
    if(r||o||1){this.lamp(Party.i,n,o);if(Party.role=='host'){this.got(0,n,o);Party.all({t:'hh',i:0,n,o})}else if(Party.link)Party.link.send({t:'hh',n,o},Party.host)}},
  flash(c){const b=$('hbtn');b.classList.remove('y','b');void b.offsetWidth;b.classList.add(c)},
  /* 一拍的結果 */
  res(n,g,r,b){if(!this.me()){if(g>=2)Fx.splash(this.x,this.y,5,.8);return}if(r){if(b)this.word('牠在衝，手放開');return}if(g>=2){Snd.fx('yosh');this.word('嘿咻！');Fx.splash(this.x,this.y,9,1);Cam.z*=1.012;for(const i of this.L){const a=this.who(i);if(a)a.sq=.1}}else if(g==1)this.word('要兩個人同一下才拉得動')},
  /* 過去幫忙 */
  come(){const a=this.who(this.by);if(!a)return;this.ask=2;$('haul').hidden=true;if(Rod.st)Rod.end();if(Mode.is('sit'))stand();if(Mode.is('farm'))Farm.end();if(!$('sheet').hidden)UI.close();Mode.set('come');Snd.fx('pick');const n=this.L.length;let s=[a.x+this.sd*.8*n,a.y+.02*n];if(!dry(...s)||!free(...s,.16))for(const[u,v]of[[.5,.62],[.5,-.62],[0,.8],[0,-.8],[-.4,.7],[-.4,-.7],[1,.4],[1,-.4]]){const x=a.x+this.sd*u,y=a.y+v;if(dry(x,y)&&free(x,y,.16)){s=[x,y];break}}
    this.to=s;this.ct=T;P.spd=5.2;if(!P.go(s[0],s[1]))P.path=null},
  /* 拉起來了：從水裡飛出來，大家舉在頭上 */
  land(d){this.pop=.001;this.cm=d.cm;this.N=d.N;this.z=0;$('haul').hidden=true;this.ask=0;const L=this.L.map(i=>this.who(i)).filter(Boolean);this.cx=L.length?L.reduce((s,a)=>s+a.x,0)/L.length:this.x;this.cy=L.length?Math.max(...L.map(a=>a.y)):this.y;Snd.fx('splash');Fx.splash(this.x,this.y,26,2);Snd.fx('fan');for(const a of L){a.rod=null;a.rot=0;if(a!==P)a.jump(1)}if(this.me()){/* 一起舉的時候，並排站好 */const n=L.length,k=this.L.filter(i=>this.who(i)).findIndex(i=>i===Party.i),sx=this.cx+(k-(n-1)/2)*1.2;if(n>1&&k>=0&&free(sx,this.cy,.24)&&dry(sx,this.cy)){P.x=sx;P.y=this.cy+k*.01}Rod.st=0;Rod.fish=null;P.rot=0;P.dir='f';P.pose='y';P.jump(1);Cam.lock={x:this.cx,y:this.cy-.4};Cam.zoom=1.3;navigator.vibrate&&navigator.vibrate([30,40,120]);const id=this.id;setTimeout(()=>{if(this.on&&this.me())Haul.prize(id,d.cm,d.N)},1500)}else setTimeout(()=>{if(this.on)this.shut()},5200)},
  /* 一人一份：圖鑑、第一次的紀念、平分的錢 */
  prize(id,cm,N){const I=IT[id],m=Me(),isNew=!m.dex[id],d=m.dex[id]=m.dex[id]||{n:0,t:Date.now()},rec=d.cm&&cm>d.cm?1:0,F=N.filter((_,j)=>this.L[j]!==Party.i);d.n++;d.cm=Math.max(d.cm||0,cm);d.w=F.slice(0,3);m.tot.fish++;m.tot.big=(m.tot.big||0)+1;Tasks.hit('fish');const pay=I.p?Math.round(I.p/this.L.length/50)*50:0;
    UI.caught(id,isNew,()=>{this.shut();P.pose=null;P.held=null;if(I.safe){Fx.splash(this.x,this.y,16,1.2);Snd.fx('splash');UI.toast(`${I.n}回家了`,I.f,3000)}else{coin(pay);UI.toast(`琵叔幫忙秤重賣掉了，你分到 ${pay.toLocaleString()} 貝幣`,'i_coin',4200);if(Bag.room('fillet')){Bag.add('fillet',3);UI.got('fillet',3)}}if(isNew){const g='k_'+id;m.store[g]=(m.store[g]||0)+1;setTimeout(()=>Farm.card(null,`拿到「${IT[g].n}」`,`${F.length?`跟${F.join('、')}一起釣的，`:''}${cmTxt(cm)}。放在收納櫃裡，可以掛在家裡的牆上。`,[IT[g].f],8),1200)}UI.hud();Save.soon()},{cm,rec,with:N})},
  shut(m){const was=this.me()||this.ask==2;this.on=0;this.pop=0;this.go=0;$('haul').hidden=true;for(const i of this.L){const a=this.who(i);if(a){a.rot=0;if(a!==P)a.rod=null}}for(const f of Fishes.a)if(f.k===this.k)f.haul=0;if(was){P.rot=0;P.pose=null;P.path=null;if(Rod.st==6){Rod.st=0;const f=Rod.fish;Rod.fish=null;if(f)f.own=0;Pals.rod(0)}Cam.lock=null;Cam.zoom=1;if(Mode.is('haul')||Mode.is('come')||Mode.is('get'))Mode.set('walk');if(m)UI.toast(m,'e_sweat',3000);P.x=clamp(P.x,0,72)}this.L=[];this.by=-1;this.ask=0;this.f=null},
  quit(){if(this.on)this.shut()},
  step(dt){Big.step();if(Rod.st==6&&!this.on&&this.wait&&T>this.wait){this.wait=0;Rod.end('牠游走了')}if(!this.on)return;const e=$('haul');
    if(this.pop){this.pop+=dt;return}
    if(this.ask==1){const ok=(Mode.is('walk')||Mode.is('fish')||Mode.is('sit'))&&!GL.V.ind;if(ok==e.hidden){if(ok)this.box();else e.hidden=true}}
    if(this.ask==2){const s=this.to,d=hyp(s[0]-P.x,s[1]-P.y);if(P.path)P.follow(dt);else if(d>.05){const v=Math.min(d/dt,5.2);P.vx=P.vy=0;P.x+=(s[0]-P.x)/d*v*dt;P.y+=(s[1]-P.y)/d*v*dt;P.turn(s[0]-P.x,s[1]-P.y);P.mv=1;P.ph+=dt*13}if(d<.12||T-this.ct>7){this.ask=0;P.path=null;P.vx=P.vy=0;P.x=s[0];P.y=s[1];P.mv=0;P.dir='s';P.flip=this.sd<0;Mode.set('haul');this.box();if(Party.role=='host')this.join(0);else if(Party.link)Party.link.send({t:'hj'},Party.host)}}
    if(Party.role=='host'){if(this.go)this.beat();if(this.on&&!this.pop&&T>this.end_){this.lose(this.go?'牠比較有耐心，游走了':'沒有人過來，牠游走了');return}}else if(T-Math.max(this.seen,this.t0)>32||!Pals.on()&&T-this.t0>12){this.shut('牠游走了');return}
    this.q+=(this.p-this.q)*Math.min(1,dt*6);if(Math.random()<dt*7)Fx.ring(this.x+rand(-.5,.5),this.y+rand(-.3,.3),.9,.7);
    /* 誰在拉就往後仰 */
    const ph=this.go?(T-this.tb)/BP:0,b=this.go?Math.max(0,1-Math.abs(ph-Math.round(ph))*3.2):.3+.3*Math.sin(T*9);for(const i of this.L){const a=this.who(i);if(a)a.rot=this.sd*(.10+.14*b)*(this.red(Math.round(ph))?.3:1)}Rod.v=(Rod.v||0)*Math.exp(-dt*7);
    if(!e.hidden&&!this.ask){const n=Math.round(ph),near=Math.max(0,Math.ceil(ph-.5)),r=this.go&&this.red(near),u=near-ph,ring=$('hring');e.classList.toggle('r',!!r);ring.style.transform=`scale(${(1+Math.max(0,u)*1.15).toFixed(3)})`;ring.style.opacity=this.go?(u>.95?0:Math.min(1,(.95-u)*3)*(u<-.3?0:1)).toFixed(2):0;$('hfish').style.left=((1-this.q)*100).toFixed(1)+'%';if(near!=this.n){this.n=near;if(r&&!this.red(near-1)){Snd.fx('zip');this.word('牠在衝！先不要拉')}else if(!r&&this.red(near-1))this.word('牠累了，拉！')}}},
  draw(){if(!this.on)return;const F=fr(IT[this.id].f),h=F.H;if(!this.pop){if(Math.random()<.06)Fx.splash(this.x+rand(-.4,.4),this.y,3,.7);return}const k=Math.min(1,this.pop/.95),e=k*k*(3-2*k),x=lerp(this.x,this.cx,e),y=lerp(this.y,this.cy+.05,e),z=lerp(0,2.12,k)+Math.sin(k*Math.PI)*2.6;GL.item({f:F,x,y,z:z+(k>=1?Math.sin(T*3)*.03:0),h,rot:k<1?(1-k)*this.sd*-2.2:Math.sin(T*2.4)*.03,by:Math.max(y,this.cy)+.06,ax:.5,ay:.12});if(k<1&&Math.random()<.5)Fx.add({f:'dot',x,y,z:z+.3,vz:-1,g:7,h:.14,life:.6,tint:[.92,.98,1]})},
  init(){const e=$('haul'),b=$('hbtn');b.addEventListener('pointerdown',v=>{v.preventDefault();v.stopPropagation();Snd.start();this.tap()});addEventListener('keydown',v=>{if(this.on&&!e.hidden&&(v.key==' '||v.key=='Enter'||v.key=='e')){v.preventDefault();v.stopImmediatePropagation();if(!v.repeat)this.tap()}},true)}};
