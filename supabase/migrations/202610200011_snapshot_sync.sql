-- Opt-in personal learning sync, never authoritative school grades.
-- Compare-and-swap prevents silent overwrites by another tab/device.
alter table public.learner_snapshots add column revision integer not null default 1 check(revision > 0);
alter table public.learner_snapshots add column updated_at timestamptz not null default now();
create function public.sync_learner_snapshot(p_expected integer,p_payload jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare current_row public.learner_snapshots;
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 if p_expected is null or p_expected<0 or p_payload is null or jsonb_typeof(p_payload)<>'object' or octet_length(p_payload::text)>=2000000 then raise exception 'Invalid snapshot'; end if;
 -- Serialize same-user initial INSERTs as well as UPDATEs without exposing another user id.
 perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text, 11));
 select * into current_row from public.learner_snapshots where user_id=auth.uid() for update;
 if not found then
   if p_expected<>0 then return jsonb_build_object('status','conflict'); end if;
   insert into public.learner_snapshots(user_id,payload) values(auth.uid(),p_payload) returning * into current_row;
 elsif current_row.revision<>p_expected then
   return jsonb_build_object('status','conflict');
 else
   update public.learner_snapshots set payload=p_payload,revision=revision+1,updated_at=now()
   where user_id=auth.uid() returning * into current_row;
 end if;
 return jsonb_build_object('status','saved','revision',current_row.revision);
end $$;
revoke all on function public.sync_learner_snapshot(integer,jsonb) from public;
grant execute on function public.sync_learner_snapshot(integer,jsonb) to authenticated;
-- No raw UPDATE policy/grant is added. Only the checked, own-identity RPC can replace payloads.
