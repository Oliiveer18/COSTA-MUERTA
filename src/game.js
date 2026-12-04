import {crateMaterial,lootModel} from './crates.js';
// reglas del juego: estado y guardado, recursos, armas, conquista, refugio, dia y noche, misiones, eventos e islas
import * as THREE from 'three';
import {G,RN,land,region,setIsland,unwarp,local,roadDist,inland} from './geo.js';
import {ROLES} from './humans.js';
import {BOSSES} from './foes.js';
import {WEAPONS,ORDER} from './weapons.js';
import {CHAPTER} from './story.js';
import {createProgress,migrate,fresh} from './progress.js';
import {createChests} from './chests.js';
import {createPopulation} from './population.js';
import {createRefuge} from './refuge.js';
import {createBase} from './base.js';

export {WEAPONS};
export const RES={chatarra:'Chatarra',madera:'Madera',comida:'Comida',medicina:'Botiquines',gasolina:'Gasolina (bidones)',piezas:'Piezas',balas:'Balas',cartuchos:'Cartuchos',pesada:'Munición pesada',granadas:'Granadas',humo:'Bombas de humo',monedas:'Monedas'};
export const BUILD={
 huerto:{n:'Huerto',d:'Produce comida, también mientras no juegas',max:3,cost:{madera:25,comida:5}},
 taller:{n:'Taller',d:'Permite mejorar la camioneta y fabricar munición',max:3,cost:{madera:25,chatarra:35,piezas:2}},
 enfermeria:{n:'Enfermería',d:'Fabrica botiquines y cura al descansar',max:2,cost:{madera:30,chatarra:15,comida:10}},
 barracon:{n:'Barracón',d:'Sitio para más gente en el refugio (+4 por nivel)',max:3,cost:{madera:45,chatarra:15}},
 radio:{n:'Torre de radio',d:'Marca jefes, cofres y supervivientes en el mapa',max:1,cost:{chatarra:60,piezas:8}}};
const BPOS={muro:[0,-12],huerto:[-13,9],taller:[13,8],enfermeria:[-14,-5],barracon:[3,14],torreta:[15,-8],radio:[-3,22]};
export const UPG={motor:{n:'Motor',d:'Más velocidad punta',max:3,cost:{chatarra:40,piezas:3}},blindaje:{n:'Blindaje',d:'La camioneta aguanta más',max:3,cost:{chatarra:60,piezas:4}},deposito:{n:'Depósito',d:'Más gasolina',max:3,cost:{chatarra:30,piezas:2}},chaleco:{n:'Chaleco',d:'Recibes menos daño y se ve puesto',max:3,cost:{chatarra:30,piezas:3,monedas:50}},casco:{n:'Casco',d:'Protege la cabeza y se ve puesto',max:3,cost:{chatarra:25,piezas:2,monedas:40}},mochila:{n:'Mochila',d:'Encuentras más cosas en los cofres',max:3,cost:{chatarra:20,madera:15,monedas:30}}};
const REWARD=[{txt:'Refugio y comerciante. El huerto ya se puede construir.',res:{madera:40,chatarra:20,monedas:30}},{txt:'Madera y comida constantes.',res:{madera:90,comida:30}},{txt:'Los vecinos se unen y te señalan su armería.',res:{cartuchos:30,monedas:60},w:'escopeta'},{txt:'Medicinas constantes.',res:{medicina:6,monedas:50}},{txt:'Munición militar y la pista de su arsenal.',res:{pesada:25,balas:150,piezas:8},w:'precision'},{txt:'La lancha es tuya: ya puedes navegar a otras islas.',res:{gasolina:5,piezas:6,chatarra:60}},{txt:'La colmena ha caído. La isla es tuya.',res:{monedas:300,piezas:15}}];
const EXTRA=['subfusil','magnum',null,'semiauto','ametralladora','lanzagranadas',null];
const PROD=[{comida:.35},{madera:1.1,comida:.4},{monedas:.7,chatarra:.4},{medicina:.07},{balas:1.4,chatarra:.5},{gasolina:.09,piezas:.12},{piezas:.3,monedas:.8}];
const KEY='costa_muerta_v1';

export function newState(){return{...fresh(),found:{},pop:{},v:1,island:0,isles:{},res:{chatarra:15,madera:20,comida:12,medicina:2,gasolina:2,piezas:0,balas:150,cartuchos:0,pesada:0,granadas:3,humo:2,monedas:20},
 weapons:['pistola','rifle'],weapon:'rifle',laser:{},mags:Object.fromEntries(ORDER.map(k=>[k,WEAPONS[k].mag])),hp:100,hunger:100,truck:{hp:100,fuel:100},up:{motor:0,blindaje:0,deposito:0,mira:0,chaleco:0,casco:0,mochila:0},built:{},roster:[],captives:0,rep:{vecinos:0,cuervos:0},
 day:1,time:.29,ch:0,sk:{},mark:null,dawned:true,kills:0,deaths:0,played:0,pos:null,stamp:Date.now(),tut:{},story:0}}
const isle=(S)=>S.isles[S.island]||(S.isles[S.island]={regions:Array.from({length:7},()=>({nests:[0,0,0],boss:false,done:false,seen:false})),crates:{}});

// partidas anteriores: se completan los campos nuevos
const upgradeSave=d=>{const n=newState(),S=Object.assign(newState(),d);if(d.ch===undefined)S.ch=99;for(const k of['res','mags','up','laser'])S[k]=Object.assign(n[k],d[k]);return migrate(d,S)};
export function createGame(A){
 let prog,chests,pop,wall,base;
 let S=newState(),started=false,offline=null,hasSave=false,testing=false;
 try{const t=localStorage.getItem(KEY);if(t){const d=JSON.parse(t);if(d&&d.v===1){S=upgradeSave(d);hasSave=true}}}catch(e){}
 const I=()=>isle(S),rg=i=>I().regions[i];
 const GP={pay:c=>pay(c),get S(){return S},get started(){return started},save:n=>save(n),gain:(o,q)=>gain(o,q),rg:i=>rg(i),noise:r=>{noise=4;const[x,z]=A.focus();A.alertZ(x,z,r*.85,6);pop.heard(r)},get chests(){return chests},get defense(){return defense},can:c=>can(c),costOf:(c,l)=>costOf(c,l),doneCount:()=>doneCount(),hasBuilder:()=>has('constructor'),get prog(){return prog}};
 prog=createProgress(A,GP);A.prog=prog;
 let curR=0,defense=null,attack=null,event=null,evT=140,saveT=10,lootT=2,foeT=0,noise=0,attackT=600,regionName='',lastR=-1,paused=false;
 const perk=k=>S.perks?.[k]||0,maxHp=()=>100+(S.base?S.base.hq-1:S.built.muro||0)*10+perk('vigor')*12,truckMax=()=>100+S.up.blindaje*50,fuelMax=()=>100+S.up.deposito*45;
 const has=skill=>A.humans.team().some(h=>h.skill===skill)||S.roster.some(r=>r.job==='refugio'&&r.skill===skill&&skill==='constructor');
 const costOf=(c,lvl=0)=>{const o={},k=(1+lvl*.7)*(has('constructor')?.7:1)*(S.plans>0?.5:1);for(const r in c)o[r]=Math.ceil(c[r]*k);return o};
 const can=c=>Object.entries(c).every(([r,n])=>S.res[r]>=n);
 const pay=c=>{if(!can(c))return false;for(const r in c)S.res[r]-=c[r];return true};
 const gain=(o,quiet)=>{const t=[];for(const r in o){const n=Math.round(o[r]);if(!n)continue;S.res[r]=Math.min(9999,S.res[r]+n);t.push('+'+n+' '+RES[r].toLowerCase())}if(t.length&&!quiet)A.ui.toast(t.join(' · '))};
 const say=m=>A.ui.toast(m);
 const doneCount=()=>I().regions.filter(r=>r.done).length;
 function save(now){if(!started||testing)return;const W=A.W,st=A.st;S.hp=A.H.hp;S.pos=[st.x,st.z,st.a];S.stamp=Date.now();S.roster.forEach(r=>{const h=A.humans.list.find(h=>h.rid===r.id);if(h){r.hp=h.hp;r.lvl=h.lvl;r.xp=h.xp;r.loyalty=h.loyalty}});try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}A.cloud?.save(S,now===true)}
 function adopt(d){if(testing||!d||d.v!==1)return false;S=upgradeSave(d);hasSave=true;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}return true}
 const exportCode=()=>{save();return btoa(unescape(encodeURIComponent(JSON.stringify(S))))};
 function importCode(t){try{const d=JSON.parse(decodeURIComponent(escape(atob(t.trim()))));if(d.v!==1)return false;S=upgradeSave(d);hasSave=true;start(true);return true}catch(e){return false}}
 // produccion mientras no se juega (con tope de 8 horas; nunca se pierde nada por faltar)
 function production(mins){const o={};for(const k in S.isles){S.isles[k].regions.forEach((r,i)=>{if(r.done)for(const x in PROD[i])o[x]=(o[x]||0)+PROD[i][x]*mins*.25})}
  const h=S.built.huerto||0;if(h)o.comida=(o.comida||0)+h*.8*mins*.25;if(S.built.enfermeria)o.medicina=(o.medicina||0)+S.built.enfermeria*.025*mins;if(S.built.taller)o.balas=(o.balas||0)+S.built.taller*.5*mins;
  for(const r of S.roster)if(r.job==='refugio'){const m={medico:['medicina',.015],mecanico:['piezas',.02],tirador:['balas',.3],explorador:['chatarra',.35],constructor:['madera',.35],cocinero:['comida',.35]}[r.skill];o[m[0]]=(o[m[0]]||0)+m[1]*mins}
  if(S.captives)o.chatarra=(o.chatarra||0)+S.captives*.15*mins;for(const k in o)o[k]*=1+perk('logistica')*.15;return o}
 // ---------- inicio ----------
 function world(){setIsland(S.island);A.gnd.configure();A.props.layout();builtItems={};flagDone=new Set();flagKey='';flags.clear();for(const l of loot){l.on=false;l.g.visible=false}placeBuilt();chests.place();pop.place()}
 let builtItems={};
 function placeBuilt(){const f=A.props.refuge;base.st();wall.place();base.place();for(const k in S.built){const lvl=S.built[k];if(!lvl||!BUILD[k])continue;if(builtItems[k]){for(const it of builtItems[k])A.props.remove(it)}const[dx,dz]=BPOS[k],L=builtItems[k]=[];
   const type={huerto:'farm',taller:'workshop',enfermeria:'infirmary',barracon:'quarters',radio:'radio'}[k];
   const n=k==='barracon'||k==='huerto'?lvl:1;for(let i=0;i<n;i++)L.push(A.props.fx(type,f.x+dx+i*6.4*(k==='huerto'?-1:1),f.z+dz,k==='taller'?-.4:0))}}
 function start(loaded){offline=null;if(loaded&&S.stamp){const mins=Math.min(480,(Date.now()-S.stamp)/60000);base.offline(mins);if(mins>10){const o=production(mins),t=Object.entries(o).filter(([,n])=>n>=1);if(t.length){gain(Object.fromEntries(t),true);offline=t.map(([r,n])=>'+'+Math.round(n)+' '+RES[r].toLowerCase()).join(', ')}}}
  A.resetWorld();world();started=true;paused=false;const st=A.st,W=A.W;
  const rf=A.props.refuge,p=loaded&&S.pos&&land(S.pos[0],S.pos[1])>-3?S.pos:[rf.x-6,rf.z-9,0];st.x=p[0];st.z=p[1];st.a=p[2];st.pa=p[2];st.vx=st.vz=0;
  W.on=false;A.H.hp=Math.max(25,loaded?S.hp:100);A.C.rel=null;A.setAuto(false);A.snapCamera();
  for(const r of S.roster)if(r.job==='equipo')spawnComp(r,true);
  setupRegion(region(st.x,st.z));lastR=-1;defense=null;attack=null;event=null;
  A.story.clear();if(loaded){A.story.resume()}else{A.story.begin();A.ui.intro()}
  if(offline)A.ui.offline(offline)}
 // prueba de rendimiento: partida de usar y tirar, en memoria; no se guarda ni se borra nada
 function testMode(){testing=true;S=newState();start(false)}
 function wipe(){A.cloud?.unblock();try{localStorage.removeItem(KEY)}catch(e){}S=newState();hasSave=false}
 // ---------- gente ----------
 let rid=Date.now()%100000;
 function recruit(h,loyalty=60){loyalty=Math.min(100,loyalty+perk('carisma')*10);const team=S.roster.filter(r=>r.job==='equipo').length,cap=3+4*(S.built.barracon||0)+3;if(S.roster.length>=cap){say('No cabe más gente: construye un barracón');return null}
  const skill=h?.skill&&ROLES[h.skill]?h.skill:Object.keys(ROLES)[Math.random()*6|0];const r={id:++rid,name:h?.name||A.humans.randName(),skill,lvl:1,xp:0,loyalty,hp:100,job:team<3?'equipo':'refugio',look:h&&h.u?h.u.i:undefined,ex:h?.role==='raider'};S.roster.push(r);
  const x=h?h.x:A.st.x+4,z=h?h.z:A.st.z+4;if(h)A.humans.remove(h);if(r.job==='equipo')spawnComp(r,false,x,z);say(r.name+' ('+ROLES[r.skill]+') '+(r.job==='equipo'?'se une a tu equipo':'va al refugio'));save();prog.addXp(120);return r}
 function spawnComp(r,near,x,z){if(near){x=A.st.x-3-Math.random()*3;z=A.st.z+3+Math.random()*3}const h=A.humans.spawn('comp',x,z,{look:r.look!==undefined&&r.look<3?r.look:undefined,name:r.name,skill:r.skill});if(!h)return;h.rid=r.id;h.max=Math.round((100+(r.lvl-1)*18)*(1+perk('mando')*.1));h.hp=Math.max(30,Math.min(h.max,r.hp));h.lvl=r.lvl;h.xp=r.xp;h.loyalty=r.loyalty;h.order=order}
 let order='follow';const ORD={follow:'Seguidme',cover:'Cubridme',attack:'Atacad',stay:'Esperad aquí'};
 function cycleOrder(){const k=Object.keys(ORD);order=k[(k.indexOf(order)+1)%4];setOrder(order)}
 function setOrder(o){order=o;for(const h of A.humans.team()){h.order=o;h.hx=h.x;h.hz=h.z}say(A.humans.team().length?'Orden: '+ORD[o]:'No tienes compañeros todavía')}
 function setJob(r,job){if(job==='equipo'&&S.roster.filter(q=>q.job==='equipo').length>=3){say('El equipo está completo (3)');return}if(r.job===job)return;r.job=job;const h=A.humans.list.find(h=>h.rid===r.id);if(h)A.humans.remove(h);if(job==='equipo')spawnComp(r,true);save()}
 function dismiss(r){const h=A.humans.list.find(h=>h.rid===r.id);if(h)A.humans.remove(h);S.roster.splice(S.roster.indexOf(r),1);save()}
 function humanDied(h){if(h.role==='comp'){const i=S.roster.findIndex(r=>r.id===h.rid);if(i>=0)S.roster.splice(i,1);say(h.name+' ha muerto');for(const r of S.roster)r.loyalty=Math.max(0,r.loyalty-4)}
  else if(h.role==='raider'){S.rep.cuervos--;prog.addXp(h.leader?200:18);gain({balas:10+Math.random()*20,monedas:6+Math.random()*10,chatarra:Math.random()*8});xpTeam(18);if(h.leader){gain({piezas:6,pesada:12,monedas:80});I().leader=true;say('Has derrotado a '+h.name+'. Sus hombres dudan.');for(const o of A.humans.list)if(o.role==='raider'&&o.dead===null&&Math.hypot(o.x-h.x,o.z-h.z)<40){o.state='surrender';o.t=60}}}
  else if(h.role==='survivor'){say('Un superviviente ha muerto');S.rep.vecinos--}}
 function xpTeam(n){for(const h of A.humans.team()){h.xp+=n;if(h.xp>=h.lvl*90&&h.lvl<10){h.xp=0;h.lvl++;h.max+=18;h.hp=h.max;say(h.name+' sube a nivel '+h.lvl)}h.loyalty=Math.min(100,h.loyalty+n*.025)}}
 // ---------- daño ----------
 function hurtPlayer(dmg,dx,dz){A.hurt(dx,dz,dmg*(1-S.up.chaleco*.13-S.up.casco*.06))}
 function poison(d){if(A.H.caught)return;A.H.hp-=d*(1-S.up.chaleco*.13-S.up.casco*.06);A.H.since=0;A.hurtFlash(.5);if(A.H.hp<=0)A.hurt(0,0,1)}
 function damageTruck(d){const t=S.truck,was=t.hp;t.hp=Math.max(0,t.hp-d*100/truckMax()*(1-S.up.blindaje*.12));if(was>30&&t.hp<=30)say('La camioneta está muy dañada');if(was>0&&t.hp<=0)say('Camioneta averiada: repárala a pie (△) con piezas o chatarra')}
 function repair(n){S.truck.hp=Math.min(100,S.truck.hp+n*100/truckMax())}
 function onCaught(){S.deaths++;const lost={};for(const r of['chatarra','madera','comida','monedas']){lost[r]=Math.floor(S.res[r]*.2);S.res[r]-=lost[r]}
  respawnT=2.1}
 let respawnT=0;
 function respawn(){const f=A.props.refuge;A.clearEnemies();A.W.on=true;A.W.x=f.x+2;A.W.z=f.z+3;A.W.vx=A.W.vz=0;A.setOnFoot(true);A.st.x=f.x-2;A.st.z=f.z+11;A.st.vx=A.st.vz=0;S.truck.hp=Math.max(S.truck.hp,40);S.truck.fuel=Math.max(S.truck.fuel,35);A.snapCamera();
  for(const h of A.humans.team()){h.x=f.x+Math.random()*5;h.z=f.z+Math.random()*5;if(h.state==='down'){h.state='idle';h.hp=40}}if(defense){defense=null;say('El puesto ha caído: vuelve a intentarlo')}setupRegion(region(f.x,f.z));say('Despiertas en el refugio. Has perdido parte de tus cosas.')}
 // ---------- conquista ----------
 function spot(r,i){const s=G.sites[r],rad=r===6?96:r===4?44:r===5?30:r===0?48:58;for(let k=0;k<60;k++){const a=i*2.094+.7+r+k*.41,d=rad*(1-(k>>3)*.09)+(k%5)*5;let x=s[0]+Math.cos(a)*d,z=s[1]+Math.sin(a)*d;if(r===6)z=s[1]+Math.abs(Math.sin(a))*d+20;if(land(x,z)<14||A.props.blocked(x,z,2.6)||r===0&&Math.hypot(x-A.props.refuge.x,z-A.props.refuge.z)<55)continue;return[x,z]}return[s[0]+i*7,s[1]+(r===6?80:30)]}
 const flags=new Map();
 const flagPos=r=>{const k=G.idx+':'+r;let p=flags.get(k);if(p)return p;const b=flagRaw(r);p=b;if(r!==0)for(let i=0;i<80&&A.props.blocked(p[0],p[1],1.3);i++){const a=i*2.4,d=1+i*.22;p=[b[0]+Math.cos(a)*d,b[1]+Math.sin(a)*d]}flags.set(k,p);return p};
 const flagRaw=r=>{if(r===0){const f=A.props.refuge;return[f.x+3,f.z-5]}let[x,z]=r===6?[G.sites[6][0],G.sites[6][1]+88]:r===4?local(4,0,22):r===5?local(5,-6,-8):local(r,r===2?9:4,r===2?9:0);return[x,z]};
 const lair=r=>{const f=flagPos(r);return r===0?[f[0]+34,f[1]+14]:[f[0]+(r===6?0:11),f[1]+(r===6?6:13)]};
 const locked=r=>r===6&&I().regions.slice(0,6).some(q=>!q.done);
 let flagItem=null,flagKey='';
 function setupRegion(r){curR=r;const q=rg(r);for(let i=0;i<3;i++){const n=A.foes.nests[i];if(!q.done&&!q.nests[i]&&!locked(r)&&!A.story.quiet){const[x,z]=spot(r,i);A.foes.setNest(n,x,z,250*(1+r*.16)*(1+S.island*.4),i,r)}else A.foes.clearNest(n)}
  const k=G.idx+':'+r;if(flagKey!==k){flagKey=k;if(r!==0){const[x,z]=flagPos(r);if(!flagDone.has(k)){flagDone.add(k);A.props.fx('flag',x,z)}}}}
 let flagDone=new Set();
 function nestDown(n){rg(n.region).nests[n.id]=1;prog.addXp(150);gain({chatarra:12,piezas:1+Math.random()*2,monedas:10});xpTeam(30);const left=rg(n.region).nests.filter(v=>!v).length;say(left?'Nido destruido. Quedan '+left:'¡Todos los nidos destruidos! El jefe aparece');save()}
 const canOutpost=r=>{const q=rg(r);return!q.done&&q.boss&&!defense};
 const outpostCost=r=>r===0?{madera:10}:r===6?{}:{madera:20+r*6,chatarra:12+r*5};
 function startDefense(r){const c=outpostCost(r);if(!pay(c)){say('Te faltan materiales: '+Object.entries(c).map(([k,n])=>n+' '+RES[k].toLowerCase()).join(', '));return}const[x,z]=flagPos(r);defense={r,x,z,wave:0,t:3,hp:100,left:0,total:r===6?4:r===0?2:3};say('¡Defiende el puesto! Vienen en oleadas')}
 function conquer(r){const q=rg(r);q.done=true;const w=REWARD[r];gain(w.res,true);prog.addXp(500);say('Marcado en el mapa: el cofre épico de '+RN[r]);S.truck.hp=100;S.truck.fuel=fuelMax();A.H.hp=maxHp();xpTeam(150);save();A.clearEnemies();
  if(doneCount()===7)A.ui.victory();else A.ui.banner(RN[r]+' conquistada',w.txt)}
 // ---------- horda ----------
 // los zombis de la isla los pone la poblacion; aqui solo van las oleadas: marea, luna de sangre y jefe
 function plan(){const f=A.focus(),rf=A.props.refuge,safe=rg(0).done&&Math.hypot(f[0]-rf.x,f[1]-rf.z)<38;
  if(!started||respawnT>0||A.story.guided)return{max:0,int:9};if(defense)return{max:0,int:9,defense:true};
  if(safe)return{max:0,int:9};const boss=A.foes.bossU();if(boss&&A.isAlive(boss))return{max:3,int:3.5,hunt:true};
  if(A.humans.list.some(h=>h.role==='raider'&&h.state==='fight'))return{max:0,int:9};return waves()}
 const waves=(r)=>{if(event?.kind==='marea')return{max:9,int:.9,hunt:true};if(blood())return{max:7,int:3,hunt:true};return{max:0,int:9}};
 const chaseRange=()=>{const W=A.W,sp=W.on?Math.hypot(W.vx,W.vz):Math.hypot(A.st.vx,A.st.vz);let r=!W.on?34:A.C.crouch?7:sp>3?22:15;if(noise>0)r=42;return r*(1-perk('sigilo')*.1)*(1+nightK()*.35)*(event?.kind==='tormenta'?.75:1)*(event?.kind==='marea'?2:1)};
 const blood=()=>S.day%5===0&&nightK()>.5;
 function zombieKilled(u){S.kills++;xpTeam(u.Z.boss?120:7);const Z=u.Z,special=Z.type!=='walker';prog.addXp(u.isBoss?600:special?12:4);prog.weaponXp(Z.by,u.isBoss?150:special?18:10);if(Z.pool)A.foes.pool(Z.x,Z.z,1.9,5);
  if(u.isBoss){const r=Z.region;rg(r).boss=true;gain({piezas:5+r*2,monedas:60+r*25,chatarra:25,medicina:1,granadas:2});for(let i=0;i<4;i++)dropLoot(Z.x+(Math.random()-.5)*6,Z.z+(Math.random()-.5)*6);A.ui.banner(Z.boss.name+' ha caído','Ve a la bandera y levanta el puesto');save();return}
  if(Math.random()<(special?.3:.07))dropLoot(Z.x,Z.z,true)}
 // ---------- cofres y objetos ----------
 chests=createChests(A,GP);pop=createPopulation(A,GP);wall=createRefuge(A,GP);A.refuge=wall;base=createBase(A,GP);A.base=base;
 const lootG=new THREE.Group();A.S.add(lootG);
 const box=(w,h,d,c,x=0,y=0,z=0,e)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),e?new THREE.MeshBasicMaterial({color:c}):new THREE.MeshStandardMaterial({color:c,roughness:.6,metalness:.25}));m.position.set(x,y,z);return m};
 const glowT=A.PT,lootM=crateMaterial(A.envT),lootG_=[lootModel(false),lootModel(true)];
 const loot=Array.from({length:14},(_,i)=>{const g=new THREE.Group(),big=i<8;g.add(new THREE.Mesh(lootG_[big?1:0],lootM));if(big)g.add(box(.18,.2,.06,'#ffd35a',0,.55,.43,true));else g.add(box(.3,.018,.06,'#ffd35a',0,.325,.09,true));
  const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:0xffd96a,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.55}));gl.position.y=big?1:.55;gl.scale.setScalar(big?2.1:1.2);g.add(gl);g.visible=false;lootG.add(g);return{g,gl,on:false,big,x:0,z:0,t:0,drop:0}});
 function table(big){const f=A.focus(),r=region(f[0],f[1]),t=[{balas:20+Math.random()*30},{chatarra:6+Math.random()*14},{madera:8+Math.random()*14},{comida:3+Math.random()*7},{monedas:5+Math.random()*18}];if(S.weapons.includes('escopeta'))t.push({cartuchos:5+Math.random()*8});if(S.weapons.includes('precision'))t.push({pesada:3+Math.random()*6});
  if(big||Math.random()<.25)t.push({medicina:1},{gasolina:1},{piezas:1+Math.random()*(1+r*.4)},{granadas:1},{humo:1});return t[Math.random()*t.length|0]}
 function dropLoot(x,z,small){const l=loot.find(l=>!l.on&&l.big!==!!small)||(small?null:loot.find(l=>!l.on));if(!l)return;l.on=true;l.x=x;l.z=z;l.t=0;l.drop=0;l.g.visible=true;l.g.position.set(x,0,z)}
 function spawnCrate(){const f=A.focus();for(let k=0;k<20;k++){const a=Math.random()*6.28,d=22+Math.random()*34,x=f[0]+Math.cos(a)*d,z=f[1]+Math.sin(a)*d;if(land(x,z)<5||A.props.blocked(x,z,1.4)||A.onScreen(x,z,1))continue;dropLoot(x,z);return}}
 function lootTick(dt,T){
  const f=A.focus();for(const l of loot){if(!l.on)continue;l.t+=dt;l.gl.material.opacity=.35+.25*Math.sin(T*3+l.x);if(!l.big)l.g.rotation.y+=dt*1.6;if(l.drop>0){l.drop=Math.max(0,l.drop-dt*7);l.g.position.y=l.drop;continue}
   const d=Math.hypot(f[0]-l.x,f[1]-l.z);if(d<(A.W.on?1.4:3.1)){l.on=false;l.g.visible=false;const o=table(l.big);for(const k in o)o[k]*=1+(S.up.mochila||0)*.25;gain(o);if(l.big)gain(table(false),true);A.play('F1_equip',.5)}else if(d>110){l.on=false;l.g.visible=false}}}
 // ---------- grupos de gente en el mundo ----------
 let folkT=3,campR=-1;
 function folkTick(dt){if(A.story.guided||(folkT-=dt)>0)return;folkT=6;const f=A.focus(),r=region(f[0],f[1]),H=A.humans;
  const put=(role,x,z,e)=>{if(land(x,z)<8||A.props.blocked(x,z,1)||A.onScreen(x,z,1))return null;return H.spawn(role,x,z,e)};
  if(rg(0).done){const rf=A.props.refuge;if(Math.hypot(f[0]-rf.x,f[1]-rf.z)<80&&!H.list.some(h=>h.role==='trader'))H.spawn('trader',rf.x+8,rf.z-1,{keep:false})}
  if(r===2&&!H.list.some(h=>h.role==='trader')){const p=local(2,-9,6);put('trader',p[0],p[1])}
  const raiders=H.list.filter(h=>h.role==='raider'&&h.dead===null).length;
  const rate=[0,.07,.15,.1,.6,.28,0][r]*(rg(r).done?.2:1);
  if(r===4&&!I().leader&&!rg(4).done&&!H.list.some(h=>h.leader)){const p=local(4,20,28);const h=put('raider',p[0],p[1],{leader:true,name:'Raúl el Cuervo',keep:false});if(h){h.hp=h.max=420}}
  if(raiders<(r===4?3:2)&&Math.random()<rate&&!(S.day===1&&S.played<240)){const a=Math.random()*6.28,x=f[0]+Math.cos(a)*34,z=f[1]+Math.sin(a)*34;let n=0;for(let i=0;i<(r===4?3:2)&&n<3-raiders;i++){const h=put('raider',x+i*2.4,z+i);if(h){h.hp=h.max=70+r*10+S.island*25;n++}}}
  if(r!==6&&!H.list.some(h=>h.role==='survivor')&&Math.random()<(r===2?.3:.09)){const a=Math.random()*6.28,x=f[0]+Math.cos(a)*38,z=f[1]+Math.sin(a)*38;const sit=['fight','wounded','hidden','flee','camp'][Math.random()*5|0],h=put('survivor',x,z,{skill:Object.keys(ROLES)[Math.random()*6|0],sit,hp:sit==='fight'?220:100,max:sit==='fight'?220:100});
   if(h){if(sit==='fight'||sit==='flee')for(let i=0;i<(sit==='fight'?3:2);i++)A.spawnMinion(null,x+Math.cos(i*2.1)*10,z+Math.sin(i*2.1)*10,'walk');A.ui.radio('Vega · radio',[{fight:'Oigo disparos. Alguien está resistiendo cerca de ti.',wounded:'He captado una llamada: hay un herido por tu zona.',hidden:'Creo que hay alguien escondido por ahí. Ve con cuidado.',flee:'¡Alguien corre hacia ti con muertos detrás!',camp:'Veo un hilo de humo cerca. Alguien ha encendido fuego.'}[sit]])}}}
 // ---------- interaccion (triangulo a pie) ----------
 function interaction(){const W=A.W;if(!W.on||!started)return null;const near=(x,z,r)=>Math.hypot(W.x-x,W.z-z)<r;
  const sti=A.story.interaction()||chests.interaction();if(sti)return sti;
  for(const h of A.humans.list){if(h.dead!==null||!near(h.x,h.z,3.4))continue;
   if(h.role==='comp'&&h.state==='down')return{label:'Mantén □ para reanimar a '+h.name,run(){say('Mantén □ (o R, o el botón Recargar)')}};
   if(h.role==='raider'&&h.state==='surrender')return{label:'△ Hablar con '+h.name,run(){A.ui.prisoner(h)}};
   if(h.role==='resident')return{label:'△ Hablar con '+h.name,run(){if(!A.story.talk(h)){const r=S.roster.find(r=>r.id===h.rid);if(r)A.ui.member(r)}}};
   if(h.role==='survivor'){if(h.sit==='wounded')return{label:'△ Curar a '+h.name+' (1 botiquín)',run(){if(S.res.medicina<1){say('No te quedan botiquines');return}S.res.medicina--;prog.addXp(80);h.sit='safe';h.hp=70;h.wait=0;A.play('F1_rel2',.7);S.rep.vecinos++}};
    if(h.sit==='leave'||(h.sit==='fight'||h.sit==='flee')&&h.danger)continue;return{label:'△ Hablar con '+h.name,run(){if(!A.story.talk(h))A.ui.survivor(h)}}}
   if(h.role==='trader')return{label:'△ Comerciar',run(){A.ui.shop()}}}
  if(Math.hypot(W.x-A.st.x,W.z-A.st.z)<=4.5){const t=S.truck;if(t.hp<35&&(S.res.piezas>0||S.res.chatarra>=15))return{label:'△ Reparar (1 pieza o 15 chatarra)',run(){if(S.res.piezas>0)S.res.piezas--;else if(S.res.chatarra>=15)S.res.chatarra-=15;else{say('No tienes piezas ni chatarra suficiente');return}repair(truckMax()*.45);A.play('F1_rel2',.8);say('Camioneta reparada')}};
   if(t.fuel<fuelMax()*.45&&S.res.gasolina>0)return{label:'△ Echar gasolina',run(){S.res.gasolina--;t.fuel=Math.min(fuelMax(),t.fuel+55);A.play('F1_rel1',.8);say('Depósito: '+Math.round(t.fuel/fuelMax()*100)+' %')}};
   return null}
  const r=region(W.x,W.z),fp=flagPos(curR);
  if(canOutpost(curR)&&near(fp[0],fp[1],5))return{label:'△ Levantar puesto y defender',run(){startDefense(curR)}};
  const rf=A.props.refuge;if(!defense&&!(S.ch<9)&&(near(rf.x,rf.z,6.5)||near(rf.x+8.6,rf.z-6,4.5)))return{label:'△ Puesto de Mando: refugio',run(){A.ui.refuge()}};
  const dk=A.props.dock,dq=inland(dk.x,dk.z,0);if(near(dk.x,dk.z,10)||dq&&near(dq[0],dq[1],10))return{label:'△ Lancha: viajar',run(){if(!rg(5).done)say('Conquista el puerto para usar la lancha');else A.ui.travel()}};
  return null}
 function interact(){const i=interaction();if(!i)return false;i.run();return true}
 function rest(){if(base.st().assault){say('No puedes dormir: viene una horda');return}base.rushAll();A.story.rested();A.H.hp=maxHp();for(const h of A.humans.team()){h.hp=h.max;if(h.state==='down')h.state='idle'}if(S.time>.3||S.time<.2){if(S.time>.3)S.day++;S.time=.24;newDay()}A.clearEnemies();say('Has descansado. Día '+S.day);save()}
 function refresh(){setupRegion(region(...A.focus()))}
 function build(k){const b=BUILD[k],lvl=S.built[k]||0;if(lvl>=b.max)return;if(!rg(0).done){say('Primero conquista la playa');return}if(!pay(costOf(b.cost,lvl))){say('Faltan materiales');return}if(S.plans>0)S.plans--;prog.addXp(150);S.built[k]=lvl+1;base.st().did=1;placeBuilt();say(b.n+' nivel '+(lvl+1));A.play('F1_rel3',.8);save()}
 function upgrade(k){const u=UPG[k],lvl=S.up[k];if(lvl>=u.max)return;if(!S.built.taller){say('Necesitas un taller en el refugio');return}if(!pay(costOf(u.cost,lvl))){say('Faltan materiales');return}if(S.plans>0)S.plans--;prog.addXp(80);S.up[k]++;if(k==='blindaje')S.truck.hp=100;say(u.n+' nivel '+S.up[k]);save()}
 function craft(c,o){if(!pay(c)){say('Faltan materiales');return}gain(o);save()}
 function travel(i){S.island=i;S.pos=null;const t=S.truck;S.res.gasolina=Math.max(0,S.res.gasolina-1);A.ui.sail(()=>{start(true);A.snapCamera();setupRegion(region(A.st.x,A.st.z));save();A.ui.banner(G.name,'Peligro nivel '+(i+1))},i)}
 // ---------- armas y objetos ----------
 const weapon=()=>prog.stats(S.weapon);
 function cycleWeapon(d){const l=S.weapons;l.sort((a,b)=>ORDER.indexOf(a)-ORDER.indexOf(b));S.weapon=l[(l.indexOf(S.weapon)+d+l.length)%l.length];S.mags[S.weapon]??=prog.stats(S.weapon).mag;A.C.rel=null;A.C.cool=.3;A.sfx(weapon().sid+'_equip');say(weapon().n)}
 // para probarlo todo de golpe
 function arsenal(){S.weapons=[...ORDER];for(const k of ORDER)S.mags[k]=WEAPONS[k].mag;S.laser.rifle=S.laser.pistola=true;for(const k in S.acc)S.acc[k]=Math.max(S.acc[k],4);for(const k of ORDER)prog.W(k).l=Math.max(prog.W(k).l,4);for(const[r,n]of[['balas',600],['cartuchos',80],['pesada',60],['granadas',20],['humo',10],['medicina',5]])S.res[r]=Math.max(S.res[r],n);save();say('Arsenal completo · láser montado en fusil y pistola')}
 const reserve=()=>{const a=weapon().ammo;return a?S.res[a]:Infinity};
 function useMed(){if(A.H.hp>=maxHp()-1){say('Ya estás sano');return}if(S.res.medicina<1){say('No quedan botiquines');return}S.res.medicina--;A.H.hp=Math.min(maxHp(),A.H.hp+55+perk('sanador')*15);A.play('F1_rel2',.6);say('Botiquín usado')}
 function eat(){if(S.res.comida<2){say('No tienes comida');return}S.res.comida-=2;S.hunger=Math.min(100,S.hunger+38);say('Has comido')}
 function npcHit(h,t,p){if(Math.random()>p)return;if(t.zu)A.npcShoot(h.x,h.z,t.zu,(h.skill==='tirador'?1.9:.85)*(1+(h.lvl||1)*.06));else if(t.h)A.humans.hurt(t.h,h.skill==='tirador'?34:16)}
 function areaDamage(x,z,r,dmg,fromPlayer,fromBoss){for(const h of[...A.humans.list]){if(h.dead!==null||fromBoss&&h.role==='raider')continue;const d=Math.hypot(h.x-x,h.z-z);if(d<r)A.humans.hurt(h,dmg*(1-d/r*.5)*(h.role==='raider'?1:.18))}if(!fromBoss)for(const n of A.foes.nests)if(n.on&&Math.hypot(n.x-x,n.z-z)<r+1.4)A.foes.hitNest(n,dmg)}
 // ---------- dia y noche ----------
 function nightK(){const t=S.time;return t<.17?1:t<.25?1-(t-.17)/.08:t<.70?0:t<.80?(t-.70)/.10:1}
 const sky={day:[new THREE.Color(0xcfe4ff),new THREE.Color(0xc99555),new THREE.Color(0xfff0d8)],dusk:[new THREE.Color(0xffc9a0),new THREE.Color(0x9a5a3c),new THREE.Color(0xff9a55)],night:[new THREE.Color(0x4a63a0),new THREE.Color(0x1d2438),new THREE.Color(0x8fa8ff)]};
 const WHITE=new THREE.Color(1,1,1),DUSKT=new THREE.Color(1.06,.82,.66),NIGHTT=new THREE.Color(.33,.42,.66),HZ=[new THREE.Color(.80,.74,.62),new THREE.Color(.78,.50,.38),new THREE.Color(.06,.08,.16)],RHZ=[null,new THREE.Color(.55,.66,.48),null,new THREE.Color(.50,.60,.45),null,new THREE.Color(.62,.68,.72),new THREE.Color(.46,.27,.22)];
 let fog=0,storm=0;const hz=new THREE.Color(),tn=new THREE.Color();
 function light(dt){const n=nightK(),dusk=Math.max(0,1-Math.abs(n-.5)*2),f=A.focus(),r=region(f[0],f[1]),L=A.hemi,D=A.dl;
  const mix=(c,i)=>{c.copy(sky.day[i]).lerp(sky.night[i],n).lerp(sky.dusk[i],dusk*.75)};mix(L.color,0);mix(L.groundColor,1);mix(D.color,2);L.intensity=1.5-n*.42;D.intensity=2.2-n*1.3;
  tn.copy(WHITE).lerp(NIGHTT,n).lerp(DUSKT,dusk*.8);storm+=((event?.kind==='tormenta'?1:0)-storm)*Math.min(1,dt*.7);if(storm>.01){tn.r*=1-.38*storm;tn.g*=1-.33*storm;tn.b*=1-.24*storm;L.intensity*=1-.25*storm;D.intensity*=1-.55*storm}if(blood()){tn.r*=1.45;tn.g*=.85;L.color.r*=1.35}
  hz.copy(HZ[0]).lerp(HZ[2],n).lerp(HZ[1],dusk*.8);fog+=((RHZ[r]?1:0)-fog)*Math.min(1,dt*.8);if(RHZ[r])hz.lerp(RHZ[r],fog*(1-n));
  const U=A.U;U.tint.value.lerp(tn,Math.min(1,dt*2));U.haze.value.lerp(hz,Math.min(1,dt*2));U.night.value=n;
  U.lamp.value.set(A.st.x,A.st.z,A.st.a,n>.2&&S.truck.hp>0?1:0);A.setNight(n,r)}
 // ---------- misiones ----------
 const NEXT=[0,1,2,3,4,5,6];
 function target(){const at=!defense&&base.target();if(at)return at;const st_=!defense&&A.story.target();if(st_)return st_;const f=A.focus();if(defense)return{text:'Defiende el puesto · oleada '+Math.max(1,defense.wave)+'/'+defense.total+' · bandera '+Math.round(defense.hp)+' %',x:defense.x,z:defense.z};
  if(attack)return{text:'¡'+RN[attack.r]+' bajo ataque! Ve a defenderla',x:attack.x,z:attack.z,urgent:true};
  let r=rg(curR).done||locked(curR)?NEXT.find(i=>!rg(i).done&&!locked(i)):curR;
  if(r===undefined)return rg(5).done?{text:'Isla conquistada. Usa la lancha del puerto para ir a otra',x:A.props.dock.x,z:A.props.dock.z}:{text:'Isla conquistada'};
  const q=rg(r),n=q.nests.filter(v=>!v).length;
  if(r!==curR){const s=r===0?flagPos(0):flagPos(r);return{text:'Viaja a: '+RN[r],x:s[0],z:s[1]}}
  if(n){let best=null,bd=1e9;for(const nn of A.foes.nests)if(nn.on){const d=Math.hypot(nn.x-f[0],nn.z-f[1]);if(d<bd){bd=d;best=nn}}return{text:RN[r]+': destruye los nidos ('+(3-n)+'/3)'+(A.W.on?'':' · baja con △'),x:best?.x,z:best?.z}}
  if(!q.boss){const l=lair(r);return{text:'Acaba con '+BOSSES[r].name,x:l[0],z:l[1]}}
  const p=flagPos(r),c=outpostCost(r),t=Object.entries(c).map(([k,v])=>S.res[k]+'/'+v+' '+RES[k].toLowerCase()).join(', ');return{text:'Levanta el puesto en la bandera'+(t?' ('+t+')':''),x:p[0],z:p[1]}}
 function newDay(){let eaten=0;for(const r of S.roster){if(S.res.comida>0){S.res.comida--;eaten++;r.loyalty=Math.min(100,r.loyalty+2)}else r.loyalty-=14}
  for(const r of[...S.roster])if(r.loyalty<12){const h=A.humans.list.find(h=>h.rid===r.id);if(h)A.humans.remove(h);S.roster.splice(S.roster.indexOf(r),1);if(r.ex){const n=Math.min(S.res.monedas,40);S.res.monedas-=n;say(r.name+' te ha traicionado y se lleva '+n+' monedas')}else say(r.name+' se ha marchado: sin comida no hay lealtad')}
  if(S.res.comida===0&&S.roster.length)say('No queda comida para tu gente')}
 // ---------- bucle ----------
 let wasBlood=false,bossShown=false;
 function tick(dt,T){if(!started)return;S.played+=dt;noise-=dt;
  S.time+=dt/(nightK()>.9?300:520);if(S.time>=1){S.time-=1;}if(S.time>.24&&S.time<.25&&!S.dawned){S.dawned=true;S.day++;newDay();say('Amanece. Día '+S.day)}if(S.time>.4)S.dawned=false;
  if(blood()&&!wasBlood)A.ui.banner('Noche roja','Vienen más y más rápidos. Aguanta hasta el amanecer');wasBlood=blood();
  light(dt);
  if(respawnT>0&&(respawnT-=dt)<=0)respawn();
  if(!A.story.guided)S.hunger=Math.max(0,S.hunger-dt*(has('cocinero')?.055:.11)*(1-perk('estomago')*.2));if(S.hunger<25&&!S.tut.h){S.tut.h=1;say('Tienes hambre: come desde la mochila')}if(S.hunger<=0&&A.H.hp>20)A.H.hp-=dt*.8;
  const W=A.W,st=A.st,f=A.focus();
  if(!W.on){const sp=Math.hypot(st.vx,st.vz);S.truck.fuel=Math.max(0,S.truck.fuel-dt*(sp/19)*.55*(1-perk('conductor')*.15));if(S.truck.fuel<=0&&!S.tut.f){S.tut.f=1;say('Sin gasolina: baja y echa un bidón (△ junto a la camioneta)')}if(S.truck.fuel>20)S.tut.f=0}
  if(S.truck.hp<40&&Math.random()<dt*(45-S.truck.hp)*.25)A.smoke(S.truck.hp<=0);
  const r=region(f[0],f[1]);if(r!==curR&&!defense)setupRegion(r);if(r!==lastR){lastR=r;if(!rg(r).seen&&r>0&&!A.story.guided)prog.addXp(100);rg(r).seen=true;A.ui.region(RN[r],rg(r).done,locked(r))}
  lootTick(dt,T);chests.tick(dt,T);pop.tick(dt);wall.tick(dt);base.tick(dt);folkTick(dt);A.story.tick(dt);
  // jefe
  const q=rg(curR),boss=A.foes.bossU();
  if(!q.done&&!q.boss&&!locked(curR)&&q.nests.every(v=>v)&&!A.isAlive(boss)){const l=lair(curR);if(Math.hypot(f[0]-l[0],f[1]-l[1])<46&&!boss.Z.on){if(A.foes.spawnBoss(curR,l[0],l[1]))A.ui.banner(BOSSES[curR].name,'El jefe de '+RN[curR].toLowerCase())}}
  if(boss.Z.on&&boss.Z.dead===null&&Math.hypot(f[0]-boss.Z.x,f[1]-boss.Z.z)>85){A.hideUnit(boss)}
  A.ui.boss(A.isAlive(boss)&&Math.hypot(f[0]-boss.Z.x,f[1]-boss.Z.z)<55?boss:null);
  // defensa de puesto
  if(defense){const D=defense;let alive=0,close=0;for(const u of A.HORDE)if(A.isAlive(u)&&!u.isBoss){const d=Math.hypot(u.Z.x-D.x,u.Z.z-D.z);if(d<45)alive++;if(d<3)close++}
   D.hp-=Math.min(4,close)*dt*1.25;if(Math.hypot(f[0]-D.x,f[1]-D.z)>48){D.far=(D.far||0)+dt;if(D.far>8){defense=null;say('Has abandonado el puesto')}}else D.far=0;
   if(defense){if(D.hp<=0){defense=null;say('El puesto ha caído. Puedes volver a intentarlo');A.clearEnemies()}else if(D.left>0){D.t-=dt;if(D.t<=0){D.t=.55;for(let k=0;k<14;k++){const a=Math.random()*6.28,d=17+Math.random()*14,x=D.x+Math.cos(a)*d,z=D.z+Math.sin(a)*d;if(k<10&&A.onScreen(x,z,1.5))continue;if(A.spawnMinion(null,x,z,k<10?'walk':null)){D.left--;break}}}}
    else if(alive<=1||D.wave===0){D.rest=(D.rest||0)+dt;if(D.rest>2.5){D.rest=0;if(D.wave>=D.total){defense=null;conquer(D.r)}else{D.wave++;D.left=Math.round(3+D.wave*1.6+D.r*.6);D.t=1;if(D.wave>1){A.H.hp=Math.min(maxHp(),A.H.hp+35);D.hp=Math.min(100,D.hp+15)}A.ui.toast('Oleada '+D.wave+' de '+D.total)}}}else D.rest=0}}
  // contraataques a zonas conquistadas
  if(!A.story.guided&&!defense&&!attack&&(attackT-=dt)<=0){attackT=560+Math.random()*300;const l=I().regions.map((q,i)=>q.done&&i?i:-1).filter(i=>i>0);if(l.length&&doneCount()<7){const i=l[Math.random()*l.length|0],p=flagPos(i);attack={r:i,x:p[0],z:p[1],t:420,n:12};A.ui.banner(RN[i]+' bajo ataque','Si no vas, dejará de producir un rato')}}
  if(attack){attack.t-=dt;const d=Math.hypot(f[0]-attack.x,f[1]-attack.z);if(d<40&&attack.n>0){attack.sp=(attack.sp||0)-dt;if(attack.sp<=0){attack.sp=.8;const a=Math.random()*6.28,x=attack.x+Math.cos(a)*22,z=attack.z+Math.sin(a)*22;if(A.spawnMinion(null,x,z,A.onScreen(x,z,1.5)?null:'walk'))attack.n--}}
   if(attack.n<=0&&!A.HORDE.some(u=>A.isAlive(u)&&Math.hypot(u.Z.x-attack.x,u.Z.z-attack.z)<30)){gain({monedas:70,chatarra:30,piezas:3});say('Contraataque rechazado');attack=null}else if(attack.t<=0){say('La zona ha aguantado a duras penas: producción reducida');rg(attack.r).hurt=Date.now();attack=null}}
  // eventos
  if(event){event.t-=dt;if(event.t<=0){if(event.kind==='tormenta'){A.ui.storm(false);say('La tormenta amaina')}event=null}}
  if((evT-=dt)<=0){evT=150+Math.random()*170;if(!A.story.guided&&!defense&&!event&&!A.isAlive(A.foes.bossU())){const k=['suministros','suministros','tormenta','marea','convoy'][Math.random()*5|0],a=Math.random()*6.28,x=f[0]+Math.cos(a)*38,z=f[1]+Math.sin(a)*38,ok=land(x,z)>10&&!A.props.blocked(x,z,1.5);
    if(k==='suministros'&&ok){dropLoot(x,z);const l=loot.find(l=>l.on&&l.x===x);if(l){l.drop=40;say('Un avión ha soltado suministros cerca')}}
    else if(k==='tormenta'){event={kind:k,t:75};A.ui.storm(true);A.ui.banner('Tormenta','Poca visibilidad: ellos tampoco te oyen bien')}
    else if(k==='marea'&&!(rg(0).done&&Math.hypot(f[0]-A.props.refuge.x,f[1]-A.props.refuge.z)<60)){event={kind:k,t:50};A.ui.banner('Marea de zombis','Una horda viene hacia ti')}
    else if(k==='convoy'&&ok&&S.played>200){let n=0;for(let i=0;i<2;i++){const h=A.humans.spawn('survivor',x+i*2,z,{skill:Object.keys(ROLES)[Math.random()*6|0],keep:false,sit:i?'wounded':'fight',hp:i?100:240,max:i?100:240});if(h)n++}if(n){for(let i=0;i<5;i++)A.spawnMinion(null,x+Math.cos(i*1.3)*9,z+Math.sin(i*1.3)*9);dropLoot(x+3,z+3);say('Un convoy accidentado pide ayuda (mira el mapa)')}}}}
  // produccion en marcha
  S.prodT=(S.prodT||0)+dt;if(S.prodT>60){S.prodT=0;gain(production(1),true)}
  if((saveT-=dt)<=0){saveT=20;save()}}
 return{testMode,get testing(){return testing},adopt,get S(){return S},get started(){return started},get hasSave(){return hasSave},storm:()=>event?.kind==='tormenta',paused:()=>paused,setPaused:v=>paused=v,start,wipe,save,exportCode,importCode,isle:I,rg,
  maxHp,truckMax,fuelMax,truck:()=>S.truck,repair,damageTruck,hurtPlayer,poison,onCaught,recruit,setJob,dismiss,cycleOrder,setOrder,get order(){return order},ORD,humanDied,
  refresh,chests,pop,wall,base,prog,perk,areaDamage,npcHit,nestDown,zombieKilled,plan,chaseRange,noise:(r=40)=>{noise=4;const[x,z]=A.focus();A.alertZ(x,z,r*.85,6);pop.heard(r)},arsenal,drop:(x,z)=>dropLoot(x,z,true),nightK,blood,tick,interaction,interact,rest,build,upgrade,craft,travel,can,costOf,pay,gain,weapon,cycleWeapon,reserve,useMed,eat,target,flagPos,lair,locked,doneCount,loot,get defense(){return defense},get attack(){return attack},get region(){return curR},say}}
