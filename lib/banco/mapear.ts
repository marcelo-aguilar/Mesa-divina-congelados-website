import type { Produto } from "@/lib/catalogo/tipos";
import type { produtoImagens, produtos } from "./esquema";

export type LinhaProduto = typeof produtos.$inferSelect;
export type NovaLinhaProduto = typeof produtos.$inferInsert;
export type LinhaImagem = typeof produtoImagens.$inferSelect;
export type NovaLinhaImagem = typeof produtoImagens.$inferInsert;

/** Linha do banco → `Produto` do site. Opcionais nulos somem (como nos mocks). */
export function linhaParaProduto(l: LinhaProduto & { imagens: LinhaImagem[] }): Produto {
  return {
    id: l.id,
    slug: l.slug,
    nome: l.nome,
    categoria: l.categoria,
    descricao: l.descricao,
    precoCentavos: l.precoCentavos,
    pesoG: l.pesoG,
    apresentacao: l.apresentacao,
    ingredientes: l.ingredientes,
    alergenicos: l.alergenicos,
    nutricao: {
      porcao: l.porcao,
      kcal: l.kcal,
      proteinaG: l.proteinaG,
      carboidratoG: l.carboidratoG,
      gorduraG: l.gorduraG,
      ...(l.fibraG != null && { fibraG: l.fibraG }),
      ...(l.sodioMg != null && { sodioMg: l.sodioMg }),
    },
    preparo: l.preparo,
    conservacao: l.conservacao,
    imagens: [...l.imagens]
      .sort((a, b) => a.ordem - b.ordem)
      .map((i) => ({ src: i.src, alt: i.alt, largura: i.largura, altura: i.altura, origem: i.origem })),
    selos: l.selos as Produto["selos"],
    tags: l.tags,
    vegetariano: l.vegetariano,
    estoque: l.estoque,
    destaque: l.destaque,
    isMock: l.isMock,
  };
}

/** `Produto` → linhas para gravar (usado pela semente). `ordem` = posição na curadoria. */
export function produtoParaLinhas(p: Produto, ordem: number): { produto: NovaLinhaProduto; imagens: NovaLinhaImagem[] } {
  const { nutricao: n, imagens, ...resto } = p;
  return {
    produto: {
      ...resto,
      ordem,
      porcao: n.porcao,
      kcal: n.kcal,
      proteinaG: n.proteinaG,
      carboidratoG: n.carboidratoG,
      gorduraG: n.gorduraG,
      fibraG: n.fibraG ?? null,
      sodioMg: n.sodioMg ?? null,
    },
    imagens: imagens.map((i, indice) => ({ ...i, produtoId: p.id, ordem: indice })),
  };
}
