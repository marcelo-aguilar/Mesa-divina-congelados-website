import { ArrowRight, Circle } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Calculadora } from "@/features/apresentacao/calculadora";
import { Comparacao } from "@/features/apresentacao/comparacao";
import { PosterCena } from "@/features/historia/poster-cena";

/** Página só para apresentar o projeto à dona. Fora do menu, do rodapé e dos buscadores. */
export const metadata: Metadata = {
  title: "Apresentação",
  description: "O site da Mesa Divina, por dentro.",
  robots: { index: false, follow: false },
};

const primario = "inline-flex min-h-12 items-center gap-2 rounded-xl bg-oliva px-6 font-semibold text-creme transition-colors hover:bg-oliva-escuro md:text-lg";
const secundario = "inline-flex min-h-12 items-center rounded-xl border-2 border-oliva px-6 font-semibold text-oliva transition-colors hover:bg-oliva hover:text-creme md:text-lg";
const miolo = "mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-24";

/** Só o que o protótipo já faz. */
const JA_FAZ = [
  { titulo: "O cardápio responde por você", texto: "Ingredientes, alergênicos, preparo e tabela nutricional em cada prato. O cliente filtra por sem glúten, sem lactose e sem açúcar." },
  { titulo: "A conta sai pronta", texto: "Desconto do kit, frete da cidade e pedido mínimo calculados na hora, sem somar à mão." },
  { titulo: "A entrega já vem combinada", texto: "O CEP diz se a região é atendida. O cliente escolhe o dia e o horário, ou retira na loja." },
  { titulo: "Um convite a pedidos maiores", texto: "O freezer de 5, 10 ou 15 pratos convida o cliente a completar o kit." },
];

const VEJA = [
  { href: "/", titulo: "A abertura", texto: "Role devagar e veja os alimentos descongelarem." },
  { href: "/monte-seu-kit", titulo: "O freezer", texto: "Monte um kit de 5 e veja a porta fechar." },
  { href: "/#quem-faz", titulo: "O seu lugar", texto: "A digital do logo se desenha ao lado do seu nome." },
];

const DE_VOCE = [
  "Fotos dos pratos prontos",
  "Preços, descontos, frete e pedido mínimo de verdade",
  "Rótulos, para conferir selos e alergênicos",
  "Endereço da loja de Guaratinguetá",
  "Sua foto e a sua história",
];
const DO_SITE = ["Pedidos chegando para você (hoje eles são simulados)", "Pagamento de verdade", "Endereço próprio e o site aparecendo no Google"];

function Lista({ titulo, itens }: { titulo: string; itens: readonly string[] }) {
  return (
    <div className="rounded-[var(--radius-card)] bg-creme/5 p-6 md:p-8">
      <h3 className="text-h3 font-bold">{titulo}</h3>
      <ul className="mt-4 space-y-3">
        {itens.map((i) => (
          <li key={i} className="flex gap-3">
            <Circle aria-hidden className="mt-1.5 size-4 shrink-0 text-cobre-claro" />
            {i}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Apresentacao() {
  return (
    <>
      <section className="relative isolate flex min-h-[calc(100svh-4rem)] items-center justify-center overflow-hidden px-5 py-16">
        <div className="absolute inset-0 -z-10">
          <PosterCena />
        </div>
        <div className="max-w-2xl rounded-2xl bg-creme/85 p-5 text-center backdrop-blur-sm md:bg-transparent md:backdrop-blur-none">
          <p className="font-script text-4xl leading-none text-cobre md:text-5xl">para a Patricia</p>
          <h1 className="mt-3 text-h1 font-extrabold text-oliva">Sua loja, aberta a qualquer hora.</h1>
          <p className="mt-4 text-cinza-oliva md:text-lg">Um protótipo feito com o logo, os rótulos e os produtos da Mesa Divina. Já dá para navegar, montar kit e simular um pedido.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/" className={primario}>
              Entrar na loja <ArrowRight aria-hidden className="size-5" />
            </Link>
            <a href="#comparacao" className={secundario}>
              Ver a diferença
            </a>
          </div>
        </div>
      </section>

      <section id="comparacao" aria-labelledby="titulo-comparacao" className="scroll-mt-16 bg-salvia-claro/60">
        <div className={miolo}>
          <h2 id="titulo-comparacao" className="mx-auto mb-12 max-w-2xl text-center text-h2 font-bold text-oliva">
            O mesmo pedido, de dois jeitos
          </h2>
          <Comparacao />
        </div>
      </section>

      <section aria-labelledby="titulo-tempo" className={miolo}>
        <h2 id="titulo-tempo" className="text-h2 font-bold text-oliva">
          Quanto tempo a conversa leva?
        </h2>
        <p className="mt-2 mb-8 text-cinza-oliva md:text-lg">Mude para os seus números. Os que estão aqui são só um ponto de partida.</p>
        <Calculadora />
      </section>

      <section aria-labelledby="titulo-ja-faz" className={`${miolo} pt-0 md:pt-0`}>
        <h2 id="titulo-ja-faz" className="text-h2 font-bold text-oliva">
          O que ele já faz
        </h2>
        <dl className="mt-8 grid gap-x-14 gap-y-8 md:grid-cols-2">
          {JA_FAZ.map((i) => (
            <div key={i.titulo} className="border-t-2 border-cobre pt-4">
              <dt className="text-h3 font-bold text-tinta">{i.titulo}</dt>
              <dd className="mt-2 text-cinza-oliva">{i.texto}</dd>
            </div>
          ))}
        </dl>
        <h2 className="mt-20 text-h2 font-bold text-oliva">Experimente agora</h2>
        <ul className="mt-8 grid gap-4 md:grid-cols-3">
          {VEJA.map((v) => (
            <li key={v.href}>
              <Link href={v.href} className="group flex h-full flex-col rounded-[var(--radius-card)] border-2 border-linha bg-papel p-6 transition-colors hover:border-oliva">
                <span className="flex items-center justify-between text-h3 font-bold text-oliva">
                  {v.titulo} <ArrowRight aria-hidden className="size-5 transition-transform group-hover:translate-x-1" />
                </span>
                <span className="mt-2 text-cinza-oliva">{v.texto}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="titulo-falta" className="bg-oliva-escuro text-creme">
        <div className={miolo}>
          <h2 id="titulo-falta" className="text-h2 font-bold">
            O que falta para abrir de verdade
          </h2>
          <p className="mt-2 text-creme/80 md:text-lg">O caminho está desenhado. Estas são as peças que faltam.</p>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            <Lista titulo="Vem de você" itens={DE_VOCE} />
            <Lista titulo="Falta construir" itens={DO_SITE} />
          </div>
        </div>
      </section>
    </>
  );
}
