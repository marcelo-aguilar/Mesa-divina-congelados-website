"use client";

import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { Color, MathUtils, type ShaderMaterialParameters } from "three";
import { Bandeja } from "./cena/bandeja";
import { Cristais } from "./cena/cristais";
import { Nevoa } from "./cena/nevoa";
import { estadoCena1 } from "./faixas";
import { CONFIG_NIVEL } from "./nivel";
import { historiaStore, rebaixarNivel, type Nivel } from "./store";

interface Props {
  nivel: Exclude<Nivel, "estatico">;
  celular: boolean;
  ativo: boolean;
  /** Chamado depois do primeiro frame desenhado (para o cross-fade com a imagem). */
  aoFicarPronto: () => void;
  /** Chamado se o navegador perder o contexto WebGL (volta para a imagem). */
  aoPerderContexto: () => void;
}

function Camera({ celular }: { celular: boolean }) {
  useFrame(({ camera }, delta) => {
    const e = estadoCena1(historiaStore.getState().p, celular);
    camera.position.z = MathUtils.damp(camera.position.z, e.cameraZ, 4, delta);
    camera.lookAt(0, celular ? 0.1 : 0, 0);
  });
  return null;
}

/** Sombra suave sob a bandeja (radial no shader; mais barato que sombra dinâmica). */
function SombraSuave({ celular }: { celular: boolean }) {
  const parametros = useMemo<ShaderMaterialParameters>(
    () => ({
        transparent: true,
        depthWrite: false,
        uniforms: { uCor: { value: new Color("#3d4925") } },
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: `varying vec2 vUv; uniform vec3 uCor; void main(){ float d = length((vUv - 0.5) * vec2(1.0, 1.4)); gl_FragColor = vec4(uCor, smoothstep(0.5, 0.0, d) * 0.28); }`,
    }),
    [],
  );
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[celular ? 0 : 0.95, celular ? 0.05 : -0.75, 0]}>
      <planeGeometry args={[3.2, 3.2]} />
      <shaderMaterial args={[parametros]} />
    </mesh>
  );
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

export default function CenaHistoria({ nivel, celular, ativo, aoFicarPronto, aoPerderContexto }: Props) {
  const config = CONFIG_NIVEL[nivel];

  useEffect(() => historiaStore.setState({ nivel }), [nivel]);

  return (
    <Canvas
      dpr={config.dpr}
      frameloop={ativo ? "always" : "never"}
      camera={{ position: [0, celular ? 0.5 : 0.35, celular ? 4.6 : 4.2], fov: celular ? 40 : 32, near: 0.1, far: 30 }}
      gl={{ antialias: nivel === "alto", alpha: true, powerPreference: "high-performance" }}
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
      <Camera celular={celular} />
      <ambientLight intensity={0.35} />
      {/* key fria (6500 K) de cima à esquerda; contraluz cobre */}
      <directionalLight position={[-3, 5, 3]} intensity={2.2} color="#e6efff" />
      <directionalLight position={[2.5, 1.5, -4]} intensity={1.6} color="#c7884e" />
      <Environment resolution={nivel === "alto" ? 256 : 128} frames={1}>
        <Lightformer form="rect" intensity={3} color="#eef4ff" position={[-2, 3, 2]} scale={[4, 2, 1]} />
        <Lightformer form="rect" intensity={1.5} color="#f4efe4" position={[3, 1, 2]} scale={[3, 3, 1]} />
        <Lightformer form="ring" intensity={2} color="#a86b36" position={[0, 2, -4]} scale={2} />
      </Environment>
      <Bandeja celular={celular} alturaTextura={config.texturaRotulo} />
      <Cristais quantidade={config.cristais} />
      {config.nevoa && <Nevoa />}
      {config.sombra && <SombraSuave celular={celular} />}
      <Coletor aoFicarPronto={aoFicarPronto} />
    </Canvas>
  );
}
