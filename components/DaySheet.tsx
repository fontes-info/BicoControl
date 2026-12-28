"use client";

import { useState } from "react";
import { longDate, parseKey } from "@/lib/dates";
import { MONEY_ERROR, formatInput, parseMoney } from "@/lib/money";
import { colorVar } from "@/lib/palette";
import { entryCents, isPaid } from "@/state/selectors";
import { useStore } from "@/state/store";
import type { Company, DateKey } from "@/state/types";
import { CompanyForm } from "./CompanyForm";
import { CheckIcon } from "./Icons";
import { Sheet } from "./Sheet";

function ValueInput({ date, company }: { date: DateKey; company: Company }) {
  const { state, dispatch, notify } = useStore();
  const cents = entryCents(state.data, date, company.id);
  const defined = cents > 0 || state.data.values[date]?.[company.id] !== undefined;
  const saved = defined ? formatInput(cents) : "";
  /** Texto em edição; null mostra o valor salvo. */
  const [draft, setDraft] = useState<string | null>(null);

  const commit = () => {
    if (draft === null) return;
    setDraft(null);
    if (draft === saved) return;
    const money = parseMoney(draft);
    if (money.kind === "invalid") return notify(MONEY_ERROR);
    dispatch({
      type: "setValue", date, id: company.id,
      value: money.kind === "ok" ? money.value : null,
    });
  };

  return (
    <label className="value-field">
      <span aria-hidden="true">R$</span>
      <input
        aria-label={`Valor do dia em ${company.name}, em reais`}
        inputMode="decimal"
        autoComplete="off"
        placeholder="0,00"
        value={draft ?? saved}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
        }}
      />
    </label>
  );
}

function CompanyEntry({ date, company }: { date: DateKey; company: Company }) {
  const { state, dispatch, toggleDay } = useStore();
  const worked = state.data.days[date]?.includes(company.id) ?? false;
  const paid = isPaid(state.data, date, company.id);

  return (
    <li className="entry" style={colorVar(company.colorIndex)}>
      <div className="row">
        <span className="dot" aria-hidden="true" />
        <span className="grow ellipsis strong">{company.name}</span>
        <button
          type="button"
          className={`btn btn-toggle ${worked ? "btn-company" : ""}`}
          aria-pressed={worked}
          aria-label={`${worked ? "Trabalhei" : "Marcar"} em ${company.name}`}
          onClick={() => toggleDay(date, company)}
        >
          {worked && <CheckIcon />}
          {worked ? "Trabalhei" : "Marcar"}
        </button>
      </div>
      {worked && (
        <div className="row">
          <ValueInput date={date} company={company} />
          <button
            type="button"
            className={`btn btn-toggle ${paid ? "btn-paid" : ""}`}
            aria-pressed={paid}
            aria-label={`${company.name}: ${paid ? "recebido" : "a receber"}`}
            onClick={() => dispatch({ type: "setPaid", date, id: company.id, paid: !paid })}
          >
            {paid && <CheckIcon />}
            {paid ? "Recebido" : "A receber"}
          </button>
        </div>
      )}
    </li>
  );
}

export function DaySheet({ date }: { date: DateKey }) {
  const { state, today } = useStore();
  return (
    <Sheet title={longDate(date, parseKey(today).y)}>
      {state.data.companies.length > 0 && (
        <ul className="list">
          {state.data.companies.map((c) => (
            <CompanyEntry key={c.id} date={date} company={c} />
          ))}
        </ul>
      )}
      <section className="stack">
        <h3 className="section-title">Nova empresa</h3>
        <CompanyForm submitLabel="Adicionar e marcar o dia" markDate={date} />
      </section>
    </Sheet>
  );
}
