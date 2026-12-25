"use client";

import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useRef } from "react";
import { NeutralToneMapping } from "three";
import { Alimentos } from "./cena/alimentos";
import { Cristais } from "./cena/cristais";
import { CONFIG_NIVEL } from "./nivel";
import { historiaStore, rebaixarNivel, type Nivel } from "./store";

interface Props {
  nivel: Exclude<Nivel, "estatico">;
  ativo: boolean;
  /** Chamado depois do primeiro frame desenhado com os alimentos carregados. */
  aoFicarPronto: () => void;
  /** Chamado se o navegador perder o contexto WebGL (troca para a versão estática). */
  aoPerderContexto: () => void;
}

function Coletor({ aoFicarPronto }: { aoFicarPronto: () => void }) {
  const gl = useThree((s) => s.gl);
  const cena = useThree((s) => s.scene);
  useEffect(() => {
    // só no teste técnico (?debug=1): permite inspecionar a cena pelo console
    if (new URLSearchParams(window.location.search).has("debug")) Object.assign(window, { __cena: cena });
  }, [cena]);
  const tempos = useRef<number[]>([]);
  const ultimo = useRef(0);
  const avisou = useRef(false);

  useFrame((_, delta) => {
    if (!avisou.current) {
      avisou.current = true;
      const ms = Math.round(performance.now());
      historiaStore.setState((s) => ({ diagnostico: { ...s.diagnostico, primeiroFrameMs: ms } }));
      requestAnimationFrame(aoFicarPronto);
    }
    const lista = tempos.current;
    lista.push(delta);
    if (lista.length > 600) lista.shift(); // ~10 s a 60 fps
    const agora = performance.now();
    if (agora - ultimo.current < 500) return;
    ultimo.current = agora;
    const fps = lista.map((d) => 1 / Math.max(d, 1e-3)).sort((a, b) => a - b);
    const medio = fps.reduce((s, f) => s + f, 0) / fps.length;
    const p5 = fps[Math.floor(fps.length * 0.05)] ?? medio;
    const info = gl.info;
    historiaStore.setState((s) => ({
      diagnostico: {
        ...s.diagnostico,
        fpsMedio: Math.round(medio),
        fpsP5: Math.round(p5),
        drawCalls: info.render.calls,
        triangulos: info.render.triangles,
        texturas: info.memory.textures,
        geometrias: info.memory.geometries,
        dpr: Number(gl.getPixelRatio().toFixed(2)),
      },
    }));
  });
  return null;
}

export default function CenaHistoria({ nivel, ativo, aoFicarPronto, aoPerderContexto }: Props) {
  const config = CONFIG_NIVEL[nivel];

  useEffect(() => historiaStore.setState({ nivel }), [nivel]);

  return (
    <Canvas
      dpr={config.dpr}
      frameloop={ativo ? "always" : "never"}
      shadows={config.sombra > 0 ? "percentage" : false}
      camera={{ position: [0, 0, 6], fov: 35, near: 0.1, far: 30 }}
      gl={{ antialias: nivel === "alto", alpha: true, powerPreference: "high-performance", toneMapping: NeutralToneMapping }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          aoPerderContexto();
        });
      }}
      aria-hidden
    >
      <PerformanceMonitor flipflops={1} onDecline={rebaixarNivel} />
      <ambientLight intensity={0.6} />
      {/* luz principal de cima à esquerda (faz as sombras dentro do monte); contraluz cobre */}
      <directionalLight
        key={config.sombra}
        position={[-3, 5, 5]}
        intensity={2.6}
        color="#fff8ee"
        castShadow={config.sombra > 0}
        shadow-mapSize={[config.sombra || 1, config.sombra || 1]}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={3}
        shadow-camera-bottom={-3}
        shadow-camera-far={16}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />
      <directionalLight position={[3, 1.5, -4]} intensity={1.8} color="#e0a46a" />
      <Environment resolution={nivel === "alto" ? 256 : 128} frames={1}>
        <Lightformer form="rect" intensity={3} color="#eef4ff" position={[-2, 4, 3]} scale={[5, 3, 1]} />
        <Lightformer form="rect" intensity={1.6} color="#f4efe4" position={[4, 1, 3]} scale={[3, 4, 1]} />
        <Lightformer form="rect" intensity={0.8} color="#e8eef0" position={[0, -4, 2]} scale={[6, 3, 1]} />
        <Lightformer form="ring" intensity={2} color="#a86b36" position={[0, 2, -5]} scale={2} />
      </Environment>
      <Suspense fallback={null}>
        <Alimentos config={config} />
        <Cristais quantidade={config.cristais} />
        <Coletor aoFicarPronto={aoFicarPronto} />
      </Suspense>
    </Canvas>
  );
}
