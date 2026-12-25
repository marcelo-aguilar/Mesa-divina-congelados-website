"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/** Centro da impressão digital, nas coordenadas do logo vetorizado. */
const CX = 638;
const CY = 484;

/** Arcos que acompanham as cristas da digital, do núcleo para fora. Servem de "caneta" na máscara. */
const ARCOS = Array.from({ length: 9 }, (_, k) => {
  const r = 14 + k * 37;
  return `M${CX - r - 150} ${CY + 170}Q${CX - r - 20} ${CY + 90} ${CX - r} ${CY}A${r} ${r} 0 0 1 ${CX + r} ${CY}Q${CX + r} ${CY + 160} ${Math.round(CX + r * 1.3 - 120)} 780`;
});

const limitar = (x: number) => Math.min(Math.max(x, 0), 1);

/**
 * Símbolo da marca que se desenha com o scroll: a digital é traçada crista a crista e o ramo
 * cresce da base. Os desenhos são o logo oficial; só a máscara anima. Sem JavaScript ou com
 * movimento reduzido, aparece inteiro.
 */
export function SimboloTracado({ className }: { className?: string }) {
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const raiz = svg.current;
    if (!raiz || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const arcos = [...raiz.querySelectorAll<SVGPathElement>("[data-arco]")];
    const circulo = raiz.querySelector("[data-broto]");
    const digital = raiz.querySelector("[data-digital]");
    const ramo = raiz.querySelector("[data-ramo]");
    let quadro = 0;
    const desenhar = () => {
      quadro = 0;
      const { top, height } = raiz.getBoundingClientRect();
      const tela = window.innerHeight;
      // começa quando o símbolo aponta na tela e termina com ele inteiro e centralizado
      const d = limitar((tela * 0.92 - top) / (tela * 0.42 + height * 0.5));
      raiz.dataset.tracado = d.toFixed(2);
      const tinta = d / 0.7;
      arcos.forEach((a, i) => a.setAttribute("stroke-dashoffset", String(1 - limitar(tinta * 1.9 - (i / arcos.length) * 0.9))));
      circulo?.setAttribute("r", String(limitar((d - 0.4) / 0.6) * 640));
      // completo: solta a máscara, para nenhuma ponta ficar cortada
      if (tinta >= 1) digital?.removeAttribute("mask");
      else digital?.setAttribute("mask", "url(#mascara-digital)");
      if (d >= 1) ramo?.removeAttribute("mask");
      else ramo?.setAttribute("mask", "url(#mascara-ramo)");
    };
    const agendar = () => (quadro ||= requestAnimationFrame(desenhar));
    desenhar();
    window.addEventListener("scroll", agendar, { passive: true });
    window.addEventListener("resize", agendar);
    return () => {
      cancelAnimationFrame(quadro);
      window.removeEventListener("scroll", agendar);
      window.removeEventListener("resize", agendar);
    };
  }, []);

  const quadro = { x: 408, y: 172, width: 731, height: 582 };
  return (
    <svg ref={svg} viewBox="408 172 731 582" aria-hidden className={cn("h-auto w-full", className)}>
      <defs>
        <mask id="mascara-digital" maskUnits="userSpaceOnUse" {...quadro}>
          <g fill="none" stroke="#fff" strokeWidth={42} strokeLinecap="butt">
            {ARCOS.map((d) => (
              <path key={d} data-arco d={d} pathLength={1} strokeDasharray="1 1" />
            ))}
          </g>
        </mask>
        <mask id="mascara-ramo" maskUnits="userSpaceOnUse" {...quadro}>
          <circle data-broto cx={762} cy={730} r={640} fill="#fff" />
        </mask>
      </defs>
      <image data-digital href="/brand/simbolo-digital-claro.svg" {...quadro} />
      <image data-ramo href="/brand/simbolo-ramo-claro.svg" {...quadro} />
    </svg>
  );
}
