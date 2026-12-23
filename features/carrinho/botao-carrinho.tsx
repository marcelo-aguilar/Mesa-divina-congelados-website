"use client";

import { ShoppingBag } from "lucide-react";
import { formatarPreco } from "@/lib/dinheiro";
import { useInterfaceCarrinho } from "./interface";
import { useResumoCarrinho } from "./resumo";

/** Ícone do carrinho no cabeçalho: contador (e subtotal no desktop). */
export function BotaoCarrinho() {
  const abrir = useInterfaceCarrinho((s) => s.abrirGaveta);
  const { unidades, subtotalCentavos, pronto } = useResumoCarrinho();
  const n = pronto ? unidades : 0;
  return (
    <button
      type="button"
      onClick={abrir}
      className="relative inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full px-2.5 text-oliva transition-colors hover:bg-salvia-claro"
      aria-label={`Carrinho, ${n} ${n === 1 ? "item" : "itens"}`}
    >
      <ShoppingBag aria-hidden className="size-6" />
      {n > 0 && (
        <span
          key={n}
          className="tabular absolute -top-0.5 right-0 flex min-w-5 items-center justify-center rounded-full bg-cobre-texto px-1 text-xs font-bold text-white motion-safe:animate-in motion-safe:zoom-in-50 lg:static"
        >
          {n}
        </span>
      )}
      {n > 0 && <span className="tabular hidden text-sm font-semibold lg:inline">{formatarPreco(subtotalCentavos)}</span>}
    </button>
  );
}
