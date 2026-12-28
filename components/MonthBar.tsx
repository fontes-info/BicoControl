import { ChevronLeft, ChevronRight } from "./Icons";

interface Props {
  title: string;
  unit: "mês" | "ano";
  onShift: (delta: 1 | -1) => void;
  onToday?: () => void;
}

export function MonthBar({ title, unit, onShift, onToday }: Props) {
  return (
    <div className="monthbar">
      <button type="button" className="icon-btn" aria-label={`${unit} anterior`} onClick={() => onShift(-1)}>
        <ChevronLeft />
      </button>
      <h2 aria-live="polite">{title}</h2>
      {onToday && (
        <button type="button" className="btn btn-small" onClick={onToday}>
          Hoje
        </button>
      )}
      <button type="button" className="icon-btn" aria-label={`próximo ${unit}`} onClick={() => onShift(1)}>
        <ChevronRight />
      </button>
    </div>
  );
}
