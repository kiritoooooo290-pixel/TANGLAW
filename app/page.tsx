import { Bot, CircuitBoard, Rocket, Users } from "lucide-react";
import { Button } from "@/components/Button";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

export default function HomePage() {
  return (
    <div className="min-h-[100svh] w-full bg-slate-50 text-slate-900">
      <Navbar />

      <main>
        <section className="page-container pb-10 pt-8 sm:pb-12 sm:pt-14 lg:pb-16 lg:pt-20">
          <div className="min-w-0 max-w-4xl">
            <div className="glass-soft inline-flex max-w-full items-center gap-3 rounded-full px-4 py-2 text-[11px] font-medium uppercase leading-5 tracking-[0.14em] text-sky-700 sm:text-xs">
              <Rocket className="h-3.5 w-3.5" />
              <span>Renewable energy simulation hub</span>
            </div>

            <h1 className="mt-8 max-w-4xl text-[clamp(2.5rem,9vw,4.5rem)] font-semibold leading-[1.08] tracking-tight text-slate-900 sm:mt-10">
              Explore <span className="text-sky-600">renewable energy.</span> Experiment with Tanglaw.
            </h1>

            <p className="mt-6 max-w-2xl text-[clamp(1.125rem,5vw,1.75rem)] leading-[1.65] text-slate-600 sm:mt-8">
              A free space for Electrical Engineering students to explore interactive simulations and connect with their community.
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:gap-4">
              <Button href="/simulation" variant="primary" className="min-h-12 w-full px-7 text-base sm:w-auto">Try Simulations</Button>
              <Button href="/community" variant="secondary" className="min-h-12 w-full px-7 text-base sm:w-auto">Explore Community</Button>
            </div>
          </div>
        </section>

        <section className="page-container pb-14 pt-8 sm:pb-20 sm:pt-10">
          <div className="glass-panel rounded-[2rem] p-5 sm:p-8">
            <div className="grid gap-4 sm:gap-6 md:grid-cols-3">
              <div className="glass-soft rounded-2xl p-5">
                <CircuitBoard className="h-8 w-8 text-sky-600" />
                <h3 className="mt-4 text-lg font-semibold text-slate-900">Explore simulations</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">Experiment with interactive engineering models and see concepts in action.</p>
              </div>
              <div className="glass-soft rounded-2xl p-5">
                <Users className="h-8 w-8 text-sky-600" />
                <h3 className="mt-4 text-lg font-semibold text-slate-900">Connect with students</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">Share questions and ideas with fellow Electrical Engineering students.</p>
              </div>
              <div className="glass-soft rounded-2xl p-5">
                <Bot className="h-8 w-8 text-sky-600" />
                <h3 className="mt-4 text-lg font-semibold text-slate-900">Get a study partner</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">Ask the AI assistant questions while exploring engineering concepts.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
