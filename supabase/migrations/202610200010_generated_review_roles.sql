-- Legacy generated-cache review is not publication and cannot be self-approved.
begin;
create or replace function public.review_curriculum_content(p_key text,p_approve boolean) returns void
language plpgsql security definer set search_path='' as $$
declare author uuid;
begin
 if auth.uid() is null or not public.can_review_material() then raise exception 'Verified methodist required'; end if;
 select j.requested_by into author from public.curriculum_content c join public.curriculum_jobs j on j.cache_key=c.cache_key where c.cache_key=p_key for update of c;
 if author is null then raise exception 'Content not found'; end if;
 if author=auth.uid() then raise exception 'Independent reviewer required'; end if;
 if p_approve is null then raise exception 'Explicit review decision required'; end if;
 update public.curriculum_content set review_status=case when p_approve then 'human-approved' else 'rejected' end,reviewed_by=auth.uid(),reviewed_at=now() where cache_key=p_key;
 insert into public.curriculum_review_audit(cache_key,reviewer,approved) values(p_key,auth.uid(),p_approve);
end $$;
revoke all on function public.review_curriculum_content(text,boolean) from public;
grant execute on function public.review_curriculum_content(text,boolean) to authenticated;
commit;
