/** Semanas num mês médio. */
const SEMANAS_POR_MES = 52 / 12;

/** Horas por mês gastas atendendo pedidos por conversa. */
export function horasPorMes(pedidosPorSemana: number, minutosPorPedido: number): number {
  return (Math.max(pedidosPorSemana, 0) * Math.max(minutosPorPedido, 0) * SEMANAS_POR_MES) / 60;
}

/** "45 min", "1 hora", "21 horas": arredonda, porque a entrada é uma estimativa. */
export function rotuloHoras(horas: number): string {
  if (horas < 1) return `${Math.round(horas * 60)} min`;
  const h = Math.round(horas);
  return `${h} ${h === 1 ? "hora" : "horas"}`;
}
