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
    and (
      posts.status = 'approved'
      or posts.user_id = auth.uid()
    )
    and (
      auth.uid() is null
      or public.is_discoverable_user(auth.uid())
    )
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
  if commenter_id is null or not public.is_discoverable_user(commenter_id) then
    raise exception 'Sign in with an eligible account to comment on a post.'
      using errcode = '42501';
  end if;

  if not exists (
    select 1
    from public.community_posts as posts
    where posts.id = target_post_id
      and posts.status = 'approved'
  ) then
    raise exception 'This post is not available for comments.'
      using errcode = '42501';
  end if;

  if char_length(cleaned_content) not between 1 and 2000 then
    raise exception 'Comments must be between 1 and 2000 characters.'
      using errcode = '22023';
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
  if reporter_id is null or not public.is_discoverable_user(reporter_id) then
    raise exception 'Sign in with an eligible account to report a post.'
      using errcode = '42501';
  end if;

  if not exists (
    select 1
    from public.community_posts as posts
    where posts.id = target_post_id
      and posts.status = 'approved'
  ) then
    raise exception 'This post is not available for reporting.'
      using errcode = '42501';
  end if;

  if report_reason not in ('spam', 'harassment', 'inappropriate', 'other') then
    raise exception 'Choose a valid report reason.'
      using errcode = '22023';
  end if;

  if char_length(cleaned_details) > 1000 then
    raise exception 'Report details must be no more than 1000 characters.'
      using errcode = '22023';
  end if;

  insert into public.community_post_reports (post_id, user_id, reason, details)
  values (target_post_id, reporter_id, report_reason, cleaned_details);
end;
$$;

revoke all on function public.report_community_post(uuid, text, text) from public;
grant execute on function public.report_community_post(uuid, text, text) to authenticated;
