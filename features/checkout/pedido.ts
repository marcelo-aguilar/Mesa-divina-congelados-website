/** Pedido simulado devolvido pelo servidor e mostrado na confirmação (não é enviado a ninguém). */
export interface PedidoSimulado {
  numero: string;
  criadoEm: string;
  cliente: { nome: string; telefone: string };
  recebimento:
    | { tipo: "entrega"; endereco: string; cidade: string; data: string; janela: string }
    | { tipo: "retirada"; loja: string; endereco: string | null; data: string };
  pagamento: string;
  linhas: { nome: string; quantidade: number; totalCentavos: number }[];
  subtotalCentavos: number;
  freteCentavos: number;
  totalCentavos: number;
}

export type ResultadoPedido =
  | { ok: true; pedido: PedidoSimulado }
  | { ok: false; erro: string; campos?: Record<string, string> };

export const CHAVE_PEDIDO = "mesa-divina:pedido:";
