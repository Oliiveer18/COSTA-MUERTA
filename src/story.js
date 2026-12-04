// historia: prologo guiado y capitulos. S.ch es el paso actual (99 = isla libre)
import * as THREE from 'three';
import {G,land} from './geo.js';
const V='Vega · radio';
export const CHAPTER=ch=>ch<10?'Prólogo · Naufragio':ch===10?'Capítulo 1 · La playa':ch===11?'Capítulo 2 · Levantar el refugio':ch===12?'Capítulo 3 · Tierra adentro':'La isla';
export function createStory(A){
 let made=[],marks=[],spots=null,units=[],stage=-1,wait=0;
 const S=()=>A.game.S,say=(l,who=V)=>A.ui.radio(who,l);
 const rf=()=>A.props.refuge;
 function find(dx,dz){const f=rf();for(let k=0;k<200;k++){const a=k*2.4,d=k*.35,x=f.x+dx+Math.cos(a)*d,z=f.z+dz+Math.sin(a)*d;if(land(x,z)>5&&!A.props.blocked(x,z,2.4))return[x,z]}return[f.x+dx,f.z+Math.abs(dz)]}
 function layout(){if(spots&&spots.idx===G.idx)return spots;const wreck=find(40,3);spots={idx:G.idx,wreck,crates:[[wreck[0]-3.5,wreck[1]+2.5],[wreck[0]+3,wreck[1]+4],[wreck[0]-1,wreck[1]+8]],truck:find(11,9),battery:find(-14,66),look:find(26,118)};spots.iker=find(spots.look[0]-rf().x+20,spots.look[1]-rf().z+18);return spots}
 const glowM=()=>new THREE.SpriteMaterial({map:A.PT,color:0xffd96a,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.6});
 function marker(x,z,id){const s=new THREE.Sprite(glowM());s.position.set(x,1.5,z);s.scale.setScalar(1.5);A.S.add(s);marks.push({s,id});return s}
 const unmark=id=>{for(const m of[...marks])if(id===undefined||m.id===id){A.S.remove(m.s);marks.splice(marks.indexOf(m),1)}};
 function clear(){A.ui?.radioClear();unmark();for(const it of made)A.props.remove(it);made=[];units=[];stage=-1;spots=null}
 const fx=(t,x,z,a=0,s=1)=>made.push(A.props.fx(t,x,z,a,s));
 // escenario del naufragio
 function dress(){const p=layout();fx('boat',p.wreck[0],p.wreck[1],2.3,1.5);for(const[i,c]of p.crates.entries()){fx('crate',c[0],c[1],i*1.3,.8)}fx('barrel',p.wreck[0]+4.5,p.wreck[1]+.5,.4);fx('wreck',p.battery[0]+3.4,p.battery[1],.8)}
 function foot(x,z,a=Math.PI){A.W.x=x;A.W.z=z;A.W.vx=A.W.vz=0;A.W.a=a;A.setOnFoot(true);A.snapCamera()}
 function parkTruck(){const p=layout();A.st.x=p.truck[0];A.st.z=p.truck[1];A.st.a=.4;A.st.vx=A.st.vz=0}
 function loadout(){const s=S();s.weapons=['pistola'];s.weapon='pistola';Object.assign(s.res,{balas:42,granadas:0,humo:0,medicina:1,comida:6,gasolina:1,monedas:0,chatarra:6,madera:8,piezas:0});s.time=.255}
 function begin(){S().ch=0;S().sk={};loadout();clear();dress();parkTruck();const p=layout();foot(p.wreck[0]-6,p.wreck[1]+6,.6);enter(0)}
 function resume(){const ch=S().ch;if(ch>=10)return;clear();if(ch<8)dress();const p=layout();if(ch<6){parkTruck();if(ch===0)foot(p.wreck[0]-6,p.wreck[1]+6,.6);else foot(rf().x+3,rf().z+4)}enter(ch)}
 function skip(){const s=S();clear();s.ch=10;for(const k of['rifle'])if(!s.weapons.includes(k))s.weapons.push(k);s.weapon='rifle';s.mags.rifle=30;for(const[k,n]of[['balas',150],['granadas',3],['humo',2],['medicina',2],['comida',12],['gasolina',2],['monedas',20],['chatarra',15],['madera',20]])s.res[k]=Math.max(s.res[k],n);A.humans.clear(h=>h.role==='comp'||h.role==='resident');A.clearEnemies();const f=rf();A.st.x=f.x-6;A.st.z=f.z+9;A.st.a=0;foot(f.x,f.z+5);A.game.refresh();A.prog.addXp(350);A.ui.banner(CHAPTER(10),'Limpia la playa: 3 nidos, el jefe y el puesto');A.game.save()}
 function horde(n,x,z,r,kind='walk'){let k=0;for(let i=0;i<40&&k<n;i++){const a=Math.random()*6.28,u=A.spawnMinion(null,x+Math.cos(a)*(r+Math.random()*5),z+Math.sin(a)*(r+Math.random()*5),kind);if(u)k++}return k}
 const zombiesNear=(x,z,r)=>A.HORDE.filter(u=>A.isAlive(u)&&Math.hypot(u.Z.x-x,u.Z.z-z)<r).length;
 // preparar cada paso (tambien al cargar una partida)
 function enter(ch){stage=ch;wait=0;unmark();units=[];const p=layout(),s=S();s.sk||(s.sk={});
  if(ch===0){p.crates.forEach((c,i)=>{if(!(s.sk.c&1<<i))marker(c[0],c[1],'c'+i)});say(['¿Me oyes? He visto tu barco partirse contra la costa.','Estás vivo. Registra los restos antes de que lo hagan otros.'])}
  if(ch===1)say(['Bien. Sigue el humo: tengo un campamento junto a la orilla.']);
  if(ch===3)say(['Vienen de las dunas. L2 para apuntar, R2 para disparar.','Agachado (○) detrás de algo, les costará mucho más.'],'Vega');
  if(ch===4){marker(p.battery[0],p.battery[1],'bat')}
  if(ch===5)marker(p.truck[0],p.truck[1]-2.5,'truck');
  if(ch===6){marker(p.look[0],p.look[1],'look');say(['Súbete con △. R2 acelera, L2 frena, □ derrapa.','Llega al alto del sur. Desde allí se ve toda la playa.'])}
  if(ch===7)say(['Espera… disparos. Alguien resiste cerca de ti.','¡Ayúdale antes de que se quede sin balas!']);
  if(ch===8){s.res.granadas=Math.max(s.res.granadas,3);s.res.humo=Math.max(s.res.humo,1);A.game.refresh();say(['Los muertos salen de nidos. Mientras queden, no pararán.','Te he dejado granadas: mantén R1, apunta y suelta.'])}
  if(ch===9)say(['Se hace tarde. Vuelve al campamento y descansa.'])}
 function go(ch,title){const s=S();s.ch=ch;A.prog.addXp(ch===10?200:50);A.play('F1_rel3',.6);if(ch>=10){if(ch<99)A.ui.banner(CHAPTER(ch),title||'');unmark();stage=ch}else{if(title)A.ui.banner(title,'');enter(ch)}A.game.save()}
 function spawnIker(){const p=layout();A.humans.spawn('survivor',p.iker[0],p.iker[1],{name:'Iker',skill:'tirador',sit:'fight',story:'iker',keep:true,hp:420,max:420,look:8});horde(4,p.iker[0],p.iker[1],11,'walk')}
 function tick(dt){const s=S(),ch=s.ch;if(ch>=99)return;if(stage!==ch){if(ch<10){if(stage<0&&ch<8)dress();enter(ch)}else stage=ch}
  const p=layout(),f=A.focus(),d=(q,r)=>Math.hypot(f[0]-q[0],f[1]-q[1])<r,t=performance.now();
  for(const m of marks)m.s.material.opacity=.35+.3*Math.sin(s.played*4);
  if(ch<2&&land(f[0],f[1])<-1)return;
  if(ch===1&&d([rf().x,rf().z],13))go(2);
  else if(ch===3){if(!s.sk.w){if((wait+=dt)>2.5){horde(3,rf().x+4,rf().z+24,3);s.sk.w=1;wait=0}}else if(!zombiesNear(rf().x,rf().z,75)){if((wait+=dt)>1.5){say(['Limpio. Buen pulso.','La camioneta no arranca: le falta batería. Hay un coche volcado al sur.'],'Vega');go(4)}}}
  else if(ch===4){if(!s.sk.g&&d(p.battery,34)){s.sk.g=1;horde(3,p.battery[0],p.battery[1]+4,5)}}
  else if(ch===6){if(!A.W.on&&d(p.look,15))go(7)}
  else if(ch===7){if(s.roster.some(r=>r.name==='Iker')){go(8)}else{const h=A.humans.list.find(h=>h.story==='iker'&&h.dead===null);if(!h){if((wait+=dt)>3){wait=0;spawnIker()}}}}
  else if(ch===8){if(A.game.rg(0).nests.some(v=>v))go(9)}
  else if(ch===10){if(A.game.rg(0).done)go(11,'Con la playa segura, el campamento puede crecer')}
  else if(ch===11){if(Object.values(s.built).some(v=>v)||s.base?.did)go(12,'Conquista otra región. La selva da madera')}
  else if(ch===12){if(A.game.doneCount()>=2){s.ch=99;A.game.save()}}}
 function target(){const s=S(),ch=s.ch;if(ch>=12||ch===10)return null;const p=layout(),f=rf(),T=(text,q)=>({text,x:q?.[0],z:q?.[1]});
  if(ch===0){const left=p.crates.map((c,i)=>[c,i]).filter(([,i])=>!(s.sk.c&1<<i)),F=A.focus();left.sort((a,b)=>Math.hypot(a[0][0]-F[0],a[0][1]-F[1])-Math.hypot(b[0][0]-F[0],b[0][1]-F[1]));return T('Registra los restos del naufragio ('+(3-left.length)+'/3)',left[0]?.[0])}
  if(ch===1)return T('Sigue el humo hasta el campamento',[f.x,f.z]);
  if(ch===2){const v=A.humans.list.find(h=>h.story==='vega');return T('Habla con Vega',v?[v.x,v.z]:[f.x,f.z])}
  if(ch===3)return T('Defiende el campamento',[f.x+4,f.z+16]);
  if(ch===4)return T('Consigue la batería del coche volcado',p.battery);
  if(ch===5)return T('Instala la batería en la camioneta',[A.st.x,A.st.z]);
  if(ch===6)return T('Conduce hasta el alto del sur',p.look);
  if(ch===7){const h=A.humans.list.find(h=>h.story==='iker');return T(h&&h.sit==='safe'?'Habla con Iker':'Ayuda al tirador acorralado',h?[h.x,h.z]:p.iker)}
  if(ch===8){let b=null,bd=1e9;const F=A.focus();for(const n of A.foes.nests)if(n.on){const d=Math.hypot(n.x-F[0],n.z-F[1]);if(d<bd){bd=d;b=n}}return T('Destruye un nido',b?[b.x,b.z]:[f.x+30,f.z+60])}
  if(ch===9)return T('Vuelve al campamento y descansa en el refugio',[f.x,f.z]);
  if(ch===11)return T('Construye tu primer edificio en el refugio',[f.x,f.z]);
  return null}
 function interaction(){const s=S(),ch=s.ch,W=A.W;if(ch>=10||!W.on)return null;const p=layout(),near=(x,z,r)=>Math.hypot(W.x-x,W.z-z)<r;
  if(ch===0)for(const[i,c]of p.crates.entries())if(!(s.sk.c&1<<i)&&near(c[0],c[1],2.8))return{label:'△ Registrar',run(){s.sk.c=(s.sk.c||0)|1<<i;unmark('c'+i);A.game.gain([{balas:24},{comida:4,medicina:1},{chatarra:12,madera:10,monedas:15}][i]);A.play('F1_equip',.6);if(s.sk.c===7)go(1)}};
  if(ch===4&&near(p.battery[0],p.battery[1],3.4))return{label:'△ Coger la batería',run(){A.play('F1_rel1',.8);go(5)}};
  if(ch===5&&near(A.st.x,A.st.z,5))return{label:'△ Instalar la batería',run(){const t=s.truck;t.hp=100;t.fuel=Math.max(t.fuel,70);A.play('F1_rel2',.9);go(6)}};
  return null}
 // conversaciones con personajes de la historia
 function talk(h){const s=S();
  if(h.story==='vega'){if(s.ch===2){A.ui.talk('Vega',['Así que tú eres el del barco. Yo soy Vega. Llevo la radio… y soy lo único que queda de este campamento.','La isla cayó en tres semanas. Los muertos salen de nidos, y cada zona tiene algo grande que manda en ellos.','No te voy a mentir: nadie va a venir a buscarnos. Si queremos vivir, habrá que recuperar la isla.','Toma este fusil. Y date prisa… te han seguido.'],()=>{if(!s.weapons.includes('rifle'))s.weapons.push('rifle');s.weapon='rifle';s.mags.rifle=30;A.game.gain({balas:90});go(3)});return true}
   if(s.ch===9){A.ui.talk('Vega',['Siéntate junto al fuego. Yo hago la primera guardia.'],()=>A.game.rest());return true}
   const tip=s.ch<10?'Haz lo que te pido y saldremos de esta.':s.ch===10?'Quedan nidos en la playa. Cuando caigan, saldrá el que manda.':s.ch===11?'Con madera y chatarra podemos levantar un huerto, un taller o una torreta.':'Cada región que recuperes nos mandará suministros.';A.ui.talk('Vega',[tip]);return true}
  if(h.story==='iker'){A.ui.talk('Iker',['Me quedaban cuatro balas. Cuatro.','Si tenéis un sitio con fuego y alguien que vigile, voy contigo. Disparo mejor de lo que parece.'],()=>{h.story=null;const r=A.game.recruit(h,85);if(r){r.name='Iker'}A.ui.radio('Iker',['Con la cruceta abajo me das órdenes: seguir, cubrir, atacar o esperar.'])});return true}
  return false}
 function rested(){if(S().ch===9){say(['Mañana empieza lo de verdad: la playa entera.'],'Vega');go(10,'Limpia la playa: 3 nidos, el jefe y el puesto')}}
 return{begin,resume,skip,tick,target,interaction,talk,rested,clear,get quiet(){return S().ch<8},get guided(){return S().ch<10},noCar:()=>S().ch<6}}
