// objetos que se rompen: barriles explosivos, fugas de combustible, coches que arden y estallan, cajas y barreras
import * as THREE from 'three';
const KIND={barrel:{hp:34,snd:'BRK_barrel',imp:'IMP_metal',boom:1},crate:{hp:30,snd:'BRK_crate',imp:'IMP_wood',deb:'#a57c4c',loot:.4},woodfence:{hp:26,snd:'BRK_fence',imp:'IMP_wood',deb:'#8a6a45'},fence:{hp:60,snd:'BRK_barrier',imp:'IMP_metal',deb:'#8e918a'},
 sandbags:{hp:130,snd:'BRK_sandbag',imp:'IMP_sand',deb:'#b09c6e'},cart:{hp:45,snd:'BRK_crate',imp:'IMP_wood',deb:'#8a6a45',loot:.5},wreck:{hp:150,snd:'BRK_barrier',imp:'IMP_metal',car:1}};
export function createHazards(A){const{S,props}=A;
 const NP=120,deb=new THREE.InstancedMesh(new THREE.BoxGeometry(.42,.09,.16),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.85}),NP);deb.frustumCulled=false;deb.count=0;for(let i=0;i<NP;i++)deb.setColorAt(i,new THREE.Color(1,1,1));S.add(deb);const bits=[];
 const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),Sc=new THREE.Vector3(),col=new THREE.Color();
 let busy=new Set(),queue=[],leaks=[];
 function debris(x,z,color,n,power=1){for(let i=0;i<n;i++){if(bits.length>=NP)bits.shift();const a=Math.random()*6.283,k=(1+Math.random()*4)*power;bits.push({p:new THREE.Vector3(x+Math.cos(a)*.4,.3+Math.random()*1,z+Math.sin(a)*.4),v:new THREE.Vector3(Math.cos(a)*k,2+Math.random()*4*power,Math.sin(a)*k),e:new THREE.Euler(Math.random()*6,Math.random()*6,Math.random()*6),s:.5+Math.random()*.9,t:0,c:color,rest:false})}}
 const home=it=>{const f=props.refuge;return f&&Math.hypot(it.x-f.x,it.z-f.z)<24};
 const kind=it=>it&&!it.gone&&!it.keep&&!home(it)&&KIND[it.type];
 function state(it){if(it.hp===undefined){it.hp=KIND[it.type].hp;it.stage=0}return it}
 // daño a un objeto; devuelve true si se ha podido romper
 function damage(it,d,px,pz,blast){const k=kind(it);if(!k)return false;state(it);if(it.hp<=0)return false;it.hp-=d;if(px!==undefined&&!blast)A.sfx(k.imp,{x:px,z:pz,vol:.75,gap:70});
  if(k.deb&&Math.random()<.5)debris(px??it.x,pz??it.z,k.deb,2,.5);if(k.car||k.boom){A.mark(it.x,it.z);busy.add(it)}
  if(k.boom){if(!it.leak&&!blast&&Math.random()<.65){it.leak={x:px??it.x,z:pz??it.z,t:0};leaks.push(it)}if(it.hp<=0){it.hp=0;queue.push({it,t:blast?.18+Math.random()*.25:0});return true}return true}
  if(k.car){const f=it.hp/k.hp;if(f<.66&&it.stage<1){it.stage=1;busy.add(it)}if(f<.33&&it.stage<2){it.stage=2;it.fuse=2.8+Math.random()*2.6;A.items.flame(it.x,it.z,1.3,it.fuse+7);A.say('¡El coche está ardiendo!')}if(it.hp<=0){it.hp=0;queue.push({it,t:.12})}return true}
  if(it.hp<=0)destroy(it);return true}
 function destroy(it){const k=KIND[it.type],x=it.x,z=it.z;props.remove(it);busy.delete(it);const i=leaks.indexOf(it);if(i>=0)leaks.splice(i,1);
  if(k.boom){debris(x,z,'#8c3a2a',9,1.5);A.explode(x,z,5.6,200,'EXP_barrel');A.items.flame(x,z,1.9,8)}
  else if(k.car){debris(x,z,'#5a5148',22,1.7);const h=props.fx('husk',x,z,it.a,it.s);h.keep=true;A.explode(x,z,7,240,'EXP_barrel');A.items.flame(x,z,2.4,11)}
  else{A.sfx(k.snd,{x,z});debris(x,z,k.deb,14,1);for(let i=0;i<4;i++)A.emit(x+(Math.random()-.5),z+(Math.random()-.5),false,.6);if(k.loot&&Math.random()<k.loot)A.loot(x,z)}}
 // explosiones cercanas: reaccion en cadena
 function blast(x,z,r,dmg){for(const it of props.near(x,z,r+1.5)){const k=kind(it);if(!k)continue;const d=Math.hypot(it.x-x,it.z-z);damage(it,dmg*.55*Math.max(.25,1-d/(r+2)),undefined,undefined,true)}}
 function tick(dt){for(let i=queue.length-1;i>=0;i--){const q=queue[i];if((q.t-=dt)<=0){queue.splice(i,1);if(!q.it.gone)destroy(q.it)}}
  for(const it of busy){if(it.gone){busy.delete(it);continue}if(it.stage>=1&&Math.random()<dt*(it.stage>1?9:4))A.items.puff(it.x+(Math.random()-.5),1.7,it.z+(Math.random()-.5),it.stage>1);if(it.fuse!==undefined&&it.hp>0&&(it.fuse-=dt)<=0){it.hp=0;it.fuse=undefined;queue.push({it,t:0})}}
  for(let i=leaks.length-1;i>=0;i--){const it=leaks[i],L=it.leak;if(it.gone){leaks.splice(i,1);continue}L.t+=dt;if(L.t<9){A.loop('leak'+i,'LEAK_fuel',L.x,L.z,1);if(Math.random()<dt*12)A.emit(L.x,L.z,true,.25)}if(L.t>2.5&&!L.lit&&A.items.flames.some(f=>Math.hypot(f.x-it.x,f.z-it.z)<f.r+2.5)){L.lit=true;queue.push({it,t:.5})}
   if(L.t>13){L.lit=true;it.hp=0;leaks.splice(i,1);A.items.flame(it.x,it.z,1.1,3);queue.push({it,t:1.4})}}
  let n=0;for(let i=bits.length-1;i>=0;i--){const b=bits[i];b.t+=dt;if(b.t>11){bits.splice(i,1);continue}if(!b.rest){b.v.y-=15*dt;b.p.addScaledVector(b.v,dt);b.e.x+=dt*7;b.e.z+=dt*5;if(b.p.y<.06){b.p.y=.06;b.v.y*=-.25;b.v.x*=.5;b.v.z*=.5;if(Math.abs(b.v.y)<.6){b.rest=true;b.e.x=0;b.e.z=0}}}}
  for(const b of bits){M4.compose(b.p,Q.setFromEuler(b.e),Sc.setScalar(b.s*Math.min(1,(11-b.t)/2)));deb.setMatrixAt(n,M4);deb.setColorAt(n,col.set(b.c));n++}deb.count=n;deb.instanceMatrix.needsUpdate=true;if(deb.instanceColor)deb.instanceColor.needsUpdate=true}
 function reset(){busy=new Set();queue=[];leaks=[];bits.length=0;deb.count=0}
 return{damage,blast,tick,reset,debris,kind}}
