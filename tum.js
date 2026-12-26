'use strict';
/* 肚子：玩的時候慢慢餓，關掉遊戲不會。餓到 0 只有走路慢一點，沒有別的處罰；吃得飽飽，跑得快一點點。 */
const TUMG=[0,10,18,30,45];   // 吃一樣東西補多少：水果 1、點心 2、正餐 3、料理 4
const Tum={t:0,
  get v(){const m=Me();if(!(m.full>=0))m.full=80;return m.full},set v(x){Me().full=clamp(x,0,100)},
  k(){const v=this.v;return v<=0?.8:v>=70?1.07:1},
  gain:id=>TUMG[clamp(IT[id].e||0,0,4)],
  step(dt){this.t+=dt;if(this.t<1)return;const d=Math.min(this.t,2);this.t=0;if(!S||S.flags.intro!=2||document.hidden||['title','sheet','map','cut','photo','sail'].includes(Mode.m))return;const a=this.v,b=Math.max(0,a-d*(hyp(P.vx||0,P.vy||0)>.3?100/1500:100/3600));this.v=b;
    if(a>25&&b<=25)UI.toast('肚子有點餓了。點左上角的碗，就能吃東西','i_rice',4200);else if(a>0&&b<=0){P.emote('sweat',2);Snd.fx('soft');UI.toast('肚子咕嚕咕嚕叫。走路慢了一點，其他都沒關係','i_rice',4600)}if(Math.ceil(a)!=Math.ceil(b))this.ui()},
  ui(){const e=$('tum');if(!e)return;const v=Math.ceil(this.v);e.classList.toggle('lo',v<=25);e.classList.toggle('hi',v>=70);e.querySelector('u').style.width=v+'%';e.setAttribute('aria-label',`肚子 ${v}，點一下吃東西`)},
  add(n){this.v=this.v+n;this.ui();const e=$('tum');if(e){e.classList.remove('up');void e.offsetWidth;e.classList.add('up')}},
  /* 吃點東西 */
  sheet(){const b=UI.sheet('吃點東西'),v=Math.ceil(this.v),d=el('div','gbig');d.append(ic('i_rice',72));const t=el('div'),p=el('em'),i=el('i');i.style.width=Math.max(3,v)+'%';p.append(i,el('u','',`${v}/100`));t.append(el('h3','',v<=0?'肚子空空的':v<=25?'有點餓了':v<70?'還可以':'吃得飽飽'),p,el('p','mm',v<=0?'走路會慢一點，其他都照常。吃一口就好了。':v>=70?'跑起來快一點點。':'吃到七分飽，跑起來會快一點點。'));d.append(t);b.append(d);
    const L=Me().bag.filter(q=>IT[q.id].e).sort((x,y)=>this.gain(y.id)-this.gain(x.id));if(L.length){b.append(el('p','sec','背包裡能吃的'));const seen=new Set();for(const q of L){if(seen.has(q.id))continue;seen.add(q.id);const I=IT[q.id],l=el('div','li'),s=el('span');l.append(ic(I.f,46));s.append(el('b','',`${I.n} ×${Bag.n(q.id)}`),el('small','',`肚子 +${this.gain(q.id)}`));const k=el('button','btn m','吃');k.onclick=()=>{UI.close();eat(q.id)};l.append(s,k);b.append(l)}}
    else b.append(el('p','','背包裡沒有能吃的東西。'));
    if(!Party.away){b.append(el('p','sec','哪裡有吃的'));const add=(i,n,s,at,how)=>{if(!at())return;const l=el('div','li'),q=el('span');l.append(ic(i,40));q.append(el('b','',n),el('small','',s));const k=el('button','btn','帶我去');k.onclick=()=>Goal.go({id:'eat',i,t:n,how,n:1,v:()=>0,at});l.append(q,k);b.append(l)};
      add('c_orange','搖水果樹','不用錢，補一點點',()=>Where.tree(),'搖一搖，水果就掉下來');add('c_danbing','柑仔店和早餐攤','蛋餅、飯糰、牛肉麵',()=>Where.door('shop'),'進去買東西，早上阿墩的攤子也有');add('n_stove','自己煮','料理最飽',()=>S.flags.hob?Where.stove():null,'走到爐子旁邊開火')}}};
