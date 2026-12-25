import Link from "next/link";
import type { ReactNode } from "react";
import type { Produto } from "@/lib/catalogo/tipos";
import { formatarPreco } from "@/lib/dinheiro";
import { cn } from "@/lib/utils";
import { linkWhatsapp } from "@/lib/whatsapp";
import { Geada } from "./geada";
import { ImagemProduto } from "./imagem-produto";
import { Selos } from "./selos";

const numero = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });

interface Props {
  produto: Produto;
  /** Ação de compra (Adicionar / stepper), injetada pela página. */
  acao?: ReactNode;
  prioridadeImagem?: boolean;
  /** Nível do título (h2 numa lista sem cabeçalho de seção, h3 dentro de seção). */
  nivelTitulo?: "h2" | "h3";
  sizes?: string;
}

/**
 * Card do produto. Hierarquia (wireframe §3): foto → selos → nome → peso → kcal/proteína → preço → ação.
 * O preço e a ação ficam em linhas próprias: nunca encolhem nem são cortados.
 */
export function CartaoProduto({ produto, acao, prioridadeImagem = false, nivelTitulo: Titulo = "h3", sizes }: Props) {
  const esgotado = produto.estoque === 0;
  const href = `/produto/${produto.slug}`;
  const aviseMe = linkWhatsapp(`Olá! Quando o(a) ${produto.nome} volta ao estoque?`);
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-linha bg-papel transition-shadow duration-300 hover:shadow-quente">
      <Link href={href} tabIndex={-1} aria-hidden className="relative block overflow-hidden">
        <ImagemProduto
          produto={produto}
          sizes={sizes ?? "(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"}
          priority={prioridadeImagem}
          className={cn(esgotado && "opacity-55 grayscale-[40%]")}
        />
        <Geada />
        {esgotado && (
          <span className="absolute top-2 left-2 rounded-full bg-tinta px-2.5 py-1 text-xs font-semibold text-creme">Esgotado</span>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-1.5 p-3 sm:gap-2 sm:p-4">
        <Selos selos={produto.selos} />
        <Titulo className="leading-snug font-semibold text-tinta sm:text-lg">
          <Link href={href} className="underline-offset-4 hover:underline">
            {produto.nome}
          </Link>
        </Titulo>
        <p className="text-sm text-cinza-oliva">{produto.apresentacao}</p>
        <p className="tabular text-sm text-tinta">
          <span className="font-semibold">{numero.format(produto.nutricao.kcal)} kcal</span>
          <span aria-hidden> · </span>
          <span className="font-semibold">{numero.format(produto.nutricao.proteinaG)} g</span> proteína
          <span className="text-cinza-oliva"> por {produto.nutricao.porcao}</span>
        </p>
        <div className="mt-auto flex flex-col gap-2 pt-2">
          <p className="tabular text-xl font-bold text-tinta">{formatarPreco(produto.precoCentavos)}</p>
          {esgotado ? (
            aviseMe ? (
              <a
                href={aviseMe}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border-2 border-oliva px-4 text-sm font-semibold text-oliva hover:bg-oliva hover:text-creme"
              >
                Avise-me<span className="sr-only"> quando {produto.nome} voltar (abre o WhatsApp)</span>
              </a>
            ) : (
              <p className="text-sm font-medium text-erro">Esgotado</p>
            )
          ) : (
            acao
          )}
        </div>
      </div>
    </article>
  );
}
