import { describe, expect, it } from "vitest";
import { isDateKey, longDate, shiftMonth, shortDate } from "@/lib/dates";
import { parseMoney } from "@/lib/money";
import { buildReport } from "@/lib/report";
import { reducer, type Action } from "@/state/reducer";
import { entryCents, listEntries, summarize } from "@/state/selectors";
import { parseBackup, sanitizeData } from "@/state/storage";
import { defaultUi, emptyData, type State } from "@/state/types";

const start = (): State => ({
  data: emptyData(),
  ui: defaultUi(),
  cursor: { y: 2026, m: 12 },
});
const run = (state: State, ...actions: Action[]) => actions.reduce(reducer, state);

const add = (id: string, name: string, rate = 0): Action => ({ type: "addCompany", id, name, rate });
const save = (id: string, name: string, rate: number, applyToDue: boolean): Action => ({
  type: "saveCompany", id, name, rate, applyToDue,
});
const D2 = "2026-12-02";
const D3 = "2026-12-03";
const D4 = "2026-12-04";

describe("dinheiro", () => {
  it.each([
    ["150", 150], ["150,50", 150.5], ["1.250,00", 1250], ["R$ 150", 150], ["0", 0],
    ["150,5", 150.5], ["10.000.000", 10_000_000],
  ])("aceita %s", (text, value) => expect(parseMoney(text)).toEqual({ kind: "ok", value }));

  it.each(["150.50", "1,234", "abc", "-5", "10.000.000,01", "1.25,00", "R$"])(
    "recusa %s",
    (text) => expect(parseMoney(text).kind).toBe("invalid"),
  );

  it("distingue vazio", () => expect(parseMoney("  ").kind).toBe("empty"));

  it("soma em centavos inteiros", () => {
    let s = run(start(), add("a", "A", 0.1));
    for (let d = 1; d <= 3; d++) s = run(s, { type: "toggle", date: `2026-12-0${d}`, id: "a" });
    expect(summarize(listEntries(s.data, "all")).total).toBe(30);
  });
});

describe("datas", () => {
  it("valida e formata", () => {
    expect(isDateKey("2026-02-29")).toBe(false);
    expect(isDateKey("2028-02-29")).toBe(true);
    expect(longDate(D4, 2026)).toBe("Sexta-feira, 4 de dezembro");
    expect(shortDate(D4)).toBe("sex, 4 dez");
    expect(shiftMonth({ y: 2026, m: 12 }, 1)).toEqual({ y: 2027, m: 1 });
    expect(shiftMonth({ y: 2026, m: 1 }, -1)).toEqual({ y: 2025, m: 12 });
  });
});

describe("empresas", () => {
  it("colapsa espaços, ignora duplicadas e distribui cores", () => {
    const s = run(start(), add("a", "  Elint   SA "), add("b", "elint sa"), add("c", "Outra"));
    expect(s.data.companies.map((c) => [c.name, c.colorIndex])).toEqual([["Elint SA", 0], ["Outra", 1]]);
  });

  it("nome duplicado na janela do dia marca a empresa existente", () => {
    const s = run(start(), add("a", "Elint"), { type: "addCompany", id: "b", name: "ELINT", rate: 0, markDate: D4 });
    expect(s.data.days).toEqual({ [D4]: ["a"] });
  });

  it("não renomeia para um nome em uso", () => {
    const s = run(start(), add("a", "A"), add("b", "B"));
    expect(run(s, save("b", "a", 10, false))).toBe(s);
  });

  it("excluir limpa entradas e o filtro", () => {
    const s = run(
      start(), add("a", "A", 100), add("b", "B"),
      { type: "toggle", date: D4, id: "a" }, { type: "toggle", date: D4, id: "b" },
      { type: "setPaid", date: D4, id: "a", paid: true }, { type: "setFilter", filter: "a" },
      { type: "deleteCompany", id: "a" },
    );
    expect(s.data).toMatchObject({ days: { [D4]: ["b"] }, paid: {}, values: {} });
    expect(s.ui.filter).toBe("all");
  });
});

describe("marcação, valores e recebimento", () => {
  const base = () =>
    run(
      start(), add("a", "Elint", 150),
      { type: "toggle", date: D2, id: "a" }, { type: "toggle", date: D3, id: "a" },
      { type: "setPaid", date: D2, id: "a", paid: true },
    );

  it("desmarcar apaga tudo da entrada", () => {
    const s = run(base(), { type: "toggle", date: D2, id: "a" });
    expect(s.data).toMatchObject({ days: { [D3]: ["a"] }, paid: {}, values: { [D3]: { a: 150 } } });
  });

  it("mudar a diária sem aplicar não altera dias marcados", () => {
    const s = run(base(), save("a", "Elint", 200, false));
    expect(summarize(listEntries(s.data, "all")).total).toBe(30000);
  });

  it("aplicar muda só os não recebidos", () => {
    const s = run(base(), save("a", "Elint", 200, true));
    expect(entryCents(s.data, D2, "a")).toBe(15000);
    expect(entryCents(s.data, D3, "a")).toBe(20000);
  });

  it("aplicar 0 remove o valor fixado só dos não recebidos", () => {
    expect(run(base(), save("a", "Elint", 0, true)).data.values).toEqual({ [D2]: { a: 150 } });
  });

  it("recebido sem valor congela no primeiro valor definido", () => {
    const s = run(
      start(), add("a", "A"), { type: "toggle", date: D2, id: "a" },
      { type: "setPaid", date: D2, id: "a", paid: true },
      save("a", "A", 100, false), save("a", "A", 300, true),
    );
    expect(entryCents(s.data, D2, "a")).toBe(10000);
  });

  it("aceita 0 explícito e vazio volta ao valor da empresa", () => {
    let s = run(base(), { type: "setValue", date: D3, id: "a", value: 0 });
    expect(entryCents(s.data, D3, "a")).toBe(0);
    s = run(s, { type: "setValue", date: D3, id: "a", value: null });
    expect(entryCents(s.data, D3, "a")).toBe(15000);
  });

  it("dia com duas empresas conta 1 no total e 1 em cada", () => {
    const s = run(base(), add("b", "B", 80), { type: "toggle", date: D3, id: "b" });
    const t = summarize(listEntries(s.data, "all", "2026-12-"));
    expect(t).toEqual({ days: 2, total: 38000, received: 15000, due: 23000, dueDays: 1 });
    expect(summarize(listEntries(s.data, "b")).days).toBe(1);
    expect(listEntries(s.data, "all", "2025-")).toEqual([]);
  });

  it("recebe em lote", () => {
    const s = base();
    const entries = listEntries(s.data, "all").filter((e) => !e.paid);
    expect(summarize(listEntries(run(s, { type: "payEntries", entries }).data, "all")).due).toBe(0);
  });
});

describe("relatório", () => {
  it("segue o formato combinado", () => {
    const s = run(
      start(), add("a", "Elint", 150),
      { type: "toggle", date: D4, id: "a" }, { type: "toggle", date: D2, id: "a" },
      { type: "toggle", date: D3, id: "a" },
      { type: "setValue", date: D4, id: "a", value: 151.5 },
      { type: "setPaid", date: D2, id: "a", paid: true },
      { type: "setPaid", date: D3, id: "a", paid: true },
    );
    expect(buildReport(s.data, "all", "month", s.cursor)).toBe(`Diárias · dezembro de 2026

Elint · 3 dias · R$ 451,50
  dezembro 2026: 2, 3, 4 · recebidos: 2, 3
  Recebido R$ 300,00 · A receber R$ 151,50

Total de dias trabalhados: 3
Total: R$ 451,50
Recebido: R$ 300,00
A receber: R$ 151,50`);
  });

  it("omite dinheiro sem valores e avisa período vazio", () => {
    const s = run(start(), add("a", "A"), { type: "toggle", date: D4, id: "a" });
    expect(buildReport(s.data, "all", "month", s.cursor)).not.toContain("R$");
    expect(buildReport(s.data, "all", "month", { y: 2025, m: 1 })).toContain("Nenhum dia registrado neste período.");
  });
});

describe("validação dos dados salvos", () => {
  it("recusa o que não é AppData", () => {
    for (const raw of [null, [], {}, { version: 2, companies: [] }]) expect(sanitizeData(raw)).toBeNull();
  });

  it("descarta só o que é inválido", () => {
    expect(
      sanitizeData({
        version: 1,
        companies: [{ id: "a", name: "A", colorIndex: 99, rate: -1 }, { id: "all", name: "X" }, 3],
        days: { [D4]: ["a", "a", "zz"], "2026-13-01": ["a"], [D3]: "a" },
        paid: { [D4]: ["a"], [D2]: ["a"] },
        values: { [D4]: { a: 10.129, zz: 5 }, [D2]: { a: 1 } },
      }),
    ).toEqual({
      version: 1,
      companies: [{ id: "a", name: "A", colorIndex: 0, rate: 0 }],
      days: { [D4]: ["a"] },
      paid: { [D4]: ["a"] },
      values: { [D4]: { a: 10.13 } },
    });
  });

  it("recusa backup incompleto", () => {
    const full = { version: 1, companies: [], days: {}, paid: {}, values: {} };
    expect(parseBackup(JSON.stringify(full))).toEqual(full);
    for (const key of ["companies", "days", "paid", "values"])
      expect(parseBackup(JSON.stringify({ ...full, [key]: undefined }))).toBeNull();
    expect(parseBackup('{"version":1,"companies":[')).toBeNull();
  });

  it("ida e volta do backup é idêntica", () => {
    const { data } = run(start(), add("a", "A", 99.9), { type: "toggle", date: D4, id: "a" });
    expect(sanitizeData(JSON.parse(JSON.stringify(data)))).toEqual(data);
  });
});
