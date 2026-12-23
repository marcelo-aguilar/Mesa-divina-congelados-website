import { describe, expect, it } from "vitest";
import { criarEsquemaCheckout } from "@/features/checkout/esquema";
import { dataDeEntregaValida, formatarCep, lojaParaCep, proximasDatasDeEntrega } from "@/lib/entrega";

// Quarta-feira, 23/12/2026 (entregas provisórias: ter, qui, sáb; antecedência de 1 dia)
const HOJE = new Date(2026, 11, 23);
const esquema = criarEsquemaCheckout(HOJE);

const base = { nome: "Maria Souza", telefone: "(12) 99999-8888", email: "", pagamento: "pix" };

describe("entrega", () => {
  it("encontra a loja pela faixa de CEP", () => {
    expect(lojaParaCep("12230-000")?.id).toBe("sjc");
    expect(lojaParaCep("12515-010")?.id).toBe("guaratingueta");
    expect(lojaParaCep("11660-000")).toBeNull();
    expect(lojaParaCep("123")).toBeNull();
    expect(formatarCep("12230000")).toBe("12230-000");
  });

  it("lista só os próximos dias de entrega", () => {
    expect(proximasDatasDeEntrega(HOJE, 3)).toEqual(["2026-12-24", "2026-12-26", "2026-12-29"]);
    expect(dataDeEntregaValida("2026-12-23", HOJE)).toBe(false); // hoje: sem antecedência
    expect(dataDeEntregaValida("2026-12-25", HOJE)).toBe(false); // sexta: sem entrega
    expect(dataDeEntregaValida("2026-02-30", HOJE)).toBe(false); // data inexistente
  });
});

describe("validação do checkout", () => {
  it("aceita entrega válida e normaliza CEP e telefone", () => {
    const r = esquema.safeParse({
      ...base,
      recebimento: { tipo: "entrega", cep: "12230-000", rua: "Rua das Flores", numero: "10", bairro: "Centro", data: "2026-12-24", janela: "9h–12h" },
    });
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.telefone).toBe("12999998888");
      expect(r.data.recebimento.tipo === "entrega" && r.data.recebimento.cep).toBe("12230000");
    }
  });

  it("aceita retirada sem endereço", () => {
    const r = esquema.safeParse({ ...base, recebimento: { tipo: "retirada", lojaId: "guaratingueta", data: "2026-12-26" } });
    expect(r.success).toBe(true);
  });

  it("recusa nome sem sobrenome, telefone curto e e-mail inválido", () => {
    const r = esquema.safeParse({
      ...base,
      nome: "Maria",
      telefone: "1299",
      email: "maria@",
      recebimento: { tipo: "retirada", lojaId: "sjc", data: "2026-12-26" },
    });
    expect(r.success).toBe(false);
    const campos = r.error?.issues.map((i) => i.path.join(".")) ?? [];
    expect(campos).toEqual(expect.arrayContaining(["nome", "telefone", "email"]));
  });

  it("recusa CEP fora da área com mensagem que sugere retirada", () => {
    const r = esquema.safeParse({
      ...base,
      recebimento: { tipo: "entrega", cep: "01310-100", rua: "Av. Paulista", numero: "1", bairro: "Bela Vista", data: "2026-12-24", janela: "9h–12h" },
    });
    expect(r.success).toBe(false);
    expect(r.error?.issues.find((i) => i.path.join(".") === "recebimento.cep")?.message).toMatch(/retirar na loja/);
  });

  it("recusa dia sem entrega e loja ou pagamento desconhecidos", () => {
    const r = esquema.safeParse({ ...base, pagamento: "boleto", recebimento: { tipo: "retirada", lojaId: "caraguatatuba", data: "2026-12-25" } });
    expect(r.success).toBe(false);
    const campos = r.error?.issues.map((i) => i.path.join(".")) ?? [];
    expect(campos).toEqual(expect.arrayContaining(["pagamento", "recebimento.lojaId", "recebimento.data"]));
  });
});
