"use client";

import { useEffect } from "react";
import { useInterfaceCarrinho } from "./interface";

/** Aviso curto no rodapé ("… adicionado · Ver carrinho"), anunciado por aria-live. */
export function AvisoCarrinho() {
  const aviso = useInterfaceCarrinho((s) => s.aviso);
  const limpar = useInterfaceCarrinho((s) => s.limparAviso);
  const abrir = useInterfaceCarrinho((s) => s.abrirGaveta);
  const gavetaAberta = useInterfaceCarrinho((s) => s.gavetaAberta);

  useEffect(() => {
    if (!aviso) return;
    const t = window.setTimeout(limpar, aviso.acao ? 5000 : 4000);
    return () => window.clearTimeout(t);
  }, [aviso, limpar]);

  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex justify-center px-4 md:bottom-6">
      {aviso && !gavetaAberta && (
        <div
          key={aviso.id}
          className="pointer-events-auto flex max-w-md items-center gap-3 rounded-2xl bg-oliva-escuro py-2 pr-2 pl-4 text-creme shadow-quente motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2"
        >
          <p className="text-sm">{aviso.mensagem}</p>
          {aviso.acao && (
            <button
              type="button"
              className="min-h-11 rounded-xl px-3 text-sm font-semibold text-cobre-claro underline-offset-4 hover:underline"
              onClick={() => {
                aviso.acao?.executar();
                limpar();
              }}
            >
              {aviso.acao.rotulo}
            </button>
          )}
          <button
            type="button"
            className="min-h-11 shrink-0 rounded-xl bg-creme px-3 text-sm font-semibold text-oliva-escuro"
            onClick={() => {
              limpar();
              abrir();
            }}
          >
            Ver carrinho
          </button>
        </div>
      )}
    </div>
  );
}
