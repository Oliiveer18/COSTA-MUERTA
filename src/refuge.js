// muralla del refugio por lados y tramos (valla, empalizada, chatarra, hormigon, electrificada), puertas que se abren solas, torres con vigias y reparaciones
import * as THREE from 'three';
const X0=-30,X1=22,Z0=-17,Z1=27,SEG=4.4;
const GATES=[{x:-9,z:Z1,w:8,out:1,main:true},{x:0,z:Z0,w:4,out:-1}];
const TOWERS=[[-16.2,24.2,0],[19.2,-14.2,0]];
export const MAXHP=[0,70,140,260,450,600];
export const WMAT=[null,'madera','madera','chatarra','chatarra','chatarra'];
export const SIDES=['Norte','Este','Sur','Oeste'];
const PAL=['','pal0','pal1','pal2','pal3','pal4'],PER=[0,14,14,16,20,22];
export function createRefuge(A,game){
 let segs=[],extra=[],gates=[],lvl=0,warnT=0,saveHp=0,fixer=null,zapT=0;
 const F=()=>A.props.refuge,lv=i=>game.S.base?.side[i]||0,level=()=>Math.max(0,lv(0),lv(1),lv(2),lv(3));
 // vida de cada tramo, guardada por lado para que mejorar uno no toque los demas
 const hpOf=()=>{const S=game.S;if(!S.wall||!S.wall.s)S.wall={s:[null,null,null,null]};for(let i=0;i<4;i++){const n=segs.filter(q=>q.side===i).length,c=S.wall.s[i];if(n&&(!c||c.l!==lv(i)||c.hp.length!==n))S.wall.s[i]={l:lv(i),hp:Array(n).fill(MAXHP[lv(i)])}}return S.wall.s};
 const H=g=>hpOf()[g.side].hp[g.k],setH=(g,v)=>{hpOf()[g.side].hp[g.k]=v},maxOf=g=>MAXHP[lv(g.side)];
 const inside=(x,z,m=0)=>{if(!lvl)return false;const f=F(),u=x-f.x,v=z-f.z;return u>X0-m&&u<X1+m&&v>Z0-m&&v<Z1+m};
 function runs(){const out=[];const side=(si,a,b,fix,vert,gs)=>{if(!lv(si))return;let cuts=gs.map(g=>[g.x-g.w/2-.25,g.x+g.w/2+.25]).sort((p,q)=>p[0]-q[0]),s=a,k=0;for(const[c0,c1]of[...cuts,[b,b]]){const len=c0-s;if(len>.5){const n=Math.ceil(len/SEG-.05),st=len/n;for(let i=0;i<n;i++){const t=s+(i+.5)*st,o=(i%2)*.025;out.push(vert?{side:si,k:k++,x:fix+o,z:t,a:fix<0?-Math.PI/2:Math.PI/2}:{side:si,k:k++,x:t,z:fix+o,a:fix<0?Math.PI:0})}}s=c1}};
  side(0,X0,X1,Z0,false,GATES.filter(g=>g.z===Z0));side(2,X0,X1,Z1,false,GATES.filter(g=>g.z===Z1));side(1,Z0,Z1,X1,true,[]);side(3,Z0,Z1,X0,true,[]);return out}
 function look(s,i){const hp=H(s),l=lv(s.side),t=hp<=0?'palx':PAL[l]+(hp<MAXHP[l]*.55?'d':'');if(s.t===t)return;if(s.it)A.props.remove(s.it);s.t=t;s.it=A.props.fx(t,s.px,s.pz,s.a);s.it.wall=i}
 function drop(){for(const s of segs)if(s.it)A.props.remove(s.it);for(const it of extra)A.props.remove(it);for(const g of gates){A.props.remove(g.col);for(const l of g.leaves){A.S.remove(l.m);A.sroot.remove(l.s)}}segs=[];extra=[];gates=[]}
 function place(){drop();lvl=level();const f=F(),hq=game.S.base?.hq||1;if(lvl){segs=runs().map(r=>({side:r.side,k:r.k,px:f.x+r.x,pz:f.z+r.z,a:r.a}));hpOf();segs.forEach(look);
  for(const d of GATES){const si=d.z===Z0?0:2,l=lv(si);if(!l)continue;const T=A.props.types[l>2?'doorsteel':'door'].meshes[0];const gx=f.x+d.x,gz=f.z+d.z,g={...d,px:gx,pz:gz,k:0,open:false,leaves:[]};g.col=A.props.fx(d.w>5?'col8':'col4',gx,gz,0);g.col.wall='gate';
   for(const s of[-1,1]){extra.push(A.props.fx('gatepost',gx+s*(d.w/2+.12),gz,0));const m=new THREE.Mesh(T.geometry,T.material),sh=new THREE.Mesh(T.geometry,A.shm);for(const o of[m,sh]){o.position.set(gx+s*d.w/2,0,gz);o.scale.set(d.w/8.15,l===1?.62:1,1);o.rotation.y=s<0?0:Math.PI}m.frustumCulled=sh.frustumCulled=false;sh.renderOrder=3;A.S.add(m);A.sroot.add(sh);g.leaves.push({m,s:sh,side:s})}
   gates.push(g)}
  for(const u of A.HORDE)if(u.Z.on&&inside(u.Z.x,u.Z.z))A.hideZ(u)}
  if(hq>1)for(const[x,z,a]of TOWERS)extra.push(A.props.fx('watch',f.x+x,f.z+z,a))}
 // la muralla tapa la vista a ras de suelo
 function blocks(x,z,tx,tz){if(!lvl||inside(x,z)===inside(tx,tz))return false;const dx=tx-x,dz=tz-z,d=Math.hypot(dx,dz)||1,h=A.props.hit(x,z,dx/d,dz/d,.2,d-.2,1.2,c=>c.it?.wall===undefined);return!!h}
 // para la gente: cruzar la muralla pasando por una puerta
 function route(x,z,tx,tz){if(!lvl)return[tx,tz];const a=inside(x,z),b=inside(tx,tz);if(a===b)return[tx,tz];let best=null,bd=1e9;for(const g of gates){const d=Math.hypot(x-g.px,z-g.pz)+Math.hypot(tx-g.px,tz-g.pz);if(d<bd){bd=d;best=g}}
  const near=[best.px,best.pz+best.out*(a?-2.2:2.2)],far=[best.px,best.pz+best.out*(a?2.4:-2.4)];return Math.abs(x-best.px)<best.w/2-.8&&Math.abs(z-best.pz)<3.2?far:near}
 function damage(i,d,u){if(!lvl)return;if(i==='gate')return;const g=segs[i];if(!g)return;const was=H(g);if(was<=0)return;setH(g,Math.max(0,was-d));look(g,i);A.play('IMP_ground',.4,0,.2);
  // la electrificada devuelve el golpe
  if(lv(g.side)===5&&u&&zapT<=0){zapT=.35;A.zHurt(u,26,1.4,0);for(let n=0;n<4;n++)A.emit(u.Z.x,u.Z.z,false,.5)}
  if(H(g)<=0)A.say('¡Un tramo de la muralla '+SIDES[g.side].toLowerCase()+' ha caído!');else if(warnT<=0){warnT=45;A.ui.radio('Vigía · radio',['¡Están golpeando la muralla '+SIDES[g.side].toLowerCase()+'!'])}}
 // golpe directo a un lado (asaltos resueltos sin estar presente)
 function batter(si,frac){const l=segs.map((g,i)=>[g,i]).filter(([g])=>g.side===si);for(const[g,i]of l){setH(g,Math.max(0,H(g)-maxOf(g)*frac*(.4+Math.random()*1.2)));look(g,i)}}
 function sideStatus(si){const l=segs.filter(g=>g.side===si);if(!l.length)return null;let hp=0,max=0,broken=0;for(const g of l){hp+=H(g);max+=maxOf(g);if(H(g)<=0)broken++}const miss=max-hp;return{l:lv(si),pct:Math.round(hp/max*100),miss,broken,cost:miss>0?{[WMAT[lv(si)]]:Math.max(1,Math.ceil(miss/PER[lv(si)]))}:null}}
 const status=()=>{if(!lvl)return null;let hp=0,max=0,broken=0;const cost={};for(let i=0;i<4;i++){const s=sideStatus(i);if(!s)continue;for(const g of segs.filter(g=>g.side===i)){hp+=H(g);max+=maxOf(g)}broken+=s.broken;if(s.cost)for(const r in s.cost)cost[r]=(cost[r]||0)+s.cost[r]}return{miss:max-hp,pct:max?Math.round(hp/max*100):100,broken,cost:max-hp>0?cost:null}};
 function repairSide(si){const s=sideStatus(si);if(!s?.cost||!game.pay(s.cost))return false;segs.forEach((g,i)=>{if(g.side===si){setH(g,maxOf(g));look(g,i)}});return true}
 function repairAll(){const st=status();if(!st?.cost||!game.pay(st.cost))return false;segs.forEach((g,i)=>{setH(g,maxOf(g));look(g,i)});return true}
 // un vecino repara poco a poco gastando material
 function worst(){let b=-1,bv=1;segs.forEach((g,i)=>{const k=H(g)/maxOf(g);if(k<bv&&game.S.res[WMAT[lv(g.side)]]>0){bv=k;b=i}});return b}
 function repairJob(h){if(!lvl||h.story==='vega')return null;if(fixer&&fixer!==h&&A.humans.list.includes(fixer))return null;const i=worst();if(i<0){fixer=null;return null}fixer=h;const s=segs[i],f=F(),dx=f.x-s.px,dz=f.z-s.pz,vert=Math.abs(Math.sin(s.a))>.5;
  return{i,x:s.px+(vert?Math.sign(dx)*1.15:0),z:s.pz+(vert?0:Math.sign(dz)*1.15),fx:s.px,fz:s.pz}}
 function work(i,dt){const g=segs[i];if(!g)return;const l=lv(g.side),add=Math.min(maxOf(g)-H(g),dt*7);if(add<=0)return;setH(g,H(g)+add);saveHp+=add;while(saveHp>=PER[l]){saveHp-=PER[l];game.S.res[WMAT[l]]=Math.max(0,game.S.res[WMAT[l]]-1)}look(g,i)}
 const alive=(x,z,r)=>A.HORDE.some(u=>A.isAlive(u)&&Math.hypot(u.Z.x-x,u.Z.z-z)<r);
 function tick(dt){warnT-=dt;zapT-=dt;if(!lvl)return;const f=F(),[px,pz]=A.focus();if(Math.hypot(px-f.x,pz-f.z)>130)return;
  for(const g of gates){const mine=A.W.on?Math.hypot(A.W.x-g.px,A.W.z-g.pz)<5.5:Math.hypot(A.st.x-g.px,A.st.z-g.pz)<(g.main?12:3);
   const folk=!alive(g.px,g.pz,9)&&A.humans.list.some(h=>h.dead===null&&h.car===undefined&&(h.role==='comp'||h.role==='resident')&&Math.hypot(h.x-g.px,h.z-g.pz)<3.4);
   const occupied=A.W.on?Math.abs(A.W.x-g.px)<g.w/2&&Math.abs(A.W.z-g.pz)<1.4:Math.abs(A.st.x-g.px)<g.w/2+1&&Math.abs(A.st.z-g.pz)<3.4;
   // desde dentro no te abren si hay muertos pegados a la puerta
   const menace=A.HORDE.some(u=>A.isAlive(u)&&!inside(u.Z.x,u.Z.z)&&Math.hypot(u.Z.x-g.px,u.Z.z-g.pz)<8),me=A.W.on?inside(A.W.x,A.W.z):inside(A.st.x,A.st.z);
   const want=mine&&!(me&&menace)||folk||occupied;if(want!==g.open){g.open=want;A.play(want?'F1_rel1':'F1_rel3',Math.max(0,.5-Math.hypot(px-g.px,pz-g.pz)*.02),0,.05)}
   g.k+=Math.max(-dt*1.5,Math.min(dt*1.9,(g.open?1:0)-g.k));for(const c of g.col.cols)c.dead=g.k>.35;
   const e=g.k*g.k*(3-2*g.k);for(const l of g.leaves){const a=(l.side<0?0:Math.PI)+(l.side<0?-1:1)*g.out*e*1.75;l.m.rotation.y=l.s.rotation.y=a}}}
 return{place,tick,inside,blocks,route,damage,batter,status,sideStatus,repairSide,repairAll,repairJob,work,rect:[X0,X1,Z0,Z1],get level(){return lvl},get gates(){return gates},get segs(){return segs},towers:()=>(game.S.base?.hq||1)>1?TOWERS.map(([x,z,a])=>({x:F().x+x,z:F().z+z,a})):[]}}
