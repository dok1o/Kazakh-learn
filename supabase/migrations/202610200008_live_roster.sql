-- Private roster and per-member answers are projected ONLY to the verified room owner.
begin;
alter function public.read_live_room(uuid) rename to read_live_room_base;
revoke all on function public.read_live_room_base(uuid) from authenticated,public;
create function public.read_live_room(p_room uuid) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare d jsonb; roster jsonb;
begin
 d:=public.read_live_room_base(p_room);
 if (d->>'teacher')::boolean then
  select coalesce(jsonb_agg(jsonb_build_object('number',m.n,'joinedAt',m.joined_at,'submitted',a.user_id is not null,
   'response',a.response,'correct',a.correct) order by m.n),'[]') into roster
  from (select user_id,joined_at,row_number() over(order by joined_at,user_id) n from public.room_members where room_id=p_room) m
  left join public.room_answers a on a.room_id=p_room and a.user_id=m.user_id and a.stage=(d->>'stage')::int;
 else roster:=null; end if;
 return d||jsonb_build_object('roster',roster);
end $$;
revoke all on function public.read_live_room(uuid) from public;
grant execute on function public.read_live_room(uuid) to authenticated;
commit;
