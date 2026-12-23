import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PRODUTOS_MOCK } from "@/data/produtos.mock";
import { esquema } from "@/lib/banco/esquema";
import { criarRepositorioBanco } from "@/lib/banco/repositorio-banco";
import { enderecoFoto, semearCatalogo } from "@/lib/banco/semear";
import { repositorioMock } from "@/lib/dados/repositorio";

// PostgreSQL de verdade (PGlite, em memória) rodando as MESMAS migrações que vão para o Supabase.
const cliente = new PGlite();
const db = drizzle(cliente, { schema: esquema });
const repo = criarRepositorioBanco(db as never);

beforeAll(async () => {
  await migrate(db, { migrationsFolder: "drizzle" });
  await semearCatalogo(db as never, PRODUTOS_MOCK);
}, 30_000);
afterAll(() => cliente.close());

describe("repositório PostgreSQL", () => {
  it("devolve o mesmo catálogo dos mocks, na mesma ordem", async () => {
    expect(await repo.listar()).toEqual(await repositorioMock.listar());
  });

  it("busca por slug e por ids", async () => {
    expect(await repo.porSlug("coxinha-lowcarb-frango")).toEqual(await repositorioMock.porSlug("coxinha-lowcarb-frango"));
    expect(await repo.porSlug("nao-existe")).toBeNull();
    const ids = ["p05", "p01", "x"];
    expect(await repo.porIds(ids)).toEqual(await repositorioMock.porIds(ids));
    expect(await repo.porIds([])).toEqual([]);
  });

  it("semear de novo é idempotente e atualiza preço", async () => {
    const alterado = PRODUTOS_MOCK.map((p) => (p.id === "p01" ? { ...p, precoCentavos: 3990 } : p));
    await semearCatalogo(db as never, alterado);
    const todos = await repo.listar();
    expect(todos).toHaveLength(PRODUTOS_MOCK.length);
    expect(todos.find((p) => p.id === "p01")?.precoCentavos).toBe(3990);
    expect(todos.find((p) => p.id === "p01")?.imagens).toHaveLength(PRODUTOS_MOCK[0].imagens.length);
    await semearCatalogo(db as never, PRODUTOS_MOCK);
  });

  it("o banco recusa preço e estoque negativos", async () => {
    await expect(
      cliente.query("update produtos set preco_centavos = -1 where id = 'p01'"),
    ).rejects.toThrow(/produtos_preco_positivo/);
    await expect(cliente.query("update produtos set estoque = -5 where id = 'p01'")).rejects.toThrow(/estoque/);
  });

  it("RLS está ligado nas duas tabelas (API pública do Supabase não lê nada)", async () => {
    const { rows } = await cliente.query<{ relname: string; relrowsecurity: boolean }>(
      "select relname, relrowsecurity from pg_class where relname in ('produtos','produto_imagens') order by relname",
    );
    expect(rows).toEqual([
      { relname: "produto_imagens", relrowsecurity: true },
      { relname: "produtos", relrowsecurity: true },
    ]);
  });
});

describe("endereço das fotos", () => {
  const base = "https://abc.supabase.co/storage/v1/object/public/produtos/";
  it("troca o caminho local pelo do Storage só quando há base", () => {
    expect(enderecoFoto("/images/produtos/coxinha.webp", base)).toBe("https://abc.supabase.co/storage/v1/object/public/produtos/coxinha.webp");
    expect(enderecoFoto("/images/produtos/coxinha.webp")).toBe("/images/produtos/coxinha.webp");
    expect(enderecoFoto("/images/marca/logo.svg", base)).toBe("/images/marca/logo.svg");
  });
});
