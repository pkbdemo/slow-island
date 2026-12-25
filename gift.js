'use strict';
/* 見面禮：每座島有一樣名產，見到朋友就送一份；也能從包包挑東西包起來，當面送。
   東西先從送的人身上拿走，對方收下才算數；沒收下、斷線了，就還回來。 */
const SPEC={
 sunc:{n:'太陽餅',note:'吃的時候要用手接。不接的話，整座島都是屑屑。'},
 nougat:{n:'牛軋糖',note:'咬下去就不能講話了。適合話多的人。'},
 mochi:{n:'麻糬',note:'吃完嘴巴旁邊會有一圈白粉。每個人都有，所以沒有人會說。'},
 iron:{n:'鐵蛋',note:'越滷越小顆，越小越有咬勁。跟里長伯的脾氣相反。'},
 bsug:{n:'黑糖糕',note:'盒子上寫「請三天內吃完」。通常撐不過今天。'},
 pnut:{n:'花生酥',note:'花生被敲到沒有脾氣，就變成這個。'},
 mangod:{n:'芒果乾',note:'把夏天曬乾，冬天拿出來吃。'},
 tea:{n:'高山茶',note:'泡開以後，整間屋子都會慢下來。'},
 cowt:{n:'牛舌餅',note:'跟牛沒有關係。里長伯親自確認過了。'},
 yolk:{n:'蛋黃酥',note:'裡面藏了一顆夕陽。'},
 puff:{n:'米香',note:'做的時候會「碰」一聲。買的人跟賣的人都會嚇一跳。'},
 roe:{n:'烏魚子',note:'烤一下，切薄一點。切太厚會被長輩念。'}};
for(const i in SPEC)Object.assign(SPEC[i],{buy:260,p:90,e:1});addAll(SPEC,'spec','y_');KN.spec='名產';
const WRAPS=['紅花布','藍染布','牛皮紙'];for(let i=1;i<4;i++)IT['wrap'+i]={id:'wrap'+i,k:'wrap',n:'禮物',f:'y_gift'+i,p:0};
/* 每位居民各有一樣特別喜歡的 */
for(const[r,i]of[['bear','yolk'],['cat','roe'],['magpie','mochi'],['pangolin','bsug'],['deer','sunc'],['monkey','pnut'],['buffalo','tea'],['spoonbill','iron'],['dog','puff']])RES[r].like.push(i);
const hex=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(b=>b.toString(16).padStart(2,'0')).join('');
const NOGIFT=['parcel','book','key','cam','letter','coin','weed'];
const Gift={out:{},q:[],done:new Set(),cur:null,
  day:()=>{const d=new Date();return`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`},
  uid(m){return m.uid||(m.uid=hex(5))},
  ok:v=>typeof v=='string'&&/^[0-9a-f]{6,16}$/.test(v)?v:'',
  /* 今天還沒送過見面禮的朋友 */
  due(a){if(!a.uid||a.zz)return false;const g=Me().gd;return!(g&&g.d==this.day()&&g.u[a.uid])&&!Object.values(this.out).some(o=>o.m&&o.uid==a.uid)},
  /* ---------- 朋友簿：來過、去過的朋友 ---------- */
  met(a){if(!a||!a.uid)return;const m=Me(),F=m.fr=m.fr||{},f=F[a.uid]=F[a.uid]||{c:0,d:''};Object.assign(f,{n:a.n,q:{l:a.id,o:a.wear,h:a.hue,a:a.hatId||'',g:a.hhue||0}});if(f.d!=this.day()){f.d=this.day();f.c++}const K=Object.keys(F);if(K.length>40)delete F[K.sort((x,y)=>new Date(F[x].d)-new Date(F[y].d))[0]];Save.soon()},
  /* ---------- 送 ---------- */
  meet(a){const m=Me();if(!m.sp){this.choose(()=>{if(Party.g.has(a.pi))this.meet(a)});return}this.send(a,m.sp,1,{m:1,w:1+hash(this.uid(m))%3})},
  send(a,id,n,o){if(!Party.link||Object.keys(this.out).length>5)return;const m=Me(),g=hex(4);if(!o.m){if(o.s){if((m.store[id]||0)<n)return;m.store[id]-=n;if(!m.store[id])delete m.store[id]}else if(!Bag.take(id,n))return;(m.go=m.go||{})[g]=[id,n,o.s?1:0]}this.out[g]={to:a.pi,uid:a.uid,name:a.n,id,n,m:o.m?1:0,s:o.s?1:0,t:T};Save.now();Party.post(a.pi,{t:'gf',g,id,n,m:o.m?1:0,w:o.w});P.lookAt(a);this.lift('wrap'+o.w,1500);Snd.fx('paper');UI.toast(`拿給${a.n}了，等對方收下`,'y_gift'+o.w,2600)},
  /* 舉起來一下子 */
  lift(id,ms,then){const I=IT[id];Mode.set('get');P.stop();P.dir='f';P.pose='y';P.held=I.f;P.heldH=I.k=='furn'?Math.min(1.5,I.h):.8;P.jump(.5);Pals.rod(5,[id,0]);clearTimeout(this.lt);this.lt=setTimeout(()=>{P.held=null;P.pose=null;if(Mode.is('get')&&$('catch').hidden)Mode.set('walk');then&&then()},ms)},
  back(g,msg){const o=this.out[g];if(!o)return;delete this.out[g];const m=Me();if(!o.m){if(m.go)delete m.go[g];if(o.s)m.store[o.id]=(m.store[o.id]||0)+o.n;else Bag.add(o.id,o.n)}if(msg)UI.toast(msg,IT[o.id].f,3200);Save.soon()},
  /* 存檔裡還有送到一半的，就拿回來 */
  fix(s){if(!s||!s.go)return;for(const g in s.go)if(!this.out[g]){const[id,n,st]=s.go[g]||[];delete s.go[g];if(!has(IT,id))continue;if(st)s.store[id]=(s.store[id]||0)+n;else{const b=s.bag.find(b=>b.id==id&&b.n+n<=30);if(b)b.n+=n;else s.bag.push({id,n})}}},
  /* ---------- 對方的回覆、收到的禮物 ---------- */
  got(d,f){const a=Party.g.get(f),g=typeof d.g=='string'?d.g.slice(0,12):'';if(!g)return;const o=this.out[g];
    if(d.t=='gy'){if(!o||o.to!=f)return;delete this.out[g];const m=Me();if(m.go)delete m.go[g];if(o.m){const t=this.day();if(!m.gd||m.gd.d!=t)m.gd={d:t,u:{}};if(o.uid)m.gd.u[o.uid]=1}m.tot.gift++;Tasks.hit('gift');Snd.fx('get2');P.emote('heart',2);if(a)Fx.hearts(a,4);UI.toast(`${o.name}收下了`,IT[o.id].f,2600);Save.now();return}
    if(d.t=='gn'){if(o&&o.to==f){if(a)a.gno=1;this.back(g,`${o.name}說先不要，拿回來了`)};return}
    if(d.t=='gz'){this.q=this.q.filter(q=>q.g!=g);if(this.cur&&this.cur.g==g){this.cur=null;const k=$('knock');if(k.p=='gf'){k.hidden=true;k.p=null;Party.knock()}}return}
    if(!a)return;if(this.done.has(g)){Party.post(f,{t:'gy',g});return}const n=num(d.n)|0,I=has(IT,d.id)&&IT[d.id];if(!I||n<1||n>999||NOGIFT.includes(d.id)||['wall','floor','wrap','coin'].includes(I.k)||this.q.length>7){Party.post(f,{t:'gn',g});return}this.q.push({g,f,id:d.id,n:I.k=='spec'&&d.m?1:n,m:d.m?1:0,w:clamp(num(d.w)|0,1,3),n_:a.n,uid:a.uid});this.next()},
  next(){const k=$('knock');if(this.cur||!k.hidden||!this.q.length)return;const d=this.cur=this.q.shift(),a=Party.g.get(d.f);if(!a){this.cur=null;this.next();return}Snd.fx('bell');navigator.vibrate&&navigator.vibrate(40);k.p='gf';k.hidden=false;k.textContent='';const i=ic('y_gift'+d.w,92);i.classList.add('gbox');k.append(i);const t=el('div'),r=el('div','row'),y=el('button','btn m','收下'),n=el('button','btn o','先不要'),end=()=>{k.hidden=true;k.p=null;this.cur=null;Party.knock()};t.append(el('b','',d.m?`${a.n}帶了見面禮給你`:`${a.n}送你一份禮物`),el('small','',d.m?'對方島上的名產':'用'+WRAPS[d.w-1]+'包得很整齊'));
    y.onclick=()=>{if(this.cur!==d)return;if(IT[d.id].k!='furn'&&!Bag.room(d.id)){Snd.fx('no');UI.toast('背包滿了，先清一格出來','i_bag',2600);return}end();this.take(d,a)};n.onclick=()=>{Snd.fx('tick');end();Party.post(d.f,{t:'gn',g:d.g})};r.append(y,n);t.append(r);k.append(t)},
  take(d,a){const m=Me(),I=IT[d.id];this.done.add(d.g);if(I.k=='furn')m.store[d.id]=(m.store[d.id]||0)+d.n;else Bag.add(d.id,d.n);let first=0;if(I.k=='spec'){const x=m.dex[d.id]=m.dex[d.id]||{n:0,t:Date.now(),w:[]};first=x.n?0:1;x.n+=d.n;if(d.m&&!(x.w=x.w||[]).includes(a.n))x.w=[...x.w,a.n].slice(-6);if(d.m&&a.uid&&m.fr&&m.fr[a.uid])m.fr[a.uid].sp=d.id}Save.now();Party.post(d.f,{t:'gy',g:d.g});
    /* 包裹從他手上飛過來，打開 */
    const go=()=>{Snd.fx('paper');Fx.spark(P.x,P.y,2.3,12);Snd.fx('get');this.lift(d.id,2100);P.emote('heart',2);Farm.card(null,d.m?`${a.n}的島的名產：${I.n}`:`${a.n}送的：${I.n}${d.n>1?' ×'+d.n:''}`,(I.note||I.say||'')+(first?'（記在圖鑑裡了）':I.k=='furn'?'（放進收納櫃了）':''),[I.f],7,d.m&&this.due(a)?['回送一份',()=>{if(Party.g.has(a.pi)&&(Mode.is('walk')||Mode.is('get')))this.meet(a)}]:null)};
    if(a.pl==Party.here()&&hyp(a.x-P.x,a.y-P.y)<9){Fx.add({f:'y_gift'+d.w,x:a.x,y:a.y+.03,z:2.1,vx:(P.x-a.x)/.55,vy:(P.y-a.y)/.55,vz:2.9,g:10.5,h:.72,life:.55,fo:.98});Snd.fx('swish');setTimeout(go,540)}else go()},
  step(){for(const g in this.out){const o=this.out[g];if(!Party.link||!Party.g.has(o.to)){this.back(g,Party.link?`${o.name}走遠了，禮物先收回來`:'');continue}if(T-o.t>50){Party.post(o.to,{t:'gz',g});this.back(g,`${o.name}沒有空收，先拿回來了`)}}if(this.q.length&&!this.cur)this.next()},
  /* 離開、關港：沒送成的拿回來，還沒打開的退回去 */
  stop(){for(const g in this.out){const o=this.out[g];if(Party.link)Party.post(o.to,{t:'gz',g});this.back(g)}for(const d of[...this.q,...(this.cur?[this.cur]:[])])if(Party.link)Party.post(d.f,{t:'gn',g:d.g});this.q=[];this.cur=null;const k=$('knock');if(k.p=='gf'){k.hidden=true;k.p=null}},
  /* ---------- 選名產 ---------- */
  choose(cb){const m=Me(),b=UI.sheet('你的島有什麼名產？');b.append(el('p','','選一樣，見到朋友就送這個。選好之後，里長伯會寫在公告欄上，下個月才能換。'));const det=el('div','det'),g=el('div','grid');b.append(det,g);const show=(id,c)=>{g.querySelectorAll('.s').forEach(e=>e.classList.remove('s'));c.classList.add('s');const I=IT[id];det.textContent='';det.append(ic(I.f,92));const t=el('div'),y=el('button','btn m','就是這個');t.append(el('h3','',I.n),el('p','',I.note));y.onclick=()=>{m.sp=id;m.spd=this.day().split('-').slice(0,2).join('-');Save.soon();Snd.fx('stamp');UI.close();Farm.card('buffalo',`本島的名產：${I.n}`,'「經過投票，結果是這個。……投票的人只有你。」',[I.f],6);cb&&setTimeout(cb,350)};t.append(y);det.append(t)};const K=Object.keys(SPEC);for(const id of K){const c=UI.cell(id,0);c.onclick=()=>{Snd.fx('tick');show(id,c)};g.append(c)}const i0=K.indexOf(m.sp)>=0?K.indexOf(m.sp):hash(this.uid(m))%K.length;show(K[i0],g.children[i0])},
  can(){const m=Me();return!m.sp||m.spd!=this.day().split('-').slice(0,2).join('-')},
  /* ---------- 從包包挑東西送 ---------- */
  pack(a,tab='bag'){const m=Me(),b=UI.sheet(`送${a.n}一份禮物`,[['bag','口袋'],['store','家具']],tab,k=>this.pack(a,k)),st=tab=='store',L=(st?Object.keys(m.store).map(id=>({id,n:m.store[id]})):m.bag.map(q=>({id:q.id,n:Bag.n(q.id)})).filter((q,i,A)=>A.findIndex(p=>p.id==q.id)==i)).filter(q=>has(IT,q.id)&&q.n>0&&!NOGIFT.includes(q.id));
    if(!L.length){b.append(el('p','',st?'收納櫃是空的。':'口袋裡沒有可以送的東西。'));return}const det=el('div','det'),g=el('div','grid');b.append(det,g);let n=1,w=this.w||1;
    const show=(q,c)=>{g.querySelectorAll('.s').forEach(e=>e.classList.remove('s'));c&&c.classList.add('s');const I=IT[q.id];n=Math.min(n,q.n);det.textContent='';det.append(ic(I.f,92));const t=el('div');t.append(el('h3','',I.n));if(q.n>1){const r=el('div','row stp'),k=el('b','',n+' 個'),set=v=>{n=clamp(v,1,q.n);k.textContent=n+' 個';Snd.fx('tick')};for(const[x,f]of[['－',()=>set(n-1)],[0,0],['＋',()=>set(n+1)],['全部',()=>set(q.n)]]){if(!x){r.append(k);continue}const e=el('button','btn o',x);e.onclick=f;r.append(e)}t.append(r)}
      const ws=el('div','wrs');for(let i=1;i<4;i++){const e=el('button',i==w?'s':'');e.append(ic('y_gift'+i,46));e.setAttribute('aria-label',WRAPS[i-1]);e.onclick=()=>{w=this.w=i;Snd.fx('paper');show(q,c)};ws.append(e)}const y=el('button','btn m','包起來送出去');y.onclick=()=>{UI.close();if(!Party.g.has(a.pi))return;this.send(a,q.id,n,{w,s:st})};t.append(ws,y);det.append(t)};
    L.forEach((q,i)=>{const c=UI.cell(q.id,q.n);c.onclick=()=>{Snd.fx('tick');n=1;show(q,c)};g.append(c);if(!i)show(q,c)})},
  /* ---------- 朋友簿 ---------- */
  book(b){const F=Object.values(Me().fr||{}).sort((x,y)=>new Date(y.d)-new Date(x.d));if(!F.length)return;b.append(el('p','sec',`別座島的朋友（${F.length}）`));for(const f of F){const l=el('div','li'),t=el('span');l.append(Wear.pic(Wear.clean(f.q||{}),58));t.append(el('b','',f.n),el('small','',`見過 ${f.c} 次，上次是 ${f.d.split('-').slice(1).join('/')}`));if(f.sp)t.append(el('small','',`島上的名產是${IT[f.sp].n}`));l.append(t);if(f.sp)l.append(ic(IT[f.sp].f,44));b.append(l)}}};
