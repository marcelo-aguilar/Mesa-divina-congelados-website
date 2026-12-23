import { describe, expect, it } from "vitest";
import { REGRAS } from "@/config/loja";
import { calcularCarrinho } from "@/lib/carrinho/calculo";
import {
  adicionarItem,
  adicionarKit,
  definirQuantidade,
  normalizarQuantidade,
  quantidadeNoCarrinho,
  removerItem,
  removerKit,
  totalDeUnidades,
} from "@/lib/carrinho/operacoes";
import { CARRINHO_VAZIO, type Carrinho } from "@/lib/carrinho/tipos";
import { formatarPreco } from "@/lib/dinheiro";
import { produtosPorId } from "./auxiliares";

describe("quantidades", () => {
  it("normaliza para inteiro entre 0 e o máximo", () => {
    expect(normalizarQuantidade(2.9)).toBe(2);
    expect(normalizarQuantidade(-3)).toBe(0);
    expect(normalizarQuantidade(Number.NaN)).toBe(0);
    expect(normalizarQuantidade(999)).toBe(REGRAS.quantidadeMaximaPorItem);
  });

  it("adicionar soma, definir substitui e zero remove", () => {
    let c: Carrinho = CARRINHO_VAZIO;
    c = adicionarItem(c, "p01");
    c = adicionarItem(c, "p01", 2);
    expect(quantidadeNoCarrinho(c, "p01")).toBe(3);
    c = definirQuantidade(c, "p01", 5);
    expect(quantidadeNoCarrinho(c, "p01")).toBe(5);
    c = definirQuantidade(c, "p01", 0);
    expect(c.itens).toEqual([]);
  });

  it("não altera o carrinho original (imutável)", () => {
    const original: Carrinho = { itens: [{ produtoId: "p01", quantidade: 1 }], kits: [] };
    adicionarItem(original, "p01");
    removerItem(original, "p01");
    expect(original.itens[0].quantidade).toBe(1);
  });

  it("conta unidades de avulsos e kits", () => {
    let c = adicionarItem(CARRINHO_VAZIO, "p10", 2);
    c = adicionarKit(c, { id: "k1", tamanho: 5, itens: [{ produtoId: "p05", quantidade: 5 }] });
    expect(totalDeUnidades(c)).toBe(7);
    expect(totalDeUnidades(removerKit(c, "k1"))).toBe(2);
  });
});

describe("total do carrinho", () => {
  it("formata reais com vírgula", () => {
    expect(formatarPreco(3490)).toBe("R$ 34,90");
    expect(formatarPreco(12000)).toBe("R$ 120,00");
  });

  it("soma avulsos usando o preço da camada de dados", () => {
    const c: Carrinho = { itens: [{ produtoId: "p01", quantidade: 2 }, { produtoId: "p10", quantidade: 3 }], kits: [] };
    const r = calcularCarrinho(c, produtosPorId);
    expect(r.subtotalCentavos).toBe(2 * 3490 + 3 * 1290);
    expect(r.unidades).toBe(5);
    expect(r.freteCentavos).toBeNull();
    expect(r.totalCentavos).toBe(r.subtotalCentavos);
  });

  it("aplica desconto só a kit completo", () => {
    const completo: Carrinho = {
      itens: [],
      kits: [{ id: "k", tamanho: 5, itens: [{ produtoId: "p05", quantidade: 3 }, { produtoId: "p08", quantidade: 2 }] }],
    };
    const r = calcularCarrinho(completo, produtosPorId);
    const bruto = 3 * 2890 + 2 * 2290;
    expect(r.kits[0].subtotalCentavos).toBe(bruto);
    expect(r.kits[0].descontoCentavos).toBe(Math.round(bruto * 0.05));
    expect(r.subtotalCentavos).toBe(bruto - Math.round(bruto * 0.05));

    const incompleto: Carrinho = { itens: [], kits: [{ id: "k", tamanho: 10, itens: [{ produtoId: "p05", quantidade: 4 }] }] };
    const r2 = calcularCarrinho(incompleto, produtosPorId);
    expect(r2.kits[0].descontoCentavos).toBe(0);
    expect(r2.problemas).toContainEqual({ tipo: "kit-incompleto", kitId: "k", faltam: 6 });
    expect(r2.podeFinalizar).toBe(false);
  });

  it("frete pela cidade do CEP; retirada sem frete; fora da área é problema", () => {
    const c: Carrinho = { itens: [{ produtoId: "p05", quantidade: 5 }], kits: [] };
    expect(calcularCarrinho(c, produtosPorId, { tipo: "entrega", cep: "12230-000" }).freteCentavos).toBe(1000);
    expect(calcularCarrinho(c, produtosPorId, { tipo: "entrega", cep: "12500100" }).freteCentavos).toBe(800);
    expect(calcularCarrinho(c, produtosPorId, { tipo: "retirada", lojaId: "sjc" }).freteCentavos).toBe(0);
    const fora = calcularCarrinho(c, produtosPorId, { tipo: "entrega", cep: "01310-100" });
    expect(fora.freteCentavos).toBeNull();
    expect(fora.problemas).toContainEqual({ tipo: "fora-da-area", cep: "01310-100" });
  });

  it("pedido mínimo calcula quanto falta", () => {
    const pouco: Carrinho = { itens: [{ produtoId: "p10", quantidade: 1 }], kits: [] };
    const r = calcularCarrinho(pouco, produtosPorId);
    expect(r.faltaParaMinimoCentavos).toBe(REGRAS.pedidoMinimoCentavos - 1290);
    expect(r.podeFinalizar).toBe(false);
    const suficiente: Carrinho = { itens: [{ produtoId: "p05", quantidade: 5 }], kits: [] };
    const r2 = calcularCarrinho(suficiente, produtosPorId, { tipo: "retirada", lojaId: "sjc" });
    expect(r2.atingiuMinimo).toBe(true);
    expect(r2.podeFinalizar).toBe(true);
  });

  it("acusa estoque insuficiente somando avulsos e kits", () => {
    const c: Carrinho = {
      itens: [{ produtoId: "p11", quantidade: 2 }, { produtoId: "p04", quantidade: 1 }],
      kits: [],
    };
    const r = calcularCarrinho(c, produtosPorId);
    expect(r.problemas).toContainEqual({ tipo: "sem-estoque", produtoId: "p04", disponivel: 0, pedido: 1 });
    expect(r.problemas.some((p) => p.tipo === "sem-estoque" && p.produtoId === "p11")).toBe(false);
  });

  it("ignora preço adulterado: produto inexistente vira problema, não soma", () => {
    const c: Carrinho = { itens: [{ produtoId: "falso", quantidade: 3 }], kits: [] };
    const r = calcularCarrinho(c, produtosPorId);
    expect(r.subtotalCentavos).toBe(0);
    expect(r.problemas).toContainEqual({ tipo: "produto-inexistente", produtoId: "falso" });
  });
});
