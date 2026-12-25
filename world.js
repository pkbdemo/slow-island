'use strict';
/* 小島：地形、時間、天氣、光線、樹和房子的位置。 */
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
const hyp=Math.hypot,TAU=Math.PI*2;
function rngOf(seed){let s=(seed>>>0)||1;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
const pick=(a,r=Math.random)=>a[Math.floor(r()*a.length)];
/* ---------- 時間與節日 ---------- */
const Clock={off:null,tz:0,now(){const d=new Date(Date.now()+this.tz);if(this.off!=null){d.setHours(0,0,0,0);d.setTime(d.getTime()+this.off*36e5)}return d},
  get h(){const d=this.now();return d.getHours()+d.getMinutes()/60+d.getSeconds()/3600},
  key(d=this.now()){const e=new Date(d.getTime()-5*36e5);return e.getFullYear()+'-'+String(e.getMonth()+1).padStart(2,'0')+'-'+String(e.getDate()).padStart(2,'0')},   // 早上五點換日
  get m(){return this.now().getMonth()+1}};
const MOONFEST={2026:'09-25',2027:'09-15',2028:'10-03',2029:'09-22',2030:'09-12'},LUNAR={2026:'02-17',2027:'02-06',2028:'01-26',2029:'02-13',2030:'02-03'},LANTERN={2026:'03-03',2027:'02-20',2028:'02-09',2029:'02-27',2030:'02-17'};
function festival(d=Clock.now()){const y=d.getFullYear(),m=d.getMonth()+1,k=d.getDate(),day=s=>s?Math.round((new Date(y,m-1,k)-new Date(y,+s.slice(0,2)-1,+s.slice(3)))/864e5):99;
  if(m==12&&k>=18&&k<=26)return'xmas';if((m==12&&k==31)||(m==1&&k==1))return'newyear';let n=day(LUNAR[y]);if(n>=-1&&n<=5)return'lunar';n=day(LANTERN[y]);if(n>=-2&&n<=0)return'lantern';n=day(MOONFEST[y]);if(n>=-2&&n<=0)return'moon';return null}
const SEASON=m=>m<=2||m==12?'冬':m<=5?'春':m<=9?'夏':'秋';
function sunTimes(d=Clock.now()){const a=Math.floor((d-new Date(d.getFullYear(),0,0))/864e5),c=Math.cos((a+10)/365*TAU);return{r:5.9+.66*c,s:18.02-.68*c}}
/* ---------- 天氣：同一天大家看到的一樣 ---------- */
const Sky={force:null,at(d=Clock.now()){if(this.force)return this.force;const k=Clock.key(d),r=rngOf(hash('w'+k)),v=r(),m=d.getMonth()+1,h=d.getHours();const wet=m>=5&&m<=9;
  if(wet){if(v<.34)return h>=14&&h<17?'rain':h>=12&&h<19?'cloud':'sun';if(v<.44)return'rain';if(v<.62)return'cloud';return'sun'}
  if(v<.09)return h>=8&&h<20?'rain':'cloud';if(v<.30)return'cloud';return'sun'}};
const WNAME={sun:'晴',cloud:'多雲',rain:'下雨'};
/* ---------- 光線：依日出日落換顏色 ---------- */
const hx=s=>[parseInt(s.slice(0,2),16)/255,parseInt(s.slice(2,4),16)/255,parseInt(s.slice(4,6),16)/255];
const L3=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const PH={
 night:{amb:'5a6aa6',top:'101a3e',mid:'1d2c5c',haze:'33477c',s0:'5f8fc0',s1:'4a76ad',s2:'3a5f96',foam:'c9dcf5',night:1,star:1,sun:0},
 dawn:{amb:'e3bfb6',top:'6f8fc9',mid:'f2b8a8',haze:'fbd9b0',s0:'a9d9d2',s1:'86bccb',s2:'6fa0c0',foam:'fff1e4',night:.35,star:.12,sun:.35},
 morn:{amb:'fff6e6',top:'7cc0ea',mid:'b7e0ef',haze:'eaf5e6',s0:'a6e4d8',s1:'74cdd2',s2:'52aecb',foam:'ffffff',night:0,star:0,sun:.95},
 day:{amb:'ffffff',top:'62b4ea',mid:'a3d9f0',haze:'dcf1ee',s0:'a2e6da',s1:'69cdd4',s2:'45a9cc',foam:'ffffff',night:0,star:0,sun:1},
 gold:{amb:'ffe3b4',top:'7fa9d8',mid:'fbcf95',haze:'ffe2ae',s0:'cfe0b8',s1:'8fc7bd',s2:'63a4b8',foam:'fff6dc',night:.05,star:0,sun:.9},
 dusk:{amb:'c79bb0',top:'4b5a9c',mid:'d5839b',haze:'f7b28c',s0:'b5a7bd',s1:'8b8cb8',s2:'6a73aa',foam:'ffe3da',night:.6,star:.3,sun:.2}};
for(const k in PH)for(const q of['amb','top','mid','haze','s0','s1','s2','foam'])PH[k][q]=hx(PH[k][q]);
function envAt(h,w,season){const{r,s}=sunTimes();const K=[[0,'night'],[r-.95,'night'],[r+.05,'dawn'],[r+1.1,'morn'],[r+3.4,'day'],[s-2.4,'day'],[s-.75,'gold'],[s+.25,'dusk'],[s+1.05,'night'],[24.01,'night']];let i=0;while(i<K.length-2&&h>=K[i+1][0])i++;const A=PH[K[i][1]],B=PH[K[i+1][1]],t=smooth(0,1,(h-K[i][0])/(K[i+1][0]-K[i][0]));
  const E={};for(const q of['amb','top','mid','haze','s0','s1','s2','foam'])E[q]=L3(A[q],B[q],t);for(const q of['night','star','sun'])E[q]=lerp(A[q],B[q],t);
  const dull=w=='rain'?.8:w=='cloud'?.38:0;if(dull){const g=lerp(.72,.30,E.night);for(const[q,c]of[['top',[.55,.63,.70]],['mid',[.68,.74,.78]],['haze',[.78,.83,.84]]])E[q]=L3(E[q],c.map(v=>v*g*1.3),dull);E.amb=L3(E.amb,[E.amb[0]*.86,E.amb[1]*.91,E.amb[2]*.97],dull);E.s0=L3(E.s0,E.s1,dull*.6);E.sun*=1-dull*.9;E.star*=1-dull}
  // 太陽位置與影子：早上往左、傍晚往右
  const dy=clamp((h-r)/(s-r),0,1),up=h>r-.3&&h<s+.3;const len=lerp(.42,1.15,Math.pow(Math.abs(dy-.5)*2,2.2)),dir=(dy-.42)*2;E.sunv=up?[clamp(dir*len*1.05,-1.2,1.2),-len*.34]:[.5,-.3];
  const nd=h>s?(h-s)/(24-s+r):(h+24-s)/(24-s+r);E.orb=up?[lerp(.86,.14,dy),.90+.08*Math.sin(dy*Math.PI)-.03,.035,smooth(-.3,.4,Math.min(h-r,s-h)+.3)*(1-dull)]:[lerp(.2,.84,nd),.93,.026,E.night*(1-dull*.8)];E.orbC=up?L3([1,.72,.45],[1,.97,.82],smooth(0,1.6,Math.min(h-r,s-h))):[1,.97,.86];
  E.sunK=up?E.sun*(1-dull*.75):.38*E.night*(1-dull);
  const gA={冬:[.98,.985,.90],春:[.98,1.05,.94],夏:[.92,1.0,.88],秋:[1.03,.98,.84]}[season],gB={冬:[1.07,1.03,.90],春:[1.05,1.10,.92],夏:[1.0,1.06,.88],秋:[1.14,1.03,.80]}[season];
  return{amb:E.amb,top:E.top,mid:E.mid,haze:E.haze,uSea0:E.s0,uSea1:E.s1,uSea2:E.s2,uFoam:E.foam,uGrassA:gA,uGrassB:gB,night:E.night,star:E.star,sun:E.sunv,sunK:E.sunK,orb:E.orb,orbC:E.orbC,wet:w=='rain'?1:0,glow:[4,5,6].includes(Clock.m)?E.night*.85:0,void:[.13,.10,.09]}}
/* ---------- 地形 ---------- */
const Map2=(()=>{const T=8,W=72*T,Hh=64*T;let A,B;
  function load(img){const c=document.createElement('canvas');c.width=W*2;c.height=Hh;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0);A=new Uint8Array(x.getImageData(0,0,W,Hh).data.buffer);B=new Uint8Array(x.getImageData(W,0,W,Hh).data.buffer);GL.tex2('mapA',W,Hh,A);GL.tex2('mapB',W,Hh,B)}
  function at(P,c,x,y){x=x*T-.5;y=y*T-.5;if(x<0||y<0||x>=W-1||y>=Hh-1)return-4;const i=x|0,j=y|0,u=x-i,v=y-j,o=(j*W+i)*4+c,g=(P[o]*(1-u)+P[o+4]*u)*(1-v)+(P[o+W*4]*(1-u)+P[o+W*4+4]*u)*v;return(g-128)/32}
  return{load,land:(x,y)=>at(A,0,x,y),grass:(x,y)=>at(A,1,x,y),water:(x,y)=>at(A,2,x,y),path:(x,y)=>at(B,0,x,y),plaza:(x,y)=>at(B,1,x,y),soil:(x,y)=>at(B,2,x,y)}})();
/* 木棧橋（可以走在水上） */
const DECKS=[{x0:34.7,x1:37.3,y0:52.2,y1:60.4,z:.28,pier:1},{x0:50.3,x1:54.9,y0:29.55,y1:32.0,z:.22,h:1},{x0:47.9,x1:53.2,y0:41.9,y1:44.4,z:.22,h:1}];
const onDeck=(x,y,m=0)=>DECKS.some(d=>x>d.x0-m&&x<d.x1+m&&y>d.y0-m&&y<d.y1+m);
const dry=(x,y)=>onDeck(x,y,-.12)||(Map2.land(x,y)>.12&&Map2.water(x,y)<-.18);
/* ---------- 東西 ---------- */
const Grid={c:new Map(),k:(x,y)=>((x>>1)<<8)|(y>>1),add(o){const r=(o.r||Math.max(o.bw||0,o.bd||0)/2||.3)+.6,oy=o.bd?o.y-o.bd/2:o.y;for(let i=Math.floor((o.x-r)/2);i<=Math.floor((o.x+r)/2);i++)for(let j=Math.floor((oy-r)/2);j<=Math.floor((oy+r)/2);j++){const k=(i<<8)|j;let a=this.c.get(k);if(!a)this.c.set(k,a=[]);a.push(o)}},
  del(o){for(const a of this.c.values()){const i=a.indexOf(o);if(i>=0)a.splice(i,1)}},near(x,y){return this.c.get(((x>>1)<<8)|(y>>1))||[]}};
const Obj=[];
function put(o){Obj.push(o);if(o.r||o.bw)Grid.add(o);return o}
function unput(o){const i=Obj.indexOf(o);if(i>=0)Obj.splice(i,1);Grid.del(o)}
/* 圓形碰撞：回傳推出去之後的位置 */
function collide(x,y,rad){for(const o of Grid.near(x,y)){if(o.r){const dx=x-o.x,dy=(y-o.y),d=hyp(dx,dy),m=o.r+rad;if(d<m){const k=d>1e-4?m/d:1;x=o.x+(d>1e-4?dx*k:m);y=o.y+dy*k}}
  else if(o.bw){const x0=o.x-o.bw/2-rad,x1=o.x+o.bw/2+rad,y0=o.y-o.bd-rad*.6,y1=o.y+rad*.6;if(x>x0&&x<x1&&y>y0&&y<y1){const a=x-x0,b=x1-x,c=y-y0,d=y1-y,m=Math.min(a,b,c,d);if(m==a)x=x0;else if(m==b)x=x1;else if(m==c)y=y0;else y=y1}}}return[x,y]}
const free=(x,y,r=.3)=>{if(!dry(x,y))return false;const[a,b]=collide(x,y,r);return Math.abs(a-x)<.01&&Math.abs(b-y)<.01};
/* ---------- 房子 ---------- */
const HOUSES=[
 {id:'home',f:'h_home',x:24.2,y:43.4,H:5.0,bw:5.0,bd:2.6,name:'你的家',door:[0,.5]},
 {id:'shop',f:'h_shop',x:45.7,y:24.6,H:5.0,bw:5.6,bd:2.5,name:'吉桑柑仔店',door:[0,.6]},
 {id:'museum',f:'h_museum',x:35,y:16.6,H:7.8,bw:6.0,bd:3.0,name:'慢慢島生態館',door:[0,.6]},
 {id:'stand',f:'h_stand',x:28.3,y:26.6,H:3.9,bw:3.6,bd:1.5,name:'阿墩早餐',who:'bear'},
 {id:'post',f:'h_post',x:44.4,y:45.0,H:5.2,bw:2.9,bd:2.0,name:'郵局',who:'magpie',door:[0,.5]},
 {id:'hut',f:'h_hut',x:58.4,y:41.6,H:4.2,bw:4.0,bd:2.2,name:'小斑的船屋',who:'cat',door:[0,.5]},
 {id:'flower',f:'h_flower',x:59.4,y:30.4,H:4.7,bw:5.0,bd:2.5,name:'朵朵花坊',who:'deer',door:[0,.5]},
 {id:'farm',f:'h_farm',x:14.6,y:30.8,H:4.1,bw:5.6,bd:2.4,name:'里長辦公處',who:'buffalo',door:[0,.5]},
 {id:'burrow',f:'h_burrow',x:21.2,y:15.2,H:3.7,bw:4.2,bd:2.3,oy:.42,name:'阿鱗的洞',who:'pangolin',door:[-.1,.6]},
 {id:'light',f:'h_light',x:62.4,y:48.0,H:10.5,bw:2.6,bd:2.0,name:'老燈塔',door:[0,.6]}];
const House=Object.fromEntries(HOUSES.map(h=>[h.id,h]));
/* ---------- 樹、花、石頭 ---------- */
const TREES={round:{f:'tr_round',H:4.7,r:.42},citrus:{f:'tr_citrus',H:3.5,r:.36,fruit:'orange',top:.62,wide:.58},guava:{f:'tr_slim',H:4.2,r:.34,fruit:'guava',top:.66,wide:.48},camphor:{f:'tr_camphor',H:5.4,r:.5},mango:{f:'tr_round',H:4.6,r:.42,fruit:'mango',top:.62,wide:.6},
 palm:{f:'tr_palm',H:5.6,r:.3,fruit:'coconut',top:.74,wide:.2},banana:{f:'tr_banana',H:3.5,r:.32,fruit:'banana',top:.5,wide:.3},pine:{f:'tr_pine',H:4.9,r:.4},bamboo:{f:'tr_bamboo',H:5.0,r:.45},cypress:{f:'tr_cypress',H:5.5,r:.38},cherry:{f:'tr_cherry',H:4.5,r:.4},tung:{f:'tr_bloom',H:4.6,r:.42},flame:{f:'tr_flame',H:4.8,r:.42},jujube:{f:'tr_citrus',H:3.4,r:.36,fruit:'jujube',top:.6,wide:.56},lychee:{f:'tr_round',H:4.4,r:.42,fruit:'lychee',top:.6,wide:.6}};
/* 樹和花跟著月份換樣子 */
const LOOK={cherry:m=>m<=3?{f:'tr_cherry'}:{f:'tr_round',H:4.4},flame:m=>m>=5&&m<=7?{f:'tr_flame'}:{f:'tr_camphor',H:4.8},cypress:m=>m>=11||m<=2?{f:'tr_cypress'}:{f:'tr_cypress',tint:[.62,1,.55]},tung:m=>m==4||m==5?{f:'tr_bloom'}:{f:'tr_round',H:4.7}};
const BLOOM={p_azalea:[2,3,4],p_hydra:[4,5,6,7],p_lily:[3,4,5,6],p_poin:[11,12,1,2],p_sun:[1,2,3,5,6,7,8,11,12],p_cosmos:[10,11,12,1,2,3,4]},OFFB={p_azalea:'p_shrub',p_hydra:'p_shrub',p_lily:'p_daisy',p_poin:'p_hibis',p_sun:'p_daisy',p_cosmos:'p_daisy'};
const FMON={orange:[10,11,12,1,2],guava:[1,2,3,4,5,6,7,8,9,10,11,12],mango:[5,6,7,8],coconut:[1,2,3,4,5,6,7,8,9,10,11,12],banana:[1,2,3,4,5,6,7,8,9,10,11,12],jujube:[11,12,1,2,3],lychee:[5,6,7]};
function buildIsland(){const r=rngOf(20261225);const far=(x,y,d,L)=>L.every(o=>hyp(o.x-x,o.y-y)>d);const keep=[];
  for(const h of HOUSES){put({k:'house',id:h.id,h,f:h.f,x:h.x,y:h.y,oy:h.oy,H:h.H,bw:h.bw,bd:h.bd,sh:1,tall:1});for(let i=-1;i<=1;i++)for(let j=0;j<3;j++)keep.push({x:h.x+i*h.bw*.42,y:h.y-h.bd+j*h.bd*.75})}
  put({k:'banyan',f:'h_banyan',x:36,y:30.7,H:7.8,r:1.25,sway:.012,sh:1,tall:1});
  const T=[];const tree=(t,x,y,s=1)=>{const d=TREES[t],L=LOOK[t]?LOOK[t](Clock.m):{};const o=put({k:'tree',t,f:L.f||d.f,tint:L.tint,x,y,H:(L.H||d.H)*s,r:d.r,sway:.03,ph:r()*9,flip:r()<.5,sh:1,tall:1,id:'t'+T.length,sd:r()});T.push(o);return o};
  // 椰子樹沿著沙灘
  for(const[x,y]of[[13.2,46.6],[17.6,50.2],[21.8,51.2],[29,51.4],[31.8,49.4],[40.6,50.8],[45.4,51.6],[48.3,50],[55.6,49.6],[64.3,38.6],[65,29.6],[64.6,20.8],[8.2,37],[7.6,28.6],[8.6,20.4]])tree('palm',x,y,.92+r()*.18);
  // 果樹：家附近一小片
  for(const[t,x,y]of[['citrus',19.6,41.6],['citrus',17.6,43.8],['jujube',20.2,45.6],['guava',29.6,42.6],['mango',28.8,45.6],['banana',31.6,40.8],['banana',12.6,42.4],['jujube',23.4,33.8],['guava',26.2,36.2],['mango',42.6,36.2],['lychee',47.2,34.6],['citrus',55.6,35.2],['guava',63.2,35.4],['lychee',57.4,25.8],['mango',49.2,27.6]])tree(t,x,y);
  for(const[t,x,y]of[['cherry',40.4,21.2],['cherry',42.6,18.2],['cherry',28.8,21.4],['cherry',45.2,14.6],['flame',30.4,37.2],['flame',41.2,41.2],['flame',54.4,46.6],['cypress',14.2,18.2],['cypress',22.6,20.6],['cypress',12.8,25.2],['cypress',15.8,27.2],['cypress',23.6,25],['bamboo',10.4,34.2],['bamboo',10.8,36.6],['bamboo',20.6,34.8],['bamboo',19.4,28]])tree(t,x,y);
  // 北邊的森林
  let n=0;for(let i=0;i<1600&&n<62;i++){const x=11+r()*50,y=7+r()*32;const north=smooth(27,12,y);if(r()>north*.95+.08)continue;const g=Map2.grass(x,y);if(g<.9||Map2.water(x,y)>-1.3||Map2.path(x,y)>-1.25||Map2.plaza(x,y)>-1.6||Map2.soil(x,y)>-1.2)continue;if(!far(x,y,2.35,T)||!far(x,y,2.5,keep)||hyp(x-56,y-12)<4.6||hyp(x-36,y-30.7)<5||HOUSES.some(h=>Math.abs(x-h.x)<h.bw/2+1.5&&y>h.y-1.2&&y<h.y+5.4))continue;      // 房子前面不長樹
    const v=r();tree(v<.30?'camphor':v<.54?'round':v<.66?'tung':v<.88?'pine':'bamboo',x,y,.9+r()*.22);n++}
  // 石頭
  const R=[];for(const[x,y,b]of[[26.4,30],[41.8,33.8,1],[31,23.4],[47.8,39.2],[18.6,36.4,1],[53.8,20],[60,24.8,1],[38.4,12.4],[27.4,12.8,1],[56.8,38.2]].map(a=>a))R.push(put({k:'rock',f:b?'p_stones':'p_rock',x,y,H:b?.8:1.25,r:b?.42:.62,id:'r'+R.length,sh:1}));
  for(const[x,y,f,H,rr]of[[63.6,43.6,'p_rock',1.5,.8],[7.2,33,'p_rock',1.4,.75],[12.2,48.2,'p_stones',.8,.4],[58.8,51.4,'p_rock',1.3,.7],[47.2,54,'p_stones',.8,.4],[26.6,53,'p_drift',.75,.5],[42.8,53,'p_drift',.7,.5],[10.6,45.2,'p_drift',.7,.45],[33.2,45,'p_stump',.95,.45],[25.8,14.6,'p_stump',.95,.45],[50,24,'p_stump',.95,.45]])put({k:'deco',f,x,y,H,r:rr,sh:1,flip:r()<.5});
  // 公共設施
  for(const[x,y]of[[31.8,33.6],[40.3,33.4],[32.6,28],[39.6,28],[36.9,41.6],[34.6,47.6],[27.6,39.8],[43.6,40.2],[47.6,42.4],[56,42],[48.8,30],[56.2,32.4],[25.6,32.1],[18.4,32.6],[34.1,22],[29.6,19.6],[46.9,20.4]])put({k:'lamp',f:'p_lamp',x,y,H:2.75,r:.14,sh:1,lamp:1});
  put({k:'bench',f:'p_bench',x:32.6,y:31.4,H:1.05,bw:1.5,bd:.35,sh:1,sit:1});put({k:'bench',f:'p_bench',x:39.5,y:31.4,H:1.05,bw:1.5,bd:.35,sh:1,sit:1,flip:1});put({k:'bench',f:'p_bench',x:38.7,y:50.2,H:1.05,bw:1.5,bd:.35,sh:1,sit:1});put({k:'bench',f:'p_bench',x:19.6,y:26.6,H:1.05,bw:1.5,bd:.35,sh:1,sit:1});
  put({k:'board',f:'p_board',x:33.4,y:35.2,H:1.8,bw:1.5,bd:.3,sh:1,id:'board'});put({k:'mailbox',f:'p_mail',x:27.4,y:43.6,H:1.35,r:.32,sh:1,id:'mail'});put({k:'well',f:'p_well',x:18.8,y:33.9,H:1.35,r:.66,sh:1});
  for(const[x,y]of[[21.3,44.1],[22.4,44.1],[25.9,44.1]])put({k:'fence',f:'p_fence',x,y,H:.85,bw:1.0,bd:.12,sh:1});
  // 花和草（不擋路）
  const small=(k,f,x,y,H,extra)=>put(Object.assign({k,f,x,y,H,sway:.10,ph:r()*9,flip:r()<.5},extra));let id=0;
  const okS=(x,y,m=.35)=>Map2.grass(x,y)>m&&Map2.water(x,y)<-.45&&Map2.path(x,y)<-.35&&Map2.plaza(x,y)<-.3&&Map2.soil(x,y)<-.2&&keep.every(q=>hyp(q.x-x,q.y-y)>1.7);
  const beds=[[57.6,28,'f_cosmos',4.2,26],[61.8,32.6,'f_daisy',2.4,9],[56.4,33.6,'f_lily',2,7],[37.8,24.4,'f_azalea',2.4,6],[33,24.6,'f_hydra',2.2,5],[27.2,46.4,'f_daisy',2.4,8],[21.4,47,'f_cosmos',2,7],[15,28.4,'f_sun',2.4,6],[46.4,47.8,'f_hibis',2,5],[58.6,16,'f_lily',2.6,8],[40.8,36.8,'f_hibis',1.8,4],[31.4,19.6,'f_azalea',2.2,6],[13.6,24,'f_lily',1.8,5],[31.2,35.6,'f_poin',1.7,5],[41.2,35,'f_poin',1.7,5],[33.6,38.4,'f_poin',1.6,4],[26.8,42.2,'f_poin',1.4,3]];
  const fl=[];for(const[cx,cy,f,rad,m]of beds){let c=0;for(let i=0;i<m*14&&c<m;i++){const a=r()*TAU,d=Math.sqrt(r())*rad,x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d*.8;if(!okS(x,y)||!far(x,y,.72,fl)||!far(x,y,.9,T))continue;let pf='p_'+f.slice(2);if(BLOOM[pf]&&!BLOOM[pf].includes(Clock.m))pf=OFFB[pf];const o=small('flower',pf,x,y,(pf=='p_sun'?1.35:.95)*(.92+r()*.16),{id:'f'+id++});fl.push(o);c++}}
  for(let j=0;j<4;j++)for(let i=0;i<9;i++){const x=11.1+i*.98+(j%2)*.3,y=35.7+j*1.12;if(Map2.soil(x,y)>.38)small('crop',j%3==2?'m_sprout':'m_cabbage',x,y,j%3==2?.38:.52,{sway:.02})}      // 里長伯的高麗菜
  const deco=[['p_grass',.62,150],['p_tuft',.42,190],['p_fern',.62,46],['p_clover',.36,60],['p_shrub',.85,22],['p_pampas',1.5,26],['p_reed',1.0,30],['p_mush',.42,16]];
  for(const[f,H,m]of deco){let c=0;for(let i=0;i<m*12&&c<m;i++){const x=9+r()*56,y=6+r()*44;if(!okS(x,y,f=='p_pampas'||f=='p_reed'?.2:.3))continue;if((f=='p_pampas'||f=='p_reed')&&!(Map2.grass(x,y)<1.5||Map2.water(x,y)>-1.6))continue;if((f=='p_fern'||f=='p_mush')&&y>24)continue;if(!far(x,y,.55,fl))continue;small('grass',f,x,y,H*(.85+r()*.35),f=='p_shrub'?{sway:.04}:{});c++}}
  return T}
/* ---------- 找路（居民和點地走路用） ---------- */
const Nav={W:72,H:64,g:null,build(){this.g=new Uint8Array(72*64);for(let y=0;y<64;y++)for(let x=0;x<72;x++)this.g[y*72+x]=free(x+.5,y+.5,.34)?(Map2.path(x+.5,y+.5)>-.2||Map2.plaza(x+.5,y+.5)>0?1:2):0},
  near(x,y){x=clamp(Math.floor(x),0,71);y=clamp(Math.floor(y),0,63);if(this.g[y*72+x])return[x,y];for(let r=1;r<7;r++){let b=null,bd=99;for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const a=x+i,c=y+j;if(a<0||c<0||a>71||c>63||!this.g[c*72+a])continue;const d=i*i+j*j;if(d<bd){bd=d;b=[a,c]}}if(b)return b}return null},
  path(x0,y0,x1,y1){const s=this.near(x0,y0),t=this.near(x1,y1);if(!s||!t)return null;const N=72*64,S=s[1]*72+s[0],E=t[1]*72+t[0],G=new Float32Array(N).fill(1e9),from=new Int32Array(N).fill(-1),heap=[[0,S]];G[S]=0;let cnt=0;
    const push=v=>{heap.push(v);let i=heap.length-1;while(i>0){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}},pop=()=>{const a=heap[0],b=heap.pop();if(heap.length){heap[0]=b;let i=0;for(;;){let l=i*2+1,m=i;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(l+1<heap.length&&heap[l+1][0]<heap[m][0])m=l+1;if(m==i)break;[heap[m],heap[i]]=[heap[i],heap[m]];i=m}}return a};
    while(heap.length&&cnt++<5200){const[,c]=pop();if(c==E)break;const cx=c%72,cy=c/72|0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){if(!i&&!j)continue;const a=cx+i,b=cy+j;if(a<0||b<0||a>71||b>63)continue;const n=b*72+a,w=this.g[n];if(!w)continue;if(i&&j&&(!this.g[cy*72+a]||!this.g[b*72+cx]))continue;const g=G[c]+(i&&j?1.414:1)*(w==1?1:1.5);if(g<G[n]-1e-4){G[n]=g;from[n]=c;push([g+hyp(a-t[0],b-t[1]),n])}}}
    if(from[E]<0&&E!=S)return null;const P=[];let c=E;while(c!=S&&c>=0){P.push([c%72+.5,(c/72|0)+.5]);c=from[c]}P.reverse();if(P.length&&free(x1,y1,.3)&&hyp(P[P.length-1][0]-x1,P[P.length-1][1]-y1)<1.6)P[P.length-1]=[x1,y1];return P}};
