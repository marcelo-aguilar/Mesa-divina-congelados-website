"use client";

import { RotateCcw } from "lucide-react";
import Image from "next/image";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/** Conversa de exemplo, escrita para a apresentação. Não reproduz mensagens de clientes reais. */
const CONVERSA: readonly { de: "cliente" | "loja"; texto: string }[] = [
  { de: "cliente", texto: "Oi! Quais marmitas vocês têm hoje?" },
  { de: "loja", texto: "Oi! Já te mando o cardápio 😊" },
  { de: "cliente", texto: "Quais são sem lactose?" },
  { de: "loja", texto: "A de carne, a de frango e o escondidinho." },
  { de: "cliente", texto: "Quanto fica se eu levar 5?" },
  { de: "loja", texto: "Um minutinho, vou somar aqui." },
  { de: "cliente", texto: "Entrega no Jardim Satélite?" },
  { de: "loja", texto: "Entrego sim! Me passa o endereço?" },
  { de: "cliente", texto: "Rua Exemplo, 10. Dá pra ser quinta?" },
  { de: "loja", texto: "Quinta de manhã ou à tarde?" },
  { de: "cliente", texto: "De manhã. Aceita Pix?" },
  { de: "loja", texto: "Aceito! Te mando a chave." },
];

const TELAS = [
  { src: "/images/apresentacao/1-cardapio.webp", legenda: "Escolhe pelo cardápio, com selos e preços" },
  { src: "/images/apresentacao/2-kit.webp", legenda: "Enche o freezer; o desconto entra sozinho" },
  { src: "/images/apresentacao/3-entrega.webp", legenda: "Informa o CEP e escolhe dia e horário" },
  { src: "/images/apresentacao/4-pronto.webp", legenda: "Pedido completo, com itens, total e entrega" },
] as const;

const MENSAGENS_POR_TELA = CONVERSA.length / TELAS.length;

function Celular({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-[19rem] rounded-[2.4rem] bg-tinta p-2.5 shadow-quente">
      <div className="relative aspect-[1/2] overflow-hidden rounded-[1.9rem] bg-papel">{children}</div>
    </div>
  );
}

/** O mesmo pedido, lado a lado: pela conversa e pelo site. Começa ao entrar na tela. */
export function Comparacao() {
  const raiz = useRef<HTMLDivElement>(null);
  // sem JavaScript ou com movimento reduzido, mostra tudo já concluído
  const [passo, setPasso] = useState<number>(CONVERSA.length);
  const [rodada, setRodada] = useState(0);

  useEffect(() => {
    const el = raiz.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let relogio = 0;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        obs.disconnect();
        let n = 0;
        setPasso(0);
        relogio = window.setInterval(() => {
          n += 1;
          setPasso(n);
          if (n >= CONVERSA.length) window.clearInterval(relogio);
        }, 900);
      },
      { threshold: 0.35 },
    );
    obs.observe(el);
    return () => {
      obs.disconnect();
      window.clearInterval(relogio);
    };
  }, [rodada]);

  const tela = Math.min(Math.floor(Math.max(passo - 1, 0) / MENSAGENS_POR_TELA), TELAS.length - 1);
  const fim = passo >= CONVERSA.length;

  return (
    <div ref={raiz} data-comparacao={fim ? "fim" : "andando"}>
      <div className="grid gap-12 md:grid-cols-2">
        <section aria-labelledby="titulo-conversa">
          <h3 id="titulo-conversa" className="text-center text-h3 font-bold text-oliva">
            Pela conversa
          </h3>
          <p className="mt-1 mb-5 text-center text-cinza-oliva">
            <strong className="tabular text-2xl text-cobre-texto">{passo}</strong> mensagens
          </p>
          <Celular>
            <div className="flex h-full flex-col justify-end gap-2 bg-[#ece5d6] p-3">
              <ol className="flex flex-col gap-2">
                {CONVERSA.map((m, i) => (
                  <li
                    key={m.texto}
                    className={cn(
                      "max-w-[84%] rounded-2xl px-3 py-1.5 text-sm leading-snug shadow-sm",
                      m.de === "loja" ? "self-end rounded-br-sm bg-salvia-claro" : "self-start rounded-bl-sm bg-papel",
                      i < passo ? "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2" : "hidden",
                    )}
                  >
                    <span className="sr-only">{m.de === "loja" ? "Loja: " : "Cliente: "}</span>
                    {m.texto}
                  </li>
                ))}
              </ol>
            </div>
          </Celular>
          <p className="mx-auto mt-5 max-w-[19rem] text-center text-cinza-oliva">Você responde, soma, confere o endereço e anota.</p>
        </section>

        <section aria-labelledby="titulo-site">
          <h3 id="titulo-site" className="text-center text-h3 font-bold text-oliva">
            Pelo site
          </h3>
          <p className="mt-1 mb-5 text-center text-cinza-oliva">
            <strong className="tabular text-2xl text-sucesso">0</strong> mensagens
          </p>
          <Celular>
            {TELAS.map((t, i) => (
              <Image
                key={t.src}
                src={t.src}
                alt={i === tela ? t.legenda : ""}
                aria-hidden={i !== tela}
                fill
                sizes="304px"
                className={cn("object-cover object-top transition-opacity duration-500", i === tela ? "opacity-100" : "opacity-0")}
              />
            ))}
          </Celular>
          <p className="mx-auto mt-5 max-w-[19rem] text-center text-cinza-oliva">{TELAS[tela].legenda}.</p>
        </section>
      </div>
      <div className="mt-8 flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={() => setRodada((r) => r + 1)}
          className={cn("inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-oliva px-5 font-semibold text-oliva transition-opacity hover:bg-oliva hover:text-creme", !fim && "invisible opacity-0")}
        >
          <RotateCcw aria-hidden className="size-4" /> Ver de novo
        </button>
        <p className="text-center text-sm text-cinza-oliva">Conversa de exemplo, criada para esta página. As telas são do próprio site.</p>
      </div>
    </div>
  );
}
