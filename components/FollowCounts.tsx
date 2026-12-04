"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { UserRoundCheck, UserRoundPlus, X } from "lucide-react";
import Link from "next/link";
import { getSupabaseClient } from "@/lib/supabase";

type FollowCountsProps = {
  userId: string;
};

type FollowListType = "followers" | "following";

type FollowProfile = {
  user_id: string;
  display_name: string;
  role: string;
  year_level: string;
  is_following: boolean;
  can_follow: boolean;
};

const FOLLOW_LIST_PAGE_SIZE = 30;

export function FollowCounts({ userId }: FollowCountsProps) {
  const [counts, setCounts] = useState<{ followers: number; following: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [listType, setListType] = useState<FollowListType | null>(null);
  const [profiles, setProfiles] = useState<FollowProfile[]>([]);
  const [listError, setListError] = useState<string | null>(null);
  const [isLoadingList, setIsLoadingList] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [busyUserId, setBusyUserId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadCounts = async () => {
      const { data, error: statsError } = await getSupabaseClient()
        .rpc("get_user_follow_stats", { target_user_ids: [userId] });

      if (!active) return;
      if (statsError) {
        setError(`Unable to load follow counts: ${statsError.message}`);
        return;
      }

      const stats = data.find((item) => item.user_id === userId);
      if (!stats) {
        setError("Follow counts are not available for this profile.");
        return;
      }

      setCounts({ followers: stats.followers_count, following: stats.following_count });
    };

    void loadCounts().catch((loadError: unknown) => {
      if (active) {
        setError(loadError instanceof Error ? loadError.message : "Unable to load follow counts.");
      }
    });

    return () => {
      active = false;
    };
  }, [userId]);

  const loadList = async (type: FollowListType, offset: number, append: boolean) => {
    if (append) setIsLoadingMore(true);
    else setIsLoadingList(true);
    setListError(null);
    try {
      const { data, error: listLoadError } = await getSupabaseClient().rpc("get_follow_list", {
        target_user_id: userId,
        list_type: type,
        page_limit: FOLLOW_LIST_PAGE_SIZE,
        page_offset: offset,
      });
      if (listLoadError) throw listLoadError;
      setProfiles((current) => append ? [...current, ...data] : data);
      setHasMore(data.length === FOLLOW_LIST_PAGE_SIZE);
    } catch (listLoadError: unknown) {
      setListError(listLoadError instanceof Error ? listLoadError.message : "Unable to load this list.");
    } finally {
      setIsLoadingList(false);
      setIsLoadingMore(false);
    }
  };

  const openList = (type: FollowListType) => {
    setListType(type);
    setProfiles([]);
    void loadList(type, 0, false);
  };

  const toggleFollow = async (profile: FollowProfile) => {
    setBusyUserId(profile.user_id);
    setListError(null);
    try {
      const { error: followError } = await getSupabaseClient().rpc(
        profile.is_following ? "unfollow_user" : "follow_user",
        { target_user_id: profile.user_id },
      );
      if (followError) throw followError;

      const updatedProfile = { ...profile, is_following: !profile.is_following };
      setProfiles((current) => current.map((item) => item.user_id === profile.user_id ? updatedProfile : item));
      const { data, error: statsError } = await getSupabaseClient()
        .rpc("get_user_follow_stats", { target_user_ids: [userId] });
      if (statsError) throw statsError;
      const stats = data.find((item) => item.user_id === userId);
      if (stats) setCounts({ followers: stats.followers_count, following: stats.following_count });
    } catch (followError: unknown) {
      setListError(followError instanceof Error ? followError.message : "Unable to update follow status.");
    } finally {
      setBusyUserId(null);
    }
  };

  if (error) return <span role="status" className="text-xs text-rose-300">{error}</span>;
  if (!counts) return <span role="status" className="text-xs text-slate-400">Loading follows...</span>;

  return (
    <>
      <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-300">
        <button type="button" onClick={() => openList("followers")} className="rounded-sm underline-offset-4 hover:text-white hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300">
          {counts.followers} {counts.followers === 1 ? "Follower" : "Followers"}
        </button>
        <span aria-hidden="true">·</span>
        <button type="button" onClick={() => openList("following")} className="rounded-sm underline-offset-4 hover:text-white hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300">
          {counts.following} Following
        </button>
      </span>

      {listType && typeof document !== "undefined" && createPortal(
        <div className="follow-list-backdrop fixed inset-0 z-[100] flex items-center justify-center p-4" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setListType(null);
        }}>
          <section role="dialog" aria-modal="true" aria-labelledby="follow-list-title" className="follow-list-dialog flex max-h-[min(80vh,42rem)] w-full max-w-lg flex-col rounded-3xl p-5 shadow-2xl sm:p-6">
            <header className="flex items-start justify-between gap-4">
              <div>
                <h2 id="follow-list-title" className="follow-list-title text-xl font-semibold">
                  {listType === "followers" ? "Followers" : "Following"}
                </h2>
                <p className="follow-list-subtitle mt-1 text-sm">
                  {listType === "followers" ? counts.followers : counts.following} {listType === "followers" ? "people follow this account" : "people followed"}
                </p>
              </div>
              <button type="button" onClick={() => setListType(null)} aria-label="Close follow list" className="follow-list-close rounded-full p-2 transition">
                <X className="h-5 w-5" />
              </button>
            </header>

            {listError && <p role="alert" className="mt-4 rounded-xl border border-rose-300/20 bg-rose-400/10 p-3 text-sm text-rose-200">{listError}</p>}
            <div className="mt-4 min-h-0 flex-1 overflow-y-auto">
              {isLoadingList ? (
                <p role="status" className="follow-list-empty py-8 text-center text-sm">Loading profiles...</p>
              ) : profiles.length === 0 && !listError ? (
                <p className="follow-list-empty py-8 text-center text-sm">No {listType} yet.</p>
              ) : (
                <ul className="space-y-2">
                  {profiles.map((profile) => (
                    <li key={profile.user_id} className="follow-list-row flex items-center justify-between gap-3 rounded-2xl p-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="follow-list-avatar flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold">
                          <Link href={`/profile/${profile.user_id}`} aria-label={`View ${profile.display_name}'s profile`} className="flex h-full w-full items-center justify-center rounded-full">
                            {profile.display_name.slice(0, 1).toUpperCase()}
                          </Link>
                        </span>
                        <div className="min-w-0">
                          <Link href={`/profile/${profile.user_id}`} className="follow-list-name truncate text-sm font-semibold hover:underline">
                            {profile.display_name}
                          </Link>
                          <p className="follow-list-meta text-xs capitalize">
                            {profile.role}{profile.role === "student" && profile.year_level ? ` · ${profile.year_level}` : ""}
                          </p>
                        </div>
                      </div>
                      {profile.can_follow && (
                        <button
                          type="button"
                          onClick={() => void toggleFollow(profile)}
                          disabled={busyUserId !== null}
                          aria-label={`${profile.is_following ? "Unfollow" : "Follow"} ${profile.display_name}`}
                          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold transition disabled:opacity-60 ${profile.is_following ? "follow-list-following border" : "bg-sky-500 text-white hover:bg-sky-400"}`}
                        >
                          {profile.is_following ? <UserRoundCheck className="h-3.5 w-3.5" /> : <UserRoundPlus className="h-3.5 w-3.5" />}
                          {busyUserId === profile.user_id ? "Updating" : profile.is_following ? "Following" : "Follow"}
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
              {hasMore && !isLoadingList && (
                <button
                  type="button"
                  onClick={() => void loadList(listType, profiles.length, true)}
                  disabled={isLoadingMore}
                  className="follow-list-more mt-3 w-full rounded-xl border px-4 py-2.5 text-sm font-medium transition disabled:opacity-60"
                >
                  {isLoadingMore ? "Loading..." : "Load more"}
                </button>
              )}
            </div>
          </section>
        </div>,
        document.body,
      )}
    </>
  );
}
