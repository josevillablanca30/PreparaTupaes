// Disposable loopback-only HTTP QA. Never imported by a deployment or production build.
import{createServer}from'node:http';import{readFile,stat}from'node:fs/promises';import path from'node:path';import{fileURLToPath}from'node:url';
import{createGateway}from'../server/gateway.mjs';import{actor,opponent,profile,ranking,duel,finished,attempt,dashboard,user as actorUser}from'../../tests/helpers/competition-fixtures.mjs';
import{createHash}from'node:crypto';
const root=fileURLToPath(new URL('../dist',import.meta.url)),androidRoot=fileURLToPath(new URL('../artifacts/android-reference',import.meta.url));
const users=[actor.id,opponent.id,'10000000-0000-4000-8000-000000000003'];
const tokenFor=id=>'eyJhbGciOiJIUzI1NiJ9.'+Buffer.from(JSON.stringify({sub:id,exp:Math.floor(Date.now()/1000)+3600,role:'authenticated',session_id:'20000000-0000-4000-8000-000000000001'})).toString('base64url')+'.qa-signature';
const tokens=new Map(users.map(id=>[id,tokenFor(id)]));
let qaQuestion=null;
let signupPending=false,signupResent=false;
let qaAdmin=false,complimentary=false,active=true,revoked=false,documents=new Map(),position=0,done=false,calls=[],googleReady=false,oauthChallenge=null,oauthUsed=false,googleAccount=false;
const keyPair=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']),offlineKey=await crypto.subtle.exportKey('jwk',keyPair.privateKey);
const accountUser=id=>({...actorUser,id,email:id===users[0]?'student-a@example.invalid':'student-b@example.invalid',app_metadata:{provider:googleAccount&&id===users[0]?'google':'email'}});
const auth=header=>[...tokens].find(([,token])=>header==='Bearer '+token)?.[0];
async function backend(url,options={}){
 const parsed=new URL(url),op=parsed.pathname.split('/').at(-1),headers=new Headers(options.headers),id=auth(headers.get('authorization'));
 if(parsed.pathname.endsWith('/functions/v1/cachaste-mp-sandbox-checkout')){
  const b=JSON.parse(options.body||'{}');
  if(b.action==='checkout'&&b.payerId){
   const providerPlanId='synthetic-weekly';
   return Response.json({
    mode:'sandbox',checkoutMode:'hosted_plan',payerId:b.payerId,providerPlanId,productionEnabled:false,
    checkoutUrl:'https://www.mercadopago.cl/subscriptions/checkout?preapproval_plan_id='+providerPlanId
   });
  }
  if(b.action==='plan_payment_lookup'||b.action==='plan_payment_reconcile'){
   return Response.json({
    mode:'sandbox',verified:true,productionEnabled:false,buyerId:b.payerId,paymentId:b.paymentId,
    subscription:{subscriptionId:'synthetic-qa-subscription',liveMode:false},
    ...(b.action==='plan_payment_reconcile'?{reconciled:true}:{})
   });
  }
  return Response.json(b.action==='checkout'?{checkoutUrl:'https://www.mercadopago.cl/subscriptions/checkout?preapproval_id=synthetic-ui-qa',mode:'sandbox'}:{ready:true,webhookConfigured:false,productionEnabled:false,mode:'sandbox',plans:[],subscriptions:[]});
 }
 if(parsed.pathname.includes('/functions/v1/'))return Response.json({ready:false,trialAvailable:false});
 if(parsed.pathname.endsWith('/auth/v1/settings'))return Response.json({external:{google:googleReady}});
 if(['/auth/v1/signup','/auth/v1/verify','/auth/v1/resend'].includes(parsed.pathname)){
  const body=JSON.parse(options.body||'{}');
  const email=accountUser(users[0]).email;
  if(env.WEB_SIGNUP_ENABLED!=='true'||body.email!==email)return Response.json({code:'signup_disabled',msg:'Signup unavailable'},{status:400});
  calls.push({operation:'email_'+op});
  if(op==='signup'){
   if(typeof body.password!=='string'||body.password.length<12)return Response.json({code:'weak_password',msg:'Password too short'},{status:400});
   signupPending=true;signupResent=false;
   return Response.json(accountUser(users[0]));
  }
  if(!signupPending||body.type!=='signup')return Response.json({code:'otp_expired',msg:'Token expired'},{status:403,headers:{'x-supabase-api-version':'2024-01-01'}});
  if(op==='resend'){signupResent=true;return Response.json({});}
  if(!signupResent||body.token!=='123456')return Response.json({code:'otp_expired',msg:'Token expired'},{status:403,headers:{'x-supabase-api-version':'2024-01-01'}});
  signupPending=false;
  return Response.json({access_token:tokens.get(users[0]),refresh_token:'qa-refresh-'+users[0],token_type:'bearer',expires_in:3600,user:accountUser(users[0])});
 }
 if(parsed.pathname.endsWith('/auth/v1/token')&&parsed.searchParams.get('grant_type')==='pkce'){
  const body=JSON.parse(options.body||'{}');
  if(oauthUsed||body.auth_code!=='qa-google-single-use'||!oauthChallenge||createHash('sha256').update(body.code_verifier||'').digest('base64url')!==oauthChallenge)return Response.json({error:'invalid_grant',error_description:'Invalid or consumed code'},{status:400});
  oauthUsed=true;googleAccount=true;return Response.json({access_token:tokens.get(users[0]),refresh_token:'qa-refresh-'+users[0],token_type:'bearer',expires_in:3600,user:accountUser(users[0])});
 }
 if(parsed.pathname.endsWith('/auth/v1/token')){const body=JSON.parse(options.body||'{}'),u=body.email==='student-b@example.invalid'?users[1]:users[0];return Response.json({access_token:tokens.get(u),refresh_token:'qa-refresh-'+u,token_type:'bearer',expires_in:3600,user:accountUser(u)});}
 if(!id||revoked)return Response.json({message:'AUTH_REQUIRED'},{status:401});
 if(parsed.pathname==='/storage/v1/object/cachaste-profile-photos'&&options.method==='DELETE'){
  const body=JSON.parse(options.body||'{}');if(JSON.stringify(body.prefixes)!==JSON.stringify([id+'/avatar.webp']))return Response.json({message:'PHOTO_OWNER_REQUIRED'},{status:403});
  calls.push({userId:id,operation:'photo_storage_remove',payload:{prefixes:body.prefixes}});return Response.json([{name:id+'/avatar.webp'}]);
 }
 if(parsed.pathname.endsWith('/auth/v1/user'))return Response.json(accountUser(id));
 const access={userId:id,active,serverTimeMs:Date.now(),validUntilMs:active?Date.now()+3600000:null};
 if(op==='cachaste_access')return Response.json(access);
 if(op==='cachaste_learning_access')return Response.json({...access,tier:active?'premium':'basica',basicEnabled:true});
 if(op==='cachaste_basic_quota_summary'){
  const subjects=['m1','m2','lectora','ciencias','historia'];
  return Response.json({tier:'basica',day:new Date().toISOString().slice(0,10),lessonsRemaining:Object.fromEntries(subjects.map(s=>[s,3])),diagnosticsRemaining:Object.fromEntries(subjects.map(s=>[s,1])),expressExamsRemaining:1,duelsRemaining:2,fullExamsRemaining:0});
 }
 if(op==='cachaste_web_account')return Response.json({access,subscriptions:[],trialUsed:false,isAdmin:qaAdmin,complimentary:{active:complimentary,validUntil:complimentary?'2027-11-03T17:21:00Z':null,renews:false}});
 if(op==='cachaste_competition_health')return Response.json({apiVersion:1,catalogueReady:true});
 if(op==='cachaste_duels2')return Response.json({code:'PGRST202',message:'cachaste_duels2 is not installed in the legacy fixture'},{status:404});
 const body=JSON.parse(options.body||'{}');calls.push({userId:id,...body});
 if(op==='cachaste_original_learning'&&body.operation==='state')return Response.json({documents:[],activity:null});
 if(op==='cachaste_web_progress'){
  if(!active)return Response.json({message:'SUBSCRIPTION_REQUIRED'},{status:403});const store=documents.get(id)||new Map();documents.set(id,store);
  if(body.operation==='snapshot')return Response.json({documents:[...store.values()]});
  const p=body.payload,current=store.get(p.key);if((current?.version||0)!==p.baseVersion)return Response.json({conflict:true,document:current||null});
  const doc={key:p.key,value:p.value,version:(current?.version||0)+1,updated_at:new Date().toISOString()};store.set(p.key,doc);return Response.json({conflict:false,document:doc});
 }
 if(op==='cachaste_competition'){
  const p=body.payload||{},operation=body.operation;let data={};
  if(operation==='delete_account'){documents.delete(id);revoked=true;return Response.json({deleted:true});}
  if(operation==='delete_profile')return Response.json({deleted:true});
  if(operation==='profile'||operation==='save_profile')data={profile:{...profile,user_id:id,nickname:id===actor.id?actor.nickname:opponent.nickname},premium:active,season:'2026-10-19'};
  else if(!active)return Response.json({message:'SUBSCRIPTION_REQUIRED'},{status:403});
  else if(operation==='rankings')data=ranking;
  else if(operation==='dashboard')data=dashboard(done);
  else if(operation==='duel_history')data={duels:done?[finished()]:[],next:null,summary:{played:done?1:0,wins:done?1:0,losses:0,draws:0}};
  else if(['create_duel','join_code','accept','random'].includes(operation))data=duel();
  else if(operation==='duel')data=done?finished():duel();
  else if(['start','attempt'].includes(operation)){data=attempt(position,done?'complete':'active');if(data.question&&qaQuestion)data.question=qaQuestion;}
  else if(operation==='answer'){position=Math.max(position,p.position+1);done=position===10;data=attempt(position,done?'complete':'active');}
  else if(operation==='review')data={errors:[{question:{concept:'Números y cantidades',question:'¿Cuánto es 2 + 3?',options:['4','5','6','7'],steps:['Partimos con dos.','Agregamos tres.'],easy:'Junta dos lápices y agrega tres.',example:'Cuatro y uno también hacen cinco.',explanations:['Revisa la suma.']},choice:0,answer:1}]};
  else if(operation==='blocked_users')data={users:[]};
  return Response.json(data);
 }
 return Response.json({error:'NOT_FOUND'},{status:404});
}
const manifest=JSON.parse(await readFile(new URL('../artifacts/build-manifest.json',import.meta.url),'utf8'));
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.txt':'text/plain'};
async function asset(url,base=root){let p=decodeURIComponent(new URL(url).pathname);if(base===androidRoot)p=p.replace('/__android_reference','');if(p==='/')p='/index.html';if(p==='/recuperar')p='/recuperar.html';const full=path.resolve(base,'.'+p);if(!full.startsWith(base+path.sep))return new Response('Forbidden',{status:403});try{if(!(await stat(full)).isFile())throw Error();return new Response(await readFile(full),{headers:{'content-type':mime[path.extname(full)]||'application/octet-stream'}});}catch{return new Response('Not found',{status:404});}}
const gateway=createGateway({...manifest,fetcher:backend,allowLoopbackOAuth:true});
let local={};try{local=JSON.parse(await readFile(new URL('../.local-bindings.json',import.meta.url),'utf8'));}catch{}
const basicFlags=['WEB_BASIC_ACCESS_ENABLED','WEB_BASIC_EDUCATIONAL_GUARDS_READY','WEB_BASIC_ORIGINAL_ENGINE_READY'];
const env={...local,BANK_CONTENT_KEY:process.env.BANK_CONTENT_KEY||local.BANK_CONTENT_KEY,ASSETS:{fetch:req=>asset(req.url)},OFFLINE_SIGNING_JWK:JSON.stringify(offlineKey),WEB_SIGNUP_ENABLED:'false',WEB_AUTH_RETURN_READY:'false'};
let checkoutFixture=false;
createServer(async(req,res)=>{try{
 const chunks=[];for await(const chunk of req)chunks.push(chunk);const body=Buffer.concat(chunks),url=new URL(req.url,'http://'+req.headers.host);let response;
 if(url.pathname==='/__qa/session')response=Response.json({users:users.map(id=>({user:accountUser(id),access_token:tokens.get(id),refresh_token:'qa-refresh-'+id,token_type:'bearer',expires_in:3600,expires_at:Math.floor(Date.now()/1000)+3600}))});
 else if(url.pathname==='/__qa/control'&&req.method==='POST'){const control=JSON.parse(body.toString()||'{}');if(control.reset){checkoutFixture=false;signupPending=false;signupResent=false;env.WEB_SIGNUP_ENABLED='false';qaAdmin=false;complimentary=false;qaQuestion=null;active=true;revoked=false;documents=new Map();position=0;done=false;calls=[];googleReady=false;oauthChallenge=null;oauthUsed=false;googleAccount=false;env.WEB_GOOGLE_AUTH_ENABLED='false';env.WEB_AUTH_RETURN_READY='false';}if(control.reset||'basicEnabled'in control)for(const flag of basicFlags)env[flag]=String(control.basicEnabled===true);if('signupEnabled'in control)env.WEB_SIGNUP_ENABLED=String(control.signupEnabled===true);if('qaAdmin'in control)qaAdmin=control.qaAdmin;if('complimentary'in control)complimentary=control.complimentary;if('question'in control)qaQuestion=control.question;if('active'in control)active=control.active;if('revoked'in control)revoked=control.revoked;if('googleAccount'in control)googleAccount=control.googleAccount;if('googleReady'in control){googleReady=control.googleReady;env.WEB_GOOGLE_AUTH_ENABLED=String(googleReady);env.WEB_AUTH_RETURN_READY=String(googleReady);}if(control.oauthChallenge)oauthChallenge=control.oauthChallenge;if('checkoutFixture'in control)checkoutFixture=control.checkoutFixture===true;response=Response.json({ok:true});}
 else if(checkoutFixture&&url.pathname==='/api/billing'&&req.method==='POST'){
  const {action,plan}=JSON.parse(body.toString());
  if(action==='status')response=Response.json({ready:true,managementReady:true,trialAvailable:true});
  else if(action==='refresh')response=Response.json({refreshed:true});
  else if(action==='checkout'&&plan==='semanal')response=Response.json({checkoutUrl:new URL('/cuenta.html?checkout=return',url).href});
  else response=Response.json({error:'UNEXPECTED_CHECKOUT_FIXTURE_ACTION'},{status:400});
 }
 else if(url.pathname==='/__qa/state')response=Response.json({calls,documents:[...documents].map(([id,map])=>({userId:id,documents:[...map.values()]}))});
 else if(url.pathname.startsWith('/__qa/supabase/'))response=await backend('https://jmobinmdwrmdqrxtcruj.supabase.co/'+url.pathname.slice('/__qa/supabase/'.length)+url.search,{method:req.method,headers:req.headers,body:body.toString()});
 else if(url.pathname.startsWith('/__android_reference/'))response=await asset(url,androidRoot);
 else response=await gateway.fetch(new Request(url,{method:req.method,headers:req.headers,...(body.length?{body}:{}),duplex:'half'}),env,{});
 res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));
 }catch(e){res.writeHead(500,{'content-type':'text/plain'}).end(String(e.message));}}).listen(4175,'127.0.0.1',()=>console.log('Isolated web QA server listening on loopback 4175'));
