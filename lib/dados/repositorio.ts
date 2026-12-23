import type { Produto } from "@/lib/catalogo/tipos";
import { PRODUTOS_MOCK } from "@/data/produtos.mock";

/**
 * Contrato da fonte de dados do catálogo.
 * Hoje: mocks em memória. Fase 5: implementação com Drizzle + PostgreSQL (Supabase),
 * sem mudar quem usa (lib/dados/produtos.ts).
 */
export interface RepositorioProdutos {
  listar(): Promise<Produto[]>;
  porSlug(slug: string): Promise<Produto | null>;
  porIds(ids: readonly string[]): Promise<Produto[]>;
}

export const repositorioMock: RepositorioProdutos = {
  async listar() {
    return structuredClone(PRODUTOS_MOCK);
  },
  async porSlug(slug) {
    const p = PRODUTOS_MOCK.find((x) => x.slug === slug);
    return p ? structuredClone(p) : null;
  },
  async porIds(ids) {
    const alvo = new Set(ids);
    return structuredClone(PRODUTOS_MOCK.filter((p) => alvo.has(p.id)));
  },
};
