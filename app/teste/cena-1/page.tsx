import type { Metadata } from "next";
import { Historia } from "@/features/historia/historia";
import { PosterCena } from "@/features/historia/poster-cena";
import { TextoCena1 } from "@/features/historia/textos";
import { FAIXAS } from "@/components/three/faixas";

export const metadata: Metadata = {
  title: "Teste técnico · cena 1",
  robots: { index: false, follow: false },
};

/**
 * Rota do teste técnico da Fase 3 (docs/fase-1b/07-riscos-3d.md).
 * Cena 1 + transição T1 em 300 vh de scroll. Use ?debug=1 e ?nivel=medio|leve|estatico.
 * A história completa (com ?debug=1) está na home.
 */
export default function TesteCena1() {
  return (
    <>
      <Historia
        cenas={[{ texto: <TextoCena1 />, poster: <PosterCena numero={1} prioridade />, lado: "esquerda" }]}
        alturaVh={{ desktop: 300, celular: 240 }}
        progressoMaximo={FAIXAS.t1[1]}
      />
      <section className="mx-auto max-w-3xl px-5 py-24 text-center">
        <h2 className="text-h2 font-bold text-oliva">Fim do teste da cena 1</h2>
        <p className="mt-3 text-cinza-oliva">Role para cima e para baixo para testar a reversão.</p>
      </section>
    </>
  );
}
