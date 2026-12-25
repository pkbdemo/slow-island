'use strict';
/* 開機、操作、主迴圈、封面和開場。 */
const LD={n:0,all:1,hit(){this.n++;const g=$('go');if(g&&g.disabled)g.style.setProperty('--p',Math.min(100,Math.round(this.n/this.all*100))+'%')}};
const imgOf=s=>new Promise((y,n)=>{const i=new Image();i.onload=()=>{LD.hit();y(i)};i.onerror=()=>n(new Error(s));i.src=s+VQ});
const TILES=['grass','sand','path','stone','soil','plank','terrazzo','tile','tatami','wallcream','wallwood','wallflower','wallblue'];
/* ---------- 搖桿、點地、鍵盤 ---------- */
const Joy={id:null,x:0,y:0,dx:0,dy:0,on:false,end(){this.id=null;this.on=false;this.dx=this.dy=0;$('joy').hidden=true},
  show(){const j=$('joy');j.hidden=false;j.style.left=this.x+'px';j.style.top=this.y+'px'},knob(){const d=hyp(this.dx,this.dy),m=Math.min(d,46)/(d||1);$('joy').firstElementChild.style.transform=`translate(${this.dx*m}px,${this.dy*m}px)`}};
const Keys={};
function input(dt){let x=0,y=0,run=false;if(Keys.arrowleft||Keys.a)x--;if(Keys.arrowright||Keys.d)x++;if(Keys.arrowup||Keys.w)y--;if(Keys.arrowdown||Keys.s)y++;run=!!Keys.shift;
  if(Joy.on){const d=hyp(Joy.dx,Joy.dy);if(d>9){x=Joy.dx/d;y=Joy.dy/d;const k=clamp((d-9)/34,.28,1);x*=k;y*=k;run=d>62}}
  const l=hyp(x,y);if(l>.05){P.path=null;P.then=null;const s=(run?4.9:3.15)*Math.min(1,l)*(P.pep>0?1.12:1);P.vx=x/l*s;P.vy=y/l*s*.96;S.flags.moved=1}
  else if(P.path){P.spd=P.far>9?4.9:3.3;P.follow(dt)}else P.vx=P.vy=0}
function tapWorld(px,py){if(!Mode.is('walk'))return;const V=GL.V;
  // 先看有沒有點到居民、蟲、魚、東西
  const hit=(x,y,h,w)=>{const p=GL.project(x,y,0),U=V.U*p.k;return px>p.x-w*U&&px<p.x+w*U&&py>p.y-h*U-10&&py<p.y+14};let best=null;const cand=(o,x,y,h,w,r)=>{if(hit(x,y,h,w)&&(!best||y>best.y))best={o,x,y,r}};
  if(V.ind){const g=GL.unproject(px,py);P.path=null;let goal=null;for(const o of Room.items)if((o.k=='furn'||o.k=='case')&&hit(o.x,o.y,o.H||1,(o.bw||.8)/2))goal=o;if(Room.guideR&&hit(Room.guideR.x,Room.guideR.y,2,.5))goal={x:Room.guideR.x,y:Room.guideR.y,bw:.4};const tx=goal?goal.x:g.x,ty=goal?goal.y+.55:g.y;const[x,y]=Room.collide(tx,ty,.27);P.path=[[x,y]];P.then=goal?()=>{Act.step();Act.go()}:g.y>Room.d-.35&&Math.abs(g.x-Room.w/2)<1?()=>{Act.step();Act.go()}:null;P.far=0;return}
  for(const r of Res.on)if(!r.hidden)cand({t:'res',r},r.x,r.y,r.H,.55,1.2);for(const a of Party.g.values())if(!a.pl)cand({t:'x'},a.x,a.y,2.2,.5,1.2);for(const b of Bugs.a)if(!b.fly)cand({t:'bug',b},b.x,b.y,(b.zz||b.z)+.6,.45,1.35);for(const d of Drops.a)cand({t:'x'},d.x,d.y,.7,.4,.55);for(const o of Obj){if(o.k=='tree')cand({t:'x'},o.x,o.y,o.H,.7,o.r+.6);else if(['rock','board','mailbox','well','bench','furn','port'].includes(o.k))cand({t:'x'},o.x,o.y,o.H,(o.bw||1)/2+.1,(o.r||.4)+.65);else if(o.k=='house'&&hit(o.x,o.y,o.H*.8,o.bw/2)&&!best)best={o:{t:'x'},x:o.x+(o.h.door?o.h.door[0]:0),y:o.y+.6,r:.25,door:1}}
  for(const f of Fishes.a)if(f.al>.4&&hit(f.x,f.y,.3,.7)){best={o:{t:'fish',f},x:f.x,y:f.y,r:2.6};break}
  const g=GL.unproject(px,py);let tx=g.x,ty=g.y,r=0;if(best){tx=best.x;ty=best.y;r=best.r;const d=hyp(tx-P.x,ty-P.y);if(d>r&&!best.door){tx=best.x+(P.x-best.x)/d*r;ty=best.y+(P.y-best.y)/d*r;if(best.y<P.y||best.o.t=='x'){const dx=best.x,dy=best.y+r;if(free(dx,dy,.3)&&best.o.t!='fish'){tx=dx;ty=dy}}}}
  const act=best?()=>{Act.step();if(Act.cur)Act.go()}:null;P.far=hyp(tx-P.x,ty-P.y);if(best&&hyp(best.x-P.x,best.y-P.y)<=r+.25){P.lookAt(best);act();return}
  if(!P.go(tx,ty,act)&&!best){const n=Nav.near(tx,ty);if(n)P.go(n[0]+.5,n[1]+.5)}if(P.path)Fx.ring(P.path[P.path.length-1][0],P.path[P.path.length-1][1],.5,.7)}
function bindInput(){const c=GL.cv;c.addEventListener('pointerdown',e=>{Snd.start();if(e.button>0)return;const x=e.clientX,y=e.clientY;if(Mode.is('deco')){Deco.down(x,y);Joy.id=e.pointerId;return}if(Mode.is('farm')){if(Joy.id==null){Farm.down(x,y);Joy.id=e.pointerId;try{c.setPointerCapture(e.pointerId)}catch(_){}}return}if(Mode.is('fish')){Rod.tap();return}if(Mode.is('sit')){stand();return}if(!Mode.is('walk')||Joy.id!=null)return;Joy.id=e.pointerId;Joy.x=x;Joy.y=y;Joy.dx=Joy.dy=0;Joy.t=performance.now();Joy.on=false;try{c.setPointerCapture(e.pointerId)}catch(_){}});
  c.addEventListener('pointermove',e=>{if(e.pointerId!==Joy.id)return;if(Mode.is('deco')){Deco.move(e.clientX,e.clientY);return}if(Mode.is('farm')){Farm.move(e.clientX,e.clientY);return}Joy.dx=e.clientX-Joy.x;Joy.dy=e.clientY-Joy.y;const d=hyp(Joy.dx,Joy.dy);if(!Joy.on&&d>13){Joy.on=true;Joy.show()}if(Joy.on){if(d>74){const k=(d-74)/d;Joy.x+=Joy.dx*k;Joy.y+=Joy.dy*k;Joy.dx-=Joy.dx*k;Joy.dy-=Joy.dy*k;Joy.show()}Joy.knob()}});
  const up=e=>{if(e.pointerId!==Joy.id)return;if(Mode.is('deco')){Deco.up();Joy.id=null;return}if(Mode.is('farm')){Farm.up();Joy.id=null;return}const tap=!Joy.on&&performance.now()-Joy.t<450,x=Joy.x,y=Joy.y;Joy.end();if(tap&&e.type=='pointerup')tapWorld(x,y)};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);addEventListener('pointerup',()=>Snd.start(),{passive:true});
  addEventListener('keydown',e=>{if(/INPUT|TEXTAREA/.test(e.target.tagName))return;Snd.start();const k=e.key.toLowerCase();if(k.startsWith('arrow'))e.preventDefault();Keys[k]=1});addEventListener('keyup',e=>{Keys[e.key.toLowerCase()]=0;if(e.key=='Shift')Keys.shift=0});addEventListener('blur',()=>{for(const k in Keys)Keys[k]=0;Joy.end()});
  addEventListener('resize',()=>{GL.resize();if(GL.V.ind)Room.fit();if(Mode.is('title')&&window.READY)stageCam();else Cam.snap()});addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('visibilitychange',()=>{if(document.hidden)Save.now();else{last=performance.now();if(Save.other())Save.stale=1}});addEventListener('pagehide',()=>Save.now())}
/* ---------- 畫小島 ---------- */
let BULB=[],Star=null;
function festBuild(){BULB=[];const f=festival();if(f=='xmas'){const r=rngOf(9),C=[[1,.35,.3],[1,.8,.3],[.4,.9,.5],[.45,.7,1],[1,.55,.85]];for(let k=0;k<4;k++)for(let i=0;i<13;i++){const t=i/12,w=[2.1,3.4,4.0,3.3][k],z=[7.0,6.2,5.35,4.6][k];BULB.push({x:(t-.5)*2*w,z:z-Math.sin(t*Math.PI)*.55+(k%2?.15:0)-Math.abs(t-.5)*1.1,c:C[(i+k)%5],p:r()*6})}for(const[i,x,y,h]of[['n_gifts',34.6,31.5,1.15],['n_gifts',37.6,31.6,1.0],['n_xtree',31.0,29.6,2.7],['n_xtree',41.2,29.6,2.7]])put({k:'fest',f:i,x,y,H:h,r:.5,sh:1})}
  if(f=='lunar'||f=='lantern')for(const[x,y]of[[31.6,29.8],[40.6,29.8],[33.2,27.4],[38.9,27.4],[44.2,25.6],[47.4,25.6]])put({k:'fest',f:'n_redlamp',x,y,H:1.6,r:.3,sh:1,glow:[1,.4,.25]});if(f=='moon')for(const[i,x,y,h]of[['n_mooncake',34.4,32.2,.8],['n_grill',38.2,33.6,1.2],['n_pumpkin',32.2,33.0,1.0]])put({k:'fest',f:i,x,y,H:h,r:.45,sh:1})}
const GLOW={home:[[-1.5,1.9],[1.53,1.9],[0,3.9,.6]],shop:[[-1.87,2.36,.8],[1.84,2.36,.8],[-.8,1.6],[.8,1.6]],museum:[[-2.06,3.0],[2.03,3.0],[0,4.3,.6]],stand:[[0,1.5]],post:[[0,3.3]],hut:[[0,2.7,.7]],flower:[[-1.22,1.5],[1.8,1.1]],farm:[[-1.6,1.4],[1.6,1.4]],burrow:[[-1.24,1.5,.8],[1.1,1.5,.8]]};
function drawIsland(E){const V=GL.V,hw=V.W/2/V.U;
  // 天邊：山和雲
  const hz=V.hz,U=V.U,sky=(f,px,py,h,o)=>GL.far(Object.assign({f:fr(f),mode:2,x:(px-V.W/2)/U,y:(V.H/2-py)/U,h,lit:1,ax:.5},o));const mc=L3(E.mid,L3(E.top,E.haze,.3),.55).map(v=>v*.92);const par=(V.cx-36)*.10;
  MOUNT.forEach(([k,dx,h,w,a],i)=>GL.far({f:FR['hill'+i%3]||FR.hill||FR.dot,mode:2,flip:i>2,x:dx-par*k,y:(V.H/2-hz)/U-.1,h,sx:w*(FR.hill0?.42:1),tint:L3(mc,E.haze,.35+.4*(1-k)),a,lit:1,ax:.5,ay:.02}));
  const cl=Sky.at()=='sun'?.85:1,cc=L3(E.haze,[1,1,1],E.night>.5?.08:.62).map(v=>v*lerp(1,.62,E.night));for(const c of CLOUD){const x=((c.x+T*c.v*.02-V.cx*.012*c.k)%1.5+1.5)%1.5-.25;sky(FR['cloud'+c.i]?'cloud'+c.i:'cloud',x*V.W,hz*c.y,c.h*(V.W<V.H?1:1.5),{tint:cc,a:cl*c.a,ay:.5})}
  if(Sea.on){Sea.far(E);Fishes.draw();Sea.draw(E);return}
  // 木棧橋
  for(const d of DECKS){const tint=[.98,.80,.62];GL.surf({layer:5,v:GL.wallQuad(d.x0,d.x1,d.y1,-.35,d.z,.3),tint:[.55,.42,.31],grad:[.6,1,-.35,d.z]});GL.surf({layer:5,v:GL.flatQuad(d.x0,d.y0,d.x1,d.y1,d.z,.3,d.h),sh:1,tint});
    const post=(x,y,h)=>GL.item({f:fr('post'),x,y,h,sh:1,z:-.05});if(d.pier){for(let y=d.y0+.4;y<d.y1+.1;y+=1.95){post(d.x0+.04,y,1.0);post(d.x1-.04,y,1.0)}}else for(let x=d.x0+.15;x<=d.x1-.1;x+=(d.x1-d.x0-.3)/3){post(x,d.y0+.02,.95);post(x,d.y1,.95)}}
  if(Res.here(Res.by.spoonbill)||S.story>=9||Party.away||Party.g.size)GL.item({f:fr('h_boat'),x:39.4,y:57.6,h:3.0,z:-.22+Math.sin(T*.9)*.06,rot:Math.sin(T*.7)*.02,by:57.6});
  for(const s of Day.digs||[])GL.flat({f:fr('crack'),x:s.x,y:s.y,h:FR.bob?.72:.62,ay:.5,ax:.5,a:FR.bob?1:.85,tint:FR.bob?null:[.30,.22,.15]});
  // 物件
  for(const o of Obj){if(o.k=='crop'&&Farm.hides(o))continue;const s=V.cy-o.y;if(s>V.sh+7||s<V.sb-(o.H>3?9:3))continue;if(Math.abs(o.x-V.cx)>hw*1.75+4)continue;if(o.shk>0)o.shk-=E.dt;
    let a=1;if(o.tall&&!GL.V.ind){const F=fr(o.f),w=o.k=='house'?o.bw*.5+.1:F.w/F.h*o.H*.5,dy=(o.y-P.y)*V.st;if(dy>.04&&dy<o.H*.97&&Math.abs(P.x-o.x)<w)a=o.k=='house'||o.k=='banyan'?.42:.36;if((Mode.is('farm')||Mode.is('pull'))&&o.y>FY0+FRW*CH-.2&&o.y<FY0+FRW*CH+6&&Math.abs(o.x-14.9)<6.4)a=.12;o.fa=o.fa==null?a:o.fa+(a-o.fa)*Math.min(1,E.dt*9);a=o.fa}
    const far=s>V.sh*.985;const q={f:fr(o.cutd?'p_tuft':o.f),x:o.x,y:o.y+(o.oy||0),by:o.y,h:o.cutd?.4:o.H,flip:o.flip,sway:o.sway||0,ph:o.ph||0,tint:o.tint,sh:o.sh?1:0,a,shA:o.sh?1:0,rot:o.shk>0?Math.sin(o.shk*42)*.035*Math.min(1,o.shk*3):0,flash:Deco.sel===o?.16+.12*Math.sin(T*6):0,skew:0};if(Deco.sel===o&&!Deco.ok)q.a=.5;if(far)GL.far(q);else GL.item(q);if(o.sh&&!o.bw)GL.blob(o.x,o.y,(o.r||.3)*1.25,(o.r||.3)*.62,.55);
    if(o.k=='tree'&&a>.6){const n=Tree.fruit(o);if(n){const d=TREES[o.t];for(let i=0;i<n;i++)GL.item({f:fr('c_'+d.fruit),x:o.x+[-.32,.02,.34][i]*d.wide*o.H*.8,y:o.y,z:o.H*(d.top+[.06,-.07,.09][i]),h:.44,by:o.y+.01,rot:q.rot,sway:0,ay:.5,ax:.5})}}
    if(E.night>.02){if(o.lamp){GL.light({x:o.x,y:o.y+.2,z:.4,r:3.3,c:[1,.70,.36],k:.95});GL.part({f:FR.dot,x:o.x,y:o.y+.02,z:o.H*.87,h:1.5,ay:.5,ax:.5,tint:[1,.82,.5],a:.75*E.night,lit:1})}
      if(o.k=='house'&&GLOW[o.id]){const w=o.h.who&&Res.by[o.h.who];const on=!w||!w.asleep||o.id=='shop';if(on)for(const[x,z,k]of GLOW[o.id]){if(z<3.4)GL.light({x:o.x+x,y:o.y+.6,z:.3,r:2.3,c:[1,.72,.36],k:.7});GL.part({f:FR.dot,x:o.x+x,y:o.y+.03,z,h:1.25*(k||1),ay:.5,ax:.5,tint:[1,.78,.42],a:.5*E.night,lit:1})}}
      if(o.k=='furn'){const I=IT[o.id];if(I.light){GL.light({x:o.x,y:o.y+.1,z:I.lz*.4,r:2.3,c:I.light,k:.8});GL.part({f:FR.dot,x:o.x,y:o.y+.02,z:I.lz,h:1,ay:.5,tint:I.light,a:.5*E.night,lit:1})}}if(o.glow)GL.light({x:o.x,y:o.y+.1,z:.5,r:2.2,c:o.glow,k:.8})}}
  for(const b of BULB){const on=.55+.45*Math.sin(T*2.2+b.p);const B={x:36+b.x,y:30.74,z:b.z,ay:.5,ax:.5};GL.item({f:FR.disc,h:.2,tint:b.c,lit:.7+.3*on,by:30.74,...B});GL.part({f:FR.dot,h:.9,tint:b.c,a:(.28+.6*E.night)*on,lit:1,...B});if(E.night>.2&&b.z<4)GL.light({x:B.x,y:31.4,z:1,r:1.6,c:b.c,k:.28*on})}
  if(BULB.length){const B={x:36.1,y:30.75,z:7.9,ay:.5,ax:.5};GL.item({f:FR.m_star||fr('i_star'),h:1.3,by:30.75,lit:.8,rot:.16+Math.sin(T)*.03,...B});GL.part({f:FR.dot,h:2.6,tint:[1,.88,.5],a:.35+.35*E.night,lit:1,...B})}
  // 煙囪和早餐店的煙、溫泉的霧
  if(Math.random()<E.dt*2.2&&!GL.V.ind){const h=Clock.h;if(h>4.4&&h<13)Fx.add({f:'dot',x:28.3+rand(-.6,.6),y:26.7,z:2.2,vz:.7,h:.5,grow:2.4,life:2.2,a:.3,tint:[1,1,1],wob:.3,ph:rand(0,6),fin:.2})}
  if(Math.random()<E.dt*5)Fx.add({f:'dot',x:56.2+rand(-2,2),y:11.8+rand(-1.2,1.2),z:.1,vz:.5,h:.7,grow:2.6,life:2.6,a:.26,tint:[1,1,1],wob:.4,ph:rand(0,6),fin:.25});
  if(E.sunK>.3&&Math.random()<E.dt*3){const x=P.x+rand(-7,7),y=P.y+rand(-9,7);const w=Map2.water(x,y)>.3||Map2.land(x,y)<-.8;if(w&&!onDeck(x,y))Fx.add({f:'e_spark',x,y,z:.03,h:.24,life:.7,lit:1,a:.7,fin:.4,fo:.5})}
  const cherry=Clock.m<=3;if(Math.random()<E.dt*(cherry?3:1.3)){const o=pick(Obj);if(o.k=='tree'&&hyp(o.x-P.x,o.y-P.y)<14&&(o.t!='cherry'||cherry))Fx.leaves(o.x,o.y,o.H*.6,1,o.t=='cherry'?'dot':'i_leaf',o.t=='cherry'?[1,.75,.84]:o.t=='cypress'?[1,.6,.35]:o.t=='flame'?[1,.45,.3]:undefined)}
  // 流星和煙火
  if(E.star>.5&&Math.random()<E.dt*.035)Star={t:0,x:rand(-.1,.7),y:rand(.1,.5)};if(Star){Star.t+=E.dt*1.5;if(Star.t>1)Star=null;else GL.far({f:FR.drop,mode:2,x:(Star.x+Star.t*.32-.5)*V.W/U,y:(V.H/2-hz*(Star.y+Star.t*.4))/U,h:1.5,sx:.5,rot:.95,a:Math.sin(Star.t*Math.PI),lit:1,ax:.5,ay:.5})}
  const fw=festival();if((fw=='newyear'||fw=='lunar')&&(Clock.h>=19||Clock.h<1.2)&&Math.random()<E.dt*(fw=='newyear'?1.6:.8)){const x=V.cx+rand(-9,9),y=V.cy-rand(9,17),z=rand(7,12),c=pick([[1,.45,.4],[1,.85,.4],[.5,.9,1],[.75,.6,1],[.6,1,.6]]);Snd.fx('boom');for(let i=0;i<30;i++){const a=i/30*TAU,v=rand(2.2,3.6);Fx.add({f:'dot',x,y,z,vx:Math.cos(a)*v,vz:Math.sin(a)*v,g:1.6,h:rand(.3,.5),life:rand(1.1,1.7),tint:c,lit:1,fo:.35})}}
  // 雨
  if(E.wet){for(let i=0;i<(V.W<V.H?46:74);i++){const k=(i*.6180339)%1,t=(T*1.7+k*9.7)%1;GL.over({f:FR.drop,x:((i*.7548776+Math.floor(T*1.7+k*9.7)*.317)%1-.5)*V.W/U*1.1+t*-.6,y:(1.15-t*2.3)*.5*V.H/U,h:.95,sx:.42,rot:-.14,a:.42,tint:[.86,.93,1],lit:1,ax:.5})}
    for(let i=0;i<3;i++){const x=P.x+rand(-6,6),y=P.y+rand(-8,6);Fx.add({f:'ring',x,y,z:.02,flat:1,h:.12,grow:2.4,life:.4,a:.4,tint:[.92,.97,1]})}}
  Bugs.draw();Fishes.draw();Drops.draw();Garden.draw(E.dt);Farm.draw(E);Stall.draw();Res.draw();Beam.draw(E)}
const MOUNT=[[.45,-6.5,2.5,2.0,1],[.45,2.2,3.2,2.3,1],[.45,9.5,2.3,2.2,1],[.7,-2.0,1.6,2.6,1],[.7,6.4,1.5,2.4,1],[.7,-10,1.4,2.6,1]],CLOUD=[{i:0,x:.05,y:.42,h:1.3,v:.35,k:1,a:.9},{i:1,x:.5,y:.2,h:.95,v:.25,k:.7,a:.75},{i:2,x:.86,y:.56,h:1.5,v:.42,k:1.2,a:.9},{i:3,x:1.2,y:.3,h:1.1,v:.3,k:.8,a:.8}];
/* ---------- 主迴圈 ---------- */
const V_port=()=>GL.V.W<GL.V.H;
const pace={t:0,n:0,base:0,off:0};let last=0,frames=0,hudT=0,envC=null,envT=-9;
function frame(now){requestAnimationFrame(frame);let dt=Math.min(.05,(now-last)/1000);if(dt<=0)dt=.016;const raw=(now-last)/1000;last=now;if(document.hidden)return;tick(dt);
  /* 跑不順就把畫面解析度降一點；降到底也沒有比較快（省電模式鎖 30 格），就換回最清楚的 */
  if(++frames<50||raw>=.3||pace.off)return;pace.t+=raw;if(++pace.n<50)return;const a=pace.t/pace.n;pace.t=pace.n=0;if(a>.026&&GL.V.q>.6){pace.base=pace.base||a;GL.V.q-=.15;GL.resize();tick(0)}else if(pace.base&&GL.V.q<=.6&&a>pace.base*.9){GL.V.q=1;pace.off=1;GL.resize();tick(0)}}
function tick(dt){T+=dt;GL.V.t=T%6283;const m=Mode.m;
  if(m=='walk'||m=='net'||m=='fish'||m=='sit'){if(m=='walk')input(dt);else P.vx=P.vy=0}
  P.step(dt,.3);P.pep=Math.max(0,(P.pep||0)-dt);P.swell=Math.max(0,(P.swell||0)-dt);P.wide=1;
  if(P.mv>.5){const s=Math.floor(P.ph/Math.PI);if(s!=P.fs){P.fs=s;const sand=!GL.V.ind&&Map2.grass(P.x,P.y)<0,dk=GL.V.ind||onDeck(P.x,P.y)||Map2.plaza(P.x,P.y)>0;Snd.fx(dk?'step2':sand?'step1':'step0');if((P.real||0)>4.2&&!GL.V.ind)Fx.puff(P.x,P.y,2,sand?[.96,.9,.74]:[.85,.88,.66]);if(sand&&!onDeck(P.x,P.y))Fx.add({f:'disc',x:P.x+(s%2?.09:-.09),y:P.y,z:.01,h:.13,flat:1,life:6,a:.18,tint:[.45,.33,.2],fo:.4})}}
  const ind=GL.V.ind;if(m!='deco'&&m!='letter')Res.step(dt);Fx.step(dt);Drops.step(dt);if(ind)Room.step(dt);else{Bugs.step(dt);Fishes.step(dt);Swarm.step(dt)}Rod.step(dt);Net.step(dt);Beam.step(dt);Party.step(dt);Farm.step(dt);Pull.step(dt);Stall.step(dt);if(m=='walk')Act.step();
  if(ind&&m!='deco'&&Cam.lock==null){Cam.x=lerp(Cam.x,Room.sx(),1-Math.exp(-dt*6));Cam.y=Room.cy;GL.V.cx=Cam.x;GL.V.cy=Cam.y;const z=Cam.z;Cam.z=1}else Cam.step(dt);
  if(m=='title'){const a=T*.05;Cam.lock={x:STC.x+Math.sin(a)*STC.w,y:STC.y+Math.cos(a*.8)*STC.h};if(Math.random()<dt*.85){const r=pick(Res.on);if(!r.hidden&&!r.emo){r.emote(pick(['heart','note','spark','note']),1.8);r.jump(.55)}}}
  if(T-envT>.5||envT>T){envT=T;envC=envAt(Clock.h,Sky.at(),SEASON(Clock.m))}const E=Object.assign({},envC,{dt});E.night=ind?E.night:E.night;
  if(lost)return;GL.begin();if(ind)Room.draw(E);else drawIsland(E);
  if(m!='title'||S&&S.flags.intro==2){if(P.pep>0&&Math.random()<dt*2)Fx.add({f:'i_heart',x:P.x+rand(-.3,.3),y:P.y+.05,z:1.6,vz:.6,h:.18,life:.9,lit:.6,a:.8});P.draw(T);if(P.swell>0){const s=P.dir=='s'?(P.flip?.25:-.25):.28;if(P.dir!='b')GL.item({f:FR.dot,x:P.x+s,y:P.y,z:1.22,h:.34,ay:.5,ax:.5,tint:[1,.45,.42],a:.9,by:P.y+.05})}Rod.draw();Net.draw();Swarm.draw();Act.draw()}
  Party.draw();Fx.draw();Visit.step(dt);Visit.draw();
  GL.end(E);Snd.step(dt);Save.step(dt);hudT-=dt;if(hudT<=0&&S){hudT=5;if(m!='title'){UI.hud();Snd.auto();if(m=='walk'&&!ind&&Day.roll()){Day.apply();UI.toast('新的一天開始了','i_leaf',3000);UI.hud()}if(m=='walk')Story.daily()}}
  if(Save.stale&&!Party.role&&(m=='walk'||m=='title')&&Save.sync)Save.sync();
  if(m=='walk'&&S.flags.intro==2&&!S.flags.moved)UI.tip(matchMedia('(pointer:coarse)').matches?'按住畫面拖曳就能走路':'用方向鍵或滑鼠點地面走路');else if(m=='walk'&&S.flags.moved==1){UI.tip('');S.flags.moved=2}}
/* ---------- 開場 ---------- */
function make(){return new Promise(y=>{const m=$('make');m.hidden=false;m.textContent='';const d=el('div');let look='g1',hue=0;d.append(el('h2','','船上的乘客名單'));const L=el('div');L.id='looks';const w=el('div','sw');const re=()=>{[...L.children].forEach((k,i)=>k.classList.toggle('s',LOOKS[i]==look));[...w.children].forEach((k,i)=>k.classList.toggle('s',HUES[i][1]==hue));P.id=look;P.hue=hue};for(const i of LOOKS){const b=el('button');b.append(ic(i+'_f',100));b.setAttribute('aria-label','選這個樣子');b.onclick=()=>{look=i;Snd.fx('pick');P.jump(.5);re()};L.append(b)}HUES.forEach(([c,h])=>{const b=el('button');b.style.background=c;b.setAttribute('aria-label','衣服顏色');b.onclick=()=>{hue=h;Snd.fx('pick');re()};w.append(b)});const n=el('input');n.id='nm';n.maxLength=8;n.placeholder='你的名字';n.autocomplete='off';const go=el('button','btn m','就是我');go.style.fontSize='20px';go.onclick=()=>{S.look=look;S.hue=hue;S.name=n.value.trim().slice(0,8)||'小慢';m.hidden=true;Snd.fx('stamp');y()};n.onkeydown=e=>{if(e.key=='Enter')go.click()};d.append(L,w,n,go);m.append(d);re()})}
async function intro(){Mode.set('cut');P.x=36;P.y=59.6;P.dir='f';Cam.lock={x:36,y:GL.V.W<GL.V.H?62.6:60.2};Cam.zoom=1.45;P.id=S.look;
  const cap=Res.by.spoonbill,mag=Res.by.magpie,buf=Res.by.buffalo;const c=Res.here(cap);for(const r of Res.on){r.hold=1;r.hidden=true}if(c){cap.hidden=false;cap.stop();cap.x=37.15;cap.y=58.8;cap.dir='f'}if(!S.name){await sleep(500);await make()}
  Cam.zoom=1.2;Cam.lock={x:36,y:57.2};
  if(c){cap.hidden=false;cap.stop();cap.hold=1;cap.x=37.1;cap.y=58.9;cap.dir='s';cap.flip=false;UI.dlg(cap);await UI.say(`${S.name}，到了。`);const a=await UI.choose('這裡就是慢慢島。你還可以改變主意，船不會跑。',['我要下船','再讓我看一下海']);if(a)await UI.say('看吧。海又不趕時間。……好了，走吧。','y');else await UI.say('好。上岸第一步，走慢一點。木板會響。','y');UI.dlg(null)}
  mag.hidden=false;mag.stop();mag.hold=1;mag.x=36.4;mag.y=52.6;mag.dir='f';buf.hidden=false;buf.stop();buf.hold=1;buf.x=35.2;buf.y=52.0;buf.dir='f';mag.slot=Res.slot('magpie');buf.slot=Res.slot('buffalo');mag.asleep=buf.asleep=mag.nap=buf.nap=false;
  Cam.lock=null;P.spd=3.2;await new Promise(y=>{if(!P.go(35.8,53.9,y))y();const k=setInterval(()=>{if(Mode.m!='cut'){clearInterval(k);return}P.follow(.016)},16);setTimeout(()=>{clearInterval(k);y()},3600)});P.stop();P.dir='b';Cam.lock={x:35.8,y:53+(GL.V.W<GL.V.H?1.4:.5)};Cam.zoom=1.25;
  UI.dlg(mag);mag.emote('bang',1);await UI.say('來了來了來了！新鄰居來了！','y');UI.dlg(buf);await UI.say('喂、喂，麥克風試音。……各位鄉親，歡迎新住戶，這個、這個……');UI.dlg(mag);await UI.say(`${S.name}啦！名單上有寫！`,'y');UI.dlg(buf);await UI.say(`對，${S.name}。這是你家的鑰匙。橘色屋頂那一間，往左上角走。`);await UI.say('釣竿、網子、鏟子都給你。看到魚影就釣，看到蟲就抓，地上有裂痕就挖。');const q=await UI.choose('島上的規矩只有一條。',['慢慢來','不可以遲到']);await UI.say(q?'……我們這裡沒有人知道現在幾點喔。所以不會遲到。':'對。你已經學會了。可以當里民了。','y');UI.dlg(mag);await UI.say('我先去跟大家講你來了！你慢慢逛！每個人頭上有驚嘆號的，都是想認識你的！','y');UI.dlg(null);
  S.flags.met_magpie=0;S.flags.intro=2;for(const r of Res.on){r.hold=0;if(r!=mag&&r!=buf&&r!=cap)Res.place(r,true)}mag.wait=buf.wait=.2;Cam.lock=null;Cam.zoom=1;Mode.set('walk');UI.hud();UI.toast('拿到釣竿、捕蟲網、鏟子','i_rod',3200);Snd.fx('get');Save.now()}
/* ---------- 開機 ---------- */
/* 把圖送進顯示卡。手機切到別的 App 再回來，顯示卡可能已經被清空，那時會重跑一次 */
async function loadArt(){
  const spr=(async()=>{const P_=ATLAS.pages;GL.texArr('spr',2048,P_.length);const need=P_.map((p,i)=>i).filter(i=>P_[i][1]!='f'&&P_[i][1]!='i');LD.all=need.length+TILES.length+2;const put_=async i=>GL.layer('spr',i,await imgOf('art/'+P_[i][0]),true);await Promise.all(need.map(put_));GL.mips('spr');Promise.all(P_.map((p,i)=>i).filter(i=>!need.includes(i)).map(put_)).then(()=>GL.mips('spr'))})();
  GL.texArr('tile',512,16,true);const wh=document.createElement('canvas');wh.width=wh.height=512;const wx=wh.getContext('2d');wx.fillStyle='#fff';wx.fillRect(0,0,512,512);GL.layer('tile',13,wh);const tl=TILES.map((t,i)=>imgOf('art/x_'+t+'.webp').catch(()=>wh).then(b=>GL.layer('tile',i,b)));
  const[mp,nz]=await Promise.all([imgOf('art/map.webp'),imgOf('art/noise.webp'),spr,Promise.all(tl.slice(0,6)),document.fonts.load('20px Isle','慢島').catch(()=>0),document.fonts.load('20px IsleT','慢島').catch(()=>0)]);GL.mips('tile');Promise.all(tl).then(()=>GL.mips('tile'));
  Map2.load(mp);GL.tex2('noise',0,0,nz,{repeat:1,mip:1})}
let lost=0;
function guard(){const c=GL.cv;c.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=1;if(!Mode.is('title'))Save.now()});
  c.addEventListener('webglcontextrestored',async()=>{try{GL=mkGL(GL.V);await loadArt();GL.resize();lost=0}catch(e){console.error(e)}});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&lost)setTimeout(()=>{if(lost)UI.toast('畫面睡著了。關掉再打開一次就好，進度都在。',null,9000)},4000)})}
async function boot(){if(!GL){$('go').textContent='這個瀏覽器不支援 WebGL2';return}
  readAtlas();guard();await loadArt();buildIsland();FL=Obj.filter(o=>o.k=='flower');festBuild();Party.init();Res.boot();UI.init();Farm.init();Pull.init();GL.resize();bindInput();
  let old=Save.load();S=old||fresh();begin(S);Mode.set('title');stage(1);stageCam();P.x=36;P.y=60;last=performance.now();requestAnimationFrame(frame);
  const go=$('go');go.disabled=false;const vis=$('visit'),lab=()=>{const own=S.flags.intro==2,to=Party.to;go.textContent=to?'坐船去朋友的島':own?`繼續，${S.name}`:'上島';$('again').hidden=!own||!!to;$('movein').hidden=own||!!to;vis.hidden=!Link.ok;vis.textContent=!to?'去朋友的島':own?'回自己的島':'先上自己的島';$('sub').textContent=to?`往 ${code3(to)} 號港口`:Party.bad?'這個瀏覽器不能坐船，請用 Safari 或 Chrome 打開連結':'不急，慢慢來。'};lab();const t0=S.t||0,use=o=>{S=o;resetOut();begin(S);if(Mode.is('title'))stage(1)};Save.cloud().then(o=>{if(!o||!(S.flags.intro!=2||o.t>t0+3000))return;if(Mode.is('title')){use(o);lab();return}
    const w=setInterval(()=>{if(!Mode.is('walk'))return;clearInterval(w);UI.ask('你的 Claude 帳號裡有一份比較新的進度。要換成那一份嗎？',['換過去','用現在這份'],c=>{if(c)return;use(o);enterGame()})},500)});
  vis.onclick=()=>{Snd.fx('tick');if(!Party.to){Party.sheet();return}Party.to='';Party.mem('trip',null);lab();go.click()};
  go.onclick=()=>{Snd.start();Snd.fx('pick');if(Party.to){const c=Party.to;Party.to='';Party.sail(c);return}$('title').classList.add('x');setTimeout(()=>$('title').hidden=true,520);Cam.lock=null;enterGame()};
  $('again').onclick=()=>{if($('again').dataset.y){Save.wipe();return}$('again').dataset.y=1;$('again').textContent='再按一次，存檔會不見'};
  $('wave').onclick=e=>{const b=e.target.closest('button');if(b)Visit.say(b.dataset.e)};Visit.init();Photo.bind();Photo.init();
  const hot=window.claude&&claude.hot;if(hot){try{hot.snapshot&&hot.snapshot(()=>{Save.now();return{on:Mode.is('title')?0:1}});const back=d=>{if(d&&d.on&&S.flags.intro==2&&Mode.is('title'))go.click()};if(hot.ready)hot.ready(back);else back(hot.data)}catch(e){}}
  $('movein').onclick=()=>{Snd.fx('tick');Move.open()};Save.sync=()=>{Save.stale=0;const o=Save.load();if(!o)return;use(o);if(Mode.is('title')){lab();return}enterGame();UI.toast('接上你在另一個分頁的進度','i_star',3200)};Save.adopt=async o=>{use(o);Save.last=0;if($('title').hidden)await enterGame();else{stage(1);lab();go.click()}Save.now()};window.READY=1}
/* 封面：大家在榕樹下合照 */
const STC={x:36,y:35.2,w:1.5,h:.6};
function stageCam(){const V=GL.V,W=V.W,H=V.H,port=W<H,low=!port&&H<=480;Cam.zoom=port?.95:low?1.25:.86;Cam.z=Cam.zoom;V.zoom=Cam.zoom;GL.layout();Object.assign(STC,port?{x:36,y:35.2,w:1.5,h:.6}:low?{x:36-W/V.U*.24,y:33.3,w:.5,h:.2}:{x:36,y:34.7,w:2.5,h:.4});Cam.x=STC.x;Cam.y=STC.y}
const STAGE={spoonbill:[33.05,33.3],buffalo:[34.95,33.3],bear:[37.4,33.3],monkey:[39.25,33.5],cat:[33.9,35.5],magpie:[35.55,35.8],pangolin:[37.25,35.8],deer:[38.95,35.5],dog:[36.1,33.0]};
function stage(on){for(const r of Res.on){if(!on){r.hold=0;continue}const p=STAGE[r.id];r.stop();r.hidden=!Res.here(r);r.asleep=r.nap=false;r.ghost=0;r.lift=0;r.hold=1;r.x=p[0];r.y=p[1];r.dir='f';r.emo=null}}
function resetOut(){for(const o of Obj.filter(o=>o.k=='furn'||o.q))unput(o)}
function begin(s){Drops.a=[];for(const[i,x,y,c]of s.ground||[])if(IT[i])Drops.add(i,x,y,{keep:1,coin:c||undefined,h:i=='coin'?.42:.55});P.id=s.look;P.hue=s.hue;P.hat=!!s.flags.hat&&festival()=='xmas';for(const q of s.out)outAdd(q);Garden.build();Stall.build();Nav.build();Res.scatter();if(s.flags.intro==2){Day.roll();Day.apply()}}
async function enterGame(){if(GL.V.ind)Room.leave();Cam.zoom=1;stage(0);Res.scatter();if(S.flags.intro!=2){S.day.key='';Day.roll();Day.apply();await intro();return}Day.roll();Day.apply();P.x=S.px||24.2;P.y=S.py||44.6;if(!free(P.x,P.y,.28)){P.x=24.2;P.y=44.6}P.dir='f';Cam.snap();Mode.set('walk');UI.hud();Snd.auto();if(Mail.list().length)setTimeout(()=>UI.toast('信箱裡有信','i_letter',3000),1600);Story.daily();Party.again()}
Save.wipe=function(){try{localStorage.removeItem(KEY);localStorage.removeItem(KEY+'.t')}catch(e){}if(this.doc)this.doc.delete().catch(()=>{});S=fresh();this.dirty=false;S.flags.intro=0;location.reload()};
Mode.set('title');boot().catch(e=>{console.error(e);$('go').textContent='圖沒有載入，請重新整理'});
