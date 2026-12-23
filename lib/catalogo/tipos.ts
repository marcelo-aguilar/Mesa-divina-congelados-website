/** Tipos do domínio do catálogo. A camada de dados (lib/dados) devolve sempre estes formatos. */

export const CATEGORIAS = [
  { id: "marmitas", nome: "Marmitas", descricao: "Almoço e jantar prontos" },
  { id: "caldos", nome: "Caldos e sopas", descricao: "Para os dias de colher" },
  { id: "salgados", nome: "Salgados e lanches", descricao: "Do freezer para a air fryer" },
  { id: "doces", nome: "Doces", descricao: "Para fechar o dia" },
] as const;

export type CategoriaId = (typeof CATEGORIAS)[number]["id"];

export const SELOS = [
  { id: "sem-gluten", nome: "Sem glúten", curto: "SG" },
  { id: "sem-lactose", nome: "Sem lactose", curto: "SL" },
  { id: "sem-acucar", nome: "Sem açúcar", curto: "SA" },
] as const;

export type SeloId = (typeof SELOS)[number]["id"];

export const OBJETIVOS = [
  { id: "mais-proteina", nome: "Mais proteína", regra: "15 g ou mais de proteína por porção" },
  { id: "ate-350-kcal", nome: "Até 350 kcal", regra: "Até 350 kcal por porção" },
  { id: "vegetariano", nome: "Vegetariano", regra: "Sem carnes" },
  { id: "para-lanchar", nome: "Para lanchar", regra: "Salgados, lanches e doces" },
] as const;

export type ObjetivoId = (typeof OBJETIVOS)[number]["id"];

export const ORDENACOES = [
  { id: "destaques", nome: "Destaques" },
  { id: "menor-preco", nome: "Menor preço" },
  { id: "mais-proteina", nome: "Mais proteína" },
  { id: "menos-kcal", nome: "Menos kcal" },
  { id: "a-z", nome: "A–Z" },
] as const;

export type OrdenacaoId = (typeof ORDENACOES)[number]["id"];

export interface Nutricao {
  /** Descrição da porção, ex.: "60 g (2 unidades)". */
  porcao: string;
  kcal: number;
  proteinaG: number;
  carboidratoG: number;
  gorduraG: number;
  fibraG?: number;
  sodioMg?: number;
}

export interface ImagemProduto {
  src: string;
  alt: string;
  largura: number;
  altura: number;
  /** Foto real da marca (Instagram) ou ilustração provisória. */
  origem: "foto-da-marca" | "ilustrativa";
}

export interface Produto {
  id: string;
  slug: string;
  nome: string;
  categoria: CategoriaId;
  descricao: string;
  /** Preço em centavos (inteiro). Nunca usar float para dinheiro. */
  precoCentavos: number;
  /** Peso líquido da embalagem, em gramas. */
  pesoG: number;
  /** Texto de apresentação, ex.: "10 unidades · 300 g". */
  apresentacao: string;
  ingredientes: string[];
  alergenicos: string[];
  nutricao: Nutricao;
  preparo: string[];
  conservacao: string;
  imagens: ImagemProduto[];
  selos: SeloId[];
  tags: string[];
  vegetariano: boolean;
  estoque: number;
  destaque: boolean;
  /** Dados fictícios para o protótipo. Ver docs/DECISOES.md. */
  isMock: boolean;
}

export interface FiltrosCatalogo {
  q?: string;
  categoria?: CategoriaId;
  selos?: SeloId[];
  objetivos?: ObjetivoId[];
  ordem?: OrdenacaoId;
}
