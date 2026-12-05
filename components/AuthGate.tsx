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
      router.replace("/auth");
    }
  }, [isAuthRoute, router, status]);

  if (isAuthRoute || status === "signed-in") {
    return children;
  }

  return (
    <main className="flex min-h-[100svh] items-center justify-center bg-slate-50 text-sm text-slate-600" role="status">
      Checking your sign-in...
    </main>
  );
}
