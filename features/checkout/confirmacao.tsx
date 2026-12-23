"use client";

import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useSyncExternalStore } from "react";
import { formatarPreco } from "@/lib/dinheiro";
import { linkWhatsapp } from "@/lib/whatsapp";
import { CHAVE_PEDIDO, type PedidoSimulado } from "./pedido";

const dataLonga = new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "2-digit", month: "2-digit" });
const rotuloData = (iso: string) => {
  const [a, m, d] = iso.split("-").map(Number);
  return dataLonga.format(new Date(a, m - 1, d));
};

const semInscricao = () => () => {};

export function Confirmacao() {
  const numero = useSearchParams().get("pedido") ?? "";
  // lê o pedido guardado no sessionStorage (só existe no navegador de quem confirmou)
  const bruto = useSyncExternalStore(semInscricao, () => sessionStorage.getItem(CHAVE_PEDIDO + numero), () => undefined);
  if (bruto === undefined) return <p className="py-16 text-center text-cinza-oliva">Carregando…</p>;
  if (!bruto) {
    return (
      <div className="py-16 text-center">
        <h1 className="text-h2 font-bold text-oliva">Nenhum pedido encontrado</h1>
        <Link href="/cardapio" className="mt-6 inline-flex min-h-12 items-center rounded-xl bg-oliva px-6 font-semibold text-creme">
          Ver cardápio
        </Link>
      </div>
    );
  }
  const p = JSON.parse(bruto) as PedidoSimulado;
  const rec = p.recebimento;
  const whatsapp = linkWhatsapp(`Olá! Fiz o pedido ${p.numero} pelo site (simulação).`);
  return (
    <div className="space-y-8">
      <div className="text-center">
        <CheckCircle2 aria-hidden className="mx-auto size-14 text-sucesso" />
        <h1 className="mt-3 text-h2 font-bold text-oliva">Pedido simulado {p.numero}</h1>
        <p className="mt-2 text-lg first-letter:uppercase">
          {rotuloData(rec.data)} · {rec.tipo === "entrega" ? `${rec.janela} · Entrega` : "Retirada na loja"}
        </p>
        <p className="text-cinza-oliva">
          {rec.tipo === "entrega" ? `${rec.endereco}, ${rec.cidade}` : `${rec.loja} · ${rec.endereco ?? "endereço a confirmar"}`}
        </p>
      </div>
      <div className="rounded-[var(--radius-card)] border border-linha bg-papel p-5">
        <ul className="divide-y divide-linha">
          {p.linhas.map((l) => (
            <li key={l.nome} className="flex justify-between gap-2 py-2">
              <span>
                {l.quantidade}× {l.nome}
              </span>
              <span className="tabular">{formatarPreco(l.totalCentavos)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-3 space-y-1 border-t border-linha pt-3">
          <div className="flex justify-between text-sm">
            <dt>Frete</dt>
            <dd className="tabular">{p.freteCentavos === 0 ? "grátis" : formatarPreco(p.freteCentavos)}</dd>
          </div>
          <div className="flex justify-between text-lg font-bold">
            <dt>Total</dt>
            <dd className="tabular">{formatarPreco(p.totalCentavos)}</dd>
          </div>
          <div className="flex justify-between text-sm text-cinza-oliva">
            <dt>Pagamento</dt>
            <dd>{p.pagamento} (simulado)</dd>
          </div>
        </dl>
      </div>
      <div className="rounded-[var(--radius-card)] bg-salvia-claro p-5">
        <p className="font-semibold">Ao receber: guarde no freezer.</p>
        <p className="mt-1 text-sm">Os salgados vão do freezer direto para a air fryer, sem descongelar. O preparo de cada prato está na ficha do produto.</p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        {whatsapp && (
          <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 flex-1 items-center justify-center rounded-xl bg-oliva px-5 font-semibold text-creme">
            Falar com a loja no WhatsApp
          </a>
        )}
        <Link href="/" className="inline-flex min-h-12 flex-1 items-center justify-center rounded-xl border-2 border-oliva px-5 font-semibold text-oliva">
          Voltar ao início
        </Link>
      </div>
      <p className="text-center text-sm text-cinza-oliva">Simulação: nada foi cobrado nem enviado.</p>
    </div>
  );
}
