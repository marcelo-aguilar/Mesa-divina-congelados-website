"use client";

import { useMemo } from "react";
import { type ModoRecebimento, type ResumoCarrinho, calcularCarrinho } from "@/lib/carrinho/calculo";
import { useCatalogo } from "@/features/loja/catalogo-cliente";
import { useCarrinho } from "./store";
import { useCarrinhoPronto } from "./hidratacao";

/** Resumo calculado com as mesmas regras do servidor (lib/carrinho/calculo.ts). */
export function useResumoCarrinho(modo?: ModoRecebimento): ResumoCarrinho & { pronto: boolean } {
  const itens = useCarrinho((s) => s.itens);
  const kits = useCarrinho((s) => s.kits);
  const { porId } = useCatalogo();
  const pronto = useCarrinhoPronto();
  const resumo = useMemo(() => calcularCarrinho({ itens, kits }, porId, modo), [itens, kits, porId, modo]);
  return { ...resumo, pronto };
}
