drop policy if exists "Users can delete their own community posts" on public.community_posts;

create policy "Users can delete their own community posts"
  on public.community_posts for delete
  to authenticated
  using (auth.uid() = user_id);

grant delete on public.community_posts to authenticated;
