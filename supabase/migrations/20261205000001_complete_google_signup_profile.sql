create or replace function public.guard_profile_display_name_update()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if new.raw_user_meta_data -> 'display_name'
    is distinct from old.raw_user_meta_data -> 'display_name'
  then
    if auth.uid() is not null and not public.is_discoverable_user(auth.uid()) then
      raise exception 'This account is not eligible to use the EE workspace.'
        using errcode = '42501';
    end if;

    if nullif(btrim(old.raw_user_meta_data ->> 'display_name'), '') is not null
      and not exists (
        select 1
        from public.profile_display_name_changes as changes
        where changes.user_id = new.id
          and changes.transaction_id = txid_current()
      )
    then
      raise exception 'Change your display name from your profile settings.'
        using errcode = '42501';
    end if;
  end if;

  return new;
end;
$$;

revoke all on function public.guard_profile_display_name_update() from public, anon, authenticated;

create or replace function public.complete_google_signup_profile(
  new_display_name text,
  new_role text,
  new_year_level text
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  requester_id uuid := auth.uid();
  cleaned_name text := coalesce(btrim(new_display_name), '');
  cleaned_year_level text := coalesce(btrim(new_year_level), '');
  current_metadata jsonb;
begin
  if requester_id is null or not public.is_gsuite_user(requester_id) then
    raise exception 'Sign up with an eligible Google Workspace account.'
      using errcode = '42501';
  end if;

  if char_length(cleaned_name) not between 2 and 40 then
    raise exception 'Display names must be between 2 and 40 characters.'
      using errcode = '22023';
  end if;

  if new_role is null or new_role not in ('student', 'faculty') then
    raise exception 'Choose a valid academic role.'
      using errcode = '22023';
  end if;

  if new_role = 'student' and cleaned_year_level not in (
    '1st Year',
    '2nd Year',
    '3rd Year',
    '4th Year'
  ) then
    raise exception 'Choose a valid student year level.'
      using errcode = '22023';
  end if;

  if new_role = 'faculty' and cleaned_year_level <> '' then
    raise exception 'Faculty accounts do not have a student year level.'
      using errcode = '22023';
  end if;

  select coalesce(users.raw_user_meta_data, '{}'::jsonb)
    into current_metadata
    from auth.users as users
    where users.id = requester_id
    for update;

  if not found then
    raise exception 'Unable to find your Google account.'
      using errcode = 'P0002';
  end if;

  if nullif(btrim(current_metadata ->> 'display_name'), '') is not null then
    raise exception 'This account already has a Tanglaw profile.'
      using errcode = '22023';
  end if;

  if current_metadata ? 'role'
    and current_metadata ->> 'role' is distinct from new_role
  then
    raise exception 'This account already has a different academic role.'
      using errcode = '22023';
  end if;

  if current_metadata ? 'year_level'
    and current_metadata ->> 'year_level' is distinct from cleaned_year_level
  then
    raise exception 'This account already has a different year level.'
      using errcode = '22023';
  end if;

  update auth.users
    set raw_user_meta_data = current_metadata || jsonb_build_object(
      'display_name', cleaned_name,
      'role', new_role,
      'year_level', cleaned_year_level
    )
    where id = requester_id;
end;
$$;

revoke all on function public.complete_google_signup_profile(text, text, text) from public, anon;
grant execute on function public.complete_google_signup_profile(text, text, text) to authenticated;
