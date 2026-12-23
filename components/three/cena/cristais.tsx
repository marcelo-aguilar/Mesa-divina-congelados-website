"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { type InstancedMesh, Object3D } from "three";
import { historiaStore } from "../store";
import { progressoNaFaixa } from "../faixas";

interface Particula {
  x: number;
  y: number;
  z: number;
  s: number;
  vel: number;
  fase: number;
}

/** Pseudoaleatório determinístico (mesma cena a cada visita). */
function gerarParticulas(quantidade: number): Particula[] {
  let semente = 7;
  const rnd = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: quantidade }, () => ({
    x: (rnd() - 0.5) * 4.2,
    y: (rnd() - 0.3) * 2.6,
    z: (rnd() - 0.5) * 2.4,
    s: 0.004 + rnd() * 0.01,
    vel: 0.03 + rnd() * 0.08,
    fase: rnd() * Math.PI * 2,
  }));
}

/** Cristais de gelo flutuando (InstancedMesh: 1 draw call). */
export function Cristais({ quantidade }: { quantidade: number }) {
  const malha = useRef<InstancedMesh>(null);
  const auxiliar = useMemo(() => new Object3D(), []);
  const particulas = useMemo(() => gerarParticulas(quantidade), [quantidade]);

  useEffect(() => {
    if (malha.current) malha.current.count = quantidade;
  }, [quantidade]);

  useFrame(({ clock }) => {
    const m = malha.current;
    if (!m) return;
    const t = clock.elapsedTime;
    // os cristais somem quando o gelo racha (fim da cena 1 / T1)
    const visivel = 1 - progressoNaFaixa(historiaStore.getState().p, "t1");
    particulas.forEach((q, i) => {
      const y = ((q.y + t * q.vel + 1.3) % 2.6) - 1.0;
      auxiliar.position.set(q.x + Math.sin(t * 0.5 + q.fase) * 0.05, y, q.z);
      auxiliar.rotation.set(t * 0.3 + q.fase, t * 0.2, 0);
      auxiliar.scale.setScalar(q.s * visivel);
      auxiliar.updateMatrix();
      m.setMatrixAt(i, auxiliar.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  });

  if (quantidade === 0) return null;
  return (
    <instancedMesh ref={malha} args={[undefined, undefined, quantidade]} frustumCulled={false}>
      <octahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color="#ffffff" emissive="#e8f1ff" emissiveIntensity={0.7} roughness={0.05} metalness={0} envMapIntensity={2.5} transparent opacity={0.9} />
    </instancedMesh>
  );
}
