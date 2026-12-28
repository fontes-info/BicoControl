export type CompanyId = string;
/** Data local no formato "2026-12-04". */
export type DateKey = `${number}-${string}-${string}`;

export interface Company {
  id: CompanyId;
  name: string;
  /** Índice da paleta, 0..7. */
  colorIndex: number;
  /** Valor da diária em reais; 0 = não definido. */
  rate: number;
}

export interface AppData {
  version: 1;
  companies: Company[];
  days: Record<DateKey, CompanyId[]>;
  paid: Record<DateKey, CompanyId[]>;
  values: Record<DateKey, Record<CompanyId, number>>;
}

export type View = "calendar" | "summary";
export type Filter = "all" | CompanyId;
export type Period = "month" | "year" | "all";

export interface UiPrefs {
  view: View;
  filter: Filter;
  period: Period;
}

/** Mês exibido. `m` vai de 1 a 12. */
export interface Cursor {
  y: number;
  m: number;
}

export interface State {
  data: AppData;
  ui: UiPrefs;
  cursor: Cursor;
}

export const NAME_MAX = 40;
export const PALETTE_SIZE = 8;

export const emptyData = (): AppData => ({
  version: 1,
  companies: [],
  days: {},
  paid: {},
  values: {},
});

export const defaultUi = (): UiPrefs => ({
  view: "calendar",
  filter: "all",
  period: "month",
});
