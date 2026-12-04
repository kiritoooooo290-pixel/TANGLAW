"use client";

import { useEffect, useState } from "react";
import { PostCard } from "@/components/PostCard";
import { getSupabaseClient } from "@/lib/supabase";
import type { Post } from "@/lib/types";

function formatDate(date: string) {
  const elapsed = Date.now() - new Date(date).getTime();
  const minutes = Math.floor(elapsed / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return days < 7 ? `${days}d ago` : new Date(date).toLocaleDateString();
}

export function SavedCommunityPosts({ userId, profile = false }: { userId: string; profile?: boolean }) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [realtimeError, setRealtimeError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let latestRequest = 0;
    let hasSubscribed = false;
    const supabase = getSupabaseClient();
    const loadSavedPosts = async () => {
      const request = ++latestRequest;

      const { data: saves, error: savesError } = await supabase
        .from("community_post_saves")
        .select("post_id, created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (!active || request !== latestRequest) return;
      if (savesError) {
        setLoadError(`Unable to load your saved posts: ${savesError.message}`);
        setIsLoading(false);
        return;
      }

      if (saves.length === 0) {
        setPosts([]);
        setLoadError(null);
        setIsLoading(false);
        return;
      }

      const postIds = saves.map((save) => save.post_id);
      const [{ data: postRows, error: postsError }, { data: engagement, error: engagementError }] = await Promise.all([
        supabase
          .from("community_posts")
          .select("id, user_id, title, category, author, content, created_at, status")
          .in("id", postIds)
          .eq("status", "approved"),
        supabase.rpc("get_community_post_engagement", { post_ids: postIds }),
      ]);

      if (!active || request !== latestRequest) return;
      if (postsError) {
        setLoadError(`Unable to load saved community posts: ${postsError.message}`);
        setIsLoading(false);
        return;
      }
      if (engagementError) {
        setLoadError(`Unable to load saved post interactions: ${engagementError.message}`);
        setIsLoading(false);
        return;
      }

      const postsById = new Map(postRows.map((post) => [post.id, post]));
      const engagementByPost = new Map((engagement ?? []).map((item) => [item.post_id, item]));
      setPosts(saves.flatMap((save) => {
        const post = postsById.get(save.post_id);
        if (!post) return [];
        const postEngagement = engagementByPost.get(post.id);
        return [{
          id: post.id,
          userId: post.user_id,
          title: post.title,
          category: post.category,
          status: post.status,
          author: post.author,
          date: formatDate(post.created_at),
          votes: postEngagement?.vote_count ?? 0,
          comments: postEngagement?.comment_count ?? 0,
          isSaved: true,
          userVote: postEngagement?.user_vote ?? 0,
          content: post.content,
        }];
      }));
      setLoadError(null);
      setIsLoading(false);
    };

    void loadSavedPosts();
    const channel = supabase
      .channel(`saved-posts:${userId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "community_post_saves",
          filter: `user_id=eq.${userId}`,
        },
        () => void loadSavedPosts(),
      )
      .subscribe((status) => {
        if (!active) return;
        if (status === "SUBSCRIBED") {
          setRealtimeError(null);
          if (hasSubscribed) void loadSavedPosts();
          hasSubscribed = true;
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          setRealtimeError("Live saved-post updates are unavailable. Your saves are still stored in your account.");
        }
      });

    return () => {
      active = false;
      void supabase.removeChannel(channel);
    };
  }, [userId]);

  return (
    <section className={`${profile ? "profile-glass rounded-[1.75rem] p-5 sm:p-7" : "mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"}`} aria-labelledby="saved-posts-heading">
      <div className="mb-4">
        <h2 id="saved-posts-heading" className={`text-xl font-semibold ${profile ? "text-white" : "text-slate-900"}`}>Saved community posts</h2>
        <p className={`mt-1 text-sm ${profile ? "text-slate-400" : "text-slate-600"}`}>These posts are saved to your account and sync as you save or remove them.</p>
      </div>

      {loadError && <p role="alert" className={`mb-4 text-sm ${profile ? "text-rose-200" : "text-rose-700"}`}>{loadError}</p>}
      {realtimeError && <p role="status" className="mb-4 text-sm text-amber-800">{realtimeError}</p>}
      {isLoading ? (
        <p role="status" className={`rounded-2xl p-5 text-sm ${profile ? "border border-white/10 bg-white/[0.04] text-slate-300" : "border border-slate-200 bg-white text-slate-600"}`}>Loading your saved posts...</p>
      ) : posts.length ? (
        <div className="space-y-4">
          {posts.map((post) => <PostCard key={post.id} post={post} appearance={profile ? "profile" : "default"} />)}
        </div>
      ) : !loadError ? (
        <p className={`rounded-2xl p-5 text-sm ${profile ? "border border-white/10 bg-white/[0.04] text-slate-300" : "border border-slate-200 bg-white text-slate-600"}`}>
          You have not saved any community posts yet.
        </p>
      ) : null}
    </section>
  );
}
