// interfaz: marcador, minimapa, mapa, menus (mando, tactil y teclado), avisos y botones
import {G,RN} from './geo.js';
import {stencil} from './stencil.js';
import {createChart,HALF} from './chart.js';
import {createMapView} from './mapview.js';
import {createRefugeView} from './refview.js';
import {CHAPTER} from './story.js';
import {BRANCHES,ACC,need,wneed,noAcc} from './progress.js';
import {TIERS} from './chests.js';
import {ORDER} from './weapons.js';
import {WEAPONS,RES,BUILD,UPG} from './game.js';
import {ROLES,ROLE_TXT} from './humans.js';
import {BOSSES} from './foes.js';

// identidad: bitacora de naufrago (brea, carta, baliza, laton, marea)
const BR='#111b21',CS='#1b2a31',PA='#e9dfc6',TI='#1e2a2e',OX='#e8663a',LA='#e6b23c',MA='#7fc0b8';
const CUT=n=>`clip-path:polygon(0 0,calc(100% - ${n}px) 0,100% ${n}px,100% 100%,${n}px 100%,0 calc(100% - ${n}px))`;
const SL='max(10px,env(safe-area-inset-left))',SR='max(10px,env(safe-area-inset-right))',ST='max(8px,env(safe-area-inset-top))',SB='max(10px,env(safe-area-inset-bottom))';
const CSS=`.u{position:fixed;font-family:"Avenir Next Condensed","Roboto Condensed","Arial Narrow",system-ui,sans-serif;color:${PA};pointer-events:none;z-index:5;font-weight:600}
.pill{background:${BR}e6;${CUT(9)}}
.mono{font-family:ui-monospace,Menlo,monospace;letter-spacing:.5px}
#hud{left:${SL};top:${ST};padding:8px 12px 7px;transition:opacity .6s}
.bar{display:flex;align-items:center;gap:8px;margin:2px 0;font-size:11px;letter-spacing:.8px;text-transform:uppercase}.bar span{width:68px;flex:none}
.bar i{display:block;width:92px;height:8px;background:#33454c;-webkit-mask:repeating-linear-gradient(90deg,#000 0 8px,transparent 8px 9.4px);mask:repeating-linear-gradient(90deg,#000 0 8px,transparent 8px 9.4px)}.bar b{display:block;height:100%}
.bar.low span{color:${OX}}
#gun{left:${SL};bottom:${SB};max-width:250px;padding:7px 14px 8px;transition:opacity .6s;line-height:1.15}
#gun .n{font-size:27px;font-weight:700;font-variant-numeric:tabular-nums}#gun .n em{font-style:normal;font-size:16px;color:${MA}}#gun small{display:block;font-size:12px;letter-spacing:.6px;text-transform:uppercase}
#mm{position:fixed;right:${SR};top:${ST};width:96px;height:96px;border-radius:50%;border:4px solid ${BR};box-shadow:0 0 0 1.5px ${PA},0 3px 12px #0009;z-index:6;touch-action:none;box-sizing:content-box}
#mbtn{position:fixed;right:calc(${SR} + 114px);top:${ST};z-index:6;pointer-events:auto;width:40px;height:36px;font-size:18px}
#obj{left:50%;transform:translateX(-50%);top:${ST};max-width:min(calc(100vw - 440px - env(safe-area-inset-left) - env(safe-area-inset-right)),460px);width:max-content;padding:6px 16px;font-size:14px;text-align:center;line-height:1.25;background:${PA};color:${TI};${CUT(9)};transition:opacity .6s}
#obj.urg{background:${OX};color:${BR};font-weight:700}
@media(orientation:portrait){#obj{max-width:88vw;top:112px}}
#boss{left:50%;transform:translateX(-50%);top:calc(${ST} + 46px);width:min(52vw,400px);text-align:center;font-size:14px;letter-spacing:1px;text-transform:uppercase;text-shadow:0 1px 4px #000;display:none}
#boss i{display:block;height:10px;margin-top:3px;background:${BR};border:2px solid ${BR};overflow:hidden}#boss b{display:block;height:100%;background:${OX}}
#toasts{left:50%;transform:translateX(-50%);bottom:calc(${SB} + 118px);display:flex;flex-direction:column;align-items:center;gap:4px;width:min(56vw,460px)}
#toasts div{padding:5px 14px;font-size:13px;text-align:center;transition:opacity .4s}
#banner{left:0;right:0;top:22%;display:flex;flex-direction:column;align-items:center;opacity:0;transition:opacity .5s;text-align:center;filter:drop-shadow(0 2px 6px #000c)}
#banner h1{margin:0;max-width:90vw;padding:9px 20px 8px;background:${BR}d9;${CUT(12)}}#banner p{margin:4px 14px 0;padding:3px 12px;background:${BR}d9;font-size:15px;letter-spacing:.6px}
#arrow{left:0;top:0;will-change:transform;width:0;height:0;border-top:7px solid transparent;border-bottom:7px solid transparent;border-left:13px solid ${LA};filter:drop-shadow(0 1px 3px #000);margin:-7px 0 0 -6px;display:none}
#acts{position:fixed;right:${SR};bottom:${SB};display:grid;grid-template-columns:repeat(3,auto);gap:7px;justify-items:end;z-index:6}
#acts button,#mbtn,#nopad button,#rot button{font-family:inherit;font-weight:700;color:${PA};background:${BR}e0;border:1.5px solid ${PA}aa;border-radius:20px;touch-action:none;pointer-events:auto}
#acts button{font-size:12px;padding:9px 9px;min-width:70px;text-transform:uppercase;font-family:"Avenir Next Condensed","Roboto Condensed","Arial Narrow",system-ui,sans-serif}
#use{position:fixed;left:50%;transform:translateX(-50%);bottom:${SB};z-index:7;border:0;font-size:15px;font-weight:700;padding:9px 20px;max-width:min(52vw,400px);line-height:1.2;background:${PA};color:${TI};${CUT(9)};pointer-events:auto;touch-action:none;transition:opacity .5s;font-family:"Avenir Next Condensed","Roboto Condensed","Arial Narrow",system-ui,sans-serif}
#nopad{left:50%;transform:translate(-50%,-50%);top:72%;padding:10px 16px;display:none;flex-direction:column;align-items:center;gap:8px;font-size:14px;text-align:center;z-index:8;pointer-events:auto}
#nopad div{display:flex;gap:8px}#nopad button{padding:7px 14px;font-size:13px}
#menu{position:fixed;inset:0;z-index:30;display:none;align-items:center;justify-content:center;background:#0a1216a8;backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);font-family:"Avenir Next Condensed","Roboto Condensed","Arial Narrow",system-ui,sans-serif;font-weight:600;color:${PA};touch-action:pan-y;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);box-sizing:border-box}
#menu .box{width:min(94%,560px);max-height:94%;display:flex;flex-direction:column;background:${BR}f7;${CUT(18)}}
#menu .side{padding:16px 20px 8px;min-height:0;display:flex;flex-direction:column}
#menu .rule{display:flex;gap:4px;margin:7px 0 9px;flex:none}#menu .rule i{height:5px;width:46px;background:${OX}}#menu .rule i+i{width:18px;background:${LA}}#menu .rule i+i+i{width:8px;background:${MA}}
#menu .body{padding:4px 16px 14px;overflow-y:auto;touch-action:pan-y;-webkit-overflow-scrolling:touch;min-height:0}
#menu .txt{font-size:14px;line-height:1.4;font-weight:500;margin:0 0 8px}#menu .txt b{color:${LA};font-weight:700}
#menu .it{display:block;width:100%;box-sizing:border-box;text-align:left;margin:5px 0;padding:9px 16px;border:0;background:${CS};color:${PA};font-family:inherit;font-size:17px;font-weight:700;letter-spacing:.4px;cursor:pointer;${CUT(10)}}
#menu .it small{display:block;font-weight:500;font-size:13px;letter-spacing:0;margin-top:1px;opacity:.85}#menu .it.f{background:${OX};color:${BR}}#menu .it.off{opacity:.42}
#menu.talk{align-items:flex-end;background:linear-gradient(#0a121600 40%,#0a1216b0);backdrop-filter:none;-webkit-backdrop-filter:none}
#menu.talk .box{display:flex;flex-direction:column;width:min(94%,640px);height:auto;max-height:70%;margin-bottom:10px}
#menu.talk .side{padding:12px 20px 0;flex:none;overflow:visible}#menu.talk .side h2{margin:0 0 4px!important}#menu.talk .rule{display:none}#menu.talk .txt{font-size:17px;line-height:1.35;margin:4px 0}#menu.talk .body{padding:2px 16px 10px;align-self:flex-end;min-width:190px}#menu.talk .it{text-align:center;margin:0}
#radio{left:50%;transform:translateX(-50%);bottom:calc(${SB} + 46px);width:max-content;max-width:min(58vw,500px);display:none;flex-direction:column;gap:1px;padding:7px 16px 8px;z-index:6;border-bottom:3px solid ${OX}}
#radio b{font-size:11px;letter-spacing:1px;text-transform:uppercase;color:${MA}}#radio span{font-size:15px;line-height:1.3}
@media(orientation:landscape) and (max-height:520px){#radio{left:auto;transform:none;right:calc(env(safe-area-inset-right) + 12px);bottom:calc(${SB} + 62px);max-width:min(44vw,380px)}#radio span{font-size:14px}#banner h1{max-width:calc(100vw - 300px)}#banner h1 svg,#banner h1 span{max-width:100%;height:auto}}
@media(orientation:portrait){#radio{max-width:90vw;bottom:200px}}
.xbar{display:block;height:7px;background:#ffffff22;margin:4px 0;overflow:hidden}.xbar i{display:block;height:100%}
#xp{left:${SL};top:calc(env(safe-area-inset-top) + 52px);display:none;gap:8px;align-items:center;padding:5px 12px;font-size:12px}#xp .xbar{width:90px;margin:0}#xp em{font-style:normal;color:${LA};font-weight:700}
#prg{left:50%;transform:translateX(-50%);top:20%;display:none;min-width:220px;padding:8px 16px 6px;text-align:center;font-size:14px;z-index:6}
#menu.full{padding:0;background:${BR};backdrop-filter:none;-webkit-backdrop-filter:none}
#mapv{position:absolute;inset:0;display:flex;gap:8px;box-sizing:border-box;padding:max(6px,env(safe-area-inset-top)) max(6px,env(safe-area-inset-right)) max(6px,env(safe-area-inset-bottom)) max(6px,env(safe-area-inset-left));background:${BR}}
#mapv canvas{display:block;flex:none;touch-action:none}
#mapv .side{display:flex;flex-direction:column;gap:6px;overflow-y:auto;touch-action:pan-y;flex:none;font-size:14px;line-height:1.3;box-sizing:border-box;padding:4px 2px}
#mapv .d{font-family:ui-monospace,Menlo,monospace;font-size:11px;color:${MA}}#mapv .o{font-weight:700;color:${LA};margin-bottom:5px}#mapv .c{background:${CS};padding:6px 10px;${CUT(8)}}
#mapv .leg{font-size:12px}#mapv .btns{display:flex;flex-wrap:wrap;gap:5px}#mapv button{flex:1 1 auto;border:0;background:${CS};color:${PA};font-family:inherit;font-weight:700;font-size:13px;padding:8px 10px;${CUT(7)}}#mapv button.main{flex:1 1 100%;background:${OX};color:${BR}}
#mapv .keys{font-size:11px;opacity:.75;margin-top:auto}
@media(max-height:380px){#mapv .side{gap:4px;font-size:13px}#mapv button{padding:5px 8px;font-size:12px}#mapv .leg{display:none}#mapv .keys{font-size:10px}}
#menu textarea{width:100%;box-sizing:border-box;height:90px;background:#0008;color:${PA};border:1px solid ${PA}55;font:11px ui-monospace,monospace;user-select:text;-webkit-user-select:text}
#menu.title{background:linear-gradient(90deg,#0a121600,#0a121655);backdrop-filter:none;-webkit-backdrop-filter:none;justify-content:flex-start;padding:0}
#menu.title .box{width:min(100%,520px);height:100%;max-height:none;background:${BR}f2;clip-path:polygon(0 0,100% 0,89% 100%,0 100%);justify-content:center;padding-left:env(safe-area-inset-left)}
#menu.title .body{padding-right:64px}#menu.title .side{padding-right:64px}
@media(orientation:landscape){
 #menu .box{width:min(94%,860px);height:min(94%,520px);display:grid;grid-template-columns:minmax(0,38%) minmax(0,1fr)}
 #menu .side{padding:20px 10px 16px 22px;overflow-y:auto}
 #menu .body{padding:14px 16px}
 #menu .box.map{width:max-content;max-width:96%;height:94%;grid-template-columns:auto minmax(230px,300px)}
 #menu .box.map .side{grid-column:1;grid-row:1;padding:8px;overflow:hidden;justify-content:center;height:100%;box-sizing:border-box}
 #menu .box.map canvas.map{height:100%;width:auto;aspect-ratio:1;max-height:calc(94vh - 16px)}
 #menu.title .box{width:min(52%,470px);height:100%;display:flex}
 #menu.title .side{flex:none;overflow:visible;padding:14px 56px 0 26px}#menu.title .body{padding:0 56px 12px 22px;flex:0 1 auto;min-height:0}
}
@media(orientation:landscape) and (max-height:430px){#menu .it{padding:6px 14px;font-size:15px;margin:4px 0}#menu .it small{font-size:12px}#menu.title .it{padding:6px 14px}#menu.title .it small{display:inline;margin-left:8px}#banner{top:18%}}
#rot{inset:0;display:none;z-index:60;background:${BR};flex-direction:column;align-items:center;justify-content:center;gap:16px;text-align:center;padding:24px;pointer-events:auto}
#rot .ph{width:64px;height:112px;border:5px solid ${PA};border-radius:12px;animation:giro 2.6s ease-in-out infinite}#rot p{margin:0;font-size:16px;max-width:300px;line-height:1.35}#rot button{padding:10px 20px;font-size:14px}
@keyframes giro{0%,25%{transform:rotate(0)}65%,100%{transform:rotate(-90deg)}}
#fade{inset:0;background:${BR};opacity:0;transition:opacity .7s;display:flex;align-items:center;justify-content:center;font-size:24px;letter-spacing:2px;z-index:40;text-align:center}
#rain{inset:0;display:none;opacity:.35;overflow:hidden;z-index:3}
#rain i{position:absolute;left:0;will-change:transform}
#rain i:first-child{top:-330px;bottom:0;width:calc(100% + 40px);background:repeating-linear-gradient(97deg,transparent 0 29px,#cfe4ff55 29px 30px,transparent 30px 67px);background-size:100vw 330px;animation:rn2 .45s linear infinite}
#rain i:last-child{top:-240px;bottom:0;width:calc(100% + 42px);background:repeating-linear-gradient(100deg,transparent 0 17px,#cfe4ff77 17px 18px,transparent 18px 41px);background-size:100vw 240px;animation:rn1 .45s linear infinite}
@keyframes rn1{to{transform:translate(-42px,240px)}}@keyframes rn2{to{transform:translate(-40px,330px)}}`;

export function createUI(A){
 const st_=document.createElement('style');st_.textContent=CSS;document.head.appendChild(st_);
 const el=(tag,id,cls,par=document.body)=>{const e=document.createElement(tag);if(id)e.id=id;if(cls)e.className=cls;par.appendChild(e);return e};
 let opt={sound:true,vib:true,fps:false,touch:'no',hud:'min',cam:'cerca',v:2};try{const o=JSON.parse(localStorage.getItem('costa_muerta_op')||'{}');if(o.v!==2){delete o.touch;delete o.fps;delete o.v}Object.assign(opt,o)}catch(e){}
 const saveOpt=()=>{try{localStorage.setItem('costa_muerta_op',JSON.stringify(opt))}catch(e){}A.apply(opt)};
 const rain=el('div','rain','u'),hud=el('div','hud','u pill'),obj=el('div','obj','u pill'),boss=el('div','boss','u'),toasts=el('div','toasts','u'),banner=el('div','banner','u'),arrow=el('div','arrow','u'),fade=el('div','fade','u');rain.innerHTML='<i></i><i></i>';
 const mm=el('canvas','mm');mm.width=mm.height=224;const mg=mm.getContext('2d');const mbtn=el('button','mbtn');mbtn.textContent='☰';mbtn.setAttribute('aria-label','Pausa');
 boss.innerHTML='<span></span><i><b></b></i>';
 hud.innerHTML=['Salud:'+OX,'Hambre:'+LA,'Coche:'+MA,'Gasolina:'+PA].map((s,i)=>{const[n,c]=s.split(':');return`<div class="bar"><span>${n}</span><i><b id="b${i}" style="background:${c}"></b></i></div>`}).join('');
 const bars=[0,1,2,3].map(i=>hud.querySelector('#b'+i)),gun=el('div','gun','u pill');
 const acts=el('div','acts'),use=el('button','use');
 const stop=e=>{e.stopPropagation();e.preventDefault()};
 function tb(label,down,up){const b=el('button',null,null,acts);b.textContent=label;b.addEventListener('pointerdown',e=>{stop(e);b.setPointerCapture?.(e.pointerId);A.manual();down(b)});for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,e=>{e.stopPropagation();up&&up(b)});return b}
 const bt={weapon:tb('Arma',()=>A.act.weapon(1)),med:tb('Botiquín',()=>A.act.med()),orders:tb('Órdenes',()=>A.act.orders()),nade:tb('Granada',()=>A.act.nade('frag',true),()=>A.act.nade('frag',false)),smoke:tb('Humo',()=>A.act.nade('smoke',true),()=>A.act.nade('smoke',false)),melee:tb('Golpe',()=>A.act.melee()),reload:tb('Recargar',()=>A.act.reload(true),()=>A.act.reload(false)),crouch:tb('Agachar',()=>A.act.crouch()),aim:tb('Apuntar',()=>A.act.aim()),map:tb('Mapa',()=>openMap()),fire:tb('DISPARAR',()=>A.act.fire(true),()=>A.act.fire(false))};
 bt.fire.style.cssText='background:'+OX+';color:'+BR+';padding:14px 12px';
 use.addEventListener('pointerdown',e=>{stop(e);A.manual();A.act.use()});
 mbtn.addEventListener('pointerdown',e=>{stop(e);openPause()});mm.addEventListener('pointerdown',e=>{stop(e);openMap()});
 // ---------- avisos ----------
 const lastT=new Map();
 function toast(m){const now=performance.now();if(now-(lastT.get(m)||-9e9)<1500)return;lastT.set(m,now);const d=el('div',null,'pill',toasts);d.textContent=m;while(toasts.children.length>3)toasts.firstChild.remove();setTimeout(()=>d.style.opacity=0,3600);setTimeout(()=>d.remove(),4100)}
 let banT;function showBanner(t,s='',ms=4200){banner.innerHTML='<h1></h1><p></p>';banner.firstChild.innerHTML=stencil(t,innerHeight<500?26:36,PA);banner.lastChild.textContent=s;banner.style.opacity=1;clearTimeout(banT);banT=setTimeout(()=>banner.style.opacity=0,ms)}
 // ---------- radio y conversaciones ----------
 const radioEl=el('div','radio','u pill'),radioQ=[];let radioT=0;
 const radioClear=()=>{radioQ.length=0;radioT=0};
 function radio(who,lines){for(const l of lines)radioQ.push([who,l]);while(radioQ.length>5)radioQ.shift()}
 function radioTick(dt,show){if(radioT>0&&show)radioT-=dt;if(radioT<=0){const n=radioQ.shift();if(n){radioEl.innerHTML='<b></b><span></span>';radioEl.firstChild.textContent=n[0];radioEl.lastChild.textContent=n[1];radioT=2.4+n[1].length*.055;A.click()}}const v=show&&radioT>0&&!(document.getElementById('nopad')?.offsetParent)?'flex':'none';if(radioEl.style.display!==v)radioEl.style.display=v}
 function talk(who,lines,done){let i=0;open(()=>({h:who,talk:true,noBack:true,locked:true,text:lines[i],items:[{t:i<lines.length-1?'Continuar':'Entendido',run(){if(++i>=lines.length){stack.pop();render();done?.()}else render()}}]}))}
 // ---------- sistema de menus ----------
 const menu=el('div','menu'),stack=[];let focus=0,items=[];
 menu.addEventListener('pointerdown',e=>e.stopPropagation());
 const isOpen=()=>stack.length>0;
 function render(keep){const f=stack[stack.length-1];if(!f){menu.style.display='none';A.game.setPaused(false);return}
  const d=f();A.game.setPaused(A.game.started&&!d.live);
  if(rv&&d.view!==rv&&!stack.some(g=>g.rv))rv.closed();if(d.view){menu.className=d.view.see?'full see':'full';menu.style.display='block';menu.innerHTML='';menu.appendChild(d.view.el);items=[];d.view.layout();return}menu.className=d.title?'title':d.talk?'talk':'';menu.style.display='flex';const old=menu.querySelector('.body'),sc=keep&&old?old.scrollTop:0;
  menu.innerHTML='';const box=el('div',null,d.map?'box map':'box',menu),side=el('div',null,'side',box),body=el('div',null,'body',box);
  const head=d.map?body:side;if(!d.map){el('h2',null,null,head).innerHTML=d.title?stencil('Costa',innerHeight<430?38:50,PA)+'<br>'+stencil('Muerta',innerHeight<430?38:50,PA):stencil(d.h,d.h.length>16?17:22,PA);head.firstChild.style.margin='0';el('div',null,'rule',head).innerHTML='<i></i><i></i><i></i>'}
  else{el('h2',null,null,head).innerHTML=stencil(d.h,15,PA);head.firstChild.style.margin='0 0 6px'}
  if(d.text)el('div',null,'txt',d.map||d.text.length>230?body:side).innerHTML=d.text;if(d.node)(d.map?side:body).appendChild(d.node);
  items=[...(d.items||[])];if(!d.noBack&&!items.some(i=>i.back))items.push({t:stack.length>1?'Volver':'Cerrar',back:true,run:back});
  items.forEach((it,i)=>{const b=el('button',null,'it'+(it.off?' off':''),body);b.textContent=it.t;if(it.s){const s=el('small',null,null,b);s.textContent=it.s}it.el=b;b.onclick=()=>{focus=i;run(it)}});
  if(!keep)focus=0;focus=Math.min(focus,items.length-1);mark(false);body.scrollTop=sc}
 function mark(scroll=true){items.forEach((it,i)=>it.el.classList.toggle('f',i===focus));if(scroll)items[focus]?.el.scrollIntoView({block:'nearest'})}
 function run(it){if(it.off)return;A.click();const depth=stack.length,top=stack[depth-1];it.run?.();if(stack.length===depth&&stack[depth-1]===top&&!it.back)render(true)}
 const open=(f,replace)=>{if(replace)stack.length=0;stack.push(f);render()};
 function back(){const f=stack[stack.length-1];if(f&&f().locked)return;stack.pop();render()}
 const close=()=>{stack.length=0;render()};
 const refreshTitle=()=>{if(stack.length===1&&stack[0]().title)render(true)};
 const cost=c=>Object.entries(c).map(([r,n])=>n+' '+RES[r].toLowerCase()+' ('+A.game.S.res[r]+')').join(', ');
 const confirm=(h,text,yes,fn)=>open(()=>({h,text,items:[{t:yes,run:fn},{t:'Cancelar',back:true,run:back}]}));
 // ---------- titulo ----------
 function title(){open(()=>({h:'Costa Muerta',title:true,noBack:true,locked:true,live:true,text:'La isla del Naufragio. Tu partida se guarda sola'+(A.cloud?.status==='nube'?', también en la nube.':' en este navegador.'),items:[
   ...(A.game.hasSave?[{t:'▶ Continuar partida',s:`${G.name} · día ${A.game.S.day} · ${A.game.doneCount()}/7 regiones`,run(){close();A.game.start(true)}}]:[]),
   {t:A.game.hasSave?'Partida nueva':'▶ Jugar',run(){const go=()=>{A.game.wipe();close();A.game.start(false)};if(A.game.hasSave)confirm('¿Borrar la partida?','La partida guardada se perderá. Si quieres conservarla, copia antes su código.','Sí, empezar de cero',go);else go()}},
   {t:'⏱ Prueba rápida en iPhone',s:'40 s',run(){A.bench()}},
   {t:'Cómo se juega',run(){help()}},{t:'Ajustes',run(){settings()}},{t:'Cargar partida con código',run(){code()}}]}),true)}
 const HELP=`<b>Objetivo.</b> En cada región destruye 3 nidos, acaba con el jefe, levanta un puesto en la bandera y aguanta las oleadas. Con las 6 regiones exteriores se abre el volcán.<br><br>
<b>Mando PS5.</b> Camioneta: R2 acelerar, L2 frenar, □ derrapar, R1 disparar, L1 apuntar, R3 recargar, △ bajar.<br>A pie: stick izquierdo andar, L3 mientras te mueves correr, derecho apuntar, R2 disparar, L2 apuntar (láser solo con el accesorio), mantén □ para reanimar, □ recargar, ○ agacharse, ✕ golpe, R1 granada, L1 humo (mantén y suelta), △ usar o subir; si no hay nada que usar, cambia de arma.<br>Cruceta: ↑ botiquín, ↓ órdenes, ← → cambiar arma. Options pausa. Panel táctil o Create: mapa.<br><br>
<b>Táctil.</b> Arrastra para moverte o conducir (a pie, arrastra más lejos para correr); el resto son botones.<br><b>Teclado.</b> Flechas, Mayús correr, E usar, F disparar, V apuntar, R recargar, C agachar, G granada, B humo, Q golpe, H botiquín, 1-0 arma, T órdenes, M mapa, Esc pausa.<br><br>
<b>Sigilo.</b> Agachado casi no te detectan; los disparos y el motor atraen. Un golpe por la espalda a un zombi distraído lo mata.<br><b>Gente.</b> Rescata supervivientes o deja malheridos a los saqueadores hasta que se rindan. Hasta 3 te acompañan; el resto trabaja en el refugio. Sin comida pierden lealtad.<br><b>Camioneta.</b> Gasta gasolina y se avería. Reposta y repara a pie junto a ella.<br><br><b>Refugio.</b> △ junto al fuego o en la puerta del Puesto de Mando. Sube su nivel para abrir muros, trampas y máquinas; cada lado de la muralla se mejora y repara por separado. Desde «Ver el refugio» lo gestionas en diagonal o en plano. Cuando Vega avise de una horda, repara ese lado, rearma y vuelve a defenderlo; si no estás, aguanta con lo que dejaste montado.`;
 const help=()=>open(()=>({h:'Cómo se juega',text:HELP}));
 const intro=()=>open(()=>({h:'Prólogo · Naufragio',noBack:true,locked:true,text:'La tormenta partió tu barco contra la isla. Despiertas en la orilla, con una pistola, pocas balas y una radio que chisporrotea.<br><br>El prólogo te enseña a sobrevivir paso a paso.',items:[{t:'Despertar',run(){close()}},{t:'Saltar prólogo',s:'Empiezas con equipo en la playa',run(){close();A.story.skip()}}]}),true);
 const introOld=()=>open(()=>({h:'La Isla del Naufragio',text:'Has llegado a la playa con tu camioneta. La isla está infestada.<br><br><b>Primer paso:</b> baja de la camioneta (△), destruye los <b>3 nidos</b> de la playa (marcados en el minimapa), vence al jefe y levanta el refugio en la bandera.<br><br>La flecha amarilla siempre señala tu objetivo.',items:[{t:'¡Vamos!',back:true,run:close},{t:'Ver controles',run:help}],noBack:true}),true);
 const offline=t=>open(()=>({h:'Mientras no estabas',text:'Tu gente ha seguido trabajando:<br><br><b>'+t+'</b><br><br>Estabas a salvo: no has perdido nada.',items:[{t:'Seguir',back:true,run:close}],noBack:true}),true);
 const victory=()=>open(()=>({h:'¡Isla conquistada!',text:`La colmena del volcán ha caído y las 7 regiones son tuyas.<br><br>Días: <b>${A.game.S.day}</b> · Zombis eliminados: <b>${A.game.S.kills}</b> · Veces cogido: <b>${A.game.S.deaths}</b><br><br>Tu refugio sigue produciendo. Baja al puerto y usa la lancha para viajar a una isla nueva y más peligrosa.`,items:[{t:'Seguir jugando',back:true,run:close}],noBack:true}),true);
 // ---------- pausa ----------
 function openPause(){if(!A.game.started||isOpen())return;A.game.save(true);open(()=>{const S=A.game.S,t=A.game.target();return{h:'Pausa',text:`<b>${CHAPTER(S.ch)}</b><br>${G.name} · día ${S.day} · ${A.game.doneCount()}/7 regiones<br>${t.text}`,items:[{t:'Seguir jugando',back:true,run:close},{t:'Mapa',run:openMap},{t:'Personaje · nivel '+S.plv,s:S.sp?S.sp+(S.sp===1?' punto':' puntos')+' de habilidad sin gastar':S.plv>=30?'Nivel máximo':S.xp+' / '+need(S.plv)+' de experiencia',run:()=>person()},{t:'Armas',s:'Nivel y accesorios de cada una',run:()=>arms()},{t:'Mochila',s:'Armas, comida y materiales',run:bag},{t:'Equipo',s:S.roster.length+' personas',run:team},{t:'Ajustes',run:settings},{t:'Cómo se juega',run:help},{t:'Código de partida',s:'Para copiarla a otro dispositivo',run:code},(S.ch<10?{t:'Saltar prólogo',run(){confirm('¿Saltar el prólogo?','Empezarás con equipo y la camioneta en marcha.','Sí, saltar',()=>{close();A.story.skip()})}}:{t:'Volver al refugio',s:'Si te quedas atascado',run(){confirm('¿Volver al refugio?','Te llevaré con la camioneta al refugio de la playa.','Sí, volver',()=>{close();A.rescue()})}}),{t:'Salir al título',run(){A.game.save(true);setTimeout(()=>location.reload(),700)}}]}})}
 const settings=()=>open(()=>({h:'Ajustes',items:[...(A.game.started?[{t:'Arsenal de pruebas',s:'Las 10 armas, munición, granadas, humo y láser en fusil y pistola',run(){A.game.arsenal();close()}}]:[]),{t:'Sonido: '+(opt.sound?'sí':'no'),run(){opt.sound=!opt.sound;saveOpt()}},{t:'Vibración del mando: '+(opt.vib?'sí':'no'),run(){opt.vib=!opt.vib;saveOpt()}},{t:'Contador de FPS: '+(opt.fps?'sí':'no'),run(){opt.fps=!opt.fps;saveOpt()}},{t:'Cámara: '+({muy:'muy cerca',media:'media (la anterior)',antes:'lejana'}[opt.cam]||'cerca'),s:'Pulsa para cambiar la distancia',run(){opt.cam={cerca:'muy',muy:'media',media:'antes',antes:'cerca'}[opt.cam]||'muy';saveOpt()}},{t:'Límite de 60 FPS: '+(opt.cap!==false?'sí':'no'),s:'Solo afecta a pantallas de 120 Hz o más',run(){opt.cap=opt.cap===false;saveOpt()}},...(A.game.started?[{t:'Medir rendimiento (30 s)',s:'Juega y al acabar sale un informe para copiar',run(){close();A.measure()}}]:[]),{t:'Botones en pantalla: '+({auto:'automático',si:'siempre',no:'no (mando)'})[opt.touch],s:'Automático: se ocultan al usar el mando',run(){opt.touch=({no:'auto',auto:'si',si:'no'})[opt.touch];saveOpt()}},{t:'Marcador: '+(opt.hud==='full'?'completo':'mínimo'),s:'Mínimo: solo aparece lo que importa en cada momento',run(){opt.hud=opt.hud==='full'?'min':'full';saveOpt()}},{t:'Pantalla completa',run(){const d=document.documentElement;if(document.fullscreenElement)document.exitFullscreen();else(d.requestFullscreen||d.webkitRequestFullscreen)?.call(d)?.catch?.(()=>{})}}]}));
 function report(txt){const ta=document.createElement('textarea');ta.value=txt;ta.readOnly=true;ta.rows=11;open(()=>({h:'Informe de rendimiento',text:'Cópialo y pégamelo en el chat.',node:ta,items:[{t:'Copiar',run(){ta.select();try{navigator.clipboard.writeText(txt)}catch(e){document.execCommand('copy')}toast('Copiado')}},{t:'Cerrar',run:close}]}),true)}
 function code(){const ta=document.createElement('textarea');if(A.game.started)ta.value=A.game.exportCode();ta.placeholder='Pega aquí un código de partida';
  open(()=>({h:'Código de partida',text:'Copia este texto para guardar tu partida o llevarla a otro dispositivo. Para cargar una, pega su código y pulsa «Cargar».',node:ta,items:[{t:'Copiar',run(){ta.select();navigator.clipboard?.writeText(ta.value).catch(()=>{});try{document.execCommand('copy')}catch(e){}toast('Código copiado')}},{t:'Cargar',run(){const v=ta.value;stack.length=0;render();if(!A.game.importCode(v)){toast('Ese código no es válido');if(!A.game.started)title()}}}]}))}
 // ---------- personaje y armas ----------
 const bar=(v,max,c=OX)=>`<span class="xbar"><i style="width:${Math.min(100,v/max*100)}%;background:${c}"></i></span>`,pips=(n,m)=>'■'.repeat(n)+'□'.repeat(m-n);
 const person=()=>open(()=>{const S=A.game.S,P=A.prog;return{h:'Nivel '+S.plv,text:(S.plv>=30?'Nivel máximo.':bar(S.xp,need(S.plv))+`${S.xp} / ${need(S.plv)} de experiencia`)+`<br>Puntos de habilidad: <b>${S.sp}</b><br>Ganas experiencia explorando, abriendo cofres, rescatando gente y destruyendo nidos y jefes.`,items:Object.entries(BRANCHES).map(([k,b])=>({t:b.n,s:Object.keys(b.perks).reduce((n,p)=>n+P.perk(p),0)+' / 12 aprendidas',run:()=>branch(k)}))}});
 const branch=k=>open(()=>{const S=A.game.S,P=A.prog,b=BRANCHES[k];return{h:b.n,text:`Puntos de habilidad: <b>${S.sp}</b>`,items:Object.entries(b.perks).map(([p,[n,d]])=>({t:n+'  '+pips(P.perk(p),3),s:d+(P.perk(p)>=3?' · completa':''),off:S.sp<1||P.perk(p)>=3,run(){P.learn(p);A.play('F1_equip',.6)}}))}});
 const arms=()=>open(()=>{const S=A.game.S,P=A.prog;return{h:'Armas',text:'Cada arma sube de nivel al usarla. Con los niveles 2, 4, 6 y 8 se abre un hueco para un accesorio.<br>Sin montar: '+(Object.entries(ACC).filter(([k])=>S.acc[k]).map(([k,[n]])=>`<b>${n}</b> ×${S.acc[k]}`).join(' · ')||'ningún accesorio'),items:ORDER.filter(w=>S.weapons.includes(w)).map(w=>({t:(S.weapon===w?'● ':'')+WEAPONS[w].n+' · nivel '+P.W(w).l,s:'Accesorios '+P.used(w)+' / '+P.slots(w),run:()=>arm(w)}))}});
 const arm=w=>open(()=>{const S=A.game.S,P=A.prog,x=P.W(w),s=P.stats(w),b=WEAPONS[w];return{h:b.n,text:`Nivel <b>${x.l}</b>${x.l<10?bar(x.x,wneed(x.l),MA)+x.x+' / '+wneed(x.l):' · máximo'}<br>Daño <b>${Math.round(s.dmg/(b.dmg||1)*100)||100} %</b> · Retroceso <b>${Math.round(s.kick/b.kick*100)} %</b><br>Recarga <b>${s.rel.toFixed(1)} s</b> · Cargador <b>${s.mag}</b><br>Huecos usados <b>${P.used(w)} / ${P.slots(w)}</b>`,items:[
  {t:'Empuñar',off:S.weapon===w,run(){S.weapon=w;S.mags[w]??=s.mag;A.C.rel=null}},
  ...Object.entries(ACC).filter(([a])=>!noAcc(w,a)).map(([a,[n,d]])=>P.has(w,a)?{t:'● '+n,s:'Montado · pulsa para quitarlo',run(){P.uninstall(w,a)}}:{t:'○ '+n,s:d+(S.acc[a]<1?' · no tienes ninguno':P.used(w)>=P.slots(w)?' · sin hueco: sube el arma de nivel':' · tienes '+S.acc[a]),off:!P.canInstall(w,a),run(){P.install(w,a)}})]}});
 // ---------- experiencia y barra de apertura ----------
 const xpEl=el('div','xp','u pill'),prgEl=el('div','prg','u pill');let xpT=0,xpSum=0;
 function xpFlash(n){xpSum=xpT>0?xpSum+n:n;xpT=3.2}
 function progressBar(k,t){if(k===null){prgEl.style.display='none';return}prgEl.style.display='block';prgEl.innerHTML=`<b>${t}</b>`+bar(k,1)}
 function xpTick(dt,show){if(xpT>0)xpT-=dt;const S=A.game.S,v=show&&xpT>0;css(xpEl,'display',v?'flex':'none');if(v){const h=`<b>Nv ${S.plv}</b>${bar(S.plv>=30?1:S.xp,S.plv>=30?1:need(S.plv))}<em>+${xpSum} XP</em>`;if(xpEl._h!==h){xpEl.innerHTML=h;xpEl._h=h}}}
 // ---------- mochila ----------
 const bag=()=>open(()=>{const S=A.game.S,g=A.game;return{h:'Mochila',text:Object.entries(RES).map(([k,n])=>`${n}: <b>${S.res[k]}</b>`).join(' · ')+`<br>Salud <b>${Math.round(A.H.hp)}/${g.maxHp()}</b> · Hambre <b>${Math.round(S.hunger)} %</b>`,items:[
  {t:'Comer (2 de comida)',off:S.res.comida<2||S.hunger>96,run:g.eat},{t:'Usar botiquín',off:S.res.medicina<1||A.H.hp>=g.maxHp()-1,run:g.useMed},
  ...S.weapons.map(w=>({t:(S.weapon===w?'● ':'○ ')+WEAPONS[w].n+(S.laser[w]?' · láser':''),s:'Nivel '+A.prog.W(w).l+' · cargador '+S.mags[w]+'/'+A.prog.stats(w).mag+(WEAPONS[w].ammo?' · reserva '+S.res[WEAPONS[w].ammo]:' · munición sin límite'),run(){S.weapon=w;A.C.rel=null}}))]}});
 // ---------- equipo ----------
 const team=()=>open(()=>{const S=A.game.S,g=A.game;return{h:'Tu gente',text:S.roster.length?`Orden actual: <b>${g.ORD[g.order]}</b>. Presos: <b>${S.captives}</b>.`:'Aún no tienes a nadie. Rescata supervivientes o haz que un saqueador se rinda.'+(S.captives?` Presos: <b>${S.captives}</b>.`:''),items:[
  ...(S.roster.length?Object.entries(g.ORD).map(([k,n])=>({t:'Orden: '+n,off:g.order===k,run(){g.setOrder(k)}})):[]),
  ...S.roster.map(r=>({t:`${r.job==='equipo'?'★ ':''}${r.name} · ${ROLES[r.skill]} · nivel ${r.lvl}`,s:`${r.job==='equipo'?'Contigo':'En el refugio'} · lealtad ${Math.round(r.loyalty)} %`,run(){member(r)}}))]}});
 const member=r=>open(()=>{const S=A.game.S;if(!S.roster.includes(r))return{h:'Ya no está'};return{h:r.name,text:`<b>${ROLES[r.skill]}</b>: ${ROLE_TXT[r.skill]}.<br>Nivel ${r.lvl} · lealtad ${Math.round(r.loyalty)} %${r.ex?' · antes era saqueador':''}`,items:[
  {t:r.job==='equipo'?'Dejar en el refugio':'Llevar conmigo',run(){A.game.setJob(r,r.job==='equipo'?'refugio':'equipo')}},
  {t:'Regalar comida (5)',s:'Sube la lealtad',off:S.res.comida<5||r.loyalty>99,run(){S.res.comida-=5;r.loyalty=Math.min(100,r.loyalty+12)}},
  {t:'Despedir',run(){confirm('¿Despedir a '+r.name+'?','No volverá.','Sí, despedir',()=>{A.game.dismiss(r);stack.length=Math.max(0,stack.length-2);render()})}}]}});
 // ---------- gente en el mundo ----------
 const prisoner=h=>open(()=>({h:h.name,text:'Está malherido y ha tirado el arma. ¿Qué haces?',items:[
  {t:'Reclutar',s:'Se une a ti con lealtad baja: aliméntale o podría traicionarte',run(){close();if(h.u.h===h){h.skill=Object.keys(ROLES)[Math.random()*6|0];A.game.recruit(h,40)}}},
  {t:'Dejarle ir',s:'Mejora tu relación con los saqueadores y te deja algo',run(){close();A.game.S.rep.cuervos+=2;A.game.gain({monedas:12,balas:8});h.state='flee'}},
  {t:'Encerrar',s:'Trabaja en el refugio produciendo chatarra',off:!A.game.rg(0).done,run(){close();A.game.S.captives++;A.humans.remove(h);toast(h.name+' queda preso en el refugio')}}]}),true);
 const survivor=h=>open(()=>{const S=A.game.S;return{h:h.name,text:`«${h.sit==='camp'?'Siéntate un momento, queda fuego.':'Creí que no salía de esta.'} Sé trabajar de <b>${(ROLES[h.skill]||'lo que sea').toLowerCase()}</b>.» Si te lo llevas, ${ROLE_TXT[h.skill]}.`,items:[
  {t:'Llévate comida y ven (3 de comida)',off:S.res.comida<3,run(){close();S.res.comida-=3;S.rep.vecinos++;A.game.recruit(h,78)}},
  {t:'Ven conmigo, sin más',run(){close();S.rep.vecinos++;A.game.recruit(h,55)}},
  {t:'Darle vendas y que siga su camino (1 botiquín)',s:'Te recompensa con materiales',off:S.res.medicina<1,run(){close();S.res.medicina--;S.rep.vecinos+=2;A.game.gain({monedas:35,piezas:2,chatarra:12});h.sit='leave';A.humans.bark(h,'Gracias. No lo olvidaré.')}}]}},true);
 const GUNS=[['subfusil45',260,1]];
 const SHOP=[['humo',1,18],['balas',30,18],['cartuchos',10,22],['pesada',6,28],['granadas',1,25],['medicina',1,30],['comida',8,16],['gasolina',1,20],['piezas',1,34],['madera',20,18],['chatarra',20,22]];
 const shop=()=>open(()=>{const S=A.game.S,g=A.game,k=Math.max(.7,1-S.rep.vecinos*.02);return{h:'Comerciante',text:`Tienes <b>${S.res.monedas}</b> monedas.${k<1?' Tu fama entre los vecinos te da descuento.':''}`,items:[
  ...GUNS.filter(([k,,need])=>!S.weapons.includes(k)&&g.doneCount()>=need).map(([k,p])=>({t:`${WEAPONS[k].n} — ${p} monedas`,off:S.res.monedas<p,run(){S.res.monedas-=p;S.weapons.push(k);S.mags[k]=A.prog.stats(k).mag;const a=WEAPONS[k].ammo;if(a)S.res[a]+=k==='lanzagranadas'?4:a==='balas'?60:a==='pesada'?10:18}})),
  {t:'Accesorio láser — 90 monedas',s:'Móntalo en Pausa → Armas · tienes '+S.acc.laser,off:S.res.monedas<90,run(){S.res.monedas-=90;S.acc.laser++}},
  ...SHOP.map(([r,n,p])=>{const q=Math.ceil(p*k);return{t:`${RES[r]} × ${n} — ${q} monedas`,s:'Tienes '+S.res[r],off:S.res.monedas<q,run(){S.res.monedas-=q;S.res[r]+=n}}}),
  {t:'Vender 20 chatarra (+12 monedas)',off:S.res.chatarra<20,run(){S.res.chatarra-=20;S.res.monedas+=12}},{t:'Vender 20 madera (+9 monedas)',off:S.res.madera<20,run(){S.res.madera-=20;S.res.monedas+=9}}]}},true);
 // ---------- refugio: panel y vistas ----------
 let rv=null;
 function openRefuge(){if(isOpen())return;rv||(rv=createRefugeView(A,{close:()=>{close();rv.closed()},say:toast,member:r=>member(r),shop:()=>shop()}));rv.open();const f=()=>({view:rv});f.rv=true;open(f,true)}
 const travel=()=>open(()=>{const g=A.game,S=g.S,max=Math.max(S.island,...Object.keys(S.isles).map(Number));const list=[];for(let i=0;i<=max+1;i++){if(i===S.island)continue;if(i>max&&!(S.isles[max]?.regions[5].done))continue;list.push(i)}
  return{h:'Lancha',text:'Cada viaje gasta 1 bidón. Tu progreso en cada isla se conserva y las zonas conquistadas siguen produciendo.',items:list.map(i=>({t:(i>max?'Explorar una isla nueva':'Volver a la isla '+(i+1)),s:'Peligro '+(i+1)+(i?' · enemigos más duros':' · tu capital'),off:S.res.gasolina<1,run(){close();g.travel(i)}}))}},true);
 function sail(cb){fade.textContent='Navegando…';fade.style.opacity=1;A.game.setPaused(true);setTimeout(()=>{cb();A.game.setPaused(false);fade.textContent=G.name;setTimeout(()=>fade.style.opacity=0,500)},800)}
 // ---------- mapas ----------
 let chart=null,chartIdx=-1;
 function baseMap(){if(!chart||chartIdx!==G.idx){chartIdx=G.idx;chart=createChart()}return chart.canvas}
 const dot=(g,x,y,r,c,shape)=>{g.fillStyle=c;g.strokeStyle='#000b';g.lineWidth=Math.max(2,r*.35);g.beginPath();if(shape==='d'){g.moveTo(x,y-r*1.3);g.lineTo(x+r*1.1,y);g.lineTo(x,y+r*1.3);g.lineTo(x-r*1.1,y);g.closePath()}else if(shape==='s')g.rect(x-r,y-r,r*2,r*2);else g.arc(x,y,r,0,7);g.stroke();g.fill()};
 function markers(g,P,k,clampR,cx,cy){const gm=A.game,S=gm.S,expl=S.built.radio||A.humans.team().some(h=>h.skill==='explorador');
  const put=(x,z,r,c,s,clamp)=>{let[a,b]=P(x,z);if(clampR){const dx=a-cx,dy=b-cy,d=Math.hypot(dx,dy);if(d>clampR){if(!clamp)return;a=cx+dx/d*clampR;b=cy+dy/d*clampR}}dot(g,a,b,r*k,c,s)};
  const rf=A.props.refuge;put(rf.x,rf.z,5,'#fff3c4','s');if(gm.rg(5).done)put(A.props.dock.x,A.props.dock.z,5,'#7fd8ff','s');
  for(const n of A.foes.nests)if(n.on)put(n.x,n.z,5,'#ff3d57');
  for(const l of gm.loot)if(l.on&&(expl||l.drop>0||Math.hypot(l.x-A.st.x,l.z-A.st.z)<40))put(l.x,l.z,l.big?3.5:2,'#ffd96a','s');
  for(const c of gm.chests.visible())put(c.x,c.z,[2.2,2.8,3.8,4.6][c.t],TIERS[c.t].c,c.t>1?'d':'s');
  for(const h of A.humans.list)if(h.dead===null){if(h.role==='comp')put(h.x,h.z,3.5,'#8ef06a');else if(h.role==='survivor')put(h.x,h.z,4.5,'#69e8ff','d',true);else if(h.role==='trader')put(h.x,h.z,4,'#d79bff');else if(expl||h.state==='fight')put(h.x,h.z,3.5,'#ff9a2e')}
  for(const u of A.HORDE)if(A.isAlive(u)){if(u.isBoss)put(u.Z.x,u.Z.z,7,'#c4001d','d',true);else if(clampR)put(u.Z.x,u.Z.z,1.7,'#b3261e')}
  const t=gm.target();if(t.x!==undefined)put(t.x,t.z,6,t.urgent?'#ff5a2a':'#ffd23e','d',true);
  if(clampR&&S.mark&&S.mark[2]===G.idx)put(S.mark[0],S.mark[1],5.5,'#e8663a','s',true);
  put(A.st.x,A.st.z,4,'#ffffff','s',false);
  const W=A.W,px=W.on?W.x:A.st.x,pz=W.on?W.z:A.st.z,an=W.on?W.a:A.st.a,[a,b]=P(px,pz);g.save();g.translate(a,b);g.rotate(-an);g.fillStyle='#fff';g.strokeStyle='#000';g.lineWidth=2*k;g.beginPath();g.moveTo(9*k,0);g.lineTo(-6*k,6*k);g.lineTo(-3*k,0);g.lineTo(-6*k,-6*k);g.closePath();g.stroke();g.fill();g.restore()}
 function drawMini(){const W=A.W,px=W.on?W.x:A.st.x,pz=W.on?W.z:A.st.z,R=130,w=224,s=w/(2*R),img=baseMap(),q=img.width/(2*HALF);mg.save();mg.beginPath();mg.arc(112,112,112,0,7);mg.clip();mg.fillStyle='#bec9be';mg.fillRect(0,0,w,w);mg.imageSmoothingEnabled=true;
  mg.drawImage(img,(px-R-(G.cx-HALF))*q,(pz-R-(G.cz-HALF))*q,2*R*q,2*R*q,0,0,w,w);markers(mg,(x,z)=>[112+(x-px)*s,112+(z-pz)*s],1.5,100,112,112);mg.restore()}
 let mapV=null;
 function openMap(){if(!A.game.started||isOpen()&&stack.length>2||isOpen()&&stack[stack.length-1]().view)return;
  mapV||(mapV=createMapView(A,{chart:()=>{const c=baseMap();chart.work(1e9);return c},markers,close:()=>back()}));mapV.open();open(()=>({view:mapV}))}
 // ---------- orientacion ----------
 const rot=el('div','rot','u');let rotSkip=false;const coarse=matchMedia('(pointer:coarse)');
 rot.innerHTML=`<div class="ph"></div>${stencil('Gira el móvil',24,PA)}<p>Costa Muerta se juega en horizontal. Si no gira, desactiva el bloqueo de rotación.</p><button type="button">Seguir en vertical</button>`;
 const skipRot=()=>{rotSkip=true;checkRot()};rot.querySelector('button').onclick=skipRot;rot.addEventListener('pointerdown',e=>e.stopPropagation());
 let rotOn=false;function checkRot(){const portrait=innerHeight>innerWidth*1.05;if(!portrait)rotSkip=false;const on=portrait&&coarse.matches&&!rotSkip;if(on===rotOn)return;rotOn=on;rot.style.display=on?'flex':'none';if(on&&A.game.started&&!isOpen())openPause()}
 addEventListener('resize',()=>{checkRot();if(isOpen())render(true)});
 // ---------- aviso sin mando ----------
 const nopad=el('div','nopad','u pill');let hasPad=false,keyed=false;nopad.innerHTML='<span>Conecta el mando y pulsa cualquier botón</span><div><button type="button">Usar botones</button><button type="button">Pausa</button></div>';
 nopad.addEventListener('pointerdown',e=>e.stopPropagation());{const[a,b]=nopad.querySelectorAll('button');a.onclick=()=>{opt.touch='auto';saveOpt()};b.onclick=()=>openPause()}
 addEventListener('keydown',()=>keyed=true);
 const touchOn=pad=>opt.touch==='si'||opt.touch==='auto'&&!pad;
 // ---------- bucle ----------
 let acc=0,wasShow=false,mmT=0,prev={},clock=0,seen={},started=false,usingP=false;
 const since=(k,v)=>{const e=seen[k];if(!e||e.v!==v){seen[k]={v,t:clock};return 0}return clock-e.t};
 const css=(e,k,v)=>{if(e.style[k]!==v)e.style[k]=v};
 function tick(dt,usingPad){const g=A.game;clock+=dt;{const rb=innerHeight<=520&&!touchOn(usingPad);if(radioEl._b!==rb){radioEl._b=rb;radioEl.style.bottom=rb?'calc(env(safe-area-inset-bottom) + 8px)':''}}if(rv){if(!stack.length)rv.closed();else if(stack[stack.length-1].rv)rv.tick()}usingP=usingPad;checkRot();radioTick(dt,g.started&&!isOpen());xpTick(dt,g.started&&!isOpen());if(isOpen()&&prgEl.style.display!=='none')prgEl.style.display='none';
  if(chart&&!chart.done)chart.work(g.started?2:6);else if(!chart||chartIdx!==G.idx)baseMap();
  const show=g.started&&!isOpen();if(show&&!wasShow){acc=0;seen={}}wasShow=show;for(const e of[hud,gun,obj,mm])css(e,'display',g.started?'':'none');
  const touch=show&&!g.testing&&touchOn(usingPad);css(acts,'display',touch?'grid':'none');css(mbtn,'display',show&&touch?'':'none');
  css(toasts,'display',isOpen()&&stack[stack.length-1]().title?'none':'');
  css(nopad,'display',show&&!g.testing&&!touch&&!hasPad&&!keyed?'flex':'none');if(!show){use.style.display='none';css(obj,'display','none');css(hud,'display','none');css(gun,'display','none');css(mm,'display','none')}
  if(!show){arrow.style.display='none';boss.style.visibility='hidden';return}boss.style.visibility='';
  const S=g.S,W=A.W,full=opt.hud==='full';if((acc-=dt)<=0){acc=.12;const v=[A.H.hp/g.maxHp(),S.hunger/100,S.truck.hp/100,S.truck.fuel/g.fuelMax()];v.forEach((x,i)=>bars[i].style.width=Math.max(0,Math.min(1,x))*100+'%');
   // marcador minimo: cada barra solo cuando importa
   const inCar=!W.on,carNew=since('car',inCar)<5,need=[true,full||v[1]<.45,full||v[2]<.4||inCar&&(carNew||v[2]<.7),full||v[3]<.25||inCar&&(carNew||v[3]<.5)];
   need.forEach((n,i)=>{const row=bars[i].parentNode.parentNode;css(row,'display',n?'':'none');row.classList.toggle('low',v[i]<.3)});
   const calm=!full&&v[0]>.98&&since('hp',Math.round(v[0]*100))>5&&!need[1]&&!need[2]&&!need[3];css(hud,'opacity',calm?'0':'1');
   const w=g.weapon(),res=g.reserve(),rel=A.C.rel!==null,gt=`<div class="n">${rel?'···':S.mags[S.weapon]} <em>/ ${res===Infinity?'∞':res}</em></div><small>${w.n} · nv ${w.lvl}${rel?' · recargando':''}</small>`+(full||since('inv',[S.res.medicina,S.res.granadas,S.res.humo,S.weapon].join())<5?`<small style="color:${LA}">botiquín ${S.res.medicina} · granadas ${S.res.granadas} · humo ${S.res.humo}${full?' · monedas '+S.res.monedas+' · día '+S.day:''}</small>`:'');if(gun._h!==gt){gun.innerHTML=gt;gun._h=gt}
   css(gun,'opacity',full||rel||since('ammo',S.mags[S.weapon]+S.weapon)<6||S.mags[S.weapon]<=w.mag*.25?'1':'.45');
   const t=g.target(),px=W.on?W.x:A.st.x,pz=W.on?W.z:A.st.z,d=t.x!==undefined?Math.hypot(t.x-px,t.z-pz):0,ot=t.text+(d>12?' · '+Math.round(d)+' m':'');if(obj.textContent!==ot)obj.textContent=ot;obj.classList.toggle('urg',!!t.urgent);obj.style.visibility=g.testing?'hidden':'';
   css(obj,'opacity',full||t.urgent||since('obj',t.text.replace(/[0-9]+ ?(s|m|%)/g,''))<7?'1':'0');
   const it=g.interaction(),near=W.on&&Math.hypot(W.x-A.st.x,W.z-A.st.z)<=4.5,slow=Math.hypot(A.st.vx,A.st.vz)<1.5;let l=it?it.label:!W.on?(slow?'△ Bajar':null):near?'△ Subir':null;
   const age=since('use',l||'');if(!it&&!full&&age>5)l=null;css(use,'display',l?'':'none');if(l&&use.textContent!==l)use.textContent=l;
   for(const k of['crouch','melee','med'])bt[k].style.display=W.on?'':'none';bt.orders.style.display=A.humans.team().length?'':'none';bt.nade.style.display=S.res.granadas?'':'none';bt.smoke.style.display=S.res.humo?'':'none';bt.crouch.style.background=A.C.crouch?OX:'';bt.aim.style.background=A.C.aimT?OX:''}
  css(gun,'bottom',touch?'auto':'');css(gun,'top',touch?'118px':'');
  if((mmT-=dt)<=0){mmT=.15;drawMini()}
  // flecha de objetivo alrededor del jugador
  const px=W.on?W.x:A.st.x,pz=W.on?W.z:A.st.z;if(S.mark&&S.mark[2]===G.idx&&Math.hypot(S.mark[0]-px,S.mark[1]-pz)<12){S.mark=null;toast('Has llegado a tu marca')}
  const o=g.target(),t=S.mark&&S.mark[2]===G.idx&&!o.urgent?{x:S.mark[0],z:S.mark[1]}:o;css(arrow,'borderLeftColor',t===o?LA:OX);if(t.x!==undefined&&Math.hypot(t.x-px,t.z-pz)>16){const c=A.C3,v=A.v3.set(px,1,pz).project(c),x0=(v.x*.5+.5)*innerWidth,y0=(-v.y*.5+.5)*innerHeight,d=Math.hypot(t.x-px,t.z-pz);A.v3.set(px+(t.x-px)/d*5,1,pz+(t.z-pz)/d*5).project(c);const an=Math.atan2((-A.v3.y*.5+.5)*innerHeight-y0,(A.v3.x*.5+.5)*innerWidth-x0),R=Math.min(innerWidth,innerHeight)*.2;css(arrow,'display','block');const tf=`translate3d(${(x0+Math.cos(an)*R).toFixed(1)}px,${(y0+Math.sin(an)*R).toFixed(1)}px,0) rotate(${an.toFixed(3)}rad)`;if(arrow._t!==tf)arrow.style.transform=arrow._t=tf}else css(arrow,'display','none')}
 function bossBar(u){if(!u){boss.style.display='none';return}boss.style.display='block';const n=u.Z.boss.name;if(boss.firstChild.textContent!==n)boss.firstChild.textContent=n;boss.querySelector('b').style.width=Math.max(0,u.Z.hp)+'%'}
 // ---------- mando y teclado ----------
 let hold=0;
 function padInput(gp){hasPad=!!gp;if(!gp){prev={};return}const p=gp.pad,b=i=>!!p.buttons[i]?.pressed,ax=p.axes[1]||0,cur={ok:b(0),no:b(1),up:b(12)||ax<-.6,down:b(13)||ax>.6,left:b(14),right:b(15),opt:b(9),map:b(8)||b(17),l1:b(4),r3:b(11),tri:b(3),du:b(12),dd:b(13)};
  const hit=k=>cur[k]&&!prev[k];
  if(rotOn){if(hit('ok'))skipRot();prev=cur;return}
  if(isOpen()&&stack[stack.length-1]().view){const v=stack[stack.length-1]().view;if(v.see){const n=b(1),o=b(9);if(n&&!prev.no){if(!v.back())back();else A.click()}else if(o&&!prev.opt)close();else v.pad(p);prev={...cur,no:n,opt:o,ok:b(0),tri:b(3)};return}const k={ok:b(0),no:b(1),sq:b(2),tri:b(3),opt:b(9),map:b(8)||b(17)},h=n=>k[n]&&!(prev['v'+n]??prev[n]);if(h('no')||h('opt')||h('map'))back();else v.pad(p,h);for(const n in k)cur['v'+n]=k[n];Object.assign(cur,{ok:k.ok,no:k.no,opt:k.opt,map:k.map,tri:k.tri});prev=cur;return}
  if(isOpen()){const ry=p.axes[3]||0;if(Math.abs(ry)>.3){const bd=menu.querySelector('.body');if(bd)bd.scrollTop+=ry*9}}
  if(isOpen()){if(hit('up')){focus=(focus-1+items.length)%items.length;mark();hold=.4}else if(hit('down')){focus=(focus+1)%items.length;mark();hold=.4}else if((cur.up||cur.down)&&(hold-=1/60)<=0){hold=.13;focus=(focus+(cur.up?-1:1)+items.length)%items.length;mark()}
   if(hit('ok')&&items[focus])run(items[focus]);else if(hit('no')||hit('opt'))back();else if(hit('map')&&A.game.started)back()}
  else if(A.game.started){if(hit('opt'))openPause();if(hit('map'))openMap();if(hit('du'))A.act.med();if(hit('dd'))A.act.orders();if(hit('left'))A.act.weapon(-1);if(hit('right'))A.act.weapon(1);if(hit('ok')&&A.W.on)A.act.melee();if(hit('r3'))A.act.reload()}
  prev=cur}
 addEventListener('keydown',e=>{if(e.target.tagName==='TEXTAREA'){if(e.key==='Escape')back();return}
  if(isOpen()&&stack[stack.length-1]().view){const q=stack[stack.length-1]().view;if(e.key==='Escape'||e.code==='KeyM'){if(!q.back?.())back()}else stack[stack.length-1]().view.key(e.key);e.preventDefault();e.stopImmediatePropagation();return}
  if(isOpen()){if(e.key==='ArrowUp'||e.key==='ArrowDown'){focus=(focus+(e.key==='ArrowUp'?-1:1)+items.length)%items.length;mark();e.preventDefault()}else if(e.key==='Enter'||e.key===' '){e.preventDefault();items[focus]&&run(items[focus])}else if(e.key==='Escape')back();e.stopImmediatePropagation();return}
  if(!A.game.started||e.repeat)return;const k=e.code;if(k==='Escape'||k==='KeyP')openPause();else if(k==='KeyM')openMap();else if(k==='KeyG')A.act.nade('frag',true);else if(k==='KeyB')A.act.nade('smoke',true);else if(k==='KeyQ')A.act.melee();else if(k==='KeyH')A.act.med();else if(k==='KeyT')A.act.orders();else if(/^Digit[0-9]$/.test(k))A.act.slot(+k[5]-1)},true);
 saveOpt();
 return{xp:xpFlash,progress:progressBar,radio,radioClear,talk,member:r=>member(r),touchOn:()=>touchOn(usingP),report,refreshTitle,toast,banner:showBanner,title,intro,offline,victory,prisoner,survivor,shop,travel,sail,boss:bossBar,tick,padInput,isOpen,close,openPause,openMap,opt,refuge:openRefuge,viewFrame:()=>rv?.frame(),view3d:()=>rv&&stack.some(f=>f.rv)?rv.cam():null,get rv(){return rv},storm:v=>rain.style.display=v?'block':'none',
  region(n,done,locked){if(!A.H.caught)showBanner(n,done?'Zona conquistada':locked?'Peligro extremo: la colmena aún está cerrada':'Zona infestada',2200)}}}
