import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {dailyCatalog} from './daily-catalog.mjs';
import {competitionRows} from './competition-catalog.mjs';
import {formatItems3} from '../content/paes-formato-tercera-2027.mjs';
import {formatOrigin} from './paes-format-catalog.mjs';

const json=value=>"'"+JSON.stringify(value).replaceAll("'","''")+"'::jsonb";

export function paesFormatSeed(action,batch='all'){
 if(!['all','third','context'].includes(batch))throw Error('Lote desconocido: '+batch);
 if(batch!=='all'&&['retire','restore'].includes(action))throw Error('Este lote no incluye los retiros originales');
 if(batch==='context'&&action!=='stage')throw Error('La versión de revisión se prepara con stage');
 const ctx=vm.createContext({});
 vm.runInContext(readFileSync(new URL('../learning-core.js',import.meta.url),'utf8'),ctx);
 const catalogue=dailyCatalog({paesFormat:batch==='context'?'review':'active'});
 const thirdIds=new Set(formatItems3.map(q=>q.id));
 const questions=catalogue.items.filter(q=>q.origin===formatOrigin&&(batch==='all'||(batch==='context'?q.replacesKey:thirdIds.has(q.key.split(':')[1]))));
 const keys=new Set(questions.map(q=>q.key));
 const competitionCatalog=competitionRows(catalogue);
 if(['retire','restore'].includes(action)){
  const retired=new Set(catalogue.items.filter(q=>q.paesRetirementReason).map(q=>q.key));
  const fingerprints=Object.fromEntries(competitionCatalog.filter(q=>retired.has(q.key)).map(q=>[q.key,q.hash]));
  return `begin;
lock table cachaste.questions in share row exclusive mode;
do $$
begin
 if exists(select 1 from jsonb_each_text(${json(fingerprints)}) a
   left join cachaste.questions q on q.key=a.key and q.assessment_hash=a.value where q.key is null)
 then raise exception 'La auditoría no coincide con las versiones publicadas'; end if;
end$$;
update cachaste.questions set eligible=${action==='restore'}
from jsonb_each_text(${json(fingerprints)}) a
where questions.key=a.key and questions.assessment_hash=a.value;
commit;
`;
 }
 const competition=competitionCatalog.filter(q=>keys.has(q.key))
  .map(({hash,...q})=>({...q,eligible:action==='load',assessment_hash:hash}));
 const verification=questions.map(q=>({
  key:q.key,subject:q.subjectKey,concept:q.concept,family:q.family,track:q.subject??null,
  module:q.module??null,eligible:true,answer:q.answer,options:q.options,
  assessment_version:ctx.CachasteLearning.assessmentVersion(q),source_id:q.sourceId
 }));
 if(action==='activate'){
  const fingerprints=json(Object.fromEntries(competition.map(q=>[q.key,q.assessment_hash])));
  return `begin;
lock table cachaste.questions, cachaste_web.original_question_catalog in share row exclusive mode;
do $$
begin
 if (select count(*) from jsonb_each_text(${fingerprints}) a
  join cachaste.questions q on q.key=a.key and q.assessment_hash=a.value
  join cachaste_web.original_question_catalog v on v.key=q.key)<>${competition.length}
 then raise exception 'El lote preparado está incompleto'; end if;
end$$;
update cachaste.questions set eligible=true
from jsonb_each_text(${fingerprints}) a
where questions.key=a.key and questions.assessment_hash=a.value;
commit;
`;
 }
 if(action==='archive')return `begin;
-- Keep lookup data for attempts, results and historical reviews.
update cachaste.questions set eligible=false
from jsonb_each_text(${json(Object.fromEntries(competition.map(q=>[q.key,q.assessment_hash])))}) as batch
where questions.key=batch.key and questions.assessment_hash=batch.value;
commit;
`;
 if(!['stage','load'].includes(action))throw Error('Usa stage, activate, load, archive, retire o restore');
 return `begin;
set local standard_conforming_strings=on;
create temporary table paes_format_competition on commit drop as
select * from jsonb_populate_recordset(null::cachaste.questions,${json(competition)});
create temporary table paes_format_verification on commit drop as
select * from jsonb_populate_recordset(null::cachaste_web.original_question_catalog,${json(verification)});
lock table cachaste.questions, cachaste_web.original_question_catalog in share row exclusive mode;
-- Refuse edits to an assessment already carrying attempts. Metadata and IDs must match too.
do $$
begin
 if exists(select 1 from cachaste.questions old join paes_format_competition new using(key)
   where (to_jsonb(old)-'eligible') is distinct from (to_jsonb(new)-'eligible'))
 or exists(select 1 from cachaste_web.original_question_catalog old join paes_format_verification new using(key)
   where to_jsonb(old) is distinct from to_jsonb(new))
 then raise exception 'Colisión de ID o versión en el lote de formato PAES'; end if;
end$$;
insert into cachaste.questions select * from paes_format_competition
on conflict(key) ${action==='stage'?'do nothing':'do update set eligible=true'};
insert into cachaste_web.original_question_catalog select * from paes_format_verification
on conflict(key) do nothing;
commit;
`;
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
 process.stdout.write(paesFormatSeed(process.argv[2],process.argv[3]));
