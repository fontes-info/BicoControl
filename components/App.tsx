"use client";

import { useEffect, useRef } from "react";
import { StoreProvider, useStore } from "@/state/store";
import { BackupSheet } from "./BackupSheet";
import { CalendarView } from "./CalendarView";
import { CompaniesSheet } from "./CompaniesSheet";
import { DaySheet } from "./DaySheet";
import { Header } from "./Header";
import { ReportSheet } from "./ReportSheet";
import { SummaryView } from "./SummaryView";
import { TabBar } from "./TabBar";
import { Toast } from "./Toast";

function Shell() {
  const { state, sheet } = useStore();
  const main = useRef<HTMLElement>(null);
  /** Último controle focado fora das janelas, para devolver o foco ao fechar. */
  const origin = useRef<HTMLElement | null>(null);
  const isOpen = sheet !== null;

  useEffect(() => {
    if (!isOpen) return;
    const fallback = main.current;
    return () => {
      const target = origin.current?.isConnected ? origin.current : fallback;
      target?.focus({ preventScroll: true });
    };
  }, [isOpen]);

  return (
    <>
      <div
        className="shell"
        inert={isOpen}
        onFocus={(e) => (origin.current = e.target)}
        // O Safari não foca botões ao tocar, então o clique também conta.
        onClickCapture={(e) => {
          const button = (e.target as Element).closest("button");
          if (button) origin.current = button;
        }}
      >
        <Header />
        <main ref={main} className="column main" tabIndex={-1}>
          {state.ui.view === "calendar" ? <CalendarView /> : <SummaryView />}
        </main>
        <TabBar />
      </div>
      {sheet?.type === "day" && <DaySheet date={sheet.date} />}
      {sheet?.type === "companies" && <CompaniesSheet />}
      {sheet?.type === "report" && <ReportSheet />}
      {sheet?.type === "backup" && <BackupSheet />}
      <Toast />
    </>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}
