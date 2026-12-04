// acabado "mar, sal y arena": formas biseladas, materiales por codigo (veta, oxido, lona, hormigon, piedra, corteza),
// desgaste en los bordes, arena acumulada en la base y sombra de contacto
import * as THREE from 'three';

export const MAT={plain:0,wood:1,metal:2,cloth:3,concrete:4,stone:5,bark:6,rope:7,panel:8,basalt:9,char:10,flesh:11,bone:12};

const SET=(m,l)=>l.split(' ').map(c=>['#'+c,m]);
// material que corresponde a cada color de la paleta; lo que no esta aqui se deduce por tono
const BY=Object.fromEntries([
 ...SET(MAT.cloth,'e9dfc6 d9c9a0 c4b184 b6a276 a8956c c9b98d d8cba6 d8c8a4 e8dfc8 e6dcc4 c0452f 3f7d8c d8a83a e8663a b8603e 3f6f70 5f6b45 a8976a b5a478 ab9a6e b8a77a'),
 ...SET(MAT.concrete,'9a8f7e 877c6d 8b8173 9a9184 7d796f 9d998e 827e73 8f8b80 98948a a7a398 b3ac9b 6f6a60 6f6a61 7d776a 8c8873 9a957e 8b867a a39e91 e6e1d2 d8d2c0 c4bda8 b79c78 8f6a55'),
 ...SET(MAT.metal,'33302a 3c3a34 3d3a34 4a4c46 4a4d45 4a4e40 4a5040 4a5456 4e504a 4e5540 545850 55594b 55603f 55604a 5d6150 5f6a6c 5f6d73 4f5c62 5f7480 666b59 6d6038 6d6f66 6d7260 6e7049 6e7268 6f8186 7d8a86 7d805c 8a8578 8e9296 9aa0a0 b8b6ac b9bcc0 c9c4b4 d5d2c8 a83b28 b3392b c23327 c63f33 a8502e a86a34 e6b23c e2bb42 d09a24 b8861d d8b45a 8a5a3f 7c4a3a 9a8a62 3a3d36 3d4346 5c5c55 77794f 55534c'),
 ...SET(MAT.concrete,'d9c29a b9cdc7 cf9a6e a8472c 8c3722 a29d86 94907b 7f7b68 68665c'),
 ...SET(MAT.metal,'3f6676 355665 a8492f 2f6577 b58a2c a06a4c 8a5940 5f6b70 4e5a5f 3f4446 575d5f 8f9488 82877b 5e625a 58604a 49503d 6b6a3e 58592f 6d4a37 7c5640 5c3e2e 4a3226 c9c2ac a33a28 2f302f 3d3e3c 37332e 3a362e 6f706a 8b8c84 7d7e77'),
 ...SET(MAT.rope,'b99a62'),
 ...SET(MAT.plain,'1c1a17 1e2426 111b21 14140f 201d1a 21160e 232a1b 26272a 27261f 2b2a27 2c2925 2c2b27 17282a 1d2a30 2a1d16 3c2c1c d9577a e8b53a c8552f 3d6b23 6d9a30 6fa233 7f9d35 85b53c 7c8f45')]);
const hsl={h:0,s:0,l:0},tc=new THREE.Color();
export function shadowParts(list){const out=[];for(const g of list){let p=g.userData.sh;if(p===null)continue;p=p||g;const q=new THREE.BufferGeometry();q.setAttribute('position',(p.index?p.toNonIndexed():p).attributes.position);out.push(q)}return out}
export function matOf(c){if(typeof c!=='string')return MAT.plain;if(c in BY)return BY[c];tc.set(c).getHSL(hsl,THREE.SRGBColorSpace);if(hsl.l<.14)return MAT.plain;if(hsl.s<.12)return MAT.metal;return hsl.h<.13||hsl.h>.95?MAT.wood:MAT.cloth}
const STONES=new Set(['#9a8f7e','#877c6d','#a79a86','#6f6a61','#7d776a','#98948a','#8c8873','#9a957e','#8e8474','#a0947f','#7d7466','#857a69']);

export function createFinish({paint,rr,R}){
 const V=()=>new THREE.Vector3();
 // atributos extra: aG coordenadas de la veta, aL/aH para medir la distancia a la arista, aM material
 function tag(g,mat,G,L,H){const n=g.attributes.position.count,a=new Float32Array(n*3),b=new Float32Array(n*3),c=new Float32Array(n*3),m=new Float32Array(n).fill(mat),s=rr()*40,P=g.attributes.position,v=V();
  for(let i=0;i<n;i++){v.fromBufferAttribute(P,i);const q=G(v,i),l=L?L(v,i):[0,0,0],h=H||[9,9,9];a.set([q[0]+s,q[1]+s*.37,q[2]+s*.71],i*3);b.set(l,i*3);c.set(h,i*3)}
  g.setAttribute('aG',new THREE.BufferAttribute(a,3));g.setAttribute('aL',new THREE.BufferAttribute(b,3));g.setAttribute('aH',new THREE.BufferAttribute(c,3));g.setAttribute('aM',new THREE.BufferAttribute(m,1));return g}
 const place=(g,x=0,y=0,z=0,ry=0,rx=0,rz=0)=>{if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz);if(ry)g.rotateY(ry);g.translate(x,y,z);return g};
 // caja con las aristas biseladas (44 triangulos)
 function chamfer(w,h,d,b){const H=[w/2,h/2,d/2],pos=[],nor=[];b=Math.min(b,w*.3,h*.3,d*.3);
  const pt=(s,ax)=>[0,1,2].map(k=>s[k]*(H[k]-(k===ax?0:b)));
  const tri=(A,B,C)=>{const a=new THREE.Vector3(...A.p),e=new THREE.Vector3(...B.p).sub(a),f=new THREE.Vector3(...C.p).sub(a),n=e.cross(f),m=a.add(new THREE.Vector3(...B.p)).add(new THREE.Vector3(...C.p));if(n.dot(m)<0)[B,C]=[C,B];for(const q of[A,B,C]){pos.push(...q.p);nor.push(...q.n)}};
  const vert=(s,ax)=>({p:pt(s,ax),n:[0,1,2].map(k=>k===ax?s[k]:0)});
  for(let ax=0;ax<3;ax++)for(const sg of[-1,1]){const u=(ax+1)%3,v=(ax+2)%3,q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{const s=[0,0,0];s[ax]=sg;s[u]=i;s[v]=j;return vert(s,ax)});tri(q[0],q[1],q[2]);tri(q[0],q[2],q[3])}
  for(let ax=0;ax<3;ax++){const u=(ax+1)%3,v=(ax+2)%3;for(const i of[-1,1])for(const j of[-1,1]){const s0=[0,0,0],s1=[0,0,0];s0[u]=s1[u]=i;s0[v]=s1[v]=j;s0[ax]=-1;s1[ax]=1;tri(vert(s0,u),vert(s1,u),vert(s1,v));tri(vert(s0,u),vert(s1,v),vert(s0,v))}}
  for(const i of[-1,1])for(const j of[-1,1])for(const k of[-1,1]){const s=[i,j,k];tri(vert(s,0),vert(s,1),vert(s,2))}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));return g}
 const order=(w,h,d)=>{const s=[w,h,d],i=s.indexOf(Math.max(w,h,d));return[i,(i+1)%3,(i+2)%3]};
 function Fin(K){K.fin=true;K.frond=[];K.ao=[];
  const F={
   box(w,h,d,c,mat,x,y,z,ry,rx,rz,b=.035){if(mat===MAT.metal&&Math.max(w,h,d)>2.5&&w*h+h*d+w*d>3)mat=MAT.panel;let g=paint(chamfer(w,h,d,b),c);const o=order(w,h,d),H=[w/2,h/2,d/2];tag(g,mat,v=>{const p=[v.x,v.y,v.z];return[p[o[0]],p[o[1]],p[o[2]]]},v=>[v.x,v.y,v.z],H);place(g,x,y,z,ry,rx,rz);g.userData.sh=Math.max(w,h,d)<.2?null:place(new THREE.BoxGeometry(w,h,d).toNonIndexed(),x,y,z,ry,rx,rz);K.solid.push(g)},
   cyl(a,b,h,s,c,mat,x,y,z,ry,rx,rz,open){let g=paint(new THREE.CylinderGeometry(a,b,h,s,1,!!open),c);const R_=Math.max(a,b);tag(g,mat,v=>[v.y,v.x,v.z],v=>[v.y,Math.hypot(v.x,v.z),0],[h/2,R_,99]);K.solid.push(place(g,x,y,z,ry,rx,rz))},
   lathe(prof,s,c,mat,x,y,z,ry=0,jit=0){let g=new THREE.LatheGeometry(prof.map(p=>new THREE.Vector2(p[0],p[1])),s);g=paint(g,c,.04);if(jit){const C=g.attributes.color,P=g.attributes.position,T=[];for(let i=0;i<s;i++)T.push(1+(rr()-.5)*jit);for(let i=0;i<P.count;i+=3){let ax=0,az=0;for(let k=0;k<3;k++){ax+=P.getX(i+k);az+=P.getZ(i+k)}const q=T[Math.floor(((Math.atan2(ax,az)/6.2832+1)%1)*s)%s];for(let k=0;k<3;k++)C.setXYZ(i+k,C.getX(i+k)*q,C.getY(i+k)*q,C.getZ(i+k)*q)}}
    tag(g,mat,v=>[v.y,v.x,v.z]);K.solid.push(place(g,x,y,z,ry))},
   geo(g,c,mat,x,y,z,ry,rx,rz,j=.06){g=paint(g,c,j);tag(g,mat,v=>[v.x,v.y,v.z]);K.solid.push(place(g,x,y,z,ry,rx,rz))},
   // superficie en tejas/ondas: filas de piezas con color propio. P(a,b,o) = punto a lo ancho, a lo largo y separacion
   rows(P,wide,long,c,c2,kind,mat){const tw=kind==='tile'?.43:kind==='wave'?.36:.56,rw=kind==='wave'?1.2:.52,n=Math.max(1,Math.round(long/rw)),m=Math.max(2,Math.round(wide/tw)),A=new THREE.Color(c),B=new THREE.Color(c2),T=new THREE.Color();
    const pos=[],col=[],ref=new THREE.Vector3(...P(0,0,1)).sub(new THREE.Vector3(...P(0,0,0)));
    const tri=(p,q,r,k)=>{const a=new THREE.Vector3(...p),e=new THREE.Vector3(...q).sub(a),f=new THREE.Vector3(...r).sub(a),nn=e.cross(f);if(nn.dot(ref)<0)[q,r]=[r,q];pos.push(...p,...q,...r);for(let i=0;i<3;i++)col.push(T.r*k,T.g*k,T.b*k)};
    for(let i=0;i<n;i++){const b0=i/n*long,b1=Math.min(long,(i+1.2)/n*long),shift=kind==='wave'?0:(i%2)*.5;
     for(let j=-1;j<m;j++){const a0=Math.max(0,(j+shift)/m*wide),a1=Math.min(wide,(j+1+shift)/m*wide);if(a1-a0<.04)continue;const am=(a0+a1)/2;
      T.copy(i%2&&kind!=='wave'?B:A).multiplyScalar(1+(rr()-.5)*(kind==='wave'?.07:.26));if(kind==='plank'&&rr()<.07)T.lerp(B,.8).multiplyScalar(.8);
      const hi=kind==='plank'?.025:kind==='wave'?.085:.065,lip=kind==='wave'?.012:.05,e=kind==='plank'?b1-rr()*.07:b1,g=kind==='plank'?.012:0;
      const p0=P(a0+g,b0,.012),pm=P(am,b0,.012+hi),p1=P(a1-g,b0,.012),q0=P(a0+g,e,.012+lip),qm=P(am,e+(kind==='tile'?.05:0),.012+lip+hi),q1=P(a1-g,e,.012+lip);
      const L1=kind==='wave'?1.2:1.07,L2=kind==='wave'?.68:.82;tri(p0,pm,qm,L1);tri(p0,qm,q0,L1);tri(pm,p1,q1,L2);tri(pm,q1,qm,L2);
      if(kind!=='wave'){const u0=P(a0+g,e,0),u1=P(a1-g,e,0);tri(q0,qm,u0,.55);tri(qm,u1,u0,.55);tri(qm,q1,u1,.55)}}}
    let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();g=paint(g,c,0);g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.userData.sh=null;tag(g,mat,v=>[v.x,v.y,v.z]);K.solid.push(g)},
   // tejado a dos aguas: tablero, tejas segun el color, cumbrera, remates y hastiales
   roof(w,d,h,y,c,c2){const half=d/2+.35,len=Math.hypot(half,h),an=Math.atan2(h,half),m=matOf(c),kind=m===MAT.metal?'wave':m===MAT.concrete?'tile':'plank',W=w+.62;
    for(const s of[-1,1]){F.box(W,.09,len,new THREE.Color(c2).multiplyScalar(.7).getStyle(),m,0,y+h/2,s*half/2,0,s*an,0,.015);
     F.rows((a,b,o)=>[a-W/2,y+h+.045-b*h/len+(o+.045)*half/len,s*(b*half/len+(o+.045)*h/len)],W,len+.04,c,c2,kind,kind==='wave'?MAT.panel:m);
     for(const x of[-1,1])F.box(.11,.15,len+.06,'#7a5f43',MAT.wood,x*(W/2+.03),y+h/2+.05,s*half/2,0,s*an,0,.02)}
    if(kind==='tile')for(let i=0,n=Math.round(W/.56);i<n;i++)F.cyl(.12,.14,W/n*1.08,6,i%2?c:c2,m,-W/2+(i+.5)*W/n,y+h+.14,0,0,0,Math.PI/2);else F.box(W+.1,.14,.3,c2,m,0,y+h+.14,0,0,0,0,.05);
    const sh=new THREE.Shape([new THREE.Vector2(-d/2,0),new THREE.Vector2(d/2,0),new THREE.Vector2(0,h*.93)]);for(const s of[-1,1]){const g=new THREE.ExtrudeGeometry(sh,{depth:.12,bevelEnabled:false});g.translate(0,0,-.06);F.geo(g,'#b79c78',MAT.wood,s*(w/2-.07),y,0,Math.PI/2);
     for(const z of[-.28,0,.28])F.box(.04,h*(z?.52:.82),.05,'#7a5f43',MAT.wood,s*(w/2),y+h*(z?.27:.41),z*d,0,0,0,.004)}},
   // roca angulosa: relieve con ruido y cortes planos que forman caras y repisas
   crag(r,c,x,y,z,sx=1,sy=1,sz=1,det=2,cuts=9,mm=MAT.stone){const g=new THREE.IcosahedronGeometry(r,det),P=g.attributes.position,s=rr()*99,planes=[];
    for(let i=0;i<cuts;i++){const a=rr()*6.283,e=R(-.25,1),n=new THREE.Vector3(Math.cos(a)*Math.sqrt(1-e*e),e,Math.sin(a)*Math.sqrt(1-e*e));planes.push([n,r*R(.6,.88)])}
    const v=V();for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);const k=1+Math.sin(v.x*3.1/r+s)*Math.sin(v.y*2.7/r+s*2)*Math.sin(v.z*3.7/r+s*3)*.55+Math.sin(v.x*7/r+s)*Math.sin(v.z*8/r+v.y*5/r)*.08;v.multiplyScalar(k);for(const[n,d]of planes){const o=v.dot(n)-d;if(o>0)v.addScaledVector(n,-o*.96)}if(det>1){const st=r*.34,q=Math.round(v.y/st)*st;v.y+=(q-v.y)*.42;const l=1+Math.sin(v.y/st*2.1+s)*.035;v.x*=l;v.z*=l}if(v.y<-r*.45)v.y=-r*.45;P.setXYZ(i,v.x*sx,v.y*sy,v.z*sz)}
    g.computeVertexNormals();F.geo(g,c,mm,x,y,z,rr()*6,0,0,.1);if(r<.19)K.solid[K.solid.length-1].userData.sh=null},
   // cuerda o alambre entre dos puntos
   rope(a,b,th,c='#c9b98d',mat=MAT.rope){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),L=d.length(),g=new THREE.CylinderGeometry(th,th,L,5,1,true);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()));g.translate((A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2);F.geo(g,c,mat);if(th<.025)K.solid[K.solid.length-1].userData.sh=null},
   coil(r,th,c,mat,x,y,z,ry,rx,rz){F.geo(new THREE.TorusGeometry(r,th,3,11),c,mat,x,y,z,ry,rx,rz);if(th<.015)K.solid[K.solid.length-1].userData.sh=null},
   // lona: malla entre cuatro esquinas, con comba y arrugas; se ve por las dos caras
   sheet(p00,p10,p01,p11,c,{nu=8,nv=6,sag=0,wr=0,scallop=0,mat=MAT.cloth,back=true}={}){{const a=new THREE.Vector3(...p00),n_=new THREE.Vector3(...p10).sub(a).cross(new THREE.Vector3(...p01).sub(a)),m=a.add(new THREE.Vector3(...p10)).add(new THREE.Vector3(...p01)).add(new THREE.Vector3(...p11)).multiplyScalar(.25);m.y-=.3;if(n_.dot(m)<-1e-6){[p00,p10]=[p10,p00];[p01,p11]=[p11,p01]}}const P00=new THREE.Vector3(...p00),P10=new THREE.Vector3(...p10),P01=new THREE.Vector3(...p01),P11=new THREE.Vector3(...p11),n=P10.clone().sub(P00).cross(P01.clone().sub(P00)).normalize(),s=rr()*9;
    const at=(u,v)=>{const q=P00.clone().lerp(P10,u).lerp(P01.clone().lerp(P11,u),v);const k=Math.sin(u*Math.PI)*Math.sin(v*Math.PI*.9+.15);q.addScaledVector(n,-sag*k+wr*Math.sin(u*17+v*5+s)*Math.sin(v*9+u*3)*Math.sin(u*Math.PI));if(v===0&&scallop)q.y+=scallop*Math.abs(Math.sin(u*Math.PI*4));return[q,[u*P00.distanceTo(P10),v*P00.distanceTo(P01),0],[(u-.5)*P00.distanceTo(P10),(v-.5)*P00.distanceTo(P01),0]]};
    const W=P00.distanceTo(P10)/2,Hh=P00.distanceTo(P01)/2;
    for(const flip of back?[0,1]:[0]){const pos=[],G=[],L=[];for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const q=[[i,j],[i+1,j],[i+1,j+1],[i,j],[i+1,j+1],[i,j+1]];if(flip){[q[1],q[2]]=[q[2],q[1]];[q[4],q[5]]=[q[5],q[4]]}for(const[a,b]of q){const[p,g_,l]=at(a/nu,b/nv);if(flip)p.addScaledVector(n,-.012);pos.push(p.x,p.y,p.z);G.push(g_);L.push(l)}}
     let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();g=paint(g,flip?new THREE.Color(c).multiplyScalar(.55):c,.02);tag(g,mat,(v,i)=>G[i],(v,i)=>L[i],[W,Hh,0]);if(flip)g.userData.sh=null;K.solid.push(g)}},
   // hoja de palmera: raquis curvo y doblada en V
   frond(x,y,z,a,len,lift,droop,c,wide=.46,N=8){const pos=[],uv=[],nor=[],cs=Math.cos(a),sn=Math.sin(a),tw=R(-.12,.12);
    const at=(i,side)=>{const u=i/N,w=len*wide*.5*(1-u*u*.35)*side,fx=u*len*(1-u*droop*.16),fy=Math.sin(u*2.3)*len*lift-u*u*len*droop*.62-Math.abs(side)*w*side*.42+w*tw*u*2,fz=w;return[x+fx*cs-fz*sn,y+fy,z+fx*sn+fz*cs]};
    for(let i=0;i<N;i++)for(const s of[-1,1]){const q=[[i,0],[i+1,0],[i+1,s],[i,0],[i+1,s],[i,s]];for(const[k,sd]of q){pos.push(...at(k,sd));uv.push(k/N,.5+sd*.5);nor.push(cs*.12,1,sn*.12+sd*.25)}}
    let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));const U=g.attributes.uv.clone();g=paint(g,c,.14);g.setAttribute('uv',U);K.frond.push(g)},
   // sombra de contacto en la arena: [x, z, medio ancho, medio fondo]
   ao(x,z,rx,rz,ry=0){K.ao.push([x,z,rx,rz,ry])}};
  return F}

 const SAMPLE=K0=>{const ALL={
  palm(){const K=K0(),F=Fin(K);let x=0,y=0,lean=R(.05,.11);F.ao(0,0,.95,.95);
   for(let i=0;i<7;i++){const a=i/7*6.283;F.cyl(.035,.12,.4,5,'#6b5136',MAT.bark,Math.cos(a)*.24,.06,Math.sin(a)*.24,-a,0,1.18)}
   for(let i=0;i<13;i++){const an=-lean*i*.38,k=1-i*.034,L=.53;F.cyl(.265*k,.215*k,L*1.06,9,i%2?'#8d6e49':'#7e6240',MAT.bark,x,y+L/2,0,0,0,an);x+=Math.sin(-an)*L*.97;y+=Math.cos(an)*L*.97}
   F.lathe([[.1,-.35],[.25,-.1],[.2,.2],[.06,.42]],9,'#6f6a2c',MAT.bark,x,y,0);
   for(let i=0;i<10;i++){const a=i/10*6.283+R(-.2,.2);F.frond(x,y+.08,0,a,R(3.1,3.55),R(.15,.24),R(.62,.85),'#4e8c2b')}
   for(let i=0;i<7;i++){const a=i/7*6.283+.4+R(-.2,.2);F.frond(x,y+.25,0,a,R(2.2,2.7),R(.3,.4),R(.4,.6),'#7aab36',.44)}
   for(let i=0;i<3;i++)F.frond(x,y+.34,0,i*2.1+R(0,1),R(1.2,1.5),.62,.3,'#a3c84a',.34);
   for(let i=0;i<4;i++)F.frond(x,y-.18,0,i*1.6+R(0,.8),R(2,2.5),-.06,R(1.25,1.45),'#a98a4c',.3);
   for(let i=0;i<5;i++){const a=i*1.26;F.geo(new THREE.IcosahedronGeometry(.155,1),i%2?'#7a5a26':'#5f6e27',MAT.plain,x+Math.cos(a)*.26,y-.2-(i%2)*.1,Math.sin(a)*.26)}
   for(let i=0;i<3;i++)F.crag(.11,'#a3957d',R(-.8,.8),.03,R(-.8,.8),1,.7,1,0,3);K.colC(0,0,.34,6);return K},
  rock(){const K=K0(),F=Fin(K);F.ao(.1,.05,1.7,1.35);F.crag(.98,'#b6a387',0,.28,0,1.28,.8,1,3,17);F.crag(.52,'#a08d72',.95,.14,.4,1.15,.78,1,2,11);F.crag(.32,'#c0ad90',-.9,.09,.55,1.3,.62,1,2,8);
   for(let i=0;i<9;i++){const a=R(0,6.3),d=R(1.05,1.65);F.crag(R(.05,.12),i%2?'#8d826f':'#b3a58c',Math.cos(a)*d,.02,Math.sin(a)*d*.85,1.2,.7,1,0,3)}K.colC(0,0,.95,1.2);return K},
  bigrock(){const K=K0(),F=Fin(K);F.ao(.2,.25,3.6,2.8);F.crag(2.1,'#ab9a80',0,.82,0,1.22,1,1,3,22);F.crag(1.3,'#bba88b',1.75,.48,.65,1.05,.9,1,3,15);F.crag(.82,'#948268',-1.95,.28,.85,1.2,.8,1,3,12);F.crag(.48,'#b39f82',.2,.14,2,1.35,.68,1,2,8);
   for(let i=0;i<14;i++){const a=R(0,6.3),d=R(2.3,3.2);F.crag(R(.08,.24),i%2?'#8d826f':'#b3a58c',Math.cos(a)*d,.03,Math.sin(a)*d*.75+.2,1.2,.7,1,0,3)}K.colC(0,0,2.2,3);K.colC(1.8,.6,1.1,2);return K},
  barrel(){const K=K0(),F=Fin(K);F.ao(0,0,.68,.68);F.ao(.85,.25,.68,.68);
   // tonel de madera con duelas y aros de hierro
   F.lathe([[0,0],[.33,0],[.345,.015],[.385,.16],[.415,.34],[.425,.5],[.415,.66],[.385,.84],[.345,.985],[.35,1.03],[.315,1.03],[.31,.965],[0,.965]],16,'#98652f',MAT.wood,0,0,0,0,.26);
   for(const[y,r]of[[.1,.378],[.29,.415],[.71,.415],[.9,.378]])F.lathe([[r-.008,y-.036],[r+.017,y-.026],[r+.017,y+.026],[r-.008,y+.036]],16,'#4a4540',MAT.metal,0,0,0);
   for(const q of[-.16,0,.16])F.box(.012,.008,Math.sqrt(.31*.31-q*q)*1.9,'#33210f',MAT.plain,q,.97,0,0,0,0,.002);F.cyl(.045,.045,.03,8,'#3a2612',MAT.wood,.12,.98,-.08);
   // bidon de chapa con nervios, tapa y tapones
   F.lathe([[0,0],[.36,0],[.395,.015],[.395,.06],[.372,.075],[.372,.31],[.397,.325],[.397,.355],[.372,.37],[.372,.64],[.397,.655],[.397,.685],[.372,.7],[.372,.93],[.395,.945],[.395,1.015],[.365,1.015],[.355,.975],[0,.975]],18,'#4c776e',MAT.metal,.85,0,.25);
   F.cyl(.07,.07,.035,9,'#8b8a82',MAT.metal,1.03,.995,.18);F.cyl(.038,.038,.04,7,'#3a3a35',MAT.metal,.7,.995,.36);F.cyl(.378,.378,.15,18,'#d9a63a',MAT.metal,.85,.51,.25,0,0,0,true);
   for(let i=0;i<2;i++)F.crag(R(.05,.08),'#8b7c66',R(-.4,1.2),.02,R(.5,.7),1,.7,1,0,3);K.colC(.4,.1,.8,1.1);return K},
  tent(){const K=K0(),F=Fin(K),G='#61754a',E='#d8c79c';F.ao(0,0,2.35,2.25);
   F.box(3.5,.045,3.5,'#8d7752',MAT.cloth,0,.035,0,0,0,0,.01);
   for(const s of[-1,1]){F.sheet([s*1.82,.07,-1.7],[s*1.82,.07,1.7],[0,2.12,-1.74],[0,2.12,1.74],G,{nu:14,nv:9,sag:.1,wr:.028,scallop:.07,back:true});
    for(const z of[-1.72,1.72])F.rope([s*1.84,.09,z],[0,2.13,z*1.012],.028,E,MAT.cloth);F.rope([s*1.83,.15,-1.7],[s*1.83,.15,1.7],.018,E)}
   // parche cosido
   F.sheet([1.37,.64,-.95],[1.37,.64,-.35],[1.0,1.06,-.95],[1.0,1.06,-.35],'#8d7e4e',{nu:3,nv:3,back:false});
   // fondo cerrado y entrada con las solapas recogidas
   F.sheet([-1.76,.07,-1.66],[1.76,.07,-1.66],[-.02,2.08,-1.66],[.02,2.08,-1.66],'#53663f',{nu:8,nv:6,wr:.02});
   F.sheet([-1.45,.06,1.2],[1.45,.06,1.2],[-.02,1.7,1.2],[.02,1.7,1.2],'#1a2013',{nu:4,nv:4,mat:MAT.plain,back:false});
   for(const s of[-1,1]){F.sheet([s*1.76,.07,1.68],[s*.98,.09,1.84],[s*.02,2.07,1.7],[s*.03,2.0,1.72],'#6e8355',{nu:5,nv:7,sag:-.06,wr:.03});F.coil(.075,.017,E,MAT.rope,s*.82,.62,1.82,0,0,s*.7)}
   F.cyl(.045,.05,2.28,7,'#8a6a45',MAT.wood,0,1.14,1.78);F.cyl(.045,.05,2.28,7,'#8a6a45',MAT.wood,0,1.14,-1.78);F.cyl(.05,.05,3.86,8,'#b89a68',MAT.wood,0,2.17,0,0,Math.PI/2);
   for(const z of[-1.78,1.78]){F.geo(new THREE.IcosahedronGeometry(.065,1),'#c9b98d',MAT.rope,0,2.3,z);F.rope([0,2.22,z],[0,.08,z*1.52],.014,E);F.cyl(.015,.045,.26,5,'#6b5136',MAT.wood,0,.1,z*1.52,0,z>0?.5:-.5)}
   for(const s of[-1,1])for(const z of[-1.2,0,1.2]){F.rope([s*.98,1.02,z],[s*2.36,.1,z*1.12],.012,E);F.cyl(.015,.045,.27,5,'#6b5136',MAT.wood,s*2.36,.1,z*1.12,0,0,s*-.5);if(!z)F.crag(.13,'#9a8f7e',s*2.5,.05,.18,1.2,.7,1,0,4)}
   // petate, cantimplora y caja junto a la entrada
   F.cyl(.17,.17,.85,12,'#8a5a3c',MAT.cloth,2.62,.18,1.25,.4,0,Math.PI/2);for(const d of[-.22,.22])F.cyl(.18,.18,.05,12,'#3d2c1d',MAT.rope,2.62+d*.92,.18,1.25-d*.39,.4,0,Math.PI/2);
   F.box(.55,.34,.4,'#9a7748',MAT.wood,-2.15,.2,1.75,.35);F.box(.59,.05,.44,'#6f5232',MAT.wood,-2.15,.39,1.75,.35,0,0,.012);F.lathe([[0,0],[.1,0],[.12,.05],[.12,.2],[.05,.25],[.05,.3],[0,.3]],10,'#4f5e4a',MAT.metal,-2.1,.415,1.72);
   K.colB(0,0,1.85,1.75,2.1);return K},
  pal1:()=>wood(K0,false),pal1d:()=>wood(K0,true),pal3:()=>block(K0,false),pal3d:()=>block(K0,true),
  pal4:()=>elec(K0,false),pal4d:()=>elec(K0,true),
  // tienda pequena a dos aguas
  tentA(){const K=K0(),F=Fin(K),G='#bd6240',E='#e3d6b6';F.ao(0,0,1.7,1.75);F.box(2.4,.035,2.4,'#7d6a4a',MAT.cloth,0,.028,0,0,0,0,.008);
   for(const s of[-1,1]){F.sheet([s*1.27,.06,-1.22],[s*1.27,.06,1.22],[0,1.47,-1.25],[0,1.47,1.25],G,{nu:10,nv:7,sag:.07,wr:.022,scallop:.05});F.sheet([s*1.285,.46,-.86],[s*1.285,.46,-.62],[0,1.49,-.86],[0,1.49,-.62],E,{nu:2,nv:6,sag:.056,back:false});
    for(const z of[-1.23,1.23])F.rope([s*1.28,.08,z],[0,1.48,z*1.01],.022,E,MAT.cloth);F.sheet([s*1.22,.06,1.22],[s*.66,.08,1.36],[s*.02,1.43,1.23],[s*.03,1.38,1.25],'#c9744c',{nu:4,nv:5,sag:-.045,wr:.022});
    for(const z of[-.85,.85]){F.rope([s*.7,.7,z],[s*1.66,.08,z*1.12],.01,E);F.cyl(.012,.035,.2,5,'#6b5136',MAT.wood,s*1.66,.08,z*1.12,0,0,s*-.5)}}
   F.sheet([-1.22,.06,-1.2],[1.22,.06,-1.2],[-.02,1.43,-1.2],[.02,1.43,-1.2],'#9a4f34',{nu:6,nv:5,wr:.015});F.sheet([-1,.05,.8],[1,.05,.8],[-.02,1.18,.8],[.02,1.18,.8],'#231710',{nu:3,nv:3,mat:MAT.plain,back:false});
   for(const z of[-1.3,1.3])F.cyl(.035,.04,1.55,6,'#8a6a45',MAT.wood,0,.77,z);F.cyl(.038,.038,2.78,7,'#b89a68',MAT.wood,0,1.5,0,0,Math.PI/2);
   F.box(.85,.09,1.35,'#3f7d8c',MAT.cloth,.24,.09,1.72,.2);F.cyl(.1,.1,.72,10,'#d8a83a',MAT.cloth,.4,.2,2.28,.2,0,Math.PI/2);K.colB(0,0,1.25,1.3,1.4);return K},
  // tienda tunel con arcos
  tentB(){const K=K0(),F=Fin(K),G='#3f7274',E='#e3d6b6';F.ao(0,0,1.65,1.75);F.box(2.35,.035,2.4,'#6d6049',MAT.cloth,0,.028,0,0,0,0,.008);
   const N=11,at=(i,z,r=1.2)=>[Math.cos(Math.PI*i/N)*r,.05+Math.sin(Math.PI*i/N)*r,z];
   for(let i=0;i<N;i++){F.sheet(at(i,-1.2,1.16),at(i,0,1.2),at(i+1,-1.2,1.16),at(i+1,0,1.2),G,{nu:4,nv:1});F.sheet(at(i,0,1.2),at(i,1.2,1.16),at(i+1,0,1.2),at(i+1,1.2,1.16),G,{nu:4,nv:1})}
   for(const[z,r]of[[-1.2,1.175],[0,1.215],[1.2,1.175]]){const t=new THREE.TorusGeometry(r,.034,5,22,Math.PI);F.geo(t,E,MAT.cloth,0,.05,z)}
   const back=new THREE.CircleGeometry(1.16,16,0,Math.PI);back.rotateY(Math.PI);F.geo(back,'#335c5e',MAT.cloth,0,.05,-1.18);F.geo(new THREE.CircleGeometry(1.16,16,0,Math.PI),'#467c7d',MAT.cloth,0,.05,1.17);F.geo(new THREE.CircleGeometry(.74,14,0,Math.PI),'#14201f',MAT.plain,0,.055,1.19);
   F.coil(.745,.028,E,MAT.cloth,0,.055,1.2,0,0,0);F.box(.52,.06,.42,'#3f7274',MAT.cloth,-.42,.07,1.52,.25);
   for(const s of[-1,1])for(const z of[-1.15,1.15]){F.rope([s*.9,.84,z],[s*1.6,.08,z*1.3],.01,E);F.cyl(.012,.035,.2,5,'#6b5136',MAT.wood,s*1.6,.08,z*1.3,0,0,s*-.5)}
   F.box(.6,.35,.45,'#e6b23c',MAT.metal,1.6,.19,.6,.4);F.box(.63,.05,.48,'#33302a',MAT.metal,1.6,.34,.6,.4,0,0,.012);F.crag(.13,'#9a8f7e',-1.55,.05,.75,1.2,.7,1,0,4);K.colB(0,0,1.25,1.25,1.2);return K}};
 function elec(K0,bad){const K=block(K0,bad),F=K.F;for(const x of[-2.2,0,2.2]){F.box(.11,1.15,.11,'#3d4346',MAT.metal,x,2.75,0);for(const y of[2.62,2.98,3.3]){F.cyl(.07,.07,.1,6,'#d8d2c0',MAT.plain,x,y,.1,0,Math.PI/2);if(!bad)K.glowBox(.06,.06,.06,'#7fe6ff',x,y,.18)}}
  for(const y of[2.62,2.98,3.3])F.box(bad&&y>3?2.2:4.45,.028,.028,'#9aa4a8',MAT.metal,bad&&y>3?-1.1:0,y,.12,0,0,bad&&y>3?-.12:0,.002);F.box(.5,.34,.05,'#e6b23c',MAT.metal,1.1,1.55,.35,0,0,0,.008);F.box(.1,.26,.06,'#2c2b27',MAT.plain,1.1,1.55,.36,0,0,.5,.004);return K}
 // empalizada de troncos descortezados a medias, atados con cuerda
 function wood(K0,bad){const K=K0(),F=Fin(K);F.ao(0,.02,2.55,.62);
  for(let i=-5;i<=5;i++){if(bad&&(i===1||i===-3))continue;const h=R(1.82,2.22)*(bad&&Math.abs(i)<3?R(.45,.8):1),t=bad?R(-.16,.16):R(-.028,.028),z=R(-.045,.045),r=R(.185,.215),c=['#8d6b45','#7a5b3a','#96744c'][(i+6)%3],tx=-Math.sin(t)*h/2;
   F.cyl(r*.93,r*1.06,h,9,c,MAT.bark,i*.405,h/2,z,0,0,t);
   if(bad&&Math.abs(i)<3){for(let k=0;k<4;k++)F.cyl(0,.055,R(.18,.36),4,'#d2ac72',MAT.wood,i*.405+tx+R(-.1,.1),h+.1,z+R(-.1,.1),R(0,3),0,t+R(-.2,.2))}else{F.cyl(.028,r*.93,.36,9,'#c99a5c',MAT.wood,i*.405+tx,h+.17,z,0,0,t)}}
  for(const y of[.55,1.45]){const tilt=bad&&y>1?.13:0;F.box(4.52,.17,.13,'#6d5236',MAT.wood,0,y,-.245,0,0,tilt);F.box(4.5,.1,.07,'#86663f',MAT.wood,0,y,.215,0,0,tilt,.02);
   for(let i=-5;i<=5;i+=2){if(bad&&(i===1||i===-3))continue;const yy=y+Math.sin(tilt)*i*.405;for(const d of[-.045,.045])F.rope([i*.405-.09,yy+d-.06,.262],[i*.405+.09,yy+d+.06,.262],.02,'#cdb88a');if(i<5)F.cyl(.028,.028,.035,6,'#2f2b27',MAT.metal,i*.405+.405,yy,.265,0,Math.PI/2)}}
  for(const x of[-1.5,1.5]){F.box(.15,1.75,.15,'#5a432c',MAT.wood,x,.75,-.63,0,.42);F.box(.24,.14,.24,'#8b8173',MAT.concrete,x,.07,-1.0)}
  for(let i=0;i<9;i++)F.crag(R(.06,.16),i%2?'#9a8f7e':'#857a69',R(-2.2,2.2),.04,R(.24,.46),1.2,.7,1,0,4);
  if(bad)for(let i=0;i<5;i++)F.box(R(.5,1),.09,.12,'#9a7a50',MAT.wood,R(-1.6,1.6),.07,R(.45,.85),R(0,3),0,R(-.1,.1));
  K.colB(0,0,2.25,.3,1.6);return K}
 // hormigon por hiladas a matajunta, con juntas, refuerzos y concertina
 function block(K0,bad){const K=K0(),F=Fin(K);F.ao(0,.05,2.6,.75);
  F.box(4.4,2.0,.4,'#5f5b53',MAT.concrete,0,bad?.72:1.02,-.02,0,0,0,.02);if(bad){}
  for(let r=0;r<3;r++){const cuts=r%2?[-2.2,-1.48,0,1.48,2.2]:[-2.2,-.74,.74,2.2];for(let i=0;i<cuts.length-1;i++){const w=cuts[i+1]-cuts[i]-.035,x=(cuts[i]+cuts[i+1])/2;if(bad&&r===2&&i!==0)continue;
    F.box(w,.645,.62+R(-.015,.015),['#aaa598','#9b968a','#b3ac9b'][(i+r*2)%3],MAT.concrete,x+(bad?R(-.08,.08):0),.34+r*.675,bad?R(-.08,.08):R(-.008,.008),bad?R(-.06,.06):0,0,0,.038)}}
  if(!bad){F.box(4.52,.15,.76,'#8a857a',MAT.concrete,0,2.1,0,0,0,0,.05);for(let i=0;i<9;i++)F.box(.235,.012,.765,i%2?'#e0ab36':'#2c2b27',MAT.metal,-1.9+i*.475,2.178,0,0,0,0,.004);
   for(let i=0;i<14;i++)F.coil(.17,.012,'#a9aaa4',MAT.metal,-2.02+i*.31,2.4,0,Math.PI/2+(i%2?.38:-.38));for(let i=0;i<24;i++)F.geo(new THREE.TetrahedronGeometry(.045),'#cfd0ca',MAT.metal,-2.1+i*.182,2.4+R(-.17,.17),R(-.1,.1),R(0,3),R(0,3),R(-1,1));F.rope([-2.2,2.4,0],[2.2,2.4,0],.012,'#6e6f69',MAT.metal)}
  else{for(let i=0;i<7;i++)F.rope([R(-.5,2),1.32,R(-.2,.2)],[R(-.5,2),R(1.55,2),R(-.35,.35)],.016,'#7a4a30',MAT.metal);for(let i=0;i<4;i++)F.coil(.17,.012,'#8d8e88',MAT.metal,R(-1.6,1.6),.16,R(.55,.85),R(0,3),R(.6,1.4))}
  for(const x of[-2.2,2.2]){F.box(.19,2.38,.82,'#77736a',MAT.concrete,x,1.19,0,0,0,0,.045);for(const y of[.45,1.25,2.05])F.cyl(.04,.04,.04,7,'#4a3a2c',MAT.metal,x,y,.42,0,Math.PI/2)}
  for(let i=0;i<(bad?22:9);i++)F.crag(R(.05,bad&&i<7?.27:.12),i%2?'#a39e91':'#8b867a',R(-2.1,2.1),.05,R(.36,bad?1:.52),1,.7,1,0,4);
  K.colB(0,0,2.25,.34,1.6);K.F=F;return K}
 // ---- acabado automatico: las mismas piezas del modelo, con aristas biseladas y material segun el color ----
 function auto(K){const F=Fin(K),oRock=K.rock;
  K.box=(w,h,d,c,x,y,z,ry,rx,rz)=>{const m=matOf(c),mn=Math.min(w,h,d),mx=Math.max(w,h,d);
   if(m===MAT.cloth&&d<=.06&&w>=.45&&h>=.45){F.sheet([-w/2,-h/2,0],[w/2,-h/2,0],[-w/2,h/2,0],[w/2,h/2,0],c,{nu:7,nv:4,wr:Math.min(.016,d*.3)});place(K.solid[K.solid.length-2],x,y,z,ry,rx,rz);place(K.solid[K.solid.length-1],x,y,z,ry,rx,rz);return}
   if(mn>=.085&&mx>=.22)F.box(w,h,d,c,m,x,y,z,ry,rx,rz,Math.min(.04,mn*.2));
   else{let g=paint(new THREE.BoxGeometry(w,h,d),c);const o=order(w,h,d);tag(g,m,v=>{const p=[v.x,v.y,v.z];return[p[o[0]],p[o[1]],p[o[2]]]});K.solid.push(place(g,x,y,z,ry,rx,rz))}};
  K.cyl=(a,b,h,s,c,x,y,z,ry,rx,rz)=>{const m=matOf(c),r=Math.max(a,b),w=m===MAT.wood&&r>=.1&&h>.8?MAT.bark:m;if(r>=.08)F.cyl(a,b,h,s,c,w,x,y,z,ry,rx,rz);else{let g=paint(new THREE.CylinderGeometry(a,b,h,s),c);tag(g,m,v=>[v.y,v.x,v.z]);K.solid.push(place(g,x,y,z,ry,rx,rz))}};
  K.roof=F.roof;
  K.rock=(r,c,x,y,z,sx=1,sy=1,sz=1,rough=.32,det=1)=>{if(STONES.has(c)&&rough>.15)F.crag(r,c,x,y,z,sx,sy,sz,Math.min(det,1),6);else oRock(r,c,x,y,z,sx,sy,sz,rough,det)};
  return K}
 // remata un modelo: piezas sueltas sin material y sombra de contacto segun sus colisiones
 function seal(K){for(const g of K.solid)if(!g.attributes.aM){g.deleteAttribute('uv');tag(g,matOf(g.userData.c),v=>[v.x,v.y,v.z])}
  if(!K.ao.length)for(const c of K.cols){if(c.r)K.ao.push([c.x,c.z,c.r*1.45+.12,c.r*1.45+.12,0]);else if(K.solid.length)K.ao.push([c.x,c.z,c.hw*1.22+.3,c.hd*1.3+.35,0])}return K}
 return{defs:ALL,auto,seal,Fin}};
 return SAMPLE}

// ---------- materiales ----------
const GLSL=`
 varying vec3 vG_,vL_,vH_;varying float vM_;
 float fb_(vec3 p){return ns_(p)*.57+ns_(p*2.13+7.)*.29+ns_(p*4.41+3.)*.14;}
 float ln_(float v,float w){float f=fwidth(v)+1e-4;return 1.-smoothstep(w,w+f*1.5,abs(v));}
`;
const BODY=`
 {int m_=int(vM_+.5);vec3 g_=vG_;vec3 c_=diffuseColor.rgb;
  vec3 q_=vH_-abs(vL_);float lo_=min(q_.x,min(q_.y,q_.z)),hi_=max(q_.x,max(q_.y,q_.z)),ed_=q_.x+q_.y+q_.z-lo_-hi_;
  float big_=fb_(wp_*1.7),fine_=ns_(wp_*13.);
  float edge_=(vH_.x<9.&&m_>0)?1.-smoothstep(.012,.075,ed_+(fine_-.5)*.06):0.;
  if(m_==1){ // madera
   float w_=fb_(vec3(g_.x*1.4,g_.y*11.,g_.z*11.));float li_=ns_(vec3(g_.x*2.2,g_.y*38.,g_.z*38.));
   c_*=.72+.56*w_;c_*=1.-.34*smoothstep(.62,.8,li_);c_*=1.-.45*smoothstep(.8,.9,ns_(vec3(g_.x*3.,g_.y*7.,g_.z*7.)));
   float l_=dot(c_,vec3(.3,.55,.15));c_=mix(c_,vec3(l_*1.16,l_*1.1,l_),smoothstep(.5,.8,big_)*.34);
   c_=mix(c_,c_*1.75+.045,edge_*.7);roughnessFactor=.9;}
  else if(m_==2||m_==8){ // chapa pintada con oxido (las grandes, con mucho menos)
   float big8_=m_==8?.065:0.;
   float r_=fb_(wp_*4.2+g_*.3);float drip_=ns_(vec3(wp_.x*17.,wp_.y*1.7,wp_.z*17.));
   float rust_=smoothstep(.65+big8_,.75+big8_,r_+edge_*.12);vec3 ox_=mix(vec3(.16,.048,.014),vec3(.3,.115,.035),fine_);
   c_*=.86+.28*big_;c_=mix(c_,ox_*1.1,smoothstep(.58,.84,drip_)*smoothstep(.42+big8_,.66+big8_,r_)*.62);
   c_=mix(c_,ox_,rust_);c_=mix(c_,vec3(.5,.47,.42),edge_*.55*(1.-rust_));
   c_*=1.-.3*smoothstep(.015,0.,abs(r_-.565));roughnessFactor=mix(.5,.95,rust_);metalnessFactor=mix(.28,.05,rust_);}
  else if(m_==3){ // lona
   float cr_=fb_(vec3(g_.x*2.1,g_.y*5.5,g_.z*3.));c_*=.8+.4*cr_;
      float se_=fract(g_.x/.86)-.5;c_*=1.-.3*ln_(abs(se_)-.5,.012);c_*=1.+.2*ln_(abs(se_)-.455,.006)*step(.5,fract(g_.y*14.));
   float l_=dot(c_,vec3(.3,.55,.15));c_=mix(c_,vec3(l_*1.45,l_*1.35,l_*1.1),smoothstep(.9,2.1,wp_.y)*smoothstep(.45,.75,big_)*.36);
   c_*=1.-.28*smoothstep(.62,.8,fb_(wp_*3.1+11.));
   if(vH_.x<9.){float e2_=min(q_.x,q_.y);if(vH_.z==0.){c_*=1.-.22*(1.-smoothstep(.04,.07,e2_));c_*=1.+.5*ln_(e2_-.095,.007)*step(.45,fract((g_.x+g_.y)*11.));}}
   roughnessFactor=.97;}
  else if(m_==4){ // hormigon
   c_*=.8+.4*big_;c_*=1.-.3*step(.78,ns_(wp_*31.))*step(.4,fine_);c_*=1.+.22*step(.82,ns_(wp_*23.+5.));
   float cr_=fb_(wp_*1.9+vec3(g_.x*.2));c_*=1.-.24*ln_(cr_-.52,.0025)*smoothstep(.66,.74,ns_(wp_*1.7+2.));
   float st_=ns_(vec3(wp_.x*7.,wp_.y*.8,wp_.z*7.));c_*=1.-.27*smoothstep(.55,.85,st_)*smoothstep(.2,1.2,wp_.y);
   c_=mix(c_,vec3(.23,.1,.045),smoothstep(.72,.85,ns_(vec3(wp_.x*11.,wp_.y*1.2,wp_.z*11.)+9.))*.5);
   c_=mix(c_,c_*1.5+.06,edge_*step(.42,ns_(wp_*9.))); roughnessFactor=.94;}
  else if(m_==5){ // piedra con estratos y grietas
   float wy_=wp_.y*5.2+fb_(wp_*1.3)*4.2;float band_=ns_(vec3(wy_,1.,2.));c_*=.76+.5*band_;c_=mix(c_,c_*vec3(1.2,1.02,.8),smoothstep(.45,.75,ns_(vec3(wy_*.45,4.,1.))));
   c_*=1.-.3*ln_(fract(wy_*.55)-.5,.03)*smoothstep(.35,.6,big_);
   float cr_=fb_(wp_*2.4+17.);c_*=1.-.22*ln_(cr_-.5,.004)*smoothstep(.6,.72,ns_(wp_*1.1));
   c_*=.9+.22*fine_;c_=mix(c_,vec3(.72,.67,.55),smoothstep(.68,.84,fb_(wp_*5.5+23.))*.45);
   c_=mix(c_,c_*vec3(.62,.72,.45),smoothstep(.6,.74,fb_(wp_*2.7+41.))*(1.-smoothstep(.25,.9,wp_.y))*.8);roughnessFactor=.93;}
  else if(m_==6){ // corteza
   float f_=fb_(vec3(g_.x*2.6,g_.y*19.,g_.z*19.));c_*=.62+.76*f_;
   float ri_=ns_(vec3(g_.x*17.+fine_,g_.y*3.,g_.z*3.));c_*=1.-.34*smoothstep(.6,.76,ri_);
   c_=mix(c_,c_*1.9+.03,smoothstep(.66,.8,fb_(wp_*3.3+5.))*.5);c_=mix(c_,c_*1.6+.03,edge_*.6);roughnessFactor=.97;}
  else if(m_==7){c_*=.72+.56*ns_(g_*37.);roughnessFactor=1.;}
  else if(m_==9){ // basalto: vetas, poros, ceniza posada y grietas encendidas cerca del suelo
   float wy_=wp_.y*2.1+fb_(wp_*.9)*3.4;c_*=.7+.62*ns_(vec3(wy_,5.,1.));c_*=.82+.36*big_;c_*=1.-.42*step(.74,ns_(wp_*17.))*step(.45,fine_);c_+=.012*step(.8,ns_(wp_*29.+3.));
   float cr_=fb_(wp_*1.55+vec3(3.,0.,9.));float li_=ln_(cr_-.5,.011);c_*=1.-.6*li_;
   float up_=max(0.,dot(normalize((vec4(normal,0.)*viewMatrix).xyz),vec3(0.,1.,0.)));c_=mix(c_,vec3(.12,.1,.09)*(.8+.4*fine_),smoothstep(.6,.95,up_)*smoothstep(.42,.74,fb_(wp_*1.3+7.))*.55);
   c_=mix(c_,vec3(.22,.12,.035),smoothstep(.72,.84,fb_(wp_*2.9+61.))*.5);c_=mix(c_,c_*2.1+.025,edge_*.55);
   float hot_=ln_(cr_-.5,.0075)*smoothstep(.55,.72,ns_(wp_*.8+13.))*(1.-smoothstep(.5,1.9,wp_.y));totalEmissiveRadiance+=vec3(1.5,.32,.03)*hot_*(.8+.5*ns_(wp_*6.));roughnessFactor=.88;}
  else if(m_==10){ // madera carbonizada: escamas, ceniza y brasas
   vec3 q_=vec3(g_.x*3.1,g_.y*8.5,g_.z*8.5);float s_=fb_(q_);float cr_=ln_(s_-.5,.018);c_*=.62+.8*ns_(q_*.7+5.);
   c_=mix(c_,vec3(.2,.18,.165),smoothstep(.62,.76,fb_(wp_*4.3+2.))*.8);c_*=1.-.75*cr_;
   totalEmissiveRadiance+=vec3(1.6,.34,.03)*cr_*smoothstep(.62,.76,fb_(wp_*1.9+19.))*(1.-smoothstep(.7,2.4,wp_.y));roughnessFactor=.95;}
  else if(m_==11){ // carne: venas, moteado y brillo humedo
   vec3 q_=wp_*2.5+vec3(fb_(wp_*3.),fb_(wp_*3.+5.),fb_(wp_*3.+9.))*1.7;float v1_=ln_(fb_(q_*1.4)-.5,.022),v2_=ln_(fb_(q_*3.5+13.)-.5,.014);
   c_*=.68+.66*big_;c_=mix(c_,vec3(.05,.006,.018),v1_*.85);c_=mix(c_,vec3(.34,.1,.13),v2_*.55);c_=mix(c_,vec3(.42,.3,.16),smoothstep(.68,.8,fb_(wp_*6.+27.))*.6);
   c_*=.55+.45*smoothstep(0.,.9,wp_.y);totalEmissiveRadiance+=vec3(.3,.055,.01)*v2_*smoothstep(.62,.76,ns_(wp_*1.6+4.));roughnessFactor=mix(.18,.6,fine_);}
  else if(m_==12){ // hueso: poroso, amarillento y sucio por abajo
   c_*=.82+.3*big_;c_=mix(c_,c_*vec3(.86,.7,.46),smoothstep(.45,.72,fb_(wp_*4.7+8.))*.75);c_*=1.-.34*step(.77,ns_(wp_*38.))*step(.4,fine_);
   c_*=1.-.42*ln_(fb_(wp_*6.5+31.)-.5,.006)*smoothstep(.55,.7,ns_(wp_*3.));c_*=.55+.45*smoothstep(0.,.3,wp_.y);roughnessFactor=.8;}
  // arena acumulada abajo y salpicada, y polvo en las caras que miran arriba
  if(m_>0&&m_<9){float sa_=1.-smoothstep(.02,(.13+.22*big_)*SANDK+.025,wp_.y+(fine_-.5)*.07);float up_=max(0.,dot(normalize((vec4(normal,0.)*viewMatrix).xyz),vec3(0.,1.,0.)));
   vec3 sand_=vec3(.68,.43,.19)*(.88+.24*fine_);
   c_=mix(c_,sand_,clamp(sa_*(.55+.45*up_),0.,.92));c_=mix(c_,sand_,smoothstep(.72,1.,up_)*smoothstep(.52,.8,fb_(wp_*2.2+31.))*(.1+.24*(1.-smoothstep(.6,2.2,wp_.y)))*SANDK*(m_==3?.4:1.));}
  if(m_==9||m_==10||m_==12){float sa_=1.-smoothstep(.0,.07+.16*big_,wp_.y+(fine_-.5)*.08);c_=mix(c_,m_==12?vec3(.36,.25,.14):vec3(.15,.12,.105)*(.8+.4*fine_),sa_*.8);}
  diffuseColor.rgb=c_;}
`;
export function finishMaterial(base,hook,sandK=1){const m=base.clone();hook(m,false);const prev=m.onBeforeCompile;
 m.onBeforeCompile=s=>{prev(s);
  s.vertexShader='attribute vec3 aG,aL,aH;attribute float aM;varying vec3 vG_,vL_,vH_;varying float vM_;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvG_=aG;vL_=aL;vH_=aH;vM_=aM;');
  s.fragmentShader=s.fragmentShader.replace('void main() {','#define SANDK '+sandK.toFixed(2)+'\n'+GLSL+'void main() {').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>').replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+BODY)};
 m.customProgramCacheKey=()=>'finish'+sandK;return m}

export function frondTexture(){const W=256,H=128,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');let s=77;const r=()=>(s=s*16807%2147483647)/2147483647;
 for(const side of[-1,1])for(let i=0;i<34;i++){const t=(i+r()*.5)/34,x=6+t*232,len=(H/2-2)*Math.sin(.38+t*2.35)*(.86+r()*.14),sw=len*(.55+t*.3),v=178+r()*72;
  g.fillStyle=`rgb(${v|0},${Math.min(255,v+14)|0},${v*.78|0})`;g.beginPath();g.moveTo(x-5,H/2);g.quadraticCurveTo(x+sw*.34,H/2+side*len*.62,x+sw,H/2+side*len);g.quadraticCurveTo(x+sw*.5,H/2+side*len*.4,x+7,H/2);g.fill();
  g.strokeStyle='rgba(70,80,35,.55)';g.lineWidth=.8;g.beginPath();g.moveTo(x,H/2);g.quadraticCurveTo(x+sw*.42,H/2+side*len*.52,x+sw,H/2+side*len);g.stroke();
  if(r()<.28){g.fillStyle='rgb(255,214,140)';g.beginPath();g.arc(x+sw*.92,H/2+side*len*.93,4,0,7);g.globalCompositeOperation='source-atop';g.fill();g.globalCompositeOperation='source-over'}}
 g.strokeStyle='#e9e2b0';g.lineWidth=4;g.lineCap='round';g.beginPath();g.moveTo(1,H/2);g.lineTo(226,H/2);g.stroke();
 const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}

export function aoTexture(){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,4,32,32,31);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.45,'rgba(255,255,255,.82)');q.addColorStop(.72,'rgba(255,255,255,.34)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)}
