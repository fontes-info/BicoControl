/** Risquinhos em grupos de cinco, o quinto cortando os quatro. */
export function Tally({ count }: { count: number }) {
  if (count < 1 || count > 60) return null;
  return (
    <div className="tally" aria-hidden="true">
      {Array.from({ length: Math.ceil(count / 5) }, (_, group) => {
        const marks = Math.min(5, count - group * 5);
        return (
          <svg key={group} width="34" height="28" viewBox="0 0 34 28">
            {Array.from({ length: Math.min(marks, 4) }, (_, i) => (
              <path key={i} d={`M${6 + i * 7} 4v20`} />
            ))}
            {marks === 5 && <path d="M2 20 32 8" />}
          </svg>
        );
      })}
    </div>
  );
}
