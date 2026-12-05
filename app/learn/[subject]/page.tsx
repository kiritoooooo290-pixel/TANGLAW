import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpenText } from "lucide-react";
import { Footer } from "@/components/Footer";
import { LessonCard } from "@/components/LessonCard";
import { Navbar } from "@/components/Navbar";
import { RenewableEnergyElectives } from "@/components/RenewableEnergyElectives";
import { SubjectProgressMeter } from "@/components/SubjectProgressMeter";
import { circuitLessons, subjects } from "@/lib/mockData";

export default async function SubjectPage({ params }: { params: Promise<{ subject: string }> }) {
  const { subject } = await params;
  const subjectMeta = subjects.find((item) => item.id === subject);
  if (!subjectMeta) notFound();
  const lessons = subjectMeta.id === "circuit-analysis" ? circuitLessons : [];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Link href="/learn" className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900">
          <ArrowLeft className="h-4 w-4" /> Back to Learn
        </Link>

        <div className="mt-5 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3 text-sky-700">
            <BookOpenText className="h-6 w-6" />
            <span className="text-sm font-medium uppercase tracking-[0.14em]">Subject</span>
          </div>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-900">{subjectMeta.name}</h1>
          <p className="mt-2 max-w-2xl text-slate-600">{subjectMeta.description}</p>
          <SubjectProgressMeter subject={subjectMeta} />
        </div>

        {subjectMeta.id === "renewable-energy" ? (
          <RenewableEnergyElectives />
        ) : lessons.length > 0 ? (
          <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {lessons.map((lesson) => (
              <LessonCard key={lesson.id} lesson={lesson} subjectSlug={subject} />
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white/50 p-8 text-center">
            <h2 className="text-lg font-semibold text-slate-800">Lessons coming soon</h2>
            <p className="mt-2 text-sm text-slate-600">Progress will appear here once lessons are available.</p>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
