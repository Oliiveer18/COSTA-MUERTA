// pueblo, puerto y base militar: piezas rehechas con volumen propio
import * as THREE from 'three';
import {MAT} from './finish.js';
import {createNature} from './nature.js';

export function createTown({Kit,Fin,rr,R}){
 const {crown,blade}=createNature.tools;
 function K0(){const K=Kit(),F=Fin(K);K.clump=[];K.blade=[];return[K,F]}
 // saco lleno: esquinas redondas, panza y bocas apretadas
 function bag(F,w,h,d,c,x,y,z,ry,rz=0){const g=new THREE.BoxGeometry(2,2,2,4,2,2),P=g.attributes.position;
  for(let i=0;i<P.count;i++){let u=P.getX(i),v=P.getY(i),q=P.getZ(i);const end=Math.abs(u)>.9?1:0,m=Math.pow(Math.pow(Math.abs(v),3.2)+Math.pow(Math.abs(q),3.2),1/3.2)||1,s=Math.max(Math.abs(v),Math.abs(q))/m;
   v*=s*(end?.46:Math.abs(u)>.4?.94:1.06);q*=s*(end?.74:Math.abs(u)>.4?.97:1.03);if(end)u*=.93+.07*(1-Math.abs(q));P.setXYZ(i,u*w/2,(v<-.6?-.6+(v+.6)*.35:v)*h/2,q*d/2)}
  g.deleteAttribute('normal');g.computeVertexNormals();F.geo(g,c,MAT.cloth,x,y,z,ry,0,rz,.07)}
 // cara de chapa ondulada vertical
 function wave(F,x0,z0,x1,z1,y0,y1,c){const dx=x1-x0,dz=z1-z0,L=Math.hypot(dx,dz),nx=-dz/L,nz=dx/L;
  F.rows((a,b,o)=>[x0+dx*a/L+nx*o,y1-b,z0+dz*a/L+nz*o],L,y1-y0,c,c,'wave',MAT.panel)}
 // superficie entre dos hileras de puntos
 function skin(F,A,B,c,mat,out){const pos=[],ref=new THREE.Vector3();const tri=(p,q,r)=>{const a=new THREE.Vector3(...p),e=new THREE.Vector3(...q).sub(a),f=new THREE.Vector3(...r).sub(a),n=e.cross(f);ref.set((p[0]+q[0]+r[0])/3,(p[1]+q[1]+r[1])/3,(p[2]+q[2]+r[2])/3);const m=out(ref);if(n.dot(m)<0)[q,r]=[r,q];pos.push(...p,...q,...r)};
  for(let i=0;i<A.length-1;i++){tri(A[i],A[i+1],B[i+1]);tri(A[i],B[i+1],B[i])}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();F.geo(g,c,mat,0,0,0,0,0,0,.04)}
 // listones finos sin bisel
 const thin=(F,w,h,d,c,mat,x,y,z,ry=0,rx=0,rz=0)=>F.geo(new THREE.BoxGeometry(w,h,d),c,mat,x,y,z,ry,rx,rz,.03);
 const D={
  sandbags(){const[K,F]=K0();F.ao(0,0,2.35,.72);const C=['#b9a574','#a8976a','#c4b184','#9d8d62'];
   for(let r=0;r<3;r++){const n=7-r;for(let i=0;i<n;i++)bag(F,.72,.31,.52,C[(i+r*3)%4],-1.86+i*.61+r*.305,.13+r*.25,R(-.05,.05)+(r===1?.03:0),R(-.12,.12),R(-.05,.05))}
   bag(F,.68,.3,.48,C[1],2.1,.12,.48,.9);for(let i=0;i<6;i++)F.crag(R(.04,.09),'#9a8f7e',R(-2.2,2.2),.02,R(.35,.6)*(rr()<.5?-1:1),1.2,.6,1,0,3);K.colB(0,0,2.1,.4,.9);return K},
  cart(){const[K,F]=K0();F.ao(0,0,1.55,1.05);const W='#8a6640',V='#775634',I='#4a4540';
   for(let i=0;i<7;i++)F.box(.305,.1,1.3,i%2?W:'#99744b',MAT.wood,-.945+i*.315,.76,0,R(-.01,.01),0,0,.018);
   for(const z of[-.66,.66]){for(const y of[.93,1.13])F.box(2.22,.17,.07,y>1?'#836038':V,MAT.wood,0,y,z,0,0,0,.018);for(const x of[-1.05,0,1.05])F.box(.09,.55,.1,'#5e442b',MAT.wood,x,1.0,z*1.03,0,0,0,.015);
    const wz=z*1.27;F.geo(new THREE.TorusGeometry(.47,.062,5,18),'#5a4128',MAT.wood,-.4,.53,wz);F.geo(new THREE.TorusGeometry(.535,.02,3,18),I,MAT.metal,-.4,.53,wz);for(let k=0;k<4;k++)F.box(.9,.07,.055,'#7c5c39',MAT.wood,-.4,.53,wz,0,0,k*.785,.012);F.cyl(.1,.1,.17,9,I,MAT.metal,-.4,.53,wz,0,Math.PI/2)}
   F.box(.12,.12,1.9,I,MAT.metal,-.4,.55,0);for(const z of[-.33,.33])F.box(1.55,.095,.095,'#6e4f30',MAT.wood,1.68,.66,z,0,0,-.18,.02);F.box(.09,.09,.8,'#6e4f30',MAT.wood,2.38,.54,0,0,0,0,.02);F.box(.09,.7,.09,'#5e442b',MAT.wood,.95,.37,0,0,0,0,.02);
   bag(F,.66,.42,.46,'#c2a66a',-.62,1.03,.22,.3);bag(F,.6,.4,.44,'#b29760',-.55,1.02,-.3,-.25);bag(F,.64,.38,.45,'#cdb57c',.15,1.0,.02,1.4);bag(F,.55,.36,.4,'#bda26a',-.35,1.37,-.03,.8,.12);
   for(const[x,z]of[[.72,.3],[.72,-.25]])F.lathe([[0,0],[.15,0],[.2,.13],[.2,.24],[.15,.37],[0,.37]],8,'#8a5a30',MAT.wood,x,.81,z);K.colB(0,0,1.3,.85,1.4);return K},
  boat(){const[K,F]=K0();F.ao(.1,0,2.85,1.35,0);const P='#2f6f80',S='#e8dfc8',I='#9a7750';
   const st=[[-2.25,.7,.1],[-1.5,.83,.04],[-.5,.9,.02],[.5,.87,.04],[1.4,.7,.1],[2.1,.37,.2],[2.62,.03,.38]];
   const line=(s,k,y,inset=0)=>st.map(([x,w,kl])=>[x-inset*(x>2?.12:x<-2?-.1:0),y==='k'?kl+inset*1.2:y+(x>1.4?(x-1.4)*.2:0),s*Math.max(.004,w*k-inset)]);
   for(const s of[-1,1]){const out=m=>new THREE.Vector3(0,-.25,s),inn=m=>new THREE.Vector3(0,.7,-s);
    const g=line(s,1,.9),t=line(s,.99,.7),c=line(s,.84,.34),k=line(s,.16,'k');
    skin(F,g,t,S,MAT.wood,out);skin(F,t,c,P,MAT.wood,out);skin(F,c,k,'#8a3f2c',MAT.wood,out);
    const gi=line(s,1,.89,.075),ci=line(s,.84,.38,.075),ki=line(s,.16,'k',.075);skin(F,gi,ci,I,MAT.wood,inn);skin(F,ci,ki,'#7d5f3d',MAT.wood,inn);skin(F,g,gi,'#7a5a3a',MAT.wood,()=>new THREE.Vector3(0,1,0));
    for(let i=0;i<st.length-1;i++){F.rope([g[i][0],g[i][1]+.025,g[i][2]],[g[i+1][0],g[i+1][1]+.025,g[i+1][2]],.045,'#d9ccaa',MAT.wood);F.rope([c[i][0],c[i][1],c[i][2]*1.01],[c[i+1][0],c[i+1][1],c[i+1][2]*1.01],.016,'#d9ccaa',MAT.wood)}
    skin(F,line(s,.16,'k'),line(0,0,'k'),'#6e3424',MAT.wood,()=>new THREE.Vector3(0,-1,0))}
   // popa
   const x=-2.25,A=[[x,.9,-.7],[x,.7,-.69],[x,.34,-.59],[x,.1,-.11]],B=A.map(p=>[p[0],p[1],-p[2]]);skin(F,A,B,P,MAT.wood,()=>new THREE.Vector3(-1,0,0));skin(F,A.map(p=>[p[0]+.07,p[1],p[2]*.93]),B.map(p=>[p[0]+.07,p[1],p[2]*.93]),I,MAT.wood,()=>new THREE.Vector3(1,0,0));
   F.box(.13,.07,1.46,'#7a5a3a',MAT.wood,x+.03,.92,0,0,0,0,.015);
   for(let i=0;i<5;i++)F.box(3.6-Math.abs(i-2)*.12,.04,.155,i%2?'#8b6a45':'#7a5b3b',MAT.wood,-.35,.37,(i-2)*.17,0,0,0,.008);
   for(const[bx,w]of[[-1.45,1.58],[-.15,1.7],[1.1,1.44]]){F.box(.3,.075,w,'#b98f5c',MAT.wood,bx,.72,0,0,0,0,.015);for(const s of[-1,1])F.box(.09,.5,.07,'#7a5a3a',MAT.wood,bx,.6,s*(w/2-.04),0,0,0,.006)}
   F.rope([-1.9,.8,.28],[1.45,.99,-.5],.034,'#a8855a',MAT.wood);F.box(.52,.035,.2,'#a8855a',MAT.wood,1.66,1.0,-.55,.23,0,.05,.008);
   F.coil(.19,.032,'#c9b98d',MAT.rope,1.75,.52,.04,0,Math.PI/2);F.coil(.13,.03,'#c9b98d',MAT.rope,1.74,.58,.05,0,Math.PI/2);
   F.rope([2.62,1.1,0],[3.15,.04,.35],.018,'#c9b98d');K.colB(0,0,2.4,1,1);return K},
  wreck(){const[K,F]=K0();F.ao(0,0,2.5,1.4);const C='#7c5640',C2='#6d4a37',U='#40302a',G='#1e2426';
   // bajos, aletas y paragolpes
   F.box(3.9,.2,1.55,U,MAT.metal,0,.52,0,0,0,.04);
   const side=new THREE.Shape();side.moveTo(-2.02,.5);side.lineTo(-1.84,.5);side.absarc(-1.35,.46,.52,Math.PI*.96,.04,true);side.lineTo(.84,.5);side.absarc(1.35,.46,.52,Math.PI*.96,.04,true);side.lineTo(2.02,.5);side.lineTo(2.04,.98);side.lineTo(1.72,1.14);side.lineTo(.72,1.2);side.lineTo(-1.62,1.2);side.lineTo(-2.02,1.08);
   for(const s of[-1,1]){const g=new THREE.ExtrudeGeometry(side,{depth:.12,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:1,curveSegments:6});g.translate(0,0,-.06);F.geo(g,s>0?C:C2,MAT.metal,0,.03,s*.88);
    for(const x of[-1.35,1.35])F.geo(new THREE.TorusGeometry(.55,.055,4,10,Math.PI),U,MAT.metal,x,.47,s*.95);
    for(const[a,b]of[[-.78,-.78],[.18,.18]])F.box(.025,.6,.02,'#2c2019',MAT.plain,a,.86,s*.975,0,0,0,.002);for(const x of[-.5,.45])F.box(.17,.045,.05,'#8e9296',MAT.metal,x,1.0,s*.975,0,0,0,.008)}
   F.box(.55,.62,1.68,C2,MAT.metal,-1.76,.84,0,0,0,.02,.07);F.box(1.5,.1,1.7,C2,MAT.metal,-.5,.62,0);
   // vano motor y capo levantado
   F.box(1.2,.28,1.66,U,MAT.metal,1.35,.73,0);F.box(.62,.3,.7,'#33302a',MAT.metal,1.28,.98,-.05,.05,0,0,.06);F.cyl(.17,.17,.1,10,'#55534c',MAT.metal,1.2,1.17,-.05);for(let i=0;i<3;i++)F.rope([1.0+i*.22,1.1,-.45],[1.1+i*.2,1.15,.5],.025,'#26221e',MAT.plain);
   F.box(1.12,.07,1.64,C,MAT.metal,1.17,1.68,.02,.03,0,-.74,.02);F.rope([1.55,1.0,.7],[1.35,1.78,.68],.016,'#55534c',MAT.metal);
   F.box(.16,.42,1.68,C2,MAT.metal,2.0,.82,0,0,0,0,.05);for(let i=0;i<5;i++)F.box(.03,.035,.9,'#8e9296',MAT.metal,2.1,.7+i*.065,0,0,0,0,.004);
   for(const s of[-1,1]){F.cyl(.12,.12,.07,10,'#9aa4a8',MAT.metal,2.085,.9,s*.64,0,0,Math.PI/2);if(s>0)F.cyl(.085,.085,.03,10,G,MAT.plain,2.12,.9,s*.64,0,0,Math.PI/2)}
   F.box(.2,.17,1.9,'#8a8578',MAT.metal,2.13,.52,0,0,.045,0,.05);F.box(.2,.17,1.85,'#8a8578',MAT.metal,-2.13,.55,0,0,0,0,.05);
   // cabina: pilares, techo hundido, cristales rotos y asientos
   const post=(a,b,z)=>F.rope([a[0],a[1],z],[b[0],b[1],z*.94],.05,C,MAT.metal);
   for(const s of[-1,1]){post([.74,1.2],[.33,1.9],s*.88);post([-.34,1.2],[-.34,1.92],s*.88);post([-1.52,1.2],[-1.3,1.9],s*.88);F.box(1.66,.08,.09,C,MAT.metal,-.48,1.9,s*.83,0,0,.012,.025)}
   F.box(1.7,.09,1.66,C,MAT.metal,-.48,1.93,0,0,.02,.016,.04);F.box(.55,.03,.6,C2,MAT.metal,-.65,1.975,.2,.3,.03,0,.008);
   F.box(.025,.66,.68,G,MAT.plain,.54,1.54,-.43,0,0,.53,.003);for(const[y,z,h]of[[1.31,.65,.2],[1.74,.2,.16],[1.33,.2,.14]])F.geo(new THREE.TetrahedronGeometry(h*.7),G,MAT.plain,y>1.5?.36:.66,y,z,rr(),rr(),rr());
   F.box(.025,.64,1.5,G,MAT.plain,-1.43,1.55,0,0,0,-.3,.003);F.box(.88,.62,.025,G,MAT.plain,-.84,1.54,-.86,0,0,0,.003);
   F.box(.16,.55,1.4,'#3c2c1c',MAT.cloth,-.95,1.38,0,0,0,.18,.06);F.box(.14,.46,.6,'#3c2c1c',MAT.cloth,.02,1.34,.38,0,0,.2,.05);F.geo(new THREE.TorusGeometry(.19,.026,4,12),'#26221e',MAT.plain,.5,1.36,.38,Math.PI/2,0,.35);
   // ruedas: tres puestas, una calzada con bloques
   for(const x of[-1.35,1.35])for(const s of[-1,1]){if(x>0&&s>0){F.cyl(.13,.13,.2,9,'#55534c',MAT.metal,x,.46,.82,0,Math.PI/2);F.box(.42,.19,.3,'#8b8173',MAT.concrete,x,.1,.7,.2);F.box(.38,.18,.28,'#9a9184',MAT.concrete,x,.29,.7,-.15);continue}
    F.geo(new THREE.TorusGeometry(.31,.15,6,14),'#1c1a17',MAT.plain,x,.4,s*.93);F.cyl(.2,.2,.2,12,'#8e9296',MAT.metal,x,.4,s*.93,0,Math.PI/2);F.cyl(.075,.075,.25,8,'#55534c',MAT.metal,x,.4,s*.93,0,Math.PI/2)}
   F.geo(new THREE.TorusGeometry(.31,.15,6,14),'#1c1a17',MAT.plain,1.75,.15,1.55,.3,Math.PI/2);F.cyl(.2,.2,.17,12,'#8e9296',MAT.metal,1.75,.15,1.55);
   for(let i=0;i<9;i++)thin(F,R(.1,.34),.035,R(.08,.22),i%2?C:C2,MAT.metal,R(-2.7,2.7),.03,R(1.05,1.7)*(rr()<.5?-1:1),R(0,3),R(-.2,.2));
   for(let i=0;i<12;i++){const a=R(0,6.3);blade(K,Math.cos(a)*R(1.9,2.3),0,Math.sin(a)*R(.95,1.15),a,R(.2,.45),.03,R(.3,.6),'#7d7a3c','#c2b668')}
   K.colB(0,0,2.05,1.05,1.8);return K},
  fence(){const[K,F]=K0();F.ao(0,0,3.3,.45);const M='#6f706a',W='#9a9c94';
   for(const x of[-3,0,3]){F.box(.3,.2,.36,'#9a9184',MAT.concrete,x,.09,0,0,0,0,.05);F.cyl(.065,.075,2.3,8,M,MAT.metal,x,1.2,0);F.cyl(.085,.085,.06,8,'#55564f',MAT.metal,x,2.37,0);F.rope([x,2.33,0],[x,2.58,.27],.032,M,MAT.metal)}
   for(const y of[.28,2.2])F.rope([-3,y,.02],[3,y,.02],.026,W,MAT.metal);for(const y of[.95,1.55])thin(F,6,.022,.022,'#8b8c84',MAT.metal,0,y,.02);
   for(let i=-14;i<=14;i++)for(const s of[-1,1]){const x=i*.205;thin(F,.017,2.36,.017,'#8f9189',MAT.metal,Math.max(-2.62,Math.min(2.62,x)),1.24,.02+s*.012,0,0,s*.56);K.solid[K.solid.length-1].userData.sh=i%2===0?undefined:null}
   for(const[z,y]of[[.14,2.45],[.27,2.58]])F.rope([-3,y,z],[3,y,z],.011,W,MAT.metal);
   for(let i=0;i<17;i++){const x=-2.9+i*.362;F.coil(.2,.011,'#aaaca3',MAT.metal,x,2.44,.02,Math.PI/2+(i%2?.42:-.42),0,0);if(i%2===0)K.solid[K.solid.length-1].userData.sh=undefined;F.geo(new THREE.TetrahedronGeometry(.042),'#d4d5ce',MAT.metal,x+R(-.1,.1),2.44+(rr()<.5?-.19:.19),R(-.12,.14),rr()*3,rr()*3)}
   F.box(.62,.44,.035,'#e6b23c',MAT.metal,-1.45,1.35,.07,0,0,.03,.006);for(let i=0;i<3;i++)F.box(.1,.025,.01,'#26221e',MAT.plain,-1.6+i*.15,1.35,.095,0,0,.75,.001);F.box(.46,.05,.01,'#26221e',MAT.plain,-1.45,1.22,.095,0,0,.03,.001);
   for(let i=0;i<14;i++){const x=R(-3,3);blade(K,x,0,R(-.2,.3),R(0,6.3),R(.2,.42),.028,R(.25,.6),'#7d7a3c','#c2b668')}
   K.colB(0,0,3.05,.16,2.4);return K},
  ruin(){const[K,F]=K0();F.ao(0,.1,3,1.3);const A='#a29d86',B='#94907b';
   F.box(5.3,.2,1.75,'#827e73',MAT.concrete,0,.09,0,0,0,0,.05);for(let i=0;i<4;i++)F.box(1.22,.24,1.38,i%2?'#8f8b76':'#9a957f',MAT.concrete,-1.89+i*1.26+R(-.02,.02),.31,R(-.02,.02),R(-.02,.02),0,0,.05);
   [2.2,1.35,3.3].forEach((h,i)=>{const x=-1.8+i*1.8,n=Math.round(h/.55);F.box(1.02,.16,1.02,'#7f7b68',MAT.concrete,x,.5,0,0,0,0,.04);F.cyl(.47,.53,.16,14,A,MAT.concrete,x,.65,0);
    for(let k=0;k<n;k++)F.lathe([[0,0],[.39,0],[.425,.04],[.405,.49],[.37,.53],[0,.53]],11,k%2?A:B,MAT.concrete,x+R(-.035,.035),.72+k*.54,R(-.035,.035),R(0,1),.17);
    const top=.72+n*.54;if(i!==1){F.cyl(.54,.42,.17,14,A,MAT.concrete,x,top+.08,0);F.box(1.12,.2,1.12,'#7f7b68',MAT.concrete,x,top+.26,0,R(-.08,.08),0,0,.05);crown(K,x+.22,top+.36,.28,.42,6,'#37662a','#9fce45',.5,.5)}
    else F.crag(.4,B,x,top+.05,0,1,.75,1,2,9);
    for(let k=0;k<9;k++)crown(K,x+Math.cos(k*.8)*.43,.75+k*(n*.54-.3)/9,Math.sin(k*.8)*.43,.14,i===1?2:1,'#2f5424','#7fa83a',.3,.5)});
   F.cyl(.4,.4,.95,14,B,MAT.concrete,.75,.37,1.5,.5,0,Math.PI/2);F.cyl(.4,.4,.5,14,A,MAT.concrete,1.75,.22,1.15,-.9,.25,Math.PI/2);F.box(1.05,.2,1.05,'#7f7b68',MAT.concrete,-.75,.2,1.75,.7,.22,.05,.05);
   F.crag(.52,'#8c8873',2.65,.2,.85,1,.8,1,2,11);F.crag(.36,'#9a957e',-2.4,.16,1.35,1.2,.8,1,2,9);for(let i=0;i<12;i++)F.crag(R(.06,.17),i%2?'#9a957e':'#8b867a',R(-3,3),.04,R(.8,2.2)*(rr()<.3?-1:1),1.2,.7,1,0,4);
   for(let i=0;i<16;i++){const a=R(0,6.3);blade(K,Math.cos(a)*R(2,2.9),0,Math.sin(a)*R(.85,1.5),a,R(.2,.45),.035,R(.3,.6),'#4a7028','#93b84a')}
   K.colB(0,0,2.5,.7,3);return K},
  well(){const[K,F]=K0();F.ao(0,0,1.65,1.65);const S=['#a9a093','#8b8275','#9a9184','#b3ac9b'];
   F.cyl(.82,.86,.8,16,'#6f6a60',MAT.concrete,0,.4,0,0,0,0,true);
   for(let r=0;r<3;r++)for(let i=0;i<11;i++){const a=(i+r*.5)/11*6.283;F.box(.24,.25,.53,S[(i+r*2)%4],MAT.concrete,Math.cos(a)*.95,.13+r*.265,Math.sin(a)*.95,-a+R(-.03,.03),0,0,.06)}
   for(let i=0;i<12;i++){const a=i/12*6.283;F.box(.34,.14,.5,i%2?'#b3ac9b':'#9d998e',MAT.concrete,Math.cos(a)*.93,.87,Math.sin(a)*.93,-a,0,0,.045)}
   F.cyl(.78,.78,.03,16,'#1b3b44',MAT.plain,0,.64,0);
   for(const x of[-.93,.93]){F.box(.15,1.85,.17,'#6e5139',MAT.wood,x,1.74,0,0,0,0,.03);F.rope([x,2.05,0],[x*.65,2.5,0],.04,'#6e5139',MAT.wood)}
   F.cyl(.085,.085,1.8,10,'#8a6a45',MAT.wood,0,1.95,0,0,0,Math.PI/2);for(let i=0;i<6;i++)F.coil(.1,.022,'#c9b98d',MAT.rope,-.2+i*.055,1.95,0,Math.PI/2);
   F.rope([1.0,1.95,0],[1.18,1.95,0],.03,'#4a4540',MAT.metal);F.rope([1.18,1.95,0],[1.18,1.7,.14],.026,'#4a4540',MAT.metal);F.rope([1.18,1.7,.14],[1.38,1.7,.14],.032,'#6e5139',MAT.wood);
   F.rope([.05,1.87,.08],[.05,1.36,.08],.016,'#c9b98d');F.lathe([[0,0],[.15,0],[.19,.28],[.165,.28],[.14,.05],[0,.05]],10,'#8a5a30',MAT.wood,.05,1.02,.08);F.coil(.185,.016,'#4a4540',MAT.metal,.05,1.24,.08,0,Math.PI/2);F.coil(.17,.012,'#4a4540',MAT.metal,.05,1.3,.08);
   F.roof(1.8,1.3,.55,2.5,'#a8472c','#8c3722');for(let i=0;i<7;i++){const a=R(0,6.3);F.crag(R(.06,.13),'#9a8f7e',Math.cos(a)*R(1.2,1.55),.03,Math.sin(a)*R(1.2,1.55),1.2,.7,1,0,4)}
   for(let i=0;i<12;i++){const a=R(0,6.3);blade(K,Math.cos(a)*1.13,0,Math.sin(a)*1.13,a,R(.18,.38),.035,R(.3,.6),'#4a7028','#93b84a')}
   K.colC(0,0,1.15,2);return K}};
 function container(c){const[K,F]=K0(),E=new THREE.Color(c).multiplyScalar(.55).getStyle(),L=new THREE.Color(c).multiplyScalar(.8).getStyle();F.ao(0,0,3.4,1.65);
  F.box(5.9,2.22,2.3,E,MAT.metal,0,1.28,0,0,0,0,.02);
  for(const s of[-1,1])wave(F,-2.9*s,1.17*s,2.9*s,1.17*s,.2,2.37,c);wave(F,-2.97,-1.1,-2.97,1.1,.2,2.37,c);
  F.rows((a,b,o)=>[a-2.9,2.41+o,b-1.14],5.8,2.28,L,L,'wave',MAT.panel);
  for(const y of[.13,2.43]){for(const z of[-1.2,1.2])F.box(6.08,.17,.14,E,MAT.metal,0,y,z,0,0,0,.025);for(const x of[-2.97,2.97])F.box(.14,.17,2.4,E,MAT.metal,x,y,0,0,0,0,.025)}
  for(const x of[-2.98,2.98])for(const z of[-1.2,1.2]){F.box(.17,2.3,.17,E,MAT.metal,x,1.28,z,0,0,0,.025);for(const y of[.13,2.46]){F.box(.24,.21,.24,'#55534c',MAT.metal,x,y,z,0,0,0,.035)}}
  for(const z of[-.56,.56]){F.box(.07,2.14,1.08,c,MAT.metal,2.98,1.28,z,0,0,0,.015);for(const d of[-.24,.24]){F.cyl(.028,.028,2.16,6,'#c9c4b4',MAT.metal,3.05,1.28,z+d);for(const y of[.4,2.15])F.box(.06,.09,.12,'#55534c',MAT.metal,3.045,y,z+d,0,0,0,.008)}F.box(.04,.05,.34,'#c9c4b4',MAT.metal,3.08,1.1,z+.07,0,0,0,.006)}
  for(const s of[-1,1]){F.box(1.1,.5,.02,'#e9dfc6',MAT.metal,-1.5*s,1.62,s*1.295,0,0,0,.003);for(let i=0;i<5;i++)F.box(.09,.26,.012,'#26221e',MAT.plain,-1.5*s-.34+i*.17,1.62,s*1.31,0,0,0,.001)}
  K.colB(0,0,3.05,1.25,2.5);return K}
 Object.assign(D,{container0:()=>container('#a8492f'),container1:()=>container('#2f6577'),container2:()=>container('#b58a2c')});
 return D}
