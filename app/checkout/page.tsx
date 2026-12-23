import type { Metadata } from "next";
import { ArrowLeft, Info } from "lucide-react";
import Link from "next/link";
import { FormularioCheckout } from "@/features/checkout/formulario";

export const metadata: Metadata = { title: "Finalizar pedido" };

export default function PaginaCheckout() {
  return (
    <>
      <div role="note" className="bg-oliva-escuro px-5 py-2.5 text-center text-sm text-creme">
        <Info aria-hidden className="mr-1.5 inline size-4 align-[-3px]" />
        Simulação: nenhum pagamento é feito e nenhum pedido é enviado.
      </div>
      <div className="mx-auto max-w-6xl px-5 pt-6 pb-16 md:px-8">
        <Link href="/cardapio" className="inline-flex min-h-11 items-center gap-1.5 font-medium text-oliva">
          <ArrowLeft aria-hidden className="size-4" /> Voltar ao cardápio
        </Link>
        <h1 className="mt-2 mb-8 text-h1 font-extrabold text-oliva">Finalizar pedido</h1>
        <FormularioCheckout />
      </div>
    </>
  );
}
