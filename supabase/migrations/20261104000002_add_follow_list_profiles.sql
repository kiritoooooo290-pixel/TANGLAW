create or replace function public.get_follow_list(
  target_user_id uuid,
  list_type text,
  page_limit integer default 50,
  page_offset integer default 0
)
returns table (
  user_id uuid,
  display_name text,
  role text,
  year_level text,
  is_following boolean,
  can_follow boolean
)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  viewer_id uuid := auth.uid();
begin
  if viewer_id is null or not public.is_discoverable_user(viewer_id) then
    raise exception 'Sign in with an eligible account to view follow lists.' using errcode = '42501';
  end if;

  if list_type not in ('followers', 'following') then
    raise exception 'Choose either followers or following.' using errcode = '22023';
  end if;

  if not public.can_view_discoverable_profile(viewer_id, target_user_id) then
    raise exception 'This profile is not available.' using errcode = '42501';
  end if;

  return query
    select
      profiles.id,
      coalesce(
        nullif(btrim(profiles.raw_user_meta_data ->> 'display_name'), ''),
        nullif(split_part(profiles.email, '@', 1), ''),
        'Student'
      ),
      coalesce(nullif(profiles.raw_user_meta_data ->> 'role', ''), 'student'),
      coalesce(profiles.raw_user_meta_data ->> 'year_level', ''),
      exists (
        select 1
        from public.user_follows as viewer_follows
        where viewer_follows.follower_id = viewer_id
          and viewer_follows.followed_id = profiles.id
      ),
      profiles.id <> viewer_id
        and (public.is_gsuite_user(viewer_id) or not public.is_gsuite_user(profiles.id))
    from public.user_follows as follows
    join auth.users as profiles
      on profiles.id = case
        when list_type = 'followers' then follows.follower_id
        else follows.followed_id
      end
    where (
        (list_type = 'followers' and follows.followed_id = target_user_id)
        or (list_type = 'following' and follows.follower_id = target_user_id)
      )
      and public.can_view_discoverable_profile(viewer_id, profiles.id)
    order by 2, profiles.id
    limit greatest(1, least(coalesce(page_limit, 50), 50))
    offset greatest(coalesce(page_offset, 0), 0);
end;
$$;

revoke all on function public.get_follow_list(uuid, text, integer, integer) from public, anon;
grant execute on function public.get_follow_list(uuid, text, integer, integer) to authenticated;
