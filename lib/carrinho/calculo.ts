import { REGRAS, type LojaId } from "@/config/loja";
import type { Produto } from "@/lib/catalogo/tipos";
import { aplicarPercentual } from "@/lib/dinheiro";
import { lojaParaCep, lojaPorId } from "@/lib/entrega";
import { situacaoDoKit, tamanhoDoKit } from "@/lib/kit/montagem";
import type { Carrinho } from "./tipos";

export type ModoRecebimento =
  | { tipo: "entrega"; cep: string }
  | { tipo: "retirada"; lojaId: LojaId }
  | { tipo: "indefinido" };

export interface LinhaCalculada {
  produto: Produto;
  quantidade: number;
  totalCentavos: number;
}

export interface KitCalculado {
  id: string;
  tamanho: number;
  linhas: LinhaCalculada[];
  subtotalCentavos: number;
  descontoPercentual: number;
  descontoCentavos: number;
  totalCentavos: number;
  completo: boolean;
  faltam: number;
}

export type ProblemaCarrinho =
  | { tipo: "produto-inexistente"; produtoId: string }
  | { tipo: "sem-estoque"; produtoId: string; disponivel: number; pedido: number }
  | { tipo: "kit-incompleto"; kitId: string; faltam: number }
  | { tipo: "kit-invalido"; kitId: string }
  | { tipo: "fora-da-area"; cep: string };

export interface ResumoCarrinho {
  linhas: LinhaCalculada[];
  kits: KitCalculado[];
  unidades: number;
  /** Soma de avulsos + kits já com desconto. Base do pedido mínimo. */
  subtotalCentavos: number;
  descontoKitsCentavos: number;
  /** null quando ainda não dá para saber (CEP não informado). */
  freteCentavos: number | null;
  totalCentavos: number;
  pedidoMinimoCentavos: number;
  faltaParaMinimoCentavos: number;
  atingiuMinimo: boolean;
  problemas: ProblemaCarrinho[];
  /** Pode finalizar: tem itens, atingiu o mínimo e não há problemas. */
  podeFinalizar: boolean;
}

/**
 * Cálculo único do carrinho, usado na gaveta (cliente) e recalculado no servidor no checkout.
 * Recebe os produtos da camada de dados — o carrinho em si nunca carrega preço.
 */
export function calcularCarrinho(
  carrinho: Carrinho,
  produtosPorId: ReadonlyMap<string, Produto>,
  modo: ModoRecebimento = { tipo: "indefinido" },
): ResumoCarrinho {
  const problemas: ProblemaCarrinho[] = [];
  const pedidoPorProduto = new Map<string, number>();
  const somarPedido = (id: string, q: number) => pedidoPorProduto.set(id, (pedidoPorProduto.get(id) ?? 0) + q);

  const linhas: LinhaCalculada[] = [];
  for (const item of carrinho.itens) {
    const produto = produtosPorId.get(item.produtoId);
    if (!produto) {
      problemas.push({ tipo: "produto-inexistente", produtoId: item.produtoId });
      continue;
    }
    if (item.quantidade <= 0) continue;
    somarPedido(produto.id, item.quantidade);
    linhas.push({ produto, quantidade: item.quantidade, totalCentavos: produto.precoCentavos * item.quantidade });
  }

  const kits: KitCalculado[] = carrinho.kits.map((kit) => {
    const regra = tamanhoDoKit(kit.tamanho);
    const situacao = situacaoDoKit(kit.tamanho, kit.itens, produtosPorId);
    if (!regra || situacao.produtosInvalidos.length > 0) problemas.push({ tipo: "kit-invalido", kitId: kit.id });
    else if (!situacao.completo) problemas.push({ tipo: "kit-incompleto", kitId: kit.id, faltam: situacao.faltam });

    const linhasKit: LinhaCalculada[] = [];
    for (const item of kit.itens) {
      const produto = produtosPorId.get(item.produtoId);
      if (!produto || item.quantidade <= 0) continue;
      somarPedido(produto.id, item.quantidade);
      linhasKit.push({ produto, quantidade: item.quantidade, totalCentavos: produto.precoCentavos * item.quantidade });
    }
    const subtotal = linhasKit.reduce((s, l) => s + l.totalCentavos, 0);
    // Desconto só vale para kit completo e válido.
    const percentual = situacao.completo && regra ? regra.descontoPercentual : 0;
    const desconto = aplicarPercentual(subtotal, percentual);
    return {
      id: kit.id,
      tamanho: kit.tamanho,
      linhas: linhasKit,
      subtotalCentavos: subtotal,
      descontoPercentual: percentual,
      descontoCentavos: desconto,
      totalCentavos: subtotal - desconto,
      completo: situacao.completo,
      faltam: situacao.faltam,
    };
  });

  for (const [produtoId, pedido] of pedidoPorProduto) {
    const disponivel = produtosPorId.get(produtoId)?.estoque ?? 0;
    if (pedido > disponivel) problemas.push({ tipo: "sem-estoque", produtoId, disponivel, pedido });
  }

  const avulsos = linhas.reduce((s, l) => s + l.totalCentavos, 0);
  const totalKits = kits.reduce((s, k) => s + k.totalCentavos, 0);
  const subtotalCentavos = avulsos + totalKits;
  const descontoKitsCentavos = kits.reduce((s, k) => s + k.descontoCentavos, 0);

  let freteCentavos: number | null = null;
  if (modo.tipo === "retirada") {
    lojaPorId(modo.lojaId); // lança erro se a loja não existir
    freteCentavos = 0;
  } else if (modo.tipo === "entrega") {
    const loja = lojaParaCep(modo.cep);
    if (loja) freteCentavos = loja.freteCentavos;
    else problemas.push({ tipo: "fora-da-area", cep: modo.cep });
  }

  const unidades =
    linhas.reduce((s, l) => s + l.quantidade, 0) +
    kits.reduce((s, k) => s + k.linhas.reduce((t, l) => t + l.quantidade, 0), 0);
  const faltaParaMinimoCentavos = Math.max(REGRAS.pedidoMinimoCentavos - subtotalCentavos, 0);
  const atingiuMinimo = faltaParaMinimoCentavos === 0;

  return {
    linhas,
    kits,
    unidades,
    subtotalCentavos,
    descontoKitsCentavos,
    freteCentavos,
    totalCentavos: subtotalCentavos + (freteCentavos ?? 0),
    pedidoMinimoCentavos: REGRAS.pedidoMinimoCentavos,
    faltaParaMinimoCentavos,
    atingiuMinimo,
    problemas,
    podeFinalizar: unidades > 0 && atingiuMinimo && problemas.length === 0,
  };
}
