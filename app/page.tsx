import Link from "next/link";
import { CartaoProduto } from "@/features/catalogo/cartao-produto";
import { getFeaturedProducts } from "@/lib/dados/produtos";

export default async function Home() {
  const destaques = await getFeaturedProducts(4);

  return (
    <>
      <section className="mx-auto max-w-7xl px-5 pt-14 pb-20 md:px-8 md:pt-24 lg:px-12" aria-labelledby="titulo-home">
        <p className="text-eyebrow font-medium tracking-[0.3em] text-cobre-texto uppercase">Congelados saudáveis</p>
        <h1 id="titulo-home" className="mt-4 text-display font-extrabold text-oliva uppercase">
          Do freezer
          <span className="block font-script text-script font-normal text-cobre normal-case">à mesa,</span>
          com sabor.
        </h1>
        <p className="mt-6 max-w-xl text-lg text-cinza-oliva">
          Marmitas, caldos, salgados e doces feitos à mão. Opções sem glúten, sem leite e sem açúcar.
        </p>
        <Link
          href="/cardapio"
          className="mt-8 inline-flex min-h-12 items-center rounded-xl bg-oliva px-7 text-lg font-semibold text-creme transition-colors hover:bg-oliva-escuro"
        >
          Ver cardápio
        </Link>
      </section>

      <section className="mx-auto max-w-7xl px-5 md:px-8 lg:px-12" aria-labelledby="titulo-destaques">
        <h2 id="titulo-destaques" className="text-h2 font-bold text-oliva">
          Destaques
        </h2>
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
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
