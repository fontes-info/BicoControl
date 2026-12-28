"use client";

import { useStore } from "@/state/store";

export function Toast() {
  const { toast } = useStore();
  return (
    <div className="toast-area" role="status" aria-live="polite">
      {toast && (
        <span key={toast.id} className="toast">
          {toast.text}
        </span>
      )}
    </div>
  );
}
