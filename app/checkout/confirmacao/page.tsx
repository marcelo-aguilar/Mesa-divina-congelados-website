import type { Metadata } from "next";
import { Suspense } from "react";
import { Confirmacao } from "@/features/checkout/confirmacao";

export const metadata: Metadata = { title: "Pedido simulado" };

export default function PaginaConfirmacao() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-10">
      <Suspense fallback={<p className="py-16 text-center text-cinza-oliva">Carregando…</p>}>
        <Confirmacao />
      </Suspense>
    </div>
  );
}
