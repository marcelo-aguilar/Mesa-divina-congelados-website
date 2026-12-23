const formatador = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

/** 3490 → "R$ 34,90". Dinheiro é sempre inteiro em centavos. */
export function formatarPreco(centavos: number): string {
  // Intl usa espaço não separável entre "R$" e o número; normalizamos para espaço comum.
  return formatador.format(centavos / 100).replace(/\u00a0/g, " ");
}

/** Desconto percentual arredondado ao centavo mais próximo. */
export function aplicarPercentual(centavos: number, percentual: number): number {
  return Math.round((centavos * percentual) / 100);
}
