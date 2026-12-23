"use client";

import { createContext, type ReactNode, use, useMemo } from "react";
import type { Produto } from "@/lib/catalogo/tipos";

interface Catalogo {
  produtos: readonly Produto[];
  porId: ReadonlyMap<string, Produto>;
}

const Contexto = createContext<Catalogo | null>(null);

/**
 * Catálogo (12 itens) entregue pelo servidor via layout, para a gaveta do carrinho e o kit
 * mostrarem nome, foto e preço sem outra ida à rede. O carrinho continua guardando só ids;
 * o servidor recalcula tudo no checkout.
 */
export function ProvedorCatalogo({ produtos, children }: { produtos: Produto[]; children: ReactNode }) {
  const valor = useMemo(() => ({ produtos, porId: new Map(produtos.map((p) => [p.id, p])) }), [produtos]);
  return <Contexto value={valor}>{children}</Contexto>;
}

export function useCatalogo(): Catalogo {
  const c = use(Contexto);
  if (!c) throw new Error("useCatalogo fora de <ProvedorCatalogo>");
  return c;
}
