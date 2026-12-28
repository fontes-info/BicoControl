import { colorVar } from "@/lib/palette";
import type { Company } from "@/state/types";

/** Bolinhas das empresas; acima de 3 mostra "+". */
export function Dots({ companies }: { companies: Company[] }) {
  return (
    <span className="dots" aria-hidden="true">
      {companies.slice(0, 3).map((c) => (
        <span key={c.id} className="dot" style={colorVar(c.colorIndex)} />
      ))}
      {companies.length > 3 && <span className="dots-more">+</span>}
    </span>
  );
}
