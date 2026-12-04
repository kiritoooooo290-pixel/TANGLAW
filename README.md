This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Supabase progress tracking

Lesson completions and submitted quiz attempts are stored per signed-in student in Supabase. Progress is not available until a Supabase project is configured.

1. Create a Supabase project and enable Email/Password and Google authentication. In Google Cloud, create OAuth credentials and add the Supabase callback URL (`https://<project-ref>.supabase.co/auth/v1/callback`) as an authorized redirect URI. Add `http://localhost:3000/**` and your deployed site's `/auth` callback URL to Supabase Auth URL configuration. G-Suite sign-in and signup accept only `@g.batstate-u.edu.ph` accounts; email/password sign-in is limited to `@g.com` and `@test.com`. Google sign-in passes the hosted-domain hint, and the app rejects sessions that do not match the provider's allowed email domain. To make these restrictions authoritative for direct Supabase API use (not just this app's UI), configure a Supabase Auth hook and restrict the Google OAuth app to your Workspace organization where available.
2. In the Supabase SQL Editor, run [`supabase/migrations/20261026000000_add_learning_progress.sql`](./supabase/migrations/20261026000000_add_learning_progress.sql), [`supabase/migrations/20261026000001_add_community_posts.sql`](./supabase/migrations/20261026000001_add_community_posts.sql), [`supabase/migrations/20261026000002_add_community_post_interactions.sql`](./supabase/migrations/20261026000002_add_community_post_interactions.sql), [`supabase/migrations/20261031000000_enable_community_post_save_realtime.sql`](./supabase/migrations/20261031000000_enable_community_post_save_realtime.sql), [`supabase/migrations/20261031000001_add_profile_settings_and_private_photos.sql`](./supabase/migrations/20261031000001_add_profile_settings_and_private_photos.sql), [`supabase/migrations/20261031000002_add_private_user_avatars.sql`](./supabase/migrations/20261031000002_add_private_user_avatars.sql), [`supabase/migrations/20261031000003_unlimited_profile_name_changes_for_support_account.sql`](./supabase/migrations/20261031000003_unlimited_profile_name_changes_for_support_account.sql), [`supabase/migrations/20261101000000_add_community_post_moderation.sql`](./supabase/migrations/20261101000000_add_community_post_moderation.sql), [`supabase/migrations/20261101000001_allow_owners_to_delete_community_posts.sql`](./supabase/migrations/20261101000001_allow_owners_to_delete_community_posts.sql), [`supabase/migrations/20261101000002_add_private_user_profile_covers.sql`](./supabase/migrations/20261101000002_add_private_user_profile_covers.sql), [`supabase/migrations/20261104000000_add_user_follows.sql`](./supabase/migrations/20261104000000_add_user_follows.sql), [`supabase/migrations/20261104000001_restrict_gsuite_profile_visibility.sql`](./supabase/migrations/20261104000001_restrict_gsuite_profile_visibility.sql), [`supabase/migrations/20261104000002_add_follow_list_profiles.sql`](./supabase/migrations/20261104000002_add_follow_list_profiles.sql), [`supabase/migrations/20261104000003_add_discoverable_profile_details.sql`](./supabase/migrations/20261104000003_add_discoverable_profile_details.sql), and [`supabase/migrations/20261104000004_allow_discoverable_profile_avatars.sql`](./supabase/migrations/20261104000004_allow_discoverable_profile_avatars.sql). The progress and saved-post tables use Row Level Security so students can only access their own records. Community posts require a signed-in user to create and only the author can delete their own post. The interactions migration adds authenticated voting, saved posts, comments, and private reports; the realtime migration enables live updates for saved posts. The profile settings migration enforces a limit of three display-name changes per UTC day, shows a user's own community posts, and creates a private photo bucket with per-user access policies. The avatars and profile-cover migrations create separate private image buckets with per-user access policies. The follows migrations add a searchable People directory, authenticated follow/unfollow actions and follower/following counts; email/password accounts can see all eligible accounts but cannot follow G-Suite accounts, while G-Suite accounts only see other G-Suite accounts. The profile follow counts open paginated lists of visible followers and following accounts, and eligible search results link to a public profile showing public details, profile pictures, and approved community posts. The avatar visibility migration allows authenticated viewers to fetch profile pictures only when they are permitted to view that profile; avatar files remain in a private bucket. The final name-change migration gives `rzie@test.com` unlimited display-name changes; other accounts keep the daily limit. The moderation migration approves existing posts, starts new posts as pending, and only makes approved posts visible to other users.
3. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from the Supabase project API settings. Existing deployments may continue using `NEXT_PUBLIC_SUPABASE_ANON_KEY`. The browser client stores sessions in cookies, and `proxy.ts` refreshes them; switching from the previous local-storage client requires users to sign in again once. Set `GEMINI_API_KEY` for the authenticated learning assistant and community post moderation. Set `SUPABASE_SERVICE_ROLE_KEY` to the Supabase service-role key for the server-only moderation route. Never add either secret to a `NEXT_PUBLIC_` variable or browser code. Add them to your deployment provider's server environment variables before deploying.
4. Restart the Next.js development server.

Follow notifications require [`supabase/migrations/20261104000005_add_follow_notifications.sql`](./supabase/migrations/20261104000005_add_follow_notifications.sql), run after the follow/profile migrations. To enable dismissing individual notifications, then run [`supabase/migrations/20261104000006_add_follow_notification_dismissal.sql`](./supabase/migrations/20261104000006_add_follow_notification_dismissal.sql). Notifications are private and populated whenever a new follow is created.

To restrict G-Suite access to the EE roster, run [`supabase/migrations/20261108000000_add_ee_batch_23_allowlist.sql`](./supabase/migrations/20261108000000_add_ee_batch_23_allowlist.sql), then [`supabase/migrations/20261114000000_add_ee_batches_24_25_26_allowlists.sql`](./supabase/migrations/20261114000000_add_ee_batches_24_25_26_allowlists.sql), and finally [`supabase/migrations/20261114000001_add_ee_faculty_allowlist.sql`](./supabase/migrations/20261114000001_add_ee_faculty_allowlist.sql), after the other migrations. These create the EE student batch groups and a Faculty Members group, and permit Google app access for rostered students and faculty. Google authentication itself still uses the configured provider; the app and database reject non-rostered accounts. Add future faculty addresses to `public.ee_faculty_roster` with the `ee-faculty` group ID.

To prevent users from changing their academic role or year level after sign-up, run [`supabase/migrations/20261114000002_lock_academic_profile_details.sql`](./supabase/migrations/20261114000002_lock_academic_profile_details.sql). The migration rejects changes to role and year-level metadata once those values have been set.

The lesson tutor uses the active Electrical Circuits 1 lesson's approved explanation, concepts, equations, examples, and challenge as its answer source, and labels that lesson in each reply. It advances through a nudge, partial step, and solution structure; **Start new question** begins a fresh hint sequence. After the roster migration, run [`supabase/migrations/20261108000001_add_tutor_hint_research_log.sql`](./supabase/migrations/20261108000001_add_tutor_hint_research_log.sql) to enable research logging. The private log contains only a random tutoring-session ID, lesson ID, and hint level—not student account IDs or chat text. To count hints used per tutoring session in the Supabase SQL Editor:

```sql
select
  lesson_id,
  session_id,
  count(*) as hints_used
from public.tutor_hint_events
group by lesson_id, session_id
order by lesson_id, hints_used;
```

After the roster and tutor hint migrations, run [`supabase/migrations/20261108000002_add_quiz_topics_and_discoverable_learning_progress.sql`](./supabase/migrations/20261108000002_add_quiz_topics_and_discoverable_learning_progress.sql). It stores per-question quiz topic results and adds separate **Discoverable profile** and **Share learning progress in People** settings; both default on to preserve existing visibility. Turning off progress sharing hides completed lessons and quiz results from People while keeping the discoverable profile visible. Quiz feedback links incorrect answers to their lesson section and lets students open the tutor with the question ready. The home progress card recommends the weakest quiz topic when topic-level results are available.

Only use the project's public publishable/anon key in `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` or the legacy `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Never put a Supabase service-role key in a `NEXT_PUBLIC_` variable or in browser code. Posts are created as pending and sent to `/api/community/moderate`; if Gemini is unavailable, the post remains pending. For production, add the public project settings and server-only secrets to the deployment environment.

The profile page requires a signed-in account. Display-name changes are limited to three per UTC day, uploaded gallery photos, profile pictures, and cover images are private to the account that uploaded them. Change the profile picture or cover directly from the profile header. Light/dark appearance is saved with the user's profile preferences in **Profile → Settings → Preferences**.

The current lesson catalog contains Electrical Circuits 1 lessons. The other subjects are listed in the learning catalog and will show lessons as they are added.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
