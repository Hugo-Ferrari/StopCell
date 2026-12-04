import type { CSSProperties } from "react";

export function atraso(indice: number, passo = 40): CSSProperties {
  return { "--atraso": `${Math.min(indice, 12) * passo}ms` } as CSSProperties;
}
