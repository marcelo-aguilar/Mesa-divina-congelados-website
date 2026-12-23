"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { Color, type ShaderMaterial, type ShaderMaterialParameters } from "three";
import { historiaStore } from "../store";
import { progressoNaFaixa } from "../faixas";

/** Névoa fria rasteira: um plano com ruído animado no shader (sem textura). */
export function Nevoa() {
  const material = useRef<ShaderMaterial>(null);
  const parametros = useMemo<ShaderMaterialParameters>(
    () => ({
        transparent: true,
        depthWrite: false,
        uniforms: { uTempo: { value: 0 }, uForca: { value: 1 }, uCor: { value: new Color("#eef4f7") } },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
        `,
        fragmentShader: /* glsl */ `
          varying vec2 vUv;
          uniform float uTempo; uniform float uForca; uniform vec3 uCor;
          float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
          float n(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
            return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
          float fbm(vec2 p) { float v = 0.0; float a = 0.5; for (int i = 0; i < 4; i++) { v += a * n(p); p *= 2.0; a *= 0.5; } return v; }
          void main() {
            vec2 p = vUv * vec2(3.0, 1.5) + vec2(uTempo * 0.03, uTempo * 0.01);
            float d = fbm(p + fbm(p * 1.7 - uTempo * 0.02));
            float borda = smoothstep(0.0, 0.25, vUv.x) * smoothstep(1.0, 0.75, vUv.x) * smoothstep(0.0, 0.4, vUv.y) * smoothstep(1.0, 0.6, vUv.y);
            gl_FragColor = vec4(uCor, d * borda * 0.55 * uForca);
            #include <colorspace_fragment>
          }
        `,
    }),
    [],
  );

  useFrame(({ clock }) => {
    const m = material.current;
    if (!m) return;
    m.uniforms.uTempo.value = clock.elapsedTime;
    // a névoa dissipa na transição T1
    m.uniforms.uForca.value = 1 - progressoNaFaixa(historiaStore.getState().p, "t1");
  });

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.45, 0.2]}>
      <planeGeometry args={[7, 3.5]} />
      <shaderMaterial ref={material} args={[parametros]} />
    </mesh>
  );
}
