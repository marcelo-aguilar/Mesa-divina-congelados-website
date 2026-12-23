"use client";

import { useSyncExternalStore } from "react";

/** true quando a media query casa (no servidor: false). */
export function useMidia(query: string): boolean {
  return useSyncExternalStore(
    (avisar) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", avisar);
      return () => mq.removeEventListener("change", avisar);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export const useTelaGrande = () => useMidia("(min-width: 768px)");
