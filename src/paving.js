// materiales de suelo en alta definicion: baldosas repetibles de 6 m (85 px por metro) con relieve y luz ya calculados.
// RGB = color iluminado; A = altura (sirve para romper bordes y meter arena en las juntas)
import * as THREE from 'three';
export const PAVE={cobble:0,flag:1,concrete:2,asphalt:3,gravel:4,dirt:5};
const N=512,M=6;
export function createPaving(R){
 const hsh=(x,y,s)=>{let h=(x*374761393+y*668265263+s*1442695041)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
 const sm=t=>t*t*(3-2*t),cl=v=>v<0?0:v>1?1:v,ss=(a,b,x)=>sm(cl((x-a)/(b-a)));
 // ruido periodico: p celdas por baldosa
 const vn=(u,v,p,s)=>{const x=u*p,y=v*p,i=Math.floor(x),j=Math.floor(y),f=sm(x-i),g=sm(y-j),a=((i%p)+p)%p,b=((j%p)+p)%p,c=(a+1)%p,d=(b+1)%p;return(hsh(a,b,s)*(1-f)+hsh(c,b,s)*f)*(1-g)+(hsh(a,d,s)*(1-f)+hsh(c,d,s)*f)*g};
 const fb=(u,v,p,s)=>vn(u,v,p,s)*.55+vn(u,v,p*2,s+1)*.3+vn(u,v,p*4,s+2)*.15;
 // voronoi periodico: distancia al centro, distancia al borde, celda
 const vor=(u,v,p,s,jit=.8)=>{const x=u*p,y=v*p,i=Math.floor(x),j=Math.floor(y);let a=9,b=9,id=0,cx=0,cy=0;for(let m=-1;m<=1;m++)for(let n=-1;n<=1;n++){const ci=i+m,cj=j+n,wi=((ci%p)+p)%p,wj=((cj%p)+p)%p,px=ci+.5+(hsh(wi,wj,s)-.5)*jit,py=cj+.5+(hsh(wi,wj,s+7)-.5)*jit,d=Math.hypot(x-px,y-py);if(d<a){b=a;a=d;id=wj*p+wi;cx=x-px;cy=y-py}else if(d<b)b=d}return[a,b-a,id,cx,cy]};
 // hiladas de adoquin con anchos distintos
 const ROWS=18,rows=[];for(let r=0;r<ROWS;r++){const w=[];let t=0;while(t<M-.2){const q=.3+hsh(r,w.length,3)*.24;w.push(q);t+=q}const k=M/t;let x=hsh(r,99,4)*.4;const L=[];for(const q of w){L.push([x,q*k]);x+=q*k}rows.push(L)}
 const GEN=[
  // adoquin
  (u,v)=>{const wx=(fb(u,v,24,11)-.5)*.055,wy=(fb(u,v,24,15)-.5)*.055,y=((v*M+wy)%M+M)%M,r=Math.floor(y/M*ROWS)%ROWS,L=rows[r],x0=L[0][0];let x=((u*M+wx-x0)%M+M)%M+x0,k=0;while(k<L.length-1&&x>=L[k+1][0])k++;
   const[sx,w]=L[k],rh=M/ROWS,qx=Math.abs(x-sx-w/2)-(w/2-.018),qy=Math.abs(y-(r+.5)*rh)-(rh/2-.016),rad=.085,ox=qx+rad,oy=qy+rad,d=Math.hypot(Math.max(ox,0),Math.max(oy,0))+Math.min(Math.max(ox,oy),0)-rad;
   const grain=fb(u,v,96,21),t=hsh(r,k,31),t2=hsh(r,k,32);
   if(d>0){const g=fb(u,v,64,25);return[.34+g*.13,.27+g*.11,.18+g*.08,.08+g*.1]}
   const dome=ss(0,.075,-d),tx=((x-sx)/w-.5)*(hsh(r,k,33)-.5)*.28,ty=((y/rh-r)-.5)*(t2-.5)*.22;let h=.34+dome*.46+tx+ty+(grain-.5)*.13+(fb(u,v,28,23)-.5)*.14;
   const base=.43+t*.2,warm=t2*.08-.02,m=(grain-.5)*.17+(fb(u,v,20,27)-.5)*.12-(vn(u,v,170,29)>.82?.09:0),wear=ss(.55,.85,h)*.05;
   return[base+warm+m+wear,base+warm*.45+m+wear-.012,base-warm*.35+m+wear-.045,h]},
  // losas irregulares de la plaza
  (u,v)=>{const wx=(fb(u,v,16,41)-.5)*.022,wy=(fb(u,v,16,43)-.5)*.022,[a,e,id,cx,cy]=vor(u+wx,v+wy,7,45,.62),g=fb(u,v,80,47),t=hsh(id,1,48),t2=hsh(id,2,48);
   if(e<.075){const q=fb(u,v,64,49);return[.35+q*.13,.29+q*.11,.2+q*.08,.1+q*.1]}
   const bev=ss(.075,.2,e);let h=.36+bev*.34+cx*(t-.5)*.22+cy*(t2-.5)*.22+(g-.5)*.09+(fb(u,v,24,51)-.5)*.13;
   const cr=Math.abs(fb(u,v,10,53)-.5);if(cr<.007&&hsh(id,3,54)>.55)h-=.16;const b=.54+t*.15,w=t2*.1-.03,m=(g-.5)*.13+(fb(u,v,14,55)-.5)*.14-(vn(u,v,150,57)>.84?.08:0)-(cr<.007?.06:0);
   return[b+w+m,b+w*.4+m-.025,b-w*.4+m-.09,h]},
  // hormigon
  (u,v)=>{const g=fb(u,v,128,61),big=fb(u,v,5,63),mid=fb(u,v,17,65);let h=.55+(g-.5)*.1+(mid-.5)*.07,c=.585+(g-.5)*.09+(big-.5)*.16+(mid-.5)*.08;
   if(vn(u,v,190,67)>.83){c-=.12;h-=.12}if(vn(u,v,150,69)>.86)c+=.09;
   const[,e]=vor(u+(fb(u,v,20,71)-.5)*.05,v+(fb(u,v,20,73)-.5)*.05,4,75,.9);if(e<.012&&fb(u,v,6,77)>.56){c-=.15;h-=.2}
   const st=ss(.62,.8,fb(u,v,7,79));c-=st*.07;return[c+.012,c,c-.045-st*.012,h]},
  // asfalto
  (u,v)=>{const[a,e,id]=vor(u,v,150,81,.9),g=fb(u,v,9,83),t=hsh(id,5,85),stone=a<.46&&t>.38;let c=.215+(g-.5)*.1+(fb(u,v,64,87)-.5)*.07;if(stone)c+=(t-.62)*.26;
   const[,e2]=vor(u+(fb(u,v,24,89)-.5)*.07,v+(fb(u,v,24,91)-.5)*.07,3,93,.9);let h=.45+(stone?.2*(1-a):0);if(e2<.011&&fb(u,v,5,95)>.5){c=.1;h=.2}return[c+.004,c,c+.008,h]},
  // grava
  (u,v)=>{const[a,e,id,cx,cy]=vor(u,v,54,101,.85),t=hsh(id,7,103),g=fb(u,v,96,105),r=.34+hsh(id,8,103)*.2;
   if(a>r+(g-.5)*.2){const[a2,,i2]=vor(u,v,130,107,.9),q=.34+g*.14+(a2<.4?hsh(i2,1,108)*.16-.05:0);return[q+.09,q+.02,q-.08,.1+(a2<.4?.12:0)]}
   const h=.3+Math.sqrt(cl(1-(a/(r+.14))**2))*.62+(g-.5)*.12,b=.4+t*.27+(g-.5)*.12,w=hsh(id,9,103)*.13-.035;return[b+w,b+w*.45-.012,b-w*.45-.05,h]},
  // tierra pisada
  (u,v)=>{const g=fb(u,v,110,111),big=fb(u,v,6,113),mid=fb(u,v,23,115);let h=.35+(g-.5)*.12+(mid-.5)*.18,r=.625+(g-.5)*.12+(big-.5)*.16,gg=.488+(g-.5)*.11+(big-.5)*.13,b=.32+(g-.5)*.08+(big-.5)*.08;
   const[a,,id]=vor(u,v,34,117,.9),t=hsh(id,3,118);if(t>.72&&a<.12+(t-.72)*.85){const q=.5+hsh(id,4,118)*.2,d=Math.sqrt(cl(1-(a/(.14+(t-.72)*.85))**2));r=q+.06;gg=q;b=q-.1;h=.4+d*.45}
   else if(vn(u,v,180,119)>.85){r-=.09;gg-=.08;b-=.06}
   const[,e]=vor(u+(fb(u,v,26,121)-.5)*.05,v+(fb(u,v,26,123)-.5)*.05,9,125,.9);if(e<.022&&big>.56){r-=.1;gg-=.09;b-=.065;h-=.14}const m=(mid-.5)*.1;return[r+m,gg+m,b+m*.7,h]}];
 const data=new Uint8Array(N*N*4*GEN.length),H=new Float32Array(N*N),C=new Float32Array(N*N*3);
 const avg=[];const RELIEF=[.075,.05,.018,.012,.055,.03];const L=[.55,.72,.42],ll=Math.hypot(...L);L.forEach((v,i)=>L[i]=v/ll);
 GEN.forEach((gen,l)=>{for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,q=gen((i+.5)/N,(j+.5)/N);C[k*3]=q[0];C[k*3+1]=q[1];C[k*3+2]=q[2];H[k]=cl(q[3])}
  const A=RELIEF[l]*N/M/2,at=(i,j)=>H[((j+N)%N)*N+((i+N)%N)],off=l*N*N*4;
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,h=H[k],dx=(at(i+1,j)-at(i-1,j))*A,dz=(at(i,j+1)-at(i,j-1))*A,nl=1/Math.hypot(dx,1,dz),dif=(-dx*L[0]+L[1]-dz*L[2])*nl/L[1];
   // sombra de las piezas altas sobre las juntas
   const sh=cl((Math.max(at(i+4,j+3)-.12,at(i+8,j+6)-.24)-h)*2.4),ao=cl((at(i+5,j)+at(i-5,j)+at(i,j+5)+at(i,j-5))/4-h);
   const s=(.3+.7*cl(dif*.92+.08)+Math.max(0,dif-1)*.25)*(1-sh*.3)*(1-ao*.45);
   data[off+k*4]=cl(C[k*3]*s)*255;data[off+k*4+1]=cl(C[k*3+1]*s)*255;data[off+k*4+2]=cl(C[k*3+2]*s*(s<.8?1.06:1))*255;data[off+k*4+3]=h*255}
  let r=0,g=0,b=0;for(let k=0;k<N*N;k+=16){r+=data[off+k*4];g+=data[off+k*4+1];b+=data[off+k*4+2]}const n=N*N/16*255;avg.push([r/n,g/n,b/n])});
 const t=new THREE.DataArrayTexture(data,N,N,GEN.length);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());t.needsUpdate=true;t.userData.avg=avg;return t}

// reparto por zonas: calles, plaza y bordillos del pueblo; explanada, carriles y grava de la base
export const PAVE_GLSL=`
uniform highp sampler2DArray tP;uniform float doors[36];
vec2 gx_,gy_;
vec4 pv(float l,vec2 q){return textureGrad(tP,vec3(q/6.,l),gx_/6.,gy_/6.);}
float aa_(float d){float f=length(gx_)+length(gy_)+.004;return 1.-smoothstep(-f*.6,f*.6,d);}
// pieza que se va rompiendo: desaparecen antes las juntas que las piedras
float brk_(float k,float h){return smoothstep(-.06,.06,h*.55+.45*k*1.8-.5+(k-.5)*.9);}
vec3 sandTone(vec2 p){return vec3(.80,.62,.39)*(.9+.18*n(p*.7))+(h(floor(p*17.))-.5)*.05;}
uniform highp sampler2DArray tN;uniform vec3 navg[5];uniform vec3 davg;
vec4 nv_(float l,vec2 q){return textureGrad(tN,vec3(q/6.,l),gx_/6.,gy_/6.);}
float brkN_(float k,float h,vec2 p){return smoothstep(-.05,.05,h*.2+k*1.6+(n(p*2.3)-.5)*.85+(n(p*.8)-.5)*.35-.86);}
// bordillo: s distancia a traves (0..w), a a lo largo, up lado alto
vec3 curb_(vec2 p,float s,float w,float a){float seg=a/1.15,id=floor(seg),f=abs(fract(seg)-.5)*1.15;vec4 t=pv(1.,p*1.7+id*2.3);
 vec3 c=mix(vec3(.69,.65,.56),t.rgb*1.12,.45)*(.9+.2*h(vec2(id,4.)));float e=min(s,w-s);c*=.78+.3*smoothstep(0.,.09,e);c*=1.-.42*aa_(abs(f-.575)-.014);return c;}
vec3 townGround(vec3 base,vec2 p,vec2 l){float R_=length(l),nz=fb(p*.11),k=1.-smoothstep(78.,97.,R_+(nz-.5)*22.);if(k<=0.)return base;
 vec2 a=abs(mod(l+18.,36.)-18.);float sd=min(a.x,a.y)-3.9,pr=R_-13.5;float along=a.x<a.y?l.y:l.x;
 // calzada y plaza tapan el patio entero: ahi no se calcula
 bool st_=(sd<0.&&pr>0.)||pr<=0.;vec4 D=vec4(0.);vec3 c=vec3(0.);
 if(!st_){D=pv(5.,p);c=D.rgb*(.9+.2*n(p*.23));
 // arena fina sobre la tierra y hierbajos junto al bordillo
 float dr=smoothstep(.55,.74,fb(p*.19+4.));c=mix(c,sandTone(p),dr*(1.-smoothstep(.45,.75,D.a))*.85);
 float weed=smoothstep(.62,.8,fb(p*.8+9.))*(1.-smoothstep(.5,1.7,min(sd,pr)));float bl=smoothstep(.45,.8,n(vec2(p.x*19.+n(p*5.)*4.,p.y*7.)));c=mix(c,mix(vec3(.30,.34,.13),vec3(.55,.55,.24),bl),weed*(.35+.65*bl));
 // matas secas en el centro de los patios
 float gr=smoothstep(.55,.7,fb(p*.115+21.))*smoothstep(1.,3.6,min(sd,pr));if(gr>0.){float b2=smoothstep(.45,.85,n(vec2(p.x*24.+n(p*1.7)*2.,p.y*9.)));vec3 gc=mix(vec3(.43,.39,.19),vec3(.68,.58,.30),b2);c=mix(c,gc,gr*(.2+.28*b2)*smoothstep(.35,.65,fb(p*1.6)));}
 c*=1.-.2*(1.-smoothstep(.34,.85,min(sd,max(pr,0.))))*step(0.,sd);
 // sendero de losas hasta cada puerta
 vec2 bi=floor(l/36.)+3.;if(min(bi.x,bi.y)>=0.&&max(bi.x,bi.y)<=5.){vec2 bl=mod(l,36.)-18.;float q=(bl.x>0.?1.:0.)+(bl.y>0.?2.:0.);
  if(mod(floor(doors[int(bi.x)*6+int(bi.y)]/exp2(q)),2.)>.5){float dx_=abs(bl.x-(sign(bl.x)*7.5+(bl.y<0.?1.08:-1.08))),ay=abs(bl.y);
   float pd=max(dx_-.78-(fb(p*1.4)-.5)*.3,max(10.2-ay,ay-14.));if(pd<.7){vec4 F=pv(1.,p*1.65);float km=1.-smoothstep(-.12,.3,pd);
    c*=1.-.22*(1.-smoothstep(0.,.55,max(pd,0.)))*step(max(10.2-ay,ay-14.),0.);c=mix(c,F.rgb*vec3(.98,.94,.87),brk_(km,F.a)*step(max(10.2-ay,ay-14.),0.));}}}
 // huertos entre casa y casa: tierra labrada en surcos, brotes y marco de tablas
 if(min(bi.x,bi.y)>=0.&&max(bi.x,bi.y)<=5.&&doors[int(bi.x)*6+int(bi.y)]>.5&&R_<80.){vec2 bl=mod(l,36.)-18.;vec2 gk=bi*7.+vec2(sign(bl.x)*3.,1.);
  if(h(gk)>.34){vec2 g_=vec2(abs(bl.x)-(7.1+h(gk+5.)),bl.y-(h(gk+9.)-.5)*1.4);vec2 q_=abs(g_)-vec2(2.7+h(gk+13.)*.8,2.1+h(gk+19.)*.5);float gd=max(q_.x,q_.y);
   if(gd<.55&&pr>1.){c*=1.-.24*(1.-smoothstep(.18,.55,gd))*step(.18,gd);
    if(gd<0.){float rw=abs(fract(g_.y*1.35)-.5)*2.;vec3 so=pv(5.,p*1.6+9.).rgb*vec3(.60,.48,.38)*(1.12-.55*smoothstep(.3,1.,rw));
     vec2 sp=vec2(g_.x*2.6,g_.y*1.35),sc_=floor(sp),sf=fract(sp)-.5;float kd=h(sc_+gk);float lf=length(sf*vec2(.9,1.))+(n(p*13.)-.5)*.42;float on=step(.22,kd);
     so*=1.-.35*(1.-smoothstep(.26,.5,length(sf-vec2(-.12,.1))))*on;vec3 pc=mix(vec3(.20,.34,.10),vec3(.50,.62,.22),n(p*17.+kd*9.))*(1.15-lf*.7)*(h(gk+31.)>.5?vec3(1.):vec3(1.12,.96,.8));so=mix(so,pc,(1.-smoothstep(.24,.34,lf))*on);c=so;}
    else if(gd<.18){c=nv_(4.,vec2(abs(q_.x)<abs(q_.y)&&q_.x>q_.y?p.x:p.y,gd*2.+.1)).rgb*.95;if(q_.x>q_.y)c=nv_(4.,vec2(gd*1.7+.1,p.y)).rgb*.95;else c=nv_(4.,vec2(gd*1.7+.1,p.x)).rgb*.95;}}}}
 }
 // calzada de adoquin
 if(sd<0.&&pr>0.){vec4 C=pv(0.,p);vec3 s=C.rgb*(.88+.24*n(p*.31))*(.96+.08*n(p*1.9));
  s*=1.-.2*smoothstep(-.8,-.05,sd);s*=1.-.1*(1.-smoothstep(.3,1.,abs(abs(min(a.x,a.y))-1.45)))*(.5+n(vec2(along*.4,3.)));
  float sa=smoothstep(.5,.72,fb(p*.23+2.)+smoothstep(-1.2,0.,sd)*.12);s=mix(s,sandTone(p),smoothstep(-.12,.12,sa*1.3+(n(p*8.)-.5)*.4+(n(p*29.)-.5)*.3-C.a-.12)*smoothstep(0.,.25,sa)*.93);
  s=mix(s,vec3(.34,.33,.15),smoothstep(.7,.84,fb(p*1.1+31.))*(1.-smoothstep(.16,.3,C.a))*.8);c=s;}
 // plaza: losas, anillo de adoquin alrededor del pozo y borde
 if(pr<=0.){vec4 F=pv(1.,p);vec3 s=F.rgb*(.9+.2*n(p*.27));
  if(R_<4.4){vec4 C=pv(0.,vec2(atan(l.y,l.x)*3.8197,R_));s=C.rgb*.96;}
  if(R_>4.25&&R_<4.75)s=curb_(p,R_-4.25,.5,atan(l.y,l.x)*4.5);
  float sa=smoothstep(.52,.74,fb(p*.21+13.));s=mix(s,sandTone(p),sa*(1.-smoothstep(.22,.46,F.a))*.9);s*=1.-.13*smoothstep(.55,.75,fb(p*.6))*(1.-smoothstep(4.6,8.,R_));
  if(pr>-.55&&sd>0.)s=curb_(p,pr+.55,.55,atan(l.y,l.x)*13.2);c=s;}
 else if(sd>=0.&&sd<.36&&R_<84.){vec3 cb=curb_(p,sd,.36,along);c=mix(c,cb,brk_(1.-smoothstep(66.,84.,R_+(nz-.5)*18.),.7));}
 float h_=st_?pv(pr<=0.?1.:0.,p).a:D.a;
 float bk_=brkN_(clamp(k+(fb(p*.35)-.5)*1.1*k*(1.-k),0.,1.),h_,p);if(bk_>=1.)return c;
 {vec4 d_=pv(5.,p*.9+3.);float fd=1.-smoothstep(80.,108.,length(l));base*=mix(vec3(1.),d_.rgb/davg*(.9+.2*fb(p*.6+8.)),.8*fd);}
 return mix(base,c,bk_);}
vec3 portSand(vec2 p){return mix(sandTone(p),vec3(.55,.50,.41),.55)*(.94+.12*n(p*9.));}
vec3 portGround(vec3 base,vec2 p,vec2 l,float cd){float nz=fb(p*.13+9.);
 float bx=max(abs(l.x)-74.,-52.-l.y);float k=1.-smoothstep(-1.,7.,bx+(nz-.5)*8.);if(k<=0.)return base;
 float pier=max(abs(l.x)-21.,-10.-l.y);vec3 s;float hh_;
 if(pier<0.){vec4 W_=nv_(4.,p);s=W_.rgb*(.9+.22*n(p*.14));hh_=W_.a;s*=1.-.3*smoothstep(.62,.8,fb(p*.45+3.));
  s=mix(s,portSand(p),smoothstep(.6,.76,fb(p*.2+17.))*(1.-smoothstep(.2,.6,W_.a))*.85);
  if(pier>-.5){float a_=abs(l.x)-21.>-10.-l.y?l.y:l.x;s=curb_(p,pier+.5,.5,a_)*vec3(.62,.46,.32);}
  float bolt=length(vec2(abs(abs(l.x)-20.6),abs(fract(l.y/3.)-.5)*3.));s=mix(s,vec3(.22,.17,.13),aa_(bolt-.07)*step(pier,0.));}
 else if(l.y<6.){ // explanada de losas
  vec2 sid=floor(l/4.5),f=l-sid*4.5;vec4 C_=pv(2.,p+vec2(h(sid+2.),h(sid+5.))*4.3);s=C_.rgb*(.84+.2*h(sid+8.))*vec3(.98,.97,.93);hh_=C_.a;
  float je=min(min(f.x,4.5-f.x),min(f.y,4.5-f.y));s*=1.-.5*aa_(je-.03);s*=1.+.14*aa_(abs(je-.068)-.02);
  s*=1.-.3*smoothstep(.58,.78,fb(p*.31+23.));s=mix(s,portSand(p),smoothstep(.55,.72,fb(p*.17+5.))*(1.-smoothstep(.35,.62,C_.a))*.88);}
 else{ // adoquinado grande de carga
  vec4 C_=pv(0.,p*.62);s=C_.rgb*vec3(.93,.95,.96)*(.88+.24*n(p*.27));hh_=C_.a;s*=1.-.26*smoothstep(.56,.76,fb(p*.4+31.));
  s=mix(s,portSand(p),smoothstep(-.12,.12,smoothstep(.52,.74,fb(p*.19+3.))*1.25+(n(p*8.)-.5)*.4-C_.a-.15)*.9);
  if(l.y<27.&&abs(l.x)>23.&&abs(l.x)<68.){float px_=abs(fract(l.x/8.4+.5)-.5)*8.4;float ln=min(max(px_-.08,max(8.-l.y,l.y-26.)),max(abs(l.y-26.)-.08,0.));s=mix(s,vec3(.93,.72,.15),aa_(ln)*(.3+.65*smoothstep(.32,.6,fb(p*1.5))));}}
 if(pier>=0.&&l.y>=6.&&l.y<6.45)s=curb_(p,l.y-6.,.45,l.x);
 // railes de las gruas y borde de piedra del muelle
 if(abs(l.x)<57.&&cd>11.&&cd<19.){float rl=abs(abs(cd-15.)-2.);if(rl<.32){s=mix(s,vec3(.20,.17,.15),aa_(rl-.28)*.8);s=mix(s,vec3(.56,.52,.47)*(.8+.4*n(p*6.)),aa_(rl-.085));s=mix(s,vec3(.25,.22,.2),aa_(abs(rl-.2)-.045)*step(.5,fract(l.x*1.4)));}}
 if(cd<8.3){s=curb_(p,cd-6.9,1.4,l.x)*(.9+.12*n(p*2.));s*=1.-.35*(1.-smoothstep(6.9,7.35,cd));hh_=.8;
  if(cd>7.95)s=mix(s,vec3(.9,.68,.14),step(.5,fract(l.x*.55))*.85*smoothstep(.3,.6,fb(p*1.7)));}
 float k2=brkN_(clamp(k,0.,1.),hh_,p)*smoothstep(6.3,6.9,cd+(1.-k)*2.);return mix(base,s,k2);}
vec3 baseGround(vec3 base,vec2 p,vec2 l){float nz=fb(p*.13+5.);float sdP=max(abs(l.x)-77.6,abs(l.y)-58.6);
 float rh=abs(l.y-8.)-6.2,rv=abs(l.x)-4.4;float extH=max(abs(l.x)-97.,0.),extV=max(abs(l.y)-76.,0.);
 float road=min(rh+extH*2.,rv+extV*2.);bool onR=road<0.;
 if(sdP>5.5&&road>.5)return base;
 vec3 c=base;
 if(!(onR&&max(extH,extV)<=0.)){ // bajo el carril no se ve nada de esto
 if(sdP>0.){vec4 G_=pv(4.,p);float k=1.-smoothstep(.4,4.6,sdP+(nz-.5)*4.5);c=mix(base,G_.rgb*(.92+.16*n(p*.3)),brk_(k,G_.a));}
 else if(sdP>-3.3){vec4 G_=pv(4.,p);c=G_.rgb*(.9+.2*n(p*.3));c=mix(c,sandTone(p),smoothstep(.54,.76,fb(p*.27))*(1.-smoothstep(.3,.65,G_.a)));
  float weed=smoothstep(.66,.8,fb(p*.9+3.))*smoothstep(-1.5,-.2,sdP);float bl=smoothstep(.45,.8,n(vec2(p.x*19.+n(p*5.)*4.,p.y*7.)));c=mix(c,mix(vec3(.30,.34,.13),vec3(.58,.54,.25),bl),weed*(.3+.7*bl));
  if(sdP<-2.95){float a_=abs(l.x)-77.6>abs(l.y)-58.6?l.y:l.x;c=curb_(p,sdP+3.3,.35,a_);}}
 else{ // losas de 6 m con juntas, manchas y desgaste
  vec2 sid=floor(l/6.),f=l-sid*6.;vec4 K_=pv(2.,p+vec2(h(sid),h(sid+7.))*5.7);vec3 s=K_.rgb*(.91+.17*h(sid+3.))*(.93+.14*n(p*.09));
  float je=min(min(f.x,6.-f.x),min(f.y,6.-f.y));s*=1.-.5*aa_(je-.028);s*=1.+.16*aa_(abs(je-.065)-.02);s*=1.-.14*(1.-smoothstep(.03,.55,je))*smoothstep(.4,.7,fb(p*.5+8.));
  s=mix(s,sandTone(p),aa_(je-.05)*smoothstep(.5,.66,fb(p*.2))*.85);
  // manchas de aceite
  vec2 oc=floor(l/9.);vec2 od=l-(oc+vec2(.25)+.5*vec2(h(oc+11.),h(oc+17.)))*9.;float or_=.5+1.5*h(oc+23.);float oil=step(.66,h(oc+29.))*(1.-smoothstep(.45,1.,length(od)/or_+(fb(p*1.7)-.5)*1.1));s=mix(s,s*vec3(.38,.36,.35),oil*.85);
  // arena que entra desde los bordes
  float drift=smoothstep(.56,.72,fb(p*.14+19.)+smoothstep(-14.,-3.3,sdP)*.14);s=mix(s,sandTone(p),drift*(1.-smoothstep(.35,.62,K_.a+(fb(p*2.3)-.5)*.5))*.9);
  // plazas de aparcamiento delante de los barracones
  if(l.x>-60.&&l.x<-8.&&l.y>21.&&l.y<28.5){float px_=abs(fract((l.x+60.)/4.-.5)-.5)*4.;float ln=min(max(px_-.07,max(21.3-l.y,l.y-28.)),max(abs(l.y-28.)-.07,0.));float wr=smoothstep(.34,.6,fb(p*1.6));s=mix(s,vec3(.88,.86,.78),aa_(ln)*(.25+.65*wr));}
  // helipuerto
  vec2 hl=l-vec2(31.,-15.);float hr=length(hl);if(hr<8.6){s*=1.-.16*aa_(hr-8.3);float wr=.3+.65*smoothstep(.32,.58,fb(p*1.4+2.));s=mix(s,vec3(.93,.72,.13),aa_(abs(hr-7.6)-.28)*wr);float H_=min(max(abs(abs(hl.x)-1.9)-.45,abs(hl.y)-3.4),max(abs(hl.x)-1.9,abs(hl.y)-.42));s=mix(s,vec3(.92,.91,.85),aa_(H_)*wr);}
  // franja de peligro ante los hangares
  vec2 hz=vec2(abs(l.x+39.)-15.,abs(l.y+23.6)-.5);if(max(hz.x,hz.y)<0.){float st=step(.5,fract((l.x+l.y)*.9));vec3 pc=mix(vec3(.12,.11,.10),vec3(.92,.70,.12),st);s=mix(s,pc,.35+.6*smoothstep(.3,.6,fb(p*1.8+6.)));}
  c=s;}
 }
 // carriles de asfalto con arcen, lineas y rodadas
 if(onR){vec4 S_=pv(3.,p);vec3 s=S_.rgb*(.9+.22*n(p*.12))*1.08;bool hz=rh+extH*2.<0.;float x_=hz?l.x:l.y,y_=hz?l.y-8.:l.x,half_=hz?6.2:4.4;
  float cross_=(rh<0.&&rv<0.)?1.:0.;float lane=half_*.5;
  float tr=1.-smoothstep(.18,.62,abs(abs(abs(y_)-lane)-.95)+(fb(p*.8)-.5)*.35);s*=1.-.2*tr;
  float wr=.2+.75*smoothstep(.3,.58,fb(p*1.5+14.)+(S_.a-.5)*.35);
  s=mix(s,vec3(.92,.71,.15),aa_(abs(y_)-.13)*step(fract(x_/4.6),.58)*wr*(1.-cross_));
  s=mix(s,vec3(.87,.86,.80),aa_(abs(abs(y_)-(half_-.75))-.09)*wr*(1.-cross_));
  // parches de alquitran, grietas selladas, baches con grava y tapas de registro
  {vec2 g2=vec2(floor(x_/11.),hz?0.:1.);vec2 d_=vec2(x_-(g2.x+.5+(h(g2+3.)-.5)*.5)*11.,y_-(h(g2+9.)-.5)*half_*1.2);float pk=h(g2+17.);
   if(pk<.42){vec2 hf=vec2(1.+2.2*h(g2+21.),.7+1.1*h(g2+27.));vec2 q2=abs(d_)-hf+(n(p*3.)-.5)*.22;float dd=max(q2.x,q2.y);s=mix(s,pv(3.,p*1.35+7.).rgb*.72,aa_(dd));s*=1.-.4*aa_(abs(dd)-.035);}
   else if(pk<.62){float dd=length(d_*vec2(1.,1.4))-.55-(fb(p*2.4)-.5)*.8;vec4 g_=pv(4.,p*1.4);s*=1.-.35*(1.-smoothstep(0.,.22,dd))*step(0.,dd);s=mix(s,mix(vec3(.30,.24,.17),g_.rgb*.75,smoothstep(.3,.6,g_.a))*(.7+.3*smoothstep(-.35,0.,dd)),aa_(dd));}
   else if(pk>.84){float dd=length(d_)-.46;vec2 gr_=abs(fract(d_*5.5)-.5);vec3 mt=vec3(.27,.22,.18)*(.85+.3*n(p*9.))*(1.-.35*step(.34,max(gr_.x,gr_.y)));s=mix(s,mt,aa_(dd));s=mix(s,vec3(.5,.45,.37),aa_(abs(dd)-.05));s*=1.-.35*aa_(abs(dd-.09)-.03);}
   float cx_=y_+sin(x_*.23+g2.y*3.)*half_*.5+(fb(p*1.1)-.5)*1.3;s=mix(s,vec3(.07,.065,.06),aa_(abs(cx_)-.035)*smoothstep(.5,.62,fb(p*.13+41.))*.8);}
  if(cross_<.5&&road>-.34){vec3 cb=curb_(p,road+.34,.34,x_);s=cb*.97;}
  // arena que el viento arrastra en lenguas y se queda contra el bordillo
  vec2 wd=vec2(dot(p,vec2(.89,.45)),dot(p,vec2(-.45,.89)));float tng=fb(vec2(wd.x*.17+fb(p*.3)*.8,wd.y*.85));float edge_=smoothstep(-1.9,-.3,road)*(1.-cross_);
  float sa=smoothstep(.5,.86,tng+edge_*(.2+.14*fb(p*.7))-.04);float gn=n(p*21.)*.6+n(p*47.)*.4;float cov=smoothstep(-.18,.2,sa*1.15-.3-(gn-.5)*.75-(S_.a-.5)*.5)*smoothstep(0.,.3,sa);
  s=mix(s,mix(sandTone(p),vec3(.50,.45,.37),.38)*(.84+.2*smoothstep(.4,.9,sa)),cov*(.42+.45*sa));
  float k=1.-smoothstep(0.,1.,max(extH,extV)/19.+(nz-.5)*.8);c=mix(c,s,brk_(k,S_.a));}
 return c;}
`;
