import { groupBy, hasMoney, listEntries, summarize } from "@/state/selectors";
import type { AppData, Cursor, Filter, Period } from "@/state/types";
import { MONTHS, parseKey, periodLabel, periodPrefix } from "./dates";
import { formatBRL } from "./money";
import { nDays } from "./text";

/** Espaço comum no lugar do não separável, para colar bem em qualquer app. */
const money = (cents: number) => formatBRL(cents).replace(/\u00a0/g, " ");

export const buildReport = (data: AppData, filter: Filter, period: Period, cursor: Cursor) => {
  const title = `Diárias · ${periodLabel(period, cursor)}`;
  const entries = listEntries(data, filter, periodPrefix(period, cursor));
  if (!entries.length) return `${title}\n\nNenhum dia registrado neste período.`;

  const withMoney = hasMoney(data);
  const byCompany = groupBy(entries, (e) => e.companyId);

  const blocks = data.companies.flatMap((company) => {
    const own = byCompany.get(company.id);
    if (!own) return [];
    const t = summarize(own);
    const lines = [
      `${company.name} · ${nDays(t.days)}${withMoney ? ` · ${money(t.total)}` : ""}`,
    ];
    for (const [month, items] of groupBy(own, (e) => e.date.slice(0, 7))) {
      const { y, m } = parseKey(month);
      const list = (es: typeof items) => es.map((e) => parseKey(e.date).d).join(", ");
      const paid = items.filter((e) => e.paid);
      lines.push(
        `  ${MONTHS[m - 1]} ${y}: ${list(items)}${paid.length ? ` · recebidos: ${list(paid)}` : ""}`,
      );
    }
    if (withMoney) lines.push(`  Recebido ${money(t.received)} · A receber ${money(t.due)}`);
    return [lines.join("\n")];
  });

  const t = summarize(entries);
  const footer = [`Total de dias trabalhados: ${t.days}`];
  if (withMoney) {
    footer.push(
      `Total: ${money(t.total)}`,
      `Recebido: ${money(t.received)}`,
      `A receber: ${money(t.due)}`,
    );
  }
  return [title, ...blocks, footer.join("\n")].join("\n\n");
};
