import { describe, expect, it } from "vitest";
import { PRODUTOS_MOCK } from "@/data/produtos.mock";
import { atendeObjetivo, filtrarProdutos, filtrosDaUrl, filtrosParaUrl, normalizarTexto } from "@/lib/catalogo/filtros";
import { produto } from "./auxiliares";

describe("filtros do cardápio", () => {
  it("busca ignora acentos e caixa e procura nos ingredientes", () => {
    expect(normalizarTexto("  Abóbora ")).toBe("abobora");
    const nomes = filtrarProdutos(PRODUTOS_MOCK, { q: "ABOBORA" }).map((p) => p.slug);
    expect(nomes).toContain("coxinha-lowcarb-frango");
    expect(nomes).toContain("creme-de-abobora-gengibre");
  });

  it("combina categoria e selos com E", () => {
    const r = filtrarProdutos(PRODUTOS_MOCK, { categoria: "doces", selos: ["sem-gluten", "sem-acucar"] });
    expect(r.map((p) => p.slug)).toEqual(["brownie-de-tamara"]);
  });

  it("objetivos usam critérios factuais", () => {
    expect(atendeObjetivo(produto("p05"), "mais-proteina")).toBe(true);
    expect(atendeObjetivo(produto("p10"), "mais-proteina")).toBe(false);
    expect(atendeObjetivo(produto("p05"), "ate-350-kcal")).toBe(false);
    expect(atendeObjetivo(produto("p09"), "vegetariano")).toBe(true);
    expect(atendeObjetivo(produto("p01"), "para-lanchar")).toBe(true);
  });

  it("ordena por menor preço e manda esgotados para o fim", () => {
    const r = filtrarProdutos(PRODUTOS_MOCK, { categoria: "salgados", ordem: "menor-preco" });
    expect(r.at(-1)?.estoque).toBe(0);
    const comEstoque = r.filter((p) => p.estoque > 0).map((p) => p.precoCentavos);
    expect(comEstoque).toEqual([...comEstoque].sort((a, b) => a - b));
  });

  it("sem resultados devolve lista vazia", () => {
    expect(filtrarProdutos(PRODUTOS_MOCK, { q: "lasanha de berinjela" })).toEqual([]);
  });

  it("lê a URL descartando valores desconhecidos", () => {
    expect(
      filtrosDaUrl({ categoria: "pizzas", selos: "sem-gluten,inventado,sem-gluten", ordem: "x", q: "  " }),
    ).toEqual({ q: undefined, categoria: undefined, selos: ["sem-gluten"], objetivos: [], ordem: undefined });
  });

  it("URL é canônica e faz ida e volta", () => {
    const f = { categoria: "doces" as const, selos: ["sem-lactose", "sem-acucar"] as ("sem-lactose" | "sem-acucar")[], ordem: "destaques" as const };
    const qs = filtrosParaUrl(f);
    expect(qs).toBe("categoria=doces&selos=sem-acucar%2Csem-lactose");
    expect(filtrosDaUrl(Object.fromEntries(new URLSearchParams(qs)))).toMatchObject({ categoria: "doces", selos: ["sem-acucar", "sem-lactose"] });
  });
});
