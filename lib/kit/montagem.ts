import { KITS, type TamanhoKit } from "@/config/loja";
import type { CategoriaId, Produto } from "@/lib/catalogo/tipos";
import type { ItemCarrinho } from "@/lib/carrinho/tipos";

export function tamanhoDoKit(quantidade: number): TamanhoKit | undefined {
  return KITS.tamanhos.find((t) => t.quantidade === quantidade);
}

export function podeEntrarNoKit(produto: Pick<Produto, "categoria">): boolean {
  return (KITS.categoriasPermitidas as readonly CategoriaId[]).includes(produto.categoria);
}

export function unidadesNoKit(itens: readonly ItemCarrinho[]): number {
  return itens.reduce((s, i) => s + i.quantidade, 0);
}

/**
 * Adiciona uma unidade ao kit sem nunca passar do tamanho.
 * Devolve a mesma lista quando o kit já está completo.
 */
export function adicionarAoKit(itens: readonly ItemCarrinho[], produtoId: string, tamanho: number): ItemCarrinho[] {
  if (unidadesNoKit(itens) >= tamanho) return [...itens];
  const existe = itens.some((i) => i.produtoId === produtoId);
  return existe
    ? itens.map((i) => (i.produtoId === produtoId ? { ...i, quantidade: i.quantidade + 1 } : i))
    : [...itens, { produtoId, quantidade: 1 }];
}

export function removerDoKit(itens: readonly ItemCarrinho[], produtoId: string): ItemCarrinho[] {
  return itens
    .map((i) => (i.produtoId === produtoId ? { ...i, quantidade: i.quantidade - 1 } : i))
    .filter((i) => i.quantidade > 0);
}

export interface SituacaoKit {
  tamanhoValido: boolean;
  unidades: number;
  faltam: number;
  excedente: number;
  completo: boolean;
  /** Produtos que não existem ou cuja categoria não pode entrar no kit. */
  produtosInvalidos: string[];
}

export function situacaoDoKit(
  tamanho: number,
  itens: readonly ItemCarrinho[],
  produtosPorId: ReadonlyMap<string, Produto>,
): SituacaoKit {
  const unidades = unidadesNoKit(itens);
  const produtosInvalidos = itens
    .filter((i) => {
      const p = produtosPorId.get(i.produtoId);
      return !p || !podeEntrarNoKit(p);
    })
    .map((i) => i.produtoId);
  const tamanhoValido = Boolean(tamanhoDoKit(tamanho));
  return {
    tamanhoValido,
    unidades,
    faltam: Math.max(tamanho - unidades, 0),
    excedente: Math.max(unidades - tamanho, 0),
    completo: tamanhoValido && unidades === tamanho && produtosInvalidos.length === 0,
    produtosInvalidos,
  };
}

/**
 * Ao trocar para um tamanho menor, avisa quantas unidades sobram em vez de apagar escolhas
 * (docs/fase-1b/06-wireframes.md, Monte seu kit).
 */
export function unidadesQueSobram(itens: readonly ItemCarrinho[], novoTamanho: number): number {
  return Math.max(unidadesNoKit(itens) - novoTamanho, 0);
}

/** Pratos por gaveta do freezer: kits de 5, 10 e 15 têm 1, 2 e 3 gavetas. */
export const PRATOS_POR_GAVETA = 5;

export interface Pote {
  /** Única por unidade ("p05-2" = segundo p05): identifica o pote que acabou de entrar. */
  chave: string;
  produtoId: string;
}

/** Abre as quantidades em potes, um por vaga. O que passar do tamanho não cabe no freezer. */
export function potesDoKit(itens: readonly ItemCarrinho[], tamanho: number): Pote[] {
  return itens
    .flatMap((i) => Array.from({ length: i.quantidade }, (_, n) => ({ chave: `${i.produtoId}-${n + 1}`, produtoId: i.produtoId })))
    .slice(0, tamanho);
}
