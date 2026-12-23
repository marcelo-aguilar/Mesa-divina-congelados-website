"use client";

import { Info, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import { type FieldErrors, type Resolver, useForm } from "react-hook-form";
import { Provisorio } from "@/components/site/provisorio";
import { FORMAS_DE_PAGAMENTO, LOJAS, REGRAS } from "@/config/loja";
import { useCarrinhoPronto } from "@/features/carrinho/hidratacao";
import { useInterfaceCarrinho } from "@/features/carrinho/interface";
import { useResumoCarrinho } from "@/features/carrinho/resumo";
import { useCarrinho } from "@/features/carrinho/store";
import type { ModoRecebimento } from "@/lib/carrinho/calculo";
import { formatarPreco } from "@/lib/dinheiro";
import { lojaParaCep, normalizarCep, proximasDatasDeEntrega } from "@/lib/entrega";
import { cn } from "@/lib/utils";
import { confirmarPedido } from "./acao";
import { criarEsquemaCheckout } from "./esquema";
import { CHAVE_PEDIDO } from "./pedido";

interface Campos {
  nome: string;
  telefone: string;
  email: string;
  tipo: "entrega" | "retirada";
  cep: string;
  rua: string;
  numero: string;
  complemento: string;
  bairro: string;
  lojaId: string;
  data: string;
  janela: string;
  pagamento: string;
}

/** Junta os campos planos no formato do esquema (o mesmo que o servidor valida). */
function montar(c: Campos) {
  const recebimento =
    c.tipo === "entrega"
      ? { tipo: "entrega" as const, cep: c.cep, rua: c.rua, numero: c.numero, complemento: c.complemento || undefined, bairro: c.bairro, data: c.data, janela: c.janela }
      : { tipo: "retirada" as const, lojaId: c.lojaId, data: c.data };
  return { nome: c.nome, telefone: c.telefone, email: c.email, recebimento, pagamento: c.pagamento };
}

function resolverCom(hoje: Date): Resolver<Campos> {
  const esquema = criarEsquemaCheckout(hoje);
  return async (valores) => {
    const r = esquema.safeParse(montar(valores));
    if (r.success) return { values: valores, errors: {} };
    const errors: FieldErrors<Campos> = {};
    for (const issue of r.error.issues) {
      const campo = String(issue.path.at(-1)) as keyof Campos;
      errors[campo] ??= { type: "zod", message: issue.message };
    }
    return { values: {}, errors };
  };
}

const ROTULOS: Record<keyof Campos, string> = {
  nome: "Nome",
  telefone: "WhatsApp",
  email: "E-mail",
  tipo: "Como receber",
  cep: "CEP",
  rua: "Rua",
  numero: "Número",
  complemento: "Complemento",
  bairro: "Bairro",
  lojaId: "Loja",
  data: "Dia",
  janela: "Horário",
  pagamento: "Pagamento",
};

function mascaraTelefone(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}`;
}
const mascaraCep = (v: string) => {
  const d = v.replace(/\D/g, "").slice(0, 8);
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
};

const dia = new Intl.DateTimeFormat("pt-BR", { weekday: "short", day: "2-digit", month: "2-digit" });
const rotuloData = (iso: string) => {
  const [a, m, d] = iso.split("-").map(Number);
  return dia.format(new Date(a, m - 1, d)).replace(".", "");
};

const entrada = "min-h-12 w-full rounded-xl border-2 border-linha bg-papel px-3.5 text-base text-tinta aria-invalid:border-erro focus:border-oliva";
const radioCartao = (ativo: boolean) =>
  cn(
    "flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border-2 px-4 py-2 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-oliva",
    ativo ? "border-oliva bg-salvia-claro" : "border-linha bg-papel hover:border-oliva",
  );

function Erro({ id, msg }: { id: string; msg?: string }) {
  if (!msg) return null;
  return (
    <p id={id} className="mt-1 text-sm font-medium text-erro">
      {msg}
    </p>
  );
}

/** Só monta o formulário depois de ler o carrinho no navegador (e de saber a data de hoje no cliente). */
export function FormularioCheckout() {
  const pronto = useCarrinhoPronto();
  if (!pronto) return <p className="py-16 text-center text-cinza-oliva">Carregando seu carrinho…</p>;
  return <Formulario />;
}

function Formulario() {
  const router = useRouter();
  const itensCarrinho = useCarrinho((s) => s.itens);
  const kitsCarrinho = useCarrinho((s) => s.kits);
  const limparCarrinho = useCarrinho((s) => s.limpar);
  const avisar = useInterfaceCarrinho((s) => s.avisar);
  const [hoje] = useState(() => new Date());
  const datas = useMemo(() => proximasDatasDeEntrega(hoje, 4), [hoje]);
  const resolver = useMemo(() => resolverCom(hoje), [hoje]);
  const [erroServidor, setErroServidor] = useState<string | null>(null);
  const [enviando, iniciar] = useTransition();
  const [buscandoCep, setBuscandoCep] = useState(false);
  const [cepManual, setCepManual] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    formState: { errors, isSubmitted },
  } = useForm<Campos>({
    resolver,
    shouldFocusError: true,
    defaultValues: { tipo: "entrega", lojaId: "sjc", pagamento: "pix", email: "", complemento: "", janela: "", data: "" },
  });

  const tipo = watch("tipo");
  const cep = watch("cep") ?? "";
  const lojaId = watch("lojaId");
  const cepOk = normalizarCep(cep);
  const lojaDoCep = cepOk ? lojaParaCep(cepOk) : null;
  const modo: ModoRecebimento = useMemo(
    () =>
      tipo === "retirada"
        ? { tipo: "retirada", lojaId: lojaId as "sjc" | "guaratingueta" }
        : cepOk
          ? { tipo: "entrega", cep: cepOk }
          : { tipo: "indefinido" },
    [tipo, lojaId, cepOk],
  );
  const r = useResumoCarrinho(modo);

  // carrinho vazio ao abrir: volta ao cardápio com aviso
  useEffect(() => {
    if (r.unidades === 0 && !enviando) {
      avisar("Seu carrinho está vazio. Escolha seus pratos.");
      router.replace("/cardapio");
    }
  }, [r.unidades, enviando, avisar, router]);

  // CEP completo: busca o endereço (ViaCEP); se falhar, libera o preenchimento à mão
  useEffect(() => {
    if (!cepOk || !lojaParaCep(cepOk)) return;
    const controle = new AbortController();
    setBuscandoCep(true);
    fetch(`https://viacep.com.br/ws/${cepOk}/json/`, { signal: AbortSignal.any([controle.signal, AbortSignal.timeout(4000)]) })
      .then((res) => res.json() as Promise<{ erro?: boolean; logradouro?: string; bairro?: string }>)
      .then((d) => {
        if (d.erro) return setCepManual(true);
        if (d.logradouro) setValue("rua", d.logradouro, { shouldValidate: isSubmitted });
        if (d.bairro) setValue("bairro", d.bairro, { shouldValidate: isSubmitted });
        setCepManual(false);
      })
      .catch(() => !controle.signal.aborted && setCepManual(true))
      .finally(() => setBuscandoCep(false));
    return () => controle.abort();
  }, [cepOk, setValue, isSubmitted]);

  const enviar = handleSubmit((campos) => {
    setErroServidor(null);
    iniciar(async () => {
      const res = await confirmarPedido(montar(campos), { itens: itensCarrinho, kits: kitsCarrinho });
      if (!res.ok) {
        setErroServidor(res.erro);
        for (const [caminho, msg] of Object.entries(res.campos ?? {})) {
          setError(caminho.split(".").at(-1) as keyof Campos, { message: msg });
        }
        return;
      }
      sessionStorage.setItem(CHAVE_PEDIDO + res.pedido.numero, JSON.stringify(res.pedido));
      router.push(`/checkout/confirmacao?pedido=${res.pedido.numero}`);
      limparCarrinho();
    });
  });

  const listaErros = Object.entries(errors) as [keyof Campos, { message?: string }][];
  const bloqueado = !r.atingiuMinimo;
  const ariaErro = (c: keyof Campos) => ({ "aria-invalid": errors[c] ? true : undefined, "aria-describedby": errors[c] ? `erro-${c}` : undefined });

  const resumo = (
    <div className="space-y-3">
      <ul className="divide-y divide-linha text-sm">
        {r.kits.map((k) => (
          <li key={k.id} className="flex justify-between gap-2 py-2">
            <span>Kit {k.tamanho} refeições</span>
            <span className="tabular">{formatarPreco(k.totalCentavos)}</span>
          </li>
        ))}
        {r.linhas.map((l) => (
          <li key={l.produto.id} className="flex justify-between gap-2 py-2">
            <span>
              {l.quantidade}× {l.produto.nome}
            </span>
            <span className="tabular">{formatarPreco(l.totalCentavos)}</span>
          </li>
        ))}
      </ul>
      <dl className="space-y-1 border-t border-linha pt-3 text-sm">
        <div className="flex justify-between">
          <dt>Subtotal</dt>
          <dd className="tabular">{formatarPreco(r.subtotalCentavos)}</dd>
        </div>
        <div className="flex justify-between">
          <dt>
            Frete <Provisorio />
          </dt>
          <dd className="tabular">{r.freteCentavos === null ? "informe o CEP" : r.freteCentavos === 0 ? "grátis" : formatarPreco(r.freteCentavos)}</dd>
        </div>
        <div className="flex justify-between text-lg font-bold">
          <dt>Total</dt>
          <dd className="tabular">{formatarPreco(r.totalCentavos)}</dd>
        </div>
      </dl>
    </div>
  );

  const botao = (
    <button
      type="submit"
      form="form-checkout"
      disabled={enviando || bloqueado}
      className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-oliva px-5 text-lg font-semibold text-creme hover:bg-oliva-escuro disabled:cursor-not-allowed disabled:bg-linha disabled:text-cinza-oliva"
    >
      {enviando && <Loader2 aria-hidden className="size-5 animate-spin" />}
      {enviando ? "Confirmando…" : "Confirmar pedido"}
    </button>
  );

  return (
    <div className="lg:grid lg:grid-cols-[1fr_380px] lg:gap-10">
      <form id="form-checkout" onSubmit={enviar} noValidate className="space-y-10">
        <details className="rounded-[var(--radius-card)] border border-linha bg-papel p-4 lg:hidden">
          <summary className="flex min-h-11 cursor-pointer items-center justify-between font-semibold">
            Resumo ({r.unidades} {r.unidades === 1 ? "item" : "itens"}) · <span className="tabular">{formatarPreco(r.totalCentavos)}</span>
          </summary>
          <div className="mt-3">{resumo}</div>
        </details>

        {(listaErros.length > 0 || erroServidor) && (
          <div role="alert" className="rounded-xl border-2 border-erro bg-papel p-4">
            <p className="font-semibold text-erro">
              {erroServidor ?? `Faltam ${listaErros.length} ${listaErros.length === 1 ? "campo" : "campos"}:`}
            </p>
            {listaErros.length > 0 && (
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                {listaErros.map(([c, e]) => (
                  <li key={c}>
                    <a href={`#campo-${c}`} className="underline underline-offset-2">
                      {ROTULOS[c]}: {e.message}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <section aria-labelledby="b1" className="space-y-4">
          <h2 id="b1" className="text-h3 font-bold text-oliva">
            1 · Seus dados
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label htmlFor="campo-nome" className="mb-1 block font-medium">Nome</label>
              <input id="campo-nome" autoComplete="name" className={entrada} {...ariaErro("nome")} {...register("nome")} />
              <Erro id="erro-nome" msg={errors.nome?.message} />
            </div>
            <div>
              <label htmlFor="campo-telefone" className="mb-1 block font-medium">WhatsApp</label>
              <input
                id="campo-telefone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                placeholder="(12) 99999-9999"
                className={entrada}
                {...ariaErro("telefone")}
                {...register("telefone", { onChange: (e) => setValue("telefone", mascaraTelefone(e.target.value)) })}
              />
              <Erro id="erro-telefone" msg={errors.telefone?.message} />
            </div>
            <div>
              <label htmlFor="campo-email" className="mb-1 block font-medium">
                E-mail <span className="font-normal text-cinza-oliva">(opcional)</span>
              </label>
              <input id="campo-email" type="email" autoComplete="email" className={entrada} {...ariaErro("email")} {...register("email")} />
              <Erro id="erro-email" msg={errors.email?.message} />
            </div>
          </div>
        </section>

        <section aria-labelledby="b2" className="space-y-4">
          <h2 id="b2" className="text-h3 font-bold text-oliva">
            2 · Como receber
          </h2>
          <fieldset id="campo-tipo" className="grid grid-cols-2 gap-3">
            <legend className="sr-only">Entrega ou retirada</legend>
            {(["entrega", "retirada"] as const).map((t) => (
              <label key={t} className={radioCartao(tipo === t)}>
                <input type="radio" value={t} className="size-5 accent-oliva" {...register("tipo")} />
                <span className="font-medium">{t === "entrega" ? "Entrega" : "Retirada na loja"}</span>
              </label>
            ))}
          </fieldset>

          {tipo === "entrega" ? (
            <div className="space-y-4">
              <div className="max-w-xs">
                <label htmlFor="campo-cep" className="mb-1 block font-medium">CEP</label>
                <input
                  id="campo-cep"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  placeholder="12___-___"
                  className={entrada}
                  {...ariaErro("cep")}
                  {...register("cep", { onChange: (e) => setValue("cep", mascaraCep(e.target.value)) })}
                />
                <Erro id="erro-cep" msg={errors.cep?.message} />
                {buscandoCep && <p className="mt-1 text-sm text-cinza-oliva">Buscando endereço…</p>}
              </div>
              {cepOk && !lojaDoCep && (
                <div role="status" className="rounded-xl bg-salvia-claro p-4 text-sm">
                  <p className="font-medium">Ainda não entregamos nesse CEP. Você pode retirar em uma das lojas.</p>
                  <button type="button" onClick={() => setValue("tipo", "retirada")} className="mt-2 min-h-11 rounded-xl bg-oliva px-4 font-semibold text-creme">
                    Escolher retirada
                  </button>
                </div>
              )}
              {lojaDoCep && (
                <p className="text-sm">
                  Cidade: <strong>{lojaDoCep.cidade}</strong> · Frete {formatarPreco(lojaDoCep.freteCentavos)} <Provisorio />
                </p>
              )}
              {cepManual && <p className="text-sm text-cinza-oliva">Não achamos esse CEP. Preencha o endereço à mão.</p>}
              <div className="grid gap-4 md:grid-cols-[2fr_1fr]">
                <div>
                  <label htmlFor="campo-rua" className="mb-1 block font-medium">Rua</label>
                  <input id="campo-rua" autoComplete="address-line1" className={entrada} {...ariaErro("rua")} {...register("rua")} />
                  <Erro id="erro-rua" msg={errors.rua?.message} />
                </div>
                <div>
                  <label htmlFor="campo-numero" className="mb-1 block font-medium">Número</label>
                  <input id="campo-numero" inputMode="numeric" className={entrada} {...ariaErro("numero")} {...register("numero")} />
                  <Erro id="erro-numero" msg={errors.numero?.message} />
                </div>
                <div>
                  <label htmlFor="campo-bairro" className="mb-1 block font-medium">Bairro</label>
                  <input id="campo-bairro" autoComplete="address-level3" className={entrada} {...ariaErro("bairro")} {...register("bairro")} />
                  <Erro id="erro-bairro" msg={errors.bairro?.message} />
                </div>
                <div>
                  <label htmlFor="campo-complemento" className="mb-1 block font-medium">
                    Complemento <span className="font-normal text-cinza-oliva">(opcional)</span>
                  </label>
                  <input id="campo-complemento" autoComplete="address-line2" className={entrada} {...register("complemento")} />
                </div>
              </div>
            </div>
          ) : (
            <fieldset id="campo-lojaId" className="space-y-3">
              <legend className="mb-1 font-medium">Escolha a loja</legend>
              {LOJAS.map((l) => (
                <label key={l.id} className={radioCartao(lojaId === l.id)}>
                  <input type="radio" value={l.id} className="size-5 accent-oliva" {...register("lojaId")} />
                  <span>
                    <span className="block font-medium">{l.cidade}</span>
                    <span className="text-sm text-cinza-oliva">{l.endereco ?? "Endereço a confirmar"}</span>
                  </span>
                </label>
              ))}
              <Erro id="erro-lojaId" msg={errors.lojaId?.message} />
            </fieldset>
          )}
        </section>

        <section aria-labelledby="b3" className="space-y-4">
          <h2 id="b3" className="text-h3 font-bold text-oliva">
            3 · Dia <Provisorio texto="Dias e horários de entrega são provisórios no protótipo." />
          </h2>
          <fieldset id="campo-data">
            <legend className="sr-only">Dia de {tipo === "entrega" ? "entrega" : "retirada"}</legend>
            <div className="flex flex-wrap gap-2">
              {datas.map((d) => (
                <label key={d} className={cn(radioCartao(watch("data") === d), "capitalize")}>
                  <input type="radio" value={d} className="sr-only" {...register("data")} />
                  {rotuloData(d)}
                </label>
              ))}
            </div>
            <Erro id="erro-data" msg={errors.data?.message} />
          </fieldset>
          {tipo === "entrega" && (
            <fieldset id="campo-janela">
              <legend className="mb-2 font-medium">Horário</legend>
              <div className="flex flex-wrap gap-2">
                {REGRAS.janelasDeEntrega.map((j) => (
                  <label key={j} className={radioCartao(watch("janela") === j)}>
                    <input type="radio" value={j} className="size-5 accent-oliva" {...register("janela")} />
                    {j}
                  </label>
                ))}
              </div>
              <Erro id="erro-janela" msg={errors.janela?.message} />
              <p className="mt-2 flex items-center gap-1.5 text-sm text-cinza-oliva">
                <Info aria-hidden className="size-4" /> Alguém precisa receber: é congelado.
              </p>
            </fieldset>
          )}
        </section>

        <section aria-labelledby="b4" className="space-y-4">
          <h2 id="b4" className="text-h3 font-bold text-oliva">
            4 · Pagamento <span className="text-base font-normal text-cinza-oliva">(simulado)</span>
          </h2>
          <fieldset id="campo-pagamento" className="flex flex-wrap gap-3">
            <legend className="sr-only">Forma de pagamento</legend>
            {FORMAS_DE_PAGAMENTO.map((f) => (
              <label key={f.id} className={radioCartao(watch("pagamento") === f.id)}>
                <input type="radio" value={f.id} className="size-5 accent-oliva" {...register("pagamento")} />
                {f.nome}
              </label>
            ))}
          </fieldset>
          <p className="text-sm text-cinza-oliva">Nenhum dado de pagamento é pedido nem cobrado.</p>
        </section>
      </form>

      <aside aria-label="Resumo do pedido" className="hidden lg:block">
        <div className="sticky top-24 space-y-4 rounded-[var(--radius-card)] border border-linha bg-papel p-5">
          <h2 className="text-h3 font-bold text-oliva">Resumo</h2>
          {resumo}
          <Link href="/cardapio" className="inline-flex min-h-11 items-center text-sm font-medium text-oliva underline underline-offset-4">
            Editar carrinho
          </Link>
          {botao}
          {bloqueado && (
            <p className="text-sm text-cinza-oliva">
              Falta {formatarPreco(r.faltaParaMinimoCentavos)} para o pedido mínimo <Provisorio />.
            </p>
          )}
        </div>
      </aside>

      {/* barra fixa (celular e tablet) */}
      <div className="h-24 lg:hidden" aria-hidden />
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-linha bg-papel/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-3xl items-center gap-3">
          <p className="tabular shrink-0">
            <span className="block text-xs text-cinza-oliva">Total</span>
            <span className="text-lg font-bold">{formatarPreco(r.totalCentavos)}</span>
          </p>
          <div className="flex-1">{botao}</div>
        </div>
        {bloqueado && (
          <p className="mx-auto mt-1 max-w-3xl text-center text-xs text-cinza-oliva">
            Falta {formatarPreco(r.faltaParaMinimoCentavos)} para o pedido mínimo.{" "}
            <Link href="/cardapio" className="underline">
              Voltar ao cardápio
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}
