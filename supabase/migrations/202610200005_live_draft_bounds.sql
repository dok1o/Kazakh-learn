-- Server-side bounds apply even when the browser/Zod validation is bypassed.
-- No model requests, remote migrations or identity approvals are performed here.
begin;
create function public.valid_lesson_draft(p jsonb) returns boolean
language plpgsql immutable set search_path='' as $$
declare b jsonb; a jsonb;
begin
 if jsonb_typeof(p) is distinct from 'object' or octet_length(p::text)>300000 then return false; end if;
 if p->>'version' is distinct from '1'
 or jsonb_typeof(p->'revision') is distinct from 'number' or coalesce(p->>'revision','')!~'^[1-9][0-9]{0,8}$'
 or jsonb_typeof(p->'grade') is distinct from 'number' or coalesce(p->>'grade','')!~'^([1-9]|10|11)$'
 or jsonb_typeof(p->'id') is distinct from 'string' or length(trim(p->>'id')) not between 1 and 200
 or jsonb_typeof(p->'title') is distinct from 'string' or length(trim(p->>'title')) not between 1 and 300
 or jsonb_typeof(p->'objectives') is distinct from 'string' or length(trim(p->>'objectives')) not between 1 and 3000
 or coalesce(p->>'status','') not in ('draft','reviewed')
 or jsonb_typeof(p->'blocks') is distinct from 'array' then return false; end if;
 if jsonb_array_length(p->'blocks') not between 1 and 50 then return false; end if;
 for b in select value from jsonb_array_elements(p->'blocks') loop
  if jsonb_typeof(b) is distinct from 'object'
  or jsonb_typeof(b->'id') is distinct from 'string' or length(trim(b->>'id')) not between 1 and 200
  or coalesce(b->>'kind','') not in ('reading','writing','speaking','listening')
  or jsonb_typeof(b->'title') is distinct from 'string' or length(trim(b->>'title')) not between 1 and 300
  or jsonb_typeof(b->'text') is distinct from 'string' or length(trim(b->>'text')) not between 1 and 10000
  or jsonb_typeof(b->'explanation') is distinct from 'string' or length(b->>'explanation')>3000
  or jsonb_typeof(b->'minutes') is distinct from 'number' or coalesce(b->>'minutes','')!~'^([1-9]|[1-8][0-9]|90)$'
  or jsonb_typeof(b->'accepted') is distinct from 'array' then return false; end if;
  if jsonb_array_length(b->'accepted')>20 then return false; end if;
  for a in select value from jsonb_array_elements(b->'accepted') loop
   if jsonb_typeof(a) is distinct from 'string' or length(trim(a#>>'{}')) not between 1 and 1000 then return false; end if;
  end loop;
 end loop;
 if (select count(*) from jsonb_array_elements(p->'blocks')) <>
    (select count(distinct value->>'id') from jsonb_array_elements(p->'blocks')) then return false; end if;
 return true;
end $$;
revoke all on function public.valid_lesson_draft(jsonb) from public;
-- NOT VALID preserves old historical rows; all future inserts/updates are checked.
alter table public.teacher_lesson_versions add constraint bounded_lesson_draft
 check(public.valid_lesson_draft(draft)) not valid;
create or replace function public.create_live_room(p_draft jsonb) returns uuid language plpgsql security definer set search_path='' as $$
declare v uuid; r uuid;
begin
 if auth.uid() is null or not public.is_teacher() then raise exception 'Verified teacher required'; end if;
 if p_draft->>'status' is distinct from 'reviewed' then raise exception 'Reviewed lesson required'; end if;
 if not public.valid_lesson_draft(p_draft) then raise exception 'Invalid lesson blocks or metadata'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('live-create:'||auth.uid()::text));
 if (select count(*) from public.live_rooms where teacher_id=auth.uid() and created_at>now()-interval '1 hour') >= 20 then raise exception 'Room limit reached'; end if;
 insert into public.teacher_lesson_versions(owner_id,draft) values(auth.uid(),p_draft) returning id into v;
 insert into public.live_rooms(teacher_id,lesson_version_id) values(auth.uid(),v) returning id into r;
 return r;
end $$;
create or replace function public.control_live_room(p_room uuid,p_state text,p_stage int,p_revision int) returns void language plpgsql security definer set search_path='' as $$
declare r public.live_rooms; n int;
begin
 select * into r from public.live_rooms where id=p_room for update;
 if auth.uid() is null or r.teacher_id is distinct from auth.uid() or not public.is_teacher() then raise exception 'Access denied'; end if;
 if r.expires_at<now() or r.state='Finished' then raise exception 'Room closed'; end if;
 if p_revision is null or r.revision<>p_revision then raise exception 'Room changed; refresh first'; end if;
 select jsonb_array_length(draft->'blocks') into n from public.teacher_lesson_versions where id=r.lesson_version_id;
 if p_state is null or p_state not in ('Active','Paused','Finished') or p_stage is null or p_stage<0 or p_stage>=n then raise exception 'Invalid transition'; end if;
 update public.live_rooms set state=p_state,stage=p_stage,revision=revision+1 where id=p_room;
end $$;
revoke all on function public.create_live_room(jsonb),public.control_live_room(uuid,text,int,int) from public;
grant execute on function public.create_live_room(jsonb),public.control_live_room(uuid,text,int,int) to authenticated;
commit;
