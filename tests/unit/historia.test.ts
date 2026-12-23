import { beforeEach, describe, expect, it } from "vitest";
import { FAIXAS, estadoCena1, progressoNaFaixa } from "@/components/three/faixas";
import { historiaStore, rebaixarNivel } from "@/components/three/store";

describe("faixas da história", () => {
  it("cobrem 0→1 sem buracos nem sobreposição", () => {
    const lista = Object.values(FAIXAS);
    expect(lista[0][0]).toBe(0);
    expect(lista.at(-1)?.[1]).toBe(1);
    for (let i = 1; i < lista.length; i++) expect(lista[i][0]).toBe(lista[i - 1][1]);
  });

  it("progressoNaFaixa é limitado a 0..1", () => {
    expect(progressoNaFaixa(0, "t1")).toBe(0);
    expect(progressoNaFaixa(0.22, "t1")).toBeCloseTo(0.5);
    expect(progressoNaFaixa(0.9, "t1")).toBe(1);
  });
});

describe("estadoCena1", () => {
  it("começa congelado e termina descongelado e aberto (reversível: depende só de p)", () => {
    const inicio = estadoCena1(0, false);
    const fim = estadoCena1(FAIXAS.t1[1], false);
    expect(inicio.degelo).toBe(0);
    expect(inicio.racha).toBe(0);
    expect(inicio.tampa).toBe(0);
    expect(fim.degelo).toBeCloseTo(1);
    expect(fim.racha).toBeCloseTo(1);
    expect(fim.tampa).toBeGreaterThan(0);
    expect(estadoCena1(0.1, false)).toEqual(estadoCena1(0.1, false));
  });

  it("degelo e racha nunca diminuem ao rolar para baixo", () => {
    let anterior = estadoCena1(0, true);
    for (let p = 0.01; p <= 0.26; p += 0.01) {
      const atual = estadoCena1(p, true);
      expect(atual.degelo).toBeGreaterThanOrEqual(anterior.degelo - 1e-9);
      expect(atual.racha).toBeGreaterThanOrEqual(anterior.racha - 1e-9);
      anterior = atual;
    }
  });

  it("a dica some até p = 0,03", () => {
    expect(estadoCena1(0, false).dica).toBe(1);
    expect(estadoCena1(0.03, false).dica).toBe(0);
  });

  it("câmera fica mais longe no celular", () => {
    expect(estadoCena1(0, true).cameraZ).toBeGreaterThan(estadoCena1(0, false).cameraZ);
  });
});

describe("rebaixarNivel", () => {
  beforeEach(() => historiaStore.setState({ nivel: "alto" }));

  it("desce um degrau por vez e para no leve (nunca cai sozinho para estático)", () => {
    rebaixarNivel();
    expect(historiaStore.getState().nivel).toBe("medio");
    rebaixarNivel();
    expect(historiaStore.getState().nivel).toBe("leve");
    rebaixarNivel();
    expect(historiaStore.getState().nivel).toBe("leve");
  });

  it("não faz nada antes da detecção", () => {
    historiaStore.setState({ nivel: null });
    rebaixarNivel();
    expect(historiaStore.getState().nivel).toBeNull();
  });
});
