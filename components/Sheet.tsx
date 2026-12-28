"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { useStore } from "@/state/store";
import { CloseIcon } from "./Icons";

const FOCUSABLE =
  "button:not(:disabled), input:not(:disabled), textarea, select, a[href], [tabindex='0']";

/** Tira o foco do campo em edição, para que ele grave o valor antes de fechar. */
const commitFocusedField = () => {
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
};

export function Sheet({ title, children }: { title: string; children: ReactNode }) {
  const { closeSheet } = useStore();
  const panel = useRef<HTMLDivElement>(null);
  const titleId = useId();

  const close = () => {
    commitFocusedField();
    closeSheet();
  };

  useEffect(() => {
    panel.current?.focus();
    document.documentElement.classList.add("no-scroll");
    return () => document.documentElement.classList.remove("no-scroll");
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        commitFocusedField();
        closeSheet();
        return;
      }
      const root = panel.current;
      if (e.key !== "Tab" || !root) return;
      const items = [...root.querySelectorAll<HTMLElement>(FOCUSABLE)];
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      const outside = !root.contains(active) || active === root;
      if (e.shiftKey ? outside || active === first : outside || active === last) {
        e.preventDefault();
        (e.shiftKey ? last : first)?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [closeSheet]);

  return (
    <div
      className="backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div
        ref={panel}
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <div className="sheet-head">
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="icon-btn" aria-label="Fechar" onClick={close}>
            <CloseIcon />
          </button>
        </div>
        <div className="sheet-body">{children}</div>
      </div>
    </div>
  );
}
