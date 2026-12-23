import { notFound } from "next/navigation";
import { CartaoProduto } from "@/features/catalogo/cartao-produto";
import { Historia } from "@/features/historia/historia";
import { PosterCena } from "@/features/historia/poster-cena";
import { TextoCena1, TextoCena2, TextoCena3, TextoCena4 } from "@/features/historia/textos";
import { getFeaturedProducts, getProductBySlug } from "@/lib/dados/produtos";

/** Produto herói da história 3D (docs/fase-1b/05-storyboard-3d.md). */
const SLUG_HEROI = "coxinha-lowcarb-frango";

export default async function Home() {
  const [heroi, destaques] = await Promise.all([getProductBySlug(SLUG_HEROI), getFeaturedProducts(4)]);
  if (!heroi) notFound();

  return (
    <>
      <Historia
        cenas={[
          { texto: <TextoCena1 />, poster: <PosterCena numero={1} prioridade />, lado: "esquerda" },
          { texto: <TextoCena2 ingredientes={heroi.ingredientes} />, poster: <PosterCena numero={2} />, lado: "direita" },
          { texto: <TextoCena3 produto={heroi} />, poster: <PosterCena numero={3} />, lado: "esquerda" },
          { texto: <TextoCena4 />, lado: "centro" },
        ]}
        alturaVh={{ desktop: 500, celular: 380 }}
        progressoMaximo={1}
      />

      <section id="destaques" className="mx-auto max-w-7xl px-5 pt-4 pb-20 md:px-8 lg:px-12" aria-labelledby="titulo-destaques">
        <h2 id="titulo-destaques" className="text-h2 font-bold text-oliva">
          Destaques
        </h2>
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {destaques.map((p) => (
            <li key={p.id}>
              <CartaoProduto produto={p} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
