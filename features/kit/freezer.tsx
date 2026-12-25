import { Simbolo } from "@/components/site/logo";
import { PRATOS_POR_GAVETA } from "@/lib/kit/montagem";
import { cn } from "@/lib/utils";
import type { VisualPote } from "./visual";

export interface Vaga {
  chave: string;
  visual: VisualPote;
  /** Nome completo do prato (para o botão de tirar). */
  nome?: string;
  produtoId?: string;
}

/** Embalagem de frente: marmita com cinta de papel ou pote de caldo com tampa. */
function Pote({ visual, mini }: { visual: VisualPote; mini?: boolean }) {
  const pote = visual.forma === "pote";
  return (
    <span aria-hidden className="relative flex h-full w-full flex-col items-center justify-end drop-shadow-[0_3px_3px_rgb(38_48_26/0.35)]">
      {/* tampa */}
      <span className={cn("h-[9%] shrink-0 rounded-t-md bg-gradient-to-b from-white to-[#cfdbe0]", pote ? "w-full" : "w-[94%]")} />
      <span
        className="relative flex min-h-0 w-full flex-1 flex-col items-center gap-[4%] overflow-hidden pt-[10%] text-creme"
        style={{
          backgroundColor: visual.cor,
          clipPath: pote ? "polygon(3% 0, 97% 0, 86% 100%, 14% 100%)" : undefined,
          borderRadius: pote ? undefined : "0 0 0.4rem 0.4rem",
        }}
      >
        {!mini && (
          <>
            <Simbolo className="h-[22%] w-auto opacity-90 brightness-0 invert" />
            <span lang="pt-BR" className={cn("text-center text-[0.625rem] leading-[1.1] font-semibold", pote ? "w-[74%]" : "w-[90%]")}>
              {visual.rotulo}
            </span>
          </>
        )}
        {/* brilho do plástico e geada nas bordas */}
        <span className="absolute inset-0 bg-[linear-gradient(100deg,rgb(255_255_255/0.4)_0%,transparent_22%,transparent_80%,rgb(255_255_255/0.2)_100%)]" />
        <span className="absolute inset-0 bg-[radial-gradient(ellipse_at_10%_0%,rgb(240_248_251/0.75),transparent_38%),radial-gradient(ellipse_at_95%_8%,rgb(240_248_251/0.6),transparent_30%)]" />
      </span>
    </span>
  );
}

interface Props {
  tamanho: number;
  vagas: readonly Vaga[];
  /** Fecha a porta de vidro (kit completo). */
  fechado?: boolean;
  /** Se existir, cada pote vira um botão que o tira do freezer. */
  aoTirar?: (produtoId: string) => void;
  /** Versão pequena e decorativa, para cartões. */
  mini?: boolean;
  className?: string;
}

/** Freezer da marca visto de frente: uma gaveta a cada 5 pratos. Só HTML e CSS, sem WebGL. */
export function Freezer({ tamanho, vagas, fechado = false, aoTirar, mini = false, className }: Props) {
  const gavetas = Math.ceil(tamanho / PRATOS_POR_GAVETA);
  return (
    <div
      data-freezer={fechado ? "fechado" : "aberto"}
      aria-hidden={mini || undefined}
      className={cn("relative bg-gradient-to-br from-[#536234] to-oliva-escuro shadow-quente", mini ? "rounded-2xl p-1.5" : "rounded-[1.75rem] p-3", className)}
    >
      <div className="relative [perspective:1100px]">
        <div
          className={cn(
            "relative space-y-1.5 overflow-hidden bg-[linear-gradient(#f7fcfe,#c9dce4_55%,#a9c0cb)] shadow-[inset_0_0_22px_rgb(255_255_255/0.95),inset_0_6px_14px_rgb(61_90_105/0.35)]",
            mini ? "rounded-xl p-1.5" : "rounded-[1.1rem] p-2.5",
          )}
        >
          {/* luz interna: acende mais forte quando o kit completa */}
          <span
            aria-hidden
            className={cn(
              "pointer-events-none absolute inset-x-0 top-0 h-24 bg-[radial-gradient(ellipse_at_50%_0%,#fff,transparent_70%)] transition-opacity duration-700",
              fechado ? "opacity-100" : "opacity-60",
            )}
          />
          {Array.from({ length: gavetas }, (_, g) => (
            <div key={g} className={cn("relative", mini ? "h-14" : "h-[6.75rem] [@media(max-height:820px)]:h-[5.25rem]")}>
              <ul className={cn("absolute inset-0 grid grid-cols-5 items-end px-1 pb-1", mini ? "gap-1" : "gap-1.5")}>
                {Array.from({ length: PRATOS_POR_GAVETA }, (_, i) => {
                  const vaga = vagas[g * PRATOS_POR_GAVETA + i];
                  const forma = "block h-full w-full";
                  if (!vaga)
                    return (
                      <li key={`vazia-${i}`} aria-hidden className="h-[86%] rounded-md border-2 border-dashed border-[#7d99a7]/55 bg-white/20" />
                    );
                  return (
                    <li key={vaga.chave} data-pote={mini ? undefined : vaga.chave} className="h-[92%]">
                      {aoTirar && vaga.produtoId ? (
                        <button
                          type="button"
                          disabled={fechado}
                          onClick={() => aoTirar(vaga.produtoId!)}
                          title={`Tirar ${vaga.nome}`}
                          aria-label={`Tirar ${vaga.nome} do freezer`}
                          className={cn(forma, "transition-transform duration-200 enabled:cursor-pointer enabled:hover:-translate-y-2")}
                        >
                          <Pote visual={vaga.visual} />
                        </button>
                      ) : (
                        <span className={forma}>
                          <Pote visual={vaga.visual} mini={mini} />
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
              {/* frente translúcida da gaveta, com puxador */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-0 bottom-0 flex h-[30%] items-start justify-center rounded-md border-t-2 border-white/90 bg-gradient-to-b from-white/45 to-[#dcebf1]/70 shadow-[0_2px_5px_rgb(61_90_105/0.35)]"
              >
                <span className={cn("mt-1 rounded-full bg-white/90 shadow-sm", mini ? "h-1 w-8" : "h-1.5 w-16")} />
              </span>
            </div>
          ))}
        </div>
        {/* porta de vidro: gira para fechar quando o kit completa */}
        {!mini && (
          <div
            aria-hidden
            className={cn(
              "pointer-events-none absolute -inset-1 origin-left rounded-[1.3rem] border-[6px] border-oliva transition-[transform,opacity] duration-700 ease-gaveta",
              "bg-[linear-gradient(115deg,rgb(255_255_255/0.35)_0%,transparent_24%,rgb(255_255_255/0.2)_38%,transparent_50%,rgb(232_240_243/0.25)_100%)] shadow-[inset_0_0_14px_rgb(255_255_255/0.8)]",
              fechado ? "opacity-100 [transform:rotateY(0deg)]" : "opacity-0 [transform:rotateY(-100deg)]",
            )}
          >
            <span className="absolute top-1/2 -right-1.5 h-20 w-2 -translate-y-1/2 rounded-full bg-gradient-to-r from-cobre-claro to-cobre shadow" />
          </div>
        )}
      </div>
    </div>
  );
}
