"use client";

import { Check } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { Provisorio } from "@/components/site/provisorio";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { KITS } from "@/config/loja";
import { useInterfaceCarrinho } from "@/features/carrinho/interface";
import { ControleQuantidade } from "@/features/carrinho/quantidade";
import { useCarrinho } from "@/features/carrinho/store";
import { CartaoProduto } from "@/features/catalogo/cartao-produto";
import { useCatalogo } from "@/features/loja/catalogo-cliente";
import { useTelaGrande } from "@/features/loja/midia";
import { calcularCarrinho } from "@/lib/carrinho/calculo";
import { CATEGORIAS, type CategoriaId, SELOS, type SeloId } from "@/lib/catalogo/tipos";
import { formatarPreco } from "@/lib/dinheiro";
import { podeEntrarNoKit, potesDoKit, situacaoDoKit, tamanhoDoKit, unidadesNoKit } from "@/lib/kit/montagem";
import { cn } from "@/lib/utils";
import { Freezer, type Vaga } from "./freezer";
import { useKit } from "./store";
import { amostraDeVagas, visualDoPote } from "./visual";
import { voarParaVaga } from "./voar";

const chip = (ativo: boolean) =>
  cn(
    "inline-flex min-h-11 shrink-0 items-center rounded-full border-2 px-4 text-sm font-medium whitespace-nowrap transition-colors",
    ativo ? "border-oliva bg-oliva text-creme" : "border-linha bg-papel text-oliva hover:border-oliva",
  );

function useKitPronto() {
  return useSyncExternalStore(
    (avisar) => useKit.persist.onFinishHydration(avisar),
    () => useKit.persist.hasHydrated(),
    () => false,
  );
}

export function MontarKit() {
  const params = useSearchParams();
  const router = useRouter();
  const caminho = usePathname();
  const { produtos, porId } = useCatalogo();
  const grande = useTelaGrande();
  const tamanho = tamanhoDoKit(Number(params.get("tamanho")))?.quantidade ?? null;
  const pronto = useKitPronto();
  const itens = useKit((s) => s.itens);
  const editando = useKit((s) => s.editando);
  const { mais, menos, carregar, limpar } = useKit.getState();
  const kitsNoCarrinho = useCarrinho((s) => s.kits);
  const salvarKit = useCarrinho((s) => s.salvarKit);
  const removerKitDoCarrinho = useCarrinho((s) => s.removerKit);
  const avisar = useInterfaceCarrinho((s) => s.avisar);
  const [categoria, setCategoria] = useState<CategoriaId | null>(null);
  const [selos, setSelos] = useState<SeloId[]>([]);
  const [escolhasAbertas, setEscolhasAbertas] = useState(false);

  useEffect(() => {
    void useKit.persist.rehydrate();
  }, []);

  // "Editar kit" no carrinho: carrega as escolhas daquele kit
  const editarId = params.get("editar");
  useEffect(() => {
    if (!pronto || !editarId) return;
    const kit = useCarrinho.getState().kits.find((k) => k.id === editarId);
    if (kit) carregar(kit.itens, kit.id);
    router.replace(`${caminho}?tamanho=${kit?.tamanho ?? tamanho ?? 10}`, { scroll: false });
  }, [pronto, editarId, carregar, router, caminho, tamanho]);

  const elegiveis = useMemo(
    () =>
      produtos.filter(
        (p) => podeEntrarNoKit(p) && (!categoria || p.categoria === categoria) && selos.every((s) => p.selos.includes(s)),
      ),
    [produtos, categoria, selos],
  );
  const categoriasDoKit = CATEGORIAS.filter((c) => (KITS.categoriasPermitidas as readonly string[]).includes(c.id));

  const escolherTamanho = (t: number) => router.replace(`${caminho}?tamanho=${t}`, { scroll: false });

  if (!tamanho) {
    return (
      <div className="mx-auto max-w-5xl px-5 py-10 md:px-8">
        <h1 className="text-h1 font-extrabold text-oliva">Monte seu kit</h1>
        <p className="mt-3 text-lg text-cinza-oliva">
          Escolha o freezer e encha com os pratos que quiser. Vale para {categoriasDoKit.map((c) => c.nome.toLowerCase()).join(" e ")}{" "}
          <Provisorio />
        </p>
        <h2 className="mt-8 text-h3 font-bold">Escolha o tamanho</h2>
        <ul className="mt-4 grid gap-4 sm:grid-cols-3">
          {KITS.tamanhos.map((t) => (
            <li key={t.quantidade}>
              <button
                type="button"
                onClick={() => escolherTamanho(t.quantidade)}
                className={cn(
                  "group flex h-full w-full flex-col items-start gap-1 rounded-[var(--radius-card)] border-2 bg-papel p-5 text-left transition-colors hover:border-oliva",
                  t.quantidade === 10 ? "border-oliva" : "border-linha",
                )}
              >
                {/* alinhados pela base: o freezer cresce com o kit */}
                <span className="mb-4 flex w-full flex-1 items-end">
                  <Freezer mini tamanho={t.quantidade} vagas={amostraDeVagas(t.quantidade)} className="w-full transition-transform duration-300 group-hover:-translate-y-1" />
                </span>
                <span className="text-2xl font-bold text-oliva">{t.quantidade} pratos</span>
                <span className="text-cinza-oliva">{t.descontoPercentual}% de desconto</span>
                {t.quantidade === 10 && <span className="mt-1 rounded-full bg-salvia-claro px-2 py-0.5 text-xs font-semibold text-oliva-escuro">Sugerido</span>}
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const sit = situacaoDoKit(tamanho, itens, porId);
  const calculo = calcularCarrinho({ itens: [], kits: [{ id: "montagem", tamanho, itens }] }, porId).kits[0];
  const percentual = tamanhoDoKit(tamanho)?.descontoPercentual ?? 0;
  const economia = percentual > 0 ? Math.round((calculo.subtotalCentavos * percentual) / 100) : 0;
  const vagas: Vaga[] = (pronto ? potesDoKit(itens, tamanho) : []).flatMap(({ chave, produtoId }) => {
    const p = porId.get(produtoId);
    return p ? [{ chave, produtoId, nome: p.nome, visual: visualDoPote(p) }] : [];
  });
  const qtd = (id: string) => itens.find((i) => i.produtoId === id)?.quantidade ?? 0;

  const porNoFreezer = (id: string) => {
    mais(id, tamanho);
    // espera o React desenhar o pote novo na vaga
    requestAnimationFrame(() => voarParaVaga(document.getElementById(`prato-${id}`), `${id}-${qtd(id) + 1}`));
  };

  const adicionarKit = () => {
    if (!sit.completo) return;
    if (editando && kitsNoCarrinho.some((k) => k.id === editando)) removerKitDoCarrinho(editando);
    salvarKit({ id: editando ?? crypto.randomUUID(), tamanho, itens });
    limpar();
    avisar(`Kit ${tamanho} ${editando ? "atualizado" : "adicionado"}`);
  };

  const status = sit.excedente > 0
    ? `Você tem ${sit.unidades} pratos; remova ${sit.excedente} ou escolha um kit maior.`
    : sit.completo
      ? "Kit completo!"
      : sit.unidades === 0
        ? `Escolha ${tamanho} pratos para começar.`
        : `Faltam ${sit.faltam} ${sit.faltam === 1 ? "prato" : "pratos"}.`;

  const listaEscolhas = (
    <>
      {itens.length === 0 ? (
        <p className="text-sm text-cinza-oliva">Nenhum prato escolhido ainda.</p>
      ) : (
        <ul className="space-y-2">
          {itens.map((i) => {
            const p = porId.get(i.produtoId);
            if (!p) return null;
            return (
              <li key={i.produtoId} className="flex items-center justify-between gap-2">
                <span className="text-sm leading-snug">{p.nome}</span>
                <ControleQuantidade
                  valor={i.quantidade}
                  nome={p.nome}
                  aoMudar={(q) => (q > i.quantidade ? mais(p.id, tamanho) : menos(p.id))}
                  bloquearMais={sit.unidades >= tamanho ? "Kit completo" : undefined}
                />
              </li>
            );
          })}
        </ul>
      )}
      {itens.length > 0 && (
        <button type="button" onClick={limpar} className="mt-3 min-h-11 text-sm font-medium text-cinza-oliva underline underline-offset-4">
          Limpar kit
        </button>
      )}
    </>
  );

  const valores = (
    <dl className="space-y-1 text-sm">
      <div className="flex justify-between">
        <dt>Soma dos pratos</dt>
        <dd className="tabular">{formatarPreco(calculo.subtotalCentavos)}</dd>
      </div>
      <div className="flex justify-between text-lg font-bold text-tinta">
        <dt>Total</dt>
        <dd className="tabular">{formatarPreco(calculo.subtotalCentavos - economia)}</dd>
      </div>
      <div className="flex items-center justify-between gap-2 rounded-lg bg-salvia-claro px-3 py-2 text-oliva-escuro">
        <dt>
          Você economiza ({percentual}%) <Provisorio />
        </dt>
        <dd className="tabular text-lg font-bold">{formatarPreco(economia)}</dd>
      </div>
    </dl>
  );

  const botaoAdicionar = (
    <button
      type="button"
      onClick={adicionarKit}
      disabled={!sit.completo}
      aria-describedby="status-kit"
      className="min-h-12 rounded-xl bg-oliva px-5 font-semibold text-creme transition-colors hover:bg-oliva-escuro disabled:cursor-not-allowed disabled:bg-linha disabled:text-cinza-oliva"
    >
      {editando ? "Atualizar kit" : "Adicionar kit"}
    </button>
  );

  const freezer = <Freezer tamanho={tamanho} vagas={vagas} fechado={sit.completo} aoTirar={menos} />;

  // celular: o freezer resumido numa fileira de vagas, sempre à vista
  const barraProgresso = (
    <div
      className="flex gap-1 rounded-lg bg-[linear-gradient(#eef6f9,#c3d6de)] p-1.5"
      role="progressbar"
      aria-label="Pratos escolhidos"
      aria-valuenow={Math.min(sit.unidades, tamanho)}
      aria-valuetext={`${sit.unidades} de ${tamanho}`}
      aria-valuemin={0}
      aria-valuemax={tamanho}
    >
      {Array.from({ length: tamanho }, (_, i) => {
        const vaga = vagas[i];
        return vaga ? (
          <span key={vaga.chave} data-pote={vaga.chave} className="h-5 flex-1">
            <span className="block h-full rounded-[4px] border-t-[3px] border-white shadow-sm" style={{ backgroundColor: vaga.visual.cor }} />
          </span>
        ) : (
          <span key={`vazia-${i}`} className="h-5 flex-1 rounded-[4px] border border-dashed border-[#7d99a7]/70" />
        );
      })}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-5 pt-8 pb-40 md:px-8 lg:px-12 lg:pb-16">
      <h1 className="text-h1 font-extrabold text-oliva">{editando ? "Editar kit" : "Monte seu kit"}</h1>
      <fieldset className="mt-4">
        <legend className="text-sm font-medium text-cinza-oliva">
          Tamanho <Provisorio texto="Tamanhos e descontos dos kits são provisórios no protótipo." />
        </legend>
        <div className="mt-1 flex flex-wrap gap-2">
          {KITS.tamanhos.map((t) => (
            <button
              key={t.quantidade}
              type="button"
              aria-pressed={tamanho === t.quantidade}
              onClick={() => escolherTamanho(t.quantidade)}
              className={chip(tamanho === t.quantidade)}
            >
              {t.quantidade} pratos · {t.descontoPercentual}%
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-4 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
        <button type="button" aria-pressed={!categoria} className={chip(!categoria)} onClick={() => setCategoria(null)}>
          Todos
        </button>
        {categoriasDoKit.map((c) => (
          <button key={c.id} type="button" aria-pressed={categoria === c.id} className={chip(categoria === c.id)} onClick={() => setCategoria(categoria === c.id ? null : c.id)}>
            {c.nome}
          </button>
        ))}
        {SELOS.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={selos.includes(s.id)}
            className={chip(selos.includes(s.id))}
            onClick={() => setSelos((l) => (l.includes(s.id) ? l.filter((x) => x !== s.id) : [...l, s.id]))}
          >
            {s.nome}
          </button>
        ))}
      </div>

      <div className="mt-6 flex gap-8">
        <div className="min-w-0 flex-1">
          {elegiveis.length === 0 ? (
            <div className="rounded-[var(--radius-card)] border border-linha bg-papel p-8 text-center">
              <p className="font-semibold">Nenhum prato com esse filtro no kit.</p>
              <button type="button" onClick={() => (setCategoria(null), setSelos([]))} className="mt-4 min-h-11 rounded-xl bg-oliva px-5 font-semibold text-creme">
                Limpar filtros
              </button>
            </div>
          ) : (
            <ul className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
              {elegiveis.map((p) => {
                const q = pronto ? qtd(p.id) : 0;
                const cheio = unidadesNoKit(itens) >= tamanho;
                return (
                  <li key={p.id} id={`prato-${p.id}`}>
                    <CartaoProduto
                      produto={p}
                      nivelTitulo="h2"
                      acao={
                        q > 0 ? (
                          <ControleQuantidade
                            valor={q}
                            nome={p.nome}
                            className="justify-between"
                            aoMudar={(nq) => (nq > q ? porNoFreezer(p.id) : menos(p.id))}
                            bloquearMais={cheio ? "Kit completo" : undefined}
                          />
                        ) : (
                          <button
                            type="button"
                            disabled={cheio}
                            onClick={() => porNoFreezer(p.id)}
                            className="min-h-11 w-full rounded-xl bg-oliva px-4 font-semibold text-creme hover:bg-oliva-escuro disabled:cursor-not-allowed disabled:bg-linha disabled:text-cinza-oliva"
                          >
                            {cheio ? "Kit completo" : "+ Adicionar"}
                            <span className="sr-only"> {p.nome} ao kit</span>
                          </button>
                        )
                      }
                    />
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* resumo fixo (desktop) */}
        <aside aria-label="Seu kit" className="hidden w-[25rem] shrink-0 lg:block">
          <div className="sticky top-20 space-y-3 rounded-[var(--radius-card)] border border-linha bg-papel p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-h3 font-bold text-oliva">Seu freezer</h2>
              {itens.length > 0 && (
                <button type="button" onClick={limpar} className="min-h-11 text-sm font-medium text-cinza-oliva underline underline-offset-4">
                  Esvaziar
                </button>
              )}
            </div>
            {freezer}
            <p className="font-medium" aria-live="polite">
              {sit.unidades} de {tamanho} · {status}
            </p>
            {valores}
            <div className="grid">{botaoAdicionar}</div>
          </div>
        </aside>
      </div>

      {/* barra inferior (celular e tablet) */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-linha bg-papel/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="mx-auto max-w-3xl space-y-2">
          {barraProgresso}
          <div className="flex items-center justify-between gap-2 text-sm">
            <p id="status-kit" aria-live="polite" className="font-medium">
              {sit.unidades}/{tamanho} · {status}
            </p>
            <p className="tabular font-bold">{formatarPreco(calculo.subtotalCentavos - economia)}</p>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => setEscolhasAbertas(true)} className="min-h-12 flex-1 rounded-xl border-2 border-oliva font-semibold text-oliva">
              Ver freezer
            </button>
            <div className="grid flex-1">{botaoAdicionar}</div>
          </div>
        </div>
      </div>

      <Sheet open={escolhasAbertas} onOpenChange={setEscolhasAbertas}>
        <SheetContent side={grande ? "right" : "bottom"} className={cn("gap-0 bg-papel p-0", !grande && "max-h-[85svh] rounded-t-[var(--radius-sheet)]")}>
          <SheetHeader className="border-b border-linha px-5 py-4">
            <SheetTitle className="text-xl font-bold text-oliva">
              Seu freezer ({sit.unidades}/{tamanho})
            </SheetTitle>
            <SheetDescription>{status}</SheetDescription>
          </SheetHeader>
          <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
            {freezer}
            {listaEscolhas}
            {valores}
          </div>
          <div className="flex items-center gap-2 border-t border-linha p-4">
            {sit.completo && <Check aria-hidden className="size-5 text-sucesso" />}
            <div className="grid flex-1">{botaoAdicionar}</div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
