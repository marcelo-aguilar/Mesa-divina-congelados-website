import { z } from "zod";
import { FORMAS_DE_PAGAMENTO, LOJAS, REGRAS } from "@/config/loja";
import { dataDeEntregaValida, lojaParaCep, normalizarCep } from "@/lib/entrega";

const apenasDigitos = (v: string) => v.replace(/\D/g, "");

const dadosPessoais = {
  nome: z
    .string()
    .trim()
    .min(3, "Digite seu nome completo.")
    .max(80, "Use no máximo 80 caracteres.")
    .refine((v) => v.split(/\s+/).length >= 2, "Digite nome e sobrenome."),
  telefone: z
    .string()
    .transform(apenasDigitos)
    .refine((v) => /^[1-9]{2}9?\d{8}$/.test(v), "Digite um celular com DDD, ex.: (12) 99999-9999."),
  email: z.union([z.literal(""), z.email("Confira o e-mail.")]).optional(),
};

const lojaIds = LOJAS.map((l) => l.id) as [string, ...string[]];
const pagamentos = FORMAS_DE_PAGAMENTO.map((f) => f.id) as [string, ...string[]];

/**
 * Esquema do checkout simulado. Recebe "hoje" para validar a data de entrega
 * sem depender do relógio dentro do esquema (testável e igual no servidor).
 */
export function criarEsquemaCheckout(hoje: Date) {
  const data = z
    .string()
    .refine((v) => dataDeEntregaValida(v, hoje), "Escolha um dos dias disponíveis.");

  const entrega = z.object({
    tipo: z.literal("entrega"),
    cep: z
      .string()
      .refine((v) => normalizarCep(v) !== null, "Digite os 8 números do CEP.")
      .refine((v) => lojaParaCep(v) !== null, "Ainda não entregamos nesse CEP. Que tal retirar na loja?")
      .transform((v) => normalizarCep(v) as string),
    rua: z.string().trim().min(3, "Digite a rua."),
    numero: z.string().trim().min(1, "Digite o número.").max(10),
    complemento: z.string().trim().max(60).optional(),
    bairro: z.string().trim().min(2, "Digite o bairro."),
    data,
    janela: z.enum(REGRAS.janelasDeEntrega, { error: "Escolha um horário." }),
  });

  const retirada = z.object({
    tipo: z.literal("retirada"),
    lojaId: z.enum(lojaIds, { error: "Escolha a loja." }),
    data,
  });

  return z.object({
    ...dadosPessoais,
    recebimento: z.discriminatedUnion("tipo", [entrega, retirada]),
    pagamento: z.enum(pagamentos, { error: "Escolha a forma de pagamento." }),
  });
}

export type DadosCheckout = z.output<ReturnType<typeof criarEsquemaCheckout>>;
export type EntradaCheckout = z.input<ReturnType<typeof criarEsquemaCheckout>>;
