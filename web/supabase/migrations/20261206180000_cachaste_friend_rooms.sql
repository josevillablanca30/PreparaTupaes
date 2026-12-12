begin;

create schema cachaste_rooms;
revoke all on schema cachaste_rooms from public, anon, authenticated;

create table cachaste_rooms.rooms (
 code text primary key default upper(substr(replace(gen_random_uuid()::text,'-',''),1,12)),
 host uuid not null references auth.users on delete cascade,
 phase text not null default 'lobby' check (phase in ('lobby','powers','answer','review','finished')),
 round integer not null default 1 check (round between 1 and 5),
 deadline timestamptz not null default clock_timestamp()+interval '30 minutes',
 questions jsonb,
 finished_at timestamptz
);
create table cachaste_rooms.players (
 room text references cachaste_rooms.rooms on delete cascade,
 player uuid references auth.users on delete cascade,
 seat integer not null check (seat between 1 and 6),
 nickname text not null,
 power text not null check (power in ('reto','bloqueo','escudo')),
 used boolean not null default false,
 score integer not null default 0,
 placement integer,
 ranking_points integer not null default 0,
 primary key(room,player), unique(room,seat)
);
create table cachaste_rooms.moves (
 room text not null,
 player uuid not null,
 round integer not null check (round between 1 and 5),
 power_ready boolean not null default false,
 applied boolean not null default false,
 target integer,
 choice integer,
 primary key(room,player,round),
 foreign key(room,player) references cachaste_rooms.players on delete cascade
);
alter table cachaste_rooms.rooms enable row level security;
alter table cachaste_rooms.players enable row level security;
alter table cachaste_rooms.moves enable row level security;
create index room_rankings on cachaste_rooms.rooms(finished_at) where phase='finished';

-- Called only while the room is locked. Every turn evaluates against the frozen content.
create function cachaste_rooms.resolve_round(code text, turn integer, correct integer)
returns void language sql set search_path='' as $$
 with roster as materialized (
  select p.player,p.seat,p.power,p.used,m.choice,m.target
  from cachaste_rooms.players p left join cachaste_rooms.moves m
   on (m.room,m.player,m.round)=(p.room,p.player,turn)
  where p.room=code
 ), shields as (
  select player from roster where power='escudo' and not used and target=seat
 ), attacks as (
  select distinct on (b.player) a.player,a.power,b.player as victim,a.choice,b.choice as victim_choice
  from roster a join roster b on a.target=b.seat and a.player<>b.player
  where not a.used and a.power in ('bloqueo','reto') and b.player not in (select player from shields)
  order by b.player, (a.seat-turn+6)%6
 ), blocks as (
  select player,victim from attacks where power='bloqueo' and victim in
  (select player from roster where not used and power<>'escudo')
 ), challenges as (
  select * from attacks where power='reto' and player not in (select victim from blocks)
 ), bonuses as (
  select case when choice=correct then player else victim end as player
  from challenges where coalesce(choice=correct,false)<>coalesce(victim_choice=correct,false)
 ), spent as (
  select player from shields union select player from blocks union select player from challenges
 ), effects as (
  update cachaste_rooms.moves m set applied=true
  where m.room=code and m.round=turn and m.player in (select player from spent) returning m.player
 )
 update cachaste_rooms.players p
 set score=p.score+case when r.choice=correct then 1 else 0 end+
   (select count(*)::int from bonuses b where b.player=p.player),
  used=p.used or p.player in (select player from spent)
 from roster r where p.room=code and p.player=r.player
$$;

create function cachaste_rooms.room_action(action text, data jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 actor uuid:=cachaste.require_user();
 code_in text:=upper(coalesce(data->>'code',''));
 player_name text;
 player_power text:=data->>'power';
 room_row cachaste_rooms.rooms;
 me cachaste_rooms.players;
 question jsonb;
 target_seat integer;
 chosen integer;
 room_size integer;
 active_count integer;
 board jsonb;
 reply jsonb;
 week_start timestamptz:=date_trunc('week',clock_timestamp() at time zone 'America/Santiago') at time zone 'America/Santiago';
begin
 if action='ranking' then
  with points as (
   select p.player,sum(p.ranking_points)::int as points,count(*)::int as podiums
   from cachaste_rooms.players p join cachaste_rooms.rooms r on r.code=p.room
   where r.finished_at>=week_start and p.ranking_points>0 group by p.player
  ), visible as (
   select c.nickname,t.points,t.podiums from points t
   join cachaste.profiles c on c.user_id=t.player and c.public_ranking
   order by t.points desc,c.nickname limit 30
  )
  select jsonb_build_object('entries',coalesce((select jsonb_agg(to_jsonb(v) order by points desc,nickname) from visible v),'[]'::jsonb),
   'myPoints',coalesce((select points from points where player=actor),0)) into reply;
  return reply;
 end if;

 if action in ('create','join') then
  player_name:=trim(coalesce(data->>'nickname',''));
  if char_length(player_name) not between 2 and 20 or player_name ~ '[[:cntrl:]]' or
   coalesce(player_power,'') not in ('reto','bloqueo','escudo') then raise exception 'INVALID_PLAYER'; end if;
  perform cachaste.rate(actor,'friend-room-'||action,15,60);
 end if;
 if action='create' then
  insert into cachaste_rooms.rooms(host) values(actor) returning code into code_in;
 end if;
 if code_in !~ '^[A-F0-9]{12}$' then raise exception 'INVALID_ROOM'; end if;
 select * into room_row from cachaste_rooms.rooms where code=code_in for update;
 if not found then raise exception 'INVALID_ROOM'; end if;
 select * into me from cachaste_rooms.players where room=code_in and player=actor;
 if me.player is null and action not in ('create','join') then raise exception 'NOT_IN_ROOM'; end if;

 if action in ('join','create') and me.player is null then
  if room_row.phase<>'lobby' or room_row.deadline<=clock_timestamp() then raise exception 'ROOM_CLOSED'; end if;
  select n into target_seat from generate_series(1,6) n
  where not exists(select 1 from cachaste_rooms.players where room=code_in and seat=n) order by n limit 1;
  if target_seat is null then raise exception 'ROOM_FULL'; end if;
  if exists(select 1 from cachaste_rooms.players where room=code_in and lower(nickname)=lower(player_name)) then raise exception 'NAME_TAKEN'; end if;
  insert into cachaste_rooms.players(room,player,seat,nickname,power) values(code_in,actor,target_seat,player_name,player_power)
   returning * into me;
 end if;

 if action='start' then
  if room_row.host<>actor or room_row.phase<>'lobby' or room_row.deadline<=clock_timestamp() then raise exception 'CANNOT_START'; end if;
  if (select count(*) from cachaste_rooms.players where room=code_in)<3 then raise exception 'NEED_PLAYERS'; end if;
  with families as (
   select distinct on(q.family) q.body || jsonb_build_object('answer',q.answer) as item
   from cachaste.questions q
   where q.subject='Ciencias' and q.module='MC' and q.eligible and q.key like 'Ciencias:PF-SCI-%'
   and (q.body->>'question') is not null
   order by q.family,random()
  )
  select jsonb_agg(item) into room_row.questions from (select item from families order by random() limit 5) selected;
  if coalesce(jsonb_array_length(room_row.questions),0)<>5 then raise exception 'INSUFFICIENT_BANK'; end if;
  update cachaste_rooms.rooms set phase='powers',deadline=clock_timestamp()+interval '15 seconds',questions=room_row.questions where code=code_in;
 elsif action='power' then
  if room_row.phase<>'powers' or room_row.deadline<=clock_timestamp() or coalesce(data->>'round','')<>room_row.round::text then raise exception 'ROUND_CLOSED'; end if;
  if data ? 'target' then
   if coalesce(data->>'target','') !~ '^[1-6]$' or me.used then raise exception 'INVALID_POWER'; end if;
   target_seat:=(data->>'target')::int;
   if (me.power='escudo')<>(target_seat=me.seat) or not exists (
    select 1 from cachaste_rooms.players where room=code_in and seat=target_seat
   ) then raise exception 'INVALID_POWER'; end if;
  end if;
  insert into cachaste_rooms.moves(room,player,round,power_ready,target)
  values(code_in,actor,room_row.round,true,target_seat) on conflict do nothing;
 elsif action='answer' then
  if room_row.phase<>'answer' or room_row.deadline<=clock_timestamp() or coalesce(data->>'round','')<>room_row.round::text then raise exception 'ROUND_CLOSED'; end if;
  if coalesce(data->>'choice','') !~ '^[0-4]$' then raise exception 'INVALID_ANSWER'; end if;
  chosen:=(data->>'choice')::int;
  if chosen>=jsonb_array_length(room_row.questions->(room_row.round-1)->'options') then raise exception 'INVALID_ANSWER'; end if;
  insert into cachaste_rooms.moves(room,player,round,choice) values (code_in,actor,room_row.round,chosen)
  on conflict(room,player,round) do update set choice=excluded.choice where cachaste_rooms.moves.choice is null;
 elsif action not in ('create','join','state') then raise exception 'INVALID_ACTION';
 end if;

 select * into room_row from cachaste_rooms.rooms where code=code_in;

 if room_row.phase='lobby' and room_row.deadline<=clock_timestamp() then raise exception 'ROOM_CLOSED'; end if;
 select count(*) into room_size from cachaste_rooms.players where room=code_in;
 if room_row.phase='powers' then
  select count(*) into active_count from cachaste_rooms.moves where room=code_in and round=room_row.round and power_ready;
  if active_count=room_size or room_row.deadline<=clock_timestamp() then
   update cachaste_rooms.rooms set phase='answer',deadline=clock_timestamp()+interval '95 seconds' where code=code_in returning * into room_row;
  end if;
 elsif room_row.phase='answer' then
  select count(choice) into active_count from cachaste_rooms.moves where room=code_in and round=room_row.round;
  if active_count=room_size or room_row.deadline<=clock_timestamp() then
   perform cachaste_rooms.resolve_round(code_in,room_row.round,(room_row.questions->(room_row.round-1)->>'answer')::int);
   if room_row.round=5 then
    with places as (
     select p.player,rank() over(order by p.score desc) as place
     from cachaste_rooms.players p where p.room=code_in
     and exists(select 1 from cachaste_rooms.moves m where m.room=p.room and m.player=p.player and m.choice is not null)
    )
    update cachaste_rooms.players p set placement=s.place,
     ranking_points=case s.place when 1 then 6 when 2 then 4 when 3 then 2 else 0 end
    from places s where p.room=code_in and p.player=s.player;
    update cachaste_rooms.rooms set phase='finished',finished_at=clock_timestamp() where code=code_in returning * into room_row;
   else
    update cachaste_rooms.rooms set phase='review',deadline=clock_timestamp()+interval '14 seconds' where code=code_in returning * into room_row;
   end if;
  end if;
 elsif room_row.phase='review' and room_row.deadline<=clock_timestamp() then
  update cachaste_rooms.rooms set phase='powers',round=round+1,deadline=clock_timestamp()+interval '15 seconds'
  where code=code_in returning * into room_row;
 end if;

 question:=room_row.questions->(room_row.round-1);
 select * into me from cachaste_rooms.players where room=code_in and player=actor;
 select jsonb_agg(jsonb_build_object('seat',p.seat,'nickname',p.nickname,'score',p.score,'place',p.placement,
  'rankingPoints',p.ranking_points,'host',p.player=room_row.host) order by p.score desc,p.seat)
 into board from cachaste_rooms.players p where p.room=code_in;
 select jsonb_build_object('code',code_in,'phase',room_row.phase,'round',room_row.round,'deadline',room_row.deadline,
  'serverTime',clock_timestamp(),'board',board,'seat',me.seat,'power',me.power,'used',me.used,'isHost',actor=room_row.host,
  'choice',(select choice from cachaste_rooms.moves where room=code_in and player=actor and round=room_row.round),
  'powerReady',exists(select 1 from cachaste_rooms.moves where room=code_in and player=actor and round=room_row.round and power_ready),
  'question',case when room_row.phase in ('answer','review','finished') then jsonb_build_object(
   'prompt',question->'question','options',question->'options','visual',question->'visual','passage',question->'passage',
   'answer',case when room_row.phase<>'answer' then question->'answer' end,
   'explanation',case when room_row.phase<>'answer' then coalesce(question->'explanations'->((question->>'answer')::int),question->'steps'->0) end
  ) end,
  'effects',case when room_row.phase in ('review','finished') then (
   select coalesce(jsonb_agg(jsonb_build_object('power',p.power,'from',p.nickname,'to',t.nickname,'applied',m.applied) order by p.seat),'[]'::jsonb)
   from cachaste_rooms.moves m join cachaste_rooms.players p on (p.room,p.player)=(m.room,m.player)
   join cachaste_rooms.players t on (t.room,t.seat)=(m.room,m.target)
   where m.room=code_in and m.round=room_row.round
  ) end,
  'votes',case when room_row.phase in ('review','finished') then (
   select coalesce(jsonb_object_agg(v.choice,v.n),'{}'::jsonb) from (
    select choice,count(*) n from cachaste_rooms.moves where room=code_in and round=room_row.round and choice is not null group by choice
   ) v
  ) end)
 into reply;
 return reply;
end
$$;

revoke execute on all functions in schema cachaste_rooms from public, anon, authenticated;
grant usage on schema cachaste_rooms to authenticated;
grant execute on function cachaste_rooms.room_action(text,jsonb) to authenticated;
create function public.cachaste_friend_room(action text, data jsonb default '{}'::jsonb)
returns jsonb language sql security invoker set search_path='' as $$
 select cachaste_rooms.room_action(action,data)
$$;
revoke execute on function public.cachaste_friend_room(text,jsonb) from public, anon;
grant execute on function public.cachaste_friend_room(text,jsonb) to authenticated;

commit;
