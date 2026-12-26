'use strict';
/* 做菜：食譜、切菜、下鍋、起鍋。畫面是一張 640×1280 的直式圖，砧板和鍋子都在正中間。
   煮得好不會變貴，會變多份：一顆星一人份，三顆星三人份。 */
const GROC={
 egg:{n:'雞蛋',buy:15,p:5,note:'早上剛生的，還溫溫的。雞說不用謝。'},
 rice:{n:'白米',buy:30,p:10,note:'洗米水不要倒掉，拿去澆花，花會長得比人好。'},
 tofu:{n:'豆腐',buy:25,p:8,note:'拿的時候要輕一點。它什麼都還沒準備好。'},
 flour:{n:'麵粉',buy:25,p:8,note:'打開的時候不要打噴嚏。'},
 fillet:{n:'魚塊',p:480,note:'大魚切成一塊一塊的。羹、砂鍋、生魚片都靠它。'}};
addAll(GROC,'groc','y_');KN.groc='食材';KN.dish='料理';
/* m 做法：fry 炒、boil 煮、pan 煎、ball 一顆一顆翻、plate 擺盤；need 材料；cut 要先切的；by 誰會教、lv 多熟才教；w 湯或油的顏色 */
const DISH={
 tomegg:{n:'番茄炒蛋',m:'fry',need:{'v:toma':2,egg:2,'v:scal':1},cut:['v:toma','v:scal'],by:'bear',lv:0,note:'每一家的味道都不一樣，每一家都覺得自己家的才對。都對。'},
 eggrice:{n:'蛋炒飯',m:'fry',need:{rice:1,egg:2,'v:scal':1},cut:['v:scal'],by:'bear',lv:1,note:'冰箱裡什麼都沒有的時候，還有這個。'},
 bokstir:{n:'炒小白菜',m:'fry',need:{'v:bok':3},cut:['v:bok'],note:'下鍋前一大把，起鍋一小盤。不見的那些，都變成甜味了。'},
 cabstir:{n:'炒高麗菜',m:'fry',need:{cabbage:1},cut:['cabbage'],by:'monkey',lv:1,note:'大火，快炒，一分鐘。高麗菜不喜歡等。'},
 radisoup:{n:'蛤蜊蘿蔔湯',m:'boil',w:'#dfe6c8',need:{'v:radi':1,clam:3},cut:['v:radi'],by:'buffalo',lv:1,note:'蛤蜊一顆一顆打開的時候，廚房會安靜下來。'},
 yamcong:{n:'地瓜稀飯',m:'boil',w:'#f7f0dc',need:{rice:1,'v:yam':1},cut:['v:yam'],by:'pangolin',lv:1,note:'以前是米不夠才加地瓜，現在是想念才加地瓜。'},
 fruitpl:{n:'水果盤',m:'plate',need:{guava:1,orange:1,banana:1},cut:['guava','orange','banana'],by:'deer',lv:1,note:'吃飽了，媽媽會說「吃點水果」。翻譯過來是「再坐一下」。'},
 yamball:{n:'地瓜球',m:'ball',ball:'k_ball',w:'#eeb24a',need:{'v:yam':2,flour:1},cut:['v:yam'],by:'magpie',lv:1,note:'外面脆，裡面是空的。空的地方裝的是香味。'},
 cornsoup:{n:'玉米濃湯',m:'boil',w:'#f6dc80',need:{'v:corn':2,egg:1},cut:['v:corn'],by:'bear',lv:2,note:'蛋花要最後倒，繞著圈倒。太急的話，會變成一整塊蛋。'},
 milkcong:{n:'虱目魚粥',m:'boil',w:'#f5efdf',need:{rice:1,milkfish:1,'v:scal':1},cut:['milkfish','v:scal'],by:'cat',lv:2,note:'南部的早餐。天還沒亮店就開了，老闆記得每個人要不要加魚肚。'},
 pumpnood:{n:'南瓜炒米粉',m:'fry',need:{'v:pump':1,rice:1,'v:bok':1},cut:['v:pump','v:bok'],by:'buffalo',lv:2,note:'米粉不要剪短。長長的，才聊得久。'},
 snail:{n:'炒螺肉',m:'fry',need:{whelk:3,'v:basi':1},cut:['v:basi'],by:'monkey',lv:2,note:'用牙籤慢慢挑。挑出來一整條沒有斷，就可以許願。'},
 daifuku:{n:'草莓大福',m:'ball',ball:'mochi',w:'#f3e4cf',need:{'v:stra':2,rice:1},cut:['v:stra'],by:'deer',lv:2,note:'把草莓包起來的時候，要像在幫它蓋被子。'},
 tuguo:{n:'土魠魚羹',m:'boil',w:'#c98d4e',need:{fillet:1,cabbage:1,flour:1},cut:['fillet','cabbage'],by:'spoonbill',lv:1,note:'魚先炸過，再淋上羹。外皮還脆的那三分鐘，請不要講話。'},
 crabcong:{n:'毛蟹粥',m:'boil',w:'#f3dcb0',need:{rice:1,crab:1},cut:[],by:'spoonbill',lv:2,note:'秋天的毛蟹，會把一整條溪的味道帶進鍋子裡。'},
 loachtofu:{n:'泥鰍豆腐湯',m:'boil',w:'#e9e2c4',need:{loach:1,tofu:1},cut:['tofu'],by:'pangolin',lv:3,note:'聽說泥鰍會自己鑽進豆腐裡。煮過的人都說沒有，是手塞的。'},
 scallion:{n:'蔥油餅',m:'pan',need:{flour:1,'v:scal':2},cut:['v:scal'],by:'bear',lv:3,note:'煎好要拍一拍，讓它鬆開。人累的時候也是。'},
 takoyaki:{n:'章魚燒',m:'ball',ball:'k_tako',w:'#5a4a40',need:{octopus:1,flour:1,egg:1},cut:['octopus'],by:'magpie',lv:3,note:'要一直轉。停下來，就會變成章魚餅。'},
 sashimi:{n:'生魚片',m:'plate',need:{fillet:1,'v:radi':1},cut:['fillet','v:radi'],by:'cat',lv:3,note:'切好就要吃。它不等人，也不解釋。'},
 roerice:{n:'烏魚子炒飯',m:'fry',need:{rice:1,roe:1,'v:scal':1},cut:['roe','v:scal'],by:'spoonbill',lv:3,note:'薄薄一片，可以配三口飯。兩片，就是過年。'},
 pinelob:{n:'鳳梨龍蝦球',m:'fry',need:{lobster:1,pineapple:1},cut:['lobster','pineapple'],by:'monkey',lv:4,note:'辦桌上到這一道，全桌會突然很有禮貌，互相說「你先」。'},
 fishhead:{n:'砂鍋魚頭',m:'boil',w:'#b9763c',need:{fillet:2,tofu:1,cabbage:1},cut:['tofu','cabbage'],by:'buffalo',lv:4,note:'要很大的鍋子，和很多人。一個人煮不了這一道。'},
 tilapia:{n:'紅燒吳郭魚',m:'pan',need:{tilapia:1,'v:scal':1},cut:['v:scal'],by:'dog',lv:0,note:'醬汁要留一點拌飯。這一點，通常是兩碗。'},
 sanbei:{n:'三杯花枝',m:'fry',need:{cuttle:1,'v:basi':2},cut:['cuttle'],note:'一杯麻油，一杯醬油，一杯米酒。沒有人真的倒一整杯。'},
 odd:{n:'大雜燴',m:'boil',w:'#a596a6',need:{},cut:[],odd:1,p:20,note:'說不出是什麼味道。吃得出來的是，有人很努力。'}};
/* 一份多少錢：三份賣掉，比材料多六成 */
const costOf=D=>Object.entries(D.need).reduce((a,[k,n])=>a+n*(IT[k].buy&&IT[k].k!='fruit'?Math.min(IT[k].buy,190):sellPrice(k)||30),0);
for(const i in DISH){const D=DISH[i];IT['d:'+i]={id:'d:'+i,k:'dish',n:D.n,f:'d_'+i,p:D.p||Math.max(30,Math.round(costOf(D)*.55/5)*5),e:4,note:D.note}}
const COOKN={fry:'炒',boil:'煮',pan:'煎',ball:'一顆一顆翻',plate:'擺盤'};
/* 下鍋之後的樣子：t 形狀、c 底色、l 亮面、k 煮熟以後的底色、n 幾塊、r 多大 */
const MORSEL={
 'v:toma':{t:'wedge',c:'#e2503a',l:'#f79a7c',k:'#cc4326',n:8,r:30},egg:{t:'blob',c:'#f8d25c',l:'#fff3bd',k:'#f3c445',n:9,r:34},'v:scal':{t:'ring',c:'#6f9f42',l:'#dcefb8',n:14,r:12},
 rice:{t:'rice',c:'#fbf6ea',l:'#ffffff',k:'#f2dca0',n:13,r:33},'v:bok':{t:'leaf',c:'#6da34a',l:'#e4f1c8',k:'#4c8838',n:11,r:36},'v:radi':{t:'moon',c:'#f4f1e6',l:'#ffffff',k:'#e9e0c6',n:7,r:36},
 clam:{t:'spr',n:4,r:38},milkfish:{t:'cut',c:'#f4ede4',l:'#a9bac4',k:'#fbf7f0',n:6,r:34},'v:yam':{t:'cube',c:'#ee993b',l:'#ffc684',k:'#e88a2a',n:9,r:25},'v:corn':{t:'dot',c:'#f5c637',l:'#ffeb98',n:24,r:11},
 cuttle:{t:'curl',c:'#f3e8df',l:'#ffffff',k:'#b8703c',n:9,r:29},'v:basi':{t:'leaf',c:'#3f7f3c',l:'#8fbf6a',k:'#2f6330',n:9,r:23},loach:{t:'spr',n:2,r:52},tofu:{t:'cube',c:'#fbf6ea',l:'#ffffff',k:'#f4e6c8',n:8,r:27},
 whelk:{t:'spr',n:6,r:32},crab:{t:'spr',n:1,r:92,hot:1},lobster:{t:'curl',c:'#f3b59a',l:'#fff0e6',k:'#ec7f4c',n:8,r:31},pineapple:{t:'wedge',c:'#f6cd45',l:'#fff1a4',k:'#eebb2c',n:7,r:29},
 'v:pump':{t:'moon',c:'#ee9031',l:'#ffc271',k:'#e07c1e',n:9,r:30},cabbage:{t:'leaf',c:'#bcd98a',l:'#f4f9da',k:'#a9c968',n:12,r:36},fillet:{t:'cut',c:'#f3c3a6',l:'#dfe6ea',k:'#e9b98a',n:6,r:35},
 roe:{t:'moon',c:'#e58427',l:'#ffb765',k:'#d9731a',n:7,r:25},octopus:{t:'curl',c:'#cf7a66',l:'#f3bba8',n:6,r:28},'v:stra':{t:'spr',n:3,r:36},flour:{t:'cube',c:'#fbf3df',l:'#ffffff',n:0,r:20}};
const WOK={x:324,y:652,rx:236,ry:212},BRD={x:320,y:676,r:250};   // 照著畫好的圖量的
if(typeof CanvasRenderingContext2D!='undefined'&&!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,r){this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);this.arcTo(x+w,y+h,x,y+h,r);this.arcTo(x,y+h,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath()};
const Cook={on:false,img:{},st:null,
  book(){const m=Me();return m.rec=m.rec||{}},
  knows(id){return this.book()[id]!=null},
  has(id){return Object.entries(DISH[id].need).every(([k,n])=>Bag.n(k)>=n)},
  /* ---------- 食譜 ---------- */
  open(tab='book'){const b=UI.sheet('做菜',[['book','食譜'],['free','自己試試看']],tab,k=>this.open(k)),R=this.book(),K=Object.keys(DISH).filter(i=>i!='odd');this.load();
    if(tab=='free'){this.free(b);return}this.mix=null;
    const kn=K.filter(i=>this.knows(i)).sort((a,c)=>this.has(c)-this.has(a)),un=K.filter(i=>!this.knows(i));
    for(const id of kn){const D=DISH[id],r=R[id],ok=this.has(id),l=el('button','li'+(ok?'':' no'));l.append(ic('d_'+id,62));const t=el('span'),h=el('b','',D.n);if(r.s){const s=el('i','sts');for(let i=0;i<r.s;i++)s.append(ic('i_star',15));h.append(s)}t.append(h);const q=el('small','needs');for(const k in D.need){const e=el('i',Bag.n(k)>=D.need[k]?'y':'');e.append(ic(IT[k].f,22),document.createTextNode(`${Math.min(Bag.n(k),D.need[k])}/${D.need[k]}`));e.title=IT[k].n;q.append(e)}t.append(q);l.append(t,el('span','p',ok?COOKN[D.m]=='一顆一顆翻'?'開火':COOKN[D.m]:'缺材料'));l.onclick=()=>ok?this.start(id):(Snd.fx('no'),UI.toast('還缺'+Object.keys(D.need).filter(k=>Bag.n(k)<D.need[k]).map(k=>IT[k].n).join('、'),'d_'+id,2600));b.append(l)}
    if(un.length){b.append(el('p','sec',`還不會的（${kn.length}/${K.length}）　跟居民變熟，他們會教。也可以自己試。`));const g=el('div','grid');for(const id of un){const D=DISH[id],c=UI.cell('d:'+id,0,{c:'un'});c.setAttribute('aria-label','還不會的菜');c.onclick=()=>{Snd.fx('tick');UI.toast(D.by&&Me().flags['met_'+D.by]?`${RES[D.by].n}好像會做這一道`:`裡面有${IT[Object.keys(D.need)[0]].n}`,'e_q',2600)};g.append(c)}b.append(g)}
    b.append(el('p','sec','雞蛋、白米、豆腐、麵粉，柑仔店有賣。'))},
  /* 隨便丟幾樣下去，說不定就是一道菜 */
  free(b){const L=Me().bag.map(q=>q.id).filter((i,k,A)=>A.indexOf(i)==k&&has(MORSEL,i)||(IT[i].k=='fruit'&&A.indexOf(i)==k)||(IT[i].k=='fish'&&!IT[i].safe&&A.indexOf(i)==k)),pickd=this.mix=[];b.append(el('p','','選一到四樣丟下去。搞不好會變成一道菜，搞不好不會。'));if(!L.length){b.append(el('p','sec','口袋裡沒有能下鍋的東西。'));return}
    const bowl=el('div','det'),g=el('div','grid'),go=el('button','btn m','下鍋'),re=()=>{bowl.textContent='';if(!pickd.length)bowl.append(el('p','mm','還沒選。'));for(const i of pickd)bowl.append(ic(IT[i].f,60));go.disabled=!pickd.length;[...g.children].forEach(c=>c.classList.toggle('s',pickd.includes(c.id_)))};
    for(const i of L){const c=UI.cell(i,Bag.n(i));c.id_=i;c.onclick=()=>{const k=pickd.indexOf(i);if(k>=0)pickd.splice(k,1);else if(pickd.length<4)pickd.push(i);else return Snd.fx('no');Snd.fx(k>=0?'drop':'pick');re()};g.append(c)}
    go.onclick=()=>{const id=this.match(pickd);if(id&&!this.has(id)&&!(id=='fruitpl'&&pickd.length==3)){Snd.fx('no');UI.toast('好像對了，可是量不夠：'+Object.keys(DISH[id].need).filter(k=>Bag.n(k)<DISH[id].need[k]).map(k=>`${IT[k].n}要 ${DISH[id].need[k]} 個`).join('、'),'e_idea',3400);return}this.start(id||'odd',id?null:[...pickd])};b.append(bowl,g,go);re()},
  match(L){const A=[...L].sort().join();for(const i in DISH)if(i!='odd'&&Object.keys(DISH[i].need).sort().join()==A)return i;if(L.length==3&&L.every(i=>IT[i].k=='fruit'))return'fruitpl';return null},
  /* ---------- 開始 ---------- */
  async load(){if(this.lp)return this.lp;return this.lp=Promise.all(['k_stove','k_board','dish'].map(async n=>{const m=new Image();m.src='art/'+n+'.webp'+VQ;await m.decode();this.img[n]=m})).catch(e=>{this.lp=null;throw e})},
  async start(id,mix){const D=DISH[id];if(!Bag.room('d:'+id)&&Me().bag.length>=Bag.max){Snd.fx('no');UI.toast('背包滿了，先清一格出來','i_bag');return}
    $('sheet').hidden=true;Mode.set('cook');P.stop();try{await this.load()}catch(e){Mode.set('walk');UI.toast('廚房的燈還沒亮，等一下再試','e_sweat');return}
    const need=mix?Object.fromEntries(mix.map(i=>[i,1])):id=='fruitpl'&&this.mix&&this.mix.length==3&&!this.has(id)?Object.fromEntries(this.mix.map(i=>[i,1])):D.need;
    const s=this.st={id,D,need,ks:Object.keys(need),cuts:mix?[]:[...D.cut],pcs:[],t:0,score:1,even:1,slice:{},hist:[],free:!this.knows(id)};this.show_();this.next();Team.begin()},
  show_(){this.on=true;$('cook').hidden=false;$('ckr').hidden=true;$('ckl').classList.remove('bo');this.fit();Snd.fx('swish');this.st.t0=T;CFx.a=[];Snd.auto()},
  next(){const s=this.st;if(!s)return;const c=s.cuts.shift();if(c){Cut.begin(c);return}if(Team.hold())return;const m={fry:Stir,boil:Boil,pan:Pan,ball:Ball,plate:Plate}[s.D.m];m.begin()},
  set(g,title,msg){const s=this.st;s.g=g;$('ckt').textContent=title;this.say(msg)},
  say(t){const m=$('ckm');if(m.textContent!=t)m.textContent=t||''},
  /* 圖和手指的座標都換成 640×1280 */
  fit(){const c=$('ckc'),b=$('cook'),w=b.clientWidth,h=b.clientHeight,land=h<480&&w>h&&!(this.st&&this.st.fair),W=Math.min(w,h*(land?1:.62)),d=Math.min(2,devicePixelRatio||1);$('ckb').style.width=W+'px';c.width=Math.round(W*d);c.height=Math.round(h*d);c.style.width=W+'px';c.style.height=h+'px';const k=this.k=Math.max(c.width/640,c.height/1280);this.ox=(c.width-640*k)/2;this.oy=(c.height-1280*k)/2;this.d=d;this.x=c.getContext('2d')},
  pt(e){const r=$('ckc').getBoundingClientRect();return[((e.clientX-r.left)*this.d-this.ox)/this.k,((e.clientY-r.top)*this.d-this.oy)/this.k]},
  init(){const c=$('ckc'),go=n=>e=>{const s=this.st;if(!s||!s.g||s.end)return;e.preventDefault();const[x,y]=this.pt(e);if(n=='down'){try{c.setPointerCapture(e.pointerId)}catch(_){}s.pid=e.pointerId;s.dn=1}else if(e.pointerId!==s.pid)return;s.px=x;s.py=y;s.g[n]&&s.g[n](x,y);if(n=='up')s.dn=0};c.addEventListener('pointerdown',go('down'));c.addEventListener('pointermove',go('move'));c.addEventListener('pointerup',go('up'));c.addEventListener('pointercancel',go('up'));addEventListener('resize',()=>{if(this.on)this.fit()});
    $('ckx').onclick=()=>{Snd.fx('tick');this.quit()};$('ckg').onclick=()=>{const s=this.st;if(s&&s.g&&s.g.done&&!s.end)s.g.done()};addEventListener('keydown',e=>{if(!this.on||e.repeat)return;if(e.key=='Escape'){this.quit();return}const s=this.st;if(e.key==' '||e.key=='Enter'){e.preventDefault();if(s.end){const b=$('ckr').querySelector('.btn.m');b&&b.click()}else if(s.g&&s.g.key)s.g.key(1)}});addEventListener('keyup',e=>{const s=this.st;if(this.on&&e.key==' '&&s.g&&s.g.key)s.g.key(0)})},
  quit(){Team.leave();this.on=false;this.st=null;$('cook').hidden=true;$('ckr').hidden=true;$('ckp').textContent='';$('ckg').hidden=true;Snd.hum('siz',0);Snd.hum('bub',0);Mode.set('walk');UI.hud();Snd.auto()},
  step(dt){const s=this.st;if(!this.on||!s)return;s.t+=dt;Team.step(dt);if(!this.st)return;if(s.g&&!s.end)s.g.step(dt);CFx.step(dt);const x=this.x,c=x.canvas;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);x.setTransform(this.k,0,0,this.k,this.ox,this.oy);if(s.g)s.g.draw(x);CFx.draw(x)},
  bg(x,n){const m=this.img[n];x.drawImage(m,0,0,640,1280)},
  /* 把一張小圖染一層顏色（Safari 的畫布沒有濾鏡，所以自己疊） */
  tn(im,a,b,w,h,[c,al]){const k=this.tc=this.tc||document.createElement('canvas');k.width=w;k.height=h;const y=k.getContext('2d');y.drawImage(im,a,b,w,h,0,0,w,h);y.globalCompositeOperation='source-atop';y.globalAlpha=al;y.fillStyle=c;y.fillRect(0,0,w,h);return k},
  /* 圖集裡的小圖 */
  spr(x,f,X,Y,s,r=0,o={}){const F=ATLAS.f[f];if(!F)return;const im=UI.pg(F[0]);if(!im.complete||!im.naturalWidth)return;const k=s/Math.max(F[3],F[4]);x.save();x.translate(X,Y);if(r)x.rotate(r);x.scale(k*(o.sx||1),k*(o.sy||1));if(o.a!=null)x.globalAlpha=o.a;const X0=-F[3]*(o.ax==null?.5:o.ax),Y0=-F[4]*(o.ay==null?.5:o.ay);if(o.tn&&o.tn[1]>.02)x.drawImage(this.tn(im,F[1],F[2],F[3],F[4],o.tn),X0,Y0);else x.drawImage(im,F[1],F[2],F[3],F[4],X0,Y0,F[3],F[4]);x.restore()},
  /* 料理和工具的大圖 */
  big(x,n,X,Y,s,r=0,o={}){const F=ATLAS.d[n],im=this.img.dish;if(!F||!im)return;const k=s/Math.max(F[2],F[3]);x.save();x.translate(X,Y);if(r)x.rotate(r);x.scale(k*(o.sx||1),k*(o.sy||1));if(o.a!=null)x.globalAlpha=o.a;const X0=-F[2]*(o.ax==null?.5:o.ax),Y0=-F[3]*(o.ay==null?.5:o.ay);if(o.tn&&o.tn[1]>.02)x.drawImage(this.tn(im,F[0],F[1],F[2],F[3],o.tn),X0,Y0);else x.drawImage(im,F[0],F[1],F[2],F[3],X0,Y0,F[2],F[3]);x.restore()},
  dishEl(id,size){const F=ATLAS.d['d_'+id],e=el('i','ic');if(!F){return ic('d_'+id,size)}const k=size/Math.max(F[2],F[3]),m=this.img.dish;e.style.cssText=`width:${F[2]*k}px;height:${F[3]*k}px;background-image:url(art/dish.webp${VQ});background-size:${m.naturalWidth*k}px ${m.naturalHeight*k}px;background-position:${-F[0]*k}px ${-F[1]*k}px`;return e},
  /* ---------- 完成 ---------- */
  finish(v){const s=this.st;if(!s||s.end)return;if(s.help!=null){Team.tell({a:'done',v:+v.toFixed(3)});return}s.end=1;Snd.hum('siz',0);Snd.hum('bub',0);$('ckg').hidden=true;$('ckp').textContent='';const sc=clamp(v*.8+s.even*.2,0,1),st=s.id=='odd'?1:sc>=.8?3:sc>=.5?2:1;s.stars=st;Team.end(st);for(const k in s.need)Bag.take(k,s.need[k]);this.gain(s.id,st)},
  gain(id,st){const s=this.st,B=this.book(),old=B[id],first=!old||!old.n,b=B[id]=old||{n:0,s:0,t:Date.now()};b.n++;b.s=Math.max(b.s||0,st);if(first)b.t=Date.now();Bag.add('d:'+id,st);const m=Me();m.tot.cook=(m.tot.cook||0)+1;Tasks.hit('cook');Save.now();setTimeout(()=>this.result(first,st),420)},
  result(first,st){const s=this.st;if(!s)return;const r=$('ckr'),id=s.id,D=s.D;r.textContent='';const c=el('div','ckcard');const pic=el('div','ckpic');pic.append(this.dishEl(id,Math.min(250,innerWidth*.6,innerHeight*.34)));const q=el('div','ckst');for(let i=0;i<3;i++){const k=ic('i_star',46);k.classList.toggle('off',i>=st);k.style.animationDelay=.35+i*.24+'s';q.append(k)}c.append(pic,q,el('h3','',D.n),el('p','pt',s.N&&s.N.length?`跟${s.N.join('、')}一起煮的，每個人 ${st} 份`:`${st} 人份`),el('p','',D.note));if(first&&id!='odd')c.classList.add('hasn'),c.append(el('b','new',s.free?'自己試出來的！':'第一次煮成功'));
    const w=el('div','row'),a=el('button','btn m','端出去');a.onclick=()=>{Snd.fx('tick');this.quit();this.serve(id,st)};w.append(a);if(id!='odd'&&s.help==null&&this.has(id)){const e=el('button','btn o','再煮一次');e.onclick=()=>{Snd.fx('tick');r.hidden=true;this.start(id)};w.append(e)}c.append(w);r.append(c);r.hidden=false;Snd.fx(st==3?'fan':'get');for(let i=0;i<st;i++)setTimeout(()=>Snd.fx('note',76+i*4),400+i*240);navigator.vibrate&&navigator.vibrate(30)},
  /* 端在手上 */
  serve(id,st){const I=IT['d:'+id];Mode.set('get');P.dir='f';P.pose='y';P.held=I.f;P.heldH=.8;P.jump(.5);Fx.spark(P.x,P.y,2.3,10);Pals.rod(5,['d:'+id,0]);setTimeout(()=>{P.held=null;P.pose=null;if(Mode.is('get'))Mode.set('walk');if(!S.flags.ate){S.flags.ate=1;UI.toast('走到桌子旁邊，可以請大家來吃','n_table',3600)}},1500)},
  /* ---------- 學新的菜 ---------- */
  learn(id,ate,who){if(!has(DISH,id)||id=='odd'||this.knows(id))return 0;const D=DISH[id];this.book()[id]={n:0,s:0,t:Date.now()};Save.soon();Snd.fx('paper');Farm.card(who||null,`學會了「${D.n}」`,(ate?'吃得出來裡面有':'要準備')+Object.entries(D.need).map(([k,n])=>IT[k].n+(n>1?` ${n} 個`:'')).join('、')+'。',['d_'+id],6.5);return 1},
  /* 居民變熟了，一天教一道 */
  async present(t){const id=t.id,T_=S.day.tch=S.day.tch||{};if(!S.flags.hob||T_[id])return 0;const lv=Res.lv(id),d=Object.keys(DISH).find(i=>DISH[i].by==id&&has(TEACH,i)&&lv>=DISH[i].lv&&!this.knows(i));if(!d)return 0;T_[id]=1;const L=TEACH[d];for(const x of L.slice(0,-1))await t.say(x);await t.say(L[L.length-1],'y');this.learn(d,0,id);return 1},
  /* 阿墩送的爐子，直接幫你擺好 */
  gift(){S.flags.hob=1;const own=S.store.stove||[...S.home.items,...S.out].some(q=>q.id=='stove'||q.id=='grill');if(!own)this.place();Bag.add('v:toma',2);Bag.add('egg',2);Bag.add('v:scal',1);this.learn('tomegg',0,'bear');setTimeout(()=>UI.toast(own?'材料放進口袋了，走到爐子旁邊就能開火':'爐子擺在你家了，材料在口袋裡','n_stove',5200),1500);Save.now()},
  place(){const H=S.home,[W,D]=SIZES[H.lv],I=IT.stove,w=I.w*.45,d=I.d*.75;for(let y=1.1;y<D-1;y+=.5)for(let x=1.15;x<W-1.1;x+=.25){const x0=x-w,x1=x+w,y0=y-d;if(H.items.every(q=>{const J=IT[q.id];if(!J||J.wall)return 1;const a=J.w*.45,b=J.d*.75;return!(x0<q.x+a&&x1>q.x-a&&y0<q.y&&y>q.y-b)})){H.items.push({id:'stove',x,y,flip:0});if(GL.V.ind&&Room.id=='home'&&!Party.away)Room.build();return 1}}S.store.stove=(S.store.stove||0)+1;return 0},
  /* 大魚切成魚塊 */
  chop(id){const n={tuna:9,mahi:4,marlin:6,spanish:5,grouper:6,bighead:4}[id]||0;return n}};
/* ---------- 小東西：油花、蒸氣、碎屑 ---------- */
const CFx={a:[],add(o){if(this.a.length<160)this.a.push(Object.assign({x:0,y:0,vx:0,vy:0,g:0,r:6,t:0,life:.6,c:'#fff',al:1,gr:0},o))},
  step(dt){for(const p of this.a){p.t+=dt;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.gr*dt}this.a=this.a.filter(p=>p.t<p.life)},
  draw(x){for(const p of this.a){const k=1-p.t/p.life;x.globalAlpha=p.al*Math.min(1,k*2);x.fillStyle=p.c;x.beginPath();x.arc(p.x,p.y,Math.max(.5,p.r),0,7);x.fill();if(p.o){x.lineWidth=2.5;x.strokeStyle=p.o;x.stroke()}}x.globalAlpha=1},
  steam(x,y,n=1){for(let i=0;i<n;i++)this.add({x:x+rand(-60,60),y:y+rand(-30,30),vy:rand(-90,-50),vx:rand(-14,14),r:rand(16,30),gr:26,life:rand(.9,1.5),c:'#fffdf6',al:.22})},
  oil(x,y,n=6,c='#ffe9a8'){for(let i=0;i<n;i++)this.add({x,y,vx:rand(-190,190),vy:rand(-330,-90),g:900,r:rand(3,6),life:rand(.35,.6),c,o:'#4a3526'})},
  smoke(x,y){this.add({x:x+rand(-50,50),y,vy:rand(-120,-70),vx:rand(-20,20),r:rand(14,26),gr:34,life:1.1,c:'#6b6058',al:.35})}};
/* ---------- 鍋子裡的一塊 ---------- */
const OUT='#4a3526',mixC=(a,b,k)=>{const h=s=>s[0]=='#'?[1,3,5].map(i=>parseInt(s.substr(i,2),16)):s.match(/\d+/g).map(Number),A=h(a),B=h(b);return`rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*k)).join()})`};
function bit(x,p,cook){const L=p.L,r=p.r,b=p.burn||0,c=mixC(mixC(L.c||'#cccccc',L.k||L.c||'#cccccc',cook),'#4a3324',clamp(b,0,.85)),l=mixC(L.l||'#ffffff','#7a5a3c',clamp(b*1.1,0,.9));x.save();x.translate(p.x,p.y-(p.z||0));x.rotate(p.a);
  if(L.t=='spr'){x.restore();Cook.spr(x,p.f,p.x,p.y-(p.z||0),r*2.1,p.a*.6,{tn:L.hot&&cook>.1?['#ea5f24',cook*.46]:b>.2?['#2a1a10',Math.min(.6,b*.7)]:null});return}
  x.lineWidth=3;x.lineJoin='round';x.strokeStyle=OUT;x.fillStyle=c;const P2=()=>{x.fill();x.stroke()};x.beginPath();
  if(L.t=='ring'){x.arc(0,0,r,0,7);P2();x.fillStyle=l;x.beginPath();x.arc(0,0,r*.48,0,7);x.fill()}
  else if(L.t=='dot'){x.lineWidth=2;x.ellipse(0,0,r,r*.82,0,0,7);P2();x.fillStyle=l;x.beginPath();x.arc(-r*.3,-r*.3,r*.3,0,7);x.fill()}
  else if(L.t=='blob'){for(let i=0;i<=9;i++){const a=i/9*TAU,q=r*(.82+.26*Math.sin(a*3+p.s*9)),X=Math.cos(a)*q,Y=Math.sin(a)*q*.8;i?x.quadraticCurveTo(Math.cos(a-.35)*q*1.12,Math.sin(a-.35)*q*.92,X,Y):x.moveTo(X,Y)}x.closePath();P2();x.fillStyle=l;x.beginPath();x.ellipse(-r*.22,-r*.2,r*.36,r*.22,.5,0,7);x.fill()}
  else if(L.t=='rice'){for(let i=0;i<9;i++){const a=i*2.4+p.s*6,q=r*.72*Math.sqrt((i+.5)/9);x.save();x.translate(Math.cos(a)*q,Math.sin(a)*q*.8);x.rotate(a*1.7);x.beginPath();x.ellipse(0,0,r*.27,r*.14,0,0,7);x.lineWidth=2;x.strokeStyle=mixC('#b99a6a','#4a3324',b);x.fill();x.stroke();x.restore()}}
  else if(L.t=='wedge'){x.moveTo(-r,-r*.35);x.quadraticCurveTo(0,r*1.25,r,-r*.35);x.quadraticCurveTo(0,-r*.02,-r,-r*.35);P2();x.strokeStyle=l;x.lineWidth=5;x.lineCap='round';x.beginPath();x.moveTo(-r*.5,r*.02);x.quadraticCurveTo(0,r*.5,r*.35,r*.12);x.stroke()}
  else if(L.t=='moon'){x.arc(0,-r*.2,r,0,Math.PI);x.closePath();P2();x.fillStyle=l;x.beginPath();x.arc(0,-r*.16,r*.62,.15,Math.PI-.15);x.closePath();x.fill()}
  else if(L.t=='cube'){const h=r*.86;x.roundRect(-h,-h,h*2,h*2,7);P2();x.fillStyle=l;x.beginPath();x.roundRect(-h*.72,-h*.72,h*1.1,h*.75,5);x.fill()}
  else if(L.t=='leaf'){x.moveTo(-r,r*.1);x.bezierCurveTo(-r*.5,-r*.95,r*.6,-r*.85,r,0);x.bezierCurveTo(r*.55,r*.75,-r*.4,r*.85,-r,r*.1);P2();x.strokeStyle=l;x.lineWidth=4;x.lineCap='round';x.beginPath();x.moveTo(-r*.75,r*.06);x.quadraticCurveTo(0,-r*.12,r*.55,-r*.02);x.stroke()}
  else if(L.t=='curl'){x.lineCap='round';x.lineWidth=r*.86;x.arc(0,0,r*.55,.5,4.6);x.strokeStyle=OUT;x.stroke();x.beginPath();x.arc(0,0,r*.55,.5,4.6);x.lineWidth=r*.86-6;x.strokeStyle=c;x.stroke();x.beginPath();x.arc(0,0,r*.66,1.2,3.6);x.lineWidth=4;x.strokeStyle=l;x.stroke()}
  else if(L.t=='cut'){x.moveTo(-r,-r*.45);x.lineTo(r*.8,-r*.6);x.quadraticCurveTo(r*1.15,0,r*.85,r*.6);x.lineTo(-r*.9,r*.5);x.closePath();P2();x.strokeStyle=l;x.lineWidth=7;x.lineCap='round';x.beginPath();x.moveTo(-r*.72,-r*.34);x.lineTo(r*.62,-r*.46);x.stroke()}
  x.restore()}
/* 一樣材料變成幾塊 */
function bits(id,ev){const L=MORSEL[id]||{t:'spr',n:3,r:40},f=IT[id].f,o=[];for(let i=0;i<L.n;i++){const u=(1-ev)*.7;o.push({id,L,f,r:L.r*(1+rand(-u,u)*(L.t=='spr'?0:1)),a:rand(0,TAU),s:Math.random(),x:0,y:0,vx:0,vy:0,z:0,vz:0,stay:0,burn:0})}return o}
/* ---------- 切菜 ---------- */
const Cut={N:5,begin(id){this.idle=0;const s=Cook.st,F=ATLAS.f[IT[id].f],im=UI.pg(F[0]),k=Math.min(380/F[3],330/F[4]),w=F[3]*k,h=F[4]*k;this.id=id;this.F=F;this.im=im;this.w=w;this.h=h;this.cuts=[];this.kn=null;this.out=0;this.off=0;this.n=id=='v:scal'?6:s.D.m=='plate'?3:this.N;Cook.set(this,'切'+IT[id].n,'往下劃，一次一刀');$('ckg').hidden=true;this.tray()},
  tray(){const s=Cook.st,b=$('ckp');b.textContent='';for(const i of s.ks){const e=el('i','pl'+(s.slice[i]?' y':i==this.id?' s':''));e.append(ic(IT[i].f,44));b.append(e)}},
  x0(){return BRD.x-this.w/2},
  down(x,y){if(!this.idle)this.go(x)},key(d){if(d&&!this.idle){const c=[0,...this.cuts,1].sort((a,b)=>a-b);let g=0,at=.5;for(let i=1;i<c.length;i++)if(c[i]-c[i-1]>g){g=c[i]-c[i-1];at=(c[i]+c[i-1])/2}this.go(this.x0()+at*this.w)}},
  go(x){if(this.out||this.kn&&this.kn.t<.09)return;const u=(x-this.x0()-0)/this.w,A=this.cuts;let shift=0;/* 切開的地方已經分開了，先換回原本的位置 */const p=this.at(x);if(p<.03||p>.97||A.some(c=>Math.abs(c-p)<.035)){Snd.fx('tap');this.kn={x,t:0,miss:1};return}A.push(p);A.sort((a,b)=>a-b);this.kn={x,t:0};Snd.fx('chop');navigator.vibrate&&navigator.vibrate(12);const c=(MORSEL[this.id]||{}).c||'#e8d8b0';for(let i=0;i<7;i++)CFx.add({x:x+rand(-8,8),y:BRD.y+rand(-this.h*.3,this.h*.35),vx:rand(-150,150),vy:rand(-240,-60),g:900,r:rand(3,7),life:.45,c,o:OUT});if(A.length>=this.n)setTimeout(()=>{if(Cook.st&&Cook.st.g==this)this.end()},380)},
  gap(){return 13},
  at(x){const c=[0,...this.cuts,1],g=this.gap(),n=c.length-2,X=x-this.x0()+n*g/2;let o=0;for(let i=0;i<c.length-1;i++){const a=c[i]*this.w+o,b=c[i+1]*this.w+o;if(X<=b+g/2||i==c.length-2)return clamp((X-o)/this.w,c[i],c[i+1]);o+=g}return 1},
  end(){const s=Cook.st,c=[0,...this.cuts,1],w=c.slice(1).map((v,i)=>v-c[i]),m=1/w.length,d=w.reduce((a,v)=>a+Math.abs(v-m),0)/w.length/m,e=clamp(1.25-d*1.15,0,1);s.slice[this.id]=c;s.evs=(s.evs||[]).concat(e);s.even=s.evs.reduce((a,b)=>a+b,0)/s.evs.length;this.out=.01;Snd.fx('swish');Cook.say(e>.85?'切得好整齊':e>.5?'大大小小，也很好':'有大有小，嚼起來比較熱鬧')},
  step(dt){if(this.idle)return;if(this.kn)this.kn.t+=dt;if(this.out){this.out+=dt;if(this.out>1.05){this.out=0;Team.cut(this.id);Cook.next()}}},
  draw(x){Cook.bg(x,'k_board');if(this.idle)return;const c=[0,...this.cuts,1],g=this.gap(),n=c.length-2,F=this.F;let o=-n*g/2;const y0=BRD.y-this.h/2,sl=this.out>.3?Math.pow((this.out-.3)/.7,2)*900:0;x.fillStyle='rgba(74,45,22,.2)';x.beginPath();x.ellipse(BRD.x+8,y0+this.h*.9+sl,this.w*.5+n*g*.5,this.h*.13+9,0,0,7);x.fill();if(this.im.complete)for(let i=0;i<c.length-1;i++){const a=c[i],b=c[i+1],X=this.x0()+a*this.w+o,W=(b-a)*this.w;x.save();if(this.kn&&this.kn.t<.12&&!this.kn.miss)x.translate(0,Math.sin(this.kn.t/.12*Math.PI)*-5);x.drawImage(this.im,F[1]+a*F[3],F[2],Math.max(1,(b-a)*F[3]),F[4],X,y0+sl,W,this.h);x.restore();o+=g}
    /* 虛線：照著切會一樣大 */
    if(!this.out&&this.cuts.length<this.n){x.save();x.setLineDash([10,9]);x.lineWidth=3.5;x.strokeStyle='rgba(74,53,38,.42)';for(let i=1;i<=this.n;i++){const u=i/(this.n+1);if(this.cuts.some(q=>Math.abs(q-u)<.5/(this.n+1)))continue;let k=0;for(const q of this.cuts)if(q<u)k++;const X=this.x0()+u*this.w-n*g/2+k*g;x.beginPath();x.moveTo(X,y0-14);x.lineTo(X,y0+this.h+14);x.stroke()}x.restore()}
    const K=this.kn,t=K?K.t:9,dn=t<.07?t/.07:t<.22?1-(t-.07)/.15:0,kx=K&&t<.5?K.x:lerp(K?K.x:520,520,clamp((t-.5)*3,0,1)),ky=BRD.y-40+dn*46;if(!this.out)Cook.big(x,'k_knife',kx+4,ky,430,-Math.PI/2,{sy:.42,ax:.36,ay:.86})}};
/* ---------- 丟進鍋子：每樣材料一個小盤子，點一下就飛進去 ---------- */
const Toss={set(cb){const s=Cook.st,b=$('ckp');b.textContent='';this.left=s.ks.filter(i=>!(MORSEL[i]&&MORSEL[i].n===0));this.cb=cb;for(const i of this.left){const e=el('button','pl');e.append(ic(IT[i].f,50));e.k_=i;e.setAttribute('aria-label',IT[i].n);e.onclick=()=>{if(e.dead)return;e.dead=1;e.classList.add('gone');this.go(i)};b.append(e)}},
  key(d){if(!d)return;const e=[...$('ckp').children].find(e=>!e.dead);e&&e.onclick()},
  go(id,far){const s=Cook.st,i=this.left.indexOf(id);if(i<0)return;this.left.splice(i,1);if(!far)Team.tell({a:'ts',k:id});else{const e=[...$('ckp').children].find(e=>e.k_==id);if(e){e.dead=1;e.classList.add('gone')}}const L=bits(id,s.slice[id]?s.even:1);for(const p of L){const a=rand(0,TAU),q=Math.sqrt(Math.random())*.72;p.x=320+rand(-60,60);p.y=1100;const X=WOK.x+Math.cos(a)*WOK.rx*q,Y=WOK.y+Math.sin(a)*WOK.ry*q,t=rand(.42,.62);p.fly=t;p.tx=X;p.ty=Y;p.vx=(X-p.x)/t;p.vy=(Y-p.y)/t;p.z=0;p.vz=t*1300/2;p.vr=rand(-6,6);p.new=T;s.pcs.push(p)}Snd.fx('swish');s.hist.push(id);setTimeout(()=>{if(Cook.st===s){Snd.fx(s.D.m=='boil'?'plop':'siz');for(let k=0;k<5;k++)CFx.oil(WOK.x+rand(-120,120),WOK.y+rand(-90,90),2,s.D.m=='boil'?'#ffffff':'#ffe9a8');CFx.steam(WOK.x,WOK.y-40,5)}},480);if(!this.left.length)setTimeout(()=>{if(Cook.st===s)this.cb&&this.cb()},620)},
  /* 在空中 */
  air(p,dt){if(!(p.fly>0))return false;p.fly-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vz-=1300*dt;p.a+=p.vr*dt;if(p.fly<=0){p.z=0;p.x=p.tx;p.y=p.ty;p.vx*=.1;p.vy*=.1}return true}};
/* 上面那條：煮到哪裡了，金色那段最好 */
const Bar={show(a,b){this.a=a;this.b=b;$('ckl').hidden=false;$('ckz').style.left=a*100+'%';$('ckz').style.width=(b-a)*100+'%';this.at(0)},at(v){$('ckn').style.left=clamp(v,0,1)*100+'%'},hide(){$('ckl').hidden=true},
  /* 離金色那段多遠：1 剛好 */
  hit(v,s=.22){return v<this.a?clamp(1-(this.a-v)/s,0,1):v>this.b?clamp(1-(v-this.b)/s,0,1):1}};
const flame=(x,h)=>{for(let i=0;i<15;i++){const a=.18+i/14*(Math.PI-.36),X=WOK.x-Math.cos(a)*(WOK.rx+12),Y=WOK.y+Math.sin(a)*(WOK.ry+20),H=(16+h*46)*(.8+.3*Math.sin(T*13+i*2.1)),w=9+h*7;x.fillStyle=h>.72?'rgba(255,150,50,.85)':'rgba(92,164,240,.85)';x.beginPath();x.moveTo(X-w,Y);x.quadraticCurveTo(X-w*.6,Y+H*.5,X-Math.cos(a)*H*.6,Y+H);x.quadraticCurveTo(X+w*.6,Y+H*.5,X+w,Y);x.closePath();x.fill();x.fillStyle='rgba(255,246,210,.75)';x.beginPath();x.ellipse(X,Y+H*.24,w*.45,H*.2,0,0,7);x.fill()}};
/* ---------- 炒：一直翻，黏住就焦了 ---------- */
const Stir={begin(){const s=Cook.st;s.pcs=[];this.p=0;this.go=0;this.sx=450;this.sy=760;this.ang=0;this.act=0;Cook.set(this,s.D.n,'點下面的盤子，丟進鍋子裡');Bar.show(.74,.9);Toss.set(()=>{this.go=1;Cook.say('手指按著鍋鏟，一直翻');});Snd.fx('siz')},
  key(d){if(!this.go){Toss.key(d);return}if(d&&this.p>.6)this.done()},
  down(x,y){this.move(x,y)},move(x,y){const s=Cook.st;if(!s.dn)return;const dx=x-this.sx,dy=y-this.sy;this.tvx=(this.tvx||0)*.5+dx*30;this.tvy=(this.tvy||0)*.5+dy*30;this.mx=x;this.my=y},
  up(){},
  step(dt){const s=Cook.st,A=s.pcs;let px=this.sx,py=this.sy;if(s.dn&&this.mx!=null){const u=(this.mx-WOK.x)/(WOK.rx*.92),v=(this.my-WOK.y)/(WOK.ry*.92),l=Math.max(1,hyp(u,v));const X=WOK.x+u/l*WOK.rx*.92,Y=WOK.y+v/l*WOK.ry*.92,k=1-Math.exp(-dt*26);this.sx+=(X-this.sx)*k;this.sy+=(Y-this.sy)*k}else{this.sx+=(470-this.sx)*dt*3;this.sy+=(790-this.sy)*dt*3}
    const vx=(this.sx-px)/dt,vy=(this.sy-py)/dt,Q=[{x:this.sx,y:this.sy,vx,vy,sp:hyp(vx,vy),d:s.dn}];for(const o of Team.spat(dt))Q.push(o);const work=Q.reduce((m,q)=>m+(q.d&&q.sp>50?1:0),0);this.act+=((work>0?1:0)-this.act)*dt*3;Team.spot(this.sx,this.sy,s.dn);let br=0,n=0;
    for(const p of A){if(Toss.air(p,dt))continue;n++;for(const q of Q){const dx=p.x-q.x,dy=p.y-q.y,d=hyp(dx,dy),R=p.r+46;if(q.d&&d<R&&q.sp>40){const k=(1-d/R)*.9;p.vx+=q.vx*k*dt*13+dx/(d||1)*q.sp*k*dt*7;p.vy+=q.vy*k*dt*13+dy/(d||1)*q.sp*k*dt*7;p.vr=rand(-7,7)*k+(p.vr||0)*.6;p.z=Math.max(p.z,k*14)}}
      p.vx+=(WOK.x-p.x)*dt*2.4;p.vy+=(WOK.y+14-p.y)*dt*2.4;const f=Math.exp(-dt*5.2);p.vx*=f;p.vy*=f;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=(p.vr||0)*dt;p.vr=(p.vr||0)*f;p.z*=Math.exp(-dt*9);const u=(p.x-WOK.x)/(WOK.rx-p.r*.7),v=(p.y-WOK.y)/(WOK.ry-p.r*.6),l=hyp(u,v);if(l>1){p.x=WOK.x+u/l*(WOK.rx-p.r*.7);p.y=WOK.y+v/l*(WOK.ry-p.r*.6);p.vx*=-.2;p.vy*=-.2}
      const m=hyp(p.vx,p.vy);if(m>26)p.stay=Math.max(0,p.stay-dt*5);else p.stay+=dt;if(this.go&&p.stay>2.4)p.burn=Math.min(1,p.burn+dt*.16);br+=p.burn}
    for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const a=A[i],b=A[j];if(a.fly>0||b.fly>0)continue;const dx=b.x-a.x,dy=b.y-a.y,d=hyp(dx,dy)||1,m=(a.r+b.r)*.62;if(d<m){const k=(m-d)/d*.5*Math.min(1,dt*9);a.x-=dx*k;a.y-=dy*k;b.x+=dx*k;b.y+=dy*k}}
    this.burn=n?br/n:0;const heat=A.length?1:.3;Snd.hum('siz',heat*(.16+.2*this.act));if(this.go){this.p+=dt/9.5*(.62+.38*this.act);Team.sync({a:'p',p:this.p});Bar.at(this.p/1.06);if(this.p>.55)$('ckg').hidden=false;$('ckg').classList.toggle('hot',Bar.hit(this.p/1.06)==1);if(this.act<.25&&this.p>.08)Cook.say('快翻，黏鍋了');else if(this.p/1.06>Bar.b)Cook.say('太久了，快起鍋');else if(this.p/1.06>Bar.a)Cook.say('就是現在！');else if(this.act>.5)Cook.say('');if(this.p>1.2&&s.help==null)this.done()}
    if(A.length&&Math.random()<dt*(3+9*this.act))CFx.steam(WOK.x,WOK.y-30);if(this.burn>.12&&Math.random()<dt*14)CFx.smoke(WOK.x,WOK.y-40);if(this.act>.4&&Math.random()<dt*9)CFx.oil(this.sx,this.sy,1)},
  done(){const v=Bar.hit(this.p/1.06)*.62+clamp(1-this.burn*2.2,0,1)*.38;Bar.hide();Snd.fx('gong');Cook.finish(v)},
  draw(x){const s=Cook.st;Cook.bg(x,'k_stove');flame(x,.62);const ck=clamp(this.p,0,1);if(s.pcs.length){const g=x.createRadialGradient(WOK.x-40,WOK.y-60,20,WOK.x,WOK.y,WOK.rx);g.addColorStop(0,'rgba(255,214,130,.34)');g.addColorStop(1,'rgba(255,190,90,0)');x.fillStyle=g;x.beginPath();x.ellipse(WOK.x,WOK.y,WOK.rx,WOK.ry,0,0,7);x.fill()}
    for(const p of[...s.pcs].sort((a,b)=>(a.fly>0?1e4:0)+a.y-(b.fly>0?1e4:0)-b.y)){if(!(p.fly>0)){x.fillStyle='rgba(20,12,8,.25)';x.beginPath();x.ellipse(p.x+3,p.y+p.r*.4,p.r*.85,p.r*.5,0,0,7);x.fill()}bit(x,p,ck)}
    for(const o of Object.values(Team.o))Cook.big(x,'k_spat',o.x,o.y,350,0,{ax:.2,ay:.8,a:.8});if(this.go||s.dn)Cook.big(x,'k_spat',this.sx,this.sy,350,0,{ax:.2,ay:.8})}};
/* ---------- 煮：按住開大火，放開變小火，讓它剛好滾 ---------- */
const Boil={begin(){const s=Cook.st;s.pcs=[];this.p=0;this.h=.25;this.b=.2;this.go=0;this.ov=0;this.sp=0;this.ok=0;this.tt=0;this.bub=[];Cook.set(this,s.D.n,'點下面的盤子，丟進鍋子裡');Bar.show(.5,.74);Toss.set(()=>{this.go=1;Cook.say('按住開大火，放開變小火')});$('ckl').classList.add('bo')},
  key(d){if(!this.go){Toss.key(d);return}Cook.st.dn=d},down(){},move(){},up(){},
  step(dt){const s=Cook.st,far=s.help!=null,n_=(s.dn?1:0)+Team.holds();if(s.dn!==this.ld){this.ld=s.dn;Team.tell({a:'h',d:s.dn?1:0})}if(far&&this.to_){for(const k of['h','b','p','ov'])this[k]+=(this.to_[k]-this[k])*Math.min(1,dt*9)}else{this.h=clamp(this.h+(n_&&this.go?.62+.3*(n_-1):-.42)*dt,.08,1);this.b+=(this.h-this.b)*dt*1.9}const b=this.b,A=s.pcs;for(const p of A){if(Toss.air(p,dt))continue;const w=b*26;p.x+=Math.sin(T*1.7+p.s*20)*w*dt+(WOK.x-p.x)*dt*.12;p.y+=Math.cos(T*1.4+p.s*31)*w*.8*dt+(WOK.y-p.y)*dt*.12;p.a+=Math.sin(T+p.s*9)*dt*.5*b;p.z=Math.sin(T*(2+b*5)+p.s*12)*(2+b*5);const u=(p.x-WOK.x)/(WOK.rx*.82-p.r*.6),v=(p.y-WOK.y)/(WOK.ry*.8-p.r*.6),l=hyp(u,v);if(l>1){p.x=WOK.x+u/l*(WOK.rx*.82-p.r*.6);p.y=WOK.y+v/l*(WOK.ry*.8-p.r*.6)}}
    for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const a=A[i],c=A[j];if(a.fly>0||c.fly>0)continue;const dx=c.x-a.x,dy=c.y-a.y,d=hyp(dx,dy)||1,m=(a.r+c.r)*.7;if(d<m){const k=(m-d)/d*.5*Math.min(1,dt*5);a.x-=dx*k;a.y-=dy*k;c.x+=dx*k;c.y+=dy*k}}
    if(Math.random()<dt*b*b*70){const a=rand(0,TAU),q=Math.sqrt(Math.random())*.8;this.bub.push({x:WOK.x+Math.cos(a)*WOK.rx*q,y:WOK.y+Math.sin(a)*WOK.ry*q,t:0,r:rand(6,12)+b*12})}for(const q of this.bub)q.t+=dt*(1.6+b*2);this.bub=this.bub.filter(q=>q.t<1);
    Snd.hum('bub',b*.22);if(Math.random()<dt*(2+b*7))CFx.steam(WOK.x,WOK.y-60);if(!this.go)return;Bar.at(b);const z=Bar.hit(b)==1;$('ckf').style.width=clamp(this.p,0,1)*100+'%';if(far){Cook.say(z?this.p>.86?'快好了':'剛剛好，就這樣':b>Bar.b?'太滾了，放開':'不夠熱，按住');return}this.tt+=dt;Team.sync({a:'b',h:this.h,b,p:this.p,ov:this.ov});if(z){this.p+=dt/8;this.ok+=dt;Cook.say(this.p>.86?'快好了':'剛剛好，就這樣')}else if(b>Bar.b){this.p+=dt/16;this.ov+=dt*(b-Bar.b)*4.5;Cook.say('太滾了，放開');if(this.ov>1){this.ov=0;this.sp++;this.h=.2;Snd.fx('siz');navigator.vibrate&&navigator.vibrate([30,30,30]);for(let k=0;k<4;k++)CFx.oil(WOK.x+rand(-220,220),WOK.y+WOK.ry,3,'#ffffff');CFx.steam(WOK.x,WOK.y+120,12);Cook.say('滿出來了！')}}else{this.p+=dt/22;if(this.tt>1.5)Cook.say('不夠熱，按住')}this.ov=Math.max(0,this.ov-dt*.12);if(this.p>=1)this.done2()},
  done2(){const v=clamp(this.ok/this.tt*1.18+.08-this.sp*.16,0,1);Bar.hide();$('ckl').classList.remove('bo');Snd.fx('gong');Cook.finish(v)},
  draw(x){const s=Cook.st,b=this.b,W=s.D.w||'#e8dcc0';Cook.bg(x,'k_stove');flame(x,this.h);const R=WOK.rx*(.86+.05*b+.05*this.ov),Q=WOK.ry*(.84+.05*b+.05*this.ov);x.save();x.beginPath();x.ellipse(WOK.x,WOK.y+4,R,Q,0,0,7);const g=x.createRadialGradient(WOK.x-70,WOK.y-80,30,WOK.x,WOK.y,R);g.addColorStop(0,mixC(W.length==7?W:'#e8dcc0','#ffffff',.42));g.addColorStop(.6,W);g.addColorStop(1,mixC(W,'#8a6a48',.34));x.fillStyle=g;x.fill();x.lineWidth=4;x.strokeStyle='rgba(74,53,38,.55)';x.stroke();x.clip();
    x.lineWidth=5;x.strokeStyle='rgba(255,255,255,.3)';for(let i=0;i<3;i++){const q=.3+((T*.16+i/3)%1)*.66;x.globalAlpha=(1-q)*1.1*b;x.beginPath();x.ellipse(WOK.x,WOK.y,R*q,Q*q,0,0,7);x.stroke()}x.globalAlpha=1;for(const p of[...s.pcs].filter(p=>!(p.fly>0)).sort((a,c)=>a.y-c.y))bit(x,p,clamp(this.p*1.2,0,1));
    x.fillStyle=W;x.globalAlpha=.24;x.fillRect(0,300,640,700);x.globalAlpha=1;for(const q of this.bub){const k=Math.sin(q.t*Math.PI);x.globalAlpha=.85*k;x.lineWidth=3;x.strokeStyle='rgba(255,255,255,.95)';x.fillStyle='rgba(255,255,255,.28)';x.beginPath();x.arc(q.x,q.y-k*5,q.r*(.5+.5*q.t),0,7);x.fill();x.stroke()}x.globalAlpha=1;
    if(this.ov>.05){x.fillStyle='rgba(255,255,255,.8)';for(let i=0;i<26;i++){const a=i/26*TAU,q=1-.05*((i*7)%3);x.globalAlpha=clamp(this.ov*1.3,0,1);x.beginPath();x.arc(WOK.x+Math.cos(a)*R*q,WOK.y+Math.sin(a)*Q*q,10+((i*5)%4)*5+this.ov*9,0,7);x.fill()}x.globalAlpha=1}x.restore();for(const p of s.pcs)if(p.fly>0)bit(x,p,0)}};
/* ---------- 煎：兩面都要金黃，往上撥就翻面 ---------- */
const Pan={begin(){const s=Cook.st;this.f=0;this.v=0;this.side=[0,0];this.up_=0;this.y0=null;this.sc=[];this.n=3;this.go=1;this.re=0;this.turn();this.fish=s.id=='tilapia';this.sp=.2;Cook.set(this,s.D.n,'底下煎成金黃，就往上撥');Bar.show(.6,.8);$('ckp').textContent='';Snd.fx('siz');CFx.oil(WOK.x,WOK.y,14)},
  key(d){if(d)this.flip()},down(x,y){this.y0=y;this.t0=T},move(x,y){if(this.y0!=null&&this.y0-y>46){this.y0=null;this.flip()}},up(x,y){if(this.y0!=null&&T-this.t0<.3)this.flip();this.y0=null},
  turn(){this.my=Team.mine(this.sc.length)},
  flip(far){if(this.up_>0)return;const v=far!=null?far:this.side[this.f];if(far==null&&!this.my){Snd.fx('tap');Cook.say(`這次換${Team.whose(this.sc.length)}翻`);return}if(v<.16){Snd.fx('tap');Cook.say('再等一下');return}if(far==null)Team.tell({a:'fl',v:+v.toFixed(3),n:this.sc.length});const h=Bar.hit(v,.34);this.sc.push(h);this.up_=.62;Snd.fx(h==1?'yosh':'swish');navigator.vibrate&&navigator.vibrate(18);CFx.oil(WOK.x,WOK.y+60,10);Cook.say(h==1?'漂亮！':v<Bar.a?'還有點白':'有點焦，也很香')},
  step(dt){Snd.hum('siz',this.up_>0?.1:.26);if(this.up_>0){this.up_-=dt;if(this.up_<=0){this.f^=1;this.turn();Snd.fx('siz');CFx.oil(WOK.x,WOK.y+30,8);CFx.steam(WOK.x,WOK.y,4);this.sp*=1.12;if(this.sc.length>=this.n)this.end();else if(!this.my)Cook.say(`換${Team.whose(this.sc.length)}翻`)}return}this.side[this.f]=Math.min(1.1,this.side[this.f]+dt*this.sp);const v=this.side[this.f];Bar.at(v);if(v>1&&Math.random()<dt*12)CFx.smoke(WOK.x,WOK.y);if(Math.random()<dt*5)CFx.steam(WOK.x,WOK.y-20);if(Math.random()<dt*7)CFx.oil(WOK.x+rand(-140,140),WOK.y+rand(-60,100),1);if(v>Bar.a&&v<=Bar.b&&this.my)Cook.say('就是現在，翻！');if(this.sc.length==2&&this.side[this.f]>.5&&!this.re){this.re=1;this.side[this.f]=.3}},
  end(){this.re=0;Bar.hide();Snd.fx('gong');Cook.finish(this.sc.reduce((a,b)=>a+b,0)/this.sc.length)},
  draw(x){Cook.bg(x,'k_stove');flame(x,.5);const u=this.up_>0?1-this.up_/.62:0,z=Math.sin(u*Math.PI)*330,sy=this.up_>0?Math.cos(u*Math.PI):1,face=sy>=0?this.f^1:this.f,v=this.side[face],br=clamp(v,0,1.1);x.fillStyle='rgba(20,12,8,.3)';x.beginPath();x.ellipse(WOK.x,WOK.y+34,180*(1-u*.0),140,0,0,7);x.fill();const o={sy:Math.max(.08,Math.abs(sy)),tn:v>.85?['#4a2814',Math.min(.75,.42+(v-.85)*1.6)]:v>.04?['#b9701f',br*.52]:null};
    if(this.fish)Cook.spr(x,'c_tilapia',WOK.x,WOK.y-z,430,-.12,Object.assign(o,{sx:face?-1:1}));else Cook.big(x,'k_cake',WOK.x,WOK.y-z,390,this.f*.9,o);
    Cook.big(x,'k_spat',WOK.x+118,WOK.y+150-(this.up_>0?Math.sin(u*Math.PI)*80:0),400,this.up_>0?-Math.sin(u*Math.PI)*.35:0,{ax:.2,ay:.8})}};
/* ---------- 一顆一顆翻：地瓜球、章魚燒、大福 ---------- */
const Ball={begin(){const s=Cook.st,D=s.D,n=s.id=='daifuku'?4:6;this.wood=s.id=='daifuku';this.a=[];for(let i=0;i<n;i++){const a=i/n*TAU-1.3;this.a.push({x:(this.wood?BRD.x:WOK.x)+Math.cos(a)*(this.wood?122:142),y:(this.wood?BRD.y:WOK.y)+Math.sin(a)*(this.wood?116:128),v:-.12*i,s:rand(.26,.34),n:0,g:this.wood?.92:.74,pr:0,b:0,sc:[]})}Bar.hide();$('ckp').textContent='';Cook.set(this,D.n,{yamball:'浮起來變金黃，就壓一下，它會變胖',takoyaki:'圈圈變金色，就點它翻面',daifuku:'搓到圈圈變金色，點一下就包好了'}[s.id]);if(!this.wood)Snd.fx('siz')},
  key(d){if(!d)return;const L=this.a.filter(b=>b.n<3).sort((p,q)=>q.v-p.v);L[0]&&this.tap(L[0])},
  down(x,y){let b=null,m=86;for(const q of this.a){const d=hyp(q.x-x,q.y-y);if(d<m&&q.n<3){m=d;b=q}}b&&this.tap(b)},
  tap(b,far){const j=this.a.indexOf(b),v0=b.v;if(far!=null)b.v=far;else if(b.v<.2){b.pr=.1;Snd.fx('tap');return}else Team.tell({a:'bt',j,v:+v0.toFixed(3),n:b.n});const h=b.v<.6?clamp(1-(.6-b.v)/.36,0,1):b.v>.84?clamp(1-(b.v-.84)/.3,0,1):1;b.sc.push(h);b.n++;b.v=0;b.pr=.26;b.g+=.13;b.s*=1.06;Snd.fx('note',64+b.n*4+(h==1?3:0));if(h==1)CFx.add({x:b.x,y:b.y,r:46,gr:130,life:.3,c:'#fff2b0',al:.6});if(!this.wood)CFx.oil(b.x,b.y,5);navigator.vibrate&&navigator.vibrate(10);if(this.a.every(q=>q.n>=3))setTimeout(()=>{if(Cook.st&&Cook.st.g==this&&!Cook.st.end)this.end()},620)},
  step(dt){Snd.hum('siz',this.wood?0:.2);for(const b of this.a){b.pr=Math.max(0,b.pr-dt);if(b.n>=3)continue;b.v+=dt*b.s;if(b.v>1.12){b.v=.1;b.sc.push(.15);b.b=Math.min(1,b.b+.28);if(!this.wood)CFx.smoke(b.x,b.y);Snd.fx('no');Cook.say('有一顆忘記了')}}if(!this.wood&&Math.random()<dt*8)CFx.oil(WOK.x+rand(-150,150),WOK.y+rand(-110,120),1);if(!this.wood&&Math.random()<dt*4)CFx.steam(WOK.x,WOK.y-20)},
  end(){const A=this.a.flatMap(b=>b.sc);Snd.fx('gong');Cook.finish(A.reduce((a,b)=>a+b,0)/A.length)},
  draw(x){const D=Cook.st.D;if(this.wood)Cook.bg(x,'k_board');else{Cook.bg(x,'k_stove');flame(x,.5);x.save();x.beginPath();x.ellipse(WOK.x,WOK.y+6,WOK.rx*.87,WOK.ry*.86,0,0,7);x.globalAlpha=.8;const g=x.createRadialGradient(WOK.x-70,WOK.y-80,20,WOK.x,WOK.y,WOK.rx);g.addColorStop(0,mixC(D.w,'#ffffff',.45));g.addColorStop(1,D.w);x.fillStyle=g;x.fill();x.restore()}
    for(const b of this.a){const k=b.pr>0?Math.sin(b.pr/.26*Math.PI):0,bob=this.wood?0:Math.sin(T*3+b.x)*4,R=112*b.g*(b.n>=3?1.05:1),X=b.x+(this.wood&&b.n<3?Math.cos(T*9+b.y)*5:0),Y=b.y+bob+(this.wood&&b.n<3?Math.sin(T*9+b.y)*5:0);x.fillStyle='rgba(50,30,15,.22)';x.beginPath();x.ellipse(X+3,Y+R*.42,R*.5,R*.24,0,0,7);x.fill();if(D.ball=='mochi'){x.save();x.translate(X,Y);x.scale(1+k*.12,1-k*.16);x.lineWidth=4;x.strokeStyle=OUT;x.fillStyle='#fdf7ee';x.beginPath();x.arc(0,0,R*.52,0,7);x.fill();x.stroke();if(b.n<3)Cook.spr(x,'v_stra',0,-R*.04,R*(.62-b.n*.08),0,{a:1-b.n*.22});else{x.fillStyle='#f6b3b0';x.globalAlpha=.5;x.beginPath();x.arc(0,-R*.05,R*.26,0,7);x.fill();x.globalAlpha=1}x.fillStyle='rgba(255,255,255,.9)';x.beginPath();x.ellipse(-R*.2,-R*.24,R*.12,R*.07,-.6,0,7);x.fill();x.restore()}else Cook.big(x,D.ball,X,Y,R*1.06,b.n*1.6+k*2,{sx:1+k*.16,sy:1-k*.28,a:1});if(b.b>0){x.globalAlpha=b.b*.5;x.fillStyle='#3a2618';x.beginPath();x.arc(X,Y,R*.5,0,7);x.fill();x.globalAlpha=1}
      if(b.n<3&&b.v>0){const r=R*.5+17,z=b.v>=.6&&b.v<=.84;x.lineCap='round';x.lineWidth=11;x.strokeStyle='rgba(74,53,38,.5)';x.beginPath();x.arc(X,Y,r,0,7);x.stroke();x.lineWidth=7;x.strokeStyle=z?'#ffd23e':b.v>.84?'#e6705f':'#fffaf0';x.beginPath();x.arc(X,Y,r,-Math.PI/2,-Math.PI/2+TAU*Math.min(1,b.v));x.stroke()}}}};
/* ---------- 擺盤：點哪裡就擺哪裡 ---------- */
const Plate={begin(){const s=Cook.st;this.q=[];this.a=[];for(const id of s.ks){if(!(IT[id].k=='fruit')&&has(MORSEL,id)){const L=MORSEL[id],n=id=='fillet'?7:5;for(let i=0;i<n;i++)this.q.push({id,L,f:IT[id].f,r0:id=='fillet'?50:36,s:i/n});continue}const c=s.slice[id]||[0,1],F=ATLAS.f[IT[id].f],im=UI.pg(F[0]);for(let i=0;i<c.length-1;i++)this.q.push({F,im,a:c[i],b:c[i+1],id})}const n=this.q.length;this.q=this.q.map((p,i)=>[p,(i*7)%n]).sort((a,b)=>a[1]-b[1]).map(v=>v[0]);this.n=n;Cook.set(this,s.D.n,'點盤子，把它們擺上去');$('ckp').textContent='';Bar.hide()},
  R:206,Q:158,
  key(d){if(!d||!this.q.length)return;const i=this.a.length,k=i/this.n*TAU*2-1.6,r=i<this.n/2?.74:.36;this.put(BRD.x+Math.cos(k)*this.R*r,BRD.y+Math.sin(k)*this.Q*r)},
  down(x,y){this.put(x,y)},
  put(x,y,far){if(!this.q.length)return;const u=(x-BRD.x)/this.R,v=(y-BRD.y)/this.Q;if(hyp(u,v)>1.05){Snd.fx('tap');Cook.say('盤子在中間');return}const p=this.q.shift();p.x=x;p.y=y;p.r=Math.atan2(v,u)+Math.PI/2+Math.sin(x*7+y*3)*.14;if(!far)Team.tell({a:'pl',x:Math.round(x),y:Math.round(y)});p.t=0;this.a.push(p);Snd.fx('note',[60,64,67,72,76,79,84][this.a.length%7]);Snd.fx('soft');CFx.add({x,y,r:14,gr:120,life:.24,c:'#fff6d0',al:.5});if(!this.q.length){Cook.say('擺好了，好漂亮');setTimeout(()=>{if(Cook.st&&Cook.st.g==this)this.end()},1100)}else Cook.say(`還有 ${this.q.length} 塊`)},
  step(dt){for(const p of this.a)p.t+=dt},
  end(){Snd.fx('gong');Cook.finish(1)},
  one(x,p,X,Y,k,r){if(p.L){bit(x,{L:p.L,f:p.f,r:p.r0*k,a:p.id=='fillet'?r+Math.PI/2:r,s:p.s,x:X,y:Y,z:0,burn:0},0);return}const F=p.F,w=(p.b-p.a)*F[3];x.save();x.translate(X,Y);x.rotate(r);x.scale(k,k);if(p.im.complete)x.drawImage(p.im,F[1]+p.a*F[3],F[2],Math.max(1,w),F[4],-w/2,-F[4]/2,w,F[4]);x.restore()},
  draw(x){Cook.bg(x,'k_board');Cook.big(x,'k_plate',BRD.x,BRD.y,500);for(const p of this.a){const e=Math.min(1,p.t/.16),k=(p.L?1:232/Math.max(p.F[3],p.F[4]))*(1.4-.4*e);x.fillStyle='rgba(60,40,25,.14)';x.beginPath();x.ellipse(p.x+3,p.y+10,26,13,0,0,7);x.fill();this.one(x,p,p.x,p.y-(1-e)*60,k,p.r)}const q=this.q[0];if(q){const k=q.L?.9:210/Math.max(q.F[3],q.F[4]);x.fillStyle='rgba(255,250,238,.94)';x.strokeStyle=OUT;x.lineWidth=5;x.beginPath();x.arc(320,1030,86,0,7);x.fill();x.stroke();this.one(x,q,320,1030+Math.sin(T*3)*5,k,.2)}}};
/* ---------- 一起煮：掌廚的人說了算，幫忙的人把手的動作傳過去 ---------- */
const Team={L:[],o:{},hd:{},t:0,ct:0,
  STG:()=>({cut:Cut,fry:Stir,boil:Boil,pan:Pan,ball:Ball,plate:Plate}),
  name:i=>i===Party.i?Me().name:(Party.g.get(i)||{n:'朋友'}).n,
  main:()=>Cook.st&&Cook.st.help==null,
  tell(b,but){const s=Cook.st;if(!s||!Party.link)return;if(s.help!=null)Party.post(s.help,{t:'kk',b});else for(const i of this.L)if(i!==but)Party.post(i,{t:'kk',b})},
  /* 讓旁邊的朋友知道有人在煮 */
  begin(){this.L=[];this.o={};this.hd={};this.busy={};this.t=0;this.call(1)},
  call(first){const s=Cook.st;if(!s||s.help!=null||s.end||!Party.link)return;for(const a of Party.g.values())if(a.pl==Party.here()&&!a.zz&&!this.L.includes(a.pi))Party.post(a.pi,{t:'kk',b:{a:'on',id:s.id,f:first?1:0}})},
  step(dt){const s=Cook.st;if(!s)return;if(!Party.link){if(s.help==null)for(const i of[...this.L])this.drop(i);return}if(s.wait){s.wt=(s.wt||0)+dt;/* 等太久了，自己切 */if(s.wt>25){s.cuts.push(...Object.values(this.busy));this.busy={};s.wait=0;s.wt=0;Cook.next();return}}else s.wt=0;this.ct+=dt;if(this.ct>3){this.ct=0;this.call()}if(s.help!=null&&!Party.g.has(s.help)){UI.toast('掌廚的人走了，這一鍋先收起來','e_sweat',3000);Cook.quit();return}for(const i of[...this.L])if(!Party.g.has(i)||Party.g.get(i).zz)this.drop(i)},
  drop(i){this.L=this.L.filter(j=>j!==i);delete this.o[i];delete this.hd[i];const s=Cook.st;if(s&&this.busy&&this.busy[i]){s.cuts.push(this.busy[i]);delete this.busy[i];if(s.wait){s.wait=0;Cook.next()}}if(s&&s.g===Pan)Pan.turn()},
  leave(){const s=Cook.st;if(!s)return;if(!s.end||s.help!=null&&!s.got)this.tell(s.help!=null?{a:'bye'}:{a:'x'});if(s.help==null&&Party.link)for(const a of Party.g.values())Party.post(a.pi,{t:'kk',b:{a:'off'}});this.L=[];this.o={};this.hd={}},
  /* 幫忙的人先拿一樣去切 */
  give(i){const s=Cook.st,c=s.g===Cut&&s.cuts.pop();if(c){this.busy[i]=c;return c}return null},
  cut(id){const s=Cook.st;if(s.help!=null){this.tell({a:'cd',k:id,c:s.slice[id].map(v=>+v.toFixed(3))});Cook.set(Cut,'等一下','切好了，等'+this.name(s.help)+'那邊');Cut.idle=1}else this.tell({a:'sl',k:id,c:s.slice[id].map(v=>+v.toFixed(3))})},
  hold(){const s=Cook.st;if(s.help!=null)return true;const B=Object.keys(this.busy);if(B.length){s.wait=1;Cook.set(Cut,'等一下',`${B.map(i=>this.name(+i)).join('、')}還在切`);Cut.idle=1;return true}Cut.idle=0;s.stage=s.D.m;this.tell({a:'go',sl:s.slice});return false},
  sync(b){if(this.L.length&&T-this.t>.13){this.t=T;for(const k in b)if(typeof b[k]=='number')b[k]=+b[k].toFixed(3);this.tell(b)}},
  /* 鍋鏟 */
  spot(x,y,d){if(!Cook.st||!Party.link||Cook.st.help==null&&!this.L.length||T-(this.st_||0)<.075)return;this.st_=T;this.tell({a:'sp',x:Math.round(x),y:Math.round(y),d:d?1:0})},
  spat(dt){const L=[];for(const i in this.o){const o=this.o[i],px=o.x,py=o.y,k=1-Math.exp(-dt*16);o.x+=(o.tx-o.x)*k;o.y+=(o.ty-o.y)*k;const vx=(o.x-px)/dt,vy=(o.y-py)/dt;L.push({x:o.x,y:o.y,vx,vy,sp:hyp(vx,vy),d:o.d})}return L},
  holds(){return Object.values(this.hd).filter(Boolean).length},
  /* 煎的時候輪流翻 */
  all(){const s=Cook.st;return s.help!=null?s.all||[s.help,Party.i]:[Party.i,...this.L]},
  mine(n){const A=this.all();return A[n%A.length]===Party.i},whose(n){const A=this.all();return this.name(A[n%A.length])},
  /* ---------- 走過去幫忙 ---------- */
  join(a){if(!Mode.is('walk')&&!Mode.is('sit'))return;if(Mode.is('sit'))stand();if(Bag.max<=Me().bag.length){Snd.fx('no');UI.toast('背包滿了，先清一格出來','i_bag');return}P.lookAt(a);Snd.fx('pick');this.asked=[a.pi,T];Party.post(a.pi,{t:'kk',b:{a:'join'}})},
  async ok(d,f){if(!this.asked||this.asked[0]!==f||T-this.asked[1]>8||!has(DISH,d.id)||Cook.on)return;this.asked=null;const D=DISH[d.id],ks=(Array.isArray(d.ks)?d.ks:[]).filter(k=>has(IT,k)).slice(0,5);Mode.set('cook');P.stop();try{await Cook.load()}catch(e){Mode.set('walk');Party.post(f,{t:'kk',b:{a:'bye'}});return}if(!Party.g.has(f)){Mode.set('walk');return}
    const s=Cook.st={id:d.id,D,need:{},ks,cuts:[],pcs:[],t:0,score:1,even:1,slice:this.slices(d.sl),hist:[],help:f,all:(Array.isArray(d.all)?d.all:[]).map(v=>num(v)|0)};this.L=[];this.o={};this.hd={};this.busy={};Cook.show_();if(d.cut&&has(IT,d.cut)&&ATLAS.f[IT[d.cut].f])Cut.begin(d.cut);else if(d.go){this.go_(s,d)}else{Cook.set(Cut,'等一下','等'+this.name(f)+'切完');Cut.idle=1}if(this.late){const L=this.late;this.late=null;for(const q of L)this.got(q,f)}},
  slices(o){const r={};if(o&&typeof o=='object')for(const k in o)if(has(IT,k)&&Array.isArray(o[k])){const c=o[k].slice(0,12).map(v=>clamp(num(v),0,1)).sort((a,b)=>a-b);if(c.length>1){c[0]=0;c[c.length-1]=1;r[k]=c}}return r},
  go_(s,d){Cut.idle=0;Object.assign(s.slice,this.slices(d.sl));this.STG()[s.D.m].begin();for(const k of Array.isArray(d.hist)?d.hist:[])if(s.ks.includes(k))Toss.go(k,1);if(d.p)s.g.p=clamp(num(d.p),0,1)},
  end(st){const s=Cook.st;if(!this.L.length)return;s.N=this.L.map(i=>this.name(i));this.tell({a:'end',st,all:[Party.i,...this.L]})},
  /* ---------- 收到的 ---------- */
  got(d,f){const a=Party.g.get(f),s=Cook.st;if(!a)return;
    if(d.a=='on'){if(!has(DISH,d.id))return;a.ck=d.id;a.ct=T;if(d.f&&a.pl==Party.here()&&hyp(a.x-P.x,a.y-P.y)<12)UI.toast(`${a.n}開始煮${DISH[d.id].n}，走過去可以一起煮`,'d_'+d.id,3600);return}if(d.a=='off'){a.ck=null;return}
    if(d.a=='join'){if(!s||s.help!=null||s.end||this.L.length>2||s.g&&s.g.p>.6){Party.post(f,{t:'kk',b:{a:'nope'}});return}if(this.L.includes(f))return;this.L.push(f);const go=s.stage?1:0,c=go?null:this.give(f);Party.post(f,{t:'kk',b:{a:'ok',id:s.id,ks:s.ks,sl:s.slice,cut:c,go,hist:go?s.hist:[],p:go&&s.g.p||0,all:[Party.i,...this.L]}});this.tell({a:'all',all:[Party.i,...this.L]},f);Snd.fx('yo');Cook.say(`${a.n}來幫忙了`);if(s.g===Pan)Pan.turn();return}
    if(d.a=='nope'){UI.toast('這一鍋快好了，等下一鍋','e_sweat',2600);return}if(d.a=='ok'){this.ok(d,f);return}
    if(!s){if(this.asked&&this.asked[0]===f)(this.late=this.late||[]).push(d);return}const main=s.help==null;if(main?!this.L.includes(f):s.help!==f)return;const G=s.g,i=main?f:num(d.i)|0;if(main&&['sp','ts','fl','bt','pl'].includes(d.a))this.tell(Object.assign({},d,{i:f}),f);
    switch(d.a){
      case'cd':if(!main||!this.busy[f])return;{const id=this.busy[f];delete this.busy[f];const c=this.slices({[id]:d.c})[id];if(c){s.slice[id]=c;const w=c.slice(1).map((v,k)=>v-c[k]),m=1/w.length;(s.evs=s.evs||[]).push(clamp(1.25-w.reduce((q,v)=>q+Math.abs(v-m),0)/w.length/m*1.15,0,1));s.even=s.evs.reduce((q,v)=>q+v,0)/s.evs.length}if(G===Cut&&!Cut.idle)Cut.tray();if(s.wait&&!Object.keys(this.busy).length){s.wait=0;Cook.next()}}break;
      case'sl':if(!main)Object.assign(s.slice,this.slices({[d.k]:d.c}));break;
      case'go':if(!main&&(!G||G===Cut))this.go_(s,d);break;
      case'all':if(!main&&Array.isArray(d.all))s.all=d.all.map(v=>num(v)|0);if(G===Pan)Pan.turn();break;
      case'ts':if(s.ks.includes(d.k)&&G!==Cut)Toss.go(d.k,1);break;
      case'sp':{const o=this.o[i]=this.o[i]||{x:num(d.x),y:num(d.y)};o.tx=clamp(num(d.x),0,640);o.ty=clamp(num(d.y),0,1280);o.d=d.d?1:0}break;
      case'p':if(!main&&G===Stir&&Stir.go)Stir.p=clamp(num(d.p),0,1.3);break;
      case'h':this.hd[f]=d.d?1:0;break;
      case'b':if(!main&&G===Boil)Boil.to_={h:num(d.h),b:num(d.b),p:num(d.p),ov:num(d.ov)};break;
      case'fl':if(G===Pan&&num(d.n)===Pan.sc.length)Pan.flip(clamp(num(d.v),0,1.1));break;
      case'bt':if(G===Ball){const b=Ball.a[num(d.j)|0];if(b&&b.n===num(d.n))Ball.tap(b,clamp(num(d.v),.2,1.1))}break;
      case'pl':if(G===Plate)Plate.put(clamp(num(d.x),0,640),clamp(num(d.y),0,1280),1);break;
      case'done':if(main&&!s.end&&G!==Cut){if(G===Stir)G.done();else if(G!==Boil&&G!==Pan)Cook.finish(clamp(num(d.v),0,1))}break;
      case'end':if(!main){const st=clamp(num(d.st)|0,1,3);s.end=1;s.got=1;s.stars=st;s.N=(Array.isArray(d.all)?d.all:[]).map(v=>num(v)|0).filter(v=>v!==Party.i).map(v=>this.name(v));Snd.hum('siz',0);Snd.hum('bub',0);Bar.hide();$('ckg').hidden=true;$('ckp').textContent='';Cook.gain(s.id,st)}break;
      case'bye':if(main){Cook.say(`${a.n}先離開了`);this.drop(f)}break;
      case'x':if(!main){UI.toast(`${a.n}這一鍋不煮了`,'e_sweat',2600);s.end=1;s.got=1;Cook.quit()}break}}};
/* ---------- 接到島上其他地方 ---------- */
const HOB=['stove','grill'],furnLabel=o=>HOB.includes(o.id)?'做菜':Feast.can(o)?'開飯':'看看';
FURN.feast={n:'辦桌圓桌',buy:2600,h:1.45,w:2.7,d:1.15,out:1,say:'紅桌布一鋪，就覺得等一下會有人來敬酒。'};IT.feast=Object.assign({id:'feast',k:'furn',f:'n_feast'},FURN.feast);
TASKS.cook={t:'煮一道菜',n:1,if:()=>S.flags.hob};TASKS.feast={t:'請人吃一頓飯',n:1,if:()=>S.flags.hob&&S.tot.cook>0};
MAILS.push({id:'stove',when:()=>!!S.flags.met_bear&&S.flags.days>=2,from:'阿墩',t:'爐子',b:'我換了新的爐子。\n\n舊的還很好，只是火比較慢。慢慢煮，反而比較好吃。\n\n搬去你家了。番茄炒蛋的做法，我寫在爐子側邊。\n\n第一次煮，多煮一點。\n\n……會有人聞到味道的。',then:()=>Cook.gift()},
 {id:'feast',when:()=>S.tot.feast>=3,from:'里長伯',t:'公物移轉',b:'各位鄉親：\n\n聽說你家最近，常常有人去吃飯。\n\n里辦公處有一張辦桌用的大圓桌，上一次用，是燈塔還亮著的時候。\n\n放著也是放著。搬去你那邊，它比較不會無聊。\n\n一次可以坐六個人。……我那一份，飯多一點。',then(){S.store.feast=(S.store.feast||0)+1;UI.toast('「辦桌圓桌」放進收納櫃了','n_feast',4200);Snd.fx('fan')}});
/* 居民也會說想吃什麼 */
{const mk=Quest.make.bind(Quest);Quest.make=(id,r)=>{const B=S.rec&&Object.keys(S.rec).filter(i=>S.rec[i].n&&has(DISH,i)&&i!='odd');if(B&&B.length&&r()<.2)return{t:'get',it:'d:'+pick(B,r),n:1};return mk(id,r)}}
