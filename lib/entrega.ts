import { LOJAS, REGRAS, type Loja, type LojaId } from "@/config/loja";

/** "12230-000", "12230000" ou " 12230 000 " → "12230000". Devolve null se não tiver 8 dígitos. */
export function normalizarCep(cep: string): string | null {
  const digitos = cep.replace(/\D/g, "");
  return digitos.length === 8 ? digitos : null;
}

export function formatarCep(cep: string): string {
  const d = normalizarCep(cep);
  return d ? `${d.slice(0, 5)}-${d.slice(5)}` : cep;
}

/** Loja que entrega no CEP (pela faixa da cidade). null = fora da área. */
export function lojaParaCep(cep: string): Loja | null {
  const d = normalizarCep(cep);
  if (!d) return null;
  const n = Number(d);
  return LOJAS.find((l) => n >= l.faixaCep[0] && n <= l.faixaCep[1]) ?? null;
}

export function lojaPorId(id: LojaId): Loja {
  const loja = LOJAS.find((l) => l.id === id);
  if (!loja) throw new Error(`Loja desconhecida: ${id}`);
  return loja;
}

/** Data local no formato AAAA-MM-DD, sem efeito de fuso. */
export function dataIso(data: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${data.getFullYear()}-${p(data.getMonth() + 1)}-${p(data.getDate())}`;
}

function dataDeIso(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return null;
  const data = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return dataIso(data) === iso ? data : null;
}

/** Próximas datas de entrega disponíveis a partir de `hoje` (respeita dias e antecedência provisórios). */
export function proximasDatasDeEntrega(hoje: Date, quantidade = 6): string[] {
  const datas: string[] = [];
  const cursor = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + REGRAS.antecedenciaDias);
  while (datas.length < quantidade) {
    if ((REGRAS.diasDeEntrega as readonly number[]).includes(cursor.getDay())) datas.push(dataIso(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return datas;
}

export function dataDeEntregaValida(iso: string, hoje: Date): boolean {
  const data = dataDeIso(iso);
  if (!data) return false;
  const minimo = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + REGRAS.antecedenciaDias);
  return data >= minimo && (REGRAS.diasDeEntrega as readonly number[]).includes(data.getDay());
}
