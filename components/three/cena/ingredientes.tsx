"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import {
  CanvasTexture,
  type Group,
  type InstancedMesh,
  MathUtils,
  Object3D,
  Shape,
  SphereGeometry,
  SRGBColorSpace,
  Vector3,
} from "three";
import { estadoCena2, layoutDe } from "../faixas";
import { historiaStore } from "../store";

/**
 * Ingredientes da Coxinha Lowcarb de Frango (do rótulo): frango, abóbora, linhaça, cebola,
 * cebolinha, alho e sal. Todos modelados em código (sem GLB), em órbita conduzida pelo scroll.
 */

function rnd(semente: number) {
  let s = semente;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

// ---------- peças ----------

function Abobora() {
  const forma = useMemo(() => {
    // fatia em meia-lua (polpa) com casca
    const s = new Shape();
    s.absarc(0, 0, 0.34, Math.PI * 0.15, Math.PI * 0.85, false);
    s.absarc(0, 0.02, 0.2, Math.PI * 0.8, Math.PI * 0.2, true);
    return s;
  }, []);
  return (
    <group scale={1.05}>
      <mesh position={[0, -0.15, -0.04]}>
        <extrudeGeometry args={[forma, { depth: 0.08, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 3, curveSegments: 24 }]} />
        <meshStandardMaterial color="#e5862b" roughness={0.55} />
      </mesh>
      {/* sementes */}
      {[-0.08, 0, 0.08].map((x) => (
        <mesh key={x} position={[x, 0.05 - Math.abs(x) * 0.3, 0.06]} rotation={[0, 0, x * 4]} scale={[0.025, 0.045, 0.012]}>
          <sphereGeometry args={[1, 10, 8]} />
          <meshStandardMaterial color="#f3e2bd" roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
}

function Alho() {
  const geo = useMemo(() => {
    // bulbo com gomos: esfera deformada em gota com 9 sulcos
    const g = new SphereGeometry(0.16, 40, 28);
    const pos = g.attributes.position;
    const v = new Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const ang = Math.atan2(v.z, v.x);
      const alturaN = v.y / 0.16; // -1..1
      const sulco = 1 - 0.07 * Math.pow(Math.abs(Math.cos(ang * 4.5)), 6);
      const gota = alturaN > 0 ? 1 - alturaN * alturaN * 0.55 : 1 - alturaN * alturaN * 0.15;
      v.x *= sulco * gota;
      v.z *= sulco * gota;
      v.y *= alturaN > 0 ? 1.25 : 0.8;
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <group>
      <mesh geometry={geo}>
        <meshPhysicalMaterial color="#f1ead9" roughness={0.45} sheen={0.6} sheenColor="#ffffff" />
      </mesh>
      <mesh position={[0, 0.23, 0]}>
        <coneGeometry args={[0.02, 0.07, 8]} />
        <meshStandardMaterial color="#d9c9a4" roughness={0.8} />
      </mesh>
    </group>
  );
}

function Cebola() {
  const aneis = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const ctx = c.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#f4ecd9";
      ctx.fillRect(0, 0, 256, 256);
      for (let r = 120; r > 8; r -= 14) {
        ctx.strokeStyle = r > 110 ? "#c9a46a" : "#e6d8b8";
        ctx.lineWidth = r > 110 ? 6 : 2.5;
        ctx.beginPath();
        ctx.ellipse(128, 128, r, r * 0.97, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    return t;
  }, []);
  return (
    <group rotation={[0.3, 0, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <sphereGeometry args={[0.2, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#c99a5b" roughness={0.5} />
      </mesh>
      <mesh>
        <circleGeometry args={[0.2, 40]} />
        <meshStandardMaterial map={aneis} roughness={0.35} />
      </mesh>
    </group>
  );
}

function Frango() {
  const malha = useRef<InstancedMesh>(null);
  const N = 22;
  const preparar = (m: InstancedMesh | null) => {
    malha.current = m;
    if (!m) return;
    const r = rnd(11);
    const o = new Object3D();
    for (let i = 0; i < N; i++) {
      // fiapos deitados quase na mesma direção, num montinho (frango desfiado)
      o.position.set((r() - 0.5) * 0.22, (r() - 0.5) * 0.07, (r() - 0.5) * 0.16);
      o.rotation.set(Math.PI / 2 + (r() - 0.5) * 0.6, (r() - 0.5) * 0.5, Math.PI / 2 + (r() - 0.5) * 0.9);
      o.scale.set(0.016 + r() * 0.01, 0.045 + r() * 0.04, 0.012 + r() * 0.008);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  };
  return (
    <instancedMesh ref={preparar} args={[undefined, undefined, N]}>
      <capsuleGeometry args={[1, 1, 3, 6]} />
      <meshStandardMaterial color="#dcb684" roughness={0.75} />
    </instancedMesh>
  );
}

/** Partículas instanciadas que orbitam em nuvem (cebolinha, linhaça, sal). */
function Nuvem({
  n,
  semente,
  raio,
  tipo,
}: {
  n: number;
  semente: number;
  raio: number;
  tipo: "cebolinha" | "linhaca" | "sal";
}) {
  const malha = useRef<InstancedMesh>(null);
  const dados = useMemo(() => {
    const r = rnd(semente);
    return Array.from({ length: n }, () => ({
      ang: r() * Math.PI * 2,
      raio: raio * (0.35 + r() * 0.75),
      y: (r() - 0.5) * 1.1,
      z: (r() - 0.5) * 0.9,
      rot: r() * Math.PI,
      vel: 0.2 + r() * 0.4,
    }));
  }, [n, semente, raio]);
  const aux = useMemo(() => new Object3D(), []);

  useFrame(({ clock }) => {
    const m = malha.current;
    if (!m) return;
    const t = clock.elapsedTime;
    dados.forEach((d, i) => {
      const a = d.ang + t * 0.05 * d.vel;
      aux.position.set(Math.cos(a) * d.raio, d.y + Math.sin(t * d.vel + d.ang) * 0.03, d.z + Math.sin(a) * d.raio * 0.4);
      aux.rotation.set(d.rot + t * d.vel, d.rot, t * 0.3 * d.vel);
      if (tipo === "cebolinha") aux.scale.set(0.012, 0.035, 0.012);
      else if (tipo === "linhaca") aux.scale.set(0.012, 0.007, 0.02);
      else aux.scale.setScalar(0.008);
      aux.updateMatrix();
      m.setMatrixAt(i, aux.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={malha} args={[undefined, undefined, n]} frustumCulled={false}>
      {tipo === "cebolinha" && <cylinderGeometry args={[1, 1, 1, 8, 1, true]} />}
      {tipo === "linhaca" && <sphereGeometry args={[1, 8, 6]} />}
      {tipo === "sal" && <boxGeometry args={[1, 1, 1]} />}
      {tipo === "cebolinha" && <meshStandardMaterial color="#4f8a2e" roughness={0.5} side={2} />}
      {tipo === "linhaca" && <meshStandardMaterial color="#7a4a25" roughness={0.3} />}
      {tipo === "sal" && <meshStandardMaterial color="#ffffff" roughness={0.15} envMapIntensity={1.5} />}
    </instancedMesh>
  );
}

// ---------- órbita ----------

interface Peca {
  id: string;
  /** Posição na órbita (relativa ao centro dos ingredientes). */
  lugar: [number, number, number];
  escala: number;
  no: React.ReactNode;
  soDesktop?: boolean;
}

export function Ingredientes({ celular, particulas }: { celular: boolean; particulas: number }) {
  const raiz = useRef<Group>(null);
  const refs = useRef<(Group | null)[]>([]);
  const layout = layoutDe(celular);
  const pecas = useMemo<Peca[]>(
    () => [
      { id: "abobora", lugar: [-0.55, 0.35, 0.2], escala: 1, no: <Abobora /> },
      { id: "alho", lugar: [0.55, 0.42, -0.4], escala: 1, no: <Alho /> },
      { id: "cebola", lugar: [0.6, -0.35, 0.3], escala: 1, no: <Cebola />, soDesktop: true },
      { id: "frango", lugar: [-0.45, -0.4, -0.2], escala: 1.3, no: <Frango /> },
    ],
    [],
  );
  const visiveis = pecas.filter((p) => !(celular && p.soDesktop));
  // origem: dentro da bandeja (posição da cena 1, relativa ao centro dos ingredientes)
  const origem = useMemo(
    () => new Vector3(...layout.bandeja).sub(new Vector3(...layout.ingredientes)),
    [layout],
  );
  const destino = useMemo(
    () => new Vector3(...layout.prato).sub(new Vector3(...layout.ingredientes)),
    [layout],
  );
  const tmp = useMemo(() => new Vector3(), []);
  const nuvem = useRef<Group>(null);

  useFrame(({ clock }, delta) => {
    const g = raiz.current;
    if (!g) return;
    const { p, inclinacao } = historiaStore.getState();
    const e = estadoCena2(p);
    g.visible = e.visivel;
    if (!e.visivel) return;
    const t = clock.elapsedTime;
    g.rotation.y = MathUtils.damp(g.rotation.y, e.giro + inclinacao.x * 0.08, 5, delta);
    visiveis.forEach((peca, i) => {
      const obj = refs.current[i];
      if (!obj) return;
      // atraso escalonado: cada peça sobe e converge um pouco depois da anterior
      const atraso = i * 0.08;
      const sobe = MathUtils.clamp((e.subida - atraso) / (1 - atraso), 0, 1);
      const junta = MathUtils.clamp((e.convergir - atraso * 0.5) / (1 - atraso * 0.5), 0, 1);
      tmp.set(...peca.lugar).lerp(origem, 1 - sobe);
      // espiral para o centro do prato
      const espiral = junta * Math.PI * 1.5;
      tmp.applyAxisAngle(new Vector3(0, 1, 0), espiral * 0.4).lerp(destino, junta);
      tmp.y += Math.sin(t * 0.8 + i * 1.7) * 0.03 * (1 - junta);
      obj.position.copy(tmp);
      obj.rotation.set(t * 0.15 + i, t * 0.2 + i * 2, Math.sin(t * 0.3 + i) * 0.3);
      obj.scale.setScalar(peca.escala * Math.max(sobe, 0.001) * (1 - junta) + 0.0001);
    });
    if (nuvem.current) {
      const s = e.subida * (1 - e.convergir);
      nuvem.current.scale.setScalar(Math.max(s, 0.0001));
    }
  });

  return (
    <group ref={raiz} position={layout.ingredientes as unknown as [number, number, number]} scale={celular ? 0.7 : 1} visible={false}>
      {visiveis.map((peca, i) => (
        <group key={peca.id} ref={(el) => void (refs.current[i] = el)}>
          {peca.no}
        </group>
      ))}
      <group ref={nuvem}>
        <Nuvem n={Math.round(particulas * 0.15)} semente={3} raio={0.9} tipo="cebolinha" />
        <Nuvem n={Math.round(particulas * 0.5)} semente={5} raio={1} tipo="linhaca" />
        <Nuvem n={Math.round(particulas * 0.25)} semente={9} raio={1} tipo="sal" />
      </group>
    </group>
  );
}
