const game=document.querySelector('#room-game');
const status=document.querySelector('#room-status');
const rank=document.querySelector('#room-ranking');
const invite=new URLSearchParams(location.search).get('sala')?.toUpperCase()||'';
const validCode=code=>/^[A-F0-9]{12}$/.test(code);
const label={reto:'Te tengo fe',bloqueo:'Cortacircuito',escudo:'Paraguas'};
const messages={
 AUTH_REQUIRED:'Entra con tu cuenta para jugar con tus amigos.',
 INVALID_ROOM:'No encontramos esa sala. Revisa el código.',
 NOT_IN_ROOM:'Confirma tu apodo y poder para entrar.',
 ROOM_FULL:'La sala ya tiene seis jugadores.',
 ROOM_CLOSED:'La sala se cerró o ya comenzó.',
 NEED_PLAYERS:'Necesitas al menos tres jugadores.',
 ROUND_CLOSED:'La ronda ya cambió.',
 NAME_TAKEN:'Ese apodo ya está en la sala.',
 ROOM_UNAVAILABLE:'Las salas no están disponibles en este momento.',
 RATE_LIMIT:'Espera un minuto antes de crear o entrar a otra sala.'
};
const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const initial=game.innerHTML;
const transport=window.CachasteRoomTransport;
const storageKey='cachaste-friend-room-v1';
let state=null, signature='', busy=false, offset=0, failures=0;
function remember(code){
 try{sessionStorage.setItem(storageKey,code);}catch{}
}
function remembered(){
 try{return sessionStorage.getItem(storageKey);}catch{return null;}
}
function roomUrl(code){return (transport?.pagePath||'/sala.html')+(validCode(code)?'?sala='+code:'');}
function notice(message=''){if(status.textContent!==message)status.textContent=message;}
function signIn(){
 const code=state?.code||(validCode(invite)?invite:game.querySelector('[name="code"]')?.value.trim().toUpperCase());
 const link=document.createElement('a');
 link.href=transport?.accountUrl||'/cuenta.html?'+new URLSearchParams({next:roomUrl(code)});
 link.textContent='Entrar con mi cuenta';
 status.replaceChildren(document.createTextNode(messages.AUTH_REQUIRED+' '),link);
}
async function rpc(action,data={}){
 if(transport)return transport.call(action,data);
 const r=await fetch('/api/friend-room',{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json','x-cachaste-request':'1'},
  body:JSON.stringify({action,data})});
 const result=await r.json();
 if(!r.ok)throw Error(result.error||'SERVICE_UNAVAILABLE');
 return result;
}
function render(model){
 const received=Date.parse(model.serverTime);
 if(Number.isFinite(received))offset=received-Date.now();
 const next=JSON.stringify({...model,serverTime:null});
 state=model;
 if(signature===next)return;
 const focused=game.contains(document.activeElement);
 signature=next;
 const board='<ul class="room-board" aria-label="Marcador">'+model.board.map(p=>
  '<li><strong>'+escape(p.nickname)+(p.seat===model.seat?' · Tú':'')+'</strong><span class="room-score">'+
  (p.place?'Puesto '+p.place+' · +' + p.rankingPoints+' ranking':p.score+' pts')+'</span></li>').join('')+'</ul>';
 if(model.phase==='lobby'){
  game.innerHTML='<section class="room-card"><h2>Sala '+model.code+'</h2><p>'+model.board.length+' de 6 jugadores</p>'+board+
   '<div class="room-actions"><button data-action="copy">Copiar invitación</button>'+
   (model.isHost?'<button data-action="start" '+(model.board.length<3?'disabled':'')+'>Empezar partida</button>':'')+
   '</div><p>'+(model.isHost?'Pueden empezar desde tres.':'Esperando a quien creó la sala.')+'</p></section>';
 }else if(model.phase==='powers'){
  const options=model.board.filter(p=>model.power==='escudo'?p.seat===model.seat:p.seat!==model.seat);
  game.innerHTML='<section class="room-card"><h2>Ronda '+model.round+' de 5</h2><p class="room-timer" data-timer></p>'+board+
   (model.powerReady?'<p>Jugada guardada. Esperando a la sala.</p>':
    '<h3>'+escape(model.used?'Tu poder ya se usó':label[model.power])+'</h3><div class="room-actions">'+
    (model.used?'':options.map(p=>'<button data-action="power" data-target="'+p.seat+'">'+
     (model.power==='escudo'?'Activar Paraguas':'Enviar a '+escape(p.nickname))+'</button>').join(''))+
    '<button class="room-secondary" data-action="power">Seguir sin poder</button></div>')+'</section>';
 }else{
  const q=model.question;
  const scored=model.phase!=='answer';
  const passage=q?.passage?'<div class="room-data"><strong>'+escape(q.passage.title)+'</strong>'+
   (q.passage.paragraphs||[]).map(p=>'<p>'+escape(p)+'</p>').join('')+'</div>':'';
  const visual=q?.visual?'<div class="room-data">'+(window.CachasteDailyVisual?.(q)||'')+'</div>':'';
  const options=q?.options?.map((option,i)=>{
   const cls=[i===model.choice?'is-selected':'',scored&&q.answer===i?'is-right':''].join(' ');
   const votes=scored?' · '+(model.votes?.[i]||0)+' votos':'';
   return '<button class="'+cls+'" data-action="answer" data-choice="'+i+'" '+(scored||model.choice!==null?'disabled':'')+
    '>'+String.fromCharCode(65+i)+'. '+escape(option)+votes+'</button>';
  }).join('')||'';
  const effects=(model.effects||[]).map(e=>'<li>'+escape(e.from)+' usó '+escape(label[e.power])+
   (e.from===e.to?'':' sobre '+escape(e.to))+' · '+(e.applied?'aplicado':'sin efecto, conserva el poder')+'</li>').join('');
  game.innerHTML='<section class="room-card"><h2>'+(model.phase==='finished'?'Resultado final':'Ronda '+model.round+' de 5')+
   '</h2><p class="room-timer" data-timer></p><h3>'+escape(q?.prompt)+'</h3>'+passage+visual+
   '<div class="room-options">'+options+'</div>'+
   (scored?'<p><strong>Así se resolvía</strong><br>'+escape(q?.explanation)+'</p>'+(effects?'<ul>'+effects+'</ul>':''):
    model.choice!==null?'<p>Respuesta guardada. Esperando a la sala.</p>':'')+
   board+(model.phase==='finished'?'<button data-action="new">Nueva sala</button>':'')+'</section>';
 }
 if(focused)game.querySelector('button:not(:disabled)')?.focus({preventScroll:true});
 updateClock();
}
function updateClock(){
 const timer=game.querySelector('[data-timer]');
 if(!timer||!state)return;
 const seconds=Math.max(0,Math.ceil((Date.parse(state.deadline)-Date.now()-offset)/1000));
 timer.textContent=state.phase==='finished'?'':seconds+' s';
}
async function send(action,data){
 if(busy)return;
 busy=true;
 try{
  const result=await rpc(action,data);
  failures=0;
  if(action==='ranking'){
   rank.innerHTML='<p>Tus puntos esta semana: '+result.myPoints+'</p>'+
    (result.entries.length?'<ol>'+result.entries.map(p=>'<li>'+escape(p.nickname)+' · '+p.points+' pts</li>').join('')+'</ol>':
     '<p>Todavía no hay jugadores visibles en el ranking.</p>');
  }else{
   remember(result.code);
   if(location.search!=='?sala='+result.code)history.replaceState(null,'',roomUrl(result.code));
   render(result);
  }
  notice();
 }catch(error){
  if(error.message==='AUTH_REQUIRED'){signIn();failures=3;}
  else if(action!=='state'||++failures===3)notice(messages[error.message]||'Hubo un problema de conexión. Intenta nuevamente.');
  if(action==='state'&&['INVALID_ROOM','NOT_IN_ROOM','ROOM_CLOSED'].includes(error.message)){
   showForm(data.code);
   state=null;
  }
 }finally{busy=false;}
}
function showForm(code=''){
 signature='';
 game.innerHTML=initial;
 if(validCode(code))game.querySelector('[name="code"]').value=code;
}
game.addEventListener('submit',event=>{
 event.preventDefault();
 const data=new FormData(event.target);
 const action=event.submitter?.value==='join'?'join':'create';
 send(action,{nickname:data.get('nickname'),power:data.get('power'),code:data.get('code').trim().toUpperCase()});
});
document.addEventListener('click',async event=>{
 const button=event.target.closest('button[data-action]');
 if(!button)return;
 const action=button.dataset.action;
 if(action==='ranking'){send(action,{});return;}
 if(action==='new'){state=null;remember('');history.replaceState(null,'',roomUrl(''));showForm();notice();return;}
 if(!state)return;
 if(action==='copy'){
  const link=transport?.inviteUrl?.(state.code)||new URL(roomUrl(state.code),location.origin).href;
  try{await navigator.clipboard.writeText(link);notice('Enlace copiado.');}
  catch{notice('Comparte este enlace: '+link);}
  return;
 }
 const data={code:state.code,round:state.round};
 if(button.dataset.target)data.target=Number(button.dataset.target);
 if(button.dataset.choice!==undefined)data.choice=Number(button.dataset.choice);
 send(action,data);
});
if(validCode(invite))showForm(invite);
if(validCode(invite)&&invite===remembered())send('state',{code:invite});
setInterval(()=>{
 updateClock();
 if(state&&state.phase!=='finished'&&failures<3&&!document.hidden)send('state',{code:state.code});
},1500);
document.addEventListener('visibilitychange',()=>{
 if(state&&!document.hidden){failures=0;send('state',{code:state.code});}
});
