"use client";

import type { Subject } from "@/lib/types";
import { circuitLessons } from "@/lib/mockData";
import { useProgress } from "@/components/ProgressProvider";
import { ProgressBar } from "@/components/ProgressBar";

export function SubjectProgressMeter({ subject }: { subject: Subject }) {
  const { status, completedLessonIds, progressLoadError } = useProgress();
  const lessonIds = subject.id === "circuit-analysis"
    ? circuitLessons.map((lesson) => lesson.id)
    : [];
  const completedCount = lessonIds.filter((id) => completedLessonIds.includes(id)).length;
  const progress = lessonIds.length ? Math.round((completedCount / lessonIds.length) * 100) : 0;
  const hasProgress = status === "signed-in" && !progressLoadError;
  const progressLabel = lessonIds.length === 0
    ? "Content coming soon"
    : hasProgress
      ? `${completedCount} of ${lessonIds.length} lessons`
      : progressLoadError
        ? "Progress unavailable"
        : status === "loading"
          ? `${lessonIds.length} lessons · Loading`
          : status === "unconfigured"
            ? `${lessonIds.length} lessons · Setup needed`
            : `${lessonIds.length} lessons · Sign in`;

  return (
    <div className="mt-auto pt-7">
      <div className="mb-2 flex items-center justify-between gap-3 text-xs text-slate-500">
        <span>{progressLabel}</span>
        {lessonIds.length > 0 && <span>{hasProgress ? `${progress}%` : "—"}</span>}
      </div>
      {lessonIds.length > 0 && <ProgressBar value={hasProgress ? progress : 0} />}
    </div>
  );
}
