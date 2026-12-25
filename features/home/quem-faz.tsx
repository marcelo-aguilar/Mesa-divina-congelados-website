import { Camera } from "lucide-react";
import Image from "next/image";
import { QUEM_FAZ } from "@/config/loja";
import { SimboloTracado } from "./simbolo-tracado";

/** Fatos dos rótulos e perfis da marca (docs/fase-1a/01-auditoria-marca.md). */
const PROVAS = [
  { titulo: "Feito à mão", texto: "É assim que a Mesa Divina prepara os congelados." },
  { titulo: "Ingrediente de verdade", texto: "O rótulo traz nomes que você reconhece." },
];

/** "Quem faz": o rosto e a voz da dona ao lado da impressão digital do logo. */
export function SecaoQuemFaz() {
  const { nome, papel, foto, frase } = QUEM_FAZ;
  return (
    <section id="quem-faz" aria-labelledby="titulo-quem-faz" className="scroll-mt-16 overflow-hidden bg-oliva-escuro text-creme">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 md:px-8 lg:grid-cols-2 lg:gap-20 lg:px-12 lg:py-28">
        <SimboloTracado className="mx-auto max-w-md lg:max-w-none" />
        <div>
          <p className="font-script text-4xl leading-none text-cobre-claro md:text-5xl">quem faz</p>
          <h2 id="titulo-quem-faz" className="mt-3 text-h1 font-extrabold">
            Tem a digital de alguém em cada prato.
          </h2>
          <dl className="mt-8 grid gap-6 sm:grid-cols-2">
            {PROVAS.map((p) => (
              <div key={p.titulo} className="border-t-2 border-cobre-claro/60 pt-3">
                <dt className="font-semibold">{p.titulo}</dt>
                <dd className="mt-1 text-creme/80">{p.texto}</dd>
              </div>
            ))}
          </dl>
          <figure className="mt-10 flex items-center gap-5 sm:gap-7">
            {foto ? (
              <Image src={foto} alt={nome} width={320} height={400} sizes="160px" className="aspect-[4/5] w-28 shrink-0 rounded-card object-cover sm:w-40" />
            ) : (
              <div className="flex aspect-[4/5] w-28 shrink-0 flex-col items-center justify-center gap-2 rounded-card border-2 border-dashed border-salvia/50 bg-creme/5 p-3 text-center text-sm text-salvia sm:w-40">
                <Camera aria-hidden className="size-6" />
                Sua foto aqui
              </div>
            )}
            <div>
              {frase ? (
                <blockquote className="text-h3 font-medium">“{frase}”</blockquote>
              ) : (
                <p className="rounded-xl border-2 border-dashed border-salvia/50 bg-creme/5 px-4 py-3 text-salvia">
                  Aqui entra a sua história, com as suas palavras.
                </p>
              )}
              <figcaption className="mt-4">
                <span className="block font-semibold">{nome}</span>
                <span className="text-salvia">{papel}</span>
              </figcaption>
            </div>
          </figure>
        </div>
      </div>
    </section>
  );
}
