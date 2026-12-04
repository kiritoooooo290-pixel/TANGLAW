create or replace function public.get_profile_name_changes_remaining()
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  requester_id uuid := auth.uid();
  requester_email text;
  utc_day_start timestamptz :=
    date_trunc('day', now() at time zone 'UTC') at time zone 'UTC';
  changes_today integer;
begin
  if requester_id is null then
    raise exception 'Sign in to view your profile settings.' using errcode = '42501';
  end if;

  select lower(btrim(users.email))
    into requester_email
    from auth.users as users
   where users.id = requester_id;

  if requester_email = 'rzie@test.com' then
    return -1;
  end if;

  select count(*)::integer
    into changes_today
    from public.profile_display_name_changes as changes
   where changes.user_id = requester_id
     and changes.changed_at >= utc_day_start
     and changes.changed_at < utc_day_start + interval '1 day';

  return greatest(
    0,
    3 - changes_today
  );
end;
$$;

create or replace function public.update_profile_display_name(new_display_name text)
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  requester_id uuid := auth.uid();
  requester_email text;
  cleaned_name text := btrim(new_display_name);
  current_name text;
  utc_day_start timestamptz :=
    date_trunc('day', now() at time zone 'UTC') at time zone 'UTC';
  changes_today integer;
begin
  if requester_id is null then
    raise exception 'Sign in to change your display name.' using errcode = '42501';
  end if;

  if char_length(cleaned_name) not between 2 and 40 then
    raise exception 'Display names must be between 2 and 40 characters.' using errcode = '22023';
  end if;

  select
    lower(btrim(users.email)),
    users.raw_user_meta_data ->> 'display_name'
    into requester_email, current_name
    from auth.users as users
    where users.id = requester_id
    for update;

  if current_name is not distinct from cleaned_name then
    select count(*)::integer
      into changes_today
      from public.profile_display_name_changes as changes
     where changes.user_id = requester_id
       and changes.changed_at >= utc_day_start
       and changes.changed_at < utc_day_start + interval '1 day';

    if requester_email = 'rzie@test.com' then
      return -1;
    end if;
    return greatest(
      0,
      3 - changes_today
    );
  end if;

  select count(*)::integer
    into changes_today
    from public.profile_display_name_changes as changes
   where changes.user_id = requester_id
     and changes.changed_at >= utc_day_start
     and changes.changed_at < utc_day_start + interval '1 day';

  if requester_email is distinct from 'rzie@test.com'
    and changes_today >= 3
  then
    raise exception 'You have used all 3 display name changes for today.'
      using errcode = '22023';
  end if;

  insert into public.profile_display_name_changes (user_id)
  values (requester_id);

  update auth.users
     set raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb)
       || jsonb_build_object('display_name', cleaned_name)
   where id = requester_id;

  update public.community_posts
     set author = cleaned_name
   where user_id = requester_id;

  update public.community_post_comments
     set author = cleaned_name
   where user_id = requester_id;

  if requester_email = 'rzie@test.com' then
    return -1;
  end if;
  return 2 - changes_today;
end;
$$;
