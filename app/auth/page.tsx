"use client";

import Image from "next/image";
import { ArrowRight, Eye, EyeOff, LockKeyhole, ShieldCheck } from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useProgress } from "@/components/ProgressProvider";
import { getSupabaseClient } from "@/lib/supabase";
import { getSafeRedirectPath, INSTITUTION_EMAIL_DOMAIN, isEmailPasswordAllowed } from "@/lib/auth-domain";

type AuthMode = "signin" | "signup";

const PENDING_GOOGLE_AUTH_KEY = "tanglaw-pending-google-auth";
// Keep in-flight Google sign-ins working across the brand change.
const LEGACY_PENDING_GOOGLE_AUTH_KEY = "deevelop-pending-google-auth";

type PendingGoogleAuth = {
  mode: AuthMode;
  startedAt: number;
  profile?: {
    display_name: string;
    role: "student" | "faculty";
    year_level: string;
  };
};

function isPendingGoogleAuth(value: unknown): value is PendingGoogleAuth {
  if (typeof value !== "object" || value === null || !("mode" in value) || !("startedAt" in value)) return false;
  if ((value.mode !== "signin" && value.mode !== "signup") || typeof value.startedAt !== "number") return false;
  if (value.mode === "signin") return true;
  return "profile" in value
    && typeof value.profile === "object"
    && value.profile !== null
    && "display_name" in value.profile
    && typeof value.profile.display_name === "string"
    && "role" in value.profile
    && (value.profile.role === "student" || value.profile.role === "faculty")
    && "year_level" in value.profile
    && typeof value.profile.year_level === "string";
}

function hasCompletedSignupProfile(metadata: {
  display_name?: unknown;
  role?: unknown;
  year_level?: unknown;
}) {
  return typeof metadata.display_name === "string"
    && metadata.display_name.trim().length > 0
    && (metadata.role === "student" || metadata.role === "faculty")
    && typeof metadata.year_level === "string"
    && (metadata.role === "faculty" || metadata.year_level.trim().length > 0);
}

export default function AuthPage() {
  const router = useRouter();
  const { refreshUser, signIn, signInWithGoogle, status, user } = useProgress();
  const [mode, setMode] = useState<AuthMode>("signin");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"student" | "faculty">("student");
  const [yearLevel, setYearLevel] = useState("4th Year");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);
  const isConfigured = status !== "unconfigured";
  const canUseEmailPassword = isEmailPasswordAllowed(email);

  useEffect(() => {
    const callbackError = new URLSearchParams(window.location.search).get("auth_error");
    if (callbackError !== "google") return;

    window.setTimeout(
      () => setMessage("Google sign-in failed. Check that Google is enabled in Supabase and this callback URL is allowlisted."),
      0,
    );
    const cleanedUrl = new URL(window.location.href);
    cleanedUrl.searchParams.delete("auth_error");
    window.history.replaceState(null, "", `${cleanedUrl.pathname}${cleanedUrl.search}`);
  }, []);

  useEffect(() => {
    if (status !== "signed-in" || !user) return;
    const postAuthPath = getSafeRedirectPath(
      new URLSearchParams(window.location.search).get("next"),
    );
    const storedAuth = window.sessionStorage.getItem(PENDING_GOOGLE_AUTH_KEY)
      ?? window.sessionStorage.getItem(LEGACY_PENDING_GOOGLE_AUTH_KEY);
    if (!storedAuth) return;

    window.sessionStorage.removeItem(PENDING_GOOGLE_AUTH_KEY);
    window.sessionStorage.removeItem(LEGACY_PENDING_GOOGLE_AUTH_KEY);
    let pendingAuth: unknown;
    try {
      pendingAuth = JSON.parse(storedAuth);
    } catch {
      window.setTimeout(() => setMessage("Unable to restore the G-Suite sign-in. Please try again."), 0);
      return;
    }

    if (!isPendingGoogleAuth(pendingAuth) || Date.now() - pendingAuth.startedAt > 10 * 60 * 1000) {
      window.setTimeout(() => setMessage("Unable to restore the G-Suite sign-in. Please try again."), 0);
      return;
    }

    if (pendingAuth.mode === "signin") {
      if (!hasCompletedSignupProfile(user.user_metadata)) {
        void getSupabaseClient().auth.signOut({ scope: "local" })
          .then(({ error: signOutError }) => {
            if (signOutError) throw signOutError;
            setMessage("This Google account has not completed Tanglaw sign-up. Choose Sign Up first, then enter your full name and year level.");
          })
          .catch((signOutError: unknown) => {
            setMessage(signOutError instanceof Error
              ? `Please sign up first. Unable to end this session: ${signOutError.message}`
              : "Please sign up first. Unable to end this session.");
          });
        return;
      }

      router.replace(postAuthPath);
      return;
    }

    const signupProfile = pendingAuth.profile;
    if (!signupProfile) {
      window.setTimeout(() => setMessage("Unable to restore the sign-up details. Please try again."), 0);
      return;
    }

    void (async () => {
      try {
        const supabase = getSupabaseClient();
        const { display_name: displayName, role: accountRole, year_level: accountYearLevel } = signupProfile;
        const { error: profileError } = await supabase.rpc("complete_google_signup_profile", {
          new_display_name: displayName,
          new_role: accountRole,
          new_year_level: accountYearLevel,
        });
        if (profileError) {
          const alreadyConfigured = profileError.message.toLowerCase().includes("already has a tanglaw profile");
          if (!alreadyConfigured) throw profileError;
        }

        const updatedUser = await refreshUser();
        if (!updatedUser || !hasCompletedSignupProfile(updatedUser.user_metadata)) {
          throw new Error("Your profile details were not returned after saving. Please try again.");
        }

        router.replace(postAuthPath);
      } catch (updateError: unknown) {
        window.sessionStorage.setItem(PENDING_GOOGLE_AUTH_KEY, storedAuth);
        setMessage(updateError instanceof Error ? updateError.message : "Unable to save your account information.");
      }
    })();
  }, [refreshUser, router, status, user]);

  const handleGoogleSignIn = async () => {
    setMessage("");
    const postAuthPath = getSafeRedirectPath(
      new URLSearchParams(window.location.search).get("next"),
    );
    const cleanedName = fullName.trim();
    if (mode === "signup") {
      if (cleanedName.length < 2 || cleanedName.length > 40) {
        setMessage("Enter a name between 2 and 40 characters to create an account.");
        return;
      }
    }
    setIsGoogleSubmitting(true);
    const pendingAuth: PendingGoogleAuth = {
      mode,
      startedAt: Date.now(),
      ...(mode === "signup" ? {
        profile: {
          display_name: cleanedName,
          role,
          year_level: role === "student" ? yearLevel : "",
        },
      } : {}),
    };

    window.sessionStorage.setItem(PENDING_GOOGLE_AUTH_KEY, JSON.stringify(pendingAuth));
    try {
      await signInWithGoogle(postAuthPath);
    } catch (googleError) {
      window.sessionStorage.removeItem(PENDING_GOOGLE_AUTH_KEY);
      window.sessionStorage.removeItem(LEGACY_PENDING_GOOGLE_AUTH_KEY);
      setMessage(googleError instanceof Error ? googleError.message : "Unable to sign in with G-Suite.");
    } finally {
      setIsGoogleSubmitting(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (mode !== "signin") return;
    setMessage("");
    const postAuthPath = getSafeRedirectPath(
      new URLSearchParams(window.location.search).get("next"),
    );
    setIsSubmitting(true);

    try {
      await signIn(email, password);
      router.push(postAuthPath);
    } catch (submitError) {
      setMessage(submitError instanceof Error ? submitError.message : "Unable to complete authentication.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-[100svh] w-full items-center justify-center bg-[#f3f5f7] px-4 py-6 sm:px-6 sm:py-10">
      <section className="grid w-full max-w-5xl overflow-hidden rounded-lg border border-slate-200 bg-white shadow-[0_14px_40px_rgba(15,23,42,0.08)] lg:min-h-[680px] lg:grid-cols-[0.78fr_1.22fr]">
        <div className="flex flex-col justify-between bg-[#17324d] p-6 text-white sm:p-9 lg:p-10">
          <div>
            <Link href="/" className="inline-flex items-center gap-3 text-lg font-semibold">
              <span className="grid h-9 w-9 place-items-center rounded-md border border-white/20 bg-white text-sm font-bold text-[#17324d]">T</span>
              Tanglaw
            </Link>

            <div className="mt-12 max-w-sm sm:mt-16">
              <p className="text-sm font-medium text-sky-200">Batangas State University</p>
              <h1 className="mt-3 text-3xl font-semibold leading-tight sm:text-[2.5rem]">Electrical Engineering Learning</h1>
              <p className="mt-5 text-[15px] leading-7 text-slate-300">
                Explore renewable energy concepts, complete simulations, and share work with your batch.
              </p>
            </div>
          </div>

          <div className="mt-10 border-t border-white/15 pt-5">
            <div className="flex items-center gap-3 text-sm text-slate-200">
              <ShieldCheck className="h-5 w-5 shrink-0 text-sky-200" />
              <span>Account access is limited to approved EE students and faculty.</span>
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-9 lg:p-12">
          <div className="grid grid-cols-2 border-b border-slate-200 text-sm font-semibold">
            <button
              type="button"
              onClick={() => { setMode("signin"); setMessage(""); }}
              className={`border-b-2 px-3 pb-3 transition ${mode === "signin" ? "border-sky-700 text-sky-800" : "border-transparent text-slate-500 hover:text-slate-800"}`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setMode("signup"); setMessage(""); }}
              className={`border-b-2 px-3 pb-3 transition ${mode === "signup" ? "border-sky-700 text-sky-800" : "border-transparent text-slate-500 hover:text-slate-800"}`}
            >
              Sign Up
            </button>
          </div>

          <div className="mt-7">
            <h2 className="text-2xl font-semibold text-slate-950">{mode === "signin" ? "Welcome back" : "Create your account"}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {mode === "signin" ? "Choose your school account or continue with an approved password account." : "Enter your details and use your institution G-Suite account."}
            </p>
          </div>

          {status === "unconfigured" && (
            <div role="alert" className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
              Progress tracking is not connected yet. Follow the Supabase setup steps in the project README and add the required environment variables.
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            {mode === "signup" && (
              <div className="border-y border-slate-200 py-4">
                <p className="text-sm font-semibold text-slate-800">Your information</p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <label className="text-sm font-medium text-slate-700">
                    Full name
                    <input required minLength={2} maxLength={40} value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="Your name" className="mt-2 w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-700 focus:ring-2 focus:ring-sky-100" />
                  </label>
                  <label className="text-sm font-medium text-slate-700">
                    I am a
                    <select required value={role} onChange={(event) => setRole(event.target.value === "faculty" ? "faculty" : "student")} className="mt-2 w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-slate-900 outline-none transition focus:border-sky-700 focus:ring-2 focus:ring-sky-100">
                      <option value="student">Student</option>
                      <option value="faculty">Faculty member</option>
                    </select>
                  </label>
                  {role === "student" && (
                    <label className="text-sm font-medium text-slate-700 sm:col-span-2">
                      Year level
                      <select value={yearLevel} onChange={(event) => setYearLevel(event.target.value)} className="mt-2 w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-slate-900 outline-none transition focus:border-sky-700 focus:ring-2 focus:ring-sky-100">
                        <option>1st Year</option>
                        <option>2nd Year</option>
                        <option>3rd Year</option>
                        <option>4th Year</option>
                      </select>
                    </label>
                  )}
                </div>
              </div>
            )}

            {mode === "signup" && (
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => void handleGoogleSignIn()}
                  disabled={!isConfigured || isGoogleSubmitting || isSubmitting}
                  className="flex w-full items-center justify-center gap-3 rounded-md border border-slate-300 bg-white px-4 py-3 font-medium text-slate-800 transition hover:border-slate-400 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Image src="/batstateu-seal.png" width={52} height={30} alt="" className="h-8 w-[52px] object-contain" />
                  {isGoogleSubmitting ? "Connecting..." : "Create account with G-Suite"}
                </button>
                <p className="text-center text-xs text-slate-600">Use your @{INSTITUTION_EMAIL_DOMAIN} account only.</p>
              </div>
            )}

            {mode === "signin" && (
              <>
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => void handleGoogleSignIn()}
                    disabled={!isConfigured || isGoogleSubmitting || isSubmitting}
                    className="flex w-full items-center justify-center gap-3 rounded-md border border-slate-300 bg-white px-4 py-3 font-medium text-slate-800 transition hover:border-slate-400 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Image src="/batstateu-seal.png" width={52} height={30} alt="" className="h-8 w-[52px] object-contain" />
                    {isGoogleSubmitting ? "Connecting..." : "Sign in with a G-Suite account"}
                  </button>
                  <p className="text-center text-xs text-slate-600">Use your @{INSTITUTION_EMAIL_DOMAIN} account only.</p>
                  <p className="text-center text-xs text-slate-600">New to Tanglaw? Choose Sign Up first to save your full name and year level.</p>
                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span className="h-px flex-1 bg-slate-300/70" />
                    or use email and password
                    <span className="h-px flex-1 bg-slate-300/70" />
                  </div>
                </div>

                <label className="block text-sm font-medium text-slate-700">
                  Email
                  <input type="email" required value={email} onChange={(event) => { setEmail(event.target.value); if (!isEmailPasswordAllowed(event.target.value)) setPassword(""); }} placeholder="name@example.com" autoComplete="email" className="mt-2 w-full rounded-md border border-slate-300 bg-white px-3 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-700 focus:ring-2 focus:ring-sky-100" />
                </label>

                {canUseEmailPassword ? (
                  <>
                    <label className="block text-sm font-medium text-slate-700">
                      Password
                      <span className="relative mt-2 block">
                        <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input type={showPassword ? "text" : "password"} required minLength={6} value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded-md border border-slate-300 bg-white py-3 pl-10 pr-11 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-700 focus:ring-2 focus:ring-sky-100" autoComplete="current-password" />
                        <button type="button" onClick={() => setShowPassword((visible) => !visible)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-700" aria-label={showPassword ? "Hide password" : "Show password"}>
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </span>
                    </label>
                    <button type="submit" disabled={!isConfigured || isSubmitting || isGoogleSubmitting} className="flex w-full items-center justify-center gap-2 rounded-md bg-[#17324d] px-4 py-3 font-medium text-white transition hover:bg-[#224761] disabled:cursor-not-allowed disabled:opacity-50">
                      {isSubmitting ? "Please wait..." : "Sign in"}
                      {!isSubmitting && <ArrowRight className="h-4 w-4" />}
                    </button>
                  </>
                ) : (
                  <p className="text-center text-sm text-slate-600">
                    Email/password sign-in is available only for approved accounts. Use G-Suite for your school account.
                  </p>
                )}

              </>
            )}

            {message && (
              <p role="status" className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-700">
                {message}
              </p>
            )}
          </form>
        </div>
      </section>
    </main>
  );
}
