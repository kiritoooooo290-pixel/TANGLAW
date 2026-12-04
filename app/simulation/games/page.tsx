import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Fredoka } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

const fredoka = Fredoka({ subsets: ["latin"], weight: "700" });

export default function GamesPage() {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(186,230,253,0.38),_rgba(248,250,252,0.96)_38%,_rgba(255,255,255,1)_100%)] text-slate-900">
      <Navbar />

      <main className="page-main page-container">
        <Link
          href="/simulation"
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/60 px-4 py-2 text-sm font-medium text-slate-600 shadow-sm backdrop-blur-xl transition hover:bg-white hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          All simulations
        </Link>

        <header className="mb-7 flex flex-col gap-2 sm:mb-9">
          <h1 className={`${fredoka.className} text-5xl tracking-tight text-slate-950 sm:text-6xl lg:text-7xl`}>
            Available games
          </h1>
          <p className="text-sm text-slate-600 sm:text-base">
            Choose a game to see its details and start playing.
          </p>
        </header>

        <section aria-label="Available games">
          <div className="mb-4 flex items-end justify-between gap-4">
            <h2 className="text-lg font-semibold tracking-tight text-slate-900">Study games</h2>
            <span className="rounded-full border border-white/70 bg-white/45 px-3 py-1 text-xs font-medium text-slate-500 backdrop-blur">
              1 available game
            </span>
          </div>

          <Link
            href="/games/biomon-verdant.html"
            className="group grid overflow-hidden rounded-[2rem] border border-sky-100 bg-white/70 shadow-[0_14px_45px_rgba(15,23,42,0.08)] transition hover:-translate-y-1 hover:bg-white hover:shadow-[0_24px_60px_rgba(15,23,42,0.14)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-4 md:grid-cols-[minmax(16rem,0.9fr)_1.1fr]"
          >
            <Image
              src="/games/biomon-verdant.png"
              alt="Biomon Verdant game artwork showing two trainers in a pixel-art world."
              width={768}
              height={768}
              className="aspect-square w-full object-cover md:max-h-[30rem]"
              priority
            />
            <span className="flex flex-col items-start justify-center p-6 sm:p-8 lg:p-10">
              <span className="rounded-full bg-sky-100/80 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-sky-800">
                EEE 402 study game
              </span>
              <span className="mt-3 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                Biomon Verdant
              </span>
              <span className="mt-3 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
                Explore a pixel-art biomass adventure, battle Biomon, and answer questions about biofuels, biomass, and energy calculations.
              </span>
              <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-900/15 transition group-hover:bg-sky-700">
                View game and play
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </span>
          </Link>
        </section>
      </main>
      <Footer />
    </div>
  );
}
