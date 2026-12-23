import { sql } from "drizzle-orm";
import type { Produto } from "@/lib/catalogo/tipos";
import { produtoImagens, produtos } from "./esquema";
import { produtoParaLinhas } from "./mapear";
import type { Banco } from "./repositorio-banco";

/**
 * Troca o caminho local da foto ("/images/produtos/x.webp") pelo endereço público no Storage,
 * quando há base configurada. Imagens fora de /images/produtos/ ficam como estão.
 */
export function enderecoFoto(src: string, baseFotos?: string) {
  const prefixo = "/images/produtos/";
  if (!baseFotos || !src.startsWith(prefixo)) return src;
  return `${baseFotos.replace(/\/+$/, "")}/${src.slice(prefixo.length)}`;
}

/** Grava (ou regrava) o catálogo numa transação: produtos por upsert, imagens trocadas inteiras. */
export async function semearCatalogo(db: Banco, catalogo: readonly Produto[], baseFotos?: string) {
  await db.transaction(async (tx) => {
    for (const [ordem, p] of catalogo.entries()) {
      const { produto, imagens: locais } = produtoParaLinhas(p, ordem);
      const imagens = locais.map((i) => ({ ...i, src: enderecoFoto(i.src, baseFotos) }));
      await tx
        .insert(produtos)
        .values(produto)
        .onConflictDoUpdate({ target: produtos.id, set: { ...produto, atualizadoEm: sql`now()` } });
      await tx.delete(produtoImagens).where(sql`${produtoImagens.produtoId} = ${p.id}`);
      if (imagens.length) await tx.insert(produtoImagens).values(imagens);
    }
  });
}
