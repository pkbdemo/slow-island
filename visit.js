'use strict';
/* 島上的其他人：在 Claude 裡同時打開這一頁的人，會在島上看到彼此。在別的網址打開就只有自己。 */
const Visit={room:null,g:new Map(),t:0,last:'',
  async init(){try{if(!window.claude||!claude.use)return;const r=await claude.use('room');if(!r)return;this.room=r;r.onPeers(c=>this.peers(c),()=>{this.room=null;for(const k of[...this.g.keys()])this.drop(k)})}catch(e){}},
  peers(c){const seen=new Set();for(const p of c.peers){if(p.sameTab||p.kind!='viewer')continue;const q=p.presence&&p.presence.isle;if(!q||typeof q!='object')continue;seen.add(p.peer);this.put(p.peer,q)}for(const k of[...this.g.keys()])if(!seen.has(k))this.drop(k)},
  put(k,q){const n=v=>typeof v=='number'&&isFinite(v)?v:0;let a=this.g.get(k);const x=clamp(n(q.x),0,72),y=clamp(n(q.y),0,64),look=LOOKS.includes(q.l)?q.l:'g1',nm=String(q.n||'旅人').replace(/\s+/g,' ').slice(0,8);
    if(!a){a=new Actor(look,x,y);a.peer=k;a.tag=el('div','ptag',nm);$('tags').append(a.tag);this.g.set(k,a);UI.toast(`${nm}也在島上`,'e_note',3200);Snd.fx('bell')}
    a.id=look;a.hue=n(q.h);a.tx=x;a.ty=y;a.in=!!q.i;if(a.tag.textContent!=nm)a.tag.textContent=nm;if(q.e&&q.e!==a.le&&Array.isArray(q.e)&&['heart','note','spark','q','bang','sweat'].includes(q.e[0])&&(!a.le||a.le[1]!=q.e[1])){a.le=q.e;a.emote(q.e[0],2.4)}},
  drop(k){const a=this.g.get(k);if(!a)return;a.tag.remove();this.g.delete(k)},
  say(e){P.emote(e,2.4);this.e=[e,Date.now()];this.t=0},
  step(dt){if(!this.room)return;this.t-=dt;if(this.t<=0&&!Mode.is('title')&&S.flags.intro==2){this.t=.11;const q={x:+P.x.toFixed(2),y:+P.y.toFixed(2),l:S.look,h:S.hue,n:S.name,i:GL.V.ind?1:0};if(this.e)q.e=this.e;const j=JSON.stringify(q);if(j!=this.last){this.last=j;this.room.presence({isle:q}).catch(()=>{})}}
    for(const a of this.g.values()){const dx=a.tx-a.x,dy=a.ty-a.y,d=hyp(dx,dy);if(d>6){a.x=a.tx;a.y=a.ty}else if(d>.04){const s=Math.min(d/dt,Math.max(3.4,d*5));a.vx=dx/d*s;a.vy=dy/d*s;a.x+=a.vx*dt;a.y+=a.vy*dt;a.turn(a.vx,a.vy);a.ph+=dt*(4.6+s*1.75);a.mv=Math.min(1,a.mv+dt*9)}else{a.vx=a.vy=0;a.mv=Math.max(0,a.mv-dt*8)}if(a.emoT>0){a.emoT-=dt;if(a.emoT<=0)a.emo=null}if(a.z>0||a.vz>0){a.vz-=11*dt;a.z+=a.vz*dt;if(a.z<=0){a.z=0;a.vz=0}}}
    const near=[...this.g.values()].some(a=>!a.in&&hyp(a.x-P.x,a.y-P.y)<9)&&Mode.is('walk')&&!GL.V.ind;$('wave').hidden=!near},
  draw(){if(!this.room)return;const V=GL.V;for(const a of this.g.values()){const show=!a.in&&!V.ind&&Math.abs(a.x-V.cx)<16;if(show)a.draw(T);const p=show&&GL.project(a.x,a.y,2.45);const on=p&&p.x>-40&&p.x<V.W+40&&p.y>0&&p.y<V.H;a.tag.style.display=on&&!Mode.is('title')?'':'none';if(on)a.tag.style.transform=`translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) translate(-50%,-100%)`}}};
