"use client";

import dynamic from "next/dynamic";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { useStore } from "zustand";
import { historiaStore } from "@/components/three/store";
import { cn } from "@/lib/utils";
import { pedirPermissaoMovimento, useAmbiente } from "./ambiente";
import { PainelDiagnostico } from "./painel-diagnostico";
import { ScrollTrigger, iniciarRolagemSuave } from "./rolagem-suave";

const CenaHistoria = dynamic(() => import("@/components/three/cena-historia"), { ssr: false });

interface Props {
  /** Imagem estática da cena 1 (LCP e fallback), renderizada no servidor. */
  poster: ReactNode;
  /** Texto da cena em HTML (sempre presente, com ou sem 3D). */
  overlay: ReactNode;
  /** Altura da seção presa (svh) no desktop e no celular. */
  alturaVh: { desktop: number; celular: number };
  /** Até onde do progress global esta seção vai (teste da cena 1: 0,26). */
  progressoMaximo: number;
}

const limitar = (v: number) => Math.max(-1, Math.min(1, v));

function aoOrientar(e: DeviceOrientationEvent) {
  historiaStore.setState({
    inclinacao: { x: limitar((e.gamma ?? 0) / 25), y: limitar(((e.beta ?? 45) - 45) / 25) },
  });
}

export function Historia({ poster, overlay, alturaVh, progressoMaximo }: Props) {
  const secao = useRef<HTMLElement>(null);
  const dica = useRef<HTMLParagraphElement>(null);
  const ambiente = useAmbiente();
  const nivel = useStore(historiaStore, (s) => s.nivel);
  const [montar, setMontar] = useState(false);
  const [pronto, setPronto] = useState(false);
  const [ativo, setAtivo] = useState(true);
  const [movimentoLiberado, setMovimentoLiberado] = useState(false);

  const estatico = ambiente?.nivel === "estatico";
  const celular = ambiente?.celular ?? false;

  // 1) nível inicial no store + rolagem suave + gatilho do scroll
  useEffect(() => {
    if (!ambiente) return;
    historiaStore.setState({ nivel: ambiente.nivel, p: 0 });
    if (ambiente.nivel === "estatico") return;
    const pararRolagem = iniciarRolagemSuave();
    const gatilho = ScrollTrigger.create({
      trigger: secao.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        historiaStore.setState({ p: self.progress * progressoMaximo });
        if (dica.current) dica.current.style.opacity = String(Math.max(0, 1 - self.progress / 0.08));
      },
    });
    return () => {
      gatilho.kill();
      pararRolagem();
    };
  }, [ambiente, progressoMaximo]);

  // 2) monta o canvas só depois do LCP (navegador ocioso)
  useEffect(() => {
    if (!ambiente || ambiente.nivel === "estatico") return;
    const montarDepois = () => setMontar(true);
    if (window.requestIdleCallback) {
      const id = window.requestIdleCallback(montarDepois, { timeout: 1500 });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(montarDepois, 600);
    return () => window.clearTimeout(id);
  }, [ambiente]);

  // 3) pausa a cena fora da tela
  useEffect(() => {
    const alvo = secao.current;
    if (!alvo) return;
    const obs = new IntersectionObserver(([e]) => setAtivo(e.isIntersecting), { rootMargin: "100px" });
    obs.observe(alvo);
    return () => obs.disconnect();
  }, []);

  // 4) inclinação: mouse no desktop, giroscópio no celular (iOS: após o toque)
  useEffect(() => {
    if (!ambiente || ambiente.nivel === "estatico") return;
    if (!ambiente.celular) {
      const mover = (e: PointerEvent) =>
        historiaStore.setState({
          inclinacao: { x: (e.clientX / window.innerWidth) * 2 - 1, y: (e.clientY / window.innerHeight) * 2 - 1 },
        });
      window.addEventListener("pointermove", mover, { passive: true });
      return () => window.removeEventListener("pointermove", mover);
    }
    if (ambiente.precisaPermissaoMovimento && !movimentoLiberado) return; // iOS: espera o toque
    window.addEventListener("deviceorientation", aoOrientar);
    return () => window.removeEventListener("deviceorientation", aoOrientar);
  }, [ambiente, movimentoLiberado]);

  const ativarMovimento = async () => setMovimentoLiberado(await pedirPermissaoMovimento());

  const altura = celular ? alturaVh.celular : alturaVh.desktop;
  const mostrarCanvas = montar && nivel !== null && nivel !== "estatico";

  return (
    <section
      ref={secao}
      aria-label="Do congelado à mesa"
      className="relative"
      style={{ height: estatico ? "auto" : `${altura}svh` }}
    >
      <div className={cn("relative overflow-hidden", estatico ? "min-h-svh" : "sticky top-0 h-svh")}>
        {/* fundo: creme com vinheta oliva */}
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,#f4efe4_45%,#d9d6c3_100%)]" />
        <div className={cn("absolute inset-0 transition-opacity duration-700", pronto ? "opacity-0" : "opacity-100")}>
          {poster}
        </div>
        {mostrarCanvas && (
          <div aria-hidden className={cn("absolute inset-0 transition-opacity duration-700", pronto ? "opacity-100" : "opacity-0")}>
            <CenaHistoria
              nivel={nivel}
              celular={celular}
              ativo={ativo}
              aoFicarPronto={() => setPronto(true)}
              aoPerderContexto={() => {
                setPronto(false);
                setMontar(false);
              }}
            />
          </div>
        )}
        <div
          data-overlay
          className="relative z-10 mx-auto flex h-full min-h-svh max-w-7xl flex-col justify-end px-5 pb-14 md:justify-center md:px-8 md:pb-0 lg:px-12"
        >
          {overlay}
        </div>
        {ambiente && !estatico && (
          <p
            ref={dica}
            data-dica
            className="pointer-events-none absolute bottom-3 left-1/2 z-10 -translate-x-1/2 text-xs tracking-[0.2em] whitespace-nowrap text-cinza-oliva uppercase motion-safe:animate-pulse"
          >
            role para descongelar ↓
          </p>
        )}
        {ambiente?.celular && ambiente.precisaPermissaoMovimento && !movimentoLiberado && !estatico && (
          <button
            type="button"
            onClick={ativarMovimento}
            className="absolute top-20 left-4 z-20 min-h-11 rounded-full bg-papel/90 px-4 text-sm font-medium text-oliva shadow"
          >
            Ativar movimento
          </button>
        )}
      </div>
      {ambiente?.debug && <PainelDiagnostico motivoNivel={ambiente.motivo} />}
    </section>
  );
}
