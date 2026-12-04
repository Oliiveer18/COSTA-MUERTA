import * as THREE from 'three';
import {vcache} from './vcache.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {weld} from './weld.js';
import {surface} from './surf.js';
// Zombi modelado en código a partir de la referencia: 1 material con colores por vértice
// y detalle (rotos, sangre, mugre, ojeras) calculado en el sombreador.
const CACHE=new Map();
export function createZombie(envMap,q=1){
const Q=(n,min=6)=>Math.max(min,Math.round(n*q));
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
let sd=11;const rand=()=>(sd=sd*16807%2147483647)/2147483647;
const ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const C={skin:'#8e8a6c',skinD:'#5c5148',shirt:'#988670',jeans:'#43444d',hair:'#453a3d',brow:'#221a1c',eye:'#e6dcc0',teeth:'#c4ad76',lip:'#63302c',mouth:'#1c0809',shoe:'#493a2f',cream:'#a8957a',belt:'#2e2824',nail:'#4a342c'};
const KS=0,KT=1,KJ=2,KP=3,KE=4;
const parts=[],cached=CACHE.get(q);
const SG=(r,w=16,h=12,...a)=>new THREE.SphereGeometry(r,Q(w,6),Q(h,4),...a),TG=(r,t,w=8,h=24,...a)=>new THREE.TorusGeometry(r,t,Q(w,4),Q(h,10),...a),
 UG=(c,n,r,k,...a)=>new THREE.TubeGeometry(c,Q(n,6),r,Math.max(3,Math.round(k*q)),...a),CG=(a_,b,h,n=12,...a)=>new THREE.CylinderGeometry(a_,b,h,Q(n,5),...a);
function put(geo,col,kind,bind,m){if(cached)return;let g=geo.index?geo.toNonIndexed():geo;if(m)g.applyMatrix4(m);for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k);g.clearGroups();g.morphAttributes={};
 const n=g.attributes.position.count,c=new THREE.Color(col),ca=new Float32Array(n*3),ka=new Float32Array(n);for(let i=0;i<n;i++){ca.set([c.r,c.g,c.b],i*3);ka[i]=kind}
 g.setAttribute('color',new THREE.BufferAttribute(ca,3));g.setAttribute('kind',new THREE.BufferAttribute(ka,1));parts.push({g,bind});return g}
const mtx=(p,r=[0,0,0],s=[1,1,1])=>new THREE.Matrix4().compose(V(...p),new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),V(...s));
const sph=(r,col,k,bind,p,s,rot)=>cached?0:put(new THREE.SphereGeometry(r,Q(r>.15?28:r>.05?18:10),Q(r>.15?20:r>.05?12:7,5)),col,k,bind,mtx(p,rot,s));
const box=(w,h,d,col,k,bind,p,rot)=>put(new THREE.BoxGeometry(w,h,d),col,k,bind,mtx(p,rot));
const tube=(pts,r,col,k,bind,seg=18,rs=6)=>cached?0:put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V(...p))),Q(seg,8),r,Math.max(4,Math.round(rs*q))),col,k,bind);
// pieza orgánica: grosor variable, arrugas y bordes desgarrados
function limb(pts,rads,col,kind,bind,o={}){if(cached)return;const{N:N0=30,K:K0=20,wr=0,jag0=0,jag1=0,sx=1,sz=1,cap=true}=o,N=Q(N0,jag0||jag1?14:7),K=Q(K0,7),c=new THREE.CatmullRomCurve3(pts.map(p=>V(...p))),F=c.computeFrenetFrames(N),pos=[],ix=[],off=rand()*9;
 const tooth=a=>{const u=(a/(Math.PI*2)*11+off)%1,v=(a/(Math.PI*2)*5+off*.7)%1;return Math.abs(u-.5)*1.3+Math.max(0,1-Math.abs(v-.5)*6)*.9-.35};
 for(let i=0;i<=N;i++){const t=i/N,f=t*(rads.length-1),j=Math.min(Math.floor(f),rads.length-2),u=f-j,r0=rads[j]+(rads[j+1]-rads[j])*u*u*(3-2*u),P=c.getPointAt(t),T=c.getTangentAt(t);
  for(let k=0;k<=K;k++){const a=k/K*Math.PI*2,w=wr*(Math.sin(t*38+Math.sin(a*2+off)*2.6)*Math.max(0,Math.sin(t*11+a+off))+.45*Math.sin(t*19-a*3)),R=r0*(1+w);
   const q=P.clone().addScaledVector(F.normals[i],Math.cos(a)*R).addScaledVector(F.binormals[i],Math.sin(a)*R);q.x=pts[0][0]+(q.x-pts[0][0])*1;
   q.x=P.x+(q.x-P.x)*sx;q.z=P.z+(q.z-P.z)*sz;
   const e0=1-ss(0,.16,t),e1=ss(.84,1,t);if(jag0&&e0>0)q.addScaledVector(T,tooth(k===K?0:a)*jag0*e0);if(jag1&&e1>0)q.addScaledVector(T,-tooth(k===K?0:a)*jag1*e1);
   pos.push(q.x,q.y,q.z)}}
 for(let i=0;i<N;i++)for(let k=0;k<K;k++){const a=i*(K+1)+k,b=a+K+1;ix.push(a,a+1,b,b,a+1,b+1)}
 const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setIndex(ix);G.computeVertexNormals();
 if(cap&&!jag0)sph(rads[0]*.9,col,kind,bind,pts[0],[sx,1,sz]);if(cap&&!jag1)sph(rads[rads.length-1]*.95,col,kind,bind,pts[pts.length-1],[sx,1,sz]);
 return put(G,col,kind,bind)}
// ===== PIERNAS Y ZAPATILLAS =====
for(const s of[-1,1]){limb([[s*.105,1.38,0],[s*.16,1.08,.005],[s*.2,.75,.02],[s*.215,.55,0],[s*.23,.275,-.005]],[.145,.122,.098,.108,.106],C.jeans,KJ,'leg'+s,{N:48,K:24,wr:.06,jag1:.06,cap:false});
 sph(.14,C.jeans,KJ,'hips',[s*.095,1.34,0],[1,1,.82]);
 limb([[s*.228,.34,-.005],[s*.233,.26,-.01],[s*.235,.17,-.01]],[.062,.052,.064],C.skin,KS,'foot'+s,{N:8,K:14,cap:false});
 const yaw=s*.24,B=mtx([s*.235,0,-.01],[0,yaw,0]),F=(g,col,k,p,sc,r)=>put(g,col,k,'foot'+s,B.clone().multiply(mtx(p,r,sc)));
 F(SG(.1,22,14),C.shoe,KP,[0,.145,-.015],[1.08,.95,1.15]);
 F(SG(.1,22,14),C.shoe,KP,[0,.11,.1],[1.12,.78,1.5]);
 F(SG(.1,22,14),C.cream,KP,[0,.092,.215],[1.13,.62,.95]);
 F(TG(.08,.022,8,22),C.cream,KP,[0,.205,-.02],[1,1.1,1],[Math.PI/2+.12,0,0]);
 for(const[z,rx,rz,h,y,col]of[[-.03,.122,.13,.075,.04,C.cream],[.17,.128,.135,.075,.04,C.cream],[.07,.12,.17,.075,.04,C.cream],[.07,.123,.18,.012,.056,C.shoe]])F(CG(1,1.04,1,24),col,KP,[0,y,z],[rx,h,rz]);
 for(const x of[-1,1])F(SG(.05,12,8),C.cream,KP,[x*.09,.115,.01],[.28,.62,1.7],[0,0,x*.2]);
 for(let i=0;i<4;i++){const z=.04+i*.045,y=.222-i*.022;for(const x of[-1,1]){const g=UG(new THREE.CatmullRomCurve3([V(x*.062,y-.03,z-.015),V(0,y+.008,z+.01),V(-x*.062,y-.036,z+.032)]),10,.009,5);F(g,C.cream,KP,[0,0,0])}}
 for(const x of[-1,1]){const g=UG(new THREE.CatmullRomCurve3([V(0,.23,.03),V(x*.07,.25,.06),V(x*.095,.19,.1),V(x*.12,.12,.12)]),14,.008,5);F(g,C.cream,KP,[0,0,0])}}
// ===== CADERA Y TORSO =====
sph(.19,C.jeans,KJ,'hips',[0,1.36,0],[1.12,.72,.8]);
limb([[0,1.37,0],[0,1.46,0]],[.205,.2],C.belt,KP,'torso',{N:4,K:30,sz:.74,cap:false});
sph(.19,C.skin,KS,'torso',[0,1.54,0],[.9,1.1,.62]);
limb([[0,1.36,.002],[0,1.5,.002],[0,1.64,.005],[0,1.85,.012],[0,2.0,-.004],[0,2.07,-.012],[0,2.125,-.012]],[.238,.218,.224,.25,.247,.188,.105],C.shirt,KT,'torso',{N:64,K:64,wr:.028,jag0:.075,sz:.7,cap:false});
for(const s of[-1,1]){limb([[s*.12,1.99,-.015],[s*.235,2.0,-.015],[s*.33,1.955,-.015]],[.118,.108,.082],C.shirt,KT,'shoulder'+s,{N:14,K:20,cap:false});
 sph(.072,C.shirt,KT,'shoulder'+s,[s*.3,1.962,-.015])}
put(TG(.098,.011,6,36),'#8a7a66',KT,'chest',mtx([0,2.119,-.006],[Math.PI/2+.2,0,0],[1.06,.9,1]));
sph(.1,C.jeans,KJ,'hips',[0,1.28,-.005],[1.1,.75,.8]);
// ===== BRAZOS Y MANOS =====
const SH=[.31,1.98,-.015],EL=[.49,1.55,-.025],WR=[.62,1.12,.03];
const sx=(p,s)=>[p[0]*s,p[1],p[2]];
for(const s of[-1,1]){const sh=sx(SH,s),el=sx(EL,s),wr=sx(WR,s),L=(a,b,t)=>V(...a).lerp(V(...b),t).toArray();
 limb([sh,L(sh,el,.38),L(sh,el,.72)],[.098,.088,.084],C.shirt,KT,'arm'+s,{N:20,K:24,wr:.05,jag1:.055,cap:false});
 limb([L(sh,el,.12),L(sh,el,.55),el,L(el,wr,.22),L(el,wr,.62),wr],[.068,.056,.052,.068,.048,.034],C.skin,KS,'arm'+s,{N:40,K:18,wr:.015});
 // mano en garra
 const H=new THREE.Vector3(...wr),down=V(s*.26,-1,.06).normalize(),side=V(s,.26,0).normalize(),fwd=V(0,0,1);
 const at=(a,b,c)=>H.clone().addScaledVector(down,a).addScaledVector(side,b).addScaledVector(fwd,c).toArray();
 limb([at(0,0,0),at(.07,0,.005),at(.13,0,.012)],[.037,.058,.05],C.skin,KS,'hand'+s,{N:10,K:16,sz:.9});
 for(let i=0;i<4;i++){const z=(i-1.5)*.037,len=[.9,1,1.05,.82][i],w=(i-1.5)*.012;
  limb([at(.07,0,z*.8),at(.16,.028,z+w),at(.16+.085*len,.012,z+w*2+.012),at(.16+.12*len,-.055,z+w*2.4+.012)],[.027,.022,.019,.011],C.skin,KS,'hand'+s,{N:20,K:9,wr:.07});
  sph(.025,C.skin,KS,'hand'+s,at(.155,.028,z+w));sph(.012,C.nail,KP,'hand'+s,at(.16+.125*len,-.067,z+w*2.4+.012),[1,1.5,1])}
 limb([at(.03,-.01,.04),at(.09,-.035,.095),at(.145,-.065,.11),at(.19,-.095,.1)],[.032,.026,.019,.011],C.skin,KS,'hand'+s,{N:16,K:9})}
// ===== CUELLO Y CABEZA =====
limb([[0,2.05,-.02],[0,2.18,-.01],[0,2.3,.0]],[.092,.072,.082],C.skin,KS,'neck',{N:14,K:20,cap:false});sph(.088,C.skin,KS,'torso',[0,2.06,-.02],[1,.7,1]);
for(const s of[-1,1])tube([[s*.075,2.3,0],[s*.035,2.18,.058],[s*.015,2.09,.075]],.02,C.skin,KS,'neck');
const hc=[0,2.5,.015],P=(x,y,z)=>[hc[0]+x,hc[1]+y,hc[2]+z];
// superficie de la cabeza: cráneo, pómulos, mandíbula, cuencas y boca hundidas
function surf(nx,ny,nz){let x=nx*.255,y=ny*.31,z=nz*.265;
 if(ny<0){const t=ss(0,-1,ny);x*=1-.34*t;if(nz<0)z*=1-.45*t;else z*=1+.07*t}
 if(nz>0){const g=(cx,cy,rx,ry)=>Math.exp(-(((x-cx)/rx)**2+((y-cy)/ry)**2));
  for(const s of[-1,1]){z+=.022*g(s*.145,-.045,.055,.035)-.058*g(s*.102,.035,.065,.052);z-=.02*g(s*.15,-.13,.045,.05);x+=s*.012*g(s*.2,-.05,.07,.05)}
  z+=.026*g(0,.125,.17,.035)+.02*g(0,-.265,.07,.04);
  const e=(x/.112)**2+((y+.145)/.082)**2;if(e<1.15)z-=.125*Math.pow(Math.max(0,1.15-e)/1.15,.35)*ss(0,.35,nz)}
 return[x,y,z]}
{const g=SG(1,112,84),p=g.attributes.position;for(let i=0;i<p.count;i++){const q=surf(p.getX(i),p.getY(i),p.getZ(i));p.setXYZ(i,q[0]+hc[0],q[1]+hc[1],q[2]+hc[2])}g.computeVertexNormals();put(g,C.skin,KS,'face')}
const fz=(x,y)=>{let lo=0,hi=1.5708;const ny=Math.max(-.98,Math.min(.98,y/.31));let nx=x/.255;for(let i=0;i<7;i++){const nz=Math.sqrt(Math.max(0,1-nx*nx-ny*ny)),q=surf(nx,ny,nz);nx+=(x-q[0])/.255}return surf(nx,ny,Math.sqrt(Math.max(0,1-nx*nx-ny*ny)))[2]};
// ojos blancos, párpados y cejas
for(const s of[-1,1]){sph(.056,C.eye,KE,'head',P(s*.1,.032,.176),[1.1,.98,1]);put(SG(.0605,22,10,0,Math.PI*2,0,Math.PI*.27),C.skin,KS,'head',mtx(P(s*.1,.032,.176),[.34,0,s*.45],[1.1,.95,1.02]));put(SG(.059,22,6,0,Math.PI*2,Math.PI*.85,Math.PI*.15),C.skinD,KS,'head',mtx(P(s*.1,.032,.176),[-.45,0,s*.1],[1.1,.92,1.02]));sph(.0095,'#b9b49a',KE,'head',P(s*.093,.028,.2305),[1,1,.35]);
 put(TG(.062,.015,8,28),C.skinD,KS,'head',mtx(P(s*.101,.032,.209),[0,s*.25,0],[1.1,.96,1]));
 tube([P(s*.028,.082,.27),P(s*.09,.112,.272),P(s*.188,.148,.21)],.025,C.skin,KS,'head');
 limb([P(s*.022,.098,.282),P(s*.085,.127,.288),P(s*.15,.158,.255),P(s*.205,.158,.19)],[.01,.017,.013,.003],C.brow,KP,'head',{N:18,K:8});
 tube([P(s*.055,-.035,.248),P(s*.11,-.043,.238),P(s*.17,-.015,.2)],.009,C.skinD,KS,'head');
 for(let i=0;i<2;i++)tube([P(s*.015,.15+i*.04,fz(.015,.15+i*.04)),P(s*.09,.168+i*.042,fz(.09,.168+i*.042)+.002),P(s*.16,.175+i*.035,fz(.16,.175+i*.035)-.002)],.0045,C.skinD,KS,'head',12,4)}
limb([P(0,.09,.262),P(0,.025,.282),P(0,-.028,.315)],[.016,.019,.03],C.skin,KS,'head',{N:16,K:14});
for(const s of[-1,1]){sph(.019,C.skin,KS,'head',P(s*.027,-.035,.292),[1,.85,1]);sph(.008,C.mouth,KP,'head',P(s*.018,-.052,.305),[1,.6,1])}
// labios, dientes y lengua
const ring=(a0,a1,bind)=>{const pts=[];for(let i=0;i<=14;i++){const a=a0+(a1-a0)*i/14,x=Math.cos(a)*.116,y=-.145+Math.sin(a)*.086;pts.push(P(x,y,fz(x*1.06,-.145+Math.sin(a)*.094)-.004))}tube(pts,.0135,C.lip,KP,bind,36,7)};
ring(0,Math.PI,'head');ring(Math.PI,Math.PI*2,'jaw');
sph(.1,C.mouth,KP,'head',P(0,-.145,.1),[1.05,.85,.5]);
for(let i=0;i<8;i++){const x=(i-3.5)*.0235,h=i===2||i===5?.044:.03+rand()*.008;put(CG(.0115,.0075,h,6),C.teeth,KP,'head',mtx(P(x,-.072-x*x*2.4-h/2,.232-x*x*3.4),[.08,0,x*-1.2+(rand()-.5)*.12]))}
for(let i=0;i<7;i++){if(i===1)continue;const x=(i-3)*.0225,h=i===0||i===6?.036:.024+rand()*.008;put(CG(.007,.0105,h,6),C.teeth,KP,'jaw',mtx(P(x,-.218+x*x*2.4+h/2,.222-x*x*3.4),[-.08,0,x*1.3+(rand()-.5)*.15]))}
sph(.055,'#6a2a2c',KP,'jaw',P(0,-.205,.165),[1.15,.34,1.25],[.18,0,0]);
// orejas grandes
for(const s of[-1,1]){const E=mtx(P(s*.265,.012,-.008),[0,s*.55,-s*.16]);const A=(g,col,k,p,sc,r)=>put(g,col,k,'head',E.clone().multiply(mtx(p,r,sc)));
 A(TG(.052,.015,8,26),C.skin,KS,[s*.018,.01,0],[.9,1.35,.8]);A(SG(.058,18,12),'#8c795f',KS,[s*.015,.008,-.006],[.95,1.33,.2]);
 A(SG(.025,10,8),C.skin,KS,[-s*.005,-.015,.008],[1,1.2,.8])}
// pelo en mechones facetados
{const g=SG(1,32,18,0,Math.PI*2,0,Math.PI*.36),p=g.attributes.position;for(let i=0;i<p.count;i++){const q=surf(p.getX(i),p.getY(i),p.getZ(i));p.setXYZ(i,q[0]*1.045+hc[0],q[1]*1.05+hc[1],q[2]*1.045+hc[2])}g.computeVertexNormals();put(g,C.hair,KP,'head')}
{const g=SG(1,30,18,Math.PI,Math.PI,Math.PI*.2,Math.PI*.42),p=g.attributes.position;for(let i=0;i<p.count;i++){const q=surf(p.getX(i),p.getY(i),p.getZ(i));p.setXYZ(i,q[0]*1.035+hc[0],q[1]*1.035+hc[1],q[2]*1.05+hc[2])}g.computeVertexNormals();put(g,C.hair,KP,'head')}
function tuft(n,dir,len,w,col){const q=surf(...n.toArray()),base=V(q[0],q[1],q[2]).add(V(...hc)),d=dir.normalize(),g=new THREE.ConeGeometry(w,len,4).toNonIndexed();g.computeVertexNormals();
 const m=new THREE.Matrix4().compose(base.addScaledVector(d,len*.34),new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d),V(1,1,.62));put(g,col,KP,'head',m)}
const tones=[C.hair,'#55474a','#3a3033','#625255'];
for(let i=0;i<96;i++){const t=(i+.5)/96,ny=1-t*.86,r=Math.sqrt(Math.max(0,1-ny*ny)),a=i*2.39996,n=V(Math.cos(a)*r,ny,Math.sin(a)*r);
 if(n.z>.25&&n.y<.74)continue;if(n.y<.5&&n.z>-.4)continue;if(n.y<.22)continue;
 const top=ss(.5,.95,n.y);tuft(n,n.clone().multiplyScalar(.28+.14*top).add(V((rand()-.5)*.35+.22*top,-.25*(1-top)+(rand()-.5)*.2,.8*top-.35*(1-top)+(rand()-.5)*.25)),.13+top*.06+rand()*.05,.062+rand()*.022,tones[i%4])}
for(let i=0;i<8;i++){const x=(i-3.5)/4.1,n=V(x*.6,.74-.1*x*x+(rand()-.5)*.05,.6).normalize();tuft(n,V(x*.5+.42,-.2+rand()*.25,.75),.14+rand()*.07,.055,tones[(i+1)%4])}
for(const s of[-1,1])tuft(V(s*.84,.3,.4).normalize(),V(s*.08,-1,.2),.09,.028,C.hair);

// ===== ESQUELETO =====
const J={hips:[0,1.36,0],spine:[0,1.56,0],chest:[0,1.79,0],neck:[0,2.09,-.015],head:[0,2.29,0],jaw:[0,2.42,.04]},PA={hips:null,spine:'hips',chest:'spine',neck:'chest',head:'neck',jaw:'head'};
for(const s of[-1,1]){J['thigh'+s]=[s*.11,1.34,0];J['shin'+s]=[s*.2,.75,.02];J['foot'+s]=[s*.232,.23,-.01];PA['thigh'+s]='hips';PA['shin'+s]='thigh'+s;PA['foot'+s]='shin'+s;
 J['upper'+s]=sx(SH,s);J['fore'+s]=sx(EL,s);J['hand'+s]=sx(WR,s);PA['upper'+s]='chest';PA['fore'+s]='upper'+s;PA['hand'+s]='fore'+s}
const names=Object.keys(J),bones={},idx={};names.forEach((n,i)=>{bones[n]=new THREE.Bone();bones[n].name=n;idx[n]=i});
const root=new THREE.Group(),tilt=new THREE.Group();root.add(tilt);
for(const n of names){const p=PA[n];bones[n].position.copy(V(...J[n]));if(p){bones[n].position.sub(V(...J[p]));bones[p].add(bones[n])}else tilt.add(bones[n])}
function joint(v,a,j,c,w){const d=V(...j).sub(V(...a)).normalize().add(V(...c).sub(V(...j)).normalize()).normalize();return ss(-w,w,v.clone().sub(V(...j)).dot(d))}
function weights(bind,v){
 if(bind==='torso'){const a=ss(1.42,1.62,v.y),b=ss(1.64,1.88,v.y),n=ss(2.07,2.14,v.y)*.4;return[['hips',1-a],['spine',a*(1-b)],['chest',a*b*(1-n)],['neck',n]]}
 if(bind==='face'){const w=ss(-.118,-.172,v.y-hc[1])*ss(-.07,.1,v.z-hc[2]);return[['head',1-w],['jaw',w]]}
 let m=/^leg(-?1)$/.exec(bind);if(m){const s=m[1],k=joint(v,J['thigh'+s],J['shin'+s],J['foot'+s],.09),h=ss(1.2,1.38,v.y);return[['hips',h],['thigh'+s,(1-h)*(1-k)],['shin'+s,(1-h)*k]]}
 m=/^arm(-?1)$/.exec(bind);if(m){const s=m[1],e=joint(v,J['upper'+s],J['fore'+s],J['hand'+s],.07),w=joint(v,J['fore'+s],J['hand'+s],V(...J['hand'+s]).add(V(s*.07,-.25,0)).toArray(),.05),c=1-ss(.01,.15,v.distanceTo(V(...J['upper'+s])));
  return[['chest',c*.7],['upper'+s,(1-c*.7)*(1-e)],['fore'+s,(1-c*.7)*e*(1-w)],['hand'+s,e*w]]}
 m=/^shoulder(-?1)$/.exec(bind);if(m){const w=ss(.16,.34,Math.abs(v.x))*.72;return[['chest',1-w],['upper'+m[1],w]]}
 return[[bind,1]]}
const geos=parts.map(({g,bind})=>{const p=g.attributes.position,si=new Uint16Array(p.count*4),sw=new Float32Array(p.count*4),v=new THREE.Vector3();
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const w=weights(bind,v).sort((a,b)=>b[1]-a[1]).slice(0,4),t=w.reduce((a,b)=>a+b[1],0);w.forEach(([n,x],k)=>{si[i*4+k]=idx[n];sw[i*4+k]=x/t})}
 g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));return g});
const G=cached?cached.G:mergeGeometries(geos);
// ===== MATERIAL =====
const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.78,metalness:0,envMap:envMap||null,envMapIntensity:.6});
const wounds=Array.from({length:12},()=>new THREE.Vector4(0,-99,0,.001)),wdirs=Array.from({length:12},()=>new THREE.Vector3(0,0,-1));let wi=0;
const t1=new THREE.Vector3(1,1,1),t2=new THREE.Vector3(1,1,1);
mat.onBeforeCompile=sh=>{sh.uniforms.zt1={value:t1};sh.uniforms.zt2={value:t2};sh.uniforms.zw={value:wounds};sh.uniforms.zd={value:wdirs};
 sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float kind;varying float vK;varying vec3 vB;').replace('#include <begin_vertex>','#include <begin_vertex>\nvK=kind;vB=position;');
 sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
varying float vK;varying vec3 vB;uniform vec3 zt1,zt2;uniform vec4 zw[12];uniform vec3 zd[12];
float zh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float zn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(zh(i),zh(i+vec3(1,0,0)),f.x),mix(zh(i+vec3(0,1,0)),zh(i+vec3(1,1,0)),f.x),f.y),mix(mix(zh(i+vec3(0,0,1)),zh(i+vec3(1,0,1)),f.x),mix(zh(i+vec3(0,1,1)),zh(i+1.),f.x),f.y),f.z);}
float zf(vec3 p){return zn(p)*.55+zn(p*2.13+3.1)*.3+zn(p*4.4+7.7)*.15;}
float blot(vec3 c,vec3 r,float jag){float d=length((vB-c)/r)+(zf(vB*31.)-.5)*jag;return 1.-smoothstep(.86,1.08,d);}`)
 .replace('#include <color_fragment>',`#include <color_fragment>
{float k=floor(vK+.5),a=zf(vB*7.),b=zf(vB*19.+5.),c=zf(vB*3.3+11.);vec3 col=diffuseColor.rgb;
vec3 blood=vec3(.085,.014,.012),flesh=vec3(.17,.05,.044),dirt=vec3(.09,.056,.036);
if(k<.5){ // piel
 col*=.8+.4*a;col=mix(col,vec3(.19,.145,.15),smoothstep(.52,.74,c)*.55);col=mix(col,vec3(.5,.44,.25),smoothstep(.55,.8,b)*.3);
 vec3 h=vB-vec3(0.,2.5,.015);
 float eye=length((vec2(abs(h.x),h.y)-vec2(.105,.03))*vec2(.95,1.12));if(h.z>.08){col=mix(col,vec3(.09,.035,.045),(1.-smoothstep(.062,.112,eye))*.88);
  col=mix(col,vec3(.2,.07,.06),(1.-smoothstep(.095,.15,eye))*smoothstep(.45,.65,b)*.7);}
 float m=length(vec2(h.x/.112,(h.y+.145)/.082))+(b-.5)*.06;
 if(h.z>.04&&abs(h.y+.145)<.12){col=mix(col,blood,(1.-smoothstep(1.05,1.55,m+(a-.5)*.9))*.85);col=mix(col,vec3(.012,.003,.004),1.-smoothstep(.9,1.0,m));}
 col=mix(col,blood,blot(vec3(.02,2.255,.23),vec3(.075,.085,.12),.9)*.9);
 col=mix(col,blood,blot(vec3(.13,2.66,.24),vec3(.05,.035,.08),1.4)*.75);col=mix(col,blood,blot(vec3(-.17,2.43,.18),vec3(.04,.075,.1),1.5)*.65);
 float w=max(max(blot(vec3(.555,1.34,.04),vec3(.075,.135,.09),1.),blot(vec3(-.43,1.7,.05),vec3(.06,.08,.08),1.1)),max(blot(vec3(-.59,1.22,.04),vec3(.055,.075,.07),1.1),blot(vec3(.45,1.65,-.05),vec3(.05,.06,.07),1.2)));
 col=mix(col,mix(flesh*.9,blood,smoothstep(.36,.6,b))*(.7+.55*zf(vB*47.)),w*.9);
 col=mix(col,blood,smoothstep(1.12,.92,vB.y)*step(.45,abs(vB.x))*smoothstep(.38,.62,a)*.82);
}else if(k<1.5){ // camiseta
 col*=zt1*(.84+.3*a);col*=.97+.06*zn(vB*160.);col*=1.-.36*smoothstep(.6,.78,zf(vec3(vB.x*9.,vB.y*27.,vB.z*9.)))*smoothstep(.35,.62,a);col*=1.+.22*smoothstep(.62,.8,zf(vec3(vB.x*8.,vB.y*24.,vB.z*8.)+4.));col=mix(col,dirt,smoothstep(.5,.78,c)*.5);col=mix(col,dirt,smoothstep(1.6,1.38,vB.y)*.35+smoothstep(.58,.72,b)*.25);
 float st=max(max(blot(vec3(-.075,1.62,.17),vec3(.085,.12,.1),1.2),blot(vec3(.05,1.99,.18),vec3(.09,.055,.09),1.3)),max(blot(vec3(.15,1.49,.13),vec3(.07,.07,.1),1.3),blot(vec3(.05,1.7,-.18),vec3(.1,.09,.08),1.2)));
 col=mix(col,blood*1.15,st*(.38+.5*smoothstep(.35,.65,zf(vB*28.))));col=mix(col,blood,smoothstep(.72,.8,zf(vB*13.+2.))*.6);
 float ho=max(max(blot(vec3(-.145,1.575,.14),vec3(.045,.065,.1),.85),blot(vec3(.11,1.45,.15),vec3(.05,.035,.1),.9)),max(blot(vec3(.365,1.835,.07),vec3(.04,.05,.09),.9),blot(vec3(.19,1.93,.15),vec3(.028,.04,.08),.9)));
 ho=max(ho,max(max(blot(vec3(.055,1.82,-.18),vec3(.045,.07,.1),.95),blot(vec3(-.075,1.56,-.14),vec3(.055,.04,.1),.9)),blot(vec3(-.12,1.97,-.16),vec3(.03,.025,.08),.8)));
 float rim=smoothstep(.02,.4,ho)-smoothstep(.6,.95,ho);col=mix(col,mix(flesh*.85,vec3(.13,.115,.07),smoothstep(.5,.68,a)),smoothstep(.45,.62,ho));col*=1.-rim*.5;
}else if(k<2.5){ // vaqueros
 col*=zt2*(.8+.36*a);col*=1.-.34*smoothstep(.6,.78,zf(vec3(vB.x*11.,vB.y*30.,vB.z*11.)+9.))*smoothstep(.35,.62,b);col=mix(col,col*1.8+.02,smoothstep(.64,.8,zf(vec3(vB.x*17.,vB.y*5.,vB.z*17.)))*smoothstep(0.,.06,vB.z)*.55);col*=.92+.16*zn(vec3(vB.x*190.,vB.y*45.,vB.z*190.));col=mix(col,vec3(.17,.17,.2),smoothstep(.5,.72,c)*smoothstep(0.,.08,vB.z)*.45);
 col=mix(col,dirt,smoothstep(.75,.3,vB.y)*.45+smoothstep(.56,.74,b)*.4);col=mix(col,blood*.8,blot(vec3(.17,1.13,.1),vec3(.07,.11,.1),1.4)*(.25+.4*b));
 float ho=max(max(blot(vec3(.2,.76,.11),vec3(.072,.115,.11),.7),blot(vec3(-.19,.82,.11),vec3(.046,.062,.1),.8)),max(blot(vec3(-.235,.62,.09),vec3(.032,.028,.08),.8),blot(vec3(-.15,1.1,.12),vec3(.04,.02,.08),.8)));
 float fray=smoothstep(.04,.45,ho)-smoothstep(.5,.8,ho);vec3 in_=mix(vec3(.13,.12,.074),flesh*.7,smoothstep(.38,.56,b))*(.55+.7*a);
 col=mix(col,vec3(.2,.19,.2),fray*(.3+.55*zn(vB*140.)));col=mix(col,in_,smoothstep(.55,.7,ho));
 col=mix(col,vec3(.01,.006,.006),(smoothstep(.55,.68,ho)-smoothstep(.72,.95,ho))*.7);
}else if(k<3.5){col*=.82+.34*a;col=mix(col,dirt,smoothstep(.55,.75,b)*.35);}
for(int i=0;i<12;i++){vec3 q=vB-zw[i].xyz;float r=zw[i].w;if(dot(q,q)>.2)continue;float al=dot(q,zd[i]);if(abs(al)>.33)continue;vec3 pp=q-zd[i]*al;float j=(zf(vB*38.)-.5);
 r*=al>0.?1.35:1.;float l=length(pp);
 float halo=1.-smoothstep(.75,1.35,l/(r*1.6)+j*1.7);float dr=(1.-smoothstep(.3,.7,length(pp.xz)/r+j*.6))*step(pp.y,0.)*(1.-smoothstep(r*2.,r*5.5,-pp.y));
 col=mix(col,blood*(.8+.8*zn(vB*55.)),max(halo,dr)*.95);float hole=1.-smoothstep(.8,1.,l/(r*.6)+j*.7);col=mix(col,mix(flesh*1.25,vec3(.006,.001,.001),1.-smoothstep(.25,.7,l/(r*.6))),hole);}
diffuseColor.rgb=col;}`)
 .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
if(floor(vK+.5)>3.5)totalEmissiveRadiance+=diffuseColor.rgb*.17;`)};
root.updateMatrixWorld(true);const skel=new THREE.Skeleton(names.map(n=>bones[n]));
const mesh=new THREE.SkinnedMesh(vcache(weld(G)),mat);mesh.frustumCulled=false;tilt.add(mesh);mesh.bind(skel,new THREE.Matrix4());
function makeShadow(m,geo=G){const k=new THREE.SkinnedMesh(geo,m);k.frustumCulled=false;k.bindMode=THREE.DetachedBindMode;k.bind(skel,new THREE.Matrix4());return k}
surface(mat,'keep',{dust:.62,rim:.17});
// ===== ANIMACION =====
const R=n=>V(...J[n]),wq={},wp={};
const bX=new THREE.Vector3(),bY=new THREE.Vector3(),bZ=new THREE.Vector3(),bM=new THREE.Matrix4(),ID=new THREE.Quaternion();
const basis=(d,pole)=>{bX.copy(d).normalize();bZ.copy(pole).addScaledVector(bX,-pole.dot(bX)).normalize();bY.copy(bZ).cross(bX);return new THREE.Quaternion().setFromRotationMatrix(bM.makeBasis(bX,bY,bZ))};
function fk(n,q){const p=PA[n],pq=p?wq[p]:ID,w=wq[n]||(wq[n]=new THREE.Quaternion()),v=wp[n]||(wp[n]=new THREE.Vector3());w.copy(q);bones[n].quaternion.copy(pq).invert().multiply(w);v.copy(bones[n].position);if(p)v.applyQuaternion(pq).add(wp[p])}
const at=n=>bones[n].position.clone().applyQuaternion(wq[PA[n]]).add(wp[PA[n]]);
function ik(a,b,c,target,pole,restPole){const l1=R(b).distanceTo(R(a)),l2=R(c).distanceTo(R(b)),o=at(a),to=target.clone().sub(o);let d=Math.min(to.length(),(l1+l2)*.996);d=Math.max(d,Math.abs(l1-l2)+.02);to.normalize();
 const ca=(l1*l1+d*d-l2*l2)/(2*l1*d),side=pole.clone().addScaledVector(to,-pole.dot(to)).normalize(),mid=o.clone().addScaledVector(to,l1*ca).addScaledVector(side,l1*Math.sqrt(Math.max(0,1-ca*ca))),end=o.clone().addScaledVector(to,d);
 fk(a,basis(mid.clone().sub(o),pole).multiply(basis(R(b).sub(R(a)),restPole).invert()));
 fk(b,basis(end.sub(mid),pole).multiply(basis(R(c).sub(R(b)),restPole).invert()))}
const E=(x,y,z)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z,'YXZ'));
const mix=(a,b,t)=>a+(b-a)*t;
const A_={t:0,ph:0,v:0,al:0,hit:0,hs:1,tw:0,twT:1,tx:0,ty:0,cw:0};
const SP={};const spring=(n,k,c)=>SP[n]={x:0,v:0,k,c};
for(const[n,k,c]of[['cp',85,9],['cy',70,8],['cr',80,9],['np',130,8],['ny',110,8],['nr',110,8],['px',55,9],['pz',55,9],['drop',90,10],['jaw',140,9]])spring(n,k,c);
for(const s of[-1,1]){for(const a of['x','y','z'])spring('a'+a+s,52,6.5);spring('leg'+s,60,8);spring('lz'+s,60,8)}
function springs(dt){const n=Math.ceil(dt/(1/120)),h=dt/Math.max(1,n);for(let i=0;i<n;i++)for(const k in SP){const q=SP[k];q.v+=(-q.k*q.x-q.c*q.v)*h;q.x+=q.v*h}}
// zone: head|chest|belly|arm|leg · d: direccion de la bala en el espacio del modelo · off: desvio lateral del impacto
function impact(zone,side,d,off,f=1){const k=(n,v)=>SP[n].v+=v*f,tq=-off*d.z+d.x*.15;
 if(zone==='head'){k('np',d.z*15);k('nr',-d.x*13);k('ny',tq*34+(Math.random()-.5)*5);k('cp',d.z*3);k('cr',-d.x*2);k('jaw',5);k('pz',d.z*.9);k('px',d.x*.9)}
 else if(zone==='chest'){k('cp',d.z*7.5);k('cr',-d.x*4);k('cy',tq*26);k('np',-d.z*6);k('pz',d.z*1.6);k('px',d.x*1.6);k('drop',.7);for(const s of[-1,1]){k('az'+s,-d.z*2.6);k('ax'+s,s*1.5);k('ay'+s,.8)}k('jaw',3)}
 else if(zone==='belly'){k('cp',-d.z*5.5);k('np',-d.z*4);k('pz',d.z*2.1);k('px',d.x*2.1);k('drop',1.3);k('cy',tq*14);for(const s of[-1,1]){k('az'+s,d.z*2);k('ax'+s,-s*1.3)}k('jaw',3)}
 else if(zone==='arm'){k('ax'+side,d.x*7+side*1.5);k('az'+side,d.z*8);k('ay'+side,2.6);k('cy',-side*d.z*8.5);k('cr',-d.x*2.5);k('ny',side*d.z*3)}
 else{k('leg'+side,6);k('lz'+side,d.z*4);k('drop',2);k('cp',-d.z*3.5);k('cr',side*4.2);k('px',d.x*1+side*.8);for(const s of[-1,1]){k('ay'+s,2.2);k('ax'+s,s*2.4)}}}
// speed en unidades del modelo/s · o: {alert, attack:0..1, hit, dead: segundos, fall: ±1, snap}
function update(dt,speed,o={}){A_.t+=dt;const sm=k=>o.snap?1:1-Math.exp(-k*dt),t=A_.t,tau=Math.PI*2;
 A_.v+=(speed-A_.v)*sm(7);A_.al+=((o.alert?1:0)-A_.al)*sm(3.5);if(o.hit){A_.hit=1;A_.hs=Math.random()<.5?-1:1}A_.hit*=Math.exp(-7*dt);
 if((A_.twT-=dt)<=0){A_.twT=.35+Math.random()*1.8;A_.tx=(Math.random()-.5)*.35;A_.ty=(Math.random()-.5)*.7}A_.tw+=(1-A_.tw)*sm(3);
 A_.cw+=((o.crawl?1:0)-A_.cw)*sm(4.5);springs(Math.min(dt,.05));const g=n=>SP[n].x,cw=A_.cw,limp=o.limp||0;
 const v=A_.v,al=A_.al,H=A_.hit,mv=ss(.04,.5,v),run=ss(1.8,3.4,v),duty=.7-.24*run,L=(.52+.42*run)*ss(0,.8,v),T=Math.max(.001,L/Math.max(v,.001)/duty);
 if(v>.04)A_.ph=(A_.ph+dt/Math.max(T,.34))%1;const ph=A_.ph;
 const ak=o.attack??null,wind=ak===null?0:ss(0,.35,ak)*(1-ss(.35,.52,ak)),lunge=ak===null?0:ss(.34,.52,ak)*(1-ss(.68,1,ak));
 const d=o.dead??null,die=d===null?0:Math.min(1,d/.75),fd=o.fall??1,buck=ss(0,.4,die),fall=Math.pow(ss(.15,1,die),1.6),live=1-ss(0,.25,die);
 A_.eat=mix(A_.eat||0,o.rest==='eat'?1:0,sm(3));const eat=A_.eat,bite=Math.max(0,Math.sin(t*3.4))*eat,tear=Math.pow(Math.max(0,Math.sin(t*1.15)),6)*eat;
 const breath=Math.sin(t*3.1),sway=Math.sin(t*.9),lurch=Math.sin(ph*tau*2+.6)*mv;
 const rz=o.rise??1,emg=1-ss(.45,.95,rz);
 let hy=mix(1.265,1.2,al)-.035*mv-.055*run+mv*(.045*Math.cos(ph*tau*2-.4)-.022*Math.sin(ph*tau))+breath*.006-.12*lunge-.38*buck*(1-fall)-.05*H;
 hy=mix(hy,.66,eat);
 const hx=sway*.035*(1-mv)+Math.sin(ph*tau)*mv*.07,hz=-.14-.03*al+lunge*.2-wind*.06-H*.1;
 const lean=(.74+.07*al+.2*run+lurch*.055+lunge*.34-wind*.24+eat*(.42+bite*.09-tear*.38))*live*(1-.55*cw)*(1-.75*emg)-H*.55+fd*-.25*buck*(1-fall);
 const roll=(sway*.045*(1-mv)+Math.sin(ph*tau)*mv*.1+.035*mv)*live,tw=(Math.sin(ph*tau)*mv*.17+sway*.03)*live+H*A_.hs*.4;
 const dip=limp?Math.max(0,Math.sin((ph+(limp>0?.56:0))*tau))*mv*.13:0;
 bones.hips.position.set(hx+g('px')+limp*dip*.6,hy-Math.max(-.05,g('drop'))-dip-(Math.max(0,g('leg-1'))+Math.max(0,g('leg1')))*.55,hz+g('pz'));fk('hips',E(lean*.22+g('cp')*.15,tw*.7+g('cy')*.25,roll*.5+limp*dip*1.2+g('cr')*.3));
 fk('spine',E(lean*.58+g('cp')*.55,tw*.2+g('cy')*.6,-roll*.2+g('cr')*.6));
 fk('chest',E(lean*.98+breath*.022+g('cp'),-tw*.55+g('cy'),-roll*.55+.04+g('cr')));
 const hb=A_.tw*live;
 fk('neck',E(lean*(.86-.45*eat)-H*.4-cw*.15+g('cp')*.8+g('np')*.45,-tw*.2+A_.ty*.3*hb*(1-al)+g('cy')*.6+g('ny')*.45,.08*(1-al)+roll*.3+g('cr')*.7+g('nr')*.45));
 fk('head',E(mix(.08,-.12,al)+eat*(.15+bite*.2-tear*.5)+A_.tx*.5*hb-lunge*.12-H*.65+wind*-.2+fd*die*-.35-cw*.2+g('np'),A_.ty*(1-al*.75)*hb+Math.sin(t*.5)*.1*(1-al)+g('ny'),(.19*(1-al*.65)+Math.sin(t*1.7)*.05+lurch*.05)*(1-die)+die*.35+g('nr')));
 A_.lie=mix(A_.lie||0,o.rest==='lie'?1:0,sm(2.5));
 if(cw>.01)fk('neck',wq.neck.clone().slerp(E(-.35+A_.lie*.5+g('np')*.5,g('ny')*.5,g('nr')*.5),cw)),fk('head',wq.head.clone().slerp(E(-1.12+A_.lie*1.15+g('np')+wind*-.2+lunge*.15,g('ny')+Math.sin(t*1.3)*.12*(1-A_.lie),.12+A_.lie*.45+g('nr')),cw));
 const jaw=-.1+bite*.3+(.08*Math.sin(t*2.3)+.05*Math.sin(t*5.7))*(1-al*.4)+al*.07+wind*.24-ss(.5,.58,ak??0)*lunge*.33+H*.22+die*.14+Math.max(-.1,g('jaw')*.5);
 bones.jaw.position.copy(R('jaw').sub(R('head')));fk('jaw',wq.head.clone().multiply(E(jaw,0,0)));
 for(const s of[-1,1]){const drag=(limp?s===limp:s>0)?1:0,p=(ph+(drag?.56:0))%1;let z,y=0,pitch=0;
  const dd=duty+(drag?.06:-.03);
  if(p<dd){const u=p/dd;z=L*(.5-u)*(drag?.82:1.1);pitch=-.22*(1-ss(0,.25,u))*(1-drag)+.5*ss(.65,1,u)}
  else{const u=(p-dd)/(1-dd);z=L*(-.5+ss(0,1,u))*(drag?.82:1.1);y=Math.sin(u*Math.PI)*(drag?.035+.12*run:.15+.2*run);pitch=drag?.5+.2*Math.sin(u*Math.PI):.5*(1-ss(0,.55,u))-.22*ss(.65,1,u)}
  pitch*=mv;y*=mv;z*=mv;
  const x=s*(.28-.075*mv)+drag*mv*.025,still=1-mv;
  const lift=Math.max(0,Math.sin(pitch))*.19+Math.max(0,-Math.sin(pitch))*.07;
  const target=V(x+s*die*.1,.23+y+lift+die*(s>0?.12:0)*fall,z+(s<0?.14:-.14)*still-.02+lunge*(s<0?.24:0)+die*(s>0?.18:-.05)*fd);
  const yaw=s*(.28-.1*mv)-drag*mv*.28;
  target.lerp(V(s*.32,.17,-.62),eat);pitch+=eat*1.1;
  target.y+=Math.max(0,g('leg'+s))*.5;target.z+=g('lz'+s)*.9;
  if(cw>.01){const sw=Math.sin(t*2+(s>0?2.4:0))*mv;target.lerp(V(s*(.24+.05*sw),.3+Math.max(0,sw)*.22,-.12+(s>0?.22:-.04)),cw)}
  ik('thigh'+s,'shin'+s,'foot'+s,target,V(s*(.3-drag*mv*.35),0,1),V(0,0,1));
  fk('foot'+s,E(pitch+die*(s>0?-.5:.25)+cw*.9,yaw-s*.24,0))}
 // brazos: colgando como garras, se estiran al perseguir y dan zarpazos al atacar
 for(const s of[-1,1]){const sh=at('upper'+s),osc=Math.sin(ph*tau+(s>0?Math.PI:0))*mv,ar=al*(s<0?1:.72+.2*Math.sin(t*1.3));
  const idle=V(s*(.27+(s>0?.08:0)),(s<0?-.62:-.78)+Math.sin(t*1.4+s)*.025,(s<0?.4:.16)+osc*.2);
  const reach=V(s*(.1+(s>0?.09:0))+Math.sin(t*3.3+s*2)*.025,(s<0?-.12:-.3)+Math.sin(t*4.1+s)*.045+osc*.07,.76+osc*.13);
  const h=idle.lerp(reach,ar);
  if(ak!==null){const up=V(s*.52,s<0?.36:.2,.1),slam=V(-s*.07,s<0?-.42:-.34,.7);h.lerp(up,wind);h.lerp(slam,lunge)}
  if(H>.02)h.lerp(V(s*.55,-.35,-.1),H*.8);
  h.add(V(g('ax'+s),g('ay'+s),g('az'+s)));
  if(cw>.01){const c=(A_.cp=(A_.cp||0)+dt*(.9+v*2.4)*.5)%1,q=((c*2+(s>0?1:0))%2)/2,reachF=q<.5?1-q*2*1:(q-.5)*2,lift=q>.5?Math.sin((q-.5)*2*Math.PI):0;
   const cr=V(s*(.3+.14*lift)+g('ax'+s)*.5,.18+.62*reachF,.36-.34*lift+g('az'+s)*.4);if(ak!==null){cr.lerp(V(s*.45,.35,-.1),wind);cr.lerp(V(s*.08,.78,.24),lunge)}h.lerp(cr,cw)}
  if(eat>.01){const up_=s<0?tear:0;h.lerp(V(-s*.1+Math.sin(t*3.4+s*2)*.05,-.78+(s>0?bite*.12:0)+up_*.72,.58-up_*.16),eat)}
  if(emg>0)h.lerp(V(s*(.24+.16*Math.sin(t*5+s*1.7)),.62+.3*Math.sin(t*8.5+s*2.4),.3+.22*Math.cos(t*6.5+s)),emg);
  const target=sh.clone().add(h);
  if(die>0){const dead=sh.clone().add(V(s*.62,-.15-.35*(s>0?1:0),-.3*fd+.1).applyQuaternion(E(0,0,0)));target.lerp(dead,ss(0,.7,die))}
  const rp=R('fore'+s).sub(R('upper'+s).add(R('hand'+s)).multiplyScalar(.5)).normalize();
  ik('upper'+s,'fore'+s,'hand'+s,target,V(s*.8,-.15,-.55).normalize(),rp);
  bones['hand'+s].position.copy(R('hand'+s).sub(R('fore'+s)));
  fk('hand'+s,wq['fore'+s].clone().multiply(E((.2+ar*.5-wind*.6+lunge*.45+Math.sin(t*3.7+s*3)*.13)*live,0,s*(-.12+ar*.1))))}
 tilt.rotation.x=-fd*fall*1.52+cw*1.42;tilt.position.set(0,fall*.2+cw*.2+cw*Math.abs(Math.sin(t*2.6))*.04*mv,-cw*1.3);
 if(d!==null&&d>.75&&d<1.1)tilt.position.y+=Math.sin((d-.75)/.35*Math.PI)*.07;
}
update(0,0,{snap:true});
// ===== ZONAS DE IMPACTO =====
const lost={head:false,'upper-1':false,'upper1':false,'fore-1':false,'fore1':false};
const gone=n=>{const m=/(upper|fore|hand)(-?1)/.exec(n);if(!m)return (n==='head'||n==='top')&&lost.head;return lost['upper'+m[2]]||m[1]!=='upper'&&lost['fore'+m[2]]};
const wpos=(n,off)=>{const v=off?V(...off):V(0,0,0);return v.applyMatrix4(bones[n].matrixWorld)};
function capsules(){root.updateWorldMatrix(true,true);const L=[],c=(zone,side,bone,a,b,r)=>L.push({zone,side,bone,a,b,r});
 if(!lost.head)c('head',0,'head',wpos('head',[0,.17,.02]),wpos('head',[0,.3,.02]),.29);
 c('chest',0,'chest',wpos('chest',[0,-.03,0]),wpos('chest',[0,.26,0]),.25);c('belly',0,'spine',wpos('hips'),wpos('spine',[0,.16,0]),.22);
 for(const s of[-1,1]){if(!lost['upper'+s]){c('arm',s,'upper'+s,wpos('upper'+s),wpos('fore'+s),.1);if(!lost['fore'+s])c('arm',s,'fore'+s,wpos('fore'+s),wpos('hand'+s,[s*.05,-.13,.02]),.1)}
  c('leg',s,'thigh'+s,wpos('thigh'+s),wpos('shin'+s),.135);c('leg',s,'shin'+s,wpos('shin'+s),wpos('foot'+s),.115)}
 return L}
// rayo horizontal en coordenadas de mundo
function raycast(o,d,scale){let best=null;const tmp=new THREE.Vector3();
 for(const c of capsules()){const r=c.r*scale;for(let i=0;i<=8;i++){const q=tmp.copy(c.a).lerp(c.b,i/8),w=q.clone().sub(o),t=w.dot(d);if(t<0)continue;const dist=w.addScaledVector(d,-t).length();if(dist<r){const te=t-Math.sqrt(r*r-dist*dist);if(!best||te<best.t)best={...c,t:te,axis:q.clone(),point:o.clone().addScaledVector(d,te)}}}}
 return best}
function addWound(bone,axis,dir,r){const m=bones[bone].matrixWorld.clone().multiply(skel.boneInverses[idx[bone]]).invert(),q=axis.clone().applyMatrix4(m);wi=(wi+1)%12;wounds[wi].set(q.x,q.y,q.z,r);wdirs[wi].copy(dir).transformDirection(m)}
// ===== DESMEMBRAMIENTO =====
const raw=new THREE.MeshStandardMaterial({color:0x5c0f0b,roughness:.38,metalness:0}),ivory=new THREE.MeshStandardMaterial({color:0xcdbb98,roughness:.6});
function stumpCap(r,dir){const g=new THREE.Group(),a=new THREE.Mesh(new THREE.IcosahedronGeometry(r,1),raw);a.scale.set(1,.5,1);g.add(a);
 for(let i=0;i<6;i++){const b=new THREE.Mesh(new THREE.IcosahedronGeometry(r*.34,0),raw),an=i*1.05;b.position.set(Math.cos(an)*r*.72,.012+rand()*.02,Math.sin(an)*r*.72);g.add(b)}
 const c=new THREE.Mesh(new THREE.CylinderGeometry(r*.22,r*.27,r*1.1,6),ivory);c.position.y=r*.42;g.add(c);g.quaternion.setFromUnitVectors(V(0,1,0),dir.clone().normalize());return g}
const SEVER={head:{bones:['head','jaw'],pivot:[0,2.5,.015],root:'head',par:'neck',r:.088,dir:V(0,1,.15),rad:.3}};
for(const s of[-1,1]){SEVER['upper'+s]={bones:['upper'+s,'fore'+s,'hand'+s],pivot:V(...J['fore'+s]).toArray(),root:'upper'+s,par:'chest',r:.075,dir:R('fore'+s).sub(R('upper'+s)),rad:.1};
 SEVER['fore'+s]={bones:['fore'+s,'hand'+s],pivot:R('fore'+s).lerp(R('hand'+s),.7).toArray(),root:'fore'+s,par:'upper'+s,r:.056,dir:R('hand'+s).sub(R('fore'+s)),rad:.09}}
const pieces=new THREE.Group(),P_={},PG=cached?cached.PG:{};
{const si=G.attributes.skinIndex,sw=G.attributes.skinWeight,dom=i=>{let b=0,m=-1;for(let k=0;k<4;k++){const w=sw.getComponent(i,k);if(w>m){m=w;b=si.getComponent(i,k)}}return names[b]};
 const D=cached?null:Array.from({length:si.count},(_,i)=>dom(i));
 for(const[key,S]of Object.entries(SEVER)){let g=PG[key];if(!g){const sel=[];for(let i=0;i<si.count;i+=3){let n=0;for(let k=0;k<3;k++)if(S.bones.includes(D[i+k]))n++;if(n>=2)sel.push(i,i+1,i+2)}
  g=PG[key]=new THREE.BufferGeometry();for(const a of['position','normal','color','kind']){const A=G.attributes[a],n=A.itemSize,o=new Float32Array(sel.length*n);sel.forEach((v,j)=>{for(let k=0;k<n;k++)o[j*n+k]=A.array[v*n+k]});g.setAttribute(a,new THREE.BufferAttribute(o,n))}}
  const grp=new THREE.Group(),mesh=new THREE.Mesh(weld(g),mat);mesh.position.copy(V(...S.pivot)).negate();grp.add(mesh);
  const cut=stumpCap(S.r,V(...J[S.root]).sub(V(...S.pivot)));cut.position.copy(R(S.root)).sub(V(...S.pivot));grp.add(cut);grp.visible=false;pieces.add(grp);
  const stump=stumpCap(S.r,S.dir);stump.position.copy(R(S.root)).sub(R(S.par));stump.visible=false;bones[S.par].add(stump);
  P_[key]={grp,mesh,stump,...S}}}
CACHE.set(q,{G,PG});
function sever(key){if(lost[key])return null;if(key.startsWith('fore')&&lost['upper'+key.slice(4)])return null;root.updateWorldMatrix(true,true);const q=P_[key];
 const m=bones[q.root].matrixWorld.clone().multiply(skel.boneInverses[idx[q.root]]).multiply(new THREE.Matrix4().makeTranslation(...q.pivot));
 m.decompose(q.grp.position,q.grp.quaternion,q.grp.scale);q.grp.visible=true;lost[key]=true;bones[q.root].scale.setScalar(.001);q.stump.visible=true;
 if(key.startsWith('upper')){const f='fore'+key.slice(5);P_[f].stump.visible=false}
 return{obj:q.grp,radius:q.rad*root.getWorldScale(V()).x,key}}
function stumpWorld(key,pos,dir){const q=P_[key];root.updateWorldMatrix(true,true);q.stump.getWorldPosition(pos);dir.copy(q.dir).normalize().transformDirection(bones[q.par].matrixWorld)}
// ===== FISICAS DE MUERTE (muñeco articulado por particulas) =====
const PN=['hips','chest','neck','top','thigh-1','thigh1','shin-1','shin1','foot-1','foot1','upper-1','upper1','fore-1','fore1','hand-1','hand1'];
const rest=n=>n==='top'?V(0,2.52,.015):R(n);
const RAD={hips:.19,chest:.2,neck:.13,top:.25,'upper-1':.12,upper1:.12,'thigh-1':.13,thigh1:.13};
const CON=[];const link=(a,b,k=1,min=false)=>CON.push([PN.indexOf(a),PN.indexOf(b),rest(a).distanceTo(rest(b)),k,min]);
link('hips','chest');link('chest','neck');link('neck','top');link('hips','neck',.35);link('chest','top',.12);link('thigh-1','thigh1');link('upper-1','upper1');
for(const s of[-1,1]){link('hips','thigh'+s);link('chest','thigh'+s);link('chest','upper'+s);link('neck','upper'+s);link('hips','upper'+s,.25);link('thigh'+s,'upper'+s,.2);
 link('upper'+s,'fore'+s);link('fore'+s,'hand'+s);link('thigh'+s,'shin'+s);link('shin'+s,'foot'+s)}
for(const[a,b,f]of[['upper-1','hand-1',.5],['upper1','hand1',.5],['thigh-1','foot-1',.55],['thigh1','foot1',.55],['top','hips',.75],['foot-1','foot1',.18],['shin-1','shin1',.5]])CON.push([PN.indexOf(a),PN.indexOf(b),rest(a).distanceTo(rest(b))*f||.2,.7,true]);
let rag=null;
// vel: velocidad del cuerpo; kick: {bone, v} impulso extra en la zona golpeada (espacio del modelo)
function ragdoll(vel,kick,low){root.updateWorldMatrix(true,true);const inv=root.matrixWorld.clone().invert();
 const pts=PN.map(n=>{const p=(n==='top'?V(0,.23,.015).applyMatrix4(bones.head.matrixWorld):V(0,0,0).applyMatrix4(bones[n].matrixWorld)).applyMatrix4(inv);
  const v=vel.clone().multiplyScalar(low?1-.45*Math.min(1,p.y/2):.55+.45*Math.min(1,p.y/2));v.x+=(Math.random()-.5)*.5;v.z+=(Math.random()-.5)*.5;
  if(kick){const near={head:['top','neck'],chest:['chest','neck','upper-1','upper1'],spine:['hips','chest']}[kick.bone]||[kick.bone,kick.bone.replace('upper','fore').replace('thigh','shin')];if(near.includes(n))v.add(kick.v)}
  return{n,p,o:p.clone().addScaledVector(v,-1/120),r:RAD[n]||.085}});
 // las rodillas ceden
 for(const q of pts)if(/shin/.test(q.n))q.o.z-=.016+Math.random()*.012;
 tilt.position.set(0,0,0);tilt.rotation.set(0,0,0);rag={pts,t:0,acc:0,quiet:0};poseRag()}
function ragStep(h,col){const P=rag.pts;for(const q of P){const vx=(q.p.x-q.o.x)*.996,vy=(q.p.y-q.o.y)*.996,vz=(q.p.z-q.o.z)*.996;q.o.copy(q.p);q.p.x+=vx;q.p.y+=vy-15*h*h;q.p.z+=vz}
 const d=new THREE.Vector3();for(let it=0;it<6;it++){for(const[a,b,L,k,min]of CON){const A=P[a].p,B=P[b].p;d.subVectors(B,A);const l=d.length()||1e-4;if(min&&l>=L)continue;d.multiplyScalar((l-L)/l*.5*k);A.add(d);B.sub(d)}
  for(const q of P)if(q.p.y<q.r){q.p.y=q.r;if(it===0){q.o.x+=(q.p.x-q.o.x)*.16;q.o.z+=(q.p.z-q.o.z)*.16;if(q.o.y<q.p.y-.004)q.o.y=q.p.y+(q.p.y-q.o.y)*.25;else q.o.y=q.p.y}}}
 if(col)for(const q of P)col(q,h)}
const frame2=(a,b)=>basis(a,b.lengthSq()<1e-6?V(0,0,1):b);
function poseRag(){const P={};for(const q of rag.pts)P[q.n]=q.p;
 const two=(n,up,lat,rup,rlat)=>fk(n,frame2(up,lat).multiply(frame2(rup,rlat).invert()));
 const U=(a,b)=>P[b].clone().sub(P[a]),RU=(a,b)=>rest(b).sub(rest(a)),X=V(1,0,0);
 const hl=U('thigh-1','thigh1'),sl=U('upper-1','upper1');
 bones.hips.position.copy(P.hips);two('hips',U('hips','chest'),hl,RU('hips','chest'),X);
 two('spine',U('hips','chest'),hl.clone().normalize().add(sl.clone().normalize()),RU('hips','chest'),X);
 two('chest',U('chest','neck'),sl,RU('chest','neck'),X);
 two('neck',U('neck','top'),sl,RU('neck','top'),X);fk('head',wq.neck.clone());fk('jaw',wq.head.clone().multiply(E(.18,0,0)));
 for(const s of[-1,1]){for(const[a,b,c,base,rp]of[['upper','fore','hand','chest',R('fore'+s).sub(R('upper'+s).add(R('hand'+s)).multiplyScalar(.5)).normalize()],['thigh','shin','foot','hips',V(0,0,1)]]){
   const pole=rp.clone().applyQuaternion(wq[base]);
   fk(a+s,basis(U(a+s,b+s),pole).multiply(basis(RU(a+s,b+s),rp).invert()));
   fk(b+s,basis(U(b+s,c+s),pole).multiply(basis(RU(b+s,c+s),rp).invert()));fk(c+s,wq[b+s].clone())}}}
function ragUpdate(dt,col){if(!rag)return;rag.t+=dt;if(rag.t>4.5)return;rag.acc+=Math.min(dt,.05);root.updateWorldMatrix(true,false);while(rag.acc>=1/120){ragStep(1/120,col);rag.acc-=1/120}poseRag()}
const wake=()=>{if(rag)rag.t=Math.min(rag.t,3)};
// velocidad media del cuerpo (para saber si ya esta quieto)
const ragSpeed=()=>{if(!rag)return 0;let s=0;for(const q of rag.pts)s+=q.p.distanceTo(q.o);return s/rag.pts.length*120};
const ragPoint=(n,out)=>{root.updateWorldMatrix(true,false);return out.copy(rag.pts[PN.indexOf(n)].p).applyMatrix4(root.matrixWorld)};
const ragKick=(v)=>{if(!rag)return;wake();for(const q of rag.pts){q.o.addScaledVector(v,-1/120*(.6+Math.random()*.8))}};
// levantarse: guarda la postura tumbada en el mundo y despues la funde con la animacion
function capture(){root.updateWorldMatrix(true,true);const q={};for(const n of names)q[n]=bones[n].quaternion.clone();
 const hp=new THREE.Vector3(),hq=new THREE.Quaternion(),s=new THREE.Vector3();bones.hips.matrixWorld.decompose(hp,hq,s);
 const head=new THREE.Vector3().setFromMatrixPosition(bones.head.matrixWorld),cq=new THREE.Quaternion().setFromRotationMatrix(bones.chest.matrixWorld.clone().extractRotation(bones.chest.matrixWorld));
 const fwd=V(0,0,1).applyQuaternion(cq);rag=null;return{q,hp,hq,dx:head.x-hp.x,dz:head.z-hp.z,down:fwd.y<0}}
function blendFrom(a,k,dip){root.updateWorldMatrix(true,true);const hp=new THREE.Vector3(),hq=new THREE.Quaternion(),s=new THREE.Vector3(),b=bones.hips;b.matrixWorld.decompose(hp,hq,s);
 const p=a.hp.clone().lerp(hp,k);p.y-=dip;const wq_=a.hq.clone().slerp(hq,k),pq=new THREE.Quaternion(),pp=new THREE.Vector3();b.parent.matrixWorld.decompose(pp,pq,s);
 b.position.copy(p.applyMatrix4(b.parent.matrixWorld.clone().invert()));b.quaternion.copy(pq.invert().multiply(wq_));
 for(const n of names)if(n!=='hips')bones[n].quaternion.copy(a.q[n].clone().slerp(bones[n].quaternion,k))}
function ragPos(out){const p=rag.pts[1].p;root.updateWorldMatrix(true,false);return out.copy(p).applyMatrix4(root.matrixWorld)}
function reset(){rag=null;for(const k in SP)SP[k].x=SP[k].v=0;for(const w of wounds)w.set(0,-99,0,.001);
 for(const k in lost)lost[k]=false;for(const k in P_){P_[k].grp.visible=false;P_[k].stump.visible=false}
 for(const n of names){bones[n].scale.setScalar(1);bones[n].quaternion.identity();bones[n].position.copy(R(n));if(PA[n])bones[n].position.sub(R(PA[n]))}
 tilt.position.set(0,0,0);tilt.rotation.set(0,0,0);A_.cw=0;A_.v=0;A_.al=0;A_.t=Math.random()*30;A_.ph=Math.random()}
function chestWorld(out){root.updateWorldMatrix(true,true);return out.setFromMatrixPosition(bones.chest.matrixWorld)}
return{mesh,root,skel,bones,update,makeShadow,mat,G,tint:(a,b)=>{t1.set(...a);t2.set(...b)},impact,raycast,addWound,sever,stumpWorld,lost,pieces,ragdoll,ragUpdate,ragPos,ragPoint,ragSpeed,ragKick,wake,capture,blendFrom,get ragging(){return!!rag},reset,chestWorld,get phase(){return A_.ph},tris:G.attributes.position.count/3}}
