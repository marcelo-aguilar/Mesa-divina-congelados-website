import { LOJAS } from "@/config/loja";
import { AvisoIlustrativo } from "./aviso-ilustrativo";

export function Rodape() {
  return (
    <footer className="mt-24 bg-oliva-escuro text-creme">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-3 md:px-8 lg:px-12">
        <div>
          <p className="text-sm tracking-[0.3em] uppercase">
            <span className="text-cobre-claro">Mesa</span> Divina
          </p>
          <p className="mt-3 max-w-xs text-creme/80">
            Congelados saudáveis feitos à mão, com opções sem glúten, sem leite e sem açúcar.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-semibold tracking-[0.2em] text-salvia uppercase">Nossas lojas</h2>
          <ul className="mt-3 space-y-3">
            {LOJAS.map((loja) => (
              <li key={loja.id}>
                <p className="font-medium">{loja.cidade}</p>
                <p className="text-creme/80">{loja.endereco ?? "Endereço a confirmar"}</p>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-semibold tracking-[0.2em] text-salvia uppercase">Siga</h2>
          <ul className="mt-3 space-y-2">
            <li>
              <a className="inline-flex min-h-11 items-center underline underline-offset-4" href="https://www.instagram.com/mesadivinacongelados/" rel="noopener" target="_blank">
                @mesadivinacongelados
              </a>
            </li>
            <li>
              <a className="inline-flex min-h-11 items-center underline underline-offset-4" href="https://www.instagram.com/mesadivinasjc/" rel="noopener" target="_blank">
                @mesadivinasjc
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-creme/15">
        <AvisoIlustrativo className="mx-auto max-w-7xl px-5 py-5 text-creme/75 md:px-8 lg:px-12" />
      </div>
    </footer>
  );
}
