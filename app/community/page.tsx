"use client";

import { Lightbulb, MessageSquareText, PencilLine, ShieldCheck, Sparkles } from "lucide-react";
import { useAppearance } from "@/components/AppearanceProvider";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/Button";
import { CommunityPostFeed } from "@/components/CommunityPostFeed";

const promptCards = [
  {
    icon: Lightbulb,
    title: "Ask a circuit question",
  },
  {
    icon: Sparkles,
    title: "Share a worked solution",
  },
  {
    icon: MessageSquareText,
    title: "Review a method",
  },
];

export default function CommunityPage() {
  const { theme } = useAppearance();
  const isLight = theme === "light";

  return (
    <div className={`community-theme min-h-screen ${isLight ? "bg-[#edf2f6] text-slate-900" : "bg-[#0e1113] text-slate-100"}`}>
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className={`rounded-3xl border p-4 shadow-[0_20px_60px_rgba(2,6,23,0.2)] sm:rounded-[2rem] sm:p-6 md:p-7 ${isLight ? "border-sky-200/80 bg-[radial-gradient(circle_at_top_left,_rgba(125,211,252,0.18),_rgba(255,255,255,0.96)_36%,_rgba(226,232,240,0.9)_100%)]" : "border-sky-400/20 bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.18),_rgba(17,24,39,0.9)_40%,_rgba(15,23,42,0.96)_100%)]"}`}>
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className={`text-sm font-semibold uppercase tracking-[0.14em] ${isLight ? "text-sky-700" : "text-sky-300"}`}>Community</p>
              <h1 className={`mt-2 text-3xl font-semibold tracking-tight sm:text-4xl ${isLight ? "text-slate-900" : "text-white"}`}>Tanglaw Community</h1>
              <p className={`mt-3 text-base leading-7 ${isLight ? "text-slate-700" : "text-slate-300"}`}>
                Ask questions, share worked examples, and learn from the reasoning of students who have already solved the problem.
              </p>
            </div>

            <div className="flex flex-col items-start gap-3 md:items-end">
              <Button href="/community/create" variant="primary">
                <PencilLine className="h-4 w-4" /> Create Post
              </Button>
            </div>
          </div>

          <div className="mt-6 grid gap-3 md:grid-cols-3">
            {promptCards.map(({ icon: Icon, title }) => (
              <div key={title} className={`rounded-2xl border p-4 shadow-inner ${isLight ? "border-sky-100 bg-white/70 shadow-slate-200/60" : "border-white/10 bg-[#131a1d]/80 shadow-black/10"}`}>
                <div className={`mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl ${isLight ? "bg-sky-100 text-sky-700" : "bg-sky-500/10 text-sky-300"}`}>
                  <Icon className="h-4 w-4" />
                </div>
                <h2 className={`text-base font-semibold ${isLight ? "text-slate-900" : "text-white"}`}>{title}</h2>
              </div>
            ))}
          </div>
        </div>

        <div className={`mt-6 rounded-2xl border p-5 ${isLight ? "border-slate-200 bg-white/80" : "border-white/10 bg-[#181c1f]"}`}>
          <div className={`flex items-center gap-2 text-sm font-medium ${isLight ? "text-slate-800" : "text-slate-200"}`}>
            <ShieldCheck className={`h-4 w-4 ${isLight ? "text-emerald-600" : "text-emerald-400"}`} /> Community guidelines
          </div>
          <ul className={`mt-3 grid gap-2 text-sm md:grid-cols-3 ${isLight ? "text-slate-700" : "text-slate-400"}`}>
            <li className={`rounded-xl border px-3 py-2 ${isLight ? "border-slate-200 bg-slate-50" : "border-white/5 bg-white/[0.02]"}`}>Be respectful and helpful.</li>
            <li className={`rounded-xl border px-3 py-2 ${isLight ? "border-slate-200 bg-slate-50" : "border-white/5 bg-white/[0.02]"}`}>Show your work and explain your reasoning.</li>
            <li className={`rounded-xl border px-3 py-2 ${isLight ? "border-slate-200 bg-slate-50" : "border-white/5 bg-white/[0.02]"}`}>Keep posts focused on EE topics and clear outcomes.</li>
          </ul>
        </div>
        <CommunityPostFeed />
      </main>

      <Footer />
    </div>
  );
}
