import { beforeEach, describe, expect, it } from "vitest";
import { avancoPeca, entradaPeca, montar } from "@/components/three/cena/monte";
import {
  FAIXAS,
  JANELAS_TEXTO,
  entradaTexto,
  estadoAlimentos,
  opacidadeLetra,
  opacidadeResto,
  progressoNaFaixa,
  saidaTexto,
} from "@/components/three/faixas";
import { historiaStore, rebaixarNivel } from "@/components/three/store";

describe("faixas da história", () => {
  it("cobrem 0→1 sem buracos nem sobreposição", () => {
    const lista = Object.values(FAIXAS);
    expect(lista[0][0]).toBe(0);
    expect(lista.at(-1)?.[1]).toBe(1);
    for (let i = 1; i < lista.length; i++) expect(lista[i][0]).toBe(lista[i - 1][1]);
  });

  it("progressoNaFaixa é limitado a 0..1", () => {
    expect(progressoNaFaixa(0, "espalhar")).toBe(0);
    expect(progressoNaFaixa(0.165, "espalhar")).toBeCloseTo(0.5);
    expect(progressoNaFaixa(0.9, "espalhar")).toBe(1);
  });
});

describe("estadoAlimentos", () => {
  it("abre congelado e junto; termina descongelado, unido ao fundo e sem canvas", () => {
    expect(estadoAlimentos(0)).toEqual({ espalhar: 0, degelo: 0, fundo: 0, sumir: 0 });
    expect(estadoAlimentos(1)).toEqual({ espalhar: 1, degelo: 1, fundo: 1, sumir: 1 });
  });

  it("nada volta atrás ao rolar para baixo", () => {
    let antes = estadoAlimentos(0);
    for (let i = 1; i <= 100; i++) {
      const agora = estadoAlimentos(i / 100);
      for (const k of ["espalhar", "degelo", "fundo", "sumir"] as const) expect(agora[k]).toBeGreaterThanOrEqual(antes[k]);
      antes = agora;
    }
  });

  it("une ao fundo só depois de espalhar e termina antes do segundo texto se completar", () => {
    expect(estadoAlimentos(0.28).fundo).toBe(0);
    expect(estadoAlimentos(JANELAS_TEXTO[1][1]).fundo).toBe(1);
  });
});

describe("monte de alimentos", () => {
  const raios = [0.42, 0.42, 0.38, 0.37, 0.3, 0.3, 0.27, 0.21, 0.21, ...Array.from({ length: 30 }, () => 0.08)];
  const pecas = montar(raios);

  it("é determinístico e compacto, sem peças enterradas umas nas outras", () => {
    expect(montar(raios)).toEqual(pecas);
    for (let i = 0; i < pecas.length; i++) {
      expect(Math.hypot(pecas[i].x, pecas[i].y, pecas[i].z)).toBeLessThan(2);
      for (let j = i + 1; j < pecas.length; j++) {
        const [a, b] = [pecas[i], pecas[j]];
        expect(Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)).toBeGreaterThan((a.raio + b.raio) * 0.6);
      }
    }
  });

  it("espalha para as bordas e deixa o centro livre para o texto", () => {
    for (const p of pecas) expect(Math.hypot(p.telaX, p.telaY)).toBeGreaterThan(0.7);
  });

  it("toda peça sai do lugar e chega ao destino; a entrada termina encaixada", () => {
    for (const fase of [0, 0.5, 1]) {
      expect(avancoPeca(0, fase)).toBe(0);
      expect(avancoPeca(1, fase)).toBeCloseTo(1);
      expect(entradaPeca(0, fase)).toBeCloseTo(0);
      expect(entradaPeca(1.9, fase)).toBeCloseTo(1);
    }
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

describe("texto das cenas", () => {
  it("só um texto na tela por vez", () => {
    for (let i = 0; i <= 200; i++) {
      const p = i / 200;
      const visiveis = JANELAS_TEXTO.filter((j) => entradaTexto(p, j) > 0 && saidaTexto(p, j) > 0.01);
      expect(visiveis.length).toBeLessThanOrEqual(1);
    }
  });

  it("nada escrito na abertura; o último texto fica até o fim", () => {
    expect(entradaTexto(0, JANELAS_TEXTO[0])).toBe(0);
    expect(entradaTexto(1, JANELAS_TEXTO[3])).toBe(1);
    expect(saidaTexto(1, JANELAS_TEXTO[3])).toBe(1);
  });

  it("letras surgem em ordem e terminam todas visíveis", () => {
    expect(opacidadeLetra(0, 0, 40)).toBe(0);
    expect(opacidadeLetra(0.3, 2, 40)).toBeGreaterThan(opacidadeLetra(0.3, 20, 40));
    expect(opacidadeLetra(1, 39, 40)).toBe(1);
    expect(opacidadeResto(1)).toBe(1);
  });
});
