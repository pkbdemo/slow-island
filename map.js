'use strict';
/* 地圖：左上角小小一張，點一下放大成整座島。底圖是遊戲自己的畫，從上面看下去拍的一張。
   放大後：目標是星星，三件小事是圓圈，頭像是居民。點哪裡都能走過去。 */
const MX=x=>x/72,MY=y=>.5+(y-30)*.0153;   // 島上的座標 → 圖上的比例
const MapV={on:0,s:1,x:0,y:0,t:0,mt:0,P:new Map(),L:[],
  img(){return this.im||(this.im=imgOf('art/islem.webp').then(i=>this.mi=i).catch(()=>0))},
  me(){const p=GL.V.ind?(Room.back||P):P;return[p.x,p.y]},
  /* ---- 小的 ---- */
  step(dt){this.mt-=dt;if(this.mt<=0){this.mt=.12;if(!this.on&&S&&S.flags.intro==2&&(Mode.is('walk')||Mode.is('sit')))this.small()}if(this.on){this.t-=dt;if(this.t<=0){this.t=.4;this.live()}}},
  small(){const c=$('minic');if(!this.mi){this.img();return}const W=c.width,H=c.height,x=c.getContext('2d'),n=envC?envC.night:0;x.drawImage(this.mi,0,0,W,H);if(n>.02){x.fillStyle=`rgba(24,34,86,${.42*n})`;x.fillRect(0,0,W,H)}
    const dot=(u,v,r,f)=>{x.beginPath();x.arc(MX(u)*W,MY(v)*H,r,0,7);x.fillStyle=f;x.fill();x.lineWidth=2.4;x.strokeStyle='#4a3526';x.stroke()};
    for(const r of Res.on)if(!r.hidden&&Res.here(r)){const q=!Party.away&&S.day.q&&S.day.q[r.id];if(q&&!q.done&&(!q.on||Quest.ready(r.id)))dot(r.x,r.y,5,'#e6705f')}
    for(const a of Party.g.values()){const h=a.pl&&House[a.pl];dot(h?h.x:a.x,h?h.y:a.y,6.5,'#2c9c95')}
    const g=!Party.away&&S.gl&&Goal.cur&&Goal.cur.at();if(g){const o=g.o||g,X=MX(o.x)*W,Y=MY(o.y)*H,k=1+.18*Math.sin(T*4);x.save();x.translate(X,Y-5);x.scale(k,k);x.beginPath();for(let i=0;i<10;i++){const r=i%2?6:13,a=-Math.PI/2+i*Math.PI/5;x[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}x.closePath();x.lineJoin='round';x.lineWidth=5;x.strokeStyle='#4a3526';x.stroke();x.fillStyle='#ffd24a';x.fill();x.restore()}
    const[mx,my]=this.me();dot(mx,my,7.5,'#fff');x.beginPath();x.arc(MX(mx)*W,MY(my)*H,3.6,0,7);x.fillStyle='#e6705f';x.fill()},
  /* ---- 大的 ---- */
  open(){if(this.on)return;if(!Mode.is('walk')&&!Mode.is('sheet')&&!Mode.is('sit'))return;if(Mode.is('sheet'))UI.close();if(Mode.is('sit'))stand();if(!Mode.is('walk'))return;P.stop();this.on=1;this.sel=null;Mode.set('map');const v=$('mapv');v.hidden=false;const im=$('mimg');if(!im.getAttribute('src'))im.src='art/isle.webp'+VQ;this.list();this.fit();this.pins();this.live()},
  close(){if(!this.on)return;this.on=0;this.P.clear();$('mapv').hidden=true;Mode.set('walk')},
  box(){const r=$('mwin').getBoundingClientRect();return[r.width,r.height]},
  fit(){const[w,h]=this.box();this.w0=Math.min(w/.93,h/.94*1.3091);this.s=1;const W=this.w0;this.x=w/2-W*.507;this.y=h/2-W/1.3091*.508;this.lay()},
  zoom(k,cx,cy){const[w,h]=this.box();if(cx==null){cx=w/2;cy=h/2}const s=clamp(this.s*k,1,5),q=s/this.s;this.x=cx-(cx-this.x)*q;this.y=cy-(cy-this.y)*q;this.s=s;this.lay()},
  center(u,v,s){const[w,h]=this.box();if(s)this.s=Math.max(this.s,s);const W=this.w0*this.s;this.x=w/2-MX(u)*W;this.y=h/2-MY(v)*W/1.3091;this.lay()},
  lay(){$('mpins').classList.remove('lv');const[w,h]=this.box(),W=this.w0*this.s,H=W/1.3091,pad=(a,b,c)=>b*.93<a?a/2-b*.507:clamp(c,a-b*.985,-b*.035);this.x=pad(w,W,this.x);this.y=pad(h,H,this.y);const m=$('mimg');m.style.width=W+'px';m.style.transform=`translate(${this.x}px,${this.y}px)`;$('mwin').classList.toggle('far',this.s<1.7);for(const q of this.L)this.put(q)},
  put(q){const W=this.w0*this.s;q.e.style.transform=`translate(${Math.round(this.x+MX(q.x)*W+(q.dx||0))}px,${Math.round(this.y+MY(q.y)*W/1.3091+(q.dy||0))}px)`;const l=q.main&&q.e.lastChild;if(l){const w=l.offsetWidth/2+8,X=this.x+MX(q.x)*W,[bw]=this.box();l.style.translate=Math.round(Math.max(0,w-X)+Math.min(0,bw-w-X))+'px 0'}},
  pin(cls,x,y,o){const e=el('button','mp '+cls),q=Object.assign({e,x,y},o);e.onclick=ev=>{ev.stopPropagation();if(this.moved)return;Snd.fx('tick');this.pick_(q)};this.L.push(q);$('mpins').append(e);this.put(q);return q},
  /* 建築、居民、朋友、目標、小事、自己 */
  pins(){const b=$('mpins');b.textContent='';this.L=[];const aw=Party.away,pl=(n,x,y,big,c)=>{const q=this.pin('pl'+(big?' b':''),x,y,{n,at:()=>({x:c?c[0]:x,y:c?c[1]:y})});q.e.textContent=n};
    for(const h of HOUSES){const d=h.door||[0,.9];pl(h.id=='home'?aw?`${S.name}的家`:'我的家':h.name.replace('慢慢島',''),h.x,h.y+.35,['home','shop','museum','flower','light','farm'].includes(h.id),[h.x+d[0],h.y+d[1]+.5])}
    pl('碼頭',36,54.6,1,[36,54]);if(S.farm&&S.farm.ok||!aw)pl('田',14.9,38.4,1,[14.9,37]);if(S.stall&&S.stall.ok)pl('菜攤',STX,STY+.3,0,[STX,STY+1]);pl('裁縫車',TLX,TLY+.3,0,[TLX,TLY+1.1]);pl('大榕樹',36,29.6,0,[36,31.4]);
    if(typeof Pets!='undefined'&&Pets.box){const q=this.pin('ob',Pets.box.x,Pets.box.y,{n:'紙箱裡有動靜',at:()=>({x:Pets.box.x,y:Pets.box.y+.9,o:Pets.box})});q.e.append(ic('p_box',30))}
    for(const r of Res.on){const met=aw||S.flags['met_'+r.id],q=this.pin('rs',r.x,r.y,{r,n:met?r.R.n:'還沒認識的人',at:()=>Where.one(r.id)});q.e.style.setProperty('--c',r.R.c);const f=ic(r.id+'_f',34);q.e.append(f);if(!met)q.e.classList.add('un')}
    for(const a of Party.g.values()){const q=this.pin('fr',a.x,a.y,{a,n:a.n,at:()=>({x:a.x,y:a.y+.6})});q.e.append(ic('wh_'+a.id+'_f',34),el('span','',a.n))}
    if(!aw){(S.gl&&S.gl.n>1?S.day.tasks:[]).forEach((t,i)=>{if(t.done||!TASKS[t.i])return;const G=Tasks.goal(t),p=G.at();if(!p)return;const o=p.o||p;const q=this.pin('tk',o.x,o.y,{G,n:G.t,at:G.at,dx:(i-1)*13});q.e.append(ic(G.i,24));q.tk=t});const G=S.gl&&Goal.pick(),p=G&&G.at();if(p){const o=p.o||p,q=this.pin('go',o.x,o.y,{G,n:G.t,at:G.at,main:1});q.e.append(ic('i_star',40),el('span','',G.t))}}
    const[x,y]=this.me(),q=this.pin('me',x,y,{me:1,n:'你在這裡'});q.e.append(ic('wh_'+P.id+'_f',38))},
  /* 會走動的，跟著動 */
  live(){const seen=[],B=$('mpins');B.classList.add('lv');clearTimeout(this.lt);this.lt=setTimeout(()=>B.classList.remove('lv'),380);for(const q of this.L){if(q.r){const h=q.r.hidden||!Res.here(q.r)||q.r.inside;q.e.hidden=!!h;if(h)continue;q.x=q.r.x;q.y=q.r.y;const d=!Party.away&&S.day.q&&S.day.q[q.r.id];q.e.classList.toggle('bang',!!(d&&!d.done&&(!d.on||Quest.ready(q.r.id))));let k=0;for(const[x,y]of seen)if(hyp(x-q.x,y-q.y)<1.6)k++;seen.push([q.x,q.y]);q.dx=k*17;q.dy=-k*5}else if(q.a){const h=q.a.pl&&House[q.a.pl];q.x=h?h.x:q.a.x;q.y=h?h.y:q.a.y}else if(q.me)[q.x,q.y]=this.me();else if(q.G){const p=q.at();if(p){const o=p.o||p;q.x=o.x;q.y=o.y}}else continue;this.put(q)}},
  /* 點了什麼：下面那一欄變成它 */
  pick_(q){for(const o of this.L)o.e.classList.toggle('s',o===q);this.sel=q;const[,h]=this.box();this.list();const[,k]=this.box();if(k!=h){this.y+=(k-h)/2;if(q&&!q.me){const W=this.w0*this.s,Y=this.y+MY(q.y)*W/1.3091;if(Y<70||Y>k-50)this.y+=k/2-Y}this.lay()}},
  go(q){const G=q.G||{id:'map',t:q.n,i:'i_map',how:q.r?q.n+'在這裡':`到「${q.n}」了`,n:1,v:()=>0,at:q.at};this.close();Goal.go(Object.assign({},G,{free:1}))},
  list(){const b=$('mlist');b.textContent='';const row=(i,n,s,c,f,act)=>{const l=el('div','ml '+c);l.append(ic(i,c=='go'?38:28));const t=el('div');t.append(el('b','',n));if(s)t.append(el('small','',s));l.append(t);if(act){const k=el('button','btn'+(c=='go'||c=='mk'?' m':''),act);k.onclick=e=>{e.stopPropagation();f()};l.append(k)}b.append(l);return l};
    const q=this.sel;if(q&&!q.me&&!q.main){row(q.G?q.G.i:q.r?'e_note':q.a?'i_heart':'i_map',q.n,q.G?q.G.how:q.r?this.what(q.r):'','mk',()=>this.go(q),q.G?'帶我去':'走過去')}
    if(Party.away){if(!q)row('i_map','點地圖上的地方，就會走過去','','',null,'');return}
    const M=this.L.find(q=>q.main),G=S.gl&&Goal.pick();if(G){const[v,n]=Goal.prog(G),l=row(G.i,G.t,(n>1?`${v}/${n}　`:'')+G.how,'go',()=>{this.close();Goal.go()},'帶我去');l.onclick=()=>{const m=this.L.find(q=>q.main);if(m){this.center(m.x,m.y,2.2)}};l.prepend(ic('i_star',26))}
    if(S.gl&&S.gl.n>1)for(const t of S.day.tasks){if(t.done||!TASKS[t.i])continue;const g=Tasks.goal(t),n=Tasks.n(t),l=row(g.i,g.t+(n>1?`（${Math.min(t.c,n)}/${n}）`:''),'','tk',()=>{this.close();Goal.go(g)},'去');l.onclick=()=>{const m=this.L.find(q=>q.tk===t);if(m){this.center(m.x,m.y,2.2);this.pick_(m)}}}},
  what(r){if(r.asleep)return'在睡覺';const q=S.day.q&&S.day.q[r.id];if(!Party.away&&q&&!q.done&&!q.on)return'有事想拜託你';return WHERE[r.slot&&r.slot[2]]||'在散步'},
  /* 手指：拖、捏、點空地 */
  bind(){const w=$('mwin'),xy=e=>{const r=w.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
    $('mini').onclick=()=>{Snd.fx('open');this.open()};$('mapx').onclick=()=>{Snd.fx('tick');this.close()};$('mzi').onclick=()=>this.zoom(1.6);$('mzo').onclick=()=>this.zoom(1/1.6);$('mzm').onclick=()=>{const[x,y]=this.me();this.center(x,y,2.4)};
    w.addEventListener('pointerdown',e=>{if(e.target.closest('.mz'))return;this.P.set(e.pointerId,xy(e));if(this.P.size==1){this.moved=0;this.dn=xy(e);this.dt=performance.now();this.onpin=!!e.target.closest('.mp')}});
    w.addEventListener('pointermove',e=>{const o=this.P.get(e.pointerId);if(!o)return;const n=xy(e);if(this.P.size==1){if(!this.moved&&hyp(n[0]-this.dn[0],n[1]-this.dn[1])<7)return;if(!this.moved){this.moved=1;try{w.setPointerCapture(e.pointerId)}catch(_){}}this.x+=n[0]-o[0];this.y+=n[1]-o[1];this.P.set(e.pointerId,n);this.lay()}else{const[a,b]=[...this.P.values()],d0=hyp(a[0]-b[0],a[1]-b[1]);this.P.set(e.pointerId,n);const[c,d]=[...this.P.values()],d1=hyp(c[0]-d[0],c[1]-d[1]);this.moved=1;this.x+=(c[0]+d[0]-a[0]-b[0])/2;this.y+=(c[1]+d[1]-a[1]-b[1])/2;if(d0>8)this.zoom(d1/d0,(c[0]+d[0])/2,(c[1]+d[1])/2)}});
    const up=e=>{if(!this.P.delete(e.pointerId))return;if(e.type=='pointerup'&&!this.moved&&!this.onpin&&!this.P.size&&performance.now()-this.dt<500){const[a,b]=xy(e),W=this.w0*this.s,x=(a-this.x)/W*72,y=((b-this.y)/W*1.3091-.5)/.0153+30;if(Map2.land(x,y)>0||onDeck(x,y)){for(const q of this.L)if(q.tmp){q.e.remove()}this.L=this.L.filter(q=>!q.tmp);const q=this.pin('dot',x,y,{tmp:1,n:'這裡',at:()=>({x,y})});Snd.fx('tick');this.pick_(q)}else this.pick_(null)}setTimeout(()=>{if(!this.P.size)this.moved=0},0)};w.addEventListener('pointerup',up);w.addEventListener('pointercancel',up);
    w.addEventListener('wheel',e=>{e.preventDefault();this.zoom(Math.exp(-e.deltaY*.0016),...xy(e))},{passive:false});
    addEventListener('keydown',e=>{if(!this.on){if(e.key=='n'&&Mode.is('walk')&&!/INPUT|TEXTAREA/.test(e.target.tagName))this.open();return}if(e.key=='Escape'||e.key=='n'){e.preventDefault();e.stopImmediatePropagation();this.close()}},true);addEventListener('resize',()=>{if(this.on)this.fit()})},
  /* 居民那一頁上面的小張：點了就放大 */
  card(b){const d=el('button','mcard'),im=el('img');im.src='art/isle.webp'+VQ;im.alt='';d.setAttribute('aria-label','打開地圖');const z=el('u');z.append(im);d.append(z);const at=(x,y,n,c)=>{const e=el('i','mf');e.style.left=clamp(MX(x)*100,4,96)+'%';e.style.top=clamp(MY(y)*100,6,96)+'%';if(c)e.style.setProperty('--c',c);e.append(ic(n,26));z.append(e)};for(const r of Res.on)if(!r.hidden&&Res.here(r)&&(Party.away||S.flags['met_'+r.id]))at(r.x,r.y,r.id+'_f',r.R.c);for(const a of Party.g.values()){const h=a.pl&&House[a.pl];at(h?h.x:a.x,h?h.y:a.y,'wh_'+a.id+'_f','#cfeee9')}const[x,y]=this.me();at(x,y,'wh_'+P.id+'_f','#fff3c4');d.append(el('span','','放大'));d.onclick=()=>{Snd.fx('open');this.open()};b.append(d)}};
