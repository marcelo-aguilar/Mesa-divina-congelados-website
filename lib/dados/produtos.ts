import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { filtrarProdutos } from "@/lib/catalogo/filtros";
import type { FiltrosCatalogo, Produto } from "@/lib/catalogo/tipos";
import { escolherRepositorio } from "./repositorio";

/**
 * Camada de acesso aos produtos. Componentes usam SÓ estas funções.
 * A fonte (PostgreSQL com DATABASE_URL, senão mocks) é escolhida em `repositorio.ts`.
 */
const repositorio = escolherRepositorio();

export async function getProducts(): Promise<Produto[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("produtos");
  return repositorio.listar();
}

export async function getProductBySlug(slug: string): Promise<Produto | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("produtos", `produto:${slug}`);
  return repositorio.porSlug(slug);
}

export async function getProductsByIds(ids: string[]): Promise<Produto[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("produtos");
  return repositorio.porIds(ids);
}

/** Filtros vêm da URL (lidos fora do escopo cacheado) e entram aqui como argumento. */
export async function getFilteredProducts(filtros: FiltrosCatalogo): Promise<Produto[]> {
  const produtos = await getProducts();
  return filtrarProdutos(produtos, filtros);
}

export async function getFeaturedProducts(limite = 4): Promise<Produto[]> {
  const produtos = await getProducts();
  return produtos.filter((p) => p.destaque && p.estoque > 0).slice(0, limite);
}

/** Complementos sugeridos na ficha ("Combina com"): outras categorias primeiro, depois a mesma; nunca o próprio. */
export async function getSuggestedProducts(produto: Produto, limite = 3): Promise<Produto[]> {
  const produtos = await getProducts();
  const candidatos = produtos.filter((p) => p.id !== produto.id && p.estoque > 0);
  const outrasCategorias = candidatos.filter((p) => p.categoria !== produto.categoria);
  const mesmaCategoria = candidatos.filter((p) => p.categoria === produto.categoria);
  return [...outrasCategorias, ...mesmaCategoria].slice(0, limite);
}
