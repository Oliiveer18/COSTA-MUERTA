// decorado por regiones: geometria hecha por codigo, instanciada (pocas llamadas), con sombras proyectadas y colisiones
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {weld} from './weld.js';
import {createNature,clumpTexture} from './nature.js';
import {createTown} from './town.js';
import {createVolcanoKit,lavaMaterial} from './volcano.js';
import {createFinish,shadowParts,finishMaterial,frondTexture,aoTexture} from './finish.js';
import {G,land,region,roadDist,unwarp,warp,local,FLAT,DOORS} from './geo.js';

let seed=7;const rr=()=>(seed=seed*16807%2147483647)/2147483647;
const R=(a,b)=>a+rr()*(b-a);
const col=new THREE.Color();
function paint(g,c,j=.06){g=g.index?g.toNonIndexed():g;if(!g.attributes.normal)g.computeVertexNormals();g.deleteAttribute('uv');const n=g.attributes.position.count,a=new Float32Array(n*3);col.set(c);const k=1+(rr()-.5)*j*2;
 for(let i=0;i<n;i++){a[i*3]=col.r*k;a[i*3+1]=col.g*k;a[i*3+2]=col.b*k}g.setAttribute('color',new THREE.BufferAttribute(a,3));g.userData={c};return g}
// constructor de piezas
let AUTO=null;
function Kit(){const solid=[],glow=[],leaf=[],cols=[];const put=(list,g,x=0,y=0,z=0,ry=0,rx=0,rz=0)=>{if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz);if(ry)g.rotateY(ry);g.translate(x,y,z);list.push(g)};
 const K={solid,glow,leaf,cols,
 box:(w,h,d,c,x,y,z,ry,rx,rz)=>put(solid,paint(new THREE.BoxGeometry(w,h,d),c),x,y,z,ry,rx,rz),
 cyl:(a,b,h,s,c,x,y,z,ry,rx,rz)=>put(solid,paint(new THREE.CylinderGeometry(a,b,h,s),c),x,y,z,ry,rx,rz),
 rock:(r,c,x,y,z,sx=1,sy=1,sz=1,rough=.32,det=1)=>{const g=new THREE.IcosahedronGeometry(r,det),p=g.attributes.position,s=rr()*99;for(let i=0;i<p.count;i++){const vx=p.getX(i),vy=p.getY(i),vz=p.getZ(i),k=1+Math.sin(vx*3.1/r+s)*Math.sin(vy*2.7/r+s*2)*Math.sin(vz*3.7/r+s*3)*rough*2;p.setXYZ(i,vx*k*sx,vy*k*sy,vz*k*sz)}g.computeVertexNormals();put(solid,paint(g,c,.1),x,y,z,rr()*6)},
 glowBox:(w,h,d,c,x,y,z,ry)=>put(glow,paint(new THREE.BoxGeometry(w,h,d),c,0),x,y,z,ry),
 card:(w,h,x,y,z,ry,rx,rz,c)=>{const g=new THREE.PlaneGeometry(w,h);const n=g.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,0,1,.25);const uv=g.attributes.uv.clone();const gg=paint(g,c,.14);gg.setAttribute('uv',new THREE.BufferAttribute(new Float32Array([0,1,0,0,1,1,0,0,1,0,1,1]),2));put(leaf,gg,x,y,z,ry,rx,rz)},
 // tejado a dos aguas con hileras de tejas
 roof:(w,d,h,y,c,c2)=>{const half=d/2+.35,len=Math.hypot(half,h),an=Math.atan2(h,half);for(const s of[-1,1]){K.box(w+.6,.14,len,c,0,y+h/2,s*half/2,0,s*an);const n=Math.round(len/.42);for(let i=0;i<n;i++){const t=(i+.5)/n;K.box(w+.66,.075,.2,i%2?c:c2,0,y+h*(1-t)+.13,s*half*t,0,s*an)}}
  K.box(w+.7,.2,.24,c2,0,y+h+.12,0);const sh=new THREE.Shape([new THREE.Vector2(-d/2,0),new THREE.Vector2(d/2,0),new THREE.Vector2(0,h*.93)]);for(const s of[-1,1]){const g=new THREE.ExtrudeGeometry(sh,{depth:.12,bevelEnabled:false});g.translate(0,0,-.06);put(solid,paint(g,'#b79c78'),s*(w/2-.07),y,0,Math.PI/2)}},
 colC:(x,z,r,h=3)=>cols.push({x,z,r,h}),colB:(x,z,hw,hd,h=3)=>cols.push({x,z,hw,hd,h})};
 return AUTO?AUTO(K):K}
function windowAt(K,x,y,z,ry,w=.8,h=.85,shut='#5c7d86'){const c=Math.cos(ry),s=Math.sin(ry),at=(dx,dz)=>[x+dx*c+dz*s,z-dx*s+dz*c];
 let p=at(0,.02);K.box(w+.16,h+.16,.08,'#e8dcc3',p[0],y,p[1],ry);p=at(0,.06);K.box(w,h,.05,'#1d2a30',p[0],y,p[1],ry);K.glowBox(w*.9,h*.9,.02,'#ffbe5c',...[at(0,.095)[0],y,at(0,.095)[1]],ry);
 p=at(0,.1);K.box(.05,h,.03,'#e8dcc3',p[0],y,p[1],ry);K.box(w,.05,.03,'#e8dcc3',p[0],y,p[1],ry);for(const d of[-1,1]){p=at(d*(w/2+.2),.07);K.box(.28,h+.06,.05,shut,p[0],y,p[1],ry)}p=at(0,.12);K.box(w+.35,.1,.2,'#8d7458',p[0],y-h/2-.1,p[1],ry)}
function house(wall,roofA,roofB,w,d,h,floors=1){const K=Kit(),H=h*floors;K.box(w+.3,.35,d+.3,'#8b8173',0,.17,0);K.box(w,H,d,wall,0,H/2+.25,0);
 for(const sx of[-1,1])for(const sz of[-1,1])K.box(.24,H+.05,.24,'#6e5139',sx*w/2,H/2+.28,sz*d/2);for(let f=1;f<=floors;f++){K.box(w+.12,.16,d+.12,'#6e5139',0,f*h+.2,0)}
 K.box(1.1,1.9,.12,'#6a4326',-w*.18,1.2,d/2+.02);for(let i=-2;i<=2;i++)K.box(.04,1.8,.04,'#4d301b',-w*.18+i*.2,1.2,d/2+.1);K.box(.1,.1,.1,'#d8b45a',-w*.18+.34,1.15,d/2+.14);K.box(1.5,.14,.6,'#9a8a74',-w*.18,.34,d/2+.35);
 K.box(1.9,.1,.9,roofB,-w*.18,2.32,d/2+.42,0,.28);
 for(let f=0;f<floors;f++){const y=1.5+f*h;windowAt(K,w*.24,y,d/2,0);if(f)windowAt(K,-w*.22,y,d/2,0);windowAt(K,w/2,y,0,Math.PI/2);windowAt(K,-w/2,y,0,-Math.PI/2);windowAt(K,w*.15,y,-d/2,Math.PI)}
 K.roof(w,d,d*.34,H+.28,roofA,roofB);K.box(.55,1.4,.55,'#8f6a55',w*.27,H+1.25,-d*.18);K.box(.7,.16,.7,'#5d4a40',w*.27,H+2,-d*.18);
 for(let i=0;i<6;i++){const s=rr()<.5?-1:1;K.box(R(.4,1.4),.06,.05,'#7d6048',R(-w*.4,w*.4),R(.5,H),s*(d/2+.03),0,0,R(-.15,.15))}
 K.colB(0,0,w/2+.15,d/2+.15,H+2);return K}
const fronds=(K,x,y,z,n,len,c)=>{for(let i=0;i<n;i++){const a=i/n*6.283+rr()*.4,dr=R(.25,.65);const g=new THREE.PlaneGeometry(len,len*.42,6,1),p=g.attributes.position;
 for(let k=0;k<p.count;k++){const u=(p.getX(k)+len/2)/len;p.setZ(k,p.getY(k));p.setY(k,Math.sin(u*2.4)*len*.2-u*u*len*dr*.7)}p.needsUpdate=true;g.translate(len/2,0,0);const nn=g.attributes.normal;for(let k=0;k<nn.count;k++)nn.setXYZ(k,0,1,.2);
 const t=g.toNonIndexed(),uv=t.attributes.uv.clone();const gg=paint(t,c,.12);gg.setAttribute('uv',uv);gg.rotateY(a);gg.translate(x,y,z);K.leaf.push(gg)}};
const blob=(K,x,y,z,r,n,c1,c2,sz)=>{for(let i=0;i<n;i++){const a=rr()*6.283,b=rr(),q=Math.sqrt(1-b*b*.7)*r*R(.55,1);K.card(sz*R(.8,1.25),sz*R(.8,1.25),x+Math.cos(a)*q,y+(b-.35)*r*.9,z+Math.sin(a)*q,R(0,6.3),R(-1.45,-.5),R(-.5,.5),rr()<b?c2:c1)}};

const DEF={
 palm(){const K=Kit();let x=0,y=0,lean=R(.05,.11);for(let i=0;i<9;i++){K.cyl(.2-i*.008,.25-i*.008,.78,9,i%2?'#8a6a44':'#735636',x,y+.38,0,0,0,-lean*i*.55);x+=Math.sin(lean*i*.55)*.76;y+=Math.cos(lean*i*.55)*.74}
  fronds(K,x,y,0,9,3.3,'#4f8a2c');fronds(K,x,y+.22,0,6,2.4,'#78a936');for(let i=0;i<3;i++)K.rock(.2,'#6b4a22',x+Math.cos(i*2.1)*.26,y-.15,Math.sin(i*2.1)*.26,1,1.1,1,.1);K.colC(0,0,.34,6);return K},
 tree(){const K=Kit();K.cyl(.24,.42,3.2,8,'#6b4c30',0,1.6,0);for(let i=0;i<4;i++){const a=i*1.57+rr();K.cyl(.07,.15,1.9,6,'#6b4c30',Math.cos(a)*.55,3.15,Math.sin(a)*.55,-a,0,-.75)}
  for(let i=0;i<5;i++){const a=i*1.26,q=i?1.35:0;blob(K,Math.cos(a)*q,i?3.9:4.7,Math.sin(a)*q,1.35,15,'#3d6b23','#6d9a30',1.35)}
  for(let i=0;i<5;i++){const a=i*1.26+.5;K.box(.18,.16,1,'#5b4028',Math.cos(a)*.55,.08,Math.sin(a)*.55,-a+Math.PI/2)}K.colC(0,0,.48,6);return K},
 bush(){const K=Kit();blob(K,0,.55,0,.85,16,'#41702a','#7fa637',.9);return K},
 fern(){const K=Kit();fronds(K,0,.12,0,8,1.15,'#5c9330');return K},
 flower(){const K=Kit();blob(K,0,.25,0,.5,7,'#4d7d2c','#6d9a30',.5);for(let i=0;i<7;i++)K.rock(.07,i%2?'#d9577a':'#e8b53a',R(-.4,.4),R(.35,.55),R(-.4,.4),1,.6,1,.1,0);return K},
 rock(){const K=Kit();K.rock(.85,'#9a8f7e',0,.32,0,1.2,.75,1);K.rock(.4,'#877c6d',.9,.16,.35);K.rock(.24,'#a79a86',-.8,.1,.55);K.colC(0,0,.95,1.2);return K},
 bigrock(){const K=Kit();K.rock(1.9,'#8e8474',0,.9,0,1.2,.95,1,.3,2);K.rock(1.15,'#a0947f',1.7,.55,.6,1,.9,1,.3,2);K.rock(.7,'#7d7466',-1.9,.3,.8);K.colC(0,0,2.2,3);K.colC(1.8,.6,1.1,2);return K},
 drift(){const K=Kit();K.cyl(.2,.27,2.9,8,'#a58b6b',0,.2,0,.3,0,Math.PI/2);K.cyl(.07,.12,1.1,6,'#b39b7c',.5,.38,-.35,0,-.9);K.cyl(.05,.09,.8,6,'#93795c',-.6,.3,.3,0,1.1);return K},
 ruin(){const K=Kit();K.box(5,.4,1.4,'#8f8b76',0,.2,0);for(let i=0;i<3;i++){const x=-1.8+i*1.8,h=R(1.2,3.8);for(let y=0;y<h;y+=.5)K.cyl(.42,.44,.48,10,y%1?'#a29d86':'#94907b',x+R(-.04,.04),.65+y,0,R(0,1));K.box(1.05,.22,1.05,'#7f7b68',x,.78+h,0);blob(K,x+.2,.7+h,.25,.55,6,'#477527','#6f9b33',.6)}
  K.rock(.55,'#8c8873',1,.3,1.5);K.rock(.4,'#9a957e',-1.4,.25,1.9);K.colB(0,0,2.5,.7,3);return K},
 house0:()=>house('#d9c29a','#a8472c','#8c3722',6.2,5,2.8),
 house1:()=>house('#b9cdc7','#3f6676','#355665',5.4,4.8,2.7),
 house2:()=>house('#cf9a6e','#6d4a3a','#5c3d30',6,5.2,2.5,2),
 shack(){const K=Kit();for(const x of[-1.7,1.7])for(const z of[-1.3,1.3])K.cyl(.13,.16,1.1,7,'#4c3a28',x,.55,z);K.box(4,.18,3.2,'#6d5438',0,1.08,0);K.box(3.5,2,2.7,'#7a6448',0,2.15,0);for(let i=-8;i<=8;i++){K.box(.05,2,.04,'#4f3f2c',i*.2,2.15,1.37)}
  K.box(.85,1.5,.1,'#3c2c1c',-.7,1.95,1.38);windowAt(K,.85,2.3,1.35,0,.6,.55,'#58624a');K.roof(3.7,2.9,.95,3.15,'#6b6a3e','#58592f');K.box(1,.12,1.3,'#6d5438',-.7,.65,2.1,0,.55);K.colB(0,0,2,1.6,4);return K},
 stall(){const K=Kit();for(const x of[-1.4,1.4])for(const z of[-.8,.8])K.cyl(.07,.07,2.2,6,'#6e5139',x,1.1,z);K.box(2.9,.14,1.2,'#8b6a47',0,.95,.35);K.box(2.9,.8,.1,'#7a5b3c',0,.48,.9);
  for(let i=0;i<8;i++)K.box(.4,.08,2.1,i%2?'#e8dfc8':'#c0452f',-1.4+i*.4,2.28,0,0,.17);for(let i=0;i<14;i++)K.rock(.14,['#d8702a','#7f9d35','#c63f33','#e2bb42'][i%4],R(-1.2,1.2),1.14,R(0,.7),1,.85,1,.1,0);K.colB(0,0,1.5,.95,2.3);return K},
 barrel(){const K=Kit();for(const[x,z,c]of[[0,0,'#8a5a30'],[.85,.25,'#46685f']]){K.cyl(.38,.38,1,12,c,x,.5,z);for(const y of[.2,.8])K.cyl(.4,.4,.07,12,'#333029',x,y,z);K.cyl(.33,.33,.04,12,'#2c2118',x,1.01,z)}K.colC(.4,.1,.8,1.1);return K},
 crate(){const K=Kit();const one=(x,y,z,s,r)=>{K.box(s,s,s,'#b08a54',x,y,z,r);for(const d of[-1,1]){K.box(s*1.05,s*.13,s*1.05,'#7c5c35',x,y+d*s*.4,z,r)}K.box(s*.12,s*1.2,s*1.06,'#8a683d',x,y,z,r,0,.75)};one(0,.5,0,1,.2);one(1.05,.38,.2,.75,-.3);one(.2,1.35,-.05,.7,.6);K.colC(.35,.05,1.05,1.7);return K},
 well(){const K=Kit();K.cyl(1,1.08,.85,14,'#9a9184',0,.42,0);K.cyl(.75,.75,.04,14,'#173038',0,.87,0);for(let i=0;i<14;i++){const a=i/14*6.283;K.box(.32,.2,.28,i%2?'#a9a093':'#8b8275',Math.cos(a)*.9,.93,Math.sin(a)*.9,-a)}for(const x of[-.9,.9])K.cyl(.08,.08,2,7,'#6e5139',x,1.6,0);K.roof(1.8,1.3,.55,2.5,'#8c4a2e','#723a23');K.colC(0,0,1.15,2);return K},
 lamp(){const K=Kit();K.cyl(.09,.13,3.4,8,'#37332e',0,1.7,0);K.box(.9,.1,.1,'#37332e',.4,3.35,0);K.box(.38,.3,.38,'#2c2925',.8,3.14,0);K.glowBox(.3,.22,.3,'#ffd27a',.8,2.98,0);K.colC(0,0,.2,3);return K},
 cart(){const K=Kit();K.box(2.2,.18,1.3,'#8a6640',0,.75,0);for(const z of[-.65,.65]){K.box(2.2,.45,.1,'#775634',0,1,z);K.cyl(.52,.52,.14,12,'#4a3624',-.4,.52,z*1.2,0,Math.PI/2);K.cyl(.1,.1,.18,8,'#9d8c70',-.4,.52,z*1.2,0,Math.PI/2)}K.box(1.5,.1,.12,'#6e4f30',1.6,.7,.35,0,0,-.15);for(let i=0;i<5;i++)K.rock(.26,'#c2a66a',R(-.8,.8),1.05,R(-.4,.4),1,.8,1,.15);K.colB(0,0,1.3,.85,1.4);return K},
 boat(){const K=Kit();const sh=new THREE.Shape([[-2.2,-.75],[1.2,-.85],[2.5,0],[1.2,.85],[-2.2,.75]].map(p=>new THREE.Vector2(...p)));const g=new THREE.ExtrudeGeometry(sh,{depth:.62,bevelEnabled:true,bevelSize:.12,bevelThickness:.1,bevelSegments:2});g.rotateX(-Math.PI/2);g.translate(0,.12,0);K.solid.push(paint(g,'#3f7d8c'));
  K.box(3.7,.07,1.2,'#8b6a45',-.35,.88,0);for(const x of[-1.3,0,1])K.box(.28,.12,1.45,'#d8c8a4',x,.98,0);for(const z of[-.83,.83])K.box(3.4,.12,.12,'#e6dcc4',-.45,.93,z);K.cyl(.05,.05,2.6,6,'#9a7a50',-.5,1.1,.3,0,0,1.45);K.colB(0,0,2.4,1,1);return K},
 deadtree(){const K=Kit();K.cyl(.14,.4,3.6,7,'#58493a',0,1.8,0,0,0,.06);for(let i=0;i<6;i++){const a=i*2.4,y=1.8+i*.34;K.cyl(.025,.11,1.7-i*.12,5,'#63533f',Math.cos(a)*.55,y+.35,Math.sin(a)*.55,-a,0,-.95);K.cyl(.015,.05,.7,5,'#63533f',Math.cos(a)*1.15,y+.95,Math.sin(a)*1.15,-a,0,-.35)}
  for(let i=0;i<7;i++){K.card(.5,1.3,R(-1,1),R(2,3.4),R(-1,1),R(0,6),0,0,'#7c8f45')}K.colC(0,0,.42,4);return K},
 mangrove(){const K=Kit();for(let i=0;i<7;i++){const a=i*.9;K.cyl(.07,.1,1.7,6,'#51402c',Math.cos(a)*.55,.65,Math.sin(a)*.55,-a,0,.55)}K.cyl(.22,.3,1.8,8,'#51402c',0,2,0);for(let i=0;i<4;i++){const a=i*1.57;blob(K,Math.cos(a)*1,3.1+i%2*.4,Math.sin(a)*1,1.15,13,'#34552a','#5d7a31',1.15)}K.colC(0,0,.95,4);return K},
 reed(){const K=Kit();for(let i=0;i<16;i++){const x=R(-.8,.8),z=R(-.8,.8),h=R(.8,1.7);K.cyl(.015,.035,h,4,'#8d8f45',x,h/2,z,0,R(-.18,.18),R(-.18,.18));if(i%3===0)K.cyl(.07,.07,.34,6,'#5f3d22',x,h+.05,z)}return K},
 walk(){const K=Kit();for(let i=-6;i<=6;i++)K.box(.42,.1,2.2+R(-.1,.15),i%3?'#7b6143':'#674f37',i*.47,.17+R(-.015,.015),R(-.05,.05),R(-.04,.04));for(const x of[-2.8,0,2.8])for(const z of[-1.15,1.15])K.cyl(.11,.13,.75,7,'#4d3b29',x,.34,z);return K},
 mush(){const K=Kit();for(let i=0;i<5;i++){const x=R(-.7,.7),z=R(-.7,.7),h=R(.25,.75),r=h*R(.45,.65);K.cyl(.06,.09,h,6,'#d5cfae',x,h/2,z);K.cyl(.02,r,r*.6,10,'#7d9b4a',x,h+r*.18,z);K.glowBox(.07,.05,.07,'#b6ff6a',x,h+r*.5,z)}return K},
 hangar(){const K=Kit();for(let i=0;i<=12;i++){const a=i/12*Math.PI,x=Math.cos(a)*5,y=Math.sin(a)*3.8+.2;K.box(.28,1.42,11,i%2?'#8f9488':'#82877b',x,y,0,0,0,a);K.box(.38,1.46,.18,'#5e625a',x*1.01,y*1.01,5.4,0,0,a);K.box(.38,1.46,.18,'#5e625a',x*1.01,y*1.01,0,0,0,a)}
  K.box(9.2,3,.2,'#6e7268',0,1.7,-5.4);K.box(3.4,3.2,.22,'#4a4d45',-2.7,1.8,5.3);K.box(3.4,3.2,.22,'#545850',3,1.8,5.45);for(let i=0;i<5;i++)K.box(3.3,.1,.1,'#3a3d36',-2.7,.6+i*.6,5.45);K.box(9,.12,10.6,'#4e504a',0,.1,0);K.colB(0,0,5.1,5.6,4);return K},
 barrack(){const K=Kit();K.box(9,2.7,4.4,'#7d805c',0,1.55,0);K.box(9.3,.35,4.7,'#68665c',0,.17,0);K.roof(9,4.4,1.1,2.9,'#58604a','#49503d');for(const x of[-3.2,-1.4,1.8,3.4])windowAt(K,x,1.75,2.2,0,.75,.7,'#4e5540');K.box(1,1.9,.12,'#454b35',.2,1.3,2.23);
  for(const x of[-3,0,3])windowAt(K,x,1.75,-2.2,Math.PI,.75,.7,'#4e5540');K.colB(0,0,4.6,2.3,4);return K},
 tower(){const K=Kit();for(const x of[-1,1])for(const z of[-1,1]){K.cyl(.12,.17,5.2,7,'#5d4a34',x*1.1,2.6,z*1.1,0,z*.04,-x*.04)}for(const y of[1.4,3.1])for(const s of[-1,1]){K.box(2.9,.1,.1,'#54432f',0,y,s*1.12,0,0,s*.5);K.box(.1,.1,2.9,'#54432f',s*1.12,y,0,0,s*.5)}
  K.box(3.2,.22,3.2,'#6d5a40',0,5.1,0);for(const s of[-1,1]){K.box(3.2,.9,.14,'#77794f',0,5.65,s*1.55);K.box(.14,.9,3.2,'#6e7049',s*1.55,5.65,0)}for(const x of[-1,1])for(const z of[-1,1])K.cyl(.07,.07,1.9,6,'#5d4a34',x*1.45,6.1,z*1.45);K.roof(3.2,3.2,.8,7.05,'#55603f','#465033');K.glowBox(.5,.35,.5,'#fff2c0',1.1,6.2,1.1);K.colC(0,0,1.55,7);return K},
 sandbags(){const K=Kit();for(let r=0;r<3;r++)for(let i=0;i<7-r;i++){K.rock(.32,r%2?'#a8976a':'#b3a276',-1.8+i*.6+r*.3,.18+r*.26,R(-.04,.04),1.15,.55,.9,.08,1)}K.colB(0,0,2.1,.4,.9);return K},
 fence(){const K=Kit();for(const x of[-3,0,3]){K.cyl(.07,.08,2.3,7,'#6f706a',x,1.15,0);K.box(.4,.06,.06,'#6f706a',x,2.35,.15,0,-.6)}for(const y of[.35,.95,1.55,2.1])K.box(6,.035,.035,'#8b8c84',0,y,0);for(let i=-14;i<=14;i++){K.box(.025,2.4,.025,'#7d7e77',i*.205,1.2,0,0,0,.62);K.box(.025,2.4,.025,'#7d7e77',i*.205,1.2,0,0,0,-.62)}
  for(let i=0;i<14;i++)K.cyl(.19,.19,.035,9,'#5c5c55',-2.8+i*.43,2.38,0,0,0,Math.PI/2);K.colB(0,0,3.05,.16,2.4);return K},
 woodfence(){const K=Kit();for(const x of[-2,0,2])K.cyl(.1,.11,1.2,7,'#6b5136',x,.6,0);for(const y of[.42,.85])K.box(4.2,.13,.09,'#8c6d4a',0,y,0,0,0,R(-.025,.025));K.colB(0,0,2.1,.14,1.1);return K},
 container0:()=>container('#a8492f'),container1:()=>container('#2f6577'),container2:()=>container('#b58a2c'),
 wreck(){const K=Kit();K.box(4,.75,1.9,'#6d4a37',0,.78,0,0,0,.05);K.box(1.9,.8,1.75,'#7c5640',-.25,1.5,0,0,0,.06);K.box(1.5,.5,1.8,'#1e2426',-.25,1.58,0,0,0,.06);K.box(1.3,.1,1.7,'#5c3e2e',1.5,1.3,0,.1,0,.35);for(const x of[-1.35,1.35])for(const z of[-1,1])if(!(x>0&&z>0))K.cyl(.46,.46,.34,12,'#1c1a17',x,.4,z,0,Math.PI/2);for(let i=0;i<8;i++)K.rock(.14,'#4a3226',R(-2.6,2.6),.06,R(-1.6,1.6),1,.4,1,.3,0);K.colB(0,0,2.05,1.05,1.8);return K},
 warehouse(){const K=Kit();K.box(12,4.2,7.4,'#a06a4c',0,2.2,0);for(let i=-9;i<=9;i++)K.box(.12,4.2,7.52,'#8a5940',i*.62,2.2,0);K.roof(12,7.4,1.7,4.35,'#5f6b70','#4e5a5f');for(const x of[-3.2,2.8]){K.box(3,3,.12,'#3f4446',x,1.6,3.76);for(let i=0;i<7;i++)K.box(2.9,.07,.1,'#575d5f',x,.4+i*.4,3.84)}for(const x of[-5,0,5])windowAt(K,x,3.4,3.72,0,.8,.55,'#4e5a5f');K.colB(0,0,6.1,3.8,6);return K},
 crane(){const K=Kit();for(const x of[-2,2])for(const z of[-1.6,1.6]){K.box(.42,9,.42,'#d09a24',x,4.5,z);K.box(1,.5,.9,'#3a362e',x,.25,z)}for(const y of[3,6,8.8])for(const z of[-1.6,1.6])K.box(4.4,.22,.22,'#b8861d',0,y,z);for(const x of[-2,2])for(const y of[3,6,8.8])K.box(.22,.22,3.4,'#b8861d',x,y,0);
  K.box(13,.5,.7,'#d09a24',2.5,9.3,0);K.box(13,.18,.18,'#b8861d',2.5,10.2,0);for(let i=0;i<10;i++)K.box(.12,1.2,.12,'#b8861d',-3+i*1.25,9.75,0,0,0,i%2?.7:-.7);K.box(1.7,1.5,1.5,'#c9c2ac',-2.6,8.5,0);K.cyl(.03,.03,4,4,'#222',7,7.2,0);K.box(.9,.6,.9,'#a33a28',7,5,0);for(const x of[-2,2])for(const z of[-1.6,1.6])K.colC(x,z,.55,9);return K},
 bollard(){const K=Kit();K.cyl(.22,.3,.7,10,'#2f302f',0,.35,0);K.cyl(.34,.24,.2,10,'#3d3e3c',0,.76,0);for(let i=0;i<3;i++)K.cyl(.42-i*.02,.42-i*.02,.09,12,'#b99a62',.95,.06+i*.09,.2);K.colC(0,0,.34,.9);return K},
 spike(){const K=Kit();K.cyl(0,.85,R(2.2,3.6),6,'#2b2321',0,1.2,0,R(0,6),R(-.15,.15),R(-.15,.15));K.cyl(0,.5,1.6,5,'#362b28',.85,.6,.25,0,0,-.35);K.cyl(0,.35,1,5,'#3d322d',-.7,.4,.45,0,0,.4);K.rock(.5,'#2e2624',0,.2,.7);K.glowBox(.12,.05,.7,'#ff6a1a',.35,.06,1);K.colC(0,0,.95,3);return K},
 lavarock(){const K=Kit();K.rock(1.15,'#292220',0,.5,0,1.15,.8,1,.35,2);K.rock(.55,'#3a2f2b',1.1,.26,.5);for(let i=0;i<5;i++){const a=R(0,6.3);K.glowBox(.07,R(.3,.7),.07,'#ff5a14',Math.cos(a)*1.05,R(.3,.8),Math.sin(a)*.95,a)}K.colC(0,0,1.35,1.6);return K},
 burnt(){const K=Kit();K.cyl(.1,.34,2.9,6,'#201b19',0,1.45,0,0,0,.1);for(let i=0;i<4;i++){const a=i*1.9;K.cyl(.02,.09,1.2,5,'#261f1c',Math.cos(a)*.4,1.6+i*.34,Math.sin(a)*.4,-a,0,-.9)}K.glowBox(.09,.3,.09,'#ff7a22',.22,.35,.14);K.colC(0,0,.34,3);return K},
 pod(){const K=Kit();K.rock(.95,'#6b2f39',0,.85,0,1,1.35,1,.16,2);K.rock(.5,'#8a3d44',.8,.36,.3,1,1.1,1,.18,1);for(let i=0;i<7;i++){const a=i*.9;K.cyl(.04,.17,1.7,5,'#4a2229',Math.cos(a)*1.15,.14,Math.sin(a)*1.15,-a,0,1.45)}for(let i=0;i<6;i++){const a=R(0,6.3),y=R(.5,1.6);K.glowBox(.13,.13,.13,'#ff9a3a',Math.cos(a)*.86,y,Math.sin(a)*.86,a)}K.colC(0,0,1.05,2.2);return K},
 bones(){const K=Kit();for(let i=0;i<9;i++)K.cyl(.05,.05,R(.4,.9),5,'#d8ccae',R(-.9,.9),.07,R(-.9,.9),R(0,6),0,Math.PI/2);K.rock(.22,'#ded2b4',.2,.2,.1,1,.9,1,.1,1);return K},
 // refugio
 tent(){const K=Kit();const sh=new THREE.Shape([[-1.8,0],[1.8,0],[0,2.1]].map(p=>new THREE.Vector2(...p)));const g=new THREE.ExtrudeGeometry(sh,{depth:3.4,bevelEnabled:false});g.translate(0,0,-1.7);K.solid.push(paint(g,'#5d6e45'));
  K.box(.1,.1,3.7,'#c9b98d',0,2.15,0);const d=new THREE.ShapeGeometry(new THREE.Shape([[-.75,0],[.75,0],[0,1.5]].map(p=>new THREE.Vector2(...p))));d.translate(0,.02,1.72);K.solid.push(paint(d,'#232a1b'));for(const x of[-2.2,2.2])for(const z of[-1.7,1.7]){K.cyl(.03,.03,2.3,4,'#d8cba6',x*.62,.95,z,0,0,x>0?.72:-.72);K.cyl(.06,.04,.25,5,'#6b5136',x,.1,z)}K.box(1.4,.18,.7,'#8a5a3c',2.9,.1,.9,.4);K.colB(0,0,1.85,1.75,2.1);return K},
 fire(){const K=Kit();for(let i=0;i<10;i++){const a=i/10*6.283;K.rock(.19,'#6f6a61',Math.cos(a)*.7,.1,Math.sin(a)*.7,1,.7,1,.2,0)}for(let i=0;i<4;i++)K.cyl(.09,.11,1,6,'#4a3020',0,.16+i*.04,0,i*.8,0,1.4);K.glowBox(.3,.5,.3,'#ff9526',0,.45,0,.4);K.glowBox(.18,.75,.18,'#ffd24a',.05,.55,.04,1.1);for(const x of[-1.7,1.7])K.cyl(.19,.19,1.5,9,'#7d5c3c',x,.19,0,0,Math.PI/2);K.colC(0,0,.75,.6);return K},
 wall(){const K=Kit();for(let i=-7;i<=7;i++){const h=R(2.1,2.5);K.cyl(.2,.22,h,7,i%2?'#8a6a45':'#755839',i*.4,h/2,R(-.04,.04));K.cyl(0,.2,.35,7,'#9d7d54',i*.4,h+.17,0)}for(const y of[.6,1.7])K.box(6.2,.18,.12,'#59432c',0,y,.25);K.colB(0,0,3.05,.28,2.5);return K},
 turret(){const K=Kit();for(let i=0;i<10;i++){const a=i/10*6.283;K.rock(.35,'#ab9a6e',Math.cos(a)*.95,.22,Math.sin(a)*.95,1.2,.6,.9,.1,1)}K.cyl(.13,.3,1.4,8,'#4a4c46',0,.7,0);K.box(.9,.55,.7,'#5d6150',0,1.6,0);K.cyl(.07,.07,1.5,8,'#26272a',1,1.65,.14,0,0,Math.PI/2);K.cyl(.07,.07,1.5,8,'#26272a',1,1.65,-.14,0,0,Math.PI/2);K.box(.4,.4,.9,'#6d6038',-.15,1.45,.55);K.colC(0,0,1.25,2);return K},
 farm(){const K=Kit();K.box(5.4,.16,4.2,'#5b3e26',0,.08,0);for(const x of[-2.75,2.75])K.box(.18,.32,4.4,'#8a6a45',x,.16,0);for(const z of[-2.15,2.15])K.box(5.6,.32,.18,'#8a6a45',0,.16,z);for(let r=0;r<4;r++){K.box(5,.12,.45,'#4a311d',0,.2,-1.5+r);for(let i=0;i<9;i++){const x=-2.2+i*.55;K.card(.55,.55,x,.5,-1.5+r,R(0,3),0,0,'#6fa233');K.card(.55,.55,x,.5,-1.5+r,R(3,6),0,0,'#85b53c');if(r%2)K.rock(.1,'#c8552f',x+.1,.45,-1.4+r,1,1,1,.1,0)}}return K},
 workshop(){const K=Kit();K.box(5,.2,4,'#6f6a60',0,.1,0);for(const x of[-2.3,2.3])for(const z of[-1.8,1.8])K.cyl(.12,.12,2.8,7,'#55442f',x,1.5,z);K.box(5.3,.14,4.4,'#7d4a34',0,3,0,0,.1);for(let i=-6;i<=6;i++)K.box(.1,.08,4.45,'#8f5a40',i*.42,3.1,0,0,.1);K.box(4.4,1.8,.16,'#7a6448',0,1.1,-1.8);K.box(2.6,.16,1,'#8b6a45',-.6,1,-1.1);for(const x of[-1.8,.6])K.box(.14,.9,.8,'#5d4a34',x,.55,-1.1);for(let i=0;i<5;i++)K.box(.1,.55,.07,'#b8b6ac',-1.7+i*.45,1.75,-1.68,0,0,R(-.4,.4));for(let i=0;i<4;i++)K.cyl(.45,.45,.24,12,'#201d1a',1.7,.34+i*.25,.6);K.box(.7,.45,.45,'#b3392b',-1,1.32,-1.1);K.colB(0,-1.4,2.5,.6,2.8);K.colC(1.7,.6,.55,1.2);return K},
 infirmary(){const K=Kit();K.box(4.6,2.1,3.4,'#e6e1d2',0,1.15,0);K.roof(4.6,3.4,.9,2.25,'#d8d2c0','#c4bda8');K.box(1,1.6,.1,'#6d7f7c',-1,1,1.73);K.box(1.1,.34,.08,'#c23327',1,1.45,1.74);K.box(.34,1.1,.08,'#c23327',1,1.45,1.75);K.box(1,.07,.3,'#c23327',0,3.2,0);K.colB(0,0,2.35,1.75,3.2);return K},
 quarters:()=>house('#b5905f','#6f7d4a','#5d6a3d',5.4,4.2,2.4),
 radio(){const K=Kit();K.box(2.2,1.5,1.8,'#7d805c',0,.75,0);K.roof(2.2,1.8,.4,1.55,'#55603f','#465033');for(let i=0;i<9;i++){const w=1-i*.095;K.box(w,.08,.08,i%2?'#c23327':'#e4ded0',1.9,.6+i*.75,0);for(const s of[-1,1])K.cyl(.045,.045,.9,5,i%2?'#c23327':'#e4ded0',1.9+s*w*.46,.5+i*.75,0,0,0,s*.065)}K.cyl(.55,.55,.07,14,'#d5d2c8',1.6,5.4,.3,0,1.2);K.glowBox(.16,.16,.16,'#ff4030',1.9,7.35,0);K.colB(0,0,1.15,.95,1.8);K.colC(1.9,0,.6,7);return K},
 flag(){const K=Kit();K.cyl(.45,.6,.3,10,'#8b8173',0,.15,0);K.cyl(.07,.09,4.6,8,'#c9c4b4',0,2.4,0);K.rock(.14,'#d8b45a',0,4.78,0,1,1,1,.05,1);K.colC(0,0,.35,4);return K},
};
// ---------- muralla del refugio: tres materiales, dañada y derribada ----------
function palWood(bad){const K=Kit();for(let i=-5;i<=5;i++){if(bad&&(i===1||i===-3))continue;const h=R(1.85,2.2)*(bad&&Math.abs(i)<3?R(.45,.8):1),t=bad?R(-.16,.16):R(-.03,.03);K.cyl(.19,.21,h,7,i%2?'#8a6a45':'#755839',i*.4,h/2,R(-.04,.04),0,0,t);K.cyl(0,.19,.32,7,'#9d7d54',i*.4-Math.sin(t)*h/2,h+.14,0,0,0,t)}
 for(const y of[.55,1.45])K.box(4.5,.16,.12,'#59432c',0,y,-.24,0,0,bad&&y>1?.13:0);for(const x of[-1.5,1.5])K.box(.14,1.7,.14,'#4f3a26',x,.75,-.62,0,.42);K.colB(0,0,2.25,.3,1.6);return K}
function palScrap(bad){const K=Kit(),C=['#7d8a86','#8a5a3f','#5f7480','#9a8a62','#6d6f66','#7c4a3a'];for(const x of[-2.2,0,2.2])K.box(.24,2.45,.24,'#55442f',x,1.22,-.14);
 for(let i=0;i<4;i++){if(bad&&i===2)continue;const x=-1.65+i*1.1,h=R(1.9,2.25)*(bad?R(.6,.95):1),c=C[rr()*6|0],t=bad?R(-.2,.2):R(-.02,.02);K.box(1.14,h,.1,c,x,h/2,R(0,.07),0,0,t);for(let k=-2;k<=2;k++)K.box(.05,h-.1,.04,c,x+k*.22,h/2,.12,0,0,t)}
 K.box(4.5,.13,.1,'#3c3a34',0,1.7,.17,0,0,bad?-.1:.012);K.box(1.2,.5,.07,'#b8a24a',R(-1,1),R(.7,1.2),.19,0,0,R(-.2,.2));for(const x of[-1.3,1.4])K.cyl(.38,.38,.24,10,'#23221f',x,.38,.28,0,Math.PI/2);
 for(let i=0;i<22;i++)K.box(.04,.28,.04,'#a8a69c',-2.15+i*.205,2.34,-.05,0,0,i%2?.7:-.7);K.colB(0,0,2.25,.32,1.6);return K}
function palBlock(bad){const K=Kit();for(let r=0;r<3;r++)for(let i=0;i<3;i++){if(bad&&r===2&&i!==0)continue;const w=1.46,x=-1.48+i*1.48;K.box(w,.66,.62,(i+r)%2?'#a7a398':'#98948a',x+(bad?R(-.08,.08):0),.34+r*.68,bad?R(-.08,.08):0,bad?R(-.06,.06):0)}
 if(!bad){K.box(4.46,.14,.74,'#7d796f',0,2.11,0);for(let i=0;i<9;i++){K.box(.2,.02,.76,i%2?'#e6b23c':'#2c2b27',-1.9+i*.475,2.19,0,.4)}}
 for(let i=0;i<13;i++){if(bad&&i%3===0)continue;K.cyl(.19,.19,.025,8,'#77766f',-2.04+i*.34,bad?1.55:2.42,0,0,0,Math.PI/2+(i%2?.35:-.35))}
 for(const x of[-2.2,2.2])K.box(.18,2.35,.8,'#6c685f',x,1.17,0);if(bad)for(let i=0;i<6;i++)K.rock(R(.12,.26),'#98948a',R(-1.8,1.8),.12,R(.4,.9),1,.7,1,.3,0);K.colB(0,0,2.25,.34,1.6);return K}
// valla baja de estacas (nivel 1): acogedora, apenas frena
function palFence(bad){const K=Kit();for(const x of[-2.1,-.7,.7,2.1])K.cyl(.09,.11,1.15,7,'#7a5c3b',x,.56,0,0,0,bad&&x>0?R(-.3,.3):R(-.04,.04));for(const y of[.42,.84])K.box(4.35,.11,.08,'#94734c',0,y,.04,0,0,bad&&y>.5?.1:R(-.015,.015));
 for(let i=-7;i<=7;i++){if(bad&&(i%3===0))continue;const h=R(.78,.98);K.box(.13,h,.05,i%2?'#a2825a':'#8d6e49',i*.285,h/2+.08,.1,0,0,R(-.05,.05))}K.rock(.18,'#9a8f7e',-2.1,.07,.16,1,.7,1,.2,0);K.colB(0,0,2.25,.24,1.1);return K}
// hormigon reforzado con linea electrica (nivel 5)
function palElec(bad){const K=palBlock(bad);for(const x of[-2.2,0,2.2]){K.box(.1,1.15,.1,'#3d4346',x,2.75,0);for(const y of[2.62,2.98,3.3]){K.cyl(.07,.07,.1,6,'#d8d2c0',x,y,.1,0,Math.PI/2);if(!bad)K.glowBox(.06,.06,.06,'#7fe6ff',x,y,.18)}}
 for(const y of[2.62,2.98,3.3])K.box(bad&&y>3?2.2:4.45,.03,.03,'#9aa4a8',bad&&y>3?-1.1:0,y,.12,0,0,bad&&y>3?-.12:0);K.box(.5,.34,.05,'#e6b23c',1.1,1.55,.35);K.box(.1,.26,.06,'#2c2b27',1.1,1.55,.36,0,0,.5);return K}
Object.assign(DEF,{pal0:()=>palFence(false),pal0d:()=>palFence(true),pal4:()=>palElec(false),pal4d:()=>palElec(true)});
Object.assign(DEF,{pal1:()=>palWood(false),pal1d:()=>palWood(true),pal2:()=>palScrap(false),pal2d:()=>palScrap(true),pal3:()=>palBlock(false),pal3d:()=>palBlock(true),
 palx(){const K=Kit();for(let i=0;i<9;i++)K.cyl(.14,.17,R(.6,1.5),6,i%2?'#6e5436':'#5b4630',R(-1.9,1.9),R(.1,.26),R(-.6,.6),R(0,6),R(-.2,.2),Math.PI/2);for(const x of[-2.15,2.15])K.cyl(.2,.22,R(.5,1.1),7,'#755839',x,.4,0,0,0,R(-.2,.2));for(let i=0;i<5;i++)K.rock(R(.12,.24),'#7d776a',R(-1.7,1.7),.1,R(-.5,.5),1,.6,1,.3,0);return K},
 // torre de vigilancia
 watch(){const K=Kit();for(const x of[-1,1])for(const z of[-1,1]){K.cyl(.11,.14,3.5,7,'#6e5436',x*1.02,1.65,z*1.02,0,-z*.075,x*.075)}for(const s of[-1,1]){K.box(2.4,.09,.09,'#59432c',0,1.5,s*1,0,0,s*.62);K.box(.09,.09,2.4,'#59432c',s*1,1.5,0,0,s*.62)}
  K.box(2.5,.16,2.5,'#8a6a45',0,3.02,0);for(let i=-5;i<=5;i++)K.box(.19,.03,2.5,i%2?'#7d5f3d':'#93714a',i*.225,3.12,0);for(const s of[-1,1]){K.box(2.5,.1,.1,'#59432c',0,3.78,s*1.2);K.box(.1,.1,2.5,'#59432c',s*1.2,3.78,0);K.box(2.4,.34,.06,'#6d6038',0,3.34,s*1.21)}
  for(const x of[-1,1])for(const z of[-1,1])K.box(.1,2.1,.1,'#59432c',x*1.2,4.12,z*1.2);K.box(2.8,.1,1.05,'#5f6b45',0,5.3,-1.05,0,-.22);K.box(2.55,.09,.09,'#59432c',0,5.18,1.2);
  for(let i=0;i<7;i++)K.box(.5,.05,.07,'#8a6a45',0,.4+i*.4,1.36-i*.045);K.glowBox(.2,.26,.2,'#ffcf6a',1.2,4.95,1.2);for(const x of[-.75,.8])K.rock(.24,'#ab9a6e',x,3.3,-.82,1.3,.7,.8,.15,1);K.colC(0,0,1.25,2.4);return K},
 gatepost(){const K=Kit();K.cyl(.24,.29,2.9,8,'#5d4630',0,1.45,0);K.box(.62,.18,.62,'#8a6a45',0,2.96,0);K.glowBox(.22,.3,.22,'#ffb44a',0,3.22,0);K.cyl(0,.24,.2,4,'#3c3a34',0,3.47,0);K.colC(0,0,.3,2.6);return K},
 door(){const K=Kit();for(let i=0;i<9;i++)K.box(.41,1.95-(i%2)*.08,.14,i%2?'#7d5f3d':'#8e6e48',.24+i*.43,1.02,0);for(const y of[.42,1.62])K.box(3.9,.15,.07,'#3c3a34',1.97,y,.11);K.box(4.1,.12,.06,'#3c3a34',1.97,1.02,.12,0,0,.29);for(const y of[.42,1.62])K.cyl(.09,.09,.3,7,'#27261f',.08,y,.08);return K},
 doorsteel(){const K=Kit();K.box(3.92,1.95,.12,'#5f6a6c',1.98,1.03,0);for(let i=0;i<8;i++)K.box(.07,1.85,.05,'#4a5456',.35+i*.47,1.03,.09);for(const y of[.14,1.93])K.box(3.98,.17,.19,'#33302a',1.98,y,0);K.box(4.1,.13,.05,'#33302a',1.98,1.03,.13,0,0,.42);K.box(1.1,.44,.03,'#e6b23c',2,1.4,.14);for(let i=0;i<3;i++)K.box(.12,.46,.035,'#2c2b27',1.65+i*.35,1.4,.145,0,0,.5);return K},
 col8(){const K=Kit();K.colB(0,0,4,.3,1.6);return K},col4(){const K=Kit();K.colB(0,0,2,.3,1.6);return K}});
// ---------- refugio: puesto de mando (niveles 1-5), vida del campamento, trampas y maquinas ----------
const flagCloth=(K,x,h,z,c='#e8663a')=>{K.cyl(.06,.08,h,7,'#8a8578',x,h/2,z);K.box(1.15,.62,.05,c,x+.62,h-.36,z,0,0,-.06);K.box(.5,.3,.055,'#e9dfc6',x+.5,h-.36,z,0,0,-.06);K.rock(.11,'#d8b45a',x,h+.08,z,1,1,1,.05,0)};
const bags=(K,cx,cz,n,ry=0)=>{const c=Math.cos(ry),s=Math.sin(ry);for(let r=0;r<2;r++)for(let i=0;i<n-r;i++){const d=(i-(n-r-1)/2)*.58;K.rock(.3,r?'#a8976a':'#b5a478',cx+d*c,.17+r*.25,cz-d*s,1.15,.55,.9,.08,1)}};
const HQB={
 hq1(){const K=Kit();K.box(6.4,.12,4.8,'#8a6f4e',0,.06,0);for(let i=-7;i<=7;i++)K.box(.4,.03,4.8,i%2?'#7c6142':'#947755',i*.43,.135,0);
  for(const x of[-2.9,2.9]){K.cyl(.1,.12,2.9,7,'#6e5139',x,1.45,1.9);K.cyl(.1,.12,2.2,7,'#6e5139',x,1.1,-2)}
  for(let i=-6;i<=6;i++){K.box(.5,.08,2.5,i%2?'#d9c9a0':'#c4b184',i*.49,3.1,-.95,0,-.36);K.box(.5,.08,2.45,i%2?'#d9c9a0':'#c4b184',i*.49,3.12,1.12,0,.24)}K.box(6.5,.12,.16,'#7c5c35',0,3.52,.1);
  K.box(5.9,1.7,.08,'#b6a276',0,1.15,-2.05);for(const s of[-1,1])K.box(.08,1.5,1.9,'#a8956c',s*2.95,1.05,-1.1);
  K.box(2.3,.12,1.25,'#8b6a47',-.4,1.02,.1);for(const x of[-1.4,.6])for(const z of[-.35,.55])K.box(.12,.9,.12,'#5d4a34',x,.57,z);K.box(1.7,.025,.9,'#e9dfc6',-.45,1.095,.1,.06);K.box(.5,.03,.3,'#7fa39a',-.8,1.115,0,.4);K.box(.14,.1,.14,'#e8663a',-.1,1.15,.25);K.cyl(.07,.07,.2,8,'#9a9184',.45,1.19,-.15);
  K.box(.9,.6,.5,'#55604a',1.9,1.28,-1.35);K.box(1.1,.75,.7,'#8a683d',1.9,.52,-1.35);K.glowBox(.16,.1,.04,'#8ff0a0',1.65,1.38,-1.08);K.glowBox(.1,.1,.04,'#ffb44a',2.1,1.38,-1.08);K.cyl(.015,.015,1.1,4,'#33302a',2.25,2.1,-1.4);
  K.box(.8,.7,.8,'#b08a54',-2.2,.48,-1.3,.2);K.box(.65,.55,.65,'#9a7748',-2.15,1.11,-1.3,-.3);K.box(.2,.28,.2,'#2c2925',0,2.72,1.5);K.glowBox(.16,.2,.16,'#ffc766',0,2.52,1.5);flagCloth(K,3.6,4.6,1.4);K.colB(0,-.4,3.1,1.9,2.4);return K},
 hq2(){const K=Kit();K.box(6.6,.35,5,'#8b8173',0,.17,0);for(let r=0;r<7;r++){const y=.5+r*.32;for(const z of[-2,2])K.cyl(.17,.17,6.3,8,r%2?'#8a6a45':'#78593a',0,y,z,0,0,Math.PI/2);for(const x of[-2.95,2.95])K.cyl(.17,.17,4.5,8,r%2?'#80613f':'#8f6f49',x,y+.1,0,0,Math.PI/2)}
  K.box(5.7,2.2,3.8,'#6b5136',0,1.5,0);K.box(1.15,1.9,.14,'#4d301b',0,1.28,2.16);K.box(.1,.1,.1,'#d8b45a',.36,1.25,2.26);windowAt(K,-1.75,1.6,2.14,0,.85,.75,'#7f9a8a');windowAt(K,1.75,1.6,2.14,0,.85,.75,'#7f9a8a');windowAt(K,2.95,1.6,0,Math.PI/2,.8,.75,'#7f9a8a');
  K.roof(6.1,4.5,1.5,2.75,'#8c5a34','#744626');K.box(3,.12,1.3,'#6d5438',0,2.55,2.75,0,.26);for(const x of[-1.35,1.35]){K.cyl(.08,.09,2.1,7,'#5d4630',x,1.35,3.2);K.box(.18,.24,.18,'#2c2925',x*1.0,2.08,3.36);K.glowBox(.15,.19,.15,'#ffc766',x,1.9,3.36)}K.box(3.2,.18,1.2,'#7b6143',0,.35,2.9);
  K.box(1.5,.38,.08,'#e9dfc6',0,2.42,3.35);K.box(1.3,.09,.09,'#e8663a',0,2.42,3.36);K.box(.6,1.5,.6,'#8f6a55',2,3.5,-1);flagCloth(K,3.9,5.2,1.8);K.colB(0,0,3.15,2.25,3.6);return K},
 hq3(){const K=house('#a98f66','#5f6d73','#4f5c62',6.4,4.6,2.35,2);for(const[x,y,w,c]of[[-2.3,3.9,1.2,'#8a5a3f'],[1.9,1,1.4,'#6f8186'],[2.6,3.2,.8,'#9a8a62']])K.box(w,.8,.06,c,x,y,2.35,0,0,R(-.08,.08));
  K.box(6.8,.14,1.15,'#7b6143',0,2.62,2.85);for(let i=-6;i<=6;i++)K.box(.08,.75,.08,'#59432c',i*.55,3.05,3.38);K.box(6.8,.09,.1,'#59432c',0,3.45,3.38);for(const x of[-3.2,3.2])K.cyl(.09,.1,2.4,7,'#55442f',x,1.4,3.3);
  K.cyl(.045,.06,3.2,6,'#8a8578',-2.2,7.1,0);for(let i=0;i<4;i++)K.box(1.1-i*.2,.04,.04,'#8a8578',-2.2,7.4+i*.36,0);K.glowBox(.12,.12,.12,'#ff4030',-2.2,8.75,0);K.cyl(.5,.5,.06,14,'#d5d2c8',1.4,6.2,.9,0,1.1);
  for(const x of[-1.9,1.9]){K.box(.2,.26,.2,'#2c2925',x,2.28,3.35);K.glowBox(.16,.2,.16,'#ffc766',x,2.08,3.35)}flagCloth(K,4.1,6,2.2);bags(K,-2.4,3.9,4);K.colB(0,0,3.35,2.45,6);return K},
 hq4(){const K=Kit();K.box(7.4,.35,5.6,'#6f6a60',0,.17,0);K.box(6.8,2.9,4.8,'#9d998e',0,1.75,0);for(const x of[-3.4,-1.15,1.15,3.4])K.box(.32,3,.34,'#827e73',x,1.75,2.42);K.box(7.1,.28,5.1,'#7d796f',0,3.35,0);
  for(const s of[-1,1]){K.box(7.1,.55,.28,'#8f8b80',0,3.75,s*2.4);K.box(.28,.55,4.6,'#8f8b80',s*3.4,3.75,0)}K.box(1.3,2.1,.16,'#4a5456',0,1.4,2.45);K.box(1.3,.12,.18,'#e6b23c',0,2.2,2.47);for(const x of[-2.25,2.25]){K.box(1.5,.42,.1,'#2c2b27',x,2.15,2.46);K.glowBox(1.3,.22,.04,'#ffbe5c',x,2.15,2.52)}
  for(let i=0;i<14;i++)K.box(.26,.02,.5,i%2?'#e6b23c':'#2c2b27',-3.25+i*.5,3.5,2.5,.5);bags(K,-2.3,3.35,5);bags(K,2.3,3.35,5);K.box(2.2,1.4,1.9,'#6d7260',-1.6,4.2,-.9);K.box(2.4,.18,2.1,'#55594b',-1.6,4.98,-.9);K.glowBox(1.3,.3,.05,'#bff0e0',-1.6,4.4,.07);
  K.cyl(.05,.07,3.4,6,'#8a8578',.9,5.2,-1.6);K.cyl(.75,.75,.08,16,'#d5d2c8',2,4.6,-.9,0,1);K.glowBox(.12,.12,.12,'#ff4030',.9,6.95,-1.6);flagCloth(K,4.2,6.2,2.2);K.colB(0,0,3.55,2.65,4);return K},
 hq5(){const K=HQB.hq4();for(const x of[-1,1])for(const z of[-1,1])K.box(.26,4.4,.26,'#4a5456',1.5+x*1.15,5.6,-.7+z*1.15);for(const y of[4.9,6.4])for(const s of[-1,1]){K.box(2.4,.09,.09,'#3d4346',1.5,y,-.7+s*1.15,0,0,s*.55);K.box(.09,.09,2.4,'#3d4346',1.5+s*1.15,y,-.7,0,s*.55)}
  K.box(3,.2,3,'#5f6a6c',1.5,7.7,-.7);for(const s of[-1,1]){K.box(3,.75,.14,'#6d7260',1.5,8.15,-.7+s*1.45);K.box(.14,.75,3,'#666b59',1.5+s*1.45,8.15,-.7)}for(const x of[-1,1])for(const z of[-1,1])K.cyl(.07,.07,1.5,6,'#3d4346',1.5+x*1.35,8.7,-.7+z*1.35);K.roof(2.9,2.9,.7,9.4,'#7d4030','#6a3326');
  K.cyl(.34,.28,.45,12,'#d5d2c8',2.6,8.8,.55,0,Math.PI/2);K.glowBox(.46,.46,.06,'#fff6d0',2.6,8.8,.82);flagCloth(K,-3.2,7.6,-1.8);K.box(1.5,1.5,.06,'#e8663a',-2.2,1.5,2.62);K.box(1.2,.16,.07,'#e9dfc6',-2.2,1.7,2.63);K.box(1.2,.16,.07,'#e9dfc6',-2.2,1.25,2.63);return K}};
Object.assign(DEF,HQB,{
 lantern(){const K=Kit();K.cyl(.06,.09,2,7,'#5d4630',0,1,0);K.box(.5,.07,.07,'#5d4630',.2,1.95,0);K.cyl(.012,.012,.18,4,'#33302a',.4,1.84,0);K.box(.24,.05,.24,'#2c2925',.4,1.76,0);K.box(.15,.22,.15,'#d9a850',.4,1.6,0);K.glowBox(.18,.25,.18,'#ffc766',.4,1.6,0);K.box(.24,.05,.24,'#2c2925',.4,1.45,0);for(let i=0;i<3;i++)K.rock(.13,'#9a8f7e',Math.cos(i*2.1)*.2,.06,Math.sin(i*2.1)*.2,1,.7,1,.2,0);K.colC(0,0,.13,1.9);return K},
 tentA(){const K=Kit();const tri=(w,h,d,c,z=0)=>{const g=new THREE.ExtrudeGeometry(new THREE.Shape([[-w,0],[w,0],[0,h]].map(p=>new THREE.Vector2(...p))),{depth:d,bevelEnabled:false});g.translate(0,0,z-d/2);K.solid.push(paint(g,c))};tri(1.25,1.45,2.5,'#b8603e');tri(1.27,1.47,.22,'#e9dfc6',-.7);tri(.5,1,.04,'#2a1d16',1.27);K.box(.08,.08,2.8,'#c9b98d',0,1.48,0);for(const x of[-1.5,1.5])for(const z of[-1.2,1.2])K.cyl(.025,.025,1.6,4,'#d8cba6',x*.62,.68,z,0,0,x>0?.72:-.72);K.box(.9,.1,1.5,'#3f7d8c',.2,.07,1.75,.2);K.colB(0,0,1.25,1.3,1.4);return K},
 tentB(){const K=Kit();const g=new THREE.CylinderGeometry(1.2,1.2,2.4,16,1,false,-Math.PI/2,Math.PI);g.rotateX(-Math.PI/2);K.solid.push(paint(g,'#3f6f70'));for(const z of[-1.2,0,1.2]){const t=new THREE.TorusGeometry(1.22,.04,5,16,Math.PI);t.translate(0,0,z);K.solid.push(paint(t,'#e9dfc6'))}const d=new THREE.CircleGeometry(.75,12,0,Math.PI);d.translate(0,.02,1.23);K.solid.push(paint(d,'#17282a'));K.box(.6,.35,.45,'#e6b23c',1.6,.18,.6,.4);K.colB(0,0,1.25,1.25,1.2);return K},
 pot(){const K=Kit();for(let i=0;i<3;i++){const a=i*2.094;K.cyl(.035,.035,1.65,5,'#3c3a34',Math.cos(a)*.42,.76,Math.sin(a)*.42,-a,0,.52)}K.cyl(.012,.012,.55,4,'#33302a',0,1.22,0);K.cyl(.27,.2,.32,12,'#2b2a27',0,.8,0);K.cyl(.24,.24,.04,12,'#a86a34',0,.97,0);return K},
 clothes(){const K=Kit();for(const x of[-1.7,1.7]){K.cyl(.06,.08,1.8,6,'#6e5139',x,.9,0);K.box(.08,.08,.5,'#6e5139',x,1.78,0)}K.box(3.4,.025,.025,'#d8cba6',0,1.74,0);for(const[x,w,h,c]of[[-1.15,.6,.72,'#c0452f'],[-.35,.48,.55,'#e8dfc8'],[.35,.5,.82,'#3f7d8c'],[1.15,.65,.6,'#d8a83a']])K.box(w,h,.035,c,x,1.73-h/2,0,0,R(-.12,.12));K.colB(0,0,1.75,.1,.5);return K},
 table(){const K=Kit();K.box(1.7,.1,1,'#9a7750',0,.82,0);for(const x of[-.7,.7])for(const z of[-.35,.35])K.box(.1,.8,.1,'#5d4a34',x,.4,z);for(const[x,z]of[[-.2,.95],[.55,-.9],[-1.25,-.1]]){K.cyl(.24,.2,.46,10,'#7d5c3c',x,.23,z)}for(const[x,z,c]of[[-.4,.1,'#c0452f'],[.2,-.2,'#e9dfc6'],[.5,.2,'#3f7d8c']]){K.cyl(.07,.06,.15,8,c,x,.95,z)}K.cyl(.28,.22,.05,12,'#d8cba6',.05,.9,.15);K.box(.18,.26,.18,'#2c2925',-.05,1.0,-.28);K.glowBox(.13,.18,.13,'#ffc766',-.05,1.0,-.17);K.colB(0,0,.85,.5,.9);return K},
 woodpile(){const K=Kit();for(let r=0;r<3;r++)for(let i=0;i<5-r;i++){K.cyl(.17,.17,1.3,9,i%2?'#8a6442':'#755234',(i-(4-r)/2)*.35,.17+r*.29,0,0,Math.PI/2);K.cyl(.12,.12,1.32,9,'#c9a473',(i-(4-r)/2)*.35,.17+r*.29,0,0,Math.PI/2)}K.cyl(.28,.32,.45,10,'#6b4c30',1.5,.22,.3);K.box(.07,.6,.07,'#8a6a45',1.5,.75,.3,0,0,.5);K.box(.32,.2,.05,'#9aa0a0',1.35,1,.3,0,0,.5);K.colB(0,0,.95,.65,.9);return K},
 planter(){const K=Kit();K.box(1.9,.34,.6,'#8a6a45',0,.17,0);K.box(1.75,.05,.46,'#4a311d',0,.36,0);for(let i=0;i<7;i++){const x=-.75+i*.25;K.card(.36,.36,x,.52,R(-.08,.08),R(0,6),-.5,0,'#6d9a30');K.rock(.065,['#d9577a','#e8b53a','#e9dfc6'][i%3],x,.62,R(-.12,.12),1,.7,1,.1,0)}K.colB(0,0,.95,.3,.4);return K},
 banner(){const K=Kit();K.cyl(.06,.08,3.4,7,'#55442f',0,1.7,0);K.box(.9,.08,.08,'#55442f',.35,3.3,0);K.box(.72,1.5,.04,'#e8663a',.45,2.5,0);K.box(.74,.13,.045,'#e9dfc6',.45,2.85,0);K.box(.28,.28,.05,'#111b21',.45,2.4,0,0,0,.785);K.colC(0,0,.12,3);return K},
 scaffold(){const K=Kit();for(const x of[-2.6,0,2.6])for(const z of[-1.5,1.5])K.cyl(.07,.08,3.2,6,'#a5814f',x,1.6,z);for(const y of[1.5,2.95])for(const z of[-1.5,1.5])K.box(5.4,.09,.09,'#8c6b42',0,y,z);for(const x of[-2.6,2.6])K.box(.09,.09,3.1,'#8c6b42',x,2.95,0);K.box(5,.08,.8,'#c09a64',0,1.58,1.5);for(const x of[-1.3,1.3])K.box(3,.07,.07,'#8c6b42',x,1,1.53,0,0,x>0?.75:-.75);
  for(let i=0;i<4;i++)K.box(2.2,.09,.28,i%2?'#c9a473':'#b08c5c',1.6+R(-.1,.1),.07+i*.095,2.45,R(-.08,.08));K.box(.7,.45,.5,'#8a683d',-1.9,.24,2.4,.3);K.box(.6,.2,.05,'#e6b23c',0,2.5,1.58);return K},
 tslot(){const K=Kit();for(const[x,z]of[[-1.5,-1],[1.5,-1],[1.5,1],[-1.5,1]]){K.cyl(.05,.06,.5,5,'#8a6a45',x,.25,z);K.box(.13,.1,.13,'#e9dfc6',x,.48,z)}return K},
 mslot(){const K=Kit();K.box(2.1,.12,2.1,'#8b8173',0,.06,0);for(const x of[-.85,.85])for(const z of[-.85,.85]){K.cyl(.07,.08,.45,6,'#55442f',x,.3,z);K.box(.15,.08,.15,'#e6b23c',x,.55,z)}return K},
 t_estacas(){const K=Kit();K.box(3.4,.1,.22,'#59432c',0,.12,-.55);K.box(3.4,.1,.22,'#59432c',0,.12,.55);for(let r=0;r<3;r++)for(let i=0;i<9;i++){const x=-1.55+i*.39+(r%2)*.18,z=(r-1)*.62;K.cyl(.015,.085,.95,6,(i+r)%2?'#a8845a':'#8d6c45',x,.36,z,0,(r-1)*.55+R(-.15,.15),R(-.3,.3))}return K},
 t_alambre(){const K=Kit();for(const x of[-1.7,0,1.7])for(const z of[-.8,.8]){K.cyl(.05,.07,.8,6,'#5d4630',x,.38,z)}for(const z of[-.8,0,.8])for(let i=0;i<9;i++){const g=new THREE.TorusGeometry(.34,.016,4,12);g.rotateY(Math.PI/2+R(-.25,.25));g.translate(-1.6+i*.4,.36,z);K.solid.push(paint(g,'#8e9296'));K.box(.03,.14,.03,'#b9bcc0',-1.6+i*.4,.7,z,0,0,R(-.9,.9))}return K},
 t_cepo(){const K=Kit();for(const[x,z]of[[-1.1,-.35],[.15,.5],[1.2,-.3]]){K.cyl(.5,.52,.06,14,'#4a4c46',x,.04,z);K.cyl(.17,.17,.04,10,'#a8502e',x,.09,z);for(let i=0;i<12;i++){const a=i/12*6.283;K.cyl(0,.06,.3,4,'#b9bcc0',x+Math.cos(a)*.44,.2,z+Math.sin(a)*.44,0,Math.sin(a)*.4,-Math.cos(a)*.4)}for(let i=0;i<4;i++)K.box(.12,.03,.06,'#33302a',x+.6+i*.13,.04,z,0)}return K},
 t_foso(){const K=Kit();K.box(3.5,.03,2.4,'#21160e',0,.025,0);for(const z of[-1.28,1.28]){K.box(3.8,.17,.18,'#7b5d3c',0,.09,z)}for(const x of[-1.84,1.84])K.box(.18,.17,2.5,'#6e5234',x,.09,0);for(let i=0;i<12;i++)K.cyl(0,.075,.42,5,'#b39064',R(-1.5,1.5),.22,R(-.95,.95),0,R(-.2,.2),R(-.2,.2));for(let i=0;i<16;i++)K.rock(R(.08,.2),'#a8885a',(i<8?-1:1)*R(1.9,2.3),.04,R(-1.4,1.4),1,.5,1,.3,0);return K},
 t_mina(){const K=Kit();for(const[x,z]of[[-1.1,.25],[.1,-.45],[1.15,.35]]){K.cyl(.36,.4,.13,14,'#55603f',x,.07,z);K.cyl(.18,.2,.07,12,'#3f4730',x,.16,z);K.glowBox(.08,.06,.08,'#ff4a30',x,.22,z)}K.cyl(.025,.025,.9,5,'#5d4630',-1.8,.42,-.7);K.box(.55,.34,.04,'#e6b23c',-1.8,.8,-.7);K.box(.07,.2,.05,'#2c2b27',-1.8,.82,-.69);return K},
 t_fuego(){const K=Kit();for(const[x,z]of[[-1,-.2],[.05,.35],[1.05,-.25]]){K.cyl(.34,.34,.85,12,'#a83b28',x,.43,z);for(const y of[.2,.66])K.cyl(.36,.36,.06,12,'#33302a',x,y,z);K.cyl(.36,.36,.16,12,'#e6b23c',x,.43,z);K.box(.07,.28,.05,'#e9dfc6',x+.1,.96,z,0,0,.4);K.glowBox(.07,.1,.07,'#ffb030',x+.18,1.1,z)}return K},
 t_gastada(){const K=Kit();for(let i=0;i<12;i++)K.cyl(.03,.07,R(.3,.8),5,i%3?'#6e5436':'#55534c',R(-1.5,1.5),R(.04,.1),R(-.9,.9),R(0,6),R(-.2,.2),Math.PI/2);for(let i=0;i<6;i++)K.rock(R(.07,.15),'#6f6a61',R(-1.6,1.6),.04,R(-1,1),1,.5,1,.3,0);return K},
 m_base(){const K=Kit();for(let i=0;i<11;i++){const a=i/11*6.283;K.rock(.31,i%2?'#ab9a6e':'#b8a77a',Math.cos(a)*.98,.19,Math.sin(a)*.98,1.2,.6,.95,.1,1)}K.box(1.2,.16,1.2,'#6f6a60',0,.09,0);K.cyl(.17,.34,1.25,9,'#4a4c46',0,.75,0);K.cyl(.36,.36,.1,12,'#33302a',0,1.4,0);K.box(.45,.35,.35,'#6d6038',-.65,.35,.35,.5);K.colC(0,0,1.15,1.7);return K},
 h_ballesta(){const K=Kit();K.box(1.5,.16,.2,'#8a6a45',.1,.2,0);for(const s of[-1,1]){K.box(.14,.1,.75,'#6e5139',.62,.22,s*.36,s*.28);K.box(.12,.09,.45,'#59432c',.4,.22,s*.88,s*.75);K.box(.025,.025,1.1,'#e9dfc6',0,.24,s*.5,-s*.62)}K.cyl(.025,.025,1.4,5,'#c9c4b4',.35,.32,0,0,0,Math.PI/2);K.cyl(0,.07,.2,5,'#b9bcc0',1.14,.32,0,0,0,-Math.PI/2);K.box(.35,.3,.4,'#55442f',-.55,.2,0);return K},
 h_torreta(){const K=Kit();K.box(.85,.48,.66,'#5d6150',0,.28,0);K.box(.5,.2,.5,'#4a4e40',-.1,.62,0);for(const z of[-.15,.15]){K.cyl(.065,.065,1.15,8,'#26272a',.95,.32,z,0,0,Math.PI/2);K.cyl(.09,.09,.28,8,'#33302a',.58,.32,z,0,0,Math.PI/2)}K.box(.1,.75,.95,'#6d7260',.42,.36,0);K.box(.4,.34,.3,'#6d6038',-.15,.2,.5);K.glowBox(.05,.07,.07,'#ff4a30',.49,.66,0);return K},
 h_lanza(){const K=Kit();for(const z of[-.32,.32]){K.cyl(.23,.23,.75,12,'#a83b28',-.25,.34,z,0,0,Math.PI/2);K.cyl(.24,.24,.1,12,'#e6b23c',-.25,.34,z,0,0,Math.PI/2)}K.box(.5,.34,.4,'#4a4c46',.25,.28,0);K.cyl(.09,.12,.9,9,'#33302a',.9,.32,0,0,0,Math.PI/2);K.cyl(.17,.12,.18,9,'#6d6f66',1.38,.32,0,0,0,-Math.PI/2);K.glowBox(.07,.12,.12,'#ff9526',1.5,.22,0);return K},
 h_mortero(){const K=Kit();K.box(.9,.18,.8,'#55603f',0,.1,0);K.cyl(.24,.29,1.25,12,'#4a5040',.22,.66,0,0,0,-.62);K.cyl(.28,.28,.12,12,'#33302a',.57,1.15,0,0,0,-.62);K.cyl(.17,.17,.04,12,'#14140f',.61,1.21,0,0,0,-.62);for(const s of[-1,1])K.box(.08,.85,.08,'#33302a',.55,.4,s*.34,0,-s*.3,.45);for(let i=0;i<3;i++)K.cyl(.1,.12,.42,8,'#6d6038',-.5,.38,-.26+i*.26);return K},
 h_foco(){const K=Kit();K.box(.12,.7,.12,'#4a4c46',0,.3,0);K.cyl(.46,.34,.55,16,'#6d7260',.08,.8,0,0,0,-Math.PI/2);K.cyl(.49,.49,.07,16,'#33302a',.37,.8,0,0,0,Math.PI/2);K.glowBox(.05,.58,.58,'#fff4c8',.41,.8,0);K.box(.2,.2,.9,'#33302a',0,.62,0);return K}});
// coche reventado: la misma carroceria, quemada
DEF.husk=()=>{const K=DEF.wreck();for(const g of K.solid){const c=g.attributes.color;for(let i=0;i<c.count;i++){const v=.025+c.getX(i)*.07;c.setXYZ(i,v*1.15,v,v*.9)}}K.glow.length=0;return K};
function container(c){const K=Kit();K.box(6,2.4,2.4,c,0,1.28,0);for(let i=-9;i<=9;i++)K.box(.11,2.2,2.48,c,i*.3,1.28,0);for(const y of[.14,2.46]){K.box(6.1,.16,2.52,'#33302a',0,y,0)}for(const x of[-3,3])for(const z of[-1.2,1.2])K.box(.18,2.45,.18,'#33302a',x,1.28,z);for(const z of[-.5,.5])K.cyl(.035,.035,2.1,5,'#c9c4b4',3.07,1.3,z);K.colB(0,0,3.05,1.25,2.5);return K}

// acabado nuevo: modelos rehechos a mano y, para el resto del refugio, acabado automatico
const FIN=createFinish({paint,rr,R})(Kit);Object.assign(DEF,FIN.defs,createNature({Kit,Fin:FIN.Fin,paint,rr,R}));const VK=createVolcanoKit({Kit,Fin:FIN.Fin,rr,R,paint});Object.assign(DEF,VK.defs);Object.assign(DEF,createTown({Kit,Fin:FIN.Fin,rr,R}));
const AUTOFIN=new Set(('house0 house1 house2 shack stall crate lamp walk hangar barrack tower woodfence warehouse crane bollard '+
 'pal0 pal0d pal2 pal2d palx door doorsteel gatepost watch farm workshop infirmary quarters radio flag fire pot table woodpile lantern planter banner clothes scaffold tslot mslot '+
 'hq1 hq2 hq3 hq4 hq5 t_estacas t_alambre t_cepo t_foso t_mina t_fuego t_gastada m_base h_ballesta h_torreta h_lanza h_mortero h_foco wall turret').split(' '));
function model(name){if(!AUTOFIN.has(name))return DEF[name]();AUTO=FIN.auto;const K=DEF[name]();AUTO=null;return FIN.seal(K)}

export function createProps(scene,sroot,shm,hero){
 // hojas dibujadas
 const lc=document.createElement('canvas');lc.width=lc.height=128;{const g=lc.getContext('2d');let s=31;const r=()=>(s=s*16807%2147483647)/2147483647;g.strokeStyle='#cfd8b0';g.lineWidth=3;g.beginPath();g.moveTo(2,64);g.lineTo(120,64);g.stroke();
  for(let i=0;i<90;i++){const t=i/90,x=6+t*112,side=i%2?1:-1,len=(14+34*Math.sin(Math.min(1,t*1.15)*Math.PI*.92))*(.75+r()*.35);g.fillStyle=`rgb(${205+r()*50|0},${215+r()*40|0},${180+r()*40|0})`;g.beginPath();g.moveTo(x-5,64);g.quadraticCurveTo(x+4,64+side*len*.7,x+13,64+side*len);g.quadraticCurveTo(x+9,64+side*len*.45,x+4,64);g.fill()}}
 const leafT=new THREE.CanvasTexture(lc);leafT.colorSpace=THREE.SRGBColorSpace;leafT.anisotropy=4;
 const U={hero:{value:hero},night:{value:0},t:{value:0}};
 const hook=(m,wind)=>{m.onBeforeCompile=s=>{s.uniforms.uhero=U.hero;s.uniforms.ut=U.t;
   s.vertexShader='varying vec3 wp_;uniform float ut;\n'+s.vertexShader.replace('#include <project_vertex>',`#ifdef USE_INSTANCING
   vec4 ip_=modelMatrix*instanceMatrix*vec4(transformed,1.);
   #else
   vec4 ip_=modelMatrix*vec4(transformed,1.);
   #endif
   ${wind?'transformed.x+=sin(ut*1.7+ip_.x*.4+ip_.z*.3)*.045*max(0.,transformed.y);transformed.z+=sin(ut*1.3+ip_.z*.5)*.03*max(0.,transformed.y);':''}
   wp_=ip_.xyz;
   #include <project_vertex>`);
   s.fragmentShader=`varying vec3 wp_;uniform vec3 uhero;
   float hs_(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
   float ns_(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hs_(i),hs_(i+vec3(1,0,0)),f.x),mix(hs_(i+vec3(0,1,0)),hs_(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs_(i+vec3(0,0,1)),hs_(i+vec3(1,0,1)),f.x),mix(hs_(i+vec3(0,1,1)),hs_(i+vec3(1,1,1)),f.x),f.y),f.z);}
   `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   {vec3 d_=uhero-cameraPosition;float L_=length(d_);d_/=L_;vec3 r_=wp_-cameraPosition;float al_=dot(r_,d_);
    if(al_<L_-1.6&&wp_.y>1.1){float pe_=length(r_-d_*al_);if(pe_<3.2&&mod(floor(gl_FragCoord.x*.5)+2.*floor(gl_FragCoord.y*.5),4.)<(pe_<2.4?2.6:1.2))discard;}}
   diffuseColor.rgb*=.80+.27*ns_(wp_*2.3)+.16*ns_(wp_*7.9);
   diffuseColor.rgb*=.66+.34*smoothstep(0.,1.15,wp_.y);`)};m.customProgramCacheKey=()=>'prop'+(wind?1:0);return m};
 const solidM=hook(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.86,metalness:.03}),false);
 const leafM=hook(new THREE.MeshStandardMaterial({vertexColors:true,map:leafT,alphaTest:.42,side:2,roughness:.9,emissive:0x1a2208}),true);
 const glowM=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0,depthWrite:false});
 const dayGlow=new THREE.MeshBasicMaterial({vertexColors:true});
 // las piezas bajas (trampas, huerto, huecos) casi no acumulan arena: tienen que seguir leyendose
 const finM0=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.86,metalness:.03}),finM=finishMaterial(finM0,hook),finLow=finishMaterial(finM0,hook,.2);
 const LOW=/^(t_|h_|tslot|mslot|farm|fire|planter|drift|boat|walk|sandbags|bollard)/;
 // vegetacion: sin arena trepando por troncos de selva y pantano
 const finBare=finishMaterial(finM0,hook,0),BARE=/^(tree|mangrove|deadtree|mush|reed|flower)$/;
 const clumpT=clumpTexture(),clumpM=hook(new THREE.MeshStandardMaterial({vertexColors:true,map:clumpT,alphaTest:.45,side:2,roughness:.86,emissive:0x16200a}),true);
 const bladeM=hook(new THREE.MeshStandardMaterial({vertexColors:true,side:2,roughness:.85,emissive:0x141c08}),true);
 const shClump=shm.clone();shClump.map=clumpT;shClump.alphaTest=.25;shClump.opacity=.5;shClump.side=2;const shBlade=shm.clone();shBlade.side=2;
 const frondT=frondTexture(),frondM=hook(new THREE.MeshStandardMaterial({vertexColors:true,map:frondT,alphaTest:.4,side:2,roughness:.82,emissive:0x182206}),true);
 const aoM=new THREE.MeshBasicMaterial({color:0x2a1503,map:aoTexture(),transparent:true,opacity:.46,depthWrite:false});
 const shFrond=shm.clone();shFrond.map=frondT;shFrond.alphaTest=.2;shFrond.opacity=.5;shFrond.side=2;
 const shLeaf=shm.clone();shLeaf.map=leafT;shLeaf.alphaTest=.2;shLeaf.opacity=.5;shLeaf.side=2;
 const ALWAYS={fire:1,spike:1,lavarock:1,burnt:1,pod:1,mush:1};
 const CAP={fern:520,bush:420,tree:340,palm:240,reed:420,rock:260,flower:200,fence:90,woodfence:220,spike:220,lavarock:160,burnt:160,deadtree:220,mangrove:160,mush:120,bigrock:90,drift:70,bones:80};
 const T={};
 for(const name in DEF){seed=11+name.length*977+name.charCodeAt(0)*131;const K=model(name);const cap=CAP[name]||48,t=T[name]={cols:K.cols,meshes:[],cap,n:0};
  const add=(list,mat,sh)=>{if(!list.length)return;const g=weld(mergeGeometries(list));g.computeBoundingSphere();t.rad=Math.max(t.rad||0,g.boundingSphere.center.length()+g.boundingSphere.radius);const m=new THREE.InstancedMesh(g,mat,cap);m.count=0;m.frustumCulled=false;scene.add(m);t.meshes.push(m);const sl=sh&&K.fin&&list===K.solid?shadowParts(list):null;if(sh&&!(sl&&!sl.length)){const sg=sl?weld(mergeGeometries(sl)):g;const s=new THREE.InstancedMesh(sg,sh,cap);s.instanceMatrix=m.instanceMatrix;s.count=0;s.frustumCulled=false;s.renderOrder=3;sroot.add(s);t.meshes.push(s)}return m};
  add(K.solid,K.fin?(BARE.test(name)?finBare:LOW.test(name)?finLow:finM):solidM,shm);if(K.clump){add(K.clump,clumpM,shClump);add(K.blade,bladeM,shBlade)}add(K.leaf,leafM,shLeaf);if(K.frond)add(K.frond,frondM,shFrond);
  if(K.ao?.length){const l=K.ao.map(([x,z,rx,rz,ry])=>new THREE.PlaneGeometry(rx*2,rz*2).rotateX(-Math.PI/2).rotateY(ry).translate(x,.022,z));const a=add(l,aoM,null);a.renderOrder=1}const gl=add(K.glow,ALWAYS[name]?dayGlow:glowM,null);if(gl&&!ALWAYS[name])gl.renderOrder=1}
 // volcan
 const volcano=new THREE.Group();{seed=999;const M_=VK.mountain();volcano.add(new THREE.Mesh(mergeGeometries(M_.rock),finM));
  const lava=new THREE.Mesh(new THREE.CircleGeometry(10,56).rotateX(-Math.PI/2),lavaMaterial(new THREE.MeshBasicMaterial({color:0xff6a10}),U.t));lava.position.y=25.5;{const uv=lava.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,0,0)}volcano.add(lava);
  const lm=lavaMaterial(new THREE.MeshBasicMaterial({color:0xff5a0e,side:2}),U.t);volcano.add(new THREE.Mesh(mergeGeometries(M_.streams),lm));volcano.userData.lava=[lava.material,lm];scene.add(volcano)}
 // ---- colocacion ----
 const CELL=16,hash=new Map(),key=(i,j)=>i+','+j,chunks=new Map(),fixed=new Map();const CH=40;
 function addCol(c){const ext=c.r??Math.hypot(c.hw,c.hd);for(let i=Math.floor((c.x-ext)/CELL);i<=Math.floor((c.x+ext)/CELL);i++)for(let j=Math.floor((c.z-ext)/CELL);j<=Math.floor((c.z+ext)/CELL);j++){let l=hash.get(key(i,j));if(!l)hash.set(key(i,j),l=[]);l.push(c)}}
 function item(list,type,x,z,a=0,s=1,tag){const it={type,x,z,a,s,tag,cols:[]};const cs=Math.cos(a),sn=Math.sin(a);for(const c of T[type].cols){const q={it,x:x+(c.x*cs+c.z*sn)*s,z:z+(-c.x*sn+c.z*cs)*s,h:c.h*s};if(c.r)q.r=c.r*s;else{q.hw=c.hw*s;q.hd=c.hd*s;q.a=a}it.cols.push(q);addCol(q)}list.push(it);return it}
 const fx=(type,x,z,a,s,tag)=>{const k=key(Math.floor(x/CH),Math.floor(z/CH));let l=fixed.get(k);if(!l)fixed.set(k,l=[]);return item(l,type,x,z,a,s,tag)};
 const reserved=[];const isRes=(x,z,m=0)=>reserved.some(r=>Math.hypot(x-r[0],z-r[1])<r[2]+m);
 function removeItem(it){for(const c of it.cols){c.dead=true}it.gone=true;dirty=true}
 let refuge=null,dock=null;
 function layout(){hash.clear();chunks.clear();fixed.clear();reserved.length=0;DOORS.fill(0);seed=4000+G.idx*313;
  const S=G.sites,at=local;
  // refugio en la playa
  refuge={x:G.start[0]+20,z:G.start[1]+34};reserved.push([refuge.x,refuge.z,24],[G.start[0],G.start[1]+6,12]);
  fx('tent',refuge.x-7,refuge.z+3,.5);fx('fire',refuge.x,refuge.z,0);fx('crate',refuge.x+6,refuge.z+5,.7);fx('barrel',refuge.x-10,refuge.z-3,1.2);fx('flag',refuge.x+3,refuge.z-5,0);fx('boat',G.start[0]-24,G.start[1]+9,2.5);
  // pueblo
  reserved.push([...at(2,0,0),12]);{const c=at(2,0,0);fx('well',c[0],c[1],0)}
  for(let i=-3;i<3;i++)for(let j=-3;j<3;j++){const bx=18+i*36,bz=18+j*36;if(Math.hypot(bx,bz)>80)continue;
   for(const[dx,dz,a]of[[-7.5,-8,Math.PI],[7.5,-8,Math.PI],[-7.5,8,0],[7.5,8,0]]){if(rr()<.2){if(rr()<.7){const p=at(2,bx+dx,bz+dz);fx(['crate','barrel','cart','woodfence'][rr()*4|0],p[0],p[1],R(0,6.3))}continue}const p=at(2,bx+dx+R(-.8,.8)*0,bz+dz+R(-.8,.8)*0);if(land(p[0],p[1])<30)continue;DOORS[(i+3)*6+j+3]+=1<<((dx>0?1:0)+(dz>0?2:0));fx('house'+(rr()*3|0),p[0],p[1],a+R(-.07,.07));
    if(rr()<.5){const q=at(2,bx+dx+(rr()<.5?-4.4:4.4),bz+dz+(a?-1:1)*R(1,3.4));fx(rr()<.5?'barrel':'crate',q[0],q[1],R(0,6))}}}
  // patios: cercas con hueco para el sendero, macetas, tendederos, lena y verde
  for(let i=-3;i<3;i++)for(let j=-3;j<3;j++){const bx=18+i*36,bz=18+j*36,bits=DOORS[(i+3)*6+j+3];if(!bits)continue;
   const put=(t,dx,dz,a=0,s=1)=>{if(Math.hypot(dx,dz)<17||Math.hypot(dx,dz)>76)return;const p=at(2,dx,dz);if(land(p[0],p[1])<30||near(p[0],p[1],.5))return;fx(t,p[0],p[1],a,s)};
   for(let q=0;q<4;q++){if(!(bits>>q&1))continue;const sx=q&1?1:-1,sz=q&2?1:-1,hx=bx+sx*7.5,hz=bz+sz*8,door=hx+(sz<0?1.08:-1.08);
    for(const ox of[3.4,11.55])if(rr()<.8)put('woodfence',bx+sx*ox,bz+sz*13.15,0);for(const oz of[4.3,8.7])if(rr()<.6)put('woodfence',bx+sx*13.2,bz+sz*oz,Math.PI/2);
    put(['woodpile','barrel','crate','table'][rr()*4|0],hx+sx*4.4,hz+R(-1.6,1.6),Math.PI/2+R(-.2,.2));
    put('planter',door+(rr()<.5?-2:2),hz-sz*3.05,0,.85);put('bush',bx+sx*11.8,bz+sz*11.7,R(0,6),R(.75,1));put('flower',door+R(-2.6,2.6),hz-sz*R(3.7,4.6),R(0,6));put('flower',bx+sx*R(2,5),bz+sz*R(10.5,12),R(0,6))}
   for(const sz of[-1,1])if(rr()<.55)put('clothes',bx+R(-.5,.5),bz+sz*R(6.5,9.5),R(-.12,.12));
   if(rr()<.75)put(rr()<.6?'palm':'tree',bx+R(-2,2),bz+R(-1.5,1.5),R(0,6),R(.8,.95));for(let k=0;k<3;k++)put(rr()<.5?'bush':'fern',bx+R(-3,3),bz+R(-3.5,3.5),R(0,6),R(.6,.9))}
  for(const[x,z,a]of[[-9,4.5,Math.PI],[9,4.5,Math.PI],[-9,-4.5,0],[30,4.5,Math.PI],[-31,-4.5,0]]){const p=at(2,x,z+(a?2:-2));fx('stall',p[0],p[1],a)}
  for(let k=-2;k<=2;k++)for(const d of[-1,1]){const p=at(2,k*30+8,d*4.2);fx('lamp',p[0],p[1],d>0?Math.PI/2:-Math.PI/2)}
  // base militar
  reserved.push([S[4][0],S[4][1],100]);
  // perimetro continuo: tramos justos entre esquinas y portones centrados en los dos carriles
  {const run=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/6.05)),s=L/n/6.02,a=x1===x0?Math.PI/2:0;for(let i=0;i<n;i++){const t=(i+.5)/n,p=at(4,x0+(x1-x0)*t,z0+(z1-z0)*t);fx('fence',p[0],p[1],a,s)}};
   for(const z of[-57,57]){run(-76,z,-6,z);run(6,z,76,z)}for(const x of[-76,76]){run(x,-57,x,.2);run(x,15.8,x,57)}}
  const B=(t,x,z,a=0)=>{const p=at(4,x,z);return fx(t,p[0],p[1],a)};
  B('hangar',-48,-30);B('hangar',-30,-30);B('hangar',44,-32);for(let i=0;i<3;i++){B('barrack',-52+i*18,36,Math.PI);}B('barrack',44,36,Math.PI);
  for(const[x,z]of[[-69,-50],[69,-50],[-69,50],[69,50],[-13,-53],[13,53]])B('tower',x,z);
  for(const[x,z,a]of[[-8,-52,0],[8,-52,0],[-8,52,0],[8,52,0],[-70,-1,1.57],[70,17,1.57],[18,-8,.4],[-20,22,-.3],[30,24,1.57]])B('sandbags',x,z,a);
  B('container0',10,-34,1.57);B('container1',16,-33,1.57);B('container2',57,-8,0);B('container1',57,-4.6,0);B('wreck',-14,-12,.5);B('wreck',36,20,2.3);B('radio',26,38);for(let i=0;i<9;i++)B(i%2?'crate':'barrel',R(-66,66),rr()<.5?R(-20,-4):R(18,27),R(0,6));
  // cajas, bidones y restos en grupos por el patio (sin pisar lo ya puesto)
  const clutter=(site,n,rx,rz,kinds,minL=7)=>{let put=0;for(let k=0;k<n*5&&put<n;k++){const p=at(site,R(-rx,rx),R(-rz,rz));if(land(p[0],p[1])<minL||near(p[0],p[1],2.6))continue;put++;const t=kinds[rr()*kinds.length|0],a=rr()<.7?Math.round(rr()*4)*1.5708+R(-.15,.15):R(0,6.3);fx(t,p[0],p[1],a);
     if(t==='crate'||t==='barrel')for(let i=0;i<2;i++){const x=p[0]+R(1.3,2)*(i?-1:1),z=p[1]+R(-1.4,1.4);if(land(x,z)>minL&&!near(x,z,.9))fx(rr()<.5?'crate':'barrel',x,z,R(0,6.3),R(.75,1))}}};
  clutter(4,34,68,46,['crate','barrel','crate','barrel','sandbags','wreck','container0','container2']);
  // puerto: almacenes, contenedores y gruas junto al muelle
  reserved.push([S[5][0],S[5][1]+20,85]);const P=(t,x,z,a=0)=>{const p=at(5,x,z);if(land(p[0],p[1])>7)return fx(t,p[0],p[1],a)};
  P('warehouse',-46,-22);P('warehouse',-22,-40);P('warehouse',40,-30);P('warehouse',62,-4,1.57);
  for(let r=0;r<4;r++)for(let i=0;i<5;i++){if(rr()<.28)continue;P('container'+(rr()*3|0),-52+i*8.4+(r>1?62:0),12+(r%2)*9+R(-.5,.5))}
  const PC=local(5,0,0);let zc=PC[1];while(land(PC[0],zc)>3&&zc<PC[1]+300)zc+=1;
  for(const x of[-34,-10,22,46]){let z=PC[1];while(land(PC[0]+x,z)>15)z+=1;fx('crane',PC[0]+x,z,Math.PI*1.5)}
  for(let x=-60;x<=60;x+=7.5){let z=PC[1];while(land(PC[0]+x,z)>4)z+=1;fx('bollard',PC[0]+x,z,0)}
  dock={x:PC[0]+6,z:zc};reserved.push([dock.x,dock.z-6,14]);fx('boat',dock.x,dock.z,1.57,1.6,'lancha');
  clutter(5,36,70,48,['crate','barrel','crate','barrel','container0','container1','cart','bollard','wreck']);
  // pantano: pasarelas y chabolas
  for(let i=-8;i<=8;i++){const p=at(3,i*5.9,Math.sin(i*.55)*9);fx('walk',p[0],p[1],-Math.cos(i*.55)*.55)}
  for(const[x,z]of[[-30,-24],[22,-30],[38,22],[-18,34],[-52,10],[56,-8]]){const p=at(3,x,z);reserved.push([p[0],p[1],6]);fx('shack',p[0],p[1],R(0,6.3))}
  // selva: ruinas
  for(const[x,z,a]of[[0,-9,0],[0,11,0],[-12,1,1.57],[13,1,1.57],[34,28,.6],[-38,-30,2]]){const p=at(1,x,z);reserved.push([p[0],p[1],6]);fx('ruin',p[0],p[1],a)}
  // volcan: colmena
  volcano.position.set(S[6][0],0,S[6][1]);addCol({x:S[6][0],z:S[6][1],r:52,h:40});reserved.push([S[6][0],S[6][1],62]);
  for(let i=0;i<26;i++){const a=i/26*6.283+R(-.1,.1),r=R(63,84);if(Math.abs(a-Math.PI*.5)<.28)continue;fx(rr()<.6?'pod':'bones',S[6][0]+Math.cos(a)*r,S[6][1]+Math.sin(a)*r,R(0,6),R(.8,1.4))}
 }
 // densidad por region: [tipo, cantidad por trozo de 40x40, escala min, max]
 const MIX=[[['rock',.8,.5,1.1],['drift',.5,.8,1.3],['palm',1.4,.85,1.2],['bush',.7,.6,1],['bigrock',.12,.7,1.1],['bones',.12,1,1]],
  [['tree',6.5,.8,1.35],['palm',4,.9,1.4],['bush',9,.7,1.4],['fern',16,.8,1.5],['flower',3,.8,1.3],['bigrock',.35,.7,1.2],['rock',.8,.5,1],['drift',.4,.8,1.2]],
  [['woodfence',.6,1,1],['bush',2,.6,1],['flower',2,.8,1.2],['crate',.25,.8,1],['palm',.8,.8,1.1],['cart',.15,1,1],['tree',.6,.7,1]],
  [['deadtree',4,.7,1.3],['mangrove',2.8,.8,1.25],['reed',13,.8,1.4],['fern',4,.7,1.1],['mush',2,.8,1.6],['drift',.8,.9,1.4],['rock',.4,.5,.9],['bones',.3,1,1]],
  [['rock',.8,.5,1],['bush',1.4,.5,.9],['wreck',.28,1,1],['crate',.4,.8,1],['barrel',.5,.9,1],['sandbags',.3,1,1],['tree',.5,.7,1]],
  [['crate',.8,.8,1.1],['barrel',.9,.9,1],['palm',.7,.8,1.1],['rock',.4,.5,.9],['bollard',.25,1,1],['wreck',.18,1,1],['cart',.2,1,1]],
  [['spike',4.2,.6,1.5],['lavarock',2.4,.6,1.4],['burnt',3.2,.8,1.4],['rock',1,.6,1.2],['bones',.7,.9,1.4],['pod',.35,.6,1]]];
 function gen(ci,cj){const k=key(ci,cj);let l=chunks.get(k);if(l)return l;chunks.set(k,l=[]);if(fixed.has(k))l.push(...fixed.get(k));
  let s=Math.abs(Math.floor(Math.sin(ci*127.1+cj*311.7+G.idx*53.3)*43758.5453)*1000)%2147483000+17;const r=()=>(s=s*16807%2147483647)/2147483647;r();r();
  const cx=(ci+.5)*CH,cz=(cj+.5)*CH;if(land(cx,cz)<-40)return l;const rg=region(cx,cz);
  // las regiones se mezclan en los bordes: cada objeto usa la region de su punto
  for(let m=0;m<7;m++){if(m!==rg&&![[-20,-20],[20,-20],[-20,20],[20,20]].some(([a,b])=>region(cx+a,cz+b)===m))continue;
   for(const[type,den,a,b]of MIX[m]){const n=Math.floor(den+r());for(let i=0;i<n;i++){const x=ci*CH+r()*CH,z=cj*CH+r()*CH,sc=a+(b-a)*r(),an=r()*6.283;
     const d=land(x,z);if(region(x,z)!==m||d<(m===5?6:m===0?9:22))continue;if(m!==0&&d<24&&type!=='palm'&&type!=='rock')continue;
     const big=T[type].cols.length;if(isRes(x,z,2))continue;const rd=roadDist(x,z);if(rd<(big?7.5:4.5))continue;
     if(Math.hypot(x-FLAT[0][0],z-FLAT[0][1])<92)continue;if(Math.abs(x-FLAT[1][0])<92&&Math.abs(z-FLAT[1][1])<72)continue
     if(m===0&&type==='palm'&&d<24)continue;
     if(big&&near(x,z,1.4*sc))continue;
     item(l,type,x,z,an,sc)}}}
  return l}
 function near(x,z,m){const l=hash.get(key(Math.floor(x/CELL),Math.floor(z/CELL)));return!!l&&l.some(c=>!c.dead&&Math.hypot(c.x-x,c.z-z)<(c.r??Math.max(c.hw,c.hd))+m)}
 let cur=null,dirty=false,view=false;const FR=new THREE.Frustum(),FM=new THREE.Matrix4(),SP=new THREE.Sphere();const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),P=new THREE.Vector3(),Sc=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0);
 function refill(ci,cj){for(const n in T)T[n].n=0;const list=[];for(let i=ci-2;i<=ci+2;i++)for(let j=cj-3;j<=cj+1;j++)list.push([Math.hypot(i-ci,j-cj),i,j]);list.sort((a,b)=>a[0]-b[0]);
  for(const[,i,j]of list)for(const it of gen(i,j)){if(it.gone)continue;const t=T[it.type];if(t.n>=t.cap)continue;if(view){SP.center.set(it.x,t.rad*it.s*.4,it.z);SP.radius=t.rad*it.s*1.35+8;if(!FR.intersectsSphere(SP))continue}M.compose(P.set(it.x,0,it.z),Q.setFromAxisAngle(UP,it.a),Sc.setScalar(it.s));for(const m of t.meshes)m.setMatrixAt(t.n,M);t.n++}
  for(const n in T){const t=T[n];for(const m of t.meshes){m.count=t.n;m.visible=t.n>0;m.instanceMatrix.needsUpdate=true}}}
 function update(x,z,night,time,cam){const ci=Math.floor(x/CH),cj=Math.floor(z/CH);let k=key(ci,cj);if(cam){const p=cam.position;k+=':'+Math.round(p.x/5)+','+Math.round(p.y/5)+','+Math.round(p.z/5)+','+cam.aspect.toFixed(2)}if(k!==cur||dirty){cur=k;dirty=false;view=!!cam;if(cam){cam.updateMatrixWorld();FR.setFromProjectionMatrix(FM.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))}refill(ci,cj)}
  glowM.opacity=Math.min(1,night*1.3);glowM.visible=night>.03;U.t.value=time;const L=volcano.userData.lava,f=.85+.15*Math.sin(time*2.2);L[0].color.setRGB(1,.42*f,.05);L[1].color.setRGB(1*f,.33*f,.03);volcano.visible=Math.hypot(x-volcano.position.x,z-volcano.position.z)<330}
 // ---- colisiones ----
 const seen=new Set();
 function near4(x,z,rad,fn){seen.clear();for(let i=Math.floor((x-rad)/CELL);i<=Math.floor((x+rad)/CELL);i++)for(let j=Math.floor((z-rad)/CELL);j<=Math.floor((z+rad)/CELL);j++){gen(Math.floor((i+.5)*CELL/CH),Math.floor((j+.5)*CELL/CH));const l=hash.get(key(i,j));if(l)for(const c of l)if(!c.dead&&!seen.has(c)){seen.add(c);fn(c)}}}
 // empuja un circulo fuera de los obstaculos; devuelve {x,z,nx,nz} o null
 function resolve(x,z,r,minH=.5){let hit=null,hc=null,ox=x,oz=z,nx=0,nz=0;near4(x,z,r+8>60?60:r+1,c=>{if(c.h<minH)return;if(c.r){const dx=x-c.x,dz=z-c.z,d=Math.hypot(dx,dz),m=c.r+r;if(d<m){const k=d>1e-4?1/d:0;nx=dx*k||1;nz=dz*k;x=c.x+nx*m;z=c.z+nz*m;hit=true;hc=c}}
   else{const cs=Math.cos(c.a),sn=Math.sin(c.a),lx=x-c.x,lz=z-c.z,u=lx*cs-lz*sn,v=lx*sn+lz*cs,qu=Math.max(-c.hw,Math.min(c.hw,u)),qv=Math.max(-c.hd,Math.min(c.hd,v));let du=u-qu,dv=v-qv,d=Math.hypot(du,dv),pen;if(d>1e-4){if(d>=r)return;du/=d;dv/=d;pen=r-d}else{if(c.hw-Math.abs(u)<c.hd-Math.abs(v)){du=Math.sign(u)||1;dv=0;pen=c.hw-Math.abs(u)+r}else{du=0;dv=Math.sign(v)||1;pen=c.hd-Math.abs(v)+r}}
    nx=du*cs+dv*sn;nz=-du*sn+dv*cs;x+=nx*pen;z+=nz*pen;hit=true;hc=c}});return hit?{x,z,nx,nz,it:hc.it,h:hc.h}:null}
 const inside=(c,px,pz,m=0)=>{if(c.r)return(px-c.x)**2+(pz-c.z)**2<(c.r+m)**2;const cs=Math.cos(c.a),sn=Math.sin(c.a),lx=px-c.x,lz=pz-c.z;return Math.abs(lx*cs-lz*sn)<c.hw+m&&Math.abs(lx*sn+lz*cs)<c.hd+m};
 // primer obstaculo que corta un tramo de bala; skip(c,t) permite pasar por encima de coberturas bajas
 function hit(x,z,dx,dz,from,to,y,skip){for(let t=from;t<=to;t+=.3){const px=x+dx*t,pz=z+dz*t,l=hash.get(key(Math.floor(px/CELL),Math.floor(pz/CELL)));if(l)for(const c of l){if(c.dead||c.h<y&&!(c.it&&(c.it.type==='barrel'||c.it.type==='crate'||c.it.type==='sandbags')&&c.h>.7))continue;if(inside(c,px,pz,.04)&&!(skip&&skip(c,t)))return{t,c,it:c.it}}}return null}
 // cobertura baja entre (x,z) y quien dispara desde (fx,fz)
 function cover(x,z,fx,fz){const dx=fx-x,dz=fz-z,d=Math.hypot(dx,dz)||1,h=hit(x,z,dx/d,dz/d,.3,Math.min(2.3,d),.5);return!!h&&h.c.h<1.8}
 // objetos cercanos a un punto
 function nearItems(x,z,r){const out=new Set();near4(x,z,r,c=>{if(c.it&&Math.hypot(c.it.x-x,c.it.z-z)<r+1.5)out.add(c.it)});return[...out]}
 // distancia al primer obstaculo en una linea (balas y vision)
 function ray(x,z,dx,dz,max,y=1.2){for(let t=.8;t<max;t+=.55){const px=x+dx*t,pz=z+dz*t;let b=false;const l=hash.get(key(Math.floor(px/CELL),Math.floor(pz/CELL)));if(l)for(const c of l){if(c.dead||c.h<y)continue;if(c.r){if((px-c.x)**2+(pz-c.z)**2<c.r*c.r){b=true;break}}else{const cs=Math.cos(c.a),sn=Math.sin(c.a),lx=px-c.x,lz=pz-c.z;if(Math.abs(lx*cs-lz*sn)<c.hw&&Math.abs(lx*sn+lz*cs)<c.hd){b=true;break}}}if(b)return t}return null}
 return{layout,update,resolve,ray,hit,cover,near:nearItems,blocked:(x,z,m)=>near(x,z,m),fx(type,x,z,a=0,s=1){const it=fx(type,x,z,a,s);const l=chunks.get(key(Math.floor(x/CH),Math.floor(z/CH)));if(l)l.push(it);dirty=true;return it},remove:removeItem,get refuge(){return refuge},get dock(){return dock},U,volcano,types:T}}
