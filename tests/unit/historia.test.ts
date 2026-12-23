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

import { JANELAS_TEXTO, estadoCamera, estadoCena2, estadoCena3, opacidadeTexto } from "@/components/three/faixas";

describe("câmera da história", () => {
  it("é contínua (sem saltos) ao longo de todo o scroll", () => {
    for (const celular of [false, true]) {
      let anterior = estadoCamera(0, celular);
      for (let i = 1; i <= 1000; i++) {
        const atual = estadoCamera(i / 1000, celular);
        const salto = Math.hypot(...atual.pos.map((v, k) => v - anterior.pos[k]));
        expect(salto).toBeLessThan(0.15); // T3 sobe rápido (~4,5 u em 8% do scroll), mas sem salto
        expect(Math.abs(atual.fov - anterior.fov)).toBeLessThan(0.5);
        anterior = atual;
      }
    }
  });

  it("fica parada nas transições T1 e T2", () => {
    expect(estadoCamera(0.19, false)).toEqual(estadoCamera(0.25, false));
    expect(estadoCamera(0.5, false)).toEqual(estadoCamera(0.55, false));
  });
});

describe("cenas 2 e 3", () => {
  it("bandeja sai, ingredientes sobem e depois convergem", () => {
    expect(estadoCena2(0.2).saidaBandeja).toBe(0);
    expect(estadoCena2(0.4).saidaBandeja).toBe(1);
    expect(estadoCena2(0.26).subida).toBe(0);
    expect(estadoCena2(0.45).subida).toBe(1);
    expect(estadoCena2(0.45).convergir).toBe(0);
    expect(estadoCena2(0.56).convergir).toBe(1);
    expect(estadoCena2(0.1).visivel).toBe(false);
    expect(estadoCena2(0.7).visivel).toBe(false);
  });

  it("prato surge no fim de T2 e o 3D some na cena 4", () => {
    expect(estadoCena3(0.5).revela).toBe(0);
    expect(estadoCena3(0.65).revela).toBe(1);
    expect(estadoCena3(0.8).sumir).toBe(0);
    expect(estadoCena3(1).sumir).toBe(1);
  });
});

describe("texto das cenas", () => {
  it("só um texto bem visível por vez", () => {
    for (let i = 0; i <= 100; i++) {
      const p = i / 100;
      const visiveis = JANELAS_TEXTO.filter((j) => opacidadeTexto(p, j) > 0.5);
      expect(visiveis.length).toBeLessThanOrEqual(1);
    }
  });

  it("o texto da cena 1 aparece já no início e o da cena 4 fica até o fim", () => {
    expect(opacidadeTexto(0, JANELAS_TEXTO[0])).toBe(1);
    expect(opacidadeTexto(1, JANELAS_TEXTO[3])).toBe(1);
  });
});
