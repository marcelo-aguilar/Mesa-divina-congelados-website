"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

let atual: string | null = null;
let anterior: string | null = null;

/** Guarda a rota anterior da navegação no cliente (document.referrer não muda entre rotas do app). */
export function RastrearNavegacao() {
  const caminho = usePathname();
  useEffect(() => {
    if (caminho !== atual) {
      anterior = atual;
      atual = caminho;
    }
  }, [caminho]);
  return null;
}

export const rotaAnterior = () => anterior;
