"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import { type CanvasTexture, type Group, MathUtils, type ShaderMaterial, Vector2 } from "three";
import { parametrosGeada } from "./geada";
import { criarTexturaRotulo } from "./rotulo";
import { estadoCena1, estadoCena2, layoutDe } from "../faixas";
import { historiaStore } from "../store";

// Medidas da bandeja (retrato, como na foto real), em unidades da cena.
const L = 1.5; // largura
const P = 2.1; // profundidade (vira "altura" na tela)
const A = 0.3; // altura da bandeja

interface Props {
  celular: boolean;
  alturaTextura: number;
}

export function Bandeja({ celular, alturaTextura }: Props) {
  const grupo = useRef<Group>(null);
  const tampa = useRef<Group>(null);
  const [rotulo, setRotulo] = useState<CanvasTexture | null>(null);
  const geada = useRef<ShaderMaterial>(null);
  const paramsGeada = useMemo(() => parametrosGeada(new Vector2(L, P)), []);

  useEffect(() => {
    let ativo = true;
    criarTexturaRotulo(alturaTextura)
      .then((t) => (ativo ? setRotulo(t) : t.dispose()))
      .catch((erro: unknown) => console.error("[cena-1] rótulo não carregou:", erro));
    return () => {
      ativo = false;
    };
  }, [alturaTextura]);

  // libera a textura anterior quando ela é trocada ou o componente sai
  useEffect(() => () => rotulo?.dispose(), [rotulo]);

  useFrame((estado, delta) => {
    const { p, inclinacao } = historiaStore.getState();
    const e = estadoCena1(p, celular);
    const g = grupo.current;
    if (!g) return;
    const { saidaBandeja } = estadoCena2(p);
    g.visible = saidaBandeja < 0.999;
    if (!g.visible) return;
    const amp = celular ? 0.07 : 0.1; // ±4° / ±6°
    g.rotation.x = MathUtils.damp(g.rotation.x, e.rotX + inclinacao.y * amp, 6, delta);
    g.rotation.y = MathUtils.damp(g.rotation.y, e.rotY + inclinacao.x * amp, 6, delta);
    // desktop: metade direita (texto à esquerda); celular: terço superior (texto embaixo).
    // Na cena 2 a bandeja sai do quadro por baixo.
    const [bx, by, bz] = layoutDe(celular).bandeja;
    g.position.set(bx, by - 3.2 * saidaBandeja * saidaBandeja, bz);
    const base = celular ? 0.5 : 0.66;
    g.scale.setScalar(MathUtils.damp(g.scale.x, e.escala * base, 6, delta));
    if (tampa.current) tampa.current.rotation.x = MathUtils.damp(tampa.current.rotation.x, -e.tampa, 6, delta);

    const material = geada.current;
    if (!material) return;
    const u = material.uniforms;
    u.uDegelo.value = MathUtils.damp(u.uDegelo.value, e.degelo, 5, delta);
    u.uRacha.value = MathUtils.damp(u.uRacha.value, e.racha, 5, delta);
    u.uTempo.value = estado.clock.elapsedTime;
    (u.uLuz.value as Vector2).set(0.5 + inclinacao.x * 0.35, 0.6 - inclinacao.y * 0.3);
  });

  return (
    <group ref={grupo} rotation={[-0.31, 0.21, 0]} scale={0.78}>
      {/* em pé, com a tampa virada para a câmera (como na foto real) */}
      <group rotation={[Math.PI / 2, 0, 0]}>
      {/* corpo da bandeja: plástico translúcido fosco */}
      <RoundedBox args={[L, A, P]} radius={0.08} smoothness={4} castShadow receiveShadow>
        <meshPhysicalMaterial color="#f2f5f6" roughness={0.45} metalness={0} clearcoat={0.6} clearcoatRoughness={0.4} />
      </RoundedBox>
      {/* borda (flange) um pouco maior, como a da bandeja real */}
      <RoundedBox args={[L + 0.12, 0.04, P + 0.12]} radius={0.02} smoothness={2} position={[0, A / 2 - 0.02, 0]}>
        <meshStandardMaterial color="#eef2f3" roughness={0.35} />
      </RoundedBox>
      {/* tampa articulada pela borda de trás: rótulo + geada */}
      <group ref={tampa} position={[0, A / 2 + 0.003, -P / 2]}>
        <group position={[0, 0, P / 2]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]} receiveShadow>
            <planeGeometry args={[L * 0.9, P * 0.92]} />
            {/* key recria o material ao chegar o rótulo (trocar só o map deixaria a cor preta) */}
            <meshStandardMaterial key={rotulo ? "rotulo" : "liso"} map={rotulo} color={rotulo ? "#ffffff" : "#f6f1e6"} roughness={0.75} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
            <planeGeometry args={[L + 0.1, P + 0.1]} />
            <shaderMaterial ref={geada} args={[paramsGeada]} />
          </mesh>
        </group>
      </group>
      </group>
    </group>
  );
}
