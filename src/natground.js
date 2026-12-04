// suelo natural en alta definicion: las baldosas (6 m) se pintan en la grafica al arrancar.
// 0 arena, 1 selva, 2 barro, 3 basalto, 4 tablones. RGB iluminado, A altura
import * as THREE from 'three';
const N=512,LAYERS=5;
const GEN=`precision highp float;varying vec2 u;uniform int L;
float hh(vec2 c,float s){c=mod(c,4096.);vec3 q=fract(vec3(c.xyx)*vec3(.1031,.1103,.0973)+s*.0137);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float pn(vec2 v,float p,float s){vec2 x=v*p,i=floor(x),f=fract(x);f=f*f*(3.-2.*f);vec2 a=mod(i,p),b=mod(i+1.,p);return mix(mix(hh(a,s),hh(vec2(b.x,a.y),s),f.x),mix(hh(vec2(a.x,b.y),s),hh(b,s),f.x),f.y);}
float pf(vec2 v,float p,float s){return pn(v,p,s)*.55+pn(v,p*2.,s+1.)*.3+pn(v,p*4.,s+2.)*.15;}
// x distancia al centro, y distancia al borde, z azar de la celda
vec3 vo(vec2 v,float p,float s){vec2 x=v*p,i=floor(x);float a=9.,b=9.,id=0.;for(int m=-1;m<=1;m++)for(int n=-1;n<=1;n++){vec2 c=i+vec2(m,n),w=mod(c,p),o=c+.5+(vec2(hh(w,s),hh(w,s+7.))-.5)*.85;float d=length(x-o);if(d<a){b=a;a=d;id=hh(w,s+13.);}else if(d<b)b=d;}return vec3(a,b-a,id);}
void main(){vec3 c=vec3(.5);float h=.5;
 if(L==0){ // arena: rizos del viento, grano, chinas y trocitos de concha
  float w=pf(u,5.,3.);float rp=sin(6.2832*(5.*u.x+13.*u.y)+w*7.+pf(u,11.,5.)*3.);rp=1.-pow(1.-(rp*.5+.5),1.7);float gr=pn(u,256.,9.);
  h=.35+rp*.3*smoothstep(.2,.7,pf(u,4.,11.))+(gr-.5)*.12+(pf(u,40.,13.)-.5)*.14;c=vec3(.86,.69,.45)+(gr-.5)*.14+(pf(u,18.,15.)-.5)*.09+(rp-.5)*.025;
  if(pn(u,210.,17.)>.83)c-=vec3(.15,.13,.1);if(pn(u,190.,19.)>.86)c+=vec3(.1,.1,.09);
  vec3 v=vo(u,26.,21.);if(v.z>.86){float r=.07+(v.z-.86)*1.2;float k=1.-smoothstep(r-.03,r,v.x);c=mix(c,v.z>.95?vec3(.95,.9,.8):vec3(.6,.5,.38),k);h+=k*sqrt(max(0.,1.-v.x*v.x/(r*r)))*.4;}}
 else if(L==1){ // selva: tierra, hojarasca y briznas
  float f=pf(u,9.,31.);c=mix(vec3(.24,.19,.09),vec3(.36,.29,.13),f)+(pn(u,200.,33.)-.5)*.09;h=.15+f*.12;
  vec3 lf=vec3(0.);float lh=0.;vec2 x=u*17.,i=floor(x);for(int m=-1;m<=1;m++)for(int n=-1;n<=1;n++){vec2 k=i+vec2(m,n),w=mod(k,17.);if(hh(w,41.)<.55)continue;vec2 d=x-(k+vec2(hh(w,43.),hh(w,45.)));float a=hh(w,47.)*6.283;d=mat2(cos(a),-sin(a),sin(a),cos(a))*d;
    float e=abs(d.y)/(.2*(1.-d.x*d.x/.3)+1e-3);if(abs(d.x)<.54&&e<1.){float q=.3+hh(w,49.)*.2;if(q>lh){lh=q;float t=hh(w,51.);lf=mix(vec3(.52,.36,.11),vec3(.35,.42,.13),t)*(.85+.3*(1.-e))*(abs(d.y)<.018?1.35:1.);}}}
  if(lh>0.){c=lf;h=lh;}
  float cl=smoothstep(.34,.62,pf(u,7.,53.));x=u*30.;i=floor(x);for(int m=-1;m<=1;m++)for(int n=-1;n<=1;n++){vec2 k=i+vec2(m,n),w=mod(k,30.);for(int j=0;j<5;j++){float s=61.+float(j)*11.;if(hh(w,s+9.)>.28+cl*.72)continue;vec2 o=k+vec2(hh(w,s),hh(w,s+1.));float a=hh(w,s+2.)*6.283,len=.45+hh(w,s+3.)*.65;vec2 dir=vec2(cos(a),sin(a)),d=x-o;float t=clamp(dot(d,dir)/len,0.,1.);float off=dot(d,vec2(-dir.y,dir.x))-(t*t)*(hh(w,s+4.)-.5)*.35;float wd=.075*(1.-t*.85);
     if(abs(off)<wd&&dot(d,dir)>0.&&dot(d,dir)<len){float q=.32+t*.5+hh(w,s+5.)*.18;if(q>h){h=q;float g=hh(w,s+6.);c=mix(vec3(.17,.31,.07),vec3(.46,.56,.15),g)*(.62+.6*t)*(off>0.?1.12:.9);if(g>.9)c=vec3(.62,.58,.25)*(.7+.4*t);}}}}}
 else if(L==2){ // barro agrietado y humedo con musgo
  vec2 q=u+(vec2(pf(u,9.,71.),pf(u,9.,73.))-.5)*.13;vec3 v=vo(q,12.,75.);float f=pf(u,6.,77.),g=pn(u,150.,79.);
  c=mix(vec3(.27,.22,.13),vec3(.40,.33,.19),v.z*.5+f*.5)+(g-.5)*.07;h=.45+smoothstep(0.,.45,v.y)*.07+(pf(u,36.,81.)-.5)*.34+(f-.5)*.2;
  float cr=(1.-smoothstep(.01,.075,v.y))*smoothstep(.5,.72,pf(u,8.,83.))*.8;c=mix(c,vec3(.13,.1,.06),cr);h-=cr*.3;
  float mo=smoothstep(.47,.64,pf(u,9.,85.)+(pf(u,48.,87.)-.5)*.35);if(mo>0.){float gm=pn(u,120.,89.);c=mix(c,mix(vec3(.18,.27,.07),vec3(.38,.47,.13),gm),mo);h+=mo*(.12+gm*.2);}
  vec3 tw=vo(u,14.,91.);if(tw.z>.9&&tw.x<.14){c=vec3(.33,.31,.2);h=.7-tw.x;}
  float wet=smoothstep(.56,.7,pf(u,7.,93.))*(1.-mo);c=mix(c,c*vec3(.62,.68,.7),wet);h=mix(h,.36,wet*.8);if(wet>.6&&pn(u,170.,95.)>.87)c+=.2;}
 else if(L==3){ // basalto en placas con poros y ceniza
  vec2 q=u+(vec2(pf(u,6.,101.),pf(u,6.,103.))-.5)*.17+(vec2(pf(u,29.,117.),pf(u,29.,119.))-.5)*.028;vec3 v=vo(q,7.,105.),s=vo(q,19.,107.);float f=pf(u,22.,109.),g=pn(u,180.,111.);
  float b=.2+v.z*.1+(f-.5)*.16+(g-.5)*.07;c=vec3(b+.015,b,b);h=.38+smoothstep(.0,.2,v.y)*.34+(v.z-.5)*.2+(f-.5)*.3+smoothstep(0.,.14,s.y)*.08;
  float cr=(1.-smoothstep(.01,.02+.13*pf(u,13.,121.),v.y))*smoothstep(.28,.5,pf(u,10.,123.));c*=1.-cr*.62;h-=cr*.28;c*=1.-(1.-smoothstep(.01,.045,s.y))*.34*smoothstep(.45,.6,pf(u,12.,125.));
  if(pn(u,95.,113.)>.8){c*=.62;h-=.14;}float ash=smoothstep(.55,.72,pf(u,7.,115.))*(1.-smoothstep(.35,.62,h));c=mix(c,vec3(.42,.38,.35)+(g-.5)*.12,ash);}
 else{ // tablones de muelle con veta, juntas y clavos
  float x=u.x*14.,i=floor(x),fx=fract(x);float off=hh(vec2(i,0.),121.);float y=u.y*2.+off,j=floor(y),fy=fract(y);vec2 id=vec2(i,mod(j,2.));float t=hh(id,123.);
  float gr=pf(vec2(u.x*9.+t,u.y),24.,125.);float ln=pn(vec2(u.x*5.+pf(u,6.,127.)*.12,u.y*.12+t),64.,129.);
  c=mix(vec3(.38,.27,.17),vec3(.60,.45,.28),t)*(.8+.4*gr)*(1.-.3*smoothstep(.6,.8,ln));float l=dot(c,vec3(.33));c=mix(c,vec3(l*1.15,l*1.1,l),smoothstep(.45,.75,pf(u,5.,131.))*.55);
  h=.7+(t-.5)*.18+(gr-.5)*.16-smoothstep(.62,.8,ln)*.1;float gap=max(smoothstep(.43,.49,abs(fx-.5)),smoothstep(.492,.499,abs(fy-.5)));h=mix(h,.08,gap);c=mix(c,vec3(.09,.065,.04),gap);
  vec2 nl=vec2((abs(fx-.5)-.27)*.43,(abs(fy-.5)-.475)*3.);float nd=length(nl);if(nd<.024){c=vec3(.2,.16,.13);h=.82;}else if(nd<.05)c*=vec3(.9,.74,.6);}
 gl_FragColor=vec4(clamp(c,0.,1.),clamp(h,0.,1.));}`;
const LIT=`precision highp float;varying vec2 u;uniform sampler2D s;uniform float rel;
float H(vec2 o){return texture2D(s,u+o/512.).a;}
void main(){vec4 t=texture2D(s,u);float A=rel*512./6./2.;float dx=(H(vec2(1,0))-H(vec2(-1,0)))*A,dz=(H(vec2(0,1))-H(vec2(0,-1)))*A;vec3 Ld=normalize(vec3(.55,.72,.42));
 float dif=dot(normalize(vec3(-dx,1.,-dz)),Ld)/Ld.y;float sh=clamp((max(H(vec2(4,3))-.12,H(vec2(8,6))-.24)-t.a)*2.4,0.,1.);float ao=clamp((H(vec2(5,0))+H(vec2(-5,0))+H(vec2(0,5))+H(vec2(0,-5)))/4.-t.a,0.,1.);
 float k=(.3+.7*clamp(dif*.92+.08,0.,1.)+max(0.,dif-1.)*.25)*(1.-sh*.3)*(1.-ao*.45);gl_FragColor=vec4(clamp(t.rgb*k,0.,1.),t.a);}`;
export function createNatGround(R){
 const opt={depthBuffer:false,generateMipmaps:false,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter};
 const a=new THREE.WebGLRenderTarget(N,N,opt),b=new THREE.WebGLRenderTarget(N,N,opt),sc=new THREE.Scene(),cam=new THREE.Camera(),vs=`varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;
 const gen=new THREE.ShaderMaterial({uniforms:{L:{value:0}},vertexShader:vs,fragmentShader:GEN,depthTest:false}),lit=new THREE.ShaderMaterial({uniforms:{s:{value:a.texture},rel:{value:.05}},vertexShader:vs,fragmentShader:LIT,depthTest:false});
 const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),gen);q.frustumCulled=false;sc.add(q);
 const data=new Uint8Array(N*N*4*LAYERS),buf=new Uint8Array(N*N*4),avg=[],RELIEF=[.025,.07,.05,.07,.035];
 for(let l=0;l<LAYERS;l++){gen.uniforms.L.value=l;q.material=gen;R.setRenderTarget(a);R.render(sc,cam);lit.uniforms.rel.value=RELIEF[l];q.material=lit;R.setRenderTarget(b);R.render(sc,cam);R.readRenderTargetPixels(b,0,0,N,N,buf);data.set(buf,l*N*N*4);
  let r=0,g=0,bl=0;for(let i=0;i<buf.length;i+=64){r+=buf[i];g+=buf[i+1];bl+=buf[i+2]}const n=buf.length/64*255;avg.push(new THREE.Vector3(r/n,g/n,bl/n))}
 R.setRenderTarget(null);a.dispose();b.dispose();gen.dispose();lit.dispose();
 const t=new THREE.DataArrayTexture(data,N,N,LAYERS);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());t.needsUpdate=true;
 return{tex:t,avg}}

export const NAT_GLSL=`
// mezcla por altura: cada material asoma por donde su relieve es mas alto
vec3 natGround(vec3 base,vec2 p,vec4 W,float pool){
 W=clamp(W,0.,1.);float ws=clamp(1.-dot(W,vec4(1.)),0.,1.);
 vec2 p2=mat2(.8,.6,-.6,.8)*p*.41+13.;float mx=0.,sum=0.;vec3 acc=vec3(0.);float e0=-1.,e1=-1.,e2=-1.,e3=-1.,e4=-1.;vec3 c0,c1,c2,c3,c4;
 if(ws>.03){vec4 t=nv_(0.,p);c0=t.rgb/navg[0];e0=ws+t.a*.3;mx=max(mx,e0);}
 if(W.r>.03){vec4 t=nv_(1.,p);c1=t.rgb/navg[1];e1=W.r+t.a*.35;mx=max(mx,e1);}
 if(W.g>.03){vec4 t=nv_(2.,p);c2=t.rgb/navg[2];e2=W.g+t.a*.35;mx=max(mx,e2);}
 if(W.b>.03){vec4 t=nv_(3.,p);c3=t.rgb/navg[3];e3=W.b+t.a*.35;mx=max(mx,e3);}
 if(W.a>.03){vec4 t=pv(5.,p);c4=t.rgb/davg;e4=W.a+t.a*.35+.04;mx=max(mx,e4);}
 float b;if(e0>=0.){b=max(e0-mx+.22,0.);vec3 f=nv_(0.,p2).rgb/navg[0];acc+=mix(c0,f,.28)*b;sum+=b;}
 if(e1>=0.){b=max(e1-mx+.22,0.);vec3 f=nv_(1.,p2).rgb/navg[1];acc+=mix(c1,f,.3)*b;sum+=b;}
 if(e2>=0.){b=max(e2-mx+.22,0.);acc+=c2*b;sum+=b;}
 if(e3>=0.){b=max(e3-mx+.22,0.);acc+=c3*b;sum+=b;}
 if(e4>=0.){b=max(e4-mx+.22,0.);acc+=c4*b;sum+=b;}
 if(sum<=0.)return base;vec3 r=acc/sum;r*=.94+.12*n(p*.17);
 return base*mix(vec3(1.),r,.9*(1.-pool));}
`;
