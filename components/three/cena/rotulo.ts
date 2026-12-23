import { CanvasTexture, SRGBColorSpace } from "three";

/**
 * Rótulo da Coxinha Lowcarb de Frango redesenhado em canvas a partir do rótulo real
 * (referencias/instagram-mesadivinasjc/post-11-DgH_rM8leqf-1.jpg). O logo é o vetor
 * oficial, sem alteração. Proporção 2:3 (retrato), como na bandeja.
 */
const CORES = {
  fundo: "#f6f1e6",
  tinta: "#2a2a24",
  oliva: "#3d4925",
  olivaFaixa: "#2f3b1d",
  cobre: "#a86b36",
  salvia: "#e3ead9",
};

function familia(variavel: string, reserva: string): string {
  const valor = getComputedStyle(document.documentElement).getPropertyValue(variavel).trim();
  return valor ? `${valor}, ${reserva}` : reserva;
}

function carregarImagem(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Falha ao carregar ${src}`));
    img.src = src;
  });
}

function faixaComTexto(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = CORES.olivaFaixa;
  ctx.beginPath();
  ctx.moveTo(x, y + h * 0.15);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w - h * 0.25, y + h * 0.5);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h * 0.88);
  ctx.closePath();
  ctx.fill();
}

function selo(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, texto: string, sans: string) {
  ctx.strokeStyle = CORES.tinta;
  ctx.lineWidth = r * 0.09;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - r * 0.62, y + r * 0.62);
  ctx.lineTo(x + r * 0.62, y - r * 0.62);
  ctx.stroke();
  ctx.fillStyle = CORES.salvia;
  ctx.fillRect(x + r * 1.4, y - r * 0.55, r * 4.6, r * 1.1);
  ctx.fillStyle = CORES.tinta;
  ctx.font = `600 ${r * 0.62}px ${sans}`;
  ctx.textBaseline = "middle";
  ctx.fillText(texto, x + r * 1.65, y + r * 0.02);
}

export async function criarTexturaRotulo(altura: number): Promise<CanvasTexture> {
  await document.fonts.ready;
  const sans = familia("--font-jost", "system-ui, sans-serif");
  const script = familia("--font-great-vibes", "cursive");
  const W = Math.round((altura * 2) / 3);
  const H = altura;
  const u = W / 100; // unidade relativa
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D indisponível para o rótulo");

  ctx.fillStyle = CORES.fundo;
  ctx.fillRect(0, 0, W, H);

  const logo = await carregarImagem("/brand/mesa-divina-logo.svg");
  const logoW = 30 * u;
  ctx.drawImage(logo, 7 * u, 6 * u, logoW, (logoW * logo.naturalHeight) / logo.naturalWidth);

  ctx.fillStyle = CORES.oliva;
  ctx.font = `600 ${3.4 * u}px ${sans}`;
  ctx.textBaseline = "alphabetic";
  ctx.fillText("SALGADOS SAUDÁVEIS", 7 * u, 52 * u);

  ctx.fillStyle = CORES.tinta;
  ctx.font = `800 ${15 * u}px ${sans}`;
  ctx.fillText("COXINHA", 6 * u, 67 * u);
  ctx.font = `500 ${11.5 * u}px ${sans}`;
  ctx.fillText("LOWCARB", 6.5 * u, 80 * u);

  faixaComTexto(ctx, 5 * u, 84 * u, 62 * u, 15 * u);
  ctx.fillStyle = CORES.fundo;
  ctx.font = `400 ${11 * u}px ${script}`;
  ctx.fillText("de Frango", 14 * u, 96 * u);

  // Selo "2,5 g de carbo por porção" (do rótulo real)
  const cx = 78 * u;
  const cy = 28 * u;
  const r = 15 * u;
  ctx.fillStyle = CORES.olivaFaixa;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = CORES.fundo;
  ctx.textAlign = "center";
  ctx.font = `600 ${2.8 * u}px ${sans}`;
  ctx.fillText("APENAS", cx, cy - 7 * u);
  ctx.font = `800 ${9 * u}px ${sans}`;
  ctx.fillText("2,5g", cx, cy + 2.5 * u);
  ctx.font = `600 ${2.5 * u}px ${sans}`;
  ctx.fillText("DE CARBO", cx, cy + 7 * u);
  ctx.fillText("POR PORÇÃO", cx, cy + 10 * u);
  ctx.textAlign = "left";

  selo(ctx, 11 * u, 112 * u, 4.2 * u, "SEM GLÚTEN", sans);
  selo(ctx, 11 * u, 123 * u, 4.2 * u, "SEM LACTOSE", sans);
  selo(ctx, 11 * u, 134 * u, 4.2 * u, "ALTO EM PROTEÍNA", sans);

  // Coxinhas estilizadas (forma de gota), na área da ilustração do rótulo
  const gota = (x: number, y: number, s: number) => {
    const g = ctx.createRadialGradient(x - s * 0.2, y - s * 0.1, s * 0.1, x, y, s);
    g.addColorStop(0, "#e0a35a");
    g.addColorStop(1, "#a8652a");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x, y - s * 1.25);
    ctx.bezierCurveTo(x + s * 0.55, y - s * 0.7, x + s, y + s * 0.1, x + s * 0.85, y + s * 0.55);
    ctx.bezierCurveTo(x + s * 0.6, y + s, x - s * 0.6, y + s, x - s * 0.85, y + s * 0.55);
    ctx.bezierCurveTo(x - s, y + s * 0.1, x - s * 0.55, y - s * 0.7, x, y - s * 1.25);
    ctx.fill();
  };
  ctx.fillStyle = "#e9e2d2";
  ctx.beginPath();
  ctx.ellipse(74 * u, 118 * u, 22 * u, 9 * u, 0, 0, Math.PI * 2);
  ctx.fill();
  gota(66 * u, 108 * u, 9 * u);
  gota(82 * u, 110 * u, 9.5 * u);

  ctx.fillStyle = CORES.oliva;
  ctx.font = `500 ${2.6 * u}px ${sans}`;
  ctx.fillText("MANTENHA CONGELADO A −18 °C", 7 * u, 146 * u);

  const textura = new CanvasTexture(canvas);
  textura.colorSpace = SRGBColorSpace;
  textura.anisotropy = 4;
  return textura;
}
