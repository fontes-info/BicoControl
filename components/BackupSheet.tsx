"use client";

import { useState } from "react";
import { nDays, plural } from "@/lib/text";
import { parseBackup } from "@/state/storage";
import { useStore } from "@/state/store";
import type { AppData } from "@/state/types";
import { Sheet } from "./Sheet";

const describe = (data: AppData) =>
  `${plural(data.companies.length, "empresa", "empresas")} e ${nDays(Object.keys(data.days).length)}`;

export function BackupSheet() {
  const { state, dispatch, today, notify, closeSheet } = useStore();
  const [pending, setPending] = useState<AppData | null>(null);

  const exportFile = () => {
    const blob = new Blob([JSON.stringify(state.data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `bicocontrol-backup-${today}.json`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    notify("Backup exportado");
  };

  const readFile = async (file: File) => {
    const data = parseBackup(await file.text().catch(() => ""));
    setPending(data);
    if (!data) notify("Este arquivo não é um backup válido");
  };

  return (
    <Sheet title="Backup dos dados">
      <p className="muted">
        Seus dados ficam só neste aparelho. Se você limpar o navegador ou trocar de celular, só um
        backup traz tudo de volta.
      </p>
      <button type="button" className="btn btn-primary" onClick={exportFile}>
        Exportar backup
      </button>
      {pending ? (
        <div className="card stack" role="alert">
          <p>
            O arquivo tem <strong>{describe(pending)}</strong>. Importar apaga o que está neste
            aparelho agora: {describe(state.data)}.
          </p>
          <div className="row">
            <button type="button" className="btn grow" onClick={() => setPending(null)}>
              Cancelar
            </button>
            <button
              type="button"
              className="btn btn-danger grow"
              onClick={() => {
                dispatch({ type: "replaceData", data: pending });
                notify("Backup importado");
                closeSheet();
              }}
            >
              Substituir tudo
            </button>
          </div>
        </div>
      ) : (
        <label className="btn file-btn">
          Importar backup
          <input
            type="file"
            accept="application/json,.json"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) void readFile(file);
            }}
          />
        </label>
      )}
    </Sheet>
  );
}
