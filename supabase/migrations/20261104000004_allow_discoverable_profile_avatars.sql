drop function public.get_discoverable_profile(uuid);

create function public.get_discoverable_profile(target_user_id uuid)
returns table (
  user_id uuid,
  display_name text,
  role text,
  year_level text,
  bio text,
  created_at timestamptz,
  avatar_path text,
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
    coalesce(users.raw_user_meta_data ->> 'bio', ''),
    users.created_at,
    nullif(users.raw_user_meta_data ->> 'avatar_path', ''),
    users.id <> auth.uid()
      and (
        public.is_gsuite_user(auth.uid())
        or not public.is_gsuite_user(users.id)
      )
  from auth.users as users
  where auth.uid() is not null
    and users.id = target_user_id
    and public.can_view_discoverable_profile(auth.uid(), users.id);
$$;

revoke all on function public.get_discoverable_profile(uuid) from public, anon;
grant execute on function public.get_discoverable_profile(uuid) to authenticated;

create or replace function public.can_view_discoverable_avatar(owner_folder text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select auth.uid() is not null
    and exists (
      select 1
      from auth.users as users
      where users.id::text = owner_folder
        and public.can_view_discoverable_profile(auth.uid(), users.id)
    );
$$;

revoke all on function public.can_view_discoverable_avatar(text) from public, anon;
grant execute on function public.can_view_discoverable_avatar(text) to authenticated;

create policy "Users can view discoverable profile avatars"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'user-avatars'
    and public.can_view_discoverable_avatar((storage.foldername(name))[1])
  );
