// piezas del volcan y la montaña, rehechas con volumen propio
import * as THREE from 'three';
import {MAT} from './finish.js';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export function createVolcanoKit({Kit,Fin,rr,R,paint}){
 const V=(x,y,z)=>new THREE.Vector3(x,y,z);
 function K0(){const K=Kit(),F=Fin(K);return[K,F]}
 const glow=(K,g,c,x,y,z,ry=0,rx=0,rz=0)=>{g=paint(g,c,.12);if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz);if(ry)g.rotateY(ry);g.translate(x,y,z);K.glow.push(g)};
 // tubo que afina a lo largo de una curva
 function horn(F,pts,r0,r1,c,mat,seg=7,sides=6,knot=.12){const cv=new THREE.CatmullRomCurve3(pts.map(p=>V(...p))),fr=cv.computeFrenetFrames(seg),pos=[],ph=rr()*9;
  const ring=i=>{const t=i/seg,P=cv.getPointAt(t),r=(r0+(r1-r0)*t)*(1+knot*Math.sin(t*19+ph)),o=[];for(let k=0;k<=sides;k++){const a=k/sides*6.2832;o.push(P.clone().addScaledVector(fr.normals[i],Math.cos(a)*r).addScaledVector(fr.binormals[i],Math.sin(a)*r))}return o};
  let A=ring(0);for(let i=1;i<=seg;i++){const B=ring(i);for(let k=0;k<sides;k++)for(const q of[A[k],A[k+1],B[k+1],A[k],B[k+1],B[k]])pos.push(q.x,q.y,q.z);A=B}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();F.geo(g,c,mat,0,0,0,0,0,0,.07)}
 // columna de basalto hexagonal, rota en pico
 function column(F,x,z,r,h,lean,la,c){const g=new THREE.CylinderGeometry(r*.8,r,h,6,3),P=g.attributes.position,s=rr()*9;
  for(let i=0;i<P.count;i++){let px=P.getX(i),py=P.getY(i),pz=P.getZ(i);const a=Math.atan2(pz,px),t=py/h+.5,k=1+.09*Math.sin(a*3+t*7+s);px*=k;pz*=k;if(py>h*.49){py+=Math.sin(a*2+s)*r*.75+(Math.hypot(px,pz)<r*.1?r*.35:0)}P.setXYZ(i,px,py,pz)}
  g.computeVertexNormals();const flat=g.toNonIndexed();flat.computeVertexNormals();flat.translate(0,h/2-.12,0);flat.rotateZ(lean);flat.rotateY(la);F.geo(flat,c,MAT.basalt,x,0,z,0,0,0,.1)}
 const D={
  spike(){const[K,F]=K0();F.ao(0,0,1.45,1.35);const C=['#2e2624','#383029','#251f1e','#332b29'];
   column(F,0,0,.44,R(2.7,3.7),R(-.1,.1),R(0,6),C[0]);for(let i=0;i<6;i++){const a=i*1.06+R(-.2,.2),d=R(.46,.8);column(F,Math.cos(a)*d,Math.sin(a)*d,R(.2,.32),R(.55,2.1)*(1.2-d*.6),R(.12,.42),Math.PI-a,C[1+i%3])}
   for(let i=0;i<7;i++){const a=R(0,6.3),d=R(.8,1.35);F.crag(R(.12,.3),C[i%4],Math.cos(a)*d,.03,Math.sin(a)*d,1.2,.65,1,0,4,MAT.basalt)}
   for(let i=0;i<9;i++){const a=R(0,6.3),d=R(.5,1.25);glow(K,new THREE.OctahedronGeometry(R(.035,.075)),i%3?'#ff6a14':'#ffb23c',Math.cos(a)*d,.05,Math.sin(a)*d,R(0,6))}K.colC(0,0,.95,3);return K},
  lavarock(){const[K,F]=K0();F.ao(.2,.1,1.85,1.5);F.crag(1.15,'#2c2523',0,.42,0,1.12,.82,1,3,15,MAT.basalt);F.crag(.58,'#37302c',1.1,.2,.5,1.1,.75,1,2,10,MAT.basalt);F.crag(.4,'#2a2321',-1.05,.1,.62,1.25,.6,1,2,8,MAT.basalt);F.crag(.34,'#332c29',.1,1.28,-.2,1.2,.7,1,1,7,MAT.basalt);
   for(let i=0;i<10;i++){const a=R(0,6.3),d=R(1.2,1.8);F.crag(R(.06,.14),'#2e2725',Math.cos(a)*d,.01,Math.sin(a)*d*.85,1.2,.6,1,0,3,MAT.basalt)}
   for(let i=0;i<8;i++){const a=R(0,6.3),d=R(1.05,1.5);glow(K,new THREE.OctahedronGeometry(R(.04,.08)),i%2?'#ff5a14':'#ffa22c',Math.cos(a)*d,.04,Math.sin(a)*d*.85,R(0,6))}K.colC(0,0,1.35,1.6);return K},
  burnt(){const[K,F]=K0();F.ao(0,0,.9,.9);const C='#221c1a',lx=R(-.2,.2),lz=R(-.15,.15),H=R(2.7,3.2);
   horn(F,[[0,-.05,0],[lx*.3,H*.34,lz*.2],[lx*.7,H*.68,lz],[lx*1.4,H,lz*1.2]],.3,.09,C,MAT.char,11,8,.1);
   for(let i=0;i<6;i++){const a=i*1.15+R(-.25,.25),d=R(.55,.9);horn(F,[[Math.cos(a)*.13,.28,Math.sin(a)*.13],[Math.cos(a)*d*.62,.07,Math.sin(a)*d*.62],[Math.cos(a+.2)*d,-.03,Math.sin(a+.2)*d]],.13,.025,C,MAT.char,5,5)}
   for(let i=0;i<5;i++){const a=i*2.2+R(-.3,.3),y=H*(.42+i*.12),L=R(.7,1.35)*(1-i*.1),c=Math.cos(a),s=Math.sin(a),bx=lx*y/H,bz=lz*y/H,e=[bx+c*L,y+L*R(.35,.8),bz+s*L];
    horn(F,[[bx,y,bz],[bx+c*L*.5,y+L*R(.1,.3),bz+s*L*.5],e],.11-i*.011,.014,C,MAT.char,6,5);horn(F,[[bx+c*L*.55,y+L*.25,bz+s*L*.55],[bx+c*L*.7-s*.28,y+L*.62,bz+s*L*.7+c*.28]],.045,.006,C,MAT.char,3,4);
    if(i<2)glow(K,new THREE.OctahedronGeometry(.032),'#ff8a2a',e[0],e[1],e[2])}
   for(let i=0;i<5;i++){const a=i*1.5;horn(F,[[lx*1.4,H-.05,lz*1.2],[lx*1.4+Math.cos(a)*.09,H+R(.12,.34),lz*1.2+Math.sin(a)*.09]],.04,.004,C,MAT.char,2,4)}
   for(let i=0;i<6;i++){const a=R(0,6.3),d=R(.35,.95);glow(K,new THREE.OctahedronGeometry(R(.025,.05)),'#ff6a1a',Math.cos(a)*d,.035,Math.sin(a)*d,R(0,6))}K.colC(0,0,.34,3);return K},
  pod(){const[K,F]=K0();F.ao(0,0,1.75,1.7);
   const bulb=(x,y,z,r,sy,c)=>{let g=new THREE.IcosahedronGeometry(r,3);g.deleteAttribute('normal');g.deleteAttribute('uv');g=mergeVertices(g);const P=g.attributes.position,s=rr()*9;for(let i=0;i<P.count;i++){const vx=P.getX(i),vy=P.getY(i),vz=P.getZ(i),a=Math.atan2(vz,vx),k=1+.11*Math.sin(a*6+s)*Math.max(0,1-Math.abs(vy/r))+.07*Math.sin(vx*8/r+s)*Math.sin(vy*7/r)*Math.sin(vz*9/r);const top=Math.max(0,vy/r-.55);P.setXYZ(i,vx*k*(1-top*.35),vy*k*sy*(1+top*.45),vz*k*(1-top*.35))}g.computeVertexNormals();F.geo(g,c,MAT.flesh,x,y,z,rr()*6)};
   bulb(0,.9,0,.86,1.32,'#6f2e39');bulb(.88,.4,.34,.46,1.15,'#8a3d46');bulb(-.7,.3,.62,.32,1.1,'#7a3440');
   // labios de la boca
   for(let i=0;i<6;i++){const a=i/6*6.283;horn(F,[[Math.cos(a)*.26,2.12,Math.sin(a)*.26],[Math.cos(a)*.34,2.36,Math.sin(a)*.34],[Math.cos(a)*.58,2.38+R(-.05,.1),Math.sin(a)*.58]],.15,.018,'#a85a57',MAT.flesh,6,5,.05)}
   glow(K,new THREE.IcosahedronGeometry(.2,1),'#ffb23c',0,2.12,0);
   for(let i=0;i<8;i++){const a=i*.79+R(-.2,.2),d=R(1.35,1.95),c=Math.cos(a),s=Math.sin(a);horn(F,[[c*.45,.55,s*.45],[c*.95,.2,s*.95],[c*d*.82-s*.18,.09,s*d*.82+c*.18],[c*d,-.02,s*d]],.17,.022,i%2?'#4d222b':'#5e2933',MAT.flesh,9,6,.18)}
   for(let i=0;i<3;i++){const a=i*2.1+.5;horn(F,[[Math.cos(a)*.86,.2,Math.sin(a)*.86],[Math.cos(a)*.9,1.15,Math.sin(a)*.9],[Math.cos(a)*.5,1.8,Math.sin(a)*.5]],.075,.045,'#54252f',MAT.flesh,9,5,.2)}
   for(let i=0;i<9;i++){const a=R(0,6.3),y=R(.45,1.55),q=.83*Math.sqrt(Math.max(.15,1-Math.pow((y-.9)/1.14,2)));glow(K,new THREE.IcosahedronGeometry(R(.055,.11),1),i%3?'#ff9a3a':'#ffd070',Math.cos(a)*q,y,Math.sin(a)*q)}K.colC(0,0,1.05,2.2);return K},
  bones(){const[K,F]=K0();F.ao(0,0,1.2,.9);const C='#d8ccae';
   horn(F,[[-1,.1,0],[-.3,.17,.04],[.35,.15,-.02],[.85,.07,.03]],.075,.04,C,MAT.bone,12,6,.3);
   for(let i=0;i<6;i++){const x=-.72+i*.24,h=.5-Math.abs(i-2.2)*.065;for(const s of[-1,1]){if(rr()<.16){horn(F,[[x,.05,s*R(.45,.8)],[x+R(.2,.45),.045,s*R(.55,.95)]],.034,.02,C,MAT.bone,4,5,0);continue}
     horn(F,[[x,.15,s*.05],[x+.02,h,s*.27],[x+.07,h*.78,s*.46],[x+.12,.06,s*.5]],.045,.012,C,MAT.bone,9,5,.05)}}
   F.crag(.22,'#ded2b4',1.15,.17,.08,1.05,.86,.92,2,3,MAT.bone);F.crag(.13,'#cfc2a2',1.36,.08,.1,1.25,.55,.8,1,2,MAT.bone);for(const s of[-1,1]){F.geo(new THREE.IcosahedronGeometry(.052,1),'#1c1712',MAT.plain,1.29,.22,.08+s*.085);horn(F,[[1.06,.28,.08+s*.13],[1,.45,.08+s*.3],[1.12,.55,.08+s*.36]],.038,.006,'#b7a888',MAT.bone,5,5,0)}
   for(let i=0;i<4;i++){const a=R(0,6.3),x=R(-1.1,.9),z=R(.65,1.05)*(rr()<.5?-1:1),L=R(.2,.34),c=Math.cos(a)*L,s=Math.sin(a)*L;horn(F,[[x-c,.05,z-s],[x+c,.05,z+s]],.036,.036,C,MAT.bone,4,5,0);for(const e of[-1,1])F.crag(.06,C,x+c*e,.05,z+s*e,1,.8,1,0,0,MAT.bone)}return K}};
 // ---- la montaña ----
 const RINGS=[[56,0],[46,5],[36,11],[27,18],[19,26],[14,31],[11,30],[8,24]];
 function skin(a,f,lift=0){const i=Math.min(Math.floor(f),RINGS.length-2),u=f-i,[r0,y0]=RINGS[i],[r1,y1]=RINGS[i+1];let r=r0+(r1-r0)*u,y=y0+(y1-y0)*u;
  const fade=Math.min(1,f*1.6)*Math.max(0,Math.min(1,(5.4-f)*1.4));
  const gul=Math.pow(Math.abs(Math.sin(a*9+Math.sin(f*1.7)*1.1+Math.sin(a*3)*1.4)),.55)-.65,rib=Math.sin(a*23+f*3.1)*Math.sin(a*7-f*2.2),led=Math.sin(f*8.5+Math.sin(a*5)*1.7);
  r*=1+Math.sin(a*7+f)*.055*fade+gul*.085*fade+rib*.025*fade+(led>.55?.022:0)*fade;y+=(Math.sin(a*11+f*5)*.7+led*.45)*fade+(f>4.5&&f<6?Math.sin(a*13)*.8+Math.sin(a*29)*.45:0);
  r+=lift;return[Math.cos(a)*r,y+lift*.5,Math.sin(a)*r]}
 function mountain(){const[K,F]=K0(),N=150,sub=[5,5,5,5,3,2,2],pos=[],col=[],C=new THREE.Color(),tone=['#3d332e','#352c2a','#2f2726','#292221','#241e1d','#2e1f1a','#7a2a0a'];const fs=[];sub.forEach((n,i)=>{for(let k=0;k<n;k++)fs.push(i+k/n)});fs.push(7);
  for(let j=0;j<fs.length-1;j++)for(let k=0;k<N;k++){const a0=k/N*6.2832,a1=(k+1)/N*6.2832,f0=fs[j],f1=fs[j+1];const q=[skin(a0,f0),skin(a0,f1),skin(a1,f1),skin(a0,f0),skin(a1,f1),skin(a1,f0)];
    for(let t=0;t<2;t++){C.set(tone[Math.min(6,Math.floor(f0))]).multiplyScalar(.86+rr()*.3);if(f0<4&&rr()<.07)C.set('#4a3e36');for(let m=0;m<3;m++){pos.push(...q[t*3+m]);col.push(C.r,C.g,C.b)}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();F.geo(g,'#332a28',MAT.basalt,0,0,0,0,0,0,0);const out=K.solid[K.solid.length-1];out.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  // rocas desprendidas en la falda
  for(let i=0;i<70;i++){const a=R(0,6.28),f=R(.02,1.5),p=skin(a,f);F.crag(R(.5,1.9)*(1.4-f*.5),i%3?'#332b28':'#42362f',p[0],p[1]+.1,p[2],R(1,1.4),R(.6,.9),R(1,1.3),1,6,MAT.basalt)}
  const list=K.solid.slice();
  const streams=[];for(let s=0;s<7;s++){let a=s*.9+rr()*.4;const sp=[],uv=[],ix=[],n=26;for(let i=0;i<n;i++){const t=i/(n-1),f=5.05-t*(3.4+(s%3)*.8),wd=(.55+t*1.1+Math.sin(i*1.7+s)*.22)*(i===n-1?.25:1);const c=skin(a,Math.max(.05,f));const r=Math.hypot(c[0],c[2]);for(const d of[-1,0,1]){const p=skin(a+d*wd/r,Math.max(.05,f),.42+(d?0:.28));sp.push(...p);uv.push(d,t*9)}a+=Math.sin(i*.9+s*2)*.018+R(-.012,.012)}
   for(let i=0;i<n-1;i++){const q=i*3;for(const d of[0,1])ix.push(q+d,q+d+1,q+d+3,q+d+1,q+d+4,q+d+3)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);streams.push(g)}
  return{rock:list,streams}}
 return{defs:D,mountain}}
// lava que corre: costra oscura que se rompe sobre el nucleo encendido
export function lavaMaterial(base,time){base.onBeforeCompile=s=>{s.uniforms.ut=time;s.vertexShader='varying vec2 lu_;varying vec3 lw_;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlu_=uv;lw_=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader=`varying vec2 lu_;varying vec3 lw_;uniform float ut;
  float lh_(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
  float ln_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(lh_(i),lh_(i+vec2(1,0)),f.x),mix(lh_(i+vec2(0,1)),lh_(i+vec2(1,1)),f.x),f.y);}
  `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  {vec2 q=lw_.xz*.55+vec2(0.,lw_.y*.35);vec2 d=normalize(lw_.xz+.001)*ut*.38;float n=ln_(q-d)*.62+ln_(q*2.6-d*1.7)*.38;float edge=lu_.y>.001?abs(lu_.x):0.;
   float crust=smoothstep(.46,.62,n+edge*.34);float hot=smoothstep(.42,.2,n+edge*.25);diffuseColor.rgb=mix(diffuseColor.rgb*vec3(1.,.8,.7),vec3(1.,.78,.22),hot);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.03,.012),crust*.93);}`)};base.customProgramCacheKey=()=>'lava';return base}
