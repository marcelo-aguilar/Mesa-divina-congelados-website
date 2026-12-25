/**
 * Fonte ÚNICA das faixas da história "do congelado à mesa".
 * Usada pelo 3D e pelo overlay HTML. Todo estado é função pura do progress → reversível.
 */
export const FAIXAS = {
  congelado: [0, 0.03],
  espalhar: [0.03, 0.3],
  titulo: [0.3, 0.42],
  ingredientes: [0.42, 0.69],
  preparo: [0.69, 0.86],
  escolha: [0.86, 1],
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

export interface EstadoAlimentos {
  /** 0 = monte congelado no centro; 1 = alimentos espalhados pelas bordas. */
  espalhar: number;
  /** 0 = cobertos de geada; 1 = descongelados. Também aquece o fundo da página. */
  degelo: number;
  /** 0 = em primeiro plano; 1 = recuaram e se uniram ao fundo da página. */
  fundo: number;
  /** 0 = 3D visível; 1 = canvas sumiu e a loja assume. */
  sumir: number;
}

export function estadoAlimentos(p: number): EstadoAlimentos {
  return {
    espalhar: progressoNaFaixa(p, "espalhar"),
    degelo: clamp01((p - 0.06) / 0.27),
    fundo: suave((p - 0.29) / 0.22),
    sumir: suave((p - 0.92) / 0.08),
  };
}

/** Janelas do texto HTML de cada cena: [entra de, entra até, sai de, sai até]. */
export type Janela = readonly [number, number, number, number];

export const JANELAS_TEXTO = [
  [0.12, 0.3, 0.42, 0.47],
  [0.48, 0.58, 0.65, 0.69],
  [0.7, 0.77, 0.82, 0.86],
  [0.87, 0.95, 2, 2],
] as const satisfies readonly Janela[];

/** Quanto do texto já entrou (0–1, linear: as letras escalonam dentro dela). */
export const entradaTexto = (p: number, [a, b]: Janela) => clamp01((p - a) / (b - a));

/** Opacidade de saída do painel inteiro. */
export const saidaTexto = (p: number, [, , c, d]: Janela) => 1 - suave((p - c) / (d - c));

/** Fração da entrada usada pelas letras do título; o resto do texto entra depois. */
const PARTE_LETRAS = 0.75;

/** Opacidade da letra `i` de `total` para uma entrada `e`: da primeira à última. */
export function opacidadeLetra(e: number, i: number, total: number): number {
  const janela = 0.3;
  const inicio = (i / Math.max(total, 1)) * (1 - janela);
  return suave((e / PARTE_LETRAS - inicio) / janela);
}

/** Opacidade do que vem depois do título (parágrafo, botões, foto). */
export const opacidadeResto = (e: number) => suave((e - 0.55) / 0.45);
