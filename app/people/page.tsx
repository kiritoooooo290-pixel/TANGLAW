"use client";

import { ArrowUpRight, Search, UserRound, UserRoundCheck, UserRoundPlus } from "lucide-react";
import Link from "next/link";
import { type FormEvent, useState } from "react";
import { Footer } from "@/components/Footer";
import { circuitLessons, quizTopicLabels } from "@/lib/mockData";
import { Navbar } from "@/components/Navbar";
import { useProgress } from "@/components/ProgressProvider";
import { getSupabaseClient } from "@/lib/supabase";

type ProfileResult = {
  user_id: string;
  display_name: string;
  role: string;
  year_level: string;
  can_follow: boolean;
};

type FollowStats = {
  user_id: string;
  followers_count: number;
  following_count: number;
  is_following: boolean;
};

type LearningProgress = {
  user_id: string;
  learning_progress_visible: boolean;
  completed_lesson_ids: string[];
  quiz_attempt_count: number;
  total_answers: number;
  correct_answers: number;
  weakest_topic: keyof typeof quizTopicLabels | null;
};

export default function PeoplePage() {
  const { status, user } = useProgress();
  const [query, setQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [profiles, setProfiles] = useState<ProfileResult[]>([]);
  const [stats, setStats] = useState<FollowStats[]>([]);
  const [learningProgress, setLearningProgress] = useState<LearningProgress[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [busyUserId, setBusyUserId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const searchTerm = query.trim();
    if (searchTerm.length < 2) {
      setError("Enter at least 2 characters to search for people.");
      setProfiles([]);
      setStats([]);
      setLearningProgress([]);
      return;
    }

    setError(null);
    setSubmittedQuery(searchTerm);
    setIsSearching(true);
    try {
      const supabase = getSupabaseClient();
      const { data: results, error: searchError } = await supabase
        .rpc("search_profiles", { search_term: searchTerm });
      if (searchError) throw searchError;

      setProfiles(results);
      if (results.length === 0) {
        setStats([]);
        setLearningProgress([]);
        return;
      }

      const targetUserIds = results.map((profile) => profile.user_id);
      const [
        { data: followStats, error: statsError },
        { data: progress, error: progressError },
      ] = await Promise.all([
        supabase.rpc("get_user_follow_stats", { target_user_ids: targetUserIds }),
        supabase.rpc("get_discoverable_learning_progress", { target_user_ids: targetUserIds }),
      ]);
      if (statsError) throw statsError;
      if (progressError) throw progressError;
      setStats(followStats);
      setLearningProgress(progress);
    } catch (searchError: unknown) {
      setProfiles([]);
      setStats([]);
      setLearningProgress([]);
      setError(searchError instanceof Error ? searchError.message : "Unable to search for people.");
    } finally {
      setIsSearching(false);
    }
  };

  const handleFollow = async (targetUserId: string, isFollowing: boolean) => {
    setError(null);
    setBusyUserId(targetUserId);
    try {
      const supabase = getSupabaseClient();
      const { error: followError } = await supabase.rpc(
        isFollowing ? "unfollow_user" : "follow_user",
        { target_user_id: targetUserId },
      );
      if (followError) throw followError;

      const { data: refreshedStats, error: statsError } = await supabase
        .rpc("get_user_follow_stats", { target_user_ids: profiles.map((profile) => profile.user_id) });
      if (statsError) throw statsError;
      setStats(refreshedStats);
    } catch (followError: unknown) {
      setError(followError instanceof Error ? followError.message : "Unable to update follow status.");
    } finally {
      setBusyUserId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-center gap-3 text-sky-700">
            <UserRound className="h-6 w-6" />
            <p className="text-sm font-medium uppercase tracking-[0.14em]">People</p>
          </div>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-900">Find your people</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">Find classmates, compare learning stages, and connect with students working on similar topics.</p>

          {status === "loading" && <p role="status" className="mt-6 text-sm text-slate-500">Checking your account...</p>}
          {status === "unconfigured" && <p role="alert" className="mt-6 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">Connect Supabase to search for people.</p>}
          {status !== "loading" && status !== "unconfigured" && !user && (
            <div className="mt-6 rounded-2xl bg-slate-50 p-5 text-sm text-slate-600">
              Sign in to search profiles and follow other learners.
              <Link href="/auth" className="ml-1 inline-flex items-center gap-1 font-semibold text-sky-700 hover:text-sky-900">
                Sign in <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          )}

          {user && (
            <>
              <form onSubmit={(event) => void handleSearch(event)} className="mt-6 flex flex-col gap-3 sm:flex-row">
                <label className="flex min-w-0 flex-1 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-3 shadow-sm">
                  <Search className="h-4 w-4 shrink-0 text-slate-400" />
                  <span className="sr-only">Search profiles</span>
                  <input
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search by name"
                    minLength={2}
                    maxLength={80}
                    className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
                  />
                </label>
                <button type="submit" disabled={isSearching} className="inline-flex items-center justify-center gap-2 rounded-full bg-sky-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-sky-700 disabled:cursor-wait disabled:opacity-60">
                  <Search className="h-4 w-4" /> {isSearching ? "Searching..." : "Search"}
                </button>
              </form>

              {error && <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
              {!submittedQuery && <p className="mt-6 text-sm text-slate-500">Enter at least 2 characters to find profiles.</p>}
              {submittedQuery && !isSearching && profiles.length === 0 && !error && (
                <p className="mt-6 text-sm text-slate-500">No profiles found for “{submittedQuery}”.</p>
              )}
              {profiles.length > 0 && (
                <ul className="mt-6 space-y-3">
                  {profiles.map((profile) => {
                    const followStats = stats.find((item) => item.user_id === profile.user_id);
                    const progress = learningProgress.find((item) => item.user_id === profile.user_id);
                    const isSelf = profile.user_id === user.id;
                    const isBusy = busyUserId === profile.user_id;
                    return (
                      <li key={profile.user_id} className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex min-w-0 items-center gap-3">
                          <Link href={isSelf ? "/profile" : `/profile/${profile.user_id}`} aria-label={`View ${profile.display_name}'s profile`} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-sky-100 text-sm font-semibold text-sky-800 transition hover:ring-2 hover:ring-sky-400">
                            {profile.display_name.slice(0, 1).toUpperCase()}
                          </Link>
                          <div className="min-w-0">
                            <Link href={isSelf ? "/profile" : `/profile/${profile.user_id}`} className="truncate font-semibold text-slate-900 hover:text-sky-700 hover:underline">
                              {profile.display_name}{isSelf ? " (You)" : ""}
                            </Link>
                            <p className="mt-0.5 text-xs capitalize text-slate-500">
                              {profile.role}{profile.role === "student" && profile.year_level ? ` · ${profile.year_level}` : ""}
                            </p>
                            {progress?.learning_progress_visible && (
                              <p className="mt-1 text-xs text-slate-600">
                                {progress.completed_lesson_ids.length}/{circuitLessons.length} lessons complete
                                <span className="mx-1.5" aria-hidden="true">·</span>
                                {progress.total_answers
                                  ? `${Math.round((progress.correct_answers / progress.total_answers) * 100)}% quiz accuracy`
                                  : "No quiz results yet"}
                                {progress.weakest_topic && (
                                  <>
                                    <span className="mx-1.5" aria-hidden="true">·</span>
                                    Practicing {quizTopicLabels[progress.weakest_topic]}
                                  </>
                                )}
                              </p>
                            )}
                            {progress && !progress.learning_progress_visible && (
                              <p className="mt-1 text-xs text-slate-500">Learning progress not shared</p>
                            )}
                            {followStats && (
                              <p className="mt-1 text-xs text-slate-600">
                                {followStats.followers_count} {followStats.followers_count === 1 ? "Follower" : "Followers"}
                                <span className="mx-1.5" aria-hidden="true">·</span>
                                {followStats.following_count} Following
                              </p>
                            )}
                          </div>
                        </div>
                        {!isSelf && followStats && profile.can_follow && (
                          <button
                            type="button"
                            onClick={() => void handleFollow(profile.user_id, followStats.is_following)}
                            disabled={isBusy || busyUserId !== null}
                            aria-label={`${followStats.is_following ? "Unfollow" : "Follow"} ${profile.display_name}`}
                            className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition disabled:cursor-wait disabled:opacity-60 ${followStats.is_following ? "border border-slate-300 bg-white text-slate-700 hover:border-rose-200 hover:text-rose-700" : "bg-sky-600 text-white hover:bg-sky-700"}`}
                          >
                            {followStats.is_following ? <UserRoundCheck className="h-4 w-4" /> : <UserRoundPlus className="h-4 w-4" />}
                            {isBusy ? "Updating..." : followStats.is_following ? "Following" : "Follow"}
                          </button>
                        )}
                        {!isSelf && !profile.can_follow && (
                          <span className="shrink-0 text-xs text-slate-500">G-Suite profiles can’t be followed from this account</span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
              {profiles.length === 30 && <p className="mt-4 text-center text-xs text-slate-500">Showing the first 30 matches. Refine your search to find others.</p>}
            </>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}
