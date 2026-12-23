import type { ReactNode } from "react";
import type { Produto } from "@/lib/catalogo/tipos";
import { formatarPreco } from "@/lib/dinheiro";
import { ImagemProduto } from "./imagem-produto";
import { Selos } from "./selos";

const numero = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });

interface Props {
  produto: Produto;
  /** Ação de compra (botão Adicionar / stepper), injetada pela página. */
  acao?: ReactNode;
  prioridadeImagem?: boolean;
}

export function CartaoProduto({ produto, acao, prioridadeImagem = false }: Props) {
  const esgotado = produto.estoque === 0;
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-linha bg-papel">
      <ImagemProduto produto={produto} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" priority={prioridadeImagem} />
      <div className="flex flex-1 flex-col gap-2 p-4">
        <Selos selos={produto.selos} />
        <h3 className="text-lg leading-snug font-semibold text-tinta">{produto.nome}</h3>
        <p className="text-sm text-cinza-oliva">{produto.apresentacao}</p>
        <p className="tabular text-sm text-tinta">
          <span className="font-semibold">{numero.format(produto.nutricao.kcal)} kcal</span>
          <span aria-hidden> · </span>
          <span className="font-semibold">{numero.format(produto.nutricao.proteinaG)} g</span> proteína
          <span className="text-cinza-oliva"> por {produto.nutricao.porcao}</span>
        </p>
        <div className="mt-auto flex items-end justify-between gap-3 pt-2">
          <p className="tabular text-xl font-bold text-tinta">{formatarPreco(produto.precoCentavos)}</p>
          {esgotado ? <p className="text-sm font-medium text-erro">Esgotado</p> : acao}
        </div>
      </div>
    </article>
  );
}
