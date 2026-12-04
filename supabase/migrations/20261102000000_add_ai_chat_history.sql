create table public.ai_chat_history (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  question text not null check (char_length(question) between 1 and 500),
  answer text not null check (char_length(answer) between 1 and 4000),
  created_at timestamptz not null default now()
);

create index ai_chat_history_user_created_idx
  on public.ai_chat_history (user_id, created_at desc);

alter table public.ai_chat_history enable row level security;

revoke all on public.ai_chat_history from anon, authenticated;
grant select, insert, delete on public.ai_chat_history to authenticated;

create policy "Users can read their own AI chat history"
  on public.ai_chat_history for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can save their own AI chat history"
  on public.ai_chat_history for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can delete their own AI chat history"
  on public.ai_chat_history for delete
  to authenticated
  using (auth.uid() = user_id);
