"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useCarrinho } from "./store";

/** Lê o carrinho do localStorage uma vez, já no cliente (o servidor sempre vê o carrinho vazio). */
export function HidratarCarrinho() {
  useEffect(() => {
    void useCarrinho.persist.rehydrate();
  }, []);
  return null;
}

/** true depois que o carrinho foi lido do localStorage. Antes disso, não mostre contagens. */
export function useCarrinhoPronto(): boolean {
  return useSyncExternalStore(
    (avisar) => useCarrinho.persist.onFinishHydration(avisar),
    () => useCarrinho.persist.hasHydrated(),
    () => false,
  );
}
