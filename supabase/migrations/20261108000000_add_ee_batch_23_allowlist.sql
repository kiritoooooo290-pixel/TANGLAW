create table public.ee_groups (
  id text primary key,
  name text not null unique,
  parent_id text references public.ee_groups (id) on delete restrict
);

insert into public.ee_groups (id, name, parent_id)
values
  ('ee', 'EE', null),
  ('ee-batch-23', 'EE Batch 23', 'ee')
on conflict (id) do update
  set name = excluded.name,
      parent_id = excluded.parent_id;

create table public.ee_student_roster (
  group_id text not null references public.ee_groups (id) on delete cascade,
  student_id text not null check (student_id ~ '^[0-9]{2}-[0-9]{5}$'),
  primary key (group_id, student_id)
);

insert into public.ee_student_roster (group_id, student_id)
values
  ('ee-batch-23', '23-01133'),
  ('ee-batch-23', '23-00488'),
  ('ee-batch-23', '23-05296'),
  ('ee-batch-23', '23-01575'),
  ('ee-batch-23', '23-05003'),
  ('ee-batch-23', '23-08627'),
  ('ee-batch-23', '23-01032'),
  ('ee-batch-23', '23-05161'),
  ('ee-batch-23', '23-06153'),
  ('ee-batch-23', '23-00693'),
  ('ee-batch-23', '23-09508'),
  ('ee-batch-23', '24-06661'),
  ('ee-batch-23', '23-03562'),
  ('ee-batch-23', '23-03618'),
  ('ee-batch-23', '23-08013'),
  ('ee-batch-23', '23-05797'),
  ('ee-batch-23', '23-03182'),
  ('ee-batch-23', '23-09331'),
  ('ee-batch-23', '23-06569'),
  ('ee-batch-23', '23-04154'),
  ('ee-batch-23', '23-06831'),
  ('ee-batch-23', '23-08930'),
  ('ee-batch-23', '23-02169'),
  ('ee-batch-23', '23-00082'),
  ('ee-batch-23', '23-06405'),
  ('ee-batch-23', '23-07485'),
  ('ee-batch-23', '23-01116'),
  ('ee-batch-23', '23-01260'),
  ('ee-batch-23', '23-03545'),
  ('ee-batch-23', '23-08572'),
  ('ee-batch-23', '23-05622'),
  ('ee-batch-23', '23-04925'),
  ('ee-batch-23', '23-06454'),
  ('ee-batch-23', '23-04026'),
  ('ee-batch-23', '23-00283'),
  ('ee-batch-23', '23-07535'),
  ('ee-batch-23', '23-00128'),
  ('ee-batch-23', '23-04648'),
  ('ee-batch-23', '23-03356'),
  ('ee-batch-23', '23-05714'),
  ('ee-batch-23', '23-07332'),
  ('ee-batch-23', '23-08948'),
  ('ee-batch-23', '23-03981'),
  ('ee-batch-23', '23-05106'),
  ('ee-batch-23', '23-07574'),
  ('ee-batch-23', '23-01346'),
  ('ee-batch-23', '23-09158'),
  ('ee-batch-23', '23-04993'),
  ('ee-batch-23', '23-01540'),
  ('ee-batch-23', '23-08110'),
  ('ee-batch-23', '23-07016'),
  ('ee-batch-23', '23-04025'),
  ('ee-batch-23', '23-06349'),
  ('ee-batch-23', '23-06147'),
  ('ee-batch-23', '23-06432'),
  ('ee-batch-23', '23-06465'),
  ('ee-batch-23', '23-00700'),
  ('ee-batch-23', '23-06003'),
  ('ee-batch-23', '23-03512'),
  ('ee-batch-23', '23-05312'),
  ('ee-batch-23', '22-02041'),
  ('ee-batch-23', '23-04821'),
  ('ee-batch-23', '23-06044'),
  ('ee-batch-23', '23-07802'),
  ('ee-batch-23', '23-02633'),
  ('ee-batch-23', '23-09991'),
  ('ee-batch-23', '23-02445'),
  ('ee-batch-23', '23-05421'),
  ('ee-batch-23', '23-03492'),
  ('ee-batch-23', '23-02926'),
  ('ee-batch-23', '23-04726'),
  ('ee-batch-23', '23-08378'),
  ('ee-batch-23', '23-06427'),
  ('ee-batch-23', '23-00073'),
  ('ee-batch-23', '23-08040'),
  ('ee-batch-23', '23-06334'),
  ('ee-batch-23', '23-08108'),
  ('ee-batch-23', '23-00810'),
  ('ee-batch-23', '23-09427'),
  ('ee-batch-23', '23-08336'),
  ('ee-batch-23', '23-09548'),
  ('ee-batch-23', '23-09580'),
  ('ee-batch-23', '23-01674'),
  ('ee-batch-23', '23-00979'),
  ('ee-batch-23', '23-00193'),
  ('ee-batch-23', '23-02071'),
  ('ee-batch-23', '24-01507'),
  ('ee-batch-23', '23-02407'),
  ('ee-batch-23', '23-06596'),
  ('ee-batch-23', '23-09180'),
  ('ee-batch-23', '23-09521'),
  ('ee-batch-23', '23-08583'),
  ('ee-batch-23', '23-07593'),
  ('ee-batch-23', '23-07527'),
  ('ee-batch-23', '23-09422'),
  ('ee-batch-23', '23-08373'),
  ('ee-batch-23', '23-07876'),
  ('ee-batch-23', '23-09127'),
  ('ee-batch-23', '23-08928'),
  ('ee-batch-23', '23-08831'),
  ('ee-batch-23', '23-00933'),
  ('ee-batch-23', '23-09540'),
  ('ee-batch-23', '23-00295'),
  ('ee-batch-23', '23-02016'),
  ('ee-batch-23', '23-08302'),
  ('ee-batch-23', '23-04360'),
  ('ee-batch-23', '23-05862'),
  ('ee-batch-23', '23-05884'),
  ('ee-batch-23', '23-02641'),
  ('ee-batch-23', '23-03509'),
  ('ee-batch-23', '23-06384'),
  ('ee-batch-23', '23-08255'),
  ('ee-batch-23', '23-06628'),
  ('ee-batch-23', '23-06035'),
  ('ee-batch-23', '23-09348'),
  ('ee-batch-23', '23-08215'),
  ('ee-batch-23', '23-00176'),
  ('ee-batch-23', '23-04356'),
  ('ee-batch-23', '23-08574'),
  ('ee-batch-23', '23-01548'),
  ('ee-batch-23', '23-00605'),
  ('ee-batch-23', '23-02426'),
  ('ee-batch-23', '23-04410'),
  ('ee-batch-23', '23-06119'),
  ('ee-batch-23', '23-01265'),
  ('ee-batch-23', '23-01605'),
  ('ee-batch-23', '23-04168'),
  ('ee-batch-23', '23-08439'),
  ('ee-batch-23', '23-01117'),
  ('ee-batch-23', '23-06128'),
  ('ee-batch-23', '23-00172'),
  ('ee-batch-23', '23-05537'),
  ('ee-batch-23', '23-04018'),
  ('ee-batch-23', '23-00986'),
  ('ee-batch-23', '23-00863'),
  ('ee-batch-23', '23-07694'),
  ('ee-batch-23', '23-03195'),
  ('ee-batch-23', '23-02141'),
  ('ee-batch-23', '23-07843'),
  ('ee-batch-23', '23-08054'),
  ('ee-batch-23', '23-02598'),
  ('ee-batch-23', '23-08460'),
  ('ee-batch-23', '23-02171'),
  ('ee-batch-23', '23-01384'),
  ('ee-batch-23', '23-09762'),
  ('ee-batch-23', '23-03130'),
  ('ee-batch-23', '23-03022'),
  ('ee-batch-23', '23-07415'),
  ('ee-batch-23', '23-06118'),
  ('ee-batch-23', '23-01545'),
  ('ee-batch-23', '23-03275'),
  ('ee-batch-23', '23-08055'),
  ('ee-batch-23', '23-03893'),
  ('ee-batch-23', '23-02806'),
  ('ee-batch-23', '23-04621'),
  ('ee-batch-23', '23-04187'),
  ('ee-batch-23', '23-05206'),
  ('ee-batch-23', '23-08576'),
  ('ee-batch-23', '23-08306'),
  ('ee-batch-23', '23-08237'),
  ('ee-batch-23', '23-02535'),
  ('ee-batch-23', '23-02119'),
  ('ee-batch-23', '23-02468'),
  ('ee-batch-23', '23-02385'),
  ('ee-batch-23', '23-01015'),
  ('ee-batch-23', '23-09376'),
  ('ee-batch-23', '23-03016'),
  ('ee-batch-23', '23-05177'),
  ('ee-batch-23', '23-04409'),
  ('ee-batch-23', '23-03010'),
  ('ee-batch-23', '23-07844'),
  ('ee-batch-23', '23-09865'),
  ('ee-batch-23', '23-09627'),
  ('ee-batch-23', '23-03320'),
  ('ee-batch-23', '23-09259'),
  ('ee-batch-23', '23-09847'),
  ('ee-batch-23', '23-04663'),
  ('ee-batch-23', '23-04423'),
  ('ee-batch-23', '23-02184'),
  ('ee-batch-23', '23-06033'),
  ('ee-batch-23', '23-09598'),
  ('ee-batch-23', '23-07805'),
  ('ee-batch-23', '23-02011'),
  ('ee-batch-23', '23-09931'),
  ('ee-batch-23', '23-07520'),
  ('ee-batch-23', '23-04768'),
  ('ee-batch-23', '23-02500'),
  ('ee-batch-23', '23-01244'),
  ('ee-batch-23', '23-05843'),
  ('ee-batch-23', '23-02556'),
  ('ee-batch-23', '23-01928'),
  ('ee-batch-23', '23-03701'),
  ('ee-batch-23', '23-08754'),
  ('ee-batch-23', '23-01266'),
  ('ee-batch-23', '23-03310'),
  ('ee-batch-23', '23-07590'),
  ('ee-batch-23', '23-01291'),
  ('ee-batch-23', '23-07941')
on conflict (group_id, student_id) do nothing;

alter table public.ee_groups enable row level security;
alter table public.ee_student_roster enable row level security;
revoke all on public.ee_groups, public.ee_student_roster from public, anon, authenticated;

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
    join public.ee_student_roster as roster
      on roster.group_id = 'ee-batch-23'
      and lower(roster.student_id) = lower(split_part(users.email, '@', 1))
    where users.id = target_user_id
      and users.raw_app_meta_data ->> 'provider' = 'google'
      and lower(coalesce(users.email, '')) like '%@g.batstate-u.edu.ph'
  );
$$;

create or replace function public.is_discoverable_user(target_user_id uuid)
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
      and (
        public.is_gsuite_user(users.id)
        or (
          users.raw_app_meta_data ->> 'provider' = 'email'
          and (
            lower(coalesce(users.email, '')) like '%@g.com'
            or lower(coalesce(users.email, '')) like '%@test.com'
          )
        )
      )
  );
$$;

create or replace function public.is_eligible_app_user()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select auth.uid() is not null
    and public.is_discoverable_user(auth.uid());
$$;

revoke all on function public.is_gsuite_user(uuid) from public, anon, authenticated;
revoke all on function public.is_discoverable_user(uuid) from public, anon, authenticated;
revoke all on function public.is_eligible_app_user() from public, anon;
grant execute on function public.is_eligible_app_user() to authenticated;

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

    if not exists (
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

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'lesson_completions',
    'quiz_attempts',
    'community_posts',
    'community_post_votes',
    'community_post_saves',
    'community_post_comments',
    'community_post_reports',
    'profile_display_name_changes',
    'ai_chat_history',
    'user_follows',
    'follow_notifications'
  ]
  loop
    execute format(
      'create policy ee_workspace_membership on public.%I as restrictive for all to authenticated using (public.is_eligible_app_user()) with check (public.is_eligible_app_user())',
      table_name
    );
  end loop;
end;
$$;

create policy ee_workspace_membership
  on storage.objects as restrictive
  for all to authenticated
  using (
    bucket_id not in ('user-photos', 'user-avatars', 'user-profile-covers')
    or public.is_eligible_app_user()
  )
  with check (
    bucket_id not in ('user-photos', 'user-avatars', 'user-profile-covers')
    or public.is_eligible_app_user()
  );

create or replace function public.get_community_post_engagement(post_ids uuid[])
returns table (
  post_id uuid,
  vote_count bigint,
  comment_count bigint,
  user_vote smallint,
  is_saved boolean
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select
    posts.id,
    coalesce(votes.vote_count, 0)::bigint,
    coalesce(comments.comment_count, 0)::bigint,
    coalesce(viewer_vote.vote, 0)::smallint,
    exists (
      select 1
      from public.community_post_saves as saves
      where saves.post_id = posts.id
        and saves.user_id = auth.uid()
    )
  from public.community_posts as posts
  left join (
    select post_id, sum(vote)::bigint as vote_count
    from public.community_post_votes
    group by post_id
  ) as votes on votes.post_id = posts.id
  left join (
    select post_id, count(*)::bigint as comment_count
    from public.community_post_comments
    group by post_id
  ) as comments on comments.post_id = posts.id
  left join public.community_post_votes as viewer_vote
    on viewer_vote.post_id = posts.id
    and viewer_vote.user_id = auth.uid()
  where posts.id = any(coalesce(post_ids, array[]::uuid[]))
    and (auth.uid() is null or public.is_discoverable_user(auth.uid()));
$$;

create or replace function public.get_community_post_comments(target_post_id uuid)
returns table (
  id uuid,
  author text,
  content text,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select comments.id, comments.author, comments.content, comments.created_at
  from public.community_post_comments as comments
  where comments.post_id = target_post_id
    and (auth.uid() is null or public.is_discoverable_user(auth.uid()))
  order by comments.created_at asc;
$$;

create or replace function public.create_community_post_comment(
  target_post_id uuid,
  comment_content text
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  commenter_id uuid := auth.uid();
  commenter_name text;
  cleaned_content text := btrim(comment_content);
begin
  if commenter_id is null or not public.is_discoverable_user(commenter_id) then
    raise exception 'Sign in with an eligible account to comment on a post.' using errcode = '42501';
  end if;

  if char_length(cleaned_content) not between 1 and 2000 then
    raise exception 'Comments must be between 1 and 2000 characters.' using errcode = '22023';
  end if;

  select coalesce(
    nullif(btrim(users.raw_user_meta_data ->> 'display_name'), ''),
    nullif(split_part(users.email, '@', 1), ''),
    'Student'
  )
  into commenter_name
  from auth.users as users
  where users.id = commenter_id;

  insert into public.community_post_comments (post_id, user_id, author, content)
  values (target_post_id, commenter_id, coalesce(commenter_name, 'Student'), cleaned_content);
end;
$$;

create or replace function public.report_community_post(
  target_post_id uuid,
  report_reason text,
  report_details text default ''
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  reporter_id uuid := auth.uid();
  cleaned_details text := btrim(coalesce(report_details, ''));
begin
  if reporter_id is null or not public.is_discoverable_user(reporter_id) then
    raise exception 'Sign in with an eligible account to report a post.' using errcode = '42501';
  end if;

  if report_reason not in ('spam', 'harassment', 'inappropriate', 'other') then
    raise exception 'Choose a valid report reason.' using errcode = '22023';
  end if;

  if char_length(cleaned_details) > 1000 then
    raise exception 'Report details must be no more than 1000 characters.' using errcode = '22023';
  end if;

  insert into public.community_post_reports (post_id, user_id, reason, details)
  values (target_post_id, reporter_id, report_reason, cleaned_details);
end;
$$;

revoke all on function public.get_community_post_engagement(uuid[]) from public;
grant execute on function public.get_community_post_engagement(uuid[]) to anon, authenticated;
revoke all on function public.get_community_post_comments(uuid) from public;
grant execute on function public.get_community_post_comments(uuid) to anon, authenticated;
revoke all on function public.create_community_post_comment(uuid, text) from public;
grant execute on function public.create_community_post_comment(uuid, text) to authenticated;
revoke all on function public.report_community_post(uuid, text, text) from public;
grant execute on function public.report_community_post(uuid, text, text) to authenticated;
