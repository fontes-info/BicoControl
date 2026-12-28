"use client";

import { WEEKDAYS, daysInMonth, makeKey, periodPrefix, weekday } from "@/lib/dates";
import { groupBy, listEntries } from "@/state/selectors";
import { useStore } from "@/state/store";
import type { DateKey } from "@/state/types";
import { DayCell } from "./DayCell";

export function CalendarGrid({ onSelect }: { onSelect: (date: DateKey) => void }) {
  const { state, today } = useStore();
  const { data, ui, cursor } = state;
  const { y, m } = cursor;
  const byDate = groupBy(listEntries(data, ui.filter, periodPrefix("month", cursor)), (e) => e.date);

  return (
    <div className="calendar">
      {WEEKDAYS.map((name) => (
        <span key={name} className="weekday" aria-hidden="true">
          {name}
        </span>
      ))}
      {Array.from({ length: weekday(y, m, 1) }, (_, i) => (
        <span key={`blank-${i}`} />
      ))}
      {Array.from({ length: daysInMonth(y, m) }, (_, i) => {
        const date = makeKey(y, m, i + 1);
        return (
          <DayCell
            key={date}
            date={date}
            entries={byDate.get(date) ?? []}
            companies={data.companies}
            isToday={date === today}
            onSelect={onSelect}
          />
        );
      })}
    </div>
  );
}
