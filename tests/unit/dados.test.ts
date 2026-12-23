import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { PRODUTOS_MOCK } from "@/data/produtos.mock";
import { CATEGORIAS } from "@/lib/catalogo/tipos";
import { repositorioMock } from "@/lib/dados/repositorio";

describe("produtos de exemplo", () => {
  it("tem 12 produtos em 4 categorias, todos marcados como mock", () => {
    expect(PRODUTOS_MOCK).toHaveLength(12);
    expect(new Set(PRODUTOS_MOCK.map((p) => p.categoria))).toEqual(new Set(CATEGORIAS.map((c) => c.id)));
    expect(PRODUTOS_MOCK.every((p) => p.isMock)).toBe(true);
  });

  it("ids e slugs são únicos", () => {
    expect(new Set(PRODUTOS_MOCK.map((p) => p.id)).size).toBe(12);
    expect(new Set(PRODUTOS_MOCK.map((p) => p.slug)).size).toBe(12);
  });

  it("preços são inteiros positivos em centavos", () => {
    for (const p of PRODUTOS_MOCK) expect(Number.isInteger(p.precoCentavos) && p.precoCentavos > 0).toBe(true);
  });

  it("toda imagem declarada existe em /public", () => {
    for (const p of PRODUTOS_MOCK)
      for (const img of p.imagens) expect(existsSync(join(process.cwd(), "public", img.src)), img.src).toBe(true);
  });

  it("selos não contradizem alergênicos declarados", () => {
    for (const p of PRODUTOS_MOCK) {
      const alerg = p.alergenicos.join(" ").toLowerCase();
      if (p.selos.includes("sem-gluten")) expect(alerg, p.nome).not.toMatch(/contém glúten/);
      if (p.selos.includes("sem-lactose")) expect(alerg, p.nome).not.toMatch(/contém leite/);
    }
  });

  it("repositório devolve cópias (quem usa não altera o mock)", async () => {
    const lista = await repositorioMock.listar();
    lista[0].precoCentavos = 1;
    expect(PRODUTOS_MOCK[0].precoCentavos).not.toBe(1);
    expect(await repositorioMock.porSlug("nao-existe")).toBeNull();
    expect((await repositorioMock.porIds(["p01", "p10", "x"])).map((p) => p.id)).toEqual(["p01", "p10"]);
  });
});
