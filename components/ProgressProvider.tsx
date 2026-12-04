"use client";

import type { AuthError, User } from "@supabase/supabase-js";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import {
  INSTITUTION_EMAIL_ERROR,
  INSTITUTION_EMAIL_DOMAIN,
  isEmailPasswordAllowed,
  isInstitutionEmail,
} from "@/lib/auth-domain";
import type { QuizTopic } from "@/lib/types";

function isQuizTopic(topic: string): topic is QuizTopic {
  return topic === "current-and-charge"
    || topic === "ohms-law"
    || topic === "power-and-energy"
    || topic === "efficiency";
}

export type QuizAttempt = {
  quizId: string;
  score: number;
  total: number;
  submittedAt: string;
};

export type QuizAnswerResult = {
  questionId: string;
  topic: QuizTopic;
  lessonId: string;
  isCorrect: boolean;
};

export type QuizQuestionAttempt = QuizAnswerResult & {
  attemptId: number;
  quizId: string;
  createdAt: string;
};

type ProgressStatus = "loading" | "unconfigured" | "signed-out" | "signed-in";

type ProgressContextValue = {
  status: ProgressStatus;
  user: User | null;
  completedLessonIds: string[];
  quizAttempts: QuizAttempt[];
  quizQuestionAttempts: QuizQuestionAttempt[];
  error: string | null;
  progressLoadError: string | null;
  clearError: () => void;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<User | null>;
  completeLesson: (lessonId: string) => Promise<void>;
  recordQuizAttempt: (quizId: string, score: number, total: number, results: QuizAnswerResult[]) => Promise<void>;
};

const ProgressContext = createContext<ProgressContextValue | null>(null);

function messageFromError(error: Error | AuthError) {
  return error.message || "Something went wrong. Please try again.";
}

export function ProgressProvider({ children }: Readonly<{ children: React.ReactNode }>) {
  const configured = isSupabaseConfigured();
  const [status, setStatus] = useState<ProgressStatus>(configured ? "loading" : "unconfigured");
  const [user, setUser] = useState<User | null>(null);
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>([]);
  const [quizAttempts, setQuizAttempts] = useState<QuizAttempt[]>([]);
  const [quizQuestionAttempts, setQuizQuestionAttempts] = useState<QuizQuestionAttempt[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [progressLoadError, setProgressLoadError] = useState<string | null>(null);
  const supabase = useMemo(() => configured ? getSupabaseClient() : null, [configured]);
  const currentUserId = useRef<string | null>(null);
  const rejectedUserId = useRef<string | null>(null);

  const loadProgress = useCallback(async (userId: string) => {
    if (!supabase) return;

    const [lessonsResult, attemptsResult, questionAttemptsResult] = await Promise.all([
      supabase.from("lesson_completions").select("lesson_id").eq("user_id", userId),
      supabase.from("quiz_attempts").select("quiz_id, score, total, submitted_at").eq("user_id", userId).order("submitted_at", { ascending: false }),
      supabase.from("quiz_question_attempts").select("attempt_id, quiz_id, question_id, topic, lesson_id, is_correct, created_at").eq("user_id", userId).order("created_at", { ascending: false }),
    ]);

    if (lessonsResult.error) throw lessonsResult.error;
    if (attemptsResult.error) throw attemptsResult.error;
    if (questionAttemptsResult.error) throw questionAttemptsResult.error;
    if (questionAttemptsResult.data.some((row) => !isQuizTopic(row.topic))) {
      throw new Error("Saved quiz topic data is invalid.");
    }
    if (currentUserId.current !== userId) return;

    setCompletedLessonIds(lessonsResult.data.map((row) => row.lesson_id));
    setQuizAttempts(attemptsResult.data.map((row) => ({
      quizId: row.quiz_id,
      score: row.score,
      total: row.total,
      submittedAt: row.submitted_at,
    })));
    setQuizQuestionAttempts(questionAttemptsResult.data.map((row) => ({
      attemptId: row.attempt_id,
      quizId: row.quiz_id,
      questionId: row.question_id,
      topic: row.topic,
      lessonId: row.lesson_id,
      isCorrect: row.is_correct,
      createdAt: row.created_at,
    })));
    setError(null);
    setProgressLoadError(null);
    setStatus("signed-in");
  }, [supabase]);

  useEffect(() => {
    if (!supabase) return;

    let active = true;
    let loadTimeout: number | null = null;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const activeUser = session?.user ?? null;
      currentUserId.current = activeUser?.id ?? null;

      if (!activeUser) {
        rejectedUserId.current = null;
        setUser(null);
        if (loadTimeout !== null) window.clearTimeout(loadTimeout);
        setCompletedLessonIds([]);
        setQuizAttempts([]);
        setQuizQuestionAttempts([]);
        setStatus("signed-out");
        setError(null);
        setProgressLoadError(null);
        return;
      }

      const provider = activeUser.app_metadata.provider;
      const isAllowedGoogleUser = provider === "google" && isInstitutionEmail(activeUser.email);
      const isAllowedPasswordUser = provider === "email" && isEmailPasswordAllowed(activeUser.email);
      setUser(null);
      setCompletedLessonIds([]);
      setQuizAttempts([]);
      setQuizQuestionAttempts([]);
      setStatus("loading");
      if (loadTimeout !== null) window.clearTimeout(loadTimeout);
      if (!isAllowedGoogleUser && !isAllowedPasswordUser) {
        if (rejectedUserId.current === activeUser.id) return;
        rejectedUserId.current = activeUser.id;
        loadTimeout = window.setTimeout(() => {
          void (async () => {
            try {
              const { error: signOutError } = await supabase.auth.signOut({ scope: "local" });
              if (signOutError) throw signOutError;
              if (active) setError(INSTITUTION_EMAIL_ERROR);
            } catch (signOutError) {
              if (!active) return;
              const detail = signOutError instanceof Error ? signOutError.message : "Unable to sign out.";
              setStatus("signed-out");
              setError(`${INSTITUTION_EMAIL_ERROR} ${detail}`);
            } finally {
              rejectedUserId.current = null;
            }
          })();
        }, 0);
        return;
      }

      rejectedUserId.current = null;
      loadTimeout = window.setTimeout(() => {
        void (async () => {
          const { data: isEligible, error: eligibilityError } = await supabase.rpc("is_eligible_app_user");
          if (!active || currentUserId.current !== activeUser.id) return;

          if (eligibilityError || isEligible !== true) {
            const reason = eligibilityError
              ? "Unable to verify access to EE Batch 23. Please try again later."
              : "G-Suite access is limited to students in EE Batch 23.";
            rejectedUserId.current = activeUser.id;
            setUser(null);
            setCompletedLessonIds([]);
            setQuizAttempts([]);
            setQuizQuestionAttempts([]);
            try {
              const { error: signOutError } = await supabase.auth.signOut({ scope: "local" });
              if (signOutError) throw signOutError;
              if (active) setError(reason);
            } catch (signOutError) {
              if (!active) return;
              const detail = signOutError instanceof Error ? signOutError.message : "Unable to sign out.";
              setStatus("signed-out");
              setError(`${reason} ${detail}`);
            } finally {
              rejectedUserId.current = null;
            }
            return;
          }

          setUser(activeUser);
          await loadProgress(activeUser.id).catch((loadError: Error) => {
            if (!active || currentUserId.current !== activeUser.id) return;
            const message = messageFromError(loadError);
            setError(message);
            setProgressLoadError(message);
            setStatus("signed-in");
          });
        })().catch(async (eligibilityError: unknown) => {
          if (!active || currentUserId.current !== activeUser.id) return;
          console.error("Unable to verify EE workspace access:", eligibilityError);
          const reason = "Unable to verify access to EE Batch 23. Please try again later.";
          rejectedUserId.current = activeUser.id;
          setUser(null);
          setCompletedLessonIds([]);
          setQuizAttempts([]);
          try {
            const { error: signOutError } = await supabase.auth.signOut({ scope: "local" });
            if (signOutError) throw signOutError;
            if (active) setError(reason);
          } catch (signOutError) {
            if (!active) return;
            const detail = signOutError instanceof Error ? signOutError.message : "Unable to sign out.";
            setStatus("signed-out");
            setError(`${reason} ${detail}`);
          } finally {
            rejectedUserId.current = null;
          }
        });
      }, 0);
    });

    return () => {
      active = false;
      if (loadTimeout !== null) window.clearTimeout(loadTimeout);
      currentUserId.current = null;
      subscription.unsubscribe();
    };
  }, [loadProgress, supabase]);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) throw new Error("Supabase is not configured. Follow the setup steps in README.md.");
    setError(null);
    if (!isEmailPasswordAllowed(email)) {
      setError(INSTITUTION_EMAIL_ERROR);
      throw new Error(INSTITUTION_EMAIL_ERROR);
    }
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
    if (authError) {
      setError(messageFromError(authError));
      throw authError;
    }
  }, [supabase]);

  const signInWithGoogle = useCallback(async () => {
    if (!supabase) throw new Error("Supabase is not configured. Follow the setup steps in README.md.");
    setError(null);
    const { error: authError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth`,
        queryParams: { hd: INSTITUTION_EMAIL_DOMAIN, prompt: "select_account" },
      },
    });
    if (authError) {
      setError(messageFromError(authError));
      throw authError;
    }
  }, [supabase]);

  const signOut = useCallback(async () => {
    if (!supabase) throw new Error("Supabase is not configured.");
    const { error: authError } = await supabase.auth.signOut();
    if (authError) {
      setError(messageFromError(authError));
      throw authError;
    }
  }, [supabase]);

  const refreshUser = useCallback(async () => {
    if (!supabase) throw new Error("Supabase is not configured.");
    const { data, error: userError } = await supabase.auth.getUser();
    if (userError) {
      setError(messageFromError(userError));
      throw userError;
    }
    currentUserId.current = data.user?.id ?? null;
    setUser(data.user);
    return data.user;
  }, [supabase]);

  const completeLesson = useCallback(async (lessonId: string) => {
    if (!supabase || !user) throw new Error("Sign in to save lesson progress.");

    const { error: saveError } = await supabase
      .from("lesson_completions")
      .upsert({ user_id: user.id, lesson_id: lessonId }, { onConflict: "user_id,lesson_id" });
    if (saveError) {
      setError(messageFromError(saveError));
      throw saveError;
    }

    setCompletedLessonIds((current) => current.includes(lessonId) ? current : [...current, lessonId]);
    setError(null);
  }, [supabase, user]);

  const recordQuizAttempt = useCallback(async (
    quizId: string,
    score: number,
    total: number,
    results: QuizAnswerResult[],
  ) => {
    if (!supabase || !user) throw new Error("Sign in to save quiz progress.");

    const { data: attemptId, error: saveError } = await supabase.rpc("record_quiz_attempt_with_results", {
      p_quiz_id: quizId,
      p_score: score,
      p_total: total,
      p_results: results.map((result) => ({
        question_id: result.questionId,
        topic: result.topic,
        lesson_id: result.lessonId,
        is_correct: result.isCorrect,
      })),
    });
    if (saveError) {
      setError(messageFromError(saveError));
      throw saveError;
    }

    setQuizAttempts((current) => [{
      quizId,
      score,
      total,
      submittedAt: new Date().toISOString(),
    }, ...current]);
    setQuizQuestionAttempts((current) => [
      ...results.map((result) => ({
        ...result,
        attemptId,
        quizId,
        createdAt: new Date().toISOString(),
      })),
      ...current,
    ]);
    setError(null);
  }, [supabase, user]);

  const value: ProgressContextValue = {
    status,
    user,
    completedLessonIds,
    quizAttempts,
    quizQuestionAttempts,
    error,
    progressLoadError,
    clearError: () => setError(null),
    signIn,
    signInWithGoogle,
    signOut,
    refreshUser,
    completeLesson,
    recordQuizAttempt,
  };

  return (
    <ProgressContext.Provider value={value}>
      {error && (
        <div role="alert" className="fixed left-1/2 top-3 z-[100] flex w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 items-center justify-between gap-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900 shadow-lg">
          <span>{error}</span>
          <button type="button" onClick={() => setError(null)} className="shrink-0 font-semibold underline underline-offset-2">
            Dismiss
          </button>
        </div>
      )}
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress() {
  const context = useContext(ProgressContext);
  if (!context) throw new Error("useProgress must be used within ProgressProvider.");
  return context;
}
