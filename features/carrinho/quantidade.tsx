"use client";

import { Minus, Plus } from "lucide-react";
import { REGRAS } from "@/config/loja";
import { cn } from "@/lib/utils";

interface Props {
  valor: number;
  nome: string;
  aoMudar: (novo: number) => void;
  minimo?: number;
  maximo?: number;
  /** Impede aumentar (ex.: kit completo), com o motivo lido pelo leitor de tela. */
  bloquearMais?: string;
  className?: string;
}

/** Stepper − n + com alvos de 44 px e 8 px entre eles. */
export function ControleQuantidade({
  valor,
  nome,
  aoMudar,
  minimo = 0,
  maximo = REGRAS.quantidadeMaximaPorItem,
  bloquearMais,
  className,
}: Props) {
  const botao =
    "inline-flex size-11 shrink-0 items-center justify-center rounded-xl border-2 border-oliva text-oliva transition-colors hover:bg-oliva hover:text-creme disabled:cursor-not-allowed disabled:border-linha disabled:text-cinza-oliva/60 disabled:hover:bg-transparent";
  const semMais = valor >= maximo || Boolean(bloquearMais);
  return (
    <div className={cn("flex items-center gap-2", className)} role="group" aria-label={`Quantidade de ${nome}`}>
      <button
        type="button"
        className={botao}
        onClick={() => aoMudar(valor - 1)}
        disabled={valor <= minimo}
        aria-label={valor === 1 && minimo === 0 ? `Remover ${nome}` : `Diminuir ${nome}`}
      >
        <Minus aria-hidden className="size-5" />
      </button>
      <output className="tabular min-w-7 text-center text-lg font-semibold" aria-live="polite">
        {valor}
      </output>
      <button
        type="button"
        className={botao}
        onClick={() => aoMudar(valor + 1)}
        disabled={semMais}
        aria-label={bloquearMais ? `${bloquearMais}: não dá para adicionar ${nome}` : `Aumentar ${nome}`}
      >
        <Plus aria-hidden className="size-5" />
      </button>
    </div>
  );
}
