import Link from "next/link";
import { ArrowUpRight, BookOpen } from "lucide-react";
import type { Subject } from "@/lib/types";
import { SubjectProgressMeter } from "@/components/SubjectProgressMeter";

export function SubjectCard({ subject }: { subject: Subject }) {
  return (
    <Link href={`/learn/${subject.id}`} className="glass-panel group flex min-h-[190px] flex-col rounded-2xl p-5 transition hover:-translate-y-0.5 hover:bg-white/50 hover:shadow-[0_18px_40px_rgba(15,23,42,0.12)]">
      <div className="flex items-start justify-between gap-3">
        <div className={`inline-flex items-center gap-2 rounded-full px-2.5 py-1.5 text-xs font-medium ${subject.accent}`}>
          <BookOpen className="h-3.5 w-3.5" />
          {subject.name}
        </div>
        <ArrowUpRight className="h-4 w-4 text-slate-400 transition group-hover:text-slate-700" />
      </div>

      <p className="mt-5 text-[15px] leading-7 text-slate-600">{subject.description}</p>

      <SubjectProgressMeter subject={subject} />
    </Link>
  );
}
