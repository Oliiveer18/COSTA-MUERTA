// colisiones de la camioneta: contorno redondeado visto desde arriba, perfil de alturas y suspension
export function createCarPhys(st){
 const HL=2.66,HW=1.22,RC=.32,cl=(a,b,x)=>Math.max(a,Math.min(b,x));
 const local=(x,z)=>{const lx=x-st.x,lz=z-st.z,c=Math.cos(st.a),n=Math.sin(st.a);return[lx*c-lz*n,lx*n+lz*c]};
 const dirW=(u,v)=>{const c=Math.cos(st.a),n=Math.sin(st.a);return[u*c+v*n,-u*n+v*c]};
 // velocidad del punto de la chapa, contando el giro (el culo tambien golpea)
 const vel=(x,z)=>[st.vx+(st.w||0)*(z-st.z),st.vz-(st.w||0)*(x-st.x)];
 // circulo contra el contorno: null o posicion corregida y normal hacia fuera
 function circle(x,z,r){const[u,v]=local(x,z),iu=HL-RC,iv=HW-RC,qu=cl(-iu,iu,u),qv=cl(-iv,iv,v);let nu=u-qu,nv=v-qv,d=Math.hypot(nu,nv),pen;
  if(d>1e-5){pen=RC+r-d;if(pen<=0)return null;nu/=d;nv/=d}
  else if(iu-Math.abs(u)<iv-Math.abs(v)){nu=Math.sign(u)||1;nv=0;pen=iu-Math.abs(u)+RC+r}else{nu=0;nv=Math.sign(v)||1;pen=iv-Math.abs(v)+RC+r}
  const[nx,nz]=dirW(nu,nv);return{x:x+nx*pen,z:z+nz*pen,nx,nz,pen,u,v}}
 // altura de la chapa: capo, parabrisas, techo y caja
 const top=(u,v)=>u>1.08?1.34:u>.62?1.34+(1.08-u)/.46*.78:u>-.9?2.12:Math.abs(v)>.86||u<-2.36?1.34:1.0;
 // particula de un cuerpo o pieza (mundo). Modifica p y w (velocidad); devuelve 1 lado, 2 apoyada encima
 function particle(p,w,r,h){const[u,v]=local(p.x,p.z);if(Math.abs(u)>HL+r||Math.abs(v)>HW+r)return 0;const H=top(u,v);if(p.y>H+r||p.y+r<.56)return 0;
  const up=H+r-p.y,eu=HL+r-Math.abs(u),ev=HW+r-Math.abs(v),side=Math.min(eu,ev),cv=vel(p.x,p.z);let res;
  if(up<.5||up<side){p.y+=Math.min(up,.07);if(w.y<0)w.y=0;else w.y*=Math.exp(-h*6);const k=1-Math.exp(-h*5);w.x+=(cv[0]-w.x)*k;w.z+=(cv[1]-w.z)*k;
   // la chapa inclinada y el bamboleo hacen resbalar el cuerpo
   const[ox,oz]=dirW(u>.6&&u<1.08?1:0,Math.sign(v)||1);w.x+=ox*h*7;w.z+=oz*h*7;res=2}
  else{const[nu,nv]=eu<ev?[Math.sign(u)||1,0]:[0,Math.sign(v)||1],[nx,nz]=dirW(nu,nv),pen=Math.min(side,.12);p.x+=nx*pen;p.z+=nz*pen;
   const into=(cv[0]-w.x)*nx+(cv[1]-w.z)*nz;if(into>0){w.x+=nx*into;w.z+=nz*into;if(w.y<1.6)w.y+=Math.min(into*.02,.25)}res=1}
  // tope de energia: el contacto nunca puede disparar un cuerpo por los aires
  const lim=Math.hypot(cv[0],cv[1])+3.5,hs=Math.hypot(w.x,w.z);if(hs>lim){w.x*=lim/hs;w.z*=lim/hs}if(w.y>3.2)w.y=3.2;return res}
 // suspension: cabeceo, balanceo y bote
 const S={p:0,pv:0,r:0,rv:0,y:0,yv:0};
 function bump(u,v,s,lift=0){S.pv+=cl(-1,1,u/2)*s*.14;S.rv-=cl(-1,1,v)*s*.2;S.yv+=lift}
 function tick(dt){for(let t=Math.min(dt,.06);t>1e-5;t-=1/120){const h=Math.min(t,1/120);
   S.pv+=(-S.p*150-S.pv*9)*h;S.p+=S.pv*h;S.rv+=(-S.r*120-S.rv*7)*h;S.r+=S.rv*h;S.yv+=(-S.y*190-S.yv*10)*h;S.y+=S.yv*h}
  S.p=cl(-.1,.1,S.p);S.r=cl(-.13,.13,S.r);S.y=cl(-.12,.2,S.y);return S}
 // golpe contra un cuerpo: frena, desvia el morro si es descentrado y mueve la suspension
 function hit(c,s,mass){const dv=Math.min(s*mass,2.2);st.vx-=c.nx*dv;st.vz-=c.nz*dv;const rx=c.x-st.x,rz=c.z-st.z;
  st.yv=cl(-1.2,1.2,(st.yv||0)+(rz*-c.nx-rx*-c.nz)*dv*.22);bump(c.u,c.v,Math.min(s,13)*.55,Math.min(.55,s*.035))}
 const WHEELS=[[1.6,1.0],[1.6,-1.0],[-1.55,1.0],[-1.55,-1.0]];
 const wheelAt=(x,z,r)=>{const[u,v]=local(x,z);for(let i=0;i<4;i++)if(Math.hypot(u-WHEELS[i][0],v-WHEELS[i][1])<r)return i;return-1};
 return{local,dirW,vel,circle,particle,bump,tick,hit,wheelAt,WHEELS,S}}
