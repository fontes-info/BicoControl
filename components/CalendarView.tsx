"use client";

import { MONTHS, capitalize, parseKey, periodPrefix, shiftMonth } from "@/lib/dates";
import { formatBRL } from "@/lib/money";
import { hasMoney, listEntries, summarize, targetCompany } from "@/state/selectors";
import { useStore } from "@/state/store";
import type { DateKey } from "@/state/types";
import { CalendarGrid } from "./CalendarGrid";
import { CompanyForm } from "./CompanyForm";
import { MonthBar } from "./MonthBar";

export function CalendarView() {
  const { state, dispatch, today, toggleDay, openSheet } = useStore();
  const { data, ui, cursor } = state;
  const now = parseKey(today);
  const isCurrentMonth = cursor.y === now.y && cursor.m === now.m;

  const all = summarize(listEntries(data, ui.filter));
  const month = summarize(listEntries(data, ui.filter, periodPrefix("month", cursor)));
  const todayMarked = listEntries(data, ui.filter, today).length > 0;
  const target = targetCompany(data, ui.filter);

  const select = (date: DateKey) =>
    target ? toggleDay(date, target) : openSheet({ type: "day", date });

  const hint = target
    ? `Toque num dia para marcar ou desmarcar ${target.name}. Valor e recebimento ficam no Resumo, tocando no dia.`
    : data.companies.length
      ? "Toque num dia para escolher as empresas. Para marcar com um toque só, filtre uma empresa acima."
      : "Toque num dia para cadastrar uma empresa e já marcar o dia.";

  return (
    <>
      {data.companies.length === 0 && (
        <section className="card stack">
          <h2 className="card-title">Primeira empresa</h2>
          <p className="muted">Cadastre onde você trabalha e comece a marcar os dias.</p>
          <CompanyForm submitLabel="Adicionar empresa" />
          <button type="button" className="btn btn-link" onClick={() => openSheet({ type: "backup" })}>
            Já tenho um backup
          </button>
        </section>
      )}

      <MonthBar
        title={`${capitalize(MONTHS[cursor.m - 1])} ${cursor.y}`}
        unit="mês"
        onShift={(delta) => dispatch({ type: "setCursor", cursor: shiftMonth(cursor, delta) })}
        onToday={
          isCurrentMonth
            ? undefined
            : () => dispatch({ type: "setCursor", cursor: { y: now.y, m: now.m } })
        }
      />

      <dl className="stats">
        <div className="card stat">
          <dd>{month.days}</dd>
          <dt>{month.days === 1 ? "dia" : "dias"} no mês</dt>
        </div>
        <div className="card stat">
          <dd>{all.days}</dd>
          <dt>{all.days === 1 ? "dia" : "dias"} no total</dt>
        </div>
      </dl>

      {hasMoney(data) && (
        <p className="money-line">
          <span>A receber <strong>{formatBRL(all.due)}</strong></span>
          <span aria-hidden="true">·</span>
          <span>Recebido <strong>{formatBRL(all.received)}</strong></span>
        </p>
      )}

      <CalendarGrid onSelect={select} />
      <p className="muted hint">{hint}</p>
      <button
        type="button"
        className={`btn ${todayMarked ? "" : "btn-primary"}`}
        onClick={() => select(today)}
      >
        {todayMarked ? "Hoje marcado · toque para alterar" : "Marcar hoje"}
      </button>
    </>
  );
}
