import {dailyCatalog} from './daily-catalog.mjs';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

// Server-only export. Never copied into dist or the APK.
export function competitionRows({items,texts}=dailyCatalog()){
 return items.map(q=>{
  const passage=q.passageId?texts.find(t=>t.id===q.passageId):null;
  // Older installed Android clients already render passages. Give them the same
  // evidence in a readable form for stimulus types introduced by the new web build.
  const visual=q.visual||null;
  const fallback=visual?.type==='table'?{
   title:visual.caption,
   paragraphs:visual.rows.map(row=>row.map((value,i)=>visual.headers[i]+': '+value).join(' · '))
  }:visual?.type==='sources'?{
   title:visual.caption,paragraphs:visual.rows.map(([label,source])=>label+': '+source)
  }:visual?.type==='box'?{
   title:visual.caption,
   paragraphs:visual.summaries.map(([min,q1,median,q3,max],i)=>visual.labels[i]+': mínimo '+min+' · Q1 '+q1+' · mediana '+median+' · Q3 '+q3+' · máximo '+max)
  }:q.id==='PF-M2-14'||q.replacesKey==='M2:PF-M2-14'?{
   title:visual.caption,paragraphs:visual.labels.map((label,i)=>label+' s: '+visual.values[i]+' cm')
  }:null;
  const hash=createHash('sha256').update(JSON.stringify([q.question,q.options,q.answer,q.visual||null,passage||null])).digest('hex');
  return {key:q.key,subject:q.subjectKey,track:q.subject||null,module:q.module||null,family:q.family,concept:q.concept,axis:q.axis,difficulty:String(q.difficulty||'orientativa'),eligible:!q.supplementary&&q.examEligible!==false,hash,answer:q.answer,
   body:{key:q.key,question:q.question,options:q.options,visual:fallback?null:visual,passage:passage||fallback,concept:q.concept,steps:q.steps,easy:q.easy,example:q.example,explanations:q.explanations,teaching:q.teaching}};
 });
}
const quote=v=>v===null?'null':typeof v==='boolean'?String(v):typeof v==='number'?String(v):"'"+String(v).replaceAll("'","''")+"'";
export function competitionSeed(){
 const geo=JSON.parse(readFileSync(new URL('../competition-geography.json',import.meta.url),'utf8'));
 const rows=competitionRows();
 return 'begin;\nset standard_conforming_strings=on;\n'+geo.communes.map(c=>{
  const r=geo.regions.find(r=>r.code===c.regionCode);
  return `insert into cachaste.locations values(${[c.code,c.name,r.code,r.name].map(quote)}) on conflict(commune_code)do update set commune=excluded.commune,region=excluded.region,region_code=excluded.region_code;`;
 }).join('\n')+'\n'+rows.map(q=>`insert into cachaste.questions(key,subject,track,module,family,concept,axis,difficulty,eligible,assessment_hash,body,answer)values(${[q.key,q.subject,q.track,q.module,q.family,q.concept,q.axis,q.difficulty,q.eligible,q.hash,JSON.stringify(q.body),q.answer].map(quote)})on conflict(key)do update set body=excluded.body,eligible=excluded.eligible where cachaste.questions.assessment_hash=excluded.assessment_hash;`).join('\n')+'\ncommit;\n';
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const out=process.argv[2];if(!out)throw new Error('Provide a server-only SQL output path');
 if(/(^|\/)(dist|assets)(\/|$)/.test(out))throw new Error('Private seed cannot be exported into public assets');
 writeFileSync(out,competitionSeed());console.log('Server seed: 802 original questions, locations only; zero identities, scores or subscriptions.');
}
