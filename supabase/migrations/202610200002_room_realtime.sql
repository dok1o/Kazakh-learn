-- Database sends invalidation ONLY. No answers, identities or teacher keys in events.
begin;
create function public.can_receive_room(p_topic text) returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.live_rooms r where 'room:'||r.id::text=p_topic
 and r.expires_at>now() and auth.uid() is not null
 and ((r.teacher_id=auth.uid() and public.is_teacher()) or exists(
 select 1 from public.room_members m where m.room_id=r.id and m.user_id=auth.uid())));
$$;
revoke all on function public.can_receive_room(text) from public;
grant execute on function public.can_receive_room(text) to authenticated;
-- Realtime schema is managed by Supabase; never ALTER its tables or add application tables there.
create policy room_invalidation_receive on realtime.messages for select to authenticated
using (extension='broadcast' and public.can_receive_room((select realtime.topic())));
-- No client INSERT policy: browser broadcasts are never authoritative or required.
create function public.notify_room_change() returns trigger
language plpgsql security definer set search_path='' as $$
declare rid uuid;
begin
 if TG_TABLE_NAME='live_rooms' then rid:=NEW.id; else rid:=NEW.room_id; end if;
 perform realtime.send(jsonb_build_object('changed',true),'invalidate','room:'||rid::text,true);
 return NEW;
end $$;
revoke all on function public.notify_room_change() from public;
create trigger room_state_notification after update on public.live_rooms for each row execute function public.notify_room_change();
create trigger room_member_notification after insert on public.room_members for each row execute function public.notify_room_change();
create trigger room_answer_notification after insert on public.room_answers for each row execute function public.notify_room_change();
commit;
