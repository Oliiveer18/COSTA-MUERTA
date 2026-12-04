// carta nautica de la isla, dibujada por tandas para no frenar el juego
import {G,land,region,roadDist} from './geo.js';
export const HALF=720;const N=600;
const T=[[226,196,138],[143,160,112],[205,190,164],[150,148,110],[176,172,156],[160,170,176],[150,112,102]],SEA=[[190,202,190],[181,199,189],[170,196,188],[158,192,186],[146,188,183]];
const band=v=>v<-110?0:v<-62?1:v<-30?2:v<-11?3:4;
export function createChart(){
 const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');g.fillStyle='#bec9be';g.fillRect(0,0,N,N);
 let s=5;const rnd=()=>(s=s*16807%2147483647)/2147483647;
 const row=j=>{const L=new Float32Array(N+1),R=new Int8Array(N+1),z=G.cz-HALF+(j+.5)/N*2*HALF;for(let i=0;i<=N;i++){const x=G.cx-HALF+(i+.5)/N*2*HALF;L[i]=land(x,z);R[i]=L[i]>=0?region(x,z):-1}return{L,R,z}};
 let j=0,cur=null;
 function paint(){const next=row(j+1),{L,R,z}=cur,im=g.createImageData(N,1),d=im.data;
  for(let i=0;i<N;i++){const l=L[i],r=R[i];let col;
   if(l<0){col=SEA[band(l)];if(band(L[i+1])!==band(l)||band(next.L[i])!==band(l))col=[92,128,128]}
   else if(l<14)col=[232,213,164];
   else{col=[T[r][0]*.62+233*.38,T[r][1]*.62+223*.38,T[r][2]*.62+198*.38];
    if(r===1&&((i%9)+(j%9)*3)%13===0)col=[80,104,70];else if(r===3&&j%6===0&&i%15<8)col=[92,102,82];else if(r===4&&(i+j)%10===0)col=[130,126,112];else if(r===6&&(i-j+9000)%6===0)col=[112,62,50];
    const a=R[i+1],b=next.R[i];if(((a!==r&&a>=0&&L[i+1]>=14)||(b!==r&&b>=0&&next.L[i]>=14))&&(i+j)%7<4)col=[84,70,60];
    if(roadDist(G.cx-HALF+(i+.5)/N*2*HALF,z)<4)col=[122,70,48]}
   if(l>-3.4&&l<3.4)col=[30,42,46];
   const n=(rnd()-.5)*10;d[i*4]=col[0]+n;d[i*4+1]=col[1]+n;d[i*4+2]=col[2]+n;d[i*4+3]=255}
  g.putImageData(im,0,j);if(j%100===99){g.fillStyle='rgba(30,42,46,.16)';g.fillRect(0,j,N,1)}
  g.fillStyle='rgba(30,42,46,.16)';for(let i=100;i<N;i+=100)g.fillRect(i,j,1,1);cur=next;j++}
 return{canvas:c,size:N,get done(){return j>=N},work(ms){if(j>=N)return;const t=performance.now();if(!cur)cur=row(0);do paint();while(j<N&&performance.now()-t<ms)}}}
