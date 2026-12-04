"use client";

import { useEffect, useState } from "react";
import { PostCard } from "@/components/PostCard";
import { getSupabaseClient } from "@/lib/supabase";
import type { Post } from "@/lib/types";

function formatDate(date: string) {
  return new Date(date).toLocaleDateString();
}

export function MyCommunityPosts({
  userId,
  profile = false,
  ownerName = "your",
}: {
  userId: string;
  profile?: boolean;
  ownerName?: string;
}) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadPosts = async () => {
      const { data, error: postsError } = await getSupabaseClient()
        .from("community_posts")
        .select("id, user_id, title, category, author, content, created_at, status")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (!active) return;
      if (postsError) {
        setError(`Unable to load ${ownerName === "your" ? "your" : `${ownerName}'s`} community posts: ${postsError.message}`);
        setIsLoading(false);
        return;
      }

      if (data.length === 0) {
        setPosts([]);
        setError(null);
        setIsLoading(false);
        return;
      }

      const { data: engagement, error: engagementError } = await getSupabaseClient()
        .rpc("get_community_post_engagement", { post_ids: data.map((post) => post.id) });

      if (!active) return;
      if (engagementError) {
        setError(`Unable to load post interactions: ${engagementError.message}`);
        setIsLoading(false);
        return;
      }

      const engagementByPost = new Map((engagement ?? []).map((item) => [item.post_id, item]));
      setPosts(data.map((row) => {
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
      }));
      setError(null);
      setIsLoading(false);
    };

    void loadPosts().catch((loadError: unknown) => {
      if (!active) return;
      setError(loadError instanceof Error ? loadError.message : "Unable to load community posts.");
      setIsLoading(false);
    });

    return () => {
      active = false;
    };
  }, [ownerName, userId]);

  const postsHeading = ownerName === "your" ? "Your community posts" : `${ownerName}'s community posts`;
  const postsDescription = ownerName === "your"
    ? "Posts you have shared with the community."
    : `Approved posts ${ownerName} has shared with the community.`;

  return (
    <section className={`${profile ? "profile-glass rounded-[1.75rem] p-5 sm:p-7" : "mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"}`} aria-labelledby="my-posts-heading">
      <div className="mb-4">
        <h2 id="my-posts-heading" className={`text-xl font-semibold ${profile ? "text-white" : "text-slate-900"}`}>{postsHeading}</h2>
        <p className={`mt-1 text-sm ${profile ? "text-slate-400" : "text-slate-600"}`}>{postsDescription}</p>
      </div>
      {error && <p role="alert" className={`mb-4 text-sm ${profile ? "text-rose-200" : "text-rose-700"}`}>{error}</p>}
      {isLoading ? (
        <p role="status" className={`rounded-2xl p-5 text-sm ${profile ? "border border-white/10 bg-white/[0.04] text-slate-300" : "border border-slate-200 bg-white text-slate-600"}`}>Loading your posts...</p>
      ) : posts.length ? (
        <div className="space-y-4">{posts.map((post) => <PostCard key={post.id} post={post} appearance={profile ? "profile" : "default"} />)}</div>
      ) : !error ? (
        <p className={`rounded-2xl p-5 text-sm ${profile ? "border border-white/10 bg-white/[0.04] text-slate-300" : "border border-slate-200 bg-white text-slate-600"}`}>
          {ownerName === "your" ? "You have not created any community posts yet." : `${ownerName} has no approved community posts yet.`}
        </p>
      ) : null}
    </section>
  );
}
