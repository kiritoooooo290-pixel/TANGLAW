import { GraduationCap } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { SubjectCard } from "@/components/SubjectCard";
import { subjects } from "@/lib/mockData";

export default function LearnPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-center gap-3 text-sky-700">
            <GraduationCap className="h-6 w-6" />
            <p className="text-sm font-medium uppercase tracking-[0.14em]">Learning dashboard</p>
          </div>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">Electrical Engineering Subjects</h1>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {subjects.map((subject) => (
            <SubjectCard key={subject.id} subject={subject} />
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
