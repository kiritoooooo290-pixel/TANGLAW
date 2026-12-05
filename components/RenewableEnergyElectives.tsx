"use client";

import { useState } from "react";

const electives = ["Electives 1", "Electives 2"] as const;

export function RenewableEnergyElectives() {
  const [selectedElective, setSelectedElective] = useState<(typeof electives)[number]>(electives[0]);

  return (
    <section className="mt-8" aria-label="Renewable Energy electives">
      <div role="tablist" aria-label="Renewable Energy electives" className="flex flex-wrap gap-3 border-b border-slate-200">
        {electives.map((elective) => (
          <button
            key={elective}
            id={`tab-${elective.toLowerCase().replaceAll(" ", "-")}`}
            type="button"
            role="tab"
            aria-selected={selectedElective === elective}
            aria-controls="renewable-elective-content"
            onClick={() => setSelectedElective(elective)}
            className={`border-b-2 px-4 py-3 text-sm font-medium transition ${
              selectedElective === elective
                ? "border-sky-600 text-sky-700"
                : "border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800"
            }`}
          >
            {elective}
          </button>
        ))}
      </div>
      <div
        id="renewable-elective-content"
        role="tabpanel"
        aria-labelledby={`tab-${selectedElective.toLowerCase().replaceAll(" ", "-")}`}
        className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center"
      >
        <h2 className="text-lg font-semibold text-slate-800">{selectedElective}</h2>
        <p className="mt-2 text-sm text-slate-600">Lessons for this elective are coming soon.</p>
      </div>
    </section>
  );
}
