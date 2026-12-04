insert into public.ee_groups (id, name, parent_id)
values ('ee-faculty', 'Faculty Members', 'ee')
on conflict (id) do update
  set name = excluded.name,
      parent_id = excluded.parent_id;

create table public.ee_faculty_roster (
  group_id text not null references public.ee_groups (id) on delete cascade,
  email text not null check (
    email = lower(email)
    and email ~ '^[^@]+@g\.batstate-u\.edu\.ph$'
  ),
  primary key (group_id, email),
  unique (email)
);

alter table public.ee_faculty_roster enable row level security;
revoke all on public.ee_faculty_roster from public, anon, authenticated;

insert into public.ee_faculty_roster (group_id, email)
values
  ('ee-faculty', 'marjorie.salva@g.batstate-u.edu.ph'),
  ('ee-faculty', 'ricmartv.garbin@g.batstate-u.edu.ph'),
  ('ee-faculty', 'rondel.landicho@g.batstate-u.edu.ph')
on conflict (email) do nothing;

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
      and (
        exists (
          select 1
          from public.ee_student_roster as roster
          join public.ee_groups as groups
            on groups.id = roster.group_id
            and groups.parent_id = 'ee'
            and groups.id like 'ee-batch-%'
          where lower(roster.student_id) = lower(split_part(users.email, '@', 1))
        )
        or exists (
          select 1
          from public.ee_faculty_roster as roster
          join public.ee_groups as groups
            on groups.id = roster.group_id
            and groups.parent_id = 'ee'
          where groups.id = 'ee-faculty'
            and roster.email = lower(users.email)
        )
      )
  );
$$;

revoke all on function public.is_gsuite_user(uuid) from public, anon, authenticated;
