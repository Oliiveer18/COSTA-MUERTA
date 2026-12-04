// acabado de la vegetacion: hojas sueltas con luz arriba y sombra dentro, corteza, briznas, petalos.
// Son las piezas que mas se repiten: el detalle va en la textura y en el color, no en triangulos
import * as THREE from 'three';
import {MAT} from './finish.js';

export function createNature({Kit,Fin,paint,rr,R}){
 const col=new THREE.Color(),B=new THREE.Color();
 function K0(){const K=Kit(),F=Fin(K);K.clump=[];K.blade=[];return[K,F]}
 // tarjeta con un ramillete de hojas
 function card(K,w,x,y,z,ry,rx,rz,c){const g=new THREE.PlaneGeometry(w,w),n=g.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,0,1,.25);const uv=g.attributes.uv.clone();let q=paint(g,c,.1);
  const flip=rr()<.5,a=new Float32Array([0,1,0,0,1,1,0,0,1,0,1,1]);if(flip)for(let i=0;i<12;i+=2)a[i]=1-a[i];q.setAttribute('uv',new THREE.BufferAttribute(a,2));if(rx)q.rotateX(rx);if(rz)q.rotateZ(rz);q.rotateY(ry);q.translate(x,y,z);K.clump.push(q)}
 // copa: oscura por dentro y por debajo, clara arriba y fuera
 function crown(K,x,y,z,r,n,dark,light,sz,flat=.9){const D=new THREE.Color(dark),L=new THREE.Color(light);for(let i=0;i<n;i++){const a=i*2.4+rr(),b=(i+.5)/n,q=Math.sqrt(1-Math.pow(b*1.7-.75,2)*.8)*r*R(.62,1.05),h=(b-.38)*r*flat+R(-.12,.12);
   const t=Math.min(1,Math.max(0,b*.95+(q/r-.8)*.5+R(-.12,.12)));col.copy(D).lerp(L,t);card(K,sz*R(.82,1.2),x+Math.cos(a)*q,y+h,z+Math.sin(a)*q,R(0,6.3),R(-1.4,-.6)+(1-b)*R(-.25,.25),R(-.45,.45),'#'+col.getHexString())}}
 // brizna curva que se estrecha hasta la punta
 function blade(K,x,y,z,a,len,w,lean,c,tip){const N=3,pos=[],nor=[],cl=[],cs=Math.cos(a),sn=Math.sin(a),A=new THREE.Color(c),T=new THREE.Color(tip||c),k=1+(rr()-.5)*.16;
  const at=(i,s)=>{const u=i/N,b=lean*u*u*len,wd=w*(1-u)*s;return[x+cs*b-sn*wd,y+u*len*(1-lean*u*.32),z+sn*b+cs*wd]};
  const push=(i,s)=>{pos.push(...at(i,s));nor.push(cs*.3,.9,sn*.3);B.copy(A).lerp(T,i/N).multiplyScalar(k*(.72+.28*i/N));cl.push(B.r,B.g,B.b)};
  for(let i=0;i<N;i++){push(i,-1);push(i,1);push(i+1,1);if(i<N-1){push(i,-1);push(i+1,1);push(i+1,-1)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(cl,3));K.blade.push(g)}
 // rama o raiz entre dos puntos, mas fina en la punta
 function limb(F,K,p,q,r0,r1,s,c,mat=MAT.bark){const A=new THREE.Vector3(...p),Bv=new THREE.Vector3(...q),d=Bv.clone().sub(A),L=d.length(),g=new THREE.CylinderGeometry(r1,r0,L*1.04,s,1,r1>.03);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()));g.translate((A.x+Bv.x)/2,(A.y+Bv.y)/2,(A.z+Bv.z)/2);F.geo(g,c,mat);const last=K.solid[K.solid.length-1];if(r0<.05)last.userData.sh=null}
 createNature.tools={crown,blade,K0};
 return{
  tree(){const[K,F]=K0(),T='#76573a';F.ao(0,0,1.9,1.9);
   limb(F,K,[0,0,0],[.07,1.5,.03],.44,.29,9,T);limb(F,K,[.07,1.5,.03],[-.04,3.05,-.02],.29,.22,8,T);limb(F,K,[-.04,3.05,-.02],[.05,4.1,.04],.22,.09,6,T);
   for(let i=0;i<7;i++){const a=i/7*6.283+R(-.25,.25),d=R(.75,1.15);limb(F,K,[Math.cos(a)*.22,.5,Math.sin(a)*.22],[Math.cos(a)*.55,.13,Math.sin(a)*.55],.15,.1,4,T);limb(F,K,[Math.cos(a)*.55,.13,Math.sin(a)*.55],[Math.cos(a+.2)*d,.01,Math.sin(a+.2)*d],.1,.025,4,T)}
   for(let i=0;i<5;i++){const a=i*1.26+R(-.2,.2),y=R(2.3,3.1),m=[Math.cos(a)*.7,y+.55,Math.sin(a)*.7];limb(F,K,[0,y,0],m,.14,.085,5,T);limb(F,K,m,[Math.cos(a+.25)*1.4,y+.95,Math.sin(a+.25)*1.4],.085,.02,4,T)}
   for(let i=0;i<5;i++){const a=i*1.26,q=i?1.35:0;crown(K,Math.cos(a)*q,i?3.85:4.75,Math.sin(a)*q,1.4,17,'#37662a','#9fce45',1.3,1.05)}
   for(let i=0;i<4;i++){const a=R(0,6.3);blade(K,Math.cos(a)*R(1,1.5),R(3,3.4),Math.sin(a)*R(1,1.5),a,-R(.7,1.2),.022,R(.05,.2),'#5c7a2c')}
   for(let i=0;i<10;i++){const a=R(0,6.3),d=R(.45,1.1);blade(K,Math.cos(a)*d,0,Math.sin(a)*d,a,R(.25,.5),.045,R(.35,.7),'#4a7028','#93b84a')}
   K.colC(0,0,.48,6);return K},
  bush(){const[K,F]=K0();F.ao(0,0,1.05,1.05);crown(K,0,.5,0,.8,15,'#406e2a','#a5d04a',.82,.95);crown(K,.42,.32,.35,.45,5,'#3d6526','#a6c74c',.58,.8);
   for(let i=0;i<8;i++){const a=i/8*6.283+R(-.3,.3),d=R(.45,.8);blade(K,Math.cos(a)*d,0,Math.sin(a)*d,a,R(.3,.55),.04,R(.4,.75),'#557a2c','#a3c455')}return K},
  fern(){const[K,F]=K0();for(let i=0;i<7;i++){const a=i/7*6.283+R(-.25,.25);F.frond(0,.1,0,a,R(1,1.35),R(.3,.42),R(.55,.8),i%3?'#57922e':'#72aa38',.5,5)}
   for(let i=0;i<3;i++)F.frond(0,.14,0,i*2.1+R(0,1),R(.55,.75),.7,.35,'#9cc84c',.42,4);return K},
  flower(){const[K,F]=K0();crown(K,0,.17,0,.42,6,'#35591f','#7aa534',.46,.7);
   for(let i=0;i<10;i++){const a=R(0,6.3),d=R(.1,.5);blade(K,Math.cos(a)*d,0,Math.sin(a)*d,a,R(.25,.5),.035,R(.2,.55),'#4f7a2a','#8fb348')}
   for(let i=0;i<8;i++){const x=R(-.42,.42),z=R(-.42,.42),y=R(.33,.6),c=['#ff6f9c','#ffd04a','#fff3dc'][i%3],r=R(.105,.14),t=R(0,6);blade(K,x,0,z,t,y,.014,.04,'#5c7f2e');
    const pos=[],nor=[],cl=[];col.set(c);for(let p=0;p<5;p++){const a0=t+p*1.2566-.52,a1=t+p*1.2566+.52,am=t+p*1.2566,P=[[0,0,0],[Math.cos(a0)*r*.8,.028,Math.sin(a0)*r*.8],[Math.cos(am)*r*1.12,.045,Math.sin(am)*r*1.12],[0,0,0],[Math.cos(am)*r*1.12,.045,Math.sin(am)*r*1.12],[Math.cos(a1)*r*.8,.028,Math.sin(a1)*r*.8]];
     P.forEach((v,j)=>{pos.push(x+v[0],y+v[1],z+v[2]);nor.push(0,1,.2);const k=j%3?1.18:.82;cl.push(col.r*k,col.g*k,col.b*k)})}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(cl,3));K.blade.push(g);
    F.geo(new THREE.OctahedronGeometry(r*.34),i%3===1?'#7c4a1e':'#f5c83a',MAT.plain,x,y+.035,z,0,0,0,.05);K.solid[K.solid.length-1].userData.sh=null}return K},
  reed(){const[K,F]=K0();F.ao(0,0,1.05,1.05);for(let i=0;i<34;i++){const a=R(0,6.3),d=Math.sqrt(rr())*.82;blade(K,Math.cos(a)*d,0,Math.sin(a)*d,a+R(-.6,.6),R(.75,1.75),R(.028,.048),R(.06,.42),i%4?'#6d7a32':'#8d8a48',i%5?'#b9b95e':'#cfa862')}
   for(let i=0;i<6;i++){const x=R(-.65,.65),z=R(-.65,.65),h=R(1.1,1.75),tx=R(-.1,.1),tz=R(-.1,.1);limb(F,K,[x,0,z],[x+tx,h,z+tz],.022,.014,4,'#8d8f45',MAT.plain);
    limb(F,K,[x+tx*.84,h*.84,z+tz*.84],[x+tx*1.02,h*1.04,z+tz*1.02],.062,.058,6,'#6a4322',MAT.rope);limb(F,K,[x+tx*1.02,h*1.04,z+tz*1.02],[x+tx*1.12,h*1.15,z+tz*1.12],.012,.002,4,'#c9b878',MAT.plain)}return K},
  mangrove(){const[K,F]=K0(),T='#6a5238';F.ao(0,0,1.8,1.8);
   for(let i=0;i<9;i++){const a=i*.698+R(-.2,.2),d=R(.95,1.3),m=[Math.cos(a)*d*.66,R(.8,1.05),Math.sin(a)*d*.66];limb(F,K,[Math.cos(a)*.13,R(1.25,1.7),Math.sin(a)*.13],m,.11,.085,6,T);limb(F,K,m,[Math.cos(a+R(-.15,.15))*d,0,Math.sin(a+R(-.15,.15))*d],.085,.05,6,T)}
   limb(F,K,[0,1.05,0],[.09,2.15,.02],.31,.24,9,T);limb(F,K,[.09,2.15,.02],[-.03,3.1,.05],.24,.14,8,T);
   for(let i=0;i<4;i++){const a=i*1.57+R(-.25,.25),e=[Math.cos(a)*1,2.95+(i%2)*.35,Math.sin(a)*1];limb(F,K,[0,2.3+i*.12,0],e,.12,.04,5,T);crown(K,e[0],e[1]+.22,e[2],1.15,13,'#2e4f2c','#88a84a',1.1,.8)}
   crown(K,0,3.75,0,.95,9,'#385c30','#9ab852',1,.75);
   for(let i=0;i<12;i++){const a=R(0,6.3),d=R(.5,1.6);blade(K,Math.cos(a)*d,R(2.7,3.2),Math.sin(a)*d,a,-R(.5,1.15),.028,R(.02,.14),'#6f7c48','#a0a66c')}
   K.colC(0,0,.95,4);return K},
  deadtree(){const[K,F]=K0(),T='#716254',U='#7d6e5f';F.ao(0,0,1.1,1.1);
   limb(F,K,[0,0,0],[.13,1.35,.02],.43,.27,9,T);limb(F,K,[.13,1.35,.02],[-.04,2.65,.08],.27,.19,8,T);limb(F,K,[-.04,2.65,.08],[.14,3.65,-.03],.19,.1,7,T);
   for(let i=0;i<4;i++)limb(F,K,[.14+R(-.06,.06),3.6,-.03+R(-.06,.06)],[.14+R(-.2,.2),R(3.85,4.2),-.03+R(-.2,.2)],.055,.008,4,'#a08b6a',MAT.wood);
   for(let i=0;i<6;i++){const a=i*2.4,y=1.45+i*.36,l=1-i*.08,m=[Math.cos(a)*.8*l,y+.5,Math.sin(a)*.8*l],e=[Math.cos(a+.35)*1.45*l,y+.72+R(-.1,.3),Math.sin(a+.35)*1.45*l];limb(F,K,[0,y,0],m,.12*l+.02,.065,6,T);limb(F,K,m,e,.07,.03,5,U);
    limb(F,K,m,[Math.cos(a-.45)*1.15*l,y+1.1,Math.sin(a-.45)*1.15*l],.05,.016,4,U);limb(F,K,e,[e[0]*1.25,e[1]+R(.1,.45),e[2]*1.1],.03,.012,4,U)}
   for(let i=0;i<5;i++){const a=i*1.257+R(-.3,.3);limb(F,K,[Math.cos(a)*.22,.45,Math.sin(a)*.22],[Math.cos(a)*R(.7,.95),.02,Math.sin(a)*R(.7,.95)],.15,.03,5,T)}
   for(let i=0;i<5;i++){const a=R(0,6.3);blade(K,Math.cos(a)*.55,R(2,3),Math.sin(a)*.55,a,-R(.3,.65),.025,.08,'#7d8466','#a9ac8a')}
   K.colC(0,0,.4,5);return K},
  drift(){const[K,F]=K0(),A='#c0a887',Bc='#ad9576';F.ao(0,.02,1.85,.65,-.3);const P=(x,y,z)=>{const c=Math.cos(.3),s=Math.sin(.3);return[x*c+z*s,y,-x*s+z*c]};
   const sp=[[-1.45,.16,0,.15],[-.6,.23,.07,.25],[.35,.2,-.05,.23],[1.12,.24,.02,.19],[1.5,.2,.06,.14]];for(let i=0;i<sp.length-1;i++){const a=sp[i],b=sp[i+1];limb(F,K,P(a[0],a[1],a[2]),P(b[0],b[1],b[2]),a[3],b[3],9,i%2?A:Bc,MAT.wood)}
   for(let i=0;i<6;i++){const a=i*1.047,e=[-1.72-R(0,.28),.16+Math.sin(a)*.3,Math.cos(a)*.34];limb(F,K,P(-1.42,.17,0),P(...e),.075,.012,5,A,MAT.wood)}
   limb(F,K,P(.35,.25,-.05),P(.72,.66,-.45),.1,.035,6,A,MAT.wood);limb(F,K,P(.55,.46,-.26),P(.98,.62,-.3),.045,.008,4,A,MAT.wood);limb(F,K,P(-.55,.3,.08),P(-.72,.54,.45),.075,.025,5,Bc,MAT.wood);
   for(let i=0;i<7;i++)F.crag(R(.045,.1),i%2?'#d8cbb0':'#9a8f7e',R(-1.5,1.5),.02,R(.35,.8)*(rr()<.5?-1:1),1.2,.6,1,0,3);return K},
  mush(){const[K,F]=K0();F.ao(0,0,.95,.95);for(let i=0;i<7;i++){const big=i<5,x=R(-.7,.7),z=R(-.7,.7),h=big?R(.28,.75):R(.1,.2),r=h*R(.48,.66),lx=R(-.06,.06),lz=R(-.06,.06);
    limb(F,K,[x,0,z],[x+lx,h,z+lz],r*.26+.015,r*.17+.01,5,'#ded7b8',MAT.rope);
    F.lathe([[r*.2,-.02*r],[r,.04*r],[r*.9,.3*r],[r*.52,.57*r],[0,.69*r]],big?9:6,i%2?'#7f9f4c':'#6d9248',MAT.plain,x+lx,h,z+lz);
    F.lathe([[r*.2,-.1*r],[r*.97,.035*r]],big?9:6,'#c4c79a',MAT.plain,x+lx,h-.012,z+lz);
    if(big){for(let k=0;k<3;k++){const a=k*2.2+rr(),q=R(.25,.7)*r;F.geo(new THREE.OctahedronGeometry(r*.1),'#dfe9a8',MAT.plain,x+lx+Math.cos(a)*q,h+r*(.66-q/r*.34),z+lz+Math.sin(a)*q);K.solid[K.solid.length-1].userData.sh=null}K.glowBox(.07,.05,.07,'#b6ff6a',x+lx,h+r*.72,z+lz)}}return K}}}

// ramillete de hojas dibujado: hojas apuntadas con nervio, unas mas claras que otras
export function clumpTexture(){const S=256,cv=document.createElement('canvas');cv.width=cv.height=S;const g=cv.getContext('2d');let s=53;const r=()=>(s=s*16807%2147483647)/2147483647;
 const leaf=(x,y,a,l,w,v)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=`rgb(${v*.97|0},${v|0},${v*.8|0})`;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.45,-w,l,0);g.quadraticCurveTo(l*.45,w,0,0);g.fill();
  g.fillStyle=`rgba(60,75,35,.22)`;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.45,w,l,0);g.lineTo(0,0);g.fill();g.strokeStyle='rgba(255,255,220,.55)';g.lineWidth=1.3;g.beginPath();g.moveTo(2,0);g.lineTo(l*.86,0);g.stroke();g.restore()};
 for(let ring=0;ring<3;ring++){const n=[15,11,6][ring];for(let i=0;i<n;i++){const a=i/n*6.283+r()*.5+ring*.37,d=[52,30,6][ring]*(.75+r()*.35),l=44+r()*22;leaf(S/2+Math.cos(a)*d,S/2+Math.sin(a)*d,a+(r()-.5)*.7,Math.min(l,S/2-d-3),13+r()*7,[160,200,238][ring]+r()*17)}}
 const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
