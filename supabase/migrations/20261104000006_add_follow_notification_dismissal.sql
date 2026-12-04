create or replace function public.delete_follow_notification(target_notification_id uuid)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  viewer_id uuid := auth.uid();
begin
  if viewer_id is null or not public.is_discoverable_user(viewer_id) then
    raise exception 'Sign in with an eligible account to dismiss notifications.' using errcode = '42501';
  end if;

  delete from public.follow_notifications
  where id = target_notification_id
    and recipient_id = viewer_id;
end;
$$;

revoke all on function public.delete_follow_notification(uuid) from public, anon;
grant execute on function public.delete_follow_notification(uuid) to authenticated;
