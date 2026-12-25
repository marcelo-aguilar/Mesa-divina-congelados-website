"use client";

import { useGLTF } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import {
  type BufferGeometry,
  Color,
  Euler,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  LatheGeometry,
  Matrix4,
  Mesh,
  type MeshStandardMaterial,
  type Object3D,
  Quaternion,
  SphereGeometry,
  Vector2,
  Vector3,
} from "three";
import { estadoAlimentos, mix } from "../faixas";
import type { ConfigNivel } from "../nivel";
import { historiaStore } from "../store";
import { criarUniformes, materialCongelado } from "./material-congelado";
import { DURACAO_ENTRADA, type Peca, avancoPeca, entradaPeca, montar, raioDoMonte, sorteador } from "./monte";

/** Fotogrametrias CC0 do Poly Haven, reduzidas e reunidas num GLB (docs/DECISOES.md, F1). */
const ARQUIVO = "/modelos/alimentos.glb";

/** [nó no GLB, raio no monte, quantidade no nível alto] */
const GRANDES = [
  ["roma", 0.42, 4],
  ["maca", 0.38, 4],
  ["abacate", 0.37, 4],
  ["pera", 0.37, 2],
  ["banana", 0.42, 2],
  ["cebola", 0.33, 2],
  ["batataDoce", 0.32, 2],
  ["limao", 0.3, 5],
  ["limaoTaiti", 0.27, 5],
  ["kiwi", 0.27, 2],
  ["gengibre", 0.27, 2],
  ["lichia", 0.21, 7],
] as const;

/** Clareia cascas que ficam quase pretas nesta luz (valores acima de 1 são de propósito). */
const TOM: Record<string, Color> = { abacate: new Color(2.2, 2.7, 1.5) };

const DISTANCIA_CAMERA = 6;

function geometriaMirtilo(): BufferGeometry {
  // esfera achatada com a "coroa" no topo
  const pontos = [new Vector2(0.001, -0.88)];
  for (let i = 1; i <= 14; i++) {
    const a = -Math.PI / 2 + (i / 14) * Math.PI * 0.86;
    pontos.push(new Vector2(Math.cos(a), Math.sin(a) * 0.88));
  }
  pontos.push(new Vector2(0.43, 0.94), new Vector2(0.33, 0.9), new Vector2(0.27, 0.68), new Vector2(0.001, 0.62));
  return new LatheGeometry(pontos, 24);
}

interface Lote {
  malha: InstancedMesh;
  pecas: { peca: Peca; giro: Quaternion; eixo: Vector3 }[];
}

/** Cria as malhas instanciadas (1 draw call por alimento) e a função que as posiciona a cada frame. */
function criarAlimentos(nos: Record<string, Object3D>, config: ConfigNivel) {
  const uniformes = criarUniformes();
  const especies: { geometria: BufferGeometry; material: MeshStandardMaterial; raio: number; n: number; propria: boolean }[] = [];
  for (const [nome, raio, n] of GRANDES) {
    const no = nos[nome];
    if (!(no instanceof Mesh)) throw new Error(`Alimento ausente no GLB: ${nome}`);
    const original = no.material as MeshStandardMaterial;
    especies.push({
      geometria: (no.geometry as BufferGeometry).clone(), // clone: recebe o atributo por instância
      material: materialCongelado({ map: original.map, normalMap: original.normalMap, color: TOM[nome] ?? "#ffffff" }, uniformes),
      raio,
      n: Math.max(1, Math.round(n * config.alimentos)),
      propria: true,
    });
  }
  const ervilhas = Math.round(config.miudos * 0.6);
  especies.push(
    { geometria: new SphereGeometry(1, 20, 14), material: materialCongelado({ color: "#86a34a", roughness: 0.6 }, uniformes), raio: 0.075, n: ervilhas, propria: true },
    { geometria: geometriaMirtilo(), material: materialCongelado({ color: "#4a5178", roughness: 0.8 }, uniformes), raio: 0.105, n: config.miudos - ervilhas, propria: true },
  );

  const pecas = montar(especies.flatMap((e) => Array.from({ length: e.n }, () => e.raio)));
  const limites = raioDoMonte(pecas);
  const r = sorteador(5);
  const grupo = new Group();
  let k = 0;
  const lotes = especies.map(({ geometria, material, n }): Lote => {
    const meus = pecas.slice(k, (k += n));
    geometria.setAttribute("aFase", new InstancedBufferAttribute(new Float32Array(meus.map((p) => p.fase)), 1));
    const malha = new InstancedMesh(geometria, material, n);
    malha.frustumCulled = false;
    malha.castShadow = malha.receiveShadow = config.sombra > 0;
    grupo.add(malha);
    return {
      malha,
      pecas: meus.map((peca) => ({
        peca,
        giro: new Quaternion().setFromEuler(new Euler(r() * 6.28, r() * 6.28, r() * 6.28)),
        eixo: new Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(),
      })),
    };
  });

  const pos = new Vector3();
  const alvo = new Vector3();
  const escala = new Vector3();
  const giroMonte = new Quaternion();
  const eulerMonte = new Euler();
  const q = new Quaternion();
  const qLivre = new Quaternion();
  const matriz = new Matrix4();

  return {
    grupo,
    atualizar(p: number, tempo: number, desdeEntrada: number, tela: { width: number; height: number }, incl: { x: number; y: number }) {
      const { espalhar, degelo, fundo } = estadoAlimentos(p);
      const retrato = tela.width < tela.height;
      const cabe = Math.min((tela.height * 0.41) / limites.y, (tela.width * (retrato ? 0.5 : 0.45)) / limites.x);
      uniformes.uDegelo.value = degelo;
      uniformes.uFundo.value = fundo;
      uniformes.uJunto.value = 1 - espalhar;
      uniformes.uRaioMonte.value = Math.min(limites.x, limites.y) * cabe;
      giroMonte.setFromEuler(eulerMonte.set(incl.y * 0.12, Math.sin(tempo * 0.35) * 0.22 + incl.x * 0.25, 0));

      for (const { malha, pecas: lista } of lotes) {
        lista.forEach(({ peca, giro, eixo }, i) => {
          const a = avancoPeca(espalhar, peca.fase);
          // monte
          pos.set(peca.x, peca.y, peca.z).multiplyScalar(cabe);
          if (desdeEntrada < DURACAO_ENTRADA) pos.multiplyScalar(mix(5, 1, entradaPeca(desdeEntrada, peca.fase)));
          pos.applyQuaternion(giroMonte);
          // espalhado: a posição é da TELA, corrigida pela profundidade, então vale para qualquer formato
          const z = peca.prof - fundo * 2;
          const persp = (DISTANCIA_CAMERA - z) / DISTANCIA_CAMERA;
          const flutua = Math.sin(tempo * 0.5 + peca.fase * 20) * 0.05;
          const subida = Math.max(0, p - 0.3) * (0.25 + peca.fase * 0.35);
          alvo.set(
            (peca.telaX * tela.width * 0.5 + incl.x * 0.08 * z) * persp,
            ((peca.telaY + subida) * tela.height * 0.5 + flutua - incl.y * 0.05 * z) * persp,
            z,
          );
          pos.lerp(alvo, a);
          // um arco em direção à câmera deixa a saída com volume
          pos.z += Math.sin(a * Math.PI) * 0.9 * (peca.fase - 0.2);
          q.copy(giroMonte).multiply(giro);
          qLivre.setFromAxisAngle(eixo, tempo * 0.12 + a * 2.4 + p * 3).multiply(giro);
          q.slerp(qLivre, a);
          escala.setScalar(peca.raio * mix(cabe, retrato ? 0.72 : 1, a));
          malha.setMatrixAt(i, matriz.compose(pos, q, escala));
        });
        malha.instanceMatrix.needsUpdate = true;
      }
    },
    descartar() {
      for (const { malha } of lotes) malha.dispose();
      for (const e of especies) {
        e.geometria.dispose();
        e.material.dispose(); // as texturas ficam: pertencem ao cache do useGLTF
      }
    },
  };
}

export function Alimentos({ config }: { config: ConfigNivel }) {
  const { nodes } = useGLTF(ARQUIVO, false, true);
  const raiz = useRef<Group>(null);
  const cena = useRef<ReturnType<typeof criarAlimentos>>(null);
  const viewport = useThree((s) => s.viewport);
  const suavizado = useRef<number | null>(null);
  /** Segundos desde a abertura; sobrevive à troca de nível, para a entrada não repetir. */
  const entrada = useRef(0);
  const inclinacao = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const pai = raiz.current;
    if (!pai) return;
    const nova = criarAlimentos(nodes, config);
    cena.current = nova;
    pai.add(nova.grupo);
    return () => {
      pai.remove(nova.grupo);
      nova.descartar();
      cena.current = null;
    };
  }, [nodes, config]);

  useFrame(({ clock }, deltaReal) => {
    const delta = Math.min(deltaReal, 0.05); // aba em segundo plano ou engasgo não pulam a entrada
    const { p, inclinacao: alvo } = historiaStore.getState();
    const k = 1 - Math.exp(-9 * delta);
    suavizado.current = suavizado.current === null ? p : suavizado.current + (p - suavizado.current) * k;
    inclinacao.current.x += (alvo.x - inclinacao.current.x) * k * 0.4;
    inclinacao.current.y += (alvo.y - inclinacao.current.y) * k * 0.4;
    entrada.current += delta;
    cena.current?.atualizar(suavizado.current, clock.elapsedTime, entrada.current, viewport, inclinacao.current);
  });

  return <group ref={raiz} />;
}
