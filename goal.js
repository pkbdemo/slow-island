'use strict';
/* 目標：主線一次只給一件，做完馬上接下一件。下面三件小事做完一件就補一件，可以一直做。
   進度都從存檔裡原本就有的數字算，所以提早做過的事不會白做。存在 S.gl：d 做完的、s 先放著的、c 另外數的、n 做完幾件、k 今天的小事、e 長期目標 */
const Where={
  near(L,ok=()=>1){let b=null,bd=1e9;for(const o of L){if(!o||!ok(o))continue;const d=hyp(o.x-P.x,o.y-P.y);if(d<bd){bd=d;b=o}}return b},
  res(ok=()=>1){const r=this.near(Res.on,r=>!r.hidden&&!r.inside&&Res.here(r)&&ok(r.id));return r&&{x:r.x,y:r.y+.95,o:r,z:r.H+.55}},
  one(id){return this.res(i=>i==id)},
  door(id){const h=House[id];return{x:h.x+h.door[0],y:h.y+h.door[1]+.35,o:{x:h.x+h.door[0],y:h.y+.05},z:2.5,room:id}},
  fish(ok=()=>1){const f=this.near(Fishes.a,f=>f.al>.4&&!f.own&&!f.gone&&!f.big&&ok(f));if(f)return{x:f.x,y:f.y,o:f,z:.75,r:2.2};return{x:24,y:50.6,o:{x:24,y:51.6},z:.8}},
  bug(){const b=this.near(Bugs.a);if(b)return{x:b.x,y:b.y+.8,o:b,z:(b.z||0)+.9,r:1.5};const f=this.near(FL,o=>!o.cutd);return f&&{x:f.x,y:f.y+.6,o:f,z:1.2}},
  drop(ok,z=.8){const d=this.near(Drops.a,d=>!d.hide&&ok(d));return d&&{x:d.x,y:d.y,o:d,z}},
  shell(){return this.drop(d=>IT[d.id].k=='shell')||{x:24,y:51,o:{x:24,y:51.4},z:.8}},
  tree(){const t=this.near(Obj,o=>o.k=='tree'&&Tree.fruit(o));return t&&{x:t.x,y:t.y+.8,o:t,z:2.4}},
  dig(){const s=this.near(Day.digs||[]);return s&&{x:s.x,y:s.y,o:s,z:.8}},
  rock(){const r=this.near(Obj,o=>o.k=='rock'&&(S.day.picked[o.id]||0)<4);return r&&{x:r.x,y:r.y+.8,o:r,z:r.H+.5}},
  mus(){return this.one('pangolin')||(met('pangolin')?this.door('museum'):null)},
  farm:()=>({x:FX0+3.6,y:FY0+2.4,o:{x:FX0+3.6,y:FY0+2.2},z:2.2}),
  stall:()=>({x:STX,y:STY+.9,o:{x:STX,y:STY},z:2.6}),
  tailor:()=>Tailor.a&&{x:Tailor.a.x,y:Tailor.a.y+.9,o:Tailor.a,z:2.4},
  bench(){const b=this.near(Obj,o=>o.k=='bench');return b&&{x:b.x,y:b.y+.8,o:b,z:1.6}},
  obj(k,z){const o=Obj.find(o=>o.k==k);return o&&{x:o.x,y:o.y+.9,o,z}},
  stove(){if([...S.home.items].some(q=>q.id=='stove'||q.id=='grill'))return this.door('home');const f=this.near(Obj,o=>o.k=='furn'&&(o.id=='stove'||o.id=='grill'||o.f=='n_stove'||o.f=='n_grill'));return f?{x:f.x,y:f.y+.9,o:f,z:2}:this.door('home')}};
const nKeys=o=>Object.keys(o||{}).length,met=i=>!!S.flags['met_'+i],gc=i=>S.gl&&S.gl.c[i]||0,
  friends=l=>Object.keys(RES).filter(i=>Res.lv(i)>=l).length;
/* 圖、誰在講、要做什麼、幾次、怎麼算、去哪裡、怎麼做、做完說什麼、獎勵貝幣；ok 現在做不做得到 */
const CHAP=['安頓下來','種點什麼','變成鄰居','換個樣子','生火煮飯','慢慢變成家'],CGIFT=['lampf','bike','guitar','mirror','tea','swing'];
const GOALS=[
 {id:'hi',ch:0,i:'e_note',who:'magpie',t:'跟 3 個居民打招呼',n:3,v:()=>Object.keys(RES).filter(met).length,at:()=>Where.res(i=>!met(i)),how:'走到他旁邊，按右下角的大按鈕',say:'大家都知道你來了！',c:150},
 {id:'shell',ch:0,i:'c_whelk',who:'magpie',t:'在海邊撿 3 個貝殼',n:3,v:()=>S.tot.shell,at:()=>Where.shell(),how:'會發亮的就是。走過去按「撿起來」',say:'海每天早上都會再送一些來。',c:120},
 {id:'fish',ch:0,i:'i_rod',who:'cat',t:'釣到第 1 條魚',n:1,v:()=>S.tot.fish,at:()=>Where.fish(),how:'看到魚影就甩竿。浮標整個沉下去再拉',say:'……不是運氣。是你有等。',c:200},
 {id:'bug',ch:0,i:'i_net',who:'pangolin',t:'捉到第 1 隻蟲',n:1,v:()=>S.tot.bug,at:()=>Where.bug(),how:'走慢一點靠近，用跑的牠會先跑掉',say:'你、你走路很輕。我聽得出來。',c:200},
 {id:'donate',ch:0,i:'i_book',who:'pangolin',t:'捐 1 樣東西給生態館',n:1,v:()=>nKeys(S.don),at:()=>Where.mus(),how:'跟阿鱗說「我想捐東西」。魚、蟲、挖到的老東西都可以',say:'第一格亮了。後面還有很多格，不、不急。',c:200},
 {id:'sell',ch:0,i:'i_coin',who:'monkey',t:'到柑仔店賣 1 樣東西',n:1,v:()=>gc('sell'),at:()=>Where.door('shop'),how:'進去按「賣東西」。魚、蟲、貝殼、菜都收',say:'成交！以後東西都拿來，我算你市價啦！',c:150},
 {id:'tum',ch:0,i:'i_rice',who:'bear',t:'吃 1 樣東西，把肚子填飽一點',n:1,v:()=>gc('eat'),at:()=>Where.tree()||Where.door('shop'),how:'點左上角的碗，選一樣來吃',say:'……有吃就好。慢慢吃。',c:100},
 {id:'deco',ch:0,i:'n_shelf',who:'magpie',t:'在家裡或院子擺 1 件家具',n:1,v:()=>gc('deco'),at:()=>Where.door('home'),how:'按右邊的「布置」，從收納櫃挑一件出來',say:'這樣就像有人住了！',c:200},
 {id:'field',ch:1,i:'v_hoe',who:'buffalo',t:'跟里長伯借一塊田',n:1,v:()=>S.farm&&S.farm.ok?1:0,at:Where.farm,how:'走進田裡，按「種田」',say:'種下去，就只剩下等。等我很會。',c:150},
 {id:'sow',ch:1,i:'m_sprout',who:'buffalo',t:'種 4 塊菜',n:4,v:()=>S.farm&&S.farm.ok?Math.max(S.farm.tot||0,Farm.sum().n):0,at:Where.farm,how:'選一種菜，手指按住滑過去。小白菜最快',say:'很好。它們現在開始，跟你一樣住在這裡。',c:150},
 {id:'water',ch:1,i:'v_pump',who:'deer',t:'幫 4 塊菜澆水',n:4,v:()=>gc('water'),at:Where.farm,how:'種好以後，再滑過去一次就是澆水',say:'它們說，涼涼的，很舒服。',c:120},
 {id:'make',ch:1,i:'i_craft',who:'monkey',t:'動手做 1 件東西',n:1,v:()=>S.tot.make||0,at:()=>Where.drop(d=>d.id=='wood')||Where.rock()||Where.tree(),how:'撿木頭、敲石頭。打開背包，選「動手做」',say:'手很巧嘛！要不要來我店裡上班？……開玩笑的。',c:200},
 {id:'crop',ch:1,i:'v_basket',who:'buffalo',t:'收成 4 塊菜',n:4,v:()=>S.farm?S.farm.tot||0:0,ok:()=>S.farm&&S.farm.ok&&(S.farm.tot||0)+Farm.sum().ripe>=4,at:Where.farm,how:'熟了會晃。在田裡滑過去就能收',say:'你看，沒有催它，它也會好。',c:200},
 {id:'stall',ch:1,i:'v_jar',who:'monkey',t:'在菜攤擺 1 樣東西',n:1,v:()=>S.stall&&((S.stall.g||[]).filter(Boolean).length||S.stall.n>0)?1:0,ok:()=>S.stall&&S.stall.ok,at:Where.stall,how:'田的右邊那一攤。菜、水果、料理都能擺',say:'放著就好，大家會自己投錢。這座島就這點好。',c:250},
 {id:'gift',ch:2,i:'i_gift',who:'deer',t:'送居民 1 份禮物',n:1,v:()=>S.tot.gift,at:()=>Where.res(i=>met(i)&&!S.day.gift[i]),how:'跟他說話，選「送你一個東西」。送對了他會記得',say:'收到禮物的人，會把那一天記得很久。',c:200},
 {id:'quest',ch:2,i:'e_bang',who:'magpie',t:'幫居民完成 1 件委託',n:1,v:()=>S.tot.quest,ok:()=>Object.values(S.day.q||{}).some(q=>!q.done)||S.tot.quest>0,at:()=>{const q=S.day.q||{};return Where.res(i=>q[i]&&!q[i].done&&(!q[i].on||Quest.ready(i)))||Where.res(i=>q[i]&&!q[i].done)},how:'頭上有驚嘆號的人，有事想拜託你',say:'他剛剛跟全島說你很可靠！是我幫他說的！',c:250},
 {id:'flower',ch:2,i:'m_seed',who:'deer',t:'種下 1 株花或 1 棵樹',n:1,v:()=>S.garden.length?1:gc('plant'),at:()=>Where.one('deer')||{x:24.2,y:46,o:{x:24.2,y:46},z:1},how:'跟朵朵說「我想買種子」。打開背包，選種子，按「種下去」',say:'它剛剛跟我說，它喜歡這個位置。',c:200},
 {id:'pet',ch:2,i:'p_box',who:'buffalo',t:'帶 1 隻貓或狗回家',n:1,v:()=>nKeys(S.pet),ok:()=>!!Pets.box||nKeys(S.pet)>0,at:()=>Pets.box?{x:Pets.box.x,y:Pets.box.y+.8,o:Pets.box,z:1.6}:Where.door('home'),how:'家門口的紙箱裡，有小傢伙在等人',say:'登記好了。從今天起，牠是本里的里民。',c:300},
 {id:'pal',ch:2,i:'e_heart',who:'bear',t:'和 1 個居民變成朋友',n:1,v:()=>friends(2),at:()=>Where.res(i=>met(i)&&!S.day.talk[i])||Where.res(met),how:'每天聊聊天、送禮物、幫一點忙，慢慢就熟了',say:'……朋友就是，不用想要說什麼。',c:400},
 {id:'fruit',ch:2,i:'c_orange',who:'bear',t:'搖樹，撿 6 顆水果',n:6,v:()=>S.tot.fruit,at:()=>Where.tree()||Where.drop(d=>IT[d.id].k=='fruit'),how:'走到有水果的樹旁邊，搖一搖',say:'水果可以吃，可以送人，也可以煮。',c:150},
 {id:'white',ch:3,i:'i_spool',who:'white',t:'認識裁縫阿繡',n:1,v:()=>met('white')?1:0,ok:()=>Tailor.awake(),at:Where.tailor,how:'拱形路燈那條路旁邊的裁縫車。早上七點到晚上十點',say:'肩膀寬一點點，記下來了。',c:150},
 {id:'cotton',ch:3,i:'v_cott',who:'white',t:'種棉花，收成 1 次',n:1,v:()=>S.farm&&S.farm.got&&S.farm.got.cott||nKeys(S.cl)?1:0,ok:()=>S.farm&&S.farm.ok,at:Where.farm,how:'棉花可以請阿繡做衣服',say:'這團棉花，已經有一件衣服在裡面了。',c:200},
 {id:'cloth',ch:3,i:'i_hanger',who:'white',t:'拿到 1 套新衣服',n:1,v:()=>nKeys(S.cl),ok:()=>Tailor.awake()||nKeys(S.cl)>0,at:Where.tailor,how:'請阿繡做一套。居民變熟了，也會送你他的',say:'轉一圈我看看。……嗯，就是你。',c:300},
 {id:'look',ch:3,i:'i_cam',who:'magpie',t:'穿上新衣服拍 1 張照',n:1,v:()=>gc('photo'),at:()=>({x:36,y:38.6,o:{x:36,y:38.2},z:1.2}),how:'打開「選單」按「拍照」，可以擺表情',say:'洗出來了嗎？我要貼在公告欄！',c:200},
 {id:'cook',ch:4,i:'n_stove',who:'bear',t:'煮好第 1 道菜',n:1,v:()=>S.tot.cook||0,ok:()=>!!S.flags.hob,at:()=>Where.stove(),how:'走到爐子旁邊，按「開火」',say:'……有煙，有香味。這樣就算是家了。',c:300},
 {id:'feast',ch:4,i:'n_table',who:'cat',t:'請居民吃 1 頓飯',n:1,v:()=>S.tot.feast||0,ok:()=>!!S.flags.hob&&(S.tot.cook||0)>0,at:()=>Where.door('home'),how:'帶著料理走到桌子旁邊，按「開飯」',say:'我不是餓。是剛好坐著。……還有嗎。',c:400},
 {id:'dish',ch:4,i:'d_tomegg',who:'bear',t:'學會煮 4 道不一樣的菜',n:4,v:()=>Object.entries(Cook.book()).filter(([k,b])=>k!='odd'&&b&&b.n>0).length,ok:()=>!!S.flags.hob,at:()=>Where.stove(),how:'居民會教你。丟幾樣材料下去試，也試得出來',say:'你的廚房，味道跟我的不一樣。這樣很好。',c:500},
 {id:'radi',ch:4,i:'v_radi',who:'buffalo',t:'拔起 1 顆大蘿蔔',n:1,v:()=>S.farm?S.farm.gi||0:0,ok:()=>S.farm&&S.farm.ok&&(CROP.radi.m.includes(Clock.m)||S.farm.gi>0),at:Where.farm,how:'四顆蘿蔔種成一個方塊，每一塊都澆水。熟了找大家來拔',say:'我在旁邊看，沒有出力。……有幫忙喊。',c:500},
 {id:'museum',ch:5,i:'i_book',who:'pangolin',t:'生態館收滿 12 樣東西',n:12,v:()=>nKeys(S.don),at:()=>Where.mus(),how:'不一樣的魚、蟲、老東西，各捐一個',say:'有人站在櫃子前面，看了好久。是、是我。',c:600},
 {id:'house',ch:5,i:'h_home',who:'monkey',t:'把房子擴建 1 次',n:1,v:()=>S.home.lv,at:()=>Where.door('shop'),how:'存夠錢，到柑仔店請吉桑蓋',say:'樑是我親手釘的！有一根是歪的，那是設計！',c:600},
 {id:'pals',ch:5,i:'i_heart',who:'magpie',t:'和 4 個居民變成朋友',n:4,v:()=>friends(2),at:()=>Where.res(i=>met(i)&&Res.lv(i)<2&&!S.day.talk[i])||Where.res(i=>met(i)&&Res.lv(i)<2)||Where.res(met),how:'看「居民」那一頁，知道每個人喜歡什麼',say:'現在全島都有人會幫你收衣服了！',c:700},
 {id:'part',ch:5,i:'i_key',who:'spoonbill',t:'找到燈塔的第 1 樣東西',n:1,v:()=>Math.max(Story.n(),S.flags.lit?1:0),at:()=>Where.res(i=>Story.wants(i))||Where.res(met),how:'頭上有燈泡的居民，有心事想說',say:'那座燈，以前是我們回家的路。',c:500},
 {id:'light',ch:5,i:'h_light',who:'spoonbill',t:'點亮燈塔',n:7,v:()=>S.flags.lit?7:Math.min(6,Story.n()),at:()=>Story.n()>=7?Where.door('light'):Where.res(i=>Story.wants(i))||Where.res(met),how:'七樣都找到，天黑後去燈塔',say:'我看到了。在很遠的地方，就看到了。',c:2000}];
/* 主線做完，或是剩下的都要等：永遠都有下一個 */
const LONG=[
 {id:'fish',i:'i_rod',f:n=>`釣到第 ${n} 條魚`,v:()=>S.tot.fish,s:10,at:()=>Where.fish(),how:'看到魚影就甩竿'},
 {id:'bug',i:'i_net',f:n=>`捉到第 ${n} 隻蟲`,v:()=>S.tot.bug,s:8,at:()=>Where.bug(),how:'走慢一點靠近'},
 {id:'don',i:'i_book',f:n=>`生態館收滿 ${n} 樣`,v:()=>nKeys(S.don),s:5,at:()=>Where.mus(),how:'圖鑑裡還沒捐的，都拿去給阿鱗',mx:()=>Object.keys(IT).filter(i=>['fish','bug','old'].includes(IT[i].k)).length},
 {id:'farm',i:'v_basket',f:n=>`收成第 ${n} 塊菜`,v:()=>S.farm&&S.farm.tot||0,s:24,ok:()=>S.farm&&S.farm.ok,at:Where.farm,how:'種下去、澆水、等一下'},
 {id:'gift',i:'i_gift',f:n=>`送出第 ${n} 份禮物`,v:()=>S.tot.gift,s:6,at:()=>Where.res(i=>met(i)&&!S.day.gift[i]),how:'每個人一天收一份'},
 {id:'quest',i:'e_bang',f:n=>`完成第 ${n} 件委託`,v:()=>S.tot.quest,s:4,at:()=>{const q=S.day.q||{};return Where.res(i=>q[i]&&!q[i].done)},how:'頭上有驚嘆號的人'},
 {id:'cook',i:'n_stove',f:n=>`煮好第 ${n} 道菜`,v:()=>S.tot.cook||0,s:6,ok:()=>!!S.flags.hob,at:()=>Where.stove(),how:'走到爐子旁邊開火'},
 {id:'dish',i:'d_tomegg',f:n=>`會煮 ${n} 種菜`,v:()=>Object.entries(Cook.book()).filter(([k,b])=>k!='odd'&&b&&b.n>0).length,s:3,ok:()=>!!S.flags.hob,at:()=>Where.stove(),how:'學新的菜，或自己試',mx:()=>Object.keys(DISH).length-1},
 {id:'pal',i:'i_heart',f:n=>`和 ${n} 個居民變成好朋友`,v:()=>friends(3),s:1,at:()=>Where.res(i=>met(i)&&Res.lv(i)<3),how:'聊天、送禮物、一起吃飯',mx:()=>Object.keys(RES).length-1},
 {id:'cl',i:'i_hanger',f:n=>`收集 ${n} 套衣服`,v:()=>Wear.count()[0],s:2,at:Where.tailor,how:'衣櫥裡會寫怎麼拿到',mx:()=>Wear.count()[1]}];
const Goal={cur:null,t:0,bad:0,pos:null,
  get g(){return S.gl||(S.gl={d:{},s:{},c:{},n:0,k:{d:'',n:0},e:null})},
  open:G=>!G.ok||!!G.ok(),
  /* 第一次有目標的存檔：做過的都算，一次領 */
  init(){if(!S||S.gl||S.flags.intro!=2||Party.away)return;const g=this.g,old=(S.flags.days||0)>=2||S.tot.fish>=3;if(old){if(S.farm&&S.farm.tot)g.c.water=4;if(S.home.items.length>3||S.out.length)g.c.deco=1;if((S.flags.days||0)>=2)g.c.sell=1;if(nKeys(S.cl))g.c.photo=1}
    let k=0,c=0;for(const G of GOALS)if(G.v()>=G.n){g.d[G.id]=1;k++;c+=Math.round(G.c*.4)}g.n=k;g.new=1;
    if(k>2){coin(c);setTimeout(()=>{const n=this.pick();Farm.card('magpie','我幫你排了一張清單！',`前面 ${k} 件你早就做過了，補你 ${c.toLocaleString()} 貝幣。${n?`接下來：${n.t}`:''}`,[],9,n?['帶我去',()=>this.go()]:null)},900)}
    else setTimeout(()=>{const n=this.pick();if(n)Farm.card('magpie','一次做一件就好！',`左上角會寫現在要做什麼。第一件：${n.t}。`,[],9,['帶我去',()=>this.go()])},2600);Save.soon()},
  /* 收過哪幾章的家具。後來才加進舊章節的目標，做完不會再送一次 */
  cg(){const g=this.g;if(!g.cg){g.cg={};CHAP.forEach((n,c)=>{const L=GOALS.filter(G=>G.ch==c&&!['tum','pet'].includes(G.id)&&!g.d[G.id]);if(!L.length)g.cg[c]=1})}return g.cg},
  has(G){return G&&!G.long&&!this.g.d[G.id]&&this.open(G)&&!!G.at()},
  /* 現在的目標。換了就黏著，不會一下這個一下那個 */
  pick(){const g=this.g;if(this.cur&&!this.cur.long&&!g.d[this.cur.id]&&!g.s[this.cur.id]&&this.bad<8){const G=this.cur;if(this.has(G)){this.bad=0;return G}this.bad++;return G}
    const L=GOALS.filter(G=>this.has(G)),a=L.find(G=>!g.s[G.id])||null;this.bad=0;if(a)return this.cur=a;const l=this.long();if(l)return this.cur=l;const b=L.sort((x,y)=>g.s[x.id]-g.s[y.id])[0];return this.cur=b||null},
  long(){const g=this.g,mk=(L,to,fr)=>({id:'L'+L.id,long:L,i:L.i,t:L.f(to),n:to,fr,v:L.v,at:L.at,how:L.how,c:300});const ok=L=>(!L.ok||L.ok())&&!!L.at();
    if(g.e){const L=LONG.find(q=>q.id==g.e.k);if(L&&(L.v()>=g.e.to||ok(L)))return mk(L,g.e.to,g.e.fr)}
    let b=null,bs=-1;for(const L of LONG){if(!ok(L)||L.id==g.el||g.es&&g.es[L.id]==S.day.key)continue;const v=L.v();let to=(Math.floor(v/L.s)+1)*L.s;if(L.mx)to=Math.min(to,L.mx());if(to<=v)continue;const q=1-(to-v)/L.s+Math.random()*.6;if(q>bs){bs=q;b=[L,to,v]}}
    if(!b)return null;g.e={k:b[0].id,to:b[1],fr:b[2]};Save.soon();return mk(...b)},
  prog(G){const v=Math.min(G.n,G.v()),f=G.fr||0;return[v-f,G.n-f]},
  chap(){const g=this.g;for(let c=0;c<CHAP.length;c++){const L=GOALS.filter(G=>G.ch==c),n=L.filter(G=>g.d[G.id]).length;if(n<L.length)return{c,n,L}}return null},
  /* 另外數的：賣、擺、澆水、拍照、種花 */
  hit(i,n){const m=Me();if(!m.gl||!['sell','deco','water','photo','plant','eat'].includes(i))return;m.gl.c[i]=(m.gl.c[i]||0)+n},
  step(dt){this.t-=dt;if(this.t>0||!S||S.flags.intro!=2)return;this.t=.45;if(this.to&&!P.path&&(this.to.x==null||hyp(this.to.x-P.x,this.to.y-P.y)>4))this.to=null;if(Party.away){this.pos=null;Tasks.fill();return}if(!Mode.is('walk')){this.pos=null;return}
    if(!S.gl){this.init();UI.tasks();return}this.cg();Tasks.fill();
    const c=this.cur,G=this.pick();if(G!=c||this.pg!=(G&&G.v()))UI.tasks();this.pg=G&&G.v();if(!G){this.pos=null;return}
    if(G.v()>=G.n&&$('fcard').hidden&&!P.pose){this.done(G);return}this.pos=GL.V.ind?null:G.at()},
  done(G){const g=this.g;let c=0,k=0,gift=null,ch=G.ch,F=G;while(G&&G.v()>=G.n&&k<12){k++;c+=G.c;const was=G.long?null:this.chap();if(G.long){g.el=G.long.id;g.e=null;g.ln=(g.ln||0)+1;m_stamp(1)}else{g.d[G.id]=1;delete g.s[G.id]}g.n++;const L=was&&GOALS.filter(q=>q.ch==G.ch);if(L&&L.every(q=>g.d[q.id])&&!this.cg()[G.ch]){g.cg[G.ch]=1;gift=CGIFT[G.ch];ch=G.ch;S.store[gift]=(S.store[gift]||0)+1}this.cur=null;G=this.pick();if(G&&G.long)break}
    coin(c);Snd.fx('fan');Fx.spark(P.x,P.y,2.2,14);P.emote('spark',1.6);const n=this.pick();UI.tasks();const b=$('tasks').querySelector('.gl');if(b)b.classList.add('pop');
    const say=F.say?`「${F.say}」`:'';Farm.card(F.who||null,gift?`第 ${ch+1} 章「${CHAP[ch]}」完成！`:k>1?`一次完成 ${k} 件！`:`完成：${F.t}`,`${say}+${c.toLocaleString()} 貝幣${gift?`，還有「${FURN[gift].n}」，放進收納櫃了`:''}。${n?`接下來：${n.t}`:''}`,gift?['n_'+gift]:F.who?[]:[n?n.i:'i_star'],gift?11:8.5,n?['帶我去',()=>this.go()]:null);Save.soon()},
  skip(){const G=this.cur,g=this.g;if(!G)return;if(G.long){g.es=g.es||{};g.es[G.long.id]=S.day.key;g.el=G.long.id;g.e=null}else g.s[G.id]=Date.now();this.cur=null;this.pick();Save.soon();UI.tasks()},
  /* 帶我去：自己走過去，到了告訴你怎麼做 */
  async go(G=this.cur,k=0){if(!G||Party.away&&!G.free)return;if(MapV.on)MapV.close();if(Mode.is('sheet'))UI.close();if(Mode.is('sit'))stand();if(!Mode.is('walk'))return;let a=G.at();if(!a){UI.toast('現在找不到，晚一點再來看看',G.i);return}
    const tell=()=>UI.toast(G.how,G.i,4200);if(GL.V.ind){if(a.room&&a.room==Room.id){tell();return}await exitRoom();if(!Mode.is('walk')||GL.V.ind)return;a=G.at();if(!a)return}
    this.to=a.o;let x=a.x,y=a.y;const d=hyp(x-P.x,y-P.y);if(a.r&&d>a.r){x+=(P.x-x)/d*a.r;y+=(P.y-y)/d*a.r}if(a.o&&a.o.R&&!a.o.ghost){a.o.stop();a.o.wait=Math.max(a.o.wait||0,d/3+7)}
    const end=()=>{const b=k<5&&G.at();if(b&&b.o&&b.o.x!=null&&hyp(b.o.x-P.x,b.o.y-P.y)>(b.r||1.05)+.65){this.go(G,k+1);return}if(a.o&&a.o.x!=null)P.lookAt(a.o);tell()};P.far=20;if(!k)Snd.fx('pick');if(d<1.1){end();return}if(!P.go(x,y,end)){const n=Nav.near(x,y);if(n)P.go(n[0]+.5,n[1]+.5,end);else tell()}if(P.path&&P.path.length){const e=P.path[P.path.length-1];Fx.ring(e[0],e[1],.6,.8)}},
  /* 目標頭上的小箭頭 */
  draw(){const a=this.pos;if(!a||!Mode.is('walk')||!a.o||a.o.gone||a.o.hidden||Act.cur&&Act.cur.o===a.o)return;const k=Math.abs(Math.sin(T*2.8));GL.item({f:FR.dot,x:a.o.x,y:a.o.y,z:a.z+k*.16+.02,h:.8,ax:.5,ay:.5,tint:[1,.76,.24],a:.95,lit:.8,by:a.o.y+.06});GL.item({f:fr('i_star'),x:a.o.x,y:a.o.y,z:a.z+k*.16+.02,h:.6,ax:.5,ay:.5,lit:.8,by:a.o.y+.07})},
  /* 左上角 */
  chip(b){const G=this.pick();if(!G)return;const[v,n]=this.prog(G),d=el('div','gl'),t=el('button','gt'),q=el('span');t.append(ic(G.i,30));q.append(el('b','',G.t));if(n>1){const p=el('em');const i=el('i');i.style.width=Math.max(4,v/n*100)+'%';p.append(i,el('u','',`${v}/${n}`));q.append(p)}t.append(q);t.setAttribute('aria-label','看目標');t.onclick=()=>{Snd.fx('tick');this.sheet()};const g=el('button','gg','帶我去');g.onclick=()=>this.go();d.append(t,g);b.append(d)},
  row(t,cls){const d=el('button',cls||(t.done?'y':''));d.append(el('i'),el('span','',Tasks.txt(t)+(Tasks.n(t)>1?`（${Math.min(t.c,Tasks.n(t))}/${Tasks.n(t)}）`:'')));d.onclick=()=>{if(!t.done&&!Party.away)this.go(Tasks.goal(t))};return d},
  sheet(){const b=UI.sheet('現在要做什麼'),G=this.pick(),g=this.g,ch=this.chap();
    if(G){const l=el('div','gbig');l.append(ic(G.i,76));const t=el('div');if(!G.long){const L=GOALS.filter(q=>q.ch==G.ch);t.append(el('small','',`第 ${G.ch+1} 章　${CHAP[G.ch]}　${L.filter(q=>g.d[q.id]).length}/${L.length}`))}else t.append(el('small','','長期目標'));t.append(el('h3','',G.t),el('p','',G.how+'。'));const[v,n]=this.prog(G);if(n>1){const p=el('em'),i=el('i');i.style.width=Math.max(3,v/n*100)+'%';p.append(i,el('u','',`${v}/${n}`));t.append(p)}t.append(el('p','mm',`做完有 ${G.c} 貝幣`));l.append(t);b.append(l);const r=el('div','row'),a=el('button','btn m','帶我去'),s=el('button','btn o','先做別的');a.onclick=()=>this.go();s.onclick=()=>{Snd.fx('tick');this.skip();this.sheet()};r.append(a,s);b.append(r)}
    const N=GOALS.filter(q=>!g.d[q.id]&&q!==G).slice(0,3);if(N.length){b.append(el('p','sec','再來'));for(const q of N){const l=el('div','li nx');l.append(ic(q.i,34));const t=el('span');t.append(el('b','',q.t));if(!this.open(q))t.append(el('small','',WAIT[q.id]||'時候到了就會出現'));l.append(t);b.append(l)}}
    if(ch)b.append(el('p','mm',`第 ${ch.c+1} 章做完，會收到一件家具。`));
    const k=g.k&&g.k.d==S.day.key?g.k.n:0,m=5-k%5;b.append(el('p','sec',`隨手的小事（做完一件補一件，今天 ${k} 件，再 ${m} 件有紅包）`));for(const t of S.day.tasks){const l=el('div','li');l.append(ic(t.done?'i_star':'i_leaf',30));const q=el('span');q.append(el('b','',Tasks.txt(t)));l.append(q,el('span','p',t.done?'完成':`${Math.min(t.c,Tasks.n(t))}/${Tasks.n(t)}`));if(!t.done){l.style.cursor='pointer';l.onclick=()=>this.go(Tasks.goal(t))}b.append(l)}
    b.append(el('p','sec','集點卡（一件小事 1 點，9 點換一件家具）'));b.append(this.stamps())},
  stamps(){const s=el('div','stamps');for(let i=0;i<9;i++){const k=el('i',i<S.stamps?'y':'');if(i<S.stamps)k.append(ic('i_star',28));s.append(k)}return s}};
const WAIT={pet:'住滿兩天，家門口會多一個紙箱',crop:'等菜熟',stall:'收成 12 塊之後，田邊會多一個菜攤',cook:'阿墩會寄一封信來，留意信箱',feast:'先煮好一道菜',dish:'等你家有爐子',radi:'冬天才種得到蘿蔔',white:'早上七點到晚上十點',cloth:'阿繡早上七點到晚上十點在',cotton:'先借一塊田',quest:'明天會有新的委託'};
/* 集點 */
function m_stamp(n){const m=Me();m.stamps+=n;if(m.stamps<9)return;m.stamps-=9;m.cards++;const g=pick(Object.keys(FURN).filter(x=>!FURN[x].fest));m.store[g]=(m.store[g]||0)+1;setTimeout(()=>{UI.toast(`集點卡滿了！換到「${FURN[g].n}」，放進家裡的收納櫃了`,'i_gift',4200);Snd.fx('fan')},1500)}
/* ---------- 隨手的小事 ---------- */
TASKS.quest={t:'完成 1 件居民的委託',n:1};TASKS.wood={t:'撿 3 塊木頭',n:3};
/* 現在還剩幾次可以做；去哪裡做；怎麼做 */
const left_=(L,k)=>(L||[]).filter((q,i)=>!(S.day.picked||{})[k+i]).length,hereR=ok=>Res.on.filter(r=>!r.hidden&&Res.here(r)&&ok(r.id)).length;
const TDO={fish:[()=>9,()=>Where.fish(),'看到魚影就甩竿','i_rod',1],bug:[()=>9,()=>Where.bug(),'走慢一點靠近','i_net',1],shell:[()=>left_(S.day.shells,'s'),()=>Where.shell(),'會發亮的就是貝殼','c_whelk',2],
 fruit:[()=>3*Obj.filter(o=>o.k=='tree'&&Tree.fruit(o)).length,()=>Where.tree()||Where.drop(d=>IT[d.id].k=='fruit'),'搖一搖有水果的樹','c_orange',3],talk:[()=>hereR(i=>!S.day.talk[i]),()=>Where.res(i=>!S.day.talk[i]),'今天還沒聊過的人','e_note',1],
 gift:[()=>hereR(i=>met(i)&&!S.day.gift[i]),()=>Where.res(i=>met(i)&&!S.day.gift[i]),'跟他說話，選「送你一個東西」','i_gift',0],weed:[()=>left_(S.day.weeds,'w'),()=>Where.drop(d=>d.id=='weed'),'走到草旁邊，按「拔草」','p_weed',2],
 sell:[()=>9,()=>Where.door('shop'),'進去按「賣東西」。魚、蟲、貝殼、菜都收','i_coin',0],donate:[()=>S.bag.some(q=>['fish','bug','old'].includes(IT[q.id].k)&&!S.don[q.id])?1:0,()=>Where.mus(),'跟阿鱗說「我想捐東西」','i_book',0],
 dig:[()=>left_(S.day.digs,'d'),()=>Where.dig(),'地上有裂痕的地方可以挖','i_shovel',0],deco:[()=>1,()=>Where.door('home'),'按右邊的「布置」','n_shelf',0],rock:[()=>Obj.filter(o=>o.k=='rock').reduce((a,o)=>a+Math.max(0,4-(S.day.picked[o.id]||0)),0),()=>Where.rock(),'走到大石頭旁邊敲一敲','i_shovel',1],
 eat:[()=>1,()=>({x:28.3,y:28.6,o:{x:28.3,y:27.4},z:2}),'打開背包選一樣來吃。早餐店也有賣','c_danbing',0],sit:[()=>1,()=>Where.bench(),'走到長椅旁邊，按「坐一下」','n_rattan',0],make:[()=>S.flags.make?1:0,()=>Where.drop(d=>d.id=='wood')||Where.rock()||Where.tree(),'打開背包，選「動手做」','i_craft',0],
 farm:[()=>{const s=Farm.sum();return s.ripe+(s.min<9e5?s.n-s.ripe:0)},Where.farm,'熟了就在田裡滑過去收','v_basket',4],water:[()=>Farm.sum().dry,Where.farm,'種好以後，再滑過去一次就是澆水','v_pump',4],cook:[()=>1,()=>Where.stove(),'走到爐子旁邊開火','n_stove',0],feast:[()=>S.bag.some(q=>IT[q.id].k=='dish')?1:0,()=>Where.door('home'),'帶著料理走到桌子旁邊','n_table',0],
 quest:[()=>Object.values(S.day.q||{}).filter(q=>!q.done).length,()=>{const q=S.day.q||{};return Where.res(i=>q[i]&&!q[i].done)},'頭上有驚嘆號的人','e_bang',0],wood:[()=>left_(S.day.wood,'b'),()=>Where.drop(d=>d.id=='wood'),'北邊的草地上比較多','i_wood',2]};
const Tasks={n:t=>t.n||TASKS[t.i].n,txt(t){return TASKS[t.i].t.replace(/\d+/,this.n(t))},goal(t){const D=TDO[t.i];return{id:'t',i:D[3],t:this.txt(t),how:D[2],at:D[1],n:1,v:()=>0}},
  can(i){const D=TDO[i],K=TASKS[i];try{return!!D&&(!K.if||!!K.if())&&D[0]()>=K.n}catch(e){return false}},
  one(L,r=Math.random){const skip=[...L.map(t=>t.i),...(S.day.rec||[]).slice(-4)];let k=Object.keys(TASKS).filter(i=>!skip.includes(i)&&this.can(i));if(!k.length)k=['fish','bug','sell'].filter(i=>!L.some(t=>t.i==i));const i=pick(k,r),D=TDO[i],K=TASKS[i],h=S.gl&&S.gl.k&&S.gl.k.d==S.day.key?S.gl.k.n:0;return{i,c:0,n:Math.min(K.n+(h>2&&D[4]?Math.floor(r()*(D[4]+1)):0),Math.max(K.n,D[0]()))}},
  make(r,first){const L=(first?['talk','fish','shell']:[]).map(i=>({i,c:0,n:TASKS[i].n}));S.day.tasks=[];while(L.length<3)L.push(this.one(L,r));S.day.tasks=L},
  hit(i,n=1){const m=Me();Goal.hit(i,n);for(const t of m.day.tasks||[]){if(t.i!=i||t.done)continue;t.c+=n;if(t.c<this.n(t))continue;t.done=1;t.at=T;const g=m.gl,k=g?(g.k&&g.k.d==m.day.key?g.k:(g.k={d:m.day.key,n:0})):{n:1};k.n++;const red=k.n%5==0?200+Math.min(6,k.n/5)*100:0,c=40+red;m.day.rec=[...(m.day.rec||[]).slice(-5),i];
      UI.toast(red?`今天第 ${k.n} 件小事！紅包 ${red} 貝幣，再加 1 點`:`完成：${this.txt(t)}（1 點、${c} 貝幣）`,red?'i_gift':'i_star',red?4200:2600);coin(c);Snd.fx(red?'fan':'stamp');Fx.spark(P.x,P.y,1.6,red?14:7);m_stamp(1)}UI.tasks();Save.soon()},
  /* 做完的留兩秒讓人看到打勾，再換新的 */
  fill(){if(Party.away){const m=Me(),L=m.day&&m.day.tasks;if(!Array.isArray(L))return;for(let j=0;j<L.length;j++){const t=L[j];if(!t.done||t.at!=null&&t.at<=T&&T-t.at<2.2)continue;const i=['fish','bug'].find(i=>!L.some(q=>q!==t&&q.i==i&&!q.done));if(!i||L.some(q=>q.i==i&&!q.done))continue;L[j]={i,c:0,n:2+Math.floor(Math.random()*2),nw:T};UI.tasks()}return}if(!Array.isArray(S.day.tasks))return;let ch=0;const L=S.day.tasks;for(let j=0;j<L.length;j++){const t=L[j];if(!TASKS[t.i]||!TDO[t.i]){L[j]=this.one(L);ch=1;continue}if(t.done&&(t.at==null||t.at>T||T-t.at>2.2)){const n=this.one(L);n.nw=T;L[j]=n;ch=1}else if(!t.done&&t.c==0&&!this.can(t.i)&&!['talk','fish','shell'].includes(t.i)){L[j]=this.one(L);ch=1}}if(ch){Save.soon();UI.tasks()}}};
