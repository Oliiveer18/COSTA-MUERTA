// balas, casquillos, granadas, humo, fuego y puntero laser
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {land} from './geo.js';
import {surface} from './surf.js';

export function createItems(A){const{S,W,st,HORDE}=A;
 const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),P=new THREE.Vector3(),Sc=new THREE.Vector3(),X=new THREE.Vector3(1,0,0),E=new THREE.Euler(),D=new THREE.Vector3();
 const inst=(geo,mat,n,order)=>{const m=new THREE.InstancedMesh(geo,mat,n);m.frustumCulled=false;m.count=0;if(order)m.renderOrder=order;S.add(m);return m};
 // ---------- balas ----------
 const NB=90,bulM=inst(new THREE.BoxGeometry(1,.05,.05),new THREE.MeshBasicMaterial({color:0xfff0a8,transparent:true,opacity:.95,depthWrite:false}),NB,6),bullets=[];
 function shoot(o){if(bullets.length>=NB)bullets.shift();bullets.push(Object.assign({trav:0,done:new Set(),left:o.w.pierce,side:(Math.random()-.5)*(o.aim?.34:.5),jit:(Math.random()-.5)*.2},o))}
 function bulletTick(dt){for(let i=bullets.length-1;i>=0;i--){const b=bullets[i],seg=Math.min(b.w.v*dt,b.max-b.trav);if(A.bulletStep(b,seg)){bullets.splice(i,1);continue}b.x+=b.dx*seg;b.z+=b.dz*seg;b.trav+=seg;if(b.trav>=b.max-.01){A.bulletEnd(b);bullets.splice(i,1)}}
  let n=0;for(const b of bullets){const len=Math.min(2.6,b.trav);if(len<.2)continue;D.set(b.dx,0,b.dz);Q.setFromUnitVectors(X,D);M4.compose(P.set(b.x-b.dx*len/2,b.y,b.z-b.dz*len/2),Q,Sc.set(len,1,1));bulM.setMatrixAt(n++,M4)}bulM.count=n;bulM.instanceMatrix.needsUpdate=true}
 // ---------- casquillos ----------
 const NC=70,brass=new THREE.MeshStandardMaterial({color:0xd0a84e,metalness:.75,roughness:.32,envMap:A.envT,envMapIntensity:.7}),shellM=new THREE.MeshStandardMaterial({color:0xa5271c,roughness:.55});
 const cas=inst(new THREE.CylinderGeometry(.022,.022,.1,7).rotateZ(Math.PI/2),brass,NC),shl=inst(mergeGeometries([new THREE.CylinderGeometry(.034,.034,.11,8).rotateZ(Math.PI/2)]),shellM,NC),cases=[];
 function eject(p,dx,dz,w,delay=0){if(cases.length>=NC)cases.shift();const rx=-dz,rz=dx,k=1.6+Math.random()*1.4;cases.push({p:p.clone(),v:new THREE.Vector3(rx*k-dx*.5+(Math.random()-.5),2+Math.random()*1.5,rz*k-dz*.5+(Math.random()-.5)),r:new THREE.Euler(Math.random()*6,Math.random()*6,0),s:7+Math.random()*10,t:0,wait:delay,n:0,w,shell:w.cs==='C_12ga',big:w.cs==='C_762'||w.cs==='C_44'?1.35:w.cs==='C_9mm'||w.cs==='C_45'?.8:1})}
 function caseTick(dt){let a=0,b=0;for(let i=cases.length-1;i>=0;i--){const c=cases[i];if(c.wait>0){c.wait-=dt;continue}c.t+=dt;if(c.t>14){cases.splice(i,1);continue}
   if(c.n<4){c.v.y-=13*dt;c.p.addScaledVector(c.v,dt);c.r.x+=c.s*dt;c.r.y+=c.s*.6*dt;if(c.p.y<.04){c.p.y=.04;if(!c.n){if(land(c.p.x,c.p.z)>0)A.sfx(c.w.cs,{vol:.55,x:c.p.x,z:c.p.z,gap:90});if(c.w.links)A.sfx('C_links',{vol:.6,x:c.p.x,z:c.p.z,gap:140})}c.n++;c.v.y=-c.v.y*.28;c.v.x*=.45;c.v.z*=.45;c.s*=.4;if(c.n>=3||c.v.y<.35){c.n=4;c.r.x=0;c.r.z=0}}}}
  for(const c of cases){if(c.wait>0)continue;const k=c.big*(c.t>12?Math.max(0,(14-c.t)/2):1);M4.compose(c.p,Q.setFromEuler(c.r),Sc.setScalar(k));if(c.shell)shl.setMatrixAt(b++,M4);else cas.setMatrixAt(a++,M4)}
  cas.count=a;shl.count=b;cas.instanceMatrix.needsUpdate=shl.instanceMatrix.needsUpdate=true}
 // ---------- nubes (humo y fuego): carteles con ruido en un solo dibujo ----------
 const noise=(()=>{const N=128,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),img=g.createImageData(N,N);let s=9;const r=()=>(s=s*16807%2147483647)/2147483647;
  const layer=p=>{const l=Array.from({length:p*p},r);return(x,y)=>{const fx=x/N*p,fy=y/N*p,i=Math.floor(fx),j=Math.floor(fy),u=fx-i,v=fy-j,k=t=>t*t*(3-2*t),at=(a,b)=>l[(b%p)*p+a%p];return(at(i,j)*(1-k(u))+at(i+1,j)*k(u))*(1-k(v))+(at(i,j+1)*(1-k(u))+at(i+1,j+1)*k(u))*k(v)}};
  const o=[layer(4),layer(8),layer(16),layer(32)];for(let y=0;y<N;y++)for(let x=0;x<N;x++){const n=o[0](x,y)*.5+o[1](x,y)*.28+o[2](x,y)*.15+o[3](x,y)*.07,k=(y*N+x)*4;img.data[k]=img.data[k+1]=img.data[k+2]=n*255;img.data[k+3]=255}g.putImageData(img,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t})();
 // el fuego es transparente en las esquinas: se recortan para no pintar pixeles vacios
 function corners(){const c=.23,p=[-.5+c,-.5,.5-c,-.5,.5,-.5+c,.5,.5-c,.5-c,.5,-.5+c,.5,-.5,.5-c,-.5,-.5+c],pos=[],uv=[],ix=[];for(let i=0;i<16;i+=2){pos.push(p[i],p[i+1],0);uv.push(p[i]+.5,p[i+1]+.5)}for(let i=1;i<7;i++)ix.push(0,i,i+1);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);return g}
 function billboards(n,fire){const g=new THREE.InstancedBufferGeometry(),q=fire?corners():new THREE.PlaneGeometry(1,1);g.index=q.index;g.setAttribute('position',q.attributes.position);g.setAttribute('uv',q.attributes.uv);
  const a=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4),b=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);a.setUsage(35048);b.setUsage(35048);g.setAttribute('ia',a);g.setAttribute('ib',b);g.instanceCount=0;
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:fire?THREE.AdditiveBlending:THREE.NormalBlending,uniforms:{map:{value:noise},night:{value:0}},
   vertexShader:'attribute vec4 ia;attribute vec4 ib;varying vec2 u;varying vec4 d;varying float h;void main(){u=uv;d=ib;vec4 v=viewMatrix*vec4(ia.xyz,1.);float c=cos(ib.y),s=sin(ib.y);vec2 p=mat2(c,s,-s,c)*position.xy*ia.w;v.xy+=p;h=position.y;gl_Position=projectionMatrix*v;}',
   fragmentShader:'uniform sampler2D map;uniform float night;varying vec2 u;varying vec4 d;varying float h;void main(){float r=length(u-.5)*2.;float c=cos(d.y),s=sin(d.y);vec2 w=mat2(c,s,-s,c)*(u-.5);'+
    (fire?'float n=texture2D(map,w*.9+vec2(d.z,-d.w*1.6+d.z)).r;float k=smoothstep(.22,.75,n*(1.25-r));vec3 col=mix(vec3(.9,.16,.01),vec3(1.,.82,.25),smoothstep(.2,.75,k));gl_FragColor=vec4(col,k*d.x);'
         :'float n=texture2D(map,w*.8+vec2(d.z+d.w*.03,d.z*1.7)).r;float k=smoothstep(1.,.25,r+(.5-n)*1.3);vec3 col=mix(vec3(.50,.51,.53),vec3(.86,.86,.85),clamp(h+.45+(n-.5),0.,1.))*(1.-night*.62);col=mix(col,vec3(.1,.09,.08)*(1.-night*.5),d.w>50.?.85:0.);gl_FragColor=vec4(col,k*d.x);')+
    '\n#include <colorspace_fragment>\n}'});
  const mesh=new THREE.Mesh(g,m);mesh.frustumCulled=false;mesh.renderOrder=fire?8:7;S.add(mesh);
  const list=[],pool=Array.from({length:n},()=>new Float64Array(9)),far=(p,q)=>q[8]-p[8];let m_=0;return{mesh,m,begin(){m_=0},add(x,y,z,size,alpha,rot,seed,t){if(alpha>.01&&m_<n){const r=pool[m_++];r[0]=x;r[1]=y;r[2]=z;r[3]=size;r[4]=alpha;r[5]=rot;r[6]=seed;r[7]=t}},
   end(){const c=A.C3.position;list.length=0;for(let i=0;i<m_;i++){const r=pool[i];r[8]=(r[0]-c.x)**2+(r[1]-c.y)**2+(r[2]-c.z)**2;list.push(r)}list.sort(far);for(let i=0;i<m_;i++){const r=list[i];for(let k=0;k<4;k++){a.array[i*4+k]=r[k];b.array[i*4+k]=r[k+4]}}g.instanceCount=m_;a.needsUpdate=b.needsUpdate=true}}}
 const smokeB=billboards(260,false),fireB=billboards(160,true);
 const clouds=[],SMOKE_R=4.6,LIFE=15;
 function cloud(x,z){if(clouds.length>=4)clouds.shift();clouds.push({x,z,t:0,p:Array.from({length:38},()=>{const a=Math.random()*6.283,r=Math.sqrt(Math.random())*SMOKE_R*.88;return{x:Math.cos(a)*r,z:Math.sin(a)*r,y:.5+Math.random()*2.3*(1-r/SMOKE_R*.5),s:2.1+Math.random()*1.7,r:Math.random()*6,v:(Math.random()-.5)*.35,k:Math.random()}})});A.sfx('SMOKE_pop',{x,z})}
 const radius=c=>SMOKE_R*Math.min(1,c.t/1.4);
 // el humo tapa la vista si la linea entre dos puntos lo cruza
 function blocks(ax,az,bx,bz){for(const c of clouds){if(c.t<.7||c.t>LIFE-2.2)continue;const dx=bx-ax,dz=bz-az,l=dx*dx+dz*dz||1,k=Math.max(0,Math.min(1,((c.x-ax)*dx+(c.z-az)*dz)/l)),r=radius(c)*.92;if((ax+dx*k-c.x)**2+(az+dz*k-c.z)**2<r*r)return true}return false}
 // puffs sueltos (vehiculos ardiendo)
 const puffs=[];function puff(x,y,z,dark=true){if(puffs.length>80)puffs.shift();puffs.push({x,y,z,t:0,r:Math.random()*6,k:Math.random(),dark})}
 const flames=[];function flame(x,z,r,t){flames.push({x,z,r,t:0,life:t,tick:0,p:Array.from({length:Math.round(7+r*4)},()=>{const a=Math.random()*6.283,q=Math.sqrt(Math.random())*r;return{x:Math.cos(a)*q,z:Math.sin(a)*q,s:.8+Math.random()*1.1,k:Math.random()}})});if(flames.length>10)flames.shift();A.sfx('FIRE_ignite',{x,z})}
 let T=0;
 function cloudTick(dt){T+=dt;smokeB.m.uniforms.night.value=A.nightK();smokeB.begin();fireB.begin();
  for(let i=clouds.length-1;i>=0;i--){const c=clouds[i];c.t+=dt;if(c.t>LIFE){clouds.splice(i,1);continue}const g=Math.min(1,c.t/1.4),f=c.t>LIFE-4?(LIFE-c.t)/4:1;A.loop('smoke'+i,'SMOKE_loop',c.x,c.z,f);
   for(const p of c.p){const e=1-(1-g)*(1-g);smokeB.add(c.x+p.x*e+Math.sin(T*.5+p.k*9)*.25,p.y*(.4+.6*e)+c.t*.03*p.k,c.z+p.z*e,p.s*(.4+.8*e)+c.t*.07,.8*f*g,p.r+c.t*p.v,p.k,c.t*.4)}}
  for(let i=puffs.length-1;i>=0;i--){const p=puffs[i];p.t+=dt;if(p.t>2.4){puffs.splice(i,1);continue}p.y+=dt*1.7;p.x+=dt*.35;smokeB.add(p.x,p.y,p.z,.8+p.t*1.1,.55*Math.min(1,p.t*5)*(1-p.t/2.4),p.r+p.t*.4,p.k,p.dark?100:p.t)}
  for(let i=flames.length-1;i>=0;i--){const f=flames[i];f.t+=dt;if(f.t>f.life){flames.splice(i,1);continue}const k=Math.min(1,f.t*3)*Math.min(1,(f.life-f.t)/1.6);A.loop('fire'+i,'FIRE_loop',f.x,f.z,k*1.4);
   for(const p of f.p){const c=(T*(1.1+p.k*.5)+p.k*3)%1;fireB.add(f.x+p.x*(1-c*.4),.15+c*1.5*p.s,f.z+p.z*(1-c*.4),p.s*(1.25-c*.7)*(.5+.5*k),k*Math.min(1,c*6)*(1-c)*1.5,Math.sin(p.k*9)*.4,p.k,T*.5)}
   if(Math.random()<dt*5*k)puff(f.x+(Math.random()-.5)*f.r,1.8,f.z+(Math.random()-.5)*f.r);
   if((f.tick-=dt)<=0){f.tick=.35;A.burn(f.x,f.z,f.r)}}
  smokeB.end();fireB.end()}
 // ---------- granadas ----------
 const body=(c,smoke)=>{const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:c,roughness:.6,metalness:.25,envMap:A.envT,envMapIntensity:.4}),k=new THREE.MeshStandardMaterial({color:0x24241f,roughness:.5,metalness:.6});surface(m,'paint',{scale:3.2,rim:.2});surface(k,'metal',{scale:3,rim:.2});
  if(!smoke)for(const[y,r]of[[-.06,.139],[0,.151],[.06,.139]]){const t=new THREE.Mesh(new THREE.TorusGeometry(r,.008,4,16),k);t.rotation.x=Math.PI/2;t.position.y=y;g.add(t)}else for(const y of[-.15,.15]){const t=new THREE.Mesh(new THREE.TorusGeometry(.12,.012,4,16),k);t.rotation.x=Math.PI/2;t.position.y=y;g.add(t)}
  {const p=new THREE.Mesh(new THREE.TorusGeometry(.038,.008,4,12),k);p.position.set(-.06,smoke?.22:.19,0);g.add(p)}
  g.add(new THREE.Mesh(smoke?new THREE.CylinderGeometry(.12,.12,.32,12):new THREE.IcosahedronGeometry(.15,1),m));const cap=new THREE.Mesh(new THREE.CylinderGeometry(.06,.07,.09,8),k);cap.position.y=smoke?.19:.16;g.add(cap);const lever=new THREE.Mesh(new THREE.BoxGeometry(.04,.2,.05),k);lever.position.set(.09,.12,0);lever.rotation.z=-.3;g.add(lever);
  if(smoke){const band=new THREE.Mesh(new THREE.CylinderGeometry(.123,.123,.06,12),new THREE.MeshBasicMaterial({color:0xd8d8d0}));g.add(band)}g.visible=false;S.add(g);return g};
 const KIND={frag:{c:0x46512c,fuse:2.1},smoke:{c:0x7c8288,fuse:1.4,smoke:true},launch:{c:0x8a7a2c,fuse:4}};
 const gpool=[];for(const k in KIND)for(let i=0;i<4;i++)gpool.push({kind:k,g:body(KIND[k].c,KIND[k].smoke),on:false});
 const G_=19;
 // velocidad necesaria para caer a la distancia pedida
 function launchV(from,dir,dist,kind){const T_=kind==='launch'?.25+dist/30:.38+dist/38,v=new THREE.Vector3(dir.x*dist/T_*(kind==='launch'?1:.9),(-from.y+.5*G_*T_*T_)/T_,dir.z*dist/T_*(kind==='launch'?1:.9));return v}
 function step(g,dt,real){g.v.y-=G_*dt;let nx=g.p.x+g.v.x*dt,nz=g.p.z+g.v.z*dt;g.p.y+=g.v.y*dt;
  if(g.p.y<2.6){const o=A.props.resolve(nx,nz,.18,Math.max(.5,g.p.y));if(o){if(g.kind==='launch')return'hit';const into=g.v.x*o.nx+g.v.z*o.nz;if(into<0){g.v.x-=1.5*into*o.nx;g.v.z-=1.5*into*o.nz;if(real&&into<-2)A.sfx('GREN_bounce',{x:nx,z:nz,gap:120})}nx=o.x;nz=o.z}}
  g.p.x=nx;g.p.z=nz;if(g.kind==='launch')for(const u of HORDE)if(real&&A.isAlive(u)&&g.p.y<2.4&&(u.Z.x-nx)**2+(u.Z.z-nz)**2<(u.Z.sc*.8)**2)return'hit';
  if(g.p.y<.14){g.p.y=.14;if(g.kind==='launch')return'hit';const wet=land(nx,nz)<-.2;if(real&&g.v.y<-2.5){A.sfx('GREN_bounce',{x:nx,z:nz,vol:wet?.3:1,gap:120});A.emit(nx,nz,wet,.5)}g.v.y=-g.v.y*.34;const f=wet?.25:.56;g.v.x*=f;g.v.z*=f;if(g.v.y<1.1)g.v.y=0}
  if(g.p.y<=.15&&g.v.y===0){const k=Math.exp(-3.2*dt);g.v.x*=k;g.v.z*=k}return null}
 function throwIt(kind,from,dir,dist){const g=gpool.find(g=>g.kind===kind&&!g.on)||gpool.find(g=>g.kind===kind);Object.assign(g,{on:true,t:0,p:from.clone(),v:launchV(from,dir,dist,kind),spin:7+Math.random()*7});g.g.visible=true;g.g.position.copy(from);if(kind!=='launch'){A.sfx('GREN_pin');A.sfx('GREN_throw',{delay:.12})}}
 function boom(g){g.on=false;g.g.visible=false;if(g.kind==='smoke')cloud(g.p.x,g.p.z);else A.explode(g.p.x,g.p.z,g.kind==='launch'?5.2:6.3,g.kind==='launch'?190:230,'EXP_frag')}
 function nadeTick(dt){for(const g of gpool){if(!g.on)continue;g.t+=dt;let hit=null;for(let i=0;i<3&&!hit;i++)hit=step(g,dt/3,true);g.g.position.copy(g.p);if(Math.hypot(g.v.x,g.v.y,g.v.z)>.5){g.g.rotation.x+=g.spin*dt;g.g.rotation.z+=g.spin*.6*dt}
   if(hit||g.t>=KIND[g.kind].fuse)boom(g)}}
 // trayectoria prevista
 const dots=inst(new THREE.SphereGeometry(.14,8,6),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.95,depthWrite:false,toneMapped:false}),60,9);
 const ringG=new THREE.RingGeometry(.9,1,48).rotateX(-Math.PI/2),ring=new THREE.Mesh(ringG,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.8,depthWrite:false}));ring.visible=false;ring.renderOrder=9;S.add(ring);
 function preview(kind,from,dir,dist){if(!kind){dots.count=0;ring.visible=false;return}const g={kind,p:from.clone(),v:launchV(from,dir,dist,kind)};let n=0,t=0;const dt=1/45;while(t<KIND[kind].fuse){t+=dt;const h=step(g,dt,false);if(Math.round(t/dt)%3===0&&n<60){M4.makeTranslation(g.p.x,g.p.y,g.p.z);dots.setMatrixAt(n++,M4)}if(h||g.v.y===0&&Math.hypot(g.v.x,g.v.z)<1)break}
  dots.count=n;dots.instanceMatrix.needsUpdate=true;ring.visible=true;ring.position.set(g.p.x,.09,g.p.z);ring.scale.setScalar(kind==='smoke'?SMOKE_R:kind==='launch'?5.2:6.3);const c=kind==='smoke'?0xf4faff:0xff3a14;ring.material.color.setHex(c);dots.material.color.setHex(c)}
 // ---------- puntero laser ----------
 const lm=new THREE.MeshBasicMaterial({color:0xff1408,transparent:true,opacity:.8,depthWrite:false,toneMapped:false});
 const beam=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,1,6,1,true).rotateZ(-Math.PI/2),lm),dot=new THREE.Mesh(new THREE.SphereGeometry(.085,10,8),new THREE.MeshBasicMaterial({color:0xff4030,depthTest:false,transparent:true}));
 const ret=new THREE.Mesh(new THREE.RingGeometry(.86,1,40).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xff5a40,transparent:true,opacity:.75,depthWrite:false,depthTest:false}));for(const m of[beam,dot,ret]){m.visible=false;m.renderOrder=9;S.add(m)}
 function laser(from,dir,len,spread){beam.visible=dot.visible=ret.visible=!!from;if(!from)return;D.copy(dir);Q.setFromUnitVectors(X,D);beam.quaternion.copy(Q);beam.position.copy(from).addScaledVector(D,len/2);beam.scale.set(len,1,1);dot.position.copy(from).addScaledVector(D,len);ret.position.copy(dot.position);ret.scale.setScalar(Math.max(.22,len*spread*.5))}
 function tick(dt){bulletTick(dt);caseTick(dt);nadeTick(dt);cloudTick(dt)}
 function reset(){bullets.length=cases.length=clouds.length=flames.length=puffs.length=0;for(const g of gpool){g.on=false;g.g.visible=false}preview(null);laser(null);tick(0)}
 return{shoot,eject,throwIt,preview,laser,cloud,blocks,flame,puff,tick,reset,get clouds(){return clouds},get flames(){return flames},get bullets(){return bullets}}}
