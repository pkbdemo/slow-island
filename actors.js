'use strict';
/* 會動的角色：玩家和居民共用。 */
const FR={};                                         // 圖集
/* 後來加的圖放在前面幾張大圖下面的空位：檔案是分開的（pg），送進顯示卡之後在同一層（l）、往下移 g[4] */
function readAtlas(){for(const n in ATLAS.f){const[pg,x,y_,w,h,H,ax,ay]=ATLAS.f[n],g=ATLAS.pages[pg],l=g[3]==null?pg:g[3],y=y_+(g[4]||0),p=2048;FR[n]={l,pg,u0:x/p,v0:y/p,u1:(x+w)/p,v1:(y+h)/p,w,h,H,ax,ay:ay||0,n}}}
const fr=n=>FR[n]||FR.disc;
/* 主角是拼起來的：一顆頭、一件衣服、一頂帽子。全身高 2.15 */
const WEAR0={g1:'dress',b1:'tee',g2:'hood',b2:'knit'},KID={H:2.15};
class Actor{
  constructor(id,x,y){Object.assign(this,{id,x,y,vx:0,vy:0,dir:'f',flip:false,ph:0,bob:0,mv:0,sq:0,face:0,path:null,spd:2.1,emo:null,emoT:0,z:0,vz:0,hop:0,hue:0,seed:(hash(id)%100)/10,say:null,blink:0})}
  turn(dx,dy){if(Math.abs(dx)>Math.abs(dy)*1.15){this.dir='s';this.flip=dx>0}else if(Math.abs(dy)>.001)this.dir=dy>0?'f':'b'}
  lookAt(o){this.turn(o.x-this.x,o.y-this.y)}
  emote(k,t=1.9){this.en=(this.en||0)+1;this.emo=k;this.emoT=t;this.emo0=t;if(k=='bang'||k=='heart'||k=='idea')this.jump(.7)}
  jump(p=1){if(this.z<=0){this.vz=3.1*p;this.z=.001}}
  go(x,y,then){const P=Nav.path(this.x,this.y,x,y);this.path=P&&P.length?P:null;this.then=then||null;if(!this.path&&then){this.then=null;then()}return!!P}
  stop(){this.path=null;this.then=null;this.vx=this.vy=0}
  follow(dt){if(!this.path)return;const p=this.path[0],dx=p[0]-this.x,dy=p[1]-this.y,d=hyp(dx,dy);if(d<.12){this.path.shift();if(!this.path.length){this.path=null;this.vx=this.vy=0;const f=this.then;this.then=null;f&&f()}return}
    const s=this.spd;this.vx=dx/d*s;this.vy=dy/d*s}
  step(dt,rad=.3){const sp=hyp(this.vx,this.vy);if(sp>.05){if(!this.mv&&WEAR0[this.id])this.ph=1.2;let nx=this.x+this.vx*dt,ny=this.y+this.vy*dt;if(!this.ghost)[nx,ny]=collide(nx,ny,rad);
      if(!dry(nx,ny)){if(dry(nx,this.y))ny=this.y;else if(dry(this.x,ny))nx=this.x;else{nx=this.x;ny=this.y}}
      const mx=nx-this.x,my=ny-this.y;this.real=hyp(mx,my)/Math.max(dt,.001);this.x=nx;this.y=ny;this.turn(this.vx,this.vy);this.ph+=dt*(4.6+sp*1.75);this.mv=Math.min(1,this.mv+dt*9)}
    else{this.mv=Math.max(0,this.mv-dt*8);this.real=0;if(this.mv==0)this.ph=0}
    if(this.z>0||this.vz>0){this.vz-=11*dt;this.z+=this.vz*dt;if(this.z<=0){this.z=0;this.vz=0;this.sq=.16}}
    this.sq*=Math.exp(-dt*9);if(this.emoT>0){this.emoT-=dt;if(this.emoT<=0)this.emo=null}}
  frame(){if(this.pose)return this.pose;if(this.dir=='s')return this.mv>.3&&Math.sin(this.ph)>-.15?'w':'s';return this.dir}
  draw(T){const pl=WEAR0[this.id],f=pl?KID:fr(this.id+'_'+this.frame()),s=Math.sin(this.ph),rn=pl?Run.get(this):null,b=rn?Run.lift(rn,this):Math.abs(s)*.075*this.mv,idle=Math.sin(T*2.1+this.seed)*.012*(1-this.mv);const deck=onDeck(this.x,this.y)&&!GL.V.ind?.17:0;
    const z=b+this.z+deck+(this.lift||0),front=this.dir!='s'&&!this.pose;
    const o={f,x:this.x,y:this.y,z,h:f.H*(this.scale||1),flip:this.dir=='s'&&this.flip&&!this.pose,sx:1-idle*.6+this.sq*.5,sy:1+idle-this.sq,rot:(front?s*.045:0)*this.mv+(this.rot||0)+(rn?Run.lean(this):0),rn,walk:front&&this.mv>.05?this.ph||.001:0,legs:.21,hue:this.hue,sh:1,a:this.alpha==null?1:this.alpha,by:this.y+.01,who:this};
    if(pl)Wear.draw(this,o);else GL.item(o);GL.blob(this.x,this.y,.42*(this.wide||1),.21,.75*(1-Math.min(.6,this.z*.5)),deck);
    if(this.hat&&!pl){const hf=fr('n_hat'),H=f.H*(this.scale||1),hx=this.dir=='s'?(this.flip?.06:-.06):0;GL.item({f:hf,x:this.x+hx,y:this.y,z:z+H*o.sy*.93-.12,h:.62,flip:this.dir=='s'&&!this.flip,rot:o.rot-.08,by:this.y+.02,ay:0})}
    if(this.held){const H=f.H;GL.item({f:fr(this.held),x:this.x,y:this.y,z:z+H*.98,h:this.heldH||.95,by:this.y+.03,ax:.5})}
    if(this.emo){const t=1-this.emoT/this.emo0,k=smooth(0,.12,t)*(1-smooth(.88,1,t));if(this.emo=='zzz')for(let i=1;i<3;i++){const q=((T*.55+i/2)%1);GL.item({f:fr('e_zzz'),x:this.x+.5+q*.5,y:this.y,z:z+f.H*.95+q*.9,h:(.2+.22*q)*k,a:Math.sin(q*Math.PI),by:this.y+.04,lit:.6,ax:.5})}else GL.item({f:fr('e_'+this.emo),x:this.x+.38,y:this.y,z:z+f.H+.12+Math.sin(T*6)*.03,h:.72*(k+.25*Math.sin(Math.min(1,t*7)*Math.PI)),by:this.y+(this.ghost?.6:.04),lit:.6,ax:.5})}
    return o}}
