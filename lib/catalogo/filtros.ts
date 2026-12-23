import {
  CATEGORIAS,
  OBJETIVOS,
  ORDENACOES,
  SELOS,
  type CategoriaId,
  type FiltrosCatalogo,
  type ObjetivoId,
  type OrdenacaoId,
  type Produto,
  type SeloId,
} from "./tipos";

const LIMIAR_PROTEINA_G = 15;
const LIMIAR_KCAL = 350;

const ids = <T extends { id: string }>(lista: readonly T[]) => new Set(lista.map((i) => i.id));
const CATEGORIA_IDS = ids(CATEGORIAS);
const SELO_IDS = ids(SELOS);
const OBJETIVO_IDS = ids(OBJETIVOS);
const ORDEM_IDS = ids(ORDENACOES);

/** Remove acentos e caixa para a busca ("Abóbora" casa com "abobora"). */
export function normalizarTexto(texto: string): string {
  return texto.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
}

export function atendeObjetivo(produto: Produto, objetivo: ObjetivoId): boolean {
  switch (objetivo) {
    case "mais-proteina":
      return produto.nutricao.proteinaG >= LIMIAR_PROTEINA_G;
    case "ate-350-kcal":
      return produto.nutricao.kcal <= LIMIAR_KCAL;
    case "vegetariano":
      return produto.vegetariano;
    case "para-lanchar":
      return produto.categoria === "salgados" || produto.categoria === "doces";
  }
}

function casaBusca(produto: Produto, termo: string): boolean {
  const alvo = normalizarTexto(
    [produto.nome, produto.descricao, ...produto.ingredientes, ...produto.tags].join(" "),
  );
  return normalizarTexto(termo)
    .split(/\s+/)
    .filter(Boolean)
    .every((palavra) => alvo.includes(palavra));
}

const comparadores: Record<OrdenacaoId, (a: Produto, b: Produto) => number> = {
  destaques: (a, b) => Number(b.destaque) - Number(a.destaque),
  "menor-preco": (a, b) => a.precoCentavos - b.precoCentavos,
  "mais-proteina": (a, b) => b.nutricao.proteinaG - a.nutricao.proteinaG,
  "menos-kcal": (a, b) => a.nutricao.kcal - b.nutricao.kcal,
  "a-z": (a, b) => a.nome.localeCompare(b.nome, "pt-BR"),
};

/**
 * Filtra e ordena. Produtos esgotados vão sempre para o fim, mantendo a ordem escolhida.
 * Selos e objetivos combinam com "E" (o produto precisa ter todos).
 */
export function filtrarProdutos(produtos: readonly Produto[], filtros: FiltrosCatalogo): Produto[] {
  const { q, categoria, selos = [], objetivos = [], ordem = "destaques" } = filtros;
  const filtrados = produtos.filter(
    (p) =>
      (!categoria || p.categoria === categoria) &&
      selos.every((s) => p.selos.includes(s)) &&
      objetivos.every((o) => atendeObjetivo(p, o)) &&
      (!q || casaBusca(p, q)),
  );
  const comparar = comparadores[ordem];
  return filtrados
    .map((p, indice) => ({ p, indice }))
    .sort(
      (x, y) =>
        Number(x.p.estoque === 0) - Number(y.p.estoque === 0) ||
        comparar(x.p, y.p) ||
        x.indice - y.indice,
    )
    .map(({ p }) => p);
}

type ParamsBrutos = Record<string, string | string[] | undefined>;

const primeiro = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const lista = (v: string | string[] | undefined) =>
  (Array.isArray(v) ? v.join(",") : (v ?? "")).split(",").map((s) => s.trim()).filter(Boolean);

/** Lê os filtros da URL ignorando valores desconhecidos (URL editada à mão não quebra a página). */
export function filtrosDaUrl(params: ParamsBrutos): FiltrosCatalogo {
  const q = primeiro(params.q)?.slice(0, 80).trim();
  const categoria = primeiro(params.categoria);
  const ordem = primeiro(params.ordem);
  return {
    q: q || undefined,
    categoria: categoria && CATEGORIA_IDS.has(categoria) ? (categoria as CategoriaId) : undefined,
    selos: [...new Set(lista(params.selos).filter((s) => SELO_IDS.has(s)))] as SeloId[],
    objetivos: [...new Set(lista(params.objetivos).filter((o) => OBJETIVO_IDS.has(o)))] as ObjetivoId[],
    ordem: ordem && ORDEM_IDS.has(ordem) ? (ordem as OrdenacaoId) : undefined,
  };
}

/** Monta a query string canônica (ordem estável, sem valores vazios ou padrão). */
export function filtrosParaUrl(filtros: FiltrosCatalogo): string {
  const params = new URLSearchParams();
  if (filtros.q) params.set("q", filtros.q);
  if (filtros.categoria) params.set("categoria", filtros.categoria);
  if (filtros.selos?.length) params.set("selos", [...filtros.selos].sort().join(","));
  if (filtros.objetivos?.length) params.set("objetivos", [...filtros.objetivos].sort().join(","));
  if (filtros.ordem && filtros.ordem !== "destaques") params.set("ordem", filtros.ordem);
  return params.toString();
}
