import type { Metadata } from "next";
import { Suspense } from "react";
import { MontarKit } from "@/features/kit/montar-kit";

export const metadata: Metadata = {
  title: "Monte seu kit",
  description: "Escolha 5, 10 ou 15 marmitas e caldos da Mesa Divina e monte o seu kit.",
};

export default function PaginaKit() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-5 pt-8 md:px-8 lg:px-12">
          <h1 className="text-h1 font-extrabold text-oliva">Monte seu kit</h1>
        </div>
      }
    >
      <MontarKit />
    </Suspense>
  );
}
