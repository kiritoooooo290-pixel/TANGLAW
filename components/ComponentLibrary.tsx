"use client";

import { BatteryCharging, Cable, Power, SquareStack, Zap } from "lucide-react";

const components = [
  { type: "Voltage Source", icon: BatteryCharging },
  { type: "Resistor", icon: SquareStack },
  { type: "Wire", icon: Cable },
  { type: "Ground", icon: Power },
  { type: "Switch", icon: Zap },
];

export function ComponentLibrary({ onAddComponent }: { onAddComponent: (type: string) => void }) {
  return (
    <div className="space-y-3">
      {components.map(({ type, icon: Icon }) => (
        <button
          key={type}
          type="button"
          onClick={() => onAddComponent(type)}
          className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white p-3 text-left shadow-sm transition hover:border-sky-300 hover:bg-sky-50"
        >
          <div className="flex items-center gap-3">
            <span className="rounded-lg bg-slate-100 p-2 text-slate-700"><Icon className="h-4 w-4" /></span>
            <span className="font-medium text-slate-800">{type}</span>
          </div>
          <span className="text-xs text-slate-500">Add</span>
        </button>
      ))}
    </div>
  );
}
