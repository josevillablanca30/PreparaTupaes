import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {database,users,sessions,profile,grantTest} from './database.mjs';
import {paesFormatSeed} from '../../scripts/paes-format-seed.mjs';
import {originalCatalogSeed} from '../../scripts/seed-original-learning.mjs';
import {dailyCatalog} from '../../scripts/daily-catalog.mjs';

async function rpc(db,index,routine,action,payload={}){
 await db.query("select set_config('request.jwt.claims',$1,false)",[JSON.stringify({sub:users[index],session_id:sessions[index],role:'authenticated'})]);
 await db.exec('set role authenticated');
 const call={
  original:'select public.cachaste_original_learning($1,$2::jsonb) result',
  duel:'select public.cachaste_duels2($1,$2::jsonb) result'
 };
 try{return (await db.query(call[routine],[action,JSON.stringify(payload)])).rows[0].result;}
 finally{await db.exec('reset role');}
}

test('Verificación Básica, dúo competitivo y archivo conservan claves, intentos y cuotas',async t=>{
 const db=await database();t.after(()=>db.close());
 await db.exec(originalCatalogSeed());
 await db.exec("update cachaste.settings set environment='test';update cachaste_web.basic_feature_flags set original_learning_enabled=true;");
 const apply=paesFormatSeed('load'),rollback=paesFormatSeed('archive');
 const stage=paesFormatSeed('stage');
 await db.exec(stage);await db.exec(stage);
 assert.equal((await db.query("select count(*)::int n from cachaste.questions where key like '%:PF-%' and eligible")).rows[0].n,0);
 await db.exec(paesFormatSeed('activate'));await db.exec(apply);await db.exec(stage);
 const newCount=async()=> (await db.query("select count(*)::int n from cachaste.questions where key like '%:PF-%'")).rows[0].n;
 assert.equal(await newCount(),63);
 assert.equal((await db.query('select count(*)::int n from cachaste_web.original_question_catalog')).rows[0].n,865);

 const retired=()=>db.query(`select count(*)::int n from cachaste.questions where key='M2:M2-096' and not eligible`);
 await db.exec(paesFormatSeed('retire'));await db.exec(paesFormatSeed('retire'));
 assert.equal((await retired()).rows[0].n,1);
 assert.equal((await db.query("select count(*)::int n from cachaste_web.original_question_catalog where key='M2:M2-096'")).rows[0].n,1);
 await db.exec(paesFormatSeed('restore'));
 assert.equal((await retired()).rows[0].n,0);
 const {items}=dailyCatalog({paesFormat:'active'});
 const item=items.find(q=>q.key==='M1:PF-M1-01');
 const bank=[item,...items.filter(q=>q.subjectKey==='M1'&&!q.formatStimulus).slice(0,14)];
 const context={mode:'express-exam',subject:'M1',track:null,concept:null,keys:bank.map(q=>q.key),requestKey:randomUUID()};
 const {activity}=await rpc(db,2,'original','start',context);
 assert.equal(activity.keys[0],item.key);
 assert.equal((await rpc(db,2,'original','start',context)).activity.id,activity.id);

 for(let n=0;n<2;n++){await profile(db,n);await grantTest(db,n);}
 // In a disposable database, use nine historical keys plus the new one so activation exercises it deterministically.
 await db.query("update cachaste.questions set eligible=key=any($1::text[]) where subject='M1'",[bank.slice(0,10).map(q=>q.key)]);
 const d=await rpc(db,0,'duel','create_duel',{subject:'M1',nickname:'TestAlumno1',requestId:randomUUID()});
 await rpc(db,1,'duel','accept',{duelId:d.id});
 const p=(await db.query('select id from cachaste_duels2.players where match_id=$1 and slot=0',[d.id])).rows[0];
 await db.exec(rollback);await db.exec(rollback);
 let attempt=await rpc(db,0,'duel','start',{attemptId:p.id});
 let exercised=false;
 while(attempt.status==='active'){
  const {question,position}=attempt;
  const q=bank.find(q=>q.key===question.key);
  if(q.key===item.key){
   assert.equal(question.passage.title,'Precios de una mochila');assert.match(question.passage.paragraphs[0],/36\.000/);assert.equal(question.answer,undefined);
   assert.equal(question.teaching,undefined);exercised=true;
  }
  attempt=await rpc(db,0,'duel','answer',{attemptId:p.id,position,choice:q.answer,requestId:randomUUID()});
 }
 assert.ok(exercised);
 const r=await rpc(db,2,'original','answer',{attemptId:activity.id,position:0,selectedIndex:item.answer});
 assert.equal(r.row.id,item.sourceId);assert.equal(r.row.correct,true);
 for(let i=1;i<bank.length;i++)await rpc(db,2,'original','answer',{attemptId:activity.id,position:i,selectedIndex:bank[i].answer});
 await rpc(db,2,'original','complete',{attemptId:activity.id});
 await assert.rejects(rpc(db,2,'original','start',{...context,requestKey:randomUUID()}),/BASIC_QUOTA_EXHAUSTED/);
 assert.equal(await newCount(),63);
 assert.equal((await db.query("select count(*)::int n from cachaste.questions where key like '%:PF-%' and eligible")).rows[0].n,0);
 await db.exec(apply);
 assert.equal((await db.query("select count(*)::int n from cachaste.questions where key like '%:PF-%' and eligible")).rows[0].n,63);
});
