// cofres y cajas de botin: tablas, herrajes y remaches con el acabado comun
import * as THREE from 'three';
import {RoundedBoxGeometry as RB} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {surface,SK} from './surf.js';
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
function part(g,c,kind,j=.05){g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');const n=g.attributes.position.count,col=new THREE.Color(c).multiplyScalar(1+(rnd()-.5)*j*2),C=new Float32Array(n*3);for(let i=0;i<n;i++)C.set([col.r,col.g,col.b],i*3);
 g.setAttribute('color',new THREE.BufferAttribute(C,3));g.setAttribute('aK',new THREE.BufferAttribute(new Float32Array(n).fill(SK[kind]),1));g.clearGroups();return g}
export function builder(){const L=[];const B={L,
 box(w,h,d,c,k,x=0,y=0,z=0,r=.016,rz=0,ry=0){const m=Math.min(w,h,d),g=m>.045?new RB(w,h,d,1,Math.min(r,m*.3)):new THREE.BoxGeometry(w,h,d);if(rz)g.rotateZ(rz);if(ry)g.rotateY(ry);g.translate(x,y,z);L.push(part(g,c,k));return B},
 cyl(r,h,c,k,x,y,z,axis='y',n=7){const g=new THREE.CylinderGeometry(r,r,h,n);if(axis==='x')g.rotateZ(Math.PI/2);if(axis==='z')g.rotateX(Math.PI/2);g.translate(x,y,z);L.push(part(g,c,k));return B},
 ring(r,t,c,k,x,y,z,rx=0,ry=0){const g=new THREE.TorusGeometry(r,t,4,10);if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);g.translate(x,y,z);L.push(part(g,c,k));return B},
 // paredes de tablas horizontales
 planks(w,h,d,c,y0,n,k='wood'){B.box(w-.05,h-.02,d-.05,'#2a1d12','keep',0,y0+h/2,0);for(let i=0;i<n;i++){const ph=h/n,y=y0+ph*(i+.5);for(const s of[-1,1]){B.box(w,ph-.012,.04,c,k,0,y,s*(d/2-.02));B.box(.04,ph-.012,d-.08,c,k,s*(w/2-.02),y,0)}}return B},
 rivets(xs,ys,z,c='#b9bcb4'){for(const x of xs)for(const y of ys)B.cyl(.018,.02,c,'metal',x,y,z,'z',6);return B},
 done(){const g=mergeGeometries(L);L.length=0;return g}};return B}
export function crateMaterial(env){return surface(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:.22,envMap:env||null,envMapIntensity:.45}),'attr',{dust:.24,scale:1.35,rim:.1})}
export function chestModel(t){const B=builder();let w,h,d,body,lid;
 const iron='#4b463d',brass='#d4a843';
 if(t===0){w=.82;h=.46;d=.6;B.planks(w,h-.03,d,'#9a6f43',.03,4);
  for(const s of[-1,1]){const x=s*.27;B.box(.085,h,.018,iron,'metal',x,h/2,d/2+.006).box(.085,h,.018,iron,'metal',x,h/2,-d/2-.006).rivets([x],[.08,.23,.39],d/2+.018);
   for(const z of[-1,1]){B.box(.07,h+.01,.07,'#5c4128','wood',s*(w/2-.015),h/2,z*(d/2-.015));B.box(.09,.07,.09,'#3a3a34','metal',s*(w/2-.02),.035,z*(d/2-.02))}
   B.ring(.07,.014,'#b9a06a','cloth',s*(w/2+.03),.27,0,0,Math.PI/2).box(.025,.05,.2,iron,'metal',s*(w/2+.012),.33,0)}
  B.box(.15,.13,.02,iron,'metal',0,h-.09,d/2+.01).box(.04,.05,.012,'#111111','keep',0,h-.1,d/2+.022);body=B.done();
  for(let i=0;i<4;i++)B.box(w+.05,.07,(d+.05)/4-.01,'#b48655','wood',0,.05+(i===1||i===2?.018:0),(i+.5)*(d+.05)/4-.025);
  for(const x of[-.27,.27]){B.box(.09,.035,d+.07,iron,'metal',x,.105,d/2).box(.09,.1,.02,iron,'metal',x,.05,d+.035).box(.09,.09,.02,iron,'metal',x,.05,-.035)}
  B.box(.1,.11,.025,'#d8cfb4','metal',0,.01,d+.042);lid=B.done()}
 else if(t===1){w=.9;h=.48;d=.52;B.box(w,h,d,'#4e6b3a','paint',0,h/2,0,.04);for(const y of[.055,h-.03])B.box(w+.035,.05,d+.035,'#2c3b22','paint',0,y,0,.014);
  for(const x of[-.34,.34]){B.box(.07,h,d+.045,'#2c3b22','paint',x,h/2,0,.018).rivets([x],[.12,.36],d/2+.03)}
  for(let i=-2;i<=2;i++)B.box(.035,.26,.012,'#456033','paint',i*.1,.24,-d/2-.006);
  B.box(.36,.14,.014,'#6fce5f','paint',0,.25,d/2+.008).box(.04,.1,.012,'#e9f4df','keep',0,.25,d/2+.018).box(.1,.04,.012,'#e9f4df','keep',0,.25,d/2+.018);
  for(const s of[-1,1]){B.box(.03,.04,.24,'#1e2616','rubber',s*(w/2+.05),.33,0);for(const z of[-.1,.1])B.box(.07,.05,.03,'#8f938a','metal',s*(w/2+.025),.33,z)}body=B.done();
  B.box(w+.04,.13,d+.04,'#5d7f45','paint',0,.07,d/2,.045).box(w+.065,.035,d+.065,'#6fce5f','paint',0,.015,d/2).box(.4,.045,.12,'#2c3b22','rubber',0,.15,d/2);
  for(const x of[-.24,.24]){B.box(.1,.13,.035,'#c7c9c2','metal',x,.01,d+.035).box(.06,.04,.04,'#7d8078','metal',x,-.045,d+.04)}
  for(const x of[-.34,.34])B.box(.07,.02,d+.05,'#2c3b22','paint',x,.14,d/2);lid=B.done()}
 else if(t===2){w=1.18;h=.56;d=.72;B.box(w,h,d,'#2b4f7c','paint',0,h/2,0,.055);B.box(w+.04,.08,d+.04,'#18283f','metal',0,.06,0);B.box(w+.025,.03,d+.025,'#dfe7ee','metal',0,h-.02,0,.008);
  for(const x of[-.34,.34])B.box(.1,h+.02,d+.04,'#dfe7ee','metal',x,h/2,0,.014).rivets([x],[.14,.3,.46],d/2+.028,'#5f7480');
  for(const a of[-1,1])for(const b of[-1,1]){B.box(.14,h+.04,.14,'#9fb2c4','metal',a*(w/2-.05),h/2,b*(d/2-.05),.035);B.box(.17,.1,.17,'#222a33','rubber',a*(w/2-.05),.05,b*(d/2-.05),.03)}
  B.box(.4,.22,.02,'#18283f','paint',0,.27,d/2+.008);for(let i=-3;i<=3;i++)B.box(.018,.2,.012,'#2b4f7c','metal',i*.05,.27,-d/2-.008);
  for(const s of[-1,1])B.box(.035,.05,.34,'#111b21','rubber',s*(w/2+.055),.34,0);body=B.done();
  B.box(w+.05,.16,d+.05,'#346092','paint',0,.09,d/2,.06).box(w+.07,.035,d+.07,'#dfe7ee','metal',0,.015,d/2,.01);for(const x of[-.34,.34])B.box(.1,.19,d+.08,'#dfe7ee','metal',x,.095,d/2,.02);
  B.box(.26,.14,.035,'#18283f','metal',0,.05,d+.04).box(.17,.07,.016,'#4ea3ff','keep',0,.06,d+.062).box(.5,.045,.15,'#18283f','rubber',0,.2,d/2);for(const x of[-.2,.2])B.box(.045,.05,.1,'#9fb2c4','metal',x,.18,d/2);lid=B.done()}
 else{w=1.3;h=.62;d=.82;B.planks(w,h-.1,d,'#4a2d6b',.1,4,'paint');B.box(w+.1,.13,d+.1,'#1f132e','paint',0,.065,0,.035).box(w+.05,.05,d+.05,brass,'keep',0,h-.03,0).box(w+.12,.025,d+.12,brass,'keep',0,.135,0,.006);
  for(const x of[-.4,.4])B.box(.115,h,d+.055,brass,'keep',x,h/2,0,.022).rivets([x],[.2,.34,.48],d/2+.035,'#fff0b0');
  for(const a of[-1,1])for(const b of[-1,1]){B.box(.13,h+.02,.13,brass,'keep',a*(w/2),h/2,b*(d/2),.04);B.cyl(.075,.09,'#8a6a24','metal',a*(w/2),.045,b*(d/2),'y',9)}
  B.box(.22,.25,.035,brass,'keep',0,h-.15,d/2+.02).ring(.058,.014,'#fff0b0','keep',0,h-.15,d/2+.045).box(.06,.075,.05,'#b468ff','keep',0,h-.15,d/2+.045,.012,Math.PI/4);
  for(const s of[-1,1])B.ring(.1,.02,brass,'keep',s*(w/2+.055),.34,0,0,Math.PI/2);body=B.done();
  const arc=[[d+.06,.12,.06],[d-.12,.1,.17],[d-.36,.08,.255]];arc.forEach(([dd,hh,y],i)=>B.box(w+.06-i*.04,hh,dd,['#4a2d6b','#573682','#65409a'][i],'paint',0,y,d/2,.04));
  for(const x of[-.4,.4]){B.box(.12,.14,d+.09,brass,'keep',x,.065,d/2,.025).box(.12,.12,d-.08,brass,'keep',x,.17,d/2,.025).box(.12,.1,d-.32,brass,'keep',x,.26,d/2,.025)}
  B.box(w+.09,.035,d+.1,brass,'keep',0,.012,d/2,.01).box(.3,.04,.18,brass,'keep',0,.31,d/2).box(.1,.1,.1,'#b468ff','keep',0,.35,d/2,.02,Math.PI/4);lid=B.done()}
 return{body,lid,h,d}}
// botin suelto: caja de suministros (grande) o lata de municion (pequena)
export function lootModel(big){const B=builder();
 if(big){B.planks(1.12,.62,.74,'#6d7a3c',.06,4,'paint');for(const y of[.14,.62])B.box(1.19,.09,.81,'#2e3220','paint',0,y,0,.022);
  for(const x of[-.36,.36]){B.box(.11,.66,.79,'#c8a24a','paint',x,.39,0,.016).rivets([x],[.28,.5],.405,'#6b6248')}
  for(let i=0;i<3;i++)B.box(1.14,.07,.235,'#77853f','paint',0,.71,-.25+i*.25,.016);
  for(const s of[-1,1]){B.box(.04,.05,.3,'#c9b98d','cloth',s*.61,.45,0);for(const z of[-.3,.3])B.box(.1,.66,.1,'#2e3220','metal',s*.54,.39,z,.025);B.box(.14,.08,.84,'#3c2c1c','wood',s*.42,.035,0)}}
 else{B.box(.42,.26,.28,'#6b6a34','paint',0,.15,0,.028).box(.45,.05,.31,'#55562a','paint',0,.295,0,.014).box(.2,.025,.04,'#2b2a20','rubber',0,.355,0);for(const x of[-.09,.09])B.box(.02,.05,.025,'#2b2a20','metal',x,.33,0);
  B.box(.3,.07,.008,'#d9a52e','paint',0,.15,.144);for(let i=0;i<4;i++){B.cyl(.022,.13,'#c9a24a','keep',.28+i*.012,.025,-.1+i*.065,'x',6)}}
 return B.done()}
