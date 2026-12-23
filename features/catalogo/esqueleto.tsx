/** Cards-esqueleto do mesmo tamanho dos reais (sem pulo de layout enquanto carrega). */
export function EsqueletoGrade({ quantidade = 6 }: { quantidade?: number }) {
  return (
    <ul aria-hidden className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: quantidade }, (_, i) => (
        <li key={i} className="overflow-hidden rounded-[var(--radius-card)] border border-linha bg-papel">
          <div className="aspect-[4/3] animate-pulse bg-salvia-claro" />
          <div className="space-y-2 p-4">
            <div className="h-4 w-1/2 animate-pulse rounded bg-linha" />
            <div className="h-5 w-4/5 animate-pulse rounded bg-linha" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-linha" />
            <div className="h-6 w-1/3 animate-pulse rounded bg-linha" />
            <div className="h-11 animate-pulse rounded-xl bg-linha" />
          </div>
        </li>
      ))}
    </ul>
  );
}
