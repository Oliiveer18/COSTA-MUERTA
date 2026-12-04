// panel REFUGIO (bitacora) y vistas de gestion: en diagonal y plano, para construir comodo con mando o dedo
import * as THREE from 'three';
import {stencil} from './stencil.js';
import {RES,BUILD,UPG} from './game.js';
import {HQ,WALL,TRAP,MACH,TSLOT,MSLOT,HQPOS} from './base.js';
import {SIDES} from './refuge.js';
import {ROLES} from './humans.js';

const BR='#111b21',CS='#1b2a31',PA='#e9dfc6',TI='#1e2a2e',OX='#e8663a',LA='#e6b23c',MA='#7fc0b8';
const CUT=n=>`clip-path:polygon(0 0,calc(100% - ${n}px) 0,100% ${n}px,100% 100%,${n}px 100%,0 calc(100% - ${n}px))`;
const F='"Avenir Next Condensed","Roboto Condensed","Arial Narrow",system-ui,sans-serif',MO='ui-monospace,Menlo,monospace';
const CSS=`#menu.full.see{background:transparent}
#rv{position:absolute;inset:0;font-family:${F};font-weight:600;color:${PA};touch-action:none;overflow:hidden}
#rv button{font-family:inherit;color:${PA};border:0;background:${CS};font-weight:700;text-align:left;padding:5px 10px;cursor:pointer;line-height:1.15;position:relative;${CUT(8)}}
#rv button small{display:block;font-weight:500;font-size:11.5px;opacity:.82;margin-top:1px}
#rv button.go{background:${OX};color:${BR}}#rv button.go small{opacity:1;font-weight:600}
#rv button.off{opacity:.48}#rv button.f{box-shadow:inset 0 0 0 2.5px ${LA}}#rv button.go.f{box-shadow:inset 0 0 0 2.5px ${PA}}#rv button.sel{background:#2c434c}
#rv .veil{position:absolute;inset:0;background:#0a1216b8}
#rv .sheet{position:absolute;left:50%;top:50%;width:790px;height:354px;transform-origin:0 0;background:${BR}f4;${CUT(16)};box-sizing:border-box;padding:10px 14px;display:flex;flex-direction:column;gap:7px}
#rv .head{display:flex;align-items:flex-end;gap:14px;flex:none}#rv .sub{font:11px ${MO};color:${MA};letter-spacing:.6px;padding-bottom:3px}#rv .head .x{margin-left:auto;padding:6px 14px}
#rv .tabs{display:flex;gap:5px;flex:none}#rv .tabs button{flex:1;text-align:center;font-size:14px;letter-spacing:.8px;padding:7px 4px}#rv .tabs button.on{background:${PA};color:${TI}}
#rv .cols{flex:1;min-height:0;display:flex;gap:9px}#rv .col{display:flex;flex-direction:column;gap:5px;min-height:0;overflow-y:auto;touch-action:pan-y;flex:1}
#rv .lab{font:10.5px ${MO};color:${MA};letter-spacing:.8px;flex:none}
#rv .col>button,#rv .col>.card{flex:none;font-size:15px}
#rv .card{background:${CS};padding:6px 10px;font-size:13px;line-height:1.3;${CUT(8)}}#rv .card b{font-size:15px}
#rv .bar{height:5px;background:#0a1216;margin-top:4px}#rv .bar i{display:block;height:100%}
#rv .row{display:flex;justify-content:space-between;gap:8px;align-items:baseline}#rv .row em{font:12px ${MO};font-style:normal}
#rv .radio{width:196px;flex:none;background:${PA};color:${TI};padding:8px 11px 9px;display:flex;flex-direction:column;gap:6px;${CUT(10)}}
#rv .radio .lab{color:#6a5a40}#rv .radio p{margin:0;font-size:13.5px;line-height:1.25;font-weight:600}#rv .radio button{background:${TI};text-align:center;margin-top:auto;padding:9px 6px}
#rv .grid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px}
#rv .grid div{background:${CS};padding:5px 9px;display:flex;justify-content:space-between;font-size:14px}#rv .grid em{font:700 14px ${MO};font-style:normal;color:${LA}}
#rv .top{position:absolute;left:max(8px,env(safe-area-inset-left));top:max(8px,env(safe-area-inset-top));display:flex;gap:5px}
#rv .top button{padding:8px 13px;font-size:13px;letter-spacing:.6px;background:${BR}ee}#rv .top button.on{background:${PA};color:${TI}}
#rv .insp{position:absolute;right:max(8px,env(safe-area-inset-right));top:max(8px,env(safe-area-inset-top));bottom:max(8px,env(safe-area-inset-bottom));width:min(34vw,272px);background:${BR}f2;${CUT(14)};box-sizing:border-box;padding:10px 11px;display:flex;flex-direction:column;gap:5px;overflow-y:auto;touch-action:pan-y}
#rv .insp>*{flex:none}#rv .insp p{margin:0;font-size:13px;line-height:1.28;font-weight:500}#rv .insp button{font-size:14px}
#rv .stock{font:11px ${MO};color:${MA};line-height:1.5}
#rv .keys{position:absolute;left:max(8px,env(safe-area-inset-left));bottom:max(7px,env(safe-area-inset-bottom));font-size:11.5px;background:${BR}d8;padding:5px 10px;max-width:58vw;line-height:1.35;${CUT(7)}}
#rv .cam{position:absolute;left:max(8px,env(safe-area-inset-left));top:50%;display:flex;flex-direction:column;gap:5px;transform:translateY(-50%)}#rv .cam button{width:36px;height:34px;text-align:center;padding:0;font-size:16px;background:${BR}dd}
#rv .mk{position:absolute;transform:translate(-50%,-50%);min-width:19px;height:19px;padding:0 3px;box-sizing:border-box;display:flex;align-items:center;justify-content:center;font:700 10.5px ${MO};background:${BR}e6;border:1.5px solid ${PA}aa;color:${PA};border-radius:3px;white-space:nowrap}
#rv .mk.empty{border-style:dashed;color:${LA};border-color:${LA}}#rv .mk.lock{opacity:.45}#rv .mk.bad{border-color:${OX};color:${OX}}#rv .mk.job{background:${LA};color:${BR}}
@media(max-height:350px){#rv .mk{font-size:9px;min-width:15px;height:15px;padding:0 2px}#rv .keys{font-size:10.5px;max-width:60vw}}
#rv .mk.sel{background:${OX};color:${BR};border-color:${PA};z-index:2;height:22px;padding:0 7px;font-size:12px}`;
const TABS=['DEFENSA','OBRAS','GENTE','ALMACÉN','TALLER'];

export function createRefugeView(A,{close,say,member,shop}){
 const css=document.createElement('style');css.textContent=CSS;document.head.appendChild(css);
 const root=document.createElement('div');root.id='rv';
 let mode='panel',tab=0,wallSel=0,sel=0,opt=0,focusKey=null,top=false,pan=[0,0],yaw=null,zoom=1,spots=[],marks=[],prev={},hold=0,sig='',scale=1;
 const g=()=>A.game,S=()=>g().S,B=()=>A.base,W=()=>A.refuge;
 const ring=new THREE.Mesh(new THREE.RingGeometry(.82,1,48).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xffb03a,transparent:true,opacity:.95,depthTest:false,depthWrite:false}));ring.renderOrder=20;ring.visible=false;A.S.add(ring);
 const reach=new THREE.Mesh(new THREE.RingGeometry(.985,1,96).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xfff0cc,transparent:true,opacity:.55,depthTest:false,depthWrite:false}));reach.renderOrder=19;reach.visible=false;A.S.add(reach);
 const el=(tag,cls,par,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;par?.appendChild(e);return e};
 const btn=(par,key,title,sub,fn,cls)=>{const b=el('button',cls||'',par);b.type='button';b.dataset.k=key;el('span','',b).textContent=title;if(sub)el('small','',b,sub);if(!fn)b.classList.add('off');b.onclick=e=>{e.stopPropagation();focusKey=key;if(!fn)return;A.click();fn();draw()};return b};
 const costTxt=c=>c?Object.entries(c).map(([r,n])=>n+' '+RES[r].toLowerCase().replace(' (bidones)','')+' ('+S().res[r]+')').join(' · '):'';
 const short=c=>Object.entries(c).map(([r,n])=>n+' '+RES[r].toLowerCase().replace(' (bidones)','')).join(' · ');
 const secs=s=>s>=60?Math.floor(s/60)+' min '+Math.ceil(s%60)+' s':Math.ceil(s)+' s';
 const bar=(par,v,c)=>{const b=el('div','bar',par),i=el('i','',b);i.style.width=Math.round(Math.max(0,Math.min(1,v))*100)+'%';i.style.background=c};
 const col=v=>v>.75?MA:v>.4?LA:OX;
 const doSave=ok=>{if(ok===false)say('Faltan materiales');else g().save()};
 // ---------- accion comun de una oferta de obra ----------
 function offerBtn(par,key,title,o,cls){if(!o||o.max){return btn(par,key,title,'Al máximo',null)}if(o.job)return btn(par,key,title,'En obras · quedan '+secs(o.job.left),null);return btn(par,key,title,(o.why?o.why+' · ':'')+short(o.cost)+' · '+secs(o.time),o.why?null:()=>B().start(o),o.why?'':cls||'go')}
 // ---------- panel ----------
 function panel(){el('div','veil',root);const sh=el('div','sheet',root);const b=B().st(),h=HQ[b.hq];
  const hd=el('div','head',sh);el('div','',hd).innerHTML=stencil('Refugio',24,PA);el('div','sub',hd,`NIVEL ${b.hq} · ${h.t} · DÍA ${S().day}`);
  const x=btn(hd,'x','Cerrar ○',null,close);x.classList.add('x');
  const tb=el('div','tabs',sh);TABS.forEach((t,i)=>{const q=btn(tb,'tab'+i,t,null,()=>{tab=i;focusKey='tab'+i});if(i===tab)q.classList.add('on')});
  const cs=el('div','cols',sh);[defense,works,people,store,garage][tab](cs);radio(cs);place(sh)}
 function place(sh){scale=Math.min((innerWidth-16)/790,(innerHeight-12)/354,1.5);sh.style.transform=`scale(${scale}) translate(-50%,-50%)`;sh.style.transformOrigin='0 0'}
 function radio(cs){const b=B().st(),a=b.assault,r=el('div','radio',cs);el('div','lab',r,'PARTE DE RADIO · VEGA');
  if(a){el('div','',r).innerHTML=stencil('Horda al '+SIDES[a.side],18,TI);el('p','',r,a.phase==='warn'?'Llega en '+secs(a.t)+'.':'¡Están atacando ahora!');const w=W().sideStatus(a.side),p=B().defensePower(a.side);el('p','',r,'Muro '+SIDES[a.side].toLowerCase()+': '+(w?w.pct+' %':'sin muralla')+'. Defensa del lado: '+(p>=a.n?'sólida':p>=a.n*.7?'justa':'débil')+'.');
   const cost={};const wc=w?.cost,tc=B().rearmAllCost();for(const c of[wc,tc])if(c)for(const k in c)cost[k]=(cost[k]||0)+c[k];btn(r,'prep','PREPARAR DEFENSA',Object.keys(cost).length?'Repara y rearma · '+short(cost):'Todo listo',Object.keys(cost).length?()=>{if(wc)W().repairSide(a.side);B().rearmAll();g().save()}:null)}
  else{el('div','',r).innerHTML=stencil('Sin amenaza',18,TI);el('p','',r,b.report?(b.report.ok?'Último asalto (día '+b.report.day+'): ':'Aviso (día '+b.report.day+'): ')+b.report.text:g().rg(0).done||S().island?'Cuando se acerque una horda te diré por qué lado viene.':'Conquista la playa y levanta tu campamento.');
   btn(r,'manage','VER EL REFUGIO △','Colocar trampas y máquinas',()=>manage(false))}}
 function defense(cs){const b=B().st(),a=el('div','col',cs);el('div','lab',a,'MURALLA · ELIGE UN LADO');
  SIDES.forEach((n,i)=>{const s=W().sideStatus(i),q=btn(a,'w'+i,'',null,()=>{wallSel=i});q.textContent='';const r=el('div','row',q);el('span','',r,'Muro '+n.toLowerCase());el('em','',r,s?s.pct+' %':'—');el('small','',q,s?'Nivel '+s.l+' · '+WALL[s.l].n+(s.broken?' · '+s.broken+' rotos':''):'Sin muralla');bar(q,s?s.pct/100:0,col(s?s.pct/100:0));if(i===wallSel)q.classList.add('sel')});
  const m=el('div','col',cs),i=wallSel,s=W().sideStatus(i),o=B().offerSide(i);el('div','lab',m,'LADO '+SIDES[i].toUpperCase());
  offerBtn(m,'wup',o.max?'Muralla':(o.lvl?'Mejorar a ':'Levantar ')+o.def.n.toLowerCase(),o);
  if(s?.cost)btn(m,'wfix','Reparar este lado',short(s.cost),g().can(s.cost)?()=>doSave(W().repairSide(i)):null);
  const t=TSLOT.filter(q=>b.slots[q.id]),mm=MSLOT.filter(q=>b.slots[q.id]),h=HQ[b.hq],rc=B().rearmAllCost(),dead=t.filter(q=>b.slots[q.id].uses<=0).length;
  const c=el('div','card',m);c.innerHTML=`<div class="row"><b>Trampas</b><em>${t.length}/${h.traps}${dead?' · '+dead+' gastadas':''}</em></div><div class="row"><b>Máquinas</b><em>${mm.length}/${h.machines}</em></div><div class="row"><b>Vigías en torres</b><em>${b.hq>1?'Nora · Teo':'nivel 2'}</em></div>`;
  btn(m,'rearm','Rearmar todas las trampas',rc?short(rc):'Todas listas',rc?()=>{if(!B().rearmAll())say('Faltan materiales');g().save()}:null);
  const st=W().status();if(st?.cost)btn(m,'fixall','Reparar toda la muralla · '+st.pct+' %',short(st.cost),g().can(st.cost)?()=>doSave(W().repairAll()):null)}
 function works(cs){const b=B().st(),a=el('div','col',cs),o=B().offerHQ();el('div','lab',a,'PUESTO DE MANDO');
  const c=el('div','card',a);c.innerHTML=`<b>Nivel ${b.hq} · ${HQ[b.hq].n}</b><br>${o.max?'Has llegado al máximo.':'Siguiente: <b>'+o.def.n+'</b><br>'+o.def.d+'<br>'+o.def.traps+' trampas · '+o.def.machines+' máquinas'}`;
  if(!o.max)offerBtn(a,'hq','Subir a nivel '+o.next,o);btn(a,'rest','Descansar hasta el amanecer','Salud completa y obras terminadas',()=>{close();g().rest()});
  if(b.jobs.length){el('div','lab',a,'EN MARCHA · '+b.jobs.length+'/'+B().maxJobs());for(const j of b.jobs){const q=el('div','card',a);q.textContent=B().jobName(j)+' · '+secs(j.left);bar(q,1-j.left/j.dur,LA)}}
  const m=el('div','col',cs),done=g().rg(0).done||S().island;el('div','lab',m,done?'EDIFICIOS':'EDIFICIOS · CONQUISTA LA PLAYA');
  for(const[k,d]of Object.entries(BUILD)){const l=S().built[k]||0,max=l>=d.max,c2=g().costOf(d.cost,l);const q=btn(m,'b'+k,d.n+'  '+l+'/'+d.max,max?d.d:d.d+' · '+short(c2),!max&&done&&g().can(c2)?()=>g().build(k):null)}}
 function people(cs){const a=el('div','col',cs),m=el('div','col',cs),list=S().roster;el('div','lab',a,'TU GENTE · '+list.length);el('div','lab',m,'EN LA TORRE Y EL CAMPAMENTO');
  if(!list.length)el('div','card',a,'Todavía estás solo con Vega. Rescata supervivientes por la isla.');
  list.forEach((r,i)=>btn(i%2?m:a,'p'+r.id,r.name+' · '+ROLES[r.skill],(r.job==='equipo'?'Va contigo':'En el refugio')+' · nivel '+r.lvl+' · lealtad '+Math.round(r.loyalty),()=>member(r)));
  el('div','card',m).innerHTML=B().hq()>1?'<b>Nora y Teo</b><br>Vigías de las torres. Avisan por radio y disparan desde arriba; mejoran con el Puesto de Mando.':'<b>Torres de vigilancia</b><br>Llegan con el Puesto de Mando nivel 2.'}
 function store(cs){const a=el('div','col',cs);el('div','lab',a,'ALMACÉN');const gr=el('div','grid',a);for(const[k,n]of Object.entries(RES)){const d=el('div','',gr);el('span','',d,n.replace(' (bidones)',''));el('em','',d,S().res[k])}
  btn(a,'shop','Comerciar',g().rg(0).done||S().island?'Compra y vende con el comerciante':'Disponible al conquistar la playa',g().rg(0).done||S().island?shop:null)}
 function garage(cs){const a=el('div','col',cs),m=el('div','col',cs),has=S().built.taller;el('div','lab',a,has?'CAMIONETA Y EQUIPO':'CAMIONETA Y EQUIPO · NECESITA TALLER');
  for(const[k,u]of Object.entries(UPG)){const l=S().up[k],max=l>=u.max,c=g().costOf(u.cost,l);btn(a,'u'+k,u.n+'  '+l+'/'+u.max,max?'Al máximo':u.d+' · '+short(c),!max&&has&&g().can(c)?()=>g().upgrade(k):null)}
  el('div','lab',m,'FABRICAR');for(const[k,t,c,o,need]of[['f1','1 botiquín',{comida:4,chatarra:4},{medicina:1}],['f2','40 balas',{chatarra:14},{balas:40},1],['f3','12 cartuchos',{chatarra:12},{cartuchos:12},1],['f4','6 de munición pesada',{chatarra:16,piezas:1},{pesada:6},1],['f5','1 granada',{chatarra:15,piezas:1},{granadas:1},1],['f6','1 pieza',{chatarra:30},{piezas:1},1],['f7','1 bidón de gasolina',{madera:18,chatarra:6},{gasolina:1}]])btn(m,k,t,short(c)+(need&&!has?' · requiere taller':''),g().can(c)&&(!need||has)?()=>g().craft(c,o):null)}
 // ---------- gestion sobre el terreno ----------
 function listSpots(){const b=B().st(),P=B().P;const out=[{k:'hq',p:P(HQPOS[0],HQPOS[1]),r:4.4,h:4}];
  B().SIDEMID.forEach((m,i)=>out.push({k:'side',i,p:P(m[0],m[1]),r:3,h:2}));
  for(const q of[...MSLOT,...TSLOT])out.push({k:'slot',id:q.id,q,p:B().wpos(q),r:q.trap?2.4:1.8,h:q.trap?.6:2.4});return out}
 const cur=()=>spots[sel]||spots[0];
 function mkText(s){const b=B().st();if(s.k==='hq')return['PM '+b.hq,B().job({k:'hq'})?'job':''];if(s.k==='side'){const w=W().sideStatus(s.i);return['MURO '+SIDES[s.i][0]+(w?' '+w.l:' +'),B().job({k:'side',i:s.i})?'job':!w?'empty':w.pct<55?'bad':'']}
  const q=b.slots[s.id];if(!B().open(s.q))return[s.q.trap?'·':'M','lock'];if(B().job({k:'slot',id:s.id}))return['…','job'];if(!q)return[s.q.trap?'+':'M+','empty'];return[(s.q.trap?TRAP:MACH)[q.k].n.slice(0,3).toUpperCase()+' '+q.l,s.q.trap&&q.uses<=0?'bad':'']}
 function inspector(p){const s=cur(),b=B().st();let acts=[];
  const head=(t,l)=>{el('div','',p).innerHTML=stencil(t,16,PA);if(l)el('div','lab',p,l)};
  if(s.k==='hq'){const o=B().offerHQ();head('Puesto de mando','NIVEL '+b.hq+' · '+HQ[b.hq].t);el('p','',p,o.max?'Tu fortaleza está completa.':'Nivel '+o.next+': '+o.def.d);if(!o.max)acts.push(offerBtn(p,'a0','Subir a nivel '+o.next,o));if(o.cost&&!o.job)el('div','stock',p,costTxt(o.cost))}
  else if(s.k==='side'){const w=W().sideStatus(s.i),o=B().offerSide(s.i);head('Muro '+SIDES[s.i],w?'NIVEL '+w.l+' · '+WALL[w.l].n.toUpperCase():'SIN MURALLA');if(w){el('p','',p,'Estado '+w.pct+' %'+(w.broken?' · '+w.broken+' tramos caídos':''));bar(p,w.pct/100,col(w.pct/100))}
   acts.push(offerBtn(p,'a0',o.max?'Muralla':(o.lvl?'Mejorar: ':'Levantar: ')+o.def.n.toLowerCase(),o));if(w?.cost)acts.push(btn(p,'a1','Reparar',short(w.cost),g().can(w.cost)?()=>doSave(W().repairSide(s.i)):null));if(o.cost&&!o.job)el('div','stock',p,costTxt(o.cost))}
  else{const o=B().offerSlot(s.id),kind=s.q.trap?'Trampa':'Máquina';
   if(o.locked){head(kind,'HUECO CERRADO');el('p','',p,'Se abre con el Puesto de Mando nivel '+o.need+'.')}
   else if(!o.q){head(kind+' nueva','LADO '+(s.q.trap?SIDES[s.q.side].toUpperCase():'INTERIOR'));if(o.job)el('p','',p,'En obras: '+B().jobName(o.job)+' · quedan '+secs(o.job.left));else{const list=[...o.opts].sort((a,c)=>a.d.hq-c.d.hq);list.forEach((c,i)=>{const q=btn(p,'a'+i,c.d.n,(c.why?c.why:short(c.cost)),c.why?null:()=>B().start(c));if(!c.why)q.classList.add('go');q.title=c.d.d;q.dataset.d=c.d.d;acts.push(q)})}}
   else{const d=o.d;head(d.n,kind.toUpperCase()+' · NIVEL '+o.q.l+'/3');el('p','',p,d.d);if(s.q.trap){const max=d.uses[o.q.l-1];el('p','',p,'Usos '+o.q.uses+' de '+max);bar(p,o.q.uses/max,col(o.q.uses/max))}else el('p','',p,'En el almacén: '+S().res[d.ammo]+' de '+RES[d.ammo].toLowerCase().replace(' (bidones)',''));
    if(o.job)el('p','',p,'En obras · quedan '+secs(o.job.left));else if(o.opts[0]){const c=o.opts[0];acts.push(btn(p,'a0','Mejorar a nivel '+c.to,(c.why?c.why+' · ':'')+short(c.cost),c.why?null:()=>B().start(c),c.why?'':'go'))}else el('p','',p,'Al máximo.');
    if(o.rearm)acts.push(btn(p,'a1','Rearmar □',short(o.rearm),g().can(o.rearm)?()=>doSave(B().rearm(s.id)):null))}}
  if(acts.length){opt=Math.min(opt,acts.length-1);acts[opt].classList.add('f');const d=acts[opt].dataset.d;if(d){const q=el('p','',p,d);p.insertBefore(q,acts[0])}acts.forEach((q,i)=>q.addEventListener('pointerdown',()=>opt=i))}
  el('div','stock',p,`madera ${S().res.madera} · chatarra ${S().res.chatarra} · piezas ${S().res.piezas} · balas ${S().res.balas}`)}
 function field(){const t=el('div','top',root);const a=btn(t,'d','EN DIAGONAL',null,()=>{top=false;yaw=null}),c=btn(t,'p','PLANO',null,()=>{top=true;yaw=null}),k=btn(t,'k','‹ PANEL',null,()=>{mode='panel'});(top?c:a).classList.add('on');
  const cam=el('div','cam',root);for(const[k,tx,fn]of[['c+','+',()=>zoom/=1.18],['c-','−',()=>zoom*=1.18],['cl','⟲',()=>yaw=(yaw??baseYaw())+.4],['cr','⟳',()=>yaw=(yaw??baseYaw())-.4]]){const q=btn(cam,k,tx,null,()=>{fn();zoom=Math.max(.45,Math.min(1.4,zoom))})}
  marks=spots.map((s,i)=>{const[tx,cls]=mkText(s),m=el('div','mk '+cls+(i===sel?' sel':''),root,tx);m.onpointerdown=e=>{e.stopPropagation();select(i);draw()};return m});
  inspector(el('div','insp',root));if(performance.now()-since<9000)el('div','keys',root,'Cruceta: elegir · L1/R1: opción · ✕ hacer · □ rearmar · Sticks: mover y girar · L2/R2: zoom · △ plano · ○ atrás')}
 const baseYaw=()=>top?0:-.58;
 function select(i){sel=i;opt=0;pan=[0,0]}
 function manage(plan){since=performance.now();mode='field';top=plan;spots=listSpots();pan=[0,0];yaw=null;zoom=1}
 // ---------- comun ----------
 function draw(){if(!root.isConnected&&!live)return;const old=[...root.querySelectorAll('.col,.insp')].map(e=>e.scrollTop);root.innerHTML='';marks=[];if(mode==='panel')panel();else{spots=listSpots();field()}[...root.querySelectorAll('.col,.insp')].forEach((e,i)=>e.scrollTop=old[i]||0);if(mode==='panel')focusOn(focusKey);sig=signature();frame()}
 let live=false;
 const signature=()=>{const b=B().st();return[b.hq,b.side,b.jobs.length,b.assault?.phase,Math.ceil((b.assault?.t||0)/5),JSON.stringify(S().res)].join()};
 function focusables(){return[...root.querySelectorAll('button')]}
 function focusOn(k){const l=focusables();let f=l.find(e=>e.dataset.k===k)||l.find(e=>e.dataset.k==='tab'+tab);l.forEach(e=>e.classList.toggle('f',e===f));if(f){focusKey=f.dataset.k;f.scrollIntoView?.({block:'nearest'})}}
 function nav(dx,dy){const l=focusables(),f=l.find(e=>e.classList.contains('f'))||l[0],r=f.getBoundingClientRect(),cx=r.x+r.width/2,cy=r.y+r.height/2;let best=null,bs=1e9;for(const e of l){if(e===f)continue;const q=e.getBoundingClientRect(),ux=q.x+q.width/2-cx,uy=q.y+q.height/2-cy,al=ux*dx+uy*dy,pe=Math.abs(ux*dy-uy*dx);if(al<6)continue;const s=al+pe*(dx?3:1.6);if(s<bs){bs=s;best=e}}if(best){focusOn(best.dataset.k);A.click()}}
 const proj=new THREE.Vector3();
 function screen(s){proj.set(s.p[0],s.h,s.p[1]).project(A.C3);return[(proj.x*.5+.5)*innerWidth,(-proj.y*.5+.5)*innerHeight,proj.z]}
 function navSpot(dx,dy){const[cx,cy]=screen(cur());let best=-1,bs=1e9;spots.forEach((s,i)=>{if(i===sel)return;const[x,y]=screen(s),al=(x-cx)*dx+(y-cy)*dy,pe=Math.abs((x-cx)*dy-(y-cy)*dx);if(al<5||pe>al*2.6)return;const v=al+pe*1.7;if(v<bs){bs=v;best=i}});if(best>=0){select(best);A.click();draw()}}
 // por fotograma: marcas, anillo y refresco de cuentas atras
 const quiet=v=>{const b=document.getElementById('banner');if(b)b.style.display=v?'none':''};
 let st_=0,since=0;function frame(){quiet(live);if(mode==='field'&&performance.now()-since>9000)root.querySelector('.keys')?.remove();const on=mode==='field'&&live;ring.visible=on;reach.visible=false;if(!live)return;if(mode!=='field')return;const s=cur();if(!s)return;const t=performance.now()/1000;ring.position.set(s.p[0],.12,s.p[1]);ring.scale.setScalar(s.r*(1+.05*Math.sin(t*5)));
  if(s.k==='slot'&&!s.q.trap){const q=B().st().slots[s.id];if(q){const d=MACH[q.k];reach.visible=true;reach.position.copy(ring.position);reach.scale.setScalar(d.range[q.l-1])}}
  const iw=root.querySelector('.insp')?.getBoundingClientRect().left??innerWidth;spots.forEach((s,i)=>{const m=marks[i];if(!m)return;const[x,y,z]=screen(s);const vis=z<1&&x>-20&&x<iw-6&&y>-10&&y<innerHeight+10;m.style.display=vis?'flex':'none';m.style.left=x+'px';m.style.top=y+'px'})}
 function pad(p){const b=i=>p.buttons[i]?.value||0,dz=v=>Math.abs(v)<.18?0:v,cur_={ok:b(0)>.5,sq:b(2)>.5,tri:b(3)>.5,l1:b(4)>.5,r1:b(5)>.5,u:b(12)>.5,d:b(13)>.5,l:b(14)>.5,r:b(15)>.5};
  const ax=p.axes[0]||0,ay=p.axes[1]||0;if(mode==='panel'){cur_.u||=ay<-.6;cur_.d||=ay>.6;cur_.l||=ax<-.6;cur_.r||=ax>.6}
  const hit=k=>cur_[k]&&!prev[k];let rep=null;for(const k of['u','d','l','r'])if(cur_[k]){if(!prev[k]){hold=.38;rep=k}else if((hold-=1/60)<=0){hold=.14;rep=k}}
  const D={u:[0,-1],d:[0,1],l:[-1,0],r:[1,0]};
  if(mode==='panel'){if(rep)nav(...D[rep]);if(hit('l1')||hit('r1')){tab=(tab+(hit('r1')?1:TABS.length-1))%TABS.length;focusKey='tab'+tab;A.click();draw()}if(hit('ok'))focusables().find(e=>e.classList.contains('f'))?.click();if(hit('tri')){manage(false);A.click();draw()}}
  else{if(rep)navSpot(...D[rep]);const acts=()=>[...root.querySelectorAll('.insp button')];if(hit('l1')||hit('r1')){const n=acts().length;if(n){opt=(opt+(hit('r1')?1:n-1))%n;A.click();draw()}}
   if(hit('ok'))acts()[opt]?.click();if(hit('sq'))acts().find(e=>e.dataset.k==='a1')?.click();if(hit('tri')){top=!top;yaw=null;A.click();draw()}
   const mx=dz(ax),my=dz(ay),rx=dz(p.axes[2]||0),ry=dz(p.axes[3]||0),y=yaw??baseYaw(),v=.55*zoom;if(mx||my){pan[0]+=(mx*Math.cos(y)+my*Math.sin(y))*v;pan[1]+=(-mx*Math.sin(y)+my*Math.cos(y))*v;pan=pan.map(n=>Math.max(-45,Math.min(45,n)))}
   if(rx)yaw=y-rx*.028;zoom=Math.max(.45,Math.min(1.4,zoom*(1+(b(6)-b(7))*.018+ry*.012)))}
  prev=cur_}
 // arrastrar para mover el mapa con el dedo
 let drag=null;root.addEventListener('pointerdown',e=>{if(mode==='field'&&e.target===root){drag=[e.clientX,e.clientY];root.setPointerCapture?.(e.pointerId)}});
 root.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag[0],dy=e.clientY-drag[1];drag=[e.clientX,e.clientY];const y=yaw??baseYaw(),k=(top?.15:.1)*zoom;pan[0]-=(dx*Math.cos(y)+dy*Math.sin(y)*1.2)*k;pan[1]-=(-dx*Math.sin(y)+dy*Math.cos(y)*1.2)*k});
 for(const n of['pointerup','pointercancel'])root.addEventListener(n,()=>drag=null);
 return{el:root,see:true,
  open(){mode='panel';tab=0;focusKey=null;sel=0;opt=0;prev={ok:true,tri:true,l1:true,r1:true,sq:true};live=true},
  layout(){live=true;draw()},
  back(){if(mode==='field'){mode='panel';focusKey=null;draw();return true}return false},
  closed(){live=false;ring.visible=reach.visible=false;quiet(false)},
  pad,
  tick(){if(!live||!root.isConnected)return;if((st_+=1)>20){st_=0;if(sig!==signature())draw()}},
  frame(){if(live&&root.isConnected)frame()},
  key(k){if(k==='ArrowUp')mode==='panel'?nav(0,-1):navSpot(0,-1);else if(k==='ArrowDown')mode==='panel'?nav(0,1):navSpot(0,1);else if(k==='ArrowLeft')mode==='panel'?nav(-1,0):navSpot(-1,0);else if(k==='ArrowRight')mode==='panel'?nav(1,0):navSpot(1,0);else if(k==='Enter'||k===' '){(mode==='panel'?focusables().find(e=>e.classList.contains('f')):root.querySelectorAll('.insp button')[opt])?.click()}},
  cam(){const f=A.props.refuge;if(mode==='panel')return{x:f.x-4,z:f.z+5,dist:66,pitch:.9,yaw:-.58,off:0};const s=cur(),k=!s||s.k==='hq'?0:top?.08:.13,low=innerHeight<350,cx=f.x-(top?7:10),cz=f.z+(top?5:6.5),iw=Math.min(.34,272/innerWidth);
   return{see:s&&s.k==='slot'?s.p:null,x:cx+((s?s.p[0]:cx)-cx)*k+pan[0],z:cz+((s?s.p[1]:cz)-cz)*k+pan[1],dist:(top?(low?118:108):(low?106:100))*zoom,pitch:top?1.4:.9,yaw:yaw??baseYaw(),off:iw}},
  mode:()=>mode,debug:{manage:p=>{manage(p);draw()},select:i=>{select(i);draw()},tab:i=>{tab=i;draw()},get spots(){return spots}}}}
