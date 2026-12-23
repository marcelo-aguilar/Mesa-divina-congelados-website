"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { BotaoAdicionar } from "@/features/carrinho/botao-adicionar";
import { MiniCarrinho } from "@/features/carrinho/mini-carrinho";
import { useCatalogo } from "@/features/loja/catalogo-cliente";
import { useTelaGrande } from "@/features/loja/midia";
import { filtrarProdutos, filtrosDaUrl, filtrosParaUrl } from "@/lib/catalogo/filtros";
import {
  CATEGORIAS,
  type FiltrosCatalogo,
  OBJETIVOS,
  type ObjetivoId,
  ORDENACOES,
  type OrdenacaoId,
  SELOS,
  type SeloId,
} from "@/lib/catalogo/tipos";
import { cn } from "@/lib/utils";
import { CartaoProduto } from "./cartao-produto";

const CHAVE_ROLAGEM = "mesa-divina:rolagem:";

function alternar<T>(lista: readonly T[] | undefined, valor: T): T[] {
  const atual = lista ?? [];
  return atual.includes(valor) ? atual.filter((v) => v !== valor) : [...atual, valor];
}

const chip = (ativo: boolean) =>
  cn(
    "inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border-2 px-4 text-sm font-medium whitespace-nowrap transition-colors",
    ativo ? "border-oliva bg-oliva text-creme" : "border-linha bg-papel text-oliva hover:border-oliva",
  );

function GruposDeFiltro({
  filtros,
  mudar,
  prefixo,
}: {
  filtros: FiltrosCatalogo;
  mudar: (f: FiltrosCatalogo) => void;
  prefixo: string;
}) {
  return (
    <div className="space-y-6">
      <fieldset>
        <legend className="mb-2 font-semibold text-tinta">Selos</legend>
        <div className="space-y-1">
          {SELOS.map((s) => (
            <label key={s.id} htmlFor={`${prefixo}-${s.id}`} className="flex min-h-11 cursor-pointer items-center gap-3">
              <input
                id={`${prefixo}-${s.id}`}
                type="checkbox"
                className="size-5 accent-oliva"
                checked={filtros.selos?.includes(s.id) ?? false}
                onChange={() => mudar({ ...filtros, selos: alternar<SeloId>(filtros.selos, s.id) })}
              />
              {s.nome}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-2 font-semibold text-tinta">Objetivo</legend>
        <div className="space-y-1">
          {OBJETIVOS.map((o) => (
            <label key={o.id} htmlFor={`${prefixo}-${o.id}`} className="flex min-h-11 cursor-pointer items-center gap-3">
              <input
                id={`${prefixo}-${o.id}`}
                type="checkbox"
                className="size-5 accent-oliva"
                checked={filtros.objetivos?.includes(o.id) ?? false}
                onChange={() => mudar({ ...filtros, objetivos: alternar<ObjetivoId>(filtros.objetivos, o.id) })}
              />
              <span>
                {o.nome}
                <span className="block text-xs text-cinza-oliva">{o.regra}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}

export function Cardapio() {
  const params = useSearchParams();
  const router = useRouter();
  const caminho = usePathname();
  const { produtos } = useCatalogo();
  const grande = useTelaGrande();
  const filtros = useMemo(() => filtrosDaUrl(Object.fromEntries(params.entries())), [params]);
  const resultado = useMemo(() => filtrarProdutos(produtos, filtros), [produtos, filtros]);
  const [busca, setBusca] = useState(filtros.q ?? "");
  const [folhaAberta, setFolhaAberta] = useState(false);
  const atraso = useRef<number | undefined>(undefined);

  const mudar = (f: FiltrosCatalogo) => {
    const qs = filtrosParaUrl(f);
    // replace: o "voltar" do celular não desfaz chip por chip
    router.replace(qs ? `${caminho}?${qs}` : caminho, { scroll: false });
  };

  const aoDigitar = (texto: string) => {
    setBusca(texto);
    window.clearTimeout(atraso.current);
    atraso.current = window.setTimeout(() => mudar({ ...filtros, q: texto.trim() || undefined }), 300);
  };

  // restaura a rolagem ao voltar de uma ficha de produto
  useEffect(() => {
    const chave = CHAVE_ROLAGEM + window.location.pathname + window.location.search;
    const y = sessionStorage.getItem(chave);
    if (y) {
      sessionStorage.removeItem(chave);
      requestAnimationFrame(() => window.scrollTo(0, Number(y)));
    }
  }, []);
  const guardarRolagem = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest("a[href^='/produto/']")) {
      sessionStorage.setItem(CHAVE_ROLAGEM + window.location.pathname + window.location.search, String(window.scrollY));
    }
  };

  const qtdFiltros = (filtros.selos?.length ?? 0) + (filtros.objetivos?.length ?? 0);
  const ativos = [
    ...(filtros.selos ?? []).map((id) => ({
      rotulo: SELOS.find((s) => s.id === id)?.nome ?? id,
      tirar: () => mudar({ ...filtros, selos: filtros.selos?.filter((s) => s !== id) }),
    })),
    ...(filtros.objetivos ?? []).map((id) => ({
      rotulo: OBJETIVOS.find((o) => o.id === id)?.nome ?? id,
      tirar: () => mudar({ ...filtros, objetivos: filtros.objetivos?.filter((o) => o !== id) }),
    })),
    ...(filtros.q ? [{ rotulo: `“${filtros.q}”`, tirar: () => (setBusca(""), mudar({ ...filtros, q: undefined })) }] : []),
  ];
  const limparTudo = () => {
    setBusca("");
    mudar({ ordem: filtros.ordem });
  };

  return (
    <div className="mx-auto max-w-7xl px-5 pb-16 md:px-8 lg:px-12">
      <div className="flex flex-col gap-4 pt-8 md:flex-row md:items-end md:justify-between">
        <h1 className="text-h1 font-extrabold text-oliva">Cardápio</h1>
        <div className="relative md:w-96">
          <label htmlFor="busca" className="sr-only">
            Buscar prato ou ingrediente
          </label>
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-cinza-oliva" />
          <input
            id="busca"
            type="search"
            value={busca}
            onChange={(e) => aoDigitar(e.target.value)}
            placeholder="Buscar prato ou ingrediente"
            className="min-h-12 w-full rounded-xl border-2 border-linha bg-papel pr-11 pl-11 text-base placeholder:text-cinza-oliva focus:border-oliva"
          />
          {busca && (
            <button
              type="button"
              onClick={() => {
                setBusca("");
                mudar({ ...filtros, q: undefined });
              }}
              className="absolute top-1/2 right-1 flex size-11 -translate-y-1/2 items-center justify-center text-cinza-oliva"
              aria-label="Limpar busca"
            >
              <X aria-hidden className="size-5" />
            </button>
          )}
        </div>
      </div>

      {/* categorias: escolha única, fixas abaixo do cabeçalho no celular */}
      <nav aria-label="Categorias" className="sticky top-16 z-20 -mx-5 mt-4 bg-creme/95 px-5 py-2 backdrop-blur md:static md:mx-0 md:bg-transparent md:px-0">
        <ul className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
          <li>
            <button type="button" aria-pressed={!filtros.categoria} className={chip(!filtros.categoria)} onClick={() => mudar({ ...filtros, categoria: undefined })}>
              Todos
            </button>
          </li>
          {CATEGORIAS.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                aria-pressed={filtros.categoria === c.id}
                className={chip(filtros.categoria === c.id)}
                onClick={() => mudar({ ...filtros, categoria: filtros.categoria === c.id ? undefined : c.id })}
              >
                {c.nome}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setFolhaAberta(true)}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border-2 border-linha bg-papel px-4 font-medium text-oliva lg:hidden"
        >
          <SlidersHorizontal aria-hidden className="size-5" /> Filtros{qtdFiltros > 0 ? ` (${qtdFiltros})` : ""}
        </button>
        <p className="hidden text-cinza-oliva lg:block" aria-live="polite">
          {resultado.length} {resultado.length === 1 ? "prato" : "pratos"}
        </p>
        <label className="flex items-center gap-2 text-sm text-cinza-oliva">
          Ordenar
          <select
            value={filtros.ordem ?? "destaques"}
            onChange={(e) => mudar({ ...filtros, ordem: e.target.value as OrdenacaoId })}
            className="min-h-11 rounded-xl border-2 border-linha bg-papel px-3 text-base text-tinta"
          >
            {ORDENACOES.map((o) => (
              <option key={o.id} value={o.id}>
                {o.nome}
              </option>
            ))}
          </select>
        </label>
      </div>

      {ativos.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-sm text-cinza-oliva">Ativos:</span>
          {ativos.map((a) => (
            <button key={a.rotulo} type="button" onClick={a.tirar} className="inline-flex min-h-11 items-center gap-1 rounded-full bg-salvia-claro px-3 text-sm font-medium text-oliva-escuro">
              {a.rotulo} <X aria-hidden className="size-4" />
              <span className="sr-only">(remover filtro)</span>
            </button>
          ))}
          <button type="button" onClick={limparTudo} className="min-h-11 px-2 text-sm font-medium text-oliva underline underline-offset-4">
            Limpar tudo
          </button>
        </div>
      )}
      <p className="mt-3 text-sm text-cinza-oliva lg:hidden" aria-live="polite">
        {resultado.length} {resultado.length === 1 ? "prato" : "pratos"}
      </p>

      <div className="mt-4 flex gap-8">
        <aside aria-label="Filtros" className="hidden w-56 shrink-0 lg:block">
          <div className="sticky top-24">
            <GruposDeFiltro filtros={filtros} mudar={mudar} prefixo="lateral" />
            {qtdFiltros > 0 && (
              <button type="button" onClick={limparTudo} className="mt-4 min-h-11 font-medium text-oliva underline underline-offset-4">
                Limpar filtros
              </button>
            )}
          </div>
        </aside>

        <div className="min-w-0 flex-1" onClickCapture={guardarRolagem}>
          {resultado.length === 0 ? (
            <div className="rounded-[var(--radius-card)] border border-linha bg-papel p-8 text-center">
              <p className="text-lg font-semibold">Nenhum prato com esses filtros.</p>
              {ativos.length > 0 && (
                <p className="mt-2 text-cinza-oliva">
                  Tente sem o filtro{" "}
                  <button type="button" onClick={ativos.at(-1)?.tirar} className="min-h-11 font-semibold text-oliva underline underline-offset-4">
                    {ativos.at(-1)?.rotulo}
                  </button>
                  .
                </p>
              )}
              <button type="button" onClick={limparTudo} className="mt-4 min-h-11 rounded-xl bg-oliva px-5 font-semibold text-creme">
                Limpar tudo
              </button>
            </div>
          ) : (
            <ul className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
              {resultado.map((p, i) => (
                <li key={p.id}>
                  <CartaoProduto
                    produto={p}
                    nivelTitulo="h2"
                    prioridadeImagem={i < 2}
                    acao={<BotaoAdicionar produto={p} className="w-full" />}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <Sheet open={folhaAberta} onOpenChange={setFolhaAberta}>
        <SheetContent side={grande ? "left" : "bottom"} className={cn("gap-0 bg-papel p-0", !grande && "max-h-[90svh] rounded-t-[var(--radius-sheet)]")}>
          <SheetHeader className="border-b border-linha px-5 py-4">
            <SheetTitle className="text-xl font-bold text-oliva">Filtros</SheetTitle>
            <SheetDescription className="sr-only">Selos e objetivos combinam entre si.</SheetDescription>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto px-5 py-4">
            <GruposDeFiltro filtros={filtros} mudar={mudar} prefixo="folha" />
          </div>
          <div className="flex gap-3 border-t border-linha p-4">
            <button type="button" onClick={() => mudar({ categoria: filtros.categoria, ordem: filtros.ordem, q: filtros.q })} className="min-h-12 flex-1 rounded-xl border-2 border-oliva font-semibold text-oliva">
              Limpar
            </button>
            <button type="button" onClick={() => setFolhaAberta(false)} className="min-h-12 flex-[2] rounded-xl bg-oliva font-semibold text-creme">
              Ver {resultado.length} {resultado.length === 1 ? "prato" : "pratos"}
            </button>
          </div>
        </SheetContent>
      </Sheet>
      <MiniCarrinho />
    </div>
  );
}
