"use client";

import { BatteryCharging, Circle, Power, Zap } from "lucide-react";
import type { CircuitComponent } from "@/lib/types";

export function SimulatorCanvas({ components, selectedId, onSelect }: { components: CircuitComponent[]; selectedId?: string; onSelect: (id: string) => void }) {
  return (
    <div className="relative h-[420px] overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-4">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(14,165,233,0.08),_transparent_60%)]" />

      {components.map((component) => {
        const isSelected = component.id === selectedId;
        const label = component.type === "Voltage Source" ? <BatteryCharging className="h-5 w-5" /> : component.type === "Resistor" ? <Circle className="h-5 w-5" /> : component.type === "Ground" ? <Power className="h-5 w-5" /> : component.type === "Switch" ? <Zap className="h-5 w-5" /> : <span className="text-xs font-semibold uppercase">Wire</span>;

        return (
          <button
            key={component.id}
            type="button"
            onClick={() => onSelect(component.id)}
            className={`absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border text-slate-700 transition ${isSelected ? "border-sky-400 bg-sky-50 shadow-md" : "border-slate-200 bg-white"}`}
            style={{ left: `${component.x}px`, top: `${component.y}px`, width: 96, height: 56 }}
          >
            <div className="flex items-center gap-2">
              {label}
              <div className="text-left">
                <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">{component.type}</div>
                <div className="text-sm font-semibold">{component.label}</div>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
