import type { Metadata } from "next";
import { Suspense } from "react";
import { Cardapio } from "@/features/catalogo/cardapio";
import { EsqueletoGrade } from "@/features/catalogo/esqueleto";

export const metadata: Metadata = {
  title: "Cardápio",
  description: "Marmitas, caldos, salgados e doces congelados da Mesa Divina, com filtros por selo e objetivo.",
};

/**
 * Filtros vivem na URL (?categoria=&selos=&objetivos=&ordem=&q=). Os dados vêm do layout
 * (ProvedorCatalogo) e o filtro roda com as mesmas funções puras de lib/catalogo/filtros.ts.
 */
export default function PaginaCardapio() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-5 pt-8 pb-16 md:px-8 lg:px-12">
          <h1 className="text-h1 font-extrabold text-oliva">Cardápio</h1>
          <div className="mt-24">
            <EsqueletoGrade />
          </div>
        </div>
      }
    >
      <Cardapio />
    </Suspense>
  );
}
