/**
 * Regras comerciais do protótipo.
 *
 * ⚠ PROVISÓRIO: todos os valores marcados com `provisorio: true` NÃO foram
 * informados pela Mesa Divina. Servem só para a demonstração e aparecem na
 * tela com a etiqueta "valor provisório". Ver docs/DECISOES.md (P3, B10).
 */

export interface Loja {
  id: "sjc" | "guaratingueta";
  nome: string;
  cidade: string;
  uf: "SP";
  endereco: string | null;
  enderecoConfirmado: boolean;
  /** Frete fixo para entregas na cidade da loja, em centavos. */
  freteCentavos: number;
  /** Faixa de CEP (8 dígitos, inclusiva) atendida na entrega. Faixa geral da cidade nos Correios. */
  faixaCep: readonly [number, number];
  whatsapp: string | null;
}

export const LOJAS: readonly Loja[] = [
  {
    id: "sjc",
    nome: "Mesa Divina São José dos Campos",
    cidade: "São José dos Campos",
    uf: "SP",
    endereco: "Rua Bambuí, 464, Jardim Satélite",
    enderecoConfirmado: true,
    freteCentavos: 1000,
    faixaCep: [12200000, 12248999],
    whatsapp: "5512992244670",
  },
  {
    id: "guaratingueta",
    nome: "Mesa Divina Guaratinguetá",
    cidade: "Guaratinguetá",
    uf: "SP",
    endereco: null,
    enderecoConfirmado: false,
    freteCentavos: 800,
    faixaCep: [12500000, 12524999],
    whatsapp: null,
  },
] as const;

export type LojaId = Loja["id"];

export const REGRAS = {
  provisorio: true,
  /** Pedido mínimo (subtotal após descontos de kit), em centavos. Vale para entrega e retirada. */
  pedidoMinimoCentavos: 12000,
  /** Quantidade máxima de um mesmo item no carrinho. */
  quantidadeMaximaPorItem: 20,
  /** Dias da semana com entrega (0 = domingo). */
  diasDeEntrega: [2, 4, 6] as const,
  janelasDeEntrega: ["9h–12h", "14h–18h"] as const,
  /** Antecedência mínima, em dias, entre o pedido e a entrega. */
  antecedenciaDias: 1,
} as const;

export interface TamanhoKit {
  quantidade: number;
  descontoPercentual: number;
}

export const KITS = {
  provisorio: true,
  tamanhos: [
    { quantidade: 5, descontoPercentual: 5 },
    { quantidade: 10, descontoPercentual: 8 },
    { quantidade: 15, descontoPercentual: 10 },
  ] satisfies TamanhoKit[],
  /** Categorias que podem entrar no "Monte seu kit". */
  categoriasPermitidas: ["marmitas", "caldos"] as const,
} as const;

/**
 * Seção "Quem faz". Nome confirmado (docs/DECISOES.md, C9). Foto e frase só entram com
 * material dela: enquanto forem null, a tela mostra o espaço reservado.
 */
export const QUEM_FAZ: { nome: string; papel: string; foto: string | null; frase: string | null } = {
  nome: "Patricia Medeiros Sette",
  papel: "Dona da Mesa Divina",
  foto: null, // ex.: "/images/patricia.webp" (retrato 4:5)
  frase: null,
};

export const FORMAS_DE_PAGAMENTO = [
  { id: "pix", nome: "Pix" },
  { id: "cartao", nome: "Cartão de crédito" },
] as const;

export type FormaPagamentoId = (typeof FORMAS_DE_PAGAMENTO)[number]["id"];
