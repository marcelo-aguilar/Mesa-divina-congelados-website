"use server";

import { z } from "zod";
import { FORMAS_DE_PAGAMENTO, REGRAS } from "@/config/loja";
import { type ModoRecebimento, calcularCarrinho } from "@/lib/carrinho/calculo";
import { getProductsByIds } from "@/lib/dados/produtos";
import { formatarPreco } from "@/lib/dinheiro";
import { formatarCep, lojaParaCep, lojaPorId } from "@/lib/entrega";
import { criarEsquemaCheckout } from "./esquema";
import type { ResultadoPedido } from "./pedido";

const item = z.object({ produtoId: z.string().min(1).max(40), quantidade: z.number().int().min(1).max(REGRAS.quantidadeMaximaPorItem) });
const esquemaCarrinho = z.object({
  itens: z.array(item).max(50),
  kits: z.array(z.object({ id: z.string().min(1).max(60), tamanho: z.number().int(), itens: z.array(item).max(20) })).max(10),
});

/**
 * Confirma o pedido SIMULADO. Nada é cobrado nem enviado.
 * O servidor não confia no navegador: revalida o formulário e recalcula preços, kits, frete
 * e pedido mínimo a partir da camada de dados (o carrinho do cliente só traz ids e quantidades).
 */
export async function confirmarPedido(entrada: unknown, carrinhoBruto: unknown): Promise<ResultadoPedido> {
  const hoje = new Date();
  const dados = criarEsquemaCheckout(hoje).safeParse(entrada);
  if (!dados.success) {
    const campos: Record<string, string> = {};
    for (const p of dados.error.issues) campos[p.path.join(".")] ??= p.message;
    return { ok: false, erro: "Confira os campos destacados.", campos };
  }
  const carrinho = esquemaCarrinho.safeParse(carrinhoBruto);
  if (!carrinho.success) return { ok: false, erro: "Não conseguimos ler o carrinho. Recarregue a página." };

  const ids = [...new Set([...carrinho.data.itens, ...carrinho.data.kits.flatMap((k) => k.itens)].map((i) => i.produtoId))];
  const produtos = await getProductsByIds(ids);
  const porId = new Map(produtos.map((p) => [p.id, p]));
  const r = dados.data.recebimento;
  const modo: ModoRecebimento = r.tipo === "entrega" ? { tipo: "entrega", cep: r.cep } : { tipo: "retirada", lojaId: r.lojaId as "sjc" | "guaratingueta" };
  const resumo = calcularCarrinho(carrinho.data, porId, modo);

  if (resumo.unidades === 0) return { ok: false, erro: "Seu carrinho está vazio." };
  if (!resumo.atingiuMinimo) return { ok: false, erro: `Falta ${formatarPreco(resumo.faltaParaMinimoCentavos)} para o pedido mínimo.` };
  if (!resumo.podeFinalizar) {
    const p = resumo.problemas[0];
    const msg =
      p?.tipo === "sem-estoque"
        ? `${porId.get(p.produtoId)?.nome ?? "Um item"} tem só ${p.disponivel} em estoque.`
        : p?.tipo === "fora-da-area"
          ? "Ainda não entregamos nesse CEP. Você pode retirar em uma das lojas."
          : "Há itens indisponíveis no carrinho. Revise e tente de novo.";
    return { ok: false, erro: msg };
  }

  // simula o tempo de processamento (sem pagamento real)
  await new Promise((ok) => setTimeout(ok, 700));

  const numero = `MD-${String(1000 + (crypto.getRandomValues(new Uint16Array(1))[0] % 9000))}`;
  const linhas = [
    ...resumo.kits.map((k) => ({ nome: `Kit ${k.tamanho} refeições`, quantidade: 1, totalCentavos: k.totalCentavos })),
    ...resumo.linhas.map((l) => ({ nome: l.produto.nome, quantidade: l.quantidade, totalCentavos: l.totalCentavos })),
  ];
  const d = dados.data;
  return {
    ok: true,
    pedido: {
      numero,
      criadoEm: hoje.toISOString(),
      cliente: { nome: d.nome, telefone: d.telefone },
      recebimento:
        r.tipo === "entrega"
          ? {
              tipo: "entrega",
              endereco: `${r.rua}, ${r.numero}${r.complemento ? ` (${r.complemento})` : ""} · ${r.bairro} · CEP ${formatarCep(r.cep)}`,
              cidade: lojaParaCep(r.cep)?.cidade ?? "",
              data: r.data,
              janela: r.janela,
            }
          : { tipo: "retirada", loja: lojaPorId(r.lojaId as "sjc").nome, endereco: lojaPorId(r.lojaId as "sjc").endereco, data: r.data },
      pagamento: FORMAS_DE_PAGAMENTO.find((f) => f.id === d.pagamento)?.nome ?? d.pagamento,
      linhas,
      subtotalCentavos: resumo.subtotalCentavos,
      freteCentavos: resumo.freteCentavos ?? 0,
      totalCentavos: resumo.totalCentavos,
    },
  };
}
