"use client";

import Link from "next/link";
import { ArrowUpRight, BrainCircuit, CircuitBoard, Sun, Users, Zap } from "lucide-react";
import { Button } from "@/components/Button";
import { Footer } from "@/components/Footer";
import { LearningProgressWidget } from "@/components/LearningProgressWidget";
import { Navbar } from "@/components/Navbar";
import { SubjectCard } from "@/components/SubjectCard";
import { useProgress } from "@/components/ProgressProvider";
import { subjects } from "@/lib/mockData";

export default function HomePage() {
  const { status, user } = useProgress();
  const isSignedIn = status === "signed-in" && Boolean(user);

  return (
    <div className="min-h-screen text-slate-900">
      <Navbar />

      <main>
        <section className="mx-auto flex min-h-[min(760px,calc(100svh-5rem))] max-w-7xl flex-col items-center px-4 pb-16 pt-12 text-center sm:px-6 sm:pt-16 lg:justify-center lg:px-8 lg:pb-24">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200/80 bg-white/75 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-emerald-800 shadow-sm shadow-emerald-950/5 sm:text-sm">
            <Sun className="h-4 w-4" aria-hidden="true" />
            Renewable Energy Simulation Hub
          </div>

          <h1 className="mt-8 max-w-4xl text-balance text-4xl font-semibold leading-[1.08] tracking-tight text-slate-950 sm:mt-10 sm:text-6xl lg:text-7xl">
            Explore renewable energy.
            <span className="mt-1 block bg-gradient-to-r from-sky-700 via-teal-700 to-emerald-700 bg-clip-text text-transparent">
              Learn by simulating.
            </span>
          </h1>

          <p className="mt-6 max-w-2xl text-pretty text-base leading-7 text-slate-600 sm:mt-7 sm:text-lg sm:leading-8">
            Discover clean-energy concepts through interactive simulations and practical electrical engineering lessons. Learn at your own pace, experiment freely, and see how energy systems work.
          </p>

          <div className="mt-8 flex w-full max-w-md flex-col gap-3 sm:mt-10 sm:w-auto sm:max-w-none sm:flex-row sm:justify-center sm:gap-4">
            <Button href="/learn" className="w-full px-7 py-3.5 sm:w-auto">
              Start Learning
            </Button>
            <Button href="/simulation" variant="secondary" className="w-full px-7 py-3.5 sm:w-auto">
              Try Simulations
            </Button>
          </div>
        </section>

        {isSignedIn ? (
          <>
            <section className="mx-auto grid max-w-7xl gap-8 px-4 pb-12 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:gap-10 lg:px-8 lg:pb-16">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.14em] text-sky-700">Your workspace</p>
                <h2 className="mb-5 mt-2 text-2xl font-semibold tracking-tight text-slate-900">Learning progress</h2>
                <LearningProgressWidget />
              </div>

              <div>
                <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.14em] text-sky-700">Explore</p>
                    <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">Electrical Engineering</h2>
                  </div>
                  <Link href="/learn" className="inline-flex items-center gap-1 text-sm font-semibold text-sky-700 hover:text-sky-900">
                    All subjects <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  {subjects.map((subject) => (
                    <SubjectCard key={subject.id} subject={subject} />
                  ))}
                </div>
              </div>
            </section>

            <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
              <div className="rounded-3xl border border-slate-200/80 bg-white/70 p-5 shadow-sm sm:p-8">
                <div className="grid gap-6 md:grid-cols-3">
                  <div>
                    <CircuitBoard className="h-7 w-7 text-sky-700" aria-hidden="true" />
                    <h3 className="mt-4 font-semibold text-slate-900">Hands-on practice</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">Work through guided problems and circuit experiments to strengthen your understanding.</p>
                  </div>
                  <div>
                    <Users className="h-7 w-7 text-sky-700" aria-hidden="true" />
                    <h3 className="mt-4 font-semibold text-slate-900">Peer learning</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">Ask questions and learn alongside fellow engineering students.</p>
                  </div>
                  <div>
                    <BrainCircuit className="h-7 w-7 text-sky-700" aria-hidden="true" />
                    <h3 className="mt-4 font-semibold text-slate-900">Smart feedback</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">Track your improvement through practice, quizzes, and short challenges.</p>
                  </div>
                </div>
              </div>
            </section>
          </>
        ) : (
          <section className="mx-auto grid w-full max-w-4xl gap-3 px-4 pb-16 text-left sm:grid-cols-2 sm:gap-4 sm:px-6 lg:grid-cols-3 lg:px-8">
            {[
              {
                icon: <Zap className="h-5 w-5" aria-hidden="true" />,
                title: "Learn the essentials",
                description: "Build a strong foundation with clear, guided lessons.",
                href: "/learn",
              },
              {
                icon: <Sun className="h-5 w-5" aria-hidden="true" />,
                title: "Explore by doing",
                description: "Experiment with simulations and see concepts in action.",
                href: "/simulation",
              },
              {
                icon: <Users className="h-5 w-5" aria-hidden="true" />,
                title: "Learn together",
                description: "Share ideas and get help from the learning community.",
                href: "/community",
              },
            ].map(({ icon, title, description, href }) => (
              <Link
                key={title}
                href={href}
                className="group rounded-2xl border border-slate-200/80 bg-white/75 p-5 shadow-sm shadow-slate-900/[0.03] transition hover:-translate-y-0.5 hover:border-sky-200 hover:bg-white hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2 sm:p-6"
              >
                <span className="inline-flex rounded-xl bg-sky-50 p-2.5 text-sky-700">{icon}</span>
                <span className="mt-4 flex items-center justify-between gap-3 font-semibold text-slate-900">
                  {title}
                  <ArrowUpRight className="h-4 w-4 text-slate-400 transition group-hover:text-sky-700" aria-hidden="true" />
                </span>
                <span className="mt-2 block text-sm leading-6 text-slate-600">{description}</span>
              </Link>
            ))}
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
