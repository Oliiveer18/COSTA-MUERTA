// rastros en la arena: pisadas, arrastres y rodadas con relieve segun el sol; la arena los va rellenando
// grano a grano (nunca desaparecen de golpe). En arena mojada duran poco y con tormenta se borran antes.
import * as THREE from 'three';
import {land,region,roadDist,paved} from './geo.js';

const ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
// distancia con signo a un rectangulo redondeado
const box=(x,y,cx,cy,hx,hy,r)=>{const qx=Math.abs(x-cx)-hx+r,qy=Math.abs(y-cy)-hy+r;return Math.hypot(Math.max(qx,0),Math.max(qy,0))+Math.min(Math.max(qx,qy),0)-r};
const hash=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
// R = hundimiento, G = arena empujada alrededor
function tex(w,h,fn,repeat){const d=new Uint8Array(w*h*4);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const[a,b]=fn((i+.5)/w,(j+.5)/h);const k=(j*w+i)*4;d[k]=Math.max(0,Math.min(255,a*255));d[k+1]=Math.max(0,Math.min(255,b*255));d[k+3]=255}
 const t=new THREE.DataTexture(d,w,h);t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;if(repeat)t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;return t}
// atlas de 3 celdas de 64x128 (la puntera mira hacia v=1)
const CELLS=3;
function atlas(){return tex(64*CELLS,128,(U,v)=>{const c=Math.floor(U*CELLS),u=U*CELLS-c,x=(u-.5)*64,y=(v-.5)*128;let h=0,rim=0;
 if(c===0){// bota: suela con tacos y tacon separado
  const sole=Math.min(box(x,y,0,16,16,31,15),box(x,y,2,-4,11,16,7)),heel=box(x,y,0,-34,13,15,10),sd=Math.min(sole,heel);
  const tread=y>-12?(Math.abs(((y+Math.abs(x)*.55)%11+11)%11-5.5)<2.1&&Math.abs(x)<12?1:0):(Math.abs(((y%8)+8)%8-4)<1.5&&Math.abs(x)<9?1:0);
  h=ss(2.5,-3.5,sd)*(.78+.22*tread)*(y<-20?1:.9+.1*ss(40,10,y));if(y>-22&&y<-13)h*=.55;rim=ss(8,2,sd)*ss(-1,2.5,sd)*(.7+.6*hash(i2(x),i2(y)))}
 else if(c===1){// pie arrastrado de un zombi: huella torcida y surco detras
  const sd=Math.min(box(x,y,0,22,13,22,12),box(x,y,-1,2,9,12,7)),tail=ss(11,3,Math.abs(x+Math.sin(y*.11)*3))*ss(-62,-30,y)*ss(8,-8,y);
  h=Math.max(ss(3,-4,sd)*(.62+.38*hash(Math.floor(x/4),Math.floor(y/5))),tail*.55);rim=ss(9,2,sd)*ss(-1,3,sd)*.7+ss(16,9,Math.abs(x))*ss(7,11,Math.abs(x))*tail*.8}
 else{// reptante: surco ancho irregular con marcas de manos
  const w=19+Math.sin(y*.09)*4,body=ss(w,w-12,Math.abs(x+Math.sin(y*.05)*5))*(.45+.3*hash(Math.floor(x/5),Math.floor(y/9)));
  const hand=Math.max(ss(10,4,Math.hypot(x-21,(y-26)*.8)),ss(10,4,Math.hypot(x+22,(y+22)*.8)));h=Math.max(body*ss(64,46,Math.abs(y)),hand*.8);rim=ss(w+9,w+1,Math.abs(x))*ss(w-4,w+1,Math.abs(x))*.6*ss(64,40,Math.abs(y))}
 const edge=ss(.5,.4,Math.abs(u-.5))*ss(.5,.44,Math.abs(v-.5));return[h*edge,rim*edge]})}
const i2=v=>Math.floor(v/2.5);
// rodada: dibujo de tacos en espiga, se repite a lo largo
function tread(){return tex(64,64,(u,v)=>{const x=u-.5,ax=Math.abs(x),band=ss(.36,.28,ax);const ph=(v*3+ax*1.5)%1,block=ss(.08,.2,ph)*ss(.72,.56,ph)*ss(.025,.06,ax);
 return[band*(.34+.72*block),ss(.47,.39,ax)*ss(.29,.38,ax)*(.65+.5*hash(Math.floor(u*28),Math.floor(v*28)))]},true)}

const VERT=`uniform float uClk;uniform vec2 uSun;varying vec2 vUv,vL,vW;varying vec4 vS;
#ifdef QUADS
attribute vec4 iPos,iDim,iEx;
#else
attribute vec4 aFrame,aT;attribute float aFade;
#endif
void main(){
#ifdef QUADS
 float birth=iPos.w,life=iEx.y,fade=iEx.x,wet=iEx.z,str=iDim.w,a=iPos.z;vec2 r=vec2(sin(a),cos(a)),f=vec2(cos(a),-sin(a));
 float side=iEx.w;vec2 p=iPos.xy+r*position.x*iDim.x*side+f*position.z*iDim.y;
 vUv=vec2((uv.x+iDim.z)/${CELLS}.,uv.y);vL=vec2(dot(uSun,r)*side/(iDim.x*${CELLS}.),dot(uSun,f)/iDim.y)*.028;
 vec3 wp=vec3(p.x,.031,p.y);
#else
 float birth=aT.x,life=aT.y,str=aT.z,wet=aT.w,fade=aFade;vUv=uv;vL=vec2(dot(uSun,aFrame.xy)/.7,dot(uSun,aFrame.zw)*1.6)*.03;vec3 wp=position;
#endif
 float t=uClk-birth,age=t/max(life,.01);
 vS=vec4(age,str*smoothstep(0.,.07,t+.015)*(1.-smoothstep(0.,3.,uClk-fade)),wet,0.);vW=wp.xz;
 gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
 if(vS.y<=0.||life<=0.)gl_Position=vec4(2.,2.,2.,1.);}`;
const FRAG=`uniform sampler2D uMap;uniform vec3 uTint;varying vec2 vUv,vL,vW;varying vec4 vS;
float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
void main(){float age=vS.x;if(age>=1.)discard;
 float soft=age*age*1.7;vec2 s=texture2D(uMap,vUv,soft).rg;float h=s.x,rim=s.y;
 float slope=texture2D(uMap,vUv+vL*(1.+age),soft).r-h;
 // la arena rellena desde los bordes, en grano fino y en manchas
 float n=vn(vW*34.)*.6+vn(vW*9.)*.4,fill=smoothstep(.42,1.,age)*1.02;
 float keep=smoothstep(fill-.2,fill+.06,h*.55+rim*.25+n*.65);
 float relief=1.-age*.55,dk=h*.36+max(-slope,0.)*1.15*relief,lt=(max(slope,0.)*1.05+rim*.28)*relief*(1.-vS.z);
 vec3 dark=mix(vec3(.43,.25,.09),vec3(.24,.16,.08),vS.z),light=vec3(1.,.9,.67);
 float al=clamp(dk+lt,0.,.88);if(al<.004)discard;vec3 col=(dark*dk+light*lt)/(dk+lt+1e-5);
 col=mix(col,vec3(.55,.37,.18),smoothstep(.45,1.,age)*.35);
 gl_FragColor=vec4(col*uTint,al*keep*vS.y*(1.-smoothstep(.8,1.,age)));}`;

export function createTracks(S,{tint}){
 const clk={value:0},sun={value:new THREE.Vector2(-.62,-.78)},uTint={value:new THREE.Color(1,1,1)};
 const mat=(map,quads)=>new THREE.ShaderMaterial({uniforms:{uClk:clk,uSun:sun,uTint,uMap:{value:map}},defines:quads?{QUADS:1}:{},vertexShader:VERT,fragmentShader:FRAG,transparent:true,depthWrite:false,side:THREE.DoubleSide});
 // pisadas: una sola llamada de dibujo
 const N=1200,AHEAD=130,g=new THREE.InstancedBufferGeometry(),base=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);
 // en el plano girado, +z del cuadro es la puntera
 {const p=base.attributes.position,u=base.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)+.5,p.getZ(i)+.5)}
 g.index=base.index;g.attributes.position=base.attributes.position;g.attributes.uv=base.attributes.uv;
 const mk=(n,s)=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(n*s),s);a.setUsage(THREE.DynamicDrawUsage);return a};
 const iPos=mk(N,4),iDim=mk(N,4),iEx=mk(N,4);g.setAttribute('iPos',iPos);g.setAttribute('iDim',iDim);g.setAttribute('iEx',iEx);g.instanceCount=0;
 const prints=new THREE.Mesh(g,mat(atlas(),true));prints.frustumCulled=false;prints.renderOrder=2;S.add(prints);
 let pi=0,used=0;const dirty=(a,i,n)=>{a.addUpdateRange(i*n,n);a.needsUpdate=true};
 // cuanto marca el suelo: arena limpia al maximo, caminos y zonas duras mucho menos
 function ground(x,z){const d=land(x,z);if(d<.15)return null;if(paved(x,z))return null;const wet=d<1.9?1:0,rg=region(x,z);let k=[1,.72,.66,.7,.46,.46,.85][rg];if(roadDist(x,z)<4.2)k*=.45;return{k,wet}}
 function step(x,z,a,{cell=0,w=.46,l=.74,str=1,life=42,side=1}={}){const q=ground(x,z);if(!q)return;const i=pi;pi=(pi+1)%N;used=Math.min(N,used+1);
  iPos.array.set([x,z,a,clk.value],i*4);iDim.array.set([w,l,cell,str*q.k*(q.wet?1.1:1)],i*4);iEx.array.set([1e9,q.wet?7+Math.random()*3:life*(.85+Math.random()*.3),q.wet,side],i*4);
  dirty(iPos,i,4);dirty(iDim,i,4);dirty(iEx,i,4);
  // antes de reutilizar un hueco, las mas viejas ya se van borrando suavemente
  if(used>N-AHEAD){const j=(i+AHEAD)%N;if(iEx.array[j*4]>1e8){iEx.array[j*4]=clk.value;dirty(iEx,j,4)}}
  g.instanceCount=used}
 // quien camina sin avisar de cada paso (zombis y gente): se deduce de lo que avanza
 let who=new WeakMap();
 function walker(key,x,z,kind){let s=who.get(key);if(!s){who.set(key,s={x,z,d:Math.random()*.5,side:1});return}const dx=x-s.x,dz=z-s.z,m=Math.hypot(dx,dz);s.x=x;s.z=z;if(m>1.5||m<.001)return;
  s.d+=m;const gap=kind==='crawl'?.85:kind==='zombie'?.7:.66;if(s.d<gap)return;s.d=0;s.side=-s.side;const a=Math.atan2(-dz,dx),rx=Math.sin(a),rz=Math.cos(a);
  if(kind==='crawl')step(x,z,a,{cell:2,w:1,l:1.4,str:1,life:38});
  else if(kind==='zombie')step(x+rx*s.side*.2,z+rz*s.side*.2,a+(Math.random()-.5)*.55,{cell:1,w:.46,l:.86,str:1,life:30,side:s.side});
  else step(x+rx*s.side*.17,z+rz*s.side*.17,a,{str:.9,life:34,side:s.side})}
 // rodadas: cinta continua por rueda
 const RN=1100,tm=mat(tread(),false);
 function trail(){const g=new THREE.BufferGeometry(),at=(n)=>{const a=new THREE.BufferAttribute(new Float32Array(RN*6*n),n);a.setUsage(THREE.DynamicDrawUsage);return a},pos=at(3),uv=at(2),fr=at(4),tt=at(4),fade=at(1);
  fade.array.fill(1e9);for(const[k,a]of[['position',pos],['uv',uv],['aFrame',fr],['aT',tt],['aFade',fade]])g.setAttribute(k,a);
  const m=new THREE.Mesh(g,tm);m.frustumCulled=false;m.renderOrder=2;S.add(m);let i=0,last=null,v=0,n=0;
  return{add(x,z,dx,dz,str=1){const q=ground(x,z);if(!q){last=null;return}const a=[x-dz*.36,z+dx*.36],b=[x+dz*.36,z-dx*.36];
    const now={a,b,x,z,t:clk.value,life:q.wet?8:55,str:str*q.k,wet:q.wet,dx,dz};
    if(last&&Math.hypot(x-last.x,z-last.z)<6&&clk.value-last.t<1.5){const L=Math.hypot(x-last.x,z-last.z),nv=v+L*1.25;
     [[last,'a',0,v],[last,'b',1,v],[now,'a',0,nv],[now,'a',0,nv],[last,'b',1,v],[now,'b',1,nv]].forEach(([e,s,u,tv],k)=>{const j=i*6+k,p=e[s];pos.array.set([p[0],.029,p[1]],j*3);uv.array.set([u,tv],j*2);fr.array.set([-e.dz,e.dx,e.dx,e.dz],j*4);tt.array.set([e.t,e.life,e.str,e.wet],j*4);fade.array[j]=1e9});
     for(const[A,s]of[[pos,18],[uv,12],[fr,24],[tt,24],[fade,6]])dirty(A,i,s);
     n=Math.min(RN,n+1);if(n>RN-90){const j=(i+90)%RN;if(fade.array[j*6]>1e8){fade.array.fill(clk.value,j*6,j*6+6);dirty(fade,j,6)}}
     i=(i+1)%RN;v=nv%64}
    last=now},clear(){tt.array.fill(0);tt.needsUpdate=true;pos.array.fill(0);pos.needsUpdate=true;last=null;i=n=0}}}
 const wheels=[trail(),trail()];
 return{step,walker,wheels,ground,
  tick(dt,storm){clk.value+=dt*(1+storm*2.6);const t=tint.value;uTint.value.setRGB(Math.pow(t.r,.45),Math.pow(t.g,.45),Math.pow(t.b,.45))},
  clear(){pi=used=0;g.instanceCount=0;iEx.array.fill(0);iEx.needsUpdate=true;wheels.forEach(w=>w.clear());who=new WeakMap()},
  get count(){return used}}}
