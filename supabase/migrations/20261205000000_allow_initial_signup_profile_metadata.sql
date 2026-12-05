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

    if (
      nullif(btrim(old.raw_user_meta_data ->> 'display_name'), '') is not null
      or old.raw_user_meta_data ? 'role'
      or old.raw_user_meta_data ? 'year_level'
    ) and not exists (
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
