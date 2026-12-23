"use client";

import { Plus } from "lucide-react";
import type { Produto } from "@/lib/catalogo/tipos";
import { cn } from "@/lib/utils";
import { useAcoesCarrinho } from "./acoes";
import { useCarrinhoPronto } from "./hidratacao";
import { ControleQuantidade } from "./quantidade";
import { useCarrinho } from "./store";

/** "Adicionar" que vira − n + no mesmo lugar (mesma altura, o card não pula). */
export function BotaoAdicionar({ produto, className }: { produto: Produto; className?: string }) {
  const pronto = useCarrinhoPronto();
  const quantidade = useCarrinho((s) => s.itens.find((i) => i.produtoId === produto.id)?.quantidade ?? 0);
  const { adicionar, definir } = useAcoesCarrinho();

  if (pronto && quantidade > 0) {
    return (
      <ControleQuantidade
        valor={quantidade}
        nome={produto.nome}
        aoMudar={(q) => definir(produto, q)}
        maximo={Math.min(produto.estoque, 20)}
        className={cn("justify-between", className)}
      />
    );
  }
  return (
    <button
      type="button"
      onClick={() => adicionar(produto)}
      className={cn(
        "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-oliva px-4 font-semibold text-creme transition-colors hover:bg-oliva-escuro",
        className,
      )}
    >
      <Plus aria-hidden className="size-5" />
      Adicionar<span className="sr-only"> {produto.nome}</span>
    </button>
  );
}
