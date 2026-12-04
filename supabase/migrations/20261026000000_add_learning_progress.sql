grant usage on schema public to authenticated;

create table public.lesson_completions (
  user_id uuid not null references auth.users (id) on delete cascade,
  lesson_id text not null,
  completed_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

revoke all on public.lesson_completions from anon, authenticated;
grant select, insert, update on public.lesson_completions to authenticated;

alter table public.lesson_completions enable row level security;

create policy "Users can read their own lesson completions"
  on public.lesson_completions for select
  using (auth.uid() = user_id);

create policy "Users can complete their own lessons"
  on public.lesson_completions for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own lesson completions"
  on public.lesson_completions for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create table public.quiz_attempts (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  quiz_id text not null,
  score integer not null check (score >= 0),
  total integer not null check (total > 0 and score <= total),
  submitted_at timestamptz not null default now()
);

create index quiz_attempts_user_submitted_idx
  on public.quiz_attempts (user_id, submitted_at desc);

revoke all on public.quiz_attempts from anon, authenticated;
grant select, insert on public.quiz_attempts to authenticated;
grant usage, select on sequence public.quiz_attempts_id_seq to authenticated;

alter table public.quiz_attempts enable row level security;

create policy "Users can read their own quiz attempts"
  on public.quiz_attempts for select
  using (auth.uid() = user_id);

create policy "Users can submit their own quiz attempts"
  on public.quiz_attempts for insert
  with check (auth.uid() = user_id);
