import Link from "next/link";
import { BotaoCarrinho } from "@/features/carrinho/botao-carrinho";
import { Simbolo } from "./logo";

const LINKS = [
  { href: "/cardapio", rotulo: "Cardápio" },
  { href: "/monte-seu-kit", rotulo: "Monte seu kit" },
  { href: "/#lojas", rotulo: "Nossas lojas" },
  { href: "/#duvidas", rotulo: "Dúvidas" },
] as const;

export function Cabecalho() {
  return (
    <header className="sticky top-0 z-40 border-b border-linha/70 bg-creme/90 backdrop-blur supports-[backdrop-filter]:bg-creme/75">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 md:px-8 lg:px-12">
        <Link href="/" className="flex min-h-11 items-center gap-2.5" aria-label="Mesa Divina — página inicial">
          <Simbolo className="h-8 w-auto" />
          <span className="text-[0.95rem] leading-none tracking-[0.3em] uppercase">
            <span className="text-cobre-texto">Mesa</span> <span className="text-cinza-oliva">Divina</span>
          </span>
        </Link>
        <nav aria-label="Principal" className="flex items-center gap-1 lg:gap-2">
          {/* celular: só Cardápio + carrinho (os outros destinos estão na home e no rodapé) */}
          <Link
            href="/cardapio"
            className="inline-flex min-h-11 items-center rounded-full px-3 font-medium text-oliva hover:bg-salvia-claro lg:hidden"
          >
            Cardápio
          </Link>
          <ul className="hidden items-center gap-1 lg:flex">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="inline-flex min-h-11 items-center rounded-full px-4 font-medium text-oliva hover:bg-salvia-claro">
                  {l.rotulo}
                </Link>
              </li>
            ))}
          </ul>
          <BotaoCarrinho />
        </nav>
      </div>
    </header>
  );
}
