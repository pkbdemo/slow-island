'use strict';
/* 里長伯家門口的田：手指滑過去，就播種、澆水、收成。
   菜照真的時間長，關掉遊戲也會長。沒澆水也會長，只是慢一半。
   有些菜是好鄰居，種在隔壁兩邊都會多收一個。 */
const CROP={                                             // c 種子、p 賣價、y 一次收幾個、x 可以收幾次、t 幾分鐘熟、m 當季、H 高、g 小時候的樣子
 bok:{n:'小白菜',c:10,p:24,y:2,t:5,m:ALLM,H:0.95,g:'leaf',note:'二十幾天就能收，是菜園裡最急的一個。在這座島上，它算是異類。'},
 scal:{n:'青蔥',c:16,p:34,y:2,t:12,m:[11,12,1,2,3,4],H:1,g:'grass',note:'買菜會送的那一把。宜蘭三星種的，蔥白特別長。'},
 radi:{n:'白蘿蔔',c:24,p:95,y:1,t:20,m:[11,12,1,2,3],H:1.1,g:'leaf',note:'冬天最甜。天氣冷，它會把澱粉變成糖，免得自己結冰。'},
 corn:{n:'玉米',c:40,p:80,y:2,t:45,m:[10,11,12,1,2,3,4,5],H:1.55,g:'grass',note:'每一根玉米鬚，都連著一顆玉米粒。剝的時候可以一一跟它們道謝。'},
 pean:{n:'花生',c:36,p:45,y:3,t:60,m:[5,6,7,11,12],H:0.95,g:'leaf',note:'開完花會低頭鑽進土裡，把果實生在地下。所以又叫落花生。'},
 basi:{n:'九層塔',c:50,p:42,y:3,x:3,t:90,m:[4,5,6,7,8,9,10],H:1.1,g:'leaf',note:'花一層一層往上疊，像一座塔。三杯雞沒有它不算數。'},
 toma:{n:'番茄',c:70,p:60,y:3,x:3,t:120,m:[11,12,1,2,3,4],H:1.45,g:'leaf',e:1,note:'南部會切盤，沾薑汁醬油。第一次吃的人會愣一下，第二次就自己點了。'},
 cott:{n:'棉花',c:45,p:28,y:4,x:2,t:60,m:[6,7,8,9,10,11],H:1.3,g:'leaf',note:'不是花，是種子穿的毛衣。一朵一朵摘，手會變得很輕。'},
 yam:{n:'地瓜',c:60,p:75,y:3,t:180,m:ALLM,H:0.85,g:'vine',note:'插一段藤就會活。以前的日子，很多人是靠它撐過來的。'},
 stra:{n:'草莓',c:110,p:120,y:3,x:3,t:240,m:[12,1,2,3,4],H:0.95,g:'vine',e:1,note:'身上一粒一粒的，每一粒都是一顆果實。紅的那塊，其實是花托。'},
 pump:{n:'南瓜',c:130,p:620,y:1,t:480,m:[3,4,5,6,7,8,9,10],H:1.1,g:'vine',note:'同一株有公花也有母花。蜜蜂沒來的時候，農夫會自己當媒人。'}};
for(const k in CROP)IT['v:'+k]={id:'v:'+k,k:'veg',n:CROP[k].n,f:'v_'+k,p:CROP[k].p,note:CROP[k].note,e:CROP[k].e,crop:k};
const PAIR=[['radi','bok','蘿蔔往下長，小白菜往上長，誰也不擠誰。'],['corn','pean','花生的根會留住養分，剛好分給很會吃的玉米。'],['toma','basi','九層塔的味道蟲子不喜歡，番茄就少被咬。'],['stra','scal','蔥的味道會擋住蟲，草莓可以安心變紅。'],['pump','corn','南瓜的大葉子遮住地面，玉米腳邊的土就不容易乾。'],['yam','pean','都喜歡鬆鬆的沙土，住在一起很合得來。']];
const MATE={};for(const[a,b]of PAIR){(MATE[a]=MATE[a]||[]).push(b);(MATE[b]=MATE[b]||[]).push(a)}
const SEED0=['bok','scal','radi'],UNL=[                   // 收成幾塊之後，誰會送新種子來
 ['corn',8,'bear','玉米濃湯，少一樣。……你種，我煮。'],['pean',18,'monkey','花生是好東西啦！剝一顆，嘴巴就停不下來！種子算你便宜！'],['toma',30,'magpie','別座島寄來的番茄苗！地址寫錯了，沒有人領！給你！'],['basi',42,'deer','它的香味會幫鄰居趕蟲子。給它找個好位子吧。'],
 ['yam',56,'buffalo','地瓜不用照顧。插下去，睡一覺，它就好了。我都是這樣種的。'],['stra',72,'cat','……路邊撿到的。不是特地去買的。不要誤會。'],['pump',90,'pangolin','南、南瓜可以長到比我大。……我量過了，躲得進去。']];
const LIKEV={bear:'scal',buffalo:'radi',monkey:'pean',magpie:'stra',deer:'basi',pangolin:'pump',dog:'yam',spoonbill:'corn'};for(const r in LIKEV)RES[r].like.push('v:'+LIKEV[r]);RES.cat.hate.push('v:scal');RES.dog.hate.push('v:scal');
TASKS.farm={t:'收成 6 塊菜',n:6,if:()=>S.farm&&S.farm.ok};TASKS.water={t:'幫 6 塊菜澆水',n:6,if:()=>S.farm&&S.farm.ok};
/* 路過田邊的人會說的話 */
const FWORD={bear:['田裡的{c}，長得好。……可以煮湯。我只是說說。','你種菜，我煮菜。這樣島上就不會有人餓。'],
 cat:['你的田晚上有蟲。……我順路看了一下。現在沒有了。','{c}旁邊有腳印。不是我的。……是我的。'],
 magpie:['你的{c}又高了一點！我每天飛過去都有幫你量！','我跟全島說你會種{c}了！大家都在等！'],
 pangolin:['我、我在你的田邊吃了三隻螞蟻。這樣……算幫忙嗎？','{c}的根，在土裡很安靜。我聽過。'],
 deer:['{c}今天心情很好，葉子都是張開的。','我從你的田旁邊走過去，很努力，一片葉子都沒有吃。'],
 monkey:['你的{c}收好了拿來給我，我算你……市價啦！','種菜好啊！土不用錢，太陽也不用錢，這才是生意！'],
 buffalo:['四顆蘿蔔種成一個方塊，記得澆水，它們會……呼……（睡著了）','我去看過你的田了。站著看，沒有睡著。……坐下才睡著的。','{c}長得比高麗菜快。高麗菜有一點難過。'],
 spoonbill:['從海上回來，第一個看到的是你的田。綠色的，很好認。','種菜的人都懂潮汐。急不得，也躲不掉。'],
 dog:['晚上光會掃過你的田。菜應該就不怕黑了。','以前守燈塔，我也種過一盆{c}。它陪我看了很多船。']};
const FX0=11.24,FY0=34.68,CW=1.22,CH=1.14,FC=6,FRW=4,WET=108e5,LEASE=[600,2000];
const PEN=[67,69,72,74,76,79,81,84,86,88,91,93,96],pen=k=>{const n=PEN.length-1,j=k%(2*n);return PEN[j>n?2*n-j:j]};
const Farm={sk:0,mode:null,drag:0,li:-1,kn:0,px:15,rn:-1,t5:0,cnt:{},
  now(){return Date.now()+this.sk},
  get f(){return S.farm||(S.farm={r:2,c:Array(FC*FRW).fill(null),tot:0,un:0,got:{},nb:{},sel:'bok'})},
  row:i=>i/FC|0,
  has(i){return this.row(i)>=FRW-this.f.r},
  pos:i=>[FX0+CW*(i%FC+.5),FY0+CH*((i/FC|0)+.86)],
  /* 作客的時候，島主有的種子和自己帶來的種子都能種 */
  got(k){if(k=='cott')return!!(this.f.cot||Party.away&&Party.bk&&Party.bk.S.farm&&Party.bk.S.farm.cot);const i=UNL.findIndex(u=>u[0]==k),b=Party.away&&Party.bk&&Party.bk.S.farm;return i<0||i<this.f.un||!!b&&i<b.un},
  get sel(){return Party.away?this.gs||'bok':this.f.sel},set sel(k){if(Party.away)this.gs=k;else this.f.sel=k},
  /* ---------- 時間 ---------- */
  mul(q){return(CROP[q.k].m.includes(Clock.m)?1.3:1)*(q.z||1)},
  grown(q,t=this.now()){const d=Math.max(0,t-q.u),w=clamp(q.w-q.u,0,d);return q.a+(w+(d-w)*.5)*this.mul(q)},
  need:q=>CROP[q.k].t*6e4,
  left(q){const t=this.now(),r=(this.need(q)-this.grown(q,t))/this.mul(q);if(r<=0)return 0;const w=Math.max(0,q.w-t);return r<=w?r:w+(r-w)*2},
  stage(q){const p=this.grown(q)/this.need(q);return p>=1?3:p>.55?2:p>.18?1:0},
  wet(q){return q.w>this.now()},
  base(q){const t=this.now();q.a=this.grown(q,t);q.u=t},
  txt(ms){if(ms<45e3)return'再一下就好';const m=Math.ceil(ms/6e4);return m<60?`還要 ${m} 分鐘`:`還要 ${Math.floor(m/60)} 小時${m%60>4?` ${m%60} 分`:''}`},
  sum(){const o={dry:0,ripe:0,free:0,min:1e15,n:0,big:(this.f.big||[]).length};for(let i=0;i<FC*FRW;i++){if(!this.has(i))continue;const q=this.f.c[i];if(!q){o.free++;continue}o.n++;if(q.g)continue;if(this.stage(q)==3)o.ripe++;else{if(!this.wet(q))o.dry++;o.min=Math.min(o.min,this.left(q))}}return o},
  /* ---------- 手指 ---------- */
  cell(px,py){const g=GL.unproject(px,py),c=Math.floor((g.x-FX0)/CW),r=Math.floor((g.y-FY0)/CH);return c<0||r<0||c>=FC||r>=FRW?-1:r*FC+c},
  what(i){const q=this.f.c[i];if(q&&q.g&&!this.dg)return'big';if(this.dg)return q?'dig':'look';return!q?'sow':this.stage(q)==3?'reap':this.wet(q)?'look':'water'},
  down(x,y){this.drag=1;this.mode=null;this.li=-1;this.kn=0;this.poor=0;this.cnt={};this.lx=x;this.ly=y;this.hit(this.cell(x,y),1);this.tool(x,y)},
  move(x,y){if(!this.drag)return;const n=Math.max(1,Math.ceil(hyp(x-this.lx,y-this.ly)/9));for(let i=1;i<=n;i++)this.hit(this.cell(lerp(this.lx,x,i/n),lerp(this.ly,y,i/n)));this.lx=x;this.ly=y;this.tool(x,y)},
  up(){if(!this.drag)return;this.drag=0;$('ftool').hidden=true;const L=Object.entries(this.cnt);if(this.mode=='reap'&&L.length){UI.toast(Party.away?`收進${Party.hname}的背包了。你也分到 ${this.kn} 個，回家就拿得到`:L.map(([k,n])=>`${CROP[k].n} ×${n}`).join('　'),'v_'+L[0][0],Party.away?3400:2200);if(this.kn>5){P.emote('heart',1.4);P.jump(.6)}}
    if(this.mode&&this.mode!='look'){Nav.t=0;UI.tasks();Save.soon();}if(!Party.away)this.unlock();this.panel();if(!this.hold)this.say()},
  hit(i,first){if(i<0||i==this.li)return;this.li=i;if(!this.has(i)){if(first)this.lease(i);return}const a=this.what(i);if(a=='big'){if(!this.mode){this.mode='look';Pull.ask(i)}return}if(!this.mode&&a!='look')this.mode=a;if(a=='look'){if(!this.mode)this.look(i);return}if(a==this.mode){this[a](i,this.f.c[i]);this.px=this.pos(i)[0];this.hop=.18}},
  tool(x,y){const t=$('ftool'),m=this.mode,f=m=='reap'?'v_basket':m=='water'?'i_can':m=='dig'?'i_shovel':m=='sow'?'v_'+this.sel:null;t.hidden=!f;if(!f)return;if(t.f!=f){t.f=f;t.textContent='';t.append(ic(f,58))}t.style.transform=`translate(${x}px,${y}px)`},
  /* 三件事都分成兩半：put、wetten、pick 改田的資料，誰來做都一樣；上面那層管錢、背包和手感 */
  put(i,k){const f=this.f;f.c[i]={k,a:0,u:this.now(),w:0,n:CROP[k].x||1,z:f.tot?1:9};this.puff(i,4);this.mate(i);(this.born=this.born||{})[i]=T},
  puff(i,n){const[x,y]=this.pos(i);Fx.puff(x,y,n,[.55,.40,.28])},
  sow(i){const k=this.sel,c=CROP[k];if(!Party.away){if(S.money<c.c){if(!this.poor){this.poor=1;Snd.fx('no');UI.toast('貝幣不夠買種子了','i_coin')}return}S.money-=c.c;UI.money()}Snd.fx('sow',pen(this.kn++)-12);this.put(i,k);this.tell([0,i,k])},
  drops(i){const[x,y]=this.pos(i);for(let n=0;n<6;n++)Fx.add({f:'dot',x:x+rand(-.4,.4),y:y+rand(-.1,.1),z:rand(.8,1.3),vz:-1.6,g:4,h:rand(.08,.14),life:.4,tint:[.68,.88,1],lit:.6})},
  wetten(q){this.base(q);q.w=this.now()+WET;q.v=1},
  water(i,q){this.wetten(q);if(this.kn++%2==0)Snd.fx('wat');this.drops(i);this.tell([1,i]);if(!Party.away)Tasks.hit('water')},
  reap(i,q){const k=q.k;if(!Party.away&&!Bag.room('v:'+k)){if(!this.poor){this.poor=1;Snd.fx('no');UI.toast('背包滿了。先去賣一些吧','i_bag')}return}Snd.fx('note',pen(this.kn++));navigator.vibrate&&navigator.vibrate(8);const n=this.pick(i);this.cnt[k]=(this.cnt[k]||0)+n;if(Party.away){Party.take(k,1);this.tell([2,i,k])}else Tasks.hit('farm')},
  pick(i){const f=this.f,q=f.c[i],k=q.k,c=CROP[k],n=c.y+(q.b?1:0),[x,y]=this.pos(i);if(!Party.away){Bag.add('v:'+k,n);f.tot++;f.got[k]=(f.got[k]||0)+n}
    this.pop(i,k,n);if(q.b)Fx.add({f:'i_heart',x,y:y+.05,z:1.3,vz:.8,h:.34,life:1,lit:.6});if(this.cut(f,i))(this.born=this.born||{})[i]=T;return n},
  pop(i,k,n){const[x,y]=this.pos(i);for(let j=0;j<n;j++)Fx.add({f:'v_'+k,x:x+(j-(n-1)/2)*.28,y,z:.5,vx:(j-(n-1)/2)*.7,vz:3.6,g:7.5,h:.62,life:.95,fo:.72,rot:rand(-.3,.3),vr:rand(-2,2)});Fx.leaves(x,y,.5,3)},
  /* 還能再收的留著，從一半開始長；收完的就空出來 */
  cut(f,i){const q=f.c[i];if(q.n>1){q.n--;q.a=this.need(q)*.5;q.u=this.now();return 1}f.c[i]=null;return 0},
  /* 客人做的事：自己這邊先畫出來，同時告訴島主；島主確認過才算數，再把新的田傳回來 */
  tell(o){if(!Party.away)return;(this.q_=this.q_||[]).push(o);(this.way=this.way||[]).push([Date.now(),o])},
  flush(){const L=this.q_;if(!L||!L.length||!Party.link||Party.st!='here')return;this.q_=null;Party.link.send({t:'fm',L},Party.host)},
  guest(L,p){const f=S.farm,d={s:0,w:0,r:0,full:0,no:[]},near=!GL.V.ind&&hyp(P.x-15,P.y-36)<13,fx=(n,v)=>{if(near)Snd.fx(n,v)};if(!f||!f.ok||!Array.isArray(L))return d;for(const o of L.slice(0,60)){if(!Array.isArray(o)||!Number.isInteger(o[1])||o[1]<0||o[1]>=FC*FRW||!this.has(o[1]))continue;const i=o[1],q=f.c[i];if(o[0]===0){if(!q&&has(CROP,o[2])){this.put(i,o[2]);fx('sow',pen(p.fk=(p.fk||0)+1)-12);d.s++}}else if(o[0]===1){if(q&&!this.wet(q)&&this.stage(q)<3){this.wetten(q);this.drops(i);p.fk=(p.fk||0)+1;if(p.fk%2)fx('wat');d.w++}}
      else if(o[0]===2&&has(CROP,o[2])){const ok=q&&!q.g&&q.k===o[2]&&this.stage(q)==3,rm=ok&&Bag.room('v:'+q.k);if(!rm){if(ok)d.full=1;d.no.push(o[2]);continue}this.pick(i);fx('note',pen(p.fk=(p.fk||0)+1));d.r++}}
    if(d.s+d.w+d.r){Save.soon();this.unlock();if(Mode.is('farm')&&!this.drag){this.panel();this.hold||this.say()}else UI.tasks()}return d},
  /* 收到島主那邊新的田：先補上自己剛做、對方還沒收到的，再看看哪一塊不一樣，把別人做的事畫出來 */
  sync(n){const o=S.farm,t=Date.now();this.way=(this.way||[]).filter(w=>t-w[0]<1600);for(const[,[a,i,k]]of this.way){const q=n.c[i];if(a===0){if(!q)n.c[i]={k,a:0,u:this.now(),w:0,n:CROP[k].x||1,z:n.tot?1:9,b:0}}else if(a===1){if(q&&!this.wet(q))this.wetten(q)}else if(q&&!q.g&&q.k===k&&this.stage(q)==3)this.cut(n,i)}
    S.farm=n;if(!o||!n.ok)return;for(let i=0;i<FC*FRW;i++){const p=o.c[i],q=n.c[i];if(q&&(!p||p.k!=q.k)){this.puff(i,4);(this.born=this.born||{})[i]=T}else if(q&&this.wet(q)&&!(p.w>this.now()))this.drops(i);else if(p&&this.stage(p)==3&&(!q||this.stage(q)<3)){this.pop(i,p.k,CROP[p.k].y);if(q)(this.born=this.born||{})[i]=T}}if(Mode.is('farm')&&!this.drag&&!this.hold)this.say()},
  dig(i){const[x,y]=this.pos(i);this.f.c[i]=null;Pull.find();Snd.fx('dig');Fx.puff(x,y,6,[.55,.40,.28])},
  look(i){const q=this.f.c[i];this.tg=q?{i,t:2.6}:null;if(q)Snd.fx('tap')},
  /* 種下去的時候看看隔壁是誰 */
  mate(i){const f=this.f,q=f.c[i],c=i%FC;for(const[j,ok]of[[i-1,c>0],[i+1,c<FC-1],[i-FC,1],[i+FC,1]]){const o=ok&&f.c[j];if(!o||!(MATE[q.k]||[]).includes(o.k))continue;q.b=o.b=1;const[x,y]=this.pos(i),[u,v]=this.pos(j),pr=PAIR.find(p=>p.includes(q.k)&&p.includes(o.k)),id=pr[0]+pr[1];for(let n=0;n<3;n++)Fx.add({f:'i_heart',x:(x+u)/2+rand(-.2,.2),y:Math.max(y,v)+.05,z:.6,vz:rand(.6,1.1),h:.26,life:1.1,lit:.6});if(!f.nb[id]){f.nb[id]=1;if(Party.away)Party.take(id,0);Snd.fx('get');this.card(null,`${CROP[pr[0]].n}和${CROP[pr[1]].n}是好鄰居`,pr[2]+'種在隔壁，兩邊都會多收一個。',['v_'+pr[0],'v_'+pr[1]])}}},
  unlock(){const f=this.f,u=UNL[f.un];if(!u||f.tot<u[1])return;f.un++;if(!Party.away)f.sel=u[0];Snd.fx('fan');this.card(u[2],`新種子：${CROP[u[0]].n}`,`「${u[3]}」`,['v_'+u[0]]);this.see=u[0];Save.soon()},
  lease(i){const f=this.f;if(Party.away||this.row(i)!=FRW-f.r-1){Snd.fx('tap');this.say('這幾排是里長伯的高麗菜');return}const p=LEASE[f.r-2];Snd.fx('tick');this.say(`跟里長伯多借一排，${p.toLocaleString()} 貝幣`,'借',()=>{if(S.money<p){Snd.fx('no');this.say(`還差 ${(p-S.money).toLocaleString()} 貝幣。不急，他不會跑`);return}coin(-p);f.r++;Snd.fx('stamp');for(let c=0;c<FC;c++){const[x,y]=this.pos((FRW-f.r)*FC+c);Fx.puff(x,y,6,[.55,.40,.28])}this.card('buffalo','又多了一排','「高麗菜我搬進去了。……它們在我家也會長大，不用擔心。」',['m_cabbage']);this.say();Save.soon()})},
  /* ---------- 進去、出來 ---------- */
  start(){if(!Mode.is('walk'))return;const f=this.f,first=!f.ok&&!Party.away;Mode.set('farm');P.stop();this.dg=0;this.tg=null;this.px=clamp(P.x,FX0+.5,FX0+FC*CW-.5);const e=$('farm');e.hidden=false;e.style.pointerEvents='none';setTimeout(()=>{e.style.pointerEvents=''},380);this.panel();this.say();this.fit();Snd.fx('soft');if(first){f.ok=1;f.un=0;this.card('buffalo','下面兩排借你種','「種子錢放箱子裡就好，我不會數。手指按住，滑過去。……我示範過，示範到一半睡著了。」',['v_hoe'],9);Save.soon()}},
  end(){if(!Mode.is('farm'))return;this.up();$('farm').hidden=true;$('ftag').hidden=true;$('ftool').hidden=true;Cam.lock=null;Cam.zoom=1;Mode.set('walk');P.stop();P.dir='f';UI.hud();Save.soon()},
  /* 鏡頭：把整塊田放進面板以外的地方，後面留一個人站的高度 */
  fit(){const V=GL.V,r=$('farm').getBoundingClientRect(),side=r.left>60,port=V.W<V.H,R=side?r.left:V.W,top=port?104:14,bot=side?V.H-12:r.top-12,U1=V.U/V.zoom,av=bot-top,back=side?1.55:2.1,z=clamp(Math.min(Math.min(R-14,port?600:side?R:V.W*.64)/((FC*CW+.2)*U1),av/((FRW*CH*V.st+back)*U1)),.6,3.2),U=U1*z,g=(FRW*CH*V.st+back)*U,mid=top+(av-g)/2+back*U+FRW*CH*V.st*U/2;Cam.zoom=z;Cam.lock={x:FX0+FC*CW/2+(V.W-R)/2/U,y:FY0+FRW*CH/2-(mid-V.H*V.fy)/(U*V.st)}},
  /* ---------- 每一格 ---------- */
  step(dt){this.t5-=dt;if(this.t5<=0&&S){this.t5=4;const f=S.farm;if(f&&f.ok&&!Party.away){if(Sky.at()=='rain')for(const q of f.c)if(q&&q.w<this.now()+6e5){this.base(q);q.w=this.now()+18e5;q.v=1}const r=this.sum().ripe;if(r!=this.rn){this.rn=r;if(Mode.is('walk'))UI.tasks()}}if(!Party.away&&Mode.is('walk'))Party.unpack()}
    if((this.ft=(this.ft||0)-dt)<=0){this.ft=.1;this.flush()}if(!Mode.is('farm'))return;const dx=this.px-P.x,dy=34.42-(Party.away?.22*Party.i:0)-P.y,d=hyp(dx,dy);if(d>.08){const s=Math.min(d/dt,Math.max(3,Math.min(7,d*5)));P.vx=dx/d*s;P.vy=dy/d*s}else{P.vx=P.vy=0;if(P.mv<.1)P.dir='f'}if(this.hop>0){this.hop-=dt;if(this.hop<=0&&P.z<=0&&d<.6){P.jump(.22);P.sq=.1}}
    if((this.ms=(this.ms||0)-dt)<=0&&!this.drag){this.ms=1;if(!this.hold)this.say()}
    const g=$('ftag'),t=this.tg;if(t){t.t-=dt;const q=this.f.c[t.i];if(t.t<=0||!q){this.tg=null}else{const[x,y]=this.pos(t.i),s=this.stage(q),p=GL.project(x,y,(s==3?CROP[q.k].H:.7)+.35),tx=`${CROP[q.k].n}　${s==3?'熟了':this.txt(this.left(q))}${q.b?'　好鄰居':''}`;if(g.textContent!=tx)g.textContent=tx;g.style.transform=`translate(${clamp(p.x,70,GL.V.W-70).toFixed(1)}px,${p.y.toFixed(1)}px) translate(-50%,-100%)`}}g.hidden=!this.tg},
  draw(E){const f=S.farm,V=GL.V;if(!f||!f.ok||Math.abs(V.cy-37)>22||Math.abs(V.cx-15)>17)return;const t=this.now();for(let i=0;i<FC*FRW;i++){if(!this.has(i))continue;const[x,y]=this.pos(i),q=f.c[i],w=q&&q.w>t;if(FR.soil0)GL.flat({f:FR['soil'+(i*7%4)],x,y:y-.36,h:CH*.98,sx:1.0,ay:.5,ax:.5,tint:w?[.66,.60,.58]:null,flip:i%3==0});if(!q||q.g)continue;
      const s=this.stage(q),c=CROP[q.k],b=this.born&&this.born[i],e=b?clamp((T-b)*4,0,1):1,pop=e<1?.3+.7*e+.35*Math.sin(e*3.14):1,o={x,y,sway:.07,ph:i*1.7,sh:1,shA:.8,by:y};if(s==3){const k=1+.035*Math.sin(T*3+i);if(q.k=='scal'){GL.item(Object.assign({},o,{f:fr('g_scal'),x:x-.27,h:c.H*pop*.94,sx:k,sy:2-k,flip:1}));o.x+=.25}GL.item(Object.assign(o,{f:fr('g_'+q.k),h:c.H*pop,sx:k,sy:2-k}));if(Math.random()<E.dt*.16)Fx.add({f:'e_spark',x:x+rand(-.35,.35),y:y+.05,z:rand(.3,c.H),h:.26,life:.8,lit:1,fin:.3,fo:.5})}else GL.item(Object.assign(o,s?{f:fr('g_'+c.g),h:(s==2?.8:.56)*pop}:{f:fr('m_sprout'),h:.4*pop,sh:0}));if(q.b&&Math.random()<E.dt*.05)Fx.add({f:'i_heart',x,y:y+.05,z:.8,vz:.5,h:.2,life:1.1,lit:.6})}for(const b of f.big||[])Pull.draw(b,E);Pull.over()},
  /* 朋友來的時候，把田的樣子傳過去。時間用島主的錶，差多少再換算 */
  pack(){const f=S.farm;return f&&f.ok?{r:f.r,un:f.un,cot:f.cot?1:0,tot:f.tot?1:0,nb:Object.keys(f.nb),big:(f.big||[]).map(b=>[b.i,b.kg,b.t]),c:f.c.map(q=>q?[q.k,Math.round(q.a),Math.round(q.u),Math.round(q.w),q.n,q.b?1:0,q.z||1]:0)}:0},
  open(o,nt){const F=o&&typeof o=='object'&&Array.isArray(o.c)?o:null,d=this.now()-num(nt),f={ok:F?1:0,r:2,c:[],tot:0,un:0,got:{},nb:{},sel:'bok'};if(F){f.r=clamp(num(F.r)|0,2,FRW);f.un=clamp(num(F.un)|0,0,UNL.length);f.tot=num(F.tot);f.cot=F.cot?1:0;for(const k of Array.isArray(F.nb)?F.nb.slice(0,9):[])f.nb[String(k).slice(0,12)]=1;f.c=F.c.slice(0,FC*FRW).map(q=>Array.isArray(q)&&has(CROP,q[0])?{k:q[0],a:num(q[1]),u:num(q[2])+d,w:num(q[3])+d,n:num(q[4]),b:q[5]?1:0,z:clamp(num(q[6]),1,20)}:null);f.big=(Array.isArray(F.big)?F.big.slice(0,6):[]).filter(b=>Array.isArray(b)&&Number.isInteger(b[0])&&b[0]>=0&&b[0]%FC<FC-1&&b[0]<FC*(FRW-1)&&Pull.cells(b[0]).every(i=>f.c[i])).map(b=>({i:b[0],kg:num(b[1]),t:b[2]==2?2:1}));for(const b of f.big)for(const i of Pull.cells(b.i))f.c[i].g=1}return f},
  word(id){const f=S.farm;if(!f||!f.ok||!f.tot||!FWORD[id]||Math.random()>.28)return'';const L=f.c.filter(q=>q).map(q=>q.k),k=L.length?pick(L):pick(Object.keys(f.got));return k?pick(FWORD[id]).replace('{c}',CROP[k].n):''},
  hides(o){const f=S&&S.farm;return!!(f&&f.ok)&&Math.floor((o.y-.3-FY0)/CH)>=FRW-f.r},
  act(ad){if(P.x<FX0-.9||P.x>FX0+FC*CW+.9||P.y<FY0-1||P.y>FY0+FRW*CH+1.1)return;const s=this.sum(),aw=Party.away;if(aw&&!(S.farm&&S.farm.ok))return;ad(.5,.2,{icon:s.big?'v_radi':s.ripe?'v_basket':'v_hoe',label:s.big?'拔大蘿蔔':s.ripe?aw?'幫忙收成':'收成':aw?'幫忙種田':'種田',o:this.o_||(this.o_={}),z:2.45,go:()=>this.start()});Object.assign(this.o_,{x:P.x,y:P.y})},
  /* ---------- 介面 ---------- */
  say(t,b,fn){const m=$('fmsg');this.hold=t?1:0;if(!t){const s=this.sum(),aw=Party.away;t=this.dg?'滑過去，把種錯的鏟掉':s.big&&!s.ripe?'有一顆超大的蘿蔔，點它一下':s.ripe?`熟了 ${s.ripe} 塊，滑過去收成`:s.dry?(this.f.tot?`${s.dry} 塊乾乾的，滑過去澆水`:'再滑一次，幫它們澆水'):!s.n?(matchMedia('(pointer:coarse)').matches?'手指按住，滑過田就能播種':'按住滑鼠，滑過田就能播種'):s.free?`還有 ${s.free} 塊空地，選一種菜滑過去`:`都種好了。最快的${this.txt(s.min)}`}else{clearTimeout(this.ht);this.ht=setTimeout(()=>{this.hold=0},b?7000:2600)}const s=m.firstElementChild,k=$('fgo');if(s.textContent!=t)s.textContent=t;k.hidden=!b;if(b){k.textContent=b;k.onclick=()=>{this.hold=0;fn()}}},
  panel(){const l=$('flist'),f=this.f,aw=Party.away,cur=this.sel;$('farm').classList.toggle('aw',!!aw);const sc=l.scrollLeft;l.textContent='';const add=(k,fn,...e)=>{const b=el('button','fch'+(k?' '+k:''));b.append(...e);b.onclick=fn;l.append(b);return b};const cost=c=>{const q=el('small');if(!aw)q.append(ic('i_coin',15),el('u','',c.c));q.append(c.t<60?c.t+' 分':c.t/60+' 小時');return q};let se=null;
    for(const k of Object.keys(CROP)){if(!this.got(k))continue;const c=CROP[k],b=add(!this.dg&&cur==k?'s':'',()=>{Snd.fx('pick');this.sel=k;this.dg=0;this.panel();this.say()},ic('v_'+k,46),el('b','',c.n),cost(c));if(c.m.includes(Clock.m)&&c.m.length<12)b.append(el('i','in','當季'));if(this.see==k)se=b}
    if(aw){l.scrollLeft=sc;return}const u=UNL[f.un];if(u)add('un',()=>{Snd.fx('tap');this.say(`再收 ${Math.max(1,u[1]-f.tot)} 塊，會有人送新種子來`)},el('em','','？'),el('b','','新種子'),el('small','',`再收 ${Math.max(1,u[1]-f.tot)} 塊`));add(this.dg?'s':'',()=>{Snd.fx('pick');this.dg=this.dg?0:1;this.panel();this.say()},ic('i_shovel',44),el('b','','鏟掉'),el('small','','種錯了'));l.scrollLeft=sc;if(se){this.see=null;se.scrollIntoView({inline:'center',block:'nearest'})}},
  /* 一次只出現一張，其他的排隊 */
  card(...a){const c=$('fcard');if(!c.hidden&&this.cw>T){(this.cq=this.cq||[]).push(a);return}const[who,h,t,pics,sec=5.5,btn]=a;this.cw=T+sec;c.textContent='';const F=who&&typeof FACES!='undefined'&&FACES[who];if(F){const m=el('img');m.src=`art/f_${who}.webp${VQ}`;m.alt='';c.append(m)}const d=el('div'),r=el('div','pics');for(const p of pics||[])r.append(ic(p,F?40:54));d.append(el('b','',h),el('p','',t));if(!F)c.append(r);else d.firstChild.append(r);if(btn){const k=el('button','btn m',btn[0]);k.onclick=e=>{e.stopPropagation();c.hidden=true;this.cw=0;btn[1]();this.next()};d.append(k)}c.append(d);c.hidden=false;c.style.animation='none';void c.offsetWidth;c.style.animation='';clearTimeout(this.ct);this.ct=setTimeout(()=>{c.hidden=true;this.next()},sec*1000);c.onclick=()=>{Snd.fx('tick');c.hidden=true;this.cw=0;this.next()}},
  next(){this.cw=0;const a=(this.cq||[]).shift();if(a)setTimeout(()=>this.card(...a),260)},
  book(){const f=this.f,b=UI.sheet('種田筆記');b.append(el('p','sec',`收過 ${f.tot} 塊。沒澆水也會長，只是慢一半；當季的長得比較快。`));for(const k in CROP){const c=CROP[k],h=this.got(k),r=el('div','li'),t=el('span'),i=ic('v_'+k,54);if(!h){i.style.filter='brightness(0)';i.style.opacity=.2}r.append(i);t.append(el('b','',h?c.n:'？？？'));if(h){const P_=PAIR.filter(p=>p.includes(k)&&f.nb[p[0]+p[1]]).map(p=>CROP[p[0]==k?p[1]:p[0]].n),all=(MATE[k]||[]).length;t.append(el('small','',f.got[k]?c.note:'還沒收過'),...(k=='radi'?[el('small','nb',f.gi?`拔過 ${f.gi} 顆超大的，最重 ${f.best} 公斤`:'聽說四顆種成一個方塊，澆了水會……（里長伯講到這裡睡著了）')]:[]),el('small','',`${monthTxt(c.m)}最好　賣 ${c.p}　收過 ${f.got[k]||0} 個`),el('small','nb','好鄰居：'+(P_.length?P_.join('、')+(P_.length<all?'，還有一個':''):'？　種在別的菜隔壁試試看')))}else t.append(el('small','',k=='cott'?'裁縫阿繡會送你種子':'還沒有種子'));r.append(t);b.append(r)}},
  init(){$('fok').onclick=()=>this.end();$('fbook').onclick=()=>{Snd.fx('tick');this.book()};addEventListener('resize',()=>{if(Mode.is('farm'))this.fit()})}};
