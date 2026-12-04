"use client";

import Link from "next/link";
import { Clock3, Gauge, Play } from "lucide-react";
import type { Lesson } from "@/lib/types";
import { ProgressBar } from "@/components/ProgressBar";
import { useProgress } from "@/components/ProgressProvider";

export function LessonCard({ lesson, subjectSlug }: { lesson: Lesson; subjectSlug: string }) {
  const { status, completedLessonIds, progressLoadError } = useProgress();
  const isCompleted = completedLessonIds.includes(lesson.id);
  const progress = isCompleted ? 100 : 0;

  return (
    <Link href={`/learn/${subjectSlug}/${lesson.id}`} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-sky-200 hover:shadow-md">
      <div className="flex items-center justify-between gap-3">
        <p className="text-lg font-semibold text-slate-900">{lesson.title}</p>
        <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-slate-600">{lesson.difficulty}</span>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-slate-500">
        <div className="flex items-center gap-1.5"><Gauge className="h-4 w-4" /> {lesson.difficulty}</div>
        <div className="flex items-center gap-1.5"><Clock3 className="h-4 w-4" /> {lesson.duration}</div>
      </div>

      <div className="mt-5">
        <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
          <span>{status === "signed-in" ? progressLoadError ? "Progress unavailable" : isCompleted ? "Completed" : "Not completed" : status === "unconfigured" ? "Tracking not configured" : status === "loading" ? "Loading progress" : "Sign in to track"}</span>
          <span>{status === "signed-in" && !progressLoadError ? `${progress}%` : "—"}</span>
        </div>
        <ProgressBar value={status === "signed-in" && !progressLoadError ? progress : 0} color="bg-emerald-500" />
      </div>

      <div className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-sky-700">
        <Play className="h-4 w-4" /> Open lesson
      </div>
    </Link>
  );
}
