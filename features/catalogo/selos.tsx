import { SELOS, type SeloId } from "@/lib/catalogo/tipos";
import { cn } from "@/lib/utils";

export function Selos({ selos, className }: { selos: readonly SeloId[]; className?: string }) {
  if (selos.length === 0) return null;
  return (
    <ul className={cn("flex flex-wrap gap-1.5", className)} aria-label="Selos alimentares">
      {SELOS.filter((s) => selos.includes(s.id)).map((s) => (
        <li key={s.id} className="rounded-full bg-salvia-claro px-2.5 py-0.5 text-xs font-medium text-oliva">
          {s.nome}
        </li>
      ))}
    </ul>
  );
}
