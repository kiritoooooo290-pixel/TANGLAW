alter table public.community_posts
  add column status text not null default 'pending'
  check (status in ('pending', 'approved', 'needs_review', 'rejected'));

update public.community_posts
set status = 'approved';

create index community_posts_status_created_at_idx
  on public.community_posts (status, created_at desc);

do $$
declare
  policy_name text;
begin
  for policy_name in
    select policyname
    from pg_policies
    where schemaname = 'public'
      and tablename = 'community_posts'
  loop
    execute format('drop policy %I on public.community_posts', policy_name);
  end loop;
end;
$$;

create policy "Anyone can read approved posts or their own"
  on public.community_posts for select
  to anon, authenticated
  using (status = 'approved' or auth.uid() = user_id);

create policy "Signed-in users can create pending community posts"
  on public.community_posts for insert
  to authenticated
  with check (auth.uid() = user_id and status = 'pending');

revoke all on public.community_posts from anon, authenticated;
grant select on public.community_posts to anon, authenticated;
grant insert on public.community_posts to authenticated;

drop policy if exists "Users can vote as themselves" on public.community_post_votes;
create policy "Users can vote on approved community posts"
  on public.community_post_votes for insert
  to authenticated
  with check (
    auth.uid() = user_id
    and exists (
      select 1
      from public.community_posts as posts
      where posts.id = post_id
        and posts.status = 'approved'
    )
  );

drop policy if exists "Users can change their own post votes" on public.community_post_votes;
create policy "Users can change votes on approved community posts"
  on public.community_post_votes for update
  to authenticated
  using (
    auth.uid() = user_id
    and exists (
      select 1
      from public.community_posts as posts
      where posts.id = post_id
        and posts.status = 'approved'
    )
  )
  with check (
    auth.uid() = user_id
    and exists (
      select 1
      from public.community_posts as posts
      where posts.id = post_id
        and posts.status = 'approved'
    )
  );

drop policy if exists "Users can save posts as themselves" on public.community_post_saves;
create policy "Users can save approved community posts"
  on public.community_post_saves for insert
  to authenticated
  with check (
    auth.uid() = user_id
    and exists (
      select 1
      from public.community_posts as posts
      where posts.id = post_id
        and posts.status = 'approved'
    )
  );

create or replace function public.get_community_post_engagement(post_ids uuid[])
returns table (
  post_id uuid,
  vote_count bigint,
  comment_count bigint,
  user_vote smallint,
  is_saved boolean
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select
    posts.id,
    coalesce(votes.vote_count, 0)::bigint,
    coalesce(comments.comment_count, 0)::bigint,
    coalesce(viewer_vote.vote, 0)::smallint,
    exists (
      select 1
      from public.community_post_saves as saves
      where saves.post_id = posts.id
        and saves.user_id = auth.uid()
    )
  from public.community_posts as posts
  left join (
    select post_id, sum(vote)::bigint as vote_count
    from public.community_post_votes
    group by post_id
  ) as votes on votes.post_id = posts.id
  left join (
    select post_id, count(*)::bigint as comment_count
    from public.community_post_comments
    group by post_id
  ) as comments on comments.post_id = posts.id
  left join public.community_post_votes as viewer_vote
    on viewer_vote.post_id = posts.id
    and viewer_vote.user_id = auth.uid()
  where posts.id = any(coalesce(post_ids, array[]::uuid[]))
    and (posts.status = 'approved' or posts.user_id = auth.uid());
$$;

revoke all on function public.get_community_post_engagement(uuid[]) from public;
grant execute on function public.get_community_post_engagement(uuid[]) to anon, authenticated;

create or replace function public.get_community_post_comments(target_post_id uuid)
returns table (
  id uuid,
  author text,
  content text,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select comments.id, comments.author, comments.content, comments.created_at
  from public.community_post_comments as comments
  join public.community_posts as posts on posts.id = comments.post_id
  where comments.post_id = target_post_id
    and (posts.status = 'approved' or posts.user_id = auth.uid())
  order by comments.created_at asc;
$$;

revoke all on function public.get_community_post_comments(uuid) from public;
grant execute on function public.get_community_post_comments(uuid) to anon, authenticated;

create or replace function public.create_community_post_comment(
  target_post_id uuid,
  comment_content text
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  commenter_id uuid := auth.uid();
  commenter_name text;
  cleaned_content text := btrim(comment_content);
begin
  if commenter_id is null then
    raise exception 'Sign in to comment on a post.' using errcode = '42501';
  end if;

  if not exists (
    select 1
    from public.community_posts as posts
    where posts.id = target_post_id
      and posts.status = 'approved'
  ) then
    raise exception 'This post is not available for comments.' using errcode = '42501';
  end if;

  if char_length(cleaned_content) not between 1 and 2000 then
    raise exception 'Comments must be between 1 and 2000 characters.' using errcode = '22023';
  end if;

  select coalesce(
    nullif(btrim(users.raw_user_meta_data ->> 'display_name'), ''),
    nullif(split_part(users.email, '@', 1), ''),
    'Student'
  )
  into commenter_name
  from auth.users as users
  where users.id = commenter_id;

  insert into public.community_post_comments (post_id, user_id, author, content)
  values (target_post_id, commenter_id, coalesce(commenter_name, 'Student'), cleaned_content);
end;
$$;

revoke all on function public.create_community_post_comment(uuid, text) from public;
grant execute on function public.create_community_post_comment(uuid, text) to authenticated;

create or replace function public.report_community_post(
  target_post_id uuid,
  report_reason text,
  report_details text default ''
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  reporter_id uuid := auth.uid();
  cleaned_details text := btrim(coalesce(report_details, ''));
begin
  if reporter_id is null then
    raise exception 'Sign in to report a post.' using errcode = '42501';
  end if;

  if not exists (
    select 1
    from public.community_posts as posts
    where posts.id = target_post_id
      and posts.status = 'approved'
  ) then
    raise exception 'This post is not available for reporting.' using errcode = '42501';
  end if;

  if report_reason not in ('spam', 'harassment', 'inappropriate', 'other') then
    raise exception 'Choose a valid report reason.' using errcode = '22023';
  end if;

  if char_length(cleaned_details) > 1000 then
    raise exception 'Report details must be no more than 1000 characters.' using errcode = '22023';
  end if;

  insert into public.community_post_reports (post_id, user_id, reason, details)
  values (target_post_id, reporter_id, report_reason, cleaned_details);
end;
$$;

revoke all on function public.report_community_post(uuid, text, text) from public;
grant execute on function public.report_community_post(uuid, text, text) to authenticated;
