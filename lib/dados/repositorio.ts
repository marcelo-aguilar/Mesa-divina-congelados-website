import type { Produto } from "@/lib/catalogo/tipos";
import { PRODUTOS_MOCK } from "@/data/produtos.mock";

/**
 * Contrato da fonte de dados do catálogo.
 * Duas implementações: mocks em memória e PostgreSQL via Drizzle (lib/banco).
 * Quem usa (lib/dados/produtos.ts) não sabe qual está ativa.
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

/**
 * Com DATABASE_URL: PostgreSQL. Se o banco falhar, registra o erro e responde com os mocks,
 * para a apresentação nunca cair por causa do banco (o catálogo é o mesmo da semente).
 */
export function escolherRepositorio(): RepositorioProdutos {
  if (!process.env.DATABASE_URL) return repositorioMock;
  let banco: Promise<RepositorioProdutos> | undefined;
  const obter = () =>
    (banco ??= Promise.all([import("@/lib/banco/conexao"), import("@/lib/banco/repositorio-banco")]).then(
      ([{ conectar }, { criarRepositorioBanco }]) => criarRepositorioBanco(conectar()!),
    ));
  const comReserva =
    <A extends unknown[], R>(metodo: (r: RepositorioProdutos, ...a: A) => Promise<R>) =>
    async (...a: A): Promise<R> => {
      try {
        return await metodo(await obter(), ...a);
      } catch (erro) {
        console.error("[catálogo] banco indisponível, usando mocks:", erro);
        return metodo(repositorioMock, ...a);
      }
    };
  return {
    listar: comReserva((r) => r.listar()),
    porSlug: comReserva((r, slug: string) => r.porSlug(slug)),
    porIds: comReserva((r, ids: readonly string[]) => r.porIds(ids)),
  };
}
