"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, ListChecks } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { useProgress } from "@/components/ProgressProvider";
import { quiz } from "@/lib/mockData";

export default function QuizPage() {
  const { status, quizAttempts, progressLoadError } = useProgress();
  const attempts = quizAttempts.filter((attempt) => attempt.quizId === quiz.id);
  const answeredTotal = attempts.reduce((total, attempt) => total + attempt.total, 0);
  const correctTotal = attempts.reduce((total, attempt) => total + attempt.score, 0);
  const accuracy = answeredTotal ? Math.round((correctTotal / answeredTotal) * 100) : null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-center gap-3 text-sky-700">
            <ListChecks className="h-6 w-6" />
            <p className="text-sm font-medium uppercase tracking-[0.14em]">Assess your understanding</p>
          </div>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">Quiz Center</h1>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <span className="rounded-full bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-700">{quiz.subject}</span>
              <span className="text-xs text-slate-500">{quiz.questions.length} questions</span>
            </div>

            <h2 className="mt-4 text-xl font-semibold text-slate-900">{quiz.title}</h2>
            <p className="mt-2 text-sm text-slate-600 text-justify">
  It explores the relationship between voltage, resistance, and current, helping students understand how electricity flows and powers everyday electrical devices.
</p>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600">
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                {progressLoadError
                  ? "Progress unavailable"
                  : status === "signed-in"
                    ? `${attempts.length} ${attempts.length === 1 ? "attempt" : "attempts"}${accuracy === null ? "" : ` · ${accuracy}% accuracy`}`
                    : status === "loading"
                      ? "Loading progress"
                      : status === "unconfigured"
                        ? "Progress tracking needs setup"
                        : "Sign in to track attempts"}
              </span>
              <Link href={`/quiz/${quiz.id}`} className="inline-flex items-center gap-2 font-medium text-sky-700 hover:text-sky-800">
                Start <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
