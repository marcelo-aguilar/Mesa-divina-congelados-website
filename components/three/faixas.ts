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

// ---------------------------------------------------------------------------
// Cenas 2–4, câmera e overlay
// ---------------------------------------------------------------------------

export type Vetor3 = readonly [number, number, number];

/** Onde cada objeto fica na tela: desktop alterna lados com o texto; celular empilha no terço superior. */
export const LAYOUT = {
  desktop: { bandeja: [0.95, -0.02, 0], ingredientes: [-0.75, 0.05, 0], prato: [0.85, -0.35, 0] },
  celular: { bandeja: [0, 0.78, 0], ingredientes: [0, 0.6, 0], prato: [0, 0.45, 0] },
} as const satisfies Record<string, Record<string, Vetor3>>;

export const layoutDe = (celular: boolean) => (celular ? LAYOUT.celular : LAYOUT.desktop);

interface Quadro {
  pos: Vetor3;
  alvo: Vetor3;
  fov: number;
}

/** Quadros-chave da câmera: fim da cena 1, fim da cena 2, fim da cena 3, cena 4 (de cima). */
const QUADROS: Record<"desktop" | "celular", readonly Quadro[]> = {
  desktop: [
    { pos: [0, 0.35, 4.2], alvo: [0, 0, 0], fov: 32 },
    { pos: [0, 0.35, 3.6], alvo: [0, 0, 0], fov: 32 },
    { pos: [0.6, 0.6, 3.4], alvo: [-0.2, 0, 0], fov: 36 },
    { pos: [1.45, 1.55, 3.1], alvo: [0.5, -0.3, 0], fov: 30 },
    { pos: [0.85, 5.6, 1.2], alvo: [0.85, -0.35, 0], fov: 24 },
  ],
  celular: [
    { pos: [0, 0.5, 4.6], alvo: [0, 0.1, 0], fov: 40 },
    { pos: [0, 0.5, 4.0], alvo: [0, 0.1, 0], fov: 40 },
    { pos: [0.3, 0.8, 4.3], alvo: [0, 0.3, 0], fov: 42 },
    { pos: [0.1, 2.3, 3.2], alvo: [0, -0.05, 0], fov: 38 },
    { pos: [0, 5.4, 0.9], alvo: [0, 0.1, 0], fov: 28 },
  ],
};

const mix3 = (a: Vetor3, b: Vetor3, t: number): Vetor3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

export interface EstadoCamera {
  pos: Vetor3;
  alvo: Vetor3;
  fov: number;
}

/** Câmera em função do progress: anda nas cenas, fica parada nas transições T1/T2 e desce para "de cima" em T3. */
export function estadoCamera(p: number, celular: boolean): EstadoCamera {
  const q = QUADROS[celular ? "celular" : "desktop"];
  const trechos: [Faixa, number][] = [
    ["cena1", 0],
    ["cena2", 1],
    ["cena3", 2],
    ["t3", 3],
  ];
  let atual: Quadro = q[0];
  for (const [faixa, i] of trechos) {
    const t = suave(progressoNaFaixa(p, faixa));
    if (t <= 0) break;
    const de = q[i];
    const para = q[i + 1];
    atual = { pos: mix3(de.pos, para.pos, t), alvo: mix3(de.alvo, para.alvo, t), fov: mix(de.fov, para.fov, t) };
  }
  return atual;
}

export interface EstadoCena2 {
  /** 0 = bandeja no lugar; 1 = saiu do quadro por baixo. */
  saidaBandeja: number;
  /** 0 = ingredientes dentro da bandeja; 1 = em órbita. */
  subida: number;
  /** Ângulo da órbita (rad), conduzido pelo scroll. */
  giro: number;
  /** 0 = em órbita; 1 = convergiram no centro do prato e sumiram (T2). */
  convergir: number;
  visivel: boolean;
}

export function estadoCena2(p: number): EstadoCena2 {
  const c2 = progressoNaFaixa(p, "cena2");
  return {
    saidaBandeja: suave(c2 / 0.2),
    subida: suave((c2 - 0.02) / 0.55),
    giro: c2 * Math.PI * 0.6,
    convergir: suave(progressoNaFaixa(p, "t2")),
    visivel: p > FAIXAS.t1[1] - 0.005 && p < FAIXAS.t2[1] + 0.005,
  };
}

export interface EstadoCena3 {
  /** 0 = prato invisível; 1 = prato inteiro (surge no fim de T2). */
  revela: number;
  /** Intensidade do vapor. */
  vapor: number;
  /** Cebolinha caindo como finalização (0→1 na cena 3). */
  finalizacao: number;
  /** 0 = 3D visível; 1 = canvas sumiu e o HTML assumiu (cena 4). */
  sumir: number;
}

export function estadoCena3(p: number): EstadoCena3 {
  const revela = suave((p - 0.52) / 0.1);
  const recuo = suave(progressoNaFaixa(p, "t3"));
  return {
    revela,
    vapor: revela * (1 - recuo),
    finalizacao: suave(progressoNaFaixa(p, "cena3") / 0.7),
    sumir: suave(progressoNaFaixa(p, "cena4") / 0.6),
  };
}

/** Janelas do texto HTML de cada cena: [entra de, entra até, sai de, sai até]. */
export const JANELAS_TEXTO = [
  [0, 0, 0.15, 0.2],
  [0.3, 0.34, 0.45, 0.5],
  [0.57, 0.61, 0.76, 0.8],
  [0.85, 0.9, 2, 2],
] as const satisfies readonly (readonly [number, number, number, number])[];

export function opacidadeTexto(p: number, [a, b, c, d]: readonly [number, number, number, number]): number {
  const entrada = b <= a ? (p >= a ? 1 : 0) : suave((p - a) / (b - a));
  const saida = d <= c ? (p >= c ? 0 : 1) : 1 - suave((p - c) / (d - c));
  return Math.min(entrada, saida);
}
