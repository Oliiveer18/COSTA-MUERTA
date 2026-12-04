// progresion: nivel del superviviente (habilidades, no toca el combate) y nivel de cada arma (con accesorios)
import {WEAPONS,ORDER} from './weapons.js';
export const MAXL=30,MAXW=10;
export const need=l=>120+70*l;
export const wneed=l=>Math.round(40*Math.pow(l,1.35));
export const BRANCHES={
 super:{n:'Superviviente',perks:{vigor:['Vigor','+12 de salud máxima'],estomago:['Estómago de hierro','El hambre baja un 20 % más despacio'],sanador:['Primeros auxilios','Cada botiquín cura 15 más'],sigilo:['Pasos suaves','Los muertos te detectan un 10 % más cerca']}},
 explora:{n:'Explorador',perks:{cerrajero:['Cerrajero','Abres cofres un 25 % antes'],olfato:['Olfato','Marca cofres en el mapa: I cercanos · II raros · III épicos'],carronero:['Carroñero','+15 % de materiales en los cofres'],conductor:['Conductor','La camioneta gasta un 15 % menos']}},
 lider:{n:'Líder',perks:{carisma:['Carisma','Quien recluta se une con +10 de lealtad'],mando:['Voz de mando','Tus compañeros aguantan un 10 % más'],reanimador:['Reanimador','Levantas a los caídos un 30 % antes'],logistica:['Logística','El refugio y las zonas producen un 15 % más']}}};
export const PERK=Object.fromEntries(Object.values(BRANCHES).flatMap(b=>Object.entries(b.perks)));
export const ACC={mira:['Mira óptica','Menos dispersión y más alcance'],cargador:['Cargador ampliado','+40 % de balas por cargador'],empu:['Empuñadura','Mucho menos retroceso'],laser:['Láser','Puntero y retícula al apuntar']};
export const noAcc=(w,a)=>WEAPONS[w].launch&&a!=='mira'&&a!=='empu';
export const fresh=()=>({xp:0,plv:1,sp:0,perks:{},wx:{},att:{},acc:{mira:0,cargador:0,empu:0,laser:0},plans:0,chests:{}});
// partidas anteriores: el nivel se calcula segun lo ya hecho; no se pierde nada
export function migrate(d,S){if(d.xp!==undefined)return S;Object.assign(S,fresh());let xp=Math.min(d.kills||0,1500)*4+(d.roster?.length||0)*120+(d.ch>=10||d.ch===undefined?700:(d.ch||0)*80);
 for(const k in d.isles||{})for(const r of d.isles[k].regions){xp+=r.nests.filter(v=>v).length*150+(r.boss?600:0)+(r.done?500:0)+(r.seen?100:0)}
 while(S.plv<MAXL&&xp>=need(S.plv)){xp-=need(S.plv);S.plv++;S.sp++}S.xp=Math.round(xp);
 const mira=d.up?.mira||0;for(const w of S.weapons||[])S.wx[w]={l:Math.min(MAXW,1+mira*2+(S.laser?.[w]?1:0)),x:0};if(S.up)S.up.mira=0;return S}
export function createProgress(A,game){
 const S=()=>game.S,cache={};
 const W=k=>S().wx[k]||(S().wx[k]={l:1,x:0});
 const att=k=>S().att[k]||(S().att[k]={});
 const has=(k,a)=>a==='laser'?!!S().laser[k]:!!att(k)[a];
 const slots=k=>Math.min(4,Math.floor(W(k).l/2)),used=k=>Object.keys(ACC).filter(a=>has(k,a)).length;
 function stats(k){const l=W(k).l,m=has(k,'mira'),c=has(k,'cargador'),e=has(k,'empu'),sig=k+l+(m?'m':'')+(c?'c':'')+(e?'e':'');let s=cache[sig];if(s)return s;const b=WEAPONS[k],n=l-1;
  return cache[sig]={...b,id:k,lvl:l,dmg:b.dmg*(1+n*.025),rel:b.rel*(1-n*.025),spread:b.spread*(1-n*.035)*(m?.7:1)*(e?.85:1),kick:b.kick*(1-n*.035)*(e?.65:1),shake:b.shake*(1-n*.035)*(e?.65:1),mag:Math.round(b.mag*(1+n*.02)*(c?1.4:1)),range:b.range*(m?1.12:1),ef:b.ef*(m?1.2:1)}}
 function weaponXp(k,n){if(!k||!WEAPONS[k])return;const w=W(k);if(w.l>=MAXW)return;w.x+=n;while(w.l<MAXW&&w.x>=wneed(w.l)){w.x-=wneed(w.l);w.l++;A.ui.toast(WEAPONS[k].n+' sube a nivel '+w.l+(w.l%2===0&&w.l<=8?' · nuevo hueco de accesorio':''));A.play('F1_equip',.5)}}
 function addXp(n){const s=S();if(!game.started||s.plv>=MAXL)return;s.xp+=n;let up=0;while(s.plv<MAXL&&s.xp>=need(s.plv)){s.xp-=need(s.plv);s.plv++;s.sp++;up++}A.ui.xp(n);if(up){A.ui.banner('Nivel '+s.plv,'Tienes '+s.sp+(s.sp===1?' punto':' puntos')+' de habilidad · Pausa → Personaje');A.play('F1_rel3',.7)}}
 const perk=k=>S().perks[k]||0;
 function learn(k){const s=S();if(!PERK[k]||s.sp<1||perk(k)>=3)return false;s.sp--;s.perks[k]=perk(k)+1;if(k==='vigor')A.H.hp+=12;if(k==='mando')for(const h of A.humans.team()){h.max=Math.round(h.max*1.1)}game.save();return true}
 const canInstall=(k,a)=>!has(k,a)&&!noAcc(k,a)&&S().acc[a]>0&&used(k)<slots(k);
 function install(k,a){if(!canInstall(k,a))return false;S().acc[a]--;if(a==='laser')S().laser[k]=true;else att(k)[a]=true;A.play('F1_equip',.6);game.save();return true}
 function uninstall(k,a){if(!has(k,a))return;if(a==='laser')delete S().laser[k];else delete att(k)[a];S().acc[a]++;S().mags[k]=Math.min(S().mags[k]??0,stats(k).mag);game.save()}
 return{W,has,slots,used,stats,weaponXp,addXp,perk,learn,canInstall,install,uninstall}}
