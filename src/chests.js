// cofres fijos de cada isla: comun, poco comun, raro y epico. Sitio, aspecto y contenido propios
import * as THREE from 'three';
import {G,RN,region,land} from './geo.js';
import {ACC} from './progress.js';
import {WEAPONS} from './weapons.js';
import {chestModel,crateMaterial} from './crates.js';
export const TIERS=[{n:'común',N:'Común',c:'#d8cfb4',t:0,per:10,xp:10,refill:3},{n:'poco común',N:'Poco común',c:'#6fce5f',t:.8,per:5,xp:25,refill:3},{n:'raro',N:'Raro',c:'#4ea3ff',t:3,per:2,xp:80},{n:'épico',N:'Épico',c:'#b468ff',t:4,per:1,xp:200}];
export const EPIC=['magnum','subfusil','escopeta','semiauto','precision','lanzagranadas','ametralladora'];
export function createChests(A,game){
 const mat=crateMaterial(A.envT),MODELS=[0,1,2,3].map(chestModel);
 const root=new THREE.Group();A.S.add(root);
 const beamG=new THREE.CylinderGeometry(.16,.5,7,10,1,true);beamG.translate(0,3.5,0);
 const glowM=TIERS.map(t=>new THREE.SpriteMaterial({map:A.PT,color:new THREE.Color(t.c),transparent:true,depthWrite:false,opacity:.4}));
 const beamM=[2,3].map(i=>new THREE.MeshBasicMaterial({color:new THREE.Color(TIERS[i].c),transparent:true,opacity:.34,depthWrite:false,side:THREE.DoubleSide}));
 let list=[],scan=0,opening=null,guards=new Map();
 const S=()=>game.S,key=c=>G.idx+':'+c.id;
 const state=c=>{const d=S().chests[key(c)];if(d===undefined)return 0;if(TIERS[c.t].refill&&S().day>=d+TIERS[c.t].refill)return 0;return 1};
 // sitios deterministas: repartidos por la region, separados entre si y junto a restos cuando los hay
 function place(){for(const c of list)root.remove(c.g);list=[];guards.clear();opening=null;const taken=[];const rf=A.props.refuge;
  for(let r=0;r<7;r++){let s=(G.idx*7919+r*104729+12345)%2147483646+1;const R=()=>(s=s*16807%2147483647)/2147483647;R();R();const c0=G.sites[r];let n=0;
   for(const t of[3,2,1,0])for(let i=0;i<TIERS[t].per;i++){let best=null,bs=-1e9;
    for(let k=0,found=0;k<500&&found<(t<2?14:8);k++){const a=R()*6.283,dist=12+Math.sqrt(R())*(k>300?230:170),x=c0[0]+Math.cos(a)*dist,z=c0[1]+Math.sin(a)*dist;if(region(x,z)!==r||land(x,z)<9||A.props.blocked(x,z,1.5)||Math.hypot(x-rf.x,z-rf.z)<(t>1?110:42))continue;
     let near=1e9;for(const q of taken)near=Math.min(near,Math.hypot(x-q[0],z-q[1]));if(near<(k>350?9:t>1?55:22))continue;found++;const props=A.props.near(x,z,5).length;
     const sc=(t<2?Math.min(props,3)*12+Math.min(near,60)*.4:Math.min(near,150)*.5+Math.min(dist,150)*.3+Math.min(props,2)*5)+R()*8;if(sc>bs){bs=sc;best=[x,z]}}
    if(!best)continue;taken.push(best);const m=MODELS[t],g=new THREE.Group(),lid=new THREE.Group(),lm=new THREE.Mesh(m.lid,mat);g.add(new THREE.Mesh(m.body,mat));lid.position.set(0,m.h,-m.d/2);lid.add(lm);g.add(lid);
    const glow=new THREE.Sprite(glowM[t]);glow.position.y=.75;glow.scale.setScalar(1.2+t*.35);g.add(glow);let beam=null;if(t>1){beam=new THREE.Mesh(beamG,beamM[t-2]);beam.scale.set(t===3?1:.6,t===3?1:.55,t===3?1:.6);g.add(beam)}
    g.scale.setScalar(1.22+t*.04);g.position.set(best[0],0,best[1]);g.rotation.y=R()*6.283;g.visible=false;root.add(g);list.push({id:r+'.'+(n++),r,t,x:best[0],z:best[1],g,lid,glow,beam,open:false})}}
  for(const c of list)refresh(c,true)}
 function refresh(c,snap){c.open=!!state(c);c.glow.visible=!c.open;if(c.beam)c.beam.visible=!c.open;if(snap)c.lid.rotation.x=c.open?-1.9:0}
 const guarded=c=>c.t>1&&A.HORDE.some(u=>A.isAlive(u)&&Math.hypot(u.Z.x-c.x,u.Z.z-c.z)<(c.t===3?16:11));
 function wake(c){if(c.t<3||c.open||guards.get(c.id))return;guards.set(c.id,true);A.ui.radio('Vega · radio',['Hay algo valioso ahí… y no está solo.']);return;}
 // ---------- contenido ----------
 const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
 const extra=()=>{const s=S(),o=[{medicina:1},{gasolina:1},{granadas:1},{humo:1},{piezas:1}];if(s.weapons.some(w=>WEAPONS[w].ammo==='cartuchos'))o.push({cartuchos:8});if(s.weapons.some(w=>WEAPONS[w].ammo==='pesada'))o.push({pesada:5});return pick(o)};
 const add=(o,x)=>{for(const k in x)o[k]=(o[k]||0)+x[k];return o};
 function giveAcc(){const s=S(),k=pick(Object.keys(ACC));s.acc[k]++;return ACC[k][0]}
 function loot(c){const s=S(),P=A.prog,res={},got=[],mats=1+P.perk('carronero')*.15+(s.up.mochila||0)*.15+(A.humans.team().some(h=>h.skill==='explorador')?.15:0),lean=s.chests[key(c)]!==undefined?.6:1;
  if(c.t===0){for(let i=0;i<2;i++)add(res,pick([{chatarra:rnd(4,10)*mats},{madera:rnd(5,10)*mats},{comida:rnd(2,4)},{monedas:rnd(3,8)}]));if(Math.random()<.3)add(res,{balas:rnd(8,16)})}
  else if(c.t===1){add(res,{balas:rnd(22,40),chatarra:rnd(7,13)*mats});add(res,extra());if(Math.random()<.35)add(res,extra())}
  else if(c.t===2){add(res,{piezas:Math.round(rnd(3,5)),monedas:rnd(35,60),balas:rnd(30,50)});add(res,extra());got.push(giveAcc());if(Math.random()<.5){s.plans++;got.push('Plano (mitad de materiales en tu próxima obra)')}}
  else{const w=EPIC[c.r];if(!s.weapons.includes(w)){s.weapons.push(w);s.mags[w]=P.stats(w).mag;const am=WEAPONS[w].ammo;if(am)add(res,{[am]:am==='balas'?70:am==='pesada'?12:am==='granadas'?4:18});got.push('ARMA NUEVA: '+WEAPONS[w].n)}else{got.push(giveAcc(),giveAcc());P.weaponXp(w,260)}got.push(giveAcc());add(res,{piezas:6,monedas:90})}
  if(lean<1)for(const k in res)res[k]*=lean;for(const k in res)res[k]=Math.max(1,Math.round(res[k]));return{res,got}}
 function finish(c){const{res,got}=loot(c),T=TIERS[c.t];S().chests[key(c)]=S().day;refresh(c);game.gain(res,c.t===3);if(got.length){if(c.t===3)A.ui.banner('Cofre épico',got.join(' · '),6500);else A.ui.toast(got.join(' · '))}A.prog.addXp(T.xp);A.play(c.t>1?'F1_rel3':'F1_equip',c.t>1?.9:.5);if(c.t>1)game.save()}
 function interaction(){if(opening||A.story.guided)return null;const W=A.W;if(!W.on)return null;for(const c of list)if(!c.open&&Math.hypot(W.x-c.x,W.z-c.z)<2.2){const T=TIERS[c.t];
   return{label:'△ Abrir cofre '+T.n,run(){if(guarded(c)){A.ui.toast('Acaba primero con los muertos que lo guardan');return}const dur=T.t*(1-A.prog.perk('cerrajero')*.25);if(dur<.05)finish(c);else opening={c,t:0,dur,x:W.x,z:W.z,hp:A.H.hp,n:0}}}}return null}
 function tick(dt,T){const f=A.focus(),s=S();if((scan-=dt)<=0){scan=.5;for(const c of list){const d=Math.hypot(f[0]-c.x,f[1]-c.z);c.g.visible=d<95&&!A.story.guided;if(!c.g.visible)continue;if(!!state(c)!==c.open)refresh(c,true);if(d<28){s.found||(s.found={});s.found[key(c)]=1;wake(c)}else if(d>80)guards.delete(c.id)}}
  for(let i=2;i<4;i++)glowM[i].opacity=.35+.2*Math.sin(T*2.6+i);glowM[0].opacity=.42;glowM[1].opacity=.45;
  for(const c of list)if(c.g.visible&&c.open&&c.lid.rotation.x>-1.9)c.lid.rotation.x=Math.max(-1.9,c.lid.rotation.x-dt*5);
  if(opening){const o=opening,W=A.W;if(!W.on||Math.hypot(W.x-o.x,W.z-o.z)>.9||A.H.hp<o.hp-.5){opening=null;A.ui.progress(null);A.ui.toast('Has dejado de forzar el cofre');return}o.hp=A.H.hp;o.t+=dt;if(o.c.t>1&&(o.n-=dt)<=0){o.n=1;game.noise(34);A.play('F1_rel1',.45)}A.ui.progress(o.t/o.dur,'Abriendo cofre '+TIERS[o.c.t].n);if(o.t>=o.dur){opening=null;A.ui.progress(null);finish(o.c)}}}
 // lo que se ensena en el mapa: lo que ya has visto, lo que revela el olfato o la radio, y el epico de una zona conquistada
 function visible(){const s=S(),o=A.prog.perk('olfato'),radio=s.built.radio,f=A.focus();if(A.story.guided)return[];return list.filter(c=>!state(c)&&(s.found?.[key(c)]||c.t===3&&(o>=3||game.rg(c.r).done)||c.t===2&&(o>=2||radio)||c.t<2&&(radio||o>=1&&Math.hypot(f[0]-c.x,f[1]-c.z)<120)))}
 const count=r=>{const l=list.filter(c=>c.r===r);return[l.filter(c=>state(c)).length,l.length]};
 return{place,tick,interaction,visible,count,get list(){return list}}}
