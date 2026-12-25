import { MapPin, MessageCircle } from "lucide-react";
import Link from "next/link";
import { Provisorio } from "@/components/site/provisorio";
import { KITS, LOJAS } from "@/config/loja";
import { Freezer } from "@/features/kit/freezer";
import { amostraDeVagas } from "@/features/kit/visual";
import { CATEGORIAS } from "@/lib/catalogo/tipos";
import { linkWhatsapp } from "@/lib/whatsapp";
import { Duvidas } from "./duvidas";

const titulo = "text-h2 font-bold text-oliva";
const sobre = "font-script text-3xl leading-none text-cobre md:text-4xl";

export function SecaoKits() {
  const categorias = CATEGORIAS.filter((c) => (KITS.categoriasPermitidas as readonly string[]).includes(c.id)).map((c) => c.nome.toLowerCase());
  return (
    <section id="kits" aria-labelledby="titulo-kits" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-16 md:px-8 lg:px-12">
      <p className={sobre}>para a semana</p>
      <h2 id="titulo-kits" className={titulo}>
        Seu freezer cheio do que você gosta
      </h2>
      <p className="mt-2 text-cinza-oliva">
        Monte um kit com os pratos que quiser. Vale para {categorias.join(" e ")}. <Provisorio texto="Tamanhos, descontos e categorias dos kits são provisórios no protótipo." />
      </p>
      <ul className="mt-6 grid gap-4 sm:grid-cols-3">
        {KITS.tamanhos.map((t) => (
          <li key={t.quantidade} className="flex flex-col justify-end rounded-[var(--radius-card)] border border-linha bg-papel p-6">
            <Freezer mini tamanho={t.quantidade} vagas={amostraDeVagas(t.quantidade)} className="mb-5" />
            <p className="text-3xl font-extrabold text-oliva">Kit {t.quantidade}</p>
            <p className="mt-1 text-cinza-oliva">
              {t.quantidade} pratos · <strong className="text-sucesso">{t.descontoPercentual}% off</strong>
            </p>
            <Link
              href={`/monte-seu-kit?tamanho=${t.quantidade}`}
              className="mt-5 inline-flex min-h-12 items-center justify-center rounded-xl bg-oliva font-semibold text-creme hover:bg-oliva-escuro"
            >
              Montar kit {t.quantidade}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

const PASSOS = [
  { n: 1, titulo: "Escolha os pratos", texto: "Avulsos ou em kit." },
  { n: 2, titulo: "Receba ou retire", texto: "Entrega na cidade ou retirada na loja." },
  { n: 3, titulo: "Guarde no freezer", texto: "A −18 °C, como indica o rótulo." },
  { n: 4, titulo: "Aqueça e coma", texto: "Air fryer ou forno, sem descongelar." },
];

export function SecaoComoFunciona() {
  return (
    <section id="como-funciona" aria-labelledby="titulo-como" className="scroll-mt-20 bg-salvia-claro">
      <div className="mx-auto max-w-7xl px-5 py-16 md:px-8 lg:px-12">
        <h2 id="titulo-como" className={titulo}>
          Como funciona
        </h2>
        <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PASSOS.map((p) => (
            <li key={p.n} className="flex gap-4">
              <span aria-hidden className="flex size-11 shrink-0 items-center justify-center rounded-full bg-oliva text-lg font-bold text-creme">
                {p.n}
              </span>
              <div>
                <p className="font-semibold text-tinta">{p.titulo}</p>
                <p className="text-cinza-oliva">{p.texto}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function SecaoDuvidasELojas() {
  const whatsapp = linkWhatsapp("Olá! Vim pelo site da Mesa Divina.");
  return (
    <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 md:px-8 lg:grid-cols-2 lg:px-12">
      <section id="duvidas" aria-labelledby="titulo-duvidas" className="scroll-mt-20">
        <h2 id="titulo-duvidas" className={titulo}>
          Dúvidas
        </h2>
        <Duvidas />
      </section>
      <section id="lojas" aria-labelledby="titulo-lojas" className="scroll-mt-20">
        <h2 id="titulo-lojas" className={titulo}>
          Nossas lojas
        </h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          {LOJAS.map((l) => {
            const mapa = l.endereco ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${l.endereco}, ${l.cidade} - ${l.uf}`)}` : null;
            const wa = l.whatsapp ? whatsapp : null;
            return (
              <li key={l.id} className="rounded-[var(--radius-card)] border border-linha bg-papel p-5">
                <p className="text-lg font-semibold text-tinta">{l.cidade}</p>
                <p className="mt-1 text-cinza-oliva">
                  {l.endereco ?? (
                    <>
                      Endereço a confirmar <Provisorio texto="Endereço ainda não confirmado pela Mesa Divina." />
                    </>
                  )}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {mapa && (
                    <a href={mapa} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border-2 border-oliva px-4 text-sm font-semibold text-oliva">
                      <MapPin aria-hidden className="size-4" /> Como chegar
                    </a>
                  )}
                  {wa && (
                    <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-oliva px-4 text-sm font-semibold text-creme">
                      <MessageCircle aria-hidden className="size-4" /> WhatsApp
                    </a>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
