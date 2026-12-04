"use client";

import Link from "next/link";
import { useAppearance } from "@/components/AppearanceProvider";

export function Footer({ appearance = "default" }: { appearance?: "default" | "dark" }) {
  const { theme } = useAppearance();
  const isDark = appearance === "dark" || theme === "dark";
  return (
    <footer className={isDark ? "border-t border-white/10 bg-slate-950/30" : "border-t border-slate-200 bg-white"}>
      <div className={`mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 text-sm sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8 ${isDark ? "text-slate-400" : "text-slate-600"}`}>
        <div>
          <p className={`text-lg font-semibold tracking-tight ${isDark ? "text-white" : "text-slate-900"}`}>Tanglaw</p>
          <p className="mt-2 max-w-md">Explore. Connect. Simulate.</p>
        </div>

        <div className="flex flex-wrap gap-4">
          <Link href="/community" className={isDark ? "hover:text-white" : "hover:text-slate-900"}>Community</Link>
          <Link href="/people" className={isDark ? "hover:text-white" : "hover:text-slate-900"}>People</Link>
          <Link href="/simulation" className={isDark ? "hover:text-white" : "hover:text-slate-900"}>Simulation</Link>
        </div>
      </div>
    </footer>
  );
}
