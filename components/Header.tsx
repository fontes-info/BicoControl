import { CompanyChips } from "./CompanyChips";
import { StatusPill } from "./StatusPill";

export function Header() {
  return (
    <header className="header">
      <div className="column header-top">
        <h1>BicoControl</h1>
        <StatusPill />
      </div>
      <div className="column">
        <CompanyChips />
      </div>
    </header>
  );
}
