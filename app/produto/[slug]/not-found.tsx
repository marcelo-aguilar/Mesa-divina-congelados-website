import Link from "next/link";
import { BotaoAdicionar } from "@/features/carrinho/botao-adicionar";
import { CartaoProduto } from "@/features/catalogo/cartao-produto";
import { getFeaturedProducts } from "@/lib/dados/produtos";

export default async function ProdutoNaoEncontrado() {
  const destaques = await getFeaturedProducts(4);
  return (
    <div className="mx-auto max-w-7xl px-5 py-16 md:px-8 lg:px-12">
      <h1 className="text-h1 font-extrabold text-oliva">Esse prato não está no cardápio.</h1>
      <Link href="/cardapio" className="mt-6 inline-flex min-h-12 items-center rounded-xl bg-oliva px-6 font-semibold text-creme">
        Ver cardápio
      </Link>
      <h2 className="mt-14 text-h2 font-bold text-oliva">Destaques</h2>
      <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {destaques.map((p) => (
          <li key={p.id}>
            <CartaoProduto produto={p} acao={<BotaoAdicionar produto={p} className="w-full" />} />
          </li>
        ))}
      </ul>
    </div>
  );
}
