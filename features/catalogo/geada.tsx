"use client";

import type { PointerEvent } from "react";

/** O degelo começa no ponto em que o mouse entrou na foto. */
function marcarEntrada(e: PointerEvent<HTMLSpanElement>) {
  const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--degelo-x", `${((e.clientX - left) / width) * 100}%`);
  e.currentTarget.style.setProperty("--degelo-y", `${((e.clientY - top) / height) * 100}%`);
}

/**
 * Camada de geada sobre a foto do produto (estilos em globals.css, `.geada`). Derrete quando o
 * mouse ou o foco do teclado chega ao cartão; no toque, conforme o cartão sobe na tela.
 */
export function Geada() {
  return <span aria-hidden className="geada" onPointerEnter={marcarEntrada} />;
}
