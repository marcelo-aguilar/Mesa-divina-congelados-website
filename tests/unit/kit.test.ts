import { describe, expect, it } from "vitest";
import {
  adicionarAoKit,
  podeEntrarNoKit,
  removerDoKit,
  situacaoDoKit,
  unidadesQueSobram,
} from "@/lib/kit/montagem";
import type { ItemCarrinho } from "@/lib/carrinho/tipos";
import { produto, produtosPorId } from "./auxiliares";

describe("monte seu kit", () => {
  it("aceita só marmitas e caldos", () => {
    expect(podeEntrarNoKit(produto("p05"))).toBe(true);
    expect(podeEntrarNoKit(produto("p08"))).toBe(true);
    expect(podeEntrarNoKit(produto("p01"))).toBe(false);
  });

  it("nunca passa do tamanho do kit", () => {
    let itens: ItemCarrinho[] = [];
    for (let i = 0; i < 7; i++) itens = adicionarAoKit(itens, "p05", 5);
    expect(itens).toEqual([{ produtoId: "p05", quantidade: 5 }]);
  });

  it("remove uma unidade e apaga a linha no zero", () => {
    const itens = removerDoKit([{ produtoId: "p05", quantidade: 1 }, { produtoId: "p08", quantidade: 2 }], "p05");
    expect(itens).toEqual([{ produtoId: "p08", quantidade: 2 }]);
  });

  it("informa quanto falta e quando está completo", () => {
    const s = situacaoDoKit(10, [{ produtoId: "p05", quantidade: 7 }], produtosPorId);
    expect(s).toMatchObject({ tamanhoValido: true, unidades: 7, faltam: 3, completo: false });
    const ok = situacaoDoKit(5, [{ produtoId: "p05", quantidade: 2 }, { produtoId: "p09", quantidade: 3 }], produtosPorId);
    expect(ok.completo).toBe(true);
  });

  it("rejeita tamanho inexistente e produto de outra categoria", () => {
    expect(situacaoDoKit(7, [{ produtoId: "p05", quantidade: 7 }], produtosPorId).completo).toBe(false);
    const s = situacaoDoKit(5, [{ produtoId: "p01", quantidade: 5 }], produtosPorId);
    expect(s.produtosInvalidos).toEqual(["p01"]);
    expect(s.completo).toBe(false);
  });

  it("ao reduzir o tamanho, avisa o que sobra em vez de apagar", () => {
    expect(unidadesQueSobram([{ produtoId: "p05", quantidade: 8 }], 5)).toBe(3);
    expect(unidadesQueSobram([{ produtoId: "p05", quantidade: 3 }], 5)).toBe(0);
  });
});
