"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useProgress } from "@/components/ProgressProvider";

export function AuthGate({ children }: Readonly<{ children: React.ReactNode }>) {
  const pathname = usePathname();
  const router = useRouter();
  const { status } = useProgress();
  const isAuthRoute = pathname === "/auth" || pathname.startsWith("/auth/");

  useEffect(() => {
    if (!isAuthRoute && (status === "signed-out" || status === "unconfigured")) {
      const next = `${pathname}${window.location.search}`;
      router.replace(`/auth?next=${encodeURIComponent(next)}`);
    }
  }, [isAuthRoute, pathname, router, status]);

  if (isAuthRoute || status === "signed-in") {
    return children;
  }

  return (
    <main className="flex min-h-[100svh] items-center justify-center bg-[#f3f5f7] px-4" role="status">
      <div className="flex items-center gap-3 text-sm font-medium text-slate-600" aria-live="polite">
        <span className="h-2 w-2 rounded-full bg-sky-700" aria-hidden="true" />
        Checking your account
      </div>
    </main>
  );
}
