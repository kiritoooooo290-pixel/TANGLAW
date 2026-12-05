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

type ProgressStatus = "loading" | "unconfigured" | "signed-out" | "signed-in";

type ProgressContextValue = {
  status: ProgressStatus;
  user: User | null;
  error: string | null;
  clearError: () => void;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithGoogle: (nextPath?: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<User | null>;
};

const ProgressContext = createContext<ProgressContextValue | null>(null);

function messageFromError(error: Error | AuthError) {
  return error.message || "Something went wrong. Please try again.";
}

export function ProgressProvider({ children }: Readonly<{ children: React.ReactNode }>) {
  const configured = isSupabaseConfigured();
  const [status, setStatus] = useState<ProgressStatus>(configured ? "loading" : "unconfigured");
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);
  const supabase = useMemo(() => configured ? getSupabaseClient() : null, [configured]);
  const currentUserId = useRef<string | null>(null);
  const rejectedUserId = useRef<string | null>(null);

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
        setStatus("signed-out");
        setError(null);
        return;
      }

      const provider = activeUser.app_metadata.provider;
      const isAllowedGoogleUser = provider === "google" && isInstitutionEmail(activeUser.email);
      const isAllowedPasswordUser = provider === "email" && isEmailPasswordAllowed(activeUser.email);
      setUser(null);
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
              : "G-Suite access is limited to students in EE.";
            rejectedUserId.current = activeUser.id;
            setUser(null);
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
          setStatus("signed-in");
          setError(null);
        })().catch(async (eligibilityError: unknown) => {
          if (!active || currentUserId.current !== activeUser.id) return;
          console.error("Unable to verify EE workspace access:", eligibilityError);
          const reason = "Unable to verify access to EE Batch 23. Please try again later.";
          rejectedUserId.current = activeUser.id;
          setUser(null);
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
  }, [supabase]);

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

  const signInWithGoogle = useCallback(async (nextPath = "/") => {
    if (!supabase) throw new Error("Supabase is not configured. Follow the setup steps in README.md.");
    setError(null);
    const safeNext = nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/";
    const callbackUrl = new URL("/auth/callback", window.location.origin);
    callbackUrl.searchParams.set("next", safeNext);
    const { error: authError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: callbackUrl.toString(),
        queryParams: { hd: INSTITUTION_EMAIL_DOMAIN, prompt: "select_account" },
      },
    });
    if (authError) {
      const errorMessage = authError.message.toLowerCase().includes("provider is not enabled")
        ? "Google sign-in is disabled in this Supabase project. A project admin must enable Google and configure its OAuth client credentials under Authentication > Sign In / Providers."
        : messageFromError(authError);
      setError(errorMessage);
      throw new Error(errorMessage);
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

  const value: ProgressContextValue = {
    status,
    user,
    error,
    clearError: () => setError(null),
    signIn,
    signInWithGoogle,
    signOut,
    refreshUser,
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
