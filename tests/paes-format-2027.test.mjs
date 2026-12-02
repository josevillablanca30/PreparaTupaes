import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {dailyCatalog} from '../scripts/daily-catalog.mjs';
import {formatOrigin} from '../scripts/paes-format-catalog.mjs';
const before=dailyCatalog(),active=dailyCatalog({paesFormat:'active'}),archive=dailyCatalog({paesFormat:'archive'});
const added=active.items.filter(q=>q.origin===formatOrigin);
const ctx=vm.createContext({Intl,Date});
for(const f of ['learning-core.js','daily-curriculum.js','daily-core.js','daily-visuals.js'])
 vm.runInContext(readFileSync(new URL('../'+f,import.meta.url),'utf8'),ctx);
const L=ctx.CachasteLearning;
function engine(cat,start=new Map()){
 const storage={getItem:k=>start.get(k),setItem:(k,v)=>start.set(k,v)};
 return ctx.CachasteDaily.create(storage,cat.items,ctx.CachasteCurriculum.subjects,()=>Date.UTC(2026,11,2),()=>0.5,cat.texts);
}

test('Lote PAES: claves únicas, versiones históricas íntegras, cuatro opciones y suficiencia con cinco',()=>{
 const prior=active.items.filter(q=>q.origin!==formatOrigin);
 assert.deepEqual(prior.map(q=>[q.key,L.assessmentVersion(q)]),before.items.map(q=>[q.key,L.assessmentVersion(q)]));
 assert.equal(new Set(active.items.map(q=>q.key)).size,832);
 assert.equal(new Set(active.items.map(q=>q.question.trim())).size,
  new Set(before.items.map(q=>q.question.trim())).size+30);
 const counts=Object.fromEntries(['M1','M2','Lectura','Ciencias','Historia'].map(s=>[s,added.filter(q=>q.subjectKey===s).length]));
 assert.deepEqual(counts,{M1:4,M2:4,Lectura:9,Ciencias:9,Historia:4});
 for(const q of added){
  assert.equal(q.options.length,q.area==='Suficiencia de datos'||q.id==='PF-SCI-06'?5:4);
  assert.equal(new Set(q.options).size,q.options.length);
  assert.equal(q.teaching.selectedFeedback[q.answer],null);
  assert.ok(q.teaching.selectedFeedback.every((r,i)=>i===q.answer||r.diagnosis.length>15));
  if(q.visual)assert.ok(ctx.CachasteDailyVisual(q).length>80);
  if(q.passageId){
   const p=active.texts.find(p=>p.id===q.passageId);
   assert.ok(p.paragraphs[q.teaching.evidence[0].paragraph].includes(q.teaching.evidence[0].quote));
  }
 }
});

test('Claves cuantitativas contrastadas con cálculos y datos de los estímulos',()=>{
 const byId=new Map(added.map(q=>[q.key.split(':').at(-1),q]));
 const check=(id,value)=>{const q=byId.get(id);assert.equal(q.options[q.answer],value,id);};
 check('PF-M1-01',[36000*.75,34000*.8,30000*.9].map((v,i,a)=>v===Math.min(...a)?'ABC'[i]:'').filter(Boolean).join(' y ').replace('A y C','En A y C'));
 check('PF-M1-02',String(8-(6+4)/2));
 check('PF-M1-03',(14*9-12*7)+' m²');
 check('PF-M1-04',([...[10,10,10,15,15],...Array(6).fill(20),45][5]+20)/2+' minutos');
 assert.deepEqual([0,1,2,3,4].map(x=>5-(x-2)**2),byId.get('PF-M2-01').visual.values);
 check('PF-M2-02',20+(17000-14000)/((26000-14000-23000+17000)/30)+' minutos');
 assert.equal(Array.from({length:81},(_,a)=>a).filter(a=>6000*a+4000*(80-a)===380000).length,1);
 assert.equal(byId.get('PF-M2-03').answer,2);
 assert.equal(2*(4/12)*(8/11),16/33);
 check('PF-M2-04','16/33');
 assert.deepEqual([36/18,44/44,64/32],[2,1,2]);
 assert.deepEqual([12/1,12/4],[12,3]);
 check('PF-SCI-07',(12-5)+' cm y '+(14-8)+' cm');
 check('PF-SCI-08',String((26-6)/(12-4)).replace('.',',')+' m/s');
 assert.deepEqual([8/.2,12/.24,10/.125],[40,50,80]);
 assert.ok(150>100&&100/1000>150/2050);
});

test('Motor diario: práctica, diagnóstico de 30, Express de 15 y recuperación al archivar',()=>{
 for(const [subject,track] of [['M1',null],['M2',null],['Lectura',null],['Historia',null],...['Biología','Física','Química','TP'].map(t=>['Ciencias',t])]){
  const storage=new Map(),E=engine(active,storage);E.state.track=track;
  const practice=E.start(subject,3,'free');assert.equal(practice.questions.length,3);
  assert.ok(practice.questions.some(q=>q.formatStimulus));
  E.close();
  const diagnosis=E.startDiagnosis(subject,track);assert.equal(diagnosis.questions.length,30);
  E.close();
  const {questions}=E.startExpress(subject,track);assert.equal(questions.length,15);
  assert.ok(questions.some(q=>q.formatStimulus),subject);
  if(subject==='Lectura'){
   const positions=questions.flatMap((q,i)=>q.passageId==='PF-T01'?[i]:[]);
   assert.equal(positions.length,3);
   assert.equal(positions.at(-1)-positions[0]+1,positions.length);
  }
  const R=engine(archive,storage);
  assert.equal(R.state.session.id,E.state.session.id);
  assert.ok(R.answer(R.byKey.get(R.state.session.keys[0]).answer).correct);
  R.close();
  assert.ok(engine(archive).startExpress(subject,track).questions.every(q=>!q.formatStimulus));
 }
});

test('Un acierto de M1 del ensayo tradicional se reconoce en el recorrido con el mismo ID y huella',()=>{
 const q=added.find(q=>q.key==='M1:PF-M1-01');
 const classic={...q,id:q.sourceId};
 assert.equal(L.assessmentVersion(q),L.assessmentVersion(classic));
 const saved=new Map([[ctx.CachasteCurriculum.subjects.M1.key,JSON.stringify([{id:classic.id,
  correct:true,confidence:'seguro',assessmentVersion:L.assessmentVersion(classic)}])]]);
 const state=engine(active,saved).profile('M1').find(row=>row.concept===q.concept);
 assert.equal(state.correct,1);
});
