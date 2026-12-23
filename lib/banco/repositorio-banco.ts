import { asc, eq, inArray } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import type { RepositorioProdutos } from "@/lib/dados/repositorio";
import { type esquema, produtos } from "./esquema";
import { linhaParaProduto } from "./mapear";

export type Banco = PgDatabase<PgQueryResultHKT, typeof esquema>;

const comImagens = { imagens: true } as const;

/** Repositório do catálogo sobre PostgreSQL (Drizzle). Serve para Supabase e para o PGlite dos testes. */
export function criarRepositorioBanco(db: Banco): RepositorioProdutos {
  return {
    async listar() {
      const linhas = await db.query.produtos.findMany({ with: comImagens, orderBy: [asc(produtos.ordem)] });
      return linhas.map(linhaParaProduto);
    },
    async porSlug(slug) {
      const linha = await db.query.produtos.findFirst({ with: comImagens, where: eq(produtos.slug, slug) });
      return linha ? linhaParaProduto(linha) : null;
    },
    async porIds(ids) {
      if (ids.length === 0) return [];
      const linhas = await db.query.produtos.findMany({
        with: comImagens,
        where: inArray(produtos.id, [...ids]),
        orderBy: [asc(produtos.ordem)],
      });
      return linhas.map(linhaParaProduto);
    },
  };
}
