'use strict';
/* 無人菜攤：把菜擺上去，居民路過會自己拿、自己投錢。比賣給吉桑多三成，但是要慢慢等。
   關掉遊戲也會賣；你在旁邊的時候，看得到他們走過來。 */
const STX=22.1,STY=37.1,SLOTS=6,BUYT=27e4;               // 位置、可以擺幾種、幾毫秒賣掉一個（種類越多，客人越多）
const BUYSAY={bear:['拿了{c}。明天早餐你就知道了。','剛好缺{c}。謝謝。'],cat:['路過。……拿了{c}。錢在罐子裡，自己數。','{c}。不是我要吃的。……是我要吃的。'],
 magpie:['我買了{c}！我還寫了收據給我自己！','{c}賣得好好喔！我已經跟大家說了！'],pangolin:['我、我有放錢。真的有。可以檢查。','{c}跟說明牌一樣，有寫清楚就很好。'],
 deer:['{c}很開心被選上。','我挑了最小的那一個。它一直在看我。'],monkey:['沒有人顧喔？膽子很大！……我有投啦，多投一塊！','{c}我買回去研究研究，看你怎麼種的！'],
 buffalo:['各位鄉親，{c}很甜。這是廣告，我自己要寫的。','買了{c}。走回家的路上想睡覺，坐在你的攤子旁邊睡了。'],spoonbill:['帶了{c}上船。海上沒有菜攤。','船要開了，來不及說謝謝。所以寫在這裡。'],dog:['晚上買的，怕吵到你，錢輕輕放的。','{c}很好。燈塔有一個小爐子，剛好可以煮。']};
/* 新搬來的東西要有地方放：擋到的家具收進收納櫃，花和樹還給背包 */
function clearSpot(s,x,y,w,d){const L=[];s.out=s.out.filter(q=>{const I=IT[q.id];if(!I||Math.abs(q.x-x)>(w+(I.w||1))/2||q.y<y-d||q.y>y+.8)return true;s.store[q.id]=(s.store[q.id]||0)+1;L.push(I.n);return false});s.garden=s.garden.filter(q=>{if(Math.abs(q.x-x)>w/2+.4||q.y<y-d||q.y>y+.7)return true;const i=q.k=='t'?(TREES[q.t]||{}).fruit:'s:'+q.id;if(i&&IT[i]){const b=s.bag.find(b=>b.id==i&&b.n<30);if(b)b.n++;else s.bag.push({id:i,n:1});L.push(IT[i].n)}return false});if(L.length)setTimeout(()=>UI.toast(`擋到路的「${L.slice(0,2).join('」「')}」${L.length>2?'等 '+L.length+' 樣':''}先幫你收起來了`,'n_shelf',4600),4200);return L.length}
const Stall={t:0,
  get s(){return S.stall||(S.stall={ok:0,g:[],m:0,t:Date.now()+Farm.sk,l:[],n:0})},
  can:id=>IT[id]&&(IT[id].k=='veg'||IT[id].k=='fruit'||IT[id].k=='dish'),
  price:id=>Math.round(sellPrice(id)*1.3),
  left(){return this.s.g.reduce((a,b)=>a+b.n,0)},
  every(){return BUYT*(1-.1*(this.s.g.length-1))},
  /* 誰買：喜歡這樣東西的人比較常來 */
  who(id,live){const L=Object.keys(RES).filter(i=>S.flags['met_'+i]&&Res.here({id:i})&&(!live||(r=>!r.hidden&&!r.nap&&!r.hold&&!r.inside&&!r.ghost&&!r.asleep&&Talk.r!==r&&hyp(r.x-STX,r.y-STY)<30)(Res.by[i])));if(!L.length)return live?null:'monkey';const F=L.filter(i=>RES[i].like.includes(id));return F.length&&Math.random()<.45?pick(F):pick(L)},
  sell(r,q){const s=this.s,I=IT[q.id];q.n--;if(q.n<=0)s.g.splice(s.g.indexOf(q),1);s.m+=this.price(q.id);s.n++;const l=s.l.find(e=>e[0]==r&&e[1]==q.id&&!e[4]);if(l)l[2]++;else{s.l.unshift([r,q.id,1,Math.random()*2|0,0]);if(s.l.length>5)s.l.length=5}Save.soon();return I},
  step(dt){this.t-=dt;if(this.t>0||!S||S.flags.intro!=2||Party.away)return;this.t=2.5;const f=S.farm,s=this.s,now=Farm.now();if(!f||!f.ok)return;
    if(!s.ok){if(f.tot>=12&&Mode.is('walk')&&!GL.V.ind&&$('fcard').hidden){s.ok=1;s.t=now;if(clearSpot(S,STX,STY,2.8,1.2)){resetOut();for(const q of S.out)outAdd(q);Garden.build()}this.build();Snd.fx('get');Fx.puff(STX,STY,14,[.9,.82,.66]);Farm.card('monkey','田邊多了一個菜攤','「這攤子我倉庫放很久了，借你啦！不用顧，菜擺上去，大家會自己投錢。賣不掉的，再拿來賣我！」',['v_jar'],8);Save.soon()}return}
    if(!s.g.length){s.t=now;return}if(this.go)return;const due=Math.floor((now-s.t)/this.every());if(due<1)return;
    const near=!GL.V.ind&&hyp(P.x-STX,P.y-STY)<15&&!document.hidden&&(Mode.is('walk')||Mode.is('farm')||Mode.is('sit'));
    if(near&&due<3){const q=pick(s.g),r=this.who(q.id,1);if(r){this.come(Res.by[r],q);return}}
    let k=Math.min(due,this.left(),400);s.t+=due*this.every();while(k>0&&s.g.length){const q=pick(s.g),r=this.who(q.id);for(let n=Math.min(q.n,k,1+(Math.random()*4|0));n-->0;k--)this.sell(r,q)}if(near)Snd.fx('coin')},
  /* 走過來、看一看、投錢、帶走 */
  come(r,q){const s=this.s,k=this.go=r.id+T;const done=()=>{if(this.go!=k)return;this.go=null};r.go(STX+rand(-.8,.5),STY+.95,()=>{if(!s.g.includes(q)||r.talk){s.t=Farm.now()-this.every()*.5;done();return}r.wait=5;r.dir='b';const n=Math.min(q.n,1+(Math.random()*3|0)),p=this.price(q.id);r.emote('idea',1.2);setTimeout(()=>{if(!s.g.includes(q)){done();return}s.t=Farm.now();for(let i=0;i<n&&s.g.includes(q);i++)this.sell(r.id,q);Snd.fx('coin');Fx.add({f:'i_coin',x:STX+1,y:STY+.1,z:2,vz:1.2,g:3.4,h:.42,life:.9,fo:.6});Fx.add({f:IT[q.id].f,x:r.x,y:r.y+.05,z:r.H*.75,vz:1.5,h:.6,life:1.1,fo:.6});r.emote('heart',1.8);r.dir='f';UI.toast(`${RES[r.id].n}買了 ${n} ${IT[q.id].k=='dish'?'份':'個'}${IT[q.id].n}`,'v_jar',2600);done()},1300)});if(!r.path)done();else setTimeout(done,30000)},
  /* ---------- 擺在島上 ---------- */
  build(){if(this.o){unput(this.o);this.o=null}const s=S.stall;if(!s||!s.ok)return;this.o=put({k:'stall',f:'h_stall',x:STX,y:STY,H:3.05,r:.55,sh:1,bw:2.4});if(typeof Nav!='undefined'&&Nav.g)Nav.build()},
  draw(){const s=S&&S.stall;if(!s||!s.ok||!this.o||Math.abs(GL.V.cx-STX)>16||Math.abs(GL.V.cy-STY)>20)return;s.g.slice(0,SLOTS).forEach((q,i)=>{const n=Math.min(3,Math.ceil(q.n/4)),x=STX-1.0+i*.33+(i>2?.12:0);for(let j=0;j<n;j++)GL.item({f:fr(IT[q.id].f),x:x+(j-(n-1)/2)*.12,y:STY+.02,z:1.32+(j%2)*.05,h:.4,ax:.5,by:STY+.03+j*.001})});if(s.m>0)GL.item({f:fr('i_coin'),x:STX+.98,y:STY+.02,z:1.93+Math.abs(Math.sin(T*2.4))*.1,h:.3,ax:.5,by:STY+.05})},
  act(ad){const s=S.stall;if(!s||!s.ok)return;const d=hyp(P.x-STX,P.y-(STY+.7));if(d<1.6)ad(d,.7,{icon:s.m?'v_jar':'v_basket',label:Party.away?'看看菜攤':s.m?'菜攤有錢了':'菜攤',o:this.at||(this.at={x:STX,y:STY+.05}),z:3.1,go:()=>Party.away?UI.note(s.g.length?`攤子上擺著${s.g.map(q=>IT[q.id].n).join('、')}。旁邊寫著：「自己拿，自己投。{h}」`.replace('{h}',Party.hname):'攤子上空空的，罐子倒是擦得很乾淨。'):this.open()})},
  /* ---------- 介面 ---------- */
  open(){const s=this.s,b=UI.sheet('無人菜攤');
    if(s.m){const r=el('button','li jar'),t=el('span');r.append(ic('v_jar',62));t.append(el('b','',`${s.m.toLocaleString()} 貝幣`),el('small','','罐子裡的錢'));r.append(t,el('span','p','收起來'));r.onclick=()=>{coin(s.m);s.m=0;for(const l of s.l)l[4]=1;Snd.fx('cash');Save.soon();this.open()};b.append(r)}
    for(const[r,id,n,k]of s.l.filter(l=>!l[4]).slice(0,4)){const l=el('div','li memo'),t=el('span');l.append(ic(r+'_f',46));t.append(el('b','',`${RES[r].n}　${IT[id].n} ×${n}`),el('small','',`「${BUYSAY[r][k].replace('{c}',IT[id].n)}」`));l.append(t);b.append(l)}
    b.append(el('p','sec',s.g.length?`攤子上（再點一下可以拿回來）`:'攤子上是空的。點下面的東西，就會擺上去'));if(s.g.length){const g=el('div','grid');for(const q of[...s.g]){const c=UI.cell(q.id,q.n);c.onclick=()=>{if(!Bag.room(q.id)){Snd.fx('no');UI.toast('背包滿了','i_bag');return}Snd.fx('tick');s.g.splice(s.g.indexOf(q),1);Bag.add(q.id,q.n);this.open()};g.append(c)}b.append(g)}
    const L=S.bag.filter(q=>this.can(q.id));b.append(el('p','sec',L.length?'背包裡可以賣的':'背包裡沒有可以擺的。田裡的菜、樹上的水果都可以拿來賣'));const g=el('div');for(const q of L){const l=el('button','li'+(s.g.length>=SLOTS&&!s.g.some(e=>e.id==q.id)?' no':'')),t=el('span');l.append(ic(IT[q.id].f,54));t.append(el('b','',`${IT[q.id].n} ×${q.n}`),el('small','',`一個 ${this.price(q.id)}，賣給吉桑是 ${sellPrice(q.id)}`));l.append(t,el('span','p','擺上去'));l.onclick=()=>this.add(q);g.append(l)}b.append(g);
    b.append(el('p','sec','居民路過會自己拿、自己投錢。關掉遊戲也會賣。種類越多，客人越多。'))},
  add(q){const s=this.s,e=s.g.find(e=>e.id==q.id);if(!e&&s.g.length>=SLOTS){Snd.fx('no');UI.toast(`只擺得下 ${SLOTS} 種`,'v_basket');return}if(!s.g.length)s.t=Farm.now();const n=q.n;Bag.take(q.id,n);if(e)e.n+=n;else s.g.push({id:q.id,n});Snd.fx('drop');Save.soon();this.open()},
  pack(){const s=S.stall;return s&&s.ok?{g:s.g.map(q=>[q.id,Math.min(q.n,99)]),m:s.m?1:0}:0},
  see(o){const g=o&&Array.isArray(o.g)?o.g.filter(q=>Array.isArray(q)&&has(IT,q[0])&&this.can(q[0])).slice(0,SLOTS).map(q=>({id:q[0],n:clamp(num(q[1])|0,1,99)})):[];return{ok:o&&o.g?1:0,g,m:o&&o.m?1:0,t:Date.now(),l:[],n:0}}};
