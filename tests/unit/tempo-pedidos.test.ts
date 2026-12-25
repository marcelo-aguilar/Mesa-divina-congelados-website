import { describe, expect, it } from "vitest";
import { horasPorMes, rotuloHoras } from "@/lib/tempo-pedidos";

describe("tempo gasto com pedidos por conversa", () => {
  it("converte pedidos por semana e minutos em horas por mês", () => {
    expect(horasPorMes(60, 1)).toBeCloseTo(52 / 12);
    expect(horasPorMes(20, 10)).toBeCloseTo(14.44, 1);
    expect(horasPorMes(-5, 10)).toBe(0);
  });

  it("mostra minutos abaixo de 1 hora e horas inteiras acima", () => {
    expect(rotuloHoras(0.75)).toBe("45 min");
    expect(rotuloHoras(1.2)).toBe("1 hora");
    expect(rotuloHoras(14.44)).toBe("14 horas");
  });
});
