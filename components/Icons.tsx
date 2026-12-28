import type { ReactNode } from "react";

const Icon = ({ children, size = 24 }: { children: ReactNode; size?: number }) => (
  <svg
    width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
  >
    {children}
  </svg>
);

export const ChevronLeft = () => <Icon><path d="m15 5-7 7 7 7" /></Icon>;
export const ChevronRight = () => <Icon><path d="m9 5 7 7-7 7" /></Icon>;
export const CloseIcon = () => <Icon><path d="M6 6l12 12M18 6 6 18" /></Icon>;
export const CheckIcon = ({ size = 16 }: { size?: number }) => (
  <Icon size={size}><path d="m5 12.5 4.5 4.5L19 7.5" strokeWidth="3.5" /></Icon>
);
export const CalendarIcon = () => (
  <Icon><rect x="3.5" y="5" width="17" height="15.5" rx="3" /><path d="M3.5 10h17M8 3v4M16 3v4" /></Icon>
);
export const SummaryIcon = () => <Icon><path d="M5 5v14M9.5 5v14M14 5v14M18.5 5v14M2.5 15.5l19-7" /></Icon>;
