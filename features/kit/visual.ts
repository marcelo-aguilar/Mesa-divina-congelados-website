import type { CategoriaId } from "@/lib/catalogo/tipos";

/** Aparência do pote no freezer. Cores escuras o bastante para o rótulo creme (AA). */
export interface VisualPote {
  rotulo: string;
  cor: string;
  forma: "marmita" | "pote";
}

const POR_SLUG: Record<string, Omit<VisualPote, "forma">> = {
  "carne-desfiada-pure": { rotulo: "Carne e purê", cor: "#7d3a22" },
  "frango-legumes-arroz-integral": { rotulo: "Frango e legumes", cor: "#52702a" },
  "escondidinho-mandioca-frango": { rotulo: "Escondi\u00addinho", cor: "#8a5527" },
  "canja-de-frango": { rotulo: "Canja", cor: "#7f6212" },
  "creme-de-abobora-gengibre": { rotulo: "Creme abóbora", cor: "#ad4d14" },
};

/** Produto novo no catálogo funciona sem mexer aqui: usa a cor da marca e a 1ª palavra do nome. */
export function visualDoPote(p: { slug: string; nome: string; categoria: CategoriaId }): VisualPote {
  const base = POR_SLUG[p.slug] ?? { rotulo: p.nome.split(" ")[0], cor: "#3d4925" };
  return { ...base, forma: p.categoria === "caldos" ? "pote" : "marmita" };
}

const AMOSTRAS: VisualPote[] = Object.entries(POR_SLUG).map(([slug, v]) => ({
  ...v,
  forma: slug.startsWith("canja") || slug.startsWith("creme") ? "pote" : "marmita",
}));

/** Freezer cheio de exemplo, para as telas de escolha de tamanho. */
export const amostraDeVagas = (tamanho: number) =>
  Array.from({ length: tamanho }, (_, i) => ({ chave: `amostra-${i}`, visual: AMOSTRAS[(i * 2 + Math.floor(i / 5)) % AMOSTRAS.length] }));
