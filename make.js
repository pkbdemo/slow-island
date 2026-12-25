'use strict';
/* 動手做：木頭、石頭、雜草變成擺在島上的東西。 */
const CRAFT={
 fence:{n:'白木柵欄',f:'p_fence',h:.85,w:1.2,d:.3,need:{wood:2},say:'白漆還有一點點沒乾。'},
 crate:{n:'小木箱',f:'p_crate',h:1.1,w:1.2,d:.6,need:{wood:3},say:'裡面可以放東西，也可以放貓。'},
 sign:{n:'木頭路牌',f:'p_sign',h:1.25,w:1.0,d:.3,need:{wood:3},say:'還沒寫字。不知道要指去哪裡的時候，空白的比較誠實。'},
 bfence:{n:'竹籬笆',f:'p_bfence',h:.8,w:1.6,d:.3,need:{wood:2},say:'綁得很鬆，風吹過去會咿呀一聲。'},
 scare:{n:'稻草人',f:'h_scare',h:2.2,w:1.2,d:.4,need:{wood:3,weed:6},say:'麻雀都不怕它。牠們每天停在它的手上聊天。'},
 sbox:{n:'種子箱',f:'h_seedbox',h:1.2,w:.9,d:.5,need:{wood:4},say:'旁邊寫著：「錢放進去就好，我不會數。」'},
 duck:{n:'木頭鴨',f:'h_duck',h:.8,w:.8,d:.4,need:{wood:3,weed:2},say:'是木頭刻的。可是你轉過頭的時候，牠好像動了一下。'},
 stump:{n:'樹樁椅',f:'p_stump',h:.95,w:1.1,d:.6,sit:1,need:{wood:4},say:'年輪數了兩次，數出來不一樣。'},
 pot:{n:'陶土盆栽',f:'p_pot',h:1.1,w:.9,d:.5,need:{stone:3,weed:2},say:'本來是雜草，種進盆子裡就是盆栽了。'},
 barrel:{n:'木桶盆栽',f:'p_barrel',h:1.25,w:1.0,d:.5,need:{wood:4,weed:3},say:'以前裝醬油的桶子。葉子聞起來有一點鹹。'},
 bench:{n:'公園長椅',f:'p_bench',h:1.05,w:1.7,d:.5,sit:1,need:{wood:6,stone:2},say:'坐得下兩個人，和一隻不肯說自己在旁邊的石虎。'},
 lantern:{n:'紅燈籠柱',f:'p_lantern',h:1.95,w:.9,d:.4,light:[1,.45,.28],lz:1.05,need:{wood:4,bouquet:1},say:'天黑了會自己亮。用花汁染的紅。'},
 fire:{n:'營火',f:'p_fire',h:1.0,w:1.2,d:.6,light:[1,.62,.25],lz:.5,need:{wood:4,stone:4},say:'劈啪，劈啪。很適合發呆。'},
 rock:{n:'庭園大石',f:'p_rock',h:1.15,w:1.5,d:.7,need:{stone:7},say:'沒有人知道它是怎麼搬來的。包括你。'},
 lamp:{n:'街燈',f:'p_lamp',h:2.75,w:.7,d:.4,light:[1,.70,.36],lz:2.4,need:{stone:6,glass:2},say:'海玻璃做的燈罩，光會有一點點藍。'},
 well:{n:'小水井',f:'p_well',h:1.35,w:1.6,d:.9,need:{stone:12},say:'喊了一聲「喂」。它也喊了一聲「喂」。'}};
for(const i in CRAFT)IT['y'+i]=Object.assign({id:'y'+i,k:'furn',out:1,p:0},CRAFT[i]);      // 前面加 y，免得和圖鑑裡的東西同名
TASKS.make={t:'動手做 1 件東西',n:1};
const Make={ok:id=>Object.entries(CRAFT[id].need).every(([k,n])=>Bag.n(k)>=n),
  go(id){const C=CRAFT[id],key='y'+id;if(!this.ok(id)){Snd.fx('no');UI.toast('材料還不夠','i_wood');return}for(const k in C.need)Bag.take(k,C.need[k]);S.store[key]=(S.store[key]||0)+1;S.tot.make=(S.tot.make||0)+1;for(const d of[0,170,340])setTimeout(()=>Snd.fx('knock'),d);setTimeout(()=>Snd.fx('get'),560);UI.toast(`做好了「${C.n}」，放進收納櫃了`,C.f,2800);Tasks.hit('make');Save.soon();UI.bag('make')},
  panel(b){b.append(el('p','sec','木頭：搖樹、在北邊樹林撿。石頭：敲大石頭。做好的東西用「布置」擺出來。'));for(const id in CRAFT){const C=CRAFT[id],ok=this.ok(id),l=el('button','li'+(ok?'':' no'));l.append(ic(C.f,60));const t=el('span');t.append(el('b','',C.n));const r=el('small','needs');for(const k in C.need){const q=el('i',Bag.n(k)>=C.need[k]?'y':'');q.append(ic(IT[k].f,22),document.createTextNode(`${Math.min(Bag.n(k),C.need[k])}/${C.need[k]}`));r.append(q)}t.append(r);l.append(t,el('span','p',ok?'動手做':'缺材料'));l.onclick=()=>this.go(id);b.append(l)}}};
