-- Synthetic test stand only. Auth identities must first be created through the
-- isolated test project's Auth Admin API (no passwords or real user IDs in Git).
-- Deliberately not auto-enabled in config.toml; never run against production.
do $$
begin
 if exists(select 1 from auth.users where email is null or email not like '%@til-test.invalid') then
   raise exception 'Seed refused: database contains non-test identities';
 end if;
 if (select count(*) from auth.users where email in (
   'teacher@til-test.invalid','student@til-test.invalid','outsider@til-test.invalid',
   'methodist@til-test.invalid','administrator@til-test.invalid')) <> 5 then
   raise exception 'Create all five synthetic Auth identities before applying this seed';
 end if;
 insert into public.platform_roles(user_id,role)
 select id,case email when 'teacher@til-test.invalid' then 'teacher'
   when 'methodist@til-test.invalid' then 'methodist' else 'administrator' end
 from auth.users where email in ('teacher@til-test.invalid','methodist@til-test.invalid','administrator@til-test.invalid')
 on conflict(user_id,role) do nothing;
end $$;
-- No student work, independent human approval, school grades, or live room counts
-- are fabricated. Create those via real UI journeys after deployment; a seeded
-- role is test authorization, never a verified professional identity.
