import type { Cursor, DateKey, Period } from "@/state/types";

export const MONTHS = [
  "janeiro", "fevereiro", "março", "abril", "maio", "junho",
  "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
];
export const WEEKDAYS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
const WEEKDAYS_LONG = [
  "Domingo", "Segunda-feira", "Terça-feira", "Quarta-feira",
  "Quinta-feira", "Sexta-feira", "Sábado",
];

const pad = (n: number) => String(n).padStart(2, "0");

export const makeKey = (y: number, m: number, d: number) =>
  `${y}-${pad(m)}-${pad(d)}` as DateKey;

export const parseKey = (key: string) => {
  const [y, m, d] = key.split("-").map(Number);
  return { y, m, d };
};

export const daysInMonth = (y: number, m: number) => new Date(y, m, 0).getDate();

/** Dia da semana, 0 = domingo. */
export const weekday = (y: number, m: number, d: number) => new Date(y, m - 1, d).getDay();

export const todayKey = (now = new Date()) =>
  makeKey(now.getFullYear(), now.getMonth() + 1, now.getDate());

export const isDateKey = (key: string): key is DateKey => {
  if (!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(key)) return false;
  const { y, m, d } = parseKey(key);
  return m >= 1 && m <= 12 && d >= 1 && d <= daysInMonth(y, m);
};

export const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** "Sexta-feira, 4 de dezembro" (com o ano, se não for o atual). */
export const longDate = (key: DateKey, currentYear?: number) => {
  const { y, m, d } = parseKey(key);
  const year = currentYear !== undefined && y !== currentYear ? ` de ${y}` : "";
  return `${WEEKDAYS_LONG[weekday(y, m, d)]}, ${d} de ${MONTHS[m - 1]}${year}`;
};

/** "sex, 4 dez" */
export const shortDate = (key: DateKey) => {
  const { y, m, d } = parseKey(key);
  return `${WEEKDAYS[weekday(y, m, d)]}, ${d} ${MONTHS[m - 1].slice(0, 3)}`;
};

export const shiftMonth = ({ y, m }: Cursor, delta: number): Cursor => {
  const index = Math.min(Math.max(y * 12 + (m - 1) + delta, 1900 * 12), 2199 * 12 + 11);
  return { y: Math.floor(index / 12), m: (index % 12) + 1 };
};

export const periodPrefix = (period: Period, { y, m }: Cursor) =>
  period === "month" ? `${y}-${pad(m)}-` : period === "year" ? `${y}-` : "";

/** "dezembro de 2026" · "2026" · "todo o período" */
export const periodLabel = (period: Period, { y, m }: Cursor) =>
  period === "month" ? `${MONTHS[m - 1]} de ${y}` : period === "year" ? `${y}` : "todo o período";
