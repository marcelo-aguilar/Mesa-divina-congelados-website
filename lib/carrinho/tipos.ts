/**
 * O que o navegador guarda: só ids e quantidades (nunca preço).
 * Preço e total vêm da camada de dados e são recalculados no servidor no checkout.
 */
export interface ItemCarrinho {
  produtoId: string;
  quantidade: number;
}

export interface KitCarrinho {
  /** Id local do kit (vários kits podem coexistir). */
  id: string;
  tamanho: number;
  itens: ItemCarrinho[];
}

export interface Carrinho {
  itens: ItemCarrinho[];
  kits: KitCarrinho[];
}

export const CARRINHO_VAZIO: Carrinho = { itens: [], kits: [] };
