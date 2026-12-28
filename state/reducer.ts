import {
  NAME_MAX,
  PALETTE_SIZE,
  type AppData,
  type Company,
  type CompanyId,
  type Cursor,
  type DateKey,
  type Filter,
  type Period,
  type State,
  type View,
} from "./types";

export type Action =
  | { type: "toggle"; date: DateKey; id: CompanyId }
  | { type: "setPaid"; date: DateKey; id: CompanyId; paid: boolean }
  /** `value: null` volta ao valor da empresa. */
  | { type: "setValue"; date: DateKey; id: CompanyId; value: number | null }
  | { type: "payEntries"; entries: { date: DateKey; companyId: CompanyId }[] }
  /** Se o nome já existir, usa a empresa existente. `markDate` marca o dia junto. */
  | { type: "addCompany"; id: CompanyId; name: string; rate: number; markDate?: DateKey }
  | { type: "saveCompany"; id: CompanyId; name: string; rate: number; applyToDue: boolean }
  | { type: "deleteCompany"; id: CompanyId }
  | { type: "replaceData"; data: AppData }
  | { type: "setView"; view: View }
  | { type: "setFilter"; filter: Filter }
  | { type: "setPeriod"; period: Period }
  | { type: "setCursor"; cursor: Cursor };

export const cleanName = (name: string) =>
  name.replace(/\s+/g, " ").trim().slice(0, NAME_MAX).trim();

const sameName = (a: string, b: string) =>
  a.toLocaleLowerCase("pt-BR") === b.toLocaleLowerCase("pt-BR");

export const findByName = (companies: Company[], name: string) =>
  companies.find((c) => sameName(c.name, cleanName(name)));

const nextColor = (companies: Company[]) => {
  const used = new Set(companies.map((c) => c.colorIndex));
  for (let i = 0; i < PALETTE_SIZE; i++) if (!used.has(i)) return i;
  return companies.length % PALETTE_SIZE;
};

/** Copia os três mapas para poderem ser alterados com segurança. */
const draftOf = (data: AppData): AppData => ({
  ...data,
  days: { ...data.days },
  paid: { ...data.paid },
  values: { ...data.values },
});

const addTo = (map: Record<DateKey, CompanyId[]>, date: DateKey, id: CompanyId) => {
  if (!map[date]?.includes(id)) map[date] = [...(map[date] ?? []), id];
};

const removeFrom = (map: Record<DateKey, CompanyId[]>, date: DateKey, id: CompanyId) => {
  if (!map[date]) return;
  const rest = map[date].filter((x) => x !== id);
  if (rest.length) map[date] = rest;
  else delete map[date];
};

const pin = (d: AppData, date: DateKey, id: CompanyId, value: number) => {
  d.values[date] = { ...d.values[date], [id]: value };
};

const unpin = (d: AppData, date: DateKey, id: CompanyId) => {
  if (!d.values[date]) return;
  const rest = { ...d.values[date] };
  delete rest[id];
  if (Object.keys(rest).length) d.values[date] = rest;
  else delete d.values[date];
};

const hasEntry = (data: AppData, date: DateKey, id: CompanyId) =>
  data.days[date]?.includes(id) ?? false;

const rateOf = (data: AppData, id: CompanyId) =>
  data.companies.find((c) => c.id === id)?.rate ?? 0;

const mark = (d: AppData, date: DateKey, id: CompanyId) => {
  if (hasEntry(d, date, id)) return;
  addTo(d.days, date, id);
  const rate = rateOf(d, id);
  if (rate > 0) pin(d, date, id, rate);
};

const unmark = (d: AppData, date: DateKey, id: CompanyId) => {
  removeFrom(d.days, date, id);
  removeFrom(d.paid, date, id);
  unpin(d, date, id);
};

const pay = (d: AppData, date: DateKey, id: CompanyId) => {
  if (!hasEntry(d, date, id)) return;
  addTo(d.paid, date, id);
  // Dia recebido nunca muda: fixa o valor que valia no momento do pagamento.
  const rate = rateOf(d, id);
  if (d.values[date]?.[id] === undefined && rate > 0) pin(d, date, id, rate);
};

const datesOf = (data: AppData, id: CompanyId) =>
  (Object.keys(data.days) as DateKey[]).filter((date) => hasEntry(data, date, id));

const saveCompany = (
  data: AppData,
  { id, name, rate, applyToDue }: { id: CompanyId; name: string; rate: number; applyToDue: boolean },
): AppData => {
  const current = data.companies.find((c) => c.id === id);
  const clean = cleanName(name);
  const clash = findByName(data.companies, clean);
  if (!current || !clean || (clash && clash.id !== id)) return data;

  const d = draftOf(data);
  d.companies = data.companies.map((c) => (c.id === id ? { ...c, name: clean, rate } : c));
  for (const date of datesOf(data, id)) {
    if (data.paid[date]?.includes(id)) {
      // Recebido sem valor fixado: congela no primeiro valor conhecido da empresa.
      const known = current.rate || rate;
      if (data.values[date]?.[id] === undefined && known > 0) pin(d, date, id, known);
    } else if (applyToDue) {
      if (rate > 0) pin(d, date, id, rate);
      else unpin(d, date, id);
    }
  }
  return d;
};

const reduceData = (data: AppData, action: Action): AppData => {
  switch (action.type) {
    case "toggle": {
      if (!data.companies.some((c) => c.id === action.id)) return data;
      const d = draftOf(data);
      if (hasEntry(data, action.date, action.id)) unmark(d, action.date, action.id);
      else mark(d, action.date, action.id);
      return d;
    }
    case "setPaid": {
      const d = draftOf(data);
      if (action.paid) pay(d, action.date, action.id);
      else removeFrom(d.paid, action.date, action.id);
      return d;
    }
    case "setValue": {
      if (!hasEntry(data, action.date, action.id)) return data;
      const d = draftOf(data);
      const value = action.value ?? (rateOf(data, action.id) || null);
      if (value === null) unpin(d, action.date, action.id);
      else pin(d, action.date, action.id, value);
      return d;
    }
    case "payEntries": {
      const d = draftOf(data);
      for (const e of action.entries) pay(d, e.date, e.companyId);
      return d;
    }
    case "addCompany": {
      const name = cleanName(action.name);
      if (!name) return data;
      const existing = findByName(data.companies, name);
      if (existing && !action.markDate) return data;
      const d = draftOf(data);
      if (!existing) {
        d.companies = [
          ...data.companies,
          { id: action.id, name, colorIndex: nextColor(data.companies), rate: action.rate },
        ];
      }
      if (action.markDate) mark(d, action.markDate, existing?.id ?? action.id);
      return d;
    }
    case "saveCompany":
      return saveCompany(data, action);
    case "deleteCompany": {
      const d = draftOf(data);
      for (const date of datesOf(data, action.id)) unmark(d, date, action.id);
      d.companies = data.companies.filter((c) => c.id !== action.id);
      return d;
    }
    case "replaceData":
      return action.data;
    default:
      return data;
  }
};

export const reducer = (state: State, action: Action): State => {
  switch (action.type) {
    case "setView":
      return { ...state, ui: { ...state.ui, view: action.view } };
    case "setFilter":
      return { ...state, ui: { ...state.ui, filter: action.filter } };
    case "setPeriod":
      return { ...state, ui: { ...state.ui, period: action.period } };
    case "setCursor":
      return { ...state, cursor: action.cursor };
  }
  const data = reduceData(state.data, action);
  if (data === state.data) return state;
  const { filter } = state.ui;
  const orphan = filter !== "all" && !data.companies.some((c) => c.id === filter);
  return { ...state, data, ui: orphan ? { ...state.ui, filter: "all" } : state.ui };
};
