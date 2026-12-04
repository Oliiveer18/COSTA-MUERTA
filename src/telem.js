// rendimiento medido solo, mientras se juega: se acumula por lugar y momento y se guarda en la base de datos privada
// del artefacto. No toca la partida ni la imagen; si la nube no esta disponible, no hace nada
const BUILD='telem-2';
export function createTelem(X){const{R,game,ui,W,st,G,HORDE,isAlive,nightK,toque}=X;
 let ref=null,old=[],B={},reports=[],t=0,since=0,dirty=false,busy=false,lastCalls=0;
 const id=Date.now();
 (async()=>{try{if(!window.claude?.use)return;const[db,user]=await Promise.all([window.claude.use('db'),window.claude.use('user')]);if(!db||!user)return;const u=await user.id();if(!u)return;
   const r=db.doc('data/users/'+u+'/perf'),s=await r.get();if(s.exists){const d=JSON.parse(s.data().json);old=(d.sesiones||[]).slice(-7);reports=[...(d.informes||[]),...reports].slice(-6)}ref=r}catch(e){ref=null}})();
 const doc=()=>{const z={};for(const[k,b]of Object.entries(B))z[k]={n:b.n,ms:+(b.ms/b.n).toFixed(2),h:b.h,peor:Math.round(b.w),cpu:+(b.js/b.n).toFixed(2),dib:Math.round(b.c/b.n),ktri:Math.round(b.tr/b.n/1000)};
  const s={id,version:BUILD,minutos:+(t/60000).toFixed(1),pantalla:[innerWidth,innerHeight,R.domElement.width,R.domElement.height,devicePixelRatio],nav:navigator.userAgent,zonas:z};
  return{sesiones:t>5000?[...old,s]:old,informes:reports}};
 async function flush(){if(!ref||busy||!dirty)return;busy=true;dirty=false;since=0;try{await ref.set({json:JSON.stringify(doc()),stamp:Date.now()})}catch(e){dirty=true}busy=false}
 function place(){const x=W.on?W.x:st.x,z=W.on?W.z:st.z;let best=-1,bd=45;G.sites.forEach((s,i)=>{const d=Math.hypot(s[0]-x,s[1]-z);if(d<bd){bd=d;best=i}});
  let n=0;for(const u of HORDE)if(isAlive(u)&&Math.hypot(u.Z.x-x,u.Z.z-z)<24)n++;
  return(best<0?'campo':'sitio '+best)+'|'+(nightK()>.5?'noche':'dia')+'|'+(W.on?'a pie':'camioneta')+'|zombis '+(n===0?'0':n<4?'1-3':n<8?'4-7':'8+')+(toque.hecho?'':'|sin toque')}
 let key='',kt=0;
 function sample(ms,js){if(!game.started||ui.isOpen()||document.hidden||ms>1000){kt=0;return}
  if(kt<=0){key=place();kt=500}kt-=ms;t+=ms;since+=ms;dirty=true;
  const b=B[key]||(B[key]={n:0,ms:0,h:[0,0,0,0],w:0,js:0,c:0,tr:0});b.n++;b.ms+=ms;b.h[ms<20?0:ms<29?1:ms<40?2:3]++;b.w=Math.max(b.w,ms);b.js+=js;b.c+=R.info.render.calls;b.tr+=R.info.render.triangles;
  if(since>20000)flush()}
 function report(text){reports=[...reports,{fecha:new Date().toISOString(),version:BUILD,texto:text}].slice(-6);dirty=true;flush()}
 // al abrir un menu o salir de la app se guarda lo pendiente
 setInterval(()=>{if(ui.isOpen()&&since>3000)flush()},2000);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});
 return{sample,report}}
