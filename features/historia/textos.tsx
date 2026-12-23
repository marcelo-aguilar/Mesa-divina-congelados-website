import Link from "next/link";
import { formatarPreco } from "@/lib/dinheiro";
import type { Produto } from "@/lib/catalogo/tipos";
import { cn } from "@/lib/utils";

/**
 * Textos das 4 cenas (HTML real, por cima do canvas). Copy do storyboard, ajustada aos fatos
 * do rótulo real (ingredientes, preparo, "assado, não frito"). Sem promessas de saúde.
 */

const cartao = "max-w-xl rounded-2xl bg-creme/85 p-5 backdrop-blur-sm md:bg-transparent md:p-0 md:backdrop-blur-none";
const botaoPrimario =
  "inline-flex min-h-12 items-center rounded-xl bg-oliva px-6 text-base font-semibold text-creme transition-colors hover:bg-oliva-escuro md:px-7 md:text-lg";
const botaoSecundario =
  "inline-flex min-h-12 items-center rounded-xl border-2 border-oliva px-6 text-base font-semibold text-oliva transition-colors hover:bg-oliva hover:text-creme md:px-7 md:text-lg";

function Sobretitulo({ children }: { children: string }) {
  return <p className="font-script text-4xl leading-none text-cobre md:text-5xl">{children}</p>;
}

export function TextoCena1() {
  return (
    <div className={cartao}>
      <Sobretitulo>do freezer</Sobretitulo>
      <h1 className="mt-2 text-h1 font-extrabold text-oliva">Comida de verdade, pronta quando você precisar.</h1>
      <p className="mt-4 text-cinza-oliva md:text-lg">
        Congelados artesanais com opções sem glúten, sem leite e sem açúcar. São José dos Campos e Guaratinguetá.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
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

export function TextoCena2({ ingredientes }: { ingredientes: readonly string[] }) {
  const lista = ingredientes.map((i) => i.toLowerCase());
  const corpo = `${lista.slice(0, -1).join(", ")} e ${lista.at(-1)}.`;
  const frase = corpo.charAt(0).toUpperCase() + corpo.slice(1);
  return (
    <div className={cn(cartao, "md:max-w-md")}>
      <Sobretitulo>o que tem dentro</Sobretitulo>
      <h2 className="mt-2 text-h2 font-bold text-oliva">{frase}</h2>
      <p className="mt-3 text-cinza-oliva md:text-lg">Só isso. Ingredientes que você reconhece.</p>
      <a href="#destaques" className="mt-4 inline-flex min-h-11 items-center text-sm font-medium text-oliva underline underline-offset-4">
        Pular animação ▸
      </a>
    </div>
  );
}

export function TextoCena3({ produto }: { produto: Produto }) {
  return (
    <div className={cn(cartao, "md:max-w-md")}>
      <Sobretitulo>para a mesa</Sobretitulo>
      <h2 className="mt-2 text-h2 font-bold text-oliva">Do freezer para a air fryer, sem descongelar.</h2>
      <p className="mt-3 text-cinza-oliva md:text-lg">180 °C por 15 minutos. Assada, não frita.</p>
      <Link
        href={`/produto/${produto.slug}`}
        className="mt-6 flex min-h-12 items-center justify-between gap-4 rounded-xl bg-oliva px-5 py-2 text-creme transition-colors hover:bg-oliva-escuro"
      >
        <span className="text-sm leading-tight font-semibold md:text-base">{produto.nome}</span>
        <span className="tabular shrink-0 font-bold">{formatarPreco(produto.precoCentavos)}</span>
      </Link>
      <p className="mt-2 text-xs text-cinza-oliva">Preço ilustrativo do protótipo.</p>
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
        Escolha o seu. A gente entrega em São José dos Campos e Guaratinguetá.
      </h2>
      <ul className="mt-5 flex flex-wrap gap-2 md:justify-center" aria-label="Atalhos do cardápio">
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
      <div className="mt-6 flex flex-wrap gap-3 md:justify-center">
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
