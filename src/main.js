import {G,land,inland,region,roadDist,paved,FLAT} from './geo.js';
import {createTracks} from './tracks.js';
import {createGround} from './ground.js';
import {createFoes} from './foes.js';
import {createHumans} from './humans.js';
import {sense,idle} from './population.js';
import {createStory} from './story.js';
import {createGame} from './game.js';
import {createUI} from './ui.js';
import {createCloud} from './cloud.js';
import {createTelem} from './telem.js';
import {createToque} from './toque.js';
import {createBench} from './bench.js';
import {createProps} from './props.js';
import {createCarPhys} from './carphys.js';
import GULLS from './gulls.js';
import LOOPS from './loops.js';
import SOUNDS from './sounds.js';
import {createAudio} from './audio.js';
import {createItems} from './items.js';
import {createHazards} from './hazards.js';
import {createGuns} from './guns.js';
import {WEAPONS,ORDER} from './weapons.js';
import {createGear} from './gear.js';
import {shadowLod} from './shadowlod.js';
import {createSoldier} from './soldier.js';
import {createZombie} from './zombie.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import * as THREE from 'three';
import {SURF_OFF,surface} from './surf.js';
import {weld} from './weld.js';
import {vcache} from './vcache.js';
import {preUploadBones} from './boneup.js';
import {RoundedBoxGeometry as RBox} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const R=new THREE.WebGLRenderer({antialias:true,stencil:true});
R.setPixelRatio(Math.min(devicePixelRatio,2));document.body.appendChild(R.domElement);preUploadBones(R);
// al apuntar: bordes oscurecidos que centran la mirada
const aimVeil=document.createElement('div');aimVeil.style.cssText='position:fixed;inset:0;pointer-events:none;opacity:0;background:radial-gradient(ellipse 72% 78% at 50% 52%,rgba(6,12,16,0) 55%,rgba(6,12,16,.32) 80%,rgba(6,12,16,.68) 100%)';R.domElement.after(aimVeil);
// velos a pantalla completa: solo se tocan cuando cambian y, apagados, no se componen
function veil(e,a){if(e._a===a)return;e._a=a;e.style.opacity=a;e.style.visibility=a>0?'':'hidden'}
const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(35,1,1,600);
function size(){R.setSize(innerWidth,innerHeight);C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix()}addEventListener('resize',size);size();
const SUN=new THREE.Vector3(.55,.72,.42).normalize();
const gnd=createGround(R,S,C),U=gnd.U,ground=gnd.ground,bake=gnd.bake;ground.renderOrder=.5;
// vegetacion
function tuft(){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
 for(let i=0;i<110;i++){const x=128+(Math.random()-.5)*90,l=60+Math.random()*170,a=(Math.random()-.5)*1.5+.25;
 g.strokeStyle=`hsl(${34+Math.random()*12},${32+Math.random()*18}%,${38+Math.random()*30}%)`;g.lineWidth=1+Math.random()*2.4;g.beginPath();g.moveTo(x,256);
 g.quadraticCurveTo(x+Math.sin(a)*l*.4,256-l*.75,x+Math.sin(a)*l*.9,256-Math.cos(a)*l);g.stroke();}
 const T=new THREE.CanvasTexture(c);T.colorSpace=THREE.SRGBColorSpace;T.anisotropy=4;return T}
const TT=tuft();const N=3400;
const quad=new THREE.PlaneGeometry(1,1).translate(0,.5,0);
const gm=new THREE.InstancedMesh(quad,new THREE.MeshBasicMaterial({map:TT,alphaTest:.12,transparent:true,depthWrite:false,side:2}),N);
const sg=new THREE.InstancedMesh(quad,new THREE.MeshBasicMaterial({map:TT,color:0x6a401a,transparent:true,opacity:.24,depthWrite:false,side:2}),N);
gm.frustumCulled=sg.frustumCulled=false;sg.renderOrder=1;S.add(sg,gm);
const rnd=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
let lastCell=null;const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),P=new THREE.Vector3(),Sc=new THREE.Vector3(),grassCol=new THREE.Color();
const GR=[null,'#b9d06a',null,'#9aa04e',null,null,null];
// hierba sembrada por casillas alrededor del jugador (franjas de dunas en la costa, praderas en la selva y el pantano)
function plant(fx,fz){let i=0;const E=new THREE.Euler();const ci=Math.round(fx/6),cj=Math.round(fz/6);
 for(let c=ci-17;c<=ci+17&&i<N;c++)for(let r=cj-17;r<=cj+8&&i<N;r++){const h=rnd(c,r),x0=c*6+rnd(c,r+3)*5,z0=r*6+rnd(c,r+9)*5,d=land(x0,z0);if(d<5)continue;
  const rg=region(x0,z0),dune=rg!==5&&rg!==6;let n=0;
  const wob=Math.sin(x0*.09)*3+Math.sin(z0*.07)*3;
  if(dune&&(Math.abs(d-9+wob)<2.6&&h<.66||Math.abs(d-29+wob)<3.4&&h<.42))n=13;
  else if(d>22){if(rg===1&&h<.5)n=7;else if(rg===3&&h<.45)n=7;else if(rg===0&&h<.1)n=9;else if(rg===2&&h<(Math.hypot(x0-FLAT[0][0],z0-FLAT[0][1])<80?.3:.09))n=5;else if(rg===4&&h<.06)n=4}
  for(let k=0;k<n&&i<N;k++){const x=x0+(rnd(c+k,r)-.5)*4.4,z=z0+(rnd(c,r+k+50)-.5)*3.4;if(land(x,z)<4||props.blocked(x,z,.4)||paved(x,z))continue;
   const s=(.5+Math.pow(rnd(c+k,r+90),2)*1.9)*(d<22?1:.75);
   Q.setFromEuler(E.set(-.25,(rnd(c+k,r+7)-.5)*1.4,0));M.compose(P.set(x,0,z),Q,Sc.set(s*1.5,s*1.1,1));gm.setMatrixAt(i,M);gm.setColorAt(i,grassCol.set(d>22&&GR[rg]||'#ffffff'));
   Q.setFromEuler(E.set(-Math.PI/2,-2.25,0,'YXZ'));M.compose(P.set(x,.02,z),Q,Sc.set(s*1.15,s*1.5,1));sg.setMatrixAt(i,M);i++}}
 gm.count=sg.count=i;gm.instanceMatrix.needsUpdate=sg.instanceMatrix.needsUpdate=true;if(gm.instanceColor)gm.instanceColor.needsUpdate=true}
// camioneta
const hemi=new THREE.HemisphereLight(0xcfe4ff,0xc99555,1.5);S.add(hemi);const dl=new THREE.DirectionalLight(0xfff0d8,2.2);dl.position.copy(SUN);S.add(dl);
const car=new THREE.Group(),body=new THREE.Group();car.add(body);S.add(car);
const mat=(c,r=.45,m=.15)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const paint=mat(0xe6dcc8,.38,.2),glass=mat(0x18242c,.12,.6),black=mat(0x151413,.8,0),chrome=mat(0x9b9a94,.3,.8),red=mat(0x9a2016,.4);
function slab(pts,width,m,bev=.07){const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(...p)));
 const g=new THREE.ExtrudeGeometry(s,{depth:width-bev*2,bevelEnabled:true,bevelSize:bev,bevelThickness:bev,bevelSegments:3});g.translate(0,0,-(width-bev*2)/2);
 const o=new THREE.Mesh(g,m);body.add(o);return o}
const box=(x,y,z,a,b,c,m,par=body)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(a,b,c),m);o.position.set(x,y,z);par.add(o);return o};
// eje +x = morro
slab([[-2.45,.62],[2.4,.62],[2.48,.95],[2.38,1.22],[1.05,1.34],[-.9,1.34],[-.9,.95],[-2.45,.95]],2.02,paint);
for(const z of[-.95,.95]){box(-1.68,1.14,z,1.55,.4,.12,paint)} box(-2.43,1.12,0,.12,.42,1.9,paint);box(-1.68,.97,0,1.5,.04,1.75,black);
slab([[-.9,1.3],[1.08,1.3],[.62,2.02],[-.82,2.02]],1.84,glass,.03);
slab([[-.88,1.98],[.66,1.98],[.58,2.12],[-.86,2.12]],1.9,paint,.05);
for(const z of[-.93,.93]){for(const x of[-.84,-.05])box(x,1.66,z,.11,.72,.06,paint);const a=box(.85,1.66,z,.1,.85,.06,paint);a.rotation.z=.57;
 box(1.0,1.45,z*1.17,.14,.2,.22,black);box(0,.66,z*1.06,2.0,.1,.22,black)}
box(2.52,.76,0,.18,.24,2.08,chrome);box(-2.55,.76,0,.18,.22,2.08,chrome);box(2.48,1.04,0,.06,.22,1.0,black);
for(const z of[-.74,.74]){box(2.49,1.05,z,.07,.2,.32,mat(0xfff6d0,.2));box(-2.51,1.13,z*1.17,.05,.24,.18,red)}
box(1.65,1.4,0,.65,.09,.7,paint);for(let i=0;i<4;i++)box(1.65,1.46,-.24+i*.16,.5,.03,.05,black);
// equipo de supervivencia sobre la carroceria
const fuseInto=(g,par)=>{g.updateMatrix();for(const o of[...g.children]){o.updateMatrix();o.applyMatrix4(g.matrix);par.add(o)}par.remove(g)};
const tan=mat(0x8d7a52,.95,0),olive=mat(0x58603a,.55,.25),wood=mat(0x8a6238,.85,0),orange=mat(0xd2622f,.5,.15),tire=mat(0x1a1918,.9,0),steel=mat(0x6d6c66,.45,.7),lamp=mat(0xfff6d0,.25,.1);
const rbox=(x,y,z,a,b,c,m,r=.04,par=body)=>{const o=new THREE.Mesh(new RBox(a,b,c,1,Math.min(r,a/2.2,b/2.2,c/2.2)),m);o.position.set(x,y,z);par.add(o);return o};
const bar=(p,q,r,m=black,par=body)=>{const A=new THREE.Vector3(...p),B=new THREE.Vector3(...q),d=B.clone().sub(A),o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d.length(),7),m);o.position.copy(A).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());par.add(o);return o};
// defensa delantera con cabrestante
for(const z of[-.72,-.24,.24,.72])bar([2.68,.6,z],[2.68,1.2,z],.04);for(const y of[.62,.93,1.2])bar([2.68,y,-.86],[2.68,y,.86],y>1?.048:.038);for(const z of[-.72,.72]){bar([2.68,.66,z],[2.4,.66,z],.05);bar([2.68,1.2,z],[2.36,1.26,z],.032)}
bar([2.7,.77,-.2],[2.7,.77,.2],.085,steel);rbox(2.72,.77,0,.08,.08,.1,orange,.02);
// faros con aro, pilotos y rejilla
for(const z of[-.74,.74]){const o=new THREE.Mesh(new THREE.TorusGeometry(.12,.025,6,16),chrome);o.rotation.y=Math.PI/2;o.position.set(2.53,1.05,z);body.add(o);bar([2.5,1.05,z],[2.55,1.05,z],.095,lamp)}
for(let i=-4;i<=4;i++)box(2.525,1.04,i*.105,.03,.2,.028,chrome);
// juntas de puertas, tiradores, estribos y aletines
for(const z of[-1.014,1.014]){for(const x of[-.84,.02,.98])box(x,1.1,z,.018,.46,.008,black);box(.07,.9,z,1.84,.016,.008,black);for(const x of[-.68,.18])rbox(x,1.22,z*1.012,.15,.04,.035,chrome,.012);
 rbox(.04,.5,z*1.13,2.0,.06,.24,steel,.02);for(let i=0;i<9;i++)box(-.86+i*.22,.535,z*1.13,.09,.012,.2,black);bar([-1.05,.62,z*.9],[-.85,.5,z*1.1],.025);bar([1.05,.62,z*.9],[.9,.5,z*1.1],.025);
 rbox(-2.28,.5,z*1.06,.04,.34,.34,tire,.012);rbox(.88,.5,z*1.06,.04,.34,.34,tire,.012)}
box(1.07,1.355,0,.05,.04,1.8,black);for(const z of[-.45,.35]){const w=box(1.0,1.5,z,.02,.025,.55,black);w.rotation.x=.12}
// portaequipajes con bidones, lona enrollada y barra de focos
for(const z of[-.86,.86]){bar([-.84,2.27,z],[.6,2.27,z],.032);for(const x of[-.8,-.1,.56])bar([x,2.1,z],[x,2.27,z],.028)}for(const x of[-.84,-.48,-.12,.24,.6])bar([x,2.24,-.86],[x,2.24,.86],.024);
for(const[z,m]of[[-.55,orange],[-.18,olive]]){rbox(-.46,2.46,z,.5,.42,.28,m,.08);bar([-.58,2.72,z],[-.34,2.72,z],.025,m);bar([-.58,2.66,z],[-.58,2.72,z],.022,m);bar([-.34,2.66,z],[-.34,2.72,z],.022,m);for(const a of[-1,1]){const l=box(-.46,2.46,z+a*.145,.36,.03,.008,black);l.rotation.z=a*.65}}
bar([.12,2.4,-.1],[.12,2.4,.72],.15,tan);for(const z of[.08,.52]){const o=new THREE.Mesh(new THREE.TorusGeometry(.155,.018,5,14),black);o.position.set(.12,2.4,z);body.add(o)}
bar([.66,2.3,-.82],[.66,2.3,.82],.025);for(const z of[-.6,-.2,.2,.6]){rbox(.69,2.31,z,.13,.15,.24,black,.04);rbox(.762,2.31,z,.02,.1,.19,lamp,.008)}
// caja: cajas, saco, pala, rueda de repuesto y cinchas
rbox(-1.35,1.18,-.45,.62,.4,.55,wood,.025);for(const x of[-1.58,-1.12])box(x,1.18,-.45,.07,.42,.57,black);rbox(-1.38,1.1,.46,.55,.26,.55,olive,.05);rbox(-1.38,1.25,.46,.57,.05,.57,black,.015);
bar([-2.1,1.17,-.62],[-2.1,1.17,.05],.19,tan);for(const z of[-.48,-.1])bar([-2.1,1.17,z],[-2.1,1.17,z+.05],.198,black);
{const sp_=new THREE.Group();sp_.position.set(-2.05,1.24,.46);sp_.rotation.z=.28;body.add(sp_);const t=new THREE.Mesh(new THREE.TorusGeometry(.3,.13,8,18),tire);t.rotation.y=Math.PI/2;sp_.add(t);const h=new THREE.Mesh(new THREE.CylinderGeometry(.19,.19,.12,14).rotateZ(Math.PI/2),steel);sp_.add(h);fuseInto(sp_,body)}
for(const x of[-2.38,-1.7,-1.0]){bar([x,1.36,-.98],[x,1.42,-.98],.03,steel);bar([x,1.36,.98],[x,1.42,.98],.03,steel)}
bar([-2.38,1.43,-.98],[-1.0,1.43,-.98],.028);bar([-2.38,1.43,.98],[-1.0,1.43,.98],.028);
bar([-2.34,1.3,-1.05],[-1.2,1.3,-1.05],.022,wood);rbox(-1.1,1.3,-1.055,.24,.2,.03,steel,.012);rbox(-2.36,1.3,-1.055,.06,.12,.04,wood,.012);
// escape, antena, enganche y matricula
bar([-2.3,.52,-.62],[-2.68,.52,-.62],.062,steel);bar([-2.66,.52,-.62],[-2.7,.52,-.62],.045,black);bar([-.86,2.1,.9],[-1.06,3.15,.9],.012);rbox(-2.68,.72,0,.12,.1,.18,black,.02);rbox(-2.66,.94,.46,.03,.18,.46,mat(0xd9c46a,.6,.1),.008);
for(let i=0;i<5;i++)box(-2.52,1.12,-.5+i*.25,.012,.3,.03,steel);
const wheels=[];
for(const [x,z,f] of[[1.6,1.0,1],[1.6,-1.0,1],[-1.55,1.0,0],[-1.55,-1.0,0]]){const piv=new THREE.Group();piv.position.set(x,.52,z);car.add(piv);
 const sp=new THREE.Group();piv.add(sp);
 const cyl=(r,h,m,n)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,n).rotateX(Math.PI/2),m);sp.add(o)};
 cyl(.5,.4,tire,24);cyl(.36,.41,black,20);cyl(.28,.43,steel,16);cyl(.12,.47,chrome,10);box(0,0,0,.46,.075,.45,black,sp);box(0,0,0,.075,.46,.45,black,sp);
 for(let i=0;i<18;i++){const a=i/18*6.283;for(const s of[-1,1]){const t=new THREE.Mesh(new THREE.BoxGeometry(.11,.065,.17),tire);t.position.set(Math.cos(a+s*.06)*.505,Math.sin(a+s*.06)*.505,s*.103);t.rotation.z=a+Math.PI/2;sp.add(t)}}
 for(let i=0;i<6;i++){const a=i/6*6.283+.5,b=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.46,6).rotateX(Math.PI/2),chrome);b.position.set(Math.cos(a)*.2,Math.sin(a)*.2,0);sp.add(b)}
 const arch=new THREE.Mesh(new THREE.TorusGeometry(.62,.09,6,16,Math.PI),black);arch.position.set(x,.54,z*1.02);car.add(arch);
 wheels.push({piv,sp,f})}
function fuse(par){const by=new Map();for(const o of[...par.children])if(o.isMesh){o.updateMatrix();const g=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrix);
 if(!by.has(o.material))by.set(o.material,[]);by.get(o.material).push(g);par.remove(o)}
 for(const[m,gs]of by)par.add(new THREE.Mesh(weld(mergeGeometries(gs)),m))}
fuse(body);fuse(car);wheels.forEach(w=>fuse(w.sp));
{const tireW=tire.clone(),steelW=steel.clone(),blackW=black.clone(),chromeW=chrome.clone();for(const w of wheels)for(const o of w.sp.children)o.material=o.material===tire?tireW:o.material===steel?steelW:o.material===black?blackW:o.material===chrome?chromeW:o.material;
 surface(tireW,'rubber',{rim:.06});surface(steelW,'metal',{rim:.06});surface(blackW,'rubber',{rim:.06});surface(chromeW,'metal',{rim:.06});
 const D={dust:1.05,rim:.07};surface(paint,'paint',D);surface(red,'paint',D);surface(olive,'paint',{...D,seed:3});surface(orange,'paint',{...D,seed:7});surface(black,'rubber',D);surface(tire,'rubber',D);surface(steel,'metal',D);surface(chrome,'metal',D);surface(tan,'cloth',D);surface(wood,'wood',D);surface(glass,'keep',{dust:1.5,rim:.35})}
// sombra proyectada
const shadow=car.clone(true);const shm=new THREE.MeshBasicMaterial({color:0x3a1f08,transparent:true,opacity:.5,depthWrite:false,stencilWrite:true,stencilFunc:THREE.NotEqualStencilFunc,stencilRef:1,stencilZPass:THREE.ReplaceStencilOp});
// la sombra es una sola silueta: todas sus piezas en una unica llamada de dibujo
{shadow.updateMatrixWorld(true);const inv=shadow.matrixWorld.clone().invert(),gs=[];shadow.traverse(o=>{if(!o.isMesh)return;const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry,q=new THREE.BufferGeometry();q.setAttribute('position',g.attributes.position.clone());gs.push(q.applyMatrix4(inv.clone().multiply(o.matrixWorld)))});
 shadow.clear();const o=new THREE.Mesh(vcache(weld(mergeGeometries(gs))),shm);o.renderOrder=3;shadow.add(o)}
const proj=new THREE.Matrix4().set(1,-SUN.x/SUN.y,0,0, 0,0,0,.05, 0,-SUN.z/SUN.y,1,0, 0,0,0,1);
const sroot=new THREE.Group();sroot.matrixAutoUpdate=false;sroot.matrix.copy(proj);sroot.add(shadow);S.add(sroot);
const heroP=new THREE.Vector3(),props=createProps(S,sroot,shm,heroP);props.layout();
let tracks=null;
// polvo
function puffTex(){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,2,32,32,31);r.addColorStop(0,'rgba(255,255,255,.8)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)}
const PT=puffTex(),dust=[];for(let i=0;i<220;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:PT,transparent:true,depthWrite:false,opacity:0}));s.renderOrder=4;s.userData={l:0};s.visible=false;S.add(s);dust.push(s)}let di=0;
function emit(x,z,wet,k){const s=dust[di=(di+1)%dust.length];s.material.color.set(wet?0xffffff:0xffe9bd);s.position.set(x+(Math.random()-.5),.3,z+(Math.random()-.5));
 if(U.night.value>.05)s.material.color.multiply(U.tint.value);s.visible=true;s.userData={l:1,k,vx:(Math.random()-.5)*2,vz:(Math.random()-.5)*2,vy:.5+Math.random()*(wet?2.5:1)}}
// control
const st={x:G.start[0],z:G.start[1],a:0,vx:14,vz:0,steer:0,s:0};const keys={};
addEventListener('keydown',e=>keys[e.key]=1);addEventListener('keyup',e=>keys[e.key]=0);
let touch=null,auto=true;const knob=document.getElementById('k');
const mv=e=>{if(!touch||e.pointerId!==touch.id)return;touch.x=e.clientX;touch.y=e.clientY;knob.style.transform=`translate(${Math.max(-50,Math.min(50,e.clientX-touch.x0))}px,${Math.max(-50,Math.min(50,e.clientY-touch.y0))}px)`};
addEventListener('pointerdown',e=>{if(touch||!ui?.touchOn())return;auto=false;touch={id:e.pointerId,x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY};knob.parentNode.style.cssText=`display:block;left:${e.clientX-60}px;top:${e.clientY-60}px`});
addEventListener('pointermove',mv);const up=e=>{if(touch&&e.pointerId===touch.id){touch=null;knob.parentNode.style.display='none';knob.style.transform=''}};addEventListener('pointerup',up);addEventListener('pointercancel',up);
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
function pad(){try{for(const p of navigator.getGamepads?.()||[])if(p&&p.connected){const b=i=>p.buttons[i]?.value||0;let x=p.axes[0]||0;x=Math.abs(x)<.12?0:(x-Math.sign(x)*.12)/.88;
 return{turn:Math.max(-1,Math.min(1,-x)),gas:b(7),brake:b(6),drift:!!p.buttons[2]?.pressed,tri:!!p.buttons[3]?.pressed,cir:!!p.buttons[1]?.pressed,l1:b(4),r1:b(5),r3:b(11),rx:p.axes[2]||0,ry:p.axes[3]||0,pad:p,ax:p.axes[0]||0,ay:p.axes[1]||0,du:0,dr:0}}}catch(e){}return null}
let usingPad=false;let ui=null,game=null;
// personaje con esqueleto
const pm=new THREE.PMREMGenerator(R),envT=pm.fromScene(new RoomEnvironment(),.04).texture,soldier=createSoldier(envT);pm.dispose();
const me=new THREE.Group();me.add(soldier.root);me.visible=false;me.scale.setScalar(.85);soldier.root.traverse(o=>{if(o.isMesh&&!o.userData.lit){o.material.color.setScalar(1.45);o.material.envMapIntensity=.8}});S.add(me);
const meSh=soldier.makeShadow(shm);meSh.renderOrder=3;sroot.add(meSh);
let foot=1;
const W={on:false,vx:0,vz:0,x:0,z:0,a:0,ph:0,dist:0,zoom:1};let asked=false,triWas=false;
addEventListener('keydown',e=>{if(e.code==='KeyE'&&!e.repeat)asked=true});
function say(m){ui?.toast(m)}
function toggle(){if(C_.anim||H_.caught||!game.started)return;if(game.interact())return;if(W.on&&Math.hypot(W.x-st.x,W.z-st.z)>4.5){if(game.S.weapons.length>1)game.cycleWeapon(1);else say('Solo llevas la pistola');return}if(W.on&&story.noCar()){say('No arranca: le falta la batería');return}const sp0=Math.hypot(st.vx,st.vz);if(W.on||sp0<=3)C_.rel=null;const sp=Math.hypot(st.vx,st.vz),fx=Math.cos(st.a),fz=-Math.sin(st.a);
 if(!W.on){if(sp>3){say('Frena para bajar');return}
  // sale por el lado de la arena
  const k=fx>=0?1:-1;W.vx=W.vz=0;W.on=true;auto=false;st.vx=st.vz=st.steer=0;C_.crouch=C_.aimT=C_.fire=false;C_.drive=false;soldier.hideLegs(false);C_.anim={type:'out',t:0,k};humans.boarding(false)}
 else{const lz=(W.x-st.x)*Math.sin(st.a)+(W.z-st.z)*Math.cos(st.a);C_.crouch=C_.aimT=C_.fire=false;C_.anim={type:'in',t:0,k:lz>=0?1:-1,x:W.x,z:W.z}}}
meSh.visible=false;
// sonido (pack propio KK)
const AC=window.AudioContext||window.webkitAudioContext,ax=AC?new AC():null,buf={},SFX={on:true,count:{}};
let out=null;if(ax){out=ax.createGain();const cp=ax.createDynamicsCompressor();out.connect(cp);cp.connect(ax.destination);
 for(const[n,b]of Object.entries(SOUNDS))ax.decodeAudioData(Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer).then(a=>buf[n]=a).catch(()=>{})}
const last={};const lastPlay={};function play(name,vol=1,delay=0,spread=.04){if(name.startsWith('HIT')){const n=performance.now();if(n-(lastPlay[name]||0)<45)return;lastPlay[name]=n}SFX.count[name]=(SFX.count[name]||0)+1;if(!ax||!SFX.on||!buf[name]||ax.state!=='running')return;const src=ax.createBufferSource(),g=ax.createGain();src.buffer=buf[name];src.playbackRate.value=1+(Math.random()-.5)*spread*2;g.gain.value=vol;src.connect(g);g.connect(out);src.start(ax.currentTime+delay)}
function any(group,n,vol,delay){let i=1+Math.floor(Math.random()*n);if(i===last[group])i=i%n+1;last[group]=i;play(group+'_0'+i,vol,delay)}
const unlock=()=>{try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}if(ax&&ax.state!=='running')ax.resume().catch(()=>{})};
for(const n of['pointerdown','pointerup','touchend','keydown'])addEventListener(n,unlock,true);
// bucles del vehículo (ElevenLabs)
const loopNodes={};if(ax)for(const[n,L]of Object.entries(LOOPS))ax.decodeAudioData(Uint8Array.from(atob(L.data),c=>c.charCodeAt(0)).buffer).then(a=>{const src=ax.createBufferSource(),g=ax.createGain();src.buffer=a;src.loop=true;src.loopStart=.25;src.loopEnd=.25+L.len;g.gain.value=0;src.connect(g);g.connect(out);src.start(0,.25);loopNodes[n]={src,g,vol:0,rate:1}}).catch(()=>{});
function setLoop(n,vol,rate,tc=.08){const o=loopNodes[n];if(!o)return;o.vol=vol;o.rate=rate;o.g.gain.setTargetAtTime(vol,ax.currentTime,tc);o.src.playbackRate.setTargetAtTime(rate,ax.currentTime,.1)}
const audio=createAudio(ax,out,SFX,()=>focus()),sfx=audio.sfx;let items=null,hazards=null;
const gulls=[];if(ax)GULLS.forEach(b=>ax.decodeAudioData(Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer).then(a=>gulls.push(a)).catch(()=>{}));
let gullT=3,gullN=0;
function ambient(dt,dist){if(!ax)return;const near=Math.max(0,Math.min(1,1-Math.max(0,dist)/38));setLoop('mar_orilla',.16+.5*near*near,1,.3);
 if((gullT-=dt)>0)return;gullT=4+Math.random()*9;if(!gulls.length||!SFX.on||ax.state!=='running')return;gullN++;
 const src=ax.createBufferSource(),g=ax.createGain(),p=ax.createStereoPanner?ax.createStereoPanner():null;src.buffer=gulls[Math.floor(Math.random()*gulls.length)];src.playbackRate.value=.93+Math.random()*.14;g.gain.value=.1+Math.random()*.2;
 src.connect(g);if(p){p.pan.value=Math.random()*1.6-.8;g.connect(p);p.connect(out)}else g.connect(out);src.start()}
let rev=0,slide=0;
function motor(dt,running,sp,gas,lat,drift){if(!ax)return;out.gain.setTargetAtTime(SFX.on?1:0,ax.currentTime,.03);
 const k=Math.min(1,sp/19);rev+=(Math.min(1,k*.75+gas*.35)-rev)*Math.min(1,dt*5);const m=Math.min(1,rev*2.6),on=running?1:0;
 setLoop('motor_ralenti',on*.42*(1-m*.85),1+rev*.5,running?.08:.2);setLoop('motor_marcha',on*m*(.2+.2*gas+.08*k),.72+rev*.62,running?.08:.2);
 const want=running&&sp>4?Math.min(1,Math.max(0,(Math.abs(lat)-1.2)/6)+(drift?.45:0))*Math.min(1,(sp-4)/6):0;slide=want;
 setLoop('derrape_arena',want*.8,.9+k*.25,want>.05?.05:.12)}
document.addEventListener('visibilitychange',()=>{if(!ax)return;if(document.hidden)ax.suspend();else ax.resume().catch(()=>{})});
// combate y posturas
const C_={ammo:30,rel:null,relAsk:false,sqWas:false,crouch:false,aimT:false,fire:false,cool:0,cirWas:false,anim:null,drive:false,aimA:0,shots:0};
addEventListener('keydown',e=>{if(e.repeat)return;if(e.code==='KeyC')C_.crouch=!C_.crouch;if(e.code==='KeyV')C_.aimT=!C_.aimT;if(e.code==='KeyF')C_.fire=true;if(e.code==='KeyR')C_.relAsk=true});addEventListener('keyup',e=>{if(e.code==='KeyF')C_.fire=false;if(e.code==='KeyG')nade('frag',false);if(e.code==='KeyB')nade('smoke',false)});
function reloadTick(dt,gp){const sq=!!gp&&(W.on?gp.drift:gp.r3>.5);if(sq&&!C_.sqWas)C_.relAsk=true;C_.sqWas=sq;
 const S_=game.S,w=game.weapon(),res=game.reserve();
 if((C_.relAsk||S_.mags[S_.weapon]<=0)&&C_.rel===null&&S_.mags[S_.weapon]<w.mag&&res>0&&!C_.anim)C_.rel=0;C_.relAsk=false;
 if(C_.reviving)C_.relAsk=false;const pressing=wantFire(gp,W.on);if(pressing&&!C_.pressed&&(C_.rel!==null||S_.mags[S_.weapon]<=0))sfx(w.sid+'_dry');
 if(pressing&&!C_.pressed&&S_.mags[S_.weapon]<=0&&res<=0){S_.weapon='pistola';say('Sin munición: sacas la pistola')}C_.pressed=pressing;
 if(C_.rel!==null){const was=C_.rel;C_.rel+=dt/w.rel;const seq=w.pump?[[.2,'E1_rel1'],[.48,'E1_rel2'],[.72,'E1_rel2'],[.9,'E1_pump']]:[[.2,w.sid+'_rel1'],[.68,w.sid+'_rel2'],[.85,w.sid+'_rel3']];if(w.sid==='E2')seq[2][1]='E2_action',seq.push([.93,'E2_rel3']);if(w.mg)seq.push([.34,w.mg]);for(const[at,n]of seq)if(was<at&&C_.rel>=at)sfx(n,{gap:0});if(C_.rel>=1){C_.rel=null;const take=Math.min(w.mag-S_.mags[S_.weapon],res);S_.mags[S_.weapon]+=take;if(w.ammo)S_.res[w.ammo]-=take}}}
const flash=new THREE.Sprite(new THREE.SpriteMaterial({map:PT,color:0xffc45a,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));flash.visible=false;flash.renderOrder=6;S.add(flash);
const tracers=Array.from({length:10},()=>{const m=new THREE.Mesh(new THREE.BoxGeometry(1,.05,.05),new THREE.MeshBasicMaterial({color:0xfff0a8,transparent:true,depthWrite:false}));m.visible=false;m.renderOrder=6;m.userData.l=0;S.add(m);return m});let ti=0;
const mp=new THREE.Vector3(),md=new THREE.Vector3(),X=new THREE.Vector3(1,0,0);
function tracer(p,d,r){const t=tracers[ti=(ti+1)%tracers.length];t.userData={l:.09,p:p.clone(),d:d.clone(),s:0,r};t.quaternion.setFromUnitVectors(X,d);t.visible=true}
const bd_=new THREE.Vector3();
const ejP=new THREE.Vector3();
function fire(gp){const w=game.weapon(),S_=game.S;soldier.muzzle(mp,md);md.y=0;md.normalize();
 S_.mags[S_.weapon]--;sfx(w.sid+'_shot',{gap:20,vol:w.snd});if(w.pump)sfx('E1_pump',{delay:.38});if(w.sid==='E2')sfx('E2_action',{delay:.1});game.noise(w.noise);
 shake=Math.max(shake,w.shake*(W.on?1:.6));C_.shots++;rumble(gp,w.hap[0],w.hap[1],w.hap[2]);
 if(w.launch){game.prog.weaponXp(w.id,14);const a=launchAim(gp);items.throwIt('launch',mp,md.set(a.x,0,a.z),a.d);return}
 flash.position.copy(mp).addScaledVector(md,.15);flash.visible=true;flash.userData.l=.05;flash.scale.setScalar((.8+Math.random()*.6)*(w.pel>1||w.dmg>2?1.7:1));
 if(w.eject!==false)items.eject(ejP.copy(mp).addScaledVector(md,-.85),md.x,md.z,w,w.pump?.45:0);
 if(pickAim(md,w.range)){const t_=zAim(W.on&&C_.crouch),dx=t_.x-mp.x,dz=t_.z-mp.z,q=Math.hypot(dx,dz);if(q<w.range&&q>.6&&Math.abs(wrap(Math.atan2(dz,dx)-Math.atan2(md.z,md.x)))<.13){md.set(dx/q,0,dz/q)}}
 const base=Math.atan2(md.z,md.x),dmg=w.dmg,aimed=wantAim(gp,W.on);
 for(let p=0;p<w.pel;p++){const an=base+(Math.random()-.5)*w.spread*(aimed?.6:1);
  items.shoot({x:mp.x,y:mp.y,z:mp.z,dx:Math.cos(an),dz:Math.sin(an),w,dmg,p,gp,aim:aimed,low:W.on&&C_.crouch,max:w.range*(.9+Math.random()*.1)})}}
// un tramo de bala: devuelve true si se detiene
const LOW=new Set(['barrel','crate','sandbags','woodfence','fence','cart','wreck','rock','drift']);
const THIN=new Set(['crate','woodfence','cart']);
function bulletStep(b,seg){const w=b.w,m=b.trav+seg*.5,fall=m<=w.ef?1:Math.max(w.min,1-(1-w.min)*(m-w.ef)/Math.max(1,w.range-w.ef));
 // coberturas: junto a un objeto bajo se dispara por encima
 const wall=props.hit(b.x,b.z,b.dx,b.dz,b.trav?0:.35,seg,1.2,(c,t)=>c.h<=1.65&&b.trav+t<2.5);let lim=wall?wall.t:seg;
 const hm=humans.probe(b.x,b.z,b.dx,b.dz,lim);if(hm)lim=hm.t;
 let nest=null;for(const n of foes.nests)if(n.on){const rx=n.x-b.x,rz=n.z-b.z,al=rx*b.dx+rz*b.dz,pe=Math.abs(rx*b.dz-rz*b.dx);if(al>0&&al<lim+1&&pe<1.55){nest=n;lim=Math.max(0,al-1)}}
 mp.set(b.x,b.y,b.z);const had=b.done.size;zShot(b.dx,b.dz,lim,b.gp,b.dmg*fall,b);b.left-=b.done.size-had;if(b.left<=0)return true;
 const hx=b.x+b.dx*lim,hz=b.z+b.dz*lim;
 if(nest){foes.hitNest(nest,17*b.dmg*fall);play('HIT_marker',.4,0,.15);return true}
 if(hm&&lim===hm.t){humans.hurt(hm.h,26*b.dmg*fall);play('HIT_marker',.45);return true}
 if(wall){const it=wall.it,k=hazards.kind(it);if(k){hazards.damage(it,20*b.dmg*fall,hx,hz);if(w.pierce>=1.5||b.left>1){if(THIN.has(it.type)){b.dmg*=.6;return false}}}
  else{if(b.p<2)sfx(it&&/rock|ruin|house|well/.test(it.type)?'IMP_block':it&&/container|crane|boat|lamp|bollard/.test(it.type)?'IMP_metal':'IMP_wood',{x:hx,z:hz,vol:.7,gap:60});if(Math.random()<.07)sfx('IMP_ricochet',{x:hx,z:hz})}
  for(let i=0;i<2;i++)emit(hx,hz,false,.6);return true}
 return false}
function bulletEnd(b){if(b.p>2)return;const wet=land(b.x,b.z)<0;for(let i=0;i<2;i++)emit(b.x,b.z,wet,.7);if(!wet&&b.p===0)sfx(Math.random()<.5?'IMP_sand':'IMP_ground',{x:b.x,z:b.z,vol:.5})}
function effects(dt){if(flash.visible&&(flash.userData.l-=dt)<=0)flash.visible=false;for(const t of tracers){if(!t.visible)continue;const u=t.userData;u.s+=dt*110;u.l-=dt*.25;const len=Math.min(2.6,u.s);t.scale.x=len;t.position.copy(u.p).addScaledVector(u.d,Math.min(u.s,u.r)-len/2);if(u.s>u.r)t.visible=false}}
const aimStick=gp=>{if(!gp||Math.hypot(gp.rx,gp.ry)<.35)return null;const mx=gp.rx,my=-gp.ry;return Math.atan2(-(mx*.207-my*.978),mx*.978+my*.207)};
const wantFire=(gp,foot)=>C_.fire||!!gp&&(foot?gp.gas>game.weapon().tr:gp.r1>.3);
const wantAim=(gp,foot)=>C_.aimT||!!gp&&(foot?gp.brake>game.weapon().ta:gp.l1>.3);
function shootTick(dt,gp,shoot){C_.cool-=dt;C_.quiet=(C_.quiet||0)+dt;if(C_.quiet>.32)C_.burst=0;const w=game.weapon();if(!shoot)C_.held=false;if(shoot&&C_.cool<=0&&C_.rel===null&&!C_.nade&&!C_.reviving&&game.S.mags[game.S.weapon]>0&&(w.auto||!C_.held)){C_.held=true;C_.cool=w.cool;C_.burst=w.cool>.2?0:C_.quiet>.32?0:(C_.burst||0)+1;C_.quiet=0;return true}return false}
// zombi
const NZB=13,HORDE=[];let zombie,zg,zSh,pool,mound,flying,Z,curU;
const pickU=u=>({zombie,zg,zSh,pool,mound,flying,Z}=curU=u);
// sangre: gotas con gravedad (1 sola llamada) y manchas que se quedan en la arena (1 llamada)
const ND=72,NS=56,SLIFE=20,SOAK=10,m4=new THREE.Matrix4(),qq=new THREE.Quaternion(),v3=new THREE.Vector3(),s3=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0),ZERO=new THREE.Matrix4().makeScale(0,0,0);
const dropM=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.036,0),new THREE.MeshBasicMaterial({color:0x6f0b08}),ND);dropM.frustumCulled=false;S.add(dropM);
function splatTex(){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#fff';const o=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,7);g.fill()};
 let s=9;const r=()=>(s=s*16807%2147483647)/2147483647;o(64,64,24);for(let i=0;i<16;i++){const a=r()*6.283,d=14+r()*17;o(64+Math.cos(a)*d,64+Math.sin(a)*d,4+r()*9)}for(let i=0;i<22;i++){const a=r()*6.283,d=36+r()*24;o(64+Math.cos(a)*d,64+Math.sin(a)*d,1+r()*3.4)}return new THREE.CanvasTexture(c)}
const splatM=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:splatTex(),color:0x5e0f08,transparent:true,opacity:.55,depthWrite:false}),NS);splatM.frustumCulled=false;splatM.renderOrder=2;S.add(splatM);
const soak=new THREE.InstancedBufferAttribute(new Float32Array(NS),1);splatM.geometry.setAttribute('aSoak',soak);
splatM.material.onBeforeCompile=sh=>{sh.vertexShader='attribute float aSoak;varying float vSoak;varying vec2 vWp;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vSoak=aSoak;vWp=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xz;');
 sh.fragmentShader='varying float vSoak;varying vec2 vWp;\nfloat bh(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}\nfloat bn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(bh(i),bh(i+vec2(1,0)),f.x),mix(bh(i+vec2(0,1)),bh(i+vec2(1,1)),f.x),f.y);}\n'+sh.fragmentShader.replace('#include <alphamap_fragment>','#include <alphamap_fragment>\n float gone=1.-vSoak;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.055,.018),smoothstep(.05,.75,gone));float nz=bn(vWp*26.)*.65+bn(vWp*8.)*.35;diffuseColor.a*=smoothstep(gone*1.15-.2,gone*1.15+.05,nz*.8+diffuseColor.a*.4)*(1.-smoothstep(.7,1.,gone));')};
const drops=Array.from({length:ND},()=>({on:false,p:new THREE.Vector3(),v:new THREE.Vector3(),s:1}));let dri=0,spi=0;
for(let i=0;i<ND;i++)dropM.setMatrixAt(i,ZERO);for(let i=0;i<NS;i++)splatM.setMatrixAt(i,ZERO);
const stains=Array.from({length:NS},()=>({t:0,x:0,y:0,z:0,r:0,sx:0,sz:0}));
function drawStain(i,k){const q=stains[i];m4.compose(v3.set(q.x,q.y,q.z),qq.setFromAxisAngle(UP,q.r),s3.set(q.sx,1,q.sz));splatM.setMatrixAt(i,k>0?m4:ZERO);soak.array[i]=k;soak.needsUpdate=true;splatM.instanceMatrix.needsUpdate=true}
// "calor": cuanta mas accion reciente, menos aporta cada golpe menor
let gore=0;const calm=()=>1/(1+gore*.2);
function near(x,z){const d=Math.hypot(x-(W.on?W.x:st.x),z-(W.on?W.z:st.z));return Math.max(0,Math.min(1,(30-d)/16))}
function splat(x,z,s){if(land(x,z)<.4||!near(x,z))return;s*=.7+.3*calm();
 // las manchas cercanas se funden en una en vez de apilarse
 for(let i=0;i<NS;i++){const q=stains[i];if(q.t>0&&Math.hypot(q.x-x,q.z-z)<Math.max(q.sx,s)*.55){const g=Math.min(1+s*.2,Math.max(1,.62/q.sx));q.sx*=g;q.sz*=g;q.t=SLIFE;drawStain(i,1);return}}
 // hueco libre o la mas antigua; si quedan pocos, las viejas empiezan a absorberse antes (nunca desaparecen de golpe)
 let slot=0,old=-1,live=0;for(let i=0;i<NS;i++){const t=stains[i].t;if(t<stains[slot].t)slot=i;if(t>SOAK){live++;if(old<0||t<stains[old].t)old=i}}
 if(live>NS*.65&&old>=0)stains[old].t=SOAK;
 Object.assign(stains[slot],{t:SLIFE,x,y:.036+(spi++%9)*.0007,z,r:Math.random()*6.283,sx:s*(.8+Math.random()*.5),sz:s*(.8+Math.random()*.5)});drawStain(slot,1)}
// la arena absorbe las manchas
function stainTick(dt){for(let i=0;i<NS;i++){const q=stains[i];if(q.t<=0)continue;q.t-=dt;if(q.t<SOAK)drawStain(i,Math.max(0,q.t/SOAK))}}
// key: momentos importantes (amputacion, atropello) conservan su fuerza
function spray(p,d,n,speed,spread,key){const f=near(p.x,p.z);if(!f)return;n=n*f*(key?.5+.5*calm():calm());n=Math.floor(n+Math.random());gore+=n*.1;
 for(let i=0;i<n;i++){let j=-1;for(let a=1;a<=ND;a++){const c=(dri+a)%ND;if(!drops[c].on){j=c;break}}if(j<0){if(!key)return;j=(dri+1)%ND}
  const q=drops[dri=j],k=speed*(.35+Math.random()*.85);q.on=true;q.p.copy(p);q.v.set(d.x*k+(Math.random()-.5)*spread,d.y*k+(Math.random()-.2)*spread*.8,d.z*k+(Math.random()-.5)*spread);q.s=.4+Math.random()*.6}}
let dropsLive=false;
function bloodTick(dt){gore*=Math.exp(-.45*dt);stainTick(dt);let any_=false;for(let i=0;i<ND;i++){const q=drops[i];if(!q.on)continue;any_=true;q.v.y-=14*dt;q.v.multiplyScalar(1-1.2*dt);q.p.addScaledVector(q.v,dt);
  if(q.p.y<.04){q.on=false;if(Math.random()<.14)splat(q.p.x,q.p.z,.09+q.s*.12);if(land(q.p.x,q.p.z)<.4)emit(q.p.x,q.p.z,true,.2);dropM.setMatrixAt(i,ZERO);continue}
  const sp=q.v.length();m4.compose(q.p,qq.setFromUnitVectors(UP,v3.copy(q.v).multiplyScalar(1/(sp||1))),s3.set(q.s,q.s*(1+Math.min(1.8,sp*.28)),q.s));dropM.setMatrixAt(i,m4)}
 if(any_||dropsLive)dropM.instanceMatrix.needsUpdate=true;dropsLive=any_}
function mist(p,n,k,sc){for(let i=0;i<n;i++){emit(p.x,p.z,false,k);const s=dust[di];s.material.color.set(i&1?0x8c1a12:0x5a0d0a);s.position.set(p.x,p.y,p.z);s.userData.sc=sc;s.userData.vy*=.3}}
// miembros arrancados
function throwPiece(q,d,power){const f=flying.find(f=>f.obj===q.obj);if(!f)return;f.on=true;f.t=0;f.sp=0;f.r=q.radius;const head=q.key==='head';
 f.axis=head?null:new THREE.Vector3(Math.sign(+q.key.slice(-2)||1)*.3,-1,.06).normalize();
 f.v.set(d.x*power*(.6+Math.random()*.5)+(Math.random()-.5)*1.5,2.6+Math.random()*2+(head?.8:0),d.z*power*(.6+Math.random()*.5)+(Math.random()-.5)*1.5);f.w.set((Math.random()-.5)*14,(Math.random()-.5)*8,(Math.random()-.5)*14)}
function piecesTick(dt){for(const u of HORDE)for(const f of u.flying){f.sh.visible=f.obj.visible&&f.on;if(!f.on)continue;if(!f.obj.visible){f.on=false;continue}f.t+=dt;const o=f.obj;
  if(f.t<4){f.v.y-=13*dt;o.position.addScaledVector(f.v,dt);const wl=f.w.length();if(wl>.01)o.quaternion.premultiply(qq.setFromAxisAngle(v3.copy(f.w).multiplyScalar(1/wl),wl*dt));
   const floor=f.r*.9;if(o.position.y<floor){o.position.y=floor;if(f.v.y<-1.2){splat(o.position.x,o.position.z,.26);f.v.y*=-.32}else f.v.y=0;const k=Math.exp(-5*dt);f.v.x*=k;f.v.z*=k;f.w.multiplyScalar(Math.exp(-6*dt));
    // los brazos acaban tumbados
    if(f.axis){const a=v3.copy(f.axis).applyQuaternion(o.quaternion),flat=s3.set(a.x,0,a.z).normalize();o.quaternion.premultiply(qq.identity().slerp(new THREE.Quaternion().setFromUnitVectors(a,flat),Math.min(1,dt*7)))}}
   if((f.sp-=dt)<=0&&f.t<.6){f.sp=.15;spray(o.position,v3.set(0,.2,0),1,1,1.2)}}
  if(!u.Z.sink&&Math.abs(o.position.x-st.x)<4&&Math.abs(o.position.z-st.z)<4&&CP.particle(o.position,f.v,f.r*.8,dt)){f.t=Math.min(f.t,2.5);f.w.x+=(Math.random()-.5)*dt*30;f.w.z+=(Math.random()-.5)*dt*30}
  if(u.Z.sink>0)o.position.y-=dt*.12;o.updateMatrixWorld(true);f.sh.matrix.copy(f.mesh.matrixWorld);f.sh.visible=o.position.y>-.1}}
const H_={hp:100,since:9,bump:0,inv:0,caught:0,moved:true};let shake=0,spawnT=.4;
const shadowGeo=shadowLod(createZombie(envT,.22).G,.034);
const moundM=new THREE.MeshBasicMaterial({map:splatTex(),color:0x9a6a33,transparent:true,opacity:0,depthWrite:false});
const TINTS=[[[1,1,1],[1,1,1]],[[.66,.8,.95],[.75,.68,.6]],[[.95,.68,.56],[.8,.85,1]],[[.72,.82,.62],[1.25,1.12,.88]],[[1.12,1.06,.95],[.6,.6,.64]],[[.52,.52,.56],[1.05,1,.95]],[[.95,.86,.58],[.7,.84,1.05]]];
for(let i=0;i<NZB;i++){const zm=createZombie(envT,.45),t=TINTS[i%TINTS.length];zm.tint(...t);zm.mat.color.setScalar(1.25+((i*7)%5)*.06);zm.mat.envMapIntensity=.8;
 zm.root.traverse(o=>o.frustumCulled=false);const g=new THREE.Group();g.add(zm.root);g.visible=false;S.add(g);S.add(zm.pieces);
 const sh=zm.makeShadow(shm,shadowGeo);sh.traverse(o=>o.frustumCulled=false);sh.renderOrder=3;sh.visible=false;sroot.add(sh);
 const pl=new THREE.Mesh(new THREE.CircleGeometry(1,24).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x4a0d08,transparent:true,opacity:.4,depthWrite:false}));pl.renderOrder=2;pl.visible=false;S.add(pl);
 const md_=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),moundM.clone());md_.renderOrder=1;md_.visible=false;S.add(md_);
 const fl=zm.pieces.children.map(o=>{const m=o.children[0],ps=new THREE.Mesh(m.geometry,shm);ps.matrixAutoUpdate=false;ps.renderOrder=3;ps.visible=false;sroot.add(ps);return{obj:o,mesh:m,sh:ps,on:false,v:new THREE.Vector3(),w:new THREE.Vector3(),r:.2,t:0,axis:null,sp:0}});
 HORDE.push({id:i,isBoss:i===NZB-1,zombie:zm,zg:g,zSh:sh,pool:pl,mound:md_,flying:fl,Z:{on:false,x:0,z:0,gx:0,gz:0,a:0,y:0,sc:.9+((i*5)%7)*.012,pace:.86+((i*3)%7)*.05,dead:null,kills:0,bites:0,hits:0,bleed:[],arm:{},leg:{},mt:0}})}
pickU(HORDE[0]);
const isAlive=u=>u.Z.on&&u.Z.dead===null;
const stats={kills:0};
const focus=()=>W.on?[W.x,W.z]:[st.x,st.z];
const frustum=new THREE.Frustum(),fm=new THREE.Matrix4(),sph_=new THREE.Sphere();
function onScreen(x,z,r){sph_.center.set(x,1,z);sph_.radius=r;return frustum.intersectsSphere(sph_)}
// elige el zombi vivo mas cercano y lo deja como unidad actual
function pickNear(max){const[fx,fz]=focus();let best=null,bd=max;for(const u of HORDE)if(isAlive(u)&&u.Z.y>-1.4){const d=Math.hypot(u.Z.x-fx,u.Z.z-fz);if(d<bd){bd=d;best=u}}if(best)pickU(best);return!!best}
function pickAim(dir,max=22){let best=null,bd=max;const a=Math.atan2(dir.z,dir.x);for(const u of HORDE)if(isAlive(u)&&u.Z.y>-1.4){const dx=u.Z.x-mp.x,dz=u.Z.z-mp.z,d=Math.hypot(dx,dz);if(d>.6&&d<bd&&Math.abs(wrap(Math.atan2(dz,dx)-a))<.13){bd=d;best=u}}if(best)pickU(best);return!!best}
const hurtEl=document.createElement('div');hurtEl.style.cssText='position:fixed;inset:0;pointer-events:none;opacity:0;display:flex;align-items:center;justify-content:center;font:800 30px system-ui;color:#fff;text-shadow:0 2px 8px #000;background:radial-gradient(ellipse at center,transparent 35%,rgba(150,10,0,.75) 100%)';document.body.appendChild(hurtEl);let hurtA=0;
function rumble(gp,d,s,w){if(ui&&!ui.opt.vib)return;try{gp?.pad.vibrationActuator?.playEffect('dual-rumble',{duration:d,strongMagnitude:s,weakMagnitude:w})?.catch(()=>{})}catch(e){}}
function zShow(v){Z.on=v;zg.visible=zSh.visible=v;if(!v){pool.visible=mound.visible=false;zombie.pieces.children.forEach(o=>o.visible=false);flying.forEach(f=>{f.on=false;f.sh.visible=false});Z.bleed.length=0}}
const free_=(x,z)=>{if(A.refuge?.inside(x,z,1.5))return false;if(land(x,z)<2.2||props.blocked(x,z,.8))return false;const[u,v]=truckLocal(x,z);if(Math.abs(u)<4.2&&Math.abs(v)<2.8)return false;if(W.on&&Math.hypot(x-W.x,z-W.z)<4.5)return false;
 return!HORDE.some(o=>o.Z.on&&Math.hypot(o.Z.x-x,o.Z.z-z)<1.7)};
// tres formas de aparecer: del mar, desenterrandose, o llegando desde fuera de la pantalla
function spawnPoint(kind){const[fx,fz]=focus(),sp=Math.hypot(st.vx,st.vz),fast=!W.on&&sp>5,hd=Math.atan2(st.vz,st.vx);
 for(let i=0;i<30;i++){let x,z;
  if(kind==='sea'){x=fx+(Math.random()-.5)*(W.on?20:34)+(fast?Math.cos(hd)*22:0);z=fz+(Math.random()-.5)*(W.on?20:34)+(fast?Math.sin(hd)*22:0);if(land(fx,fz)>24)return null;{const q=inland(x,z,1e4),d=land(x,z),ux=G.cx-x,uz=G.cz-z,l=Math.hypot(ux,uz),k=(-4.6-Math.random()*1.6-d)/l;x+=ux*k;z+=uz*k}if(Math.hypot(x-fx,z-fz)<6||HORDE.some(o=>o.Z.on&&Math.hypot(o.Z.x-x,o.Z.z-z)<2))continue;return[x,z]}
  const g=fast?hd+(Math.random()-.5)*.9:Math.random()*6.283,d=kind==='sand'?(fast?20+Math.random()*12:W.on?6+Math.random()*6:9+Math.random()*7):(fast?30+Math.random()*16:20+Math.random()*(W.on?14:26));
  x=fx+Math.cos(g)*d;z=fz+Math.sin(g)*d;if(!free_(x,z))continue;if(kind==='walk'&&onScreen(x,z,1.5))continue;return[x,z]}
 return null}
function zSpawn(kind,at,type,boss){const r=Math.random(),sea_=region(...focus())===0||region(...focus())===5?.34:.06;kind=kind||(r<sea_?'sea':r<.62?'sand':'walk');let pt=at||spawnPoint(kind);if(!pt&&kind!=='walk'){kind='walk';pt=spawnPoint(kind)}if(!pt)return false;
 const[x,z]=pt,[fx,fz]=focus();zShow(false);zombie.reset();
 Object.assign(Z,{pop:null,group:null,home:null,pose:null,sus:0,inv:null,invT:0,invW:0,march:false,lost:0,low:false,ls:null,ls0:null,by:null,x,z,gx:x,gz:z,y:0,a:kind==='sea'?inward(x,z)+(Math.random()-.5)*.6:Math.atan2(-(fz-z),fx-x),hp:100,atk:null,dead:null,cool:.5,kx:0,kz:0,stun:0,alert:game.plan().defense?600:0,chase:false,leap:null,tH:null,wt:0,wa:0,freeze:0,limp:0,crawl:false,arm:{'-1':0,'1':0},leg:{'-1':0,'1':0},headHits:0,drip:0,v:0,kind,sea:kind==='sea',rise:kind==='sand'?0:null,slump:false,sink:0,flank:Math.random()*2-1,far:0,down:null,cd:0,wcd:0,carT:0,onCar:0});
 foes.apply(curU,type||foes.pickKind(x,z),boss);if(Z.sea)Z.y=-seaDepth(x,z);if(Z.rise===0){Z.y=-2.7*Z.sc;mound.position.set(x,.031,z);mound.rotation.y=Math.random()*6;play('IMP_ground',.3,0,.2)}
 placeZ();zombie.update(.01,0,{snap:true,rise:Z.rise??1});zShow(true);placeZ();zSh.visible=Z.y>-.3;return true}
const seaDepth=(x,z)=>Math.max(0,Math.min(2.4,(.6-land(x,z))*.46));
// rumbo hacia el interior de la isla
const inward=(x,z)=>Math.atan2(-(G.cz-z),G.cx-x);
const toLocal=v=>v.clone().applyAxisAngle(UP,-zg.rotation.y).divideScalar(Z.sc);
function placeZ(){const wet=land(Z.gx,Z.gz)<.5;zg.position.set(Z.gx,Z.y+(wet&&!Z.sea&&Z.rise===null?-.25:0),Z.gz);zg.rotation.y=Z.a+Math.PI/2;zg.updateMatrixWorld(true);return wet}
function sever(key,d,power){const q=zombie.sever(key);if(!q)return false;throwPiece(q,d,power);Z.bleed.push({key,t:0});const p=new THREE.Vector3(),n=new THREE.Vector3();zombie.stumpWorld(key,p,n);spray(p,n,8,3,1.5,true);spray(p,d,4,3,1.6,true);mist(p,1,.8,.26);return true}
// si muere medio enterrado se desploma donde esta; si no, cae con fisicas
function zDie(vel,bone,kick,hit){if(Z.dead!==null)return;Z.down=null;Z.dead=0;Z.hp=0;Z.atk=null;stats.kills++;Z.kills++;Z.slump=Z.y<-.35;if(!Z.slump){Z.y=0;Z.rise=null;Z.sea=false;placeZ();zombie.ragdoll(toLocal(vel),hit?{bone:'thigh1',v:toLocal(hit.kick)}:bone?{bone,v:toLocal(kick)}:null,hit?.low)}play('HIT_kill',.5);game.zombieKilled(curU)}
const hitD=new THREE.Vector3(),hitO=new THREE.Vector3(),tgt=new THREE.Vector3();
// punto al que ayuda la punteria
function zAim(low){zombie.chestWorld(tgt);if(low&&!Z.crawl){tgt.x=Z.x+(Math.random()<.5?-1:1)*Math.sin(Z.a)*.22;tgt.z=Z.z+(tgt.z>0?0:0)+(Math.random()<.5?-1:1)*Math.cos(Z.a)*.22}return tgt}
function zShot(dx,dz,range,gp,k,b){const pierce=b.left;
 // altura segun postura; la rafaga hace subir el arma
 const base=b.low?.74:1.48+Math.min(.6,(C_.burst||0)*.065),side=b.side,jit=b.jit;
 hitD.set(dx,0,dz).normalize();const done=b.done;let first=null;
 for(let n=0;n<pierce;n++){let best=null,bu=null;
  for(const u of HORDE){if(!isAlive(u)||done.has(u))continue;const rx=u.Z.x-mp.x,rz=u.Z.z-mp.z,al=rx*hitD.x+rz*hitD.z,pe=Math.abs(rx*hitD.z-rz*hitD.x),wide=1.9*u.Z.sc;if(al<-1.8||al>range+2||pe>wide)continue;pickU(u);placeZ();
   const hy=(Z.low&&Z.pose==='eat'?.75:Z.crawl||Z.low||Z.down?.42:base*Math.max(.9,Z.sc*(Z.boss?.92:1)))+jit;hitO.set(mp.x-hitD.x*1.1-hitD.z*side,hy,mp.z-hitD.z*1.1+hitD.x*side);
   let h=zombie.raycast(hitO,hitD,Z.sc);if(!h&&(Z.crawl||Z.low||Z.down||Z.boss))for(const dy of[.18,-.18,.7]){hitO.y=hy+dy;if(h=zombie.raycast(hitO,hitD,Z.sc))break}
   if(h&&h.t<=range+1.1&&h.point.y>.02&&(!best||h.t<best.t)){best=h;bu=u}}
  if(!best)break;pickU(bu);done.add(bu);placeZ();Z.by=b.w.id;onHit(best,hitD.clone(),gp,k*(1-n*.25));first??=Math.max(0,best.t-1.1)}
 return pierce>1&&first!==null?range:first}
function onHit(h,d,gp,k=1,quiet=false){if(quiet)Z.by=null;const{zone,side,bone}=h;Z.hits++;Z.last=zone;Z.alert=60;
 const dl=d.clone().applyAxisAngle(UP,-zg.rotation.y),off=h.axis.clone().sub(zg.position).applyAxisAngle(UP,-zg.rotation.y).x,tough=Z.boss?.12:Z.heavy?.45:1,dm=k*Z.res;
 zombie.impact(zone,side,dl,off,Z.boss?.35:Math.min(1,.5+tough*.5));zombie.addWound(bone,h.axis,d,zone==='head'?.046:.05);
 const exit=h.axis.clone().addScaledVector(d,h.r*.75),head=zone==='head';
 spray(exit,v3.set(d.x,.22,d.z),head?9:4,head?5:4,head?2:1.3);mist(exit,1,head?.75:.55,head?.24:.15);
 const K={head:1,chest:1.7,belly:2,arm:.7,leg:.6}[zone]*tough*Math.min(1.3,k);Z.kx+=d.x*K*(Z.crawl?.4:1);Z.kz+=d.z*K*(Z.crawl?.4:1);
 Z.stun=Math.max(Z.stun,{head:.5,chest:.3,belly:.42,arm:.16,leg:.4}[zone]*tough*(Z.boss?.5:1));if(!quiet){Z.freeze=head?.075:.04;shake=Math.max(shake,head?.24:.09);play('HIT_marker',head?.65:.42,0,head?.02:.12);if(head)rumble(gp,150,.9,.9)}
 if(Z.atk!==null&&!Z.boss&&(head||zone==='belly'||zone==='arm'&&Z.atk<.5))Z.atk=null,Z.cool=.4;
 let boneKick=bone;
 if(head){Z.headHits+=Math.min(1,dm);Z.hp-=55*dm;if(!Z.boss&&(Z.headHits>=1.9||Z.hp<=0)){sever('head',d,1.7);zDie(v3.set(d.x*1.2,.2,d.z*1.2).clone(),'chest',new THREE.Vector3(d.x*1.5,0,d.z*1.5));return}}
 else if(zone==='arm'){Z.hp-=7*dm;if(!Z.boss&&(Z.arm[side]+=Math.min(1.2,dm))>=1.9){Z.arm[side]=1;const low_=bone.startsWith('fore');if(sever((low_?'fore':'upper')+side,d,1.8)){Z.hp-=8*Z.res;Z.stun=.6*tough;zombie.impact('arm',side,dl,off,.8)}}}
 else if(zone==='leg'){Z.hp-=8*dm;if(!Z.boss){Z.leg[side]+=Math.min(1.2,dm);if(!Z.limp&&Z.leg[side]>=1)Z.limp=side;if(Z.leg[side]>=2.9||Z.leg[-1]+Z.leg[1]>=3.9){if(!Z.crawl){Z.crawl=true;Z.stun=1;Z.atk=null;mist(h.point,1,.6,.2)}}}}
 else Z.hp-=(zone==='chest'?20:16)*dm;
 if(Z.hp<=0)zDie(new THREE.Vector3(d.x*1.5+Z.kx*.3,.35,d.z*1.5+Z.kz*.3),boneKick,new THREE.Vector3(d.x*2.6,.7,d.z*2.6))}
function hurt(dx,dz,gp,dmg){if(H_.inv>0||H_.caught||!W.on)return;H_.inv=.55;Z.bites++;H_.hp-=dmg;H_.since=0;hurtA=1;W.vx+=dx*5;W.vz+=dz*5;mist(v3.set(W.x,1.4,W.z),1,.7,.2);rumble(gp,260,1,.6);
 if(H_.hp<=0){H_.hp=game.maxHp();H_.caught=2.8;H_.moved=false;H_.inv=4.5;spawnT=Math.max(spawnT,2);C_.fire=false;game.onCaught()}}
const CP=createCarPhys(st);
// cuerpos contra la chapa: la particula se pasa al mundo, se corrige y vuelve al modelo
const wp_=new THREE.Vector3(),wo_=new THREE.Vector3(),wv_=new THREE.Vector3(),mi_=new THREE.Matrix4();
function ragCol(){const m=zombie.root.matrixWorld;mi_.copy(m).invert();let on=0;return(q,h)=>{wp_.copy(q.p).applyMatrix4(m);if(Math.abs(wp_.x-st.x)>4||Math.abs(wp_.z-st.z)>4)return;
  wo_.copy(q.o).applyMatrix4(m);wv_.subVectors(wp_,wo_).divideScalar(h);const k=CP.particle(wp_,wv_,q.r*Z.sc,h);if(!k)return;
  q.p.copy(wp_).applyMatrix4(mi_);q.o.copy(wp_).addScaledVector(wv_,-h).applyMatrix4(mi_);zombie.wake();Z.carT=.25;if(k===2)Z.onCar=.4}}
function truckLocal(x,z){const lx=x-st.x,lz=z-st.z,c=Math.cos(st.a),n=Math.sin(st.a);return[lx*c-lz*n,lx*n+lz*c,c,n]}
// si la camioneta esta en medio, se dirige a la esquina que mejor la rodea
const blocked=(a,b,c,d)=>{let t0=0,t1=1;for(const[p0,dp,h]of[[a,c-a,3.0],[b,d-b,1.55]]){if(Math.abs(dp)<1e-6){if(Math.abs(p0)>=h)return false;continue}let x=(-h-p0)/dp,y=(h-p0)/dp;if(x>y)[x,y]=[y,x];t0=Math.max(t0,x);t1=Math.min(t1,y);if(t0>t1)return false}return true};
function around(x,z,tx,tz){const[u,v,c,n]=truckLocal(x,z),[tu,tv]=truckLocal(tx,tz);if(!blocked(u,v,tu,tv))return[tx,tz];let best=null,bd=1e9;
 for(const cu of[-3.65,3.65])for(const cv of[-2.15,2.15]){if(blocked(u,v,cu,cv)||Math.hypot(cu-u,cv-v)<.45)continue;const d=Math.hypot(cu-u,cv-v)+Math.hypot(tu-cu,tv-cv)+(blocked(cu,cv,tu,tv)?3:0);if(d<bd){bd=d;best=[cu,cv]}}
 return best?[st.x+best[0]*c+best[1]*n,st.z-best[0]*n+best[1]*c]:[tx,tz]}
// derribo: cae con fisicas pero sigue vivo y luego se levanta
function knockDown(vel,kick,dur){Z.atk=null;Z.v=0;Z.kx=Z.kz=0;Z.rise=null;Z.sea=false;Z.y=0;placeZ();zombie.ragdoll(toLocal(vel),{bone:'thigh1',v:toLocal(kick)},true);Z.down={t:0,dur,snap:null,k:0};Z.alert=60}
// contacto de la camioneta con un zombi en pie. Devuelve true si deja de estar en pie
function carContact(gp,dt){const r=(Z.crawl?.52:.4)*Z.sc,c=CP.circle(Z.x,Z.z,r);if(!c)return false;
 if(Z.boss){const pv=CP.vel(Z.x,Z.z),s=pv[0]*c.nx+pv[1]*c.nz,dx=c.x-Z.x,dz=c.z-Z.z;st.x-=dx*.8;st.z-=dz*.8;Z.x=Z.gx=Z.x+dx*.2;Z.z=Z.gz=Z.z+dz*.2;const into=st.vx*c.nx+st.vz*c.nz;if(into>0){st.vx-=c.nx*into*1.5;st.vz-=c.nz*into*1.5}
  if(s>4.5&&Z.cd<=0){Z.cd=.9;Z.hp-=s*13*Z.res;CP.hit(c,s,.16);shake=Math.min(.6,s*.04);H_.bump=1;play('IMP_ground',.9,0,.1);rumble(gp,250,1,.8);const q=zombie.chestWorld(new THREE.Vector3());spray(q,v3.set(c.nx,.3,c.nz).clone(),9,5,2.4,true);game.damageTruck(s*.9);if(Z.hp<=0){zDie(new THREE.Vector3(c.nx*s*.4,2,c.nz*s*.4),null);return true}}return false}
 const pv=CP.vel(Z.x,Z.z),s=(pv[0]-Math.cos(Z.a)*Z.v)*c.nx+(pv[1]+Math.sin(Z.a)*Z.v)*c.nz,ps=(pv[0]*c.nx+pv[1]*c.nz);
 Z.x=Z.gx=c.x;Z.z=Z.gz=c.z;
 if(ps<1.8||Z.cd>0){if(ps>.5){Z.kx+=c.nx*ps*dt*9;Z.kz+=c.nz*ps*dt*9;Z.stun=Math.max(Z.stun,.18);Z.atk=null}return false}
 Z.cd=.45;if(s>6)game.damageTruck(s*(Z.heavy?.65:.1));const front=c.u>2&&Math.abs(c.v)<1.15,chest=zombie.chestWorld(new THREE.Vector3()),d=new THREE.Vector3(c.nx,.3,c.nz).normalize();
 const dmg=s<4.5?18:s<9?30+(s-4.5)*10:200;Z.hp-=dmg*(.35+.65*Z.res);Z.hits++;
 CP.hit(c,s,s<4.5?.07:.1);shake=Math.min(.5,s*.035);H_.bump=Math.min(1,s/12);if(s>7)Z.freeze=.06;
 play('IMP_ground',Math.min(.9,.25+s*.06),0,.12);if(s>4.5)play('HIT_marker',.35);rumble(gp,90+s*14,Math.min(1,s/12),.5);
 for(let i=0;i<Math.min(4,s*.35);i++)emit(c.x,c.z,land(c.x,c.z)<.8,.55);
 // de frente y rapido: las piernas salen primero y el tronco cae sobre el capo
 const over=front&&s>6.5,hv=over?.45:.72,up=s<4.5?.9:over?2.6+s*.27:1.5+s*.16;
 const vel=new THREE.Vector3(pv[0]*hv+c.nx*.8,up,pv[1]*hv+c.nz*.8),kick=new THREE.Vector3(c.nx*s*.34,over?.8:.3,c.nz*s*.34);
 if(s>=4.5){spray(chest,d,Math.round(Math.min(11,s*.85)),Math.min(7,s*.42),2.4,true);mist(chest,.9,.7,.3);splat(Z.x,Z.z,Math.min(.45,.12+s*.025))}else mist(chest,.5,.4,.2);
 if(s>12){const q=Math.random();sever(q<.34?'upper-1':q<.68?'upper1':q<.84?'fore1':'head',d,s*.4)}
 if(Z.hp<=0){zDie(vel,null,null,{kick,low:true});return true}
  // pierna rota: a partir de ahi se arrastra
 if(s>5.5&&Math.random()<(Z.heavy?.1:.35))Z.crawl=true;
 if(Z.heavy&&s<7){Z.stun=.7;Z.atk=null;Z.kx+=c.nx*s*.5;Z.kz+=c.nz*s*.5;return false}
 knockDown(vel,kick,s<4.5?1.0:1.8);return true}
// rueda pasando por encima de un cuerpo tumbado
function wheelCrush(gp,dt){Z.wcd-=dt;const sp=Math.hypot(st.vx,st.vz);if(sp<.5||Z.wcd>0||!zombie.ragging||Math.hypot(Z.x-st.x,Z.z-st.z)>4.5)return;
 for(const n of['chest','hips','shin-1','shin1','top']){const q=zombie.ragPoint(n,wv_);if(q.y>.55)continue;const i=CP.wheelAt(q.x,q.z,.52);if(i<0)continue;
  const[wu,wv]=CP.WHEELS[i];Z.wcd=.28;CP.bump(wu,wv,3+Math.min(sp,8)*.3,.75);shake=Math.max(shake,.16);play('IMP_ground',.45,0,.18);rumble(gp,110,.7,.4);
  zombie.ragKick(toLocal(new THREE.Vector3(st.vx*.12,.9,st.vz*.12)));splat(q.x,q.z,.22);st.vx*=.95;st.vz*=.95;
  if(Z.dead===null){Z.hp-=(n==='chest'||n==='top'?55:30)*(.35+.65*Z.res);if(Z.hp<=0)zDie(new THREE.Vector3(st.vx*.15,.6,st.vz*.15),null);else if(n.startsWith('shin'))Z.crawl=true}
  return}}
// tumbado y vivo: rueda con fisicas y, cuando se queda quieto, se levanta
function downTick(zdt,dt,gp){const D=Z.down;D.t+=zdt;
 if(!D.snap){if(Z.onCar>0&&D.t>D.dur&&Math.random()<zdt*5){const[ox,oz]=CP.dirW(-.2,CP.local(Z.x,Z.z)[1]<0?-1:1);zombie.wake();zombie.ragKick(toLocal(new THREE.Vector3(ox*1.6,.5,oz*1.6)))}
  zombie.ragUpdate(zdt,ragCol());placeZ();const p=zombie.ragPos(v3);Z.x=p.x;Z.z=p.z;wheelCrush(gp,dt);if(Z.dead!==null||!Z.down)return;
  const under=CP.circle(Z.x,Z.z,0);
  if(D.t>D.dur&&(zombie.ragSpeed()<.7||D.t>D.dur+2.5)&&(!under||D.t>D.dur+3.5)&&!(Z.onCar>0)){const a=zombie.capture(),f=a.down?1:-1;Z.a=Math.atan2(-a.dz*f,a.dx*f);{const q=inland(a.hp.x,a.hp.z,-1.6);Z.x=Z.gx=q?q[0]:a.hp.x;Z.z=Z.gz=q?q[1]:a.hp.z}D.snap=a;D.k=0;placeZ();zombie.update(.01,0,{snap:true,crawl:Z.crawl});zombie.blendFrom(a,0,0)}
  return}
 D.k+=zdt/(Z.crawl?.9:1.45);const k=Math.min(1,D.k),e=k*k*(3-2*k);
 const c=CP.circle(Z.x,Z.z,.45);if(c){const pv=CP.vel(Z.x,Z.z);if(pv[0]*c.nx+pv[1]*c.nz>2){carContact(gp,dt);return}Z.x=Z.gx=c.x;Z.z=Z.gz=c.z}
 placeZ();zombie.update(zdt,0,{alert:true,crawl:Z.crawl});zombie.blendFrom(D.snap,e,Z.crawl?0:Math.sin(Math.PI*e)*.28);
 if(k>=1){Z.down=null;Z.stun=.25;Z.cool=.5}}
const armsLeft=()=>[-1,1].filter(s=>!zombie.lost['upper'+s]&&!zombie.lost['fore'+s]).length;
// un zombi (la unidad actual)
let attackers=0;
function tickUnit(dt,gp){const[fx,fz]=focus();
 // microfrenada al impactar
 let zdt=dt;if(Z.freeze>0){Z.freeze-=dt;zdt=dt*.15}
 Z.cd-=dt;Z.carT-=dt;Z.onCar-=dt;
 // chorros de los muñones
 for(let i=Z.bleed.length-1;i>=0;i--){const b=Z.bleed[i];b.t+=zdt;if(b.t>1.3){Z.bleed.splice(i,1);continue}const pulse=Math.sin(b.t*13);if(pulse>.5&&Math.random()<.45){const p=new THREE.Vector3(),n=new THREE.Vector3();zombie.stumpWorld(b.key,p,n);spray(p,n,1,2.6-b.t,.4)}}
 if(Z.dead!==null){Z.dead+=zdt;
  if(Z.slump){zombie.update(zdt,0,{dead:Z.dead,fall:1});Z.y-=zdt*.12}else if(!Z.sink){
   // si la camioneta lo toca, el cadaver vuelve a moverse
   if(CP.circle(Z.x,Z.z,1.2)&&Math.hypot(st.vx,st.vz)>.8)zombie.wake();zombie.ragUpdate(zdt,ragCol());
   if(Z.onCar>0&&Z.dead>6&&Math.random()<zdt*5){const[ox,oz]=CP.dirW(-.3,CP.local(Z.x,Z.z)[1]<0?-1:1);zombie.ragKick(toLocal(new THREE.Vector3(ox*1.7,.6,oz*1.7)))}}
  if(!Z.sink&&Z.dead>2.2&&land(Z.x,Z.z)<-.8){Z.sink=.01;pool.visible=false}
  if(Z.sink>0&&land(Z.x,Z.z)<0&&Math.random()<dt*6)emit(Z.x+(Math.random()-.5),Z.z+(Math.random()-.5),true,.5);
  // el cadaver se queda; solo se hunde despacio en la arena cuando hace falta su sitio
  if(Z.sink>0){Z.sink+=dt;Z.y-=dt*.28;pool.scale.multiplyScalar(Math.exp(-dt*.8))}
  placeZ();if(!Z.slump){const p=zombie.ragPos(v3);Z.x=p.x;Z.z=p.z;if(!Z.sink)wheelCrush(gp,dt)}
  if(Z.dead>1.1&&!Z.sink){if(!pool.visible&&!(Z.carT>0)&&zombie.ragSpeed()<1){pool.visible=land(Z.x,Z.z)>.5;pool.position.set(Z.x,.045,Z.z);pool.scale.setScalar(.01)}if(pool.visible)pool.scale.setScalar(Math.min(.48,(Z.dead-1.1)*.16));if(Z.dead>14)pool.visible=false}
  if(Z.sink>3.4||Z.dead>4&&!onScreen(Z.x,Z.z,3.5)&&(Z.dead>25||Math.hypot(fx-Z.x,fz-Z.z)>45))zShow(false);return}
 // lejisimos y fuera de la vista: se retira para volver a aparecer cerca
 if(!Z.boss&&!Z.siege&&Math.hypot(fx-Z.x,fz-Z.z)>55&&!onScreen(Z.x,Z.z,3.5)){zShow(false);return}
 if(Z.down){downTick(zdt,dt,gp);return}
 if(Z.leap){placeZ();zombie.update(zdt,3,{alert:true});return}
 // saliendo de la arena
 if(Z.rise!==null){Z.rise+=zdt/2.9;const r=Z.rise;Z.y=(r<.3?-2.7+r/.3*.85:-1.85*(1-seg(.3,1,r))+Math.sin(r*34)*.07*(1-r))*Z.sc;
  Z.a+=wrap(Math.atan2(-(fz-Z.z),fx-Z.x)-Z.a)*Math.min(1,zdt*2*r);
  if(r<.9&&Math.random()<zdt*16)emit(Z.x+(Math.random()-.5)*.8,Z.z+(Math.random()-.5)*.8,false,.75);
  if(r>=1){Z.rise=null;Z.y=0}placeZ();zombie.update(zdt,0,{alert:r>.7,rise:Math.min(1,r)});
  if(Z.y>-1.2){const sx=Z.x,sz=Z.z;if(carContact(gp,dt))return;if(sx!==Z.x||sz!==Z.z)placeZ()}return}
 const px=Z.gx,pz=Z.gz;Z.alert-=zdt;Z.stun-=zdt;Z.cool-=zdt;
 // objetivo: el soldado a pie o el punto mas cercano de la camioneta
 let tx=W.x,tz=W.z;if(!W.on){const[u,v,c,n]=truckLocal(Z.x,Z.z),cu=Math.max(-2.6,Math.min(2.6,u)),cv=Math.max(-1.15,Math.min(1.15,v));tx=st.x+cu*c+cv*n;tz=st.z-cu*n+cv*c}
 let tH=null,flag=false;{const pd=Math.hypot(tx-Z.x,tz-Z.z);let bd=Math.min(14,pd*.75);for(const h of humans.list){if(h.dead!==null||h.role==='lookout'||h.car!==undefined||h.state==='down'||h.role==='trader')continue;const q=Math.hypot(h.x-Z.x,h.z-Z.z);if(q<bd){bd=q;tH=h;tx=h.x;tz=h.z}}
  const D=game.defense;if(D&&!tH&&!Z.boss&&Z.flank<.1&&pd>8){tx=D.x;tz=D.z;flag=true}}
 const arms=armsLeft(),d=Math.hypot(tx-Z.x,tz-Z.z),hidden=!Z.boss&&!flag&&(d>2.6&&items.blocks(Z.x,Z.z,tx,tz)||d>.9&&A.refuge.blocks(Z.x,Z.z,tx,tz)),reach=(tH||flag?.95:W.on?1.45:.95)+(Z.crawl?.45:arms?0:-.1)+(Z.sc-1)*.75,seek=game.chaseRange();{const sp=W.on?Math.hypot(W.vx,W.vz):Math.hypot(st.vx,st.vz),hear=tH?9:W.on?(C_.crouch?1.8:sp>3?12:4):sp>2?26:9;Z.ls0=[tx,tz];if(sense(Z,zdt,{tx,tz,d,hidden,range:tH?14:seek,hear,human:!!tH,force:flag||!!Z.boss})){game.pop.alarm(Z)}}
 if(Z.scream&&Z.chase&&Z.rise===null&&Z.atk===null&&d<30&&(Z.sT-=zdt)<=0){Z.sT=10+Math.random()*5;Z.stun=1.1;foes.shout(Z.x,Z.z);alertZ(Z.x,Z.z,48,25);say('¡Un gritón ha dado la alarma!');game.pop.call(Z.x,Z.z,110,2)}
 let want=Z.a;const aim_=Math.atan2(-(tz-Z.z),tx-Z.x);if(Z.chase){const[wx,wz]=W.on||tH||flag?around(Z.x,Z.z,tx,tz):[tx,tz],round=wx!==tx||wz!==tz;want=Math.atan2(-(wz-Z.z),wx-Z.x)+(d>3.5&&!round?Z.flank*.55*Math.min(1,(d-3.5)/6):0)}let rest=null;if(!Z.chase){rest=idle(Z,zdt);want=rest.want;
  // asalto al refugio: avanzan hacia su objetivo aunque no te hayan visto
  if(Z.siege){const g_=Z.siege,near=Math.hypot(g_[0]-Z.x,g_[1]-Z.z)<1.7;if(near&&Z.siege2){Z.siege=Z.siege2;Z.siege2=null}want=Math.atan2(-(g_[1]-Z.z),g_[0]-Z.x);rest={want,v:near&&!Z.siege2?0:1.75,low:false}}}Z.low=!!rest?.low&&Z.rise===null&&!Z.crawl;if(Z.sea){const h=inward(Z.x,Z.z);want=h+wrap(want-h)*.3}
 Z.a+=Math.max(-1,Math.min(1,wrap(want-Z.a)*2))*(Z.atk!==null?1.4:Z.crawl?1.5:3.6)*(Z.stun>0?.25:1)*zdt;
 if(Z.atk===null&&Z.chase&&d<reach&&Z.cool<=0&&Z.stun<=0&&attackers<(W.on?2:3)&&!(C_.anim&&C_.anim.type==='out')&&!H_.caught){Z.atk=0;Z.did=false;attackers++}
 if(Z.atk!==null){Z.atk+=zdt/1.05;if(!Z.did&&Z.atk>=.52){Z.did=true;if(d<reach+.45&&Math.abs(wrap(aim_-Z.a))<1.1){const dx=(tx-Z.x)/(d||1),dz=(tz-Z.z)/(d||1),pw=Z.dmg*(Z.crawl?.7:arms===2?1:.75);if(tH)humans.hurt(tH,pw);else if(flag){}else if(W.on&&!C_.anim)game.hurtPlayer(pw,dx,dz);else if(!W.on){const[u,v_]=CP.local(Z.x,Z.z);CP.bump(u,v_,3.2*Z.sc,.12);shake=Math.max(shake,.1);play('IMP_ground',.5,0,.15);game.damageTruck(pw*.22)}}}
  if(Z.atk>=1){Z.atk=null;Z.cool=.35}}
 let v=Z.atk!==null?(Z.atk>.35&&Z.atk<.55&&d>.8?(Z.crawl?1.2:2.2):0):Z.chase?(d<reach*.9?0:Z.crawl?1.15:(d>6?3.3:2.2)*(Z.limp?.62:1)*Z.pace):Z.crawl?Math.min(.35,rest.v):rest.v;if(Z.low)v=0;if(Z.slow>0){Z.slow-=zdt;v*=.45}if(Z.stun>0)v*=Z.crawl||Z.boss?0:.12;if(Z.charge>0){v=12.5;Z.v=12.5}
 const waiting=!Z.boss&&Z.atk===null&&Z.chase&&attackers>=(W.on?2:3)&&d<reach+1.15;
 if(waiting){v=d<reach+.8?0:.7;const side=Z.flank<0?-1:1,step_=.55*side*zdt;if(d>.1){Z.x+=-(tz-Z.z)/d*step_;Z.z+=(tx-Z.x)/d*step_}}
 if(Z.sea)v=Math.min(v,1.35);Z.v+=(v-Z.v)*Math.min(1,zdt*5);const kd=Math.exp(-6.5*zdt);Z.x+=(Math.cos(Z.a)*Z.v+Z.kx)*zdt;Z.z+=(-Math.sin(Z.a)*Z.v+Z.kz)*zdt;Z.kx*=kd;Z.kz*=kd;
 if(W.on){const dx=Z.x-W.x,dz=Z.z-W.z,q=Math.hypot(dx,dz),min=Z.crawl?1.25:1.05;if(q<min&&q>.001){const k=(min-q)/q;Z.x+=dx*k*.8;Z.z+=dz*k*.8;W.x-=dx*k*.2;W.z-=dz*k*.2;const c=CP.circle(W.x,W.z,.4);if(c){Z.x+=W.x-c.x;Z.z+=W.z-c.z;W.x=c.x;W.z=c.z}}}
 {const o=props.resolve(Z.x,Z.z,.38*Z.sc,.8);if(o){Z.x=o.x;Z.z=o.z;
  // contra la muralla: si te persigue o va hacia un ruido, la golpea
  if(o.it?.wall!==undefined&&(Z.chase||Z.inv||Z.siege)&&Z.atk===null&&Z.cool<=0&&Z.stun<=0){Z.atk=0;Z.did=true;Z.cool=1.2;A.refuge.damage(o.it.wall,Z.dmg*(Z.heavy?.9:.45),curU)}if(Z.chase){Z.x+=-o.nz*(Z.flank<0?-1:1)*zdt*1.6;Z.z+=o.nx*(Z.flank<0?-1:1)*zdt*1.6}if(Z.charge>0){Z.charge=0;Z.stun=1.4;shake=.4;play('IMP_ground',.8)}}}
 if(Z.sea){Z.y=-seaDepth(Z.x,Z.z);if(Z.y>-.02){Z.sea=false;Z.y=0}if(Math.random()<zdt*(Z.y<-.3?14:6))emit(Z.x,Z.z,true,.7)}else{const q=inland(Z.x,Z.z,-1.6);if(q){Z.x=q[0];Z.z=q[1]}}Z.gx=Z.x;Z.gz=Z.z;
 // camioneta: empujon, derribo o atropello segun la velocidad del punto de contacto
 if(Z.y>-1.2&&carContact(gp,dt))return;
 const speed=Math.min(5,Math.hypot(Z.gx-px,Z.gz-pz)/Math.max(zdt,.001));const wet=placeZ();
 zombie.update(zdt,Math.min(7,speed/Z.sc),{alert:Z.chase,attack:Z.atk,crawl:Z.crawl||Z.low&&Z.pose==='lie',rest:Z.low?Z.pose:null,limp:Z.limp});
 // reguero
 if((Z.drip-=zdt)<=0&&(Z.hp<45||Z.crawl)){Z.drip=Z.crawl?.65:1.2;if(speed>.2)splat(Z.x+(Math.random()-.5)*.3,Z.z+(Math.random()-.5)*.3,Z.crawl?.28:.13)}
 if(wet&&speed>1&&Math.random()<dt*5)emit(Z.x,Z.z,true,.35)}
// director de la horda
function zTick(dt,gp){H_.since+=dt;H_.inv-=dt;{const top=game.maxHp()*.45;if(H_.since>7&&H_.hp<top&&game.S.hunger>15)H_.hp=Math.min(top,H_.hp+5*dt);H_.hp=Math.min(H_.hp,game.maxHp())}
 H_.caught=Math.max(0,H_.caught-dt);hurtA=Math.max(0,hurtA-dt*1.8);const c=H_.caught;
 {const on=c>0,a=on?Math.min(1,(2.8-c)/.35,c/.7):hurtA;if(hurtEl._c!==on){hurtEl._c=on;hurtEl.style.background=on?'#1a0503':'radial-gradient(ellipse at center,transparent 35%,rgba(150,10,0,.75) 100%)';hurtEl.textContent=on?'Te han cogido':''}veil(hurtEl,a)}
 H_.bump*=Math.exp(-7*dt);shake*=Math.exp(-13*dt);bloodTick(dt);piecesTick(dt);
 C.updateMatrixWorld();frustum.setFromProjectionMatrix(fm.multiplyMatrices(C.projectionMatrix,C.matrixWorldInverse));
 const[fx,fz]=focus();
 // con la pantalla tapada, se aparta a los que rodean al jugador
 if(!H_.moved&&c<2.2){H_.moved=true;for(const u of HORDE)if(isAlive(u)){pickU(u);if(Math.hypot(Z.x-fx,Z.z-fz)<16)zShow(false)}spawnT=1.2}
 let alive_=0,off=null,old=null,sinking=0,dead_=0;attackers=0;
 for(const u of HORDE){const z=u.Z;if(isAlive(u)){if(!u.isBoss)alive_++;if(z.atk!==null)attackers++}else if(z.on){if(z.sink)sinking++;else{dead_++;if(z.dead>5&&!onScreen(z.x,z.z,3.5)&&(!off||z.dead>off.Z.dead))off=u;if(z.dead>2.8&&!(z.onCar>0)&&(!old||z.dead>old.Z.dead))old=u}}}
 const plan=game.plan();if(!H_.caught&&(spawnT-=dt)<=0&&alive_<plan.max){let u=HORDE.find(u=>!u.Z.on&&!u.isBoss)||(off&&!off.isBoss?off:null);
  if(u){pickU(u);if(zSpawn(Math.random()<.2&&land(...focus())<22?'sea':'walk')){if(plan.hunt)Z.alert=600;spawnT=plan.int*(alive_<plan.max*.5?.45:1)*(.7+Math.random()*.6)}else spawnT=.4}
  else spawnT=.5}
 // como mucho cinco cadaveres a la vez: el mas antiguo se va hundiendo
 if(dead_+sinking>3&&old&&sinking<3&&!old.isBoss)old.Z.sink=.01;
 for(const u of HORDE){const m=u.mound;if(u.Z.mt>0){u.Z.mt-=dt;m.material.opacity=Math.min(.8,u.Z.mt*.25);m.visible=u.Z.mt>0}
  if(!u.Z.on)continue;pickU(u);if(Z.rise!==null){Z.mt=7;mound.visible=true;mound.scale.setScalar((.5+Math.min(1,Z.rise*2.5)*1.5)*Z.sc)}tickUnit(dt,gp)}
 // se estorban entre ellos
 for(let i=0;i<HORDE.length;i++){const a=HORDE[i];if(!isAlive(a)||a.Z.rise!==null)continue;for(let j=i+1;j<HORDE.length;j++){const b=HORDE[j];if(!isAlive(b)||b.Z.rise!==null)continue;
   let dx=b.Z.x-a.Z.x,dz=b.Z.z-a.Z.z,q=Math.hypot(dx,dz);if(a.Z.down||b.Z.down)continue;const min=(a.Z.crawl||b.Z.crawl?1.45:1.3)*(a.Z.sc+b.Z.sc)*.52;if(q>=min)continue;if(q<.001){dx=1;q=1}const k=(min-q)/q*.5*Math.min(1,dt*16);
   a.Z.x-=dx*k;a.Z.z-=dz*k;b.Z.x+=dx*k;b.Z.z+=dz*k;a.Z.gx=a.Z.x;a.Z.gz=a.Z.z;b.Z.gx=b.Z.x;b.Z.gz=b.Z.z}}
 for(const u of HORDE)if(isAlive(u)&&!u.Z.down&&u.Z.y>-1.2){const c=CP.circle(u.Z.x,u.Z.z,.4);if(c){u.Z.x=u.Z.gx=c.x;u.Z.z=u.Z.gz=c.z}}
 // solo se dibujan los que se ven
 for(const u of HORDE){if(!u.Z.on)continue;const v=onScreen(u.Z.x,u.Z.z,4*u.Z.sc);u.zg.visible=v;u.zSh.visible=v&&u.Z.y>-.35&&!u.Z.slump&&!u.Z.sink&&!(u.Z.dead>2.5)}}
// puertas
const doors={};for(const k of[-1,1]){const h=new THREE.Group();h.position.set(.86,1.02,k*1.075);car.add(h);box(-.46,0,0,.9,.56,.06,paint,h);box(-.74,.17,k*.04,.2,.05,.03,black,h);doors[k]=h}
const seg=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const carPt=(x,z)=>{const c=Math.cos(st.a),n=Math.sin(st.a);return[st.x+x*c+z*n,st.z-x*n+z*c]};
function boarding(dt){const A=C_.anim;A.t+=dt;const out=A.type==='out',dur=out?1:1.35;let p=Math.min(1,A.t/dur),q=out?p:Math.max(0,(A.t-.4)/(dur-.4));
 const door=carPt(.25,A.k*2.1),seat=carPt(.25,A.k*.45);let x,z,y=0,cr,face,spd=0;const outA=st.a-A.k*Math.PI/2;
 if(!out&&A.t<.4){const u=seg(0,.4,A.t);x=A.x+(door[0]-A.x)*u;z=A.z+(door[1]-A.z)*u;face=Math.atan2(-(door[1]-A.z),door[0]-A.x);spd=Math.hypot(door[0]-A.x,door[1]-A.z)/.4;if(spd<.5)face=outA+Math.PI;cr=0;doors[A.k].rotation.y=A.k*1.25*seg(.05,.4,A.t)}
 else{const m=out?seg(.18,.78,q):1-seg(.08,.7,q);x=seat[0]+(door[0]-seat[0])*m;z=seat[1]+(door[1]-seat[1])*m;y=(1-m)*.35+Math.sin(m*Math.PI)*.25;cr=m<.82;face=out?outA:outA+Math.PI;
  doors[A.k].rotation.y=A.k*1.25*(out?seg(0,.2,q)*(1-seg(.78,1,q)):1-seg(.74,1,q));me.visible=meSh.visible=out?q>.12:q<.72;spd=out?(q>.2&&q<.75?1.5:0):(q<.7?1.5:0)}
 W.x=x;W.z=z;W.a=face;me.position.set(x,y,z);me.rotation.y=face+Math.PI/2;soldier.update(dt,spd,0,{crouch:cr});
 if(A.t>=dur){doors[A.k].rotation.y=0;C_.anim=null;if(out){W.on=true;me.visible=meSh.visible=true;sfx(game.weapon().sid+'_equip');void('F1_equip',.55)}else{W.on=false;me.visible=meSh.visible=false;humans.boarding(true)}}}
function driveBy(dt,gp){const aim=wantAim(gp,false),shoot=wantFire(gp,false),want=aim||shoot||C_.rel!==null;
 if(!want){if(C_.drive){C_.drive=false;soldier.hideLegs(false);me.visible=meSh.visible=false}return}
 const a=aimStick(gp);let rel=a===null?null:wrap(a-st.a);if(rel===null&&pickNear(20))rel=wrap(Math.atan2(-(Z.z-st.z),Z.x-st.x)-st.a);if(rel===null)rel=C_.drive?C_.aimA:1.0;C_.aimA=rel;const k=rel>=0?-1:1,first=!C_.drive;C_.drive=true;
 if(first)sfx(game.weapon().sid+'_equip');soldier.hideLegs(true);me.visible=true;meSh.visible=false;const[x,z]=carPt(.15,k*1.0);me.position.set(x,.38,z);me.rotation.y=st.a+rel+Math.PI/2;
 const shot=!first&&shootTick(dt,gp,shoot);soldier.update(dt,0,0,{aim:true,shot,snap:first,reload:C_.rel});if(shot){soldier.muzzle(mp,md);fire(gp)}}
// correr: L3 mientras te mueves (queda corriendo hasta soltar el stick o volver a pulsar); Mayus en teclado; en tactil, arrastrar mas lejos
const RUN={on:false,was:false,idle:0};
function walk(dt,gp){let mx=0,my=0;
 if(touch){const dx=touch.x-touch.x0,dy=touch.y-touch.y0,m=Math.hypot(dx,dy);if(m>8){const g=Math.min(1,m/60)/m;mx=dx*g;my=-dy*g}}
 else if(gp&&Math.hypot(gp.ax,gp.ay)>.15){mx=Math.abs(gp.ax)>.15?gp.ax:0;my=-(Math.abs(gp.ay)>.15?gp.ay:0)}
 else{mx=(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0);my=(keys.ArrowUp?1:0)-(keys.ArrowDown?1:0)}
 let m=Math.hypot(mx,my);if(m>1){mx/=m;my/=m;m=1}
 if(H_.caught){mx=my=0}
 const l3=!!gp?.pad.buttons[10]?.pressed,press=l3&&!RUN.was;RUN.was=l3;if(press){RUN.on=!RUN.on;RUN.idle=0;if(RUN.on)C_.crouch=false}
 RUN.idle=m<.3?RUN.idle+dt:0;if(RUN.idle>.25&&!l3||H_.caught||C_.crouch)RUN.on=false;
 const sprint=RUN.on||!!keys.Shift||!!touch&&Math.hypot(touch.x-touch.x0,touch.y-touch.y0)>92;
 const shoot=!H_.caught&&wantFire(gp,true),aimBtn=wantAim(gp,true),aimA=C_.nade?null:aimStick(gp),aim=aimBtn||shoot||aimA!==null;if(C_.reviving){mx=my=0;m=0}
 // relativo a la camara
 const vx=mx*.978+my*.207,vz=mx*.207-my*.978,sm=1-Math.exp(-9*dt),top=(game.S.hunger<10?.75:1)*Math.min(C_.crouch?1.5:aimBtn||aimA!==null?2:9,sprint?m*4.7:m*2.9);if(m<.08){W.vx*=1-sm;W.vz*=1-sm}else{W.vx+=(vx/m*top-W.vx)*sm;W.vz+=(vz/m*top-W.vz)*sm}let nx=W.x+W.vx*dt,nz=W.z+W.vz*dt;
 const hc=CP.circle(nx,nz,.4);if(hc){nx=hc.x;nz=hc.z;const into=W.vx*hc.nx+W.vz*hc.nz;if(into<0){W.vx-=hc.nx*into;W.vz-=hc.nz*into}}
 {const q=inland(nx,nz,-2.5);if(q){nx=q[0];nz=q[1]}const o=props.resolve(nx,nz,.4);if(o){nx=o.x;nz=o.z;const into=W.vx*o.nx+W.vz*o.nz;if(into<0){W.vx-=o.nx*into;W.vz-=o.nz*into}}}
 const moved=Math.hypot(nx-W.x,nz-W.z);W.x=nx;W.z=nz;
 // cuanto se apunta: L2 del todo, stick derecho a medias, disparo automatico solo adelanta un poco la vista
 W.aimWant=C_.nade||C_.reviving||H_.caught?0:aimBtn?1:aimA!==null?.65:0;W.aiming=aim;
 let tr=0;if(aimA!==null||m>.1&&!aimBtn){const d=wrap((aimA!==null?aimA:Math.atan2(-vz,vx))-W.a),k=d*Math.min(1,dt*(aim?18:11));W.a+=k;tr=k/Math.max(dt,.001)}
 else if(aim&&pickNear(game.weapon().range)){const k=wrap(Math.atan2(-(Z.z-W.z),Z.x-W.x)-W.a)*Math.min(1,dt*12);W.a+=k;tr=k/Math.max(dt,.001)}
 W.dist+=moved;const sp=moved/Math.max(dt,.001),wet=land(W.x,W.z)<.5,half=soldier.phase<.5?0:1;
 // la pisada (sonido y huella) cae justo cuando el pie toca el suelo
 if(half!==W.half&&sp>.5){foot=half?-1:1;any('STEP_walk',2,C_.crouch?.18:sp>3.3?.6:.38);if(wet)emit(W.x,W.z,true,.35);else{const sx=Math.sin(W.a),cz=Math.cos(W.a);tracks.step(W.x+sx*.17*foot+cz*.3,W.z+cz*.17*foot-sx*.3,W.a-foot*.08,{side:-foot,str:C_.crouch?.8:sp>3.3?1.15:1});if(sp>3.3)emit(W.x,W.z,false,.35)}}
 W.half=half;
 C_.melee=Math.max(0,(C_.melee||0)-dt);const mk=C_.melee>.45?Math.sin((.8-C_.melee)/.35*Math.PI):0;me.position.set(W.x+Math.cos(W.a)*mk*.65,wet?-.28:0,W.z-Math.sin(W.a)*mk*.65);me.rotation.y=W.a+Math.PI/2+mk*.75;const shot=shootTick(dt,gp,shoot);
 soldier.update(dt,sp/.85,Math.max(-6,Math.min(6,tr)),{crouch:C_.crouch,aim,shot,reload:C_.rel,dir:sp>.2?wrap(Math.atan2(-W.vz,W.vx)-W.a):0});if(shot)fire(gp)}
// la camioneta contra el decorado: tres circulos a lo largo del chasis
let crashT=0;
function truckWorld(dt){crashT-=dt;for(const u of[1.7,0,-1.7]){const c=Math.cos(st.a),n=Math.sin(st.a),px=st.x+u*c,pz=st.z-u*n,h=props.resolve(px,pz,1.2,.8);if(!h)continue;
  const sp_=Math.hypot(st.vx,st.vz);if(sp_>5&&hazards&&hazards.kind(h.it)){hazards.damage(h.it,sp_*6,px,pz);if(h.it.gone){st.vx*=.9;st.vz*=.9;continue}}st.x+=h.x-px;st.z+=h.z-pz;const into=st.vx*h.nx+st.vz*h.nz;if(into<0){st.vx-=h.nx*into*1.25;st.vz-=h.nz*into*1.25;st.yv=(st.yv||0)+Math.max(-1,Math.min(1,((h.x-px)*-n-(h.z-pz)*c)*-4))*Math.min(1,-into/10)*.6;
   if(-into>4&&crashT<=0){crashT=.4;const s=-into;CP.bump(u,0,s*.5,Math.min(.2,s*.012));shake=Math.max(shake,Math.min(.5,s*.03));play('IMP_ground',Math.min(.9,s*.06),0,.1);for(let i=0;i<5;i++)emit(px-h.nx,pz-h.nz,false,.7);rumble(usingPad?pad():null,150,Math.min(1,s/14),.5);game.damageTruck(Math.max(0,s-5)*1.7)}}}}
function step(dt,T){let turn=0,gas=0,brake=0,drift=false;const gp=pad();
 if(gp&&(gp.turn||gp.gas>.05||gp.brake>.05||gp.drift)){usingPad=true;auto=false}
 if(!gp)usingPad=false;
 if(!game.started){asked=false}const tri=!!gp?.tri;if(tri&&!triWas)asked=true;triWas=tri;if(asked){asked=false;toggle()}
 const cir=!!gp?.cir;if(cir&&!C_.cirWas&&W.on&&game.started)C_.crouch=!C_.crouch;C_.cirWas=cir;if(gp&&(gp.l1>.3||gp.r1>.3)){usingPad=true;auto=false}
 if(gp&&!padSeen){padSeen=true;say('Mando conectado · Options: pausa y controles')}
  if(!game.started)auto=true;else auto=false;
 if(usingPad&&!touch&&!auto){turn=gp.turn;gas=gp.gas;brake=gp.brake;drift=gp.drift}
 else if(auto){const an=Math.atan2(st.z-G.cz,st.x-G.cx)+.03,rr_=G.R0-14+Math.sin(T*.9)*6,tx=G.cx+Math.cos(an)*rr_,tz=G.cz+Math.sin(an)*rr_;turn=Math.max(-1,Math.min(1,wrap(Math.atan2(-(tz-st.z),tx-st.x)-st.a)*2));gas=.75}
 else if(touch){const dx=touch.x-touch.x0,dy=touch.y-touch.y0,m=Math.hypot(dx,dy);if(m>8){turn=Math.max(-1,Math.min(1,wrap(Math.atan2(-dy,dx)-st.a)*1.8));gas=Math.min(1,m/60)}}
 else{turn=(keys.ArrowLeft?1:0)-(keys.ArrowRight?1:0);gas=keys.ArrowUp?1:keys.ArrowDown?-.5:0}
 zTick(dt,gp);if(game.started){reloadTick(dt,gp)}
 if(W.on){turn=gas=brake=0;drift=false;st.vx=st.vz=0;if(C_.anim)boarding(dt);else walk(dt,gp)}else if(game.started)driveBy(dt,gp);effects(dt);
 // averias, gasolina, motor mejorado y barro
 const T_=game.S.truck,dead_=game.started&&(T_.hp<=0||T_.fuel<=0||H_.caught>0);if(dead_){gas=0}else if(T_.hp<30)gas*=.72;
 const power=1+game.S.up.motor*.13,mud=region(st.x,st.z)===3&&roadDist(st.x,st.z)>5&&land(st.x,st.z)>14;
 st.steer+=(turn-st.steer)*Math.min(1,dt*7);
 let fx=Math.cos(st.a),fz=-Math.sin(st.a),f=st.vx*fx+st.vz*fz,l=st.vx*-fz+st.vz*fx;
 st.a+=st.steer*Math.min(Math.abs(f)/7,1)*Math.sign(f||1)*(drift?2.7:1.7)*dt;
 st.a+=(st.yv||0)*dt;st.yv=(st.yv||0)*Math.exp(-5*dt);st.w=wrap(st.a-(st.pa??st.a))/Math.max(dt,.001);st.pa=st.a;
 f+=(gas*17*power-f*.85-(drift?f*.25:0)-(mud?f*.6:0))*dt;
 if(brake>.05){if(f>.5)f=Math.max(0,f-brake*28*dt);else f=Math.max(-6,f-brake*9*dt)}
 l*=Math.exp(-(drift?.7:3.2)*dt);
 st.vx=fx*f-fz*l;st.vz=fz*f+fx*l;st.x+=st.vx*dt;st.z+=st.vz*dt;
 {const q=inland(st.x,st.z,-3.5);if(q){const ux=q[0]-st.x,uz=q[1]-st.z,l=Math.hypot(ux,uz)||1,into=(st.vx*ux+st.vz*uz)/l;st.x=q[0];st.z=q[1];if(into<0){st.vx-=ux/l*into*1.2;st.vz-=uz/l*into*1.2}}}
 truckWorld(dt);
 fx=Math.cos(st.a);fz=-Math.sin(st.a);const sp=Math.hypot(st.vx,st.vz);
 car.position.set(st.x,0,st.z);car.rotation.y=st.a;
 const sus=CP.tick(dt);body.rotation.x=st.steer*Math.min(sp/18,1)*.07+sus.r;body.rotation.z=sus.p;body.position.y=Math.sin(T*19)*.018*Math.min(sp/10,1)+sus.y;
 st.s+=f*dt/.53;wheels.forEach(w=>{w.sp.rotation.z=-st.s;w.piv.rotation.y=w.f?st.steer*.45:0});
 shadow.position.copy(car.position);shadow.rotation.copy(car.rotation);
 const wet=land(st.x,st.z)<1.5;st.s2=(st.s2||0)+sp*dt;
 if(st.s2>.45){st.s2=0;[1,-1].forEach((k,i)=>{const x=st.x-fx*1.55+fz*-k*1.0,z=st.z-fz*1.55+fx*k*1.0;tracks.wheels[i].add(x,z,fx,fz,drift||Math.abs(l)>2.5?1.25:1)})}
 const running=(!W.on&&!C_.anim||C_.anim?.type==='in'&&C_.anim.t>1)&&!dead_;motor(dt,running,sp,W.on?0:Math.max(0,gas),W.on?0:l,drift&&!W.on);
 ambient(dt,W.on?land(W.x,W.z):land(st.x,st.z));
 if(sp>5){const n=wet?3:Math.abs(l)>2?3:1;for(let i=0;i<n;i++)emit(st.x-fx*2.3,st.z-fz*2.3,wet,Math.min(1,.3+Math.abs(l)/5+(wet?.5:0)))}
 for(const s of dust){const u=s.userData;if(u.l<=0){s.visible=false;continue}u.l-=dt*1.1;s.position.x+=u.vx*dt;s.position.z+=u.vz*dt;s.position.y+=u.vy*dt;s.scale.setScalar((.7+(1-u.l)*4)*(u.sc||1));s.material.opacity=Math.max(0,u.l)*.5*u.k}
}
const look=new THREE.Vector3(st.x,0,st.z-5);let nightK=0,padSeen=false;
// ---------- conexion de los sistemas del juego ----------
const quake=v=>{shake=Math.max(shake,v)},hideUnit=u=>{pickU(u);zShow(false)};
function clearEnemies(){for(const u of HORDE){pickU(u);zShow(false)}pickU(HORDE[0]);spawnT=2.5;humans.clear(h=>h.role==='comp')}
function resetWorld(){tracks?.clear();items.reset();hazards.reset();C_.nade=null;clearEnemies();humans.clear();foes.reset();Object.assign(H_,{caught:0,inv:2,since:9,moved:true});hurtA=0;shake=0}
function setOnFoot(on){C_.nade=null;C_.anim=null;C_.drive=false;C_.crouch=C_.aimT=C_.fire=false;C_.rel=null;soldier.hideLegs(false);for(const k in doors)doors[k].rotation.y=0;W.on=on;me.visible=meSh.visible=on;me.position.set(W.x,0,W.z);soldier.update(.01,0,0,{snap:true});if(on)humans.boarding(false)}
// distancia de la camara (Ajustes). Al apuntar se adelanta hacia donde miras para no perder vista
// open: cuanto se abre sola con zombis cerca o corriendo; tilt: angulo mas bajo a pie; walk: adelanto hacia donde andas
const CAMS={muy:{foot:.215,camp:.32,car:.78,lead:4.2,open:.26,tilt:1,walk:.5},cerca:{foot:.25,camp:.37,car:.82,lead:4,open:.24,tilt:1,walk:.45},media:{foot:.3,camp:.48,car:.88,lead:4,open:0,tilt:0,walk:0},antes:{foot:.38,camp:.6,car:1,lead:0,open:0,tilt:0,walk:0}},lead={x:0,z:0},ADS={k:0},DYN={open:0,foot:0,x:0,z:0};
const camSet=()=>CAMS[ui?.opt?.cam]||CAMS.cerca;
function snapCamera(){lead.x=lead.z=ADS.k=DYN.open=DYN.x=DYN.z=0;DYN.foot=W.on?1:0;const[x,z]=focus();W.zoom=W.on?camSet().foot:camSet().car;look.set(x,0,z-4*W.zoom);lastCell=null;auto=false}
const freeUnit=()=>HORDE.find(u=>!u.Z.on&&!u.isBoss)||HORDE.find(u=>!u.isBoss&&u.Z.dead!==null&&u.Z.dead>3&&!onScreen(u.Z.x,u.Z.z,3));
function spawnAt(type,x,z,kind,anywhere){const u=freeUnit();if(!u||!anywhere&&!free_(x,z))return null;pickU(u);return zSpawn(kind||'walk',anywhere?undefined:[x,z],type||undefined)?u:null}
function hideZ(u){pickU(u);zShow(false)}
function spawnMinion(type,x,z,kind){const u=spawnAt(type,x,z,kind||'sand');if(u){u.Z.alert=40;return true}return false}
// daño directo de trampas y maquinas
function zHurt(u,dmg,stun,slow,quiet){if(!isAlive(u))return;pickU(u);placeZ();Z.hp-=dmg*Z.res*(Z.boss?.4:1);if(!quiet){const q=zombie.chestWorld(new THREE.Vector3());q.y*=.5;mist(q,.7,.5,.16)}
 if(Z.hp<=0){zDie(new THREE.Vector3((Math.random()-.5),.9,(Math.random()-.5)),'chest',new THREE.Vector3((Math.random()-.5)*1.5,.6,(Math.random()-.5)*1.5));return}if(stun)Z.stun=Math.max(Z.stun,stun*(Z.heavy?.5:1));if(slow)Z.slow=Math.max(Z.slow||0,slow)}
const nd_=new THREE.Vector3(),no_=new THREE.Vector3();
function npcShoot(x,z,u,k){if(!isAlive(u))return;pickU(u);placeZ();nd_.set(Z.x-x,0,Z.z-z).normalize();no_.set(Z.x-nd_.x*1.8,(Z.low&&Z.pose==='eat'?.75:Z.crawl||Z.low||Z.down?.42:1.35*Z.sc)+(Math.random()-.5)*.5,Z.z-nd_.z*1.8);
 const h=zombie.raycast(no_,nd_,Z.sc);if(h){onHit(h,nd_.clone(),null,k,true);return}Z.alert=60;Z.hp-=14*k*Z.res;if(Z.hp<=0)zDie(new THREE.Vector3(nd_.x*1.6,.4,nd_.z*1.6),'chest',new THREE.Vector3(nd_.x*2,.5,nd_.z*2))}
// explosion sobre la unidad actual
function blast(nx,nz,k,dmg){Z.by=null;Z.alert=60;Z.hp-=dmg*Z.res*(Z.boss?.4:1)*(.4+.6*k);placeZ();const q=zombie.chestWorld(new THREE.Vector3()),d=new THREE.Vector3(nx,.5,nz);spray(q,d,8,5,3,true);mist(q,1,.7,.3);
 const vel=new THREE.Vector3(nx*7*k,2.5+4*k,nz*7*k),kick=new THREE.Vector3(nx*4*k,1,nz*4*k);if(Z.boss){Z.stun=.4;if(Z.hp<=0)zDie(vel,'chest',kick);return}
 if(Z.hp<=0){if(k>.55&&Math.random()<.75){const r=Math.random();sever(r<.3?'upper-1':r<.6?'upper1':r<.8?'head':'fore1',d,4)}if(Z.down){Z.down=null;zombie.wake()}zDie(vel,'chest',kick)}else if(Z.down){zombie.wake();zombie.ragKick(toLocal(vel))}else if(Z.rise===null)knockDown(vel,kick,1.6)}
function melee(){if(!game.started||!W.on||C_.anim||H_.caught||C_.melee>0)return;C_.melee=.8;C_.cool=Math.max(C_.cool,.45);play('IMP_ground',.35,.12,.25);let hit=false;
 for(const u of HORDE){if(!isAlive(u)||u.Z.y<-.6)continue;const dx=u.Z.x-W.x,dz=u.Z.z-W.z,d=Math.hypot(dx,dz);if(d>1.9+u.Z.sc*.7||d>1&&Math.abs(wrap(Math.atan2(-dz,dx)-W.a))>1.5)continue;pickU(u);hit=true;placeZ();const nx=dx/(d||1),nz=dz/(d||1);
  const behind=!Z.chase&&Math.abs(wrap(Math.atan2(-(W.z-Z.z),W.x-Z.x)-Z.a))>1.6,vel=new THREE.Vector3(nx*4.5,1.8,nz*4.5),kick=new THREE.Vector3(nx*3,.6,nz*3);mist(zombie.chestWorld(new THREE.Vector3()),.6,.5,.2);Z.alert=60;
  if(behind&&!Z.boss&&!Z.heavy){zDie(vel.multiplyScalar(.35),'chest',kick);say('Eliminación silenciosa');continue}
  Z.hp-=(Z.boss?16:24)*Z.res;if(Z.hp<=0)zDie(vel,'chest',kick);else if(Z.boss)Z.stun=Math.max(Z.stun,.12);else if(Z.heavy){Z.stun=.7;Z.kx+=nx*2;Z.kz+=nz*2;Z.atk=null}else if(!Z.down&&Z.rise===null)knockDown(vel,kick,1.1)}
 for(const h of[...humans.list])if(h.role==='raider'&&h.dead===null&&Math.hypot(h.x-W.x,h.z-W.z)<2.5){humans.hurt(h,26);hit=true}
 for(const n of foes.nests)if(n.on&&Math.hypot(n.x-W.x,n.z-W.z)<3.6){foes.hitNest(n,22);hit=true}
 if(hit){play('HIT_marker',.6,.14);quake(.18);rumble(pad(),120,.8,.5)}}
// granadas y humo: mantener para ver donde caen, soltar para lanzar
const nadeDir={x:1,z:0,d:11};
function autoTarget(px,pz,a,fallback){let tx=px+Math.cos(a)*fallback,tz=pz-Math.sin(a)*fallback,bs=0;const list=[...HORDE.filter(isAlive).map(u=>[u.Z.x,u.Z.z,u.isBoss?3:1]),...foes.nests.filter(n=>n.on).map(n=>[n.x,n.z,2.5])];
 for(const[x,z,w]of list){const d=Math.hypot(x-px,z-pz);if(d<5||d>19||Math.abs(wrap(Math.atan2(-(z-pz),x-px)-a))>(W.on?.9:3.2))continue;const s=w+list.filter(o=>Math.hypot(o[0]-x,o[1]-z)<4).length-Math.abs(d-11)*.05;if(s>bs){bs=s;tx=x;tz=z}}return[tx,tz]}
function throwAim(gp,fallback,auto){const[px,pz]=focus(),sa=aimStick(gp),mag=gp?Math.min(1,Math.hypot(gp.rx,gp.ry)):0;
 if(sa!==null){const a=W.on?sa:sa;nadeDir.x=Math.cos(a);nadeDir.z=-Math.sin(a);nadeDir.d=5+Math.max(0,mag-.35)/.65*13}
 else{const a=W.on?W.a:st.a,[tx,tz]=auto?autoTarget(px,pz,a,fallback):[px+Math.cos(a)*fallback,pz-Math.sin(a)*fallback],d=Math.hypot(tx-px,tz-pz)||1;nadeDir.x=(tx-px)/d;nadeDir.z=(tz-pz)/d;nadeDir.d=d}
 return nadeDir}
const launchAim=gp=>throwAim(gp,15,true);
const hand=new THREE.Vector3();
const handPos=()=>{const[px,pz]=focus();return hand.set(px,W.on?(C_.crouch?1.3:1.85):2.1,pz)};
function nade(kind,down){const res=kind==='smoke'?'humo':'granadas';
 if(down){if(!game.started||H_.caught||C_.anim||C_.nade||C_.nadeCd>0)return;if(game.S.res[res]<1){say(kind==='smoke'?'No te quedan bombas de humo':'No te quedan granadas');return}C_.nade={kind,t:0};C_.rel=null}
 else if(C_.nade&&C_.nade.kind===kind)C_.nade.release=true}
const grenade=()=>{nade('frag',true);if(C_.nade)C_.nade.release=true};
const padNade={r1:false,l1:false};
function nadeTick(dt,gp){C_.nadeCd=Math.max(0,(C_.nadeCd||0)-dt);
 for(const[b,k]of[['r1','frag'],['l1','smoke']]){const v=!!gp&&W.on&&gp[b]>.3;if(v!==padNade[b]){padNade[b]=v;if(!ui.isOpen())nade(k,v)}}
 const n=C_.nade;if(!n){items.preview(null);return}if(H_.caught||C_.anim||!game.started){C_.nade=null;return}n.t+=dt;
 const a=throwAim(gp,n.kind==='smoke'?8:11,n.kind==='frag');if(W.on)W.a+=wrap(Math.atan2(-a.z,a.x)-W.a)*Math.min(1,dt*14);
 const from=handPos();items.preview(n.kind,from,a,a.d);
 if(n.release&&n.t>.12){const res=n.kind==='smoke'?'humo':'granadas';game.S.res[res]--;items.throwIt(n.kind,from,a,a.d);C_.nade=null;C_.nadeCd=.8;C_.cool=Math.max(C_.cool,.45);items.preview(null)}}
// puntero laser y reticula al apuntar: solo con el accesorio montado
function laserTick(gp){const w=game.weapon(),on=game.started&&!H_.caught&&!C_.anim&&!C_.nade&&C_.rel===null&&(W.on?wantAim(gp,true):C_.drive&&wantAim(gp,false));
 if(!on){items.laser(null);return}if(w.launch){items.laser(null);const a=launchAim(gp);soldier.muzzle(mp,md);items.preview('launch',mp,a,a.d);return}
 if(!game.S.laser[game.S.weapon]){items.laser(null);return}
 soldier.muzzle(mp,md);md.y=0;md.normalize();let len=w.range;const h=props.hit(mp.x,mp.z,md.x,md.z,.35,len,1.2,(c,t)=>c.h<=1.65&&t<2.5);if(h)len=h.t;
 for(const u of HORDE){if(!isAlive(u)||u.Z.y<-.8)continue;const rx=u.Z.x-mp.x,rz=u.Z.z-mp.z,al=rx*md.x+rz*md.z,pe=Math.abs(rx*md.z-rz*md.x);if(al>.4&&al<len&&pe<.55*u.Z.sc)len=Math.max(.4,al-.3*u.Z.sc)}
 const hm=humans.probe(mp.x,mp.z,md.x,md.z,len);if(hm)len=hm.t;items.laser(mp,md,len,w.spread*.6+.012)}
// reanimar: mantener el boton de recargar junto a un compañero caido
const ring=document.createElement('div');ring.style.cssText='position:fixed;left:50%;bottom:34%;transform:translateX(-50%);display:none;font:700 12px system-ui;color:#fff;text-align:center;text-shadow:0 1px 3px #000;pointer-events:none;z-index:5';ring.innerHTML='<div></div><div style="width:130px;height:8px;margin:4px auto 0;background:#000a;border-radius:5px;overflow:hidden"><div style="height:100%;width:0;background:#7ed957"></div></div>';document.body.appendChild(ring);
function reviveTick(dt,gp){const held=W.on&&!H_.caught&&(!!gp?.drift||keys.r||keys.R||C_.relHeld),h=W.on&&humans.list.find(h=>h.role==='comp'&&h.state==='down'&&h.dead===null&&Math.hypot(h.x-W.x,h.z-W.z)<3.4);
 if(!held||!h){C_.reviving=false;C_.rv=0;ring.style.display='none';return}
 if(game.S.res.medicina<1){if(!C_.reviving)say('Necesitas un botiquín para reanimar');C_.reviving=true;return}
 if(H_.since<.4)C_.rv=0;C_.reviving=true;C_.crouch=true;C_.rv=(C_.rv||0)+dt/3*(1+game.perk('reanimador')*.3);h.t=Math.max(h.t,4);ring.style.display='block';ring.firstChild.textContent='Reanimando a '+h.name;ring.lastChild.firstChild.style.width=Math.min(1,C_.rv)*100+'%';
 if(C_.rv>=1){C_.rv=0;C_.reviving=false;C_.relHeld=false;C_.crouch=false;ring.style.display='none';game.S.res.medicina--;h.state='idle';h.hp=h.max*.55;h.loyalty=Math.min(100,h.loyalty+12);sfx('P1_rel2');say(h.name+' vuelve a levantarse')}}
// ruido: despierta a los zombis cercanos
function alertZ(x,z,r,t){for(const u of HORDE){if(!isAlive(u))continue;const o=u.Z,q=Math.hypot(o.x-x,o.z-z);if(q>=r)continue;if(t>=20||q<7)o.alert=Math.max(o.alert,t);else if(!o.chase){o.inv=[x+(Math.random()-.5)*4,z+(Math.random()-.5)*4];o.invT=6;o.invW=0;o.sus=Math.max(o.sus||0,.55)}}}
// fuego en el suelo
function burn(x,z,r){for(const u of HORDE){if(!isAlive(u)||u.Z.y<-.6||Math.hypot(u.Z.x-x,u.Z.z-z)>r+.4)continue;pickU(u);Z.alert=40;Z.hp-=(Z.boss?2.5:9)*Z.res;if(Z.hp<=0){placeZ();zDie(new THREE.Vector3(0,.4,0),'chest',new THREE.Vector3(0,.5,0))}}
 const[px,pz]=focus();if(W.on&&Math.hypot(px-x,pz-z)<r*.85)game.poison(4.5);else if(!W.on&&Math.hypot(st.x-x,st.z-z)<r+1)game.damageTruck(2.5);
 for(const h of[...humans.list])if(h.dead===null&&h.car===undefined&&Math.hypot(h.x-x,h.z-z)<r)humans.hurt(h,h.role==='raider'?7:2);
 for(const it of props.near(x,z,r+1))if(hazards.kind(it)&&Math.random()<.5)hazards.damage(it,6,undefined,undefined,true)}
function smoke(dead){const[x,z]=carPt(1.9,(Math.random()-.5)*.6);emit(x,z,false,dead?1:.7);const s=dust[di];s.material.color.set(dead?0x262220:0x9a948e);s.position.y=1.35;s.userData.vy=2.2;s.userData.sc=.5}
const envMats=[];let lastNight=-1;
function setNight(n){nightK=n;if(Math.abs(n-lastNight)<.004)return;lastNight=n;for(const[m,b]of envMats)m.envMapIntensity=b*(1-.65*n);const t=U.tint.value;gm.material.color.copy(t)}
const A={spawnAt,hideZ,zHurt,sfx,loop:audio.loop,alertZ,burn,bulletStep,bulletEnd,nightK:()=>nightK,explode:(x,z,r,d,snd)=>foes.explode(x,z,r,d,true,snd),mark(){},loot:(x,z)=>game.drop(x,z),S,C3:C,envT,sroot,shm,props,gnd,U,W,st,H:H_,C:C_,CP,HORDE,TINTS,PT,hemi,dl,wrap,land,splatTex,emit,play,mist,splat,focus,onScreen,isAlive,pickU,zSpawn,say,quake,blast,spawnMinion,npcShoot,tracer,smoke,setNight,hideUnit,clearEnemies,resetWorld,setOnFoot,snapCamera,v3:new THREE.Vector3(),
 setAuto:v=>auto=v,hurt:(dx,dz,d)=>hurt(dx,dz,pad(),d),hurtFlash:v=>{hurtA=Math.max(hurtA,v)},manual(){auto=false},click(){play('F1_dry',.18)},apply(o){SFX.on=o.sound;if(fpsEl_)fpsEl_.style.display=o.fps?'':'none'},
 rescue(){const f=props.refuge;clearEnemies();st.x=f.x-2;st.z=f.z+12;st.a=0;st.vx=st.vz=0;setOnFoot(false);humans.boarding(true);snapCamera()},
 act:{use(){asked=true},fire(v){C_.fire=v},aim(){C_.aimT=!C_.aimT},crouch(){C_.crouch=!C_.crouch},reload(v){if(v===false){C_.relHeld=false;return}C_.relAsk=true;C_.relHeld=v===true},nade,weapon(d){game.cycleWeapon(d)},slot(i){const w=game.S.weapons[i];if(w&&w!==game.S.weapon){game.S.weapon=w;C_.rel=null;C_.cool=.3;play('F1_equip',.5)}},med(){game.useMed()},orders(){game.cycleOrder()},grenade,melee}};
let fpsEl_=null;
tracks=createTracks(S,{tint:U.tint});A.tracks=tracks;
items=createItems(A);A.items=items;hazards=createHazards(A);A.hazards=hazards;const guns=createGuns(envT),gear=createGear(envT)(soldier);A.gearFor=createGear(envT);const foes=createFoes(A);A.foes=foes;const humans=createHumans(A);A.humans=humans;const story=createStory(A);A.story=story;game=createGame(A);A.game=game;A.prog=game.prog;ui=createUI(A);A.ui=ui;
const cloud=createCloud((d,_,block)=>{const L=game.S,newer=!game.hasSave||(d.stamp||0)>(L.stamp||0)+5000;if(!newer)return;if(!game.started){game.adopt(d)}else if((d.played||0)>L.played+120){block();say('Hay una partida más avanzada en la nube: sal al título para cargarla')}});A.cloud=cloud;
S.traverse(o=>{for(const m of[].concat(o.material||[]))if(m.envMap&&!envMats.some(e=>e[0]===m))envMats.push([m,m.envMapIntensity])});
function frame(dt,T){const gp=bench?.running?null:pad();ui.padInput(gp);bench?.drive(dt);
 if(!game.paused()){const sd=game.weapon().sid;soldier.setGun(guns(sd));soldier.setLaser(!!game.S.laser[game.S.weapon]);gear(game.S.up.casco,game.S.up.chaleco,game.S.up.mochila);step(dt,T);if(game.started){nadeTick(dt,gp);reviveTick(dt,gp);humans.tick(dt);foes.tick(dt,T);items.tick(dt);hazards.tick(dt);laserTick(gp);game.tick(dt,T)}audio.tick(dt);U.t.value=T}else{triWas=!!gp?.tri;C_.cirWas=!!gp?.cir;C_.fire=false;motor(dt,false,0,0,0,false)}
 if(!game.paused()){tracks.tick(dt,game.started&&game.storm());if(game.started){const[px,pz]=focus(),near_=(x,z)=>Math.abs(x-px)<32&&Math.abs(z-pz)<26;
  for(const u of HORDE){const z=u.Z;if(z.on&&z.dead===null&&!z.down&&z.y>-.2&&near_(z.x,z.z))tracks.walker(u,z.x,z.z,z.crawl?'crawl':'zombie')}
  for(const h of humans.list)if(h.dead===null&&h.u.g.visible&&h.u.g.position.y<.3&&near_(h.x,h.z))tracks.walker(h,h.x,h.z,'human')}}
 ui.tick(dt,usingPad);
 if(game.started){game.base.fx(dt,T);if(game.paused()&&ui.view3d()){U.t.value=T;if(!HORDE.some(u=>isAlive(u)&&Math.hypot(u.Z.x-props.refuge.x,u.Z.z-props.refuge.z)<45))humans.tick(dt)}}
 const cm=camSet(),drive=cm.car+(1-cm.car)*Math.min(1,Math.hypot(st.vx,st.vz)/19);
 // la camara se abre sola ante un grupo (rapido) y vuelve a cerrarse despacio
 {let t=0;if(W.on&&cm.open){let n=0;for(const u of HORDE)if(isAlive(u)){const d=Math.hypot(u.Z.x-W.x,u.Z.z-W.z);if(d<24)n+=d<14?1:.6}t=Math.min(1,Math.max(0,n-.6)/4.5)*cm.open+(Math.hypot(W.vx,W.vz)>3.3?.08:0)}DYN.open+=(t-DYN.open)*(1-Math.exp(-(t>DYN.open?1.7:.6)*dt));DYN.foot+=((W.on?cm.tilt:0)-DYN.foot)*(1-Math.exp(-2.4*dt));
  const e=1-Math.exp(-1.8*dt),w=W.on?cm.walk||0:0;DYN.x+=((W.vx||0)*w-DYN.x)*e;DYN.z+=((W.vz||0)*w*.55-DYN.z)*e}
 let fX=W.on?W.x:st.x,fZ=W.on?W.z:st.z;W.zoom+=((W.on?(game.started&&game.base.inCamp(W.x,W.z,1.5)?cm.camp:cm.foot)*(1+DYN.open):drive)-W.zoom)*(1-Math.exp(-2.4*dt));
 // entra rapido y sale suave
 {const t=W.on&&!C_.anim?W.aimWant||0:0;ADS.k+=(t-ADS.k)*(1-Math.exp(-(t>ADS.k?6.5:4)*dt));if(ADS.k<.002&&!t)ADS.k=0}
 const ak=ADS.k;veil(aimVeil,ak>.01&&!game.paused()?ak.toFixed(2):0);
 {const far=Math.max(.8,Math.min(1.4,(game.weapon().range||22)/22)),d=W.on&&W.aiming?(cm.lead||3)*(ak>.05?.55+.5*ak*far:.55):0,e=1-Math.exp(-(2.6+2.4*ak)*dt);lead.x+=(Math.cos(W.a)*d-lead.x)*e;lead.z+=(-Math.sin(W.a)*d*.5-lead.z)*e}
 look.lerp(P.set(fX+st.vx*.25+lead.x+DYN.x*(1-ak),0,fZ-4*W.zoom*(1-.45*ak)+st.vz*.2+lead.z+DYN.z*(1-ak)),1-Math.exp(-(3+3*ak)*dt));
 // apuntando la camara se acerca y baja un poco el angulo
 // apuntando nunca se acerca de mas: cuanto mas cerca ya esta, menos zoom extra
 const zf=Math.min(.84,Math.max(.75,.215/W.zoom)),ft=DYN.foot,k=(C.aspect<1?1:.75)*W.zoom*(1-(1-zf)*ak);C.position.set(look.x-11*k,look.y+(76-5*ft-(9-3*ft)*ak)*k,look.z+(52+3.5*ft+(6-2*ft)*ak)*k);C.lookAt(look);if(shake>.005){C.position.x+=(Math.random()-.5)*shake;C.position.y+=(Math.random()-.5)*shake;C.position.z+=(Math.random()-.5)*shake*.6}
 [fX,fZ]=refCam(dt,fX,fZ);
 ground.position.set(Math.round(fX),0,Math.round(fZ));
 if(vk>.35){const q=ui.view3d()?.see;if(q)heroP.set(q[0],.8,q[1]);else heroP.copy(C.position)}else heroP.set(fX,1,fZ);U.hero.value.set(fX,fZ);props.update(fX,fZ,nightK,T,C);
 bake(fX,fZ);const c=Math.round(fX/12)+','+Math.round(fZ/12);if(c!==lastCell){lastCell=c;plant(fX,fZ)}}
// vistas del refugio: gestionar en diagonal y plano; se encadenan suavemente con la camara normal
let vk=0,vcur=null,voff=0;const vp=new THREE.Vector3(),vt=new THREE.Vector3(),vl=new THREE.Vector3();
function refCam(dt,fX,fZ){const v=game.started?ui.view3d():null;if(v){if(!vcur||vk<.02)vcur={...v};const k=1-Math.exp(-6*dt);for(const q of['x','z','dist','pitch','off'])vcur[q]+=(v[q]-vcur[q])*k;vcur.yaw+=wrap(v.yaw-vcur.yaw)*k}
 vk=Math.max(0,Math.min(1,vk+(v?dt:-dt)*1.9));if(!vcur||vk<=0){if(voff){C.clearViewOffset();voff=0}return[fX,fZ]}
 const e=vk*vk*(3-2*vk),d=vcur.dist*(C.aspect<1?1.5:1),cp=Math.cos(vcur.pitch);vt.set(vcur.x,0,vcur.z);vp.set(vcur.x+Math.sin(vcur.yaw)*cp*d,Math.sin(vcur.pitch)*d,vcur.z+Math.cos(vcur.yaw)*cp*d);
 C.getWorldDirection(vl);vl.multiplyScalar(C.position.distanceTo(look)).add(C.position);C.position.lerp(vp,e);vl.lerp(vt,e);C.lookAt(vl);
 voff=Math.round(vcur.off*e*innerWidth);if(voff)C.setViewOffset(innerWidth,innerHeight,voff/2,0,innerWidth,innerHeight);else C.clearViewOffset();
 if(v){C.updateMatrixWorld();ui.viewFrame()}
 return e>.5?[vcur.x,vcur.z]:[fX,fZ]}
// precalentamiento: preparar en la GPU todo lo que aún no se ve (evita el parón la primera vez)
function warmUp(){frame(0,0);const back=[];S.traverse(o=>{back.push([o,o.visible,o.frustumCulled]);o.visible=true;o.frustumCulled=false});
 const inst=[];S.traverse(o=>{if(o.isInstancedMesh&&o.count===0){inst.push([o,0]);o.count=1}else if(o.geometry?.isInstancedBufferGeometry&&o.geometry.instanceCount===0){inst.push([o,1]);o.geometry.instanceCount=1}});
 S.traverse(o=>{for(const m of[].concat(o.material||[]))for(const k of['map','envMap','alphaMap','emissiveMap'])m[k]&&!m[k].isRenderTargetTexture&&R.initTexture(m[k])});
 R.compile(S,C);R.render(S,C);back.forEach(([o,v,f])=>{o.visible=v;o.frustumCulled=f});for(const[o,k]of inst)k?o.geometry.instanceCount=0:o.count=0;R.render(S,C)}
// todo lo que se crea al usarse por primera vez (armas, equipo, accesorios, restos) se prepara en la carga
function prebuild(){for(const k of ORDER){soldier.setGun(guns(WEAPONS[k].sid));soldier.setLaser(true)}soldier.setGun(guns(game.weapon().sid));
 for(let l=1;l<=3;l++)gear(l,l,l);gear(0,0,0);const back=[];for(const u of HORDE){back.push(u);if(back.length===1){for(const k in foes.TYPES)foes.apply(u,k);foes.apply(u,'walker')}}
 const husk=props.fx('husk',0,0,0);return()=>{props.remove(husk);soldier.setLaser(false)}}
const toque=createToque();
const telem=createTelem({toque,R,game,ui,W,st,G,HORDE,isAlive,nightK:()=>nightK});
const bench=createBench({report:t=>telem.report(t),car,S,gnd,SURF_OFF,humanRoot:me,game,ui,A,G,W,st,HORDE,H_,R,foes,props,spawnAt,isAlive,setOnFoot:v=>setOnFoot(v),mute:()=>{SFX.on=false;audio.tick(1);audio.tick(1)},unmute:()=>{SFX.on=ui.opt.sound}});A.bench=()=>bench.start('rapida');A.cost=()=>bench.start('coste');
{const done=prebuild();warmUp();done()}ui.title();cloud.init().then(()=>ui.refreshTitle());
addEventListener('pagehide',()=>game.save());document.addEventListener('visibilitychange',()=>{if(document.hidden&&game.started){game.save();if(!ui.isOpen())ui.openPause()}});
let prev=performance.now(),T=0;
const fpsEl=document.createElement('div');fpsEl.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:2px;font:600 11px ui-monospace,monospace;color:#fff;background:#0007;padding:4px 8px;border-radius:8px;pointer-events:none';fpsEl.textContent='-- FPS';document.body.appendChild(fpsEl);
fpsEl_=fpsEl;fpsEl.style.display=ui.opt.fps?'':'none';SFX.on=ui.opt.sound;
let fN=0,fT=0,fW=0;function meter(ms){if(ms>1000){fN=fT=fW=0;return}fN++;fT+=ms;fW=Math.max(fW,ms);if(fT>=1000){fpsEl.textContent=Math.round(fN*1000/fT)+' FPS · mín '+Math.round(1000/fW);fN=fT=fW=0}}
// informe de rendimiento: 30 s de juego real
let rec=null;A.measure=()=>{rec={t:0,ms:[],js:[],calls:0,tri:0};say('Midiendo 30 segundos: juega con normalidad')};
function record(ms,js){if(!rec||ui.isOpen()||ms>1000)return;rec.ms.push(ms);rec.js.push(js);rec.t+=ms;rec.calls=Math.max(rec.calls,R.info.render.calls);rec.tri=Math.max(rec.tri,R.info.render.triangles);if(rec.t<30000)return;
 const q=(a,p)=>{const s=[...a].sort((x,y)=>x-y);return s[Math.min(s.length-1,s.length*p|0)]},avg=a=>a.reduce((x,y)=>x+y,0)/a.length,gl=R.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info'),buf=R.getDrawingBufferSize(new THREE.Vector2());
 const txt=['Costa Muerta · rendimiento','FPS medio: '+(1000/avg(rec.ms)).toFixed(1),'Fotogramas lentos (>20 ms): '+(rec.ms.filter(v=>v>20).length/rec.ms.length*100).toFixed(1)+' %','Fotograma p95 / peor: '+q(rec.ms,.95).toFixed(1)+' / '+Math.max(...rec.ms).toFixed(0)+' ms','Procesador medio / p95: '+avg(rec.js).toFixed(1)+' / '+q(rec.js,.95).toFixed(1)+' ms','Dibujos máx: '+rec.calls+' · triángulos máx: '+Math.round(rec.tri/1000)+'k','Resolución: '+buf.x+'×'+buf.y+' (dpr '+devicePixelRatio+')','Gráfica: '+(ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'?'),'Navegador: '+navigator.userAgent].join('\n');rec=null;ui.report(txt)}
let shown=0;function loop(n){requestAnimationFrame(loop);
 // pantallas de 120 Hz o mas: un fotograma de cada dos (ritmo regular y menos calor)
 if(ui.opt.cap!==false&&n-shown<10.5)return;const ms=n-prev;shown=n;meter(ms);const dt=Math.min(.05,ms/1000);prev=n;T+=dt;const a=performance.now();frame(dt,T);for(let k=bench.late(),i=0;i<k;i++){if(i)bench.between();R.render(S,C)}const js=performance.now()-a;record(ms,js);if(!bench.running)telem.sample(ms,js);bench.sample(ms,js)}
if(location.hash==='#shot'){window.shot=s=>{for(let i=0;i<s*30;i++){T+=1/30;frame(1/30,T)}R.render(S,C)}}else requestAnimationFrame(loop);
