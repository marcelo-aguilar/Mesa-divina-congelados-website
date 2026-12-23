"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

/**
 * Lenis + ScrollTrigger no MESMO loop (gsap.ticker). No toque, o scroll é nativo
 * (syncTouch: false): o Lenis só suaviza roda do mouse e trackpad.
 * Devolve a função de limpeza.
 */
export function iniciarRolagemSuave(): () => void {
  const lenis = new Lenis({ lerp: 0.1, syncTouch: false });
  const tick = (tempo: number) => lenis.raf(tempo * 1000);
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return () => {
    gsap.ticker.remove(tick);
    lenis.destroy();
  };
}

export { gsap, ScrollTrigger };
