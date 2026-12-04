create table public.tutor_hint_events (
  session_id uuid not null,
  lesson_id text not null check (lesson_id in (
    'ohms-law',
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
  hint_level text not null check (hint_level in ('nudge', 'partial_step', 'structure')),
  created_at timestamptz not null default now()
);

create index tutor_hint_events_lesson_created_idx
  on public.tutor_hint_events (lesson_id, created_at);

create index tutor_hint_events_session_idx
  on public.tutor_hint_events (session_id);

create unique index tutor_hint_events_session_level_idx
  on public.tutor_hint_events (session_id, hint_level);

alter table public.tutor_hint_events enable row level security;
revoke all on public.tutor_hint_events from public, anon, authenticated;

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

revoke all on function public.record_tutor_hint_event(text, text, uuid) from public, anon;
grant execute on function public.record_tutor_hint_event(text, text, uuid) to authenticated;
