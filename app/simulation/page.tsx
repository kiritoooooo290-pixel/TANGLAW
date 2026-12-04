"use client";

import { useState } from "react";
import { Fredoka } from "next/font/google";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, CircuitBoard, Sparkles } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const fredoka = Fredoka({ subsets: ["latin"], weight: "700" });

type SimulationTab = "browse" | "circuit";

export default function SimulationPage() {
  const [activeTab, setActiveTab] = useState<SimulationTab>("browse");

  return (
    <div className="simulation-page min-h-screen bg-[radial-gradient(circle_at_top,_rgba(186,230,253,0.38),_rgba(248,250,252,0.96)_38%,_rgba(255,255,255,1)_100%)] text-slate-900">
      <Navbar />

      <main className="page-main page-container">
        {activeTab === "browse" && (
          <>
            <header className="mb-6 flex flex-col gap-4 sm:mb-8 md:flex-row md:items-center md:gap-10">
              <h1 className={`${fredoka.className} text-5xl tracking-tight text-slate-950 sm:text-6xl lg:text-7xl`}>
                Simulations
              </h1>

              <div
                aria-label="Simulation options"
                className="simulation-tabs inline-flex max-w-full gap-1 self-start rounded-full border border-white/70 bg-white/45 p-1.5 shadow-[0_8px_30px_rgba(15,23,42,0.06)] backdrop-blur-2xl md:self-center"
              >
                <button
                  type="button"
                  aria-pressed="true"
                  onClick={() => setActiveTab("browse")}
                  className="simulation-tab simulation-tab-active rounded-full bg-white px-4 py-2.5 text-sm font-medium text-slate-900 shadow-[0_2px_8px_rgba(15,23,42,0.1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
                >
                  Browse simulations
                </button>
                <button
                  type="button"
                  aria-pressed="false"
                  onClick={() => setActiveTab("circuit")}
                  className="simulation-tab simulation-tab-inactive rounded-full px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-white/50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
                >
                  Circuit Simulation
                </button>
              </div>
            </header>
          </>
        )}

        {activeTab === "browse" ? (
          <section aria-label="Available simulations">
            <div className="mb-4 flex items-end justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold tracking-tight text-slate-900">Available simulations</h2>
                <p className="mt-1 text-sm text-slate-500">Pick a lab to start experimenting.</p>
              </div>
              <span className="hidden rounded-full border border-white/70 bg-white/45 px-3 py-1 text-xs font-medium text-slate-500 backdrop-blur sm:inline-flex">
                1 interactive lab
              </span>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab("circuit")}
              className="simulation-card group relative flex w-full flex-col overflow-hidden rounded-[2rem] border border-white/80 bg-white/55 p-5 text-left shadow-[0_14px_45px_rgba(15,23,42,0.08)] backdrop-blur-2xl transition duration-300 hover:-translate-y-1 hover:bg-white/75 hover:shadow-[0_24px_60px_rgba(15,23,42,0.13)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 sm:p-6 lg:p-7"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-sky-200/40 blur-3xl transition duration-500 group-hover:bg-sky-300/50"
              />
              <span className="relative flex w-full flex-col gap-7 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
                <span className="flex items-start gap-4 sm:items-center sm:gap-5">
                  <span className="simulation-icon flex h-16 w-16 shrink-0 items-center justify-center rounded-[1.35rem] border border-sky-100 bg-gradient-to-br from-sky-100 via-blue-50 to-white text-sky-700 shadow-inner shadow-white sm:h-[4.5rem] sm:w-[4.5rem]">
                    <CircuitBoard className="h-8 w-8" strokeWidth={1.7} aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="mb-2 inline-flex rounded-full bg-sky-100/80 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-sky-800">
                      Interactive lab
                    </span>
                    <span className="block text-xl font-semibold tracking-tight text-slate-950 sm:text-2xl">
                      Circuit Simulation
                    </span>
                    <span className="mt-2 block max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
                      Build and explore circuits with a hands-on simulator. Experiment with components and see circuit behavior in real time.
                    </span>
                  </span>
                </span>
                <span className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-900/15 transition group-hover:bg-sky-700 sm:self-center">
                  Open simulation
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </span>
            </button>

            <section aria-labelledby="interactive-games-title" className="mt-7">
              <h3 id="interactive-games-title" className="mb-3 text-lg font-semibold tracking-tight text-slate-900">
                Interactive Games
              </h3>
              <Link
                href="/simulation/games"
                className="simulation-card group flex w-full flex-col items-start justify-between gap-6 rounded-[2rem] border border-sky-100 bg-white/65 p-5 shadow-[0_14px_45px_rgba(15,23,42,0.07)] transition hover:-translate-y-0.5 hover:bg-white/85 hover:shadow-[0_20px_50px_rgba(15,23,42,0.12)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-4 sm:flex-row sm:items-center sm:p-6"
              >
                <span className="flex min-w-0 items-center gap-4 sm:gap-5">
                  <span className="simulation-icon flex h-16 w-16 shrink-0 items-center justify-center rounded-[1.35rem] border border-sky-100 bg-gradient-to-br from-sky-100 via-blue-50 to-white text-sky-700 shadow-inner shadow-white sm:h-[4.5rem] sm:w-[4.5rem]">
                    <CircuitBoard className="h-8 w-8" strokeWidth={1.7} aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="text-xs font-semibold uppercase tracking-[0.12em] text-sky-700">
                      Study games
                    </span>
                    <span className="mt-1 block text-xl font-semibold tracking-tight text-slate-950 sm:text-2xl">
                      Games
                    </span>
                    <span className="mt-2 block text-sm leading-6 text-slate-600">
                      Browse interactive study games and choose one to play.
                    </span>
                  </span>
                </span>
                <span className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-900/15 transition group-hover:bg-sky-700 sm:self-center">
                  Play game
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </Link>
            </section>

            <div className="mt-4 flex w-full items-start gap-4 rounded-[2rem] border border-dashed border-slate-300/80 bg-white/25 p-5 sm:items-center sm:p-6 lg:p-7">
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[1.35rem] border border-white/80 bg-white/45 text-slate-400 sm:h-[4.5rem] sm:w-[4.5rem]">
                <Sparkles className="h-7 w-7" strokeWidth={1.7} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="mb-2 inline-flex rounded-full bg-slate-200/70 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-600">
                  Coming soon
                </span>
                <span className="block text-lg font-semibold tracking-tight text-slate-700 sm:text-xl">
                  Other Simulation
                </span>
                <span className="mt-1 block text-sm leading-6 text-slate-500">
                  More interactive simulation types will be added here in the future.
                </span>
              </span>
            </div>
          </section>
        ) : (
          <section aria-label="Circuit Simulation" className="flex min-h-[480px] flex-col pb-2 pt-2">
            <div className="mb-2 flex shrink-0 items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setActiveTab("browse")}
                className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/45 px-4 py-2 text-sm font-medium text-slate-600 shadow-sm backdrop-blur-xl transition hover:bg-white/75 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                All simulations
              </button>
              <h1 className="truncate text-right text-sm font-semibold text-slate-800 sm:text-base">
                Circuit Simulation
              </h1>
            </div>

            <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[1.25rem] border border-white/80 bg-white/70 p-1.5 shadow-[0_18px_55px_rgba(15,23,42,0.1)] backdrop-blur-2xl sm:rounded-[1.75rem] sm:p-2">
              <iframe
                title="Circuit Simulator Applet"
                width="100%"
                height="100%"
                src="https://falstad.com/circuit/circuitjs.html?startCircuit=lrc.txt"
                className="block min-h-[420px] w-full flex-1 rounded-xl border-0 bg-white sm:rounded-2xl"
                allow="fullscreen"
              />
              <p className="shrink-0 px-2 py-2 text-center text-[11px] leading-4 text-slate-500">
                Circuit simulation by{' '}
                <a href="https://www.falstad.com/circuit/" target="_blank" rel="noreferrer" className="font-medium text-sky-700 underline decoration-sky-300 underline-offset-2 hover:text-sky-900">
                  Paul Falstad / Falstad.com
                </a>
                . Tanglaw does not claim ownership of this simulation.
              </p>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}
