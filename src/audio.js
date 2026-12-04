// motor de las muestras (pack propio del usuario, traido de KK)
import KK from './kksnd.js';
const VOL={ HIT_marker: .6, HIT_kill: .75, STEP_walk: .16, DASH_start: .8, DASH_hold: .7, P1_shot: .9, P1_dry: .6, P1_equip: .5, P1_rel1: .6, P1_rel3: .7, C_9mm: .5, C_556: .5, MAG_pistol: .7, F1_shot: .9, P1_rel2: .7, F1_dry: .6, F1_equip: .5, F1_rel1: .6, F1_rel2: .7, F1_rel3: .7, MAG_rifle: .7, E1_pump: .8, E1_shot: .9, E1_dry: .6, E1_equip: .45, E1_rel1: .7, E1_rel2: .7, C_12ga: .5, LEAK_water: .25, LEAK_fuel: .25, FIRE_loop: .3, FIRE_ignite: .8, EXP_barrel: 1, EXP_frag: 1, GREN_pin: .6, GREN_bounce: .7, SMOKE_pop: .8, SMOKE_loop: .25, GREN_throw: .7, S1_shot: .9, S1_dry: .6, S1_rel1: .6, S1_rel2: .7, S1_rel3: .7, S1_equip: .45, MAG_smg: .7, C_45: .5, P2_shot: .9, P2_dry: .6, P2_rel1: .7, P2_rel2: .7, P2_rel3: .7, P2_equip: .45, S2_shot: .9, S2_dry: .6, S2_rel1: .6, S2_rel2: .7, S2_rel3: .7, S2_equip: .45, C_762: .5, MAG_battle: .7, F2_shot: 1, F2_dry: .6, F2_rel1: .6, F2_rel2: .7, F2_rel3: .8, F2_equip: .45, H1_shot: .9, H1_dry: .6, H1_rel1: .7, H1_rel2: .7, H1_rel3: .8, H1_equip: .45, C_links: .5, MAG_box: .8, E2_shot: .9, E2_dry: .6, E2_action: .8, E2_rel1: .7, E2_rel2: .7, E2_rel3: .8, E2_equip: .45, H2_shot: .9, H2_dry: .6, H2_rel1: .7, H2_rel2: .7, H2_rel3: .8, H2_equip: .4, C_40mm: .5, C_44: .5, C_44_multi: .6 };
export function createAudio(ax,out,SFX,focus){
 const buf={},last={},seen={},loops={};
 function onset(b){const d=b.getChannelData(0);let pk=0;for(let i=0;i<d.length;i++){const v=Math.abs(d[i]);if(v>pk)pk=v}let k=0;while(k<d.length&&Math.abs(d[k])<pk*.01)k++;return Math.max(0,k/b.sampleRate-.002)}
 if(ax)for(const[n,l]of Object.entries(KK))for(const s of l)ax.decodeAudioData(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer).then(a=>{if(!n.endsWith('_loop'))a._off=onset(a);(buf[n]||(buf[n]=[])).push(a)}).catch(()=>{});
 const at=(x,z)=>{const[fx,fz]=focus(),d=Math.hypot(x-fx,z-fz);return[d>55?0:Math.min(1,1.35/(1+d*.09)),Math.max(-.75,Math.min(.75,(x-fx)/(d+4)))]};
 function sfx(name,o={}){SFX.count[name]=(SFX.count[name]||0)+1;const L=buf[name];if(!ax||!SFX.on||!L||ax.state!=='running')return;
  const now=performance.now();if(now-(seen[name]||0)<(o.gap??30)&&!o.delay)return;seen[name]=now;
  let vol=(VOL[name]??1)*(o.vol??1),pan=0;if(o.x!==undefined){const[g,p]=at(o.x,o.z);vol*=g;pan=p;if(vol<=.003)return}
  let i=L.length>1?Math.random()*L.length|0:0;if(L.length>1&&i===last[name])i=(i+1)%L.length;last[name]=i;
  const s=ax.createBufferSource(),g=ax.createGain();s.buffer=L[i];s.playbackRate.value=(o.rate||1)*(1+(Math.random()-.5)*.06);g.gain.value=vol*.8;s.connect(g);
  if(pan&&ax.createStereoPanner){const p=ax.createStereoPanner();p.pan.value=pan;g.connect(p);p.connect(out)}else g.connect(out);s.start(ax.currentTime+(o.delay||0),L[i]._off||0)}
 // bucles: se mantienen mientras alguien los pida en cada fotograma
 function loop(key,name,x,z,vol=1){const L=buf[name];if(!ax||!SFX.on||!L)return;const[gn]=at(x,z),v=(VOL[name]??1)*vol*gn;let l=loops[key];
  if(!l){if(v<.004||Object.keys(loops).length>8)return;const s=ax.createBufferSource(),g=ax.createGain();s.buffer=L[0];s.loop=true;g.gain.value=0;s.connect(g);g.connect(out);s.start(0,Math.random()*L[0].duration*.5);l=loops[key]={s,g,v:0}}
  l.seen=true;l.t=v}
 function tick(dt){for(const k in loops){const l=loops[k],t=l.seen&&SFX.on?l.t:0;l.seen=false;l.v+=(t-l.v)*Math.min(1,dt*7);l.g.gain.value=l.v;if(!t&&l.v<.004){try{l.s.stop()}catch(e){}delete loops[k]}}}
 return{sfx,loop,tick,buf}}
