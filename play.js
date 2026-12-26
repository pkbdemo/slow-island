'use strict';
/* 玩法：走路、採集、釣魚、捕蟲、每天換新、室內外布置。 */
const KEY='manmandao.v1';
let S=null,T=0;
const fresh=()=>({v:1,name:'',look:'g1',hue:0,born:Date.now(),money:600,bag:[],dex:{},don:{},home:{lv:0,wall:'wallcream',floor:'plank',items:[{id:'bed',x:1.6,y:1.5},{id:'table',x:5.4,y:1.7},{id:'stool',x:6.7,y:2.1}],walls:['wallcream'],floors:['plank']},store:{lampf:1,stool:1,monstera:1},out:[],res:{},flags:{},trees:{},day:{key:''},stamps:0,cards:0,story:0,garden:[],tot:{fish:0,bug:0,shell:0,fruit:0,talk:0,gift:0,quest:0},opt:{mus:.55,sfx:.8,voice:1,joy:1},t:0});
/* 作客的時候，S 是朋友的島。釣到的、收到的，要記在自己的存檔裡 */
const Me=()=>Party.away&&Party.bk?Party.bk.S:S;
/* ---------- 背包 ---------- */
const Bag={max:36,n:id=>Me().bag.reduce((a,b)=>a+(b.id==id?b.n:0),0),used:()=>Me().bag.length,
  add(id,n=1){const B=Me().bag,st=IT[id]&&IT[id].k=='furn'?1:IT[id]&&IT[id].k=='veg'?999:30;for(const b of B)if(b.id==id&&b.n<st){const k=Math.min(n,st-b.n);b.n+=k;n-=k;if(!n)break}while(n>0){if(B.length>=this.max)return false;const k=Math.min(n,st);B.push({id,n:k});n-=k}Save.soon();return true},
  room(id){const B=Me().bag;return B.length<this.max||B.some(b=>b.id==id&&(b.n<30||IT[id].k=='veg')&&IT[id].k!='furn')},
  take(id,n=1){if(this.n(id)<n)return false;const B=Me().bag;for(let i=B.length-1;i>=0&&n;i--){const b=B[i];if(b.id!=id)continue;const k=Math.min(n,b.n);b.n-=k;n-=k;if(!b.n)B.splice(i,1)}Save.soon();return true}};
const coin=n=>{const m=Me();m.money=Math.max(0,m.money+n);UI.money();Save.soon();if(n>0)Snd.fx('coin')};
/* ---------- 玩家 ---------- */
const P=new Actor('g1',36,58.6);P.spd=3.1;P.isMe=1;
const Cam={x:36,y:52,zoom:1,z:1,shake:0,lock:null,step(dt){const V=GL.V,t=this.lock||(V.ind?{x:Room.w/2,y:Room.cy}:{x:P.x+P.vx*.12,y:P.y+P.vy*.1-(V.W<V.H?.35:0)});const k=1-Math.exp(-dt*(this.lock?2.2:6));this.x+=(t.x-this.x)*k;this.y+=(t.y-this.y)*k;
    if(!V.ind&&!this.lock){this.y=clamp(this.y,8,57.5);this.x=clamp(this.x,6,66)}V.cx=this.x;V.cy=this.y;const z=this.z+(this.zoom-this.z)*(1-Math.exp(-dt*4));if(Math.abs(z-this.z)>.0008){this.z=z;V.zoom=z;GL.layout()}},
  snap(){const V=GL.V;const t=V.ind?{x:Room.w/2,y:Room.cy}:{x:P.x,y:P.y-(V.W<V.H?.35:0)};this.x=t.x;this.y=t.y;this.step(0)}};
/* ---------- 粒子 ---------- */
const Fx={a:[],add(o){if(this.a.length<420)this.a.push(Object.assign({t:0,life:1,vx:0,vy:0,vz:0,g:0,h:.2,rot:0,vr:0,z:.3,a:1},o))},
  step(dt){for(let i=this.a.length-1;i>=0;i--){const p=this.a[i];p.t+=dt;if(p.t>=p.life){this.a.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vz-=p.g*dt;p.z+=p.vz*dt;if(p.floor!=null&&p.z<p.floor){p.z=p.floor;p.vz=0;p.vx*=.8;p.vy*=.8;p.vr=0}p.rot+=p.vr*dt;if(p.wob)p.x+=Math.sin(p.t*3+p.ph)*p.wob*dt}},
  draw(){for(const p of this.a){const k=p.t/p.life,a=p.a*(p.fin?smooth(0,p.fin,k):1)*(1-smooth(p.fo==null?.7:p.fo,1,k));const o={f:fr(p.f),x:p.x,y:p.y,z:p.z,h:p.h*(p.grow?lerp(1,p.grow,k):1),rot:p.rot,tint:p.tint,a,lit:p.lit||0,ay:.5,ax:.5};if(p.flat)GL.flat(o);else GL.part(o)}},
  puff(x,y,n=5,c=[.95,.88,.74]){for(let i=0;i<n;i++)this.add({f:'dot',x:x+rand(-.15,.15),y,z:.08,vx:rand(-.8,.8),vz:rand(.3,.9),g:1,h:rand(.22,.4),life:rand(.35,.6),tint:c,a:.7,grow:1.7})},
  leaves(x,y,z,n=8,f='i_leaf',c){for(let i=0;i<n;i++)this.add({f,x:x+rand(-1,1),y:y+rand(-.1,.2),z:z+rand(-.6,.8),vx:rand(-.5,.5),vz:rand(-.2,.8),g:1.5,wob:1.1,ph:rand(0,6),h:rand(.16,.28),rot:rand(0,6),vr:rand(-3,3),life:rand(1.3,2.3),tint:c})},
  spark(x,y,z,n=8){for(let i=0;i<n;i++){const a=i/n*TAU;this.add({f:'e_spark',x,y:y+.05,z,vx:Math.cos(a)*1.6,vz:Math.sin(a)*1.6,h:.34,life:.65,lit:1,fo:.4})}},
  splash(x,y,n=9,k=1){for(let i=0;i<n;i++)this.add({f:'dot',x,y,z:.05,vx:rand(-1.3,1.3)*k,vz:rand(1.2,2.8)*k,g:8,h:rand(.09,.2),life:.6,tint:[.92,.98,1]});this.ring(x,y,.9*k)},
  ring(x,y,s=.8,a=.8){this.add({f:'ring',x,y,z:.02,h:s*.35,grow:3,life:.9,flat:1,a,fo:.1,tint:[.95,1,1]})},
  hearts(o,n=4,f='i_heart'){for(let i=0;i<n;i++)this.add({f,x:o.x+rand(-.5,.5),y:o.y+.1,z:1.6+rand(0,.7),vz:rand(.5,1),h:rand(.24,.36),life:rand(.9,1.4),lit:.6,wob:.5,ph:i})}};
const rand=(a,b)=>a+Math.random()*(b-a);
/* ---------- 掉在地上的東西 ---------- */
const Drops={a:[],add(id,x,y,o={}){const d=Object.assign({id,x,y,z:o.z||0,vz:0,vx:0,vy:0,t:0,h:o.h||.62},o);this.a.push(d);return d},
  step(dt){for(const d of this.a){d.t+=dt;if(d.z>0||d.vz){d.vz-=13*dt;d.z+=d.vz*dt;const nx=d.x+d.vx*dt,ny=d.y+d.vy*dt;if(dry(nx,ny)){d.x=nx;d.y=ny}if(d.z<=0){d.z=0;if(d.vz<-2){d.vz*=-.36;d.vx*=.5;d.vy*=.5;Snd.fx('tap',.4)}else{d.vz=d.vx=d.vy=0}}}}},
  draw(){for(const d of this.a){if(d.hide)continue;const b=d.shine&&d.t%3<.12;GL.item({f:fr(IT[d.id].f),x:d.x,y:d.y,z:d.z+(onDeck(d.x,d.y)?.17:0),h:d.h,sh:1,flash:b?.6:0,sway:d.id=='weed'?.1:0,ax:.5});GL.blob(d.x,d.y,.26,.13,.6);if(d.shine&&Math.random()<.008)Fx.add({f:'e_spark',x:d.x+rand(-.2,.2),y:d.y+.05,z:rand(.2,.6),h:.22,life:.7,lit:1,fin:.3})}},
  del(d){const i=this.a.indexOf(d);if(i>=0)this.a.splice(i,1)}};
/* ---------- 每天早上五點換新 ---------- */
const Day={roll(){const k=Clock.key();if(S.day.key==k||Party.away)return false;const first=!S.day.key,last=S.day.key;if(!first)Garden.grow(Math.max(1,Math.round((new Date(k)-new Date(last))/864e5)),last);const r=rngOf(hash(k+S.born)),d=S.day={key:k,shells:[],digs:[],weeds:[],picked:{},talk:{},gift:{},shop:[],tasks:[],q:{},sold:0,bottle:null,wood:[]};
    const spot=(ok,n,min=1.2)=>{const L=[];for(let i=0;i<900&&L.length<n;i++){const x=5+r()*62,y=5+r()*51;if(ok(x,y)&&free(x,y,.35)&&L.every(q=>hyp(q[0]-x,q[1]-y)>min))L.push([+x.toFixed(2),+y.toFixed(2)])}return L};
    const wpick=(o)=>{const e=Object.entries(o),s=e.reduce((a,[,v])=>a+v.r,0);let v=r()*s;for(const[i,q]of e){v-=q.r;if(v<=0)return i}return e[0][0]};
    for(const[x,y]of spot((x,y)=>Map2.grass(x,y)<-.5&&Map2.land(x,y)>.55&&Map2.water(x,y)<-.7,17,2))d.shells.push([wpick(SHELLS),x,y]);
    for(const[x,y]of spot((x,y)=>Map2.grass(x,y)>1&&Map2.path(x,y)<-.6&&Map2.plaza(x,y)<-.6&&Map2.soil(x,y)<-.4,4,7))d.digs.push([pick(Object.keys(OLD),r),x,y]);
    for(const[x,y]of spot((x,y)=>Map2.grass(x,y)>.6&&Map2.path(x,y)<-.3&&Map2.plaza(x,y)<-.3&&Map2.soil(x,y)<-.3,9,3))d.weeds.push([x,y]);
    for(const[x,y]of spot((x,y)=>Map2.grass(x,y)>1&&y<30,8,3))d.wood.push([x,y]);
    const b=spot((x,y)=>Map2.grass(x,y)<-.9&&Map2.land(x,y)>.4&&y>46,1)[0];if(b)d.bottle=b;
    const all=Object.keys(FURN).filter(i=>!FURN[i].fest),fest=festival();const F=[];while(F.length<6){const i=pick(all,r);if(!F.includes(i))F.push(i)}if(fest)for(const i in FURN)if(FURN[i].fest==fest&&F.length<9)F.push(i);d.shop=F;
    const W=Object.keys(WALLS).filter(w=>WALLS[w].buy),L=Object.keys(FLOORS).filter(w=>FLOORS[w].buy);d.shop.push('w:'+pick(W,r),'l:'+pick(L,r));
    Tasks.make(r,first);Res.quests(r);setTimeout(()=>Market.rot(),4000);S.flags.days=(S.flags.days||0)+1;Save.soon();return true},
  apply(){Drops.a=Drops.a.filter(d=>d.keep);const d=S.day;Garden.build();Nav.build();for(const o of Obj)if(o.k=='flower')o.cutd=!!d.picked['p'+o.id];d.shells.forEach((s,i)=>{if(!d.picked['s'+i])Drops.add(s[0],s[1],s[2],{tag:'s'+i,shine:1})});d.weeds.forEach((s,i)=>{if(!d.picked['w'+i])Drops.add('weed',s[0],s[1],{tag:'w'+i,h:.6})});d.wood.forEach((s,i)=>{if(!d.picked['b'+i])Drops.add('wood',s[0],s[1],{tag:'b'+i,h:.5})});if(d.bottle&&!d.picked.bt)Drops.add('bottle',d.bottle[0],d.bottle[1],{tag:'bt',shine:1,h:.7});
    this.digs=d.digs.map((s,i)=>({x:s[1],y:s[2],id:s[0],tag:'d'+i})).filter(s=>!d.picked[s.tag]);for(const q of S.day.lost||[])if(!d.picked[q.tag])Drops.add(q.id,q.x,q.y,{tag:q.tag,shine:1,lost:q.q})}};
/* ---------- 今天的小事（集點卡） ---------- */
const TASKS={fish:{t:'釣 2 條魚',n:2},bug:{t:'抓 2 隻蟲',n:2},shell:{t:'撿 3 個貝殼',n:3},fruit:{t:'摘 3 顆水果',n:3},talk:{t:'跟 3 個居民聊天',n:3},gift:{t:'送 1 份禮物',n:1},weed:{t:'拔 4 株雜草',n:4},sell:{t:'賣東西給吉桑',n:1},donate:{t:'捐 1 樣東西給生態館',n:1},dig:{t:'挖出 1 個古物',n:1},deco:{t:'擺 1 件家具',n:1},rock:{t:'敲 1 顆石頭',n:1},eat:{t:'吃 1 樣東西',n:1},sit:{t:'找張椅子坐一下',n:1}};
const Tasks={make(r,first){const L=first?['talk','fish','shell']:[];const k=Object.keys(TASKS).filter(i=>!TASKS[i].if||TASKS[i].if());while(L.length<3){const i=pick(k,r);if(!L.includes(i))L.push(i)}S.day.tasks=L.map(i=>({i,c:0}))},
  hit(i,n=1){const m=Me();for(const t of m.day.tasks||[]){if(t.i!=i||t.done)continue;t.c+=n;if(t.c>=TASKS[i].n){t.done=1;m.stamps++;UI.toast(`集到 1 點：${TASKS[i].t}`,'i_star');Snd.fx('stamp');Fx.spark(P.x,P.y,1.6,7);if(m.stamps>=9){m.stamps-=9;m.cards++;const g=pick(Object.keys(FURN).filter(x=>!FURN[x].fest));m.store[g]=(m.store[g]||0)+1;setTimeout(()=>{UI.toast(`集點卡滿了！換到「${FURN[g].n}」，放進家裡的收納櫃了`,'i_gift',4200);Snd.fx('fan')},1400)}}UI.tasks();Save.soon()}}};
/* ---------- 樹 ---------- */
const Tree={fruit(o){const d=TREES[o.t];if(!d.fruit||!FMON[d.fruit].includes(Clock.m))return 0;const p=S.trees[o.id];if(p){const a=(new Date(Clock.key())-new Date(p))/864e5;if(a<2)return 0}return 3},
  shake(o){o.shk=.7;Snd.fx('rustle');const d=TREES[o.t],n=this.fruit(o);Fx.leaves(o.x,o.y,o.H*.62,9,o.t=='cherry'?'dot':'i_leaf',o.t=='cherry'?[1,.75,.82]:o.t=='cypress'?[1,.62,.35]:undefined);
    if(n){S.trees[o.id]=Clock.key();for(let i=0;i<n;i++)Drops.add(d.fruit,o.x+(i-1)*.55+rand(-.1,.1),o.y+.28+Math.abs(i-1)*.1,{z:o.H*.55,vx:(i-1)*.7,vy:.5,h:.5});Save.soon();return}
    const v=Math.random();const k='k'+o.id;if(S.day.picked[k])return;S.day.picked[k]=1;if(v<.16){Drops.add('coin',o.x+.5,o.y+.4,{z:o.H*.6,h:.42,coin:pick([30,50,80])})}else if(v<.24){this.bees(o)}else if(v<.40)Drops.add('wood',o.x-.4,o.y+.4,{z:o.H*.5,h:.5});else if(v<.44&&o.t!='palm'){const g=pick(Object.keys(FURN).filter(i=>!FURN[i].fest&&FURN[i].buy<1500));Drops.add(g,o.x,o.y+.6,{z:o.H*.6,h:.8,gift:1});setTimeout(()=>UI.toast('樹上怎麼會有家具？','e_q'),700)}},
  bees(o){Snd.fx('buzz');P.emote('bang');UI.toast('有蜜蜂！快跑！','e_bang');Swarm.on(o.x,o.y)}};
IT.coin={id:'coin',k:'coin',n:'貝幣',f:'i_coin',p:1};
const Swarm={t:0,on(x,y){this.t=7;this.x=x;this.y=y;this.b=[...Array(7)].map((_,i)=>({a:i*.9,r:rand(.2,.5)}))},step(dt){if(this.t<=0)return;this.t-=dt;const d=hyp(P.x-this.x,P.y-this.y)||1,s=d>7?0:2.75;this.x+=(P.x-this.x)/d*s*dt;this.y+=(P.y-this.y)/d*s*dt;if(d>7.5){this.t=0;UI.toast('甩掉了……心臟好累','e_sweat');Snd.stop('buzz');return}if(d<.45){this.t=0;Snd.stop('buzz');Snd.fx('ouch');P.emote('sweat',3);P.swell=20;P.jump(1);UI.toast('被叮了一包。敷一下蜂蜜就好','c_bee')}if(this.t<=0){Snd.stop('buzz');UI.toast('蜜蜂氣消了，回家了','c_bee')}},
  draw(){if(this.t>0)for(const b of this.b)GL.part({f:fr('c_bee'),x:this.x+Math.cos(T*7+b.a*3)*b.r,y:this.y+.1,z:1.5+Math.sin(T*9+b.a*5)*.3,h:.26,ay:.5,flip:P.x>this.x})}};
/* ---------- 蟲 ---------- */
const Bugs={a:[],t:0,spots:null,
  can(i){const b=BUGS[i];return b.m.includes(Clock.m)&&inHours(b.t,Clock.h)&&(!b.rain||Sky.at()=='rain')&&!(Sky.at()=='rain'&&(b.b=='fly'||b.b=='hover'||b.b=='glow'||b.b=='jump'))},
  spawn(near){const L=Object.keys(BUGS).filter(i=>this.can(i));if(!L.length)return;const s=L.reduce((a,i)=>a+BUGS[i].r,0);let v=Math.random()*s,id=L[0];for(const i of L){v-=BUGS[i].r;if(v<=0){id=i;break}}
    const B=BUGS[id],ok={fly:o=>o.k=='flower',tree:o=>o.k=='tree'&&o.t!='bamboo'&&o.t!='banana'}[B.b];let x,y,on=null;
    for(let i=0;i<60;i++){if(ok){const c=Obj.filter(o=>ok(o)&&hyp(o.x-P.x,o.y-P.y)<26);if(!c.length)return;on=pick(c);x=on.x+(B.b=='tree'?rand(-.1,.1):rand(-.6,.6));y=on.y+(B.b=='tree'?.14:rand(.1,.5))}else{const a=rand(0,TAU),r=rand(6,20);x=P.x+Math.cos(a)*r;y=P.y+Math.sin(a)*r*.8;const g=Map2.grass(x,y),w=Map2.water(x,y);const f=B.b=='beach'?g<-.4&&Map2.land(x,y)>.5&&w<-.5:B.b=='hover'||B.b=='glow'?w>-2.2&&w<-.4&&g>.3:g>.6&&Map2.path(x,y)<-.3&&Map2.plaza(x,y)<-.3&&w<-.5;if(!f||!free(x,y,.2))continue}
      const d=hyp(x-P.x,y-P.y);if(d<(near?3:6.2))continue;this.a.push({id,b:B.b,x,y,hx:x,hy:y,z:B.b=='tree'?rand(1.0,1.45):B.b=='fly'?rand(.7,1.1):B.b=='hover'?1:B.b=='glow'?rand(.7,1.5):0,t:rand(0,9),ph:rand(0,6),on,life:rand(50,120),al:0});return}},
  step(dt){if(GL.V.ind)return;this.t-=dt;if(this.t<=0){this.t=1.6;if(this.a.length<(Clock.h>18||Clock.h<5?15:12))this.spawn(T<4)}
    for(let i=this.a.length-1;i>=0;i--){const b=this.a[i],B=BUGS[b.id];b.t+=dt;b.life-=dt;const d=hyp(P.x-b.x,P.y-b.y),sp=P.real||0;
      if(d>32||b.life<0&&d>9){this.a.splice(i,1);continue}
      if(b.fly){b.z+=dt*2.6;b.x+=b.fx*dt;b.y+=b.fy*dt;b.al+=dt;if(b.al>2.2)this.a.splice(i,1);continue}
      const scare=b.b=='beach'?1.1:b.b=='slow'?0:sp>3.6?2.1:sp>2.2?1.15:.55;
      if(d<scare&&Mode.is('walk')){b.warn=(b.warn||0)+dt*(sp>3.6?3:1.1);if(b.warn>.55){if(b.b=='jump'&&(b.j=(b.j||0)+1)<4){b.warn=0;const a=Math.atan2(b.y-P.y,b.x-P.x)+rand(-.5,.5);b.tx=b.x+Math.cos(a)*2.4;b.ty=b.y+Math.sin(a)*2;b.jt=.5;Snd.fx('hop',.5)}else if(b.b=='beach'){b.hide=2.5;b.warn=0}else{b.fly=1;b.al=0;const a=Math.atan2(b.y-P.y,b.x-P.x);b.fx=Math.cos(a)*2.4;b.fy=Math.sin(a)*1.6;Snd.fx('flut',.5)}}}else b.warn=Math.max(0,(b.warn||0)-dt);
      if(b.jt>0){b.jt-=dt;const k=1-Math.max(0,b.jt)/.5;if(free(b.tx,b.ty,.15)){b.x+=(b.tx-b.x)*dt*7;b.y+=(b.ty-b.y)*dt*7}b.z=Math.sin(k*Math.PI)*.9;continue}
      if(b.b=='fly'||b.b=='hover'||b.b=='glow'){const k=b.b=='hover'?1.7:b.b=='glow'?.55:.9,w=b.b=='hover'?2.4:1.5;const nx=b.hx+Math.sin(b.t*k+b.ph)*w*.8+Math.sin(b.t*k*2.3)*.25,ny=b.hy+Math.cos(b.t*k*.8+b.ph)*w*.5;b.face=nx>b.x;b.x+=(nx-b.x)*dt*3;b.y+=(ny-b.y)*dt*3;b.zz=b.z+Math.sin(b.t*k*3.1)*.18}
      else if(b.b=='slow'||b.b=='beach'){if(b.hide>0){b.hide-=dt;continue}const s=b.b=='beach'?.35:.13;const nx=b.x+Math.cos(b.ph)*s*dt,ny=b.y+Math.sin(b.ph)*s*dt;if(free(nx,ny,.15)&&hyp(nx-b.hx,ny-b.hy)<2.4){b.x=nx;b.y=ny}else b.ph+=2;if(Math.random()<dt*.3)b.ph+=rand(-1.4,1.4);b.face=Math.cos(b.ph)>0}}},
  draw(){for(const b of this.a){const f=fr('c_'+b.id),w=b.b=='fly'||b.fly;let sx=w&&b.b!='tree'?.35+.65*Math.abs(Math.sin(T*(b.id=='bee'?40:11)+b.ph)):1;const z=(b.zz!=null?b.zz:b.z)+(b.b=='tree'?0:.05),h={tree:.42,fly:.5,hover:.46,glow:.3,jump:.38,slow:.38,beach:.44}[b.b]*(b.id=='bee'||b.id=='lady'?.72:1);const a=b.fly?1-smooth(1,2.2,b.al):Math.min(1,b.t*2);
      if(b.b=='glow'){const g=.5+.5*Math.sin(b.t*2.1+b.ph);GL.part({f:FR.dot,x:b.x,y:b.y,z,h:.75,ay:.5,tint:[.85,1,.35],a:.55*g*a,lit:1});GL.part({f:FR.dot,x:b.x,y:b.y,z,h:.2,ay:.5,tint:[1,1,.7],a:g*a,lit:1});GL.light({x:b.x,y:b.y,z,r:1.1,c:[.5,.7,.15],k:g*.8*a})}
      else GL.item({f,x:b.x,y:b.y,z,h:b.hide>0?h*.6:h,sx,flip:!b.face&&b.b!='fly'?false:!!b.face,a,by:b.b=='tree'&&b.on?b.on.y+.02:b.y,ax:.5});if(z>.3&&b.b!='tree')GL.blob(b.x,b.y,.13,.07,.4)}},
  near(r=1.75){let m=null,d=r;for(const b of this.a){if(b.fly)continue;const q=hyp(b.x-P.x,(b.y-P.y));if(q<d){d=q;m=b}}return m}};
/* ---------- 魚 ---------- */
/* 島主那邊算魚往哪裡游，客人照著畫，所以大家看到的是同一群魚。own：誰正在釣牠（0 沒有人，1 是島主，2 以後是客人） */
const Fishes={a:[],t:0,k:0,zone(x,y){return Map2.water(x,y)>.3&&Map2.land(x,y)>-.2?(hyp(x-18.5,y-23)<6?'pond':hyp(x-56,y-12)<3.4?null:'river'):Map2.land(x,y)<-.75&&Map2.land(x,y)>-3.2?'sea':null},
  list(z){return Object.keys(FISH).filter(i=>{const f=FISH[i];return f.w.includes(z)&&f.m.includes(Clock.m)&&inHours(f.t,Clock.h)})},
  /* 在外面的人 */
  who(){const L=GL.V.ind?[]:[P];if(Party.role=='host')for(const a of Party.g.values())if(!a.pl&&!a.zz)L.push(a);return L},
  spawn(o=P){for(let i=0;i<50;i++){const a=rand(0,TAU),r=rand(4,17),x=o.x+Math.cos(a)*r,y=o.y+Math.sin(a)*r;const z=this.zone(x,y);if(!z||onDeck(x,y,.5))continue;if(z=='sea'&&Map2.land(x,y)<-2.6&&Math.random()<.6)continue;const L=this.list(z);if(!L.length)return;const s=L.reduce((a,i)=>a+FISH[i].r,0);let v=Math.random()*s,id=L[0];for(const q of L){v-=FISH[q].r;if(v<=0){id=q;break}}if(Math.random()<.045)id=pick(Object.keys(TRASH));
      this.a.push({k:this.k=this.k%9e5+1,id,z,x,y,a:rand(0,TAU),s:FISH[id]?FISH[id].s:2,t:0,al:0,life:rand(40,90),own:0});return}},
  step(dt){if(Party.away){Pals.fish(dt);return}const W=this.who();if(!W.length)return;this.t-=dt;if(this.t<=0){this.t=1.1/W.length;if(this.a.length<8+W.length*4)this.spawn(pick(W))}
    for(let i=this.a.length-1;i>=0;i--){const f=this.a[i];f.t+=dt;f.life-=dt;f.al=Math.min(1,f.al+dt);if(f==Rod.fish)continue;if(f.own>1){Pals.led(f,dt);continue}if(f.big&&Big.swim(f,dt))continue;let d=99,o=P;for(const w of W){const q=hyp(f.x-w.x,f.y-w.y);if(q<d){d=q;o=w}}if(d>24||f.life<0){f.al-=dt*2.4;if(f.al<=0||d>24)this.a.splice(i,1);continue}
      if(d<1.3&&(o===P?(P.real||0)>3.6&&Mode.is('walk'):hyp(o.vx,o.vy)>3.9)){f.flee=.9;f.a=Math.atan2(f.y-o.y,f.x-o.x)}const sp=f.flee>0?2.6:.32+.2*Math.sin(f.t*.8);f.flee-=dt;const nx=f.x+Math.cos(f.a)*sp*dt,ny=f.y+Math.sin(f.a)*sp*dt;if(this.zone(nx+Math.cos(f.a)*.4,ny+Math.sin(f.a)*.4)==f.z&&!onDeck(nx,ny,.35)){f.x=nx;f.y=ny}else f.a+=dt*3.4;f.a+=Math.sin(f.t*.7+f.s)*dt*.5}},
  draw(){for(const f of this.a){const w=f.big?2.9:.42+f.s*.2;GL.flat({f:FR.shade,x:f.x,y:f.y,z:-.02,h:w*.5,rot:-f.a+Math.PI+Math.sin(T*(f.flee>0?14:5)+f.s)*.1,ax:.5,ay:.5,tint:[.05,.14,.24],a:.42*Math.max(0,f.al)})}},
  near(){let m=null,d=3.6;for(const f of this.a){if(f.al<.5||f.gone||f.own&&f.own!=Party.i+1)continue;const q=hyp(f.x-P.x,f.y-P.y)-(f.big?2.4:0);if(q<d){d=q;m=f}}return m}};
/* ---------- 釣魚 ---------- */
/* 魚有多長：太小和太大的都少見 */
const cmOf=id=>{const c=(IT[id]||{}).cm;if(!c)return 0;const v=c[0]+(c[1]-c[0])*(Math.random()+Math.random()+Math.random())/3;return v<100?+v.toFixed(1):Math.round(v)};
/* 釣竿和線：自己的、朋友的都用這個畫。p 是人，r 是 {st,b,bite} */
function drawRod(p,r){const b=r.b,pull=r.st==6,fl=p.dir=='s'?(p.flip?1:-1):(b.x>=p.x?1:-1),dk=p.pose?0:onDeck(p.x,p.y)?.17:0,hx=p.x+fl*.35,front=p.dir!='b';const up=r.st==5?1.1:pull?.62+.10*Math.sin(T*19)+(r.v||0)*.3:r.st==3&&r.bite>0?.75:.38+(r.st==1?Math.max(0,.5-b.t)*1.4:0);const L=1.75,tx=hx+fl*Math.cos(up)*L*.85,tz=1.0+Math.sin(up)*L+dk;
  const by=p.y+(front?.03:-.03);const seg=(x0,y0,z0,x1,y1,z1,w,c)=>{const A=GL.project(x0,y0,z0),B=GL.project(x1,y1,z1),U=GL.V.U*A.k,dx=(B.x-A.x)/U,dy=-(B.y-A.y)/U,l=hyp(dx,dy);GL.part({f:{l:FR.disc.l,u0:(FR.disc.u0+FR.disc.u1)/2-.002,u1:(FR.disc.u0+FR.disc.u1)/2+.002,v0:(FR.disc.v0+FR.disc.v1)/2-.002,v1:(FR.disc.v0+FR.disc.v1)/2+.002,w:w,h:l,ax:.5,ay:0,H:l},x:x0,y:y0,z:z0,h:l,ax:.5,ay:0,rot:Math.atan2(-dx,dy),tint:c})};
  if(pull){let qx=hx,qz=.85+dk;for(let i=1;i<=6;i++){const k=i/6,x=lerp(hx,tx,k),z=lerp(.85+dk,tz,k)+Math.sin(k*Math.PI)*.34;seg(qx,by,qz,x,by,z,.06-.02*k,[.62,.45,.25]);qx=x;qz=z}}else seg(hx,by,.85+dk,tx,by,tz,.055,[.62,.45,.25]);
  const sag=pull||r.st==3&&r.bite>0?0:.35;let px=tx,py=by,pz=tz;for(let i=1;i<=8;i++){const k=i/8,x=lerp(tx,b.x,k),y=lerp(by,b.y,k),z=lerp(tz,Math.max(b.z,0)+(pull?0:.12),k)-Math.sin(k*Math.PI)*sag;seg(px,py,pz,x,y,z,.018,[1,1,1]);px=x;py=y;pz=z}
  if(r.st<5){const z=b.z+Math.sin(T*3)*.02;if(z>-.2)GL.item({f:FR.bob||FR.disc,x:b.x,y:b.y,z:z-.1,h:.42,ay:.12,ax:.5})}}
const Rod={st:0,fish:null,
  start(f){Mode.set('fish');this.fish=null;this.tgt=f;f.own=Party.i+1;P.stop();P.lookAt(f);const d=hyp(f.x-P.x,f.y-P.y),k=Math.max(.2,(d-.55)/d);let bx=P.x+(f.x-P.x)*k,by=P.y+(f.y-P.y)*k;if(dry(bx,by)){bx=f.x;by=f.y}this.b={x:P.x,y:P.y,z:1.6,x1:bx,y1:by,t:0};this.st=1;this.tt=0;this.nib=0;this.bite=0;Snd.fx('cast');Cam.zoom=1.22;P.sq=.12;UI.act({icon:'i_rod',label:'等一下'});Pals.rod(1,[+bx.toFixed(2),+by.toFixed(2)],f)},
  tap(){if(this.st==2||this.st==3){if(this.bite>0)this.catch();else{this.end(this.st==3?'太早拉了，牠嚇跑了':null);if(this.fishy){this.fishy.flee=1.4;this.fishy.a=rand(0,6)}}}},
  catch(){const f=this.fish;if(!f)return;this.bite=0;Snd.fx('splash');Fx.splash(this.b.x,this.b.y,16,1.4);navigator.vibrate&&navigator.vibrate(60);if(f.big){Haul.hook(f);return}const cm=cmOf(f.id);this.st=5;Fishes.a.splice(Fishes.a.indexOf(f),1);this.tt=0;Cam.zoom=1.45;Pals.rod(4);Pals.let(f,1);setTimeout(()=>{this.st=0;this.fish=null;Get.show(f.id,{cm})},560)},
  end(msg){const f=this.st&&(this.fish||this.tgt);this.st=0;this.fish=null;this.bite=0;if(f){f.own=0;Pals.let(f,0)}Pals.rod(0);Mode.set('walk');Cam.zoom=1;if(msg)UI.toast(msg,'i_rod')},
  step(dt){const b=this.b;this.tt+=dt;if(this.st==1){b.t+=dt*1.9;const k=Math.min(1,b.t);b.x=lerp(P.x,b.x1,k);b.y=lerp(P.y,b.y1,k);b.z=1.6*(1-k)+Math.sin(k*Math.PI)*1.5;if(k>=1){b.z=0;this.st=2;this.tt=0;Snd.fx('plop');Fx.splash(b.x,b.y,6,.6);UI.act({icon:'i_rod',label:'等一下'})}}
    else if(this.st==2){const f=this.tgt;if(!Fishes.a.includes(f)||f.gone){this.end('魚走掉了');return}this.fishy=f;const d=hyp(b.x-f.x,b.y-f.y);if(this.tt>.7){this.fish=f;const a=Math.atan2(b.y-f.y,b.x-f.x);let q=a-f.a;q=Math.atan2(Math.sin(q),Math.cos(q));f.a+=q*Math.min(1,dt*4);if(d>(f.big?1.1:.34)){f.x+=Math.cos(f.a)*.85*dt;f.y+=Math.sin(f.a)*.85*dt}else{this.st=3;this.nib=f.big?2:1+Math.floor(Math.random()*4);this.nt=rand(.5,1.3);this.bite=0}}if(this.tt>9)this.end('好像沒有魚理你')}
    else if(this.st==3){this.nt-=dt;const f=this.fish;if(this.bite>0){this.bite-=dt;b.z=-.22;f.x+=Math.sin(T*30)*.004;if(Math.random()<dt*14)Fx.ring(b.x,b.y,.7,.7);if(this.bite<=0){f.flee=1.5;f.a=rand(0,6);this.end('啊，跑掉了。差一點點')}}
      else if(this.nt<=0){if(this.nib-->0){this.nt=rand(.45,1.25);b.dip=.16;Snd.fx('nib');Fx.ring(b.x,b.y,.45,.6);navigator.vibrate&&navigator.vibrate(12);Pals.rod(2)}else{const r=(FISH[f.id]||{}).rare;this.bite=f.big?1.1:r?.62:.85;Snd.fx('bite');P.emote('bang',.8);navigator.vibrate&&navigator.vibrate([40,30,60]);UI.act({icon:'i_rod',label:'拉！',hot:1});Pals.rod(3)}}b.dip=Math.max(0,(b.dip||0)-dt*1.1);if(this.bite<=0)b.z=-(b.dip||0)}},
  draw(){if(this.st)drawRod(P,this)}};
/* ---------- 網子 ---------- */
const Net={t:0,swing(b){P.stop();P.lookAt(b);Mode.set('net');this.t=.42;this.b=b;this.hit=false;Snd.fx('swish')},step(dt){if(this.t<=0)return;const was=this.t;this.t-=dt;if(was>.2&&this.t<=.2){const b=this.b,d=hyp(b.x-P.x,b.y-P.y);if(Bugs.a.includes(b)&&!b.fly&&d<2.25){this.hit=true;Bugs.a.splice(Bugs.a.indexOf(b),1);Snd.fx('catch');setTimeout(()=>Get.show(b.id),260)}else if(!b.fly&&Bugs.a.includes(b)){b.warn=1}}if(this.t<=0&&!this.hit){Mode.set('walk');UI.toast('揮空了','i_net');P.emote('sweat',1.2)}},
  draw(){if(this.t<=0)return;const k=1-this.t/.42,fl=P.dir=='s'?(P.flip?1:-1):(this.b.x>=P.x?1:-1);GL.part({f:fr('i_net'),x:P.x+fl*.3,y:P.y+.05,z:.75,h:1.7,ax:.96,ay:.03,flip:fl>0,rot:fl*(lerp(.9,-1.35,smooth(.12,.72,k)))})}};
/* ---------- 得到東西：舉起來給大家看 ---------- */
const HOLD={1:.62,2:.8,3:1,4:1.25,5:1.5},holdH=(I,cm)=>(I.k=='fish'?HOLD[I.s||2]:I.k=='big'?fr(I.f).H:.8)*(cm&&I.cm&&I.k=='fish'?.84+.36*(cm-I.cm[0])/(I.cm[1]-I.cm[0]):1);
const cmTxt=v=>v>=100?`${Math.round(v)} 公分`:`${(+v).toFixed(1)} 公分`;
const Get={show(id,o={}){const I=IT[id],k=I.k;Mode.set('get');P.stop();P.dir='f';P.pose='y';P.held=I.f;P.heldH=holdH(I,o.cm);P.jump(.6);Cam.zoom=1.4;Snd.fx(I.rare?'fan':'get');Fx.spark(P.x,P.y,2.6,10);Pals.rod(5,[id,o.cm||0]);
    const m=Me(),isNew=!m.dex[id];let rec=0;if(k=='fish'||k=='bug'||k=='shell'||k=='old'){const d=m.dex[id]=m.dex[id]||{n:0,t:Date.now()};d.n++;if(o.cm){rec=d.cm&&o.cm>d.cm?1:0;d.cm=Math.max(d.cm||0,o.cm)}}
    if(k=='fish')m.tot.fish++,Tasks.hit('fish');if(k=='bug')m.tot.bug++,Tasks.hit('bug');if(k=='old')Tasks.hit('dig');
    UI.caught(id,isNew,()=>{P.held=null;P.pose=null;Cam.zoom=1;if(I.safe){Fx.splash(P.x+.6,P.y+.5,4,.4);m.flags.salmon=1}else if(!o.noBag){if(!Bag.add(id)){if(Party.away)UI.toast('背包滿了，先請牠回去','i_bag');else{Drops.add(id,P.x+.6,P.y+.2,{keep:1});UI.toast('背包滿了，先放在地上','i_bag')}}}Mode.set('walk');UI.hud();Save.soon();o.then&&o.then()},{cm:o.cm,rec})}};
/* ---------- 現在在做什麼 ---------- */
const Mode={m:'title',set(m){this.m=m;document.body.dataset.m=m;if(m!='walk'){P.vx=P.vy=0;Joy.end()}},is:m=>Mode.m==m};
/* ---------- 找出眼前能做的事 ---------- */
let FL=[];
const Act={cur:null,find(){if(!Mode.is('walk'))return null;if(GL.V.ind)return Room.act();if(Party.away)return Party.find();const L=[];const ad=(d,pri,o)=>L.push(Object.assign({s:d-pri},o));if(Party.role)Party.near(ad);
    for(const r of Res.on){if(r.hidden)continue;const d=hyp(r.x-P.x,r.y-P.y);if(d<(r.ghost?2.7:1.75))ad(d,2.4,{icon:'talk',label:r.R.n,o:r,z:r.H+.35,go:()=>Talk.start(r)})}
    for(const d of Drops.a){const q=hyp(d.x-P.x,d.y-P.y);if(q<1.15&&d.z<.2)ad(q,1.5,{icon:IT[d.id].f,label:d.id=='weed'?'拔草':'撿起來',o:d,z:.75,go:()=>pickDrop(d)})}
    const b=Bugs.near();if(b)ad(hyp(b.x-P.x,b.y-P.y),2.1,{icon:'i_net',label:'捕蟲',o:b,z:(b.z||0)+.55,go:()=>Net.swing(b)});
    const f=Fishes.near();if(f&&!P.path)ad(hyp(f.x-P.x,f.y-P.y)*.5,f.big?3:.9,{icon:'i_rod',label:f.big?'大影子':'釣魚',o:f,z:.2,go:()=>Rod.start(f)});
    for(const s of Day.digs||[]){const q=hyp(s.x-P.x,s.y-P.y);if(q<1.1)ad(q,1.8,{icon:'i_shovel',label:'挖挖看',o:s,z:.4,go:()=>dig(s)})}
    for(const h of HOUSES)if(h.door){const q=hyp(h.x+h.door[0]-P.x,h.y+h.door[1]-P.y);if(q<1.15)ad(q,.8,{icon:'i_key',label:h.id=='home'?'回家':h.id=='shop'?'柑仔店':h.id=='museum'?'生態館':h.id=='light'?'燈塔':'敲門',o:h.at||(h.at={x:h.x+h.door[0],y:h.y+.05}),z:1.9,go:()=>enter(h)})}
      else if(h.id=='stand'){const q=hyp(h.x-P.x,h.y+.7-P.y);if(q<1.8)ad(q,.6,{icon:'c_danbing',label:'買早餐',o:h,z:2.2,go:()=>Shop.food()})}
    for(const o of Grid.near(P.x,P.y).concat(Grid.near(P.x,P.y-1),Grid.near(P.x+1,P.y),Grid.near(P.x-1,P.y))){const q=hyp(o.x-P.x,o.y-P.y);if(o.k=='tree'&&q<o.r+1.0)ad(q,Tree.fruit(o)?1.1:.2,{icon:Tree.fruit(o)?'c_'+TREES[o.t].fruit:'i_leaf',label:Tree.fruit(o)?'搖水果':'搖一搖',o,z:1.7,go:()=>{P.lookAt(o);Tree.shake(o)}});
      else if(o.k=='rock'&&q<o.r+.95)ad(q,.5,{icon:'i_shovel',label:'敲石頭',o,z:o.H+.15,go:()=>hitRock(o)});
      else if(o.k=='board'&&q<1.6)ad(q,.8,{icon:'i_book',label:'公告欄',o,z:2,go:()=>UI.board()});
      else if(o.k=='mailbox'&&q<1.3)ad(q,1.2,{icon:'i_letter',label:'看信箱',o,z:1.6,go:()=>Mail.open()});
      else if((o.k=='bench'||o.sit)&&q<1.35)ad(q,.4,{icon:'n_rattan',label:'坐一下',o,z:1.3,go:()=>sit(o)});
      else if(o.k=='furn'&&q<1.5)ad(q,.2,{icon:o.f,label:furnLabel(o),o,z:o.H+.1,go:()=>useFurn(o)});
      else if(o.k=='banyan'&&q<2.3)ad(q,-.4,{icon:'i_leaf',label:'大榕樹',o:Object.assign(o.at||(o.at={}),{x:P.x,y:P.y}),z:2.6,go:()=>banyan()});
      else if(o.k=='port'&&q<1.7)ad(q,.8,{icon:'h_boat',label:'港口',o,z:2.75,go:()=>Party.sheet()});
      else if(o.k=='well'&&q<1.6)ad(q,.2,{icon:'i_coin',label:'許願',o,z:2.1,go:()=>wish(o)})}
    Garden.act(ad);for(const o of FL){if(o.cutd)continue;const q=hyp(o.x-P.x,o.y-P.y);if(q<.95)ad(q,-.35,{icon:'m_bouquet',label:'摘花',o,z:o.H+.1,go:()=>{P.lookAt(o);P.sq=.18;o.cutd=1;S.day.picked['p'+o.id]=1;Snd.fx('pluck');Fx.leaves(o.x,o.y,.6,4);Bag.add('bouquet');UI.got('bouquet',1);Save.soon()}})}
    if(!L.length)return null;L.sort((a,b)=>a.s-b.s);return L[0]},
  step(){const a=this.find();if((a&&a.o)!==(this.cur&&this.cur.o)||(a&&a.label)!==(this.cur&&this.cur.label)){this.cur=a;UI.act(a)}else if(a)this.cur=a},
  go(){if(Mode.is('fish')){Rod.tap();return}if(Mode.is('sit')){stand();return}if(!Mode.is('walk')||!this.cur)return;P.stop();Snd.fx('tick');this.cur.go()},
  draw(){const a=this.cur;if(!a||!Mode.is('walk')||!a.o||P.path)return;GL.part({f:fr('i_leaf'),x:a.o.x,y:a.o.y+.02,z:a.z+.1+Math.abs(Math.sin(T*3.4))*.13,h:.30,rot:-2.3,ay:.5,ax:.5,lit:.7})}};
function pickDrop(d){const I=IT[d.id];if(d.coin){Drops.del(d);coin(d.coin);UI.toast(`撿到 ${d.coin} 貝幣`,'i_coin');return}
  if(d.tag=='bt'){S.day.picked.bt=1;Drops.del(d);Bottle.open();return}
  if(I.k=='furn'){P.lookAt(d);Drops.del(d);S.store[d.id]=(S.store[d.id]||0)+1;Snd.fx('get');UI.toast(`撿到「${I.n}」，放進收納櫃了`,I.f,2800);Save.soon();return}
  if(!Bag.room(d.id)){UI.toast('背包滿了','i_bag');Snd.fx('no');return}P.lookAt(d);P.sq=.2;Drops.del(d);if(d.tag)S.day.picked[d.tag]=1;Snd.fx(d.id=='weed'?'pluck':'pop');
  if(d.lost){const r=Res.by[d.lost];Bag.add(d.id);UI.toast(`找到了，拿去還給${r.R.n}`,I.f);S.day.q[d.lost]&&(S.day.q[d.lost].got=1);Save.soon();return}
  if(I.k=='shell'){const n=!S.dex[d.id];const e=S.dex[d.id]=S.dex[d.id]||{n:0,t:Date.now()};e.n++;S.tot.shell++;Tasks.hit('shell');if(n){Get.show2(d.id);Bag.add(d.id);return}}if(I.k=='fruit'){S.tot.fruit++;Tasks.hit('fruit')}if(d.id=='weed')Tasks.hit('weed');if(d.id=='wood'&&!S.flags.make){S.flags.make=1;setTimeout(()=>UI.toast('木頭可以做東西：打開背包，選「動手做」','i_wood',4200),900)}
  Bag.add(d.id);UI.got(d.id,1);Save.soon()}
Get.show2=id=>{const I=IT[id];UI.toast(`第一次撿到${I.n}，已記進圖鑑`,I.f,2600);Snd.fx('get');Fx.spark(P.x,P.y,1.7,7)};
function dig(s){P.lookAt(s);Mode.set('busy');P.sq=.2;Snd.fx('dig');Fx.puff(s.x,s.y,7,[.62,.46,.32]);setTimeout(()=>{Snd.fx('dig');P.sq=.2;Fx.puff(s.x,s.y,9,[.62,.46,.32])},300);setTimeout(()=>{S.day.picked[s.tag]=1;Day.digs.splice(Day.digs.indexOf(s),1);Get.show(s.id)},720)}
function hitRock(o){P.lookAt(o);P.sq=.18;o.shk=.25;Snd.fx('knock');const k=S.day.picked[o.id]||0;Fx.puff(o.x,o.y+.1,4,[.8,.78,.74]);navigator.vibrate&&navigator.vibrate(20);if(k>=4){UI.toast('今天敲夠了，讓它休息吧');return}S.day.picked[o.id]=k+1;const a=rand(-.6,.6);if(Math.random()<.45)Drops.add('coin',o.x,o.y+.5,{z:.8,vx:a*2,vy:.8,h:.42,coin:pick([20,30,40,60])});else Drops.add('stone',o.x,o.y+.5,{z:.7,vx:a*2,vy:.8,h:.42});if(k==3)Tasks.hit('rock');Save.soon()}
function sit(o){const k=Party.chair(o,P.x>o.x?1:-1);if(!k){UI.toast('有人坐了。旁邊站一下也不錯','n_rattan');return}Mode.set('sit');P.stop();P.sx0=P.x;P.sy0=P.y;P.x=o.x+(o.bw>1.4?.3*k:0);P.y=o.y+.02;P.dir='f';P.lift=.34;P.sit=1;Tasks.hit('sit');Snd.fx('soft');UI.act({icon:'n_rattan',label:'站起來'});Cam.zoom=.92;UI.rest(true)}
function stand(){P.lift=0;P.sit=0;P.x=P.sx0;P.y=P.sy0;Cam.zoom=1;Mode.set('walk');UI.rest(false)}
function wish(o){if(S.money<10){UI.toast('身上沒有零錢','i_coin');return}coin(-10);Snd.fx('plop');Fx.splash(o.x,o.y-.1,6,.7);const W=['希望明天也很慢。','井底傳來「咚」的一聲，好像聽到了。','許了一個願。不能說出來。','水面晃了一下，像在點頭。','丟得很準。願望應該有掛到號。'];UI.toast(pick(W),'i_coin',2600)}
function banyan(){const F={xmas:'大榕樹掛滿了燈泡，最上面那顆星星歪歪的。據說是阿鱗挖洞挖到樹頂，順手放上去的。',newyear:'大榕樹下有人用粉筆寫了「去年辛苦了」。',lunar:'大榕樹綁上了紅布條。風一吹，像在跟大家拱手拜年。',lantern:'樹枝上掛著一盞盞燈籠，每一盞後面都有一個謎語。',moon:'樹下留了一地的柚子皮。',_:'氣根垂下來，像一個很老很老的簾子。大家說，它比這座島還老。'};UI.note(F[festival()]||F._)}
/* ---------- 家具：室內外共用 ---------- */
function outAdd(q){const I=IT[q.id],o=put({k:'furn',id:q.id,f:I.f,x:q.x,y:q.y,H:I.h,bw:I.w*.86,bd:I.d*.7,sh:1,flip:q.flip,sit:I.sit,q});return o}
function useFurn(o){const I=IT[o.id];if(HOB.includes(o.id)){Cook.open();return}if(Feast.can(o)){Feast.open(o);return}o.shk=.25;Snd.fx('soft');if(I.co){UI.note(`【${BIG[I.co].n}】${o.q&&o.q.t||'兩個人一起拉上來的。'}`);return}if(I.look){UI.menu('look');return}if(I.on&&Furn[I.on]){Furn[I.on](o,I);return}if(I.sit){sit(o);return}UI.note(I.say)}
const Furn={tv(o,I){o.q.off=!o.q.off;Snd.fx('tick');UI.note(o.q.off?'關掉了。安靜得剛剛好。':I.say)},record(o,I){Snd.next();UI.note(I.say)},piano(o,I){Snd.riff('piano');UI.note(I.say)},guitar(o,I){Snd.riff('guitar');UI.note(I.say)},
  gacha(o){if(S.money<100){UI.note('投幣孔寫著「一次 100 貝幣」。身上不夠。');return}UI.ask('投 100 貝幣，轉一次？',['轉！','下次吧'],c=>{if(c)return;coin(-100);Snd.fx('gacha');setTimeout(()=>{const L=Object.keys(SHELLS).concat(Object.keys(FOOD),Object.keys(FRUIT),['ammo','shard']),g=Math.random()<.08?pick(Object.keys(FURN).filter(i=>!FURN[i].fest)):pick(L);if(IT[g].k=='furn')S.store[g]=(S.store[g]||0)+1;else Bag.add(g);UI.toast(IT[g].k=='furn'?`大獎！「${IT[g].n}」送到收納櫃了`:`扭到了${IT[g].n}`,IT[g].f,3000);Snd.fx(IT[g].k=='furn'?'fan':'get')},900)})}};
/* ---------- 存檔 ---------- */
const Save={t:0,dirty:false,db:null,soon(){this.dirty=true},pack(){if(!GL.V.ind){S.px=+P.x.toFixed(2);S.py=+P.y.toFixed(2)}S.ground=Drops.a.filter(d=>!d.tag).slice(-60).map(d=>[d.id,+d.x.toFixed(2),+d.y.toFixed(2),d.coin||0]);S.t=Date.now();return JSON.stringify(S)},
  /* 作客的時候只存自己那一份：島上的東西不動，帶在身上的才會變 */
  own(){const m=Party.bk&&Party.bk.S;if(!m||m.flags.intro!=2)return;this.dirty=false;if(this.other()){this.stale=1;return}m.look=S.look;m.hue=S.hue;m.t=Date.now();try{localStorage.setItem(KEY,JSON.stringify(m));localStorage.setItem(KEY+'.t',this.mt=m.t)}catch(e){}},
  now(){if(Party.role=='guest'){if(Party.away)this.own();return}if(!S||Mode.is('title')||S.flags.intro!=2)return;this.dirty=false;if(this.other()){this.stale=1;return}const j=this.pack();try{localStorage.setItem(KEY,j);localStorage.setItem(KEY+'.t',this.mt=S.t)}catch(e){}if(this.doc&&Date.now()-(this.last||0)>20000){this.last=Date.now();this.doc.set({j,t:S.t}).catch(e=>{if(e&&e.code=='invalid_argument')this.doc=null})}},
  step(dt){this.t+=dt;if(this.t>5&&this.dirty){this.t=0;this.now()}},
  /* 同一個瀏覽器開了兩個分頁：另一頁存了比較新的，就換成那一份，不要蓋掉它 */
  other(){try{return+(localStorage.getItem(KEY+'.t')||0)>(this.mt||0)}catch(e){return false}},
  load(){let s=null;try{s=JSON.parse(localStorage.getItem(KEY)||'null');this.mt=+(localStorage.getItem(KEY+'.t')||0)}catch(e){}return s&&s.v?fix(s):null},
  /* 先讀到雲端那一份，才准往雲端寫，免得舊的蓋掉新的 */
  async cloud(){try{if(!window.claude||!claude.use)return null;const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!user)return null;const id=await user.id();if(!id)return null;const doc=db.collection('data/users/'+id).doc('save');const s=await doc.get();if(s.metadata&&s.metadata.fromCache&&!s.exists)return null;this.doc=doc;if(s.exists){const d=s.data();if(d&&d.j){const o=JSON.parse(d.j);if(o&&o.v)return fix(o)}}}catch(e){}return null}};
function fix(s){const f=fresh();for(const k in f)if(s[k]===undefined)s[k]=f[k];for(const k in f.opt)if(s.opt[k]===undefined)s.opt[k]=f.opt[k];for(const k in f.tot)if(s.tot[k]===undefined)s.tot[k]=0;return s}
