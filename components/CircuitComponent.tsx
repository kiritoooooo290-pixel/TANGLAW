import { CircuitBoard, Cpu, Power, SwitchCamera, Zap } from "lucide-react";
import type { CircuitComponent as CircuitComponentType } from "@/lib/types";

export function CircuitComponent({ component }: { component: CircuitComponentType }) {
  const iconMap = {
    "Voltage Source": <CircuitBoard className="h-4 w-4" />,
    Resistor: <Cpu className="h-4 w-4" />,
    Wire: <Zap className="h-4 w-4" />,
    Ground: <Power className="h-4 w-4" />,
    Switch: <SwitchCamera className="h-4 w-4" />,
  };

  return (
    <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3">
      <div className="flex items-center gap-2 text-slate-700">
        {iconMap[component.type]}
        <div>
          <div className="text-[10px] uppercase tracking-[0.14em] text-slate-500">{component.type}</div>
          <div className="text-sm font-semibold text-slate-800">{component.label}</div>
        </div>
      </div>
      <div className="text-right text-sm font-medium text-slate-700">
        {component.value} {component.unit}
      </div>
    </div>
  );
}
