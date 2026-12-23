import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { esquema } from "./esquema";

/**
 * Conexão com o PostgreSQL (Supabase). Só existe se DATABASE_URL estiver definida.
 * Use o pooler do Supabase em modo SESSÃO (porta 5432). No modo transação (6543), quando o driver
 * enfileira várias consultas na mesma conexão, o pooler trava até o statement timeout (medido em 23/12/2026).
 * `prepare: false` mantém compatibilidade caso alguém aponte para o 6543 mesmo assim.
 */
let cache: ReturnType<typeof criar> | undefined;

function criar(url: string) {
  const cliente = postgres(url, { prepare: false, max: 5, idle_timeout: 20, connect_timeout: 10 });
  return drizzle(cliente, { schema: esquema });
}

export function conectar(url = process.env.DATABASE_URL) {
  if (!url) return null;
  if (/:6543\//.test(url)) console.warn("[banco] DATABASE_URL usa a porta 6543 (pooler em modo transação), que trava com consultas em paralelo. Use a 5432.");
  cache ??= criar(url);
  return cache;
}
