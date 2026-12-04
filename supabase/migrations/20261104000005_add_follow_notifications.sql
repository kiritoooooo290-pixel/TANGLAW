create table public.follow_notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references auth.users (id) on delete cascade,
  follower_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  read_at timestamptz,
  check (recipient_id <> follower_id)
);

create index follow_notifications_recipient_created_idx
  on public.follow_notifications (recipient_id, created_at desc);

alter table public.follow_notifications enable row level security;
revoke all on public.follow_notifications from public, anon, authenticated;

create or replace function public.create_follow_notification()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  insert into public.follow_notifications (recipient_id, follower_id)
  values (new.followed_id, new.follower_id);
  return new;
end;
$$;

revoke all on function public.create_follow_notification() from public, anon, authenticated;

create trigger create_follow_notification_after_follow
  after insert on public.user_follows
  for each row
  execute function public.create_follow_notification();

create or replace function public.get_follow_notifications(page_limit integer default 20)
returns table (
  notification_id uuid,
  follower_id uuid,
  display_name text,
  role text,
  year_level text,
  created_at timestamptz,
  is_read boolean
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
    raise exception 'Sign in with an eligible account to view notifications.' using errcode = '42501';
  end if;

  return query
    select
      notifications.id,
      followers.id,
      coalesce(
        nullif(btrim(followers.raw_user_meta_data ->> 'display_name'), ''),
        nullif(split_part(followers.email, '@', 1), ''),
        'Student'
      ),
      coalesce(nullif(followers.raw_user_meta_data ->> 'role', ''), 'student'),
      coalesce(followers.raw_user_meta_data ->> 'year_level', ''),
      notifications.created_at,
      notifications.read_at is not null
    from public.follow_notifications as notifications
    join auth.users as followers on followers.id = notifications.follower_id
    where notifications.recipient_id = viewer_id
      and public.can_view_discoverable_profile(viewer_id, followers.id)
    order by notifications.created_at desc, notifications.id desc
    limit greatest(1, least(coalesce(page_limit, 20), 50));
end;
$$;

revoke all on function public.get_follow_notifications(integer) from public, anon;
grant execute on function public.get_follow_notifications(integer) to authenticated;

create or replace function public.mark_follow_notifications_read()
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  viewer_id uuid := auth.uid();
begin
  if viewer_id is null or not public.is_discoverable_user(viewer_id) then
    raise exception 'Sign in with an eligible account to update notifications.' using errcode = '42501';
  end if;

  update public.follow_notifications
  set read_at = now()
  where recipient_id = viewer_id
    and read_at is null;
end;
$$;

revoke all on function public.mark_follow_notifications_read() from public, anon;
grant execute on function public.mark_follow_notifications_read() to authenticated;
