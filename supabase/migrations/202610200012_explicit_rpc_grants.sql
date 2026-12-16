-- Hosted Supabase may grant EXECUTE to anon/authenticated through postgres
-- default ACLs. REVOKE FROM PUBLIC alone does not remove those explicit grants.
-- Restrict only TIL functions; do not change unrelated extensions/default ACLs.
begin;
do $$
declare f record;
  app_names text[] := array[
    'is_teacher','create_live_room','join_live_room','read_live_room','read_live_room_base',
    'control_live_room','submit_live_answer','reserve_ai_request','can_receive_room','notify_room_change',
    'is_class_teacher','join_school_class','school_dashboard','school_dashboard_base',
    'create_assignment','update_assignment_work','update_assignment_work_base','read_assignment_history',
    'prevent_curriculum_mutation','enqueue_curriculum_job','claim_curriculum_job','finish_curriculum_job',
    'review_curriculum_content','valid_lesson_draft','can_review_material','is_platform_admin',
    'save_editorial_material','transition_editorial_material','read_editorial_materials',
    'read_published_editorial','prevent_editorial_mutation','manage_school_class','edit_assignment',
    'detach_erased_reviewer','sync_learner_snapshot'
  ];
  client_names text[] := array[
    'is_teacher','create_live_room','join_live_room','read_live_room','control_live_room',
    'submit_live_answer','reserve_ai_request','can_receive_room','is_class_teacher',
    'join_school_class','school_dashboard','create_assignment','update_assignment_work',
    'read_assignment_history','review_curriculum_content','valid_lesson_draft',
    'can_review_material','is_platform_admin','save_editorial_material',
    'transition_editorial_material','read_editorial_materials','read_published_editorial',
    'manage_school_class','edit_assignment','sync_learner_snapshot'
  ];
begin
  for f in select p.oid::regprocedure as signature,p.proname
    from pg_proc p join pg_namespace n on n.oid=p.pronamespace
    where n.nspname='public' and p.proname=any(app_names)
  loop
    execute format('revoke all on function %s from public,anon,authenticated',f.signature);
    if f.proname=any(client_names) then
      execute format('grant execute on function %s to authenticated',f.signature);
    end if;
    if f.proname=any(array['enqueue_curriculum_job','claim_curriculum_job','finish_curriculum_job']) then
      execute format('grant execute on function %s to service_role',f.signature);
    end if;
  end loop;
end $$;
commit;
