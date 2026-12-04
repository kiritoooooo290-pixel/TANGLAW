create or replace function public.guard_academic_profile_details_update()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if old.raw_user_meta_data ? 'role'
    and new.raw_user_meta_data -> 'role' is distinct from old.raw_user_meta_data -> 'role'
  then
    raise exception 'Your academic role is set during sign-up and cannot be changed.'
      using errcode = '42501';
  end if;

  if old.raw_user_meta_data ? 'year_level'
    and new.raw_user_meta_data -> 'year_level' is distinct from old.raw_user_meta_data -> 'year_level'
  then
    raise exception 'Your year level is set during sign-up and cannot be changed.'
      using errcode = '42501';
  end if;

  return new;
end;
$$;

revoke all on function public.guard_academic_profile_details_update() from public, anon, authenticated;

create trigger guard_academic_profile_details_update
  before update of raw_user_meta_data on auth.users
  for each row
  execute function public.guard_academic_profile_details_update();
