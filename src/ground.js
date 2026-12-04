// suelo: sombreador con las partes fijas horneadas en cache (coste constante aunque el detalle sea alto)
import * as THREE from 'three';
import {G,FLAT,DOORS} from './geo.js';
import {createPaving,PAVE_GLSL} from './paving.js';
import {createNatGround,NAT_GLSL} from './natground.js';
const NZ=`float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
uniform vec2 uc;uniform float uR;uniform vec4 uph;
float coast(vec2 p){vec2 q=p-uc;float a=atan(q.y,q.x);return uR*(1.+.075*sin(3.*a+uph.z)+.05*sin(5.*a+uph.w))+9.*sin(a*20.+uph.x)+4.*sin(a*55.+uph.y)+1.2*sin(a*139.)-length(q);}
vec2 warp(vec2 p){return p+vec2(42.*sin(p.y*.021+1.3)+17.*sin(p.y*.063+p.x*.017),42.*sin(p.x*.019+.4)+17.*sin(p.x*.057-p.y*.023));}
float dune(vec2 p){float r=sin((p.x*.55+p.y)*.11+fb(p*.025)*5.);return fb(p*.035)*3.2+pow(1.-abs(r),3.)*.75+fb(p*.35)*.12;}
`;
export function createGround(R,scene,camera){
const NG=createNatGround(R),PV_=createPaving(R);
const U={t:{value:0},cam:{value:camera.position},tA:{value:null},tB:{value:null},tC:{value:null},bo:{value:new THREE.Vector2()},uc:{value:new THREE.Vector2()},uR:{value:660},uph:{value:new THREE.Vector4()},
 uf:{value:[new THREE.Vector2(),new THREE.Vector2(),new THREE.Vector2()]},tP:{value:PV_},tN:{value:NG.tex},navg:{value:NG.avg},davg:{value:new THREE.Vector3(...PV_.userData.avg[5])},tD:{value:null},doors:{value:DOORS},tint:{value:new THREE.Color(1,1,1)},dg:{value:0},night:{value:0},lamp:{value:new THREE.Vector4()},hero:{value:new THREE.Vector2()},haze:{value:new THREE.Color(.80,.74,.62)}};
const ground=new THREE.Mesh(new THREE.PlaneGeometry(420,420).rotateX(-Math.PI/2),new THREE.ShaderMaterial({uniforms:U,
vertexShader:`varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
fragmentShader:`precision highp float;varying vec3 w;uniform float t;uniform vec3 cam;uniform vec2 uf[3];uniform sampler2D tD;uniform float dg;
${NZ}uniform sampler2D tA,tB,tC;uniform vec2 bo,hero;uniform vec3 tint,haze;uniform float night;uniform vec4 lamp;
${PAVE_GLSL}${NAT_GLSL}float waves(vec2 p){return n(p*.55+vec2(t*.5,t*.35))*.6+n(p*1.4-vec2(t*.7,-t*.2))*.3+n(p*.16+t*.15)*1.4;}
void main(){vec2 p=w.xz;vec3 L=normalize(vec3(.55,.72,.42));gx_=dFdx(p);gy_=dFdy(p);
 vec2 cu=(p-bo)/192.;vec4 A=texture2D(tA,cu),B=texture2D(tB,cu),K=texture2D(tC,cu);float cd=coast(p);vec2 q_=p-uc;float arc=atan(q_.y,q_.x)*uR;
 float d=cd+(A.g-.5)*2.2;          // >0 arena
 float swash=sin(t*.8+arc*.07)*1.1+sin(t*.53+arc*.19)*.4; float ds=d-swash;
 vec3 sand=vec3(0.),sea=vec3(0.);float foam=0.,dep=max(-ds,0.);
 if(ds>-1.3){
 // tierra: color y relieve ya horneados por region
 sand=K.rgb*(.96+.08*A.b);sand+=(h(floor(p*14.))-.5)*.045;
 if(dg<.5){float pool_=smoothstep(.2,.3,K.a)*(1.-smoothstep(.55,.65,K.a));vec2 tl=p-uf[0].xy,bl_=p-uf[1].xy,pl_=p-uf[2].xy;
  bool port_=abs(pl_.x)<86.&&pl_.y>-64.&&pl_.y<140.;
  // donde el pavimento tapa del todo, no se calcula la arena y la tierra de debajo (no llegan a verse)
  bool full_=port_?(cd>7.&&max(abs(pl_.x)-74.,-52.-pl_.y)<-5.):(cd>28.&&(dot(tl,tl)<12100.?dot(tl,tl)<4356.:(max(abs(bl_.x),abs(bl_.y))<100.&&max(abs(bl_.x)-77.6,abs(bl_.y)-58.6)<=0.)));
  if(!full_)sand=natGround(sand,p,texture2D(tD,cu),pool_);
  if(port_){if(cd>5.5)sand=portGround(sand,p,pl_,cd);}
  else if(cd>14.){float in_=smoothstep(16.,25.,cd+(fb(p*.2)-.5)*5.);
  if(dot(tl,tl)<12100.)sand=mix(sand,townGround(sand,p,tl),in_);else if(max(abs(bl_.x),abs(bl_.y))<100.)sand=mix(sand,baseGround(sand,p,bl_),in_);}}
 float wet=1.-smoothstep(.2,4.2,d);sand=mix(sand,sand*vec3(.79,.69,.57),wet*.8);
 float pool=smoothstep(.2,.3,K.a)*(1.-smoothstep(.55,.65,K.a));
 if(pool>0.){float g_=smoothstep(.72,.86,n(p*3.1+vec2(t*.5,-t*.3)))*smoothstep(.5,.7,n(p*1.7-t*.4));sand+=vec3(.35,.5,.4)*g_*pool+vec3(.03,.05,.04)*sin(n(p*.9+t*.35)*9.)*pool;}
 }
 if(ds<.25){
 // mar
 sea=mix(vec3(.74,.64,.41),vec3(.55,.80,.60),smoothstep(0.,5.,dep));
 sea=mix(sea,vec3(.36,.68,.57),smoothstep(4.,15.,dep));
 sea=mix(sea,vec3(.15,.39,.43),smoothstep(13.,30.,dep+B.r*9.));
 sea=mix(sea,vec3(.09,.25,.33),smoothstep(28.,52.,dep));
 sea*=1.-smoothstep(.55,.8,B.g)*.14*smoothstep(15.,35.,dep);
 float w0=waves(p);vec3 WN=normalize(vec3(w0-waves(p+vec2(.25,0)),.75,w0-waves(p+vec2(0,.25))));
 sea*=.9+.18*dot(WN,L);
 vec3 V=normalize(cam-w);
 float gl=0.;if(dep>5.)gl=smoothstep(.76,.84,n(p*4.6+vec2(t*1.3,t)))*smoothstep(.62,.72,n(p*3.4-vec2(t,t*1.7)));if(gl>0.)gl*=smoothstep(.45,.75,fb(p*.07+t*.03));
 sea+=gl*smoothstep(5.,17.,dep)*.75+pow(max(dot(reflect(-L,WN),V),0.),60.)*.35;
 // fondo a traves del agua somera: rizos de arena, manchas de roca y la red de luz que baila encima
 if(dep<16.){float sh_=1.-smoothstep(1.,6.5,dep);vec2 wb=p+WN.xz*1.7;
  if(sh_>0.){float rp=sin(dot(wb,vec2(.55,1.9))+n(wb*.45)*6.);sea*=1.+rp*.045*sh_*smoothstep(0.,1.2,dep);}
  float rk=smoothstep(.6,.72,fb(wb*.21+31.)+(fb(wb*1.15)-.5)*.2)*smoothstep(1.2,3.2,dep)*(1.-smoothstep(7.,15.,dep));sea=mix(sea,sea*vec3(.55,.68,.62),rk*(.5+.5*n(wb*1.7)));
  float cf=smoothstep(.15,.9,dep)*(1.-smoothstep(2.5,9.,dep));if(cf>0.){vec2 q=wb*.62;float w1=n(q+vec2(t*.31,t*.17))-n(q*1.37-vec2(t*.23,-t*.29)+7.);float w2=n(q*1.9+vec2(-t*.27,t*.33)+19.)-n(q*2.3+vec2(t*.37,t*.11)+3.);
   float ca=pow(1.-smoothstep(0.,.13,abs(w1)),2.)+.6*pow(1.-smoothstep(0.,.11,abs(w2)),2.);sea+=vec3(.085,.12,.085)*ca*cf*(.55+.65*n(wb*.23+t*.05));}}
 // reflejo del cielo segun el angulo
 float fr=pow(1.-clamp(dot(WN,V),0.,1.),3.);sea=mix(sea,vec3(.46,.69,.82),clamp(fr*.62,0.,.24)*smoothstep(1.,9.,dep));
 }
 if(ds<=.4&&dep<18.){
 // espuma
 float edge=1.-smoothstep(.05,.55,abs(ds+.15));if(edge>0.)edge*=smoothstep(.32,.62,fb(p*.45+t*.1));
 float band=exp(-pow((dep-2.2-sin(arc*.11-t*.4))*.55,2.))*smoothstep(.45,.68,B.b);
 float band2=exp(-pow((dep-7.-2.*sin(arc*.06+t*.3))*.8,2.))*smoothstep(.55,.72,B.a);
 float bs=band+band2*.6,lf=0.;if(bs>.002){float lace=fb(p*vec2(.9,1.5)+vec2(t*.25,-t*.4));lace=1.-smoothstep(0.,.075,abs(lace-.5));lf=bs*(lace+.25*smoothstep(.55,.75,fb(p*2.2+t*.3)));}
 foam=clamp(edge+lf,0.,1.);
 }
 // arena mojada: espejo del cielo donde acaba de retirarse el agua y cerco de espuma que deja
 if(ds>-1.3&&ds<3.2&&d>-.5){float sheen=(1.-smoothstep(.1,2.6,ds))*smoothstep(.3,.66,n(p*.55+3.)+n(p*1.9)*.2);sand=mix(sand,vec3(.70,.76,.76),sheen*.26);
  float lace=abs(ds-1.25-(n(p*.8)-.5)*1.5)+(n(p*6.)-.5)*.3;foam=max(foam,(1.-smoothstep(.04,.2,lace))*.42*smoothstep(.4,.62,fb(p*.7+9.))*smoothstep(-.2,.6,d));}
 if(foam>0.)foam=clamp(foam*(.72+.58*smoothstep(.32,.68,n(p*5.3+vec2(t*.7,t*.45))*.65+n(p*11.-vec2(t*.5,t*.8))*.35)),0.,1.);
 vec3 col=mix(sand,sea,smoothstep(.25,-1.3,ds));
 col=mix(col,vec3(.97,.97,.92),foam*.92);
 col*=tint;
 float lava=smoothstep(.62,.95,K.a)*step(0.,d);if(lava>0.){float pl=.75+.25*sin(t*1.7+n(p*.4)*9.);col=mix(col,vec3(1.,.38,.05)*pl+vec3(.25,.12,0.)*n(p*2.+t*.6),lava);}
 if(night>.01){vec2 hd=p-hero;float lg=exp(-dot(hd,hd)*.012);col+=vec3(.20,.17,.11)*lg*night;
  if(lamp.w>.5){vec2 l_=p-lamp.xy;vec2 f_=vec2(cos(lamp.z),-sin(lamp.z));float al=dot(l_,f_),pe=abs(l_.x*f_.y-l_.y*f_.x);float cone=smoothstep(1.5,4.,al)*(1.-smoothstep(10.,22.,al))*(1.-smoothstep(.5+al*.22,1.4+al*.34,pe));col+=col*vec3(2.1,1.8,1.2)*cone*night+vec3(.07,.06,.035)*cone*night;}}
 float dist=length(w-cam);col=mix(col,haze,.07+smoothstep(80.,200.,dist)*.2);
 gl_FragColor=vec4(col,1.);}`}));
scene.add(ground);
// color de cada region (incluye relieve): se calcula una vez por zona y se guarda en textura
const colorMat=new THREE.ShaderMaterial({uniforms:{o:{value:new THREE.Vector2()},tA:{value:null},uc:U.uc,uR:U.uR,uph:U.uph,sites:{value:Array.from({length:7},()=>new THREE.Vector2())},ra:{value:Array.from({length:10},()=>new THREE.Vector4())}},depthTest:false,depthWrite:false,
vertexShader:`uniform vec2 o;varying vec2 p;varying vec2 u;void main(){u=position.xy*.5+.5;p=o+u*192.;gl_Position=vec4(position.xy,0.,1.);}`,
fragmentShader:`precision highp float;varying vec2 p,u;uniform sampler2D tA;uniform vec2 sites[7];uniform vec4 ra[10];
${NZ}
float seg(vec2 q,vec4 s){vec2 e=s.zw-s.xy;float t=clamp(dot(q-s.xy,e)/max(dot(e,e),1.),0.,1.);return length(q-s.xy-e*t);}
void main(){vec4 A=texture2D(tA,u);float lit=A.r,rip=A.a*2.-1.,mask=0.;
 vec2 q=warp(p);vec2 q2=q+(vec2(fb(p*.06),fb(p*.06+7.))-.5)*16.;
 float d[7];float m=1e9;for(int i=0;i<7;i++){d[i]=length(q2-sites[i])*(i==6?1.32:1.);m=min(m,d[i]);}
 float w[7];float s=0.;for(int i=0;i<7;i++){w[i]=exp(-(d[i]-m)/5.);s+=w[i];}for(int i=0;i<7;i++)w[i]/=s;
 #ifdef WEIGHTS
 {float cs_=coast(p)+(fb(p*.13)-.5)*9.;float bch=(1.-smoothstep(17.,27.,cs_))*(1.-w[5]);float rd_=1e9;for(int i=0;i<10;i++)rd_=min(rd_,seg(q,ra[i]));
  float ro=(1.-smoothstep(3.6,5.6,rd_+(fb(p*.9)-.5)*2.6))*(1.-bch*.8)*(1.-w[4]*step(length(q-sites[4]),80.));
  vec3 W_=vec3(w[1],w[3],w[6])*(1.-bch)*(1.-ro);gl_FragColor=vec4(W_,ro*(1.-w[6]*.8));return;}
 #endif
 float f1=fb(p*.13),f2=fb(p*.9),f3=fb(p*.045+11.),g1=h(floor(p*9.)),g2=n(p*3.3);
 vec3 sand=vec3(.885,.715,.47)*(.64+.50*lit)+rip*.008;
 float flat_=.64+.50*mix(.74,lit,.45);
 vec3 col=sand*w[0];
 if(w[1]>.002){ // selva: hierba, hojarasca y tierra
  vec3 c=mix(vec3(.23,.35,.11),vec3(.42,.50,.17),smoothstep(.35,.68,f1));
  c=mix(c,vec3(.16,.27,.09),smoothstep(.55,.75,f2)*.8);
  float blade=smoothstep(.62,.9,n(vec2(p.x*11.+n(p*2.)*3.,p.y*3.4)));c+=vec3(.10,.13,.02)*blade;
  float leaf=step(.965,h(floor(p*5.+n(p*3.)*1.5)));c=mix(c,mix(vec3(.55,.38,.12),vec3(.36,.24,.10),g1),leaf);
  c=mix(c,vec3(.47,.33,.19)*(.85+.3*f2),smoothstep(.60,.72,f3));
  col+=c*flat_*w[1];}
 if(w[2]>.002){ // pueblo: tierra y matas (las calles se dibujan en alta definicion)
  vec3 c=vec3(.66,.52,.34)*(.88+.24*f1)+(g1-.5)*.05;c=mix(c,vec3(.45,.46,.22),smoothstep(.64,.75,f3));
  col+=c*flat_*w[2];}
 if(w[3]>.002){ // pantano: barro, musgo y charcas
  vec3 c=mix(vec3(.27,.23,.13),vec3(.38,.33,.19),f1);c=mix(c,vec3(.27,.36,.13),smoothstep(.47,.62,f2));c+=(g1-.5)*.05;
  float pf=fb(p*.075+21.)+fb(p*.3)*.12;float pool=smoothstep(.565,.60,pf);
  c=mix(c,vec3(.17,.13,.08),smoothstep(.52,.565,pf));
  c=mix(c,mix(vec3(.17,.27,.18),vec3(.09,.17,.14),smoothstep(.6,.72,pf)),pool);
  c=mix(c,vec3(.27,.38,.15),pool*step(.95,h(floor(p*2.6+n(p*4.))))*step(pf,.64));
  mask=max(mask,.42*pool*step(.6,w[3]));
  col+=c*flat_*w[3];}
 if(w[4]>.002){ // base militar: tierra seca (la explanada se dibuja en alta definicion)
  vec3 c=vec3(.66,.55,.37)*(.9+.2*f1)+(g1-.5)*.06;c=mix(c,vec3(.50,.48,.30),smoothstep(.64,.76,f3));
  col+=c*flat_*w[4];}
 if(w[5]>.002){ // puerto: tierra gris (el muelle se dibuja en alta definicion)
  vec3 c=vec3(.60,.53,.42)*(.88+.22*f1)+(g1-.5)*.05;c=mix(c,vec3(.45,.40,.30),smoothstep(.62,.76,f3)*.5);
  col+=c*flat_*w[5];}
 if(w[6]>.002){ // volcan: basalto, ceniza y grietas de lava
  vec3 c=mix(vec3(.17,.14,.14),vec3(.30,.26,.24),smoothstep(.35,.7,f1));c=mix(c,vec3(.42,.38,.35),smoothstep(.58,.74,f3));c+=(g1-.5)*.06;
  float cr=abs(fb(p*.085+fb(p*.2)*.9)-.5);float vein=1.-smoothstep(.006,.022,cr);float glow=1.-smoothstep(.0,.075,cr);
  float hot=smoothstep(.40,.58,fb(p*.021+31.))*(1.-smoothstep(260.,330.,length(q-sites[6])));
  c=mix(c,vec3(.55,.14,.03),glow*hot*.55);c=mix(c,vec3(.07,.05,.05),vein*(1.-hot));
  mask=max(mask,vein*hot*step(.7,w[6]));
  col+=c*(.62+.55*lit)*w[6];}
 // playa alrededor de toda la isla (el puerto tiene muelle)
 float cs=coast(p)+(f1-.5)*9.+(f2-.5)*3.;float beach=(1.-smoothstep(17.,27.,cs))*(1.-w[5]);
 col=mix(col,sand,beach);mask*=1.-beach;
 // caminos de tierra con rodadas
 float rd=1e9;for(int i=0;i<10;i++)rd=min(rd,seg(q,ra[i]));
 float road=(1.-smoothstep(3.6,5.6,rd+(f2-.5)*2.6))*(1.-beach*.8)*(1.-w[4]*step(length(q-sites[4]),80.));
 if(road>.001){vec3 c=vec3(.69,.52,.33)*(.86+.28*f2)+(g1-.5)*.07;c*=1.-(1.-smoothstep(.25,.75,abs(rd-1.9)))*.2;c=mix(c,vec3(.33,.28,.26)*(.9+.2*f2),w[6]);c=mix(c,vec3(.36,.30,.20),w[3]*.7);
  col=mix(col,c*flat_,road);mask*=1.-road;}
 gl_FragColor=vec4(col,mask);}`});
// cache del suelo: lo que no cambia se calcula una vez (por franjas, en segundo plano)
const BR=1536,mkRT=()=>new THREE.WebGLRenderTarget(BR,BR,{depthBuffer:false,generateMipmaps:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});
const weightMat=colorMat.clone();weightMat.uniforms=colorMat.uniforms;weightMat.fragmentShader='#define WEIGHTS\n'+colorMat.fragmentShader;
const sets=[0,1].map(()=>({a:mkRT(),b:mkRT(),c:mkRT(),d:mkRT(),o:new THREE.Vector2()}));
const bakeMat=[0,1].map(k=>new THREE.ShaderMaterial({uniforms:{o:{value:new THREE.Vector2()},uc:U.uc,uR:U.uR,uph:U.uph},depthTest:false,depthWrite:false,
vertexShader:`uniform vec2 o;varying vec2 p;void main(){p=o+(position.xy*.5+.5)*192.;gl_Position=vec4(position.xy,0.,1.);}`,
fragmentShader:`precision highp float;varying vec2 p;${NZ}void main(){`+(k?`gl_FragColor=vec4(fb(p*.05),fb(p*vec2(.05,.13)),fb(p*.09+3.),fb(p*.07+9.));}`:
`float e=.35,h0=dune(p);vec3 N=normalize(vec3(h0-dune(p+vec2(e,0)),e*1.5,h0-dune(p+vec2(0,e))));vec3 L=normalize(vec3(.55,.72,.42));float rip=sin(dot(p,vec2(1.1,2.6))*2.2+fb(p*.2)*9.);gl_FragColor=vec4(clamp(dot(N,L),0.,1.),fb(p*.13),fb(p*.9),rip*.5+.5);}`)}));
const bQuad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),bakeMat[0]),bScene=new THREE.Scene(),bCam=new THREE.Camera();bQuad.frustumCulled=false;bScene.add(bQuad);
const STRIPS=48;let front=-1,job=null;
function strip(set,i,n){const h=BR/n;for(let k=0;k<4;k++){const rt=[set.a,set.b,set.c,set.d][k],m=k<2?bakeMat[k]:k===2?colorMat:weightMat;rt.scissorTest=true;rt.scissor.set(0,i*h,BR,h);m.uniforms.o.value.copy(set.o);if(k>=2)m.uniforms.tA.value=set.a.texture;bQuad.material=m;R.setRenderTarget(rt);R.render(bScene,bCam)}R.setRenderTarget(null)}
function show(i){front=i;U.tA.value=sets[i].a.texture;U.tB.value=sets[i].b.texture;U.tC.value=sets[i].c.texture;U.tD.value=sets[i].d.texture;U.bo.value.copy(sets[i].o)}
function bake(x,z){const ox=Math.round(x-96),oz=Math.round(z-24-96);
 if(front<0||Math.abs(ox-sets[front].o.x)>60||Math.abs(oz-sets[front].o.y)>44){job=null;const i=front<0?0:1-front;sets[i].o.set(ox,oz);for(let s=0;s<STRIPS;s++)strip(sets[i],s,STRIPS);show(i);return}
 if(!job&&(Math.abs(ox-sets[front].o.x)>12||Math.abs(oz-sets[front].o.y)>10)){const i=1-front;sets[i].o.set(ox,oz);job={i,s:0}}
 if(job){strip(sets[job.i],job.s++,STRIPS);if(job.s>=STRIPS){show(job.i);job=null}}}
function configure(){FLAT.forEach((f,i)=>U.uf.value[i].set(f[0],f[1]));U.uc.value.set(G.cx,G.cz);U.uR.value=G.R0;U.uph.value.set(...G.ph);G.sites.forEach((s,i)=>colorMat.uniforms.sites.value[i].set(s[0],s[1]));G.roads.forEach(([a,b],i)=>colorMat.uniforms.ra.value[i].set(a[0],a[1],b[0],b[1]));front=-1;job=null}
configure();
return{ground,U,bake,configure}}
