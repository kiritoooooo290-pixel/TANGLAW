import { Sun } from "lucide-react";
import { Button } from "@/components/Button";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

export default function HomePage() {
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
      </main>

      <Footer />
    </div>
  );
}
