"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  adicionarItem,
  adicionarKit,
  definirQuantidade,
  removerItem,
  removerKit,
} from "@/lib/carrinho/operacoes";
import { CARRINHO_VAZIO, type Carrinho, type KitCarrinho } from "@/lib/carrinho/tipos";

interface EstadoCarrinho extends Carrinho {
  adicionar: (produtoId: string, quantidade?: number) => void;
  definirQuantidade: (produtoId: string, quantidade: number) => void;
  remover: (produtoId: string) => void;
  salvarKit: (kit: KitCarrinho) => void;
  removerKit: (kitId: string) => void;
  limpar: () => void;
}

const dados = (s: EstadoCarrinho): Carrinho => ({ itens: s.itens, kits: s.kits });

/**
 * Carrinho persistido no navegador. Guarda SÓ ids e quantidades.
 * As regras ficam em lib/carrinho/operacoes.ts (testadas no Vitest).
 */
export const useCarrinho = create<EstadoCarrinho>()(
  persist(
    (set) => ({
      ...CARRINHO_VAZIO,
      adicionar: (id, q = 1) => set((s) => adicionarItem(dados(s), id, q)),
      definirQuantidade: (id, q) => set((s) => definirQuantidade(dados(s), id, q)),
      remover: (id) => set((s) => removerItem(dados(s), id)),
      salvarKit: (kit) => set((s) => adicionarKit(dados(s), kit)),
      removerKit: (kitId) => set((s) => removerKit(dados(s), kitId)),
      limpar: () => set({ ...CARRINHO_VAZIO }),
    }),
    {
      name: "mesa-divina:carrinho",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ itens: s.itens, kits: s.kits }),
      // Não hidrata no servidor; o componente chama `rehydrate` no cliente (evita divergência de HTML).
      skipHydration: true,
    },
  ),
);
