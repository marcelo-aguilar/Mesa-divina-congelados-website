import type { Metadata } from "next";
import { AvisoIlustrativo } from "@/components/site/aviso-ilustrativo";
import { CartaoProduto } from "@/features/catalogo/cartao-produto";
import { CATEGORIAS } from "@/lib/catalogo/tipos";
import { getFilteredProducts } from "@/lib/dados/produtos";

export const metadata: Metadata = {
  title: "Cardápio",
  description: "Marmitas, caldos, salgados e doces congelados da Mesa Divina.",
};

export default async function Cardapio() {
  const produtos = await getFilteredProducts({ ordem: "destaques" });

  return (
    <div className="mx-auto max-w-7xl px-5 pt-10 md:px-8 lg:px-12">
      <h1 className="text-h1 font-bold text-oliva">Cardápio</h1>
      <AvisoIlustrativo className="mt-2 text-cinza-oliva" />
      {CATEGORIAS.map((categoria) => {
        const daCategoria = produtos.filter((p) => p.categoria === categoria.id);
        return (
          <section key={categoria.id} className="mt-12" aria-labelledby={`cat-${categoria.id}`}>
            <h2 id={`cat-${categoria.id}`} className="text-h2 font-bold text-oliva">
              {categoria.nome}
            </h2>
            <p className="text-cinza-oliva">{categoria.descricao}</p>
            <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {daCategoria.map((p) => (
                <li key={p.id}>
                  <CartaoProduto produto={p} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
