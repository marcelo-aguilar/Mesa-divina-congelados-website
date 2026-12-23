"use client";

import { ChevronDown, ShoppingBag, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Provisorio } from "@/components/site/provisorio";
import { Simbolo } from "@/components/site/logo";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { LOJAS } from "@/config/loja";
import { formatarPreco } from "@/lib/dinheiro";
import type { KitCalculado, LinhaCalculada } from "@/lib/carrinho/calculo";
import type { Produto } from "@/lib/catalogo/tipos";
import { useCatalogo } from "@/features/loja/catalogo-cliente";
import { useTelaGrande } from "@/features/loja/midia";
import { cn } from "@/lib/utils";
import { useAcoesCarrinho } from "./acoes";
import { useInterfaceCarrinho } from "./interface";
import { ControleQuantidade } from "./quantidade";
import { useResumoCarrinho } from "./resumo";
import { useCarrinho } from "./store";

function Miniatura({ produto }: { produto: Produto }) {
  const img = produto.imagens[0];
  return (
    <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-salvia-claro">
      {img ? (
        <Image src={img.src} alt="" fill sizes="64px" className="object-cover" />
      ) : (
        <div className="flex h-full items-center justify-center">
          <Simbolo className="h-7 w-auto opacity-60" />
        </div>
      )}
    </div>
  );
}

function Linha({ linha }: { linha: LinhaCalculada }) {
  const { definir } = useAcoesCarrinho();
  const { produto, quantidade, totalCentavos } = linha;
  return (
    <li className="flex gap-3 py-4">
      <Miniatura produto={produto} />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="leading-snug font-semibold">{produto.nome}</p>
            <p className="text-sm text-cinza-oliva">
              {produto.apresentacao} · {formatarPreco(produto.precoCentavos)}
            </p>
          </div>
          <p className="tabular shrink-0 font-semibold">{formatarPreco(totalCentavos)}</p>
        </div>
        <div className="flex items-center justify-between gap-2">
          <ControleQuantidade
            valor={quantidade}
            nome={produto.nome}
            maximo={Math.min(produto.estoque, 20)}
            aoMudar={(q) => definir(produto, q)}
          />
          <button
            type="button"
            onClick={() => definir(produto, 0)}
            className="inline-flex min-h-11 items-center gap-1 rounded-xl px-2 text-sm text-cinza-oliva hover:text-erro"
          >
            <Trash2 aria-hidden className="size-4" /> Remover<span className="sr-only"> {produto.nome}</span>
          </button>
        </div>
      </div>
    </li>
  );
}

function LinhaKit({ kit }: { kit: KitCalculado }) {
  const [aberto, setAberto] = useState(false);
  const removerKit = useCarrinho((s) => s.removerKit);
  const salvarKit = useCarrinho((s) => s.salvarKit);
  const avisar = useInterfaceCarrinho((s) => s.avisar);
  const fechar = useInterfaceCarrinho((s) => s.fecharGaveta);
  const original = useCarrinho((s) => s.kits.find((k) => k.id === kit.id));
  return (
    <li className="py-4">
      <div className="flex gap-3">
        <div className="flex size-16 shrink-0 items-center justify-center rounded-xl bg-oliva text-center text-xs leading-tight font-bold text-creme">
          Kit
          <br />
          {kit.tamanho}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-semibold">Kit {kit.tamanho} refeições</p>
              <p className="text-sm text-cinza-oliva">
                {kit.descontoPercentual}% de desconto <Provisorio />
              </p>
            </div>
            <div className="text-right">
              <p className="tabular font-semibold">{formatarPreco(kit.totalCentavos)}</p>
              {kit.descontoCentavos > 0 && (
                <p className="tabular text-xs text-cinza-oliva line-through">{formatarPreco(kit.subtotalCentavos)}</p>
              )}
            </div>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-1">
            <button
              type="button"
              aria-expanded={aberto}
              onClick={() => setAberto((a) => !a)}
              className="inline-flex min-h-11 items-center gap-1 rounded-xl px-2 text-sm font-medium text-oliva"
            >
              Ver pratos <ChevronDown aria-hidden className={cn("size-4 transition-transform", aberto && "rotate-180")} />
            </button>
            <Link
              href={`/monte-seu-kit?tamanho=${kit.tamanho}&editar=${kit.id}`}
              onClick={fechar}
              className="inline-flex min-h-11 items-center rounded-xl px-2 text-sm font-medium text-oliva underline-offset-4 hover:underline"
            >
              Editar kit
            </Link>
            <button
              type="button"
              onClick={() => {
                removerKit(kit.id);
                if (original) avisar(`Kit ${kit.tamanho} removido`, { rotulo: "Desfazer", executar: () => salvarKit(original) });
              }}
              className="ml-auto inline-flex min-h-11 items-center gap-1 rounded-xl px-2 text-sm text-cinza-oliva hover:text-erro"
            >
              <Trash2 aria-hidden className="size-4" /> Remover<span className="sr-only"> kit</span>
            </button>
          </div>
          {aberto && (
            <ul className="mt-1 space-y-1 rounded-xl bg-creme p-3 text-sm">
              {kit.linhas.map((l) => (
                <li key={l.produto.id} className="flex justify-between gap-2">
                  <span>
                    {l.quantidade}× {l.produto.nome}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </li>
  );
}

function Sugestao({ noCarrinho }: { noCarrinho: Set<string> }) {
  const { produtos } = useCatalogo();
  const { adicionar } = useAcoesCarrinho();
  // complemento: um doce ou salgado que ainda não está no carrinho
  const sugestao = produtos.find((p) => p.categoria === "doces" && p.estoque > 0 && !noCarrinho.has(p.id));
  if (!sugestao) return null;
  return (
    <div className="border-t border-linha py-4">
      <p className="text-sm font-semibold text-cinza-oliva">Combina com o seu pedido</p>
      <div className="mt-2 flex items-center gap-3">
        <Miniatura produto={sugestao} />
        <div className="min-w-0 flex-1">
          <p className="leading-snug font-medium">{sugestao.nome}</p>
          <p className="tabular text-sm text-cinza-oliva">{formatarPreco(sugestao.precoCentavos)}</p>
        </div>
        <button
          type="button"
          onClick={() => adicionar(sugestao)}
          className="min-h-11 rounded-xl border-2 border-oliva px-3 text-sm font-semibold text-oliva hover:bg-oliva hover:text-creme"
        >
          + Adicionar<span className="sr-only"> {sugestao.nome}</span>
        </button>
      </div>
    </div>
  );
}

export function GavetaCarrinho() {
  const aberta = useInterfaceCarrinho((s) => s.gavetaAberta);
  const definirGaveta = useInterfaceCarrinho((s) => s.definirGaveta);
  const fechar = useInterfaceCarrinho((s) => s.fecharGaveta);
  const grande = useTelaGrande();
  const r = useResumoCarrinho();
  const vazio = r.linhas.length === 0 && r.kits.length === 0;
  const progresso = Math.min(100, Math.round((r.subtotalCentavos / r.pedidoMinimoCentavos) * 100));
  const noCarrinho = new Set(r.linhas.map((l) => l.produto.id));
  const [sjc, guara] = LOJAS;

  return (
    <Sheet open={aberta} onOpenChange={definirGaveta}>
      <SheetContent
        side={grande ? "right" : "bottom"}
        className={cn(
          "gap-0 bg-papel p-0 text-tinta",
          grande ? "w-[420px] data-[side=right]:sm:max-w-[420px]" : "max-h-[90svh] rounded-t-[var(--radius-sheet)]",
        )}
      >
        {!grande && <div aria-hidden className="mx-auto mt-2 h-1.5 w-12 rounded-full bg-linha" />}
        <SheetHeader className="border-b border-linha px-5 pt-4 pb-3">
          <SheetTitle className="text-xl font-bold text-oliva">
            Seu carrinho{r.unidades > 0 ? ` (${r.unidades})` : ""}
          </SheetTitle>
          <SheetDescription className="sr-only">Itens escolhidos, totais e finalização do pedido.</SheetDescription>
        </SheetHeader>

        {vazio ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-12 text-center">
            <ShoppingBag aria-hidden className="size-12 text-salvia" />
            <p className="text-lg font-semibold">Seu carrinho está vazio</p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/cardapio" onClick={fechar} className="min-h-11 content-center rounded-xl bg-oliva px-5 font-semibold text-creme">
                Ver cardápio
              </Link>
              <Link
                href="/monte-seu-kit"
                onClick={fechar}
                className="min-h-11 content-center rounded-xl border-2 border-oliva px-5 font-semibold text-oliva"
              >
                Monte seu kit
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5">
              <div className="py-4">
                <p className="text-sm">
                  {r.atingiuMinimo ? (
                    <span className="font-medium text-sucesso">Pedido mínimo atingido ✓</span>
                  ) : (
                    <>
                      Falta <strong className="tabular">{formatarPreco(r.faltaParaMinimoCentavos)}</strong> para o pedido mínimo
                    </>
                  )}{" "}
                  <Provisorio />
                </p>
                <div
                  className="mt-2 h-2 overflow-hidden rounded-full bg-linha"
                  role="progressbar"
                  aria-label="Progresso até o pedido mínimo"
                  aria-valuenow={progresso}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div className="h-full rounded-full bg-oliva transition-[width]" style={{ width: `${progresso}%` }} />
                </div>
              </div>
              <ul className="divide-y divide-linha border-t border-linha">
                {r.kits.map((k) => (
                  <LinhaKit key={k.id} kit={k} />
                ))}
                {r.linhas.map((l) => (
                  <Linha key={l.produto.id} linha={l} />
                ))}
              </ul>
              <Sugestao noCarrinho={noCarrinho} />
            </div>
            <div className="border-t border-linha bg-papel px-5 pt-4 pb-5">
              <div className="flex justify-between text-lg font-bold">
                <span>Subtotal</span>
                <span className="tabular">{formatarPreco(r.subtotalCentavos)}</span>
              </div>
              <p className="mt-1 text-sm text-cinza-oliva">
                Frete: {sjc.cidade} {formatarPreco(sjc.freteCentavos)} · {guara.cidade} {formatarPreco(guara.freteCentavos)}{" "}
                <Provisorio /> · ou retirada grátis na loja
              </p>
              {r.atingiuMinimo && r.problemas.length === 0 ? (
                <Link
                  href="/checkout"
                  onClick={fechar}
                  className="mt-4 flex min-h-12 items-center justify-center rounded-xl bg-oliva text-lg font-semibold text-creme hover:bg-oliva-escuro"
                >
                  Finalizar pedido
                </Link>
              ) : (
                <>
                  <button
                    type="button"
                    disabled
                    aria-describedby="motivo-finalizar"
                    className="mt-4 flex min-h-12 w-full cursor-not-allowed items-center justify-center rounded-xl bg-linha text-lg font-semibold text-cinza-oliva"
                  >
                    Finalizar pedido
                  </button>
                  <p id="motivo-finalizar" className="mt-2 text-center text-sm text-cinza-oliva">
                    {r.atingiuMinimo
                      ? "Há itens indisponíveis no carrinho."
                      : `Falta ${formatarPreco(r.faltaParaMinimoCentavos)} para o pedido mínimo.`}
                  </p>
                </>
              )}
              <button type="button" onClick={fechar} className="mt-2 min-h-11 w-full rounded-xl font-medium text-oliva">
                Continuar comprando
              </button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
