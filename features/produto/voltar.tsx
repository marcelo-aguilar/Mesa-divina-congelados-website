"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { rotaAnterior } from "@/features/loja/navegacao";

/** "← Cardápio": usa o histórico quando a pessoa veio do cardápio (mantém filtros e rolagem). */
export function VoltarCardapio({ rotulo }: { rotulo: string }) {
  const router = useRouter();
  return (
    <Link
      href="/cardapio"
      onClick={(e) => {
        if (rotaAnterior() === "/cardapio") {
          e.preventDefault();
          router.back();
        }
      }}
      className="inline-flex min-h-11 items-center gap-1.5 font-medium text-oliva underline-offset-4 hover:underline"
    >
      <ArrowLeft aria-hidden className="size-4" /> {rotulo}
    </Link>
  );
}
