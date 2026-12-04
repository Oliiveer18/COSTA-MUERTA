// prueba rapida de rendimiento: un toque, sin mando, menos de un minuto y sin tocar la partida guardada
import * as THREE from 'three';
const SET=1.8,LEN=7.6;
const BR='#111b21',CS='#1b2a31',PA='#e9dfc6',TI='#1e2a2e',OX='#e8663a',LA='#e6b23c',MA='#7fc0b8';
const cut='polygon(10px 0,100% 0,100% calc(100% - 10px),calc(100% - 10px) 100%,0 100%,0 10px)';
export function createBench(X){
 const{game,ui,A,G,W,st,HORDE,H_,R}=X;let run=null,root=null,wake=null,mode='';
 const el=(tag,css,txt,par)=>{const e=document.createElement(tag);e.style.cssText=css||'';if(txt!=null)e.textContent=txt;par?.appendChild(e);return e};
 const btn=(t,main,par,fn)=>{const b=el('button',`font:700 15px system-ui,sans-serif;border:0;padding:12px 18px;margin:0 8px 0 0;color:${main?BR:PA};background:${main?LA:CS};clip-path:${cut}`,t,par);b.onclick=fn;return b};
 const screen=full=>{root?.remove();root=el('div',`position:fixed;inset:0;z-index:60;font-family:system-ui,sans-serif;color:${PA};touch-action:none;${full?`background:${BR};display:flex;flex-direction:column;justify-content:center;padding:10px max(24px,env(safe-area-inset-right)) 10px max(24px,env(safe-area-inset-left));overflow:auto`:''}`,null,document.body);root.dataset.prueba='1';root.addEventListener('pointerdown',e=>e.stopPropagation());return root};
 const night=k=>{game.S.time=k};
 const spawn=(n,x,z,min,max,hunt)=>{let c=0;for(let i=0;i<120&&c<n;i++){const a=Math.random()*6.283,q=min+Math.random()*(max-min),u=X.spawnAt(null,x+Math.cos(a)*q,z+Math.sin(a)*q,'walk');if(!u)continue;c++;if(hunt)u.Z.alert=600;else Object.assign(u.Z,{inv:[x,z],invT:8})}};
 const walk=(c,r)=>t=>{const a=t*.42,x=c[0]+Math.cos(a)*r,z=c[1]+Math.sin(a)*r;W.x=x;W.z=z;W.vx=-Math.sin(a)*r*.42;W.vz=Math.cos(a)*r*.42};
 function phases(){const s=G.sites,rf=X.props.refuge;
  return[
   {n:'Refugio amurallado',time:.45,foot:true,at:[rf.x,rf.z+8],move:walk([rf.x-6,rf.z+12],7),set:()=>game.base.demo()},
   {n:'Pueblo con zombis',time:.5,foot:true,at:s[2],move:walk(s[2],10),set:()=>spawn(10,s[2][0],s[2][1],9,20)},
   {n:'Selva',time:.4,foot:true,at:s[1],move:walk(s[1],12)},
   {n:'En camioneta',time:.55,foot:false,at:s[0],move:t=>{const dx=s[1][0]-s[0][0],dz=s[1][1]-s[0][1],d=Math.hypot(dx,dz)||1,v=15,k=Math.min(t*v,d)/d;st.x=s[0][0]+dx*k;st.z=s[0][1]+dz*k;st.a=st.pa=Math.atan2(-dz,dx);st.vx=dx/d*v;st.vz=dz/d*v}},
   {n:'Combate de noche',time:0,foot:true,at:s[0],move:walk(s[0],6),set:()=>spawn(11,s[0][0],s[0][1],8,18,true),tick(t,p){if(t>p.boom){p.boom=t+1.1;const a=Math.random()*6.283,q=5+Math.random()*5;X.foes.explode(W.x+Math.cos(a)*q,W.z+Math.sin(a)*q,4,70)}if(t>p.more){p.more=t+2.5;spawn(3,W.x,W.z,10,18,true)}}}]}
 // medir que frena: el mismo pueblo quieto, dibujando cada imagen varias veces por fotograma. El iPhone redondea el
 // tiempo de cada fotograma a escalones; al repetir la imagen, la diferencia entre partes se ve de verdad
 let tiny=null;
 function cost(){const s=G.sites[2],at=[s[0]+10,s[1]];let zs=[],undo=null;
  const stop=()=>{undo?.();undo=null};
  const hide=test=>()=>{const l=new Set();const f=()=>{X.S.traverse(o=>{if(o.visible&&test(o))l.add(o)});l.forEach(o=>o.visible=false)};f();return{keep:f,end:()=>l.forEach(o=>o.visible=true)}};
  const gm=X.gnd.ground,top=o=>o.parent===X.S&&!o.isLight;
  const zom=()=>{const l=HORDE.filter(X.isAlive);const f=()=>l.forEach(u=>{u.zg.visible=u.zSh.visible=false});return{keep:f,end:()=>l.forEach(u=>{u.zg.visible=u.zSh.visible=true})}};
  const sombras=()=>{const m=new Set();X.S.traverse(o=>{if(o.isMesh&&o.renderOrder===3&&o.material.visible)m.add(o.material)});m.forEach(x=>x.visible=false);return{end:()=>m.forEach(x=>x.visible=true)}};
  const soldado=hide(o=>o===X.humanRoot),coche=hide(o=>o===X.car),mar=hide(o=>top(o)&&o!==gm&&o.material?.isShaderMaterial),objetos=hide(o=>o.isInstancedMesh&&o!==gm),suelo=hide(o=>o===gm);
  const juntar=l=>()=>{const c=l.map(f=>f());return{keep:()=>c.forEach(x=>x.keep?.()),end:()=>c.reverse().forEach(x=>x.end())}};
  // escalera: se va quitando una cosa mas en cada paso, sin devolver las anteriores
  const paso=[zom,soldado,coche,sombras,objetos,suelo],nom=['zombis','soldado','camioneta','sombras','objetos','suelo'];
  const V=[['normal',1,null],['todo',6,null],
   ...paso.map((_,i)=>['escalera: quitando '+nom[i],6,juntar(paso.slice(0,i+1))]),
   ['solo sin soldado',6,soldado],['solo sin camioneta',6,coche],['solo sin mar ni efectos',6,mar],
   ['resolucion al 35 %',6,()=>{const r=R.getPixelRatio(),set=v=>{R.setPixelRatio(v);R.setSize(innerWidth,innerHeight)};set(r*.35);return{end:()=>set(r)}}],
   ['todo (repetido)',6,null]];
  let cur=null;
  return V.map(([n,k,on],i)=>({n,k,cost:true,len:i?5.5:6.5,wait:i?1.8:2.8,time:.5,foot:true,at,keepFoes:i>0,move:()=>{W.x=at[0];W.z=at[1];W.vx=W.vz=0},
   set(){if(i===0){spawn(10,at[0],at[1]-4,3,11);zs=HORDE.filter(X.isAlive).map(u=>[u,u.Z.x,u.Z.z])}cur=on?on():null;undo=cur?.end},
   tick(){for(const[u,x,z]of zs){u.Z.x=u.Z.gx=x;u.Z.z=u.Z.gz=z;u.Z.stun=1;u.Z.atk=null}},late(){cur?.keep?.()},stop}))}
 function enter(i){run.list[run.i]?.stop?.();const p=run.list[i];run.i=i;run.t=0;run.p={boom:2,more:3};run.res.push({n:p.n,cost:p.cost,k:p.k||1,ms:[],js:[],z:0,calls:0,tri:0});
  if(!p.keepFoes)A.clearEnemies();night(p.time);X.setOnFoot(!p.foot?false:true);W.x=p.at[0];W.z=p.at[1];if(!p.foot){st.x=p.at[0];st.z=p.at[1];st.vx=st.vz=0}else{st.x=p.at[0]+7;st.z=p.at[1]+5;st.vx=st.vz=0}A.snapCamera();p.set?.();if(!p.keepFoes)game.pop.reset();run.label.textContent=`Prueba ${i+1} de ${run.list.length} · ${p.n}`}
 function start(m){if(typeof m==='string')mode=m;const coste=mode==='coste';if(innerHeight>innerWidth){const r=screen(true);el('h2','margin:0 0 8px;font-size:22px','Pon el iPhone en horizontal',r);el('p','margin:0 0 14px;font-size:15px','Gíralo y pulsa Empezar.',r);const d=el('div','',null,r);btn('Empezar',true,d,()=>start());btn('Cancelar',false,d,()=>{root.remove();root=null});return}
  X.unmute();game.testMode();ui.close();A.story.skip();ui.close();ui.radioClear?.();
  const r=screen(false);const top=el('div',`position:absolute;left:50%;top:max(8px,env(safe-area-inset-top));transform:translateX(-50%);background:${BR}ee;padding:9px 16px;clip-path:${cut};text-align:center;white-space:nowrap`,null,r);
  const label=el('div','font-weight:700;font-size:14px','',top),bar=el('div',`height:5px;margin-top:6px;background:${CS}`,null,top),fill=el('i',`display:block;height:100%;width:0;background:${LA}`,null,bar);el('div',`font-size:11px;color:${MA};margin-top:4px`,coste?'No toques nada · 75 s · irá a tirones a propósito':'No toques nada · 40 segundos',top);
  run={list:coste?cost():phases(),res:[],i:0,t:0,label,fill,stopped:false};enter(0);
  navigator.wakeLock?.request('screen').then(w=>wake=w).catch(()=>{})}
 // antes de simular cada fotograma
 function drive(dt){if(!run)return;if(ui.isOpen())ui.close();H_.hp=game.maxHp();H_.caught=0;game.S.hunger=100;game.S.truck.hp=100;game.S.truck.fuel=100;const p=run.list[run.i];night(p.time);p.move(run.t);p.tick?.(run.t,run.p)}
 // justo antes de dibujar: vuelve a ocultar lo que la simulacion haya mostrado. Devuelve cuantas veces dibujar
 function late(){if(!run)return 1;const p=run.list[run.i];p.late?.();return p.k||1}
 // entre dos dibujados seguidos: cerrar la pasada, para que la grafica no pueda saltarse el trabajo anterior
 function between(){tiny||=new THREE.WebGLRenderTarget(4,4);R.setRenderTarget(tiny);R.clear();R.setRenderTarget(null)}
 // despues de dibujarlo
 function sample(ms,js){if(!run)return;const s=Math.min(ms,1000)/1000,p=run.list[run.i],len=p.len||LEN;run.t+=s;run.fill.style.width=Math.min(100,(run.i+run.t/len)/run.list.length*100)+'%';
  if(run.t>(p.wait||SET)){const q=run.res[run.i];q.ms.push(ms);q.js.push(js);q.z=Math.max(q.z,HORDE.filter(X.isAlive).length);q.calls=Math.max(q.calls,R.info.render.calls);q.tri=Math.max(q.tri,R.info.render.triangles)}
  if(run.t>=len){if(run.i+1<run.list.length)enter(run.i+1);else finish()}}
 const avg=a=>a.reduce((x,y)=>x+y,0)/(a.length||1);
 function finish(){run.list[run.i].stop?.();const co=run.res.filter(q=>q.cost&&q.ms.length),res=run.res.filter(q=>!q.cost&&q.ms.length).map(q=>({n:q.n,fps:1000/avg(q.ms),slow:q.ms.filter(v=>v>20).length/q.ms.length*100,worst:Math.max(...q.ms),js:avg(q.js),z:q.z,calls:q.calls,tri:q.tri}));run=null;wake?.release?.();wake=null;A.clearEnemies();game.setPaused(true);X.mute();
  const gl=R.getContext(),ios=(navigator.userAgent.match(/OS (\d+[_\d]*)/)||[])[1],pant=`Pantalla ${innerWidth}×${innerHeight} · lienzo ${gl.drawingBufferWidth}×${gl.drawingBufferHeight} · dpr ${devicePixelRatio}${ios?' · iOS '+ios.replace(/_/g,'.'):''}`;
  if(co.length){const per=q=>(avg(q.ms)/q.k).toFixed(1);
   return show('Medición terminada',MA,['Parte','Veces','Por imagen'],co.map(q=>[q.n,'×'+q.k,per(q)+' ms']),['Costa Muerta · medir qué frena (2)','Pueblo quieto · cada imagen dibujada N veces por fotograma',...co.map(q=>`· ${q.n} ×${q.k}: ${avg(q.ms).toFixed(1)} ms por fotograma · ${per(q)} por imagen · cpu ${avg(q.js).toFixed(1)} · zombis ${q.z} · dibujos ${q.calls} · tri ${Math.round(q.tri/1000)}k`),pant].join('\n'))}
  const low=Math.min(...res.map(q=>q.fps)),slow=Math.max(...res.map(q=>q.slow)),bad=res.reduce((a,b)=>b.fps-b.slow*.3<a.fps-a.slow*.3?b:a);
  const locked=res.every(q=>q.fps>27&&q.fps<31.5&&q.js<20);
  const[verdict,col]=locked?['El iPhone está limitado a 30 FPS: quita el modo de bajo consumo y repite',LA]:low>=55&&slow<8?['Va fluido',MA]:low>=45?['Aceptable · flojea en: '+bad.n,LA]:['Necesita mejoras · peor en: '+bad.n,OX];
  show(verdict,col,['Zona','FPS','Tirones','Peor'],res.map(q=>[q.n,q.fps.toFixed(0),q.slow.toFixed(0)+' %',q.worst.toFixed(0)+' ms']),['Costa Muerta · prueba rápida',verdict,...res.map(q=>`${q.n}: ${q.fps.toFixed(0)} FPS · lentos ${q.slow.toFixed(0)}% · peor ${q.worst.toFixed(0)} ms · cpu ${q.js.toFixed(1)} ms · zombis ${q.z} · dibujos ${q.calls} · tri ${Math.round(q.tri/1000)}k`),pant].join('\n'))}
 function show(verdict,col,head,rows,txt){const long=rows.length>6;
  const r=screen(true);if(long)r.style.justifyContent='flex-start';el('div',`font:800 ${long?16:20}px system-ui,sans-serif;color:${col};margin-bottom:${long?4:8}px`,verdict,r);
  const tb=el('table',`border-collapse:collapse;font-size:${long?12:14}px;width:100%;max-width:560px;flex:none;background:${PA};color:${TI};clip-path:${cut}`,null,r);
  const row=(c,h)=>{const tr=el('tr','',null,tb);c.forEach((v,i)=>el(h?'th':'td',`padding:${long?'0':h?'6px':'3px'} 10px;text-align:${i?'right':'left'};${h?'font-size:12px':''}`,v,tr))};
  row(head,true);for(const q of rows)row(q);
  el('div',`font-size:12px;color:${MA};margin:${long?4:8}px 0`,'El resultado se guarda solo. No hace falta copiarlo.',r);
  const d=el('div','display:flex;flex-wrap:wrap;gap:6px 0;flex:none',null,r),ta=el('textarea','display:none;width:100%;height:90px;flex:none;margin-top:8px;font:11px ui-monospace,monospace;user-select:text;-webkit-user-select:text;touch-action:auto',null,r);ta.value=txt;ta.readOnly=true;
  const c=btn('Copiar resultado',true,d,async()=>{try{await navigator.clipboard.writeText(txt);c.textContent='Copiado ✓'}catch(e){ta.style.display='block';ta.select();let ok=false;try{ok=document.execCommand('copy')}catch(_){}c.textContent=ok?'Copiado ✓':'Mantén pulsado el texto'}});
  btn('Repetir',false,d,()=>{root.remove();root=null;start()});btn('Salir',false,d,()=>location.reload());
  // en pantallas bajas la tabla larga no cabe: los botones van arriba y se puede deslizar
  if(long){r.insertBefore(d,tb);d.style.marginBottom='6px';r.style.touchAction='pan-y'}X.report?.(txt)}
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&run){run=null;const r=screen(true);el('h2','margin:0 0 12px;font-size:20px','La prueba se interrumpió',r);const d=el('div','',null,r);btn('Repetir',true,d,()=>{root.remove();root=null;start()});btn('Salir',false,d,()=>location.reload())}});
 return{start,drive,late,between,sample,get running(){return!!run}}}
