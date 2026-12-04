create table public.quiz_question_attempts (
  id bigint generated always as identity primary key,
  attempt_id bigint not null references public.quiz_attempts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  quiz_id text not null,
  question_id text not null,
  topic text not null check (topic in (
    'current-and-charge',
    'ohms-law',
    'power-and-energy',
    'efficiency'
  )),
  lesson_id text not null check (lesson_id in (
    'ohms-law',
    'current-power-energy',
    'kcl',
    'kvl',
    'series-parallel',
    'nodal-analysis',
    'mesh-analysis',
    'thevenins-theorem',
    'nortons-theorem',
    'superposition',
    'ac-circuit-analysis'
  )),
  is_correct boolean not null,
  created_at timestamptz not null default now(),
  unique (attempt_id, question_id)
);

create index quiz_question_attempts_user_topic_idx
  on public.quiz_question_attempts (user_id, topic);

alter table public.quiz_question_attempts enable row level security;
revoke all on public.quiz_question_attempts from public, anon, authenticated;
grant select on public.quiz_question_attempts to authenticated;

create policy "Users can read their own quiz question results"
  on public.quiz_question_attempts for select
  to authenticated
  using (auth.uid() = user_id);

create policy "EE members can read quiz question results"
  on public.quiz_question_attempts as restrictive
  for all to authenticated
  using (public.is_eligible_app_user())
  with check (public.is_eligible_app_user());

create or replace function public.record_quiz_attempt_with_results(
  p_quiz_id text,
  p_score integer,
  p_total integer,
  p_results jsonb
)
returns bigint
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  requester_id uuid := auth.uid();
  new_attempt_id bigint;
  result_count integer;
  correct_count integer;
begin
  if requester_id is null or not public.is_eligible_app_user() then
    raise exception 'Sign in with an eligible account to save quiz progress.'
      using errcode = '42501';
  end if;

  if p_quiz_id is distinct from 'circuit-analysis-quiz' then
    raise exception 'Provide a valid quiz ID.' using errcode = '22023';
  end if;

  if p_total is null or p_total not between 1 and 100
    or p_score is null or p_score not between 0 and p_total
    or jsonb_typeof(p_results) is distinct from 'array'
  then
    raise exception 'Provide a complete and valid quiz result.' using errcode = '22023';
  end if;

  if jsonb_array_length(p_results) <> p_total then
    raise exception 'Provide a complete and valid quiz result.' using errcode = '22023';
  end if;

  if exists (
    select 1
    from jsonb_array_elements(p_results) as items(item)
    where jsonb_typeof(items.item) is distinct from 'object'
      or jsonb_typeof(items.item -> 'question_id') is distinct from 'string'
      or jsonb_typeof(items.item -> 'topic') is distinct from 'string'
      or jsonb_typeof(items.item -> 'lesson_id') is distinct from 'string'
      or jsonb_typeof(items.item -> 'is_correct') is distinct from 'boolean'
  ) then
    raise exception 'Quiz question results are malformed.' using errcode = '22023';
  end if;

  if exists (
    with expected(question_id, topic, lesson_id) as (
      values
        ('q1', 'current-and-charge', 'current-power-energy'),
        ('q2', 'current-and-charge', 'current-power-energy'),
        ('q3', 'current-and-charge', 'current-power-energy'),
        ('q4', 'ohms-law', 'ohms-law'),
        ('q5', 'power-and-energy', 'current-power-energy'),
        ('q6', 'power-and-energy', 'current-power-energy'),
        ('q7', 'power-and-energy', 'current-power-energy'),
        ('q8', 'ohms-law', 'ohms-law'),
        ('q9', 'ohms-law', 'ohms-law'),
        ('q10', 'power-and-energy', 'current-power-energy'),
        ('q11', 'power-and-energy', 'current-power-energy'),
        ('q12', 'efficiency', 'current-power-energy')
    )
    select 1
    from jsonb_to_recordset(p_results) as result(question_id text, topic text, lesson_id text, is_correct boolean)
    left join expected on expected.question_id = result.question_id
    where expected.question_id is null
      or result.topic is distinct from expected.topic
      or result.lesson_id is distinct from expected.lesson_id
  ) then
    raise exception 'Quiz question results do not match the approved quiz topic map.'
      using errcode = '22023';
  end if;

  select count(*), count(*) filter (where result.is_correct)
    into result_count, correct_count
    from jsonb_to_recordset(p_results) as result(question_id text, topic text, lesson_id text, is_correct boolean);

  if result_count <> p_total
    or (select count(distinct result.question_id)
        from jsonb_to_recordset(p_results) as result(question_id text, topic text, lesson_id text, is_correct boolean)) <> p_total
    or correct_count <> p_score
  then
    raise exception 'Quiz score does not match the submitted question results.'
      using errcode = '22023';
  end if;

  insert into public.quiz_attempts (user_id, quiz_id, score, total)
  values (requester_id, p_quiz_id, p_score, p_total)
  returning id into new_attempt_id;

  insert into public.quiz_question_attempts (
    attempt_id, user_id, quiz_id, question_id, topic, lesson_id, is_correct
  )
  select
    new_attempt_id,
    requester_id,
    p_quiz_id,
    result.question_id,
    result.topic,
    result.lesson_id,
    result.is_correct
  from jsonb_to_recordset(p_results) as result(question_id text, topic text, lesson_id text, is_correct boolean);

  return new_attempt_id;
end;
$$;

revoke all on function public.record_quiz_attempt_with_results(text, integer, integer, jsonb) from public, anon;
grant execute on function public.record_quiz_attempt_with_results(text, integer, integer, jsonb) to authenticated;

create or replace function public.is_profile_discoverable(target_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from auth.users as users
    where users.id = target_user_id
      and coalesce(users.raw_user_meta_data #>> '{profile_preferences,discoverableProfile}', 'true') <> 'false'
      and public.is_discoverable_user(users.id)
  );
$$;

create or replace function public.can_view_discoverable_profile(viewer_id uuid, target_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.is_discoverable_user(viewer_id)
    and public.is_profile_discoverable(target_user_id)
    and (not public.is_gsuite_user(viewer_id) or public.is_gsuite_user(target_user_id));
$$;

revoke all on function public.is_profile_discoverable(uuid) from public, anon, authenticated;
revoke all on function public.can_view_discoverable_profile(uuid, uuid) from public, anon, authenticated;

create or replace function public.search_profiles(search_term text)
returns table (
  user_id uuid,
  display_name text,
  role text,
  year_level text,
  can_follow boolean
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select
    users.id,
    coalesce(
      nullif(btrim(users.raw_user_meta_data ->> 'display_name'), ''),
      nullif(split_part(users.email, '@', 1), ''),
      'Student'
    ),
    coalesce(nullif(users.raw_user_meta_data ->> 'role', ''), 'student'),
    coalesce(users.raw_user_meta_data ->> 'year_level', ''),
    users.id <> auth.uid()
      and (public.is_gsuite_user(auth.uid()) or not public.is_gsuite_user(users.id))
  from auth.users as users
  where auth.uid() is not null
    and public.is_discoverable_user(auth.uid())
    and char_length(btrim(coalesce(search_term, ''))) between 2 and 80
    and public.can_view_discoverable_profile(auth.uid(), users.id)
    and strpos(
      lower(coalesce(nullif(btrim(users.raw_user_meta_data ->> 'display_name'), ''), split_part(users.email, '@', 1), 'Student')),
      lower(btrim(search_term))
    ) > 0
  order by 2
  limit 30;
$$;

revoke all on function public.search_profiles(text) from public, anon;
grant execute on function public.search_profiles(text) to authenticated;

drop function if exists public.get_discoverable_learning_progress(uuid[]);

create function public.get_discoverable_learning_progress(target_user_ids uuid[])
returns table (
  user_id uuid,
  learning_progress_visible boolean,
  completed_lesson_ids text[],
  quiz_attempt_count bigint,
  total_answers bigint,
  correct_answers bigint,
  weakest_topic text,
  weakest_lesson_id text
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with visible_users as (
    select
      users.id,
      coalesce(users.raw_user_meta_data #>> '{profile_preferences,shareLearningProgress}', 'true') <> 'false'
        as learning_progress_visible
    from auth.users as users
    where users.id = any(coalesce(target_user_ids, array[]::uuid[]))
      and public.can_view_discoverable_profile(auth.uid(), users.id)
    limit 100
  ),
  lesson_progress as (
    select completions.user_id, array_agg(completions.lesson_id order by completions.lesson_id) as lesson_ids
    from public.lesson_completions as completions
    join visible_users on visible_users.id = completions.user_id and visible_users.learning_progress_visible
    group by completions.user_id
  ),
  quiz_progress as (
    select attempts.user_id, count(*)::bigint as attempt_count
    from public.quiz_attempts as attempts
    join visible_users on visible_users.id = attempts.user_id and visible_users.learning_progress_visible
    group by attempts.user_id
  ),
  topic_progress as (
    select results.user_id, results.topic, results.lesson_id,
      count(*)::bigint as answers,
      count(*) filter (where results.is_correct)::bigint as correct
    from public.quiz_question_attempts as results
    join visible_users on visible_users.id = results.user_id and visible_users.learning_progress_visible
    group by results.user_id, results.topic, results.lesson_id
    having count(*) filter (where not results.is_correct) > 0
  ),
  totals as (
    select topics.user_id, sum(topics.answers)::bigint as answers, sum(topics.correct)::bigint as correct
    from topic_progress as topics
    group by topics.user_id
  ),
  weakest as (
    select distinct on (topics.user_id)
      topics.user_id, topics.topic, topics.lesson_id
    from topic_progress as topics
    order by topics.user_id,
      topics.correct::numeric / nullif(topics.answers, 0) asc,
      topics.answers desc,
      topics.topic
  )
  select
    visible_users.id,
    visible_users.learning_progress_visible,
    coalesce(lesson_progress.lesson_ids, array[]::text[]),
    coalesce(quiz_progress.attempt_count, 0),
    coalesce(totals.answers, 0),
    coalesce(totals.correct, 0),
    weakest.topic,
    weakest.lesson_id
  from visible_users
  left join lesson_progress on lesson_progress.user_id = visible_users.id
  left join quiz_progress on quiz_progress.user_id = visible_users.id
  left join totals on totals.user_id = visible_users.id
  left join weakest on weakest.user_id = visible_users.id;
$$;

revoke all on function public.get_discoverable_learning_progress(uuid[]) from public, anon;
grant execute on function public.get_discoverable_learning_progress(uuid[]) to authenticated;

alter table public.tutor_hint_events
  drop constraint tutor_hint_events_lesson_id_check;
alter table public.tutor_hint_events
  add constraint tutor_hint_events_lesson_id_check check (lesson_id in (
    'ohms-law',
    'current-power-energy',
    'kcl',
    'kvl',
    'series-parallel',
    'nodal-analysis',
    'mesh-analysis',
    'thevenins-theorem',
    'nortons-theorem',
    'superposition',
    'ac-circuit-analysis'
  ));

create or replace function public.record_tutor_hint_event(
  p_lesson_id text,
  p_hint_level text,
  p_session_id uuid
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  prior_hint_count integer;
begin
  if not public.is_eligible_app_user() then
    raise exception 'Sign in with an eligible account to use the lesson tutor.'
      using errcode = '42501';
  end if;

  if p_lesson_id is null or p_lesson_id not in (
    'ohms-law',
    'current-power-energy',
    'kcl',
    'kvl',
    'series-parallel',
    'nodal-analysis',
    'mesh-analysis',
    'thevenins-theorem',
    'nortons-theorem',
    'superposition',
    'ac-circuit-analysis'
  ) then
    raise exception 'Provide a valid lesson ID.' using errcode = '22023';
  end if;

  if p_hint_level is null or p_hint_level not in ('nudge', 'partial_step', 'structure') then
    raise exception 'Provide a valid hint level.' using errcode = '22023';
  end if;

  if p_session_id is null then
    raise exception 'Provide a tutoring session ID.' using errcode = '22023';
  end if;

  if exists (
    select 1
    from public.tutor_hint_events
    where session_id = p_session_id
      and lesson_id = p_lesson_id
      and hint_level = p_hint_level
  ) then
    return;
  end if;

  select count(*)::integer
    into prior_hint_count
    from public.tutor_hint_events
    where session_id = p_session_id;

  if (prior_hint_count = 0 and p_hint_level <> 'nudge')
    or (prior_hint_count = 1 and p_hint_level <> 'partial_step')
    or (prior_hint_count >= 2 and p_hint_level <> 'structure')
  then
    raise exception 'Hints must progress from nudge to partial step to structure.'
      using errcode = '22023';
  end if;

  if exists (
    select 1
    from public.tutor_hint_events
    where session_id = p_session_id
      and lesson_id <> p_lesson_id
  ) then
    raise exception 'A tutoring session cannot switch lessons.'
      using errcode = '22023';
  end if;

  insert into public.tutor_hint_events (session_id, lesson_id, hint_level)
  values (p_session_id, p_lesson_id, p_hint_level);
end;
$$;
