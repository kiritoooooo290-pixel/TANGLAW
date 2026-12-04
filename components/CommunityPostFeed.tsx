"use client";

import { useEffect, useMemo, useState } from "react";
import { useAppearance } from "@/components/AppearanceProvider";
import { PostCard } from "@/components/PostCard";
import { useProgress } from "@/components/ProgressProvider";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import type { Post, PostCategory } from "@/lib/types";

const tabs: ("All" | PostCategory)[] = ["All", "Questions", "Tutorials", "Reviewers", "Discussions"];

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

export function CommunityPostFeed() {
  const { user } = useProgress();
  const { theme } = useAppearance();
  const isLight = theme === "light";
  const [posts, setPosts] = useState<Post[]>([]);
  const [selectedTab, setSelectedTab] = useState<(typeof tabs)[number]>("All");
  const configured = isSupabaseConfigured();
  const [loadError, setLoadError] = useState<string | null>(
    configured ? null : "Community posts are unavailable until Supabase is configured.",
  );
  const [isLoading, setIsLoading] = useState(configured);

  useEffect(() => {
    if (!configured) return;

    let active = true;
    const loadPosts = async () => {
      const { data, error } = await getSupabaseClient()
        .from("community_posts")
        .select("id, user_id, title, category, author, content, created_at, status")
        .eq("status", "approved")
        .order("created_at", { ascending: false });

      if (!active) return;
      if (error) {
        setLoadError(`Unable to load community posts: ${error.message}`);
        setIsLoading(false);
        return;
      }

      const { data: engagement, error: engagementError } = await getSupabaseClient()
        .rpc("get_community_post_engagement", { post_ids: data.map((row) => row.id) });

      if (!active) return;
      if (engagementError) {
        setLoadError(`Unable to load post votes and saves: ${engagementError.message}`);
        setIsLoading(false);
        return;
      }
      const engagementByPost = new Map((engagement ?? []).map((item) => [item.post_id, item]));
      const savedPosts: Post[] = data.map((row) => {
        const postEngagement = engagementByPost.get(row.id);
        return {
          id: row.id,
          userId: row.user_id,
          title: row.title,
          category: row.category,
          status: row.status,
          author: row.author,
          date: formatDate(row.created_at),
          votes: postEngagement?.vote_count ?? 0,
          comments: postEngagement?.comment_count ?? 0,
          isSaved: postEngagement?.is_saved ?? false,
          userVote: postEngagement?.user_vote ?? 0,
          content: row.content,
        };
      });
      setPosts(savedPosts);
      setLoadError(null);
      setIsLoading(false);
    };

    void loadPosts();
    return () => {
      active = false;
    };
  }, [configured, user?.id]);

  const visiblePosts = useMemo(
    () => selectedTab === "All" ? posts : posts.filter((post) => post.category === selectedTab),
    [posts, selectedTab],
  );

  return (
    <>
      <div role="group" aria-label="Filter community posts" className="mt-5 flex flex-wrap items-center gap-2">
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            aria-pressed={selectedTab === tab}
            onClick={() => setSelectedTab(tab)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${selectedTab === tab
              ? "bg-gradient-to-r from-sky-500 to-cyan-400 text-white shadow-[0_8px_24px_rgba(14,165,233,0.28)]"
              : isLight
                ? "border border-slate-200 bg-white text-slate-700 hover:border-sky-200 hover:bg-sky-50 hover:text-sky-700"
                : "border border-white/10 bg-[#181c1f] text-slate-300 hover:border-sky-500/40 hover:bg-[#1e252b] hover:text-white"}`}
          >
            {tab}
          </button>
        ))}
      </div>

      {loadError && <p role="alert" className={`mt-4 rounded-xl border p-4 text-sm ${isLight ? "border-rose-200 bg-rose-50 text-rose-700" : "border-rose-400/20 bg-rose-950/30 text-rose-200"}`}>{loadError}</p>}

      <div className={`mt-5 overflow-hidden rounded-2xl border ${isLight ? "border-slate-200 bg-white" : "border-[#303840] bg-[#141719]"}`}>
        {isLoading ? (
          <p className={`p-6 text-sm ${isLight ? "text-slate-500" : "text-slate-400"}`}>Loading community posts...</p>
        ) : visiblePosts.length > 0 ? visiblePosts.map((post) => (
          <PostCard key={post.id} post={post} appearance="feed" />
        )) : (
          <div className={`p-6 text-sm ${isLight ? "text-slate-700" : "text-slate-300"}`}>
            <p className={`text-base font-medium ${isLight ? "text-slate-900" : "text-white"}`}>
              {selectedTab === "All" ? "No posts yet — start the conversation." : `No ${selectedTab.toLowerCase()} posts yet.`}
            </p>
            <p className={`mt-2 max-w-xl ${isLight ? "text-slate-600" : "text-slate-400"}`}>
              {selectedTab === "All"
                ? "Ask a question with the exact circuit setup, explain where you are stuck, and share the work you have already done."
                : `Be the first to share a ${selectedTab.toLowerCase()} post with a clear problem, the relevant context, and the outcome you are aiming for.`}
            </p>
          </div>
        )}
      </div>
    </>
  );
}
