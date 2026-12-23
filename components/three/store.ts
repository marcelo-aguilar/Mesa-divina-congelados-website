import { createStore } from "zustand/vanilla";

export type Nivel = "alto" | "medio" | "leve" | "estatico";

export interface Diagnostico {
  fpsMedio: number;
  fpsP5: number;
  drawCalls: number;
  triangulos: number;
  texturas: number;
  geometrias: number;
  dpr: number;
  primeiroFrameMs: number | null;
}

interface EstadoHistoria {
  /** Progress global da história (0–1), escrito pelo ScrollTrigger. Lido no useFrame. */
  p: number;
  /** Inclinação normalizada (-1..1) vinda do mouse ou do giroscópio. */
  inclinacao: { x: number; y: number };
  /** null até o cliente detectar o aparelho. */
  nivel: Nivel | null;
  diagnostico: Diagnostico;
}

/**
 * Store transitório (vanilla): escrever aqui não re-renderiza React.
 * O canvas lê com getState() dentro do useFrame.
 */
export const historiaStore = createStore<EstadoHistoria>(() => ({
  p: 0,
  inclinacao: { x: 0, y: 0 },
  nivel: null,
  diagnostico: {
    fpsMedio: 0,
    fpsP5: 0,
    drawCalls: 0,
    triangulos: 0,
    texturas: 0,
    geometrias: 0,
    dpr: 1,
    primeiroFrameMs: null,
  },
}));

const ORDEM: Nivel[] = ["alto", "medio", "leve", "estatico"];

/** Desce um degrau (nunca sobe na sessão, para evitar oscilação). */
export function rebaixarNivel(): void {
  const atual = historiaStore.getState().nivel;
  if (!atual || atual === "estatico") return;
  const proximo = ORDEM[Math.min(ORDEM.indexOf(atual) + 1, ORDEM.length - 2)]; // não cai para "estático" sozinho
  if (proximo !== atual) historiaStore.setState({ nivel: proximo });
}
