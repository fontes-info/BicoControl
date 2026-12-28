"use client";

import { useRef } from "react";
import { buildReport } from "@/lib/report";
import { useStore } from "@/state/store";
import { Sheet } from "./Sheet";

export function ReportSheet() {
  const { state, notify } = useStore();
  const { data, ui, cursor } = state;
  const area = useRef<HTMLTextAreaElement>(null);
  const text = buildReport(data, ui.filter, ui.period, cursor);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      notify("Relatório copiado");
    } catch {
      area.current?.focus();
      area.current?.select();
      notify("Texto selecionado. Copie manualmente");
    }
  };

  return (
    <Sheet title="Relatório">
      <textarea
        ref={area}
        className="report"
        readOnly
        value={text}
        rows={Math.min(16, text.split("\n").length + 1)}
        aria-label="Texto do relatório"
      />
      <button type="button" className="btn btn-primary" onClick={copy}>
        Copiar texto
      </button>
    </Sheet>
  );
}
