import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BotaoAdicionar } from "@/features/carrinho/botao-adicionar";
import { CartaoProduto } from "@/features/catalogo/cartao-produto";
import { ImagemProduto } from "@/features/catalogo/imagem-produto";
import { Selos } from "@/features/catalogo/selos";
import { CompraProduto } from "@/features/produto/compra";
import { DetalhesProduto } from "@/features/produto/detalhes";
import { VoltarCardapio } from "@/features/produto/voltar";
import { CATEGORIAS } from "@/lib/catalogo/tipos";
import { getProductBySlug, getProducts, getSuggestedProducts } from "@/lib/dados/produtos";
import { formatarPreco } from "@/lib/dinheiro";
import { podeEntrarNoKit } from "@/lib/kit/montagem";

const n = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });

export async function generateStaticParams() {
  const produtos = await getProducts();
  return produtos.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/produto/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const produto = await getProductBySlug(slug);
  if (!produto) return { title: "Prato não encontrado" };
  return {
    title: produto.nome,
    description: produto.descricao,
    openGraph: produto.imagens[0] ? { images: [{ url: produto.imagens[0].src, alt: produto.imagens[0].alt }] } : undefined,
  };
}

export default async function PaginaProduto({ params }: PageProps<"/produto/[slug]">) {
  const { slug } = await params;
  const produto = await getProductBySlug(slug);
  if (!produto) notFound();
  const sugestoes = await getSuggestedProducts(produto, 4);
  const categoria = CATEGORIAS.find((c) => c.id === produto.categoria);
  const numeros: [string, string][] = [
    [`${n.format(produto.nutricao.kcal)}`, "kcal"],
    [`${n.format(produto.nutricao.proteinaG)} g`, "proteína"],
    [`${n.format(produto.nutricao.carboidratoG)} g`, "carboidratos"],
    [`${n.format(produto.nutricao.gorduraG)} g`, "gorduras"],
  ];

  return (
    <div className="mx-auto max-w-7xl px-5 pt-4 pb-28 md:px-8 lg:px-12 lg:pb-16">
      <nav aria-label="Trilha" className="flex flex-wrap items-center gap-1 text-sm">
        <VoltarCardapio rotulo="Cardápio" />
        {categoria && (
          <>
            <span aria-hidden className="text-cinza-oliva">
              /
            </span>
            <Link href={`/cardapio?categoria=${categoria.id}`} className="inline-flex min-h-11 items-center px-1 text-cinza-oliva underline-offset-4 hover:underline">
              {categoria.nome}
            </Link>
          </>
        )}
      </nav>

      <div className="mt-2 grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
        <div>
          <ImagemProduto produto={produto} sizes="(min-width: 1024px) 50vw, 100vw" priority className="rounded-[var(--radius-card)]" />
        </div>

        <div className="lg:sticky lg:top-24 lg:self-start">
          <p className="text-sm font-medium tracking-[0.2em] text-cobre-texto uppercase">{categoria?.nome}</p>
          <h1 className="mt-1 text-h1 font-extrabold text-oliva">{produto.nome}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <span className="text-cinza-oliva">{produto.apresentacao}</span>
            <Selos selos={produto.selos} />
          </div>
          <p className="tabular mt-4 text-3xl font-bold">{formatarPreco(produto.precoCentavos)}</p>
          <dl className="mt-5 grid grid-cols-4 gap-2">
            {numeros.map(([valor, rotulo]) => (
              <div key={rotulo} className="rounded-xl bg-salvia-claro px-2 py-3 text-center">
                <dd className="tabular text-lg font-bold text-oliva-escuro sm:text-xl">{valor}</dd>
                <dt className="text-xs text-cinza-oliva">{rotulo}</dt>
              </div>
            ))}
          </dl>
          <p className="mt-1 text-xs text-cinza-oliva">Por porção de {produto.nutricao.porcao}.</p>
          <p className="mt-5 text-lg text-tinta">{produto.descricao}</p>
          <div className="mt-6 hidden rounded-[var(--radius-card)] border border-linha bg-papel p-5 lg:block">
            <CompraProduto produto={produto} variante="bloco" />
          </div>
          {podeEntrarNoKit(produto) && (
            <Link href="/monte-seu-kit" className="mt-4 inline-flex min-h-11 items-center font-medium text-oliva underline underline-offset-4">
              Quer economizar? Monte um kit →
            </Link>
          )}
        </div>
      </div>

      <section className="mt-10" aria-label="Detalhes do produto">
        <DetalhesProduto produto={produto} />
      </section>

      {sugestoes.length > 0 && (
        <section className="mt-14" aria-labelledby="titulo-combina">
          <h2 id="titulo-combina" className="text-h2 font-bold text-oliva">
            Combina com
          </h2>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {sugestoes.map((p) => (
              <li key={p.id}>
                <CartaoProduto produto={p} acao={<BotaoAdicionar produto={p} className="w-full" />} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* barra de compra fixa (celular e tablet) */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-linha bg-papel/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="mx-auto max-w-3xl">
          <CompraProduto produto={produto} variante="barra" />
        </div>
      </div>
    </div>
  );
}
