// poblacion de zombis: grupos fijos que ya estan en la isla, zonas que se quedan limpias, nidos, mar, ruido y hordas de paso.
// tambien sus sentidos: ven sobre todo de frente, oyen, sospechan, investigan, persiguen y te pierden
import {G,RN,region,land,roadDist} from './geo.js';
// por region: grupos y tamano minimo y maximo
export const DENS=[[9,2,3],[12,2,4],[12,4,6],[11,3,5],[11,4,6],[11,4,7],[10,5,8]];
const ON=48,CAP=10;
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
// ---------- sentidos ----------
// c: objetivo, distancia, tapado, alcance de vista y como se mueve el jugador
export function sense(Z,dt,c){const{tx,tz,d}=c;let started=false;
 if(c.force||Z.alert>0){if(!Z.chase)started=true;Z.chase=true;Z.lost=0;Z.ls=[tx,tz];return started}
 const aim=Math.atan2(-(tz-Z.z),tx-Z.x),ang=Math.abs(wrap(aim-Z.a)),R=c.range;
 if(Z.chase){if(!c.hidden&&d<Math.max(8,R*1.5)){Z.lost=0;Z.ls=[tx,tz]}else if((Z.lost=(Z.lost||0)+dt)>3||d>Math.max(14,R*2.2)){Z.chase=false;Z.inv=Z.ls||[tx,tz];Z.invT=7;Z.sus=.4}return false}
 const cone=ang<1.05?1.15:ang<2.1?.55:.2,see=!c.hidden&&d<Math.max(2.4,R*cone)&&(!c.human||d<16),hear=!see&&d<c.hear;
 if(see){Z.sus=(Z.sus||0)+dt/(.3+1.6*Math.min(1,d/(R*1.15)))*(Z.pose==='lie'?.5:1);if(Z.sus>=1||d<2.6){Z.chase=true;Z.lost=0;Z.ls=[tx,tz];Z.sus=1;started=true}}
 else if(hear){Z.sus=(Z.sus||0)+dt*.7;if(Z.sus>=1){Z.inv=[tx,tz];Z.invT=5;Z.sus=.5}}
 else Z.sus=Math.max(0,(Z.sus||0)-dt*.3);
 return started}
// que hace cuando no persigue: devuelve rumbo, velocidad y si esta agachado comiendo o tumbado
export function idle(Z,dt){const to=(x,z)=>Math.atan2(-(z-Z.z),x-Z.x);
 if(Z.inv){const q=Math.hypot(Z.inv[0]-Z.x,Z.inv[1]-Z.z);Z.invW=(Z.invW||0)+dt;if(q>1.6&&Z.invW<(Z.march?90:30))return{want:to(Z.inv[0],Z.inv[1]),v:Z.march?1.15:1.35,low:false};
  if((Z.invT-=dt)<=0){Z.inv=null;Z.invW=0;Z.march=false}return{want:Z.a+Math.sin((Z.invT||0)*2.3)*1.2,v:0,low:false}}
 if(Z.sus>.2&&Z.ls0)return{want:to(Z.ls0[0],Z.ls0[1]),v:0,low:false};
 const h=Z.home;if(h&&Math.hypot(h[0]-Z.x,h[1]-Z.z)>9)return{want:to(h[0],h[1]),v:.6,low:false};
 if(Z.pose==='eat'||Z.pose==='lie')return{want:Z.a,v:0,low:true};
 if((Z.wt-=dt)<=0){Z.wt=3+Math.random()*6;Z.wa=Math.random()*6.283;Z.step=Math.random()<(Z.pose==='wander'?.7:.15)}
 return{want:Z.wa,v:Z.step?.5:0,low:false}}
export function createPopulation(A,game){
 let groups=[],scan=0,noise=0,seaT=60,herdT=480,herd=null,snap=true,nestT={};
 const S=()=>{const s=game.S;if(!s.pop)s.pop={};return s},gkey=g=>G.idx+':'+g.id;
 const rec=g=>S().pop[gkey(g)];
 // ---------- reparto determinista ----------
 function place(){groups=[];nestT={};herd=null;snap=true;noise=0;herdT=420+Math.random()*240;seaT=60;const rf=A.props.refuge,taken=[];
  const add=(r,x,z,size,pose,tag)=>{const g={id:r+'.'+(tag||groups.length),r,x,z,go:null,goT:0,m:[]};let s=Math.abs(Math.floor(x*31+z*17))%2147483646+1;const R=()=>(s=s*16807%2147483647)/2147483647;R();
   for(let i=0;i<size;i++){let px=x,pz=z;for(let k=0;k<20;k++){const a=R()*6.283,q=i?1.6+R()*5:R()*2,u=x+Math.cos(a)*q,v=z+Math.sin(a)*q;if(land(u,v)>4&&!A.props.blocked(u,v,1)){px=u;pz=v;break}}
    if(pose==='eat'&&i<2){px=x+(i?-.95:.95);pz=z}g.m.push({i,hx:px,hz:pz,x:px,z:pz,u:null,type:null,pose:pose==='eat'?(i<2?'eat':'stand'):pose==='lie'?(R()<.7?'lie':'stand'):R()<.55?'wander':'stand',a:pose==='eat'&&i<2?(i?0:Math.PI):R()*6.283})}
   groups.push(g);taken.push([x,z]);return g};
  for(const c of game.chests.list)if(c.t>1){const g=add(c.r,c.x+3,c.z+3,c.t===3?4:2,'stand','c'+c.id);if(c.t===3)g.m[0].type='brute'}
  for(let r=0;r<7;r++){let s=(G.idx*5381+r*65537+977)%2147483646+1;const R=()=>(s=s*16807%2147483647)/2147483647;R();R();const[n,a,b]=DENS[r],c0=G.sites[r];
   for(let i=0;i<n;i++){let best=null,bs=-1e9;for(let k=0,found=0;k<300&&found<9;k++){const an=R()*6.283,q=8+Math.sqrt(R())*(k>200?240:180),x=c0[0]+Math.cos(an)*q,z=c0[1]+Math.sin(an)*q;if(region(x,z)!==r||land(x,z)<9||A.props.blocked(x,z,1.5)||Math.hypot(x-rf.x,z-rf.z)<(r?90:75))continue;
      let near=1e9;for(const t of taken)near=Math.min(near,Math.hypot(x-t[0],z-t[1]));if(near<(k>200?20:36))continue;found++;const sc=Math.min(A.props.near(x,z,6).length,3)*14+(roadDist(x,z)<9?18:0)+R()*30;if(sc>bs){bs=sc;best=[x,z]}}
     if(!best)continue;const p=R();add(r,best[0],best[1],a+Math.floor(R()*(b-a+1)),p<.16?'eat':p<.3?'lie':'mix',''+i)}}}
 // cuantos quedan en pie segun el momento de la historia y si la zona ya es tuya
 function quota(g){if(A.story.quiet)return 0;let n=g.m.length;if(A.story.guided)return g.r===0?Math.min(2,n):0;if(game.rg(g.r).done)return parseInt(g.id.split('.')[1],36)%5<2?Math.min(2,n):0;return n}
 const dead=(g,i)=>!!rec(g)?.d.includes(i);
 function kill(g,m){const s=S(),k=gkey(g),r=s.pop[k]||(s.pop[k]={d:[],day:s.day,wait:1+(Math.random()<.5?1:0)});if(!r.d.includes(m.i))r.d.push(m.i);r.day=s.day}
 // ---------- activar y retirar ----------
 const freeSlots=()=>{let n=0;for(const u of A.HORDE)if(!u.isBoss&&A.isAlive(u))n++;return CAP-n};
 function retire(far){let w=null,wd=far+14;const f=A.focus();for(const u of A.HORDE){const Z=u.Z;if(!A.isAlive(u)||!Z.pop||Z.chase||A.onScreen(Z.x,Z.z,3))continue;const d=Math.hypot(Z.x-f[0],Z.z-f[1]);if(d>wd){wd=d;w=u}}if(!w)return false;const m=w.Z.pop;m.x=w.Z.x;m.z=w.Z.z;m.u=null;A.hideZ(w);return true}
 function wake(g,m){if(!m.type)m.type=A.foes.pickKind(m.x,m.z);const u=A.spawnAt(m.type,m.x,m.z,'walk');if(!u)return false;const Z=u.Z;Object.assign(Z,{pop:m,group:g,home:[m.hx,m.hz],pose:m.pose,a:m.a,wa:m.a,alert:0});if(g.go){Z.inv=[g.go[0]+(Math.random()-.5)*5,g.go[1]+(Math.random()-.5)*5];Z.invT=7;Z.march=!!g.march}if(m.pose==='eat'&&!g.go&&!m.fed){m.fed=true;A.splat(g.x,g.z,.9);A.splat(g.x+.35,g.z+.45,.5);A.splat(g.x-.2,g.z-.5,.4)}m.u=u;return true}
 function sync(){for(const g of groups)for(const m of g.m){const u=m.u;if(!u)continue;const Z=u.Z;if(Z.pop!==m){m.u=null;continue}if(Z.dead!==null){kill(g,m);m.u=null;Z.pop=null;continue}if(!Z.on){m.u=null;Z.pop=null;continue}m.x=Z.x;m.z=Z.z;m.a=Z.a}}
 function activate(){const f=A.focus(),want=[];for(const g of groups){const d0=Math.hypot(g.m[0].x-f[0],g.m[0].z-f[1]);if(d0>ON+30)continue;const q=quota(g);for(const m of g.m){if(m.i>=q||m.u||dead(g,m.i))continue;const d=Math.hypot(m.x-f[0],m.z-f[1]);if(d<ON&&d>7&&(snap||!A.onScreen(m.x,m.z,1.6)))want.push([d,g,m])}}
  want.sort((a,b)=>a[0]-b[0]);for(const[d,g,m]of want){if(freeSlots()<=0&&!retire(d))break;wake(g,m)}snap=false}
 // las zonas limpias tardan uno o dos dias en volver a poblarse, y nunca contigo delante
 function recover(){const s=S(),f=A.focus();for(const g of groups){const r=rec(g);if(r&&s.day>=r.day+r.wait&&Math.hypot(g.x-f[0],g.z-f[1])>95){delete s.pop[gkey(g)];for(const m of g.m){m.x=m.hx;m.z=m.hz}}}}
 // ---------- ruido: los grupos cercanos vienen andando desde donde estaban ----------
 function call(x,z,r,max=2){const l=groups.filter(g=>!g.go&&quota(g)&&g.m.some((m,i)=>i<quota(g)&&!dead(g,i))).map(g=>[Math.hypot(g.x-x,g.z-z),g]).filter(([d])=>d<r).sort((a,b)=>a[0]-b[0]).slice(0,max);
  for(const[,g]of l){g.go=[x,z];g.goT=50;for(const m of g.m)if(m.u){m.u.Z.inv=[x+(Math.random()-.5)*6,z+(Math.random()-.5)*6];m.u.Z.invT=8;m.u.Z.invW=0}}return l.length}
 function heard(r){noise+=r/40;if(noise>7){noise=0;const[x,z]=A.focus();call(x,z,Math.max(70,r*2.2))}}
 function march(dt){for(const g of groups){if(!g.go){continue}g.goT-=dt;for(const m of g.m){if(m.u)continue;const t=g.goT>0?g.go:[m.hx,m.hz],dx=t[0]-m.x,dz=t[1]-m.z,q=Math.hypot(dx,dz);if(q>3){const nx=m.x+dx/q*1.2*dt,nz=m.z+dz/q*1.2*dt;if(land(nx,nz)>2.5){m.x=nx;m.z=nz;m.a=Math.atan2(-dz,dx)}}}
   if(g.goT<-60){g.go=null;g.march=false;for(const m of g.m)if(!m.u){m.x=m.hx;m.z=m.hz}}}}
 // el grupo se avisa entre si
 function alarm(Z){if(!Z.group)return;for(const m of Z.group.m){const u=m.u;if(!u||u.Z===Z||u.Z.chase||Math.hypot(u.Z.x-Z.x,u.Z.z-Z.z)>16)continue;u.Z.inv=[...Z.ls];u.Z.invT=6;u.Z.invW=0;u.Z.sus=.65}}
 // ---------- nidos: salen de ellos, con reserva limitada ----------
 function nests(dt){const f=A.focus();for(const n of A.foes.nests){if(!n.on)continue;const k=G.idx+':'+n.region+'.'+n.id,q=nestT[k]||(nestT[k]={res:7,t:2,re:0});if(q.res<7&&(q.re+=dt)>50){q.re=0;q.res++}
   const d=Math.hypot(n.x-f[0],n.z-f[1]);if(d>38||q.res<=0||(q.t-=dt)>0)continue;q.t=7+Math.random()*4;if(A.HORDE.filter(u=>A.isAlive(u)&&Math.hypot(u.Z.x-n.x,u.Z.z-n.z)<24).length>=4)continue;if(freeSlots()<=-1)continue;
   for(let i=0;i<8;i++){const a=Math.random()*6.283,u=A.spawnAt(null,n.x+Math.cos(a)*(2.8+Math.random()*1.5),n.z+Math.sin(a)*(2.8+Math.random()*1.5),'sand');if(u){q.res--;u.Z.home=[n.x,n.z];u.Z.pose='wander';u.Z.inv=[f[0],f[1]];u.Z.invT=5;break}}}}
 // ---------- mar y hordas de paso ----------
 function sea(dt){const f=A.focus(),r=region(...f);if((seaT-=dt)>0)return;const night=A.nightK()>.5;seaT=night?40+Math.random()*40:150+Math.random()*120;if((r!==0&&r!==5)||land(...f)>22)return;const rf=A.props.refuge;if(game.rg(0).done&&Math.hypot(f[0]-rf.x,f[1]-rf.z)<60)return;
  for(let i=0,n=night?1+(Math.random()*3|0):1;i<n&&freeSlots()>0;i++){const u=A.spawnAt(null,0,0,'sea',true);if(u){u.Z.inv=[f[0],f[1]];u.Z.invT=6}}}
 function herds(dt){const f=A.focus();if(!herd){if((herdT-=dt)>0)return;herdT=420+Math.random()*320;const rf=A.props.refuge;if(Math.hypot(f[0]-rf.x,f[1]-rf.z)<70||A.isAlive(A.foes.bossU())||game.defense)return;
    const a=Math.random()*6.283;herd={t:20,a,n:8};A.ui.radio('Vega · radio',['Veo una horda moviéndose cerca de ti. Tienes unos segundos.','Escóndete y déjala pasar, o prepárate.']);return}
  if((herd.t-=dt)>0)return;const dx=Math.cos(herd.a),dz=Math.sin(herd.a),goal=[f[0]+dx*60-dz*13,f[1]+dz*60+dx*13];
  for(let i=0;i<60&&herd.n>0;i++){const x=f[0]-dx*(36+Math.random()*12)-dz*(8+Math.random()*16),z=f[1]-dz*(36+Math.random()*12)+dx*(8+Math.random()*16);if(A.onScreen(x,z,1.6))continue;if(freeSlots()<=0&&!retire(Math.hypot(x-f[0],z-f[1])))break;const u=A.spawnAt(null,x,z,'walk');if(u){herd.n--;Object.assign(u.Z,{inv:[goal[0]+(Math.random()-.5)*10,goal[1]+(Math.random()-.5)*10],invT:3,march:true,home:null,pose:'wander',alert:0,a:Math.atan2(-(goal[1]-z),goal[0]-x)})}}
  if(herd.n<=0||herd.t<-6)herd=null}
 function tick(dt){sync();noise=Math.max(0,noise-dt*.45);march(dt);if(A.story.quiet||game.defense)return;if((scan-=dt)<=0){scan=.3;recover();activate()}nests(dt);if(!A.story.guided){sea(dt);herds(dt)}}
 return{place,tick,sync,call,heard,alarm,quota,get groups(){return groups},get herd(){return herd},forceHerd(){herdT=0},reset(){snap=true}}}
