import { REGRAS } from "@/config/loja";
import type { Carrinho, ItemCarrinho, KitCarrinho } from "./tipos";

/** Garante inteiro entre 0 e o máximo por item. NaN e valores quebrados viram 0. */
export function normalizarQuantidade(quantidade: number, maximo: number = REGRAS.quantidadeMaximaPorItem): number {
  if (!Number.isFinite(quantidade)) return 0;
  return Math.min(Math.max(Math.trunc(quantidade), 0), maximo);
}

export function definirQuantidade(carrinho: Carrinho, produtoId: string, quantidade: number): Carrinho {
  const q = normalizarQuantidade(quantidade);
  const semItem = carrinho.itens.filter((i) => i.produtoId !== produtoId);
  if (q === 0) return { ...carrinho, itens: semItem };
  const existe = carrinho.itens.some((i) => i.produtoId === produtoId);
  const itens = existe
    ? carrinho.itens.map((i) => (i.produtoId === produtoId ? { ...i, quantidade: q } : i))
    : [...carrinho.itens, { produtoId, quantidade: q }];
  return { ...carrinho, itens };
}

export function adicionarItem(carrinho: Carrinho, produtoId: string, quantidade = 1): Carrinho {
  const atual = quantidadeNoCarrinho(carrinho, produtoId);
  return definirQuantidade(carrinho, produtoId, atual + quantidade);
}

export function removerItem(carrinho: Carrinho, produtoId: string): Carrinho {
  return definirQuantidade(carrinho, produtoId, 0);
}

export function quantidadeNoCarrinho(carrinho: Carrinho, produtoId: string): number {
  return carrinho.itens.find((i) => i.produtoId === produtoId)?.quantidade ?? 0;
}

export function adicionarKit(carrinho: Carrinho, kit: KitCarrinho): Carrinho {
  const itens: ItemCarrinho[] = kit.itens
    .map((i) => ({ produtoId: i.produtoId, quantidade: normalizarQuantidade(i.quantidade, kit.tamanho) }))
    .filter((i) => i.quantidade > 0);
  const outros = carrinho.kits.filter((k) => k.id !== kit.id);
  return { ...carrinho, kits: [...outros, { ...kit, itens }] };
}

export function removerKit(carrinho: Carrinho, kitId: string): Carrinho {
  return { ...carrinho, kits: carrinho.kits.filter((k) => k.id !== kitId) };
}

/** Quantidade de unidades (itens avulsos + unidades dentro de kits), para o badge do carrinho. */
export function totalDeUnidades(carrinho: Carrinho): number {
  const avulsos = carrinho.itens.reduce((s, i) => s + i.quantidade, 0);
  const emKits = carrinho.kits.reduce((s, k) => s + k.itens.reduce((t, i) => t + i.quantidade, 0), 0);
  return avulsos + emKits;
}
