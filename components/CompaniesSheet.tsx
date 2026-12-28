"use client";

import { useState } from "react";
import { MONEY_ERROR, formatInput, parseMoney, toCents } from "@/lib/money";
import { colorVar } from "@/lib/palette";
import { nDays } from "@/lib/text";
import { cleanName, findByName } from "@/state/reducer";
import { listEntries, summarize } from "@/state/selectors";
import { useStore } from "@/state/store";
import { NAME_MAX, type Company } from "@/state/types";
import { CompanyForm } from "./CompanyForm";
import { ConfirmButton } from "./ConfirmButton";
import { Sheet } from "./Sheet";

const rateText = (rate: number) => (rate > 0 ? formatInput(toCents(rate)) : "");

function CompanyEditor({ company }: { company: Company }) {
  const { state, dispatch, notify } = useStore();
  const [name, setName] = useState(company.name);
  const [rate, setRate] = useState(rateText(company.rate));
  /** Null = padrão: marcada quando o valor digitado é diferente do salvo. */
  const [apply, setApply] = useState<boolean | null>(null);

  const totals = summarize(listEntries(state.data, company.id));
  const money = parseMoney(rate);
  const typedRate = money.kind === "ok" ? money.value : 0;
  const applyChecked = apply ?? typedRate !== company.rate;

  const save = () => {
    const clean = cleanName(name);
    if (!clean) return notify("Digite o nome da empresa");
    if (money.kind === "invalid") return notify(MONEY_ERROR);
    const clash = findByName(state.data.companies, clean);
    if (clash && clash.id !== company.id) return notify(`${clash.name} já está cadastrada`);
    dispatch({
      type: "saveCompany", id: company.id, name: clean, rate: typedRate, applyToDue: applyChecked,
    });
    setName(clean);
    setRate(rateText(typedRate));
    setApply(null);
    notify(`Empresa salva: ${clean}`);
  };

  return (
    <li>
      <form
        className="entry"
        style={colorVar(company.colorIndex)}
        aria-label={company.name}
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <div className="row">
          <span className="dot" aria-hidden="true" />
          <span className="grow ellipsis strong">{company.name}</span>
          <span className="muted num">{nDays(totals.days)}</span>
        </div>
        <div className="fields">
          <label>
            Nome
            <input
              value={name} maxLength={NAME_MAX} autoComplete="off"
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label>
            Valor da diária
            <input
              value={rate} inputMode="decimal" placeholder="R$ 0,00" autoComplete="off"
              onChange={(e) => setRate(e.target.value)}
            />
          </label>
        </div>
        {totals.dueDays > 0 && (
          <label className="checkbox">
            <input type="checkbox" checked={applyChecked} onChange={(e) => setApply(e.target.checked)} />
            {totals.dueDays === 1
              ? "Aplicar o valor ao dia ainda não recebido"
              : `Aplicar o valor aos ${totals.dueDays} dias ainda não recebidos`}
          </label>
        )}
        <div className="row">
          <button type="submit" className="btn btn-primary grow">Salvar</button>
          <ConfirmButton
            className="btn btn-danger-outline grow"
            armedClassName="btn btn-danger grow"
            confirmLabel={totals.days ? `Apagar com ${nDays(totals.days)}?` : "Apagar mesmo?"}
            onConfirm={() => {
              dispatch({ type: "deleteCompany", id: company.id });
              notify(`Empresa excluída: ${company.name}`);
            }}
          >
            Excluir
          </ConfirmButton>
        </div>
      </form>
    </li>
  );
}

export function CompaniesSheet() {
  const { state } = useStore();
  return (
    <Sheet title="Empresas">
      {state.data.companies.length > 0 && (
        <ul className="list">
          {state.data.companies.map((c) => (
            <CompanyEditor key={c.id} company={c} />
          ))}
        </ul>
      )}
      <section className="stack">
        <h3 className="section-title">Nova empresa</h3>
        <CompanyForm submitLabel="Adicionar empresa" />
      </section>
    </Sheet>
  );
}
