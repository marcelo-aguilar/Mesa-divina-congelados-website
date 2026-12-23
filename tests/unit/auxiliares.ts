import { PRODUTOS_MOCK } from "@/data/produtos.mock";
import type { Produto } from "@/lib/catalogo/tipos";

export const produtosPorId: ReadonlyMap<string, Produto> = new Map(PRODUTOS_MOCK.map((p) => [p.id, p]));

export function produto(id: string): Produto {
  const p = produtosPorId.get(id);
  if (!p) throw new Error(`mock ausente: ${id}`);
  return p;
}
