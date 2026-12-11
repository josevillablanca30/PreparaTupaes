const keys=['utm_source','utm_medium','utm_campaign','utm_content','utm_term'];
const storageKey='cachaste-campaign-v1';
const slug=/^[a-z0-9][a-z0-9_-]{0,63}$/i;

// First touch for the current tab. No identifiers, cookies or outbound analytics.
export function captureCampaign(search,storage){
 try{
  storage??=globalThis.sessionStorage;
  const prior=JSON.parse(storage.getItem(storageKey));
  if(prior?.utm_source&&slug.test(prior.utm_source))
   return Object.fromEntries(keys.filter(key=>typeof prior[key]==='string'&&slug.test(prior[key])).map(key=>[key,prior[key]]));
  const params=new URLSearchParams(search);
  const allowed=Object.fromEntries(keys.map(key=>[key,params.get(key)]).filter(([,value])=>value&&slug.test(value)));
  if(!allowed.utm_source)return null;
  storage.setItem(storageKey,JSON.stringify(allowed));
  return allowed;
 }catch{return null;}
}
