// Safari limita a 30 FPS las paginas incrustadas de otro origen hasta que reciben un toque; el mando no cuenta.
// En ese caso se pide un toque corto. En cualquier otro sitio no aparece nada.
export function createToque(){
 const ios=/iP(hone|ad|od)/.test(navigator.userAgent)||(/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
 let dentro=true;try{dentro=window.self!==window.top}catch(e){}
 const st={hecho:!(ios&&dentro)};if(st.hecho)return st;
 const b=document.createElement('div');b.id='toque';b.textContent='👆 Toca aquí una vez para jugar a 60 FPS';
 b.style.cssText='position:fixed;z-index:80;right:calc(env(safe-area-inset-right) + 12px);bottom:calc(env(safe-area-inset-bottom) + 22px);max-width:46vw;padding:12px 16px;font:700 14px system-ui,sans-serif;color:#121a1f;background:#e8b33c;border-radius:10px;box-shadow:0 3px 14px #0008;touch-action:manipulation;cursor:pointer';
 // el toque sobre el aviso no debe llegar al juego
 for(const n of['pointerdown','touchstart','mousedown'])b.addEventListener(n,e=>e.stopPropagation(),{passive:true});
 document.body.appendChild(b);
 // vale un toque corto en cualquier sitio; arrastrar el dedo no desbloquea
 let x=0,y=0;const abajo=e=>{const t=e.changedTouches[0];x=t.clientX;y=t.clientY};
 const arriba=e=>{const t=e.changedTouches[0];if(Math.hypot(t.clientX-x,t.clientY-y)>10)return;st.hecho=true;removeEventListener('touchstart',abajo,true);removeEventListener('touchend',arriba,true);setTimeout(()=>b.remove(),60)};
 addEventListener('touchstart',abajo,{capture:true,passive:true});addEventListener('touchend',arriba,{capture:true,passive:true});
 return st}
