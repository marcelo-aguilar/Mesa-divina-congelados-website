"use client";

import { create } from "zustand";

export interface Aviso {
  id: number;
  mensagem: string;
  /** Ação opcional do aviso (ex.: "Desfazer"). "Ver carrinho" é sempre oferecido. */
  acao?: { rotulo: string; executar: () => void };
}

interface EstadoInterface {
  gavetaAberta: boolean;
  aviso: Aviso | null;
  abrirGaveta: () => void;
  fecharGaveta: () => void;
  definirGaveta: (aberta: boolean) => void;
  avisar: (mensagem: string, acao?: Aviso["acao"]) => void;
  limparAviso: () => void;
}

let proximoId = 1;

/** Estado de tela do carrinho (gaveta e aviso). Não é persistido. */
export const useInterfaceCarrinho = create<EstadoInterface>()((set) => ({
  gavetaAberta: false,
  aviso: null,
  abrirGaveta: () => set({ gavetaAberta: true }),
  fecharGaveta: () => set({ gavetaAberta: false }),
  definirGaveta: (gavetaAberta) => set({ gavetaAberta }),
  avisar: (mensagem, acao) => set({ aviso: { id: proximoId++, mensagem, acao } }),
  limparAviso: () => set({ aviso: null }),
}));
