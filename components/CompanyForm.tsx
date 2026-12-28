"use client";

import { useId, useState } from "react";
import { MONEY_ERROR, parseMoney } from "@/lib/money";
import { useStore } from "@/state/store";
import { NAME_MAX, type DateKey } from "@/state/types";

interface Props {
  submitLabel: string;
  /** Marca também este dia para a empresa criada. */
  markDate?: DateKey;
}

export function CompanyForm({ submitLabel, markDate }: Props) {
  const { addCompany, notify } = useStore();
  const [name, setName] = useState("");
  const [rate, setRate] = useState("");
  const id = useId();

  const submit = () => {
    const money = parseMoney(rate);
    if (money.kind === "invalid") return notify(MONEY_ERROR);
    if (addCompany(name, money.kind === "ok" ? money.value : 0, markDate)) {
      setName("");
      setRate("");
    }
  };

  return (
    <form
      className="stack"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <div className="fields">
        <label htmlFor={`${id}-name`}>
          Nome da empresa
          <input
            id={`${id}-name`} value={name} maxLength={NAME_MAX} autoComplete="off"
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label htmlFor={`${id}-rate`}>
          Diária (opcional)
          <input
            id={`${id}-rate`} value={rate} inputMode="decimal" placeholder="R$ 0,00" autoComplete="off"
            onChange={(e) => setRate(e.target.value)}
          />
        </label>
      </div>
      <button type="submit" className="btn btn-primary">
        {submitLabel}
      </button>
    </form>
  );
}
