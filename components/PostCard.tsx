"use client";

import Link from "next/link";
import { useState } from "react";
import { useAppearance } from "@/components/AppearanceProvider";
import { CommunityPostInteractions, CommunityPostVoteControl } from "@/components/CommunityPostInteractions";
import { useProgress } from "@/components/ProgressProvider";
import type { Post } from "@/lib/types";

export function PostCard({ post, appearance = "default" }: { post: Post; appearance?: "default" | "profile" | "feed" }) {
  const { user } = useProgress();
  const { theme } = useAppearance();
  const isLight = theme === "light";
  const [isDeleted, setIsDeleted] = useState(false);
  const isProfile = appearance === "profile";
  const isFeed = appearance === "feed";

  if (isDeleted) return null;

  return (
    <article className={isFeed
      ? `border-b px-4 py-5 transition-colors duration-200 sm:px-5 ${isLight ? "border-slate-200 bg-slate-50 hover:bg-slate-100" : "border-[#303840] bg-[#141719] hover:bg-[#171d20]"}`
      : `profile-post rounded-2xl p-4 sm:p-5 ${isProfile ? "border border-white/10 bg-white/[0.04] shadow-none" : "border border-slate-200 bg-white shadow-sm"}`}>
      {isFeed ? (
        <div>
          <div className={`flex flex-wrap items-center gap-2 text-[11px] ${isLight ? "text-slate-500" : "text-slate-400"}`}>
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-blue-700 text-[10px] font-extrabold text-white">dE</span>
            <span className={`font-semibold ${isLight ? "text-slate-700" : "text-slate-200"}`}>dEEvelop</span>
            <span className={isLight ? "text-slate-400" : "text-slate-600"}>•</span>
            <span className={`rounded-full border px-2 py-1 font-medium ${isLight ? "border-sky-200 bg-sky-100 text-sky-700" : "border-sky-400/30 bg-sky-500/10 text-sky-200"}`}>{post.category}</span>
            <span className={isLight ? "text-slate-400" : "text-slate-600"}>•</span>
            <span>{post.date}</span>
            <span className={isLight ? "text-slate-400" : "text-slate-600"}>•</span>
            <span>by {post.author}</span>
          </div>
          <Link href={`/community/${post.id}`} className="group block">
            <h3 className={`mt-3 text-lg font-semibold leading-snug transition sm:text-xl ${isLight ? "text-slate-900 group-hover:text-sky-700" : "text-slate-100 group-hover:text-sky-300"}`}>{post.title}</h3>
          </Link>
          <p className={`mt-2 whitespace-pre-wrap text-sm leading-6 ${isLight ? "text-slate-700" : "text-slate-300"}`}>{post.content}</p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <CommunityPostVoteControl key={`${post.id}:${user?.id}:${post.userVote ?? 0}`} post={post} appearance="feed" />
            <CommunityPostInteractions key={`${post.id}:${user?.id}:${post.isSaved ?? false}`} post={post} appearance="feed" onDeleted={() => setIsDeleted(true)} />
          </div>
        </div>
      ) : (
        <div className="flex gap-4">
          <CommunityPostVoteControl key={`${post.id}:${user?.id}:${post.userVote ?? 0}`} post={post} />

          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="rounded-full bg-sky-50 px-2 py-1 font-medium text-sky-700">{post.category}</span>
              {post.status && post.status !== "approved" && (
                <span className={`rounded-full px-2 py-1 font-medium ${
                  post.status === "rejected"
                    ? "bg-rose-50 text-rose-700"
                    : "bg-amber-50 text-amber-700"
                }`}>
                  {post.status === "needs_review" ? "Needs review" : post.status[0].toUpperCase() + post.status.slice(1)}
                </span>
              )}
              <span>by {post.author}</span>
              <span>•</span>
              <span>{post.date}</span>
            </div>

            <Link href={`/community/${post.id}`} className="group block">
              <h3 className="mt-3 text-xl font-semibold text-slate-900 transition group-hover:text-sky-700">{post.title}</h3>
            </Link>
            <p className="mt-2 text-justify text-sm leading-6 text-slate-600 sm:text-left">{post.content}</p>

            <CommunityPostInteractions key={`${post.id}:${user?.id}:${post.isSaved ?? false}`} post={post} onDeleted={() => setIsDeleted(true)} />
          </div>
        </div>
      )}
    </article>
  );
}
