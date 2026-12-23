import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { esquema } from "./esquema";

/**
 * Conexão com o PostgreSQL (Supabase). Só existe se DATABASE_URL estiver definida.
 * `prepare: false` porque o pooler do Supabase (modo transação, porta 6543) não aceita prepared statements.
 */
let cache: ReturnType<typeof criar> | undefined;

function criar(url: string) {
  const cliente = postgres(url, { prepare: false, max: 5, idle_timeout: 20, connect_timeout: 10 });
  return drizzle(cliente, { schema: esquema });
}

export function conectar(url = process.env.DATABASE_URL) {
  if (!url) return null;
  cache ??= criar(url);
  return cache;
}
