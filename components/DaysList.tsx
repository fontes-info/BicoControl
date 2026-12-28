"use client";

import { MONTHS, WEEKDAYS, capitalize, longDate, parseKey, weekday } from "@/lib/dates";
import { nDays } from "@/lib/text";
import { groupBy, type Entry } from "@/state/selectors";
import { useStore } from "@/state/store";
import { Dots } from "./Dots";
import { CheckIcon } from "./Icons";

export function DaysList({ entries }: { entries: Entry[] }) {
  const { state, openSheet } = useStore();
  const byDate = [...groupBy(entries, (e) => e.date)].reverse();
  const byMonth = [...groupBy(byDate, ([date]) => date.slice(0, 7))];

  return (
    <section className="stack">
      <h2 className="section-title">Dias trabalhados</h2>
      {byMonth.length === 0 && <p className="card muted">Nenhum dia registrado neste período.</p>}
      {byMonth.map(([month, days], index) => {
        const { y, m } = parseKey(month);
        return (
          <details key={month} className="card month" open={index === 0}>
            <summary>
              <span className="grow strong">{capitalize(MONTHS[m - 1])} {y}</span>
              <span className="muted num">{nDays(days.length)}</span>
            </summary>
            <div className="day-list">
              {days.map(([date, own]) => {
                const { d } = parseKey(date);
                const companies = state.data.companies.filter((c) =>
                  own.some((e) => e.companyId === c.id),
                );
                const paid = own.every((e) => e.paid);
                return (
                  <button
                    key={date}
                    type="button"
                    className="day-chip"
                    aria-label={`${longDate(date)}, ${companies.map((c) => c.name).join(" e ")}, ${paid ? "recebido" : "a receber"}`}
                    onClick={() => openSheet({ type: "day", date })}
                  >
                    <span className="muted">{WEEKDAYS[weekday(y, m, d)]}</span>
                    <span className="strong num">{d}</span>
                    <Dots companies={companies} />
                    {paid && <span className="paid-mark"><CheckIcon /></span>}
                  </button>
                );
              })}
            </div>
          </details>
        );
      })}
    </section>
  );
}
