import Link from "next/link";

/** Texto da cena 1 (HTML real, por cima do canvas). Copy do storyboard, sem promessas de saúde. */
export function TextoCena1() {
  return (
    <div className="max-w-xl rounded-2xl bg-creme/80 p-5 backdrop-blur-sm md:bg-transparent md:p-0 md:backdrop-blur-none">
      <p className="font-script text-4xl leading-none text-cobre md:text-5xl">do freezer</p>
      <h1 className="mt-2 text-h1 font-extrabold text-oliva">Comida de verdade, pronta quando você precisar.</h1>
      <p className="mt-4 text-cinza-oliva md:text-lg">
        Congelados artesanais com opções sem glúten, sem leite e sem açúcar. São José dos Campos e Guaratinguetá.
      </p>
      <Link
        href="/cardapio"
        className="mt-6 inline-flex min-h-12 items-center rounded-xl bg-oliva px-7 text-lg font-semibold text-creme transition-colors hover:bg-oliva-escuro"
      >
        Ver cardápio
      </Link>
    </div>
  );
}
