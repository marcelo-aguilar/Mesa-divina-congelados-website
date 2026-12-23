"use client";

import dynamic from "next/dynamic";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { useStore } from "zustand";
import { JANELAS_TEXTO, estadoCena3, opacidadeTexto } from "@/components/three/faixas";
import { historiaStore } from "@/components/three/store";
import { cn } from "@/lib/utils";
import { pedirPermissaoMovimento, useAmbiente } from "./ambiente";
import { PainelDiagnostico } from "./painel-diagnostico";
import { ScrollTrigger, iniciarRolagemSuave } from "./rolagem-suave";

const CenaHistoria = dynamic(() => import("@/components/three/cena-historia"), { ssr: false });

export interface CenaHtml {
  /** Texto da cena (HTML real; com ou sem 3D). */
  texto: ReactNode;
  /** Imagem estática da cena (fallback). A da cena 1 é o LCP. */
  poster?: ReactNode;
  /** Lado do texto no desktop (no celular fica sempre embaixo). */
  lado: "esquerda" | "direita" | "centro";
}

interface Props {
  cenas: CenaHtml[];
  /** Altura da seção presa (svh) no desktop e no celular. */
  alturaVh: { desktop: number; celular: number };
  /** Até onde do progress global esta seção vai (história inteira: 1; teste da cena 1: 0,26). */
  progressoMaximo: number;
}

const limitar = (v: number) => Math.max(-1, Math.min(1, v));

function aoOrientar(e: DeviceOrientationEvent) {
  historiaStore.setState({
    inclinacao: { x: limitar((e.gamma ?? 0) / 25), y: limitar(((e.beta ?? 45) - 45) / 25) },
  });
}

const LADO = {
  esquerda: "md:items-start md:text-left",
  direita: "md:items-end md:text-left",
  centro: "md:items-center md:text-center",
} as const;

export function Historia({ cenas, alturaVh, progressoMaximo }: Props) {
  const secao = useRef<HTMLElement>(null);
  const dica = useRef<HTMLParagraphElement>(null);
  const paineis = useRef<(HTMLDivElement | null)[]>([]);
  const camada3d = useRef<HTMLDivElement>(null);
  const ambiente = useAmbiente();
  const nivel = useStore(historiaStore, (s) => s.nivel);
  const [montar, setMontar] = useState(false);
  const [pronto, setPronto] = useState(false);
  const [naTela, setNaTela] = useState(true);
  const [concluida, setConcluida] = useState(false);
  const [movimentoLiberado, setMovimentoLiberado] = useState(false);

  const estatico = ambiente?.nivel === "estatico";
  const celular = ambiente?.celular ?? false;

  // 1) nível inicial + rolagem suave + gatilho do scroll
  useEffect(() => {
    if (!ambiente) return;
    historiaStore.setState({ nivel: ambiente.nivel, p: 0 });
    if (ambiente.nivel === "estatico") return;
    const pararRolagem = iniciarRolagemSuave();
    const gatilho = ScrollTrigger.create({
      trigger: secao.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => historiaStore.setState({ p: self.progress * progressoMaximo }),
    });
    return () => {
      gatilho.kill();
      pararRolagem();
    };
  }, [ambiente, progressoMaximo]);

  // 2) overlay HTML e camada 3D seguem o progress direto no DOM (sem re-render)
  useEffect(() => {
    if (!ambiente || ambiente.nivel === "estatico") return;
    const aplicar = (p: number) => {
      paineis.current.forEach((el, i) => {
        if (!el) return;
        const o = opacidadeTexto(p, JANELAS_TEXTO[i] ?? JANELAS_TEXTO[0]);
        el.style.opacity = String(o);
        el.style.transform = `translateY(${(1 - o) * 24}px)`;
        el.style.visibility = o < 0.01 ? "hidden" : "visible";
        el.inert = o < 0.5;
      });
      if (dica.current) dica.current.style.opacity = String(Math.max(0, 1 - p / 0.03));
      const { sumir } = estadoCena3(p);
      if (camada3d.current) camada3d.current.style.opacity = String(1 - sumir);
      setConcluida(sumir >= 0.999);
    };
    aplicar(historiaStore.getState().p);
    return historiaStore.subscribe((s, antes) => {
      if (s.p !== antes.p) aplicar(s.p);
    });
  }, [ambiente]);

  // 3) monta o canvas só depois do LCP (navegador ocioso)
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

  // 4) pausa a cena fora da tela
  useEffect(() => {
    const alvo = secao.current;
    if (!alvo) return;
    const obs = new IntersectionObserver(([e]) => setNaTela(e.isIntersecting), { rootMargin: "100px" });
    obs.observe(alvo);
    return () => obs.disconnect();
  }, []);

  // 5) inclinação: mouse no desktop, giroscópio no celular (iOS: após o toque)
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

  // Versão estática (sem WebGL, movimento reduzido, aparelho fraco): cenas empilhadas, sem pin.
  if (estatico) {
    return (
      <section aria-label="Do congelado à mesa">
        {cenas.map((cena, i) => (
          <div key={i} className={cn("relative overflow-hidden", cena.poster ? "min-h-svh" : "py-16")}>
            {cena.poster && <div className="absolute inset-0">{cena.poster}</div>}
            <div
              className={cn(
                "relative mx-auto flex max-w-7xl flex-col px-5 md:px-8 lg:px-12",
                cena.poster ? "min-h-svh justify-end pb-14 md:justify-center md:pb-0" : "",
                LADO[cena.lado],
              )}
            >
              {cena.texto}
            </div>
          </div>
        ))}
      </section>
    );
  }

  const altura = celular ? alturaVh.celular : alturaVh.desktop;
  const mostrarCanvas = montar && nivel !== null && nivel !== "estatico";
  const posterInicial = cenas[0]?.poster;

  return (
    <section ref={secao} aria-label="Do congelado à mesa" className="relative" style={{ height: `${altura}svh` }}>
      <div className="sticky top-0 h-svh overflow-hidden">
        {/* fundo: creme com vinheta oliva */}
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,#f4efe4_45%,#d9d6c3_100%)]" />
        <div ref={camada3d} className="absolute inset-0">
          {posterInicial && (
            <div className={cn("absolute inset-0 transition-opacity duration-700", pronto ? "opacity-0" : "opacity-100")}>
              {posterInicial}
            </div>
          )}
          {mostrarCanvas && (
            <div aria-hidden className={cn("absolute inset-0 transition-opacity duration-700", pronto ? "opacity-100" : "opacity-0")}>
              <CenaHistoria
                nivel={nivel}
                celular={celular}
                ativo={naTela && !concluida}
                aoFicarPronto={() => setPronto(true)}
                aoPerderContexto={() => {
                  setPronto(false);
                  setMontar(false);
                }}
              />
            </div>
          )}
        </div>
        {cenas.map((cena, i) => (
          <div
            key={i}
            ref={(el) => void (paineis.current[i] = el)}
            data-overlay
            style={i > 0 ? { opacity: 0, visibility: "hidden" } : undefined}
            className={cn(
              "absolute inset-0 z-10 mx-auto flex max-w-7xl flex-col justify-end px-5 pb-14 will-change-transform md:justify-center md:px-8 md:pb-0 lg:px-12",
              LADO[cena.lado],
            )}
          >
            {cena.texto}
          </div>
        ))}
        {ambiente && (
          <p
            ref={dica}
            data-dica
            className="pointer-events-none absolute bottom-3 left-1/2 z-10 -translate-x-1/2 text-xs tracking-[0.2em] whitespace-nowrap text-cinza-oliva uppercase"
          >
            {/* a animação fica no span: no <p> ela sobrescreveria a opacidade controlada pelo scroll */}
            <span className="inline-block motion-safe:animate-pulse">role para descongelar ↓</span>
          </p>
        )}
        {ambiente?.celular && ambiente.precisaPermissaoMovimento && !movimentoLiberado && (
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
