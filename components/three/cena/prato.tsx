"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import {
  CanvasTexture,
  Color,
  type Group,
  type InstancedMesh,
  MathUtils,
  Object3D,
  RepeatWrapping,
  type ShaderMaterial,
  type ShaderMaterialParameters,
  SRGBColorSpace,
  Vector2,
} from "three";
import { estadoCena3, layoutDe } from "../faixas";
import { historiaStore } from "../store";

/**
 * Cena 3: prato de cerâmica bege salpicada com 3 coxinhas assadas, vapor e cebolinha
 * caindo como finalização. Tudo em código (não há foto real da coxinha assada: P18).
 */

function texturaSalpicada(base: string, pinta: string, n: number, tam: number): CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 512, 512);
    let s = 17;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < n; i++) {
      ctx.fillStyle = pinta;
      ctx.globalAlpha = 0.25 + r() * 0.6;
      ctx.beginPath();
      ctx.arc(r() * 512, r() * 512, r() * tam + 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping;
  return t;
}

/** Crosta empanada: ruído de "migalhas" dourado → marrom. */
function texturaCrosta(): CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, "#c27a35");
    g.addColorStop(0.5, "#d9984c");
    g.addColorStop(1, "#b56a2a");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
    let s = 29;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 5000; i++) {
      const claro = r() > 0.5;
      ctx.fillStyle = claro ? "#efc27c" : "#8f4f1c";
      ctx.globalAlpha = 0.15 + r() * 0.45;
      ctx.fillRect(r() * 512, r() * 512, 1 + r() * 4, 1 + r() * 4);
    }
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping;
  return t;
}

function perfilPrato(): Vector2[] {
  // raio, altura: fundo plano, aba levantada com borda arredondada
  return [
    [0, 0],
    [0.62, 0],
    [0.68, 0.02],
    [0.76, 0.06],
    [0.86, 0.1],
    [0.9, 0.115],
    [0.905, 0.13],
    [0.89, 0.135],
    [0.84, 0.115],
    [0.72, 0.065],
    [0.64, 0.035],
    [0, 0.035],
  ].map(([x, y]) => new Vector2(x, y));
}

function perfilCoxinha(): Vector2[] {
  // gota: base larga e arredondada, ponta fina
  // coxinha: base arredondada e larga (quase plana embaixo) e corpo que afina numa ponta côncava
  const pts: Vector2[] = [new Vector2(0.0005, 0)];
  const N = 36;
  const R = 0.15;
  for (let i = 0; i <= N; i++) {
    const t = i / N; // 0 = base, 1 = ponta
    const y = t * 0.44;
    const r = t < 0.32 ? R * Math.sqrt(Math.max(0, 1 - Math.pow((0.32 - t) / 0.36, 2))) : R * Math.pow(1 - (t - 0.32) / 0.68, 1.35);
    pts.push(new Vector2(Math.max(r, 0.0005), y));
  }
  return pts;
}

function Vapor({ fitas }: { fitas: number }) {
  const mats = useRef<(ShaderMaterial | null)[]>([]);
  const params = useMemo<ShaderMaterialParameters>(
    () => ({
      transparent: true,
      depthWrite: false,
      uniforms: { uTempo: { value: 0 }, uForca: { value: 0 }, uSemente: { value: 0 }, uCor: { value: new Color("#ffffff") } },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: /* glsl */ `
        varying vec2 vUv; uniform float uTempo; uniform float uForca; uniform float uSemente; uniform vec3 uCor;
        float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
        float n(vec2 p){ vec2 i=floor(p); vec2 f=fract(p); f=f*f*(3.0-2.0*f);
          return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
        void main(){
          float y = vUv.y;
          float onda = sin(y * 7.0 - uTempo * 1.4 + uSemente * 5.0) * 0.18 * y;
          float x = vUv.x - 0.5 - onda;
          float fita = smoothstep(0.22, 0.0, abs(x)) ;
          float ruido = n(vec2(vUv.x * 3.0 + uSemente, y * 4.0 - uTempo * 0.8));
          float a = fita * ruido * smoothstep(0.0, 0.2, y) * smoothstep(1.0, 0.45, y) * 0.55 * uForca;
          gl_FragColor = vec4(uCor, a);
          #include <colorspace_fragment>
        }`,
    }),
    [],
  );
  useFrame(({ clock }) => {
    const { vapor } = estadoCena3(historiaStore.getState().p);
    mats.current.forEach((m, i) => {
      if (!m) return;
      m.uniforms.uTempo.value = clock.elapsedTime + i * 2.1;
      m.uniforms.uForca.value = vapor;
      m.uniforms.uSemente.value = i * 1.37;
    });
  });
  return (
    <group>
      {Array.from({ length: fitas }, (_, i) => (
        <mesh key={i} position={[(i - (fitas - 1) / 2) * 0.22, 0.55, (i % 2) * 0.1 - 0.05]} rotation={[0, i * 0.6, 0]}>
          <planeGeometry args={[0.35, 0.9]} />
          <shaderMaterial ref={(m) => void (mats.current[i] = m)} args={[params]} side={2} />
        </mesh>
      ))}
    </group>
  );
}

function gerarCebolinha(n: number) {
  let s = 41;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: n }, () => ({ x: (r() - 0.5) * 0.7, z: (r() - 0.5) * 0.5, atraso: r() * 0.5, rot: r() * 6 }));
}

function CebolinhaCaindo({ n }: { n: number }) {
  const malha = useRef<InstancedMesh>(null);
  const aux = useMemo(() => new Object3D(), []);
  const dados = useMemo(() => gerarCebolinha(n), [n]);
  useFrame(() => {
    const m = malha.current;
    if (!m) return;
    const { finalizacao } = estadoCena3(historiaStore.getState().p);
    dados.forEach((d, i) => {
      const t = MathUtils.clamp((finalizacao - d.atraso) / 0.5, 0, 1);
      const y = MathUtils.lerp(1.4, 0.16 + (i % 3) * 0.02, 1 - (1 - t) * (1 - t));
      aux.position.set(d.x, y, d.z);
      aux.rotation.set(d.rot + (1 - t) * 4, d.rot, Math.PI / 2);
      aux.scale.set(0.014, 0.03, 0.014);
      aux.scale.multiplyScalar(t > 0 ? 1 : 0.0001);
      aux.updateMatrix();
      m.setMatrixAt(i, aux.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={malha} args={[undefined, undefined, n]} frustumCulled={false}>
      <cylinderGeometry args={[1, 1, 1, 8, 1, true]} />
      <meshStandardMaterial color="#4f8a2e" roughness={0.5} side={2} />
    </instancedMesh>
  );
}

export function Prato({ celular }: { celular: boolean }) {
  const grupo = useRef<Group>(null);
  const layout = layoutDe(celular);
  const salpicado = useMemo(() => texturaSalpicada("#ece2cf", "#6b5a45", 900, 1.6), []);
  const crosta = useMemo(() => texturaCrosta(), []);
  const perfilP = useMemo(() => perfilPrato(), []);
  const perfilC = useMemo(() => perfilCoxinha(), []);
  const coxinhas: { pos: [number, number, number]; rot: [number, number, number] }[] = [
    { pos: [-0.2, 0.035, 0.12], rot: [0, 0.4, 0] },
    { pos: [0.22, 0.035, 0.1], rot: [0, -0.6, 0] },
    // a terceira deitada, como na foto de cardápio
    { pos: [0.02, 0.12, -0.22], rot: [Math.PI / 2 - 0.15, 0, 0.5] },
  ];

  useFrame((_, delta) => {
    const g = grupo.current;
    if (!g) return;
    const { p, inclinacao } = historiaStore.getState();
    const e = estadoCena3(p);
    g.visible = e.revela > 0.001;
    if (!g.visible) return;
    // em T3 o prato encolhe enquanto a câmera sobe (vira "card" da grade)
    const s = MathUtils.lerp(0.6, 1, e.revela) * (celular ? 0.85 : 1) * (1 - 0.35 * e.sumir);
    g.scale.setScalar(MathUtils.damp(g.scale.x, s, 8, delta));
    g.rotation.x = MathUtils.damp(g.rotation.x, inclinacao.y * 0.09, 5, delta);
    g.rotation.z = MathUtils.damp(g.rotation.z, -inclinacao.x * 0.09, 5, delta);
    g.rotation.y += delta * 0.05 * (1 - e.sumir);
  });

  return (
    <group ref={grupo} position={layout.prato as unknown as [number, number, number]} visible={false}>
      <mesh receiveShadow>
        <latheGeometry args={[perfilP, 64]} />
        <meshPhysicalMaterial map={salpicado} roughness={0.35} clearcoat={0.5} clearcoatRoughness={0.3} />
      </mesh>
      {coxinhas.map((c, i) => (
        <mesh key={i} position={c.pos} rotation={c.rot} castShadow>
          <latheGeometry args={[perfilC, 40]} />
          <meshStandardMaterial map={crosta} bumpMap={crosta} bumpScale={2.5} roughness={0.85} />
        </mesh>
      ))}
      <CebolinhaCaindo n={celular ? 14 : 26} />
      <Vapor fitas={celular ? 2 : 4} />
    </group>
  );
}
