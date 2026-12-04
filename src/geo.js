// geografia: isla, costa, regiones y caminos. Las mismas formulas existen en JS y en el sombreador del suelo.
export const RN=['Playa','Selva','Pueblo pesquero','Pantano','Base militar','Puerto','Volcán'];
const OFF=[[0,-545],[-395,-300],[385,-305],[-405,225],[395,220],[0,535],[0,0]];
export const G={idx:0,cx:0,cz:640,R0:660,ph:[0,1.7,0,0],name:'Isla del Naufragio',sites:[],roads:[],start:[0,0]};
const NAMES=['Isla del Naufragio','Isla Ceniza','Cayo Cuervo','Isla de la Niebla','Atolón Rojo','Isla Calavera','Cayo Hondo','Isla del Faro Roto'];
export function warp(x,z){return[x+42*Math.sin(z*.021+1.3)+17*Math.sin(z*.063+x*.017),z+42*Math.sin(x*.019+.4)+17*Math.sin(x*.057-z*.023)]}
export function radius(a){const p=G.ph;return G.R0*(1+.075*Math.sin(3*a+p[2])+.05*Math.sin(5*a+p[3]))+9*Math.sin(a*20+p[0])+4*Math.sin(a*55+p[1])+1.2*Math.sin(a*139)}
// distancia hacia tierra: >0 isla, <0 mar
export function land(x,z){const dx=x-G.cx,dz=z-G.cz;return radius(Math.atan2(dz,dx))-Math.hypot(dx,dz)}
export function inland(x,z,min){const d=land(x,z);if(d>=min)return null;const dx=G.cx-x,dz=G.cz-z,l=Math.hypot(dx,dz)||1,k=(min-d)/l;return[x+dx*k,z+dz*k]}
export function region(x,z){const[wx,wz]=warp(x,z);let b=0,bd=1e18;for(let i=0;i<7;i++){const s=G.sites[i],d=Math.hypot(wx-s[0],wz-s[1])*(i===6?1.32:1);if(d<bd){bd=d;b=i}}return b}
export function roadDist(x,z){const[wx,wz]=warp(x,z);let m=1e9;for(const[a,b]of G.roads){const ax=a[0],az=a[1],ex=b[0]-ax,ez=b[1]-az,t=Math.max(0,Math.min(1,((wx-ax)*ex+(wz-az)*ez)/(ex*ex+ez*ez||1)));m=Math.min(m,Math.hypot(wx-ax-ex*t,wz-az-ez*t))}return m}
// punto del mundo cuya version deformada es (tx,tz): para colocar cosas exactamente en un sitio
export function unwarp(tx,tz){let x=tx,z=tz;for(let i=0;i<24;i++){const[wx,wz]=warp(x,z);x+=(tx-wx)*.55;z+=(tz-wz)*.55}return[x,z]}
// suelo duro (calles, plaza, explanada y carriles): no guarda huellas
export function paved(x,z){if(!FLAT.length)return false;let f=FLAT[0],u=x-f[0],v=z-f[1],r=Math.hypot(u,v);if(r<78){const m=a=>Math.abs(((a+18)%36+36)%36-18);return r<13.5||Math.min(m(u),m(v))<4.2}
 f=FLAT[2];u=x-f[0];v=z-f[1];if(Math.abs(u)<74&&v>-52&&v<130&&land(x,z)>7.5)return true;
 f=FLAT[1];u=x-f[0];v=z-f[1];return(Math.abs(u)<77.6&&Math.abs(v)<58.6)||(Math.abs(v-8)<6.2&&Math.abs(u)<92)||(Math.abs(u)<4.4&&Math.abs(v)<72)}
// el pueblo y la base se trazan rectos alrededor de su centro; el resto sigue la deformacion natural
export const FLAT=[];
// casas del pueblo por manzana (6x6, un bit por cuadrante): el suelo dibuja el sendero hasta cada puerta
export const DOORS=new Float32Array(36);
export function local(i,dx,dz){const s=G.sites[i];if(i===2||i===4||i===5){const c=FLAT[i===2?0:i===4?1:2];return[c[0]+dx,c[1]+dz]}return unwarp(s[0]+dx,s[1]+dz)}
export function setIsland(idx){G.idx=idx;const s=idx*2.399;G.name=NAMES[idx%NAMES.length]+(idx>=NAMES.length?' '+(Math.floor(idx/NAMES.length)+1):'');
 G.cx=idx*4000;G.cz=640;G.ph=idx?[s*3.1,1.7+s,s*1.7,s*2.3]:[0,1.7,.6,2.1];G.R0=660;
 // en las islas siguientes las regiones interiores cambian de sitio
 const order=[0,1,2,3,4,5,6];if(idx){const inner=[1,2,3,4];for(let i=3;i>0;i--){const j=Math.floor(Math.abs(Math.sin(idx*91.7+i*17.3))*1e4)%(i+1);[inner[i],inner[j]]=[inner[j],inner[i]]}inner.forEach((v,i)=>order[i+1]=v)}
 G.sites=[];for(let i=0;i<7;i++){const o=OFF[i];G.sites[order[i]]=[G.cx+o[0],G.cz+o[1]]}
 FLAT.length=0;for(const i of[2,4,5]){const s=G.sites[i];FLAT.push(unwarp(s[0],s[1]))}
 const p=i=>G.sites[order[i]];G.roads=[[p(0),p(1)],[p(1),p(3)],[p(3),p(5)],[p(5),p(4)],[p(4),p(2)],[p(2),p(0)],[p(1),p(6)],[p(2),p(6)],[p(3),p(6)],[p(4),p(6)]];
 // salida: playa norte
 let z=G.cz-G.R0-120,x=G.cx;while(land(x,z)<5&&z<G.cz)z+=.5;G.start=[x,z]}
setIsland(0);
