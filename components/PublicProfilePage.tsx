"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { ArrowLeft, CalendarDays, UserRound, UserRoundCheck, UserRoundPlus, UsersRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { Footer } from "@/components/Footer";
import { FollowCounts } from "@/components/FollowCounts";
import { MyCommunityPosts } from "@/components/MyCommunityPosts";
import { Navbar } from "@/components/Navbar";
import { useProgress } from "@/components/ProgressProvider";
import { circuitLessons, quizTopicLabels } from "@/lib/mockData";
import { getSupabaseClient } from "@/lib/supabase";

type DiscoverableProfile = {
  user_id: string;
  display_name: string;
  role: string;
  year_level: string;
  bio: string;
  created_at: string;
  avatar_path: string | null;
  can_follow: boolean;
};

type FollowState = {
  isFollowing: boolean;
  canFollow: boolean;
};

type DiscoverableLearningProgress = {
  user_id: string;
  learning_progress_visible: boolean;
  completed_lesson_ids: string[];
  quiz_attempt_count: number;
  total_answers: number;
  correct_answers: number;
  weakest_topic: keyof typeof quizTopicLabels | null;
  weakest_lesson_id: string | null;
};

function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

export default function PublicProfilePage({ userId }: { userId: string }) {
  const router = useRouter();
  const { status, user } = useProgress();
  const [profile, setProfile] = useState<DiscoverableProfile | null>(null);
  const [learningProgress, setLearningProgress] = useState<DiscoverableLearningProgress | null>(null);
  const [avatar, setAvatar] = useState<{ path: string; url: string } | null>(null);
  const [avatarError, setAvatarError] = useState<{ path: string; message: string } | null>(null);
  const [followState, setFollowState] = useState<FollowState | null>(null);
  const [isLoading, setIsLoading] = useState(() => isUuid(userId));
  const [isUpdatingFollow, setIsUpdatingFollow] = useState(false);
  const [error, setError] = useState<string | null>(() => isUuid(userId) ? null : "This profile is not available.");

  useEffect(() => {
    if (status !== "signed-in" || !user) return;
    if (user.id === userId) {
      router.replace("/profile");
      return;
    }

    if (!isUuid(userId)) return;

    let active = true;
    const loadProfile = async () => {
      const supabase = getSupabaseClient();
      const { data: profiles, error: profileError } = await supabase
        .rpc("get_discoverable_profile", { target_user_id: userId });
      if (profileError) throw profileError;
      const foundProfile = profiles[0];
      if (!foundProfile) {
        setError("This profile is not available to your account.");
        return;
      }

      const [{ data: stats, error: statsError }, { data: learningStats, error: learningStatsError }] = await Promise.all([
        supabase.rpc("get_user_follow_stats", { target_user_ids: [userId] }),
        supabase.rpc("get_discoverable_learning_progress", { target_user_ids: [userId] }),
      ]);
      if (statsError) throw statsError;
      if (learningStatsError) throw learningStatsError;
      const followStats = stats.find((item) => item.user_id === userId);
      if (!followStats) throw new Error("Unable to load this profile's follow status.");
      const progress = learningStats.find((item) => item.user_id === userId);
      if (!progress) throw new Error("Unable to load this student's shared learning progress.");

      if (active) {
        setProfile(foundProfile);
        setLearningProgress(progress);
        setFollowState({
          isFollowing: followStats.is_following,
          canFollow: foundProfile.can_follow,
        });
      }
    };

    void loadProfile()
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "Unable to load this profile.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [router, status, user, userId]);

  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;
    const avatarPath = profile?.avatar_path;

    if (!avatarPath) return;

    void getSupabaseClient().storage
      .from("user-avatars")
      .download(avatarPath)
      .then(({ data, error: downloadError }) => {
        if (downloadError) throw downloadError;
        objectUrl = URL.createObjectURL(data);
        if (active) setAvatar({ path: avatarPath, url: objectUrl });
        else URL.revokeObjectURL(objectUrl);
      })
      .catch((loadError: unknown) => {
        if (active) {
          setAvatarError({
            path: avatarPath,
            message: loadError instanceof Error ? loadError.message : "Unable to load this profile picture.",
          });
        }
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [profile?.avatar_path]);

  const toggleFollow = async () => {
    if (!followState || !user) return;
    setError(null);
    setIsUpdatingFollow(true);
    try {
      const supabase = getSupabaseClient();
      const { error: followError } = await supabase.rpc(
        followState.isFollowing ? "unfollow_user" : "follow_user",
        { target_user_id: userId },
      );
      if (followError) throw followError;

      const { data: stats, error: statsError } = await supabase
        .rpc("get_user_follow_stats", { target_user_ids: [userId] });
      if (statsError) throw statsError;
      const updatedStats = stats.find((item) => item.user_id === userId);
      if (!updatedStats) throw new Error("Unable to refresh this profile's follow status.");
      setFollowState({
        isFollowing: updatedStats.is_following,
        canFollow: profile?.can_follow ?? false,
      });
    } catch (followError: unknown) {
      setError(followError instanceof Error ? followError.message : "Unable to update follow status.");
    } finally {
      setIsUpdatingFollow(false);
    }
  };

  const profileAvatarUrl = profile?.avatar_path && avatar?.path === profile.avatar_path ? avatar.url : null;
  const profileAvatarError = profile?.avatar_path && avatarError?.path === profile.avatar_path ? avatarError.message : null;

  return (
    <div className="profile-page min-h-screen">
      <Navbar />
      <main className="profile-main mx-auto w-full max-w-5xl px-4 pb-14 pt-7 sm:px-6">
        <Link href="/people" className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-sky-200 transition hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Back to people
        </Link>

        {status === "loading" && <p role="status" className="py-16 text-center text-slate-300">Checking your account...</p>}
        {status === "unconfigured" && <p role="alert" className="py-16 text-center text-amber-200">Profiles are unavailable until Supabase is configured.</p>}
        {status !== "loading" && status !== "unconfigured" && !user && (
          <section className="profile-glass rounded-[2rem] p-8 text-center">
            <UserRound className="mx-auto h-10 w-10 text-sky-200" />
            <h1 className="mt-4 text-2xl font-semibold text-white">Sign in to view profiles</h1>
            <p className="mt-2 text-sm text-slate-300">Sign in to see discoverable profiles in your account group.</p>
            <Link href="/auth" className="mt-5 inline-flex rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-slate-950">Sign in</Link>
          </section>
        )}
        {user && isLoading && <p role="status" className="py-16 text-center text-slate-300">Loading profile...</p>}
        {user && !isLoading && error && (
          <section className="profile-glass rounded-[2rem] p-8 text-center">
            <p role="alert" className="text-sm text-rose-200">{error}</p>
            <Link href="/people" className="mt-5 inline-flex rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-white hover:bg-white/[0.08]">Return to people</Link>
          </section>
        )}
        {user && profile && followState && (
          <>
            <section className="profile-glass overflow-hidden rounded-[2rem]">
              <div className="profile-cover relative flex h-36 items-end p-4 sm:h-56 sm:p-8">
                <span className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-slate-950/25 px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-sky-100/90 backdrop-blur-xl sm:left-8 sm:top-7 sm:px-3 sm:tracking-[0.18em]">
                  <UsersRound className="h-3.5 w-3.5" /> Discoverable profile
                </span>
                <div className="relative flex w-full flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                  <div className="flex min-w-0 items-end gap-4">
                    <span className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-[#10151e] bg-gradient-to-br from-sky-300 via-cyan-400 to-violet-400 text-3xl font-bold text-slate-950 shadow-lg sm:h-28 sm:w-28 sm:text-5xl">
                      {profileAvatarUrl ? (
                        <Image src={profileAvatarUrl} alt={`${profile.display_name}'s profile picture`} fill sizes="(min-width: 640px) 112px, 80px" unoptimized className="object-cover" />
                      ) : (
                        profile.display_name.trim().charAt(0).toUpperCase() || <UserRound className="h-8 w-8" />
                      )}
                    </span>
                    <div className="min-w-0 pb-1">
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-200">{profile.role === "faculty" ? "Faculty profile" : "Student profile"}</p>
                      <h1 className="mt-1 break-words text-2xl font-semibold leading-tight tracking-tight text-white sm:text-4xl">{profile.display_name}</h1>
                    </div>
                  </div>
                  {followState.canFollow && (
                    <button
                      type="button"
                      onClick={() => void toggleFollow()}
                      disabled={isUpdatingFollow}
                      className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition disabled:cursor-wait disabled:opacity-60 ${followState.isFollowing ? "border border-white/20 bg-white/[0.08] text-white hover:border-rose-200/50 hover:text-rose-200" : "bg-sky-500 text-white hover:bg-sky-400"}`}
                    >
                      {followState.isFollowing ? <UserRoundCheck className="h-4 w-4" /> : <UserRoundPlus className="h-4 w-4" />}
                      {isUpdatingFollow ? "Updating..." : followState.isFollowing ? "Following" : "Follow"}
                    </button>
                  )}
                </div>
              </div>
              <div className="space-y-4 px-5 py-5 sm:px-8">
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-300">
                  {profile.role === "student" && profile.year_level && <span>{profile.year_level}</span>}
                  <span className="inline-flex items-center gap-1.5 text-sky-100"><UsersRound className="h-3.5 w-3.5" /> Discoverable profile</span>
                  {profile.created_at && (
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays className="h-3.5 w-3.5" /> Joined {new Date(profile.created_at).toLocaleDateString(undefined, { month: "short", year: "numeric" })}
                    </span>
                  )}
                  <FollowCounts userId={profile.user_id} />
                </div>
                {profile.bio.trim() && <p className="max-w-3xl whitespace-pre-wrap text-sm leading-6 text-slate-300">{profile.bio}</p>}
                {profileAvatarError && <p role="status" className="text-xs text-amber-200">Profile picture unavailable: {profileAvatarError}</p>}
                {error && <p role="alert" className="text-sm text-rose-200">{error}</p>}
              </div>
            </section>
            <section className="profile-glass mt-6 rounded-[1.75rem] p-5 sm:p-7" aria-labelledby="study-progress-heading">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-200">Study partner snapshot</p>
              <h2 id="study-progress-heading" className="mt-2 text-2xl font-semibold text-white">Learning progress</h2>
              {!learningProgress?.learning_progress_visible ? (
                <p className="mt-4 text-sm text-slate-300">This student has chosen not to share their learning progress.</p>
              ) : (
                <>
              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                <div className="profile-glass-inset rounded-2xl p-4">
                  <p className="text-2xl font-semibold text-white">{learningProgress?.completed_lesson_ids.length ?? 0}/{circuitLessons.length}</p>
                  <p className="mt-1 text-sm text-slate-300">Topics completed</p>
                </div>
                <div className="profile-glass-inset rounded-2xl p-4">
                  <p className="text-2xl font-semibold text-white">{learningProgress?.quiz_attempt_count ?? 0}</p>
                  <p className="mt-1 text-sm text-slate-300">Quiz attempts</p>
                </div>
                <div className="profile-glass-inset rounded-2xl p-4">
                  <p className="text-2xl font-semibold text-white">
                    {learningProgress && learningProgress.total_answers > 0
                      ? `${Math.round((learningProgress.correct_answers / learningProgress.total_answers) * 100)}%`
                      : "—"}
                  </p>
                  <p className="mt-1 text-sm text-slate-300">Quiz accuracy</p>
                </div>
              </div>
              <div className="mt-5">
                <p className="text-sm font-medium text-slate-100">Completed lessons</p>
                {learningProgress?.completed_lesson_ids.length ? (
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {circuitLessons.filter((lesson) => learningProgress.completed_lesson_ids.includes(lesson.id)).map((lesson) => (
                      <li key={lesson.id}>
                        <Link href={`/learn/circuit-analysis/${lesson.id}`} className="inline-flex rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs text-slate-200 hover:bg-white/[0.12]">
                          {lesson.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-sm text-slate-400">No lessons marked complete yet.</p>
                )}
              </div>
              {learningProgress?.weakest_topic && learningProgress.weakest_lesson_id && (
                <p className="mt-4 text-sm text-slate-300">
                  Currently practicing: <Link href={`/learn/circuit-analysis/${learningProgress.weakest_lesson_id}`} className="font-medium text-sky-200 hover:underline">
                    {quizTopicLabels[learningProgress.weakest_topic]}
                  </Link>
                </p>
              )}
                </>
              )}
            </section>
            <div className="mt-6">
              <MyCommunityPosts
                key={`public-profile-posts:${profile.user_id}`}
                userId={profile.user_id}
                profile
                ownerName={profile.display_name}
              />
            </div>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
