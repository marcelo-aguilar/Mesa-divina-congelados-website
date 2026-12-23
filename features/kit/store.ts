"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { ItemCarrinho } from "@/lib/carrinho/tipos";
import { adicionarAoKit, removerDoKit } from "@/lib/kit/montagem";

interface EstadoKit {
  itens: ItemCarrinho[];
  /** Id do kit do carrinho que está sendo editado (null = kit novo). */
  editando: string | null;
  mais: (produtoId: string, tamanho: number) => void;
  menos: (produtoId: string) => void;
  carregar: (itens: ItemCarrinho[], editando: string | null) => void;
  limpar: () => void;
}

/** Kit em montagem, salvo no navegador (sobrevive a recarregar). */
export const useKit = create<EstadoKit>()(
  persist(
    (set) => ({
      itens: [],
      editando: null,
      mais: (id, tamanho) => set((s) => ({ itens: adicionarAoKit(s.itens, id, tamanho) })),
      menos: (id) => set((s) => ({ itens: removerDoKit(s.itens, id) })),
      carregar: (itens, editando) => set({ itens: itens.map((i) => ({ ...i })), editando }),
      limpar: () => set({ itens: [], editando: null }),
    }),
    {
      name: "mesa-divina:kit",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ itens: s.itens, editando: s.editando }),
      skipHydration: true,
    },
  ),
);
