CREATE TABLE "produto_imagens" (
	"id" serial PRIMARY KEY NOT NULL,
	"produto_id" text NOT NULL,
	"src" text NOT NULL,
	"alt" text NOT NULL,
	"largura" integer NOT NULL,
	"altura" integer NOT NULL,
	"origem" text NOT NULL,
	"ordem" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
ALTER TABLE "produto_imagens" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "produtos" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"nome" text NOT NULL,
	"categoria" text NOT NULL,
	"descricao" text NOT NULL,
	"preco_centavos" integer NOT NULL,
	"peso_g" integer NOT NULL,
	"apresentacao" text NOT NULL,
	"ingredientes" text[] NOT NULL,
	"alergenicos" text[] NOT NULL,
	"preparo" text[] NOT NULL,
	"conservacao" text NOT NULL,
	"selos" text[] NOT NULL,
	"tags" text[] NOT NULL,
	"vegetariano" boolean NOT NULL,
	"estoque" integer NOT NULL,
	"destaque" boolean DEFAULT false NOT NULL,
	"ordem" integer NOT NULL,
	"is_mock" boolean DEFAULT true NOT NULL,
	"porcao" text NOT NULL,
	"kcal" double precision NOT NULL,
	"proteina_g" double precision NOT NULL,
	"carboidrato_g" double precision NOT NULL,
	"gordura_g" double precision NOT NULL,
	"fibra_g" double precision,
	"sodio_mg" double precision,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	"atualizado_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "produtos_slug_unique" UNIQUE("slug"),
	CONSTRAINT "produtos_preco_positivo" CHECK ("produtos"."preco_centavos" >= 0),
	CONSTRAINT "produtos_estoque_positivo" CHECK ("produtos"."estoque" >= 0),
	CONSTRAINT "produtos_peso_positivo" CHECK ("produtos"."peso_g" > 0)
);
--> statement-breakpoint
ALTER TABLE "produtos" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "produto_imagens" ADD CONSTRAINT "produto_imagens_produto_id_produtos_id_fk" FOREIGN KEY ("produto_id") REFERENCES "public"."produtos"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "produto_imagens_produto_idx" ON "produto_imagens" USING btree ("produto_id");--> statement-breakpoint
CREATE INDEX "produtos_categoria_idx" ON "produtos" USING btree ("categoria");--> statement-breakpoint
CREATE INDEX "produtos_ordem_idx" ON "produtos" USING btree ("ordem");