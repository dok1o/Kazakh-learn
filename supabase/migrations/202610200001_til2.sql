-- Apply AFTER schema.sql. Additive migration: no legacy learning data removed.
-- Cloud pilot only; requires database/security review before use with minors.
begin;
alter table public.user_profiles drop constraint if exists user_profiles_interface_locale_check;
alter table public.user_profiles add constraint user_profiles_interface_locale_check check (interface_locale in ('en','ru','kk'));

create table public.platform_roles (
  user_id uuid references auth.users on delete cascade,
  role text check (role in ('teacher','administrator')), verified_at timestamptz not null default now(),
  primary key(user_id,role)
);
alter table public.platform_roles enable row level security;
create policy read_own_roles on public.platform_roles for select to authenticated using(user_id = auth.uid());
-- No client INSERT/UPDATE/DELETE policy. Operator grants verified roles with SQL/service backend only.
create function public.is_teacher() returns boolean language sql stable security definer set search_path = '' as $$
 select exists(select 1 from public.platform_roles where user_id=auth.uid() and role in ('teacher','administrator'));
$$;
revoke all on function public.is_teacher() from public;
grant execute on function public.is_teacher() to authenticated;

create table public.learner_snapshots (
 user_id uuid primary key references auth.users on delete cascade,
 payload jsonb not null check(jsonb_typeof(payload)='object' and octet_length(payload::text)<2000000),
 created_at timestamptz not null default now()
);
alter table public.learner_snapshots enable row level security;
create policy snapshot_read on public.learner_snapshots for select to authenticated using(user_id=auth.uid());
create policy snapshot_insert on public.learner_snapshots for insert to authenticated with check(user_id=auth.uid());
create policy snapshot_delete on public.learner_snapshots for delete to authenticated using(user_id=auth.uid());
-- Deliberately no UPDATE: initial transfer is idempotent, never silently replaces another device.

create table public.teacher_lesson_versions (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users on delete cascade,
 draft jsonb not null check (jsonb_typeof(draft)='object' and jsonb_array_length(draft->'blocks') between 1 and 50 and octet_length(draft::text)<300000),
 created_at timestamptz not null default now()
);
alter table public.teacher_lesson_versions enable row level security;
create policy own_teacher_versions on public.teacher_lesson_versions for all to authenticated using(owner_id=auth.uid() and public.is_teacher()) with check(owner_id=auth.uid() and public.is_teacher());

create table public.school_classes (
 id uuid primary key default gen_random_uuid(), teacher_id uuid not null references auth.users on delete cascade,
 title text not null check(length(title) between 1 and 100), grade int not null check(grade between 1 and 11), created_at timestamptz default now()
);
create table public.class_memberships (
 class_id uuid references public.school_classes on delete cascade, student_id uuid references auth.users on delete cascade, primary key(class_id,student_id)
);
alter table public.school_classes enable row level security;
alter table public.class_memberships enable row level security;
create policy own_classes on public.school_classes for all to authenticated using(teacher_id=auth.uid() and public.is_teacher()) with check(teacher_id=auth.uid() and public.is_teacher());
create policy own_membership on public.class_memberships for select to authenticated using(student_id=auth.uid() or exists(select 1 from public.school_classes c where c.id=class_id and c.teacher_id=auth.uid()));
-- Class invitation/assignment workflow is intentionally not enabled yet.

create table public.live_rooms (
 id uuid primary key default gen_random_uuid(), teacher_id uuid not null references auth.users on delete cascade,
 lesson_version_id uuid not null references public.teacher_lesson_versions on delete cascade,
 code text unique not null default upper(substr(replace(gen_random_uuid()::text,'-',''),1,8)),
 state text not null default 'Lobby' check(state in ('Lobby','Active','Paused','Finished')),
 stage int not null default 0 check(stage>=0), revision int not null default 0,
 expires_at timestamptz not null default now()+interval '4 hours', created_at timestamptz default now()
);
create table public.room_members (
 room_id uuid references public.live_rooms on delete cascade, user_id uuid references auth.users on delete cascade,
 joined_at timestamptz default now(), primary key(room_id,user_id)
);
create table public.room_answers (
 room_id uuid references public.live_rooms on delete cascade, user_id uuid references auth.users on delete cascade,
 stage int not null, response text not null check(length(response)<=10000), correct boolean,
 created_at timestamptz default now(), primary key(room_id,user_id,stage)
);
create table public.room_join_attempts (
 user_id uuid references auth.users on delete cascade, at timestamptz default now()
);
create index on public.room_join_attempts(user_id,at);
create index on public.room_members(user_id);
create index on public.room_answers(room_id,stage);
alter table public.live_rooms enable row level security;
alter table public.room_members enable row level security;
alter table public.room_answers enable row level security;
alter table public.room_join_attempts enable row level security;
-- These tables have NO direct client policies; all access through audited RPC projections.

create function public.create_live_room(p_draft jsonb) returns uuid language plpgsql security definer set search_path='' as $$
declare v uuid; r uuid;
begin
 if auth.uid() is null or not public.is_teacher() then raise exception 'Verified teacher required'; end if;
 if p_draft->>'status' is distinct from 'reviewed' or jsonb_typeof(p_draft->'blocks') is distinct from 'array' or jsonb_array_length(p_draft->'blocks') not between 1 and 50 then raise exception 'Reviewed lesson required'; end if;
 if exists(select 1 from jsonb_array_elements(p_draft->'blocks') b where b->>'id' is null or b->>'text' is null or jsonb_typeof(b->'accepted') is distinct from 'array') then raise exception 'Invalid lesson blocks'; end if;
 if (select count(*) from public.live_rooms where teacher_id=auth.uid() and created_at>now()-interval '1 hour') >= 20 then raise exception 'Room limit reached'; end if;
 insert into public.teacher_lesson_versions(owner_id,draft) values(auth.uid(),p_draft) returning id into v;
 insert into public.live_rooms(teacher_id,lesson_version_id) values(auth.uid(),v) returning id into r;
 return r;
end $$;

create function public.join_live_room(p_code text) returns uuid language plpgsql security definer set search_path='' as $$
declare r uuid;
begin
 if auth.uid() is null then raise exception 'Sign in required'; end if;
 -- Persist attempts even on invalid codes by returning NULL (not rolling back via exception).
 if (select count(*) from public.room_join_attempts where user_id=auth.uid() and at>now()-interval '10 minutes') >= 10 then return null; end if;
 insert into public.room_join_attempts(user_id) values(auth.uid());
 select id into r from public.live_rooms where code=upper(trim(p_code)) and expires_at>now() and state<>'Finished';
 if r is null then return null; end if;
 insert into public.room_members(room_id,user_id) values(r,auth.uid()) on conflict do nothing;
 return r;
end $$;

create function public.read_live_room(p_room uuid) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare r public.live_rooms; d jsonb; b jsonb; teacher boolean; report jsonb;
begin
 select * into r from public.live_rooms where id=p_room;
 if r.id is null or auth.uid() is null then raise exception 'Room unavailable'; end if;
 teacher := r.teacher_id=auth.uid() and public.is_teacher();
 if not teacher and not exists(select 1 from public.room_members where room_id=r.id and user_id=auth.uid()) then raise exception 'Access denied'; end if;
 if r.expires_at<now() and r.state<>'Finished' then raise exception 'Room expired'; end if;
 select draft into d from public.teacher_lesson_versions where id=r.lesson_version_id;
 b := d->'blocks'->r.stage;
 if teacher then
   select coalesce(jsonb_agg(jsonb_build_object('stage',a.stage,'responses',a.n,'graded',a.graded,'correct',a.correct)), '[]') into report
   from (select stage,count(*) n,count(correct) graded,count(*) filter(where correct) correct from public.room_answers where room_id=r.id group by stage) a;
 end if;
 return jsonb_build_object('id',r.id,'title',d->>'title','state',r.state,'stage',r.stage,'revision',r.revision,'teacher',teacher,
   'code',case when teacher then r.code else null end,'participants',(select count(*) from public.room_members where room_id=r.id),
   'total',jsonb_array_length(d->'blocks'),
   'task',case when r.state='Lobby' then null else jsonb_build_object('id',b->>'id','title',b->>'title','text',b->>'text','kind',b->>'kind') end,
   'explanation',case when r.state in ('Paused','Finished') then b->>'explanation' else null end,
   'submitted',exists(select 1 from public.room_answers where room_id=r.id and user_id=auth.uid() and stage=r.stage),
   'report',report);
end $$;

create function public.control_live_room(p_room uuid,p_state text,p_stage int,p_revision int) returns void language plpgsql security definer set search_path='' as $$
declare r public.live_rooms; n int;
begin
 select * into r from public.live_rooms where id=p_room for update;
 if auth.uid() is null or r.teacher_id is distinct from auth.uid() or not public.is_teacher() then raise exception 'Access denied'; end if;
 if r.expires_at<now() or r.state='Finished' then raise exception 'Room closed'; end if;
 if r.revision<>p_revision then raise exception 'Room changed; refresh first'; end if;
 select jsonb_array_length(draft->'blocks') into n from public.teacher_lesson_versions where id=r.lesson_version_id;
 if p_state not in ('Active','Paused','Finished') or p_stage<0 or p_stage>=n then raise exception 'Invalid transition'; end if;
 update public.live_rooms set state=p_state,stage=p_stage,revision=revision+1 where id=p_room;
end $$;

create function public.submit_live_answer(p_room uuid,p_stage int,p_response text) returns void language plpgsql security definer set search_path='' as $$
declare r public.live_rooms; b jsonb; ok boolean;
begin
 -- Row lock serialises teacher control and answers: state is checked on the server.
 select * into r from public.live_rooms where id=p_room for update;
 if auth.uid() is null or not exists(select 1 from public.room_members where room_id=r.id and user_id=auth.uid()) then raise exception 'Join room first'; end if;
 if r.state<>'Active' or r.expires_at<now() or r.stage<>p_stage then raise exception 'Answers are closed or stage changed'; end if;
 if p_response is null or length(trim(p_response))=0 or length(p_response)>10000 then raise exception 'Invalid answer length'; end if;
 select draft->'blocks'->r.stage into b from public.teacher_lesson_versions where id=r.lesson_version_id;
 if jsonb_array_length(b->'accepted')>0 then
   select exists(select 1 from jsonb_array_elements_text(b->'accepted') a where lower(trim(regexp_replace(normalize(a,NFC),'[[:punct:][:space:]]+',' ','g'))) = lower(trim(regexp_replace(normalize(p_response,NFC),'[[:punct:][:space:]]+',' ','g')))) into ok;
 else ok := null; end if;
 insert into public.room_answers(room_id,user_id,stage,response,correct) values(r.id,auth.uid(),p_stage,p_response,ok) on conflict do nothing;
end $$;

create table public.ai_generation_log (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users on delete cascade,
 created_at timestamptz not null default now(), status text not null default 'reserved' check(status in ('reserved','success','failed'))
);
alter table public.ai_generation_log enable row level security;
create policy own_ai_log on public.ai_generation_log for select to authenticated using(user_id=auth.uid());
create function public.reserve_ai_request() returns uuid language plpgsql security definer set search_path='' as $$
declare i uuid;
begin
 if not public.is_teacher() then raise exception 'Verified teacher required'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(auth.uid()::text));
 if (select count(*) from public.ai_generation_log where user_id=auth.uid() and created_at>now()-interval '1 day')>=20 then raise exception 'Daily generation limit reached'; end if;
 insert into public.ai_generation_log(user_id) values(auth.uid()) returning id into i; return i;
end $$;

-- SECURITY DEFINER functions must not inherit PUBLIC execute permissions.
revoke all on function public.create_live_room(jsonb),public.join_live_room(text),public.read_live_room(uuid),public.control_live_room(uuid,text,int,int),public.submit_live_answer(uuid,int,text),public.reserve_ai_request() from public;
grant execute on function public.create_live_room(jsonb),public.join_live_room(text),public.read_live_room(uuid),public.control_live_room(uuid,text,int,int),public.submit_live_answer(uuid,int,text),public.reserve_ai_request() to authenticated;
-- Deny anonymous access to legacy content tables (previous schema did not enable RLS).
alter table public.chapters enable row level security;
alter table public.lessons enable row level security;
alter table public.exercises enable row level security;
alter table public.vocabulary enable row level security;
commit;
