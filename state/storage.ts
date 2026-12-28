import { isDateKey } from "@/lib/dates";
import { MAX_REAIS } from "@/lib/money";
import { cleanName, findByName } from "./reducer";
import {
  PALETTE_SIZE,
  defaultUi,
  emptyData,
  type AppData,
  type CompanyId,
  type DateKey,
  type UiPrefs,
} from "./types";

export const DATA_KEY = "diarias.v1";
export const UI_KEY = "diarias.ui";

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

const isId = (v: unknown): v is CompanyId =>
  typeof v === "string" && /^[A-Za-z0-9_-]{1,64}$/.test(v) && v !== "all" && v !== "__proto__";

const cleanMoney = (v: unknown): number | null =>
  typeof v === "number" && v >= 0 && v <= MAX_REAIS ? Math.round(v * 100) / 100 : null;

/** Valida qualquer JSON e descarta o que for inválido. Null se não for um AppData. */
export const sanitizeData = (raw: unknown): AppData | null => {
  if (!isObject(raw) || raw.version !== 1 || !Array.isArray(raw.companies)) return null;
  const data = emptyData();

  for (const c of raw.companies as unknown[]) {
    if (!isObject(c) || !isId(c.id) || typeof c.name !== "string") continue;
    const name = cleanName(c.name);
    if (!name || findByName(data.companies, name) || data.companies.some((x) => x.id === c.id))
      continue;
    const color = c.colorIndex;
    data.companies.push({
      id: c.id,
      name,
      colorIndex:
        typeof color === "number" && Number.isInteger(color) && color >= 0 && color < PALETTE_SIZE
          ? color
          : data.companies.length % PALETTE_SIZE,
      rate: cleanMoney(c.rate) ?? 0,
    });
  }

  const known = new Set(data.companies.map((c) => c.id));
  const readIds = (map: unknown, allowed: (date: DateKey, id: CompanyId) => boolean) => {
    const out: Record<DateKey, CompanyId[]> = {};
    if (!isObject(map)) return out;
    for (const [date, ids] of Object.entries(map)) {
      if (!isDateKey(date) || !Array.isArray(ids)) continue;
      const valid = [...new Set(ids as unknown[])].filter(
        (id): id is CompanyId => typeof id === "string" && allowed(date, id),
      );
      if (valid.length) out[date] = valid;
    }
    return out;
  };
  const inDay = (date: DateKey, id: CompanyId) => data.days[date]?.includes(id) ?? false;

  data.days = readIds(raw.days, (_date, id) => known.has(id));
  data.paid = readIds(raw.paid, inDay);

  if (isObject(raw.values)) {
    for (const [date, byCompany] of Object.entries(raw.values)) {
      if (!isDateKey(date) || !isObject(byCompany)) continue;
      const valid: Record<CompanyId, number> = {};
      for (const [id, v] of Object.entries(byCompany)) {
        const value = cleanMoney(v);
        if (value !== null && inDay(date, id)) valid[id] = value;
      }
      if (Object.keys(valid).length) data.values[date] = valid;
    }
  }
  return data;
};

export const parseData = (text: string): AppData | null => {
  try {
    return sanitizeData(JSON.parse(text));
  } catch {
    return null;
  }
};

/**
 * Importar substitui tudo, então exige o arquivo completo. A leitura do aparelho
 * é mais tolerante, para aproveitar o que ainda for válido.
 */
export const parseBackup = (text: string): AppData | null => {
  try {
    const raw: unknown = JSON.parse(text);
    const complete =
      isObject(raw) && isObject(raw.days) && isObject(raw.paid) && isObject(raw.values);
    return complete ? sanitizeData(raw) : null;
  } catch {
    return null;
  }
};

const read = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

const write = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
};

export const storageWorks = () => {
  try {
    localStorage.setItem("diarias.test", "1");
    localStorage.removeItem("diarias.test");
    return true;
  } catch {
    return false;
  }
};

export const loadData = () => parseData(read(DATA_KEY) ?? "") ?? emptyData();
export const saveData = (data: AppData) => write(DATA_KEY, data);

export const loadUi = (data: AppData): UiPrefs => {
  const ui = defaultUi();
  try {
    const raw: unknown = JSON.parse(read(UI_KEY) ?? "null");
    if (!isObject(raw)) return ui;
    if (raw.view === "summary") ui.view = "summary";
    if (raw.period === "year" || raw.period === "all") ui.period = raw.period;
    const company = data.companies.find((c) => c.id === raw.filter);
    if (company) ui.filter = company.id;
  } catch {
    // Preferências corrompidas: usa o padrão.
  }
  return ui;
};
export const saveUi = (ui: UiPrefs) => write(UI_KEY, ui);
