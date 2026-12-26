'use strict';
/* 居民：資料、作息、好感度、每天的小請求。 */
const RES={
 bear:{n:'阿墩',sp:'台灣黑熊',H:2.55,pit:.62,c:'#C98A12',home:'stand',bd:'3 月 9 日',like:['honey','yam','noodle','banana'],hate:['tooth','boot'],hobby:'煮東西給人吃',motto:'吃飽了再說。',
   day:[[4.5,13,'stand'],[13,15.5,'nap',[32.6,32.3]],[15.5,18,'river'],[18,21.5,'square'],[21.5,4.5,'bed']],sleepTxt:'他明天四點半就要起來磨豆漿。'},
 cat:{n:'小斑',sp:'石虎',H:2.1,pit:1.25,c:'#2A8587',home:'hut',bd:'11 月 11 日',like:['milkfish','skewer','mullet','flying'],hate:['orange','weed'],hobby:'釣魚（她說的）',motto:'不要跟過來。',
   day:[[3.5,11,'nap',[56,42.6]],[11,16,'beach'],[16,24,'river'],[0,3.5,'pier']],sleepTxt:'門縫裡飄出一句：「……吵。」'},
 magpie:{n:'藍姊',sp:'台灣藍鵲',H:2.15,pit:1.42,c:'#2F62B5',home:'post',bd:'6 月 18 日',like:['cowrie','glass','macaron','star'],hate:['snail','can'],hobby:'關心大家（別人說是八卦）',motto:'我跟你講，你不要跟別人講。',
   day:[[6,9,'post'],[9,12,'rounds'],[12,14,'square'],[14,18,'rounds'],[18,21,'pier'],[21,6,'bed']],sleepTxt:'她連做夢都在講話。'},
 pangolin:{n:'阿鱗',sp:'穿山甲',H:2.0,pit:1.08,c:'#9A6B3F',home:'burrow',bd:'2 月 20 日',like:['ammo','shard','honey','fdollar'],hate:['bee','puffer'],hobby:'挖洞、寫說明牌',motto:'那個……你想聽的話，我可以講。',
   day:[[7,10,'woods'],[10,19,'museum'],[19,24,'woods'],[0,7,'bed']],sleepTxt:'他睡覺的時候會捲成一顆球。'},
 deer:{n:'朵朵',sp:'梅花鹿',H:2.35,pit:1.3,c:'#D9667B',home:'flower',bd:'4 月 5 日',like:['mango','lychee','honey','lady'],hate:['hopper','stag'],hobby:'種花、跟花講話',motto:'花不趕時間，我也不趕。',
   day:[[6,11,'garden'],[11,13,'square'],[13,17.5,'garden'],[17.5,20.5,'beach'],[20.5,6,'bed']],sleepTxt:'窗台上的花也都閉起來了。'},
 monkey:{n:'吉桑',sp:'台灣獼猴',H:2.1,pit:.82,c:'#3B7A4B',home:'shop',bd:'8 月 8 日',like:['banana','pineapple','radish','wheel'],hate:['slipper','clam'],hobby:'打算盤、曬太陽',motto:'俗俗賣，交個朋友。',
   day:[[6.5,22,'shop'],[22,6.5,'bed']],sleepTxt:'門口擺了一個投錢箱：「半夜要買東西，錢自己投，我看得到。」'},
 buffalo:{n:'里長伯',sp:'水牛',H:2.75,pit:.5,c:'#5F7480',home:'farm',bd:'1 月 1 日',like:['yam','radish','orange','jujube'],hate:['boba','can'],hobby:'廣播、種菜、打瞌睡',motto:'慢慢來，比較快。',
   day:[[5,9,'farm'],[9,12,'square'],[12,14,'nap',[37.6,32.6]],[14,17.5,'farm'],[17.5,20,'square'],[20,5,'bed']],sleepTxt:'打呼聲讓窗戶一起震。'},
 spoonbill:{n:'琵叔',sp:'黑面琵鷺',H:2.6,pit:.72,c:'#2B3C63',home:null,bd:'10 月 10 日',like:['crab','minnow','milkfish','tuna'],hate:['puffer','weed'],hobby:'開船、看地圖',motto:'每年冬天，我都會回來。',winter:1,
   day:[[5.5,20,'pier'],[20,5.5,'nap',[36.4,54.4]]]},
 dog:{n:'阿福',sp:'台灣犬',H:2.3,pit:.7,c:'#8A6A35',home:'light',bd:'12 月 24 日',like:['danbing','skewer','zongzi','star'],hate:['cicada'],hobby:'看海、等船',motto:'燈亮著，就有人找得到路。',late:1,
   day:[[5,8,'cape'],[8,12,'square'],[12,17,'pier'],[17,24,'cape'],[0,5,'bed']],sleepTxt:'門口的小提燈還亮著。'}};
const SPOT={stand:[[28.3,27.5],[27.2,27.6],[29.6,27.7]],river:[[48.2,34],[47.4,37.4],[54.6,27],[49.8,23],[46.8,40.6]],square:[[33.4,33],[38.8,33.2],[36,34.6],[32.2,30.2],[40,30.4],[37,35.4]],beach:[[22.4,50.6],[29.8,50.8],[40,51.2],[45,50.6],[18.6,49]],pier:[[36,53.4],[35.4,56.6],[36.6,59.2],[34.2,51.6]],post:[[44.4,46],[42.8,46.2],[46.4,46.4]],rounds:[[28,39.8],[24.4,45],[15.6,32.4],[35,18.2],[22,17],[46,26.2],[57.6,32],[57.4,43],[36,42],[50.4,16.4]],woods:[[24.4,18.4],[27.6,17.6],[18.6,17.6],[30,14.6],[40.2,14.6],[25.6,20.8]],museum:[[36.6,18.4],[33.4,18.4],[35.2,20.6]],garden:[[57.4,29.4],[59.4,33.2],[56.8,27],[61.4,31.4],[60.2,34.4]],shop:[[45.7,25.7],[44.4,25.9],[47.2,25.8]],farm:[[14.6,33.4],[12.4,33.8],[17,33.4],[19.8,37.4],[14.8,40.4]],cape:[[60.8,47.4],[61.6,49.4],[60,46]]};
const LV=[0,4,10,19,30],LVN=['剛認識','熟面孔','朋友','好朋友','家人一樣'];
const Res={on:[],by:{},
  boot(){for(const id in RES){const R=RES[id],a=new Actor(id,36,30);a.R=R;a.H=R.H;a.spd=id=='magpie'?2.6:id=='buffalo'?1.35:id=='bear'?1.5:id=='pangolin'?1.7:1.95;a.wide=R.H>2.5?1.25:1;this.by[id]=a;this.on.push(a)}},
  here(r){const id=r.id;if(id=='dog')return S.story>=9;if(RES[id].winter){const m=Clock.m;return m>=10||m<=3}return true},
  s(id){return S.res[id]=S.res[id]||{p:0,ep:0,f:{},seen:[]}},
  lv(id){const p=this.s(id).p;let l=0;for(let i=0;i<LV.length;i++)if(p>=LV[i])l=i;return l},
  love(id,n){const a=this.lv(id);this.s(id).p+=n;const b=this.lv(id);const r=this.by[id];if(n>0&&r)Fx.hearts(r,Math.min(6,2+n));if(b>a)setTimeout(()=>{UI.toast(`和${RES[id].n}變成「${LVN[b]}」了`,'i_heart',3000);Snd.fx('fan')},500);Save.soon();return b>a},
  slot(id,h=Clock.h){const L=RES[id].day;for(const s of L)if(s[0]<s[1]?h>=s[0]&&h<s[1]:h>=s[0]||h<s[1])return s;return L[0]},
  place(r,now){const s=this.slot(r.id),k=s[2];if(r.ghost&&k!='stand'){r.lift=0;if(now)r.ghost=0;else{r.slot=s;r.path=[[30.7,25.8]];r.then=()=>{r.ghost=0;this.place(r)};return}}
    r.slot=s;r.asleep=k=='bed';r.nap=k=='nap';r.hidden=r.asleep||!this.here(r);if(r.hidden){r.ghost=0;r.lift=0;return}
    if(k=='stand'){const q=[28.42,26.16],on=()=>{r.dir='f';r.wait=1e6;r.lift=.3};if(now){r.stop();r.x=q[0];r.y=q[1];r.ghost=1;on()}else if(!r.ghost)r.go(30.7,25.8,()=>{r.ghost=1;r.path=[q];r.then=on});return}      // 站到攤子後面
    let p;if(k=='nap')p=s[3];else p=pick(SPOT[k]);if(Sky.at()=='rain'&&k!='nap'&&r.id!='buffalo'&&Math.random()<.3)p=pick(SPOT.square);
    if(now){r.x=p[0]+rand(-.3,.3);r.y=p[1]+rand(-.2,.2);const f=Nav.near(r.x,r.y);if(!free(r.x,r.y,.3)&&f){r.x=f[0]+.5;r.y=f[1]+.5}r.stop();r.wait=rand(4,14)}else r.go(p[0]+rand(-.3,.3),p[1]+rand(-.2,.2),()=>{r.wait=rand(9,24);r.dir=Math.random()<.7?'f':'s'})},
  scatter(){for(const r of this.on)this.place(r,true)},
  step(dt){if(Party.away){Party.resStep(dt);return}for(const r of this.on){if(r.inside){r.step(0);continue}if(r.hold){r.vx=r.vy=0;r.talk=false;r.step(dt);continue}const s=this.slot(r.id);if(s!==r.slot){const near=hyp(r.x-P.x,r.y-P.y)<16&&!GL.V.ind;if(s[2]=='bed'&&near&&!r.hidden){const h=House[RES[r.id].home];if(h&&!r.bye){r.bye=1;r.go(h.x+(h.door?h.door[0]:0),h.y+.6,()=>{r.bye=0;this.place(r,true)})}}else{r.bye=0;this.place(r,!near)}}
      if(r.hidden)continue;r.talk=Mode.is('talk')&&Talk.r===r;if(r.talk||r.hold){r.vx=r.vy=0;r.step(dt);continue}
      const d=hyp(r.x-P.x,r.y-P.y);r.wait=(r.wait||0)-dt;if(!r.path){r.vx=r.vy=0;if(d<2.2&&!r.nap&&!GL.V.ind){r.lookAt(P);if(!r.hi&&Mode.is('walk')){r.hi=1;const q=this.mark(r.id);if(!q)r.emote(pick(['note','spark','note']),1.4)}}else if(r.wait<=0&&!r.nap){this.place(r)}if(d>7)r.hi=0;if(r.nap&&Math.random()<dt*.25)r.emote('zzz',2.2);else if(!r.nap&&!r.emo&&Math.random()<dt*.05){const o=this.on.find(q=>q!==r&&!q.hidden&&!q.path&&hyp(q.x-r.x,q.y-r.y)<2.6);if(o){r.lookAt(o);o.lookAt(r);r.emote(pick(['note','spark','idea']),1.6);setTimeout(()=>{if(!o.hidden&&!o.talk)o.emote(pick(['heart','note','q']),1.6)},900)}}}
      else if(d<1.0&&!GL.V.ind&&!(r.push>0)){r.vx=r.vy=0;r.lookAt(P);r.stuck=(r.stuck||0)+dt;r.step(dt);if(r.stuck>1.3){r.stuck=0;r.push=2.6}continue}      // 擋到路：等一下，再從旁邊過去
      r.push=Math.max(0,(r.push||0)-dt);
      r.follow(dt);r.step(dt,.26);if(r.path&&(r.real||0)<.1){r.stuck=(r.stuck||0)+dt;if(r.stuck>1.4){r.stuck=0;r.path=null;r.wait=.5}}}},
  mark(id){if(S.flags.intro!=2||Party.away)return null;const q=S.day.q&&S.day.q[id];if(!S.flags['met_'+id])return'bang';if(Story.wants(id))return'idea';if(q&&!q.done){if(!q.on)return'bang';if(Quest.ready(id))return'spark'}return null},
  draw(){const TI=Mode.is('title');for(const r of this.on){if(r.hidden||r.inside)continue;const f=festival();r.hat=f=='xmas'&&r.id!='magpie'&&r.id!='spoonbill';{const cov=(Mode.is('get')||Mode.is('fish')||Mode.is('net'))&&r.y>P.y&&r.y-P.y<2.9&&Math.abs(r.x-P.x)<1.1?.3:1,o=r.alpha==null?1:r.alpha;r.alpha=Math.abs(o-cov)<.02?cov:o+(cov-o)*.14}r.draw(T);const pr=PROP[r.id];if(pr&&!r.path&&!r.nap&&r.mv<.05&&!r.talk&&!r.hold&&(!pr.at||pr.at.includes(r.slot&&r.slot[2]))){const l=r.dir=='s'?(r.flip?1:-1):1;GL.item({f:fr(pr.f),x:r.x+l*pr.x,y:r.y,z:pr.z+(r.lift||0)+Math.sin(T*1.6+r.seed)*.02,h:pr.h,flip:pr.fl?l>0:l<0,rot:(pr.r||0)*l+Math.sin(T*1.6+r.seed)*.03,by:r.y+.03,ax:.5})}if(r.nap||TI)continue;const m=this.mark(r.id);if(m&&!r.emo&&!(Mode.is('talk')&&Talk.r===r))GL.item({f:fr('e_'+m),x:r.x+.05,y:r.y,z:r.H+.28+(r.lift||0)+Math.abs(Math.sin(T*2.6+r.seed))*.12+(r.hat?.3:0),h:.62,by:r.ghost?26.7:r.y+.05,lit:.7,ax:.5})}},
  quests(r){const ids=Object.keys(RES).filter(i=>this.here(this.by[i]||{id:i})&&i!='dog'),L=[];while(L.length<3&&L.length<ids.length){const i=pick(ids,r);if(!L.includes(i))L.push(i)}S.day.q={};S.day.lost=[];for(const i of L)S.day.q[i]=Quest.make(i,r)}};
/* 手上的東西：站著不動的時候才拿 */
const PROP={cat:{f:'i_rod2',x:.62,z:.55,h:1.5,fl:1,at:['river','beach','pier']},deer:{f:'i_can',x:.62,z:.45,h:.72,at:['garden']},buffalo:{f:'i_shovel',x:.86,z:.25,h:1.25,at:['farm']},pangolin:{f:'i_book',x:0,z:.42,h:.55,at:['museum','woods']},bear:{f:'c_danbing',x:.66,z:1.28,h:.6,at:['stand']}};
/* ---------- 小請求 ---------- */
const Quest={make(id,r){const m=new Date(Clock.now()).getMonth()+1,v=r();const okF=Object.keys(FISH).filter(i=>FISH[i].m.includes(m)&&!FISH[i].rare&&!FISH[i].t),okB=Object.keys(BUGS).filter(i=>BUGS[i].m.includes(m)&&!BUGS[i].rare&&!BUGS[i].rain&&!(BUGS[i].t&&BUGS[i].t[0]>12)),okT=Object.keys(FRUIT).filter(i=>FMON[i]&&FMON[i].includes(m));
    if(v<.18){const o=Object.keys(RES).filter(i=>i!=id&&i!='dog'&&Res.here({id:i}));return{t:'send',to:pick(o,r)}}
    if(v<.36){const p=pick([[24,50],[42,50.4],[20.4,30.4],[29.6,40.4],[43.6,20.6],[38.6,38.8],[55.4,33.4],[26.4,22.6]],r),it={bear:'soymilk',cat:'slipper',magpie:'letter',pangolin:'book',deer:'flower',monkey:'key',buffalo:'can',spoonbill:'cam'}[id];const tag='L'+id;S.day.lost.push({id:it,x:p[0],y:p[1],tag,q:id});return{t:'lost',it}}
    if(id=='deer'||v<.52)return{t:'get',it:v<.75?pick(okT,r):pick(okB,r),n:v<.75?3:1};if(id=='pangolin')return{t:'get',it:pick(okB,r),n:1};if(id=='cat'||id=='spoonbill'||id=='bear')return{t:'get',it:pick(okF,r),n:1};if(id=='monkey')return{t:'get',it:pick(['wood','stone'],r),n:4};if(id=='buffalo')return{t:'get',it:'weed',n:6};return{t:'get',it:pick(['whelk','scallop','clam'],r),n:2}},
  ready(id){const q=S.day.q[id];if(!q||!q.on||q.done)return false;if(q.t=='get')return Bag.n(q.it)>=q.n;if(q.t=='lost')return!!q.got;if(q.t=='send')return!!q.sent;return false},
  txt(id){const q=S.day.q[id],R=RES[id];if(q.t=='get')return`${R.n}想要 ${q.n} ${IT[q.it].k=='dish'?'份':'個'}${IT[q.it].n}（${Math.min(Bag.n(q.it),q.n)}/${q.n}）`;if(q.t=='lost')return q.got?`把${LOSTN[id]}還給${R.n}`:`幫${R.n}找${LOSTN[id]}`;return q.sent?`回去跟${R.n}說送到了`:`幫${R.n}送包裹給${RES[q.to].n}`},
  pay(id){const q=S.day.q[id];q.done=1;S.tot.quest++;if(q.t=='get')Bag.take(q.it,q.n);if(q.t=='lost')Bag.take(q.it,1);const g=q.t=='get'?Math.round((sellPrice(q.it)*q.n*1.6+180)/10)*10:pick([320,380,420]);return g}};
const LOSTN={bear:'保溫瓶',cat:'右腳的拖鞋',magpie:'漏掉的信',pangolin:'筆記本',deer:'花束',monkey:'倉庫鑰匙',buffalo:'幸運罐頭',spoonbill:'老相機'};
Object.assign(IT,{book:{id:'book',k:'misc',n:'筆記本',f:'i_book',p:0},key:{id:'key',k:'misc',n:'倉庫鑰匙',f:'i_key',p:0},cam:{id:'cam',k:'misc',n:'老相機',f:'i_cam',p:0},parcel:{id:'parcel',k:'misc',n:'包裹',f:'i_gift',p:0},stone:Object.assign(IT.stone,{f:'p_stones'}),weed:Object.assign(IT.weed,{f:'p_weed'}),flower:Object.assign(IT.flower,{f:'p_cosmos'})});
