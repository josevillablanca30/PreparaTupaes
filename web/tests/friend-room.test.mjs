import test from 'node:test';
import assert from 'node:assert/strict';
import {database,profile,users,sessions} from './database.mjs';
import {paesFormatSeed} from '../../scripts/paes-format-seed.mjs';

test('Six friends finish a live match and only the podium earns weekly points',async t=>{
 const db=await database();
 t.after(()=>db.close());
 await db.exec(paesFormatSeed('load'));
 const players=[...users], tokens=[...sessions];
 for(let i=3;i<6;i++){
  players.push('10000000-0000-4000-8000-00000000000'+(i+1));
  tokens.push('20000000-0000-4000-8000-00000000000'+(i+1));
  await db.query('insert into auth.users(id) values($1)',[players[i]]);
  await db.query('insert into auth.sessions(id,user_id) values($1,$2)',[tokens[i],players[i]]);
 }
 await profile(db,0);
 await profile(db,1,{publicRanking:false});
 await profile(db,2);
 async function call(i,action,data={}){
  await db.query("select set_config('request.jwt.claims',$1,false)",[JSON.stringify({sub:players[i],session_id:tokens[i],role:'authenticated'})]);
  await db.exec('set role authenticated');
  try{return (await db.query('select public.cachaste_friend_room($1,$2::jsonb) value',[action,JSON.stringify(data)])).rows[0].value;}
  finally{await db.exec('reset role');}
 }
 const room=await call(0,'create',{nickname:'Violeta',power:'reto'});
 const {code}=room;
 assert.equal(room.phase,'lobby');
 await assert.rejects(call(1,'state',{code}),/NOT_IN_ROOM/);
 await assert.rejects(call(0,'start',{code}),/NEED_PLAYERS/);
 for(let i=1;i<6;i++)await call(i,'join',{code,nickname:'Jugador'+i,power:i===2?'escudo':i===3?'bloqueo':'reto'});
 assert.equal((await call(5,'state',{code})).board.length,6);
 await assert.rejects(call(5,'start',{code}),/CANNOT_START/);
 let state=await call(0,'start',{code});
 assert.equal(state.question,null);
 const {questions}=(await db.query('select questions from cachaste_rooms.rooms where code=$1',[code])).rows[0];
 assert.equal(questions.length,5);
 assert.equal(new Set(questions.map(q=>q.key)).size,5);
 for(let round=1;round<=5;round++){
  for(let i=0;i<6;i++){
   const target=round===1?(i===0?2:i===2||i===3?3:undefined):undefined;
   state=await call(i,'power',{code,round,...(target?{target}:{})});
  }
  assert.equal(state.phase,'answer');
  assert.equal(state.question.answer,null);
  assert.equal(state.question.explanation,null);
  assert.equal(state.votes,null);
  assert.equal(state.effects,null);
  const answer=questions[round-1].answer;
  const other=(answer+1)%questions[round-1].options.length;
  await assert.rejects(call(0,'answer',{code,round:round+1,choice:answer}),/ROUND_CLOSED/);
  await call(0,'answer',{code,round,choice:answer});
  assert.equal((await call(0,'answer',{code,round,choice:other})).choice,answer);
  for(let i=1;i<6;i++)state=await call(i,'answer',{code,round,choice:round<=5-i?answer:other});
  assert.equal(state.phase,round===5?'finished':'review');
  assert.equal(state.question.answer,answer);
  assert.ok(state.question.explanation);
  assert.equal(Object.values(state.votes).reduce((a,b)=>a+b,0),6);
  if(round===1)assert.deepEqual(state.effects.map(e=>[e.power,e.applied]),[['reto',true],['escudo',true],['bloqueo',false]]);
  await db.query("update cachaste_rooms.rooms set deadline=clock_timestamp()-interval '1 second' where code=$1",[code]);
  state=await call(0,'state',{code});
 }
 assert.equal(state.phase,'finished');
 assert.deepEqual(state.board.map(p=>[p.score,p.rankingPoints]),[[5,6],[4,4],[3,2],[2,0],[1,0],[0,0]]);
 assert.deepEqual((await call(2,'state',{code})).board,state.board);
 assert.equal((await call(1,'ranking')).myPoints,4);
 assert.deepEqual((await call(0,'ranking')).entries.map(p=>p.points),[6,2]);
 await db.exec('set role anon');
 try{await assert.rejects(db.exec("select public.cachaste_friend_room('ranking')"),/permission denied/);}
 finally{await db.exec('reset role');}
});

test('The web endpoint validates origin, forwards the signed account and never caches the match',async()=>{
 const {createGateway}=await import('../server/gateway.mjs');
 const token=['test',Buffer.from(JSON.stringify({exp:Math.floor(Date.now()/1000)+60})).toString('base64url'),'signed'].join('.');
 let hits=0;
 const gateway=createGateway({fetcher:async(url,opts)=>{
  hits++;
  assert.match(url,/\/rpc\/cachaste_friend_room$/);
  assert.equal(opts.headers.authorization,'Bearer '+token);
  assert.deepEqual(JSON.parse(opts.body),{action:'state',data:{code:'123456ABCDEF'}});
  return Response.json({phase:'powers'});
 }});
 const request=(origin,authenticated)=>new Request('https://sitecacho.cl/api/friend-room',{method:'POST',
  headers:{origin,'x-cachaste-request':'1',...(authenticated?{cookie:'cachaste_web_session='+token}:{})},
  body:JSON.stringify({action:'state',data:{code:'123456ABCDEF'}})});
 assert.equal((await gateway.fetch(request('https://example.com',true),{})).status,403);
 assert.equal((await gateway.fetch(request('https://sitecacho.cl',false),{})).status,401);
 assert.equal(hits,0);
 const result=await gateway.fetch(request('https://sitecacho.cl',true),{});
 assert.equal(result.status,200);
 assert.equal(result.headers.get('cache-control'),'private, no-store');
 assert.deepEqual(await result.json(),{phase:'powers'});
 assert.equal(hits,1);
});
