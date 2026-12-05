"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { useProgress } from "@/components/ProgressProvider";

export function LessonCompletionControl({ lessonId }: { lessonId: string }) {
  const { status, completedLessonIds, completeLesson } = useProgress();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isCompleted = completedLessonIds.includes(lessonId);

  const handleComplete = async () => {
    setSaving(true);
    setError(null);
    try {
      await completeLesson(lessonId);
    } catch (completionError) {
      setError(completionError instanceof Error ? completionError.message : "Unable to save lesson completion.");
    } finally {
      setSaving(false);
    }
  };

  if (status !== "signed-in") {
    return (
      <div className="border-t border-slate-200 pt-6">
        <p className="text-sm text-slate-600">
          {status === "unconfigured"
            ? "Connect Supabase before recording lesson progress."
            : "Sign in to save your lesson progress."}
        </p>
        {status === "signed-out" && (
          <Link href="/auth" className="mt-3 inline-flex rounded-full bg-sky-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-sky-700">
            Sign in
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className="border-t border-slate-200 pt-6">
      {isCompleted ? (
        <p className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4" />
          Lesson completed
        </p>
      ) : (
        <button
          type="button"
          onClick={() => void handleComplete()}
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:cursor-wait disabled:opacity-60"
        >
          <CheckCircle2 className="h-4 w-4" />
          {saving ? "Saving..." : "Mark lesson complete"}
        </button>
      )}
      {error && <p role="alert" className="mt-3 text-sm font-medium text-rose-700">{error}</p>}
    </div>
  );
}
