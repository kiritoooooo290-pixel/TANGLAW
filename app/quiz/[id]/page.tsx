"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, RotateCcw } from "lucide-react";
import { useMemo, useState } from "react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { useProgress } from "@/components/ProgressProvider";
import { quiz } from "@/lib/mockData";
import type { QuizAnswerResult } from "@/components/ProgressProvider";

export default function QuizDetailPage() {
  const { status, recordQuizAttempt } = useProgress();
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const questions = quiz.questions;
  const currentQuestion = questions[currentIndex];
  const answeredCount = questions.filter((question) => selectedAnswers[question.id] !== undefined).length;
  const totalQuestions = questions.length;

  const score = useMemo(() => questions.reduce((total, question) => (
    total + (selectedAnswers[question.id] === question.correctAnswer ? 1 : 0)
  ), 0), [questions, selectedAnswers]);

  const handleAnswer = (questionId: string, answer: string) => {
    if (completed || selectedAnswers[questionId] !== undefined) return;
    setSelectedAnswers((current) => {
      if (current[questionId] !== undefined) return current;
      return { ...current, [questionId]: answer };
    });
    setSubmitError(null);
  };

  const handleSubmit = async () => {
    if (answeredCount !== totalQuestions) {
      setSubmitError("Answer every question before submitting the quiz.");
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    try {
      if (status === "signed-in") {
        const results: QuizAnswerResult[] = questions.map((question) => ({
          questionId: question.id,
          topic: question.topic,
          lessonId: question.lessonId,
          isCorrect: selectedAnswers[question.id] === question.correctAnswer,
        }));
        await recordQuizAttempt(quiz.id, score, totalQuestions, results);
      }
      setCompleted(true);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Unable to save this quiz attempt.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const retryQuiz = () => {
    setSelectedAnswers({});
    setCurrentIndex(0);
    setCompleted(false);
    setSubmitError(null);
  };

  const currentSelection = selectedAnswers[currentQuestion.id];
  const isCorrect = currentSelection === currentQuestion.correctAnswer;
  const progress = Math.round((answeredCount / totalQuestions) * 100);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />

      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <Link href="/quiz" className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900">
          <ArrowLeft className="h-4 w-4" /> Back to Quiz Center
        </Link>

        <div className="mt-6 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.14em] text-sky-700">{quiz.subject}</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">{quiz.title}</h1>
            </div>
            <div className="rounded-full bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700">
              {completed ? `Final score: ${score}/${totalQuestions}` : `Current score: ${score}/${totalQuestions}`}
            </div>
          </div>

          <div className="mt-6">
            <div className="mb-2 flex items-center justify-between text-sm text-slate-600">
              <span>Question {currentIndex + 1} of {totalQuestions}</span>
              <span>{answeredCount} answered · {progress}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-200">
              <div className="h-full rounded-full bg-sky-500 transition-[width]" style={{ width: `${progress}%` }} />
            </div>
          </div>

          <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <h2 className="text-2xl font-semibold text-slate-900">{currentQuestion.prompt}</h2>

            <div className="mt-6 space-y-3">
              {currentQuestion.options.map((option) => {
                const isSelected = currentSelection === option;
                const isCorrectOption = option === currentQuestion.correctAnswer;
                const showState = currentSelection !== undefined || completed;

                return (
                  <button
                    key={option}
                    type="button"
                    disabled={completed || currentSelection !== undefined}
                    aria-pressed={isSelected}
                    onClick={() => handleAnswer(currentQuestion.id, option)}
                    className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition ${
                      isSelected && isCorrectOption ? "border-emerald-300 bg-emerald-50 text-emerald-900" :
                      isSelected && !isCorrectOption ? "border-red-300 bg-red-50 text-red-900" :
                      "border-slate-200 bg-white text-slate-700 hover:border-sky-300"
                    } ${showState && isCorrectOption ? "border-emerald-300 bg-emerald-50" : ""} disabled:cursor-default`}
                  >
                    <span>{option}</span>
                    {showState && isCorrectOption && <CheckCircle2 className="h-5 w-5 text-emerald-600" />}
                  </button>
                );
              })}
            </div>

            {currentSelection && (
              <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-sm font-medium text-slate-700">{isCorrect ? "Correct" : "Not quite"}</p>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  The correct answer is <span className="font-semibold text-slate-900">{currentQuestion.correctAnswer}</span>. {currentQuestion.explanation}
                </p>
                {!isCorrect && (
                  <div className="mt-4 flex flex-wrap gap-3">
                    <Link
                      href={`/learn/circuit-analysis/${currentQuestion.lessonId}#${currentQuestion.lessonSection}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Review {currentQuestion.lessonId === "ohms-law" ? "Ohm's Law" : "Current, Power, and Energy"}
                    </Link>
                    <Link
                      href={`/learn/circuit-analysis/${currentQuestion.lessonId}?askTutor=${encodeURIComponent(`I got this quiz question wrong: ${currentQuestion.prompt} Explain the related idea and guide me through a hint.`)}`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-sky-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-sky-700"
                    >
                      Ask the tutor about this
                    </Link>
                  </div>
                )}
              </div>
            )}

            {completed && (
              <div role="status" className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm leading-6 text-emerald-900">
                {status === "signed-in"
                  ? "Your quiz result has been saved to your account."
                  : status === "unconfigured"
                    ? "Your score is shown, but it was not saved because progress tracking is not configured."
                    : "Your score is shown, but it was not saved. Sign in before taking a quiz to record your progress."}
              </div>
            )}

            {submitError && <p role="alert" className="mt-4 text-sm font-medium text-rose-700">{submitError}</p>}

            <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setCurrentIndex((index) => Math.max(0, index - 1))}
                  disabled={currentIndex === 0 || completed}
                  className="rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Previous
                </button>
                {currentIndex < totalQuestions - 1 && (
                  <button
                    type="button"
                    onClick={() => setCurrentIndex((index) => Math.min(totalQuestions - 1, index + 1))}
                    disabled={completed}
                    className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Next <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>

              {completed ? (
                <button type="button" onClick={retryQuiz} className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
                  <RotateCcw className="h-4 w-4" /> Try again
                </button>
              ) : currentIndex === totalQuestions - 1 ? (
                <button
                  type="button"
                  onClick={() => void handleSubmit()}
                  disabled={isSubmitting || status === "loading" || answeredCount !== totalQuestions}
                  className="rounded-full bg-sky-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSubmitting ? "Saving result..." : "Submit quiz"}
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
