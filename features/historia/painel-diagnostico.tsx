"use client";

import { useEffect, useState } from "react";
import { useStore } from "zustand";
import { historiaStore } from "@/components/three/store";

/** Painel do teste técnico (?debug=1). Mostra as medidas do protocolo da Fase 3. */
export function PainelDiagnostico({ motivoNivel }: { motivoNivel: string }) {
  const d = useStore(historiaStore, (s) => s.diagnostico);
  const nivel = useStore(historiaStore, (s) => s.nivel);
  const [copiado, setCopiado] = useState(false);
  const [lcp, setLcp] = useState<number | null>(null);
  const [cls, setCls] = useState(0);

  useEffect(() => {
    const obsLcp = new PerformanceObserver((lista) => {
      const ultimo = lista.getEntries().at(-1);
      if (ultimo) setLcp(Math.round(ultimo.startTime));
    });
    const obsCls = new PerformanceObserver((lista) => {
      for (const e of lista.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[])
        if (!e.hadRecentInput) setCls((c) => c + e.value);
    });
    try {
      obsLcp.observe({ type: "largest-contentful-paint", buffered: true });
      obsCls.observe({ type: "layout-shift", buffered: true });
    } catch {
      // Safari não expõe LCP/CLS: o painel mostra "—".
    }
    return () => {
      obsLcp.disconnect();
      obsCls.disconnect();
    };
  }, []);

  const linhas: [string, string][] = [
    ["Nível", `${nivel} (${motivoNivel})`],
    ["FPS médio (10 s)", String(d.fpsMedio)],
    ["FPS p5", String(d.fpsP5)],
    ["1º frame 3D", d.primeiroFrameMs === null ? "—" : `${(d.primeiroFrameMs / 1000).toFixed(2)} s`],
    ["LCP", lcp === null ? "—" : `${(lcp / 1000).toFixed(2)} s`],
    ["CLS", cls.toFixed(3)],
    ["DPR", String(d.dpr)],
    ["Draw calls", String(d.drawCalls)],
    ["Triângulos", d.triangulos.toLocaleString("pt-BR")],
    ["Texturas / geometrias", `${d.texturas} / ${d.geometrias}`],
  ];

  const copiar = async () => {
    const texto = [`Teste cena 1 — ${navigator.userAgent}`, `Tela ${screen.width}×${screen.height}`, ...linhas.map(([k, v]) => `${k}: ${v}`)].join("\n");
    await navigator.clipboard.writeText(texto);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  };

  return (
    <aside
      aria-label="Diagnóstico de desempenho"
      className="fixed top-20 right-3 z-50 w-64 rounded-xl bg-tinta/90 p-3 font-mono text-xs text-creme shadow-lg"
    >
      <dl className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1">
        {linhas.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-creme/70">{k}</dt>
            <dd className="tabular text-right">{v}</dd>
          </div>
        ))}
      </dl>
      <button type="button" onClick={copiar} className="mt-3 min-h-11 w-full rounded-lg bg-salvia font-sans text-sm font-semibold text-oliva-escuro">
        {copiado ? "Copiado ✓" : "Copiar resultado"}
      </button>
    </aside>
  );
}
