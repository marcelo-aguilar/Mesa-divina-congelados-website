/**
 * Uso (.mts para permitir await no topo): `npm run banco:migrar` e `npm run banco:semear` (lê DATABASE_URL do .env.local).
 * Migrar aplica os SQL de ./drizzle; semear grava os 12 produtos ilustrativos (isMock: true).
 * `npm run banco:fotos` envia public/images/produtos/* ao bucket público "produtos" do Supabase
 * Storage (precisa de NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY); depois, semear de novo
 * grava os endereços do Storage no banco.
 */
import { readdir, readFile } from "node:fs/promises";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { PRODUTOS_MOCK } from "@/data/produtos.mock";
import { conectar } from "@/lib/banco/conexao";
import { semearCatalogo } from "@/lib/banco/semear";

const comando = process.argv[2];
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/+$/, "");
const BUCKET = "produtos";
const baseFotos = supabaseUrl && process.env.FOTOS_NO_STORAGE === "1" ? `${supabaseUrl}/storage/v1/object/public/${BUCKET}` : undefined;

if (comando === "fotos") {
  await enviarFotos();
  process.exit(0);
}

async function enviarFotos() {
  const chave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !chave) {
    console.error("Defina NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY.");
    process.exit(1);
  }
  const cab = { Authorization: `Bearer ${chave}`, apikey: chave };
  // cria o bucket público (ignora se já existe)
  await fetch(`${supabaseUrl}/storage/v1/bucket`, {
    method: "POST",
    headers: { ...cab, "Content-Type": "application/json" },
    body: JSON.stringify({ id: BUCKET, name: BUCKET, public: true, allowed_mime_types: ["image/webp"] }),
  });
  const pasta = "public/images/produtos";
  for (const nome of (await readdir(pasta)).filter((n) => n.endsWith(".webp"))) {
    const r = await fetch(`${supabaseUrl}/storage/v1/object/${BUCKET}/${nome}`, {
      method: "POST",
      headers: { ...cab, "Content-Type": "image/webp", "x-upsert": "true", "Cache-Control": "max-age=31536000" },
      body: await readFile(`${pasta}/${nome}`),
    });
    console.log(r.ok ? `enviada ${nome}` : `falhou ${nome}: ${r.status} ${await r.text()}`);
  }
}

const db = conectar();
if (!db) {
  console.error("Defina DATABASE_URL (veja .env.example).");
  process.exit(1);
}

try {
  if (comando === "migrar") {
    await migrate(db, { migrationsFolder: "drizzle" });
    console.log("Migrações aplicadas.");
  } else if (comando === "semear") {
    await semearCatalogo(db, PRODUTOS_MOCK, baseFotos);
    console.log(`Semente gravada: ${PRODUTOS_MOCK.length} produtos${baseFotos ? " (fotos no Storage)" : ""}.`);
  } else {
    console.error("Comando: migrar | semear");
    process.exitCode = 1;
  }
} finally {
  await db.$client.end();
}
