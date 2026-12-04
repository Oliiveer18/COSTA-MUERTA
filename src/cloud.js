// copia de la partida en la nube del artefacto (privada para cada persona). Si no esta disponible, todo sigue en el navegador.
export function createCloud(onSave){
 let ref=null,ready=false,blocked=false,busy=false,pending=null,lastAt=0,lastSig='',timer=null,status='local';
 const sig=S=>JSON.stringify({...S,stamp:0,played:0,time:0,pos:null,hunger:0,hp:0});
 async function init(getLocal){try{if(!window.claude?.use)return;const[db,user]=await Promise.all([window.claude.use('db'),window.claude.use('user')]);if(!db||!user)return;const id=await user.id();if(!id)return;
   ref=db.doc('data/users/'+id+'/save');const snap=await ref.get();ready=true;status='nube';const d=snap.exists?JSON.parse(snap.data().json):null;if(d)onSave(d,getLocal,()=>blocked=true)}catch(e){ref=null;ready=false;status='local'}}
 async function flush(){clearTimeout(timer);timer=null;if(busy||!pending)return;const S=pending;pending=null;busy=true;try{await ref.set({json:JSON.stringify(S),stamp:S.stamp});lastSig=sig(S);lastAt=Date.now();status='nube'}catch(e){status='local';lastAt=Date.now()}busy=false;if(pending)timer=setTimeout(flush,15000)}
 function save(S,now){if(!ready||!ref||blocked)return;const same=sig(S)===lastSig;if(same&&!now&&Date.now()-lastAt<300000)return;pending=JSON.parse(JSON.stringify(S));const wait=now?0:Math.max(0,30000-(Date.now()-lastAt));if(wait===0)flush();else if(!timer)timer=setTimeout(flush,wait)}
 return{init,save,unblock(){blocked=false},get status(){return status}}}
