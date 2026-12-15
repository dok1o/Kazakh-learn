-- Independent class membership; live-room joins grant NO school access.
begin;
alter table public.school_classes add column program_id text not null default 'manual' check(length(program_id) between 1 and 200);
alter table public.school_classes add column invite_code text unique not null default upper(substr(replace(gen_random_uuid()::text,'-',''),1,12));
alter table public.school_classes add column archived boolean not null default false;
create table public.class_join_attempts(user_id uuid references auth.users on delete cascade,at timestamptz not null default now());
create index on public.class_join_attempts(user_id,at);
alter table public.class_join_attempts enable row level security;
create function public.is_class_teacher(p_class uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.school_classes where id=p_class and teacher_id=auth.uid()) and public.is_teacher();
$$;
create function public.join_school_class(p_code text) returns uuid language plpgsql security definer set search_path='' as $$
declare cid uuid;
begin
 if auth.uid() is null then raise exception 'Sign in required'; end if;
 if (select count(*) from public.class_join_attempts where user_id=auth.uid() and at>now()-interval '10 minutes')>=10 then return null; end if;
 insert into public.class_join_attempts(user_id) values(auth.uid());
 select id into cid from public.school_classes where invite_code=upper(trim(p_code)) and not archived for update;
 if cid is null then return null; end if;
 insert into public.class_memberships values(cid,auth.uid()) on conflict do nothing;
 return cid;
end $$;
create table public.assignments(
 id uuid primary key default gen_random_uuid(), class_id uuid not null references public.school_classes on delete cascade,
 title text not null check(length(trim(title)) between 1 and 300),
 kind text not null check(kind in ('reading','listening','speaking','writing','grammar','project','interactive')),
 instructions text not null check(length(trim(instructions)) between 1 and 20000),
 rubric text not null check(length(trim(rubric)) between 1 and 10000),
 due_at timestamptz, created_at timestamptz not null default now()
);
create table public.assignment_work(
 assignment_id uuid references public.assignments on delete cascade, student_id uuid references auth.users on delete cascade,
 status text not null default 'Assigned' check(status in ('Assigned','In Progress','Submitted','Under Review','Reviewed','Revision Requested')),
 response text not null default '' check(length(response)<=30000), feedback text not null default '' check(length(feedback)<=10000),
 version int not null default 0, updated_at timestamptz not null default now(), primary key(assignment_id,student_id)
);
create table public.assignment_history(
 id bigint generated always as identity primary key, assignment_id uuid not null, student_id uuid not null,
 actor_id uuid references auth.users on delete set null, status text not null, response text not null, feedback text not null,
 version int not null, created_at timestamptz not null default now(),
 foreign key(assignment_id,student_id) references public.assignment_work on delete cascade,
 unique(assignment_id,student_id,version)
);
alter table public.assignments enable row level security;
alter table public.assignment_work enable row level security;
alter table public.assignment_history enable row level security;
-- No direct writes or reads: invitations and projections must never leak class invite codes.
create function public.school_dashboard() returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('teacher',public.is_teacher(),
 'classes',coalesce((select jsonb_agg(jsonb_build_object('id',c.id,'title',c.title,'grade',c.grade,'program',c.program_id,'archived',c.archived,
 'teacher',c.teacher_id=auth.uid(),'inviteCode',case when public.is_class_teacher(c.id) then c.invite_code else null end,
 'members',case when public.is_class_teacher(c.id) then (select coalesce(jsonb_agg(m.student_id),'[]') from public.class_memberships m where m.class_id=c.id) else '[]'::jsonb end))
 from public.school_classes c where auth.uid() is not null and (public.is_class_teacher(c.id) or exists(select 1 from public.class_memberships m where m.class_id=c.id and m.student_id=auth.uid()))),'[]'),
 'assignments',coalesce((select jsonb_agg(jsonb_build_object('id',a.id,'classId',a.class_id,'title',a.title,'kind',a.kind,'instructions',a.instructions,'rubric',a.rubric,'dueAt',a.due_at,
 'work',(select coalesce(jsonb_agg(jsonb_build_object('studentId',w.student_id,'status',w.status,'response',w.response,'feedback',w.feedback,'version',w.version)), '[]') from public.assignment_work w where w.assignment_id=a.id and (w.student_id=auth.uid() or public.is_class_teacher(a.class_id)))))
 from public.assignments a where auth.uid() is not null and (public.is_class_teacher(a.class_id) or exists(select 1 from public.assignment_work w where w.assignment_id=a.id and w.student_id=auth.uid()))),'[]'));
$$;
create function public.create_assignment(p_class uuid,p_title text,p_kind text,p_instructions text,p_rubric text,p_due timestamptz,p_students uuid[] default null) returns uuid language plpgsql security definer set search_path='' as $$
declare aid uuid;
begin
 perform 1 from public.school_classes where id=p_class and not archived for update;
 if not found or not public.is_class_teacher(p_class) then raise exception 'Access denied or archived'; end if;
 if p_students is not null and (cardinality(p_students)=0 or exists(select 1 from unnest(p_students) s where not exists(select 1 from public.class_memberships where class_id=p_class and student_id=s))) then raise exception 'Recipients must be class members'; end if;
 insert into public.assignments(class_id,title,kind,instructions,rubric,due_at) values(p_class,p_title,p_kind,p_instructions,p_rubric,p_due) returning id into aid;
 insert into public.assignment_work(assignment_id,student_id) select aid,student_id from public.class_memberships where class_id=p_class and (p_students is null or student_id=any(p_students));
 insert into public.assignment_history(assignment_id,student_id,actor_id,status,response,feedback,version) select assignment_id,student_id,auth.uid(),status,response,feedback,version from public.assignment_work where assignment_id=aid;
 return aid;
end $$;
create function public.update_assignment_work(p_assignment uuid,p_student uuid,p_version int,p_status text,p_text text) returns void language plpgsql security definer set search_path='' as $$
declare w public.assignment_work; cid uuid; teacher boolean;
begin
 select class_id into cid from public.assignments where id=p_assignment;
 -- Serialise archive and assignment updates in consistent lock order.
 perform 1 from public.school_classes where id=cid and not archived for update;
 if not found then raise exception 'Class unavailable or archived'; end if;
 select * into w from public.assignment_work where assignment_id=p_assignment and student_id=p_student for update;
 if w.assignment_id is null or auth.uid() is null then raise exception 'Access denied'; end if;
 teacher:=public.is_class_teacher(cid);
 if not teacher and (p_student<>auth.uid() or not exists(select 1 from public.class_memberships where class_id=cid and student_id=auth.uid())) then raise exception 'Access denied'; end if;
 if w.version<>p_version then raise exception 'Work changed; refresh first'; end if;
 if teacher then
  if p_status not in ('Under Review','Reviewed','Revision Requested') or w.status not in ('Submitted','Under Review','Revision Requested','Reviewed') then raise exception 'Invalid review transition'; end if;
  if p_text is null or length(p_text)>10000 or (p_status in ('Reviewed','Revision Requested') and length(trim(p_text))=0) then raise exception 'Feedback required'; end if;
  update public.assignment_work set status=p_status,feedback=p_text,version=version+1,updated_at=now() where assignment_id=p_assignment and student_id=p_student;
 else
  if p_status not in ('In Progress','Submitted') or w.status not in ('Assigned','In Progress','Revision Requested') then raise exception 'Work is locked for review'; end if;
  if p_text is null or length(p_text)>30000 or (p_status='Submitted' and length(trim(p_text))=0) then raise exception 'Response required'; end if;
  update public.assignment_work set status=p_status,response=p_text,version=version+1,updated_at=now() where assignment_id=p_assignment and student_id=p_student;
 end if;
 insert into public.assignment_history(assignment_id,student_id,actor_id,status,response,feedback,version) select assignment_id,student_id,auth.uid(),status,response,feedback,version from public.assignment_work where assignment_id=p_assignment and student_id=p_student;
end $$;
create function public.read_assignment_history(p_assignment uuid,p_student uuid) returns setof public.assignment_history language sql stable security definer set search_path='' as $$
 select h.* from public.assignment_history h join public.assignments a on a.id=h.assignment_id where h.assignment_id=p_assignment and h.student_id=p_student and (auth.uid()=p_student or public.is_class_teacher(a.class_id)) order by h.version;
$$;
revoke all on function public.is_class_teacher(uuid),public.join_school_class(text),public.school_dashboard(),public.create_assignment(uuid,text,text,text,text,timestamptz,uuid[]),public.update_assignment_work(uuid,uuid,int,text,text),public.read_assignment_history(uuid,uuid) from public;
grant execute on function public.is_class_teacher(uuid),public.join_school_class(text),public.school_dashboard(),public.create_assignment(uuid,text,text,text,text,timestamptz,uuid[]),public.update_assignment_work(uuid,uuid,int,text,text),public.read_assignment_history(uuid,uuid) to authenticated;
commit;
