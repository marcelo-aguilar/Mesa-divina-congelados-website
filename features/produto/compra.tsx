"use client";

import { useState } from "react";
import { useAcoesCarrinho } from "@/features/carrinho/acoes";
import { useCarrinhoPronto } from "@/features/carrinho/hidratacao";
import { ControleQuantidade } from "@/features/carrinho/quantidade";
import { useCarrinho } from "@/features/carrinho/store";
import type { Produto } from "@/lib/catalogo/tipos";
import { formatarPreco } from "@/lib/dinheiro";
import { cn } from "@/lib/utils";
import { linkWhatsapp } from "@/lib/whatsapp";

/**
 * Área de compra da ficha: barra fixa no celular/tablet, bloco na coluna fixa no desktop.
 * Se o item já está no carrinho: "No carrinho: n · Atualizar".
 */
export function CompraProduto({ produto, variante }: { produto: Produto; variante: "barra" | "bloco" }) {
  const pronto = useCarrinhoPronto();
  const noCarrinho = useCarrinho((s) => s.itens.find((i) => i.produtoId === produto.id)?.quantidade ?? 0);
  const [escolhida, setEscolhida] = useState<number | null>(null);
  const quantidade = escolhida ?? (pronto && noCarrinho > 0 ? noCarrinho : 1);
  const { adicionar, definir } = useAcoesCarrinho();
  const maximo = Math.min(produto.estoque, 20);

  if (produto.estoque === 0) {
    const link = linkWhatsapp(`Olá! Quando o(a) ${produto.nome} volta ao estoque?`);
    return (
      <div className={cn(variante === "barra" && "flex items-center justify-between gap-3")}>
        <p className="font-semibold text-erro">Esgotado</p>
        {link && (
          <a href={link} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center rounded-xl border-2 border-oliva px-4 font-semibold text-oliva">
            Avise-me pelo WhatsApp
          </a>
        )}
      </div>
    );
  }

  const acao = () => {
    if (noCarrinho > 0) definir(produto, quantidade);
    else adicionar(produto, quantidade);
    setEscolhida(null);
  };
  const igual = noCarrinho > 0 && quantidade === noCarrinho;

  return (
    <div className={cn(variante === "barra" ? "flex items-center gap-3" : "space-y-4")}>
      {variante === "barra" && <p className="tabular hidden text-lg font-bold min-[400px]:block">{formatarPreco(produto.precoCentavos)}</p>}
      {variante === "bloco" && <p className="text-sm font-medium text-cinza-oliva">Quantidade</p>}
      <ControleQuantidade valor={quantidade} nome={produto.nome} minimo={1} maximo={maximo} aoMudar={setEscolhida} />
      <button
        type="button"
        onClick={acao}
        disabled={igual}
        className={cn(
          "min-h-12 flex-1 rounded-xl bg-oliva px-5 text-lg font-semibold text-creme transition-colors hover:bg-oliva-escuro disabled:cursor-default disabled:bg-salvia-claro disabled:text-oliva",
          variante === "bloco" && "w-full",
        )}
      >
        {noCarrinho > 0 && pronto ? (igual ? `No carrinho: ${noCarrinho}` : "Atualizar") : "Adicionar"}
      </button>
      {variante === "bloco" && pronto && noCarrinho > 0 && !igual && (
        <p className="text-sm text-cinza-oliva">No carrinho: {noCarrinho}</p>
      )}
    </div>
  );
}
