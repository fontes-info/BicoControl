export const MAX_REAIS = 10_000_000;

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const plain = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const toCents = (reais: number) => Math.round(reais * 100);

export const formatBRL = (cents: number) => brl.format(cents / 100);

/** Texto para campos de edição: "1.250,00". */
export const formatInput = (cents: number) => plain.format(cents / 100);

export type ParsedMoney =
  | { kind: "empty" }
  | { kind: "invalid" }
  | { kind: "ok"; value: number };

/** Vírgula é decimal; ponto só separa milhar. */
export const parseMoney = (text: string): ParsedMoney => {
  const s = text.replace(/^\s*R\$/i, "").replace(/\s/g, "");
  if (s === "") return { kind: text.trim() === "" ? "empty" : "invalid" };
  if (!/^(\d+|\d{1,3}(\.\d{3})+)(,\d{1,2})?$/.test(s)) return { kind: "invalid" };
  const value = Number(s.replace(/\./g, "").replace(",", "."));
  return value <= MAX_REAIS ? { kind: "ok", value } : { kind: "invalid" };
};

export const MONEY_ERROR = "Valor inválido. Use, por exemplo, 150 ou 150,50";
