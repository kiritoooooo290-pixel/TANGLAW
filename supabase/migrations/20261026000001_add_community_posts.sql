create table public.community_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 160),
  category text not null check (category in ('Questions', 'Tutorials', 'Reviewers', 'Discussions')),
  author text not null check (char_length(author) between 1 and 200),
  content text not null check (char_length(content) between 1 and 10000),
  created_at timestamptz not null default now()
);

create index community_posts_created_at_idx
  on public.community_posts (created_at desc);

revoke all on public.community_posts from anon, authenticated;
grant select on public.community_posts to anon, authenticated;
grant insert on public.community_posts to authenticated;

alter table public.community_posts enable row level security;

create policy "Anyone can read community posts"
  on public.community_posts for select
  using (true);

create policy "Signed-in users can create their own community posts"
  on public.community_posts for insert
  with check (auth.uid() = user_id);
