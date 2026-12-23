import Link from "next/link";
import { Simbolo } from "./logo";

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
        <nav aria-label="Principal">
          <Link
            href="/cardapio"
            className="inline-flex min-h-11 items-center rounded-full bg-oliva px-5 font-medium text-creme transition-colors hover:bg-oliva-escuro"
          >
            Cardápio
          </Link>
        </nav>
      </div>
    </header>
  );
}
