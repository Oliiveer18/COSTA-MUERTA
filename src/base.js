// el refugio como base: Puesto de Mando (niveles 1-5), muros por lado, trampas, maquinas, obras, vida del campamento y asaltos
import * as THREE from 'three';
import {MAXHP,WMAT,SIDES} from './refuge.js';

export const HQ=[null,
 {n:'Campamento',t:'CAMPAMENTO',d:'Hoguera, tiendas y faroles. Valla baja y estacas.',traps:3,machines:0},
 {n:'Empalizada',t:'EMPALIZADA',d:'Cabaña de troncos, torres con vigías, muro de madera y ballesta.',traps:5,machines:1,cost:{madera:45,chatarra:15},time:45,done:1,need:'Conquista la playa'},
 {n:'Poblado',t:'POBLADO FORTIFICADO',d:'Casa de mando, muro de chatarra, cepos, foso, torreta y foco.',traps:7,machines:2,cost:{madera:80,chatarra:60,piezas:4},time:75,done:2,need:'Conquista 2 regiones'},
 {n:'Bastión',t:'BASTIÓN',d:'Búnker de hormigón, minas, bidones y lanzallamas.',traps:9,machines:3,cost:{madera:100,chatarra:140,piezas:12},time:110,done:4,need:'Conquista 4 regiones'},
 {n:'Fortaleza',t:'FORTALEZA',d:'Torre de mando, muro electrificado y mortero.',traps:12,machines:4,cost:{chatarra:220,piezas:28,pesada:20},time:150,done:6,need:'Conquista 6 regiones'}];
export const WALL=[null,{n:'Valla de estacas',cost:{madera:8},time:15},{n:'Empalizada',cost:{madera:14,chatarra:3},time:25},{n:'Muro de chatarra',cost:{madera:6,chatarra:18},time:35},{n:'Hormigón',cost:{chatarra:30,piezas:2},time:45},{n:'Muro electrificado',cost:{chatarra:35,piezas:5},time:55}];
export const TRAP={
 estacas:{n:'Estacas',hq:1,d:'Hieren y frenan a quien las pisa',cost:{madera:10},uses:[14,22,32],dmg:[22,32,45],r:1.75},
 alambre:{n:'Alambre de espino',hq:2,d:'Frena mucho; daño leve',cost:{chatarra:10},uses:[25,40,55],dmg:[5,8,12],r:1.9},
 cepo:{n:'Cepos',hq:3,d:'Atrapan a uno varios segundos',cost:{chatarra:16,piezas:1},uses:[4,6,9],dmg:[30,45,60],r:1.7},
 foso:{n:'Foso con pinchos',hq:3,d:'Daño muy alto a quien cae',cost:{madera:30,chatarra:8},uses:[6,9,13],dmg:[70,100,140],r:1.7},
 mina:{n:'Minas',hq:4,d:'Explotan sobre todo el grupo',cost:{chatarra:14,granadas:1},uses:[1,2,3],dmg:[120,170,230],r:1.6},
 fuego:{n:'Bidones incendiarios',hq:4,d:'Dejan el suelo ardiendo',cost:{chatarra:10,gasolina:1},uses:[2,3,4],dmg:[0,0,0],r:2.2}};
export const MACH={
 ballesta:{n:'Ballesta pesada',hq:2,d:'Lenta y muy fuerte. Gasta madera',cost:{madera:35,chatarra:20},ammo:'madera',per:.34,range:[24,27,30],cd:[2.4,2,1.6],k:[3.2,4,5]},
 torreta:{n:'Torreta',hq:3,d:'Dispara deprisa. Gasta balas',cost:{chatarra:50,piezas:4},ammo:'balas',per:1,range:[24,27,30],cd:[.55,.42,.3],k:[.9,1,1.2]},
 foco:{n:'Foco',hq:3,d:'De noche deslumbra, frena y da alcance a las demás. Gasta gasolina',cost:{chatarra:30,piezas:3},ammo:'gasolina',per:.006,range:[28,32,36],cd:[0,0,0],k:[0,0,0]},
 lanzallamas:{n:'Lanzallamas',hq:4,d:'Quema a grupos pegados al muro. Gasta gasolina',cost:{chatarra:70,piezas:8,gasolina:2},ammo:'gasolina',per:.025,range:[11,12.5,14],cd:[.22,.2,.18],k:[5,7,9]},
 mortero:{n:'Mortero',hq:5,d:'Explosiones a larga distancia. Gasta munición pesada',cost:{chatarra:90,piezas:14,pesada:8},ammo:'pesada',per:1,range:[40,44,48],cd:[7,6,5],k:[140,185,235]}};
const HEAD={ballesta:'h_ballesta',torreta:'h_torreta',foco:'h_foco',lanzallamas:'h_lanza',mortero:'h_mortero'};
// huecos: trampas fuera de la muralla (se abren por orden), maquinas dentro en las esquinas
export const TSLOT=[[-9,33,2],[0,-23,0],[-35.5,5,3],[27.5,5,1],[-19,32.6,2],[-14,-22.4,0],[-35.5,-8,3],[27.5,-8,1],[2.5,32.6,2],[13,-22.4,0],[-35.5,19,3],[27.5,19,1]].map(([x,z,side],i)=>({id:'t'+i,i,x,z,side,a:side===1||side===3?Math.PI/2:0,trap:true}));
export const MSLOT=[[-24,22.5],[17,22],[-24,-12],[-8,-12.5]].map(([x,z],i)=>({id:'m'+i,i,x,z,trap:false}));
export const HQPOS=[8.6,-10];
const SIDEMID=[[-12,-17],[22,5],[8,27],[-30,5]];
const DECOR=[null,
 [['lantern',-3.2,-3.4,.4],['lantern',3.9,2.6,2.8],['lantern',-9.5,7,1],['lantern',4.6,-5.8,2],['tentA',-5.6,-6.2,.35],['pot',0,0,0],['clothes',-12.8,2.6,1.45],['table',3.6,4.4,-.3],['woodpile',-2.4,-9,.1]],
 [['lantern',-11.5,20.5,0],['lantern',-5.6,20.5,3.14],['tentB',-11.5,-3.6,.9],['planter',5,-6,0],['planter',12.8,-6,0],['barrel',13.5,-10.5,2],['crate',-13,18,.4]],
 [['lantern',-2.6,-13.6,0],['lantern',2.6,-13.6,3.14],['lantern',10,6,1.5],['planter',-2.8,7.4,1.3],['table',-17,18,.6],['lantern',-15,16.5,2.5],['woodpile',17.5,0,1.6]],
 [['sandbags',-15.5,23.8,0],['sandbags',-2.5,23.8,0],['sandbags',-6,-14.4,0],['sandbags',6,-14.4,0],['lamp',-24,2,0],['lamp',17,8,3.14]],
 [['banner',-14.8,25.2,0],['banner',-3.2,25.2,0],['banner',-3.4,-15.4,0],['banner',3.4,-15.4,0],['banner',4,-5.4,0],['lamp',-18,-6,0],['lamp',14,0,3.14]]];
const GLOWS=[null,[[0,0,6.5,1],[-2.8,-3.6,3.2],[3.5,2.7,3.2],[-9.1,7,3.2],[4.2,-5.8,3.2],[8.6,-6.4,4]],[[-11.1,20.5,3.2],[-6,20.5,3.2],[-17,24,3],[19,-14,3]],[[-2.2,-13.6,3.2],[2.2,-13.6,3.2],[10,5.6,3.2],[-17,18,3.6]],[[-23.2,2,4.5],[16.2,8,4.5]],[[-17.2,-6,4.5],[13.2,0,4.5]]];
const PATHS=[[0,0,8.6,-6.2,1.9],[0,0,-9,26,2.3],[0,0,0,-16.4,1.8],[0,0,7,11.4,1.5],[0,0,-12.4,-5,1.4],[-3,6,-14,9,1.3],[3,1,12,8,1.4]];

export function createBase(A,game){
 const S=()=>game.S,F=()=>A.props.refuge,P=(x,z)=>[F().x+x,F().z+z];
 let items=[],heads=[],decals=[],glows=[],slotItems={},built=false,T=0,warned={},tcd={},seen=new WeakMap(),shells=[];
 // ---------- estado y partidas anteriores ----------
 function st(){const s=S();if(!s.base){const m=s.built.muro||0,n=s.built.torreta||0,l=m?m+1:1;s.base={hq:Math.min(5,Math.max(l,n?3:1)),side:[0,0,0,0].map(()=>m?m+1:0),slots:{},jobs:[],next:540,assault:null,wins:0,losses:0,core:100,did:m||n?1:0};for(let i=0;i<n;i++)s.base.slots['m'+i]={k:'torreta',l:1,acc:0};delete s.built.muro;delete s.built.torreta;s.wall=null}return s.base}
 const hq=()=>st().hq;
 const open=sl=>sl.i<(sl.trap?HQ[hq()].traps:HQ[hq()].machines)||!!st().slots[sl.id];
 const slot=id=>(id[0]==='t'?TSLOT:MSLOT)[+id.slice(1)];
 const wpos=sl=>P(sl.x,sl.z);
 const inCamp=(x,z,m=0)=>{const f=F(),r=A.refuge.rect,u=x-f.x,v=z-f.z;return u>r[0]-m&&u<r[1]+m&&v>r[2]-m&&v<r[3]+m};
 // ---------- texturas propias: luz calida y tierra pisada ----------
 const tex=(n,draw)=>{const c=document.createElement('canvas');c.width=c.height=n;draw(c.getContext('2d'),n);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};
 const lightT=tex(128,(g,n)=>{const q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,236,190,1)');q.addColorStop(.35,'rgba(255,180,90,.55)');q.addColorStop(1,'rgba(255,140,50,0)');g.fillStyle=q;g.fillRect(0,0,n,n)});
 const pathT=tex(128,(g,n)=>{let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;for(let x=0;x<n;x++){const k=Math.min(1,Math.min(x,n-1-x)/34);g.fillStyle=`rgba(255,255,255,${k*(.9+.1*r())})`;g.fillRect(x,0,1,n)}g.globalCompositeOperation='destination-out';for(let i=0;i<130;i++){const side=r()<.5?r()*30:n-r()*30;g.fillStyle=`rgba(0,0,0,${.25+r()*.5})`;g.beginPath();g.arc(side,r()*n,1+r()*5,0,7);g.fill()}g.globalCompositeOperation='source-atop';for(let i=0;i<240;i++){const v=r()<.5?190:255;g.fillStyle=`rgb(${v},${v},${v})`;g.beginPath();g.arc(r()*n,r()*n,.6+r()*1.8,0,7);g.fill()}});
 pathT.wrapT=THREE.RepeatWrapping;
 const pathM=new THREE.MeshBasicMaterial({map:pathT,color:0x9a6c40,transparent:true,opacity:.42,depthWrite:false});
 const flat=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);
 const root=new THREE.Group();A.S.add(root);
 const smoke=Array.from({length:14},(_,i)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:A.PT,color:0xbdb4a8,transparent:true,depthWrite:false,opacity:0}));s.userData.t=i/14;A.S.add(s);return s});
 const flames=Array.from({length:40},()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:A.PT,color:0xff9a2e,transparent:true,depthWrite:false,opacity:0,blending:THREE.AdditiveBlending}));s.visible=false;s.userData.l=0;A.S.add(s);return s});let fi=0;
 const beam=new THREE.Mesh(flat,new THREE.MeshBasicMaterial({map:lightT,color:0xeaf4ff,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));beam.renderOrder=4;beam.visible=false;A.S.add(beam);
 const shellM=new THREE.Mesh(new THREE.SphereGeometry(.22,8,6),new THREE.MeshBasicMaterial({color:0x1c1b18}));shellM.visible=false;A.S.add(shellM);
 // ---------- construir el decorado ----------
 function drop(){for(const it of items)A.props.remove(it);items=[];for(const h of heads){A.S.remove(h.g);A.sroot.remove(h.s)}heads=[];root.clear();glows=[];slotItems={};built=false}
 const add=(type,x,z,a=0,s=1)=>{const it=A.props.fx(type,x,z,a,s);items.push(it);return it};
 function head(type,x,z,scale,a){const g=new THREE.Group(),sh=new THREE.Group();for(const m of A.props.types[type].meshes){const o=new THREE.Mesh(m.geometry,m.material);o.frustumCulled=false;o.renderOrder=m.renderOrder;g.add(o)}const o=new THREE.Mesh(A.props.types[type].meshes[0].geometry,A.shm);o.frustumCulled=false;o.renderOrder=3;sh.add(o);for(const q of[g,sh]){q.position.set(x,1.42,z);q.scale.setScalar(scale);q.rotation.y=a}A.S.add(g);A.sroot.add(sh);return{g,s:sh}}
 function trapItem(sl){const b=st().slots[sl.id],[x,z]=wpos(sl);if(slotItems[sl.id]){A.props.remove(slotItems[sl.id]);items.splice(items.indexOf(slotItems[sl.id]),1);delete slotItems[sl.id]}
  if(!open(sl))return;const type=!b?'tslot':b.uses>0?'t_'+b.k:'t_gastada';slotItems[sl.id]=add(type,x,z,sl.a,b?1+(b.l-1)*.09:1)}
 function place(){drop();const b=st(),f=F();built=true;
  add('hq'+b.hq,...P(...HQPOS),0);
  for(let l=1;l<=b.hq;l++){for(const[t,x,z,a]of DECOR[l])add(t,...P(x,z),a);for(const[x,z,r,fire]of GLOWS[l]){const m=new THREE.Mesh(flat,new THREE.MeshBasicMaterial({map:lightT,color:fire?0xff9a40:0xffbc66,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));m.position.set(f.x+x,.05,f.z+z);m.scale.setScalar(r*2.2);m.renderOrder=4;m.visible=false;root.add(m);glows.push({m,fire,p:Math.random()*6})}}
  pathM.opacity=.2+b.hq*.045;for(const[x0,z0,x1,z1,w0]of PATHS.slice(0,2+Math.ceil(b.hq*1.25))){const w=w0*(.72+b.hq*.07);const dx=x1-x0,dz=z1-z0,len=Math.hypot(dx,dz),g=new THREE.PlaneGeometry(w,len).rotateX(-Math.PI/2),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setY(i,uv.getY(i)*len/4);const m=new THREE.Mesh(g,pathM);m.position.set(f.x+(x0+x1)/2,.018+Math.random()*.004,f.z+(z0+z1)/2);m.rotation.y=Math.atan2(dx,dz);m.renderOrder=1;root.add(m)}
  {const g=new THREE.CircleGeometry(4.6,28).rotateX(-Math.PI/2),m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:lightT,color:0x8a5c34,transparent:true,opacity:.55,depthWrite:false}));m.position.set(f.x,.016,f.z);m.scale.setScalar(1.35);m.renderOrder=1;root.add(m);m.userData.dirt=true}
  for(const sl of TSLOT)trapItem(sl);
  for(const sl of MSLOT){if(!open(sl))continue;const q=b.slots[sl.id],[x,z]=wpos(sl);if(!q){add('mslot',x,z,0);continue}add('m_base',x,z,0);const a=Math.atan2(-sl.z,sl.x);heads.push({id:sl.id,x,z,a,cd:Math.random(),...head(HEAD[q.k],x,z,1+(q.l-1)*.11,a)});for(let i=1;i<q.l;i++)add('crate',x+1.5,z+(i-1)*.9-.3,i,.45)}
  // andamios en las obras en marcha
  for(const j of b.jobs){const p=j.k==='hq'?[HQPOS[0],HQPOS[1]+1.7]:j.k==='side'?[SIDEMID[j.i][0],SIDEMID[j.i][1]+[1.9,0,-1.9,0][j.i]]:[slot(j.id).x,slot(j.id).z];add('scaffold',...P(...p),j.k==='side'&&j.i%2?Math.PI/2:0,j.k==='slot'?.55:j.k==='hq'?1.15:1)}}
 // ---------- obras ----------
 const maxJobs=()=>2+(game.hasBuilder()?1:0);
 const same=(a,b)=>a.k===b.k&&a.i===b.i&&a.id===b.id;
 const job=t=>st().jobs.find(j=>same(j,t));
 const cost=c=>game.costOf(c,0);
 function why(target,to,c,hqNeed){const b=st();if(job(target))return'En obras';if(b.jobs.length>=maxJobs())return'Tus manos están ocupadas: espera a que acabe una obra';if(hqNeed>b.hq)return'Requiere Puesto de Mando nivel '+hqNeed;if(c&&!game.can(c))return'Faltan materiales';return null}
 function offerHQ(){const b=st(),n=b.hq+1,d=HQ[n],t={k:'hq'};if(!d)return{lvl:b.hq,max:true,job:null};const c=cost(d.cost);let w=why(t,n,c,0);if(!job(t)&&(d.done===1?!game.rg(0).done&&!S().island:game.doneCount()<d.done&&!S().island))w=d.need;return{lvl:b.hq,next:n,def:d,cost:c,why:w,job:job(t),target:t,time:d.time}}
 function offerSide(i){const b=st(),l=b.side[i],n=l+1,d=WALL[n],t={k:'side',i};if(!d)return{lvl:l,max:true,job:null};const c=cost(d.cost);return{lvl:l,next:n,def:d,cost:c,why:why(t,n,c,n),job:job(t),target:t,time:d.time}}
 // opciones de un hueco: construir (si esta vacio) o mejorar
 function offerSlot(id){const sl=slot(id),b=st(),q=b.slots[id],T_=sl.trap?TRAP:MACH,t={k:'slot',id},j=job(t);if(!open(sl))return{sl,locked:true,need:(sl.trap?HQ.findIndex(h=>h&&h.traps>sl.i):HQ.findIndex(h=>h&&h.machines>sl.i)),opts:[]};
  if(!q){return{sl,job:j,opts:Object.entries(T_).map(([k,d])=>{const c=cost(d.cost);return{k,d,cost:c,why:why(t,1,c,d.hq),to:1,target:t,time:sl.trap?12:30}})}}
  const d=T_[q.k],opts=[];if(q.l<3){const c=cost(Object.fromEntries(Object.entries(d.cost).map(([r,n])=>[r,Math.ceil(n*(.6+q.l*.35))])));opts.push({k:q.k,d,cost:c,why:why(t,q.l+1,c,Math.min(5,d.hq+q.l-(sl.trap?0:0))),to:q.l+1,target:t,time:sl.trap?16:40})}return{sl,q,d,job:j,opts,rearm:sl.trap?rearmCost(id):null}}
 function start(o){const w=o.target.k==='hq'?offerHQ().why:o.target.k==='side'?offerSide(o.target.i).why:offerSlot(o.target.id).opts.find(p=>p.k===o.k)?.why;if(w){A.say(w);return false}if(!game.pay(o.cost))return false;if(S().plans>0)S().plans--;const dur=Math.round(o.time*(game.hasBuilder()?.6:1));st().jobs.push({...o.target,to:o.next||o.to,type:o.k,left:dur,dur});place();A.play('F1_equip',.7);game.save();return true}
 const jobName=j=>j.k==='hq'?'Puesto de Mando nivel '+j.to:j.k==='side'?WALL[j.to].n+' · lado '+SIDES[j.i].toLowerCase():(slot(j.id).trap?TRAP:MACH)[j.type].n+(j.to>1?' nivel '+j.to:'');
 function finish(j){const b=st();b.jobs.splice(b.jobs.indexOf(j),1);b.did=1;if(j.k==='hq'){b.hq=j.to}else if(j.k==='side'){b.side[j.i]=j.to;if(S().wall?.s)S().wall.s[j.i]=null}else{const sl=slot(j.id);b.slots[j.id]=sl.trap?{k:j.type,l:j.to,uses:TRAP[j.type].uses[j.to-1]}:{k:j.type,l:j.to,acc:0}}
  place();A.refuge.place();A.say('Obra terminada: '+jobName(j));A.play('F1_rel3',.8);game.prog.addXp(j.k==='hq'?300:100);if(j.k==='hq')A.ui.banner(HQ[b.hq].n,'Tu refugio sube a nivel '+b.hq);game.save()}
 function jobs(dt){const b=st();let near=false;for(const j of[...b.jobs]){j.left-=dt;if(j.left<=0)finish(j);else near=true}
  if(near){hamT-=dt;if(hamT<=0){hamT=.55+Math.random()*.5;const j=b.jobs[Math.random()*b.jobs.length|0];if(j){const p=j.k==='hq'?HQPOS:j.k==='side'?SIDEMID[j.i]:[slot(j.id).x,slot(j.id).z],[x,z]=P(...p),[fx,fz]=A.focus(),d=Math.hypot(x-fx,z-fz);if(d<34){A.play('IMP_ground',.22*(1-d/34),0,.35);A.emit(x+(Math.random()-.5)*3,z+(Math.random()-.5)*2,false,.35)}}}}}
 let hamT=0;
 function offline(mins){if(S().base||S().built.muro||S().built.torreta)for(const j of st().jobs)j.left-=mins*60}
 function rushAll(){for(const j of st().jobs)j.left=0}
 // ---------- trampas ----------
 function rearmCost(id){const q=st().slots[id];if(!q||!TRAP[q.k])return null;const d=TRAP[q.k],max=d.uses[q.l-1],miss=1-q.uses/max;if(miss<=0)return null;const o={};for(const r in d.cost)o[r]=Math.ceil(d.cost[r]*.5*miss);return o}
 function rearm(id){const c=rearmCost(id);if(!c)return false;if(!game.pay(c))return false;const q=st().slots[id];q.uses=TRAP[q.k].uses[q.l-1];trapItem(slot(id));return true}
 function rearmAllCost(){const o={};for(const sl of TSLOT){const c=st().slots[sl.id]&&rearmCost(sl.id);if(c)for(const r in c)o[r]=(o[r]||0)+c[r]}return Object.keys(o).length?o:null}
 function rearmAll(){let n=0;for(const sl of TSLOT)if(st().slots[sl.id]&&rearm(sl.id))n++;return n}
 const alive=()=>A.HORDE.filter(u=>A.isAlive(u)&&u.Z.rise===null&&u.Z.y>-.9);
 function traps(dt,Z){const b=st();for(const sl of TSLOT){const q=b.slots[sl.id];if(!q||q.uses<=0||job({k:'slot',id:sl.id}))continue;tcd[sl.id]=(tcd[sl.id]||0)-dt;const d=TRAP[q.k],l=q.l-1,[x,z]=wpos(sl),r=d.r*(1+l*.09);
   for(const u of Z){if(q.uses<=0)break;if(Math.abs(u.Z.x-x)>r+1||Math.abs(u.Z.z-z)>r+1||Math.hypot(u.Z.x-x,u.Z.z-z)>r)continue;
    if(q.k==='estacas'||q.k==='alambre'){const m=seen.get(u)||seen.set(u,{}).get(u);if((m[sl.id]||0)>T){if(q.k==='alambre')u.Z.slow=.5;continue}m[sl.id]=T+(q.k==='alambre'?1.1:1.5);q.uses--;A.zHurt(u,d.dmg[l],q.k==='estacas'?.3:0,q.k==='alambre'?2.6:1.3)}
    else{if(tcd[sl.id]>0)break;q.uses--;
     if(q.k==='cepo'){tcd[sl.id]=1.3;A.zHurt(u,d.dmg[l],4+l,0);A.play('IMP_metal',.5,0,.1)}
     else if(q.k==='foso'){tcd[sl.id]=1.7;A.zHurt(u,d.dmg[l],2,0);A.play('IMP_wood',.6,0,.15);for(let i=0;i<5;i++)A.emit(x,z,false,.8)}
     else if(q.k==='mina'){tcd[sl.id]=3;A.explode(x,z,3.8,0,'EXP_frag');for(const o of Z)if(A.isAlive(o)&&Math.hypot(o.Z.x-x,o.Z.z-z)<4)A.zHurt(o,d.dmg[l],1.2,0)}
     else if(q.k==='fuego'){tcd[sl.id]=7;A.foes.pool(x,z,3,5+l)}
     break}}
   if(q.uses<=0){q.uses=0;trapItem(sl);if(near(95))A.ui.toast(d.n+' del lado '+SIDES[sl.side].toLowerCase()+': gastadas')}}}
 // ---------- maquinas ----------
 const near=r=>{const f=F(),p=A.focus();return Math.hypot(p[0]-f.x,p[1]-f.z)<r};
 function flame(x,y,z,vx,vz){const s=flames[fi=(fi+1)%flames.length];s.visible=true;s.userData={l:1,vx,vz};s.position.set(x,y,z)}
 function lowAmmo(q){if((warned[q.k]||0)<T){warned[q.k]=T+75;A.ui.toast(MACH[q.k].n+': sin '+({balas:'balas',madera:'madera',gasolina:'gasolina',pesada:'munición pesada'})[MACH[q.k].ammo])}}
 // la municion sale del almacen; las fracciones se acumulan
 function feed(q,n){const r=MACH[q.k].ammo;q.acc=(q.acc||0)+n;while(q.acc>=1){if(S().res[r]<1){q.acc=0;lowAmmo(q);return false}S().res[r]--;q.acc--}if(S().res[r]<1&&n<1){lowAmmo(q);return false}return true}
 let focoOn=0;
 function machines(dt,Z){const b=st(),night=A.nightK();focoOn=0;beam.visible=false;
  for(const h of heads){const q=b.slots[h.id];if(!q||q.k!=='foco'||night<.35||job({k:'slot',id:h.id}))continue;const d=MACH.foco;if(!feed(q,d.per*dt))continue;focoOn=1;let t=null,bd=d.range[q.l-1];for(const u of Z){const k=Math.hypot(u.Z.x-h.x,u.Z.z-h.z);if(k<bd){bd=k;t=u}}
   const tx=t?t.Z.x:h.x+Math.cos(h.a+Math.sin(T*.35)*1.2)*17,tz=t?t.Z.z:h.z-Math.sin(h.a+Math.sin(T*.35)*1.2)*17;h.bx=h.bx===undefined?tx:h.bx+(tx-h.bx)*Math.min(1,dt*3);h.bz=h.bz===undefined?tz:h.bz+(tz-h.bz)*Math.min(1,dt*3);turn(h,h.bx,h.bz,dt,6);beam.visible=true;beam.position.set(h.bx,.07,h.bz);beam.scale.setScalar(10+q.l);beam.material.opacity=.6*night;for(const u of Z)if(Math.hypot(u.Z.x-h.bx,u.Z.z-h.bz)<4.5)u.Z.slow=Math.max(u.Z.slow||0,.25)}
  const[px,pz]=A.focus(),f=F();
  for(const h of heads){const q=b.slots[h.id];if(!q||q.k==='foco'||job({k:'slot',id:h.id}))continue;const d=MACH[q.k],l=q.l-1,R=d.range[l]+(focoOn&&q.k!=='lanzallamas'?5:0);h.cd-=dt;
   let t=null,bs=1e9;for(const u of Z){const k=Math.hypot(u.Z.x-h.x,u.Z.z-h.z);if(k>R)continue;if(q.k==='mortero'&&(k<10||inCamp(u.Z.x,u.Z.z,2)||Math.hypot(u.Z.x-px,u.Z.z-pz)<9))continue;const s=Math.hypot(u.Z.x-f.x,u.Z.z-f.z)+k*.6;if(s<bs){bs=s;t=u}}
   if(!t){turn(h,h.x+Math.cos(Math.atan2(-(h.z-f.z),h.x-f.x)+Math.sin(T*.3+h.x)*.9)*9,h.z-Math.sin(Math.atan2(-(h.z-f.z),h.x-f.x)+Math.sin(T*.3+h.x)*.9)*9,dt,1.4);continue}
   const err=turn(h,t.Z.x,t.Z.z,dt,q.k==='mortero'?2.5:6);if(h.cd>0||err>.2)continue;if(!feed(q,d.per))continue;h.cd=d.cd[l];
   const ca=Math.cos(h.a),sa=-Math.sin(h.a),mx=h.x+ca*1.5,mz=h.z+sa*1.5;
   if(q.k==='torreta'||q.k==='ballesta'){const p=new THREE.Vector3(mx,1.78,mz),dir=new THREE.Vector3(t.Z.x-mx,-.2,t.Z.z-mz),len=dir.length();dir.divideScalar(len);A.tracer(p,dir,len);if(near(60))A.play(q.k==='torreta'?'F1_shot_02':'F1_dry',q.k==='torreta'?.22:.5,0,.2);A.npcShoot(mx,mz,t,d.k[l])}
   else if(q.k==='lanzallamas'){for(let i=0;i<3;i++){const a=h.a+(Math.random()-.5)*.35;flame(mx,1.6,mz,Math.cos(a)*(R*1.7),-Math.sin(a)*(R*1.7))}for(const u of Z){const dx=u.Z.x-h.x,dz=u.Z.z-h.z,k=Math.hypot(dx,dz);if(k<R&&Math.abs(A.wrap(Math.atan2(-dz,dx)-h.a))<.28&&A.isAlive(u))A.zHurt(u,d.k[l],0,0,true)}}
   else{shells.push({x0:mx,z0:mz,x:t.Z.x,z:t.Z.z,t:0,dur:1.15,dmg:d.k[l]});A.play('IMP_metal',.5,0,.1);for(let i=0;i<4;i++)A.emit(mx,mz,false,.9)}}}
 function turn(h,x,z,dt,k){const want=Math.atan2(-(z-h.z),x-h.x),d=A.wrap(want-h.a);h.a+=Math.max(-dt*k,Math.min(dt*k,d));h.g.rotation.y=h.s.rotation.y=h.a;return Math.abs(A.wrap(want-h.a))}
 function shellTick(dt){shellM.visible=false;for(let i=shells.length-1;i>=0;i--){const s=shells[i];s.t+=dt;const k=s.t/s.dur;if(k>=1){shells.splice(i,1);A.explode(s.x,s.z,4.6,s.dmg,'EXP_frag');continue}shellM.visible=true;shellM.position.set(s.x0+(s.x-s.x0)*k,2+Math.sin(k*Math.PI)*11,s.z0+(s.z-s.z0)*k)}}
 // ---------- asaltos ----------
 const defensePower=side=>{const b=st();let p=0;for(const sl of TSLOT){const q=b.slots[sl.id];if(q&&sl.side===side&&q.uses>0)p+=Math.min(6,q.uses*(8+TRAP[q.k].dmg[q.l-1])/160)}for(const sl of MSLOT){const q=b.slots[sl.id];if(q&&q.k!=='foco'&&S().res[MACH[q.k].ammo]>=1)p+=2+q.l*1.2;else if(q)p+=1}const w=A.refuge.sideStatus(side);if(w)p+=w.l*1.9*w.pct/100;if(b.hq>1)p+=(b.hq-1)*1.1;p+=Math.min(4,S().roster.filter(r=>r.job==='refugio').length)*.9;return p};
 function summon(side){const b=st(),s=side??(Math.random()*4|0);b.assault={side:s,t:150,phase:'warn',n:Math.round(6+b.hq*3+Math.min(8,S().day/2)),left:0,dur:0};b.core=100;A.ui.radio('Vega · radio',['Horda hacia el refugio. Vienen por el '+SIDES[s].toUpperCase()+'.','Tenemos un par de minutos. Revisa muros y trampas.']);A.ui.banner('Horda hacia el refugio','Llega por el '+SIDES[s].toLowerCase()+' · prepárate')}
 function spent(side,frac){const b=st();for(const sl of TSLOT){const q=b.slots[sl.id];if(q&&sl.side===side&&q.uses>0){q.uses=Math.floor(q.uses*(1-frac));trapItem(sl)}}for(const sl of MSLOT){const q=b.slots[sl.id];if(q){const r=MACH[q.k].ammo;S().res[r]=Math.max(0,S().res[r]-Math.round(MACH[q.k].per*18*frac))}}}
 function lose(){const b=st(),lost=[];for(const r of['comida','madera','chatarra']){const n=Math.floor(S().res[r]*.15);if(n){S().res[r]-=n;lost.push(n+' '+r)}}const o=S().roster.filter(r=>r.job==='refugio');let hurt='';if(o.length){const r=o[Math.random()*o.length|0];r.hp=Math.max(25,(r.hp||100)-50);r.loyalty=Math.max(0,r.loyalty-8);hurt=' '+r.name+' ha resultado herido.'}b.losses++;return(lost.length?'Se han llevado '+lost.join(', ')+'.':'')+hurt}
 function win(){const b=st(),o={monedas:30+b.hq*20,chatarra:10+b.hq*6,piezas:1+(b.hq>>1)};game.gain(o,true);game.prog.addXp(250);b.wins++;return'Botín: '+o.monedas+' monedas, '+o.chatarra+' chatarra, '+o.piezas+' piezas.'}
 function end(ok,text){const b=st();b.assault=null;b.next=560+Math.random()*320;b.core=100;for(const u of A.HORDE)if(u.Z.siege){u.Z.siege=u.Z.siege2=null}b.report={ok,text,day:S().day};game.save()}
 // si no estas, el asalto se resuelve con lo que dejaste montado
 function resolve(){const b=st(),a=b.assault,n=a.phase==='wave'?a.left+A.HORDE.filter(u=>A.isAlive(u)&&u.Z.siege).length:a.n;for(const u of A.HORDE)if(u.Z.on&&u.Z.siege)A.hideZ(u);const p=defensePower(a.side),ok=p>=n*.75,ratio=n/(p+1);A.refuge.batter(a.side,Math.max(.05,Math.min(.75,(ratio-.35)*.35)));spent(a.side,Math.min(.85,.25+ratio*.2));
  const text=ok?'El refugio ha aguantado el asalto por el '+SIDES[a.side].toLowerCase()+'. '+win():'Han entrado por el '+SIDES[a.side].toLowerCase()+'. '+lose();A.ui.radio('Vega · radio',[text]);end(ok,text)}
 function spawn(a){const f=F(),r=A.refuge.rect;for(let i=0;i<14;i++){const out=13+Math.random()*13;let along=Math.random();
   // los huecos de trampa estan en sus caminos naturales: la mayoria llega por ellos
   const T_=TSLOT.filter(q=>q.side===a.side&&st().slots[q.id]?.uses>0),via=T_.length&&Math.random()<.75?T_[Math.random()*T_.length|0]:null,ew=a.side===1||a.side===3,va=via?(ew?via.z:via.x)+(Math.random()-.5)*2.4:0;if(via)along=ew?(va-r[2])/(r[3]-r[2]):(va-r[0])/(r[1]-r[0]);let x,z;if(a.side===0){x=r[0]+along*(r[1]-r[0]);z=r[2]-out}else if(a.side===2){x=r[0]+along*(r[1]-r[0]);z=r[3]+out}else{z=r[2]+along*(r[3]-r[2]);x=a.side===1?r[1]+out:r[0]-out}x+=f.x;z+=f.z;if(i<9&&A.onScreen(x,z,1.2))continue;
   const u=A.spawnAt(null,x,z,'walk');if(!u)continue;const segs=A.refuge.segs.filter(s=>s.side===a.side),h=P(HQPOS[0]+(Math.random()-.5)*4,HQPOS[1]+4+Math.random()*2);
   let g=h,g2=null;if(segs.length){const near_=via?[...segs].sort((p,q)=>Math.abs((ew?p.pz-f.z:p.px-f.x)-va)-Math.abs((ew?q.pz-f.z:q.px-f.x)-va)):null,s=near_?near_[Math.random()*Math.min(2,near_.length)|0]:segs[Math.random()*segs.length|0];g=[s.px+[0,-1.8,0,1.8][a.side],s.pz+[1.8,0,-1.8,0][a.side]];g2=h}
   Object.assign(u.Z,{siege:g,siege2:g2,home:null,pose:'wander',inv:null,a:Math.atan2(-(g[1]-z),g[0]-x)});return true}return false}
 function assault(dt){const b=st(),a=b.assault;
  if(!a){if(A.story.guided||!game.rg(0).done&&!S().island||game.defense)return;if((b.next-=dt)<=0)summon();return}
  const f=F(),p=A.focus(),d=Math.hypot(p[0]-f.x,p[1]-f.z);
  if(a.phase==='warn'){const was=a.t;a.t-=dt;if(was>45&&a.t<=45)A.ui.radio('Vega · radio',['Menos de un minuto. Por el '+SIDES[a.side].toLowerCase()+'.']);if(a.t<=0){if(d>100){resolve();return}a.phase='wave';a.left=a.n;a.sp=0;a.dur=0;b.core=100;A.ui.banner('¡Ya están aquí!','Defiende el lado '+SIDES[a.side].toLowerCase())}return}
  if(d>135){resolve();return}a.dur+=dt;a.sp-=dt;const mine=A.HORDE.filter(u=>A.isAlive(u)&&u.Z.siege);
  if(a.left>0&&a.sp<=0&&mine.length<11){a.sp=.75;if(spawn(a))a.left--}
  let inside=0;for(const u of mine)if(Math.hypot(u.Z.x-f.x-HQPOS[0],u.Z.z-f.z-HQPOS[1])<7.5)inside++;b.core=Math.max(0,b.core-Math.min(5,inside)*dt*1.15);
  if(b.core<=0){const t='El Puesto de Mando ha caído. '+lose();A.clearEnemies();A.refuge.batter(a.side,.5);A.ui.banner('Asalto perdido','Tu gente se ha replegado. La partida sigue');A.ui.radio('Vega · radio',[t]);end(false,t);return}
  if(a.left<=0&&(!mine.length||a.dur>260)){const t='Asalto rechazado. '+win();A.ui.banner('Asalto rechazado',t.slice(19));end(true,t)}}
 function target(){const a=S().base?.assault;if(!a)return null;const f=F(),m=SIDEMID[a.side];if(a.phase==='warn')return{text:'Horda por el '+SIDES[a.side].toLowerCase()+' en '+Math.ceil(a.t)+' s · vuelve al refugio',x:f.x+m[0],z:f.z+m[1],urgent:true};const n=a.left+A.HORDE.filter(u=>A.isAlive(u)&&u.Z.siege).length;return{text:'Defiende el lado '+SIDES[a.side].toLowerCase()+' · quedan '+n+(st().core<100?' · Puesto de Mando '+Math.ceil(st().core)+' %':''),x:f.x+m[0],z:f.z+m[1],urgent:true}}
 // ---------- bucle ----------
 function tick(dt){if(!built||!game.started)return;jobs(dt);assault(dt);if(!near(110)){beam.visible=false;return}const Z=alive();traps(dt,Z);machines(dt,Z);shellTick(dt)}
 // vida del campamento: luces, humo y llamas (tambien con el juego en pausa)
 function fx(dt,t){T=t;if(!built)return;const f=F(),n=A.nightK(),on=near(120);for(const g of glows){g.m.visible=on&&n>.04;if(g.m.visible)g.m.material.opacity=n*(g.fire?.62+.07*Math.sin(t*9+g.p)+.05*Math.sin(t*23):.4+.015*Math.sin(t*5+g.p))}
  pathM.color.set(0x9a6c40).multiply(A.U.tint.value);for(const m of root.children)if(m.userData.dirt)m.material.color.set(0x8a5c34).multiply(A.U.tint.value);
  for(const s of smoke){s.visible=on;if(!on)continue;const u=s.userData;u.t=(u.t+dt*.13)%1;const k=u.t;s.position.set(f.x+Math.sin(k*5+u.t*3)*.18+k*k*2.2,1.1+k*6.5,f.z-k*k*.7);s.scale.setScalar(.45+k*2.1);s.material.opacity=Math.sin(Math.min(1,k*2.4)*1.57)*(1-k)*.34;s.material.color.set(0xbdb4a8).multiply(A.U.tint.value)}
  for(const s of flames){if(!s.visible)continue;const u=s.userData;u.l-=dt*1.9;if(u.l<=0){s.visible=false;continue}s.position.x+=u.vx*dt*u.l;s.position.z+=u.vz*dt*u.l;s.position.y+=dt*.5;s.scale.setScalar(.35+(1-u.l)*2);s.material.opacity=Math.min(1,u.l*1.5)*.85;s.material.color.setHSL(.04+u.l*.09,1,.55)}}
 // para medir: el refugio con todo puesto
 function demo(){const b=st();b.hq=5;b.side=[5,5,5,5];S().wall=null;const T_=['estacas','alambre','cepo','foso','mina','fuego'],M=['torreta','lanzallamas','ballesta','foco'];TSLOT.forEach((s,i)=>b.slots[s.id]={k:T_[i%6],l:1+i%3,uses:TRAP[T_[i%6]].uses[i%3]});MSLOT.forEach((s,i)=>b.slots[s.id]={k:M[i],l:3,acc:0});b.jobs=[];b.assault=null;b.next=9999;Object.assign(S().res,{balas:900,madera:900,gasolina:30,pesada:90});A.refuge.place();place()}
 return{st,hq,place,tick,fx,offline,rushAll,demo,inCamp,open,slot,wpos,offerHQ,offerSide,offerSlot,start,job,jobName,rearm,rearmCost,rearmAll,rearmAllCost,summon,target,defensePower,P,SIDEMID,maxJobs}}
