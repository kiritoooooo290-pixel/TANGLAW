"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowBigDown, ArrowBigUp, Bookmark, MessageSquareText, ShieldAlert, Trash2 } from "lucide-react";
import { useProgress } from "@/components/ProgressProvider";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import type { Post } from "@/lib/types";

type Comment = {
  id: string;
  author: string;
  content: string;
  created_at: string;
};

const buttonStyle = "inline-flex items-center gap-1.5 transition disabled:cursor-not-allowed disabled:opacity-50";

export function CommunityPostVoteControl({ post, appearance = "default" }: { post: Post; appearance?: "default" | "feed" }) {
  const { user } = useProgress();
  const [votes, setVotes] = useState(post.votes);
  const [userVote, setUserVote] = useState<-1 | 0 | 1>(post.userVote ?? 0);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isFeed = appearance === "feed";

  const vote = async (value: -1 | 1) => {
    if (!user) {
      setError("Sign in to vote on posts.");
      return;
    }
    if (isSaving) return;
    setError(null);
    setIsSaving(true);
    try {
      const supabase = getSupabaseClient();
      if (userVote === value) {
        const { error: deleteError } = await supabase
          .from("community_post_votes")
          .delete()
          .eq("post_id", post.id)
          .eq("user_id", user.id);
        if (deleteError) throw deleteError;
      } else {
        const { error: voteError } = await supabase
          .from("community_post_votes")
          .upsert({ post_id: post.id, user_id: user.id, vote: value }, { onConflict: "post_id,user_id" });
        if (voteError) throw voteError;
      }
      const { data, error: refreshError } = await supabase
        .rpc("get_community_post_engagement", { post_ids: [post.id] });
      if (refreshError) throw refreshError;
      if (data[0]) {
        setVotes(data[0].vote_count);
        setUserVote(data[0].user_vote as -1 | 0 | 1);
      }
    } catch (voteError) {
      setError(voteError instanceof Error ? voteError.message : "Unable to save your vote.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className={isFeed
      ? "inline-flex items-center gap-1 rounded-full bg-[#272d30] px-2 py-1 text-slate-300"
      : "flex min-w-10 flex-col items-center gap-2 rounded-xl bg-slate-50 px-2 py-2 text-slate-500"}>
      <button type="button" aria-label="Upvote" aria-pressed={userVote === 1} disabled={isSaving} onClick={() => void vote(1)} className={`${isFeed ? "hover:text-orange-400" : "hover:text-sky-700"} ${userVote === 1 ? "text-orange-400" : ""}`}>
        <ArrowBigUp className="h-5 w-5" />
      </button>
      <span aria-live="polite" className={isFeed ? "min-w-6 text-center text-xs font-semibold text-slate-100" : "text-sm font-semibold text-slate-800"}>{votes}</span>
      <button type="button" aria-label="Downvote" aria-pressed={userVote === -1} disabled={isSaving} onClick={() => void vote(-1)} className={`${isFeed ? "hover:text-sky-400" : "hover:text-slate-800"} ${userVote === -1 ? "text-sky-400" : ""}`}>
        <ArrowBigDown className="h-5 w-5" />
      </button>
      {error && <span role="alert" className="max-w-24 text-center text-[10px] text-rose-700">{error}</span>}
    </div>
  );
}

export function CommunityPostInteractions({
  post,
  showComments = false,
  appearance = "default",
  onDeleted,
}: {
  post: Post;
  showComments?: boolean;
  appearance?: "default" | "feed";
  onDeleted?: () => void;
}) {
  const { user } = useProgress();
  const [isSaved, setIsSaved] = useState(post.isSaved ?? false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentText, setCommentText] = useState("");
  const [commentCount, setCommentCount] = useState(post.comments);
  const [isLoadingComments, setIsLoadingComments] = useState(showComments);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const isFeed = appearance === "feed";
  const isOwner = user?.id === post.userId;
  const actionStyle = isFeed
    ? `${buttonStyle} rounded-full bg-[#272d30] px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-[#343b3e] hover:text-white`
    : `${buttonStyle} text-slate-500 hover:text-sky-700`;

  useEffect(() => {
    if (!showComments || !isSupabaseConfigured()) return;

    let active = true;
    const loadComments = async () => {
      const { data, error: loadError } = await getSupabaseClient()
        .rpc("get_community_post_comments", { target_post_id: post.id });

      if (!active) return;
      if (loadError) {
        setError(`Unable to load comments: ${loadError.message}`);
        setIsLoadingComments(false);
        return;
      }
      setComments(data);
      setCommentCount(data.length);
      setIsLoadingComments(false);
    };

    void loadComments();
    return () => {
      active = false;
    };
  }, [post.id, showComments]);

  const ensureSignedIn = () => {
    if (user) return true;
    setError("Sign in to vote, save, comment, or report a post.");
    return false;
  };

  const handleSave = async () => {
    if (!ensureSignedIn() || busyAction) return;
    const currentUser = user;
    if (!currentUser) return;
    const wasSaved = isSaved;
    const shouldSave = !wasSaved;
    setError(null);
    setNotice(null);
    setIsSaved(shouldSave);
    setBusyAction("save");
    try {
      const supabase = getSupabaseClient();
      if (wasSaved) {
        const { error: deleteError } = await supabase
          .from("community_post_saves")
          .delete()
          .eq("post_id", post.id)
          .eq("user_id", currentUser.id);
        if (deleteError) throw deleteError;
      } else {
        const { error: saveError } = await supabase
          .from("community_post_saves")
          .upsert(
            { post_id: post.id, user_id: currentUser.id },
            { onConflict: "post_id,user_id", ignoreDuplicates: true },
          );
        if (saveError) throw saveError;
      }
    } catch (actionError) {
      setIsSaved(wasSaved);
      setError(actionError instanceof Error ? actionError.message : "Unable to update your saved posts.");
    } finally {
      setBusyAction(null);
    }
  };

  const handleDelete = async () => {
    if (!user || !isOwner || busyAction) return;
    if (!window.confirm("Delete this post? This cannot be undone.")) return;

    setError(null);
    setNotice(null);
    setBusyAction("delete");
    try {
      const { data, error: deleteError } = await getSupabaseClient()
        .from("community_posts")
        .delete()
        .eq("id", post.id)
        .eq("user_id", user.id)
        .select("id")
        .maybeSingle();
      if (deleteError) throw deleteError;
      if (!data) throw new Error("Post was not found or you no longer have permission to delete it.");
      onDeleted?.();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Unable to delete your post.");
    } finally {
      setBusyAction(null);
    }
  };

  const handleComment = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!ensureSignedIn() || busyAction) return;
    const cleanedComment = commentText.trim();
    if (cleanedComment.length < 1 || cleanedComment.length > 2000) {
      setError("Enter a comment between 1 and 2,000 characters.");
      return;
    }
    setError(null);
    setNotice(null);
    setBusyAction("comment");
    try {
      const { error: commentError } = await getSupabaseClient()
        .rpc("create_community_post_comment", {
          target_post_id: post.id,
          comment_content: cleanedComment,
        });
      if (commentError) throw commentError;
      setCommentText("");
      const { data, error: reloadError } = await getSupabaseClient()
        .rpc("get_community_post_comments", { target_post_id: post.id });
      if (reloadError) throw reloadError;
      setComments(data);
      setCommentCount(data.length);
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : "Unable to add your comment.");
    } finally {
      setBusyAction(null);
    }
  };

  const handleReport = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!ensureSignedIn() || busyAction) return;
    const formData = new FormData(event.currentTarget);
    setError(null);
    setNotice(null);
    setBusyAction("report");
    try {
      const { error: reportError } = await getSupabaseClient()
        .rpc("report_community_post", {
          target_post_id: post.id,
          report_reason: String(formData.get("reason")),
          report_details: String(formData.get("details") ?? ""),
        });
      if (reportError) throw reportError;
      setIsReportOpen(false);
      setNotice("Thanks. Your report was sent to the moderators.");
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : "Unable to submit your report.");
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <>
      <div className={`${isFeed ? "mt-0" : "mt-4"} flex flex-wrap items-center ${isFeed ? "gap-2" : "gap-5 text-sm text-slate-500"}`}>
        {showComments && <CommunityPostVoteControl post={post} appearance={appearance} />}
        {showComments ? (
          <button
            type="button"
            aria-controls={`comments-${post.id}`}
            onClick={() => {
              const section = document.getElementById(`comments-${post.id}`);
              section?.scrollIntoView({ behavior: "smooth", block: "start" });
              section?.focus({ preventScroll: true });
            }}
            className={actionStyle}
          >
            <MessageSquareText className="h-4 w-4" /> {commentCount} comments
          </button>
        ) : (
          <Link href={`/community/${post.id}#comments-${post.id}`} className={actionStyle}>
            <MessageSquareText className="h-4 w-4" /> {commentCount} comments
          </Link>
        )}
        <button type="button" onClick={handleSave} disabled={busyAction !== null} aria-pressed={isSaved} className={`${actionStyle} ${isSaved ? (isFeed ? "text-sky-300" : "text-sky-700") : ""}`}>
          <Bookmark className="h-4 w-4" /> {isSaved ? "Saved" : "Save"}
        </button>
        <button type="button" onClick={() => {
          if (!ensureSignedIn()) return;
          setError(null);
          setIsReportOpen(true);
        }} disabled={busyAction !== null} className={actionStyle}>
          <ShieldAlert className="h-4 w-4" /> Report
        </button>
        {isOwner && (
          <button type="button" onClick={() => void handleDelete()} disabled={busyAction !== null} className={`${actionStyle} ${isFeed ? "text-rose-300 hover:text-rose-200" : "text-rose-600 hover:text-rose-700"}`}>
            <Trash2 className="h-4 w-4" /> {busyAction === "delete" ? "Deleting..." : "Delete"}
          </button>
        )}
      </div>

      {showComments && (
        <section
          id={`comments-${post.id}`}
          tabIndex={-1}
          aria-labelledby={`comments-heading-${post.id}`}
          className={`mt-8 scroll-mt-24 rounded-2xl border p-5 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${isFeed ? "border-white/10 bg-[#181c1f]" : "border-slate-200 bg-white"}`}
        >
          <h2 id={`comments-heading-${post.id}`} className={`text-sm font-medium uppercase tracking-[0.12em] ${isFeed ? "text-slate-400" : "text-slate-500"}`}>Comments</h2>
          {isLoadingComments ? <p className={`mt-4 text-sm ${isFeed ? "text-slate-400" : "text-slate-600"}`}>Loading comments...</p> : comments.length === 0 ? (
            <p className={`mt-4 text-sm ${isFeed ? "text-slate-400" : "text-slate-600"}`}>No comments yet.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {comments.map((comment) => (
                <div key={comment.id} className={`rounded-xl p-3 text-sm ${isFeed ? "bg-white/[0.04] text-slate-300" : "bg-slate-50 text-slate-700"}`}>
                  <p className={`font-medium ${isFeed ? "text-slate-100" : "text-slate-800"}`}>{comment.author}</p>
                  <p className="mt-1 whitespace-pre-wrap text-justify sm:text-left">{comment.content}</p>
                  <time className="mt-2 block text-xs text-slate-500" dateTime={comment.created_at}>{new Date(comment.created_at).toLocaleString()}</time>
                </div>
              ))}
            </div>
          )}
          <form onSubmit={handleComment} className="mt-5 space-y-3">
            <label htmlFor={`comment-${post.id}`} className={`block text-sm font-medium ${isFeed ? "text-slate-200" : "text-slate-700"}`}>Add a comment</label>
            <textarea id={`comment-${post.id}`} required maxLength={2000} rows={3} value={commentText} onChange={(event) => setCommentText(event.target.value)} className={`w-full rounded-xl border px-3 py-2.5 text-sm outline-none focus:border-sky-400 ${isFeed ? "border-white/10 bg-[#111416] text-slate-100" : "border-slate-200 bg-slate-50 text-slate-800"}`} />
            {!user && <p className={`text-xs ${isFeed ? "text-slate-400" : "text-slate-600"}`}>Please <Link href="/auth" className={`font-medium underline ${isFeed ? "text-sky-300" : "text-sky-700"}`}>sign in</Link> to comment.</p>}
            <div className="flex justify-end">
              <button type="submit" disabled={busyAction !== null || !user} className={`rounded-full px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50 ${isFeed ? "bg-sky-600 hover:bg-sky-500" : "bg-slate-900 hover:bg-slate-700"}`}>
                {busyAction === "comment" ? "Commenting..." : "Comment"}
              </button>
            </div>
          </form>
        </section>
      )}

      {error && <p role="alert" className={`mt-3 text-sm ${isFeed ? "text-rose-300" : "text-rose-700"}`}>{error}</p>}
      {notice && <p role="status" className={`mt-3 text-sm ${isFeed ? "text-emerald-300" : "text-emerald-700"}`}>{notice}</p>}

      {isReportOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget && busyAction !== "report") setIsReportOpen(false);
        }}>
          <form onSubmit={handleReport} role="dialog" aria-modal="true" aria-labelledby={`report-title-${post.id}`} className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-xl">
            <div>
              <h2 id={`report-title-${post.id}`} className="text-lg font-semibold text-slate-900">Report this post</h2>
              <p className="mt-1 text-sm text-slate-600">Reports are private and reviewed by moderators.</p>
            </div>
            <label className="block space-y-2 text-sm font-medium text-slate-700">
              Reason
              <select name="reason" required className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
                <option value="spam">Spam</option>
                <option value="harassment">Harassment or abuse</option>
                <option value="inappropriate">Inappropriate content</option>
                <option value="other">Other</option>
              </select>
            </label>
            <label className="block space-y-2 text-sm font-medium text-slate-700">
              Details <span className="font-normal text-slate-500">(optional)</span>
              <textarea name="details" maxLength={1000} rows={3} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5" />
            </label>
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setIsReportOpen(false)} disabled={busyAction === "report"} className="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700">Cancel</button>
              <button type="submit" disabled={busyAction === "report"} className="rounded-full bg-rose-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
                {busyAction === "report" ? "Sending..." : "Send report"}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
