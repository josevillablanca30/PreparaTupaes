import test from 'node:test';
import assert from 'node:assert/strict';
import {dailyCatalog} from '../scripts/daily-catalog.mjs';
import {auditContentContext} from '../scripts/content-context-audit.mjs';
import {competitionRows} from '../scripts/competition-catalog.mjs';
import {captureCampaign} from '../web/client/campaign-attribution.mjs';

const baseline=dailyCatalog({paesFormat:'active'});
const review=dailyCatalog({paesFormat:'review'});

test('Review keeps each original assessment and adds independently identifiable replacements',()=>{
 const originals=new Map(baseline.items.map(q=>[q.key,q]));
 const now=new Map(review.items.map(q=>[q.key,q]));
 const replacements=review.items.filter(q=>q.replacesKey);
 assert.equal(replacements.length,24);
 assert.equal(now.size,originals.size+replacements.length);
 assert.equal(new Set(review.items.map(q=>q.subjectKey+':'+q.sourceId)).size,now.size);
 for(const [key,old] of originals){
  const current=now.get(key);
  for(const field of ['question','answer','options','visual','passageVersion','sourceId'])
   assert.equal(JSON.stringify(current[field]),JSON.stringify(old[field]),key+' '+field);
 }
 for(const q of replacements){
  const prior=now.get(q.replacesKey);
  assert.ok(prior?.formatArchived);
  assert.equal(q.formatArchived,false);
  assert.equal(q.formatStimulus,prior.formatStimulus);
  assert.match(q.question,/\n\n¿|\n\n[A-ZÁÉÍÓÚ]/);
  assert.ok(q.context&&q.prompt);
  assert.equal(q.options[q.answer],prior.options[prior.answer]);
 }
 const eligible=cat=>cat.items.filter(q=>!q.formatArchived&&!q.supplementary&&q.examEligible!==false).length;
 assert.equal(eligible(review),eligible(baseline));
 const competitive=competitionRows(review).find(q=>q.key==='M2:PF-M2-18');
 assert.match(competitive.body.question,/estanque de pruebas/);
 assert.equal(competitive.body.passage.paragraphs[3],'9 s: 25 cm');
 assert.equal(competitive.body.options[competitive.answer],'21 s');
});

test('Whole candidate catalogue passes structural checks, including shared reading passages',()=>{
 const audit=auditContentContext(review.items,review.texts);
 assert.equal(audit.questions,922);
 assert.equal(audit.calculations.every(check=>check.passed),true);
 assert.deepEqual(audit.issues,[]);
});

test('Representative replacement keys are derived from their stimulus',()=>{
 const find=id=>review.items.find(q=>q.key.endsWith(':'+id));
 const science=find('PF-SCI-31');
 const rows=science.visual.rows;
 const comparable=rows.flatMap((a,i)=>rows.slice(i+1).filter(b=>a[1]===b[1]&&a[2]!==b[2]&&a[3]===b[3]).map(b=>a[0]+' y '+b[0]));
 assert.deepEqual(comparable,[science.options[science.answer]]);
 const m1=find('PF-M1-18');
 const parse=value=>Number(value.replace(/\D/g,''));
 const costs=m1.visual.rows.map(([,initial,hour])=>[parse(initial),parse(hour)]);
 const hours=Array.from({length:12},(_,i)=>i+1).find(n=>costs[0][0]+n*costs[0][1]<costs[1][0]+n*costs[1][1]);
 assert.equal(String(hours),m1.options[m1.answer]);
 const m2=find('PF-M2-18');
 const {labels,values}=m2.visual;
 const nextMinimum=Number(labels[values.indexOf(Math.min(...values))])+Number(labels.at(-1))-Number(labels[0]);
 assert.equal(nextMinimum+' s',m2.options[m2.answer]);
});

test('Campaign attribution is session-only and excludes user data and unrelated parameters',()=>{
 const map=new Map();
 const storage={getItem:key=>map.get(key)??null,setItem:(key,v)=>map.set(key,v)};
 const first=captureCampaign('?utm_source=instagram&utm_campaign=paes_2027&utm_term=alguien%40ejemplo.cl&code=private',storage);
 assert.deepEqual(first,{utm_source:'instagram',utm_campaign:'paes_2027'});
 assert.deepEqual(captureCampaign('?utm_source=tiktok',storage),first);
 assert.deepEqual(captureCampaign('?next=%2Fapp%2Finicio.html',storage),first);
 assert.equal(captureCampaign('?utm_source=ana%40ejemplo.cl',{getItem:()=>null}),null);
 assert.equal(captureCampaign('',{getItem:()=>{throw Error('blocked');}}),null);
});
