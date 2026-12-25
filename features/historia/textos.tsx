import Image from "next/image";
import Link from "next/link";
import { Fragment } from "react";
import { formatarPreco } from "@/lib/dinheiro";
import type { Produto } from "@/lib/catalogo/tipos";
import { cn } from "@/lib/utils";

/**
 * Textos das 4 cenas (HTML real, por cima do canvas). Os títulos surgem letra a letra com
 * o scroll ([data-letra]) e o resto vem em seguida ([data-surge]); ver historia.tsx.
 * Copy do storyboard, ajustada aos fatos do rótulo real (ingredientes, preparo, "assado, não frito"). Sem promessas de saúde.
 */

const cartao = "max-w-xl rounded-2xl bg-creme/85 p-5 backdrop-blur-sm md:bg-transparent md:p-0 md:backdrop-blur-none";
const botaoPrimario =
  "inline-flex min-h-12 items-center rounded-xl bg-oliva px-6 text-base font-semibold text-creme transition-colors hover:bg-oliva-escuro md:px-7 md:text-lg";
const botaoSecundario =
  "inline-flex min-h-12 items-center rounded-xl border-2 border-oliva px-6 text-base font-semibold text-oliva transition-colors hover:bg-oliva hover:text-creme md:px-7 md:text-lg";

function Sobretitulo({ children }: { children: string }) {
  return <p data-surge className="font-script text-4xl leading-none text-cobre md:text-5xl">{children}</p>;
}

/** Texto quebrado em letras para o scroll revelar; leitores de tela recebem a frase inteira. */
function Letras({ children }: { children: string }) {
  return (
    <>
      <span className="sr-only">{children}</span>
      <span aria-hidden>
        {children.split(" ").map((palavra, i) => (
          <Fragment key={i}>
            {i > 0 && " "}
            {/* inline-block na palavra: a linha nunca quebra no meio dela */}
            <span className="inline-block whitespace-nowrap">
              {[...palavra].map((letra, j) => (
                <span key={j} data-letra className="inline-block will-change-[opacity,transform]">
                  {letra}
                </span>
              ))}
            </span>
          </Fragment>
        ))}
      </span>
    </>
  );
}

export const TITULO_HOME = "Comida de verdade, pronta quando você precisar.";

export function TextoCena1() {
  return (
    <div className={cn(cartao, "text-center md:max-w-2xl")}>
      <Sobretitulo>do freezer</Sobretitulo>
      {/* o <h1> real fica em historia.tsx, sempre acessível */}
      <p aria-hidden className="mt-2 text-h1 font-extrabold text-oliva">
        <Letras>{TITULO_HOME}</Letras>
      </p>
      <p data-surge className="mt-4 text-cinza-oliva md:text-lg">
        Congelados artesanais com opções sem glúten, sem leite e sem açúcar. São José dos Campos e Guaratinguetá.
      </p>
      <div data-surge className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/cardapio" className={botaoPrimario}>
          Ver cardápio
        </Link>
        <Link href="/monte-seu-kit" className={botaoSecundario}>
          Monte seu kit
        </Link>
      </div>
    </div>
  );
}

export function TextoCena2({ ingredientes, foto }: { ingredientes: readonly string[]; foto?: string }) {
  const lista = ingredientes.map((i) => i.toLowerCase());
  const corpo = `${lista.slice(0, -1).join(", ")} e ${lista.at(-1)}.`;
  const frase = corpo.charAt(0).toUpperCase() + corpo.slice(1);
  return (
    <div className="grid w-full items-center gap-4 md:grid-cols-2 md:gap-14">
      {foto && (
        <Image
          data-surge
          src={foto}
          alt="Embalagem da Coxinha Lowcarb de Frango coberta de geada"
          width={1200}
          height={900}
          sizes="(min-width: 768px) 45vw, 90vw"
          className="mx-auto aspect-[4/3] max-h-[34svh] w-auto rounded-card object-cover shadow-quente md:max-h-none md:w-full"
        />
      )}
      <div className={cn(cartao, "md:max-w-md")}>
        <Sobretitulo>o que tem dentro</Sobretitulo>
        <h2 className="mt-2 text-h2 font-bold text-oliva">
          <Letras>{frase}</Letras>
        </h2>
        <p data-surge className="mt-3 text-cinza-oliva md:text-lg">Só isso. Ingredientes que você reconhece.</p>
        <a href="#destaques" data-surge className="mt-4 inline-flex min-h-11 items-center text-sm font-medium text-oliva underline underline-offset-4">
          Pular animação ▸
        </a>
      </div>
    </div>
  );
}

export function TextoCena3({ produto }: { produto: Produto }) {
  return (
    <div className={cn(cartao, "md:max-w-md")}>
      <Sobretitulo>para a mesa</Sobretitulo>
      <h2 className="mt-2 text-h2 font-bold text-oliva">
        <Letras>Do freezer para a air fryer, sem descongelar.</Letras>
      </h2>
      <p data-surge className="mt-3 text-cinza-oliva md:text-lg">180 °C por 15 minutos. Assada, não frita.</p>
      <Link
        data-surge
        href={`/produto/${produto.slug}`}
        className="mt-6 flex min-h-12 items-center justify-between gap-4 rounded-xl bg-oliva px-5 py-2 text-creme transition-colors hover:bg-oliva-escuro"
      >
        <span className="text-sm leading-tight font-semibold md:text-base">{produto.nome}</span>
        <span className="tabular shrink-0 font-bold">{formatarPreco(produto.precoCentavos)}</span>
      </Link>
      <p data-surge className="mt-2 text-xs text-cinza-oliva">Preço ilustrativo do protótipo.</p>
    </div>
  );
}

const CHIPS = [
  { selo: "sem-gluten", rotulo: "Sem glúten" },
  { selo: "sem-lactose", rotulo: "Sem lactose" },
  { selo: "sem-acucar", rotulo: "Sem açúcar" },
] as const;

export function TextoCena4() {
  return (
    <div className="max-w-2xl rounded-2xl bg-creme/85 p-5 backdrop-blur-sm md:p-0 md:bg-transparent md:backdrop-blur-none">
      <Sobretitulo>a escolha</Sobretitulo>
      <h2 className="mt-2 text-h2 font-bold text-oliva">
        <Letras>Escolha o seu. A gente entrega em São José dos Campos e Guaratinguetá.</Letras>
      </h2>
      <ul data-surge className="mt-5 flex flex-wrap gap-2 md:justify-center" aria-label="Atalhos do cardápio">
        {CHIPS.map((c) => (
          <li key={c.selo}>
            <Link
              href={`/cardapio?selos=${c.selo}`}
              className="inline-flex min-h-11 items-center rounded-full bg-salvia-claro px-4 text-sm font-medium text-oliva-escuro transition-colors hover:bg-salvia"
            >
              {c.rotulo}
            </Link>
          </li>
        ))}
      </ul>
      <div data-surge className="mt-6 flex flex-wrap gap-3 md:justify-center">
        <Link href="/cardapio" className={botaoPrimario}>
          Ver cardápio completo
        </Link>
        <Link href="/monte-seu-kit" className={botaoSecundario}>
          Monte seu kit
        </Link>
      </div>
    </div>
  );
}
