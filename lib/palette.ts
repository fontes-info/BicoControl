import type { CSSProperties } from "react";

export const PALETTE = [
  "#2f6fde", "#e4572e", "#1e9e6a", "#b5359a",
  "#c78a00", "#0e8fa0", "#7b5cd6", "#6f7d8c",
];

/** Expõe a cor da empresa ao CSS como `--c`. */
export const colorVar = (colorIndex: number) =>
  ({ "--c": PALETTE[colorIndex % PALETTE.length] }) as CSSProperties;
