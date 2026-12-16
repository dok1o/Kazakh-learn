begin;
alter table public.school_classes add column current_topic text not null default '' check(length(current_topic)<=500);
alter table public.school_classes add column management_revision int not null default 0;
create function public.manage_school_class(p_class uuid,p_revision int,p_action text,p_value text) returns void
language plpgsql security definer set search_path='' as $$
declare c public.school_classes;
begin
 select * into c from public.school_classes where id=p_class for update;
 if c.id is null or not public.is_class_teacher(p_class) then raise exception 'Class teacher required'; end if;
 if p_revision is null or c.management_revision<>p_revision then raise exception 'Class changed; refresh first'; end if;
 if p_action='topic' then
  if c.archived or p_value is null or length(trim(p_value)) not between 1 and 500 then raise exception 'Invalid topic or archived'; end if;
  update public.school_classes set current_topic=trim(p_value) where id=p_class;
 elsif p_action='rename' then
  if p_value is null or length(trim(p_value)) not between 1 and 100 then raise exception 'Invalid class title'; end if;
  update public.school_classes set title=trim(p_value) where id=p_class;
 elsif p_action='rotate-invite' then
  if c.archived then raise exception 'Class archived'; end if;
  update public.school_classes set invite_code=upper(substr(replace(gen_random_uuid()::text,'-',''),1,12)) where id=p_class;
 elsif p_action='remove-member' then
  if p_value is null or not exists(select 1 from public.class_memberships where class_id=p_class and student_id::text=p_value) then raise exception 'Member unavailable'; end if;
  delete from public.class_memberships where class_id=p_class and student_id::text=p_value;
 else raise exception 'Invalid action'; end if;
 update public.school_classes set management_revision=management_revision+1 where id=p_class;
end $$;
-- Keep the existing assignment projection, adding versioned class metadata only.
alter function public.school_dashboard() rename to school_dashboard_base;
revoke all on function public.school_dashboard_base() from authenticated,public;
create function public.school_dashboard() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare d jsonb; classes jsonb;
begin
 d:=public.school_dashboard_base();
 select coalesce(jsonb_agg(c.value||jsonb_build_object('currentTopic',s.current_topic,'managementRevision',s.management_revision)),'[]') into classes
 from jsonb_array_elements(d->'classes') c join public.school_classes s on s.id::text=c.value->>'id';
 -- Removed members keep their personal work history via its dedicated RPC, but no longer receive class assignments/material.
 return jsonb_set(jsonb_set(d,'{classes}',classes),'{assignments}',
  (select coalesce(jsonb_agg(a.value),'[]') from jsonb_array_elements(d->'assignments') a where
   public.is_class_teacher((a.value->>'classId')::uuid) or exists(select 1 from public.class_memberships m where m.class_id::text=a.value->>'classId' and m.student_id=auth.uid())));
end $$;
-- Reject null optimistic versions/statuses before the original checked work transition.
alter function public.update_assignment_work(uuid,uuid,int,text,text) rename to update_assignment_work_base;
revoke all on function public.update_assignment_work_base(uuid,uuid,int,text,text) from public,authenticated;
create function public.update_assignment_work(p_assignment uuid,p_student uuid,p_version int,p_status text,p_text text) returns void
language plpgsql security definer set search_path='' as $$
begin
 if p_version is null or p_status is null then raise exception 'Work version and status required'; end if;
 perform public.update_assignment_work_base(p_assignment,p_student,p_version,p_status,p_text);
end $$;
create function public.edit_assignment(p_assignment uuid,p_title text,p_instructions text,p_rubric text,p_due timestamptz) returns void
language plpgsql security definer set search_path='' as $$
declare cid uuid;
begin
 select class_id into cid from public.assignments where id=p_assignment;
 perform 1 from public.school_classes where id=cid and not archived for update;
 if not found or not public.is_class_teacher(cid) then raise exception 'Class teacher required'; end if;
 if exists(select 1 from public.assignment_work where assignment_id=p_assignment and version>0) then raise exception 'Work already started; create a new assignment'; end if;
 update public.assignments set title=p_title,instructions=p_instructions,rubric=p_rubric,due_at=p_due where id=p_assignment;
end $$;
revoke all on function public.manage_school_class(uuid,int,text,text),public.school_dashboard(),public.update_assignment_work(uuid,uuid,int,text,text),public.edit_assignment(uuid,text,text,text,timestamptz) from public;
grant execute on function public.manage_school_class(uuid,int,text,text),public.school_dashboard(),public.update_assignment_work(uuid,uuid,int,text,text),public.edit_assignment(uuid,text,text,text,timestamptz) to authenticated;
commit;
