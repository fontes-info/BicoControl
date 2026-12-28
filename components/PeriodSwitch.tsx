"use client";

import { useStore } from "@/state/store";
import type { Period } from "@/state/types";

const OPTIONS: [Period, string][] = [["month", "Mês"], ["year", "Ano"], ["all", "Tudo"]];

export function PeriodSwitch() {
  const { state, dispatch } = useStore();
  return (
    <div className="segmented" role="group" aria-label="Período">
      {OPTIONS.map(([period, label]) => (
        <button
          key={period}
          type="button"
          aria-pressed={state.ui.period === period}
          onClick={() => dispatch({ type: "setPeriod", period })}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
