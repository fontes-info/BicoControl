"use client";

import { useStore } from "@/state/store";
import type { View } from "@/state/types";
import { CalendarIcon, SummaryIcon } from "./Icons";

const TABS: { view: View; label: string; icon: React.ReactNode }[] = [
  { view: "calendar", label: "Calendário", icon: <CalendarIcon /> },
  { view: "summary", label: "Resumo", icon: <SummaryIcon /> },
];

export function TabBar() {
  const { state, dispatch } = useStore();
  return (
    <nav className="tabbar" aria-label="Visões">
      <div className="column tabbar-inner">
        {TABS.map(({ view, label, icon }) => (
          <button
            key={view}
            type="button"
            className="tab"
            aria-current={state.ui.view === view ? "page" : undefined}
            onClick={() => {
              dispatch({ type: "setView", view });
              window.scrollTo(0, 0);
            }}
          >
            {icon}
            {label}
          </button>
        ))}
      </div>
    </nav>
  );
}
