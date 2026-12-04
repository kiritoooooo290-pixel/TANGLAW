import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, Lightbulb } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { LessonCompletionControl } from "@/components/LessonCompletionControl";
import { circuitLessons } from "@/lib/mockData";

export default async function LessonPage({ params }: { params: Promise<{ subject: string; lesson: string }> }) {
  const { subject, lesson } = await params;
  const lessonMeta = circuitLessons.find((item) => item.id === lesson);
  if (subject !== "circuit-analysis" || !lessonMeta) notFound();
  const lessonIndex = circuitLessons.findIndex((item) => item.id === lessonMeta.id);
  const previousLesson = circuitLessons[lessonIndex - 1] ?? circuitLessons[0];
  const nextLesson = circuitLessons[lessonIndex + 1] ?? circuitLessons[circuitLessons.length - 1];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <Link href="/learn/circuit-analysis" className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900">
          <ArrowLeft className="h-4 w-4" /> Back to Electrical Circuits 1
        </Link>

        <div className="mt-6 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.14em] text-sky-700">Electrical Circuits 1</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">→ {lessonMeta.title}</h1>
            </div>
            <Link href="/simulation" className="inline-flex items-center gap-2 rounded-full bg-sky-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-sky-700">
              Try this concept in the Simulator <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-[1.3fr_0.7fr]">
            <div className="space-y-6">
              <section id="lesson-explanation" className="scroll-mt-24 rounded-2xl border border-slate-200 bg-slate-50 p-5">
                <h2 className="text-lg font-semibold text-slate-900">Lesson explanation</h2>
                <p className="mt-3 text-base leading-7 text-slate-600">{lessonMeta.explanation}</p>
              </section>

              {lessonMeta.id !== "current-power-energy" && (
                <section className="rounded-2xl border border-slate-200 bg-white p-5">
                  <h2 className="text-lg font-semibold text-slate-900">Diagram</h2>
                  <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
                    Simple loop diagram for {lessonMeta.title}
                  </div>
                </section>
              )}

              <section id="lesson-equations" className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5">
                <h2 className="text-lg font-semibold text-slate-900">Equations</h2>
                <ul className="mt-4 space-y-3 text-sm text-slate-700">
                  {lessonMeta.equations.map((equation) => (
                    <li key={equation} className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-600" /> {equation}</li>
                  ))}
                </ul>
              </section>
            </div>

            <aside className="space-y-5">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                <p className="text-sm font-medium uppercase tracking-[0.14em] text-slate-500">Key concepts</p>
                <ul className="mt-4 space-y-3"> 
                  {lessonMeta.keyConcepts.map((concept) => (
                    <li key={concept} className="flex items-start gap-2 text-sm text-slate-700"><Lightbulb className="mt-0.5 h-4 w-4 text-amber-500" /> {concept}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-sm font-medium uppercase tracking-[0.14em] text-slate-500">Challenge</p>
                <p className="mt-3 text-sm leading-6 text-slate-600">{lessonMeta.challenge}</p>
              </div>
            </aside>
          </div>

          <LessonCompletionControl lessonId={lessonMeta.id} />

          <div className="mt-8 flex flex-col gap-4 border-t border-slate-200 pt-6 sm:flex-row sm:justify-between">
            <Link href={`/learn/circuit-analysis/${previousLesson.id}`} className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
              <ArrowLeft className="h-4 w-4" /> Previous Lesson
            </Link>
            <Link href={`/learn/circuit-analysis/${nextLesson.id}`} className="inline-flex items-center justify-center gap-2 rounded-full bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800">
              Next Lesson <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
