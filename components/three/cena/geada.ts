import { Color, type ShaderMaterialParameters, Vector2 } from "three";

/**
 * Geada procedural sobre a tampa: fbm para a camada de gelo, brilho pontual que segue
 * a luz (mostra que é material, não foto) e rachaduras por bordas de Voronoi.
 * uDegelo: a geada recua do centro do rótulo. uRacha: fissuras aparecem e se espalham.
 */
const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragment = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uDegelo;
  uniform float uRacha;
  uniform float uTempo;
  uniform vec2 uLuz;
  uniform vec2 uAspecto;
  uniform vec3 uCor;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  vec2 hash2(vec2 p) { return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
  float ruido(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0; float a = 0.5;
    for (int i = 0; i < 5; i++) { v += a * ruido(p); p *= 2.03; a *= 0.5; }
    return v;
  }
  // distância até a borda da célula de Voronoi (rachaduras)
  float bordaVoronoi(vec2 p) {
    vec2 n = floor(p); vec2 f = fract(p);
    vec2 mg; vec2 mr; float md = 8.0;
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j));
      vec2 o = hash2(n + g);
      vec2 r = g + o - f;
      float d = dot(r, r);
      if (d < md) { md = d; mr = r; mg = g; }
    }
    md = 8.0;
    for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) {
      vec2 g = mg + vec2(float(i), float(j));
      vec2 o = hash2(n + g);
      vec2 r = g + o - f;
      if (dot(mr - r, mr - r) > 0.00001) md = min(md, dot(0.5 * (mr + r), normalize(r - mr)));
    }
    return md;
  }

  void main() {
    vec2 p = vUv * uAspecto;
    float gelo = fbm(p * 6.0) * 0.65 + fbm(p * 22.0 + 3.1) * 0.35;

    // degelo: recua do centro do rótulo para as bordas
    float distCentro = length((vUv - vec2(0.5, 0.55)) * vec2(1.0, 0.8));
    float frente = uDegelo * 0.95 + (fbm(p * 3.0 + 7.0) - 0.5) * 0.25;
    float cobertura = smoothstep(frente - 0.08, frente + 0.12, distCentro + 0.05);
    float alfaGelo = cobertura * smoothstep(0.25, 0.75, gelo) * 0.92;

    // brilho de cristais que segue a luz
    float faisca = step(0.985, ruido(p * 140.0 + floor(uTempo * 0.5)));
    float luz = 1.0 - smoothstep(0.0, 0.6, length(vUv - uLuz));
    float brilho = faisca * luz * cobertura;

    // condensação: gotas onde a geada derreteu
    float gotas = smoothstep(0.78, 0.9, fbm(p * 30.0)) * (1.0 - cobertura) * uDegelo * 0.25;

    // rachaduras: aparecem a partir do centro conforme uRacha
    float borda = bordaVoronoi(p * 4.0 + vec2(1.7, 0.3));
    float alcance = smoothstep(uRacha * 1.1, uRacha * 1.1 - 0.15, distCentro);
    float racha = (1.0 - smoothstep(0.0, 0.025, borda)) * alcance * step(0.001, uRacha);

    vec3 cor = uCor;
    float alfa = alfaGelo + brilho + gotas + racha * 0.85;
    cor = mix(cor, vec3(1.0), brilho);
    cor = mix(cor, vec3(0.78, 0.86, 0.9), racha);
    gl_FragColor = vec4(cor, clamp(alfa, 0.0, 1.0));
    #include <colorspace_fragment>
  }
`;

export function parametrosGeada(aspecto: Vector2): ShaderMaterialParameters {
  return {
    vertexShader: vertex,
    fragmentShader: fragment,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uDegelo: { value: 0 },
      uRacha: { value: 0 },
      uTempo: { value: 0 },
      uLuz: { value: new Vector2(0.3, 0.75) },
      uAspecto: { value: aspecto },
      uCor: { value: new Color("#f3f8fb") },
    },
  };
}
