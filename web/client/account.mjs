import{captureCampaign}from'./campaign-attribution.mjs';
import{getWebClient,nextLearningPage,startGoogleSignIn,finishAuthReturn}from'./auth.mjs';
import{PLANS}from'../shared/config.mjs';
import{basicQuotaSummary}from'./basic-quota.mjs';
import{renderBasicQuotaSummary}from'./basic-quota-view.mjs';
import{initPwa,installPwa,serviceWorkerMessage}from'./shell.mjs';
import{isRecoveryReturn}from'./recovery-flow.mjs';
import{mountRecoveryPage}from'./recovery-page.mjs';
if(isRecoveryReturn(location)){
 mountRecoveryPage({root:document.getElementById('account-root'),status:document.getElementById('account-status')});
}else{
captureCampaign(location.search);
const root=document.getElementById('account-root'),status=document.getElementById('account-status');
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=x=>new Intl.NumberFormat('es-CL',{style:'currency',currency:'CLP',maximumFractionDigits:0}).format(x);
const messages={COMPLIMENTARY_ACCESS:'Tu acceso de tester es gratuito. No necesitas contratar una suscripción ni ingresar una tarjeta.',TEST_BUYER_EMAIL_REQUIRED:'Ingresa el correo exacto de una cuenta de prueba entregado por Mercado Pago.',NOT_TEST_SELLER:'La cuenta vendedora no pudo verificarse como cuenta de prueba.',CHECKOUT_ALREADY_FINISHED:'Esta solicitud ya fue completada. Actualiza los resultados de prueba.',GOOGLE_NOT_READY:'El acceso con Google está preparado, pero aún falta autorizar el proveedor y su retorno seguro. No se ha creado una cuenta.',AUTH_RETURN_CANCELLED:'El acceso fue cancelado. Puedes volver a intentarlo.',AUTH_RETURN_INVALID:'El enlace de acceso venció o se abrió en otro navegador. Vuelve a iniciar sesión desde aquí.',AUTH_REDIRECT_DENIED:'No pudimos validar el destino de acceso. Vuelve a intentarlo.',AUTH_REQUIRED:'Inicia sesión para continuar.',BILLING_NOT_READY:'Las suscripciones todavía están en preparación. Los cobros siguen desactivados.',CHECKOUT_PENDING:'Tu solicitud anterior sigue en revisión. Actualiza el acceso antes de crear otra.',TRIAL_ALREADY_USED:'La prueba gratuita ya fue utilizada o reservada para esta cuenta. Puedes elegir el plan mensual sin prueba.',PLAN_NOT_READY:'Este plan todavía no está habilitado por el responsable.',SERVICE_UNAVAILABLE:'No logramos conectar. Vuelve a intentarlo cuando tengas conexión.',SYNC_UNAVAILABLE:'No logramos sincronizar. Conservamos el avance de este dispositivo.',QA_ADMIN_REQUIRED:'Tu cuenta aún no está autorizada para pruebas de Mercado Pago.',ORIGIN_NOT_ALLOWED:'Abre la prueba desde el sitio oficial de ¿Cachaste?.',PROVIDER_CHECKOUT_FAILED:'Mercado Pago no pudo iniciar la suscripción de prueba.',TEST_CONFIG_MISSING:'Falta completar la configuración del entorno de prueba.'};
let basicSummary=null;
let config,sdk,account=null,billing={ready:false,trialAvailable:false},busy=false,qaState=null,qaCheckout=null,qaPayment=null,recovering=location.search.includes('recovery=1');
const qaDraft={email:'',payerId:'',plan:'MONTHLY_TRIAL',paymentId:''};
const qaPlans={MONTHLY_TRIAL:'Mensual · 7 días gratis',WEEKLY:'Semanal · $2.490',MONTHLY:'Mensual · $7.990',YEARLY:'Anual · $64.990'};
const qaSandboxPath='/api/billing/sandbox';
const qaNumericId=/^[1-9]\d{0,18}$/;
const canUseQa=()=>account?.isAdmin===true&&new URLSearchParams(location.search).get('qa')==='mp';
messages.INVALID_PLAN_CHECKOUT_URL='El servidor no devolvió un enlace válido para el plan de prueba.';
messages.PAYMENT_NOT_VERIFIED='Mercado Pago no confirmó un pago sandbox elegible para este comprador y plan.';
messages.PAYMENT_SUBSCRIPTION_NOT_MATCHED='Mercado Pago todavía no confirmó la factura de este pago en la suscripción.';
messages.SUBSCRIPTION_ALREADY_ACTIVE='Ya tienes acceso vigente o una suscripción que se renueva. Revisa su estado en Mi cuenta.';
messages.PAYER_COLLECTOR_CONFLICT='Mercado Pago rechazó el correo del vendedor como comprador. Usa una cuenta de ¿Cachaste? con otro correo para suscribirte.';
messages.OWNERSHIP_REQUIRED='Falta registrar la evidencia de titularidad del comprador de prueba.';
const accountQuery=()=>new URLSearchParams(location.search);
const checkoutReturned=accountQuery().get('checkout')==='return';
const profilePath='/app/competencia.html?manage=profile#perfil';
let emailMode='login',emailDraft='';
async function request(body,url='/api/billing',method='POST',signal){
 const{data:{session}}=sdk?await sdk.auth.getSession():{data:{session:null}};
 const res=await fetch(url,{method,signal,headers:{'content-type':'application/json','x-cachaste-request':'1',...(session?{authorization:'Bearer '+session.access_token}:{})},...(body!==undefined?{body:JSON.stringify(body)}:{})});
 const data=await res.json();if(!res.ok)throw Error(data.error||'SERVICE_UNAVAILABLE');return data;
}
async function clearBrowserAccess(){await serviceWorkerMessage({type:'PURGE_PRIVATE'});const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000);try{await fetch('/api/session',{method:'DELETE',headers:{'x-cachaste-request':'1'},signal:controller.signal});}catch{}finally{clearTimeout(timer);}}
async function connect(verifyPayments=false){
 const{data:{session},error}=await sdk.auth.getSession();if(error)throw error;
 if(!session){basicSummary=null;account=null;if(navigator.onLine!==false)await clearBrowserAccess();return;}
 let reconciliationDelayed=false;
 if(verifyPayments&&(billing.managementReady||billing.ready)){
  try{await request({action:'refresh'},'/api/billing','POST',AbortSignal.timeout(8000));}catch{reconciliationDelayed=true;}
 }
 const checked=await request({},'/api/session');
 if(!checked.offlineLicense)await serviceWorkerMessage({type:'PURGE_PRIVATE'});
 await initPwa(checked.offlineLicense);
 account=await request(undefined,'/api/session','GET');
 basicSummary=null;
 if(config?.basicEnabled===true&&account?.access?.active!==true){
  try{basicSummary=await basicQuotaSummary({accessToken:session.access_token});}catch{basicSummary=null;}
 }
 if(reconciliationDelayed)notice('Tu cuenta está disponible. Mercado Pago aún no responde. Puedes actualizar tu acceso más tarde.');
 else if(verifyPayments&&checkoutReturned&&!account?.access?.active)notice('Estamos esperando la confirmación del pago. Puedes consultar el estado en Actualizar mi acceso.');
}
function notice(text){status.textContent=text;}
function verifiedQaLink(result,payerId){
 const invalid=()=>Error('INVALID_PLAN_CHECKOUT_URL');
 if(result?.mode!=='sandbox'||result.productionEnabled!==false||result.checkoutMode!=='hosted_plan'||
    result.payerId!==payerId||!result.providerPlanId||typeof result.checkoutUrl!=='string')throw invalid();
 let url;
 try{url=new URL(result.checkoutUrl);}catch{throw invalid();}
 if(url.protocol!=='https:'||url.username||url.password||url.port||
    !['mercadopago.cl','www.mercadopago.cl','mercadopago.com','www.mercadopago.com','www.mercadopago.com.ar'].includes(url.hostname)||
    url.pathname!=='/subscriptions/checkout'||url.searchParams.has('preapproval_id'))throw invalid();
 const plans=url.searchParams.getAll('preapproval_plan_id');
 if(plans.length!==1||plans[0]!==result.providerPlanId)throw invalid();
 return result.checkoutUrl;
}
function qaPanel(){
 const options=Object.entries(qaPlans).map(([id,label])=>'<option value="'+id+'" '+(id===qaDraft.plan?'selected':'')+'>'+label+'</option>').join('');
 const link=qaCheckout?.adminId===account.user.id
  ?'<p id="mp-qa-link"><a class="text-link" href="'+esc(qaCheckout.url)+'" target="_blank" rel="noopener noreferrer">Abrir enlace sandbox del plan</a><br>Completa la prueba con la cuenta compradora QA.</p>':'';
 const payment=qaPayment?.adminId===account.user.id
  ?'<div id="mp-qa-payment"><p>Pago sandbox '+esc(qaPayment.paymentId)+' verificado. Suscripción '+esc(qaPayment.subscriptionId)+'.</p>'+
   (qaPayment.reconciled?'<p>Conciliación sandbox registrada.</p>':'<button type="button" class="secondary" data-action="mp-qa-reconcile">Conciliar pago de prueba</button>')+'</div>':'';
 const results=qaState?'<p>Vendedor y planes de prueba verificados. '+(qaState.webhookConfigured?'Webhooks configurados.':'Falta la firma de webhooks de la aplicación de prueba.')+'</p>'+
  qaState.subscriptions.filter(s=>s.provider_id).map(s=>'<article><p>'+esc(s.plan)+' · '+esc(s.snapshot?.status||'pendiente')+'</p><button type="button" class="secondary" data-qa-cancel="'+esc(s.provider_id)+'">Cancelar suscripción de prueba</button></article>').join('')+
  '<button type="button" class="secondary" data-action="mp-qa-refresh">Actualizar resultados de prueba</button>':'';
 return '<section class="account-card" id="mp-qa"><span class="eyebrow">Solo administración · Pruebas</span><h2>Checkout Mercado Pago QA</h2>'+
  '<p>Solo cuentas de prueba. Los resultados se guardan separados del acceso real de estudiantes.</p>'+
  '<button type="button" class="secondary" data-action="mp-qa-status">Verificar configuración y suscripciones</button>'+
  '<label>Plan de prueba<select id="mp-qa-plan" data-qa-field="plan">'+options+'</select></label>'+
  '<label>ID de la cuenta compradora de prueba<input data-qa-field="payerId" inputmode="numeric" maxlength="19" autocomplete="off" value="'+esc(qaDraft.payerId)+'"></label>'+
  '<button type="button" data-action="mp-qa-link">Obtener enlace por ID</button>'+link+
  '<label>ID del pago de prueba<input data-qa-field="paymentId" inputmode="numeric" maxlength="19" autocomplete="off" value="'+esc(qaDraft.paymentId)+'"></label>'+
  '<button type="button" class="secondary" data-action="mp-qa-lookup">Verificar pago de prueba</button>'+payment+
  '<label>Correo real de la cuenta compradora de prueba<input id="mp-qa-email" data-qa-field="email" type="email" autocomplete="off" value="'+esc(qaDraft.email)+'" placeholder="Correo entregado por Mercado Pago" required></label>'+
  '<button type="button" data-action="mp-qa">Abrir checkout de prueba</button>'+results+'</section>';
}
function emailForm(){
 const email='<label>Correo electrónico<input name="email" type="email" autocomplete="email" maxlength="254" value="'+esc(emailDraft)+'" required></label>';
 const back='<button type="button" class="text-button" data-action="login-form">Volver a iniciar sesión</button>';
 if(emailMode==='confirm')return '<section aria-labelledby="confirm-heading"><h2 id="confirm-heading">Confirma tu correo</h2><p>Ingresa el código que enviamos a '+esc(emailDraft)+'.</p><form id="verify-signup-form"><label>Código del correo<input name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6,10}" maxlength="10" required></label><button type="submit">Verificar correo</button><button type="button" class="secondary" data-action="resend-signup">Reenviar código</button>'+back+'</form></section>';
 if(emailMode==='signup')return '<section aria-labelledby="signup-heading"><h2 id="signup-heading">Registro con correo</h2><form id="signup-form">'+email+'<label>Contraseña nueva<input name="password" type="password" autocomplete="new-password" minlength="12" required></label><p class="legal-note">Usa al menos 12 caracteres.</p><button type="submit">Crear mi cuenta</button>'+back+'</form></section>';
 return '<form id="login-form">'+email+'<label>Contraseña<input name="password" type="password" autocomplete="current-password" required></label><button type="submit">Entrar a mi cuenta <span>→</span></button><button type="button" data-action="signup-form" class="secondary">Crear mi cuenta</button><button type="button" data-action="reset" class="text-button">Recuperar contraseña</button></form>';
}
function changeEmailMode(mode){
 emailDraft=root.querySelector('input[name=email]')?.value.trim()||emailDraft;
 emailMode=mode;
 render();
 root.querySelector('#signup-form input, #login-form input, #verify-signup-form input')?.focus();
}
async function work(fn){if(busy)return;const loginDraft=Array.from(root.querySelectorAll('#login-form input'),x=>[x.name,x.value]);busy=true;root.setAttribute('aria-busy','true');root.querySelectorAll('button').forEach(b=>b.disabled=true);try{notice('');await fn();}catch(e){notice(messages[e.message]||(/Invalid login credentials/i.test(e.message)?'Revisa tu correo y contraseña.':/rate.limit/i.test(e.message)?'Espera unos minutos antes de volver a intentarlo.':'No pudimos completar la operación. Reinténtalo.'));}finally{busy=false;render();if(!account)for(const[name,value]of loginDraft){const input=root.querySelector('#login-form input[name="'+name+'"]');if(input)input.value=value;}}}
function plans({required=false,pending=false}={}){
 const complimentary=account?.access?.accessSource==='admin'||account?.complimentary?.active===true;
 const basicReady=config?.basicEnabled===true;
 const heading=required
  ?'<h1 id="plans-title" tabindex="-1">'+(pending?'Tu suscripción está en revisión':'Elige tu plan')+'</h1><p class="access-state">Necesitas una suscripción vigente para entrar a tu preparación. Conoce los planes disponibles.</p>'
  :'<h2 id="plans-title" tabindex="-1">Planes Premium</h2><p>Rinde ensayos completos y amplía tu práctica en las cinco asignaturas.</p>'+
   (pending?'<p class="access-state">Tu suscripción está en revisión. Puedes seguir practicando con Básico.</p>':'');
 const cards=Object.entries(PLANS).map(([id,plan])=>{
  const cadence={semanal:'semana',mensual:'mes',anual:'año'}[id];
  const label=complimentary?'Acceso gratuito vigente':pending?'Esperando confirmación':billing.ready?'Elegir '+plan.name.toLowerCase():'Ver estado de apertura';
  const description=id==='mensual'&&billing.trialAvailable&&!account?.trialUsed
   ?'7 días gratis y luego $7.990 al mes. Sujeto a elegibilidad.'
   :{semanal:'Para una semana de práctica enfocada.',mensual:'Avanza a tu ritmo, un ratito cada día.',anual:'Tu preparación durante todo un año.'}[id];
  return '<article class="price-card '+(id==='mensual'?'featured':'')+'">'+(id==='mensual'?'<span class="price-tag">Elige tu mes de preparación</span>':'')+
   '<h3>'+plan.name+'</h3><p class="price">'+money(plan.amount)+'<small> / '+cadence+'</small></p><p>'+esc(description)+
   '</p><ul><li>Las cinco asignaturas</li><li>Ensayos PAES completos</li><li>Rankings y duelos</li></ul><button type="button" data-plan="'+id+'" '+
   (complimentary||pending?'disabled':'')+'>'+label+'</button></article>';
 }).join('');
 const status=!billing.ready?'<p class="opening-note">Estamos preparando la apertura. La contratación todavía no está habilitada y no se realizarán cobros.</p>':
  '<p class="legal-note">La suscripción se renueva hasta que la canceles. Revisa el monto y las condiciones en el checkout oficial de Mercado Pago.</p>';
 const basic=basicReady?'<article class="price-card" style="order:-2"><h3>Plan Básico</h3><p class="price">Gratis</p><p>Sin tarjeta. Aprende y comprueba cómo funciona ¿Cachaste?.</p><ul><li>3 etapas al día por materia</li><li>1 diagnóstico por materia, una sola vez</li><li>1 ensayo Express diario</li><li>2 duelos diarios</li><li>Progreso y rankings</li></ul><button type="button" data-action="basic">Empezar gratis</button></article>':'';
 const trial=billing.trialAvailable&&!account?.trialUsed?'<p class="legal-note"><strong>Recuerda: tienes 7 días de Premium gratis.</strong> Requiere tarjeta. Al terminar la prueba comienza el plan mensual de $7.990, salvo que canceles antes. Los planes semanal y anual también están disponibles para contratación directa.</p>':'';
 return '<section class="account-plans" id="planes"><div class="section-heading">'+heading+'</div><div class="price-grid">'+basic+cards+'</div>'+trial+status+'</section>';
}
function subscriptionRows(){
 return (account?.subscriptions||[]).map(s=>'<article><h2>Plan '+esc(s.plan)+'</h2><p>Estado: '+
  esc({authorized:account.access?.active?'activo':'pendiente de confirmación',pending:'pendiente',paused:'pausado',cancelled:'renovación cancelada',canceled:'renovación cancelada'}[s.status]||s.status)+
  '</p>'+(s.paidUntil?'<p>Período pagado hasta '+esc(new Date(s.paidUntil).toLocaleDateString('es-CL'))+'</p>':'')+
  (s.renews?'<button class="secondary" type="button" data-cancel="'+esc(s.id)+'">Cancelar renovación</button>':'')+'</article>').join('');
}
const accountActions=()=>'<button type="button" class="secondary" data-action="refresh">Actualizar mi acceso</button>'+
 '<a class="text-link" href="'+profilePath+'">Perfil, privacidad y eliminación</a><button type="button" class="text-button" data-action="signout">Cerrar sesión</button>';
function render(){if(!config)return;
 const active=account?.access?.active===true,user=account?.user;
 const email=user?'<p class="account-email">'+esc(user.email)+'</p>':'';
 if(recovering&&user){
  root.innerHTML='<section class="account-card"><h1>Elige tu nueva contraseña.</h1><form id="recovery-form"><label>Nueva contraseña<input name="password" type="password" minlength="12" autocomplete="new-password" required></label><label>Repite tu contraseña<input name="repeat" type="password" minlength="12" autocomplete="new-password" required></label><button type="submit">Guardar contraseña</button></form></section>';
 }else if(user&&accountQuery().get('reauth')==='google'){
  root.innerHTML='<section class="account-card"><h1>Confirma tu acceso con Google</h1><p>Vuelve a elegir tu cuenta para confirmar la eliminación.</p><button type="button" class="google-signin" data-action="google">Confirmar con Google</button></section>';
 }else if(!user){
  const registering=emailMode!=='login';
  const title=registering?(config.basicEnabled===true?'Crea tu cuenta gratis':'Crea tu cuenta'):'Tu preparación comienza aquí.';
  const introduction=location.hash==='#planes'?'Entra a tu cuenta para revisar los planes Premium.':registering&&config.basicEnabled===true?'Practica para la PAES y guarda tu avance. El Plan Básico es gratis y no pide tarjeta.':'Tu progreso educativo web se guarda en tu cuenta.';
  root.innerHTML='<section class="account-card"><h1>'+title+'</h1><p>'+introduction+'</p><button type="button" class="google-signin" data-action="google" aria-describedby="google-status"><img src="/icons/google-g.png" alt="" width="20" height="20"> Continuar con Google</button><p id="google-status" class="legal-note">'+
   (config.googleAuthEnabled&&config.authReturnReady?'Usa tu cuenta de Google para entrar o registrarte.':'Acceso con Google en preparación. Aún no está habilitado.')+
   '</p>'+(emailMode==='confirm'?'':'<div class="auth-divider"><span>'+(registering?'o regístrate con tu correo':'o entra con tu correo')+'</span></div>')+emailForm()+'<p class="legal-note">'+(config.basicEnabled===true?'Puedes empezar con Básica sin tarjeta y contratar Premium cuando quieras.':'El acceso educativo y competitivo requiere una suscripción vigente.')+' <a href="/privacidad.html">Privacidad</a> · <a href="/condiciones.html">Condiciones</a></p></section>';
 }else{
  const rows=subscriptionRows();
  const subscriptions=rows?'<section class="account-subscriptions" aria-label="Mis suscripciones">'+rows+'</section>':'';
  if(active){
   const administrator=account.access?.accessSource==='admin';
   const complimentary=administrator?'<section class="account-card"><h2>Acceso de administrador</h2><p>Tu acceso es gratuito, permanente e ilimitado.</p></section>':account.complimentary?.active
    ?'<section class="account-card"><h2>Tu año gratuito de tester</h2><p>Tu acceso es gratuito hasta '+esc(new Date(account.complimentary.validUntil).toLocaleDateString('es-CL'))+'. No tiene renovación automática ni requiere tarjeta.</p></section>':'';
   root.innerHTML='<section class="account-card"><span class="eyebrow">Tu cuenta de ¿Cachaste?</span><h1>Sigamos desde donde quedaste.</h1>'+email+
    '<p class="access-state">Tu acceso está verificado.</p><div class="account-actions"><a class="primary-button" href="'+nextPage()+'">Continuar mi preparación <span>→</span></a>'+accountActions()+'</div></section>'+subscriptions+complimentary+(administrator?'':plans());
  }else{
   const pending=account.subscriptions?.some(s=>s.renews===true);
   const basicReady=config.basicEnabled===true;
   const welcome=basicReady?'<section class="account-card"><h1 id="study-title" tabindex="-1">Tu preparación PAES está lista</h1><p>Elige una asignatura y empieza a practicar con tu Plan Básico.</p><div class="account-actions"><button type="button" data-action="basic">Ir a mi práctica gratis</button><a class="text-link" href="#planes">Comparar planes Premium</a></div></section>':'';
   const quotas=basicReady?(basicSummary?renderBasicQuotaSummary(basicSummary):'<section class="account-card"><h2>Tu Básica</h2><p>No pudimos consultar tus cupos. Reintenta actualizar tu acceso.</p></section>'):'';
   root.innerHTML=welcome+quotas+plans({required:!basicReady,pending})+subscriptions+'<section class="account-card"><h2>Tu cuenta</h2>'+email+
    '<div class="account-actions">'+accountActions()+'</div></section>';
  }
  if(account.isAdmin===true)root.insertAdjacentHTML('beforeend','<section class="account-card"><h2>Ventas y comisiones</h2><p>Exporta el registro verificado por días de Chile. Este reporte no reemplaza los documentos tributarios.</p><form id="sales-form"><label>Desde<input name="from" type="date" required></label><label>Hasta<input name="to" type="date" required></label><button type="submit">Descargar CSV</button></form></section>');
  if(canUseQa())root.insertAdjacentHTML('beforeend',qaPanel());
 }
 root.setAttribute('aria-busy','false');
}
function nextPage(){return nextLearningPage(location.search);}
function openProfile(){
 if(!account?.user||accountQuery().get('manage')!=='profile')return false;
 location.assign(profilePath);
 return true;
}
function enterAccount(){
 if(!account?.user||openProfile())return;
 if(account.access?.active){location.assign(nextPage());return;}
 const showPlans=config.basicEnabled!==true||location.hash==='#planes'||checkoutReturned;
 if(showPlans&&location.hash!=='#planes')history.replaceState(null,'',location.pathname+location.search+'#planes');
 requestAnimationFrame(()=>document.getElementById(showPlans?'plans-title':'study-title')?.focus());
}
root.addEventListener('input',e=>{
 const field=e.target.dataset.qaField;
 if(!field)return;
 qaDraft[field]=e.target.value;
 if(field!=='email'){
  qaPayment=null;
  root.querySelector('#mp-qa-payment')?.remove();
 }
 if(field==='plan'||field==='payerId'){
  qaCheckout=null;
  root.querySelector('#mp-qa-link')?.remove();
 }
});
root.addEventListener('submit',e=>{e.preventDefault();const values=new FormData(e.target);work(async()=>{
 if(e.target.id==='login-form'){
  emailDraft=String(values.get('email')).trim();
  const {error}=await sdk.auth.signInWithPassword({email:emailDraft,password:values.get('password')});
  if(error?.code==='email_not_confirmed'){
   emailMode='confirm';
   notice('Confirma tu correo para entrar. Puedes pedir otro código si lo necesitas.');
   return;
  }
  if(error)throw error;
  await connect(true);
  enterAccount();
 }
 if(e.target.id==='signup-form'){
  if(!config.signupEnabled){notice('El registro se habilitará cuando esté disponible la confirmación por correo.');return;}
  emailDraft=String(values.get('email')).trim();
  const {data,error}=await sdk.auth.signUp({email:emailDraft,password:values.get('password'),options:{emailRedirectTo:location.origin+'/cuenta.html'}});
  if(error)throw error;
  if(!data.session){emailMode='confirm';notice('Revisa tu bandeja de entrada y spam.');return;}
  emailMode='login';
  await connect(true);
  enterAccount();
 }
 if(e.target.id==='verify-signup-form'){
  const token=String(values.get('code')).trim();
  if(!emailDraft||!/^\d{6,10}$/.test(token)){notice('Ingresa el código completo que llegó a tu correo.');return;}
  const {error}=await sdk.auth.verifyOtp({email:emailDraft,token,type:'signup'});
  if(error?.code==='otp_expired'){notice('El código venció o ya se usó. Pide uno nuevo.');return;}
  if(error)throw error;
  emailMode='login';
  await connect(true);
  if(!account?.access?.active)notice('Correo confirmado.');
  enterAccount();
 }
 if(e.target.id==='recovery-form'){if(values.get('password')!==values.get('repeat')){notice('Las contraseñas deben coincidir.');return;}const{error}=await sdk.auth.updateUser({password:values.get('password')});if(error)throw error;await signout();recovering=false;notice('Contraseña actualizada. Vuelve a iniciar sesión.');}
 if(e.target.id==='sales-form'){
  const{data:{session}}=await sdk.auth.getSession();const res=await fetch('/api/billing',{method:'POST',headers:{'content-type':'application/json','x-cachaste-request':'1',authorization:'Bearer '+session.access_token},body:JSON.stringify({action:'sales',fromDate:values.get('from'),toDate:values.get('to')})});if(!res.ok)throw Error('REPORT_UNAVAILABLE');const url=URL.createObjectURL(await res.blob()),a=document.createElement('a');a.href=url;a.download='cachaste-ventas-comisiones.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
});});
async function signout(){
 await serviceWorkerMessage({type:'PURGE_PRIVATE'});
 await request(undefined,'/api/session','DELETE');
 await sdk.auth.signOut({scope:'local'});
 account=null;qaState=null;qaCheckout=null;qaPayment=null;
 Object.assign(qaDraft,{email:'',payerId:'',plan:'MONTHLY_TRIAL',paymentId:''});
}
root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!b.matches('[data-action],[data-plan],[data-cancel],[data-qa-cancel]'))return;
 if(b.dataset.action==='signup-form'){
  if(!config.signupEnabled){notice('El registro se habilitará cuando esté disponible la confirmación por correo.');return;}
  notice('');changeEmailMode('signup');return;
 }
 if(b.dataset.action==='login-form'){notice('');changeEmailMode('login');return;}
 work(async()=>{
 if(b.dataset.action==='resend-signup'){
  if(!emailDraft||emailMode!=='confirm')return;
  const {error}=await sdk.auth.resend({type:'signup',email:emailDraft,options:{emailRedirectTo:location.origin+'/cuenta.html'}});
  if(error)throw error;
  notice('Te enviamos otro código. Usa el más reciente.');
  return;
 }
 if(b.dataset.action==='retry'){location.reload();return;}
 if(b.dataset.action==='google'){await startGoogleSignIn({sdk,config});return;}
 if(b.dataset.action==='signout')await signout();
 if(b.dataset.action==='basic'){if(config?.basicEnabled!==true)return;await fetch('/api/session',{method:'POST',headers:{'x-cachaste-request':'1',authorization:'Bearer '+(await sdk.auth.getSession()).data.session.access_token}}).then(r=>{if(!r.ok)throw Error('AUTH_REQUIRED');});const next=nextPage();location.assign(next.startsWith('/sala.html')?next:'/app/inicio.html');return;}
 if(b.dataset.action==='refresh'){await request({action:'refresh'});await connect();notice(account?.access?.active?'Tu acceso está verificado.':'Todavía no hay un pago o prueba verificados.');}
 if(b.dataset.action==='reset'){location.assign('/recuperar');return;}
 if(b.dataset.action==='mp-qa-status'||b.dataset.action==='mp-qa-refresh'||b.dataset.qaCancel){
  if(b.dataset.qaCancel)await request({action:'cancel',subscriptionId:b.dataset.qaCancel},qaSandboxPath);
  if(b.dataset.action==='mp-qa-refresh')await request({action:'refresh'},qaSandboxPath);
  qaState=await request({action:'status'},qaSandboxPath);notice('Estado sandbox verificado. Los cobros reales siguen desactivados.');return;
 }
 if(b.dataset.action==='mp-qa-link'){
  if(!canUseQa())throw Error('AUTH_REQUIRED');
  qaCheckout=null;
  const payerId=qaDraft.payerId.trim(),plan=qaDraft.plan,adminId=account.user.id;
  if(!qaNumericId.test(payerId)){notice('Ingresa el ID numérico de la cuenta compradora de prueba.');return;}
  const result=await request({action:'checkout',plan,payerId},qaSandboxPath);
  const url=verifiedQaLink(result,payerId);
  if(qaDraft.plan!==plan||qaDraft.payerId.trim()!==payerId)return;
  qaCheckout={adminId,url};
  notice('Enlace sandbox verificado.');return;
 }
 if(b.dataset.action==='mp-qa-lookup'||b.dataset.action==='mp-qa-reconcile'){
  if(!canUseQa())throw Error('AUTH_REQUIRED');
  const adminId=account.user.id,plan=qaDraft.plan,payerId=qaDraft.payerId.trim(),paymentId=qaDraft.paymentId.trim();
  const reconcile=b.dataset.action==='mp-qa-reconcile';
  if(!qaNumericId.test(payerId)||!qaNumericId.test(paymentId)){notice('Ingresa los IDs numéricos del comprador y del pago de prueba.');return;}
  if(reconcile&&(qaPayment?.adminId!==adminId||qaPayment.paymentId!==paymentId))throw Error('PAYMENT_NOT_VERIFIED');
  qaPayment=null;
  const action=reconcile?'plan_payment_reconcile':'plan_payment_lookup';
  const result=await request({action,plan,payerId,paymentId},qaSandboxPath);
  const subscriptionId=result?.subscription?.subscriptionId;
  if(result?.mode!=='sandbox'||result.productionEnabled!==false||result.verified!==true||
     result.buyerId!==payerId||result.paymentId!==paymentId||result.subscription?.liveMode!==false||
     typeof subscriptionId!=='string'||!subscriptionId||(reconcile&&result.reconciled!==true))throw Error('PAYMENT_NOT_VERIFIED');
  if(plan!==qaDraft.plan||payerId!==qaDraft.payerId.trim()||paymentId!==qaDraft.paymentId.trim())return;
  qaPayment={adminId,paymentId,subscriptionId,reconciled:reconcile};
  notice(reconcile?'Pago de prueba conciliado.':'Pago de prueba y suscripción verificados.');return;
 }
 if(b.dataset.action==='mp-qa'){
  if(!canUseQa())throw Error('AUTH_REQUIRED');
  const plan=qaDraft.plan,key='cachaste-sandbox-checkout:'+account.user.id+':'+plan;
  let requestId=sessionStorage.getItem(key);if(!requestId){requestId=crypto.randomUUID();sessionStorage.setItem(key,requestId);}
  const result=await request({action:'checkout',plan,payerEmail:qaDraft.email.trim(),requestId},qaSandboxPath);
  if(!result.checkoutUrl)throw Error('SERVICE_UNAVAILABLE');location.assign(result.checkoutUrl);return;
 }
 if(b.dataset.plan){
  if(!billing.ready){notice(messages.BILLING_NOT_READY);return;}
  if(!account){root.querySelector('[name=email]')?.focus();notice('Primero entra a tu cuenta para vincular la suscripción.');return;}
  const key='cachaste-checkout:'+account.user.id+':'+b.dataset.plan;
  let id=localStorage.getItem(key);
  if(!id){id=crypto.randomUUID();localStorage.setItem(key,id);}
  try{
   const response=await request({action:'checkout',plan:b.dataset.plan,requestId:id});
   location.assign(response.checkoutUrl);
  }catch(error){
   if(error.message!=='CHECKOUT_ALREADY_FINISHED')throw error;
   await connect(true);
   const prior=account?.subscriptions?.find(sub=>sub.plan===b.dataset.plan&&sub.status==='authorized');
   if(!prior&&!account?.access?.active)localStorage.removeItem(key);
   notice(prior?'Ya tienes este plan asociado a tu cuenta. Revisa su estado en Mi cuenta.':'La solicitud anterior terminó. Revisa tu acceso antes de elegir un plan.');
  }
 }
 if(b.dataset.cancel){const id=b.dataset.cancel,dialog=document.createElement('dialog');dialog.className='web-dialog';dialog.innerHTML='<h2>Cancelar la renovación</h2><p>Conservarás el período pagado vigente. No se cobrarán renovaciones posteriores a la cancelación confirmada por Mercado Pago.</p><button data-confirm>Confirmar cancelación</button><button data-close class="secondary">Conservar mi plan</button>';document.body.append(dialog);dialog.querySelector('[data-close]').onclick=()=>{dialog.close();dialog.remove();};dialog.querySelector('[data-confirm]').onclick=()=>work(async()=>{await request({action:'cancel',subscriptionId:id});dialog.close();dialog.remove();await connect();notice('Renovación cancelada.');});dialog.showModal();}
});});
document.querySelectorAll('[data-install]').forEach(b=>b.addEventListener('click',installPwa));
(async()=>{
 try{
  config=await(await fetch('/api/config')).json();
  if(config.reviewPublic===true){
   root.innerHTML='<section class="account-card"><h1>Vista de revisión</h1><p>El registro y los pagos se prueban en un entorno aislado.</p><a class="primary-button" href="/tutor-interactivo.html">Probar el tutor interactivo</a> <a class="secondary-button" href="/radar-paes.html">Explorar Radar PAES</a></section>';
   root.setAttribute('aria-busy','false');
   return;
  }
  if(config.signupEnabled===true&&accountQuery().get('crear')==='1')emailMode='signup';
  sdk=getWebClient(config);
  sdk.auth.onAuthStateChange(event=>{
   if(event==='PASSWORD_RECOVERY')recovering=true;
   if(['PASSWORD_RECOVERY','TOKEN_REFRESHED','SIGNED_IN','SIGNED_OUT'].includes(event))
    setTimeout(()=>{if(!busy)work(connect);},0);
  });
  try{await finishAuthReturn({sdk});}catch(error){notice(messages[error.message]||messages.AUTH_RETURN_INVALID);}
  try{billing=await request({action:'status'});}catch{}
  await connect(true);
  if(!recovering&&openProfile())return;
  render();
  if(account?.user&&location.hash==='#planes')document.getElementById('plans-title')?.focus();
  await initPwa();
 }catch{
  notice('No logramos conectar tu cuenta. Revisa la conexión y vuelve a intentarlo.');
  root.innerHTML='<section class="account-card"><h1>Volvamos a intentarlo</h1><p>Conservamos el progreso que ya guardaste en este dispositivo.</p><button data-action="retry" type="button">Reintentar conexión</button></section>';
 }
})();

}
