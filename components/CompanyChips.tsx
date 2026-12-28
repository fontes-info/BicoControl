"use client";

import { colorVar } from "@/lib/palette";
import { useStore } from "@/state/store";

export function CompanyChips() {
  const { state, dispatch, openSheet } = useStore();
  const { filter } = state.ui;
  return (
    <div className="chips" role="group" aria-label="Filtrar por empresa">
      <button
        type="button"
        className="chip"
        aria-pressed={filter === "all"}
        onClick={() => dispatch({ type: "setFilter", filter: "all" })}
      >
        Todas
      </button>
      {state.data.companies.map((c) => (
        <button
          key={c.id}
          type="button"
          className="chip"
          aria-pressed={filter === c.id}
          onClick={() => dispatch({ type: "setFilter", filter: c.id })}
        >
          <span className="dot" style={colorVar(c.colorIndex)} aria-hidden="true" />
          <span className="ellipsis">{c.name}</span>
        </button>
      ))}
      <button type="button" className="chip chip-add" onClick={() => openSheet({ type: "companies" })}>
        + Empresas
      </button>
    </div>
  );
}
