import { toCents } from "@/lib/money";
import type { AppData, CompanyId, DateKey, Filter } from "./types";

export interface Entry {
  date: DateKey;
  companyId: CompanyId;
  cents: number;
  paid: boolean;
}

export interface Totals {
  /** Datas distintas. */
  days: number;
  total: number;
  received: number;
  due: number;
  /** Datas distintas com algo a receber. */
  dueDays: number;
}

/** Valor da entrada em centavos: fixado no dia, senão o da empresa, senão 0. */
export const entryCents = (data: AppData, date: DateKey, id: CompanyId) =>
  toCents(data.values[date]?.[id] ?? data.companies.find((c) => c.id === id)?.rate ?? 0);

export const isPaid = (data: AppData, date: DateKey, id: CompanyId) =>
  data.paid[date]?.includes(id) ?? false;

/** Entradas visíveis em ordem de data; no mesmo dia, na ordem das empresas. */
export const listEntries = (data: AppData, filter: Filter, prefix = ""): Entry[] =>
  (Object.keys(data.days) as DateKey[])
    .filter((date) => date.startsWith(prefix))
    .sort()
    .flatMap((date) =>
      data.companies
        .filter((c) => (filter === "all" || filter === c.id) && data.days[date].includes(c.id))
        .map((c) => ({
          date,
          companyId: c.id,
          cents: entryCents(data, date, c.id),
          paid: isPaid(data, date, c.id),
        })),
    );

export const summarize = (entries: Entry[]): Totals => {
  let total = 0;
  let received = 0;
  const days = new Set<string>();
  const dueDays = new Set<string>();
  for (const e of entries) {
    days.add(e.date);
    total += e.cents;
    if (e.paid) received += e.cents;
    else dueDays.add(e.date);
  }
  return { days: days.size, total, received, due: total - received, dueDays: dueDays.size };
};

export const groupBy = <T, K>(items: T[], key: (item: T) => K) => {
  const map = new Map<K, T[]>();
  for (const item of items) {
    const k = key(item);
    const group = map.get(k);
    if (group) group.push(item);
    else map.set(k, [item]);
  }
  return map;
};

/** As áreas de dinheiro só aparecem quando existe algum valor. */
export const hasMoney = (data: AppData) =>
  data.companies.some((c) => c.rate > 0) ||
  Object.values(data.values).some((v) => Object.values(v).some((n) => n > 0));

/** Empresa que o toque no dia marca direto, ou null se deve abrir a janela. */
export const targetCompany = (data: AppData, filter: Filter) =>
  filter !== "all"
    ? (data.companies.find((c) => c.id === filter) ?? null)
    : data.companies.length === 1
      ? data.companies[0]
      : null;
