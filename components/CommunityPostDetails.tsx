"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { CommunityPostInteractions } from "@/components/CommunityPostInteractions";
import { useProgress } from "@/components/ProgressProvider";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import type { Post } from "@/lib/types";

function formatDate(date: string) {
  const elapsed = Date.now() - new Date(date).getTime();
  const minutes = Math.floor(elapsed / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export function CommunityPostDetails({ postId }: { postId: string }) {
  const router = useRouter();
  const { user } = useProgress();
  const [post, setPost] = useState<Post | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(
    /^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(postId) && isSupabaseConfigured(),
  );

  useEffect(() => {
    if (!isSupabaseConfigured() || !/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(postId)) return;

    let active = true;
    const loadPost = async () => {
      const { data, error } = await getSupabaseClient()
        .from("community_posts")
        .select("id, user_id, title, category, author, content, created_at, status")
        .eq("id", postId)
        .maybeSingle();

      if (!active) return;
      if (error) {
        setLoadError(`Unable to load this post: ${error.message}`);
        setIsLoading(false);
        return;
      }
      if (!data) {
        setPost(null);
        setIsLoading(false);
        return;
      }
      const { data: engagement, error: engagementError } = await getSupabaseClient()
        .rpc("get_community_post_engagement", { post_ids: [data.id] });
      if (!active) return;
      if (engagementError) {
        setLoadError(`Unable to load post interactions: ${engagementError.message}`);
        setIsLoading(false);
        return;
      }
      const postEngagement = engagement?.[0];
      setPost({
        id: data.id,
        userId: data.user_id,
        title: data.title,
        category: data.category,
        status: data.status,
        author: data.author,
        date: formatDate(data.created_at),
        votes: postEngagement?.vote_count ?? 0,
        comments: postEngagement?.comment_count ?? 0,
        isSaved: postEngagement?.is_saved ?? false,
        userVote: (postEngagement?.user_vote ?? 0) as -1 | 0 | 1,
        content: data.content,
      });
      setIsLoading(false);
    };

    void loadPost();
    return () => {
      active = false;
    };
  }, [postId, user?.id]);

  useEffect(() => {
    if (!post || window.location.hash !== `#comments-${post.id}`) return;
    const frame = window.requestAnimationFrame(() => {
      const section = document.getElementById(`comments-${post.id}`);
      section?.scrollIntoView({ behavior: "smooth", block: "start" });
      section?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [post]);

  if (!post) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <Link href="/community" className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Back to community
        </Link>
        <p role={loadError ? "alert" : undefined} className="mt-6 rounded-2xl border border-white/10 bg-[#181c1f] p-6 text-sm text-slate-400">
          {loadError ?? (isLoading ? "Loading post..." : "This post could not be found.")}
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Link href="/community" className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-white">
        <ArrowLeft className="h-4 w-4" /> Back to community
      </Link>

      <article className="mt-6 rounded-2xl border border-white/10 bg-[#181c1f] p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
          <span className="rounded-full bg-sky-400/10 px-2 py-1 font-medium text-sky-200">{post.category}</span>
          <span>by {post.author}</span><span>•</span><span>{post.date}</span>
        </div>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white">{post.title}</h1>
        {post.status && post.status !== "approved" && (
          <p role="status" className={`mt-4 rounded-xl border p-3 text-sm ${
            post.status === "rejected"
              ? "border-rose-400/20 bg-rose-950/30 text-rose-200"
              : "border-amber-400/20 bg-amber-950/30 text-amber-200"
          }`}>
            {post.status === "pending"
              ? "This post is awaiting automatic moderation and is only visible to you."
              : post.status === "needs_review"
                ? "This post is awaiting moderator review and is only visible to you."
                : "This post was not approved and is only visible to you."}
          </p>
        )}
        <div className="mt-6 whitespace-pre-wrap rounded-2xl border border-white/10 bg-[#111416] p-5 text-justify text-sm leading-7 text-slate-300 sm:text-left">{post.content}</div>
        <CommunityPostInteractions
          key={`${post.id}:${user?.id}:${post.isSaved ?? false}`}
          post={post}
          showComments
          appearance="feed"
          onDeleted={() => router.push("/community")}
        />
      </article>
    </main>
  );
}
