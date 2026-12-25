"use client";

import { useState } from "react";
import { horasPorMes, rotuloHoras } from "@/lib/tempo-pedidos";

function Controle({ rotulo, valor, min, max, aoMudar }: { rotulo: string; valor: number; min: number; max: number; aoMudar: (n: number) => void }) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between gap-4">
        <span className="font-medium">{rotulo}</span>
        <span className="tabular text-2xl font-bold text-oliva">{valor}</span>
      </span>
      <input type="range" min={min} max={max} value={valor} onChange={(e) => aoMudar(Number(e.target.value))} className="mt-2 h-11 w-full cursor-pointer accent-oliva" />
    </label>
  );
}

/** A dona usa os próprios números; a página não afirma quanto ela gasta hoje. */
export function Calculadora() {
  const [pedidos, setPedidos] = useState(20);
  const [minutos, setMinutos] = useState(10);
  return (
    <div className="grid items-center gap-8 rounded-[var(--radius-card)] border border-linha bg-papel p-6 md:grid-cols-2 md:gap-14 md:p-10">
      <div className="space-y-5">
        <Controle rotulo="Pedidos por semana" valor={pedidos} min={1} max={150} aoMudar={setPedidos} />
        <Controle rotulo="Minutos de conversa por pedido" valor={minutos} min={1} max={40} aoMudar={setMinutos} />
      </div>
      <p className="text-center">
        <span className="text-cinza-oliva">Hoje, a conversa leva perto de</span>
        <output className="tabular my-1 block text-h1 font-extrabold text-oliva">{rotuloHoras(horasPorMes(pedidos, minutos))}</output>
        <span className="text-cinza-oliva">por mês. Boa parte dessas perguntas o site já responde sozinho.</span>
      </p>
    </div>
  );
}
