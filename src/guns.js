// modelos de las armas (el fusil es el del propio soldado). Coordenadas del arma: x hacia la boca, y arriba
import * as THREE from 'three';
import {RoundedBoxGeometry as RB} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {surface} from './surf.js';
export function createGuns(envMap){
 const M=(c,r,m)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,envMap,envMapIntensity:.55});
 const MAT={g:M('#26262b',.4,.68),k:M('#161515',.6,.2),w:M('#6b4326',.55,.05),s:M('#8d8f94',.3,.85),o:M('#565a3c',.65,.15),b:M('#b9923f',.35,.8),r:M('#8c2b1f',.55,.15)};
 for(const[k_,v_]of[['g','metal'],['k','rubber'],['w','wood'],['s','metal'],['o','paint'],['b','metal'],['r','paint']])surface(MAT[k_],v_,{rim:.14,scale:1.25});
 const cache={};
 function build(sid){const L={},ML={};let T=L;
  const put=(geo,m,x,y,z=0,rz=0,ry=0)=>{geo=geo.index?geo.toNonIndexed():geo;geo.deleteAttribute('uv');const o=new THREE.Object3D();o.position.set(x,y,z);o.rotation.set(0,ry,rz);o.updateMatrix();geo.applyMatrix4(o.matrix);(T[m]||(T[m]=[])).push(geo)};
  const bx=(x,y,w,h,d,m='g',rz=0,z=0)=>put(new RB(w,h,d,2,Math.min(.016,w/2.2,h/2.2,d/2.2)),m,x,y,z,rz);
  const cy=(x,y,r,len,m='g',z=0,r2=r)=>put(new THREE.CylinderGeometry(r2,r,len,14),m,x,y,z,-Math.PI/2);
  const guard=(x,y=-.07)=>{put(new THREE.TorusGeometry(.045,.009,6,16),'k',x,y,0)};
  const mag=fn=>{T=ML;fn();T=L};
  let muzzle=1.47,foreA=-.42,foreC=0,eject=[.6,.07];
  if(sid==='P1'){bx(.66,.045,.36,.085,.075,'g');bx(.66,-.012,.33,.05,.065,'k');bx(.53,-.12,.1,.2,.07,'k',-.28);guard(.63);bx(.5,.1,.035,.03,.05,'k');bx(.82,.1,.025,.025,.02,'k');for(let i=0;i<4;i++)bx(.52+i*.025,.045,.008,.07,.079,'k',.25);cy(.85,.045,.022,.04,'s');bx(.74,-.045,.14,.02,.05,'g');
   mag(()=>bx(.505,-.215,.1,.045,.078,'s',-.28));muzzle=.87;foreA=foreC=-.55;eject=[.66,.09]}
  else if(sid==='P2'){bx(.6,.03,.17,.12,.06,'s');cy(.64,.03,.062,.14,'s');for(let i=0;i<6;i++){const a=i/6*6.283;cy(.64,.03+Math.sin(a)*.047,.012,.146,'k',Math.cos(a)*.047)}cy(.88,.055,.027,.38,'s');bx(.88,.018,.36,.028,.034,'s');bx(.88,.095,.36,.014,.022,'k');bx(1.05,.115,.03,.04,.012,'r');bx(.5,-.115,.1,.22,.07,'w',-.42);bx(.485,.07,.04,.075,.025,'g',.5);guard(.62,-.065);muzzle=1.09;foreA=foreC=-.55}
  else if(sid==='S1'||sid==='S2'){const f=sid==='S2';bx(.72,.025,.52,.13,.095,'g');bx(.7,.103,.44,.025,.06,'k');for(let i=0;i<9;i++)bx(.52+i*.047,.122,.02,.018,.06,'g');bx(.54,-.12,.085,.19,.075,'k',-.3);guard(.64,-.06);
   bx(.28,.03,.34,.035,.045,'k');bx(.12,-.025,.05,.2,.07,'k');bx(.28,-.055,.34,.025,.035,'k',.2);cy(1.07,.025,f?.05:.036,.2,f?'g':'s');cy(1.2,.025,f?.062:.044,f?.14:.07,'k');bx(1.0,-.055,.18,.055,.085,'k');bx(.95,.13,.03,.07,.03,'g');bx(.55,.13,.04,.06,.05,'g');
   if(f){bx(1.02,-.13,.06,.15,.065,'k',.08)}mag(()=>{bx(.79,-.19,f?.1:.075,f?.24:.32,.055,'g',f?-.04:.06);bx(.79+(f?.005:-.01),f?-.315:-.355,f?.11:.085,.03,.065,'k')});muzzle=f?1.28:1.24;foreA=-.3;foreC=-.08}
  else if(sid==='F2'){bx(.55,.01,.5,.13,.09,'o');bx(.17,-.015,.36,.14,.075,'o',.05);bx(-.02,-.025,.05,.2,.095,'k');bx(.2,.07,.22,.05,.07,'k');bx(.5,-.125,.085,.19,.07,'o',-.35,0);guard(.6,-.07);bx(1.0,-.005,.44,.085,.085,'o');cy(1.43,.035,.028,.62,'g');cy(1.76,.035,.043,.13,'k');
   cy(.68,.18,.045,.42,'k');cy(.93,.18,.064,.12,'k');cy(.45,.18,.056,.09,'k');put(new THREE.CircleGeometry(.05,16),'s',.992,.18,0,0,Math.PI/2);bx(.57,.11,.045,.09,.05,'g');bx(.82,.11,.045,.09,.05,'g');cy(.68,.245,.022,.05,'g');bx(.5,.05,.03,.03,.17,'s');
   for(const s of[-1,1])bx(1.17,-.14,.03,.2,.022,'g',s*.1,s*.06);mag(()=>{bx(.74,-.13,.12,.13,.065,'g');bx(.74,-.2,.13,.025,.075,'k')});muzzle=1.82;foreA=-.28;foreC=0}
  else if(sid==='E1'||sid==='E2'){const e=sid==='E1';bx(.62,.02,.34,.13,.085,'g');bx(.28,-.025,.38,.11,.07,e?'w':'k',.13);bx(.07,-.06,.05,.16,.085,'k',.13);bx(.49,-.1,.085,.15,.066,e?'w':'k',-.4);guard(.6,-.065);cy(1.1,.055,.034,.66,'g');cy(1.04,-.02,.03,.54,'g');cy(1.44,.055,.04,.04,'s');bx(1.41,.1,.016,.026,.014,'b');
   if(e){bx(1.07,-.022,.27,.095,.1,'w');for(let i=0;i<6;i++)bx(.97+i*.04,-.022,.012,.099,.105,'k')}else{bx(.98,-.015,.36,.095,.095,'k');bx(.62,.108,.3,.022,.05,'k');for(let i=0;i<5;i++){cy(.52+i*.047,.03,.019,.04,'r',.056);cy(.52+i*.047,.075,.019,.01,'b',.056)}}
   muzzle=1.47;foreA=-.2;foreC=-.03;eject=[.66,.06]}
  else if(sid==='H1'){bx(.66,.02,.6,.17,.12,'g');bx(.65,.125,.4,.04,.09,'k');for(let i=0;i<7;i++)bx(.5+i*.05,.155,.022,.022,.07,'g');bx(.2,0,.34,.08,.06,'k');bx(.03,-.03,.06,.2,.1,'k');bx(.2,-.075,.34,.035,.05,'g',.18);bx(.5,-.13,.09,.19,.08,'k',-.3);guard(.61,-.085);bx(1.12,-.01,.34,.1,.11,'o');cy(1.42,.045,.033,.34,'g');cy(1.65,.045,.047,.13,'k');cy(1.2,.075,.018,.42,'s');
   put(new THREE.TorusGeometry(.085,.013,6,16,Math.PI),'k',.92,.12,0,0);for(const s of[-1,1])bx(1.4,-.11,.028,.24,.024,'g',.5,s*.07);mag(()=>{bx(.8,-.17,.24,.2,.17,'o');bx(.8,-.06,.25,.03,.18,'k');for(let i=0;i<5;i++)cy(.73+i*.03,-.04,.012,.025,'b',.05)});muzzle=1.72;foreA=-.1;foreC=0}
  else if(sid==='H2'){cy(.98,.045,.083,.52,'o');cy(1.25,.045,.095,.05,'g');put(new THREE.CircleGeometry(.065,16),'k',1.277,.045,0,0,Math.PI/2);cy(.68,.02,.135,.22,'g');for(let i=0;i<6;i++){const a=i/6*6.283;cy(.68,.02+Math.sin(a)*.105,.036,.23,'k',Math.cos(a)*.105)}bx(.5,.02,.15,.12,.09,'g');bx(.27,.015,.34,.045,.055,'k');bx(.09,-.03,.05,.18,.09,'k');bx(.27,-.065,.36,.03,.04,'g',.2);bx(.46,-.13,.085,.18,.072,'k',-.3);guard(.57,-.08);bx(1.0,-.1,.075,.17,.07,'k',-.1);bx(.8,.17,.18,.045,.06,'g');bx(.9,.215,.02,.07,.05,'k');muzzle=1.3;foreA=-.12;foreC=-.1}
  else return null;
  const mk=l=>{const g=new THREE.Group();for(const m in l){const o=new THREE.Mesh(mergeGeometries(l[m]),MAT[m]);o.userData.lit=1;g.add(o)}return g};
  return{g:mk(L),mag:mk(ML),muzzle,foreA,foreC,eject}}
 return sid=>sid in cache?cache[sid]:(cache[sid]=build(sid))}
