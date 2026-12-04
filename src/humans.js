// personas: compañeros, saqueadores, supervivientes y comerciante
import * as THREE from 'three';
import {createSoldier} from './soldier.js';
import {G,land,inland,region} from './geo.js';

export const ROLES={medico:'Médico',mecanico:'Mecánico',tirador:'Francotirador',explorador:'Explorador',constructor:'Constructor',cocinero:'Cocinero'};
export const ROLE_TXT={medico:'te cura cuando estás herido',mecanico:'repara la camioneta cuando está parada',tirador:'dispara más lejos y hace más daño',explorador:'marca cofres y peligros en el mapa',constructor:'las obras cuestan un 30 % menos',cocinero:'el hambre baja la mitad'};
const NAMES=['Marta','Iker','Nayra','Yeray','Lola','Aday','Carmen','Rubén','Idaira','Samu','Noa','Aitor','Vera','Hugo','Dácil','Leo','Irene','Bruno','Aroa','Teo'];
const LOOKS=[
 {shirt:'#4a5d73',pants:'#3f4754',vest:'#2f3c4c',cap:'#33475e',skin:'#d99a6c'},
 {shirt:'#6d7550',pants:'#5a5b40',vest:'#47502f',cap:'#5c6b38',skin:'#b07650'},
 {shirt:'#8a6a4a',pants:'#4b4038',vest:'#6b4f34',cap:'#a8823f',skin:'#e6ad82'},
 {shirt:'#5b1f1c',pants:'#2e2a28',vest:'#231d1c',cap:'#8c231b',skin:'#c98d64',mask:'#5b1512'},
 {shirt:'#6a2a1e',pants:'#3a332c',vest:'#2b2320',cap:'#1d1a19',skin:'#a86f4c',mask:'#2b1010'},
 {shirt:'#4a1d20',pants:'#33302e',vest:'#2a2224',cap:'#a33022',skin:'#dca27a',mask:'#701c14'},
 {shirt:'#c8a45a',pants:'#5d4a38',vest:'#7a3f66',cap:'#7d3f6a',skin:'#c68a60',mask:'#a98a4a'},
 {shirt:'#d9d4c4',pants:'#43607a',vest:'#b86a30',cap:'#c9762f',skin:'#e0a67c',mask:'#8c8578'},
 {shirt:'#a6bfc4',pants:'#4f4a44',vest:'#3f7a74',cap:'#e0d6bc',skin:'#9c6644',mask:'#4c6d6a'}];

export function createHumans(A){const{S,sroot,shm,envT}=A;
 const pool=[...LOOKS,LOOKS[7],LOOKS[2]].map((c,i)=>{const s=createSoldier(envT,{q:.42,flat:true,c});const g=new THREE.Group();g.add(s.root);g.visible=false;g.scale.setScalar(.85);s.root.traverse(o=>{if(o.isMesh){o.material.color.setScalar(1.55);o.frustumCulled=false}});S.add(g);
  const sh=s.makeShadow(shm);sh.renderOrder=3;sh.visible=false;sroot.add(sh);return{i,s,g,sh,h:null}});
 const tag=Array.from({length:9},()=>{const d=document.createElement('div');d.style.cssText='position:fixed;transform:translate(-50%,-100%);font:700 11px system-ui;color:#fff;text-shadow:0 1px 3px #000,0 0 6px #000;pointer-events:none;text-align:center;display:none;white-space:nowrap';document.body.appendChild(d);return d});
 const list=[];const v=new THREE.Vector3(),mp=new THREE.Vector3(),md=new THREE.Vector3();
 const randName=()=>{const used=new Set([...list.map(h=>h.name),...(A.game?.S.roster.map(r=>r.name)||[])]),free=NAMES.filter(n=>!used.has(n)),l=free.length?free:NAMES;return l[Math.random()*l.length|0]};
 const slots={comp:[0,1,2],raider:[3,4,5],trader:[6],survivor:[7,8,1,2],resident:[8,7,0,1,2],lookout:[9,10]};
 function spawn(role,x,z,extra={}){const used=new Set(list.map(h=>h.u.i));let want=extra.look;if(want===undefined||used.has(want))want=slots[role].find(i=>!used.has(i));if(want===undefined)want=[...pool.keys()].find(i=>!used.has(i));if(want===undefined)return null;
  const u=pool[want],h={u,role,x,z,a:Math.random()*6.28,vx:0,vz:0,hp:100,max:100,cd:1,state:'idle',t:0,hx:x,hz:z,name:randName(),dead:null,burst:0,ammo:24,rel:null,strafe:Math.random()<.5?1:-1,age:0,sayT:0,barkCd:1+Math.random()*2,...extra};if(role==='survivor'){h.sit||(h.sit='hidden');if(h.sit==='camp'){h.camp=A.props.fx('fire',x+1.9,z,0,.85);h.hx=x+1.9;h.hz=z}}u.h=h;list.push(h);u.g.visible=u.sh.visible=true;u.g.rotation.set(0,0,0);u.g.position.set(x,0,z);u.s.update(.01,0,0,{snap:true});return h}
 function remove(h){const i=list.indexOf(h);if(i>=0)list.splice(i,1);if(h.camp){A.props.remove(h.camp);h.camp=null}h.u.g.visible=h.u.sh.visible=false;h.u.h=null}
 function clear(keep){for(const h of[...list])if(!keep||!keep(h))remove(h)}
 const team=()=>list.filter(h=>h.role==='comp'&&h.dead===null);
 // moverse esquivando decorado
 function move(h,tx,tz,speed,dt,stop=.4){if(A.refuge){const[rx,rz]=A.refuge.route(h.x,h.z,tx,tz);if(rx!==tx||rz!==tz){tx=rx;tz=rz;stop=.2}}const dx=tx-h.x,dz=tz-h.z,d=Math.hypot(dx,dz);let wx=0,wz=0;if(d>stop){const k=Math.min(speed,(d-stop)*3+1);wx=dx/d*k;wz=dz/d*k;const ahead=A.props.resolve(h.x+dx/d*1.4,h.z+dz/d*1.4,.5);if(ahead){wx+=-dz/d*k*.9*h.strafe+ahead.nx*k*.5;wz+=dx/d*k*.9*h.strafe+ahead.nz*k*.5}}
  const s=1-Math.exp(-7*dt);h.vx+=(wx-h.vx)*s;h.vz+=(wz-h.vz)*s;let nx=h.x+h.vx*dt,nz=h.z+h.vz*dt;const o=A.props.resolve(nx,nz,.42);if(o){nx=o.x;nz=o.z}const c=A.CP.circle(nx,nz,.42);if(c){nx=c.x;nz=c.z}const q=inland(nx,nz,-1.5);if(q){nx=q[0];nz=q[1]}
  const m=Math.hypot(nx-h.x,nz-h.z)/Math.max(dt,.001);h.x=nx;h.z=nz;return m}
 const face=(h,x,z,dt,k=12)=>{const a=Math.atan2(-(z-h.z),x-h.x);h.a+=A.wrap(a-h.a)*Math.min(1,dt*k)};
 const sees=(x,z,tx,tz)=>{const dx=tx-x,dz=tz-z,d=Math.hypot(dx,dz)||1;return!A.items.blocks(x,z,tx,tz)&&A.props.ray(x,z,dx/d,dz/d,d-.5)===null};
 function nearestZombie(h,r){let b=null,bd=r;for(const u of A.HORDE)if(A.isAlive(u)&&u.Z.y>-.8&&u.Z.rise===null){const d=Math.hypot(u.Z.x-h.x,u.Z.z-h.z);if(d<bd&&sees(h.x,h.z,u.Z.x,u.Z.z)){bd=d;b=u}}return b}
 function nearestEnemy(h,r){let z=nearestZombie(h,r),bd=z?Math.hypot(z.Z.x-h.x,z.Z.z-h.z):r,t=z?{x:z.Z.x,z:z.Z.z,zu:z,d:bd}:null;for(const o of list)if(o.role==='raider'&&o.dead===null&&o.state==='fight'){const d=Math.hypot(o.x-h.x,o.z-h.z);if(d<bd&&sees(h.x,h.z,o.x,o.z)){bd=d;t={x:o.x,z:o.z,h:o,d}}}return t}
 function fireAt(h,t){if(h.rel!==null||h.ammo<=0)return false;h.ammo--;h.u.s.muzzle(mp,md);const dx=t.x-mp.x,dz=t.z-mp.z,d=Math.hypot(dx,dz)||1;md.set(dx/d,-.03,dz/d);A.tracer(mp,md,d);A.play('F1_shot_0'+(1+(Math.random()*3|0)),Math.max(.08,.4-d*.008),0,.12);return true}
 function hurt(h,dmg){if(h.dead!==null||h.state==='down'||h.role==='lookout')return;h.hp-=dmg;h.hurtT=1.2;A.mist(v.set(h.x,1.4,h.z),1,.7,.2);
  if(h.role==='comp'){if(h.hp<=0){h.hp=0;h.state='down';h.t=45;A.say(h.name+' ha caído: mantén □ a su lado para reanimarle')}}
  else if(h.role==='raider'){if(h.state!=='fight'&&h.state!=='surrender')h.state='fight';if(h.hp<=0){die(h)}else if(h.hp<h.max*.34&&h.state==='fight'&&!h.leader&&!h.gave){h.gave=true;if(Math.random()<.75){h.state='surrender';h.t=40;A.say(h.name+' se rinde')}}else if(h.state==='surrender'){h.state='idle';die(h)}}
  else if(h.role==='resident'){h.hp=Math.max(25,h.hp)}else if(h.role==='survivor'&&h.story){h.hp=Math.max(h.hp,60)}else{if(h.hp<=0)die(h)}}
 function die(h){if(h.dead!==null)return;h.dead=0;h.fall=Math.random()<.5?1:-1;for(let i=0;i<3;i++)A.splat(h.x+(Math.random()-.5),h.z+(Math.random()-.5),.35);A.game.humanDied(h)}
 // linea de tiro del jugador contra personas
 function probe(ox,oz,dx,dz,range){let best=null,bt=range;for(const h of list){if(h.dead!==null||h.role!=='raider')continue;const rx=h.x-ox,rz=h.z-oz,al=rx*dx+rz*dz,pe=Math.abs(rx*dz-rz*dx);if(al>.3&&al<bt&&pe<.55){bt=al;best=h}}return best?{t:bt,h:best}:null}
 function boarding(inCar){const t=team();if(inCar){let k=0;for(const h of t)if(h.state!=='down'&&h.order!=='stay'&&Math.hypot(h.x-A.st.x,h.z-A.st.z)<20&&k<3){h.car=k++;h.u.s.hideLegs(true);h.u.sh.visible=false}}
  else for(const h of t)if(h.car!==undefined){const k=h.car;h.car=undefined;h.u.s.hideLegs(false);h.u.sh.visible=true;const c=Math.cos(A.st.a),n=Math.sin(A.st.a),u=-3.8+k*.2,w=(k-1)*1.5;h.x=A.st.x+u*c+w*n;h.z=A.st.z-u*n+w*c;h.vx=h.vz=0}}
 const SEAT=[[-1.75,-.45],[-1.75,.5],[-2.2,0]];
 function compTick(h,i,dt){const W=A.W,st=A.st,g=A.game,tirador=h.skill==='tirador';
  if(h.state==='down'){h.t-=dt;if(h.t<=0){die(h)}return{crouch:true,speed:0,drop:true}}
  if(h.car!==undefined){const[u,w]=SEAT[h.car],c=Math.cos(st.a),n=Math.sin(st.a);h.x=st.x+u*c+w*n;h.z=st.z-u*n+w*c;const t=nearestEnemy(h,tirador?26:19);let aim=false,shot=false;
   if(t){aim=true;face(h,t.x,t.z,dt);h.cd-=dt;if(h.cd<=0){h.cd=tirador?1:.5;shot=fireAt(h,t);if(shot)g.npcHit(h,t,.55)}}else h.a+=A.wrap(st.a+Math.PI-h.a)*Math.min(1,dt*4);
   return{crouch:true,aim,shot,speed:0,y:.72+A.CP.S.y}}
  const px=W.on?W.x:st.x,pz=W.on?W.z:st.z,pd=Math.hypot(h.x-px,h.z-pz);if(pd>48&&h.order!=='stay'){h.x=px-Math.cos(W.a)*3+(i-1)*1.5;h.z=pz+Math.sin(W.a)*3}
  const t=nearestEnemy(h,h.order==='attack'?30:tirador?24:15);let tx=h.x,tz=h.z,spd=0;
  if(h.order==='stay'){tx=h.hx;tz=h.hz}
  else if(h.order==='attack'&&t){const k=Math.max(0,t.d-8);tx=h.x+(t.x-h.x)/(t.d||1)*k;tz=h.z+(t.z-h.z)/(t.d||1)*k}
  else if(h.order==='cover'){const a=W.a+(i-1)*2.1+Math.PI;tx=px+Math.cos(a)*2.4;tz=pz-Math.sin(a)*2.4}
  else{const a=W.a+Math.PI+(i-1)*.95;tx=px+Math.cos(a)*(W.on?3.6:6);tz=pz-Math.sin(a)*(W.on?3.6:6)}
  // retrocede si un zombi se le echa encima
  if(t&&t.zu&&t.d<2.8){tx=h.x-(t.x-h.x)*2;tz=h.z-(t.z-h.z)*2}
  spd=move(h,tx,tz,pd>12?8.5:h.order==='cover'&&W.on?6:4.6,dt,.7);let aim=false,shot=false;
  if(t&&spd<5){aim=true;face(h,t.x,t.z,dt);h.cd-=dt;if(h.cd<=0){shot=fireAt(h,t);h.cd=tirador?1.05:.42+Math.random()*.2;if(++h.burst>6){h.burst=0;h.cd=1.1}if(shot)g.npcHit(h,t,Math.min(.9,(tirador?.82:.55)+h.lvl*.04))}}
  else if(spd>.3)h.a+=A.wrap(Math.atan2(-h.vz,h.vx)-h.a)*Math.min(1,dt*10);else face(h,h.x+Math.cos(W.a)*5,h.z-Math.sin(W.a)*5,dt,3);
  // ropa de cada oficio en accion
  h.skT=(h.skT||0)-dt;if(h.skill==='medico'&&A.H.hp<65&&pd<8&&h.skT<=0&&W.on){h.skT=9;A.H.hp=Math.min(g.maxHp(),A.H.hp+16);A.say(h.name+' te ha curado')}
  if(h.skill==='mecanico'&&Math.hypot(h.x-st.x,h.z-st.z)<9&&Math.hypot(st.vx,st.vz)<1&&g.truck().hp<g.truckMax()&&h.skT<=0){h.skT=2;g.repair(4)}
  return{aim,shot,speed:spd,crouch:h.order==='cover'&&spd<.5||W.on&&A.C.crouch}}
 function raiderTick(h,dt){const[px,pz]=A.focus(),d=Math.hypot(px-h.x,pz-h.z);
  if(h.state==='surrender'){h.t-=dt;if(h.t<=0){h.state='flee'}face(h,px,pz,dt,5);return{crouch:true,speed:0}}
  if(h.state==='flee'){const spd=move(h,h.x*2-px,h.z*2-pz,6.5,dt);face(h,h.x*2-px,h.z*2-pz,dt);if(d>45)remove(h);return{speed:spd}}
  const see=d<26&&sees(h.x,h.z,px,pz),zt=nearestZombie(h,9);
  if(h.state!=='fight'&&(see&&(d<(A.W.on&&A.C.crouch?10:21))||h.hp<h.max)){h.state='fight';A.say('¡Saqueadores!')}
  if(zt){face(h,zt.Z.x,zt.Z.z,dt);h.cd-=dt;let shot=false;if(h.cd<=0){h.cd=.55;shot=fireAt(h,{x:zt.Z.x,z:zt.Z.z});if(shot)A.game.npcHit(h,{zu:zt,x:zt.Z.x,z:zt.Z.z},.4)}return{aim:true,shot,speed:move(h,h.x*2-zt.Z.x,h.z*2-zt.Z.z,3,dt)}}
  if(h.state==='fight'){if(d>52){h.state='idle';return{speed:0}}let spd=0,aim=see,shot=false;
   h.t-=dt;if(h.t<=0){h.t=1.6+Math.random()*2;h.strafe*=-1;h.crouchT=Math.random()<.45}
   if(!see||d>16)spd=move(h,px,pz,4.2,dt,10);else if(d<7)spd=move(h,h.x*2-px,h.z*2-pz,3.5,dt);else if(!h.crouchT)spd=move(h,h.x-(pz-h.z)/d*3*h.strafe,h.z+(px-h.x)/d*3*h.strafe,2,dt);else{h.vx=h.vz=0}
   if(see){face(h,px,pz,dt);h.cd-=dt;if(h.cd<=0){shot=fireAt(h,{x:px+(Math.random()-.5),z:pz+(Math.random()-.5)});h.cd=h.leader?.22:.42;if(++h.burst>3){h.burst=0;h.cd=1.5+Math.random()}
       if(shot&&!A.H.caught){const p=Math.max(.08,.5-d*.017)*(A.W.on&&A.C.crouch?(A.props.cover(px,pz,h.x,h.z)?.15:.55):1)*(A.W.on?1:.8);if(Math.random()<p){if(A.W.on)A.game.hurtPlayer(h.leader?9:6,(px-h.x)/d*.3,(pz-h.z)/d*.3);else A.game.damageTruck(3)}
        const t=team().find(c=>c.car===undefined&&Math.hypot(c.x-h.x,c.z-h.z)<d);if(t&&Math.random()<.18)hurt(t,7)}}}
   else if(spd>.3)face(h,h.x+h.vx,h.z+h.vz,dt);return{aim,shot,speed:spd,crouch:h.crouchT&&see&&d>=7&&d<=16}}
  // patrulla
  h.t-=dt;if(h.t<=0){h.t=3+Math.random()*4;const a=Math.random()*6.28;h.px=h.hx+Math.cos(a)*5;h.pz=h.hz+Math.sin(a)*5}const spd=h.px!==undefined?move(h,h.px,h.pz,1.6,dt):0;if(spd>.3)face(h,h.x+h.vx,h.z+h.vz,dt,6);return{speed:spd}}
 // ---------- civiles: cada uno vive una situacion y reacciona a ti ----------
 const BARK={fight:['¡Aquí! ¡Échame una mano!','¡Vienen más!','¡Me quedan pocas balas!','¡Atrás, bicho!'],wounded:['No puedo andar…','¿Hay alguien? Por favor…','Estoy sangrando…'],hidden:['Chsss… no hagas ruido.','Están ahí fuera…'],flee:['¡Los tengo detrás!','¡Dispara, dispara!','¡No te pares!'],camp:['Acércate, hay fuego.','Llevo dos días sin ver a nadie.'],safe:['Espera, no dispares.','Gracias… de verdad.','¿Tienes un sitio seguro?','No me dejes aquí.'],leave:['Nos veremos.'],idle:['¿Todo bien por ahí fuera?','Esta noche huele a lluvia.','Alguien tiene que vigilar.','El fuego, que no se apague.'],watch:['Todo despejado.','Ojo a las dunas.'],trader:['Mercancía fresca, casi.','Hoy hay buen precio.','No fío. A nadie.']};
 function bark(h,t,d=2.6){h.say=t;h.sayT=d;h.barkCd=d+4+Math.random()*5}
 const chatter=(h,k,dist,dt)=>{if((h.barkCd-=dt)<=0&&dist<30){const l=BARK[k];bark(h,l[Math.random()*l.length|0])}};
 const toward=(h,x,z,spd,dt,stop)=>{const m=move(h,x,z,spd,dt,stop);if(m>.3)face(h,h.x+h.vx,h.z+h.vz,dt,8);return m};
 function threat(h,r){let b=null,bd=r;for(const u of A.HORDE)if(A.isAlive(u)&&u.Z.y>-.8){const d=Math.hypot(u.Z.x-h.x,u.Z.z-h.z);if(d<bd){bd=d;b=u}}return b?{u:b,x:b.Z.x,z:b.Z.z,d:bd}:null}
 function shoot(h,zt,dt,cd,p){face(h,zt.x,zt.z,dt);h.cd-=dt;if(h.cd>0||!sees(h.x,h.z,zt.x,zt.z))return false;h.cd=cd*(.8+Math.random()*.5);if(++h.burst>5){h.burst=0;h.cd=1.2}const s=fireAt(h,zt);if(s)A.game.npcHit(h,{zu:zt.u,x:zt.x,z:zt.z},p);return s}
 function survivorTick(h,dt){const[px,pz]=A.focus(),d=Math.hypot(px-h.x,pz-h.z);h.age+=dt;const zt=threat(h,h.sit==='fight'?19:13);h.danger=!!zt;
  if(h.sit==='wounded'){chatter(h,'wounded',d,dt);h.hp-=dt*(h.story?0:.45);if(h.hp<=0){die(h);return{speed:0}}
   const tx=d<20?px:h.hx,tz=d<20?pz:h.hz,spd=d>2.6?toward(h,tx,tz,.55+.35*Math.max(0,Math.sin(h.age*2.4)),dt,2.2):0;if(spd>.2&&(h.drip=(h.drip||0)-dt)<=0){h.drip=1.1;A.splat(h.x,h.z,.22)}return{speed:spd*2,prone:true}}
  if(h.sit==='fight'){chatter(h,'fight',d,dt);if(!zt){if((h.calm=(h.calm||0)+dt)>2.5&&d<34){h.sit='safe';h.wait=0;bark(h,'Despejado… gracias.')}face(h,px,pz,dt,3);return{aim:h.calm<1.5,speed:0,crouch:true}}h.calm=0;
   let spd=0;if(zt.d<4){spd=move(h,h.x*2-zt.x,h.z*2-zt.z,3.4,dt)}else if(Math.hypot(h.x-h.hx,h.z-h.hz)>7){spd=move(h,h.hx,h.hz,2.4,dt)}else{if((h.t-=dt)<=0){h.t=1.5+Math.random()*2.5;h.strafe*=-1;h.low=Math.random()<.5}if(!h.low)spd=move(h,h.x-(zt.z-h.z)/zt.d*2.5*h.strafe,h.z+(zt.x-h.x)/zt.d*2.5*h.strafe,1.6,dt);else{h.vx=h.vz=0}}
   const shot=shoot(h,zt,dt,.65,.75);return{aim:true,shot,speed:spd,crouch:h.low&&spd<.4}}
  if(h.sit==='flee'){chatter(h,'flee',d,dt);const z=zt||threat(h,26);if(z){h.calm=0;let tx,tz;if(d<55){const ux=px-z.x,uz=pz-z.z,k=Math.hypot(ux,uz)||1;tx=px+ux/k*2.8;tz=pz+uz/k*2.8}else{tx=h.x*2-z.x;tz=h.z*2-z.z}
     const spd=toward(h,tx,tz,5.4,dt,1);if(spd<1){const shot=shoot(h,z,dt,.9,.45);return{aim:true,shot,speed:spd,crouch:true}}return{speed:spd}}
   if((h.calm=(h.calm||0)+dt)>1.5){h.sit=d<26?'safe':'hidden';h.wait=0;h.hx=h.x;h.hz=h.z}return{speed:0,crouch:true}}
  if(h.sit==='hidden'){if(zt){if(d<24)chatter(h,'hidden',d,dt);face(h,zt.x,zt.z,dt,3);if(zt.d<4.5){h.sit='flee'}return{crouch:true,speed:0}}
   if(d<15){h.sit='safe';h.wait=0;bark(h,'¿Eres de los vivos?')}
   const peek=h.age%7>5.6;if(peek)h.a+=Math.sin(h.age*3)*dt*1.8;if(d<34)chatter(h,'hidden',d,dt);return{crouch:!peek,speed:0}}
  if(h.sit==='camp'){if(zt){h.sit='fight';bark(h,'¡Han olido el humo!');return{speed:0}}
   if(d<17){h.sit='safe';h.wait=0;bark(h,'¡Eh! ¡Aquí, junto al fuego!');return{wave:true,speed:0}}
   const k=Math.floor(h.age/11),a=k*2.3,tx=h.hx+Math.cos(a)*1.9,tz=h.hz+Math.sin(a)*1.9,spd=toward(h,tx,tz,1.3,dt,.35);if(spd<.2)face(h,h.hx,h.hz,dt,5);chatter(h,'camp',d,dt);return{speed:spd,crouch:spd<.2&&h.age%11>3}}
  if(h.sit==='leave'){const f=A.props.refuge,away=Math.hypot(f.x-h.x,f.z-h.z)>8,spd=toward(h,away?f.x:h.x*2-px,away?f.z:h.z*2-pz,3.2,dt,1);if(d>28&&!A.onScreen(h.x,h.z,3)||h.age>240)remove(h);return{speed:spd,wave:d<9&&h.age%8<1.4}}
  // a salvo: viene hacia ti, saluda, espera mirando alrededor y si le ignoras se marcha
  if(zt&&zt.d<12){h.sit='fight';h.calm=0;return{speed:0,aim:true}}
  const anchor=h.camp&&Math.hypot(px-h.hx,pz-h.hz)>12;let spd=0;
  if(!anchor&&d>2.9&&d<45){spd=toward(h,px,pz,d>11?5:2.6,dt,2.7)}else{face(h,px,pz,dt,4);if(!h.story&&(h.wait=(h.wait||0)+dt)>75){h.sit='leave';h.age=0;bark(h,'Me busco la vida. Suerte.')}}
  chatter(h,'safe',d,dt);const idle=spd<.3&&h.age%9>6.5;if(idle)face(h,h.x+Math.cos(h.age*.7),h.z+Math.sin(h.age*.7),dt,2.5);
  return{speed:spd,wave:d>8&&d<30&&h.age%4<1.6,crouch:false}}
 // ---------- gente del refugio: turnos de fuego, trabajo, guardia y charla ----------
 const SPOT=[['fire',2.1,.9],['fire',-1.9,1.2],['fire',.3,-2.2],['work',4.6,5.6],['work',-9,-1.5],['watch',-14,-9],['watch',14,7],['watch',1,-10],['watch',-6,18],['rest',-4.6,3.4]];
 const LOOK_AT={fire:[0,0],work:null,watch:null,rest:[-7,3]};
 function pickSpot(h){const night=A.nightK()>.6,used=new Set(list.filter(o=>o!==h&&o.role==='resident').map(o=>o.spot));const opts=SPOT.map((s,i)=>[s,i]).filter(([s,i])=>!used.has(i)&&i!==h.spot&&(h.story==='vega'?s[0]!=='watch'||i===7:!night||s[0]!=='work'));
  const[,i]=opts[Math.random()*opts.length|0]||[0,0];h.spot=i;h.t=12+Math.random()*16}
 function residentTick(h,dt){const f=A.props.refuge,[px,pz]=A.focus(),d=Math.hypot(px-h.x,pz-h.z);h.age+=dt;
  const zt=threat(h,20);if(zt){if(zt.d<24)chatter(h,'fight',d,dt);let spd=0;if(zt.d<4)spd=move(h,h.x*2-zt.x,h.z*2-zt.z,3,dt);const shot=shoot(h,zt,dt,.7,.5);return{aim:true,shot,speed:spd,crouch:spd<.4}}
  if(h.story==='vega'&&A.game.S.ch<=2){const tx=f.x+2.2,tz=f.z+1.2,spd=toward(h,tx,tz,1.8,dt,.3),near=d<22;if(spd<.3)face(h,near?px:f.x,near?pz:f.z,dt,5);if(near&&d>6)chatter(h,'camp',d,dt);return{speed:spd,wave:A.game.S.ch===2&&d>5&&d<22&&h.age%4<1.7,crouch:spd<.3&&!near}}
  const job=A.refuge?.repairJob(h);if(job){const spd=toward(h,job.x,job.z,2.2,dt,.35);if(Math.hypot(job.x-h.x,job.z-h.z)<.9){face(h,job.fx,job.fz,dt,6);A.refuge.work(job.i,dt);return{speed:spd,crouch:h.age%1.4<.8}}return{speed:spd}}
  if(h.spot===undefined)pickSpot(h);if((h.t-=dt)<=0)pickSpot(h);
  const[kind,ox,oz]=SPOT[h.spot],tx=f.x+ox,tz=f.z+oz,spd=toward(h,tx,tz,1.9,dt,.45);if(Math.hypot(tx-h.x,tz-h.z)>1.1&&spd>.3)return{speed:spd};
  if(d<4.5){face(h,px,pz,dt,5);chatter(h,'idle',d,dt);return{speed:spd}}
  if(kind==='watch'){const base=Math.atan2(-(h.z-f.z),h.x-f.x);h.a+=A.wrap(base+Math.sin(h.age*.45)*1.1-h.a)*Math.min(1,dt*2);chatter(h,'watch',d,dt);return{speed:spd,aim:h.age%13>10}}
  if(kind==='work'){face(h,tx+Math.sign(ox)*1.6,tz,dt,4);return{speed:spd,crouch:h.age%3.2<2.1}}
  const l=LOOK_AT[kind];face(h,f.x+l[0],f.z+l[1],dt,4);chatter(h,'idle',d,dt);return{speed:spd,crouch:true}}
 let resT=0;
 function residents(dt){warn-=dt;if((resT-=dt)>0)return;resT=1;const g=A.game;if(!g.started)return;const f=A.props.refuge,[px,pz]=A.focus(),near=Math.hypot(px-f.x,pz-f.z)<85;
  if(!near){for(const h of[...list])if(h.role==='resident'||h.role==='lookout')remove(h);return}const want=g.S.roster.filter(r=>r.job==='refugio').slice(0,4);
  const tw=A.refuge?A.refuge.towers():[];for(const h of[...list])if(h.role==='lookout'&&!tw.some(t=>Math.hypot(t.x-h.hx,t.z-h.hz)<.5))remove(h);
  tw.forEach((t,i)=>{if(!list.some(h=>h.role==='lookout'&&Math.hypot(t.x-h.hx,t.z-h.hz)<.5)){const base=Math.atan2(-(t.z-f.z),t.x-f.x),h=spawn('lookout',t.x,t.z,{name:['Nora','Teo'][i],keep:true,hx:t.x,hz:t.z,base,look:9+i,skill:'tirador'});if(h)h.a=base}});
  for(const h of[...list])if(h.role==='resident'&&h.rid!==undefined&&!want.some(r=>r.id===h.rid))remove(h);
  if(!list.some(h=>h.story==='vega'))spawn('resident',f.x+2.2,f.z+1.2,{name:'Vega',story:'vega',look:8,keep:true,hx:f.x,hz:f.z});
  for(const r of want)if(!list.some(h=>h.rid===r.id)){const h=spawn('resident',f.x-3+Math.random()*6,f.z+3+Math.random()*4,{name:r.name,skill:r.skill,rid:r.id,look:r.look});if(h){h.lvl=r.lvl;h.xp=r.xp;h.loyalty=r.loyalty;h.hp=r.hp}}}
 function traderTick(h,dt){const[px,pz]=A.focus(),d=Math.hypot(px-h.x,pz-h.z);h.age+=dt;const zt=threat(h,12);if(zt){const shot=shoot(h,zt,dt,.7,.4);return{aim:true,shot,speed:0,crouch:true}}
  chatter(h,'trader',d,dt);if(d<7){face(h,px,pz,dt,5);return{speed:0,wave:h.age%7<1.2&&d>3.6}}
  const k=Math.floor(h.age/8)%3,spd=toward(h,h.hx+[0,2.4,-1.8][k],h.hz+[0,1,1.6][k],1.4,dt,.35);return{speed:spd,crouch:spd<.2&&h.age%8>3.5}}
 // vigias: desde la torre ven por encima de la muralla, apuntan con calma y avisan por radio
 let warn=0;
 function lookoutTick(h,dt){h.age+=dt;h.x=h.hx;h.z=h.hz;const lv=Math.max(1,Math.min(3,(A.game.S.base?.hq||2)-1));let b=null,bd=34;for(const u of A.HORDE)if(A.isAlive(u)&&u.Z.rise===null){const d=Math.hypot(u.Z.x-h.x,u.Z.z-h.z);if(d<bd){bd=d;b=u}}
  if(!b){const base=h.base;h.a+=A.wrap(base+Math.sin(h.age*.33+h.hx)*1.5-h.a)*Math.min(1,dt*1.6);return{y:3.14,speed:0,aim:h.age%17>13.5}}
  if(warn<=0&&bd<30){warn=100;const f=A.props.refuge,dx=b.Z.x-f.x,dz=b.Z.z-f.z;A.ui.radio('Vigía · radio',['Movimiento al '+(Math.abs(dx)>Math.abs(dz)?dx>0?'este':'oeste':dz>0?'sur':'norte')+' de la muralla.'])}
  face(h,b.Z.x,b.Z.z,dt,6);h.cd-=dt;let shot=false;if(h.cd<=0&&Math.abs(A.wrap(Math.atan2(-(b.Z.z-h.z),b.Z.x-h.x)-h.a))<.2){h.cd=1.7-lv*.25;shot=fireAt(h,{x:b.Z.x,z:b.Z.z,zu:b,d:bd});if(shot)A.game.npcHit(h,{x:b.Z.x,z:b.Z.z,zu:b,d:bd},.82-bd*.012+lv*.05)}
  return{y:3.14,speed:0,aim:true,shot,reload:h.rel}}
 function civilTick(h,dt){if(h.role==='lookout')return lookoutTick(h,dt);return h.role==='survivor'?survivorTick(h,dt):h.role==='resident'?residentTick(h,dt):traderTick(h,dt)}
 function tick(dt){const cam=A.C3;let ti=0;
  residents(dt);for(const h of[...list]){const u=h.u;h.sayT-=dt;
   if(h.dead!==null){h.dead+=dt;const k=Math.min(1,h.dead/.55),e=k*k;u.s.update(dt,0,0,{});u.g.rotation.set(0,h.a+Math.PI/2,0);u.g.rotateX(-h.fall*e*1.5);u.g.position.set(h.x,.18*e-(h.dead>20?(h.dead-20)*.15:0),h.z);u.sh.visible=h.dead<1;if(h.dead>24||h.dead>6&&!A.onScreen(h.x,h.z,3))remove(h);continue}
   h.hurtT=(h.hurtT||0)-dt;if(h.rel!==null){h.rel+=dt/1.9;if(h.rel>=1){h.rel=null;h.ammo=24}}else if(h.ammo<=0)h.rel=0;
   const o=h.role==='comp'?compTick(h,team().indexOf(h),dt):h.role==='raider'?raiderTick(h,dt):civilTick(h,dt);if(!o||!h.u.h)continue;
   if(h.role!=='comp'&&Math.hypot(h.x-A.focus()[0],h.z-A.focus()[1])>90&&!h.keep){remove(h);continue}
   // atropello por la camioneta
   if(h.car===undefined&&h.dead===null&&h.role!=='lookout'){const c=A.CP.circle(h.x,h.z,.45);if(c){const pv=A.CP.vel(h.x,h.z),s=pv[0]*c.nx+pv[1]*c.nz;if(s>5&&h.role==='raider'){A.CP.hit(c,s,.08);hurt(h,s*14)}h.x=c.x;h.z=c.z}}
   if(!h.u.h)continue;const vis=h.car!==undefined||A.onScreen(h.x,h.z,3);u.g.visible=vis;u.sh.visible=vis&&h.car===undefined;if(!vis&&h.role!=='comp')continue;
   if(h.role==='comp'){(u.gear||(u.gear=A.gearFor(u.s)))(h.lvl>=3?(h.lvl>=6?2:1):0,h.lvl>=5?(h.lvl>=8?2:1):0,h.lvl>=2?1:0)}else u.gear&&u.gear(0,0,0);
   u.g.rotation.set(0,h.a+Math.PI/2,0);u.g.position.set(h.x,(o.y??(land(h.x,h.z)<.4?-.28:0)),h.z);if(o.drop)u.g.rotateX(-.35);if(o.prone){u.g.rotateX(1.28);u.g.position.y+=.22}
   u.s.update(dt,(o.speed||0)/.85,0,{wave:o.wave,crouch:o.crouch,aim:o.aim,shot:o.shot,reload:h.rel,dir:o.speed>.3?A.wrap(Math.atan2(-h.vz,h.vx)-h.a):0})}
  // rotulos
  const g=A.game;for(const h of list){if(ti>=tag.length)break;if(h.dead!==null||!h.u.g.visible||g.paused())continue;v.set(h.x,h.u.g.position.y+2.75,h.z).project(cam);if(Math.abs(v.x)>1||Math.abs(v.y)>1)continue;const e=tag[ti++];
   const[fx_,fz_]=A.focus(),hd=Math.hypot(h.x-fx_,h.z-fz_),speak=h.sayT>0&&hd<34?`<div style="display:inline-block;background:#e9dfc6;color:#1e2a2e;text-shadow:none;padding:2px 9px 3px;margin-bottom:2px;font:600 12px 'Avenir Next Condensed','Roboto Condensed',sans-serif;clip-path:polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))">${h.say}</div><br>`:'';
   const nm=h.role==='comp'?h.name+(h.state==='down'?' · CAÍDO '+Math.ceil(h.t):''):h.role==='raider'?(h.state==='surrender'?'¡Me rindo! △':h.leader?h.name:''):h.role==='trader'?(hd<14?'Comerciante':''):hd<11?h.name+(h.sit==='wounded'?' · salud '+Math.ceil(h.hp)+' %':''):'';
   const t=speak+nm;
   const bar=h.role==='raider'&&h.hp<h.max||h.role==='comp'&&h.hp<h.max||h.role==='survivor'&&h.sit==='fight'&&h.hp<h.max;const html=t+(bar?`<div style="width:34px;height:4px;margin:2px auto 0;background:#000a;border-radius:3px"><div style="height:4px;border-radius:3px;width:${Math.max(0,h.hp/h.max*100)|0}%;background:${h.role==='raider'?'#e0503a':'#7ed957'}"></div></div>`:'');
   if(e._h!==html){e.innerHTML=html;e._h=html}e.style.display=html?'block':'none';e.style.left=(v.x*.5+.5)*innerWidth+'px';e.style.top=(-v.y*.5+.5)*innerHeight+'px';e.style.color=h.role==='raider'?'#ffb3a6':h.role==='comp'?'#bff5ae':'#ffe9a8'}
  for(;ti<tag.length;ti++)tag[ti].style.display='none'}
 return{bark,list,spawn,remove,clear,team,tick,hurt,probe,boarding,die,randName,nearestZombie}}
