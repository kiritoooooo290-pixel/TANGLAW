"use client";

import Link from "next/link";
import { BrainCircuit, CircuitBoard, Rocket, Users } from "lucide-react";
import { Button } from "@/components/Button";
import { Footer } from "@/components/Footer";
import { LearningProgressWidget } from "@/components/LearningProgressWidget";
import { Navbar } from "@/components/Navbar";
import { SubjectCard } from "@/components/SubjectCard";
import { useProgress } from "@/components/ProgressProvider";
import AuthPage from "@/app/auth/page";
import { subjects } from "@/lib/mockData";

export default function HomePage() {
  const { status, user } = useProgress();

  if (status !== "signed-in" || !user) {
    return <AuthPage />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />

      <main>
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <div className="glass-soft mb-6 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium uppercase tracking-[0.12em] text-sky-700">
                <Rocket className="h-3.5 w-3.5" />
                Electrical engineering learning hub
              </div>

              <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
                Develop your <span className="text-sky-600">Electrical Engineering</span> skills.
              </h1>

              <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
                dEEvelop Learning is a community-driven platform where Electrical Engineering students can learn lessons, share resources, practice problems, and experiment with circuits and other simulations.
              </p>

              <div className="mt-8 flex flex-wrap gap-4">
                <Button href="/learn" variant="primary">Start Learning</Button>
                <Button href="/community" variant="secondary">Explore Community</Button>
              </div>

            </div>

            <LearningProgressWidget />
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.14em] text-sky-700">Explore</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">Explore Electrical Engineering</h2>
            </div>
            <Link href="/learn" className="text-sm font-medium text-sky-700 hover:text-sky-800">Browse all subjects →</Link>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {subjects.map((subject) => (
              <SubjectCard key={subject.id} subject={subject} />
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="glass-panel rounded-[2rem] p-8">
            <div className="grid gap-6 md:grid-cols-3">
              <div className="glass-soft rounded-2xl p-5">
                <CircuitBoard className="h-8 w-8 text-sky-600" />
                <h3 className="mt-4 text-lg font-semibold text-slate-900">Hands-on practice</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">Work through guided problems and direct circuit experiments to strengthen understanding.</p>
              </div>
              <div className="glass-soft rounded-2xl p-5">
                <Users className="h-8 w-8 text-sky-600" />
                <h3 className="mt-4 text-lg font-semibold text-slate-900">Peer learning</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">Ask questions, review explanations, and learn from fellow engineering students in the community.</p>
              </div>
              <div className="glass-soft rounded-2xl p-5">
                <BrainCircuit className="h-8 w-8 text-sky-600" />
                <h3 className="mt-4 text-lg font-semibold text-slate-900">Smart feedback</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">Track your improvement through practice, quizzes, and short challenge-based learning loops.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
