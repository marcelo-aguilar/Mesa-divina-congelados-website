"use client";

import { formatarPreco } from "@/lib/dinheiro";
import { useInterfaceCarrinho } from "./interface";
import { useResumoCarrinho } from "./resumo";

/** Barra fixa inferior (celular e tablet) com o total e "Ver carrinho"; só aparece com itens. */
export function MiniCarrinho() {
  const abrir = useInterfaceCarrinho((s) => s.abrirGaveta);
  const { unidades, subtotalCentavos, pronto } = useResumoCarrinho();
  if (!pronto || unidades === 0) return null;
  return (
    <>
      {/* reserva o espaço da barra no fim da página */}
      <div aria-hidden className="h-20 lg:hidden" />
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-linha bg-papel/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
          <p className="tabular text-sm text-tinta">
            <span className="font-semibold">
              {unidades} {unidades === 1 ? "item" : "itens"}
            </span>{" "}
            · {formatarPreco(subtotalCentavos)}
          </p>
          <button
            type="button"
            onClick={abrir}
            className="min-h-11 rounded-xl bg-oliva px-5 font-semibold text-creme hover:bg-oliva-escuro"
          >
            Ver carrinho
          </button>
        </div>
      </div>
    </>
  );
}
