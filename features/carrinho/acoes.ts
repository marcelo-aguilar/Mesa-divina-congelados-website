"use client";

import type { Produto } from "@/lib/catalogo/tipos";
import { useInterfaceCarrinho } from "./interface";
import { useCarrinho } from "./store";

/** Ações do carrinho com os avisos da interface (adicionar não abre a gaveta). */
export function useAcoesCarrinho() {
  const avisar = useInterfaceCarrinho((s) => s.avisar);
  const adicionar = useCarrinho((s) => s.adicionar);
  const definir = useCarrinho((s) => s.definirQuantidade);

  return {
    adicionar(produto: Produto, quantidade = 1) {
      adicionar(produto.id, quantidade);
      avisar(`${produto.nome} adicionado`);
    },
    /** Quantidade 0 remove, com "Desfazer" por alguns segundos. */
    definir(produto: Produto, quantidade: number) {
      const anterior = useCarrinho.getState().itens.find((i) => i.produtoId === produto.id)?.quantidade ?? 0;
      definir(produto.id, quantidade);
      if (quantidade <= 0 && anterior > 0) {
        avisar(`${produto.nome} removido`, { rotulo: "Desfazer", executar: () => definir(produto.id, anterior) });
      }
    },
  };
}
