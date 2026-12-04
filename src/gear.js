// equipo visible: casco, chaleco y mochila por niveles sobre los huesos del soldado
import * as THREE from 'three';
import {surface} from './surf.js';
import {RoundedBoxGeometry as RB} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export function createGear(envMap){
 const M=(c,r,m)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,envMap,envMapIntensity:.5});
 const olive=M('#4f5638',.62,.2),dark=M('#26271f',.75,.1),plate=M('#3b4032',.5,.35),tan=M('#7b6a48',.85,0),lens=M('#17313a',.15,.8);surface(olive,'paint',{scale:1.3});surface(dark,'rubber');surface(plate,'paint',{seed:4,scale:1.3});surface(tan,'cloth');surface(lens,'keep');
 return soldier=>{const sets={};let cur='';
  function make(kind,l){const out=[],add=(bone,geo,m,p,r=[0,0,0],s=[1,1,1])=>{const o=new THREE.Mesh(geo,m),j=soldier.joint(bone);o.position.set(p[0]-j.x,p[1]-j.y,p[2]-j.z);o.rotation.set(...r);o.scale.set(...s);o.frustumCulled=false;o.userData.lit=1;soldier.bones[bone].add(o);out.push(o)},box=(w,h,d,r=.03)=>new RB(w,h,d,2,r);
   if(kind==='h'){add('head',new THREE.SphereGeometry(.425,28,14,0,6.283,0,Math.PI*.47),l>2?plate:olive,[0,2.575,-.02],[-.16,0,0],[1.02,.94,1.06]);add('head',new THREE.TorusGeometry(.42,.024,8,36),dark,[0,2.605,-.025],[Math.PI/2-.16,0,0],[1.02,1.06,1]);
    if(l>1){add('head',box(.5,.1,.07),dark,[0,2.75,.36],[-.55,0,0]);for(const s of[-1,1])add('head',box(.17,.075,.04,.018),lens,[s*.12,2.765,.4],[-.55,0,0])}
    if(l>2){for(const s of[-1,1])add('head',box(.09,.24,.24),plate,[s*.4,2.49,-.02]);add('head',box(.14,.1,.09),dark,[0,2.93,.2],[-.45,0,0])}}
   else if(kind==='v'){add('chest',box(.46,.4,.07),plate,[0,1.7,.385],[-.04,0,0]);for(let i=-1;i<=1;i++)add('chest',box(.12,.13,.07),olive,[i*.14,1.56,.43]);
    if(l>1)for(const s of[-1,1]){add('chest',new THREE.SphereGeometry(.17,16,9,0,6.283,0,1.6),plate,[s*.37,2.0,-.01],[0,0,-s*.62],[1,.8,1.15]);add('chest',box(.07,.3,.34),plate,[s*.325,1.62,0])}
    if(l>2){add('chest',new THREE.TorusGeometry(.2,.055,9,30,Math.PI*1.5),plate,[0,2.14,-.02],[Math.PI/2,0,Math.PI*.75]);add('chest',box(.5,.48,.08),plate,[0,1.72,-.3]);add('hips',box(.24,.26,.07),plate,[0,1.12,.27],[.1,0,0])}}
   else{const k=.82+l*.14;add('chest',box(.44*k,.5*k,.24*k,.08),tan,[0,1.69,-.36-.12*k]);add('chest',box(.3*k,.2*k,.1,.04),olive,[0,1.58,-.37-.25*k]);add('chest',new THREE.CylinderGeometry(.095,.095,.5*k,14),dark,[0,1.69+.32*k,-.38-.1*k],[0,0,Math.PI/2]);
    if(l>1)for(const s of[-1,1])add('chest',box(.11,.28,.17,.04),olive,[s*(.25*k+.02),1.62,-.37-.11*k]);if(l>2)add('chest',new THREE.CylinderGeometry(.012,.012,.6,6),dark,[.2,2.28,-.5],[-.12,0,-.1])}
   return out}
  return(h,v,p)=>{const key=h+','+v+','+p;if(key===cur)return;cur=key;for(const k in sets)for(const o of sets[k])o.visible=false;for(const[kind,l]of[['h',h],['v',v],['p',p]]){if(!l)continue;const id=kind+Math.min(3,l);(sets[id]||(sets[id]=make(kind,Math.min(3,l)))).forEach(o=>o.visible=true)}}}}
