-- Static curriculum structure is imported by an operator, never supplied by a learner/AI.
begin;
create table public.curriculum_publications (
 id text not null, version text not null, book_id text not null,
 payload jsonb not null check(jsonb_typeof(payload)='object'),
 published_at timestamptz not null default now(), primary key(id,version)
);
create function public.prevent_curriculum_mutation() returns trigger language plpgsql set search_path='' as $$
begin raise exception 'Curriculum versions are immutable; publish a new version'; end $$;
create trigger immutable_curriculum before update or delete on public.curriculum_publications for each row execute function public.prevent_curriculum_mutation();
alter table public.curriculum_publications enable row level security;
create policy read_curriculum on public.curriculum_publications for select to authenticated using(true);
-- No client write policy: publication requires operator verification and service credentials.
create table public.curriculum_jobs (
 cache_key text primary key check(cache_key ~ '^til-v1-[a-f0-9]{64}$'),
 requested_by uuid not null references auth.users on delete cascade,
 context jsonb not null, status text not null default 'queued' check(status in ('queued','running','succeeded','failed')),
 attempts int not null default 0 check(attempts between 0 and 2),
 lease uuid, lease_until timestamptz, created_at timestamptz not null default now(),
 error_code text
);
create index curriculum_jobs_schedule on public.curriculum_jobs(status,created_at);
create index curriculum_jobs_owner_budget on public.curriculum_jobs(requested_by,created_at);
alter table public.curriculum_jobs enable row level security;
create policy own_curriculum_jobs on public.curriculum_jobs for select to authenticated using(requested_by=auth.uid() and public.is_teacher());
create table public.curriculum_content (
 cache_key text primary key references public.curriculum_jobs on delete cascade,
 context jsonb not null, lesson jsonb not null,
 technical_status text not null check(technical_status='passed'),
 review_status text not null default 'pending-review' check(review_status in ('pending-review','human-approved','rejected')),
 reviewed_by uuid references auth.users, reviewed_at timestamptz,
 created_at timestamptz not null default now(),
 check((review_status='pending-review' and reviewed_by is null and reviewed_at is null) or (review_status<>'pending-review' and reviewed_by is not null and reviewed_at is not null))
);
alter table public.curriculum_content enable row level security;
create policy read_curriculum_content on public.curriculum_content for select to authenticated using(review_status='human-approved' or public.is_teacher());
create function public.enqueue_curriculum_job(p_key text,p_user uuid,p_context jsonb) returns text language plpgsql security definer set search_path='' as $$
begin
 perform pg_advisory_xact_lock(206102004);
 if not exists(select 1 from public.platform_roles where user_id=p_user and role='teacher') then raise exception 'Teacher role required'; end if;
 if exists(select 1 from public.curriculum_jobs where cache_key=p_key) then return p_key; end if;
 if (select count(*) from public.curriculum_jobs where created_at>now()-interval '1 day')>=30 then raise exception 'Global budget reached'; end if;
 if (select count(*) from public.curriculum_jobs where requested_by=p_user and created_at>now()-interval '1 day')>=5 then raise exception 'Daily user budget reached'; end if;
 insert into public.curriculum_jobs(cache_key,requested_by,context) values(p_key,p_user,p_context);
 return p_key;
end $$;
create table public.curriculum_generation_attempts (
 cache_key text not null references public.curriculum_jobs on delete cascade, at timestamptz not null default now()
);
create index curriculum_attempt_budget on public.curriculum_generation_attempts(at);
alter table public.curriculum_generation_attempts enable row level security;
create function public.claim_curriculum_job() returns jsonb language plpgsql security definer set search_path='' as $$
declare j public.curriculum_jobs; token uuid:=gen_random_uuid();
begin
 perform pg_advisory_xact_lock(206102004);
 if (select count(*) from public.curriculum_generation_attempts where at>now()-interval '1 day')>=60 then return null; end if;
 update public.curriculum_jobs set status='failed',error_code='lease-exhausted',lease=null,lease_until=null where status='running' and lease_until<now() and attempts>=2;
 if (select count(*) from public.curriculum_jobs where status='running' and lease_until>now())>=2 then return null; end if;
 select * into j from public.curriculum_jobs where (status='queued' or (status='running' and lease_until<now())) and attempts<2 order by created_at for update skip locked limit 1;
 if j.cache_key is null then return null; end if;
 insert into public.curriculum_generation_attempts(cache_key) values(j.cache_key);
 update public.curriculum_jobs set status='running',attempts=attempts+1,lease=token,lease_until=now()+interval '90 seconds' where cache_key=j.cache_key;
 return jsonb_build_object('key',j.cache_key,'lease',token,'context',j.context);
end $$;
create function public.finish_curriculum_job(p_key text,p_lease uuid,p_lesson jsonb,p_error text) returns boolean language plpgsql security definer set search_path='' as $$
declare j public.curriculum_jobs;
begin
 select * into j from public.curriculum_jobs where cache_key=p_key and status='running' and lease=p_lease and lease_until>now() for update;
 if j.cache_key is null then return false; end if;
 if p_lesson is not null then
  insert into public.curriculum_content(cache_key,context,lesson,technical_status) values(p_key,j.context,p_lesson,'passed') on conflict do nothing;
  update public.curriculum_jobs set status='succeeded',lease=null,lease_until=null where cache_key=p_key;
 else
  update public.curriculum_jobs set status=case when p_error='transient' and attempts<2 then 'queued' else 'failed' end,error_code=left(p_error,100),lease=null,lease_until=null where cache_key=p_key;
 end if;
 return true;
end $$;
create table public.curriculum_review_audit (
 id bigint generated always as identity primary key, cache_key text not null references public.curriculum_content,
 reviewer uuid not null references auth.users, approved boolean not null, at timestamptz not null default now()
);
alter table public.curriculum_review_audit enable row level security;
create policy read_curriculum_reviews on public.curriculum_review_audit for select to authenticated using(public.is_teacher());
-- Explicit human action. Generated JSON has no capability to approve itself.
create function public.review_curriculum_content(p_key text,p_approve boolean) returns void language plpgsql security definer set search_path='' as $$
begin
 if not public.is_teacher() then raise exception 'Teacher role required'; end if;
 update public.curriculum_content set review_status=case when p_approve then 'human-approved' else 'rejected' end,reviewed_by=auth.uid(),reviewed_at=now() where cache_key=p_key;
 if not found then raise exception 'Content not found'; end if;
 insert into public.curriculum_review_audit(cache_key,reviewer,approved) values(p_key,auth.uid(),p_approve);
end $$;
revoke all on function public.enqueue_curriculum_job(text,uuid,jsonb),public.claim_curriculum_job(),public.finish_curriculum_job(text,uuid,jsonb,text),public.review_curriculum_content(text,boolean) from public;
grant execute on function public.review_curriculum_content(text,boolean) to authenticated;
-- service_role exists on hosted Supabase. Local test harness must create it explicitly.
grant execute on function public.enqueue_curriculum_job(text,uuid,jsonb),public.claim_curriculum_job(),public.finish_curriculum_job(text,uuid,jsonb,text) to service_role;
grant select on public.curriculum_publications,public.curriculum_jobs,public.curriculum_content to authenticated;
grant select on public.curriculum_review_audit to authenticated;
grant select on public.curriculum_publications,public.curriculum_jobs,public.curriculum_content to service_role;
commit;
