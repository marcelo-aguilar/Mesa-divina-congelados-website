import { mix, suave } from "../faixas";

/** Matemática pura do monte de alimentos (sem three): empacotar, espalhar e entrar em cena. */
export interface Peca {
  /** Raio no monte (unidades de mundo antes da escala da tela). */
  raio: number;
  /** Posição no monte. */
  x: number;
  y: number;
  z: number;
  /** Destino espalhado: posição na tela (-1..1 = bordas) e profundidade. */
  telaX: number;
  telaY: number;
  prof: number;
  /** 0–1, varia degelo, atraso e giro de cada peça. */
  fase: number;
}

export function sorteador(semente: number): () => number {
  let s = semente;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/** Empacota esferas num monte compacto (relaxação) e sorteia o destino de cada uma. */
export function montar(raios: readonly number[], semente = 11): Peca[] {
  const r = sorteador(semente);
  const pecas = raios.map((raio): Peca => {
    const a = r() * Math.PI * 2;
    const d = 0.4 + r() * 1.4;
    return { raio, x: Math.cos(a) * d * 1.3, y: Math.sin(a) * d, z: (r() - 0.5) * 1.6, telaX: 0, telaY: 0, prof: 0, fase: r() };
  });
  for (let passo = 0; passo < 260; passo++) {
    for (const p of pecas) {
      p.x *= 0.985;
      p.y *= 0.975;
      p.z *= 0.97;
    }
    for (let i = 0; i < pecas.length; i++)
      for (let j = i + 1; j < pecas.length; j++) {
        const a = pecas[i];
        const b = pecas[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dz = b.z - a.z;
        const d = Math.hypot(dx, dy, dz) || 1e-4;
        const falta = (a.raio + b.raio) * 0.94 - d;
        if (falta <= 0) continue;
        // a peça maior se move menos
        const parte = b.raio / (a.raio + b.raio);
        const k = falta / d;
        a.x -= dx * k * parte;
        a.y -= dy * k * parte;
        a.z -= dz * k * parte;
        b.x += dx * k * (1 - parte);
        b.y += dy * k * (1 - parte);
        b.z += dz * k * (1 - parte);
      }
  }
  // destino: em anel, na ordem do ângulo em que já estavam, para ninguém cruzar o centro.
  // Grandes e miúdos têm anéis separados, senão os miúdos abrem buracos entre os grandes.
  const grandes = pecas.filter((p) => p.raio >= 0.15);
  const miudos = pecas.filter((p) => p.raio < 0.15);
  for (const grupo of [grandes, miudos]) {
    const ordem = [...grupo].sort((a, b) => Math.atan2(a.y, a.x) - Math.atan2(b.y, b.x));
    ordem.forEach((p, i) => {
      const a = -Math.PI + ((i + 0.5) / ordem.length) * Math.PI * 2;
      const raioTela = 0.74 + r() * 0.34;
      // superelipse: ocupa os cantos da tela em vez de formar um círculo
      const forma = Math.pow(Math.pow(Math.abs(Math.cos(a)), 3) + Math.pow(Math.abs(Math.sin(a)), 3), -1 / 3);
      p.telaX = Math.cos(a) * forma * raioTela;
      p.telaY = Math.sin(a) * forma * raioTela;
      p.prof = mix(-3, 1, r());
    });
  }
  return pecas;
}

/** Raio do monte já empacotado (para caber na tela). */
export const raioDoMonte = (pecas: readonly Peca[]) =>
  pecas.reduce(
    (m, p) => ({ x: Math.max(m.x, Math.abs(p.x) + p.raio), y: Math.max(m.y, Math.abs(p.y) + p.raio) }),
    { x: 0, y: 0 },
  );

/** Avanço individual: cada peça sai em um momento um pouco diferente. */
export function avancoPeca(espalhar: number, fase: number): number {
  const atraso = fase * 0.3;
  return suave((espalhar - atraso) / 0.7);
}

/** Entrada ao abrir a página: 0 = fora da tela, 1 = encaixada no monte (com leve quique). */
export function entradaPeca(segundos: number, fase: number): number {
  const t = Math.min(Math.max((segundos - fase * 0.7) / 1.1, 0), 1);
  const c = 1.1;
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
}

export const DURACAO_ENTRADA = 1.9;
