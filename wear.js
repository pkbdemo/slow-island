'use strict';
/* 衣櫥。衣服、帽子、布的顏色和花色分開搭，四個主角都能穿。
   拿到新衣服的方法：裁縫阿繡、居民送的、累積送的、節日限定、戳戳樂、跟朋友交換。 */
const WEAR={                                              // dye 可以染色、c 本來的顏色、by 從哪裡來
 dress:{n:'背心洋裝',dye:1,base:1,note:'穿起來像要去遠足。'},tee:{n:'素色短袖',dye:1,base:1,note:'最舒服的那一件，通常也是最舊的那一件。'},hood:{n:'連帽外套',dye:1,base:1,note:'帽子裡放得下兩顆橘子。'},knit:{n:'毛衣',dye:1,base:1,note:'袖口有一點鬆，剛好可以把手縮進去。'},
 over:{n:'吊帶褲',dye:1,by:'請裁縫阿繡做',note:'口袋很大，放得下一顆番茄。'},paja:{n:'點點睡衣',dye:1,by:'請裁縫阿繡做',note:'穿出門也沒有人會說什麼。這座島就是這樣。'},
 rain:{n:'雨衣',dye:1,c:435.8,by:'釣到 20 條魚',note:'沒下雨也可以穿。海邊的風，本來就有一點濕。'},schl:{n:'小學生制服',by:'抓到 15 隻蟲',note:'書包裡有一本暑假作業，每一頁都寫完了。'},
 cook:{n:'早餐店圍裙',by:'跟阿墩變成朋友',note:'口袋上有一顆荷包蛋，蛋黃是凸起來的。'},leop:{n:'石虎連帽衣',by:'跟小斑變成朋友',note:'尾巴是假的。不要拉。'},post:{n:'郵差制服',by:'跟藍姊變成朋友',note:'包包裡有一封信，收件人寫的是你。'},expl:{n:'探險背心',by:'跟阿鱗變成朋友',note:'八個口袋。第七個口袋裡，還有一個口袋。'},
 flow:{n:'花布衫',by:'跟朵朵變成朋友',note:'阿嬤的棉被也是這個花。所以穿著會想睡。'},aloh:{n:'花襯衫',dye:1,by:'跟吉桑變成朋友',note:'配的是藍白拖。這是全套，不能拆開賣。'},farm:{n:'農夫裝',by:'跟里長伯變成朋友',note:'袖套是花的，雨鞋是綠的，心情是好的。'},capt:{n:'船長外套',by:'跟琵叔變成朋友',note:'金色的扣子，每一顆都看過海。'},
 ligh:{n:'牛角扣大衣',by:'跟阿福變成朋友',note:'擋過三年的海風。口袋裡有一點點鹽。'},xmas:{n:'雪花毛衣',by:'聖誕節的時候，看信箱',note:'雪花是一朵一朵算的，一共四十二朵。'},newy:{n:'過年棉襖',by:'過年的時候，看信箱',note:'口袋特別深，是用來放紅包的。'},moon:{n:'月兔短衫',by:'中秋節的時候，看信箱',note:'兔子有七隻。第八隻在月亮上。'}};
const HATS={                                              // w 寬、b 帽緣離頭頂多遠、dx 往旁邊、hs 壓扁、nb 背面看不到、half 側面只看得到一半、s 側面另外有一張圖
 buck:{n:'漁夫帽',w:1.18,b:-.42,dye:1,by:'請裁縫阿繡做'},bow:{n:'蝴蝶結',w:.60,b:-.20,dx:.24,dye:1,by:'請裁縫阿繡做'},
 cook:{n:'廚師帽',w:.86,b:-.24,by:'跟阿墩變成好朋友'},leop:{n:'石虎毛帽',w:1.02,b:-.45,hs:.88,by:'跟小斑變成好朋友'},post:{n:'郵差帽',w:1.10,b:-.42,by:'跟藍姊變成好朋友'},gogg:{n:'蛙鏡',w:.98,b:-.40,nb:1,by:'跟阿鱗變成好朋友'},flow:{n:'花冠',w:.80,b:-.20,by:'跟朵朵變成好朋友'},sung:{n:'墨鏡',w:.74,b:-.66,nb:1,half:1,by:'跟吉桑變成好朋友'},bamb:{n:'斗笠',w:1.36,b:-.36,by:'跟里長伯變成好朋友'},capt:{n:'船長帽',w:1.12,b:-.44,by:'跟琵叔變成好朋友'},knit:{n:'毛線帽',w:1.0,b:-.44,dye:1,by:'跟阿福變成好朋友'},
 capy:{n:'小黃帽',w:1.04,b:-.42,by:'抓到 15 隻蟲'},sun:{n:'大草帽',w:1.46,b:-.42,dye:1,by:'收成 60 塊菜'},leafc:{n:'蘿蔔葉帽',w:.74,b:-.24,by:'拔起一顆超大的蘿蔔'},crow:{n:'紙皇冠',w:.70,b:-.18,by:'捐 20 種東西給生態館'},
 phon:{n:'耳機',w:1.15,b:-.77,hs:.75,s:[.4,-.79,.125,1.06],dye:1,by:'柑仔店的戳戳樂'},leaf:{n:'一片葉子',w:.46,b:-.08,dx:.03,by:'柑仔店的戳戳樂'},cone:{n:'派對帽',w:.48,b:-.12,by:'柑仔店的戳戳樂'},xmas:{n:'聖誕帽',f:'n_hat',w:.86,b:-.27,by:'聖誕節找藍姊聊天'},pome:{n:'柚子帽',w:.96,b:-.34,by:'中秋節的時候，看信箱'}};
/* 顏色：色相 0–6 ＋ 濃淡 ×8 ＋ 深淺 ×64（gl.js 裡也有一份解法）。前八種一開始就有，後面的請阿繡染 */
const DYES=[['#4fb3b5',0,'湖水綠'],['#5b8fd6',320.55,'天空藍'],['#a77bd1',353.55,'芋頭紫'],['#e58aa8',418.6,'桃子粉'],['#e2725b',323.1,'紅磚色'],['#eeb23f',427.7,'芒果黃'],['#8dbb55',324.55,'嫩葉綠'],['#8a8f98',8,'石頭灰'],
 ['#f4c3cf',338.6,'草莓牛奶',{'v:stra':6}],['#dd3a35',50.96,'番茄紅',{'v:toma':8}],['#f08a2c',371.5,'南瓜橘',{'v:pump':2}],['#f7d548',363.9,'玉米黃',{'v:corn':8}],['#3f6b3a',133.2,'九層塔綠',{'v:basi':8}],['#7a4a8e',193.8,'地瓜紫',{'v:yam':8}],['#2f4f86',168.8,'深海藍',{bouquet:4}],['#f3ead8',395.8,'豆漿白',{'v:pean':10}],['#4a4644',72,'鍋底黑',{wood:10}]];
const PRINTS=[['素面'],['橫條紋',{'v:cott':4,'v:scal':10},'青蔥排整齊，沾顏料，滾過去。一條一條，不用尺。'],['點點',{'v:cott':4,'v:radi':5},'蘿蔔切一半，就是一顆圓圓的印章。'],['格紋',{'v:cott':6,wood:6},'這個要用織的。木頭給我，我做一支梭子。'],['小花',{'v:cott':4,'v:bok':12},'小白菜的根切平，蓋出來是一朵花。真的，你看。'],['海棠窗花',{'v:cott':4,glass:3},'老房子的玻璃窗都有這個花紋。海玻璃拿來描，一模一樣。']];
const num0=v=>typeof v=='number'&&isFinite(v)?v:0;
const Wear={img:{},memo:new Map(),
  /* ---------- 有什麼、穿什麼 ---------- */
  fix(s){for(const k of['cl','hs','dy','pt','wc'])if(!s[k]||typeof s[k]!='object')s[k]={};if(!s.wr)s.wr={o:'',h:''};if(s.hue>90&&s.hue<91)s.hue=8;if(s.flags.hat)s.hs.xmas=1;return s},
  hue:v=>{v=num0(v);return v>90&&v<91?8:clamp(v,0,4095)},
  /* 圖還沒畫好的先不送 */
  ready:(k,id)=>k=='cl'?!!FR['wb_'+id+'_f']:!!FR[HATS[id].f||'wt_'+id],
  own:id=>!!(WEAR[id]&&(WEAR[id].base||S.cl[id])),
  top:s=>s.wr&&WEAR[s.wr.o]?s.wr.o:WEAR0[s.look]||'tee',
  hat:s=>s.wr&&HATS[s.wr.h]?s.wr.h:s.flags.hat&&festival()=='xmas'&&!(s.wr&&s.wr.nh)?'xmas':'',
  hhue:s=>num0(s.wc&&s.wc['h:'+Wear.hat(s)]),
  /* 身上這一套，寫成一小包：給自己的角色，也給朋友看 */
  q(s=S){return{l:s.look,h:WEAR[this.top(s)].dye?s.hue:0,o:this.top(s),a:this.hat(s),g:this.hhue(s)}},
  clean(q){return{l:LOOKS.includes(q.l)?q.l:'g1',h:this.hue(q.h),o:has(WEAR,q.o)?q.o:'',a:has(HATS,q.a)?q.a:'',g:this.hue(q.g)}},
  put(a,q){a.id=q.l;a.hue=q.h;a.wear=q.o||WEAR0[q.l];a.hatId=q.a;a.hhue=q.g},
  me(){this.put(P,this.q());P.hat=0},
  on(id){const s=S,o=this.top(s);s.wc[o]=s.hue;s.wr.o=id;const c=s.wc[id];s.hue=c!=null?c:WEAR[id].c||0;this.me();P.jump(.5);Save.soon()},
  cap(id){S.wr.h=id;S.wr.nh=id?0:1;this.me();P.jump(.4);Save.soon()},
  /* ---------- 畫 ---------- */
  parts(a,fm){const w=a.id=='g2'&&a.wear=='hood'?'hoodg':FR['wb_'+a.wear+'_f']?a.wear:FR['wb_'+WEAR0[a.id]+'_f']?WEAR0[a.id]:'tee';return[FR[`wh_${a.id}_${fm}k`],FR[`wb_${w}_${fm}`]||FR[`wb_${w}_f`]||FR['wb_tee_'+fm],FR[`wh_${a.id}_${fm}`]||FR[`wh_${a.id}_f`]]},
  /* 開場就要有的大圖：自己正穿著的那一套 */
  pages(s){if(!s)return[];const q=this.q(this.fix(s)),p=[];for(const n of['wb_'+q.o+'_f',q.a&&(HATS[q.a].f||'wt_'+q.a)])if(n&&FR[n]&&!p.includes(FR[n].pg))p.push(FR[n].pg);return p},
  draw(a,o){const fm=a.frame();let[k,b,h]=this.parts(a,fm);if(b&&!LAY[b.pg])[k,b,h]=this.parts({id:a.id,wear:WEAR0[a.id]},fm);if(o.rn){const w=this.parts(a,'w');k=w[0];h=w[2];b=Run.frame(o.rn,a)}const s=a.scale||1,put=(f,x)=>GL.item(Object.assign({},o,{f,h:f.H*s,ax:f.ax,ay:f.ay},x));if(!b||!h)return;if(k)put(k,{hue:0,walk:0,by:o.by-.0006});put(b,{legs:Math.floor(16.1/b.H)+Math.min(.9,.4515/b.H)});put(h,{hue:0,walk:0,by:o.by+.0006});const q=a.hatId&&this.place(a.hatId,h,o.rn?'w':fm);if(q&&LAY[q.f.pg])GL.item(Object.assign({},o,q,{h:q.h*s,sx:o.sx*q.sx,hue:a.hhue||0,walk:0,by:o.by+.0012}))},
  /* 帽子放在頭頂上。跟身體共用腳底的支點，走路歪頭的時候才會一起動 */
  place(id,h,fm){const p=HATS[id];let f=FR[p.f||'wt_'+id];if(!f||p.nb&&fm=='b')return null;const side=fm=='s'||fm=='w';let w=p.w,dx=p.dx||0,b=p.b,hs=p.hs||1;if(side&&p.s&&FR['wt_'+id+'s']){f=FR['wt_'+id+'s'];[w,b,dx,hs]=p.s}else if(p.half&&side){f=Object.assign({},f,{u1:(f.u0+f.u1)/2,w:f.w/2});w/=2;dx=-.31}else if(side&&!p.dx)dx=-.01;const hh=w*f.h/f.w*hs,z=(1-h.ay)*h.H+b;return{f,h:hh,sx:1/hs,ax:.5-dx/w,ay:-z/hh}},
  /* 介面上的小圖：用同一套零件在畫布上拼起來 */
  page(l){return this.img[l]||(this.img[l]=imgOf('art/'+ATLAS.pages[l][0]))},
  pic(q,px,o={}){const c=el('canvas','wp'),d=Math.min(3,window.devicePixelRatio||1),key=[q.l,q.o,q.h,q.a,q.g,px,o.body?1:0,o.fm||'f'].join();const tall=()=>{const h=FR[`wh_${q.l}_${o.fm||'f'}`],p=q.a&&h&&this.place(q.a,h,o.fm||'f');return p?p.h*(1-p.ay)+.1:0},H_=o.body?1.55:Math.max(2.62,tall()),W_=o.body?1.25:1.62,U=px/H_;c.width=Math.round(W_*U*d);c.height=Math.round(px*d);c.style.width=(W_*U).toFixed(1)+'px';c.style.height=px+'px';const done=s=>c.getContext('2d').drawImage(s,0,0);if(this.memo.has(key)){this.memo.get(key).then(done);return c}
    const pr=(async()=>{const t=document.createElement('canvas');t.width=c.width;t.height=c.height;const x=t.getContext('2d',{willReadFrequently:true}),u=U*d,cx=t.width/2,cy=t.height-u*.06,[k,b,h]=this.parts({id:q.l,wear:q.o||WEAR0[q.l]},o.fm||'f');const put=async(f,hh,ax,ay,hue,sx=1)=>{const im=await this.page(f.pg),w=f.w,hp=f.h,s=document.createElement('canvas');s.width=w;s.height=hp;const y=s.getContext('2d',{willReadFrequently:true});y.drawImage(im,Math.round(f.u0*2048),Math.round(f.v0*2048)-(ATLAS.pages[f.pg][4]||0),w,hp,0,0,w,hp);if(hue){const D=y.getImageData(0,0,w,hp);dye(D.data,w,hp,hue,hh/hp,ax,ay);y.putImageData(D,0,0)}const H=hh*u,W=H*w/hp*sx;x.imageSmoothingQuality='high';x.drawImage(s,cx-ax*W,cy-(1-ay)*H,W,H)};
      if(k&&!o.body)await put(k,k.H,k.ax,k.ay,0);if(b)await put(b,b.H,b.ax,b.ay,q.h);if(!o.body){if(h)await put(h,h.H,h.ax,h.ay,0);const p=q.a&&h&&this.place(q.a,h,o.fm||'f');if(p)await put(p.f,p.h,p.ax,p.ay,q.g,p.sx)}return t})();
    pr.catch(()=>this.memo.delete(key));if(this.memo.size>160)this.memo.clear();this.memo.set(key,pr);pr.then(done).catch(()=>{});return c},
  css(h){const D=[79,179,181,255];dye(D,1,1,h||1e-6,1,0,0);return`rgb(${D.slice(0,3).map(Math.round)})`},
  cloth(code,px){const c=el('canvas','wp'),n=Math.round(px*2),x=c.getContext('2d');c.width=c.height=n;c.style.width=c.style.height=px+'px';const D=x.createImageData(n,n);for(let i=0;i<n*n;i++){D.data[i*4]=79;D.data[i*4+1]=179;D.data[i*4+2]=181;D.data[i*4+3]=255}dye(D.data,n,n,code||1e-6,.95/n,.5,.5);x.putImageData(D,0,0);return c},
  /* ---------- 拿到新的 ---------- */
  give(kind,id,who,line,q){const s=q||S,t=kind=='cl'?WEAR[id]:kind=='hs'?HATS[id]:null;if(!t||s[kind][id]||t.base||!this.ready(kind,id))return false;s[kind][id]=1;(s.nw=s.nw||[]).push(kind+':'+id);if(s!==S)return true;Snd.fx('fan');Fx.spark(P.x,P.y,2.4,12);Farm.card(who||null,`${kind=='cl'?'新衣服':'新帽子'}：${t.n}`,line||t.note||'打開衣櫥就能換上。',[kind=='cl'?`wb_${id}_f`:t.f||'wt_'+id],9,['現在就穿',()=>{S.nw=(S.nw||[]).filter(k=>k!=kind+':'+id);kind=='cl'?this.on(id):this.cap(id);P.emote('spark',1.6)}]);Save.soon();return true},
  count(){const W=Object.keys(WEAR).filter(i=>this.ready('cl',i));return[W.filter(i=>this.own(i)).length,W.length,Object.keys(HATS).filter(i=>S.hs[i]).length,Object.keys(HATS).length]},
  /* 變成朋友、好朋友的時候，會送一套自己的 */
  async present(t){const id=t.id,G=GIFTW[id];if(!G)return;const lv=Res.lv(id);for(const[need,kind,it,L]of G){if(lv<need||S[kind][it]||!this.ready(kind,it))continue;for(const x of L.slice(0,-1))await t.say(x);await t.say(L[L.length-1],'y');this.give(kind,it,id,kind=='cl'?WEAR[it].note:'');return 1}},
  check(){if(!S||S.flags.intro!=2||Party.away)return;if((S.farm&&S.farm.gi||0)>0&&!S.hs.leafc&&Mode.is('walk')&&$('fcard').hidden)this.give('hs','leafc',null,'剛剛拔蘿蔔的時候，有一片掉在你頭上。大家都看到了，沒有人說。')},
  step(dt){this.t=(this.t||3)-dt;if(this.t>0||!S)return;this.t=3;this.check();if(!Party.away&&S.flags.intro==2){const n=Mail.list().length;if(this.ml!=null&&n>this.ml&&Mode.is('walk')){UI.toast('信箱裡有新的信','i_letter',3600);Snd.fx('paper')}this.ml=n}const b=$('tr').querySelector('[data-go=menu]');if(b)b.classList.toggle('n',!!(S.nw&&S.nw.length))},
  /* ---------- 衣櫥 ---------- */
  ui(b){const q=this.q(),again=()=>{const y=$('shb').scrollTop;UI.menu('look');$('shb').scrollTop=y},N=S.nw||[];S.nw=[];const cur=WEAR[q.o],hd=el('div','wtop'),inf=el('div');hd.append(this.pic(q,196));inf.append(el('h3','',cur.n),el('p','',cur.note||''));if(q.a)inf.append(el('p','mm','頭上：'+HATS[q.a].n));const[a1,a2,b1,b2]=this.count();inf.append(el('p','mm',`衣服 ${a1}/${a2}　帽子 ${b1}/${b2}`));hd.append(inf);b.append(hd);
    const L=el('div');L.id='looks';for(const i of LOOKS){const k=el('button',S.look==i?'s':'');k.setAttribute('aria-label','換這張臉');k.append(this.pic({l:i,o:q.o,h:q.h,a:'',g:0},104));k.onclick=()=>{S.look=i;this.me();Snd.fx('pick');Save.soon();again()};L.append(k)}
    const sw=(code,fn,own)=>{const w=el('div','sw');(own?[['',own,'原本的顏色'],...DYES]:DYES).forEach(([c,h,n,need],i)=>{if(own)i--;const got=!need||S.dy[i],k=el('button',(code%512).toFixed(1)==h.toFixed(1)?'s':'');k.setAttribute('aria-label',n);if(got)k.style.background=this.css(h);else{k.className='un';k.textContent='？'}k.onclick=()=>{if(!got){Snd.fx('tap');UI.toast(`還沒有這個顏色。裁縫阿繡會染`,'wt_bow',2600);return}Snd.fx('pick');fn(h)};w.append(k)});return w};
    const pr=(code,fn)=>{const w=el('div','prn');PRINTS.forEach(([n,need],i)=>{const got=!need||S.pt[i],k=el('button',(code/512|0)==i?'s':'');k.append(got?this.cloth(code%512+512*i,46):el('i','un','？'),el('small','',got?n:'還沒有'));k.onclick=()=>{if(!got){Snd.fx('tap');UI.toast('還沒有這個花色。裁縫阿繡會印','wt_bow',2600);return}Snd.fx('pick');fn(i)};w.append(k)});return w};
    b.append(el('p','sec','衣服'));const g=el('div','wgrid'),tip=el('p','sec wtip','');for(const id in WEAR){const W=WEAR[id],own=this.own(id),k=el('button',(q.o==id?'s':'')+(own?'':' un')),f=FR['wb_'+id+'_f'];if(!f)continue;const c=own&&W.dye?(q.o==id?q.h:S.wc[id]!=null?S.wc[id]:W.c||0):0;k.append(own?this.pic({l:'b1',o:id,h:c,a:'',g:0},78,{body:1}):this.pic({l:'b1',o:id,h:0,a:'',g:0},78,{body:1}),el('small','',own?W.n:'？？？'));if(N.includes('cl:'+id))k.append(el('u'));k.onclick=()=>{if(!own){Snd.fx('tap');tip.textContent=`還沒有：${W.by}`;return}Snd.fx('pick');this.on(id);again()};g.append(k)}b.append(g,tip);
    if(cur.dye){b.append(el('p','sec','這件的顏色'),sw(S.hue,h=>{S.hue=Math.floor(S.hue/512)*512+h;S.wc[q.o]=S.hue;this.me();Save.soon();again()},cur.c),el('p','sec','這件的花色'),pr(S.hue,i=>{S.hue=S.hue%512+512*i;S.wc[q.o]=S.hue;this.me();Save.soon();again()}))}else b.append(el('p','sec','這件不能染，它生來就是這個樣子。'));
    b.append(el('p','sec','帽子和小東西'));const h=el('div','wgrid h'),tp=el('p','sec wtip',''),no=el('button',q.a?'':'s');no.append(el('i','un','×'),el('small','','不戴'));no.onclick=()=>{Snd.fx('pick');this.cap('');again()};h.append(no);for(const id in HATS){const H=HATS[id],own=!!S.hs[id],k=el('button',(q.a==id?'s':'')+(own?'':' un'));if(!FR[H.f||'wt_'+id])continue;k.append(ic(H.f||'wt_'+id,58),el('small','',own?H.n:'？？？'));if(N.includes('hs:'+id))k.append(el('u'));k.onclick=()=>{if(!own){Snd.fx('tap');tp.textContent=`還沒有：${H.by}`;return}Snd.fx('pick');this.cap(id);again()};h.append(k)}b.append(h,tp);
    if(q.a&&HATS[q.a].dye)b.append(el('p','sec',`${HATS[q.a].n}的顏色`),sw(q.g,c=>{S.wc['h:'+q.a]=c;this.me();Save.soon();again()}));
    b.append(el('p','sec','臉'),L)}};
/* 跟畫面引擎同一套染色，在一般畫布上算 */
const DSM=[1,.12,.35,.6,.8,1.2,1.4,.05],DVM=[1,.35,.5,.65,.8,1.12,1.22,.42],stp=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},frc=x=>x-Math.floor(x);
function print_(n,x,y){const a=.006;if(n<2)return stp(.045-a,.045+a,Math.abs(frc(y/.15)-.5)*.15);if(n<3){let u=x/.17,v=y/.17;const r=Math.floor(v);u+=.5*(((r%2)+2)%2);return 1-stp(.034-a,.034+a,Math.hypot(frc(u)-.5,frc(v)-.5)*.17)}if(n<4)return .42*(stp(.05-a,.05+a,Math.abs(frc(x/.2)-.5)*.2)+stp(.05-a,.05+a,Math.abs(frc(y/.2)-.5)*.2));
  if(n<5){let u=x/.25,v=y/.25;const w=Math.floor(v);u+=.5*(((w%2)+2)%2);const cx=(frc(u)-.5)*.25,cy=(frc(v)-.5)*.25,r=Math.hypot(cx,cy),e=.066*(.74+.26*Math.cos(5*Math.atan2(cx,cy)));return r<.019?2:1-stp(e-a,e+a,r)}
  const cx=(frc(x/.24)-.5)*.24,cy=(frc(y/.24)-.5)*.24,kx=Math.abs(cx),ky=Math.abs(cy),d=Math.min(Math.hypot(kx-.047,cy),Math.hypot(cx,ky-.047))-.041,m=Math.max(1-stp(-a,a,d),1-stp(.034-a,.034+a,.24-kx-ky));return m*stp(.012-a,.012+a,Math.hypot(cx,cy))}
function dye(D,w,h,code,u,ax,ay){const pt=Math.floor(code/512);code-=pt*512;const vi=Math.floor(code/64);code-=vi*64;const si=Math.floor(code/8),hs=code-si*8;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(D[i+3]<2)continue;const r=D[i]/255,g=D[i+1]/255,b=D[i+2]/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;if(d<.02)continue;const H=mx==r?(((g-b)/d)%6+6)%6:mx==g?(b-r)/d+2:(r-g)/d+4,k=stp(2.35,2.65,H)*(1-stp(3.55,3.85,H))*stp(.05,.15,d/Math.max(mx,.001));if(k<=0)continue;
  const s_=Math.min(1,d/mx*DSM[si]),v_=Math.min(1,mx*DVM[vi]),h2=((H+hs)%6+6)%6,o=[0,4,2].map(q=>v_*(1+s_*(clamp(Math.abs((h2+q)%6-3)-1,0,1)-1)));if(pt){const m=print_(pt,(x+.5-ax*w)*u,(h-y-.5-ay*h)*u),sh=clamp(mx/.8,0,1.2),C=m>1.5?[.99*sh,.8*sh,.34*sh]:[1,.97,.9].map(q=>q*Math.min(1,sh*.98)),t=Math.min(1,m);for(let j=0;j<3;j++)o[j]=o[j]*(1-t)+C[j]*t}D[i]=(r*(1-k)+o[0]*k)*255;D[i+1]=(g*(1-k)+o[1]*k)*255;D[i+2]=(b*(1-k)+o[2]*k)*255}}
/* 居民送的：[友情到哪一級, 衣服或帽子, 哪一件, 說的話] */
const GIFTW={
 bear:[[2,'cl','cook',['……這個給你。我多做了一件。','圍裙。穿了，就可以進來廚房。']],[3,'hs','cook',['帽子。……戴上去，頭髮就不會掉進蛋餅裡。','我自己沒有戴。我掉的是毛，不是頭髮。']]],
 cat:[[2,'cl','leop',['……拿去。不是特地買的。','山坡上的草會割人，這個比較厚。……尾巴是假的，不要拉。']],[3,'hs','leop',['我織的。……對，我會織。','是石虎。看得出來吧。……不准笑。']]],
 magpie:[[2,'cl','post',['你有沒有空幫我送信？開玩笑的！','不過制服是真的！我多領了一件！穿上你就是榮譽郵差了！']],[3,'hs','post',['帽子也給你！','少了帽子，大家只會覺得你今天穿得很綠！']]],
 pangolin:[[2,'cl','expl',['這、這件背心有八個口袋。我數過三次。','可以放放大鏡、標籤、餅乾，還有……比較大的餅乾。']],[3,'hs','gogg',['這個……是看水底下用的。','我不會游泳。所以它很新。']]],
 deer:[[2,'cl','flow',['這塊花布，是花自己挑的顏色。','我只是把它們縫起來。穿的時候走慢一點，蝴蝶會跟著你。']],[3,'hs','flow',['今天早上，有幾朵花說想跟你去散步。','我就把它們編成一圈了。']]],
 monkey:[[2,'cl','aloh',['來，人客，內部福利！這件店裡賣不掉……不是，是賣到剩最後一件！','穿了就是自己人。自己人買東西，還是要付錢喔。']],[3,'hs','sung',['墨鏡送你啦！','做生意的時候戴，人家看不出來你在緊張。這是祖傳的。']]],
 buffalo:[[2,'cl','farm',['各位鄉親，本里新增農夫一名。……就是你。','袖套是我阿嬤的花樣。沾到泥巴，洗一洗就好。沒洗也沒關係。']],[3,'hs','bamb',['斗笠。可以擋太陽，可以擋雨，蓋在臉上還可以睡覺。','最後那個最重要。']]],
 spoonbill:[[2,'cl','capt',['這件外套，跟我開過很多次船。','現在它想上岸走走。你帶它去。']],[3,'hs','capt',['船長帽。','不會開船也可以戴。會等人的，都算船長。']]],
 dog:[[2,'cl','ligh',['守燈塔的晚上，風很大。這件幫我擋了三年。','現在我有人可以一起吹風了。換它陪你。']],[3,'hs','knit',['毛線帽。以前有一個孩子織給我的，有點小。','……你戴剛剛好。']]]};
/* 信箱裡的衣服 */
MAILS.push(
 {id:'w_rain',when:()=>S.tot.fish>=20&&Wear.ready('cl','rain'),from:'琵叔',t:'給常常站在海邊的人',b:'你釣上來的第二十條魚，我在船上看到了。\n\n海邊的人都需要一件雨衣。\n\n不是因為會下雨。是因為有時候，你會想再多待一下。',wear:[['cl','rain','spoonbill']]},
 {id:'w_schl',when:()=>S.tot.bug>=15&&Wear.ready('cl','schl'),from:'藍姊',t:'遲到三十年的包裹',b:'我在郵局櫃子的最下面，找到一個三十年前的包裹！\n\n裡面是一套小學生制服，還有一張紙條：「暑假作業，觀察十五隻昆蟲。」\n\n你剛好寫完了！所以是你的！',wear:[['cl','schl','magpie'],['hs','capy','magpie']]},
 {id:'w_sun',when:()=>S.farm&&S.farm.tot>=60,from:'里長伯',t:'公告',b:'各位鄉親：\n\n有人在我家門口收了六十塊菜。……我數的時候睡著兩次，可能是六十二塊。\n\n太陽很大，這頂草帽送他。\n\n「他」就是你。',wear:[['hs','sun','buffalo']]},
 {id:'w_crow',when:()=>Object.keys(S.don).length>=20,from:'阿鱗',t:'二十件展品',b:'今、今天有二十件展品了。\n\n我想做一座獎盃，可是我只有寫說明牌剩下的紙。\n\n所以我做了皇冠。戴起來有一點歪，是我剪的時候手在抖。',wear:[['hs','crow','pangolin']]},
 {id:'w_xmas',when:()=>festival()=='xmas'&&Wear.ready('cl','xmas'),from:'阿繡',t:'聖誕快樂',b:'我坐船來的時候，看到島上的樹在發光。\n\n趕了一個晚上，幫你織好了。雪花是一朵一朵算的，一共四十二朵。\n\n如果少一朵，那是掉在海上了。',wear:[['cl','xmas','white']]},
 {id:'w_newy',when:()=>festival()=='lunar'&&Wear.ready('cl','newy'),from:'阿繡',t:'過年要穿新衣',b:'從頭到腳都要新的，這是規矩。\n\n尺寸我量過了。\n\n不用問什麼時候量的，我看一眼就知道。',wear:[['cl','newy','white']]},
 {id:'w_moon',when:()=>festival()=='moon'&&Wear.ready('cl','moon'),from:'阿繡',t:'柚子皮不要丟',b:'兔子有七隻，第八隻在月亮上。\n\n柚子吃完，皮留著戴在頭上，會變聰明。\n\n大家都這樣說，我也不知道是誰說的。',wear:[['cl','moon','white'],['hs','pome','white']]});
