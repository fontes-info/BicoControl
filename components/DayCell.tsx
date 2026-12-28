import { MONTHS, parseKey } from "@/lib/dates";
import { colorVar } from "@/lib/palette";
import type { Entry } from "@/state/selectors";
import type { Company, DateKey } from "@/state/types";
import { Dots } from "./Dots";
import { CheckIcon } from "./Icons";

interface Props {
  date: DateKey;
  entries: Entry[];
  companies: Company[];
  isToday: boolean;
  onSelect: (date: DateKey) => void;
}

export function DayCell({ date, entries, companies, isToday, onSelect }: Props) {
  const { d, m } = parseKey(date);
  const worked = companies.filter((c) => entries.some((e) => e.companyId === c.id));
  const allPaid = entries.length > 0 && entries.every((e) => e.paid);

  const label = [
    `${d} de ${MONTHS[m - 1]}`,
    worked.length > 0 && `trabalhado em ${worked.map((c) => c.name).join(" e ")}`,
    allPaid && "recebido",
    isToday && "hoje",
  ]
    .filter(Boolean)
    .join(", ");

  const className = ["day", worked.length > 0 && "day-worked", isToday && "day-today"]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      type="button"
      className={className}
      style={worked.length === 1 ? colorVar(worked[0].colorIndex) : undefined}
      aria-label={label}
      aria-current={isToday ? "date" : undefined}
      onClick={() => onSelect(date)}
    >
      <span className="day-number">{d}</span>
      <Dots companies={worked} />
      {allPaid && (
        <span className="paid-badge">
          <CheckIcon size={12} />
        </span>
      )}
    </button>
  );
}
