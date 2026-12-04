// enemigos: tipos por region, jefes y sus ataques, nidos, granadas, proyectiles y charcos
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {G,land,region} from './geo.js';
import {surface} from './surf.js';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const TYPES={
 walker:{sc:.95,pace:1,hp:100,dmg:11},
 runner:{sc:.87,pace:1.6,hp:80,dmg:9,tint:[[1.25,.62,.45],[.55,.55,.6]]},
 brute:{sc:1.42,pace:.74,hp:330,dmg:22,tint:[[.5,.52,.62],[.75,.62,.5]],mat:[1.05,.95,.95],heavy:true},
 toxic:{sc:1.02,pace:.9,hp:130,dmg:10,tint:[[.5,1.25,.3],[.55,.95,.35]],mat:[.88,1.38,.66],pool:true},
 armored:{sc:1.05,pace:.86,hp:260,dmg:15,tint:[[.55,.62,.4],[.62,.66,.45]],gear:'armor'},
 aquatic:{sc:1.03,pace:1.02,hp:140,dmg:13,tint:[[.5,.9,1],[.5,.75,.9]],mat:[.72,1.12,1.4]},
 ash:{sc:1,pace:1.3,hp:150,dmg:14,tint:[[.42,.34,.34],[.4,.35,.35]],mat:[.95,.66,.55],gear:'ember'},
 screamer:{sc:1,pace:.9,hp:75,dmg:7,tint:[[1.3,1.05,1.4],[.55,.35,.7]],mat:[1.35,1.15,1.42],gear:'scream',scream:true}};
const MIX=[[['walker',.88],['runner',.12]],[['runner',.65],['walker',.35]],[['walker',.72],['brute',.12],['runner',.16]],[['toxic',.6],['walker',.4]],[['armored',.6],['runner',.2],['walker',.2]],[['aquatic',.68],['brute',.14],['walker',.18]],[['ash',.6],['brute',.18],['toxic',.22]]];
export const BOSSES=[
 {name:'El Ahogado',deco:'sea',sc:1.95,pace:.9,hp:900,dmg:24,tint:[[.4,.8,.95],[.35,.55,.7]],mat:[.75,1.15,1.4],skills:['slam','summon'],minion:'aquatic'},
 {name:'La Acechadora',deco:'thorn',sc:1.55,pace:1.55,hp:950,dmg:18,tint:[[.5,.7,.3],[.4,.4,.3]],mat:[1,1.12,.8],skills:['leap','leap','summon'],minion:'runner'},
 {name:'El Carnicero',deco:'butcher',sc:2.15,pace:.92,hp:1600,dmg:30,tint:[[1.3,.35,.3],[.5,.4,.35]],mat:[1.25,.85,.8],skills:['charge','slam','charge'],minion:'walker'},
 {name:'El Hinchado',deco:'boils',sc:2.3,pace:.7,hp:1700,dmg:24,tint:[[.5,1.3,.25],[.5,.9,.3]],mat:[.9,1.5,.6],skills:['spit','spit','summon'],minion:'toxic'},
 {name:'El Coronel',sc:1.85,pace:1,hp:2100,dmg:28,tint:[[.45,.55,.32],[.4,.45,.3]],gear:'armor',deco:'officer',skills:['charge','summon','slam'],minion:'armored'},
 {name:'La Marea',deco:'sea',sc:2.45,pace:.85,hp:2300,dmg:30,tint:[[.35,.65,1],[.3,.5,.8]],mat:[.65,1,1.55],skills:['slam','spit','summon'],minion:'aquatic'},
 {name:'La Reina de la Colmena',deco:'queen',sc:2.8,pace:1,hp:4600,dmg:34,tint:[[1.35,.3,.4],[.45,.2,.25]],mat:[1.4,.75,.8],gear:'ember',skills:['spit','summon','charge','slam','leap'],minion:'ash'}];

export function createFoes(A){const{S,HORDE}=A;
 const gearM={armor:new THREE.MeshStandardMaterial({color:0x4a5236,roughness:.62,metalness:.35,envMap:A.envT,envMapIntensity:.7}),strap:new THREE.MeshStandardMaterial({color:0x2c2a22,roughness:.8}),ember:new THREE.MeshBasicMaterial({color:0xff6a18}),horn:new THREE.MeshStandardMaterial({color:0x2a1b18,roughness:.7})};
 function gear(u,kind){u.gear=u.gear||{};for(const k in u.gear)u.gear[k].forEach(o=>o.visible=false);if(!kind)return;
  if(!u.gear[kind]){const b=u.zombie.bones,list=u.gear[kind]=[],add=(bone,geo,m,x,y,z,rx=0,rz=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,0,rz);o.frustumCulled=false;b[bone].add(o);list.push(o);return o};
   if(kind==='armor'){add('head',new THREE.SphereGeometry(.34,18,12,0,6.283,0,1.55),gearM.armor,0,.2,-.01,-.12);add('head',new THREE.TorusGeometry(.335,.025,6,22),gearM.strap,0,.215,-.01,1.45);
    add('chest',new THREE.BoxGeometry(.5,.46,.14),gearM.armor,0,.06,.19,.05);add('chest',new THREE.BoxGeometry(.48,.44,.12),gearM.armor,0,.06,-.18);for(const s of[-1,1]){add('chest',new THREE.SphereGeometry(.15,10,7,0,6.283,0,1.7),gearM.armor,s*.33,.24,0,0,-s*.5);add('chest',new THREE.BoxGeometry(.09,.5,.4),gearM.strap,s*.14,.1,0)}}
   else if(kind==='scream'){const sac=new THREE.MeshStandardMaterial({color:0xc65bd8,emissive:0x5a1670,roughness:.4});add('neck',new THREE.SphereGeometry(.17,16,12),sac,0,-.02,.1);add('head',new THREE.SphereGeometry(.115,12,9),new THREE.MeshBasicMaterial({color:0x14050a}),0,.02,.27).scale.set(1,1.45,.6)}
   else{for(let i=0;i<5;i++)add('chest',new THREE.ConeGeometry(.065,.42,5),gearM.horn,(i%2?-1:1)*(.06+i*.04),.34-i*.1,-.22,-1.05-i*.12);for(const[x,y]of[[-.12,.12],[.1,-.02],[.02,.24]])add('chest',new THREE.IcosahedronGeometry(.045,0),gearM.ember,x,y,.2)}}
  u.gear[kind].forEach(o=>o.visible=true)}
 const dm={weed:new THREE.MeshStandardMaterial({color:0x2f6a52,roughness:.55,envMap:A.envT,envMapIntensity:.5}),shell:new THREE.MeshStandardMaterial({color:0xd8cfb4,roughness:.6}),bark:new THREE.MeshStandardMaterial({color:0x4b5a28,roughness:.8}),apron:new THREE.MeshStandardMaterial({color:0x8d7a66,roughness:.75,side:2}),steel:new THREE.MeshStandardMaterial({color:0xaab0b4,roughness:.28,metalness:.85,envMap:A.envT}),boil:new THREE.MeshStandardMaterial({color:0xb7e83a,roughness:.25,emissive:0x3a5a00,envMap:A.envT,envMapIntensity:.5}),gold:new THREE.MeshStandardMaterial({color:0xd8a62a,roughness:.3,metalness:.8,envMap:A.envT}),sac:new THREE.MeshStandardMaterial({color:0x8a2a3a,roughness:.3,emissive:0x400a08,envMap:A.envT,envMapIntensity:.5})};
 // adornos propios de cada jefe
 function deco(u,kind){u.deco=u.deco||{};for(const k in u.deco)u.deco[k].forEach(o=>o.visible=false);if(!kind)return;
  if(!u.deco[kind]){const b=u.zombie.bones,L=u.deco[kind]=[],add=(bone,geo,m,x,y,z,rx=0,rz=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,0,rz);o.frustumCulled=false;b[bone].add(o);L.push(o);return o};
   const cone=(r,h)=>new THREE.ConeGeometry(r,h,6),ball=(r)=>new THREE.SphereGeometry(r,12,9);
   if(kind==='sea'){for(let i=0;i<12;i++){const a=i/12*6.283;add('head',cone(.045,.55+(i%3)*.14),dm.weed,Math.cos(a)*.29,.0-(i%3)*.04,Math.sin(a)*.27,3.14+Math.sin(a)*.18,Math.cos(a)*.18)}for(const[x,y,z,r]of[[.3,.24,0,.13],[-.32,.2,.05,.1],[.2,.05,-.22,.12],[-.14,.28,-.2,.09]])add('chest',new THREE.IcosahedronGeometry(r,0),dm.shell,x,y,z)}
   if(kind==='thorn'){for(let i=0;i<9;i++){const a=(i-4)*.36;add('head',cone(.04,.46),dm.bark,Math.sin(a)*.26,.36+Math.cos(a)*.07,-.1,-.5,-a)}for(const s of[-1,1])for(let i=0;i<3;i++)add('fore'+s,cone(.035,.34),dm.bark,s*.09,-.08-i*.12,-.05,-1.2,-s*1)}
   if(kind==='butcher'){add('chest',new THREE.BoxGeometry(.5,.62,.04),dm.apron,0,-.1,.23,.04);add('hips',new THREE.BoxGeometry(.54,.5,.04),dm.apron,0,-.24,.22,-.05);add('fore1',new THREE.BoxGeometry(.05,.1,.3),dm.bark,0,-.34,.08);add('fore1',new THREE.BoxGeometry(.05,.34,.62),dm.steel,0,-.36,.48);add('head',new THREE.TorusGeometry(.3,.035,6,20),dm.steel,0,.12,0,1.65)}
   if(kind==='boils'){for(const[x,y,z,r]of[[.24,.18,.12,.17],[-.26,.05,.1,.14],[.05,-.14,.24,.2],[-.12,.3,-.2,.19],[.22,-.05,-.24,.22],[-.3,.26,.02,.12]])add('chest',ball(r),dm.boil,x,y,z);add('head',ball(.11),dm.boil,.22,.26,.1)}
   if(kind==='officer'){add('head',new THREE.CylinderGeometry(.36,.36,.07,18),dm.bark,0,.38,0,-.12);add('head',ball(.06),dm.gold,0,.36,.36);for(const s of[-1,1])add('chest',new THREE.BoxGeometry(.2,.05,.2),dm.gold,s*.34,.37,0,0,-s*.35)}
   if(kind==='queen'){add('head',new THREE.TorusGeometry(.3,.05,6,22),dm.gold,0,.34,-.02,1.45);for(let i=0;i<9;i++){const a=i/9*6.283;add('head',cone(.055,.42+(Math.cos(a)<0?.22:0)),dm.gold,Math.sin(a)*.3,.56+(Math.cos(a)<0?.1:0),Math.cos(a)*.29-.02,Math.cos(a)*.25,-Math.sin(a)*.25)}
    add('hips',ball(.42),dm.sac,0,-.02,-.4).scale.set(.95,.85,1.25);add('hips',ball(.22),dm.sac,.2,-.2,-.72);for(const s of[-1,1])for(let i=0;i<4;i++){const o=add('chest',new THREE.CylinderGeometry(.012,.05,.95,6),gearM.horn,s*(.45+i*.07),.45-i*.2,-.38,-.75,-s*(.85+i*.14))}}}
  u.deco[kind].forEach(o=>o.visible=true)}
 function pickKind(x,z){if(region(x,z)!==1&&(A.game.S.day>1||A.game.S.played>240)&&Math.random()<.07&&!HORDE.some(u=>u.Z.on&&u.Z.dead===null&&u.Z.scream))return'screamer';const m=MIX[region(x,z)];let r=Math.random();for(const[k,p]of m){if((r-=p)<=0)return k}return m[0][0]}
 // convierte una unidad recien aparecida en el tipo pedido
 function apply(u,kind,boss){const t=boss||TYPES[kind]||TYPES.walker,tier=G.idx,Z=u.Z;
  const i=u.id;Z.type=boss?'jefe':kind;Z.boss=boss||null;Z.sc=t.sc*(boss?1:.95+((i*5)%7)*.016);Z.pace=t.pace*(boss?1:.9+((i*3)%7)*.032);
  Z.scream=!boss&&!!t.scream;Z.sT=1.5+Math.random()*2;Z.res=100/(t.hp*(1+tier*.4));Z.dmg=t.dmg*(1+tier*.2);Z.heavy=!!(t.heavy||boss);Z.pool=!!t.pool;Z.charge=0;Z.skill=3;Z.si=0;Z.phase=1;
  const base=A.TINTS[i%A.TINTS.length],tn=t.tint||base;u.zombie.tint(tn[0],tn[1]);const v=1.25+((i*7)%5)*.06,m=t.mat||[1,1,1];u.zombie.mat.color.setRGB(v*m[0],v*m[1],v*m[2]);
  gear(u,t.gear);deco(u,boss?.deco,t.gear);u.zg.scale.setScalar(Z.sc)}
 // ---- proyectiles, charcos, anillos de aviso ----
 const blobG=new THREE.IcosahedronGeometry(.26,1),proj=Array.from({length:14},()=>{const m=new THREE.Mesh(blobG,new THREE.MeshBasicMaterial({color:0x9dff3a}));m.visible=false;S.add(m);return{m,on:false,t:0,d:1,a:new THREE.Vector3(),b:new THREE.Vector3(),kind:''}});
 const poolG=new THREE.CircleGeometry(1,28).rotateX(-Math.PI/2),pools=Array.from({length:12},()=>{const m=new THREE.Mesh(poolG,new THREE.MeshBasicMaterial({color:0x7fd42a,transparent:true,opacity:0,depthWrite:false,map:A.splatTex()}));m.visible=false;m.renderOrder=2;S.add(m);return{m,t:0,x:0,z:0,r:1}});
 const ringG=new THREE.RingGeometry(.9,1,48).rotateX(-Math.PI/2),rings=Array.from({length:6},()=>{const m=new THREE.Mesh(ringG,new THREE.MeshBasicMaterial({color:0xff3b1e,transparent:true,depthWrite:false}));m.visible=false;m.renderOrder=5;S.add(m);return{m,t:0,d:1,r:1,x:0,z:0,fn:null}});
 const boomS=Array.from({length:4},()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:A.PT,color:0xffb040,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false,transparent:true}));s.visible=false;s.renderOrder=7;S.add(s);return{s,t:0}});
 // quemadura del suelo: mancha irregular de borde difuso
 const burnT=(()=>{const N=128,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');let q=77;const rd=()=>(q=q*16807%2147483647)/2147483647;
  const blot=(x,y,R,a)=>{const k=g.createRadialGradient(x,y,0,x,y,R);k.addColorStop(0,`rgba(255,255,255,${a})`);k.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=k;g.fillRect(x-R,y-R,2*R,2*R)};
  blot(64,64,44,.85);for(let i=0;i<70;i++){const a=rd()*6.283,d=Math.sqrt(rd())*40;blot(64+Math.cos(a)*d,64+Math.sin(a)*d,5+rd()*13,.16+rd()*.22)}
  g.lineCap='round';for(let i=0;i<46;i++){const a=rd()*6.283,d=22+rd()*14,L=8+rd()*20;g.strokeStyle=`rgba(255,255,255,${.1+rd()*.2})`;g.lineWidth=.8+rd()*2;g.beginPath();g.moveTo(64+Math.cos(a)*d,64+Math.sin(a)*d);g.lineTo(64+Math.cos(a)*Math.min(62,d+L),64+Math.sin(a)*Math.min(62,d+L));g.stroke()}
  return new THREE.CanvasTexture(c)})();
 const scorch=Array.from({length:8},()=>{const m=new THREE.Mesh(poolG,new THREE.MeshBasicMaterial({color:0x120b06,transparent:true,opacity:0,depthWrite:false,map:burnT}));m.visible=false;m.renderOrder=2;S.add(m);return{m,t:0}});
 let pi=0,li=0,ri=0,bi=0,sci=0;
 function throwArc(from,to,dur,kind){const p=proj[pi=(pi+1)%proj.length];p.on=true;p.t=0;p.d=dur;p.a.copy(from);p.b.copy(to);p.kind=kind;p.m.visible=true;p.m.material.color.set(kind==='frag'?0x39422a:0x9dff3a);p.m.scale.setScalar(kind==='frag'?.62:1.2)}
 function pool(x,z,r,t){if(land(x,z)<0)return;const q=pools[li=(li+1)%pools.length];q.x=x;q.z=z;q.r=r;q.t=t;q.m.visible=true;q.m.position.set(x,.05,z);q.m.scale.setScalar(r*1.25);q.m.rotation.y=Math.random()*6}
 function ring(x,z,r,d,fn){const q=rings[ri=(ri+1)%rings.length];Object.assign(q,{x,z,r,d,t:0,fn});q.m.visible=true;q.m.position.set(x,.07,z)}
 function explode(x,z,r,dmg,fromPlayer=true,snd='EXP_frag'){A.sfx(snd,{x,z,gap:50});A.alertZ(x,z,50,14);A.hazards.blast(x,z,r,dmg);const b=boomS[bi=(bi+1)%boomS.length];b.t=.35;b.s.visible=true;b.s.position.set(x,1,z);
  const sc=scorch[sci=(sci+1)%scorch.length];sc.t=48;sc.m.visible=true;sc.m.position.set(x,.045,z);sc.m.scale.setScalar(r*.62);sc.m.rotation.y=Math.random()*6.283;
  for(let i=0;i<16;i++){const a=i/16*6.283;A.emit(x+Math.cos(a)*r*.35*Math.random(),z+Math.sin(a)*r*.35*Math.random(),land(x,z)<0,1)}
  A.quake(Math.max(0,.75-Math.hypot(x-A.focus()[0],z-A.focus()[1])*.02));
  for(const u of HORDE){if(!A.isAlive(u))continue;const dx=u.Z.x-x,dz=u.Z.z-z,d=Math.hypot(dx,dz);if(d>r)continue;A.pickU(u);A.blast(dx/(d||1),dz/(d||1),1-d/r*.6,dmg)}
  A.game.areaDamage(x,z,r,dmg,fromPlayer);
  const[px,pz]=A.focus(),pd=Math.hypot(px-x,pz-z);if(pd<r*.8){if(A.W.on)A.game.hurtPlayer((1-pd/r)*(fromPlayer?30:45)*(A.C.crouch&&A.props.cover(px,pz,x,z)?.3:1),(px-x)/(pd||1),(pz-z)/(pd||1))}
  const cd=Math.hypot(A.st.x-x,A.st.z-z);if(cd<r+2){const[u,v]=A.CP.local(x,z);A.CP.bump(u,v,7*(1-cd/(r+2)),.4);if(!fromPlayer)A.game.damageTruck(18)}}
 // ---- nidos ----
 const nestGeo=(()=>{const L=[],g=[];let s=5;const r=()=>(s=s*16807%2147483647)/2147483647;const paint=(geo,c)=>{geo=geo.index?geo.toNonIndexed():geo;geo.deleteAttribute('uv');const col=new THREE.Color(c),n=geo.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){const k=.85+r()*.3;a.set([col.r*k,col.g*k,col.b*k],i*3)}geo.setAttribute('color',new THREE.BufferAttribute(a,3));return geo};
  const lump=(R,x,y,z,sy,c)=>{let q=new THREE.IcosahedronGeometry(R,4);q.deleteAttribute('normal');q.deleteAttribute('uv');q=mergeVertices(q);const p=q.attributes.position;for(let i=0;i<p.count;i++){const vx=p.getX(i),vy=p.getY(i),vz=p.getZ(i),k=1+.17*Math.sin(vx*7)*Math.sin(vy*6+1)*Math.sin(vz*8+2)+.045*Math.sin(vx*19+vy*5)*Math.sin(vy*17)*Math.sin(vz*21+vx*4)+.075*Math.sin(Math.atan2(vz,vx)*7+vy*3)*Math.max(0,1-Math.abs(vy/R));p.setXYZ(i,vx*k,vy*k*sy,vz*k)}q.computeVertexNormals();q.translate(x,y,z);L.push(paint(q,c))};
  lump(1.45,0,.55,0,.75,'#6e2b33');lump(.85,1.25,.35,.5,.8,'#83383c');lump(.75,-1.15,.3,.7,.85,'#5d242e');lump(.7,-.3,1.45,-.3,1.2,'#8f4a45');lump(.55,.5,.25,-1.35,.9,'#6e2b33');
  for(let i=0;i<11;i++){const a=i/11*6.283+r()*.3,c=new THREE.CylinderGeometry(.03,.24,2.2+r(),6);c.rotateZ(Math.PI/2-.07);c.translate(2,.13,0);c.rotateY(a);L.push(paint(c,'#47202a'))}
  for(let i=0;i<9;i++){const a=r()*6.283,q=new THREE.IcosahedronGeometry(.13+r()*.09,1);q.translate(Math.cos(a)*(.8+r()*.6),.55+r()*1,Math.sin(a)*(.8+r()*.6));g.push(paint(q,'#ffb23c'))}
  // raices que se agarran al suelo, venas gruesas, tubos huecos y aros alrededor de los huevos
  const tube=(pts,r0,r1,c,seg=14,sides=6)=>{const cv=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),fr=cv.computeFrenetFrames(seg),pos=[],ring=i=>{const t=i/seg,P=cv.getPointAt(t),rd=(r0+(r1-r0)*t)*(1+.2*Math.sin(t*23+r0*40)),o=[];for(let k=0;k<=sides;k++){const a=k/sides*6.2832;o.push(P.clone().addScaledVector(fr.normals[i],Math.cos(a)*rd).addScaledVector(fr.binormals[i],Math.sin(a)*rd))}return o};
   let A=ring(0);for(let i=1;i<=seg;i++){const B=ring(i);for(let k=0;k<sides;k++)for(const q of[A[k],A[k+1],B[k+1],A[k],B[k+1],B[k]])pos.push(q.x,q.y,q.z);A=B}const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));q.computeVertexNormals();L.push(paint(q,c))};
  for(let i=0;i<9;i++){const a=i/9*6.283+r()*.4,c=Math.cos(a),s=Math.sin(a),d=2.7+r()*1.1,w=(r()-.5)*.8;tube([[c*.9,.75+r()*.3,s*.9],[c*1.6-s*w,.2,s*1.6+c*w],[c*d*.8+s*w,.16,s*d*.8-c*w],[c*d,.0,s*d]],.17,.025,'#552732');tube([[c*d*.7+s*w*.6,.14,s*d*.7-c*w*.6],[c*d*.85-s*.5,.07,s*d*.85+c*.5],[c*d*.95-s*.75,0,s*d*.95+c*.75]],.06,.012,'#47202a',8,4)}
  for(let i=0;i<7;i++){const a=i*.9+.3,c=Math.cos(a),s=Math.sin(a);tube([[c*1.5,.15,s*1.5],[c*1.44,.95,s*1.44],[c*.86+(r()-.5)*.4,1.55,s*.86],[c*.2,1.65+r()*.2,s*.2]],.1,.05,'#7d2c39',14,5)}
  for(const[x,y,z,h,t]of[[.55,1.3,.55,.75,.2],[-1.0,.95,.2,.55,.15],[.2,1.15,-.95,.6,.16]]){tube([[x,y-.3,z],[x*1.15,y+h*.55,z*1.15],[x*1.4,y+h,z*1.4]],t*1.5,t,'#8a4a46',8,9);const o=new THREE.TorusGeometry(t*.95,t*.38,6,12);o.rotateX(Math.PI/2);o.rotateZ(-x*.4);o.rotateX(z*.4);o.translate(x*1.4,y+h,z*1.4);L.push(paint(o,'#b26a60'));const b=new THREE.IcosahedronGeometry(t*.65,1);b.translate(x*1.4,y+h,z*1.4);g.push(paint(b,'#ff8a2a'))}
  return[mergeGeometries(L),mergeGeometries(g)]})();
 const nestM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.45,metalness:.05,envMap:A.envT,envMapIntensity:.35});surface(nestM,'organic',{dust:.5,rim:.2});
 const nests=Array.from({length:3},()=>{const g=new THREE.Group(),a=new THREE.Mesh(nestGeo[0],nestM),b=new THREE.Mesh(nestGeo[1],new THREE.MeshBasicMaterial({vertexColors:true}));g.add(a,b);g.visible=false;S.add(g);
  const sh=new THREE.Mesh(nestGeo[0],A.shm);sh.visible=false;sh.renderOrder=3;sh.matrixAutoUpdate=false;A.sroot.add(sh);return{g,sh,on:false,x:0,z:0,hp:0,max:1,hit:0,spawn:2,id:0,region:0}});
 function setNest(n,x,z,hp,id,rg){Object.assign(n,{on:true,x,z,hp,max:hp,id,region:rg,hit:0,spawn:1});n.g.visible=n.sh.visible=true;n.g.position.set(x,0,z);n.g.scale.setScalar(1.15);n.g.rotation.y=id*2;n.g.updateMatrixWorld(true);n.sh.matrix.copy(n.g.matrixWorld)}
 function clearNest(n){n.on=false;n.g.visible=n.sh.visible=false}
 function hitNest(n,dmg){if(!n.on)return;n.hp-=dmg;n.hit=.18;const p=new THREE.Vector3(n.x,1.2,n.z);A.mist(p,1,.8,.3);if(n.hp<=0){clearNest(n);for(let i=0;i<5;i++)A.mist(new THREE.Vector3(n.x+(Math.random()-.5)*2,1,n.z+(Math.random()-.5)*2),2,.9,.5);for(let i=0;i<6;i++)A.splat(n.x+(Math.random()-.5)*3,n.z+(Math.random()-.5)*3,.6);A.play('HIT_kill',.8);A.game.nestDown(n)}}
 // ---- jefe ----
 const bossU=()=>HORDE.find(u=>u.isBoss);
 function spawnBoss(rg,x,z){const u=bossU();A.pickU(u);if(!A.zSpawn('sand',[x,z],null,BOSSES[rg]))return false;u.Z.region=rg;return true}
 function skill(u){const Z=u.Z,b=Z.boss,[fx,fz]=A.focus(),d=Math.hypot(fx-Z.x,fz-Z.z),k=b.skills[Z.si++%b.skills.length];
  if(k==='slam'){if(d>9){Z.skill=1;return}const r=5.5+Z.sc;Z.stun=1.05;ring(Z.x,Z.z,r,1.05,()=>{if(!A.isAlive(u))return;const[px,pz]=A.focus(),q=Math.hypot(px-Z.x,pz-Z.z);for(let i=0;i<22;i++){const a=i/22*6.283;A.emit(Z.x+Math.cos(a)*r*.8,Z.z+Math.sin(a)*r*.8,false,1)}A.play('IMP_ground',1,0,.1);A.quake(.55);
    if(q<r){if(A.W.on)A.game.hurtPlayer(b.dmg,(px-Z.x)/(q||1),(pz-Z.z)/(q||1));else{A.CP.bump((Math.random()-.5)*3,(Math.random()-.5)*2,8,.55);A.game.damageTruck(b.dmg*.7)}}A.game.areaDamage(Z.x,Z.z,r,b.dmg*3,false,true)});Z.skill=4.5}
  else if(k==='charge'){Z.charge=1.6;Z.chargeHit=false;A.play('HIT_kill',.5);ring(Z.x,Z.z,2.5,.4);Z.skill=5.5}
  else if(k==='spit'){const from=new THREE.Vector3(Z.x,2.4*Z.sc,Z.z);for(let i=0;i<(Z.region===6?6:4);i++){const tx=fx+(i?(Math.random()-.5)*9:0),tz=fz+(i?(Math.random()-.5)*9:0);ring(tx,tz,2.2,1+i*.12);throwArc(from,new THREE.Vector3(tx,0,tz),1+i*.12,'spit')}Z.stun=.7;Z.skill=4.8}
  else if(k==='summon'){let n=0;for(let i=0;i<6&&n<3;i++){const a=Math.random()*6.283;if(A.spawnMinion(b.minion,Z.x+Math.cos(a)*4,Z.z+Math.sin(a)*4))n++}Z.skill=6}
  else{if(d>22){Z.skill=1;return}Z.leap={t:0,x0:Z.x,z0:Z.z,x1:fx+(Math.random()-.5)*2,z1:fz+(Math.random()-.5)*2};ring(Z.leap.x1,Z.leap.z1,3.6,.8,()=>{if(!A.isAlive(u))return;const[px,pz]=A.focus(),q=Math.hypot(px-Z.x,pz-Z.z);for(let i=0;i<12;i++)A.emit(Z.x+(Math.random()-.5)*4,Z.z+(Math.random()-.5)*4,false,1);A.quake(.35);A.play('IMP_ground',.8,0,.1);if(q<3.6){if(A.W.on)A.game.hurtPlayer(b.dmg,(px-Z.x)/(q||1),(pz-Z.z)/(q||1));else A.game.damageTruck(b.dmg*.5)}});Z.skill=3.6}}
 function tick(dt,T){const u=bossU();if(u&&A.isAlive(u)){const Z=u.Z,[fx,fz]=A.focus(),d=Math.hypot(fx-Z.x,fz-Z.z);
   const fr=Z.hp/100,ph=fr<.33?3:fr<.66?2:1;if(ph>Z.phase){Z.phase=ph;Z.pace*=1.16;Z.skill=.5;A.say(Z.boss.name+' enfurece');A.spawnMinion(Z.boss.minion,Z.x+3,Z.z);A.spawnMinion(Z.boss.minion,Z.x-3,Z.z)}
   if(Z.rise===null&&d<34&&!A.H.caught){if((Z.skill-=dt*(1+(Z.phase-1)*.3))<=0)skill(u)}
   if(Z.leap){const L=Z.leap;L.t+=dt/.8;const k=Math.min(1,L.t);Z.x=Z.gx=L.x0+(L.x1-L.x0)*k;Z.z=Z.gz=L.z0+(L.z1-L.z0)*k;Z.y=Math.sin(k*Math.PI)*4.5;Z.stun=.1;if(k>=1){Z.leap=null;Z.y=0}}
   if(Z.charge>0){Z.charge-=dt;if(Math.random()<dt*20)A.emit(Z.x,Z.z,false,.9);if(!Z.chargeHit&&d<2.2+Z.sc*.5){Z.chargeHit=true;if(A.W.on)A.game.hurtPlayer(Z.boss.dmg*1.1,(fx-Z.x)/(d||1),(fz-Z.z)/(d||1));else{A.game.damageTruck(22);A.CP.bump(2,0,9,.5);A.st.vx+=(fx-Z.x)/(d||1)*9;A.st.vz+=(fz-Z.z)/(d||1)*9}A.quake(.5)}}}
  for(const p of proj){if(!p.on)continue;p.t+=dt;const k=Math.min(1,p.t/p.d);p.m.position.lerpVectors(p.a,p.b,k);p.m.position.y+=Math.sin(k*Math.PI)*(p.kind==='frag'?3:5);p.m.rotation.x+=dt*9;
   if(k>=1){p.on=false;p.m.visible=false;if(p.kind==='frag')explode(p.b.x,p.b.z,6.5,230);else{pool(p.b.x,p.b.z,2.2,6);A.play('IMP_sand',.7,0,.2);const[px,pz]=A.focus();if(Math.hypot(px-p.b.x,pz-p.b.z)<2.4){if(A.W.on)A.game.hurtPlayer(12,0,0);else A.game.damageTruck(8)}}}}
  for(const q of pools){if(q.t<=0)continue;q.t-=dt;q.m.material.opacity=Math.min(.62,q.t*.4);if(q.t<=0)q.m.visible=false;const[px,pz]=A.focus();if(A.W.on&&Math.hypot(px-q.x,pz-q.z)<q.r)A.game.poison(dt*9)}
  for(const q of rings){if(!q.m.visible)continue;q.t+=dt;const k=Math.min(1,q.t/q.d);q.m.scale.setScalar(q.r*(.35+.65*k));q.m.material.opacity=.35+.5*k*(.7+.3*Math.sin(q.t*30));if(k>=1){q.m.visible=false;const f=q.fn;q.fn=null;f&&f()}}
  for(const b of boomS){if(b.t<=0)continue;b.t-=dt;const k=b.t/.35;b.s.scale.setScalar(3+(1-k)*9);b.s.material.opacity=k;if(b.t<=0)b.s.visible=false}
  for(const q of scorch){if(q.t<=0)continue;q.t-=dt;const k=Math.min(1,q.t/34);q.m.material.opacity=.72*k*k*(3-2*k);if(q.t<=0)q.m.visible=false}
  for(const n of nests){if(!n.on)continue;n.hit-=dt;const k=1.15*(1+.035*Math.sin(T*2.6+n.id)+(n.hit>0?.09:0));n.g.scale.set(k,k*(1+.04*Math.sin(T*2.6+n.id+1)),k)}}
 function reset(){for(const p of proj){p.on=false;p.m.visible=false}for(const q of pools){q.t=0;q.m.visible=false}for(const q of rings){q.m.visible=false;q.fn=null}for(const n of nests)clearNest(n)}
 return{TYPES,shout:(x,z)=>ring(x,z,9,.9,null),apply,pickKind,tick,explode,throwArc,pool,nests,setNest,clearNest,hitNest,spawnBoss,bossU,reset}}
