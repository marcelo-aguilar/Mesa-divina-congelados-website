import Link from "next/link";
import { notFound } from "next/navigation";
import { BotaoAdicionar } from "@/features/carrinho/botao-adicionar";
import { MiniCarrinho } from "@/features/carrinho/mini-carrinho";
import { CartaoProduto } from "@/features/catalogo/cartao-produto";
import { Historia } from "@/features/historia/historia";
import { PosterCena } from "@/features/historia/poster-cena";
import { SecaoQuemFaz } from "@/features/home/quem-faz";
import { SecaoComoFunciona, SecaoDuvidasELojas, SecaoKits } from "@/features/home/secoes";
import { TITULO_HOME, TextoCena1, TextoCena2, TextoCena3, TextoCena4 } from "@/features/historia/textos";
import { getFeaturedProducts, getProductBySlug } from "@/lib/dados/produtos";

/** Produto herói da história 3D. */
const SLUG_HEROI = "coxinha-lowcarb-frango";

export default async function Home() {
  const [heroi, destaques] = await Promise.all([getProductBySlug(SLUG_HEROI), getFeaturedProducts(4)]);
  if (!heroi) notFound();

  return (
    <>
      <Historia
        titulo={TITULO_HOME}
        cenas={[
          { texto: <TextoCena1 />, poster: <PosterCena />, lado: "centro" },
          { texto: <TextoCena2 ingredientes={heroi.ingredientes} foto={heroi.imagens[0]?.src} />, lado: "direita" },
          { texto: <TextoCena3 produto={heroi} />, lado: "centro" },
          { texto: <TextoCena4 />, lado: "centro" },
        ]}
        alturaVh={{ desktop: 500, celular: 380 }}
        progressoMaximo={1}
      />

      <section id="destaques" className="mx-auto max-w-7xl px-5 pt-4 pb-20 md:px-8 lg:px-12" aria-labelledby="titulo-destaques">
        <div className="flex items-end justify-between gap-4">
          <h2 id="titulo-destaques" className="text-h2 font-bold text-oliva">
            Destaques
          </h2>
          <Link href="/cardapio" className="inline-flex min-h-11 items-center font-medium text-oliva underline underline-offset-4">
            Ver todos
          </Link>
        </div>
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {destaques.map((p) => (
            <li key={p.id}>
              <CartaoProduto produto={p} acao={<BotaoAdicionar produto={p} className="w-full" />} />
            </li>
          ))}
        </ul>
      </section>
      <SecaoKits />
      <SecaoQuemFaz />
      <SecaoComoFunciona />
      <SecaoDuvidasELojas />
      <MiniCarrinho />
    </>
  );
}
