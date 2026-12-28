"use client";

import { capitalize, periodLabel, periodPrefix, shiftMonth } from "@/lib/dates";
import { formatBRL } from "@/lib/money";
import { nDays } from "@/lib/text";
import { hasMoney, listEntries, summarize } from "@/state/selectors";
import { useStore } from "@/state/store";
import { ByCompany } from "./ByCompany";
import { ConfirmButton } from "./ConfirmButton";
import { DaysList } from "./DaysList";
import { Hero } from "./Hero";
import { MonthBar } from "./MonthBar";
import { PeriodSwitch } from "./PeriodSwitch";

export function SummaryView() {
  const { state, dispatch, openSheet, notify } = useStore();
  const { data, ui, cursor } = state;
  const entries = listEntries(data, ui.filter, periodPrefix(ui.period, cursor));
  const totals = summarize(entries);
  const due = entries.filter((e) => !e.paid);
  const amount = hasMoney(data) ? ` · ${formatBRL(totals.due)}` : "";

  return (
    <>
      <PeriodSwitch />
      {ui.period !== "all" && (
        <MonthBar
          title={capitalize(periodLabel(ui.period, cursor))}
          unit={ui.period === "month" ? "mês" : "ano"}
          onShift={(delta) =>
            dispatch({
              type: "setCursor",
              cursor: shiftMonth(cursor, ui.period === "month" ? delta : delta * 12),
            })
          }
        />
      )}
      <Hero totals={totals} />
      {ui.filter === "all" && data.companies.length >= 2 && <ByCompany entries={entries} />}
      <DaysList entries={entries} />

      <div className="stack">
        {due.length > 0 && (
          <ConfirmButton
            // Trocar filtro ou período cancela a confirmação pendente.
            key={`${ui.filter}|${periodPrefix(ui.period, cursor)}`}
            className="btn btn-primary"
            armedClassName="btn btn-paid"
            confirmLabel={`Confirmar: ${nDays(totals.dueDays)}${amount}`}
            onConfirm={() => {
              dispatch({ type: "payEntries", entries: due });
              notify(
                totals.dueDays === 1
                  ? "1 dia marcado como recebido"
                  : `${totals.dueDays} dias marcados como recebidos`,
              );
            }}
          >
            Marcar {nDays(totals.dueDays)} como {totals.dueDays === 1 ? "recebido" : "recebidos"}
            {amount}
          </ConfirmButton>
        )}
        <button type="button" className="btn" onClick={() => openSheet({ type: "report" })}>
          Gerar relatório para copiar
        </button>
        <button type="button" className="btn btn-link" onClick={() => openSheet({ type: "backup" })}>
          Backup dos dados
        </button>
      </div>
    </>
  );
}
