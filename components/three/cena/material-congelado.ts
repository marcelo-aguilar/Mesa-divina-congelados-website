import { type IUniform, MeshStandardMaterial, type MeshStandardMaterialParameters } from "three";

export interface UniformesGelo {
  [nome: string]: IUniform<number>;
  uDegelo: IUniform<number>;
  uFundo: IUniform<number>;
  /** 1 = monte junto (escurece o miolo, como oclusão); 0 = espalhado. */
  uJunto: IUniform<number>;
  uRaioMonte: IUniform<number>;
}

export const criarUniformes = (): UniformesGelo => ({
  uDegelo: { value: 0 },
  uFundo: { value: 0 },
  uJunto: { value: 1 },
  uRaioMonte: { value: 1.3 },
});

const RUIDO = /* glsl */ `
  float gHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float gRuido(vec3 x) {
    vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(gHash(i), gHash(i + vec3(1,0,0)), f.x), mix(gHash(i + vec3(0,1,0)), gHash(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(gHash(i + vec3(0,0,1)), gHash(i + vec3(1,0,1)), f.x), mix(gHash(i + vec3(0,1,1)), gHash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  float gFbm(vec3 p) { return gRuido(p) * 0.55 + gRuido(p * 2.1) * 0.3 + gRuido(p * 4.3) * 0.15; }
`;

/**
 * Material PBR com geada por cima: camada de cristais (cor, relevo e rugosidade) que recua
 * em manchas com uDegelo, deixa a casca molhada e, com uFundo, dissolve o objeto no fundo da
 * página. A dissolução grava alfa pré-multiplicado num material opaco: o que está atrás
 * continua escondido pelo depth test, sem "raio X" entre os alimentos.
 */
export function materialCongelado(parametros: MeshStandardMaterialParameters, uniformes: UniformesGelo): MeshStandardMaterial {
  const material = new MeshStandardMaterial({ roughness: 0.42, metalness: 0, ...parametros });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniformes);
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        /* glsl */ `#include <common>
        attribute float aFase;
        uniform float uDegelo;
        varying vec3 vObj; varying vec3 vMundo; varying float vCima; varying float vFase;
        ${RUIDO}`,
      )
      .replace(
        "#include <begin_vertex>",
        /* glsl */ `#include <begin_vertex>
        vObj = position; vFase = aFase;
        // crosta de gelo: engorda a silhueta de forma irregular e murcha no degelo
        transformed += normalize(normal) * (0.015 + 0.06 * gRuido(position * 5.0 + aFase * 9.0)) * (1.0 - smoothstep(0.1, 0.8, uDegelo));
        vCima = normalize(mat3(instanceMatrix) * normal).y;
        vMundo = (modelMatrix * instanceMatrix * vec4(position, 1.0)).xyz;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        /* glsl */ `#include <common>
        uniform float uDegelo; uniform float uFundo; uniform float uJunto; uniform float uRaioMonte;
        varying vec3 vObj; varying vec3 vMundo; varying float vCima; varying float vFase;
        ${RUIDO}`,
      )
      .replace(
        "#include <normal_fragment_maps>",
        /* glsl */ `#include <normal_fragment_maps>
        {
          vec3 q = vObj + vFase * 13.0;
          float manchas = gFbm(q * 2.4);
          float cristal = gFbm(q * 15.0);
          float grao = gRuido(q * 70.0);
          // a frente do degelo varre as manchas; o topo segura a geada por mais tempo
          float resiste = manchas + vCima * 0.12 + (vFase - 0.5) * 0.2;
          float frente = mix(-0.3, 1.35, uDegelo);
          float cobre = smoothstep(frente - 0.14, frente + 0.14, resiste);
          float borda = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 2.0);
          float espessura = 0.06 + 0.42 * smoothstep(0.36, 0.64, manchas + vCima * 0.12) + 0.3 * smoothstep(0.42, 0.66, cristal) + 0.45 * borda;
          float gelo = clamp(cobre * espessura, 0.0, 0.94);
          // cor viva sob o gelo e leve variação natural da casca
          float luma = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
          diffuseColor.rgb = max(mix(vec3(luma), diffuseColor.rgb, 1.0 + 0.45 * cobre), 0.0) * (1.0 + 0.5 * cobre) * (0.8 + 0.4 * manchas);
          vec3 corGelo = mix(vec3(0.62, 0.77, 0.86), vec3(0.95, 0.98, 1.0), 0.35 + 0.65 * grao);
          diffuseColor.rgb = mix(diffuseColor.rgb, corGelo, gelo);
          vec3 relevo = vec3(gRuido(q * 34.0), gRuido(q * 34.0 + 31.0), gRuido(q * 34.0 + 67.0)) - 0.5;
          normal = normalize(normal + relevo * 0.75 * gelo);
          // molhado enquanto derrete, com gotas; depois seca
          float molhado = (1.0 - cobre) * smoothstep(0.1, 0.4, uDegelo) * (1.0 - 0.6 * smoothstep(0.85, 1.0, uDegelo));
          float gota = smoothstep(0.7, 0.8, gRuido(q * 17.0)) * molhado;
          normal = normalize(normal + relevo * gota * 0.7);
          roughnessFactor = mix(mix(roughnessFactor, 0.16, molhado * 0.75), 0.62 - 0.35 * step(0.86, grao), gelo);
          // miolo do monte mais escuro (oclusão barata)
          float miolo = smoothstep(0.25, 1.0, length(vMundo) / uRaioMonte);
          diffuseColor.rgb *= mix(1.0, mix(0.3, 1.0, miolo), uJunto);
        }`,
      )
      .replace(
        "#include <dithering_fragment>",
        /* glsl */ `#include <dithering_fragment>
        float presenca = 1.0 - uFundo * (0.72 + 0.12 * smoothstep(6.0, 11.0, vViewPosition.z));
        gl_FragColor = vec4(gl_FragColor.rgb * presenca, presenca);`,
      );
  };
  return material;
}
