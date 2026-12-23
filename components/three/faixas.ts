/**
 * Fonte ÚNICA das faixas da história "do congelado à mesa" (docs/fase-1b/05-storyboard-3d.md).
 * Usada pelo 3D e pelo overlay HTML. Todo estado é função pura do progress → reversível.
 */
export const FAIXAS = {
  cena1: [0, 0.18],
  t1: [0.18, 0.26],
  cena2: [0.26, 0.48],
  t2: [0.48, 0.56],
  cena3: [0.56, 0.78],
  t3: [0.78, 0.86],
  cena4: [0.86, 1],
} as const satisfies Record<string, readonly [number, number]>;

export type Faixa = keyof typeof FAIXAS;

export const clamp01 = (x: number) => Math.min(Math.max(x, 0), 1);

/** 0 antes da faixa, 1 depois, linear dentro. */
export function progressoNaFaixa(p: number, faixa: Faixa): number {
  const [a, b] = FAIXAS[faixa];
  return clamp01((p - a) / (b - a));
}

export function suave(x: number): number {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
}

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export interface EstadoCena1 {
  rotX: number;
  rotY: number;
  escala: number;
  /** 0 = toda congelada; 1 = geada recuou do rótulo. */
  degelo: number;
  /** 0 = sem fissuras; 1 = rachaduras espalhadas. */
  racha: number;
  /** Elevação da tampa, em radianos (T1). */
  tampa: number;
  cameraZ: number;
  /** Opacidade da dica "role para descongelar". */
  dica: number;
}

const graus = (g: number) => (g * Math.PI) / 180;

/** Estado da cena 1 + transição T1 em função do progress global. */
export function estadoCena1(p: number, celular: boolean): EstadoCena1 {
  const c1 = suave(progressoNaFaixa(p, "cena1"));
  const t1 = suave(progressoNaFaixa(p, "t1"));
  const zIni = celular ? 4.6 : 4.2;
  const zFim = celular ? 4.0 : 3.6;
  return {
    // inclinação da bandeja em pé: topo levemente para trás, girada para o texto
    rotX: graus(mix(-18, -8, c1)),
    rotY: graus(mix(-16, -6, c1)),
    escala: mix(1, 1.1, c1),
    degelo: mix(0, 0.55, c1) + 0.45 * t1,
    racha: mix(0, 0.25, suave(progressoNaFaixa(p, "cena1") * 1.6 - 0.6)) + 0.75 * t1,
    tampa: graus(15) * t1,
    cameraZ: mix(zIni, zFim, c1),
    dica: 1 - clamp01(p / 0.03),
  };
}
