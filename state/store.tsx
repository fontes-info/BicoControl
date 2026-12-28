"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
} from "react";
import { parseKey, shortDate, todayKey } from "@/lib/dates";
import { cleanName, findByName, reducer, type Action } from "./reducer";
import { DATA_KEY, loadData, loadUi, saveData, saveUi, storageWorks } from "./storage";
import type { Company, DateKey, State } from "./types";

export type SheetState =
  | { type: "day"; date: DateKey }
  | { type: "companies" }
  | { type: "report" }
  | { type: "backup" };

export interface ToastMessage {
  id: number;
  text: string;
}

interface Store {
  state: State;
  dispatch: Dispatch<Action>;
  today: DateKey;
  storageOk: boolean;
  sheet: SheetState | null;
  openSheet: (sheet: SheetState) => void;
  closeSheet: () => void;
  toast: ToastMessage | null;
  notify: (text: string) => void;
  toggleDay: (date: DateKey, company: Company) => void;
  /** Cria a empresa (ou reaproveita a de mesmo nome). False se o nome estiver vazio. */
  addCompany: (name: string, rate: number, markDate?: DateKey) => boolean;
}

const StoreContext = createContext<Store | null>(null);

export const useStore = () => {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useStore precisa estar dentro de StoreProvider");
  return store;
};

const init = (): State => {
  const data = loadData();
  const { y, m } = parseKey(todayKey());
  return { data, ui: loadUi(data), cursor: { y, m } };
};

const newId = () =>
  `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

/** Data de hoje, atualizada quando o app volta ao primeiro plano ou vira o dia. */
const useToday = () => {
  const [today, setToday] = useState(() => todayKey());
  useEffect(() => {
    const refresh = () => setToday(todayKey());
    const timer = setInterval(refresh, 60_000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  return today;
};

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, init);
  const [storageOk, setStorageOk] = useState(storageWorks);
  const [sheet, setSheet] = useState<SheetState | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const today = useToday();
  const { data, ui } = state;

  const savedData = useRef(data);
  useEffect(() => {
    if (savedData.current === data) return;
    savedData.current = data;
    setStorageOk(saveData(data));
  }, [data]);

  useEffect(() => {
    saveUi(ui);
  }, [ui]);

  // Outra aba alterou os dados: acompanha, para uma não sobrescrever a outra.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== DATA_KEY && e.key !== null) return;
      const loaded = loadData();
      savedData.current = loaded;
      dispatch({ type: "replaceData", data: loaded });
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(timer);
  }, [toast]);

  const notify = useCallback((text: string) => setToast({ id: Date.now(), text }), []);

  // Pede ao navegador para não descartar os dados, uma vez, na primeira marcação.
  const askedPersist = useRef(false);
  const requestPersist = useCallback(() => {
    if (askedPersist.current) return;
    askedPersist.current = true;
    navigator.storage?.persist?.().catch(() => {});
  }, []);

  const toggleDay = useCallback(
    (date: DateKey, company: Company) => {
      const marked = data.days[date]?.includes(company.id);
      dispatch({ type: "toggle", date, id: company.id });
      notify(`${marked ? "Desmarcado" : "Marcado"}: ${company.name} · ${shortDate(date)}`);
      if (!marked) requestPersist();
    },
    [data.days, notify, requestPersist],
  );

  const addCompany = useCallback(
    (rawName: string, rate: number, markDate?: DateKey) => {
      const name = cleanName(rawName);
      if (!name) {
        notify("Digite o nome da empresa");
        return false;
      }
      const existing = findByName(data.companies, name);
      dispatch({ type: "addCompany", id: newId(), name, rate, markDate });
      if (markDate) {
        requestPersist();
        notify(`Marcado: ${existing?.name ?? name} · ${shortDate(markDate)}`);
      } else {
        notify(existing ? `${existing.name} já está cadastrada` : `Empresa adicionada: ${name}`);
      }
      return true;
    },
    [data.companies, notify, requestPersist],
  );

  const closeSheet = useCallback(() => setSheet(null), []);

  const store = useMemo(
    () => ({
      state, dispatch, today, storageOk, sheet, openSheet: setSheet, closeSheet,
      toast, notify, toggleDay, addCompany,
    }),
    [state, today, storageOk, sheet, closeSheet, toast, notify, toggleDay, addCompany],
  );
  return <StoreContext value={store}>{children}</StoreContext>;
}
