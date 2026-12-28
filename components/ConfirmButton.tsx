"use client";

import { useEffect, useState, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  confirmLabel: ReactNode;
  className?: string;
  armedClassName?: string;
  onConfirm: () => void;
}

/** Botão de dois toques: o primeiro arma, o segundo confirma. Expira em 5 s. */
export function ConfirmButton({
  children, confirmLabel, className = "btn", armedClassName = "btn btn-danger", onConfirm,
}: Props) {
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!armed) return;
    const timer = setTimeout(() => setArmed(false), 5000);
    return () => clearTimeout(timer);
  }, [armed]);

  return (
    <button
      type="button"
      className={armed ? armedClassName : className}
      aria-live="polite"
      onClick={() => {
        setArmed(!armed);
        if (armed) onConfirm();
      }}
    >
      {armed ? confirmLabel : children}
    </button>
  );
}
