import type { Nivel } from "./store";

interface NavegadorComExtras extends Navigator {
  deviceMemory?: number;
  connection?: { saveData?: boolean; effectiveType?: string };
}

export interface ConfigNivel {
  dpr: [number, number];
  cristais: number;
  /** Fração dos alimentos grandes e quantidade de miúdos (ervilhas e mirtilos). */
  alimentos: number;
  miudos: number;
  /** Lado do mapa de sombra (0 = sem sombra). */
  sombra: number;
}

export const CONFIG_NIVEL: Record<Exclude<Nivel, "estatico">, ConfigNivel> = {
  alto: { dpr: [1, 2], cristais: 400, alimentos: 1, miudos: 110, sombra: 2048 },
  medio: { dpr: [1, 1.5], cristais: 120, alimentos: 0.7, miudos: 60, sombra: 1024 },
  leve: { dpr: [1, 1], cristais: 0, alimentos: 0.5, miudos: 30, sombra: 0 },
};

const NIVEIS: Nivel[] = ["alto", "medio", "leve", "estatico"];

function suportaWebGL2(): boolean {
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
}

export function ehToque(): boolean {
  return window.matchMedia("(pointer: coarse)").matches;
}

/**
 * Heurística síncrona do nível do aparelho (docs/fase-1b/07-riscos-3d.md).
 * `?nivel=alto|medio|leve|estatico` força um nível para comparação.
 * O PerformanceMonitor ainda pode rebaixar em tempo real.
 */
export function detectarNivel(): { nivel: Nivel; motivo: string } {
  const forcado = new URLSearchParams(window.location.search).get("nivel");
  if (forcado && (NIVEIS as string[]).includes(forcado)) return { nivel: forcado as Nivel, motivo: "forçado pela URL" };

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    return { nivel: "estatico", motivo: "movimento reduzido" };
  if (!suportaWebGL2()) return { nivel: "estatico", motivo: "sem WebGL2" };

  const nav = navigator as NavegadorComExtras;
  const conexao = nav.connection;
  if (conexao?.saveData || ["slow-2g", "2g"].includes(conexao?.effectiveType ?? ""))
    return { nivel: "estatico", motivo: "economia de dados ou rede lenta" };

  const toque = ehToque();
  const memoria = nav.deviceMemory ?? 8;
  const nucleos = nav.hardwareConcurrency ?? 8;
  if (toque && (memoria <= 2 || nucleos <= 4)) return { nivel: "leve", motivo: `toque com ${memoria} GB / ${nucleos} núcleos` };
  if (toque) return { nivel: "medio", motivo: "celular ou tablet" };
  return { nivel: "alto", motivo: "desktop" };
}
