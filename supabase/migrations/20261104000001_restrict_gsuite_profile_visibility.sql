create or replace function public.is_gsuite_user(target_user_id uuid)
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
      and users.raw_app_meta_data ->> 'provider' = 'google'
      and lower(coalesce(users.email, '')) like '%@g.batstate-u.edu.ph'
  );
$$;

revoke all on function public.is_gsuite_user(uuid) from public, anon, authenticated;

create or replace function public.can_view_discoverable_profile(viewer_id uuid, target_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.is_discoverable_user(viewer_id)
    and public.is_discoverable_user(target_user_id)
    and (not public.is_gsuite_user(viewer_id) or public.is_gsuite_user(target_user_id));
$$;

revoke all on function public.can_view_discoverable_profile(uuid, uuid) from public, anon, authenticated;

drop function public.search_profiles(text);

create function public.search_profiles(search_term text)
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
    not (
      users.raw_app_meta_data ->> 'provider' = 'google'
      and not public.is_gsuite_user(auth.uid())
    )
  from auth.users as users
  where auth.uid() is not null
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

create or replace function public.get_user_follow_stats(target_user_ids uuid[])
returns table (
  user_id uuid,
  followers_count bigint,
  following_count bigint,
  is_following boolean
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select
    users.id,
    (
      select count(*)
      from public.user_follows as follows
      where follows.followed_id = users.id
    ),
    (
      select count(*)
      from public.user_follows as follows
      where follows.follower_id = users.id
    ),
    exists (
      select 1
      from public.user_follows as follows
      where follows.follower_id = auth.uid()
        and follows.followed_id = users.id
    )
  from auth.users as users
  where auth.uid() is not null
    and users.id = any(coalesce(target_user_ids, array[]::uuid[]))
    and public.can_view_discoverable_profile(auth.uid(), users.id)
  limit 100;
$$;

revoke all on function public.get_user_follow_stats(uuid[]) from public, anon;
grant execute on function public.get_user_follow_stats(uuid[]) to authenticated;

create or replace function public.follow_user(target_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  follower uuid := auth.uid();
begin
  if follower is null or not public.is_discoverable_user(follower) then
    raise exception 'Sign in with an eligible account to follow users.' using errcode = '42501';
  end if;

  if target_user_id = follower then
    raise exception 'You cannot follow your own account.' using errcode = '22023';
  end if;

  if not public.can_view_discoverable_profile(follower, target_user_id) then
    raise exception 'This profile is not available.' using errcode = '22023';
  end if;

  if not public.is_gsuite_user(follower) and public.is_gsuite_user(target_user_id) then
    raise exception 'Email/password accounts cannot follow G-Suite accounts.' using errcode = '42501';
  end if;

  insert into public.user_follows (follower_id, followed_id)
  values (follower, target_user_id)
  on conflict (follower_id, followed_id) do nothing;
end;
$$;

revoke all on function public.follow_user(uuid) from public, anon;
grant execute on function public.follow_user(uuid) to authenticated;
