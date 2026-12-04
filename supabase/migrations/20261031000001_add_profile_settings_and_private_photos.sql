create table public.profile_display_name_changes (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  changed_at timestamptz not null default now(),
  transaction_id bigint not null default txid_current()
);

create index profile_display_name_changes_user_changed_idx
  on public.profile_display_name_changes (user_id, changed_at desc);

alter table public.profile_display_name_changes enable row level security;
revoke all on public.profile_display_name_changes from anon, authenticated;

create or replace function public.guard_profile_display_name_update()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if new.raw_user_meta_data -> 'display_name'
    is distinct from old.raw_user_meta_data -> 'display_name'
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

  return new;
end;
$$;

revoke all on function public.guard_profile_display_name_update() from public, anon, authenticated;

create trigger guard_profile_display_name_update
  before update of raw_user_meta_data on auth.users
  for each row
  execute function public.guard_profile_display_name_update();

create or replace function public.get_profile_name_changes_remaining()
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  requester_id uuid := auth.uid();
  utc_day_start timestamptz := date_trunc('day', now() at time zone 'UTC') at time zone 'UTC';
  changes_today integer;
begin
  if requester_id is null then
    raise exception 'Sign in to view your profile settings.' using errcode = '42501';
  end if;

  select count(*)::integer
    into changes_today
    from public.profile_display_name_changes as changes
    where changes.user_id = requester_id
      and changes.changed_at >= utc_day_start
      and changes.changed_at < utc_day_start + interval '1 day';

  return greatest(0, 3 - changes_today);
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
  cleaned_name text := btrim(new_display_name);
  current_name text;
  utc_day_start timestamptz := date_trunc('day', now() at time zone 'UTC') at time zone 'UTC';
  changes_today integer;
begin
  if requester_id is null then
    raise exception 'Sign in to change your display name.' using errcode = '42501';
  end if;

  if char_length(cleaned_name) not between 2 and 40 then
    raise exception 'Display names must be between 2 and 40 characters.' using errcode = '22023';
  end if;

  select users.raw_user_meta_data ->> 'display_name'
    into current_name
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
    return greatest(0, 3 - changes_today);
  end if;

  select count(*)::integer
    into changes_today
    from public.profile_display_name_changes as changes
    where changes.user_id = requester_id
      and changes.changed_at >= utc_day_start
      and changes.changed_at < utc_day_start + interval '1 day';

  if changes_today >= 3 then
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

  return 2 - changes_today;
end;
$$;

revoke all on function public.get_profile_name_changes_remaining() from public, anon;
revoke all on function public.update_profile_display_name(text) from public, anon;
grant execute on function public.get_profile_name_changes_remaining() to authenticated;
grant execute on function public.update_profile_display_name(text) to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'user-photos',
  'user-photos',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "Users can view their own profile photos"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'user-photos'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );

create policy "Users can upload their own profile photos"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'user-photos'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );
