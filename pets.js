'use strict';
/* 貓和狗：紙箱裡的六隻小傢伙。跟著你走、撿球、找東西、送魚到門口。朋友看得到你的寵物，牠們會一起玩。
   不用餵也不會生病，忘記牠也沒關係。牠只會更想你。 */
const PETS={
 d1:{k:'dog',n:'黑色的小狗',nm:'小黑',d:'走路會踩到自己的腳。踩到了，會回頭看是誰。'},
 d2:{k:'dog',n:'黃色的小狗',nm:'阿黃',d:'覺得每個人都是好朋友。到目前為止，都沒有猜錯。'},
 d3:{k:'dog',n:'虎斑小狗',nm:'小虎',d:'長得很兇。叫一聲，自己會先嚇到。'},
 c1:{k:'cat',n:'橘色的小貓',nm:'橘子',d:'吃飯的時候很認真。其他時候，都在等吃飯。'},
 c2:{k:'cat',n:'黑白的小貓',nm:'襪子',d:'四隻腳都穿了白襪子。有一隻穿得比較高。'},
 c3:{k:'cat',n:'三花的小貓',nm:'花花',d:'對什麼都沒有興趣。可是會一直看你在做什麼。'}};
const PMAX_=3,PLV=[0,6,16,32,56,90];
Object.assign(IT,{bone:{id:'bone',k:'misc',n:'寵物餅乾',f:'y_bone',buy:40,p:10,note:'狗吃骨頭形狀的，貓吃小魚乾。牠們會自己分好。'},pball:{id:'pball',k:'misc',n:'皮球',f:'c_pball',buy:120,p:30,note:'丟出去，狗會撿回來。貓會看著它滾。'}});
FURN.pbed={n:'寵物窩',buy:600,h:1.0,w:1.25,d:.6,say:'中間凹下去一塊，還是溫的。'};FURN.pbowl={n:'寵物碗',buy:240,h:.5,w:.95,d:.4,say:'水是剛換的。'};IT.pbed=Object.assign({id:'pbed',k:'furn',f:'n_pbed'},FURN.pbed);IT.pbowl=Object.assign({id:'pbowl',k:'furn',f:'n_pbowl'},FURN.pbowl);
/* 居民看到牠的時候會說的話 */
const PETW={
 bear:{dog:['牠叫{p}？……好名字。{p}吃飽沒？'],cat:['牠一直看我的圍裙。……口袋裡有小魚乾。不要說出去。']},
 cat:{dog:['……叫牠不要一直聞我。……尾巴也不行。'],cat:['這麼小，走路要看路。……我是在跟{p}講，不是跟你講。']},
 magpie:{dog:['好可愛！{p}剛剛追了我三圈！我贏了！'],cat:['牠在看我的尾巴……牠在看我的尾巴！叫牠不要看我的尾巴！']},
 pangolin:{dog:['牠、牠也會挖洞！挖得……很有熱情。'],cat:['{p}剛剛睡在我的說明牌上面。沒關係，我再寫一張。']},
 deer:{dog:['{p}在花園裡跑的時候，花都笑得東倒西歪。'],cat:['牠聞了每一朵花，然後選了一朵，坐在旁邊。跟我一樣。']},
 monkey:{dog:['這隻會看店嗎？會的話我請牠！一天一塊餅乾！'],cat:['招財貓！來，坐門口！賺的錢分你一成！']},
 buffalo:{dog:['{p}早上陪我巡了一圈田。比我認真。'],cat:['牠睡在我背上。我站了一個下午，不敢動。']},
 spoonbill:{dog:['牠看海的樣子，像在等船。……我認得那個樣子。'],cat:['船上以前也有一隻貓。牠現在是別座島的島主。']},
 dog:{dog:['我小時候，也跑這麼快。……慢慢跑，路很長。'],cat:['{p}昨天爬上燈塔，坐在我旁邊，什麼都沒說。剛剛好。']}};
class Pet extends Actor{
  constructor(q,own){super('pt_'+q.i,own?own.x-.7:4,own?own.y+.15:3);Object.assign(this,{q,own,k:PETS[q.i].k,hue:q.h||0,wide:.62,st:'follow',t:0,idle:0,stuck:0,wt:rand(2,6),seed:Math.random()*9})}
  /* 跑起來是八格連續的腳步 */
  frame(){if(this.lie)return'z';if(this.mv>.25)return'r'+Math.floor((this.ph/TAU%1+1)%1*8)%8;return this.sit?'f':'s'}
  /* 走一步：室內室外都會繞過東西，真的被卡住就穿過去 */
  move(dt,tx,ty,sp){const dx=tx-this.x,dy=ty-this.y,d=hyp(dx,dy);if(d<.06){this.mv=Math.max(0,this.mv-dt*8);return d}const s=Math.min(sp,d/dt*.9);let nx=this.x+dx/d*s*dt,ny=this.y+dy/d*s*dt;if(!this.pass){const a=GL.V.ind?Room.collide(nx,ny,.14):collide(nx,ny,.16);nx=a[0];ny=a[1];if(!GL.V.ind&&!dry(nx,ny)){nx=this.x;ny=this.y}}const m=hyp(nx-this.x,ny-this.y);if(m<s*dt*.35)this.stuck+=dt;else this.stuck=Math.max(0,this.stuck-dt*2);if(this.stuck>.55)this.pass=1;if(Math.abs(nx-this.x)>.002)this.flip=nx>this.x;this.dir='s';this.x=nx;this.y=ny;this.ph+=dt*(6+s*2.6);this.mv=Math.min(1,this.mv+dt*9);return d}
  calm(dt){this.mv=Math.max(0,this.mv-dt*8);if(!this.mv)this.ph=0}
  wake(){if(this.lie){this.lie=0;this.jump(.5)}this.sit=0;this.idle=0}
  air(dt){if(this.z>0||this.vz>0){this.vz-=11*dt;this.z+=this.vz*dt;if(this.z<=0){this.z=0;this.vz=0;this.sq=.16}}this.sq*=Math.exp(-dt*9);if(this.emoT>0){this.emoT-=dt;if(this.emoT<=0)this.emo=null}}
  step(dt){this.air(dt);const o=this.own;this.t-=dt;
    if(this.st=='ball'){this.fetch(dt);return}if(this.st=='find'){this.seek(dt);return}
    if(!o){this.home(dt);return}
    const d=hyp(o.x-this.x,o.y-this.y),go=(o.mv||0)>.12;if(d>13){this.x=o.x-(o.flip?-.8:.8);this.y=o.y+.1;this.pass=0;return}
    if(go||d>3.05){if(this.lie||this.sit)this.wake();this.idle=0;this.wp=null;const fx=o.dir=='s'?(o.flip?-1:1):.55*(this.seed>4.5?1:-1),fy=o.dir=='b'?.75:o.dir=='f'?-.62:.14,tx=o.x+fx*(1+this.ord*.55),ty=o.y+fy*(1+this.ord*.3),e=hyp(tx-this.x,ty-this.y);if(e>.28||d>1.9)this.move(dt,tx,ty,clamp(e*2.6,1.4,d>4?6.4:5.2));else this.calm(dt);if(d<1.5&&this.pass&&(GL.V.ind||free(this.x,this.y,.14))){this.pass=0;this.stuck=0}return}
    /* 你停下來，牠就坐下；再久一點，就睡著了 */
    this.idle+=dt;if(this.wp){if(this.move(dt,this.wp[0],this.wp[1],1.5)<.12||this.stuck>.5){this.wp=null;this.stuck=0;this.pass=0;this.sit=1;this.wt=rand(3,8)}return}
    {const p=this.ord&&!this.lie&&this.idle<9&&Pets.a.find(p=>p!==this&&p.own===o&&Math.abs(p.x-this.x)<.82&&Math.abs(p.y-this.y)<.95);if(p){const k=this.x>=p.x?1:-1,L=[[k*1.02,.06],[-k*1.02,.06],[k*1.02,-.45],[-k*1.02,-.45],[k*1.02,.45],[-k*1.02,.45]].map(q=>[p.x+q[0],p.y+q[1]]).filter(q=>hyp(q[0]-o.x,q[1]-o.y)>.6&&hyp(q[0]-o.x,q[1]-o.y)<2.9&&(GL.V.ind||free(q[0],q[1],.15)&&dry(q[0],q[1]))).sort((a,b)=>hyp(a[0]-o.x,a[1]-o.y)-hyp(b[0]-o.x,b[1]-o.y))[0];if(L){this.wp=L;this.sit=0;return}}}
    this.calm(dt);this.sit=this.idle>.5?1:0;if(this.lie){if(Math.random()<dt*.25)this.emote('zzz',2.4);return}this.wt-=dt;if(this.idle>13+this.seed*2){this.lie=1;this.emote('zzz',2.4)}else if(this.wt<0&&this.idle>2){this.wt=rand(4,9);const a=rand(0,TAU),r=rand(.8,1.7),x=o.x+Math.cos(a)*r,y=o.y+Math.sin(a)*r*.8;if(GL.V.ind||free(x,y,.2)&&dry(x,y)){this.wp=[x,y];this.sit=0}}else if(Math.random()<dt*.06)this.emote(pick(['note','heart','spark']),1.5)}
  /* 在家裡自己玩 */
  home(dt){if(this.wp){if(this.move(dt,this.wp[0],this.wp[1],1.3)<.12||this.stuck>.5){this.stuck=0;this.pass=0;this.bed=this.wp[2];this.wp=null;this.sit=1;this.wt=this.bed?rand(20,40):rand(4,11)}return}this.calm(dt);this.wt-=dt;if(this.bed||Clock.h>=22||Clock.h<6)this.lie=1;if(this.lie&&Math.random()<dt*.2)this.emote('zzz',2.4);if(this.wt<0){this.lie=0;this.sit=0;const b=Room.items.find(q=>q.id=='pbed'&&!Pets.a.some(p=>p!==this&&p.bed===q));if(b&&Math.random()<.45)this.wp=[b.x,b.y+.03,b];else this.wp=[rand(1,Room.w-1),rand(1.4,Room.d-.6)];this.bed=null}}
  /* 撿球 */
  fetch(dt){const b=this.ball,o=this.own;if(!b||!o){this.st='follow';return}this.wake();if(!this.held){const d=this.move(dt,b.x,b.y,this.k=='dog'?5.6:4);if(d<.35&&b.z<.3){if(this.k=='dog'){this.held='c_pball';this.heldH=.32;b.gone=1;Snd.fx('pop')}else{this.st='follow';this.ball=null;this.sit=1;this.idle=.6;this.wt=4;this.emote('q',1.6);UI.toast(`${this.q.n}看了球一眼，又看了你一眼。`,'e_q',3000)}}}else{const d=this.move(dt,o.x+.5,o.y+.25,5);if(d<.4||hyp(o.x-this.x,o.y-this.y)<.9){this.held=null;this.st='follow';this.ball=null;this.emote('heart',1.8);Bag.add('pball');Pets.love(this,1,'ball');Pets.voice(this)}}if(this.stuck>2){this.stuck=0;this.pass=1}}
  /* 找到東西了：跑過去，坐著等你來 */
  seek(dt){const f=this.f,o=this.own;if(!f||!o||GL.V.ind){this.st='follow';this.f=null;return}this.wake();const d=this.move(dt,f.x,f.y,4.4);if(d<.2){this.sit=1;this.calm(dt);f.t+=dt;f.b-=dt;if(f.b<0){f.b=2.2;this.emote('bang',1.2);Pets.voice(this)}if(hyp(o.x-this.x,o.y-this.y)<1.45){this.st='follow';this.f=null;Pets.found(this,f)}else if(f.t>22||hyp(o.x-this.x,o.y-this.y)>12){this.st='follow';this.f=null}}}
  draw(T){const z=this.z;if(this.bed&&this.lie)this.z=.3;const o=super.draw(T);this.z=z;return o}}
const Pets={a:[],fr:new Map(),ball:null,ct:260,sh:0,pt:0,
  mine(){const m=Me();return m.pet=m.pet||[]},
  lv(q){let l=0;for(let i=0;i<PLV.length;i++)if((q.p||0)>=PLV[i])l=i;return l},
  /* 跟著你的、在家裡的 */
  sync(){const home=GL.V.ind&&Room.id=='home'&&!Party.away,L=this.mine(),a=[];let n=0;for(const q of L){const w=q.w?P:home?null:undefined;if(w===undefined)continue;let p=this.a.find(p=>p.q===q&&p.own===w);if(!p){p=new Pet(q,w);if(!w){p.x=rand(1.2,Room.w-1.2);p.y=rand(1.6,Room.d-.8)}}p.hue=q.h||0;p.ord=w?n++:0;a.push(p)}this.a=a},
  all(){const L=[...this.a];for(const[i,A]of this.fr){const f=Party.g.get(i);if(f&&f.pl==Party.here()&&!f.zz)L.push(...A)}return L},
  love(p,n,why){const q=p.q;if(!this.mine().includes(q))return;const d=q.d&&q.d.k==Clock.key()?q.d:q.d={k:Clock.key()};if(d[why]>=(why=='pat'?3:why=='ball'?5:4))return;d[why]=(d[why]||0)+1;const a=this.lv(q);q.p=(q.p||0)+n;const b=this.lv(q);if(b>a){setTimeout(()=>{Snd.fx('fan');Farm.card(null,`${q.n}更喜歡你了`,PETS[q.i].k=='dog'?['','會坐下等你了。','叫名字會跑過來。','丟球會撿得更遠。','會幫你找東西，找得更勤快。','睡著的時候，腳會動。牠夢到你了。'][b]:['','願意讓你摸肚子了。三秒。','會跟在你後面，假裝是順路。','早上會放一條魚在門口。','會把好一點的魚留給你。','睡著的時候會打呼。牠很放心。'][b],['pt_'+q.i+'_f'],7)},700)}Save.soon()},
  voice(p){Snd.fx(p.k=='dog'?'bark':'meow')},
  pat(p){const mine=this.mine().includes(p.q);P.lookAt(p);p.wake();p.sit=1;p.idle=.6;p.flip=P.x>p.x;p.emote('heart',1.8);p.jump(.45);Fx.hearts(p,3);this.voice(p);p.pt=T;if(mine){this.love(p,1,'pat');const L=PETS[p.q.i].k=='dog'?[`${p.q.n}的尾巴搖到看不見了。`,`${p.q.n}把頭放在你手上，很重，很信任你。`,`${p.q.n}翻過來了。肚子。`]:[`${p.q.n}呼嚕呼嚕。`,`${p.q.n}用頭頂了你一下。`,`${p.q.n}假裝沒感覺，可是沒有走開。`];UI.toast(pick(L),'pt_'+p.q.i+'_f',2600)}else{UI.toast(`摸摸${p.q.n}`,'pt_'+p.q.i+'_f',2000);if(p.own&&p.own.pi!=null)Party.post(p.own.pi,{t:'kk',b:{a:'np'}})}},
  /* 丟球 */
  throw_(p){if(!Bag.take('pball',1))return;const dx=P.dir=='s'?(P.flip?1:-1):rand(-.3,.3),dy=P.dir=='b'?-1:P.dir=='f'?1:rand(-.2,.2);let R=5.2;while(R>1.4&&!(GL.V.ind?P.x+dx*R>.5&&P.x+dx*R<Room.w-.5&&P.y+dy*R*.8>.6&&P.y+dy*R*.8<Room.d-.3:dry(P.x+dx*R,P.y+dy*R*.8)&&free(P.x+dx*R,P.y+dy*R*.8,.2)&&!onDeck(P.x+dx*R,P.y+dy*R*.8)))R-=.4;const t=.85;this.ball={x:P.x,y:P.y+.02,z:1.3,vx:dx*R/t,vy:dy*R*.8/t,vz:3.6,t:0};Snd.fx('swish');P.jump(.4);p.ball=this.ball;setTimeout(()=>{if(p.ball){p.wake();p.st='ball';p.emote('bang',.9);this.voice(p)}},260)},
  treat(p){if(!Bag.take('bone',1)){Snd.fx('no');UI.toast('沒有餅乾了，柑仔店有賣','y_bone',2600);return}Snd.fx('eat');p.wake();p.emote('heart',2);p.jump(.6);Fx.hearts(p,4);this.love(p,3,'eat');UI.toast(`${p.q.n}吃得好認真。`,'y_bone',2400)},
  /* 找到的東西 */
  look(p){const L=(S.day.lost||[]).filter(l=>S.day.q[l.q]&&S.day.q[l.q].on&&!S.day.q[l.q].got&&!S.day.q[l.q].done&&hyp(l.x-P.x,l.y-P.y)<16);let f=null;if(L.length&&!Party.away)f={x:L[0].x+.4,y:L[0].y+.2,lost:1};else for(let i=0;i<60&&!f;i++){const a=rand(0,TAU),r=rand(3,6),x=P.x+Math.cos(a)*r,y=P.y+Math.sin(a)*r*.8;if(free(x,y,.4)&&dry(x,y)&&!onDeck(x,y,.3)&&Map2.soil(x,y)<=0)f={x,y}}if(!f)return;Object.assign(f,{t:0,b:0});p.f=f;p.st='find';p.stuck=0;p.emote('bang',1.2);this.voice(p);UI.toast(`${p.q.n}聞到什麼了，跟過去看看`,'e_bang',3200)},
  found(p,f){Snd.fx('dig');Fx.puff(p.x,p.y,9,[.62,.48,.34]);if(f.lost){UI.toast(`${p.q.n}：汪！（在這附近）`,'e_idea',3000);this.love(p,1,'find');return}const r=Math.random(),lv=this.lv(p.q),id=r<.05+lv*.012?pick(Object.keys(OLD)):r<.3?pick(['cowrie','star','glass','sdollar','scallop']):r<.5?pick(['wood','stone']):r<.62?'bone':null;setTimeout(()=>{if(id&&Bag.add(id)){UI.got(id,1);UI.toast(`${p.q.n}找到了${IT[id].n}`,IT[id].f,3000)}else{const c=pick([30,50,80,120]);coin(c);UI.toast(`${p.q.n}挖到 ${c} 貝幣`,'i_coin',3000)}Snd.fx('get');p.emote('heart',1.8)},420);this.love(p,1,'find');Me().pf={k:Clock.key(),n:(Me().pf&&Me().pf.k==Clock.key()?Me().pf.n:0)+1}},
  /* 早上，貓會放一條魚在門口 */
  morning(){if(Party.away||!S||S.flags.intro!=2)return;const c=this.mine().find(q=>PETS[q.i].k=='cat'&&this.lv(q)>=2);if(!c||c.gk==Clock.key()||Clock.h<5)return;c.gk=Clock.key();const m=Clock.m,L=Object.keys(FISH).filter(i=>FISH[i].m.includes(m)&&!FISH[i].rare&&!FISH[i].safe&&FISH[i].p<(this.lv(c)>=4?1400:600));const f=pick(L);Drops.add(f,24.9,45,{keep:1,h:.55});setTimeout(()=>UI.toast(`門口有一條${IT[f].n}。${c.n}坐在旁邊，看別的地方。`,'pt_'+c.i+'_f',5200),3600);Save.soon()},
  /* ---------- 紙箱 ---------- */
  box:null,
  boxed(){if(Party.away||!S||S.flags.intro!=2||(S.flags.days||0)<2&&!(S.gl&&S.gl.n>=8))return false;const L=this.mine();return L.length<PMAX_&&(!L.length||L.some(q=>this.lv(q)>=1))},
  build(){if(this.box){unput(this.box);this.box=null}if(this.boxed())this.box=put({k:'petbox',f:'p_box',x:26.35,y:45.1,H:1.0,r:.42,sh:1})},
  adopt(){const L=this.mine(),R=Object.keys(PETS).filter(i=>!L.some(q=>q.i==i)),b=UI.sheet('紙箱');b.append(el('p','',L.length?`箱子裡還有 ${R.length} 隻。${L[0].n}也探頭看了一下。`:'箱子旁邊貼著一張紙：「撿到的，一共六隻。我家睡不下。看有沒有人想要家人。——里長伯」'));const det=el('div','det'),g=el('div','grid');b.append(det,g);const show=(i,c)=>{g.querySelectorAll('.s').forEach(e=>e.classList.remove('s'));c.classList.add('s');det.textContent='';det.append(ic('pt_'+i+'_f',104));const t=el('div'),y=el('button','btn m','帶牠回家');t.append(el('h3','',PETS[i].n),el('p','',PETS[i].d));y.onclick=()=>this.name(i);t.append(y);det.append(t)};for(const i of R){const c=el('button','cell');c.append(ic('pt_'+i+'_f',62));c.setAttribute('aria-label',PETS[i].n);c.onclick=()=>{Snd.fx(PETS[i].k=='dog'?'bark':'meow');show(i,c)};g.append(c)}show(R[0],g.children[0])},
  name(i,q){const b=UI.sheet(q?'換一個名字':'幫牠取一個名字');b.append(el('p','',q?'牠會習慣的。':'一到六個字。叫幾次，牠就記住了。'));const d=el('div','det');d.append(ic('pt_'+i+'_f',110));const t=el('div'),n=el('input'),y=el('button','btn m','就叫這個');n.maxLength=6;n.value=q?q.n:PETS[i].nm;n.className='pname';n.autocomplete='off';y.onclick=()=>{const v=Party.name(n.value).slice(0,6)||PETS[i].nm;if(q){q.n=v;Save.soon();this.sheet(q);return}const L=this.mine(),e={i,n:v,h:0,w:1,p:0,t:Date.now()};if(L.filter(z=>z.w).length>=2)e.w=0;L.push(e);UI.close();this.sync();this.build();Snd.fx('fan');const p=this.a.find(p=>p.q===e);if(p){p.x=26.4;p.y=45.6;p.emote('heart',2.4);p.jump(.8);this.voice(p)}Farm.card('buffalo',`${v}跟你回家了`,'「登記好了。從今天起，牠是本里的里民。」',['pt_'+i+'_f'],8);Bag.add('bone',3);if(!L.some(z=>z!==e))Bag.add('pball',1);Save.now();this.share(1)};t.append(n,y);d.append(t);b.append(d)},
  /* ---------- 牠的那一頁 ---------- */
  sheet(q){const b=UI.sheet(q.n),D=PETS[q.i],p=this.a.find(p=>p.q===q),lv=this.lv(q),d=el('div','det');d.append(ic('pt_'+q.i+'_f',112));const t=el('div'),h=el('small','hearts');for(let i=1;i<6;i++){const k=ic('i_heart',18);if(i>lv)k.classList.add('off');h.append(k)}t.append(el('h3','',q.n),h,el('p','',D.d),el('p','mm',`一起住了 ${Math.max(1,Math.ceil((Date.now()-q.t)/864e5))} 天`));d.append(t);b.append(d);
    const r=el('div','row'),B=(n,c,f)=>{const e=el('button','btn'+(c?' '+c:''),n);e.onclick=f;r.append(e)};if(p&&p.own===P||p&&GL.V.ind){B(`餵餅乾（${Bag.n('bone')}）`,'m',()=>{UI.close();this.treat(p)});if(p.own===P)B(Bag.n('pball')?'丟球':'丟球（沒有球）','',()=>{if(!Bag.n('pball')){Snd.fx('no');UI.toast('皮球在柑仔店有賣','c_pball',2400);return}UI.close();this.throw_(p)})}
    B(q.w?'留在家裡':'帶牠出門','o',()=>{if(!q.w&&this.mine().filter(z=>z.w).length>=2){Snd.fx('no');UI.toast('一次帶兩隻出門，手就滿了','e_sweat',2600);return}q.w=q.w?0:1;Save.soon();this.sync();this.share(1);UI.close();UI.toast(q.w?`${q.n}跟上來了`:`${q.n}在家等你`,'pt_'+q.i+'_f',2400)});B('換名字','o',()=>this.name(q.i,q));b.append(r,el('p','sec','領巾的顏色'));const w=el('div','sw');for(const[c,hu]of HUES){const e=el('button',(q.h||0)==hu?'s':'');e.style.background=c;e.setAttribute('aria-label','領巾顏色');e.onclick=()=>{q.h=hu;Snd.fx('pick');Save.soon();this.sync();this.share(1);[...w.children].forEach(k=>k.classList.toggle('s',k===e))};w.append(e)}b.append(w)},
  /* 居民名單最上面 */
  rows(b){const L=this.mine();if(!L.length)return;b.append(el('p','sec','我的家人'));for(const q of L){const l=el('button','li'),h=el('small','hearts'),lv=this.lv(q),t=el('span');l.append(ic('pt_'+q.i+'_f',56));for(let i=1;i<6;i++){const k=ic('i_heart',17);if(i>lv)k.classList.add('off');h.append(k)}t.append(el('b','',q.n),h,el('small','',q.w?'跟著你':'在家裡'));l.append(t);l.onclick=()=>{Snd.fx('tick');this.sheet(q)};b.append(l)}},
  /* 居民看到牠 */
  async word(t){const p=this.a.find(p=>p.own===P),W=PETW[t.id],D=S.day.pl=S.day.pl||{};if(!p||!W||D[t.id]||S.flags['pw_'+t.id+p.k]&&Math.random()<.7)return;D[t.id]=1;S.flags['pw_'+t.id+p.k]=1;t.r.lookAt(p);p.emote('note',1.6);await t.say(pick(W[p.k]).replace(/\{p\}/g,p.q.n),'y');t.r.lookAt(P)},
  act(ad){if(this.box&&!GL.V.ind&&!Party.away){const b=this.box,d=hyp(b.x-P.x,b.y-P.y);if(d<1.5)ad(d,1.2,{icon:'p_box',label:'看看箱子',o:b,z:1.35,go:()=>this.adopt()})}for(const p of this.all()){if(p.st!='follow'||p.mv>.3)continue;const d=hyp(p.x-P.x,p.y-P.y);if(d>1.25)continue;const mine=this.mine().includes(p.q),again=mine&&p.pt&&T-p.pt<6;ad(d,.05,{icon:'pt_'+p.q.i+'_f',label:again?`跟${p.q.n}玩`:`摸摸${p.q.n}`,o:p,z:1.35,go:()=>again?this.sheet(p.q):this.pat(p)})}},
  /* ---------- 朋友的寵物 ---------- */
  share(now){if(!Party.link||!now&&T-this.sh<11)return;this.sh=T;const L=this.mine().filter(q=>q.w).slice(0,2).map(q=>[q.i,q.h||0,q.n]);for(const a of Party.g.values())Party.post(a.pi,{t:'kk',b:{a:'nq',L}})},
  got(d,f){const a=Party.g.get(f);if(!a)return;if(d.a=='np'){const p=this.a.find(p=>p.own===P);if(p){p.wake();p.emote('heart',1.8);Fx.hearts(p,3);UI.toast(`${a.n}摸了${p.q.n}`,'pt_'+p.q.i+'_f',2200)}return}const L=(Array.isArray(d.L)?d.L:[]).slice(0,2).filter(q=>Array.isArray(q)&&has(PETS,q[0])),A=this.fr.get(f)||[];this.fr.set(f,L.map((q,i)=>{let p=A.find(p=>p.q.i==q[0]&&p.own===a);if(!p)p=new Pet({i:q[0]},a);p.q.n=Party.name(q[2]).slice(0,6);p.q.h=p.hue=clamp(num(q[1]),0,9999);p.ord=i;return p}))},
  step(dt){if(!S||S.flags.intro!=2||Mode.is('title'))return;this.pt-=dt;if(this.pt<=0){this.pt=1;this.sync();if(!this.box!=!this.boxed())this.build();if(Party.role)this.share();for(const i of[...this.fr.keys()])if(!Party.g.has(i))this.fr.delete(i)}
    for(const p of this.all())p.step(dt);const b=this.ball;if(b){b.t+=dt;if(b.z>0||b.vz>0){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vz-=9*dt;b.z+=b.vz*dt;if(b.z<=0){b.z=0;b.vz=b.vz<-1.6?-b.vz*.5:0;b.vx*=.6;b.vy*=.6;if(b.vz)Snd.fx('soft')}}if(b.gone)this.ball=null;else if(b.t>3&&!this.a.some(p=>p.ball===b)){Drops.add('pball',b.x,b.y,{keep:1,h:.36});this.ball=null}}
    /* 狗在外面走著走著，會聞到東西 */
    if(Mode.is('walk')&&!GL.V.ind){this.ct-=dt;if(this.ct<=0){this.ct=rand(150,260);const p=this.a.find(p=>p.own===P&&p.k=='dog'&&p.st=='follow'),f=Me().pf;if(p&&!(f&&f.k==Clock.key()&&f.n>=3+(this.lv(p.q)>=4?2:0)))this.look(p)}}},
  draw(){if(Mode.is('sail')||Mode.is('title')||!S||S.flags.intro!=2)return;for(const p of this.all())p.draw(T);const b=this.ball;if(b)GL.item({f:fr('c_pball'),x:b.x,y:b.y,z:b.z+.02,h:.36,by:b.y+.02,ax:.5,ay:0,rot:b.t*6*(b.vx>0?-1:1),sh:.6});if(this.box&&!GL.V.ind&&hyp(P.x-26,P.y-45)<16){const L=Object.keys(PETS).filter(i=>!this.mine().some(q=>q.i==i));for(let k=0;k<Math.min(2,L.length);k++){const i=L[(k+Math.floor(T/7))%L.length],u=Math.sin(T*1.3+k*2.1);GL.item({f:fr('pt_'+i+'_f'),x:26.35+(k?.24:-.22),y:45.02,z:.24+Math.max(0,u)*.16,h:.86,by:45.04+k*.01,ax:.5,rot:Math.sin(T*2+k)*.04})}}}};
{const act=Tailor.act.bind(Tailor);Tailor.act=ad=>{act(ad);Pets.act(ad)}}
TASKS.pet={t:'摸摸你的貓或狗',n:1,if:()=>S.pet&&S.pet.length>0};TDO.pet=[()=>1,()=>{const p=Pets.a.find(p=>p.own===P);return p?{x:p.x,y:p.y,o:p,z:1.3}:Where.door('home')},'走到牠旁邊，按「摸摸」','e_heart',0];{const pat=Pets.pat.bind(Pets);Pets.pat=p=>{pat(p);if(Pets.mine().includes(p.q))Tasks.hit('pet')}}
