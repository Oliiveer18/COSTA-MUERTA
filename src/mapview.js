// carta de la isla a pantalla completa: se mueve, se acerca y se marca rumbo (mando, tactil y teclado)
import {G,RN,region,land} from './geo.js';
import {stencil} from './stencil.js';
import {HALF} from './chart.js';
import {TIERS} from './chests.js';
const BR='#111b21',PA='#e9dfc6',TI='#1e2a2e',OX='#e8663a',LA='#e6b23c',MA='#7fc0b8';
const FONT='"Avenir Next Condensed","Roboto Condensed","Arial Narrow",sans-serif';
export function createMapView(A,{chart,markers,close}){
 const root=document.createElement('div');root.id='mapv';
 const cv=document.createElement('canvas'),side=document.createElement('div');side.className='side';root.append(cv,side);
 side.innerHTML=`<div class="h"></div><div class="d"></div><div class="info"></div><div class="leg"><b style="color:${LA}">◆</b> objetivo <b style="color:#ff5a6e">●</b> nidos <b style="color:#69e8ff">◆</b> gente <b style="color:${OX}">⚑</b> tu marca <br>Cofres: ${TIERS.map(t=>`<b style="color:${t.c}">■</b> ${t.n}`).join(' ')}</div><div class="btns"></div><div class="keys">Stick: mover · R2/L2: zoom<br>✕ marcar · □ quitar · △ centrar · ○ cerrar</div>`;
 const q=s=>side.querySelector(s),g=cv.getContext('2d');
 let W=300,Hh=300,dpr=1,cx=0,cz=0,zoom=1,dirty=true,info='';
 const me=()=>A.W.on?[A.W.x,A.W.z]:[A.st.x,A.st.z];
 const scale=()=>Math.min(W,Hh)/(2*HALF)*zoom;
 const P=(x,z)=>[W/2+(x-cx)*scale(),Hh/2+(z-cz)*scale()];
 const world=(sx,sy)=>[cx+(sx-W/2)/scale(),cz+(sy-Hh/2)/scale()];
 function clampView(){zoom=Math.max(.95,Math.min(6,zoom));const k=HALF*(1-.6/zoom);cx=Math.max(G.cx-k,Math.min(G.cx+k,cx));cz=Math.max(G.cz-k,Math.min(G.cz+k,cz))}
 function centerMe(){[cx,cz]=me();zoom=Math.max(zoom,2.2);clampView();dirty=true}
 function setMark(x,z){if(land(x,z)<-6){A.ui.toast('Ahí solo hay mar');return}A.game.S.mark=[Math.round(x),Math.round(z),G.idx];A.click();dirty=true}
 function clearMark(){if(A.game.S.mark){A.game.S.mark=null;A.click();dirty=true}}
 function button(t,fn,main){const b=document.createElement('button');b.type='button';b.textContent=t;if(main)b.className='main';b.onclick=()=>{fn();draw()};q('.btns').appendChild(b)}
 button('Marcar centro',()=>setMark(cx,cz),true);button('Quitar',clearMark);button('Centrar en mí',centerMe);button('+',()=>{zoom*=1.5;clampView();dirty=true});button('−',()=>{zoom/=1.5;clampView();dirty=true});button('Cerrar',()=>close());
 // tamaños explicitos en pixeles: nada depende de como reparta el espacio el navegador
 function layout(){const iw=innerWidth,ih=innerHeight,land_=iw>ih,cs=getComputedStyle(root),pl=parseFloat(cs.paddingLeft)||0,pr=parseFloat(cs.paddingRight)||0,pt=parseFloat(cs.paddingTop)||0,pb=parseFloat(cs.paddingBottom)||0,aw=iw-pl-pr,ah=ih-pt-pb;
  const sw=land_?Math.max(200,Math.min(300,aw*.32)):aw,sh=land_?ah:Math.min(300,ah*.42);W=Math.max(120,Math.floor(land_?aw-sw-8:aw));Hh=Math.max(120,Math.floor(land_?ah:ah-sh-8));
  root.style.flexDirection=land_?'row':'column';side.style.width=sw+'px';side.style.height=sh+'px';dpr=Math.min(2,devicePixelRatio||1);cv.width=W*dpr;cv.height=Hh*dpr;cv.style.width=W+'px';cv.style.height=Hh+'px';dirty=true;draw()}
 function plate(x,y,t,bg,fg,size){g.font=`700 ${size}px ${FONT}`;const w=g.measureText(t).width+12,h=size+7;g.fillStyle=bg;g.beginPath();g.moveTo(x-w/2,y-h/2);g.lineTo(x+w/2-6,y-h/2);g.lineTo(x+w/2,y-h/2+6);g.lineTo(x+w/2,y+h/2);g.lineTo(x-w/2+6,y+h/2);g.lineTo(x-w/2,y+h/2-6);g.closePath();g.fill();g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y+1)}
 function compass(x,y,r){g.save();g.translate(x,y);g.strokeStyle=TI;g.lineWidth=1.2;for(const k of[1,.84]){g.beginPath();g.arc(0,0,r*k,0,7);g.stroke()}for(let i=0;i<4;i++){g.beginPath();g.moveTo(0,-r*1.35);g.lineTo(r*.22,0);g.lineTo(0,0);g.fillStyle=i?TI:'#c4492b';g.fill();g.beginPath();g.moveTo(0,-r*1.35);g.lineTo(-r*.22,0);g.lineTo(0,0);g.stroke();g.rotate(1.5708)}
  g.fillStyle=TI;g.font=`700 12px ${FONT}`;g.textAlign='center';g.fillText('N',0,-r*1.62);g.restore()}
 function draw(){dirty=false;const gm=A.game,img=chart(),s=scale(),n=img.width;g.setTransform(dpr,0,0,dpr,0,0);g.fillStyle='#bec9be';g.fillRect(0,0,W,Hh);
  g.strokeStyle='#1e2a2e22';g.lineWidth=1;const step=120*s;for(let x=((W/2-(cx-G.cx)*s)%step+step)%step;x<W;x+=step){g.beginPath();g.moveTo(x,0);g.lineTo(x,Hh);g.stroke()}for(let y=((Hh/2-(cz-G.cz)*s)%step+step)%step;y<Hh;y+=step){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}
  const[ox,oy]=P(G.cx-HALF,G.cz-HALF);g.imageSmoothingEnabled=true;g.drawImage(img,0,0,n,n,ox,oy,2*HALF*s,2*HALF*s);
  markers(g,P,1.15);
  const small=Math.min(W,Hh)<420&&zoom<1.6;
  G.sites.forEach((st,i)=>{const[a,b]=P(st[0],st[1]-34),r=gm.rg(i),lk=gm.locked(i);plate(a,b,RN[i].toUpperCase(),r.done?'#2f6f68':TI,PA,small?12:15);if(!small)plate(a,b+20,r.done?'conquistada':lk?'cerrada':`nidos ${r.nests.filter(v=>v).length}/3${r.boss?' · jefe caído':''}`,'#e9dfc6dd',TI,12)});
  const m=gm.S.mark;if(m&&m[2]===G.idx){const[a,b]=P(m[0],m[1]),[px,py]=P(...me());g.setLineDash([7,6]);g.strokeStyle=OX;g.lineWidth=2.5;g.beginPath();g.moveTo(px,py);g.lineTo(a,b);g.stroke();g.setLineDash([]);g.strokeStyle=TI;g.lineWidth=3;g.beginPath();g.moveTo(a,b);g.lineTo(a,b-24);g.stroke();g.fillStyle=OX;g.beginPath();g.moveTo(a,b-24);g.lineTo(a+18,b-18);g.lineTo(a,b-11);g.closePath();g.fill();g.stroke()}
  // mira central
  g.strokeStyle=TI;g.lineWidth=4;const X=W/2,Y=Hh/2;const cross=()=>{g.beginPath();g.arc(X,Y,11,0,7);for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){g.moveTo(X+dx*11,Y+dy*11);g.lineTo(X+dx*22,Y+dy*22)}g.stroke()};cross();g.strokeStyle=PA;g.lineWidth=1.6;cross();
  compass(W-38,Hh-40,22);
  const bar=200*s;g.fillStyle=TI;g.fillRect(12,Hh-16,bar,4);g.fillRect(12,Hh-22,2,10);g.fillRect(12+bar-2,Hh-22,2,10);g.font=`700 11px ${FONT}`;g.textAlign='left';g.textBaseline='alphabetic';g.fillText('200 m',12,Hh-26);
  // ficha
  const S=gm.S,t=gm.target(),l=land(cx,cz),r=l<0?-1:region(cx,cz),[px,pz]=me(),d=Math.round(Math.hypot(cx-px,cz-pz));
  const h=stencil(G.name,13,PA),dt=`DÍA ${S.day} · ${gm.doneCount()}/7 REGIONES`,inf=`<div class="o">${t.text}</div><div class="c"><b>${r<0?'Mar abierto':RN[r]}</b> · ${d} m${r>=0?'<br>'+(gm.rg(r).done?'Zona conquistada':gm.locked(r)?'Se abre con las otras seis':'Zona infestada · nidos '+gm.rg(r).nests.filter(v=>v).length+'/3'):''}${r>=0?`<br>Cofres abiertos ${gm.chests.count(r).join('/')}`:''}</div>`;
  if(info!==h+dt+inf){info=h+dt+inf;q('.h').innerHTML=h;q('.d').textContent=dt;q('.info').innerHTML=inf}}
 // tactil y raton
 const ptr=new Map();let moved=0,pinch=0;
 cv.addEventListener('pointerdown',e=>{e.stopPropagation();cv.setPointerCapture?.(e.pointerId);ptr.set(e.pointerId,[e.offsetX,e.offsetY]);moved=ptr.size>1?99:0;pinch=0});
 cv.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p)return;const dx=e.offsetX-p[0],dy=e.offsetY-p[1];p[0]=e.offsetX;p[1]=e.offsetY;if(ptr.size>1){const[a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)zoom*=d/pinch;pinch=d}else{moved+=Math.hypot(dx,dy);cx-=dx/scale();cz-=dy/scale()}clampView();draw()});
 const up=e=>{const p=ptr.get(e.pointerId);if(!p)return;ptr.delete(e.pointerId);pinch=0;if(e.type==='pointerup'&&moved<8&&!ptr.size){setMark(...world(e.offsetX,e.offsetY));draw()}};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 cv.addEventListener('wheel',e=>{e.preventDefault();zoom*=e.deltaY<0?1.2:.83;clampView();draw()},{passive:false});
 return{el:root,layout,
  open(){zoom=.95;cx=G.cx;cz=G.cz;info=''},
  pad(p,hit){const dz=v=>Math.abs(v)<.18?0:v,b=i=>p.buttons[i]?.value||0;let mx=dz(p.axes[0]||0)+dz(p.axes[2]||0)+b(15)-b(14),my=dz(p.axes[1]||0)+dz(p.axes[3]||0)+b(13)-b(12);const zm=b(7)-b(6);
   if(mx||my){cx+=mx*7/scale();cz+=my*7/scale();dirty=true}if(Math.abs(zm)>.05){zoom*=1+zm*.035;dirty=true}
   if(hit('ok'))setMark(cx,cz);if(hit('sq'))clearMark();if(hit('tri'))centerMe();if(dirty){clampView();draw()}},
  key(k){const s=40/scale();if(k==='ArrowLeft')cx-=s;else if(k==='ArrowRight')cx+=s;else if(k==='ArrowUp')cz-=s;else if(k==='ArrowDown')cz+=s;else if(k==='+')zoom*=1.3;else if(k==='-')zoom/=1.3;else if(k==='Enter'||k===' ')setMark(cx,cz);else if(k==='Delete'||k==='Backspace')clearMark();else return;clampView();draw()},
  redraw:draw}}
