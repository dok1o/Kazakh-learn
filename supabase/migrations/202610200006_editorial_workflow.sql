-- Separate, version-bound editorial authority. Local checkboxes confer no role.
begin;
alter table public.platform_roles drop constraint platform_roles_role_check;
alter table public.platform_roles add constraint platform_roles_role_check check(role in ('teacher','administrator','methodist'));
create function public.can_review_material() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.platform_roles where user_id=auth.uid() and role in ('methodist','administrator'));
$$;
create function public.is_platform_admin() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.platform_roles where user_id=auth.uid() and role='administrator');
$$;
create table public.editorial_materials(
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users on delete cascade,
 revision int not null default 1 check(revision>0),
 status text not null default 'Draft' check(status in ('Draft','PendingReview','ChangesRequested','Approved','Published')),
 draft jsonb not null check(public.valid_lesson_draft(draft)), updated_at timestamptz not null default now()
);
create table public.editorial_versions(
 material_id uuid not null references public.editorial_materials on delete cascade,
 revision int not null, draft jsonb not null, created_at timestamptz not null default now(),
 primary key(material_id,revision)
);
create table public.editorial_events(
 id bigint generated always as identity primary key,
 material_id uuid not null, revision int not null,
 actor_id uuid references auth.users on delete set null, action text not null check(action in ('save','submit','request-changes','approve','publish')),
 note text not null check(length(note)<=5000), checks jsonb not null default '{}', at timestamptz not null default now(),
 foreign key(material_id,revision) references public.editorial_versions on delete cascade
);
create table public.editorial_publications(
 material_id uuid not null, revision int not null, published_by uuid references auth.users on delete set null,
 published_at timestamptz not null default now(),
 primary key(material_id,revision), foreign key(material_id,revision) references public.editorial_versions on delete cascade
);
alter table public.editorial_materials enable row level security;
alter table public.editorial_versions enable row level security;
alter table public.editorial_events enable row level security;
alter table public.editorial_publications enable row level security;
-- No direct client policies. RPCs project only authorised materials, never private unrelated drafts.
create function public.save_editorial_material(p_id uuid,p_revision int,p_draft jsonb) returns uuid
language plpgsql security definer set search_path='' as $$
declare m public.editorial_materials; v_id uuid; v_rev int; d jsonb;
begin
 if auth.uid() is null or not public.is_teacher() then raise exception 'Teacher role required'; end if;
 if not public.valid_lesson_draft(p_draft) then raise exception 'Invalid lesson'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('editorial:'||auth.uid()::text));
 if p_id is null then
  if p_revision is distinct from 0 then raise exception 'New material revision must be zero'; end if;
  if (select count(*) from public.editorial_materials where owner_id=auth.uid())>=500 then raise exception 'Material limit reached'; end if;
  v_rev:=1; v_id:=gen_random_uuid();
 else
  select * into m from public.editorial_materials where id=p_id for update;
  if m.id is null or m.owner_id<>auth.uid() then raise exception 'Access denied'; end if;
  if p_revision is null or m.revision<>p_revision then raise exception 'Material changed; refresh first'; end if;
  v_id:=m.id; v_rev:=m.revision+1;
 end if;
 -- Client status never grants approval. Every content edit invalidates prior review.
 d:=p_draft || jsonb_build_object('status','draft','revision',v_rev);
 if p_id is null then insert into public.editorial_materials(id,owner_id,revision,draft) values(v_id,auth.uid(),v_rev,d);
 else update public.editorial_materials set revision=v_rev,status='Draft',draft=d,updated_at=now() where id=v_id; end if;
 insert into public.editorial_versions(material_id,revision,draft) values(v_id,v_rev,d);
 insert into public.editorial_events(material_id,revision,actor_id,action,note) values(v_id,v_rev,auth.uid(),'save','');
 return v_id;
end $$;
create function public.transition_editorial_material(p_id uuid,p_revision int,p_action text,p_note text,p_checks jsonb default '{}') returns void
language plpgsql security definer set search_path='' as $$
declare m public.editorial_materials; next_status text; k text;
begin
 select * into m from public.editorial_materials where id=p_id for update;
 if auth.uid() is null or m.id is null then raise exception 'Access denied'; end if;
 if p_revision is null or m.revision<>p_revision then raise exception 'Material changed; refresh first'; end if;
 if p_note is null or length(trim(p_note)) not between 1 and 5000 then raise exception 'Comment required'; end if;
 if p_action='submit' then
  if m.owner_id<>auth.uid() or not public.is_teacher() or m.status not in ('Draft','ChangesRequested') then raise exception 'Invalid submission'; end if;
  next_status:='PendingReview';
 elsif p_action in ('approve','request-changes') then
  if not public.can_review_material() or m.owner_id=auth.uid() or m.status<>'PendingReview' then raise exception 'Independent reviewer required'; end if;
  if p_action='approve' then
   if jsonb_typeof(p_checks) is distinct from 'object' or octet_length(p_checks::text)>2000 then raise exception 'Review checks required'; end if;
   foreach k in array array['objectives','language','age','answers','permissions','audio'] loop
    if p_checks->k is distinct from 'true'::jsonb then raise exception 'Review checks required'; end if;
   end loop;
   next_status:='Approved';
  else next_status:='ChangesRequested'; end if;
 elsif p_action='publish' then
  if not public.is_platform_admin() or m.status<>'Approved' then raise exception 'Administrator and approved revision required'; end if;
  next_status:='Published';
  insert into public.editorial_publications(material_id,revision,published_by) values(m.id,m.revision,auth.uid());
 else raise exception 'Invalid action'; end if;
 update public.editorial_materials set status=next_status,updated_at=now() where id=m.id;
 insert into public.editorial_events(material_id,revision,actor_id,action,note,checks) values(m.id,m.revision,auth.uid(),p_action,trim(p_note),case when p_action='approve' then p_checks else '{}'::jsonb end);
end $$;
create function public.read_editorial_materials() returns jsonb
language sql stable security definer set search_path='' as $$
 select jsonb_build_object('reviewer',public.can_review_material(),'administrator',public.is_platform_admin(),'teacher',public.is_teacher(),
 'materials',coalesce((select jsonb_agg(jsonb_build_object('id',m.id,'owner',m.owner_id=auth.uid(),'revision',m.revision,'status',m.status,'draft',m.draft,
 'events',(select coalesce(jsonb_agg(jsonb_build_object('revision',e.revision,'action',e.action,'note',e.note,'checks',e.checks,'at',e.at) order by e.id),'[]') from public.editorial_events e where e.material_id=m.id),
 'publications',(select coalesce(jsonb_agg(jsonb_build_object('revision',p.revision,'draft',v.draft,'publishedAt',p.published_at)),'[]') from public.editorial_publications p join public.editorial_versions v on v.material_id=p.material_id and v.revision=p.revision where p.material_id=m.id)))
 from public.editorial_materials m where auth.uid() is not null and (m.owner_id=auth.uid() or public.can_review_material())),'[]'));
$$;
create function public.read_published_editorial() returns jsonb
language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object('id',p.material_id,'revision',p.revision,'draft',v.draft,'publishedAt',p.published_at) order by p.published_at desc),'[]')
 from public.editorial_publications p join public.editorial_versions v on v.material_id=p.material_id and v.revision=p.revision
 where auth.uid() is not null and (public.is_teacher() or public.can_review_material());
$$;
revoke all on function public.read_published_editorial() from public;
grant execute on function public.read_published_editorial() to authenticated;
-- Immutable under updates. Account erasure may cascade-delete the owner's material and its snapshots.
create function public.prevent_editorial_mutation() returns trigger language plpgsql set search_path='' as $$
begin
 -- FK anonymisation during verified account deletion may clear ONLY the actor.
 if TG_TABLE_NAME='editorial_events' then
 if NEW.actor_id is null and OLD.actor_id is not null
 and not exists(select 1 from auth.users where id=OLD.actor_id)
 and (to_jsonb(NEW)-'actor_id')=(to_jsonb(OLD)-'actor_id') then return NEW; end if;
 end if;
 if TG_TABLE_NAME='editorial_publications' then
  if NEW.published_by is null and OLD.published_by is not null
  and not exists(select 1 from auth.users where id=OLD.published_by)
  and (to_jsonb(NEW)-'published_by')=(to_jsonb(OLD)-'published_by') then return NEW; end if;
 end if;
 raise exception 'Editorial snapshots and audit are immutable';
end $$;
create trigger immutable_editorial_versions before update on public.editorial_versions for each row execute function public.prevent_editorial_mutation();
create trigger immutable_editorial_events before update on public.editorial_events for each row execute function public.prevent_editorial_mutation();
create trigger immutable_editorial_publications before update on public.editorial_publications for each row execute function public.prevent_editorial_mutation();
revoke all on function public.can_review_material(),public.is_platform_admin(),public.save_editorial_material(uuid,int,jsonb),public.transition_editorial_material(uuid,int,text,text,jsonb),public.read_editorial_materials() from public;
grant execute on function public.can_review_material(),public.is_platform_admin(),public.save_editorial_material(uuid,int,jsonb),public.transition_editorial_material(uuid,int,text,text,jsonb),public.read_editorial_materials() to authenticated;
commit;
