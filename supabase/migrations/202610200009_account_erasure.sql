-- Ensure account erasure is not blocked by reviewer references or job audit rows.
begin;
alter table public.curriculum_review_audit drop constraint curriculum_review_audit_cache_key_fkey;
alter table public.curriculum_review_audit add foreign key(cache_key) references public.curriculum_content on delete cascade;
alter table public.curriculum_review_audit alter column reviewer drop not null;
alter table public.curriculum_review_audit drop constraint curriculum_review_audit_reviewer_fkey;
alter table public.curriculum_review_audit add foreign key(reviewer) references auth.users on delete set null;
-- The reviewer identity is required for approved content. Erasing that identity returns
-- content to pending review rather than retaining a misleading approval attribution.
create function public.detach_erased_reviewer() returns trigger language plpgsql security definer set search_path='' as $$
begin
 update public.curriculum_content set review_status='pending-review',reviewed_by=null,reviewed_at=null where reviewed_by=OLD.id;
 return OLD;
end $$;
revoke all on function public.detach_erased_reviewer() from public;
create trigger detach_curriculum_reviewer before delete on auth.users for each row execute function public.detach_erased_reviewer();
commit;
