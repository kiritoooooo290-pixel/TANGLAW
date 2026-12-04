"use client";

import { Trash2 } from "lucide-react";
import type { CircuitComponent } from "@/lib/types";

export function PropertiesPanel({
  component,
  onChange,
  onDelete,
}: {
  component: CircuitComponent | null;
  onChange: (field: "label" | "value", value: string | number) => void;
  onDelete: () => void;
}) {
  if (!component) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-4 text-sm text-slate-500">
        Select a component to edit its properties.
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <div className="text-xs uppercase tracking-[0.14em] text-slate-500">Component</div>
        <div className="mt-2 text-lg font-semibold text-slate-900">{component.label}</div>
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-slate-700">Label</label>
        <input
          value={component.label}
          onChange={(event) => onChange("label", event.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 outline-none ring-0 focus:border-sky-400"
        />
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-slate-700">{component.type === "Voltage Source" ? "Voltage" : component.type === "Resistor" ? "Resistance" : "Value"}</label>
        <div className="flex items-center gap-2">
          <input
            type="number"
            value={component.value}
            onChange={(event) => onChange("value", Number(event.target.value))}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 outline-none ring-0 focus:border-sky-400"
          />
          <span className="min-w-12 text-right text-sm text-slate-500">{component.unit}</span>
        </div>
      </div>

      <div className="flex gap-3">
        <button type="button" className="flex-1 rounded-full bg-sky-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-sky-700">Apply</button>
        <button type="button" onClick={onDelete} className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
          <Trash2 className="h-4 w-4" /> Delete
        </button>
      </div>
    </div>
  );
}
