"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, Menu, Search, Sun, UserRound, X } from "lucide-react";
import { useState } from "react";
import { useAppearance } from "@/components/AppearanceProvider";
import { useProgress } from "@/components/ProgressProvider";

const navItems = [
  { label: "Home", href: "/" },
  { label: "Community", href: "/community" },
  { label: "People", href: "/people" },
  { label: "Learn", href: "/learn" },
  { label: "Quiz", href: "/quiz" },
  { label: "Simulation", href: "/simulation" },
];

export function Navbar({ appearance = "default" }: { appearance?: "default" | "dark" }) {
  const router = useRouter();
  const { theme } = useAppearance();
  const { user, signOut } = useProgress();
  const [open, setOpen] = useState(false);
  const [signOutError, setSignOutError] = useState<string | null>(null);
  const username = user?.user_metadata.display_name;
  const displayName = typeof username === "string" && username.trim()
    ? username
    : user?.email ?? "Student";
  const isDark = appearance === "dark" || theme === "dark";

  const handleSignOut = async () => {
    setSignOutError(null);
    try {
      await signOut();
      router.push("/profile");
      setOpen(false);
    } catch (error) {
      setSignOutError(error instanceof Error ? error.message : "Unable to sign out.");
    }
  };

  return (
    <header className={`${isDark ? "profile-navbar" : ""} sticky top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4 ${isDark ? "lg:px-8 2xl:px-12" : ""}`}>
      <div className={`${isDark ? "liquid-glass-dark w-full max-w-none" : "mx-auto max-w-7xl border border-white/90 bg-white/90 shadow-[0_12px_36px_rgba(15,23,42,0.08)] backdrop-blur-xl"} flex items-center justify-between rounded-2xl px-4 py-3 sm:px-6`}>
        <Link href="/" className={`flex items-center gap-2.5 text-lg font-bold tracking-tight ${isDark ? "text-white" : "text-slate-950"}`}>
          <span className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${isDark ? "bg-white/[0.1] text-emerald-200" : "bg-emerald-50 text-emerald-700"}`}>
            <Sun className="h-5 w-5" aria-hidden="true" />
          </span>
          <span>Tanglaw</span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} className={`rounded-full px-2.5 py-2 text-sm font-medium transition ${isDark ? "text-slate-300 hover:bg-white/[0.08] hover:text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link href="/search" className={`${isDark ? "liquid-glass-control-dark" : "liquid-glass-control"} flex items-center gap-2 rounded-full px-3 py-2 text-sm ${isDark ? "text-slate-300 hover:text-white" : "text-slate-600 hover:text-slate-900"}`}>
            <Search className="h-4 w-4" /> Search
          </Link>

          {user ? (
            <div className={`${isDark ? "liquid-glass-control-dark text-slate-200" : "liquid-glass-control text-slate-700"} flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium`}>
              <Link href="/profile" className={`flex min-w-0 items-center gap-2 ${isDark ? "text-white hover:text-sky-200" : "text-slate-800 hover:text-sky-700"}`}>
                <UserRound className={`h-4 w-4 ${isDark ? "text-sky-200" : "text-sky-700"}`} />
                <span className="max-w-36 truncate">{displayName}</span>
              </Link>
              <button type="button" onClick={() => void handleSignOut()} aria-label="Sign out" className={`rounded-full p-1 transition ${isDark ? "text-slate-300 hover:text-white" : "text-slate-600 hover:text-slate-900"}`}>
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link href="/auth" className={`${isDark ? "liquid-glass-control-dark text-white hover:text-sky-100" : "liquid-glass-control text-slate-700 hover:text-slate-900"} rounded-full px-4 py-2 text-sm font-medium`}>
              Sign In
            </Link>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className={`${isDark ? "liquid-glass-control-dark text-white" : "border border-slate-200 bg-white text-slate-700 shadow-sm hover:bg-slate-50"} inline-flex h-10 w-10 items-center justify-center rounded-full lg:hidden`}
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={open}
          aria-controls="primary-mobile-navigation"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div id="primary-mobile-navigation" className={`${isDark ? "liquid-glass-dark w-full max-w-none" : "mx-auto max-w-7xl border border-white/90 bg-white/95 shadow-lg shadow-slate-900/10 backdrop-blur-xl"} mt-2 rounded-2xl lg:hidden`}>
          <div className={`flex flex-col gap-1 px-4 py-3 text-sm font-medium ${isDark ? "text-slate-200" : "text-slate-700"}`}>
            {navItems.map((item) => (
              <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className={`rounded-xl px-3 py-2.5 ${isDark ? "hover:bg-white/[0.08] hover:text-sky-200" : "hover:bg-slate-50 hover:text-slate-950"}`}>
                {item.label}
              </Link>
            ))}
            <Link href="/search" onClick={() => setOpen(false)} className={`rounded-xl px-3 py-2.5 ${isDark ? "hover:bg-white/[0.08] hover:text-sky-200" : "hover:bg-slate-50 hover:text-slate-950"}`}>Search</Link>
            {user ? (
              <div className={`flex items-center justify-between gap-3 rounded-full border px-3 py-2 ${isDark ? "border-white/10 bg-white/[0.06]" : "border-slate-200 bg-white/60"}`}>
                <Link href="/profile" onClick={() => setOpen(false)} className={`flex min-w-0 items-center gap-2 ${isDark ? "text-white hover:text-sky-200" : "text-slate-800 hover:text-sky-700"}`}>
                  <UserRound className={`h-4 w-4 ${isDark ? "text-sky-200" : "text-sky-700"}`} />
                  <span className="truncate">{displayName}</span>
                </Link>
                <button type="button" onClick={() => void handleSignOut()} aria-label="Sign out" className={isDark ? "text-slate-300 hover:text-white" : "text-slate-600 hover:text-slate-900"}>
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <Link href="/auth" onClick={() => setOpen(false)} className={`rounded-xl px-3 py-2.5 ${isDark ? "hover:bg-white/[0.08] hover:text-sky-200" : "font-semibold text-sky-700 hover:bg-sky-50"}`}>Sign In</Link>
            )}
          </div>
        </div>
      )}
      {signOutError && <p role="alert" className={`mx-auto mt-2 px-3 text-right text-xs font-medium text-rose-700 ${isDark ? "w-full max-w-none" : "max-w-7xl"}`}>{signOutError}</p>}
    </header>
  );
}
