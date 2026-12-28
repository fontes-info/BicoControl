"use client";

import { useStore } from "@/state/store";

export function StatusPill() {
  const { storageOk } = useStore();
  return (
    <span className={`status ${storageOk ? "" : "status-error"}`} role="status">
      <span className="status-dot" aria-hidden="true" />
      {storageOk ? "Salvo neste aparelho" : "Não está salvando"}
    </span>
  );
}
