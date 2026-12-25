'use strict';
/* 對話引擎、送禮、請求、主線〈點亮燈塔〉、信箱、柑仔店。 */
const RECV={bear:'……給我的包裹？謝謝你走這一趟。你先坐，我倒豆漿給你。',cat:'放著。……跑這麼遠，笨。',magpie:'哇！送信的人收到包裹了！這種感覺好奇妙！',pangolin:'是、是給我的嗎？我等一下再拆，我想先開心一下。',deer:'謝謝你。包裝紙我也會留著，拿來包種子。',monkey:'喔！我的貨到了！……沒有運費吧？',buffalo:'喔，我的包裹。我什麼時候訂的……算了，有收到就好。',spoonbill:'辛苦了。你送得比洋流還準時。'};
const Talk={r:null,skip:false,
  ctx(r){const id=r.id,s=Res.s(id),R=RES[id];const sub=x=>x.replace(/\{me\}/g,S.name);const t={id,r,s,f:s.f,me:S.name,
      say:async(x,m)=>{if(m=='y'&&Math.random()<.45)r.jump(.45);await UI.say(sub(x),m)},
      ask:async(x,o,m)=>UI.choose(sub(x),o,m),
      love:n=>Res.love(id,n),give:(i,n=1)=>{if(IT[i].k=='furn'){S.store[i]=(S.store[i]||0)+n;UI.toast(`收到「${IT[i].n}」，放進收納櫃了`,IT[i].f,3000)}else{Bag.add(i,n);UI.toast(`收到${IT[i].n}`,IT[i].f)}Snd.fx('get')}};return t},
  async start(r){if(this.r)return;Mode.set('talk');this.r=r;const id=r.id,L=LINES[id],s=Res.s(id),t=this.ctx(r);r.keep=r.path;r.path=null;r.vx=r.vy=0;P.stop();P.lookAt(r);r.lookAt(P);if(r.nap){r.emote('bang',1)}
    const V=GL.V,port=V.W<V.H;Cam.lock={x:(P.x+r.x)/2,y:(P.y+r.y)/2+(port?1.7:.9)/1};Cam.zoom=port?1.22:1.25;UI.dlg(r);Snd.fx('tick');
    try{const met='met_'+id,dk=S.day.talk,n=dk[id]=(dk[id]||0)+1,q=S.day.q[id];
      if(!S.flags[met]){await L.meet(t);S.flags[met]=1;Res.love(id,3);S.tot.talk++;Tasks.hit('talk')}
      else{if(n==1){S.tot.talk++;Tasks.hit('talk');Res.love(id,2)}
        for(const i in S.day.q){const k=S.day.q[i];if(k.on&&!k.sent&&k.t=='send'&&k.to==id&&!k.done){k.sent=1;Bag.take('parcel');await t.say(RECV[id]||'謝謝你送來。','y');UI.toast(`送到了，回去跟${RES[i].n}說一聲`,'i_gift');Snd.fx('get')}}
        if(Quest.ready(id)){await this.qdone(t,q)}
        else if(Story.wants(id)){await Story.ep(t)}
        else{const fest=festival(),fk=fest&&fest+new Date(Clock.now()).getFullYear()+id;
          if(fest&&L.hi[fest]&&!S.flags[fk]){S.flags[fk]=1;await t.say(pick(L.hi[fest]),'y');await this.festGift(t,fest)}else await t.say(this.hello(L,r));
          await this.menu(t,q)}}}
    catch(e){if(e!=='bye')console.error(e)}
    this.end(r)},
  hello(L,r){const h=Clock.h,k=Sky.at()=='rain'&&Math.random()<.6?'rain':h>=5&&h<11?'morn':h<16.5&&h>=11?'day':h<20&&h>=16.5?'eve':'night';return pick(L.hi[k]||L.hi.day)},
  async festGift(t,f){const L={xmas:['gifts','macaron','xtree','honey','wheel','pinecake','noodle'],lunar:['redlamp','kumquat','plum','orange','tangyuan'],moon:['mooncake','pumpkin','skewer','orange'],lantern:['tangyuan','redlamp'],newyear:['wheel','boba','noodle']}[f];if(!L)return;const i=L[(Object.keys(RES).indexOf(t.id)+new Date().getFullYear())%L.length];
    if(f=='lunar'){await t.say('來，紅包。小小的，心意大大的。','y');coin(pick([66,88,168,188]))}else await t.say({xmas:'這個給你。聖誕禮物。',moon:'這個給你，帶回家慢慢吃。',lantern:'這個給你。元宵快樂。',newyear:'新年的第一份禮物，給你。'}[f],'y');t.give(i);if(f=='xmas'&&t.id=='magpie'){await t.say('還有這個！你也要戴！全島就差你一個！','y');S.flags.hat=1;P.hat=1;Snd.fx('get')}},
  async menu(t,q){const id=t.id,L=LINES[id];const o=[],go=[];const add=(a,f)=>{o.push(a);go.push(f)};
    if(q&&!q.done&&!q.on&&id!='dog')add('有要幫忙的嗎？',()=>this.qoffer(t,q));if(q&&q.on&&!q.done)add('那件事還在找',()=>t.say(L.q.wait));
    if(id=='pangolin')add('我想捐東西',()=>this.donate(t));if(id=='bear'&&t.r.ghost)add('我要買早餐',async()=>{UI.dlg(null);UI.shop('food',false);await new Promise(y=>UI.pk=()=>y());Mode.set('talk')});if(id=='deer')add('我想買種子',async()=>{UI.dlg(null);UI.shop('seed',false);await new Promise(y=>UI.pk=()=>y());Mode.set('talk')});if(id=='buffalo')add('高麗菜怎麼賣？',()=>Market.deal(t));add('聊聊天',()=>this.chat(t));add('我想跟你說說話',()=>Heart.talk(t));if(!S.day.gift[id])add('送你一個東西',()=>this.gift(t));add('掰掰',async()=>{});
    const c=await UI.choose(null,o);await go[c]()},
  async donate(t){const L=await UI.donate();Mode.set('talk');if(!L||!L.length){await t.say('沒、沒關係。空手來看看也可以。');return}Snd.fx('fan');const n=IT[L[0]].n,k=Object.keys(S.don).length;await t.say(L.length>1?`這麼多……！${n}，還有${IT[L[1]].n}……我、我要寫一整晚的說明牌了！`:`${n}……！我會幫牠寫最好的說明牌。`,'y');if(IT[L[0]].k=='fish')await t.say('大水箱那邊，我已經留好位子了。');else if(IT[L[0]].k=='bug')await t.say('溫室裡的葉子我今天才剛擦過，牠會喜歡的。');else await t.say('這個要放在展示台的中間。大家一進門就看得到。');const g=L.length*120;coin(g);UI.toast(`館長的謝禮：${g} 貝幣　館藏 ${k} 件`,'i_book',3200);Res.love('pangolin',Math.min(4,1+L.length));if(GL.V.ind&&Room.id=='museum'){const x=P.x,y=P.y;Room.build();P.x=x;P.y=y}},
  async chat(t){const id=t.id,L=LINES[id],s=t.s,lv=Res.lv(id),m=Clock.m,n=S.day['c'+id]||0;if(n>=4){await t.say(pick(['今天講了好多話。剩下的，明天再講吧。','再講下去，天就黑了。……好像已經黑了。','我們就這樣坐著，也很好。']));return}
    const ok=c=>(c.need||0)<=lv&&(!c.m||c.m.includes(m))&&!(c.once&&t.f['o_'+c.k]);let A=L.chats.filter(c=>ok(c)&&!s.seen.includes(c.k));if(!A.length){s.seen=[];A=L.chats.filter(ok)}const c=pick(A);s.seen.push(c.k);if(c.once)t.f['o_'+c.k]=1;S.day['c'+id]=n+1;await c.f(t);if(n<3)Res.love(id,1);Save.soon()},
  async gift(t){const id=t.id,i=await UI.bagPick(`要送什麼給${RES[id].n}？`);if(!i){await t.say('……沒事？好，沒事也可以來。');return}Bag.take(i);S.day.gift[id]=1;S.tot.gift++;Tasks.hit('gift');const R=RES[id],L=LINES[id].gift,k=R.like.includes(i)?'like':R.hate.includes(i)?'hate':'ok';Snd.fx('paper');if(k=='like'){t.r.emote('heart');t.s.known=[...new Set([...(t.s.known||[]),i])]}else if(k=='hate')t.r.emote('sweat');await t.say(pick(L[k]),k=='like'?'y':'');Res.love(id,k=='like'?4:k=='ok'?2:0);
    if(k!='hate'&&Math.random()<(k=='like'?.75:.35)){const b=k=='like'&&Math.random()<.5?pick(Object.keys(FURN).filter(x=>!FURN[x].fest&&FURN[x].buy<2200)):pick(Object.keys(FOOD));await t.say('等一下，這個給你。不是回禮，只是剛好多一個。');t.give(b)}},
  async qoffer(t,q){const L=LINES[t.id].q;const to=q.to?RES[q.to].n:'';const c=await t.ask(L[q.t].replace('{it}',q.t=='get'?`${q.n} 個${IT[q.it].n}`:'').replace('{to}',to),['好，交給我','現在有點忙']);if(c){await t.say(L.wait);return}q.on=1;if(q.t=='send'){Bag.add('parcel');UI.toast('拿到包裹了','i_gift')}await t.say(pick(['麻煩你了。慢慢來就好。','真的嗎？那我就放心了。']),'y');UI.tasks();Save.soon();if(Quest.ready(t.id)){await t.say('……咦？你手上那個，不就是……！');await this.qdone(t,q)}},
  async qdone(t,q){const g=Quest.pay(t.id);t.r.emote('spark');await t.say(LINES[t.id].q.done,'y');coin(g);UI.toast(`收到 ${g} 貝幣`,'i_coin');Tasks.hit('quest');Res.love(t.id,5);if(Math.random()<.4)t.give(pick(Object.keys(FURN).filter(x=>!FURN[x].fest&&FURN[x].buy<2000)));UI.tasks()},
  end(r){UI.dlg(null);Cam.lock=null;Cam.zoom=1;r.wait=rand(3,8);if(r.keep&&!r.nap){this.nx=r}this.r=null;Mode.set('walk');UI.hud();Save.soon()}};
/* ---------- 主線：點亮燈塔 ---------- */
const PART={oil:{n:'花生油',f:'c_honey',by:'bear',d:'阿墩給的。可以擦齒輪。'},lantern:{n:'小提燈',f:'p_lantern',by:'cat',d:'海還回來的那一盞。'},key:{n:'燈室鑰匙',f:'i_key',by:'magpie',d:'晚了三年的急件。'},cable:{n:'電線',f:'i_wood',by:'pangolin',d:'一段一段接好的。'},lens:{n:'透鏡',f:'c_glass',by:'deer',d:'照顧過三盆蘭花。'},bulb:{n:'大燈泡',f:'e_idea',by:'monkey',d:'訂了三個的那顆。'},log:{n:'燈塔日誌',f:'i_book',by:'buffalo',d:'最後一頁是空的。'}};
const Story={wants(id){const L=LINES[id].ep||[],s=Res.s(id),e=L[s.ep];return!!e&&Res.lv(id)>=e.need&&!S.day['e'+id]},
  async ep(t){const s=t.s,e=LINES[t.id].ep[s.ep];await e.f(t);s.ep++;S.day['e'+t.id]=1;Res.love(t.id,3);if(e.part&&PART[e.part]){S.flags['part_'+e.part]=1;S.story++;Snd.fx('fan');UI.toast(`得到「${PART[e.part].n}」（燈塔 ${this.n()}/7）`,PART[e.part].f,3600);if(this.n()==7){await t.say('……七樣，都齊了。','y');await t.say('去燈塔吧。天黑以後再點，才看得到。')}else if(this.n()==1)UI.toast('記事本多了「點亮燈塔」','i_book',3200)}else if(e.part=='word')S.flags.word=1;Save.soon()},
  n:()=>Object.keys(PART).filter(p=>S.flags['part_'+p]).length,
  async tower(){P.dir='b';if(S.flags.lit){const c=await UI.askP(S.story>=9?'燈塔的門開著。樓上傳來水壺的聲音。':'燈亮著。樓梯轉角放著一本翻開的日誌。',['看日誌','上去看看','離開']);if(c==0)UI.letter('燈塔日誌','天黑，點燈。天亮，關燈。\n\n中間的時間，拿來想事情。\n\n——'+(S.flags.logw||'今天無事，大家都在。'),S.story>=9?'阿福':'');if(c==1)UI.note('整座島都看得見。廣場的榕樹、早餐店的煙、你家的屋頂。原來從這裡看，每個人都離得很近。');return}
    const n=this.n();if(!n){await UI.askP('門上掛著一塊牌子：「維修中」。牌子的邊緣長了青苔。三年沒有人來過了。',['離開']);return}
    const need=Object.keys(PART).filter(p=>!S.flags['part_'+p]);if(need.length){await UI.askP(`燈室還缺 ${need.length} 樣東西。也許跟大家再熟一點，就會有人想起來。`,['好']);return}
    if(!(Clock.h>=17.4||Clock.h<5.5)){await UI.askP('東西都齊了。但是現在天還亮著，點了也看不見。等天黑再來吧。',['好，晚上見']);return}
    const c=await UI.askP('七樣東西都在你手上。要把燈點亮嗎？',['把大家都叫來','再等一下']);if(c)return;await this.light()},
  async light(){Mode.set('cut');const L=House.light;const who=Res.on.filter(r=>Res.here(r)&&r.id!='dog');await UI.wipe(()=>{who.forEach((r,i)=>{r.hidden=false;r.asleep=false;r.ghost=0;r.lift=0;r.hold=1;r.slot=Res.slot(r.id);r.path=null;const a=Math.PI*(.12+.76*i/(who.length-1));r.x=L.x-.5-Math.cos(a)*4.3;r.y=L.y+.9+Math.sin(a)*2.6;const f=Nav.near(r.x,r.y);if(!free(r.x,r.y,.25)&&f){r.x=f[0]+.5;r.y=f[1]+.5}r.dir='b'});P.x=L.x;P.y=L.y+1.2;P.dir='f';Cam.lock={x:L.x-.4,y:L.y-.2};Cam.zoom=.82;Cam.x=L.x;Cam.y=L.y});
    const by=id=>Res.by[id];const line=async(id,x,m)=>{const r=by(id);if(r.hidden)return;r.jump(.5);UI.dlg(r);await UI.say(x,m)};
    await line('buffalo','喂、喂。……麥克風今天不用了。大家都站得很近。');await line('buffalo','我有一件事，要先跟大家說。那天下午，是我叫阿福不要點燈的。');await line('pangolin','不、不是！是我！是我把電線挖斷的！');await line('magpie','你們都不要搶！急件在我這裡！是我忘記送的！');await line('monkey','吵什麼！燈泡是我不賣給他的！要怪怪我！');await line('deer','透鏡在我的溫室裡。……三盆蘭花都很好。對不起。');await line('cat','…………我離繩子，兩步。');await line('bear','我那天睡得很熟。');
    await line('buffalo','……');await line('buffalo','所以這三年，我們八個人，每天見面，每天都沒有講。');if(!by('spoonbill').hidden)await line('spoonbill','難怪我每年回來，都覺得這座島特別安靜。');await line('bear','{me}。你來點。'.replace('{me}',S.name),'y');
    const c=await UI.askP('你的手放在開關上。',['點燈','深呼吸，再點燈']);if(c)await sleep(900);UI.dlg(null);S.flags.logw=['第一行寫著：「燈亮了。大家都來了。」'][0];Snd.fx('switch');await sleep(500);Beam.on(.5);await sleep(260);Beam.on(0);await sleep(700);Beam.on(.8);await sleep(120);Beam.on(0);await sleep(200);Beam.on(1);Snd.fx('fan');Snd.play('song');S.flags.lit=Clock.key();S.story=8;Cam.lock={x:L.x-1,y:L.y-3.4};Cam.zoom=.66;for(const r of who){r.emote(pick(['heart','spark','note']),4);r.dir='f'}for(let i=0;i<9;i++){Fx.spark(L.x+rand(-4,3),L.y-1+rand(-1,2),rand(2,7),8);await sleep(420)}
    await line('magpie','它剛剛！它剛剛是不是抖了一下！像打噴嚏！');await line('cat','……它以前就這樣。','y');await line('pangolin','我們可以……以後每天都來點嗎？');await line('buffalo','各位鄉親。今天，沒有別的事了。');await line('buffalo','今天，燈亮了。','y');UI.dlg(null);await UI.wipe(()=>{Cam.lock=null;Cam.zoom=1;for(const r of who){r.hold=0;Res.place(r,true)}P.x=L.x;P.y=L.y+1.3;Cam.snap()});Mode.set('walk');UI.letter('燈塔日誌','最後一頁不再是空的了。\n\n你寫下今天的日期，然後想了很久，只寫了一句：\n\n「燈亮了。大家都來了。」','');S.flags.beam=1;Save.now()},
  daily(){if(S.flags.lit&&S.story<9&&S.flags.lit!=Clock.key()){S.story=9;const r=Res.by.dog;Res.place(r,true);setTimeout(()=>{if(Mode.is('walk')){UI.toast('碼頭那邊好像有船進港了','i_bottle',4200);Snd.fx('horn')}},5200)}}};
const Beam={k:0,t:0,a:0,on(k){this.k=k;this.now=k},step(dt){this.a+=dt*.55;if(S&&S.flags.beam)this.k=Clock.h>=17.6||Clock.h<5.6?1:0},draw(E){if(this.k<=0)return;const L=House.light,z=L.H*.872;GL.part({f:FR.dot,x:L.x,y:L.y+.05,z,h:3.4*this.k,ay:.5,ax:.5,tint:[1,.93,.65],a:.9*this.k,lit:1});GL.part({f:FR.dot,x:L.x,y:L.y+.05,z,h:1.3,ay:.5,ax:.5,tint:[1,1,.9],a:this.k,lit:1});for(const o of[0,Math.PI]){const a=this.a+o,c=Math.cos(a),s=Math.sin(a);const f=FR.dot;GL.part({f,x:L.x+c*7,y:L.y+s*2,z:z+s*.6,h:1.3,ax:.5,ay:.5,sx:12.5*Math.max(.18,Math.abs(c)),rot:0,tint:[1,.95,.72],a:.34*this.k,lit:1})}GL.light({x:L.x,y:L.y+1,z:2,r:6.5,c:[1,.86,.5],k:.7*this.k})}};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
/* ---------- 信箱 ---------- */
const MAILS=[{id:'hello',when:()=>true,from:'里長伯',t:'歡迎入住',b:'新鄰居你好：\n\n房子的鑰匙、垃圾日、還有我的簡歷，本來都要放在這封信裡。\n\n後來我睡著了，所以只有這張紙。\n\n有事來菜園找我。沒事也可以。',gift:'orange'},
 {id:'bank',when:()=>S.flags.days>=2,from:'吉桑',t:'恭喜您獲選',b:'親愛的人客：\n\n恭喜您獲選為本店「每日一客」！\n\n（每天只有一個客人的時候，那個人就是。）\n\n附上小禮，請再度光臨。',gift:'wheel'},
 {id:'bear2',when:()=>S.flags.days>=3,from:'阿墩',t:'（沒有標題）',b:'今天的蛋餅比昨天好。\n\n想跟你說這件事，所以寫信。\n\n沒有別的事。',gift:'danbing'},
 {id:'deer2',when:()=>S.flags.days>=4,from:'朵朵',t:'春天寄來的',b:'我替一朵花代筆：\n\n「你昨天經過的時候，風很大，你用手幫我擋了一下。\n\n我會記得的。」',gift:'honey'},
 {id:'cat2',when:()=>S.flags.days>=5,from:'（沒有署名）',t:'……',b:'門口的魚不是我放的。',gift:'milkfish'},
 {id:'pang2',when:()=>Object.keys(S.don).length>=10,from:'阿鱗',t:'十件展品紀念',b:'今天有十件展品了。\n\n我一個人在館裡鼓掌，鼓了很久，因為有回音，聽起來像很多人。\n\n謝謝你。',gift:'ammo'},
 {id:'mag2',when:()=>S.flags.days>=6,from:'藍姊',t:'急件！！！！',b:'沒有什麼急事！\n\n我只是想知道在信封上寫「急件」是什麼感覺！\n\n感覺很好！',gift:'macaron'},
 {id:'mom',when:()=>S.flags.days>=7,from:'家裡',t:'最近好嗎',b:'收到你寄的照片了。\n\n那隻熊看起來很會煮飯，我就放心了。\n\n有空回來。沒空，就好好吃飯。',gift:'noodle'},
 {id:'lit',when:()=>!!S.flags.lit,from:'全體里民',t:'感謝狀',b:'茲感謝 貴住戶\n\n讓大家在同一個晚上，把話都講完了。\n\n（本感謝狀由吉桑印製，成本三元，免費奉送。）',gift:'honey'}];
const Mail={list:()=>MAILS.filter(m=>!(S.flags.mail||{})[m.id]&&m.when()),open(){const L=this.list();if(!L.length){UI.note('信箱是空的。裡面有一片葉子，好像是有人特地放的。');return}const m=L[0];S.flags.mail=S.flags.mail||{};S.flags.mail[m.id]=1;Snd.fx('paper');UI.letter(m.t,m.b.replace(/\{me\}/g,S.name),m.from,()=>{if(m.gift){Bag.add(m.gift);UI.toast(`信封裡還有${IT[m.gift].n}`,IT[m.gift].f);Snd.fx('get')}if(Mail.list().length)UI.toast('還有信','i_letter')});Save.soon()}};
/* ---------- 柑仔店和早餐攤 ---------- */
const Shop={async open(){const r=Res.by.monkey;const self=r.asleep;Snd.fx('bell');if(!S.flags.met_monkey&&!self){r.x=House.shop.x+.9;r.y=House.shop.y+1;Talk.start(r);return}UI.shop('buy',self)},food(){UI.shop('food',Res.by.bear.asleep)},
  buy(id){const I=IT[id];if(S.money<I.buy){Snd.fx('no');UI.toast('錢不夠','i_coin');return false}if(I.k=='furn')S.store[id]=(S.store[id]||0)+1;else if(I.k=='wall'){if(S.home.walls.includes(I.tex)){UI.toast('這個已經有了');return false}S.home.walls.push(I.tex);S.home.wall=I.tex}else if(I.k=='floor'){if(S.home.floors.includes(I.tex)){UI.toast('這個已經有了');return false}S.home.floors.push(I.tex);S.home.floor=I.tex}else if(!Bag.add(id)){UI.toast('背包滿了');return false}coin(-I.buy);Snd.fx('cash');UI.toast(I.k=='furn'?`「${I.n}」放進收納櫃了`:I.k=='wall'||I.k=='floor'?`${I.n}已經換上了`:`買了${I.n}`,I.f||'i_coin');return true},
  sell(id,n){const p=sellPrice(id)*n;if(!Bag.take(id,n))return 0;coin(p);Snd.fx('cash');S.day.sold=(S.day.sold||0)+p;Tasks.hit('sell');return p},
  grow(){const l=S.home.lv;if(l>=2)return;if(S.money<UPCOST[l]){Snd.fx('no');UI.toast('錢不夠','i_coin');return}coin(-UPCOST[l]);S.home.lv++;Snd.fx('fan');UI.toast('房子變大了！回家看看吧','i_key',3600);Save.now()}};
