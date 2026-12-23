import { relations, sql } from "drizzle-orm";
import { boolean, check, doublePrecision, index, integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

/**
 * Esquema do catálogo (Fase 5). Espelha o tipo `Produto` de lib/catalogo/tipos.ts.
 * RLS ligado e SEM política pública: no Supabase, a API pública (anon) não lê nada;
 * só o servidor do site, pela DATABASE_URL, acessa as tabelas.
 */
export const produtos = pgTable(
  "produtos",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    nome: text("nome").notNull(),
    categoria: text("categoria", { enum: ["marmitas", "caldos", "salgados", "doces"] }).notNull(),
    descricao: text("descricao").notNull(),
    precoCentavos: integer("preco_centavos").notNull(),
    pesoG: integer("peso_g").notNull(),
    apresentacao: text("apresentacao").notNull(),
    ingredientes: text("ingredientes").array().notNull(),
    alergenicos: text("alergenicos").array().notNull(),
    preparo: text("preparo").array().notNull(),
    conservacao: text("conservacao").notNull(),
    selos: text("selos").array().notNull(),
    tags: text("tags").array().notNull(),
    vegetariano: boolean("vegetariano").notNull(),
    estoque: integer("estoque").notNull(),
    destaque: boolean("destaque").notNull().default(false),
    /** Ordem de curadoria ("Destaques" = ordem padrão do cardápio). */
    ordem: integer("ordem").notNull(),
    isMock: boolean("is_mock").notNull().default(true),
    // nutrição por porção
    porcao: text("porcao").notNull(),
    kcal: doublePrecision("kcal").notNull(),
    proteinaG: doublePrecision("proteina_g").notNull(),
    carboidratoG: doublePrecision("carboidrato_g").notNull(),
    gorduraG: doublePrecision("gordura_g").notNull(),
    fibraG: doublePrecision("fibra_g"),
    sodioMg: doublePrecision("sodio_mg"),
    criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
    atualizadoEm: timestamp("atualizado_em", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("produtos_categoria_idx").on(t.categoria),
    index("produtos_ordem_idx").on(t.ordem),
    check("produtos_preco_positivo", sql`${t.precoCentavos} >= 0`),
    check("produtos_estoque_positivo", sql`${t.estoque} >= 0`),
    check("produtos_peso_positivo", sql`${t.pesoG} > 0`),
  ],
).enableRLS();

export const produtoImagens = pgTable(
  "produto_imagens",
  {
    id: serial("id").primaryKey(),
    produtoId: text("produto_id")
      .notNull()
      .references(() => produtos.id, { onDelete: "cascade" }),
    src: text("src").notNull(),
    alt: text("alt").notNull(),
    largura: integer("largura").notNull(),
    altura: integer("altura").notNull(),
    origem: text("origem", { enum: ["foto-da-marca", "ilustrativa"] }).notNull(),
    ordem: integer("ordem").notNull().default(0),
  },
  (t) => [index("produto_imagens_produto_idx").on(t.produtoId)],
).enableRLS();

export const produtosRelacoes = relations(produtos, ({ many }) => ({ imagens: many(produtoImagens) }));
export const imagensRelacoes = relations(produtoImagens, ({ one }) => ({
  produto: one(produtos, { fields: [produtoImagens.produtoId], references: [produtos.id] }),
}));

export const esquema = { produtos, produtoImagens, produtosRelacoes, imagensRelacoes };
