"use client";

import Link from "next/link";
import { type FormEvent, useState } from "react";
import { useProgress } from "@/components/ProgressProvider";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import type { PostCategory } from "@/lib/types";

const categories: PostCategory[] = ["Questions", "Tutorials", "Reviewers", "Discussions"];

export function CreateCommunityPostForm() {
  const { status, user } = useProgress();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<PostCategory>("Questions");
  const [content, setContent] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ status: "approved" | "needs_review" | "rejected" | "pending"; reason?: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [postCreated, setPostCreated] = useState(false);
  const [createdPostId, setCreatedPostId] = useState<string | null>(null);

  const submitForModeration = async (postId: string) => {
    setNotice(null);
    setError(null);
    const supabase = getSupabaseClient();
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    if (sessionError) throw sessionError;
    if (!session?.access_token) throw new Error("Your session expired. Sign in again to submit this post for moderation.");

    let response: Response;
    try {
      response = await fetch("/api/community/moderate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ postId }),
      });
    } catch {
      throw new Error("Could not reach automatic moderation.");
    }

    let result: unknown;
    try {
      result = await response.json();
    } catch {
      throw new Error("Automatic moderation returned an unreadable response.");
    }
    if (!response.ok) {
      const message = typeof result === "object" && result !== null && "error" in result && typeof result.error === "string"
        ? result.error
        : "Automatic moderation could not complete.";
      throw new Error(message);
    }
    if (
      typeof result !== "object"
      || result === null
      || !("status" in result)
      || (result.status !== "approved" && result.status !== "needs_review" && result.status !== "rejected")
    ) {
      throw new Error("Automatic moderation returned an invalid result.");
    }

    setNotice({
      status: result.status,
      reason: result.status === "rejected" && "reason" in result && typeof result.reason === "string"
        ? result.reason
        : undefined,
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setNotice(null);

    if (!isSupabaseConfigured()) {
      setError("Post storage is not configured yet. Set up Supabase using the README instructions.");
      return;
    }
    if (!user) {
      setError("Sign in before creating a community post.");
      return;
    }
    const cleanedTitle = title.trim();
    const cleanedContent = content.trim();
    if (cleanedTitle.length < 3 || cleanedTitle.length > 160) {
      setError("Enter a post title between 3 and 160 characters.");
      return;
    }
    if (cleanedContent.length < 10 || cleanedContent.length > 10000) {
      setError("Enter post content between 10 and 10,000 characters.");
      return;
    }

    setIsSubmitting(true);
    let createdInDatabase = false;
    try {
      const supabase = getSupabaseClient();
      const metadataName = user.user_metadata.display_name;
      const author = typeof metadataName === "string" && metadataName.trim()
        ? metadataName.trim()
        : user.email ?? "Student";
      const { data: post, error: insertError } = await supabase
        .from("community_posts")
        .insert({
          user_id: user.id,
          title: cleanedTitle,
          category,
          author,
          content: cleanedContent,
        })
        .select("id")
        .single();
      if (insertError) throw insertError;
      createdInDatabase = true;
      setPostCreated(true);
      setCreatedPostId(post.id);
      await submitForModeration(post.id);
    } catch (submitError) {
      const message = submitError instanceof Error ? submitError.message : "Unable to save your post.";
      if (createdInDatabase) {
        setNotice({ status: "pending", reason: message });
      } else {
        setError(message);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <label htmlFor="post-title" className="block text-sm font-medium text-slate-200">Title</label>
        <input id="post-title" required maxLength={160} value={title} onChange={(event) => setTitle(event.target.value)} className="w-full rounded-xl border border-white/10 bg-[#111416] px-3 py-2.5 text-slate-100 outline-none focus:border-sky-400" />
      </div>

      <div className="space-y-2">
        <label htmlFor="post-category" className="block text-sm font-medium text-slate-200">Category</label>
        <select id="post-category" value={category} onChange={(event) => setCategory(event.target.value as PostCategory)} className="w-full rounded-xl border border-white/10 bg-[#111416] px-3 py-2.5 text-slate-100 outline-none focus:border-sky-400">
          {categories.map((option) => <option key={option}>{option}</option>)}
        </select>
      </div>

      <div className="space-y-2">
        <label htmlFor="post-content" className="block text-sm font-medium text-slate-200">Content</label>
        <textarea id="post-content" required maxLength={10000} rows={7} value={content} onChange={(event) => setContent(event.target.value)} className="w-full rounded-xl border border-white/10 bg-[#111416] px-3 py-2.5 text-slate-100 outline-none focus:border-sky-400" />
      </div>

      {!isSupabaseConfigured() && (
        <p className="text-sm text-amber-200">Supabase needs to be configured before posts can be saved.</p>
      )}
      {status === "signed-out" && (
        <p className="text-sm text-slate-400">You need to <Link href="/auth" className="font-medium text-sky-300 underline">sign in</Link> to publish a post.</p>
      )}
      {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}
      {notice && (
        <div
          role={notice.status === "rejected" ? "alert" : "status"}
          className={`rounded-xl border p-4 text-sm ${
            notice.status === "approved"
              ? "border-emerald-400/20 bg-emerald-950/30 text-emerald-200"
              : notice.status === "rejected"
                ? "border-rose-400/20 bg-rose-950/30 text-rose-200"
                : "border-amber-400/20 bg-amber-950/30 text-amber-200"
          }`}
        >
          <p>
            {notice.status === "approved"
              ? "Your post was approved and published."
              : notice.status === "needs_review"
                ? "Your post is awaiting moderator review."
                : notice.status === "rejected"
                  ? "Your post was not approved."
                  : "Your post was saved but remains pending because automatic moderation could not complete."}
          </p>
          {notice.status === "rejected" && notice.reason && <p className="mt-2">{notice.reason}</p>}
          {notice.status === "pending" && notice.reason && <p className="mt-2">{notice.reason}</p>}
          {notice.status === "approved" && <Link href="/community" className="mt-2 inline-block font-medium underline">View the community</Link>}
        </div>
      )}

      <div className="flex justify-end">
        {notice?.status === "pending" && createdPostId && (
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => {
              setIsSubmitting(true);
              void submitForModeration(createdPostId)
                .catch((retryError: unknown) => {
                  setNotice({
                    status: "pending",
                    reason: retryError instanceof Error ? retryError.message : "Automatic moderation could not complete.",
                  });
                })
                .finally(() => setIsSubmitting(false));
            }}
            className="mr-3 inline-flex items-center justify-center rounded-full border border-amber-300/50 px-5 py-2.5 text-sm font-medium text-amber-100 hover:bg-amber-300/10 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Retrying..." : "Retry moderation"}
          </button>
        )}
        <button type="submit" disabled={isSubmitting || status === "loading" || postCreated} className="inline-flex items-center justify-center gap-2 rounded-full border border-sky-200/80 bg-gradient-to-r from-sky-500 to-cyan-400 px-5 py-2.5 text-sm font-medium text-white shadow-[0_10px_25px_rgba(14,165,233,0.35)] transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60">
          {isSubmitting ? "Submitting..." : postCreated ? "Post submitted" : "Post"} <span aria-hidden="true">→</span>
        </button>
      </div>
    </form>
  );
}
