"use client";

import Link from "next/link";
import { ArrowRight, BookOpenCheck } from "lucide-react";
import { circuitLessons, getWeakestQuizTopic, quizTopicLabels } from "@/lib/mockData";
import { useProgress } from "@/components/ProgressProvider";

export function LearningProgressWidget() {
  const { status, completedLessonIds, quizQuestionAttempts, progressLoadError } = useProgress();
  const completedCount = circuitLessons.filter((lesson) => completedLessonIds.includes(lesson.id)).length;
  const nextLesson = circuitLessons.find((lesson) => !completedLessonIds.includes(lesson.id));
  const weakestTopic = getWeakestQuizTopic(quizQuestionAttempts);
  const recommendedLesson = weakestTopic
    ? circuitLessons.find((lesson) => lesson.id === weakestTopic.lessonId)
    : nextLesson;
  const progress = Math.round((completedCount / circuitLessons.length) * 100);
  const hasProgress = status === "signed-in" && !progressLoadError;
  const trackingMessage = progressLoadError
    ? "Progress unavailable"
    : status === "loading"
      ? "Loading progress"
      : status === "unconfigured"
        ? "Tracking not configured"
        : "Sign in to track";

  return (
    <div className="glass-panel rounded-[2rem] p-6 shadow-[0_18px_50px_rgba(15,23,42,0.08)]">
      <div className="glass-soft rounded-2xl p-4">
        <div className="flex items-center justify-between gap-3 text-sm font-medium text-slate-600">
          <span>Your learning progress</span>
          <span className="rounded-full bg-emerald-100 px-2 py-1 text-emerald-700">
            {hasProgress ? `${progress}%` : "—"}
          </span>
        </div>

        <div className="mt-5 rounded-xl border border-white/50 bg-white/25 p-4 shadow-sm backdrop-blur-md">
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="font-medium text-slate-800">Electrical Circuits 1</span>
            <span className="text-slate-500">
              {hasProgress ? `${completedCount} / ${circuitLessons.length} lessons` : trackingMessage}
            </span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
            <div className="h-full rounded-full bg-sky-500 transition-[width]" style={{ width: `${hasProgress ? progress : 0}%` }} />
          </div>
          {recommendedLesson && (
            <Link href={status === "signed-out" ? "/auth" : `/learn/circuit-analysis/${recommendedLesson.id}`} className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-sky-700 hover:text-sky-900">
              <BookOpenCheck className="h-4 w-4" />
              {hasProgress && weakestTopic
                ? `Focus next: ${quizTopicLabels[weakestTopic.topic]}`
                : hasProgress
                  ? `Continue: ${recommendedLesson.title}`
                  : status === "signed-out"
                    ? "Sign in to track progress"
                    : `Open: ${recommendedLesson.title}`}
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
          {!recommendedLesson && hasProgress && (
            <p className="mt-4 text-sm font-medium text-emerald-700">All available lessons completed.</p>
          )}
          {progressLoadError && <p className="mt-3 text-xs leading-5 text-rose-700">Progress could not be loaded. Refresh the page to try again.</p>}
          {status === "unconfigured" && (
            <p className="mt-3 text-xs leading-5 text-amber-800">
              Set up Supabase as described in the README to save your progress.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
