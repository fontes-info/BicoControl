"use client";

import { periodLabel } from "@/lib/dates";
import { formatBRL } from "@/lib/money";
import { hasMoney, type Totals } from "@/state/selectors";
import { useStore } from "@/state/store";
import { Tally } from "./Tally";

export function Hero({ totals }: { totals: Totals }) {
  const { state, openSheet } = useStore();
  const { data, ui, cursor } = state;
  const company = data.companies.find((c) => c.id === ui.filter);
  const money: [string, number][] = [
    ["Total", totals.total],
    ["Recebido", totals.received],
    ["A receber", totals.due],
  ];

  return (
    <section className="card hero">
      <h2 className="section-title">Dias trabalhados</h2>
      <p className="hero-number">{totals.days}</p>
      <p className="muted">
        {company?.name ?? "Todas as empresas"} · em {periodLabel(ui.period, cursor)}
      </p>
      <Tally count={totals.days} />
      {hasMoney(data) ? (
        <dl className="hero-money">
          {money.map(([label, cents]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{formatBRL(cents)}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <button type="button" className="btn" onClick={() => openSheet({ type: "companies" })}>
          Definir valor da diária
        </button>
      )}
    </section>
  );
}
