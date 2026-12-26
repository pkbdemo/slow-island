'use strict';
const VQ=(v=>v?'?v='+v:'')(document.documentElement.dataset.v);   // 換版本時，讓瀏覽器重新拿圖
/* 畫面引擎：捲曲的小島地面、站立的紙片人物、影子、夜間燈光。 */
let GL;const mkGL=V0=>{                              // 顯示卡被系統收回後，可以再叫一次重新建立
const cv=document.getElementById('gl');
const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
if(!gl)return null;
const MW=72,MH=64;                                   // 小島大小（格）
const V=V0||{W:0,H:0,U:40,dpr:1,th:.8,D:46,R:50,fy:.6,sh:0,sb:0,cx:36,cy:40,q:1,ind:false,zoom:1};
const ROLL=`uniform vec2 uCam;uniform vec4 uProj;uniform vec4 uView;
vec3 roll(vec2 w,float z){float s=(uCam.y-w.y)/uProj.w,c=cos(s),n=sin(s);float a=(uProj.w+z)*n,u=(uProj.w+z)*c-uProj.w;
float d=uProj.z+a*uProj.x-u*uProj.y;float k=uProj.z/d;return vec3((w.x-uCam.x)*k,(a*uProj.y+u*uProj.x)*k,k);}
vec4 clip(vec3 p){return vec4(p.x*uView.x,p.y*uView.y+uView.z,0.,1.);}`;
const H='#version 300 es\nprecision highp float;precision highp int;precision mediump sampler2DArray;\n';
function prog(v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,H+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o)+'\n'+s.split('\n').map((l,i)=>i+3+': '+l).join('\n'));gl.attachShader(p,o)}
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
  const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i).name.replace('[0]','');u[a]=gl.getUniformLocation(p,a)}return{p,u}}
/* ---------- 天空 ---------- */
const skyP=prog(`out vec2 v;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`,
`in vec2 v;out vec4 o;uniform vec3 uTop,uMid,uLow;uniform float uHz,uStar,uT,uAsp;uniform vec4 uSun;uniform vec3 uSunC;uniform sampler2D uNoise;
void main(){float t=clamp((v.y-uHz)/max(1.-uHz,.001),0.,1.);vec3 c=mix(uLow,uMid,smoothstep(0.,.5,t));c=mix(c,uTop,smoothstep(.35,1.,t));
c+=(texture(uNoise,v*vec2(uAsp,1.)*2.).b-.5)*.03;
vec2 q=(v-uSun.xy)*vec2(uAsp,1.);float d=length(q);c=mix(c,uSunC,smoothstep(uSun.z,uSun.z*.93,d)*uSun.w);c+=uSunC*exp(-d*7.)*.35*uSun.w;
if(uStar>0.){vec2 g=v*vec2(uAsp,1.)*34.;vec2 i=floor(g),f=fract(g)-.5;vec4 r=texture(uNoise,(i+.5)/256.*7.);vec2 e=f-(r.rg-.5)*.7;float s=step(.62,r.b)*smoothstep(.09*r.r+.02,.0,length(e));c+=s*uStar*(.55+.45*sin(uT*2.+r.g*40.))*vec3(1.,.97,.86);}
o=vec4(c,1.);}`);
/* ---------- 地面 ---------- */
const gndP=prog(`layout(location=0)in vec2 a;${ROLL}out vec2 vW;out float vK;out float vF;uniform float uSh;
void main(){vW=uCam+vec2(a.x,-a.y);vec3 p=roll(vW,0.);vK=p.z;vF=clamp(a.y/uSh,0.,1.);gl_Position=clip(p);}`,
`in vec2 vW;in float vK;in float vF;out vec4 o;
uniform sampler2D uMapA,uMapB,uNoise,uShadow,uLight;uniform sampler2DArray uTile;
uniform float uT,uPx,uWet,uGlow;uniform vec2 uInv;uniform vec3 uAmb,uHaze,uSea0,uSea1,uSea2,uFoam,uGrassA,uGrassB;
float D(float v){return(v*255.-128.)/32.;}
vec3 T(float l,vec2 p){return texture(uTile,vec3(p,l)).rgb;}
void main(){
 vec2 p=vW,m=vec2(1./72.,1./64.);float px=uPx/vK;
 vec4 n=texture(uNoise,p*.043),n2=texture(uNoise,p*.19+.31),n3=texture(uNoise,p*.71);
 float wb=(n2.r-.5)*.34+(n3.r-.5)*.13;
 vec4 a=texture(uMapA,p*m),b=texture(uMapB,p*m);
 float land=D(a.r)+wb*.8,gr=D(a.g)+wb,fw=D(a.b)+wb*.35,pa=D(b.r)+wb*.9,pl=D(b.g)+wb*.25,so=D(b.b)+wb*.3;
 vec2 e=vec2(72.,64.)-p;float edge=min(min(p.x,p.y),min(e.x,e.y));if(edge<1.)land=-4.;
 float A=px*.9;
 vec3 pen=vec3(.36,.25,.17);float gc=.72+.5*n3.b;
 // 沙灘
 vec3 c=T(1.,p*.17);c*=mix(vec3(.97,.95,.93),vec3(1.04,1.03,1.),n.r);
 // 草地
 float gN=D(texture(uMapA,(p+vec2(0.,-.17))*m).g)+wb;
 float lip=smoothstep(-A,A,gN)*(1.-smoothstep(-A,A,gr));
 c=mix(c,c*vec3(.86,.80,.72),smoothstep(-.55,.0,gr)*(1.-smoothstep(-A,A,gr))*.55);
 c=mix(c,vec3(.45,.54,.27)*(.8+.4*n3.b),lip);
 vec3 g=T(0.,p*.155);g=mix(g,T(0.,p.yx*.067+.4),.35);g*=mix(uGrassA,uGrassB,smoothstep(.25,.75,n.r));
 g=mix(g,g*vec3(1.07,1.05,.90),smoothstep(.55,.62,n2.r)*.5);g=mix(vec3(dot(g,vec3(.30,.59,.11))),g,.84)*vec3(.955,.965,.93);
 float gk=smoothstep(-A,A,gr);c=mix(c,g,gk);
 c=mix(c,c*vec3(1.07,1.08,.93),gk*(1.-smoothstep(.0,.35,gr))*.7);
 // 田土
 float sk=smoothstep(-A,A,so);c=mix(c,T(4.,p*.25),sk);c=mix(c,pen*1.05,(1.-smoothstep(.02,.05+A,abs(so)))*.5*gc);
 // 小路
 float pk=smoothstep(-A,A,pa)*gk*(1.-smoothstep(-A,A,pl));vec3 pc=T(2.,p*.2);pc*=mix(vec3(.95,.93,.9),vec3(1.05,1.03,1.),n2.r);
 pc=mix(pc,pc*vec3(.84,.78,.72),(1.-smoothstep(.0,.3,pa))*.7);c=mix(c,pc,pk);
 c=mix(c,vec3(.42,.47,.24),(1.-smoothstep(.01,.04+A,abs(pa)))*.6*gc*gk*(1.-smoothstep(-A,A,pl)));
 // 廣場石板（有一點厚度）
 float pN=D(texture(uMapB,(p+vec2(0.,-.16))*m).g)+wb*.25,plk=smoothstep(-A,A,pl);
 c=mix(c,vec3(.55,.50,.45)*(.85+.3*n3.b),smoothstep(-A,A,pN)*(1.-plk));
 vec3 st=T(3.,p*.17);st*=mix(vec3(.96),vec3(1.04,1.03,1.01),n2.r);c=mix(c,st,plk);
 float ring=abs(length((p-vec2(36.,31.4))*vec2(.86,1.))-3.3);c=mix(c,c*vec3(.9,.86,.84),plk*(1.-smoothstep(.0,.16,ring))*.8);
 c=mix(c,pen,(1.-smoothstep(.015,.05+A,abs(pl)))*.55*gc);
 // 河與池塘：北岸看得到土坡
 float fk=smoothstep(-A,A,fw)*step(-.6,land);
 float fN=D(texture(uMapA,(p+vec2(0.,-.42))*m).b)+wb*.35;
 float ca=texture(uNoise,p*.13+vec2(uT*.012,uT*.02)).g,cb=texture(uNoise,p*.17-vec2(uT*.016,-uT*.011)+.5).g;float ln=smoothstep(.13,.02,abs(ca-cb));
 vec3 rv=mix(uSea0,uSea1,smoothstep(.25,.5,fw+(n2.r-.5)*.3)*.8);rv=mix(rv,uSea2,smoothstep(1.,1.25,fw+(n2.r-.5)*.4)*.45);
 rv=mix(rv,uFoam,ln*.26);rv=mix(rv,uFoam,smoothstep(.10+.05*sin(uT*1.3+p.x*2.+p.y),.0,abs(fw-.10))*.6);
 vec3 bank=mix(vec3(.62,.47,.33),vec3(.47,.35,.25),smoothstep(0.,.42,.42))*(.85+.35*n3.b);
 rv=mix(bank,rv,smoothstep(-A,A,fN));
 c=mix(c,rv,fk);c=mix(c,pen,(1.-smoothstep(.015,.05+A,abs(fw)))*.6*gc*smoothstep(-.1,.3,gr));
 // 海：一層一層的顏料
 float d=-land,sw=sin(uT*.55+n.r*9.),tide=.16+.30*sw;
 float dk=smoothstep(tide-A,tide+A,d);
 float wet=smoothstep(-.75,-.25,d-tide*.4)*(1.-gk);c=mix(c,c*vec3(.80,.74,.68),wet*(1.-dk)*.75);
 float q=d+(n2.r-.5)*.5;
 vec3 s=mix(uSea0,uSea1,smoothstep(1.05-A,1.05+A,q));s=mix(s,uSea2,smoothstep(2.45-A,2.45+A,q+(n.r-.5)*1.2));
 s*=.95+.10*n3.b;s=mix(s,uFoam,ln*(.30-.17*smoothstep(1.,3.,d)));
 float f1=smoothstep(.13+.1*n3.r,.03,abs(d-tide-.05)),r2=fract(uT*.045+n.r*.6),f2=smoothstep(.10,.02,abs(d-tide-mix(2.2,.15,r2)))*smoothstep(0.,.25,r2)*step(.42,n2.r+.12*sin(p.x*1.7));
 s=mix(s,uFoam,clamp(f1*.95+f2*.6,0.,1.));
 s+=vec3(.05,.55,.95)*uGlow*(f1+f2*.7);
 c=mix(c,s,dk);
 // 雨天地面稍暗
 c*=1.-uWet*.12*(1.-dk)*(1.-fk);
 float sh=texture(uShadow,gl_FragCoord.xy*uInv).r;c*=1.-sh*mix(vec3(.38,.34,.22),vec3(.22,.2,.12),max(dk,fk));
 c*=uAmb+texture(uLight,gl_FragCoord.xy*uInv).rgb;
 c=mix(c,uHaze,smoothstep(.62,1.,vF)*.62);
 o=vec4(c,1.);}`);
/* ---------- 有材質的面：木棧橋、室內地板和牆 ---------- */
const surP=prog(`layout(location=0)in vec3 a;layout(location=1)in vec2 b;${ROLL}out vec2 vT;out vec3 vP;void main(){vT=b;vP=a;gl_Position=clip(roll(a.xy,a.z));}`,
`in vec2 vT;in vec3 vP;out vec4 o;uniform sampler2DArray uTile;uniform sampler2D uShadow,uLight,uNoise;uniform float uLayer,uShOn;uniform vec3 uTint,uAmb;uniform vec2 uInv;uniform vec4 uGrad;
void main(){vec3 c=texture(uTile,vec3(vT,uLayer)).rgb*uTint;c*=mix(uGrad.x,uGrad.y,clamp((vP.z-uGrad.z)/max(uGrad.w,.001),0.,1.));if(uShOn>0.)c*=1.-texture(uShadow,gl_FragCoord.xy*uInv).r*vec3(.38,.34,.24)*uShOn;c*=uAmb+texture(uLight,gl_FragCoord.xy*uInv).rgb;o=vec4(c,1.);}`);
/* ---------- 紙片 ---------- */
const SV=`layout(location=0)in vec2 q;layout(location=1)in vec4 i0;layout(location=2)in vec4 i1;layout(location=3)in vec4 i2;layout(location=4)in vec4 i3;layout(location=5)in vec4 i4;layout(location=6)in vec4 i5;layout(location=7)in vec4 i6;
${ROLL}uniform float uT;out vec3 vU;out vec4 vC;out vec4 vE;out float vF;
// i0 x,y,z,mode  i1 w,h,ax,ay  i2 uv  i3 layer,sway,phase,rot  i4 sx,sy,walk,legs  i5 tint,alpha  i6 flash,hue,lit,skew
vec2 shape(out vec2 s){vec2 t=q;s=vec2((t.x-i1.z)*i1.x,(t.y-i1.w)*i1.y);
 if(i4.z!=0.){float g=fract(i4.w),am=i4.w<1.?.075:floor(i4.w)*.01,side=t.x<.5?-1.:1.,l=1.-smoothstep(0.,g,t.y);float w=sin(i4.z);
  if(i4.z>0.){s.y+=l*max(0.,side*w)*i1.y*am;if(i4.w>=1.){float e=smoothstep(.3,.5,abs(t.x-.5))*smoothstep(.15,.42,t.y)*(1.-smoothstep(.55,.88,t.y))*max(0.,-side*w)*i1.y;s.y+=e*.085;s.x-=side*e*.05;}}else{float w2=sin(i4.z);s.x+=l*(t.x-.5)*w2*.0;}}
 s*=i4.xy;float h=max(s.y,0.);s.x+=i6.w*h;
 float w=sin(uT*1.35+i3.z)+.45*sin(uT*2.9+i3.z*1.7);s.x+=w*i3.y*h*h/max(i1.y,.1);
 float c=cos(i3.w),n=sin(i3.w);s=vec2(s.x*c-s.y*n,s.x*n+s.y*c);return t;}
`;
const sprP=prog(SV+`uniform vec2 uSnap;out vec2 vL;void main(){vec2 s;vec2 t=shape(s);vL=vec2((q.x-i1.z)*i1.x*(i2.x>i2.z?-1.:1.),(q.y-i1.w)*i1.y);
 if(i0.w==1.){vec3 p=roll(i0.xy+vec2(s.x,-s.y),i0.z);gl_Position=clip(p);vF=0.;}
 else if(i0.w==2.){gl_Position=vec4((i0.xy+s*vec2(1.,1.))*uSnap,0.,1.);vF=0.;}
 else{vec3 p=roll(i0.xy,0.);p.xy+=(s+vec2(0.,i0.z))*p.z;gl_Position=clip(p);vF=smoothstep(.985,.72,p.z);}
 vU=vec3(mix(i2.x,i2.z,t.x),mix(i2.w,i2.y,t.y),i3.x);vC=i5;vE=i6;}`,
`in vec3 vU;in vec4 vC;in vec4 vE;in float vF;in vec2 vL;out vec4 o;uniform sampler2DArray uSpr;uniform sampler2D uLight;uniform vec3 uAmb,uHaze;uniform vec2 uInv;uniform float uHz;
// 布的顏色寫成一個數字：色相 0–6、濃淡 ×8、深淺 ×64、花色 ×512（wear.js 的 dye() 是同一套，給衣櫥的小圖用）
const float SM[8]=float[8](1.,.12,.35,.6,.8,1.2,1.4,.05),VM[8]=float[8](1.,.35,.5,.65,.8,1.12,1.22,.42);
float pat(float n,vec2 p){float a=max(fwidth(p.x),fwidth(p.y))*.7;
 if(n<1.5)return smoothstep(.045-a,.045+a,abs(fract(p.y/.15)-.5)*.15);
 if(n<2.5){vec2 q=p/.17;q.x+=.5*mod(floor(q.y),2.);return 1.-smoothstep(.034-a,.034+a,length(fract(q)-.5)*.17);}
 if(n<3.5){vec2 t=abs(fract(p/.2)-.5)*.2;return .42*(smoothstep(.05-a,.05+a,t.x)+smoothstep(.05-a,.05+a,t.y));}
 if(n<4.5){vec2 q=p/.25;q.x+=.5*mod(floor(q.y),2.);vec2 c=(fract(q)-.5)*.25;float r=length(c),e=.066*(.74+.26*cos(5.*atan(c.x,c.y)));return r<.019?2.:1.-smoothstep(e-a,e+a,r);}
 vec2 c=(fract(p/.24)-.5)*.24,k=abs(c);float d=min(length(vec2(k.x-.047,c.y)),length(vec2(c.x,k.y-.047)))-.041;vec2 g=.12-k;float m=max(1.-smoothstep(-a,a,d),1.-smoothstep(.034-a,.034+a,g.x+g.y));return m*smoothstep(.012-a,.012+a,length(c));}
vec3 hue(vec3 c,float h,vec2 p){float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),d=mx-mn;if(d<.02)return c;float H=mx==c.r?mod((c.g-c.b)/d,6.):mx==c.g?(c.b-c.r)/d+2.:(c.r-c.g)/d+4.;float k=smoothstep(2.35,2.65,H)*(1.-smoothstep(3.55,3.85,H))*smoothstep(.05,.15,d/max(mx,.001));if(k<=0.)return c;
 float S=d/mx,Vv=mx;float pt=floor(h/512.);h-=pt*512.;float vi=floor(h/64.);h-=vi*64.;float si=floor(h/8.);h-=si*8.;S=min(1.,S*SM[int(si)]);Vv=min(1.,Vv*VM[int(vi)]);float h2=mod(H+h,6.);vec3 r=clamp(abs(mod(h2+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);vec3 o=Vv*mix(vec3(1.),r,S);if(pt>0.){float m=pat(pt,p),sh=clamp(mx/.8,0.,1.2);o=m>1.5?vec3(.99,.80,.34)*sh:mix(o,vec3(1.,.97,.90)*min(1.,sh*.98),m);}return mix(c,o,k);}
void main(){vec4 c=texture(uSpr,vU,-.35);if(c.a<.004)discard;
 if(vE.y!=0.)c.rgb=hue(c.rgb/max(c.a,.01),vE.y,vL)*c.a;
 vec3 L=mix(uAmb+texture(uLight,gl_FragCoord.xy*uInv).rgb,vec3(1.),vE.z);c.rgb*=vC.rgb*min(L,vec3(1.35));
 c.rgb=mix(c.rgb,vec3(1.)*c.a,vE.x);c.rgb=mix(c.rgb,uHaze*c.a,vF*uHz);o=c*vC.a;}`);
const shaP=prog(SV+`uniform vec2 uSun;void main(){vec2 s;vec2 t=shape(s);vec2 g=i0.xy+vec2(s.x,0.)+uSun*(max(s.y,0.)+i0.z)+vec2(0.,-min(s.y,0.)*.3);vec3 p=roll(g,0.);gl_Position=clip(p);vF=0.;vC=i5;vE=i6;vU=vec3(mix(i2.x,i2.z,t.x),mix(i2.w,i2.y,t.y),i3.x);}`,
`in vec3 vU;in vec4 vC;in vec4 vE;in float vF;out vec4 o;uniform sampler2DArray uSpr;void main(){float a=texture(uSpr,vU).a;o=vec4(smoothstep(.2,.8,a)*vC.a);}`);
const blobP=prog(`layout(location=0)in vec2 q;layout(location=1)in vec4 i0;layout(location=2)in vec4 i1;${ROLL}uniform float uMode;out vec2 v;out vec4 vC;
void main(){v=q*2.-1.;vec3 p=roll(i0.xy,0.);vec2 s=v*(uMode>.5?vec2(i0.w,i0.w*.86):vec2(i0.w,i1.w));p.xy+=(s+vec2(0.,i0.z))*p.z;gl_Position=clip(p);vC=i1;}`,
`in vec2 v;in vec4 vC;out vec4 o;uniform float uMode;void main(){float d=length(v);if(d>1.)discard;float a=1.-d;if(uMode>.5)o=vec4(vC.rgb*(a*a*(3.-2.*a)),1.);else o=vec4(smoothstep(0.,.55,a)*vC.x);}`);
const postP=prog(`out vec2 v;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`,
`in vec2 v;out vec4 o;uniform sampler2D uNoise;uniform vec2 uRes;uniform vec4 uFade;void main(){vec2 p=v*uRes/420.;float g=texture(uNoise,p).b*.6+texture(uNoise,p*2.7).b*.4;vec2 q=v-.5;float vg=smoothstep(.95,.35,length(q*vec2(.9,1.)));vec3 c=vec3(.955+.09*g)*mix(vec3(.93,.90,.88),vec3(1.),vg);c=mix(c,uFade.rgb,uFade.a);o=vec4(c,1.);}`);
/* ---------- 緩衝區 ---------- */
const NX=4,NY=8;let vb=[];for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const a=i/NX,b=(i+1)/NX,c=j/NY,d=(j+1)/NY;vb.push(a,c,b,c,a,d,a,d,b,c,b,d)}
const quadB=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,quadB);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vb),gl.STATIC_DRAW);const QN=NX*NY*6;
const one=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,one);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,0,1,1,0,1,1]),gl.STATIC_DRAW);
const FS=28,MAXI=2600;const instB=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,instB);gl.bufferData(gl.ARRAY_BUFFER,MAXI*FS*4,gl.DYNAMIC_DRAW);
const sprV=gl.createVertexArray();gl.bindVertexArray(sprV);gl.bindBuffer(gl.ARRAY_BUFFER,quadB);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
gl.bindBuffer(gl.ARRAY_BUFFER,instB);for(let i=0;i<7;i++){gl.enableVertexAttribArray(i+1);gl.vertexAttribPointer(i+1,4,gl.FLOAT,false,FS*4,i*16);gl.vertexAttribDivisor(i+1,1)}
const blobB=gl.createBuffer(),blobV=gl.createVertexArray();gl.bindVertexArray(blobV);gl.bindBuffer(gl.ARRAY_BUFFER,one);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,blobB);gl.bufferData(gl.ARRAY_BUFFER,512*32,gl.DYNAMIC_DRAW);
for(let i=0;i<2;i++){gl.enableVertexAttribArray(i+1);gl.vertexAttribPointer(i+1,4,gl.FLOAT,false,32,i*16);gl.vertexAttribDivisor(i+1,1)}
const gndB=gl.createBuffer(),gndV=gl.createVertexArray();gl.bindVertexArray(gndV);gl.bindBuffer(gl.ARRAY_BUFFER,gndB);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);const GR=84;
const surB=gl.createBuffer(),surV=gl.createVertexArray();gl.bindVertexArray(surV);gl.bindBuffer(gl.ARRAY_BUFFER,surB);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,20,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,2,gl.FLOAT,false,20,12);
const nullV=gl.createVertexArray();gl.bindVertexArray(null);
/* ---------- 貼圖 ---------- */
const tex={};
function tex2(name,w,h,data,opt={}){const t=tex[name]||(tex[name]=gl.createTexture());gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
  if(data instanceof Uint8Array)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,data);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,data);
  const r=opt.repeat?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,r);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,r);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  if(opt.mip){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)}else gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);return t}
function texArr(name,size,n,repeat){const t=tex[name]=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,Math.floor(Math.log2(size))+1,gl.RGBA8,size,size,n);
  const r=repeat?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_WRAP_S,r);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_WRAP_T,r);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x&&repeat)gl.texParameterf(gl.TEXTURE_2D_ARRAY,x.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))}
function layer(name,i,bmp,pre,y=0){gl.bindTexture(gl.TEXTURE_2D_ARRAY,tex[name]);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!!pre);gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,y,i,bmp.width,bmp.height,1,gl.RGBA,gl.UNSIGNED_BYTE,bmp);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false)}
function mips(name){gl.bindTexture(gl.TEXTURE_2D_ARRAY,tex[name]);gl.generateMipmap(gl.TEXTURE_2D_ARRAY)}
/* ---------- 離屏：影子、燈光 ---------- */
const fb={};function target(name,w,h,ifmt,fmt){let f=fb[name];if(!f)f=fb[name]={f:gl.createFramebuffer(),t:gl.createTexture()};if(f.w==w&&f.h==h)return f;f.w=w;f.h=h;gl.bindTexture(gl.TEXTURE_2D,f.t);gl.texImage2D(gl.TEXTURE_2D,0,ifmt,w,h,0,fmt,gl.UNSIGNED_BYTE,null);for(const p of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);for(const p of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR);gl.bindFramebuffer(gl.FRAMEBUFFER,f.f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,f.t,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);return f}
/* ---------- 投影 ---------- */
function roll(x,y,z=0){const R=V.R,s=(V.cy-y)/R,c=Math.cos(s),n=Math.sin(s),a=(R+z)*n,u=(R+z)*c-R,ct=V.ct,st=V.st,k=V.D/(V.D+a*ct-u*st);return[(x-V.cx)*k,(a*st+u*ct)*k,k]}
function project(x,y,z=0){const p=roll(x,y,0);return{x:V.W/2+p[0]*V.U,y:V.H*V.fy-(p[1]+z*p[2])*V.U,k:p[2]}}   // z 跟紙片一樣直直往上
function rise(s,R){const c=Math.cos(s/R),n=Math.sin(s/R),a=R*n,u=R*c-R,k=V.D/(V.D+a*V.ct-u*V.st);return[(a*V.st+u*V.ct)*k,k]}
function top(R){let b=-1e9,bs=0;for(let s=0;s<R*1.45;s+=R*.004){const v=rise(s,R)[0];if(v>b){b=v;bs=s}else break}return[b,bs]}
function unproject(px,py){const t=(V.H*V.fy-py)/V.U;let a=V.sb-2,b=V.sh;if(t>=rise(V.sh,V.R)[0])a=b=V.sh;for(let i=0;i<26&&a!=b;i++){const m=(a+b)/2;if(rise(m,V.R)[0]<t)a=m;else b=m}const k=rise(a,V.R)[1];return{x:V.cx+(px-V.W/2)/V.U/k,y:V.cy-a}}
function layout(){const W=V.W,Hh=V.H,port=W<Hh;
  if(V.ind){V.th=.72;V.fy=V.indFy||.62;V.U=V.indU||40;V.R=4000;V.D=60}
  else{V.th=port?.84:.78;V.D=44;V.fy=port?.60:.63;V.U=(port?Math.min(W/9.4,Hh/16.5):Math.min(Hh/11.8,W/15.5))*V.zoom}
  V.ct=Math.cos(V.th);V.st=Math.sin(V.th);
  if(!V.ind){const want=(V.fy-(port?.125:.115))*Hh/V.U;let a=8,b=400;for(let i=0;i<40;i++){const m=(a+b)/2;if(top(m)[0]<want)a=m;else b=m}V.R=a}
  const t=V.ind?[0,30]:top(V.R);V.sh=t[1];V.hz=V.ind?0:V.H*V.fy-t[0]*V.U;let s=0;while(rise(s,V.R)[0]>-(1-V.fy)*Hh/V.U-.6)s-=.25;V.sb=s;
  const g=new Float32Array(GR*2*6*2);let o=0;const hw=s=>W/2/V.U/rise(s,V.R)[1]*1.03+.2;for(let i=0;i<GR;i++){const f=t=>V.sb+(V.sh-V.sb)*t,s0=f(i/GR),s1=f((i+1)/GR),a=hw(s0),b=hw(s1);for(const v of[-a,s0,a,s0,-b,s1,-b,s1,a,s0,b,s1])g[o++]=v}
  gl.bindBuffer(gl.ARRAY_BUFFER,gndB);gl.bufferData(gl.ARRAY_BUFFER,g,gl.STATIC_DRAW);V.gn=GR*6}
function resize(){const r=cv.getBoundingClientRect(),W=Math.max(200,r.width),Hh=Math.max(200,r.height),dpr=Math.min(window.devicePixelRatio||1,2.25)*V.q;V.W=W;V.H=Hh;V.dpr=dpr;const w=Math.round(W*dpr),h=Math.round(Hh*dpr);if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h}layout()}
/* ---------- 每一格 ---------- */
const buf=new Float32Array(MAXI*FS);let items=[],flats=[],far=[],parts=[],lights=[],blobs=[],surf=[],over=[];
function spr(a,o){a.push(o);return o}
/* o:{f:frame,x,y,z,h(高度) | s(倍率),flip,ax,ay,sway,ph,rot,sx,sy,walk,legs,tint,a,flash,hue,lit,mode,by(排序)} */
function pack(o,i){const f=o.f,h=(o.h||f.H)*(o.s||1),w=h*f.w/f.h,b=i*FS;let ax=o.ax!=null?o.ax:f.ax,u0=f.u0,u1=f.u1;if(o.flip){u0=f.u1;u1=f.u0;ax=1-ax}
  buf[b]=o.x;buf[b+1]=o.y;buf[b+2]=o.z||0;buf[b+3]=o.mode||0;buf[b+4]=w;buf[b+5]=h;buf[b+6]=ax;buf[b+7]=o.ay!=null?o.ay:f.ay;buf[b+8]=u0;buf[b+9]=f.v0;buf[b+10]=u1;buf[b+11]=f.v1;
  buf[b+12]=f.l;buf[b+13]=o.sway||0;buf[b+14]=o.ph||0;buf[b+15]=o.rot||0;buf[b+16]=o.sx||1;buf[b+17]=o.sy||1;buf[b+18]=o.walk||0;buf[b+19]=o.legs||.2;const t=o.tint;buf[b+20]=t?t[0]:1;buf[b+21]=t?t[1]:1;buf[b+22]=t?t[2]:1;buf[b+23]=o.a==null?1:o.a;
  buf[b+24]=o.flash||0;buf[b+25]=o.hue||0;buf[b+26]=o.lit||0;buf[b+27]=o.skew||0}
function drawI(list,P,set){let n=Math.min(list.length,MAXI);if(!n)return;for(let i=0;i<n;i++)pack(list[i],i);gl.useProgram(P.p);view(P.u);gl.bindVertexArray(sprV);gl.bindBuffer(gl.ARRAY_BUFFER,instB);gl.bufferData(gl.ARRAY_BUFFER,MAXI*FS*4,gl.DYNAMIC_DRAW);gl.bufferSubData(gl.ARRAY_BUFFER,0,buf,0,n*FS);bindA(P.u.uSpr,0,'spr');set&&set(P.u);gl.drawArraysInstanced(gl.TRIANGLES,0,QN,n)}
function view(u){gl.uniform2f(u.uCam,V.cx,V.cy);gl.uniform4f(u.uProj,V.ct,V.st,V.D,V.R);gl.uniform4f(u.uView,2*V.U/V.W,2*V.U/V.H,1-2*V.fy,0);if(u.uT)gl.uniform1f(u.uT,V.t)}
function bind2(loc,unit,t){if(loc==null)return;gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(loc,unit)}
function bindA(loc,unit,n){if(loc==null)return;gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D_ARRAY,tex[n]);gl.uniform1i(loc,unit)}
function drawBlobs(L,mode){const n=Math.min(L.length,512);if(!n)return;const a=new Float32Array(n*8);L.slice(0,n).forEach((b,i)=>a.set(b,i*8));gl.useProgram(blobP.p);view(blobP.u);gl.uniform1f(blobP.u.uMode,mode);gl.bindVertexArray(blobV);gl.bindBuffer(gl.ARRAY_BUFFER,blobB);gl.bufferSubData(gl.ARRAY_BUFFER,0,a);gl.drawArraysInstanced(gl.TRIANGLES,0,6,n)}
function drawSurf(L,E){if(!L.length)return;gl.useProgram(surP.p);const u=surP.u;view(u);bindA(u.uTile,0,'tile');bind2(u.uShadow,1,fb.sh.t);bind2(u.uLight,2,fb.li.t);gl.uniform2f(u.uInv,1/cv.width,1/cv.height);gl.bindVertexArray(surV);gl.bindBuffer(gl.ARRAY_BUFFER,surB);
  for(const s of L){gl.uniform3fv(u.uAmb,E.amb);gl.uniform1f(u.uLayer,s.layer);gl.uniform1f(u.uShOn,s.sh?1:0);gl.uniform3fv(u.uTint,s.tint||[1,1,1]);gl.uniform4f(u.uGrad,...(s.grad||[1,1,0,1]));gl.bufferData(gl.ARRAY_BUFFER,s.v,gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,s.v.length/5)}}
/* 地上的長方形（沿 y 切細，才會跟著地面彎） */
function flatQuad(x0,y0,x1,y1,z,k=.17,rot){const v=[],n=Math.max(1,Math.ceil((y1-y0)/.6));const uv=(x,y)=>rot?[y*k,x*k]:[x*k,y*k];for(let i=0;i<n;i++){const a=y0+(y1-y0)*i/n,b=y0+(y1-y0)*(i+1)/n;for(const[x,y]of[[x0,a],[x1,a],[x0,b],[x0,b],[x1,a],[x1,b]])v.push(x,y,z,...uv(x,y))}return new Float32Array(v)}
function wallQuad(x0,x1,y,z0,z1,k=.17,rot){const v=[];for(const[x,z]of[[x0,z0],[x1,z0],[x0,z1],[x0,z1],[x1,z0],[x1,z1]])v.push(x,y,z,...(rot?[z*k,x*k]:[x*k,-z*k]));return new Float32Array(v)}
function sideQuad(x,y0,y1,z0,z1,k=.17){const v=[];for(const[y,z]of[[y0,z0],[y1,z0],[y0,z1],[y0,z1],[y1,z0],[y1,z1]])v.push(x,y,z,y*k,-z*k);return new Float32Array(v)}
function begin(){items=[];flats=[];far=[];parts=[];lights=[];blobs=[];surf=[];over=[]}
function end(E){
  const w=cv.width,h=cv.height;gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);
  // 影子
  const sw=Math.ceil(w/2),shh=Math.ceil(h/2),S=target('sh',sw,shh,gl.R8,gl.RED);gl.bindFramebuffer(gl.FRAMEBUFFER,S.f);gl.viewport(0,0,sw,shh);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.blendEquation(gl.MAX);gl.blendFunc(gl.ONE,gl.ONE);
  drawBlobs(blobs,0);
  if(E.sunK>.02){const L=[];for(const o of items)if(o.sh)L.push(o.shA!=null?Object.assign({},o,{a:o.shA*E.sunK}):Object.assign({},o,{a:(o.a==null?1:o.a)*E.sunK*(typeof o.sh=='number'?o.sh:1)}));drawI(L,shaP,u=>gl.uniform2f(u.uSun,E.sun[0],E.sun[1]))}
  gl.blendEquation(gl.FUNC_ADD);
  // 燈光
  const lw=Math.ceil(w/4),lh=Math.ceil(h/4),Lt=target('li',lw,lh,gl.RGBA8,gl.RGBA);gl.bindFramebuffer(gl.FRAMEBUFFER,Lt.f);gl.viewport(0,0,lw,lh);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);if(E.night>.02&&lights.length){gl.blendFunc(gl.ONE,gl.ONE);drawBlobs(lights.map(l=>[l.x,l.y,l.z||0,l.r,l.c[0]*E.night*l.k,l.c[1]*E.night*l.k,l.c[2]*E.night*l.k,0]),1)}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);
  gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  const light=u=>{bind2(u.uLight,2,fb.li.t);gl.uniform3fv(u.uAmb,E.amb);gl.uniform2f(u.uInv,1/w,1/h);if(u.uHaze)gl.uniform3fv(u.uHaze,E.haze);if(u.uHz)gl.uniform1f(u.uHz,V.ind?0:.5);if(u.uSnap)gl.uniform2f(u.uSnap,2*V.U/V.W,2*V.U/V.H)};
  if(V.ind){gl.clearColor(E.void[0],E.void[1],E.void[2],1);gl.clear(gl.COLOR_BUFFER_BIT)}
  else{
    gl.useProgram(skyP.p);let u=skyP.u;gl.bindVertexArray(nullV);gl.uniform3fv(u.uTop,E.top);gl.uniform3fv(u.uMid,E.mid);gl.uniform3fv(u.uLow,E.haze);gl.uniform1f(u.uHz,1-V.hz/V.H);gl.uniform1f(u.uStar,E.star);gl.uniform1f(u.uT,V.t);gl.uniform1f(u.uAsp,V.W/V.H);gl.uniform4fv(u.uSun,E.orb);gl.uniform3fv(u.uSunC,E.orbC);bind2(u.uNoise,1,tex.noise);gl.disable(gl.BLEND);gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.BLEND);
    drawI(far,sprP,light);
    gl.useProgram(gndP.p);u=gndP.u;view(u);gl.uniform1f(u.uSh,V.sh);gl.uniform1f(u.uPx,1/(V.U*V.dpr));bind2(u.uMapA,0,tex.mapA);bind2(u.uMapB,1,tex.mapB);bind2(u.uLight,2,fb.li.t);bind2(u.uShadow,3,fb.sh.t);bind2(u.uNoise,4,tex.noise);bindA(u.uTile,5,'tile');
    gl.uniform2f(u.uInv,1/w,1/h);gl.uniform3fv(u.uAmb,E.amb);gl.uniform3fv(u.uHaze,E.haze);for(const k of['uSea0','uSea1','uSea2','uFoam','uGrassA','uGrassB'])gl.uniform3fv(u[k],E[k]);gl.uniform1f(u.uWet,E.wet||0);gl.uniform1f(u.uGlow,E.glow||0);
    gl.bindVertexArray(gndV);gl.drawArrays(gl.TRIANGLES,0,V.gn)}
  drawSurf(surf,E);drawI(flats,sprP,light);
  items.sort((a,b)=>(a.by||a.y)-(b.by||b.y));for(let i=0;i<items.length;i+=MAXI)drawI(items.slice(i,i+MAXI),sprP,light);
  drawI(parts,sprP,light);drawI(over,sprP,light);
  gl.useProgram(postP.p);gl.bindVertexArray(nullV);bind2(postP.u.uNoise,1,tex.noise);gl.uniform2f(postP.u.uRes,V.W,V.H);gl.uniform4fv(postP.u.uFade,E.fade||[0,0,0,0]);gl.blendFunc(gl.DST_COLOR,gl.ZERO);gl.drawArrays(gl.TRIANGLES,0,3);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
}
return{gl,cv,V,MW,MH,tex2,texArr,layer,mips,tex,resize,layout,project,unproject,roll,begin,end,flatQuad,wallQuad,sideQuad,
  item:o=>(items.push(o),o),flat:o=>(o.mode=1,flats.push(o),o),far:o=>(far.push(o),o),part:o=>(parts.push(o),o),over:o=>(o.mode=2,over.push(o),o),light:o=>lights.push(o),blob:(x,y,w,h,a,z=0)=>blobs.push([x,y,z,w,a,0,0,h]),surf:o=>surf.push(o)};
};
GL=mkGL();
