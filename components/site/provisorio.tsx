"use client";

import { Info } from "lucide-react";
import { useId, useState } from "react";

/**
 * Etiqueta "ⓘ provisório" ao lado de valores comerciais que a Mesa Divina ainda não informou
 * (frete, mínimo, desconto do kit, dias de entrega). Abre por toque ou foco, nunca só por hover.
 */
export function Provisorio({ texto = "Valor provisório do protótipo, ainda não confirmado pela Mesa Divina." }: { texto?: string }) {
  const [aberto, setAberto] = useState(false);
  const id = useId();
  return (
    <span className="relative inline-flex align-middle">
      <button
        type="button"
        aria-expanded={aberto}
        aria-controls={id}
        onClick={() => setAberto((a) => !a)}
        onBlur={() => setAberto(false)}
        onKeyDown={(e) => e.key === "Escape" && setAberto(false)}
        className="-my-2 inline-flex min-h-11 min-w-11 items-center justify-center gap-1 text-xs font-medium text-cobre-texto"
      >
        <Info aria-hidden className="size-4" />
        <span className="sr-only md:not-sr-only">provisório</span>
      </button>
      <span
        id={id}
        role="status"
        className={
          aberto
            ? "absolute bottom-full left-1/2 z-50 mb-1 w-56 -translate-x-1/2 rounded-lg bg-tinta px-3 py-2 text-left text-xs font-normal text-creme shadow-lg"
            : "sr-only"
        }
      >
        {aberto ? texto : ""}
      </span>
    </span>
  );
}
