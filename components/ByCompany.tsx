"use client";

import { formatBRL } from "@/lib/money";
import { colorVar } from "@/lib/palette";
import { nDays } from "@/lib/text";
import { hasMoney, summarize, type Entry } from "@/state/selectors";
import { useStore } from "@/state/store";

export function ByCompany({ entries }: { entries: Entry[] }) {
  const { state, dispatch } = useStore();
  const withMoney = hasMoney(state.data);
  const rows = state.data.companies.map((company) => ({
    company,
    totals: summarize(entries.filter((e) => e.companyId === company.id)),
  }));
  const max = Math.max(1, ...rows.map((r) => r.totals.days));

  return (
    <section className="stack">
      <h2 className="section-title">Por empresa</h2>
      <ul className="card list">
        {rows.map(({ company, totals }) => (
          <li key={company.id}>
            <button
              type="button"
              className="company-row"
              style={colorVar(company.colorIndex)}
              onClick={() => {
                dispatch({ type: "setFilter", filter: company.id });
                window.scrollTo(0, 0);
              }}
            >
              <span className="row">
                <span className="dot" aria-hidden="true" />
                <span className="grow ellipsis strong">{company.name}</span>
                <span className="num">{nDays(totals.days)}</span>
              </span>
              {withMoney && (
                <span className="row row-wrap muted">
                  <span className="num">{formatBRL(totals.total)}</span>
                  <span className="num">{formatBRL(totals.due)} a receber</span>
                </span>
              )}
              <span className="bar" aria-hidden="true">
                <span style={{ width: `${(totals.days / max) * 100}%` }} />
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p className="muted hint">
        Um dia com duas empresas conta 1 no total e 1 em cada empresa.
      </p>
    </section>
  );
}
